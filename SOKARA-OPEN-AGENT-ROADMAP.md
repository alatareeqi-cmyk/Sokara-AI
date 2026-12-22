# Sokara AI — Open Brain + Independent Agent

## الهدف
تحويل سُكّرة إلى مساعد شخصي يعتمد على نموذج قابل للتبديل، ووكيل يخطط وينفذ مهاماً حقيقية عبر أدوات محددة، مع الاحتفاظ بواجهة التطبيق وذاكرة D1 الحالية.

## الوضع الحالي بعد فصل مزود الذكاء الاصطناعي
- تمت إزالة ربط Workers AI ومعرفات النماذج الخارجية واستدعاءاتها.
- نقطة الاتصال الداخلية موجودة كواجهة مؤقتة، ولم يتم توصيل نموذج مستقل بعد.
- وظائف التفكير والتخطيط التي تعتمد على النموذج متوقفة مؤقتاً.
- لم يتم تغيير قاعدة D1 أو جداولها.

### المرحلة 2 — محرك الأدوات والصلاحيات
- تعريف سجل أدوات واضح: قراءة ملفات، كتابة ملف، تعديل ملف، تشغيل اختبار، بحث وثائق.
- صلاحيات منفصلة لكل أداة، مع سجل تدقيق لكل استدعاء.
- معاينة التغييرات قبل اعتمادها، ونسخ احتياطي/تراجع للتعديلات.
- منع تنفيذ أوامر نظام عامة أو أوامر شبكية عشوائية من النموذج.

### المرحلة 3 — مساحة عمل آمنة
- إضافة مساحة عمل معزولة للمشروع، وعدم الوصول إلى ملفات أو أسرار خارجها.
- ربط الأدوات ببيئة تنفيذ معزولة؛ لا يُنفذ كود غير موثوق داخل طلب Worker نفسه.
- اختبار التغييرات قبل إظهارها كمكتملة.

### المرحلة 4 — وكيل دائم متعدد الخطوات
- تحويل المهام الطويلة إلى Durable Agent / Workflow مع حفظ التقدم والاستئناف بعد الانقطاع.
- نقاط موافقة قبل النشر أو الحذف أو أي إجراء خارجي مؤثر.
- عرض تقدم كل خطوة ونتيجتها في لوحة المهام.

### المرحلة 5 — التعلم والتقييم
- حفظ المعرفة المؤكدة ومصدرها في D1.
- تقييم نتائج الوكلاء واكتشاف الإخفاقات وتسجيل التحسينات المقترحة.
- عدم اعتبار مخرجات النموذج حقائق مؤكدة تلقائياً.

## إعدادات النموذج
لا توجد متغيرات اختيار نموذج أو نموذج احتياطي في هذه النسخة؛ سيتم تحديد واجهة العقل المستقل عند اختياره واستضافته.

## حدود المرحلة الحالية
توجيه النماذج ومراجعة الجودة الذاتية لا يعنيان بعدُ تنفيذ عمليات فعلية على الملفات. ما زالت أدوات الملفات والاختبارات والنشر تحتاج إلى محرك أدوات ومساحة عمل معزولة في المرحلتين 2 و3. لا يتم أي نشر تلقائي.


## Phase 6 — Initiative engine and manifesto behavior

- Added owner-authenticated `/api/initiative` dashboard API.
- Added `/api/initiative/refresh` to review open tasks and saved memories and propose up to three practical next steps.
- Suggestions are stored in D1, deduplicated for 24 hours by title, auditable, and can be converted into tasks only after the owner chooses.
- Added dismiss and convert-to-task actions in the mobile task dashboard.
- Added a daily Cloudflare Cron Trigger at 07:00 Cairo time. It is deliberately opt-in: set `SOKARA_PROACTIVE_ENABLED=true` as a Worker variable to allow daily AI suggestions. Without that variable, scheduled invocations do not call AI.
- This phase does not provide unrestricted background access to the phone, arbitrary file-system access, or external service control. Those require separately connected tools and explicit device/account permissions.


## Phase 7 — Mobile File Lab (initial static-analysis release)

- Added a mobile-first File Lab panel to the existing app.
- Accepts ZIP archives and common source/configuration files, plus image/PDF file selection.
- ZIP entries are inspected locally in the browser with JSZip; supported source files receive lightweight static pattern checks and JSON parsing.
- Produces a downloadable text report.
- No uploaded archive is sent to the Worker, no contained code is executed, and no original file is modified.
- Advanced image understanding, PDF text extraction, safe build/test execution, automatic patching, and repaired ZIP export remain Phase 8 work and are not represented as available yet.


## AI provider removal status
External Cloudflare Workers AI bindings and model calls were removed from this build. The internal `callAI` adapter is intentionally a placeholder and returns a clear not-connected error until an independently hosted model is integrated. Chat generation, planning, agent reasoning, phone command interpretation, and AI media generation therefore remain unavailable for now. Authentication, D1 memory/data, and non-AI application features are retained.
