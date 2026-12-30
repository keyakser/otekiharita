"""haritalar.json'a harita tanımı ekler ya da günceller: python3 tanim.py dosya.json  ({"ad": {...}, …})"""
import json,sys
from pathlib import Path
K=Path(__file__).resolve().parent.parent;D=json.loads((K/'haritalar.json').read_text())
for k,v in json.loads(Path(sys.argv[1]).read_text()).items():D['haritalar'][k]={**D['haritalar'].get(k,{}),**v};print(k)
(K/'haritalar.json').write_text(json.dumps(D,ensure_ascii=False,indent=1))
g=K/'araclar/gorsel.mjs';s=g.read_text()
for k in json.loads(Path(sys.argv[1]).read_text()):
    if f"{k}:'" not in s:s=s.replace("const JS={","const JS={%s:'',"%k)
g.write_text(s)
