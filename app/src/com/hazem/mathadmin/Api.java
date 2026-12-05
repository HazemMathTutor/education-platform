package com.hazem.mathadmin;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;

/**
 * Thin client for the platform's Supabase project.
 *
 * Every permission check happens in the database: the app only carries the signed-in
 * admin's token, and the row-level policies refuse anything that is not an admin.
 */
public class Api {

    static final String BASE = "https://dgsunzsatqicfygyaalg.supabase.co";
    static final String KEY = "sb_publishable_sIZQG4a38uK6zV3YX2-jJQ_Wk8y35JM";

    private final SharedPreferences sp;

    Api(Context c) {
        sp = c.getSharedPreferences("session", Context.MODE_PRIVATE);
    }

    // ---------------- session ----------------

    String access() { return sp.getString("access", null); }
    String refresh() { return sp.getString("refresh", null); }
    String email() { return sp.getString("email", null); }
    boolean hasSession() { return access() != null; }

    void save(String a, String r, String mail) {
        sp.edit().putString("access", a).putString("refresh", r).putString("email", mail).apply();
    }

    void clear() { sp.edit().clear().apply(); }

    // ---------------- http ----------------

    static class Resp {
        int code;
        String body;
        Resp(int c, String b) { code = c; body = b; }
        boolean ok() { return code >= 200 && code < 300; }
        JSONObject json() {
            try { return new JSONObject(body == null ? "{}" : body); } catch (Exception e) { return new JSONObject(); }
        }
        JSONArray arr() {
            try { return new JSONArray(body == null ? "[]" : body); } catch (Exception e) { return new JSONArray(); }
        }
    }

    private Resp raw(String method, String path, String body, String bearer) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(BASE + path).openConnection();
        c.setRequestMethod(method);
        c.setConnectTimeout(20000);
        c.setReadTimeout(25000);
        c.setRequestProperty("apikey", KEY);
        c.setRequestProperty("Content-Type", "application/json");
        c.setRequestProperty("Accept", "application/json");
        if (bearer != null) c.setRequestProperty("Authorization", "Bearer " + bearer);
        if (body != null) {
            c.setDoOutput(true);
            OutputStream os = c.getOutputStream();
            os.write(body.getBytes("UTF-8"));
            os.close();
        }
        int code = c.getResponseCode();
        InputStream is = code >= 400 ? c.getErrorStream() : c.getInputStream();
        StringBuilder sb = new StringBuilder();
        if (is != null) {
            BufferedReader r = new BufferedReader(new InputStreamReader(is, "UTF-8"));
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
            r.close();
        }
        return new Resp(code, sb.toString());
    }

    /** A signed request, with one refresh attempt when the token has expired. */
    Resp call(String method, String path, String body) throws Exception {
        Resp r = raw(method, path, body, access());
        if (r.code == 401 && refresh() != null && refreshToken()) {
            r = raw(method, path, body, access());
        }
        return r;
    }

    boolean refreshToken() {
        try {
            JSONObject b = new JSONObject().put("refresh_token", refresh());
            Resp r = raw("POST", "/auth/v1/token?grant_type=refresh_token", b.toString(), null);
            if (!r.ok()) return false;
            JSONObject j = r.json();
            String mail = sp.getString("email", null);
            JSONObject u = j.optJSONObject("user");
            if (u != null && u.optString("email", "").length() > 0) mail = u.optString("email");
            save(j.getString("access_token"), j.getString("refresh_token"), mail);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // ---------------- auth ----------------

    /** null when the code was sent, otherwise an Arabic message for the user. */
    String sendCode(String mail) {
        try {
            JSONObject b = new JSONObject().put("email", mail).put("create_user", false);
            Resp r = raw("POST", "/auth/v1/otp", b.toString(), null);
            if (r.ok()) return null;
            // A brand new address is refused by create_user:false; retry allowing it.
            b.put("create_user", true);
            r = raw("POST", "/auth/v1/otp", b.toString(), null);
            return r.ok() ? null : "مش قادر أبعت الكود دلوقتي. اتأكد من الإيميل والإنترنت وجرب تاني.";
        } catch (Exception e) {
            return "مش قادر أوصل للسيرفر. اتأكد من الإنترنت وجرب تاني.";
        }
    }

    /** null on success, otherwise an Arabic message. */
    String verify(String mail, String token) {
        try {
            JSONObject b = new JSONObject().put("email", mail).put("token", token).put("type", "email");
            Resp r = raw("POST", "/auth/v1/verify", b.toString(), null);
            if (r.ok()) {
                JSONObject j = r.json();
                String m = mail;
                if (j.optJSONObject("user") != null) m = j.getJSONObject("user").optString("email", mail);
                save(j.getString("access_token"), j.getString("refresh_token"), m);
                return null;
            }
            // 401/403/422 here mean the code itself was wrong or already used.
            JSONObject e = r.json();
            String code = e.optString("error_code", "");
            if (code.contains("otp_expired") || code.contains("invalid") || r.code == 403 || r.code == 422) {
                return "الكود غلط أو خلصت صلاحيته. اطلب كود جديد واستخدم أحدث واحد وصلك.";
            }
            return "الدخول متمّش. جرب تاني أو اطلب كود جديد.";
        } catch (Exception e) {
            return "مش قادر أوصل للسيرفر. اتأكد من الإنترنت وجرب تاني.";
        }
    }

    boolean isAdmin() {
        try {
            Resp r = call("POST", "/rest/v1/rpc/is_admin", "{}");
            return r.ok() && "true".equals(r.body.trim());
        } catch (Exception e) {
            return false;
        }
    }

    // ---------------- data ----------------

    Resp select(String table, String query) throws Exception {
        return call("GET", "/rest/v1/" + table + (query == null || query.isEmpty() ? "" : "?" + query), null);
    }

    Resp insert(String table, JSONObject row) throws Exception {
        return call("POST", "/rest/v1/" + table, row.toString());
    }

    Resp update(String table, String filter, JSONObject patch) throws Exception {
        return call("PATCH", "/rest/v1/" + table + "?" + filter, patch.toString());
    }

    Resp delete(String table, String filter) throws Exception {
        return call("DELETE", "/rest/v1/" + table + "?" + filter, null);
    }

    Resp rpc(String fn, JSONObject args) throws Exception {
        return call("POST", "/rest/v1/rpc/" + fn, args == null ? "{}" : args.toString());
    }

    static String enc(String v) {
        try { return URLEncoder.encode(v, "UTF-8"); } catch (Exception e) { return v; }
    }

    /** The newest error message we can pull out of a PostgREST reply. */
    static String errorOf(Resp r) {
        try {
            JSONObject j = new JSONObject(r.body);
            String m = j.optString("message", "");
            if (m.isEmpty()) m = j.optString("hint", "");
            if (!m.isEmpty()) return m;
        } catch (Exception ignored) { }
        return "خطأ " + r.code;
    }
}
