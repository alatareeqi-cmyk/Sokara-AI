// Owner-only, fixed repository integration. Never expose the GitHub token.
const repo="alatareeqi-cmyk/Sokara-AI";
const headers=token=>({Authorization:"Bearer "+token,Accept:"application/vnd.github+json","User-Agent":"Sokara-AI","X-GitHub-Api-Version":"2022-11-28"});
const validPath=p=>typeof p==="string" && p.length<240 && !p.startsWith("/") && p.split("/").every(x=>x && x!=="." && x!==".." && /^[\w. -]+$/.test(x)) && /\.(js|mjs|html|css|json|py|md|yml|yaml|toml)$/i.test(p);
const decode=s=>new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));
const encode=s=>{const a=new TextEncoder().encode(s);let v="";for(let i=0;i<a.length;i+=8192)v+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(v)};
async function github(token,path,init={}) {
 const r=await fetch("https://api.github.com/repos/"+repo+path,{...init,headers:{...headers(token),...(init.body?{"Content-Type":"application/json"}:{})}});
 if(!r.ok) {if(r.status===404) throw Object.assign(new Error("File not found"),{status:404});if(r.status===409||r.status===422)throw Object.assign(new Error("File changed on GitHub; reload before saving"),{status:409});let detail=""; try { const data=await r.json(); const msg=String(data.message||""); if(/resource not accessible|integration.*access|protected branch|branch protection|ruleset|permission|bad credentials|expired|rate limit|secondary rate|abuse/i.test(msg)) detail=": "+msg; } catch {} throw Object.assign(new Error("GitHub request failed ("+r.status+")"+detail),{status:r.status===401||r.status===403?503:502});}
 return r.json();
}
export async function handleGitHub(request,env,action) {
 const h={"Cache-Control":"no-store"};const token=env.SOKARA_GITHUB_TOKEN;
 if(!token)return Response.json({error:"GitHub not configured. Add SOKARA_GITHUB_TOKEN as a Cloudflare secret."},{status:503,headers:h});
 try{
  const u=new URL(request.url);
  if(request.method==="GET"&&action==="list"){
   const dir=u.searchParams.get("dir")||"";
   if(dir && (dir.startsWith("/")||dir.split("/").some(x=>!x||x==="."||x===".."||!/^[\w. -]+$/.test(x))))throw Object.assign(new Error("Invalid directory"),{status:400});
   const data=await github(token,"/contents/"+dir.split("/").map(encodeURIComponent).join("/")+"?ref=main");
   if(!Array.isArray(data))throw Object.assign(new Error("Not a directory"),{status:400});
   return Response.json({items:data.filter(x=>x.type==="dir"||(x.type==="file"&&validPath(x.path)&&x.size<=300000)).map(x=>({path:x.path,type:x.type,size:x.size}))},{headers:h});
  }
  if(request.method==="GET"&&action==="read"){
   const p=u.searchParams.get("path");if(!validPath(p))throw Object.assign(new Error("Invalid path"),{status:400});
   const d=await github(token,"/contents/"+p.split("/").map(encodeURIComponent).join("/")+"?ref=main");
   if(d.type!=="file"||d.encoding!=="base64"||d.size>300000)throw Object.assign(new Error("File unavailable or too large"),{status:400});
   return Response.json({path:p,sha:d.sha,content:decode(d.content)},{headers:h});
  }
  if(request.method==="POST"&&action==="save"){
   if(request.headers.get("Origin")!==u.origin)throw Object.assign(new Error("Origin not allowed"),{status:403});
   if(Number(request.headers.get("Content-Length")||0)>450000)throw Object.assign(new Error("Request too large"),{status:413});
   const d=await request.json();if(!validPath(d.path)||!/^[a-f0-9]{40}$/.test(d.sha)||typeof d.content!=="string"||new TextEncoder().encode(d.content).length>300000)throw Object.assign(new Error("Invalid file or size"),{status:400});
   const result=await github(token,"/contents/"+d.path.split("/").map(encodeURIComponent).join("/"),{method:"PUT",body:JSON.stringify({message:"Edit "+d.path+" via Sokara (owner approved)",content:encode(d.content),sha:d.sha,branch:"main"})});
   return Response.json({path:d.path,sha:result.content.sha,commit:result.commit.sha},{headers:h});
  }
  return Response.json({error:"Method not allowed"},{status:405,headers:h});
 }catch(e){return Response.json({error:e.message||"Request failed"},{status:e.status||400,headers:h});}
}
