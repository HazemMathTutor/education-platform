# Hazem admin app (Android)

The admin app talks to the same Supabase project as the site. It does not carry any
secret: it signs in with an email code and every permission check runs in the database
(`public.is_admin()` inside the row-level policies), so a non-admin account is refused by
the server, not by the app.

## Screens

- **Login** — email code. The session and its refresh token are kept on the phone, so the
  code is asked once. A wrong or expired code gets its own message, separate from "not an
  admin".
- **Content** — the new part. Pick a course, then per lesson: Arabic and English title,
  YouTube link (full link or bare id), duration, add/delete lesson. Inside a lesson:
  add/edit/delete questions with their options, the correct one, an optional time in
  seconds (empty = asked at the end of the video) and an explanation.
- **Requests** — pending payment requests, approve or reject.
- **Students** — list, grant a course, delete an account.

## Build

No Gradle: `build.sh` uses aapt2, javac, d8, zipalign and apksigner from the Android
build-tools, so the whole build is a handful of seconds.

Needs: JDK 17, Android build-tools, an Android platform (`android.jar`), and a signing
keystore that is **not** in this repository.

```bash
export KEYSTORE_PASS=...        # password of your keystore.jks
bash build.sh                   # writes HazemAdmin.apk
```

`build.sh` expects `SDK`, `BT` and `PLAT` to point at your SDK pieces; edit the three
lines at the top.

The signing key changed in v1.2 (the earlier one was lost with the workspace that made it),
so v1.1 must be uninstalled before installing v1.2. Keep one keystore from now on: every
future version has to be signed with the same one or Android refuses the update.

## Tables it writes

`courses`, `lessons`, `checkpoints` (the questions) for content; `payment_requests` and
`enrollments` through the `approve_payment`, `reject_payment` and `grant_course`
functions; `auth.users` through `delete_student`. All of it is admin-only in the database.
