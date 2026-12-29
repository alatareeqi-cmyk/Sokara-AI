"""Build a read-only package metadata index from Kali's rolling repository."""
import gzip, json, pathlib, re, urllib.request
BASE="https://http.kali.org/kali/dists/kali-rolling/"
OUT=pathlib.Path("kali-index")
OUT.mkdir(exist_ok=True)
shards={}
for component in ("main","contrib","non-free","non-free-firmware"):
    url=BASE+component+"/binary-amd64/Packages.gz"
    req=urllib.request.Request(url,headers={"User-Agent":"Sokara-Kali-Index/1.0"})
    with urllib.request.urlopen(req,timeout=90) as response:
        raw=gzip.decompress(response.read()).decode("utf-8","replace")
    for block in raw.split("\n\n"):
        fields={}
        for line in block.splitlines():
            if line and not line[0].isspace() and ": " in line:
                k,v=line.split(": ",1); fields[k]=v
        name=fields.get("Package","")
        if not re.fullmatch(r"[a-z0-9][a-z0-9+.-]{0,100}",name): continue
        record={"n":name,"v":fields.get("Version",""),"s":fields.get("Section",""),
                "d":fields.get("Description","")[:240],"c":component,\n                "dep":fields.get("Depends","")[:1200],"home":fields.get("Homepage","")[:300],\n                "arch":fields.get("Architecture","") }
        shards.setdefault(name[0],{})[name]=record
for key,records in shards.items():
    (OUT/(key+".json")).write_text(json.dumps(records,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print("Indexed",sum(map(len,shards.values())),"packages")
