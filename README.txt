Sokara AI - Brain V6

Contents:
- worker.js: Cloudflare Worker source code from the uploaded worker.js(1).txt.

Validation:
- JavaScript syntax check passed with Node.js --check.

Deployment:
1. Keep a backup of your current worker.js.
2. Replace the repository's worker.js with this worker.js.
3. Confirm the Cloudflare Worker has the existing bindings:
   - DB (D1 database)
   - No AI binding (external inference removed)
   - ASSETS (static assets binding, if used by your project)
4. Deploy the Worker.
5. Open /api/health and verify status, database, AI connection, and newTablesReady.

Important:
- This package does not run SQL migrations or deploy to Cloudflare.
- The D1 tables used by this Worker must already exist. Keep the existing messages and memories tables.
- Scheduled tasks are stored in D1; automatic execution still requires a Cloudflare Cron Trigger implementation/configuration.


Sokara Cyber Lab:
Set CYBER_SCAN_TOKEN as a Worker Secret (at least 24 random characters).
Set CYBER_ALLOWED_HOSTS as a comma-separated exact hostname allowlist.
Only HTTPS passive header checks are performed; no port scans or exploit attempts.
Code analysis is AI-assisted and does not execute submitted code.
See README.md for full setup and API details.

تحديث أدوات الهاتف (Mobile Device Hub)
--------------------------------------
تمت إضافة لوحة "أدوات الهاتف" إلى واجهة الويب:
- فتح كاميرا الهاتف والتقاط صورة (يتطلب HTTPS وإذن الكاميرا).
- فتح واجهة كاميرا Android لاختيار/تسجيل فيديو عبر منتقي الملفات.
- اختيار ملفات من الجهاز محلياً دون رفعها تلقائياً.
- تحديد الموقع بعد موافقة المستخدم.
- طلب إذن الإشعارات ومشاركة رابط التطبيق.
- إيقاف الكاميرا تلقائياً عند مغادرة الصفحة.

ملاحظات مهمة:
1) هذه إمكانيات PWA والمتصفح وليست تحكماً كاملاً في Android.
2) التسجيل المرئي يتم عبر واجهة الكاميرا/منتقي Android، وليس تسجيل خلفي.
3) إنشاء الصور والفيديو بالذكاء الاصطناعي يحتاج ربط مزود توليد منفصل ومفاتيح API محفوظة كـ Secrets؛ لم يتم الادعاء بتوليد وسائط دون هذا الربط.
4) لا يمكن إلغاء أذونات Android أو ضوابط الأمان الخاصة بالنظام.
5) تم رفع إصدار كاش Service Worker إلى v12 لتحديث الملفات على الهاتف.


PHASE 6 — AUTONOMOUS INITIATIVE ENGINE
- The task dashboard now includes Sokara Initiative Center.
- Press "اقترحي الخطوة التالية" to review open tasks and saved memories and create up to 3 suggestions.
- Suggestions are stored in D1 and can be converted into tasks or dismissed by the owner.
- A daily cron runs at 07:00 Cairo time but does not call AI unless SOKARA_PROACTIVE_ENABLED is set to true in Worker variables.
- Keep the existing DB binding and SOKARA_OWNER_TOKEN secret; the AI binding has been removed. No database reset is needed; the new initiatives table is created automatically on authenticated API use.


## AI provider removal status
External Cloudflare Workers AI bindings and model calls were removed from this build. The internal `callAI` adapter is intentionally a placeholder and returns a clear not-connected error until an independently hosted model is integrated. Chat generation, planning, agent reasoning, phone command interpretation, and AI media generation therefore remain unavailable for now. Authentication, D1 memory/data, and non-AI application features are retained.
