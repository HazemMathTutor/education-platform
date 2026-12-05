package com.hazem.mathadmin;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.ArrayAdapter;
import android.widget.AdapterView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Hazem's admin app: the same content the site shows, editable from the phone.
 *
 * Screens: login (email code), content (courses > lessons > questions), payment
 * requests, students. Every write goes through the database policies, so a
 * non-admin account gets "not allowed" from the server, not from this code.
 */
public class MainActivity extends Activity {

    static final int BG = Color.parseColor("#faf7f0");
    static final int INK = Color.parseColor("#1c1917");
    static final int BRAND = Color.parseColor("#0f766e");
    static final int MUTED = Color.parseColor("#78716c");
    static final int LINE = Color.parseColor("#e7e2d8");

    Api api;
    final ExecutorService io = Executors.newSingleThreadExecutor();
    LinearLayout root, body;
    String tab = "content";

    JSONArray courses = new JSONArray();
    JSONArray lessons = new JSONArray();
    JSONArray questions = new JSONArray();
    JSONObject course = null;

    // ---------------- lifecycle ----------------

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        api = new Api(this);
        getWindow().getDecorView().setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        setContentView(root);
        if (api.hasSession()) start(); else showLogin();
    }

    void onUi(Runnable r) { runOnUiThread(r); }

    // ---------------- small ui helpers ----------------

    TextView text(String s, int size, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(INK);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, 6, 0, 6);
        return t;
    }

    TextView note(String s) {
        TextView t = text(s, 13, false);
        t.setTextColor(MUTED);
        return t;
    }

    Button button(String s, final Runnable r) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextColor(Color.WHITE);
        b.setBackgroundColor(BRAND);
        b.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { r.run(); }
        });
        return b;
    }

    Button flat(String s, final Runnable r) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextColor(BRAND);
        b.setBackgroundColor(Color.parseColor("#e9f2ef"));
        b.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { r.run(); }
        });
        return b;
    }

    EditText field(String hint, String value) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setText(value == null ? "" : value);
        e.setTextSize(15);
        e.setTextColor(INK);
        e.setHintTextColor(MUTED);
        e.setPadding(20, 18, 20, 18);
        e.setBackgroundColor(Color.WHITE);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 6, 0, 6);
        e.setLayoutParams(lp);
        return e;
    }

    LinearLayout box() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setBackgroundColor(Color.WHITE);
        l.setPadding(24, 18, 24, 18);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 0, 0, 14);
        l.setLayoutParams(lp);
        return l;
    }

    LinearLayout row() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.HORIZONTAL);
        l.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        return l;
    }

    void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    void fail(String s) {
        new AlertDialog.Builder(this).setTitle("مشكلة").setMessage(s)
                .setPositiveButton("تمام", null).show();
    }

    // ---------------- login ----------------

    void showLogin() {
        root.removeAllViews();
        ScrollView sc = new ScrollView(this);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(40, 60, 40, 40);
        col.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        TextView title = text("لوحة حازم", 26, true);
        title.setTextColor(BRAND);
        col.addView(title);
        col.addView(note("ادخل بإيميلك، هيوصلك كود على الإيميل. تسجيل واحد بس والجلسة بتفضل محفوظة."));

        final EditText mail = field("الإيميل", api.email());
        mail.setInputType(InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);
        col.addView(mail);

        final EditText code = field("الكود اللي وصلك", "");
        code.setInputType(InputType.TYPE_CLASS_NUMBER);
        code.setVisibility(View.GONE);

        final TextView msg = note("");
        final Button send = button("ابعتلي الكود", new Runnable() {
            public void run() { }
        });
        final Button login = button("دخول", new Runnable() {
            public void run() { }
        });
        login.setVisibility(View.GONE);

        send.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                final String m = mail.getText().toString().trim();
                if (m.isEmpty()) { msg.setText("اكتب الإيميل الأول."); return; }
                send.setEnabled(false);
                msg.setText("بيبعت...");
                io.execute(new Runnable() {
                    public void run() {
                        final String err = api.sendCode(m);
                        onUi(new Runnable() {
                            public void run() {
                                send.setEnabled(true);
                                if (err != null) { msg.setText(err); return; }
                                msg.setText("بعتنا كود على " + m + ". اكتبه تحت (شوف السبام لو مجاش).");
                                code.setVisibility(View.VISIBLE);
                                login.setVisibility(View.VISIBLE);
                                send.setText("ابعت كود تاني");
                            }
                        });
                    }
                });
            }
        });

        login.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                final String m = mail.getText().toString().trim();
                final String c = code.getText().toString().trim();
                if (c.isEmpty()) { msg.setText("اكتب الكود اللي وصلك."); return; }
                login.setEnabled(false);
                msg.setText("بيدخل...");
                io.execute(new Runnable() {
                    public void run() {
                        final String err = api.verify(m, c);
                        onUi(new Runnable() {
                            public void run() {
                                login.setEnabled(true);
                                if (err != null) { msg.setText(err); return; }
                                start();
                            }
                        });
                    }
                });
            }
        });

        col.addView(send);
        col.addView(code);
        col.addView(login);
        col.addView(msg);
        sc.addView(col);
        root.addView(sc);
    }

    // ---------------- shell ----------------

    void start() {
        io.execute(new Runnable() {
            public void run() {
                final boolean admin = api.isAdmin();
                onUi(new Runnable() {
                    public void run() {
                        if (!admin) { showNotAdmin(); return; }
                        showHome();
                    }
                });
            }
        });
    }

    void showNotAdmin() {
        root.removeAllViews();
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(40, 80, 40, 40);
        col.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        col.addView(text("الحساب ده مش أدمن", 22, true));
        col.addView(note("الإيميل المسجل: " + api.email() + "\nالسيرفر رفض صلاحية الأدمن لهذا الحساب."));
        col.addView(button("خروج", new Runnable() { public void run() { logout(); } }));
        root.addView(col);
    }

    void logout() {
        api.clear();
        showLogin();
    }

    void showHome() {
        root.removeAllViews();

        LinearLayout head = row();
        head.setPadding(24, 24, 24, 10);
        TextView who = text("لوحة حازم", 20, true);
        who.setTextColor(BRAND);
        who.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        head.addView(who);
        Button out = flat("خروج", new Runnable() { public void run() { logout(); } });
        head.addView(out);
        root.addView(head);

        LinearLayout tabs = row();
        tabs.setPadding(20, 0, 20, 10);
        tabs.addView(tabButton("المحتوى", "content"));
        tabs.addView(tabButton("الطلبات", "requests"));
        tabs.addView(tabButton("الطلاب", "students"));
        root.addView(tabs);

        ScrollView sc = new ScrollView(this);
        body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(20, 10, 20, 40);
        body.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        sc.addView(body);
        root.addView(sc);

        render();
    }

    Button tabButton(String label, final String key) {
        Button b = flat(label, new Runnable() {
            public void run() { tab = key; render(); }
        });
        if (!tab.equals(key)) b.setTextColor(MUTED);
        return b;
    }

    void render() {
        if (body == null) return;
        body.removeAllViews();
        if (tab.equals("content")) renderContent();
        else if (tab.equals("requests")) renderRequests();
        else renderStudents();
    }

    // ---------------- content ----------------

    void renderContent() {
        body.removeAllViews();
        body.addView(note("الفيديوهات والأسئلة اللي الطالب بيشوفها على الموقع. أي تعديل هنا بيظهر فورًا."));
        if (courses.length() == 0) { loadCourses(); return; }

        final Spinner sp = new Spinner(this);
        List<String> names = new ArrayList<String>();
        int sel = 0;
        for (int i = 0; i < courses.length(); i++) {
            JSONObject c = courses.optJSONObject(i);
            names.add(c.optString("title_ar", c.optString("title", "كورس")));
            if (course != null && c.optString("id").equals(course.optString("id"))) sel = i;
        }
        ArrayAdapter<String> ad = new ArrayAdapter<String>(this, android.R.layout.simple_spinner_item, names);
        ad.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        sp.setAdapter(ad);
        sp.setSelection(sel);
        sp.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            public void onItemSelected(AdapterView<?> p, View v, int pos, long id) {
                JSONObject c = courses.optJSONObject(pos);
                if (c == null) return;
                if (course != null && c.optString("id").equals(course.optString("id")) && lessons.length() > 0) return;
                course = c;
                loadLessons(c.optString("id"));
            }
            public void onNothingSelected(AdapterView<?> p) { }
        });
        body.addView(sp);

        LinearLayout bar = row();
        bar.addView(button("+ درس جديد", new Runnable() {
            public void run() { editLesson(null); }
        }));
        body.addView(bar);

        if (lessons.length() == 0) {
            body.addView(note("مفيش دروس في الكورس ده."));
            return;
        }
        for (int i = 0; i < lessons.length(); i++) {
            final JSONObject l = lessons.optJSONObject(i);
            LinearLayout card = box();
            card.addView(text(l.optString("title_ar", l.optString("title", "درس")), 17, true));
            String v = l.optString("video_ref", "");
            card.addView(note(v.isEmpty() ? "من غير فيديو" : v));
            int qn = countQuestions(l.optString("id"));
            card.addView(note(qn + " سؤال"));
            LinearLayout r = row();
            r.addView(flat("تعديل الدرس", new Runnable() {
                public void run() { editLesson(l); }
            }));
            r.addView(flat("الأسئلة", new Runnable() {
                public void run() { questionsOf(l); }
            }));
            r.addView(flat("حذف", new Runnable() {
                public void run() { confirmDeleteLesson(l); }
            }));
            card.addView(r);
            body.addView(card);
        }
    }

    int countQuestions(String lessonId) {
        int n = 0;
        for (int i = 0; i < questions.length(); i++) {
            JSONObject q = questions.optJSONObject(i);
            if (q != null && lessonId.equals(q.optString("lesson_id"))) n++;
        }
        return n;
    }

    void loadCourses() {
        io.execute(new Runnable() {
            public void run() {
                try {
                    final Api.Resp r = api.select("courses", "select=id,slug,title,title_ar,title_en,grade,position&order=position");
                    final JSONArray arr = r.ok() ? r.arr() : new JSONArray();
                    onUi(new Runnable() {
                        public void run() {
                            courses = arr;
                            if (courses.length() == 0) {
                                body.addView(note("مش قادر أقرا الكورسات. اسحب لتحديث أو راجع الإنترنت."));
                                return;
                            }
                            course = courses.optJSONObject(0);
                            loadLessons(course.optString("id"));
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    void loadLessons(final String courseId) {
        io.execute(new Runnable() {
            public void run() {
                try {
                    final Api.Resp lr = api.select("lessons",
                            "select=id,course_id,slug,title,title_ar,title_en,provider,video_ref,duration_s,position&course_id=eq."
                                    + Api.enc(courseId) + "&order=position");
                    final JSONArray ls = lr.ok() ? lr.arr() : new JSONArray();
                    StringBuilder ids = new StringBuilder();
                    for (int i = 0; i < ls.length(); i++) {
                        if (ids.length() > 0) ids.append(",");
                        ids.append(ls.optJSONObject(i).optString("id"));
                    }
                    JSONArray qs = new JSONArray();
                    if (ids.length() > 0) {
                        Api.Resp qr = api.select("checkpoints",
                                "select=id,lesson_id,position,at_second,question,question_ar,question_en,options,correct_index,explanation_ar,explanation_en&lesson_id=in.("
                                        + ids + ")&order=position");
                        if (qr.ok()) qs = qr.arr();
                    }
                    final JSONArray fq = qs;
                    onUi(new Runnable() {
                        public void run() {
                            lessons = ls;
                            questions = fq;
                            renderContent();
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    void editLesson(final JSONObject lesson) {
        final boolean isNew = lesson == null;
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(40, 20, 40, 0);
        col.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        final EditText tAr = field("عنوان الدرس بالعربي", isNew ? "" : lesson.optString("title_ar", lesson.optString("title", "")));
        final EditText tEn = field("عنوان الدرس بالإنجليزي (اختياري)", isNew ? "" : lesson.optString("title_en", ""));
        final EditText vid = field("لينك الفيديو (يوتيوب غير مدرج) أو الـ ID", isNew ? "" : lesson.optString("video_ref", ""));
        final EditText dur = field("مدة الفيديو بالثواني (اختياري)", isNew ? "" : lesson.optString("duration_s", ""));
        dur.setInputType(InputType.TYPE_CLASS_NUMBER);
        col.addView(tAr); col.addView(tEn); col.addView(vid); col.addView(dur);

        new AlertDialog.Builder(this)
                .setTitle(isNew ? "درس جديد" : "تعديل الدرس")
                .setView(col)
                .setPositiveButton("حفظ", new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int w) {
                        JSONObject row = new JSONObject();
                        try {
                            row.put("title_ar", tAr.getText().toString().trim());
                            row.put("title_en", tEn.getText().toString().trim());
                            row.put("title", tAr.getText().toString().trim());
                            row.put("video_ref", vid.getText().toString().trim());
                            row.put("provider", "youtube");
                            row.put("published", true);
                            String ds = dur.getText().toString().trim();
                            if (ds.isEmpty()) row.put("duration_s", JSONObject.NULL);
                            else row.put("duration_s", Integer.parseInt(ds));
                            if (isNew) {
                                row.put("course_id", course.optString("id"));
                                row.put("position", nextPos(lessons));
                                saveRow("lessons", null, row);
                            } else {
                                saveRow("lessons", lesson.optString("id"), row);
                            }
                        } catch (Exception e) {
                            toast("مشكلة في البيانات.");
                        }
                    }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }

    int nextPos(JSONArray list) {
        int max = 0;
        for (int i = 0; i < list.length(); i++) {
            max = Math.max(max, list.optJSONObject(i).optInt("position", 0));
        }
        return max + 10;
    }

    void saveRow(final String table, final String id, final JSONObject row) {
        io.execute(new Runnable() {
            public void run() {
                try {
                    Api.Resp r = (id == null) ? api.insert(table, row) : api.update(table, "id=eq." + id, row);
                    final String err = r.ok() ? null : Api.errorOf(r);
                    onUi(new Runnable() {
                        public void run() {
                            if (err != null) { fail("متحفظش: " + err); return; }
                            toast("اتحفظ");
                            if (course != null) loadLessons(course.optString("id"));
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    void deleteRow(final String table, final String id, final boolean reloadLessons) {
        io.execute(new Runnable() {
            public void run() {
                try {
                    Api.Resp r = api.delete(table, "id=eq." + id);
                    final String err = r.ok() ? null : Api.errorOf(r);
                    onUi(new Runnable() {
                        public void run() {
                            if (err != null) { fail("متحذفش: " + err); return; }
                            toast("اتحذف");
                            if (reloadLessons && course != null) loadLessons(course.optString("id"));
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    void confirmDeleteLesson(final JSONObject l) {
        new AlertDialog.Builder(this)
                .setTitle("حذف الدرس")
                .setMessage("هيتحذف الدرس وأسئلته. متأكد؟")
                .setPositiveButton("احذف", new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int w) {
                        deleteRow("lessons", l.optString("id"), true);
                    }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }

    // ---------------- questions ----------------

    void questionsOf(final JSONObject lesson) {
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(30, 16, 30, 0);
        col.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        col.addView(text(lesson.optString("title_ar", "الأسئلة"), 16, true));
        int shown = 0;
        for (int i = 0; i < questions.length(); i++) {
            final JSONObject q = questions.optJSONObject(i);
            if (q == null || !lesson.optString("id").equals(q.optString("lesson_id"))) continue;
            shown++;
            LinearLayout r = row();
            TextView t = text(q.optString("question_ar", q.optString("question", "سؤال")), 14, false);
            t.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            r.addView(t);
            r.addView(flat("تعديل", new Runnable() {
                public void run() { editQuestion(lesson, q); }
            }));
            col.addView(r);
        }
        if (shown == 0) col.addView(note("مفيش أسئلة على الدرس ده لسه."));

        new AlertDialog.Builder(this)
                .setView(new ScrollView(this) {{ addView(col); }})
                .setPositiveButton("سؤال جديد", new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int w) {
                        editQuestion(lesson, null);
                    }
                })
                .setNegativeButton("إغلاق", null)
                .show();
    }

    void editQuestion(final JSONObject lesson, final JSONObject q) {
        final boolean isNew = q == null;
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(36, 16, 36, 0);
        col.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        final EditText qAr = field("السؤال بالعربي", isNew ? "" : q.optString("question_ar", q.optString("question", "")));
        final EditText qEn = field("السؤال بالإنجليزي (اختياري)", isNew ? "" : q.optString("question_en", ""));
        final EditText o1 = field("اختيار 1", optText(q, 0));
        final EditText o2 = field("اختيار 2", optText(q, 1));
        final EditText o3 = field("اختيار 3", optText(q, 2));
        final EditText o4 = field("اختيار 4 (اختياري)", optText(q, 3));
        final EditText at = field("وقت السؤال بالثواني (سيبه فاضي = آخر الفيديو)",
                isNew || q.isNull("at_second") ? "" : q.optString("at_second", ""));
        at.setInputType(InputType.TYPE_CLASS_NUMBER);
        final EditText why = field("التفسير (اختياري)", isNew ? "" : q.optString("explanation_ar", ""));

        final Spinner correct = new Spinner(this);
        List<String> opts = new ArrayList<String>();
        opts.add("الإجابة الصحيحة: 1");
        opts.add("الإجابة الصحيحة: 2");
        opts.add("الإجابة الصحيحة: 3");
        opts.add("الإجابة الصحيحة: 4");
        ArrayAdapter<String> ad = new ArrayAdapter<String>(this, android.R.layout.simple_spinner_item, opts);
        ad.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        correct.setAdapter(ad);
        if (!isNew) correct.setSelection(Math.min(3, Math.max(0, q.optInt("correct_index", 0))));

        col.addView(qAr); col.addView(qEn);
        col.addView(o1); col.addView(o2); col.addView(o3); col.addView(o4);
        col.addView(correct);
        col.addView(at); col.addView(why);

        AlertDialog.Builder b = new AlertDialog.Builder(this)
                .setTitle(isNew ? "سؤال جديد" : "تعديل السؤال")
                .setView(new ScrollView(this) {{ addView(col); }})
                .setPositiveButton("حفظ", new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int w) {
                        JSONArray options = new JSONArray();
                        String[] vals = { o1.getText().toString().trim(), o2.getText().toString().trim(),
                                o3.getText().toString().trim(), o4.getText().toString().trim() };
                        int chosen = correct.getSelectedItemPosition();
                        try {
                            for (int i = 0; i < vals.length; i++) {
                                if (vals[i].isEmpty()) continue;
                                options.put(new JSONObject().put("ar", vals[i]).put("en", ""));
                            }
                            if (options.length() < 2) { toast("السؤال محتاج اختيارين على الأقل."); return; }
                            JSONObject row = new JSONObject();
                            row.put("lesson_id", lesson.optString("id"));
                            row.put("question_ar", qAr.getText().toString().trim());
                            row.put("question_en", qEn.getText().toString().trim());
                            row.put("question", qAr.getText().toString().trim());
                            row.put("options", options);
                            row.put("correct_index", Math.min(chosen, options.length() - 1));
                            row.put("explanation_ar", why.getText().toString().trim());
                            String a = at.getText().toString().trim();
                            if (a.isEmpty()) row.put("at_second", JSONObject.NULL);
                            else row.put("at_second", Integer.parseInt(a));
                            if (isNew) {
                                row.put("position", nextPos(questions));
                                saveRow("checkpoints", null, row);
                            } else {
                                saveRow("checkpoints", q.optString("id"), row);
                            }
                        } catch (Exception e) {
                            toast("مشكلة في البيانات.");
                        }
                    }
                })
                .setNegativeButton("إلغاء", null);

        if (!isNew) {
            b.setNeutralButton("حذف", new android.content.DialogInterface.OnClickListener() {
                public void onClick(android.content.DialogInterface d, int w) {
                    deleteRow("checkpoints", q.optString("id"), true);
                }
            });
        }
        b.show();
    }

    String optText(JSONObject q, int index) {
        if (q == null) return "";
        JSONArray opts = q.optJSONArray("options");
        if (opts == null || index >= opts.length()) return "";
        Object o = opts.opt(index);
        if (o instanceof JSONObject) {
            JSONObject jo = (JSONObject) o;
            return jo.optString("ar", jo.optString("en", ""));
        }
        return String.valueOf(o);
    }

    // ---------------- requests ----------------

    void renderRequests() {
        body.removeAllViews();
        body.addView(note("طلبات الدفع المستنية. الاعتماد بيفتح الكورس على حساب الطالب على طول."));
        final LinearLayout host = body;
        io.execute(new Runnable() {
            public void run() {
                try {
                    final Api.Resp r = api.select("payment_requests",
                            "select=id,user_id,course_id,course_title,amount,method,payer_name,payer_phone,reference,status,created_at&status=eq.pending&order=created_at.desc");
                    final JSONArray arr = r.ok() ? r.arr() : new JSONArray();
                    onUi(new Runnable() {
                        public void run() {
                            host.removeAllViews();
                            if (!r.ok()) { host.addView(note("مش قادر أقرا الطلبات: " + Api.errorOf(r))); return; }
                            if (arr.length() == 0) { host.addView(note("مفيش طلبات مستنية.")); return; }
                            for (int i = 0; i < arr.length(); i++) {
                                final JSONObject p = arr.optJSONObject(i);
                                LinearLayout card = box();
                                card.addView(text(p.optString("payer_name", "—"), 17, true));
                                card.addView(note("الكورس: " + p.optString("course_title", p.optString("course_id", ""))));
                                card.addView(note("المبلغ: " + p.optString("amount", "") + " · "
                                        + (p.optString("method").equals("instapay") ? "إنستا باي" : "فودافون كاش")));
                                String ref = p.optString("reference", "");
                                if (!ref.isEmpty()) card.addView(note("المرجع: " + ref));
                                LinearLayout row = row();
                                row.addView(button("اعتماد", new Runnable() {
                                    public void run() { review(p.optString("id"), true); }
                                }));
                                row.addView(flat("رفض", new Runnable() {
                                    public void run() { review(p.optString("id"), false); }
                                }));
                                card.addView(row);
                                host.addView(card);
                            }
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    void review(final String requestId, final boolean approve) {
        io.execute(new Runnable() {
            public void run() {
                try {
                    JSONObject args = new JSONObject().put("p_request", requestId);
                    final Api.Resp r = approve ? api.rpc("approve_payment", args)
                            : api.rpc("reject_payment", new JSONObject().put("p_request", requestId).put("p_note", "رفض من التطبيق"));
                    final String err = r.ok() ? null : Api.errorOf(r);
                    onUi(new Runnable() {
                        public void run() {
                            if (err != null) { fail("متمّش: " + err); return; }
                            toast(approve ? "اتعتمد" : "اترفض");
                            render();
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    // ---------------- students ----------------

    void renderStudents() {
        body.removeAllViews();
        body.addView(note("الطلاب المسجلين. من هنا تفتح كورس أو تسحبه أو تحذف الحساب."));
        final LinearLayout host = body;
        io.execute(new Runnable() {
            public void run() {
                try {
                    final Api.Resp r = api.select("profiles",
                            "select=id,full_name,student_code,email,phone,grade&order=full_name");
                    final JSONArray arr = r.ok() ? r.arr() : new JSONArray();
                    onUi(new Runnable() {
                        public void run() {
                            host.removeAllViews();
                            if (!r.ok()) { host.addView(note("مش قادر أقرا الطلاب: " + Api.errorOf(r))); return; }
                            if (arr.length() == 0) { host.addView(note("مفيش طلاب لسه.")); return; }
                            for (int i = 0; i < arr.length(); i++) {
                                final JSONObject s = arr.optJSONObject(i);
                                LinearLayout card = box();
                                LinearLayout top = row();
                                TextView nm = text(s.optString("full_name", "—"), 16, true);
                                nm.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
                                top.addView(nm);
                                top.addView(note(s.optString("student_code", "")));
                                card.addView(top);
                                String mail = s.optString("email", "");
                                if (!mail.isEmpty()) card.addView(note(mail));
                                LinearLayout row = row();
                                row.addView(flat("منح كورس", new Runnable() {
                                    public void run() { grant(s); }
                                }));
                                row.addView(flat("حذف الحساب", new Runnable() {
                                    public void run() { confirmDeleteStudent(s); }
                                }));
                                card.addView(row);
                                host.addView(card);
                            }
                        }
                    });
                } catch (Exception e) {
                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                }
            }
        });
    }

    void grant(final JSONObject student) {
        if (courses.length() == 0) { fail("لسه مفيش كورسات محمّلة. افتح تبويب المحتوى الأول."); return; }
        final List<String> names = new ArrayList<String>();
        for (int i = 0; i < courses.length(); i++) {
            names.add(courses.optJSONObject(i).optString("title_ar", courses.optJSONObject(i).optString("title", "كورس")));
        }
        new AlertDialog.Builder(this)
                .setTitle("منح كورس")
                .setItems(names.toArray(new String[0]), new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int which) {
                        final JSONObject c = courses.optJSONObject(which);
                        final String title = names.get(which);
                        io.execute(new Runnable() {
                            public void run() {
                                try {
                                    JSONObject args = new JSONObject()
                                            .put("p_user", student.optString("id"))
                                            .put("p_course", c.optString("slug", c.optString("id")))
                                            .put("p_title", title);
                                    final Api.Resp r = api.rpc("grant_course", args);
                                    final String err = r.ok() ? null : Api.errorOf(r);
                                    onUi(new Runnable() {
                                        public void run() {
                                            if (err != null) { fail("متمّش: " + err); return; }
                                            toast("الكورس اتفعّل على حساب " + student.optString("full_name", ""));
                                        }
                                    });
                                } catch (Exception e) {
                                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                                }
                            }
                        });
                    }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }

    void confirmDeleteStudent(final JSONObject s) {
        new AlertDialog.Builder(this)
                .setTitle("حذف الحساب")
                .setMessage("هيتحذف حساب " + s.optString("full_name", "") + " وكل سجله. متأكد؟")
                .setPositiveButton("احذف", new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int w) {
                        io.execute(new Runnable() {
                            public void run() {
                                try {
                                    final Api.Resp r = api.rpc("delete_student",
                                            new JSONObject().put("p_user", s.optString("id")));
                                    final String err = r.ok() ? null : Api.errorOf(r);
                                    onUi(new Runnable() {
                                        public void run() {
                                            if (err != null) { fail("متحذفش: " + err); return; }
                                            toast("اتحذف");
                                            render();
                                        }
                                    });
                                } catch (Exception e) {
                                    onUi(new Runnable() { public void run() { fail("مشكلة في الشبكة."); } });
                                }
                            }
                        });
                    }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }
                                  }
