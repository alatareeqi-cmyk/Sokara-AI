
# Sokara AI – سُكّرة

مساعد ذكاء اصطناعي شخصي باللغة العربية.

## Version
Sokara AI V2

## Features
- Arabic Egyptian AI assistant.
- Independent brain adapter placeholder; no external AI provider is connected.
- Long-term memory using Cloudflare D1.
- Conversation history.
- Previous conversation context.
- Conversation library.
- Individual memory deletion.
- Voice input using browser speech recognition.
- Voice output using browser speech synthesis.
- Mobile-first Arabic interface.

## Project Files
- index.html: Main user interface.
- worker.js: AI backend and API.
- schema.sql: Database schema.
- wrangler.jsonc: Cloudflare configuration.
- .assetsignore: Static asset exclusions.
- sokara-avatar.png: Assistant avatar.
- sokara.png: Brand image.

## Cloudflare Bindings

### D1
Binding:
DB

Database:
Sokara-Memory

### Independent brain adapter (pending)
No external AI binding is configured. The internal adapter is a placeholder until a privately hosted model is connected.

### Static Assets
Binding:
ASSETS

## AI status
No AI model/provider is connected in this build. AI-dependent features return a clear temporary unavailable response until the independent brain is integrated.

## API Endpoints

GET /api/health

POST /api/chat

GET /api/history?conversationId=ID

GET /api/conversations

DELETE /api/conversations/ID

GET /api/memories

DELETE /api/memories/KEY

POST /api/memories/clear

## Deployment

Deploy through the connected Cloudflare Workers project.

Keep the existing D1 database and its data.

Do not recreate the database when updating the application.

## Important

The browser voice features depend on device and browser support.

Conversation and memory APIs currently require appropriate server-side access protection before exposing the service publicly.

Sokara AI V2 – Personal AI Assistant.


## Sokara Cyber Lab (الدفاع السيبراني واختبار الأمان)

تتضمن الواجهة وحدة Cyber Lab لفحص إعدادات أمان المواقع المصرح بها وتحليل الكود دون تشغيله.

### إعدادات Cloudflare المطلوبة

اضبط متغيراً سرياً باسم `CYBER_SCAN_TOKEN` بقيمة عشوائية قوية لا تقل عن 24 حرفاً، ثم أضف قائمة النطاقات المسموح بفحصها في متغير `CYBER_ALLOWED_HOSTS` بصيغة أسماء مضيفين مفصولة بفواصل، مثل:

`example.com,www.example.com`

- `CYBER_SCAN_TOKEN` يجب إضافته كـ Secret في إعدادات Worker أو باستخدام `wrangler secret put CYBER_SCAN_TOKEN`.
- `CYBER_ALLOWED_HOSTS` يضاف كـ Variable في إعدادات Worker أو داخل `vars` في إعدادات Wrangler.
- أضف فقط نطاقات تملكها أو لديك تصريح مكتوب بفحصها.
- رمز المختبر يطلب داخل الواجهة ولا يتم حفظه في المتصفح.

### حدود الفحص

- فحص سلبي لترويسات HTTP الأمنية على HTTPS فقط.
- النطاق يجب أن يطابق القائمة المسموح بها حرفياً؛ لا يقبل عناوين IP أو localhost أو المنافذ غير القياسية أو المسارات.
- لا يتبع التحويلات إلى نطاقات أخرى، ولا ينفذ فحص منافذ أو تخمين كلمات مرور أو استغلالاً تلقائياً.
- تحليل الكود يتم بواسطة نموذج الذكاء الاصطناعي دون تشغيل الكود.
- الدرجة المعروضة مؤشر أولي لإعدادات الترويسات وليست شهادة أمنية أو إثباتاً لخلو الموقع من الثغرات.

### API الجديدة

- `POST /api/cyber/scan` — فحص إعدادات الأمان للنطاق المصرح به.
- `POST /api/cyber/analyze-code` — تحليل الكود بحثاً عن مخاطر أمنية دون تشغيله.

كلا المسارين يتطلبان `Authorization: Bearer <CYBER_SCAN_TOKEN>`.

## Open Brain model routing

- `GET /api/models` reports that no inference provider is connected yet.
- Set `SOKARA_MODEL` to choose the primary model.
- Set `SOKARA_FALLBACK_MODEL` to choose the fallback model.
- If these variables are not set, the existing Gemma model remains the default.
- See `SOKARA-OPEN-AGENT-ROADMAP.md` for the staged agent implementation plan.


## تحسين الاستقلالية
أصبحت كل خطوة مهمة تمر بمراجعة جودة مستقلة. عند اكتشاف نقص، تعيد سُكّرة المحاولة مع ملاحظات المدققة حتى 3 محاولات. إذا لم تجتز النتيجة المراجعة، تُسجل المهمة بالحالة `needs_review` ولا تُعرض على أنها مكتملة. لا يتطلب هذا التحديث ترحيلاً لقاعدة D1.

**ملاحظة:** هذه مراجعة ذاتية للمخرجات النصية؛ التنفيذ الحقيقي للملفات وتشغيل الاختبارات يحتاج محرك أدوات معزولاً، وهو ضمن المرحلة التالية.


## حماية حساب المالك والصلاحيات (Phase 4)

1. اضبط رمزاً عشوائياً قوياً لا يقل عن 32 حرفاً كـ Cloudflare Worker Secret باسم `SOKARA_OWNER_TOKEN`:
   `npx wrangler secret put SOKARA_OWNER_TOKEN`
2. لا تضع الرمز في `index.html` أو `wrangler.jsonc` أو GitHub.
3. افتح الموقع وأدخل الرمز في شاشة دخول المالك. يُحفظ في `sessionStorage` للجلسة الحالية فقط، ويُرسل إلى Worker في ترويسة `Authorization`.
4. كل مسارات `/api/*` تتطلب مصادقة المالك، باستثناء `/api/health` و`/api/auth/status`.
5. لوحة «صلاحيات سُكّرة» تعرض الصلاحيات، وتسمح بتفعيلها/تعطيلها، وتعرض طلبات الموافقة وسجل الأمان.
6. الموافقة تسجل القرار فقط؛ لا تنفذ حذفاً أو نشراً أو إجراءً خارجياً حتى توصيل أداة التنفيذ المناسبة.
7. لا تزال أدوات الملفات، والـ shell المعزول، وGitHub، وCloudflare، والنشر غير موصولة في هذه النسخة؛ تعرض كـ «الأداة غير موصولة» حتى يتم تنفيذ محرك الأدوات.
8. فحص المواقع الدفاعي يتطلب أيضاً `CYBER_SCAN_TOKEN` وقائمة `CYBER_ALLOWED_HOSTS` كما في إعدادات المختبر الحالية.

**تنبيه ترحيل:** بعد رفع Worker، أي عميل API قديم لا يرسل رمز المالك سيحصل على HTTP 401. هذا مقصود لحماية الذاكرة والمهام والبيانات الشخصية.


## AI provider removal status
External Cloudflare Workers AI bindings and model calls were removed from this build. The internal `callAI` adapter is intentionally a placeholder and returns a clear not-connected error until an independently hosted model is integrated. Chat generation, planning, agent reasoning, phone command interpretation, and AI media generation therefore remain unavailable for now. Authentication, D1 memory/data, and non-AI application features are retained.
