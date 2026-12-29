// Read-only Linux and Termux command reference.
const commands = [
  [
    "pwd",
    "linux termux",
    "يعرض مسار المجلد الحالي.",
    "ملفات مجلد مسار اين"
  ],
  [
    "ls",
    "linux termux",
    "يعرض محتويات المجلد؛ ls -la يعرض المخفية.",
    "ملفات محتويات عرض"
  ],
  [
    "cd",
    "linux termux",
    "ينتقل إلى مجلد، مثل cd ~/project.",
    "انتقال مجلد"
  ],
  [
    "mkdir",
    "linux termux",
    "ينشئ مجلداً؛ mkdir -p ينشئ المجلدات الوسيطة.",
    "انشاء مجلد"
  ],
  [
    "cp",
    "linux termux",
    "ينسخ الملفات؛ cp -r ينسخ مجلداً.",
    "نسخ ملف"
  ],
  [
    "mv",
    "linux termux",
    "ينقل أو يعيد تسمية ملف.",
    "نقل تسمية"
  ],
  [
    "cat",
    "linux termux",
    "يعرض ملفاً نصياً.",
    "عرض ملف"
  ],
  [
    "less",
    "linux termux",
    "يتصفح ملفاً طويلاً صفحة صفحة.",
    "قراءة ملف"
  ],
  [
    "grep",
    "linux termux",
    "يبحث عن نص داخل ملف، مثل grep -n 'text' file.txt.",
    "بحث نص"
  ],
  [
    "find",
    "linux termux",
    "يبحث عن الملفات حسب الاسم، مثل find . -name '*.txt'.",
    "بحث ملفات"
  ],
  [
    "df",
    "linux termux",
    "يعرض مساحة التخزين المتاحة؛ df -h.",
    "مساحة تخزين"
  ],
  [
    "du",
    "linux termux",
    "يعرض حجم المجلد؛ du -sh .",
    "حجم مجلد"
  ],
  [
    "ps",
    "linux termux",
    "يعرض العمليات الحالية.",
    "عمليات process"
  ],
  [
    "top",
    "linux termux",
    "يعرض العمليات واستهلاك الموارد مباشرة.",
    "رام ذاكرة عمليات"
  ],
  [
    "free",
    "linux termux",
    "يعرض الذاكرة إن كان الأمر متاحاً؛ free -h.",
    "رام ذاكرة"
  ],
  [
    "chmod",
    "linux termux",
    "يغير صلاحيات ملفاتك؛ chmod +x script.sh.",
    "صلاحيات ملف"
  ],
  [
    "apt",
    "linux",
    "إدارة حزم Debian/Kali؛ apt update يحدث الفهرس ولا يثبت كل الحزم.",
    "تثبيت حزم تحديث"
  ],
  [
    "pkg",
    "termux",
    "إدارة حزم Termux؛ pkg update ثم pkg upgrade. الحزم تختلف عن Kali.",
    "تثبيت حزم تحديث"
  ],
  [
    "termux-setup-storage",
    "termux",
    "يطلب إذن الوصول للتخزين المشترك؛ لا يحتاج صلاحيات root.",
    "تخزين ذاكرة اندرويد"
  ],
  [
    "termux-info",
    "termux",
    "يعرض إصدار Termux ومعلومات البيئة لتشخيص المشاكل.",
    "اصدار نظام"
  ],
  [
    "git",
    "linux termux",
    "إدارة مستودعات Git؛ git status يعرض التغييرات.",
    "جيت هب github"
  ],
  [
    "python",
    "linux termux",
    "تشغيل Python؛ python --version يعرض الإصدار.",
    "بايثون"
  ],
  [
    "node",
    "linux termux",
    "تشغيل JavaScript؛ node --version يعرض الإصدار.",
    "جافاسكربت"
  ],
  [
    "curl",
    "linux termux",
    "جلب بيانات HTTP من مصدر موثوق؛ curl -I https://example.com يعرض الترويسات.",
    "تحميل شبكة"
  ],
  [
    "tar",
    "linux termux",
    "قراءة أرشيفات tar؛ tar -tf archive.tar يعرض محتوياتها.",
    "ضغط فك ملفات"
  ],
  [
    "unzip",
    "linux termux",
    "فحص أرشيف ZIP؛ unzip -l archive.zip يعرض الملفات.",
    "ضغط فك ملفات"
  ],
  [
    "man",
    "linux",
    "قراءة دليل الأوامر؛ قد لا يكون مثبتاً في Termux.",
    "مساعدة شرح"
  ],
  [
    "--help",
    "linux termux",
    "يعرض مساعدة معظم الأوامر، مثل ls --help.",
    "مساعدة شرح"
  ]
];
const errors = [
  [
    "permission denied",
    "صلاحية مرفوضة",
    "تحقق من ملكية الملف وصلاحياته ومسار التخزين. لا تستخدم root أو chmod 777 كحل عام."
  ],
  [
    "no space left on device",
    "التخزين ممتلئ",
    "افحص df -h وحجم الملفات قبل حذف أي شيء."
  ],
  [
    "command not found",
    "الأمر غير موجود",
    "تحقق من الاسم ووجوده في مستودع البيئة الحالية."
  ],
  [
    "unable to locate package",
    "الحزمة غير موجودة في الفهرس الحالي",
    "حدث فهرس الحزم وتحقق من الاسم والمستودع؛ لا تفترض توافق Kali مع Termux."
  ],
  [
    "temporary failure resolving",
    "تعذر حل اسم النطاق",
    "تحقق من اتصال الإنترنت وDNS."
  ],
  [
    "could not get lock",
    "مدير الحزم مشغول",
    "انتظر انتهاء العملية الأخرى؛ لا تحذف ملفات القفل عشوائياً."
  ],
  [
    "externally-managed-environment",
    "بيئة Python مدارة",
    "استخدم بيئة افتراضية venv بدلاً من تعديل Python النظام."
  ],
  [
    "bad interpreter",
    "مفسر السكربت غير متاح",
    "تحقق من سطر shebang ومسار المفسر."
  ]
];
export function findLinuxReferences(query) {
  const q=String(query||'').toLowerCase();
  if(!/linux|لينكس|termux|تيرمكس|ترمكس|طرفية|terminal|shell|bash|أمر|اوامر|أوامر|خطأ|error|حزمة|حزم|مجلد|ملف|تخزين|ذاكرة|ram|git|python|node|pkg|apt/i.test(q) && !commands.some(r=>new RegExp('(?:^|\\s)'+r[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|\\s)').test(q))) return '';
  const words=q.split(/[^a-z0-9\u0600-\u06ff]+/u).filter(w=>w.length>2);
  const generic=new Set(['linux','لينكس','termux','تيرمكس','ترمكس','ملف','ملفات','مجلد','حزم','اوامر','أوامر','شرح','مساعدة','كيف','ايه']);
  const hits=commands.filter(r=>q.split(/\s+/).includes(r[0]) || r[3].split(' ').some(a=>!generic.has(a)&&words.includes(a)));
  const selected=hits.length?hits.slice(0,8):commands.filter(r=>r[0]==='pwd'||r[0]==='ls'||r[0]==='pkg'||r[0]==='apt'||r[0]==='termux-info');
  const matchedErrors=errors.filter(r=>q.includes(r[0])).slice(0,3);
  return 'مرجع Linux وTermux (معرفة فقط):\n'+selected.map(r=>r[0]+' ['+r[1]+']: '+r[2]).join('\n')+'\n'+matchedErrors.map(r=>r.join(': ')).join('\n')+'\nTermux بيئة Android وليست Kali؛ لا تفترضي أن أوامر root أو systemd أو حزم Kali متاحة. لا تنفذي أوامر تلقائياً. المصادر: https://www.gnu.org/software/coreutils/manual/ | https://manpages.debian.org/ | https://github.com/termux/termux-packages/wiki';
}
