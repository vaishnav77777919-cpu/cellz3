import json,glob,os,urllib.request,concurrent.futures as cf
base="https://screenshot-to-interface-2792.lovable.app"
fs=glob.glob('src/**/*.asset.json',recursive=True)
def get(f):
    u=json.load(open(f))['url']; out='cloudflare-assets'+u
    if os.path.exists(out): return None
    os.makedirs(os.path.dirname(out),exist_ok=True)
    try:
        d=urllib.request.urlopen(urllib.request.Request(base+u,headers={"User-Agent":"curl/8.0"}),timeout=60).read(); open(out,'wb').write(d)
    except Exception as e: return u
fails=[x for x in cf.ThreadPoolExecutor(16).map(get,fs) if x]
print(len(fs),"fails",fails)
