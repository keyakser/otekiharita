"""On beş eşitsizlik haritasını haritalar.json'a "Eşitsizlik" grubuyla alır: python3 araclar/esitlik_kat.py"""
import json
from pathlib import Path
K=Path(__file__).resolve().parent.parent;P=K/'haritalar.json';h=json.loads(P.read_text());H=h['haritalar']
L='pasta merdiven aysonu ekmek ikibebek oda sinav cuzdan ucurum isik mahalle katlar veren yardim kayitdisi'.split()
EK={'mahalle':{'metin':'Şişli’de yan yana iki mahalle: birinde 1.000 kişiye 74 yardım alan hane düşüyor, ötekinde 2. Planı sürükleyin, yakınınızdaki sınırı bulun.'}}
g=next((q for q in h['gruplar'] if q['ad']=='Eşitsizlik'),None)
if not g:
    g={'ad':'Eşitsizlik','h':[]};i=[q['ad'] for q in h['gruplar']].index('Emek ve para');h['gruplar'].insert(i,g)
g['h']=[]
for a in L:
    p=K/'ham'/a/'tanim.json'
    if not p.exists():print('yok',a);continue
    t=json.loads(p.read_text())[a];t.pop('grup',None);t.update(EK.get(a,{}));assert not [k for k,v in H.items() if v['sinif']==t['sinif'] and k!=a],a
    if any(v['renk']['z']==t['renk']['z'] and k!=a for k,v in H.items()):print('aynı renk',a)
    t['ilgi']=[x for x in t['ilgi'] if (K/'kaynak'/x).exists()];H[a]=t;g['h'].append(a)
P.write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
E=K/'ingilizce/ana.json';e=json.loads(E.read_text());e['gruplar'].setdefault('Eşitsizlik','Inequality');E.write_text(json.dumps(e,ensure_ascii=False,indent=1)+'\n');print(len(g['h']))
