"""Sokara APK engine: offline inspection, decoded-source export and controlled rebuild.
Run only on APKs you own or are authorized to modify. Never execute APK code.
"""
import hashlib, io, json, os, shutil, subprocess, tempfile, zipfile
from pathlib import Path, PurePosixPath
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

app = FastAPI(title="Sokara APK Engine")
ORIGINS = [s for s in os.getenv("SOKARA_ORIGINS","http://localhost:8000").split(",") if s]
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["GET","POST"], allow_headers=["Authorization","Content-Type"])
MAX_APK = 100 * 1024 * 1024
MAX_EXPANDED = 1024 * 1024 * 1024
MAX_ENTRIES = 20000
MAX_EDIT = 4 * 1024 * 1024
TOKEN = os.getenv("SOKARA_TOKEN","")
KEYSTORE = os.getenv("SOKARA_KEYSTORE","/keys/sokara.jks")
PASS = os.getenv("SOKARA_KEY_PASSWORD","")
ALIAS = os.getenv("SOKARA_KEY_ALIAS","sokara")
TOOLS = ["apktool","jadx","aapt","apksigner","zipalign"]

def authorize(auth):
    if not TOKEN or auth != "Bearer " + TOKEN:
        raise HTTPException(401, "Invalid or missing engine token")

def run(args, timeout=240):
    p = subprocess.run(args, capture_output=True, text=True, timeout=timeout, env={**os.environ,"JAVA_TOOL_OPTIONS":"-Xmx1536m"})
    if p.returncode:
        raise RuntimeError((p.stderr or p.stdout)[-6000:])
    return p.stdout[-200000:]

async def save(upload, path, limit):
    total=0
    with open(path,"wb") as out:
        while chunk:=await upload.read(1024*1024):
            total+=len(chunk)
            if total>limit: raise HTTPException(413,"File too large")
            out.write(chunk)
    return total

def inspect(apk):
    with zipfile.ZipFile(apk) as z:
        infos=z.infolist()
        if len(infos)>MAX_ENTRIES or sum(i.file_size for i in infos)>MAX_EXPANDED: raise ValueError("APK expansion limit exceeded")
        for i in infos:
            p=PurePosixPath(i.filename)
            if p.is_absolute() or ".." in p.parts or "\\" in i.filename: raise ValueError("Unsafe APK path")
        names=[i.filename for i in infos]
        if "AndroidManifest.xml" not in names: raise ValueError("Missing Android manifest")
        return names

def report(apk,names):
    return {
        "sha256": hashlib.sha256(apk.read_bytes()).hexdigest(),
        "size":apk.stat().st_size,
        "entries":len(names),
        "dex":[n for n in names if n.endswith(".dex")],
        "native_libraries":[n for n in names if n.startswith("lib/") and n.endswith(".so")],
        "manifest":run(["aapt","dump","badging",str(apk)]),
        "permissions":run(["aapt","dump","permissions",str(apk)]),
        "signature_verification":verify(apk),
        "limitations":["JADX output is reconstructed Java, not original source","Native code and obfuscated names may not be recoverable","APK is never executed","A rebuilt APK must be signed with a new or authorized key"]
    }

def verify(apk):
    try: return {"valid":True,"details":run(["apksigner","verify","--verbose","--print-certs",str(apk)])}
    except RuntimeError as e: return {"valid":False,"details":str(e)}

def decode(apk,root):
    smali=root/"decoded"; java=root/"java"
    run(["apktool","d","-f",str(apk),"-o",str(smali)])
    with zipfile.ZipFile(apk) as z:
        has_dex=any(n.endswith(".dex") for n in z.namelist())
    if has_dex:
        run(["jadx","--no-res","-d",str(java),str(apk)])
    else:
        java.mkdir()
        (java/"README.txt").write_text("No DEX bytecode found; this APK has no Java source to decompile.")
    return smali,java

def source_bundle(root,report_data):
    path=root/"sokara-apk-source.zip"
    total=0
    with zipfile.ZipFile(path,"w",zipfile.ZIP_DEFLATED) as z:
        z.writestr("report.json",json.dumps(report_data,ensure_ascii=False,indent=2))
        for folder in ("decoded","java"):
            for f in (root/folder).rglob("*"):
                if f.is_symlink(): raise ValueError("Symlink not allowed")
                if f.is_file():
                    total+=f.stat().st_size
                    if total>MAX_EXPANDED: raise ValueError("Decoded project too large")
                    z.write(f,f.relative_to(root).as_posix())
    return path

def apply_edits(decoded, edits):
    if not isinstance(edits,dict) or not edits: raise ValueError("No edits supplied")
    if len(edits)>100: raise ValueError("Too many edited files")
    total=0
    for name,content in edits.items():
        p=PurePosixPath(name)
        if not isinstance(name,str) or p.is_absolute() or ".." in p.parts or "\\" in name or not isinstance(content,str): raise ValueError("Invalid edit path or content")
        if p.suffix.lower() not in {".smali",".xml",".yml",".yaml",".json",".txt",".html",".css",".js"}: raise ValueError("Only decoded text files may be edited")
        target=decoded.joinpath(*p.parts)
        if not target.is_file() or target.is_symlink(): raise ValueError("Edit target must be an existing decoded file: "+name)
        if any(x.is_symlink() for x in target.parents if x!=decoded.parent): raise ValueError("Symlink not allowed")
        data=content.encode()
        total+=len(data)
        if total>MAX_EDIT: raise ValueError("Edits too large")
        target.write_bytes(data)

def sign(unsigned,root):
    if not PASS or not Path(KEYSTORE).is_file(): raise ValueError("Signing key is not configured")
    aligned=root/"aligned.apk"; signed=root/"sokara-edited.apk"
    run(["zipalign","-f","-p","4",str(unsigned),str(aligned)])
    run(["apksigner","sign","--ks",KEYSTORE,"--ks-key-alias",ALIAS,"--ks-pass","env:SOKARA_KEY_PASSWORD","--key-pass","env:SOKARA_KEY_PASSWORD","--out",str(signed),str(aligned)])
    result=verify(signed)
    if not result["valid"]: raise RuntimeError("Signature verification failed")
    return signed

def cleanup(path): shutil.rmtree(path,ignore_errors=True)

@app.get("/health")
def health():
    return {"ready":all(shutil.which(t) for t in TOOLS),"tools":{t:shutil.which(t) for t in TOOLS},"signing_configured":bool(PASS and Path(KEYSTORE).is_file())}

@app.post("/analyze")
async def analyze(file:UploadFile=File(...),authorization:str|None=Header(None)):
    authorize(authorization)
    root=Path(tempfile.mkdtemp(prefix="sokara-"))
    try:
        apk=root/"input.apk"
        await save(file,apk,MAX_APK)
        names=inspect(apk)
        data=report(apk,names)
        decode(apk,root)
        bundle=source_bundle(root,data)
        return FileResponse(bundle,media_type="application/zip",filename="sokara-apk-source.zip",background=BackgroundTask(cleanup,root))
    except HTTPException: cleanup(root); raise
    except Exception as e: cleanup(root); raise HTTPException(400,str(e)[:2000])

@app.post("/build")
async def build(file:UploadFile=File(...),edits:UploadFile=File(...),authorization:str|None=Header(None)):
    authorize(authorization)
    root=Path(tempfile.mkdtemp(prefix="sokara-"))
    try:
        apk=root/"input.apk"; changes=root/"edits.json"
        await save(file,apk,MAX_APK); await save(edits,changes,MAX_EDIT)
        inspect(apk)
        decoded=root/"decoded"
        run(["apktool","d","-f",str(apk),"-o",str(decoded)])
        apply_edits(decoded,json.loads(changes.read_text()))
        unsigned=root/"unsigned.apk"
        run(["apktool","b",str(decoded),"-o",str(unsigned)])
        signed=sign(unsigned,root)
        return FileResponse(signed,media_type="application/vnd.android.package-archive",filename="sokara-edited.apk",background=BackgroundTask(cleanup,root))
    except HTTPException: cleanup(root); raise
    except Exception as e: cleanup(root); raise HTTPException(400,str(e)[:2000])
