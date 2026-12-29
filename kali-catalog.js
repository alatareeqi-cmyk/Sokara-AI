// Curated Kali documentation index; this file contains knowledge, not executable tools.
const rows = [
["apktool","Android","فك موارد APK وتحويل كود Dalvik إلى Smali وإعادة بناء الحزمة","apktool apk اندرويد smali"],
["jadx","Android","عرض كود DEX بصيغة Java تقريبية وتحليل موارد Android","jadx dex java اندرويد"],
["ghidra","Reverse engineering","تحليل البرامج المترجمة وتفكيكها ودراسة بنيتها","ghidra هندسة عكسية binary"],
["rizin","Reverse engineering","تحليل الملفات الثنائية وفحص البنية والتعليمات","rizin binary"],
["binwalk3","Firmware","تحديد أنواع الملفات المضمنة داخل صور firmware","binwalk firmware فيرموير"],
["yara","Malware analysis","تصنيف الملفات محلياً باستخدام قواعد أنماط نصية وثنائية","yara malware برمجيات خبيثة"],
["pdfid","Malware analysis","فحص مؤشرات محتملة في ملفات PDF","pdfid pdf"],
["lynis","System hardening","مراجعة إعدادات أمان أنظمة Linux وUnix","lynis linux لينكس"],
["nmap","Network","جرد خدمات الشبكة وتقييم إعداداتها ضمن نطاق مصرح","nmap شبكة منافذ"],
["tcpdump","Network","قراءة وتحليل حركة الشبكة المصرح بجمعها","tcpdump pcap شبكة"],
["wireshark","Network","تحليل ملفات وحزم الشبكة وفهم البروتوكولات","wireshark pcap شبكة"],
["sleuthkit","Forensics","تحليل صور الأقراص وأنظمة الملفات والأدلة الرقمية","sleuthkit forensics أدلة"],
["autopsy","Forensics","واجهة رسومية لتحليل الأدلة الرقمية","autopsy forensics"],
["sqlitebrowser","Database","فحص وتحرير قواعد بيانات SQLite","sqlitebrowser sqlite قاعدة بيانات"]
];
export const KALI_TOOLS = rows.map(([name,category,description,aliases]) => ({
 name,category,description,aliases,source:"https://www.kali.org/tools/"+name+"/"
}));
export function findKaliReferences(query) {
 const q=String(query||"").toLowerCase();
 const words=q.split(/[^a-z0-9\u0600-\u06ff]+/u).filter(w=>w.length>2);
 const broad=/kali|كالي|ادوات|أدوات|tools|linux|لينكس/i.test(q);
 const generic=new Set(["linux","لينكس","kali","كالي","tools","ادوات","أدوات"]);
 const hits=KALI_TOOLS.filter(t=>q.includes(t.name)||t.aliases.split(" ").some(a=>a.length>3&&!generic.has(a)&&words.includes(a)));
 if(!hits.length&&!broad)return "";
 const selected=hits.length?hits:KALI_TOOLS;
 return "فهرس Kali الرسمي المصغر (معرفة فقط، لا يعني تثبيت الأدوات أو تنفيذها):\n"+
 selected.map(t=>t.name+" | "+t.category+" | "+t.description+" | "+t.source).join("\n")+
 "\nالفهرس الرسمي الكامل: https://www.kali.org/tools/all-tools/\nلا تدّعي تثبيت أي أداة دون تحقق من بيئة التنفيذ. استخدمي الشرح والتحليل الدفاعي، ولا تنفذي أو توجهي لاختراق حسابات أو شبكات غير مصرح بها.";
}
