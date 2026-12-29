// Sokara: opt-in, network-isolated smoke testing for generated HTML projects.
(function(){
  "use strict";
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const safeScript=s=>s.replace(/<\/script/gi,"<\\/script");
  function resolve(base,ref){
    if(!ref||/^(?:#|data:|blob:)/i.test(ref))return null;
    if(/^(?:[a-z]+:|\/\/)/i.test(ref))throw Error("مورد خارجي غير مسموح: "+ref);
    const parts=ref.startsWith("/")?[]:base.split("/").slice(0,-1);
    for(const p of ref.split(/[?#]/)[0].split("/")){
      if(!p||p===".")continue;
      if(p===".."){if(!parts.length)throw Error("مسار خارج المشروع");parts.pop();}
      else parts.push(p);
    }
    return parts.join("/");
  }
  window.sokaraTestProject=async function(id,host,button){
    if(button.disabled)return;
    button.disabled=true;
    const panel=document.createElement("section");
    panel.style.cssText="margin-top:10px;padding:12px;border:1px solid #888;border-radius:12px";
    const status=document.createElement("div");status.textContent="جاري تحميل المشروع وتجهيز بيئة الاختبار...";
    panel.append(status);host.append(panel);
    let frame,listener,timer;
    try{
      if(!window.JSZip)throw Error("مكتبة قراءة ZIP غير متاحة");
      const response=await fetch("/api/project/download?id="+encodeURIComponent(id),{cache:"no-store"});
      if(!response.ok)throw Error("تعذر تحميل المشروع: "+response.status);
      const buffer=await response.arrayBuffer();
      if(buffer.byteLength>1500000)throw Error("حجم المشروع يتجاوز حد الاختبار");
      const zip=await JSZip.loadAsync(buffer,{checkCRC32:true});
      const entries=Object.values(zip.files).filter(f=>!f.dir);
      if(entries.length>10)throw Error("عدد الملفات يتجاوز حد الاختبار");
      const files=new Map();
      for(const f of entries)files.set(f.name,await f.async("string"));
      const entry=files.has("index.html")?"index.html":[...files.keys()].find(p=>/\/index\.html$/i.test(p));
      if(!entry)throw Error("لا توجد واجهة index.html قابلة للاختبار");
      const doc=new DOMParser().parseFromString(files.get(entry),"text/html");
      const unsupported=[],errors=[],clicks=[];
      const nonce=crypto.randomUUID();
      const bridge="const channel="+JSON.stringify(nonce)+";"+
        "const send=(kind,value)=>parent.postMessage({sokaraTest:channel,kind,value},'*');"+
        "addEventListener('error',e=>send('error',String(e.message||'Script error')));"+
        "addEventListener('unhandledrejection',e=>send('error',String(e.reason)));"+
        "addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.sokaraCommand!==channel)return;"+
        "if(e.data.command==='smoke'){const buttons=[...document.querySelectorAll('button,input[type=button],input[type=submit]')].filter(b=>!b.disabled).slice(0,20);"+
        "(async()=>{for(const b of buttons){try{b.click();send('click',b.textContent.trim()||b.value||b.id||'button');}catch(e){send('error',String(e));}await new Promise(r=>setTimeout(r,100));}send('done',buttons.length);})();}});";
      const csp=doc.createElement("meta");csp.httpEquiv="Content-Security-Policy";
      csp.content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none';";
      doc.head.prepend(csp);
      const boot=doc.createElement("script");boot.textContent=bridge;doc.head.insertBefore(boot,csp.nextSibling);
      for(const el of [...doc.querySelectorAll("link[href]")]){
        const ref=el.getAttribute("href");
        if(!/\bstylesheet\b/i.test(el.rel)){unsupported.push("رابط غير مختبر: "+ref);el.remove();continue;}
        const p=resolve(entry,ref);
        if(!p||!files.has(p))throw Error("ملف CSS مفقود: "+ref);
        const style=doc.createElement("style");style.textContent=files.get(p).replace(/<\/style/gi,"<\\/style");el.replaceWith(style);
      }
      for(const el of [...doc.querySelectorAll("script[src]")]){
        const ref=el.getAttribute("src");
        if(el.type==="module")throw Error("اختبار الوحدات ES modules غير مدعوم حالياً");
        if(el.async||el.defer)unsupported.push("ترتيب تحميل خاص غير مختبر: "+ref);
        const p=resolve(entry,ref);
        if(!p||!files.has(p))throw Error("ملف JavaScript مفقود: "+ref);
        const script=doc.createElement("script");script.textContent=safeScript(files.get(p));el.replaceWith(script);
      }
      if(doc.querySelector('script[type="module"],script[type="importmap"]'))throw Error("اختبار الوحدات ES modules غير مدعوم حالياً");
      for(const el of doc.querySelectorAll("img[src],iframe[src],video[src],audio[src]")){
        unsupported.push("مورد وسائط غير مختبر: "+el.getAttribute("src"));el.removeAttribute("src");
      }
      let finish;
      const done=new Promise(r=>finish=r);
      listener=e=>{
        if(e.source!==frame.contentWindow||e.data?.sokaraTest!==nonce)return;
        if(e.data.kind==="error")errors.push(String(e.data.value));
        if(e.data.kind==="click")clicks.push(String(e.data.value));
        if(e.data.kind==="done")finish();
      };
      addEventListener("message",listener);
      frame=document.createElement("iframe");frame.setAttribute("sandbox","allow-scripts");
      frame.title="معاينة اختبار مشروع سُكّرة";
      frame.style.cssText="width:100%;height:280px;border:1px solid #888;background:white;margin-top:8px";
      const loaded=new Promise((resolve,reject)=>{frame.onload=resolve;timer=setTimeout(()=>reject(Error("انتهت مهلة تحميل المشروع")),5000);});
      frame.srcdoc="<!doctype html>"+doc.documentElement.outerHTML;
      panel.append(frame);
      await loaded;clearTimeout(timer);
      status.textContent="جاري مراقبة الأخطاء وتجربة الأزرار...";
      await wait(1000);
      frame.contentWindow.postMessage({sokaraCommand:nonce,command:"smoke"},"*");
      let timeout=false;
      await Promise.race([done,wait(5000).then(()=>{timeout=true;})]);
      await wait(500);
      const lines=["تقرير اختبار سُكّرة","واجهة الاختبار: "+entry,"تحميل الواجهة: ناجح","الأزرار المجربة: "+clicks.length,...clicks.map(c=>"- "+c),"أخطاء التشغيل المرصودة: "+errors.length,...errors.map(e=>"- "+e),"الموارد غير المختبرة: "+unsupported.length,...unsupported.map(e=>"- "+e),"اكتمال اختبار الأزرار: "+(timeout?"انتهت المهلة":"نعم"),"هذا اختبار دخان محدود وليس ضماناً لصحة منطق اللعبة أو كل وظائفها."];
      status.textContent=errors.length?"تم الاختبار واكتشاف "+errors.length+" خطأ تشغيل.":timeout?"انتهت مهلة الاختبار.":unsupported.length?"لم تظهر أخطاء تشغيل، لكن توجد موارد غير مختبرة.":"لم تظهر أخطاء تشغيل في الاختبار المحدود.";
      const pre=document.createElement("pre");pre.textContent=lines.slice(2).join("\n");pre.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px";panel.append(pre);
      const download=document.createElement("a");
      const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));
      download.href=url;download.download="Sokara-runtime-report.txt";download.textContent="تنزيل تقرير الاختبار";panel.append(download);
      setTimeout(()=>URL.revokeObjectURL(url),300000);
    }catch(e){status.textContent="لم يكتمل الاختبار: "+String(e.message||e);}
    finally{clearTimeout(timer);if(listener)removeEventListener("message",listener);button.disabled=false;}
  };
})();
