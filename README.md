# Sokara AI – سُكّرة

مساعد ذكاء اصطناعي شخصي بواجهة عربية، يعمل على Cloudflare Workers.

## المكونات الحالية

- `index.html`: واجهة المحادثة والملفات.
- `worker.js`: واجهة API ومنطق المحادثة.
- `schema.sql`: مخطط قاعدة البيانات.
- `wrangler.jsonc`: إعدادات Cloudflare.
- `chat-editor.js` و`github-editor.js`: تعديل الملفات النصية عبر GitHub.
- `apk-engine/`: محرك تحليل وإعادة بناء APK مستقل، يحتاج خادماً منفصلاً.
- `kali-catalog.js` و`linux-termux-catalog.js`: مراجع معرفية للأدوات والأوامر.
- `kali-index/`: فهرس حزم Kali عند توليده.

## Cloudflare

الإعدادات الموجودة في المستودع تربط:

- `AI`: Cloudflare Workers AI.
- `DB`: قاعدة D1 باسم `Sokara-Memory`.
- `ASSETS`: ملفات الواجهة الثابتة.

الكود الحالي يستدعي Workers AI فعلياً عبر `env.AI.run`. إعداد النموذج وقائمة النماذج في واجهة API يحتاجان مراجعة منفصلة؛ لا تعتبر هذا المستند إثباتاً لاختبار النموذج المنشور.

## حساب المالك وGitHub

إعدادات Cloudflare المطلوبة:

- `SOKARA_OWNER_PIN`: رقم PIN من ستة أرقام.
- `SOKARA_OWNER_TOKEN`: مفتاح عشوائي سري لا يقل عن 32 حرفاً لتوقيع جلسة المالك.
- `SOKARA_GITHUB_TOKEN`: رمز GitHub محدود بمستودع سُكّرة وصلاحية Contents قراءة وكتابة.

لا تضع هذه القيم في المستودع.

تعديل الملفات من المحادثة يدعم حالياً `README.md` فقط. تقرأ سُكّرة الملف وتجهز اقتراحاً لمدة عشر دقائق. لا يتم الحفظ إلا بعد إرسال عبارة الموافقة مع رقم الاقتراح في نفس المحادثة. عند نجاح الحفظ تعرض رقم commit. النشر واختبارات الإنتاج لا يتم التحقق منهما تلقائياً من رد المحادثة.

## APK

الواجهة تحتوي أدوات فحص محلي. أما محرك APK في `apk-engine/` فيحتاج خادماً مستقلاً لتشغيل أدوات مثل apktool وJADX والتوقيع. لا يعني وجود ملفات المحرك أنه منشور أو متصل. راجع `apk-engine/README.md` قبل النشر.

## API الرئيسية

- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/chat`
- `GET /api/history`
- `GET /api/conversations`
- `GET /api/memories`
- `GET /api/models`
- `GET /api/github/list`
- `GET /api/github/read`
- `POST /api/github/save`

ارجع إلى `worker.js` لمعرفة المسارات وشروط المصادقة الفعلية. المسارات المحمية تتطلب جلسة المالك.

## حدود التحقق

هذا المستودع يصف الكود الموجود، وليس دليلاً على نجاح النشر أو الاختبارات الحية. تحقق من Cloudflare وGitHub Actions قبل اعتبار أي ميزة جاهزة للإنتاج.

SOKARA_CHAT_TEST_20261229
