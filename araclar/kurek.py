#!/usr/bin/env python3
"""Küreği al: kazı verisini (kaynak/kazi) on bir katmana böler, ülkenin dış çizgisini çıkarır -> kaynak/kurek/veri.json
Çalıştırma: ~/Projeler/yer-adlari-video/harita/araclar/venv/bin/python araclar/kurek.py (shapely gerekir)"""
import json,sys
from pathlib import Path
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
sys.path.insert(0,str(Path(__file__).resolve().parent));import ortakveri as O
K=Path(__file__).resolve().parent.parent;D=json.loads((K/'kaynak/kazi/veri.json').read_text());C={c['k']:c for c in D['cag']}
# katman: (kimlik, ad, uygarlıklar). Asur iki dönemli: yerin kendi aralığına göre Tunç ya da Demir Çağı.
KAT=[('cum','Cumhuriyet',[]),('osm','Osmanlı',['osm']),('sel','Selçuklu ve Beylikler',['sel','bey']),('biz','Bizans',['biz','ara','erm']),('rom','Roma',['rom']),('hel','Helenistik',['hel','kom']),
 ('dem','Demir Çağı',['gec','fri','ura','lid','lik','kar','yun','per']),('tun','Tunç Çağı',['tun','hit','hur','myk']),('kal','Bakır Çağı',['kal']),('neo','Cilalı Taş Çağı',['neo']),('pal','Yontma Taş Çağı',['pal'])]
NO={u:i for i,(_,_,L) in enumerate(KAT) for u in L}
kes=lambda a,b:any(x[0]<=y[1] and y[0]<=x[1] for x in a for y in b)
# otomatik çıkarımda yanlış çıkanlar (Vikipedi metni okunarak düzeltildi): sayfa yerleşimi değil bölgeyi ya da insanlığın genel geçmişini anlatıyor
CIKAR={'seleucia-pieria':{'pal'},'cafer-hoyuk':{'pal'}}
def katmanlar(p):
    s=set();p['uy']=[u for u in p['uy'] if u not in CIKAR.get(p['id'],())]
    for u in p['uy']:
        if u=='asu':
            if kes(p['ar'],[[-1950,-1750]]): s.add(7)
            if kes(p['ar'],[[-883,-700]]): s.add(6)
        else: s.add(NO[u])
    return sorted(s)
kat=[]
for k,ad,L in KAT:
    A=[r for u in L for r in C[u].get('aralik',[])]
    r={'k':k,'ad':ad,'uy':[C[u]['ad'] for u in L]}
    # aralık: katmanın adını taşıyan uygarlıkların başı ve sonu (veriden)
    ana={'cum':None,'osm':['osm'],'sel':['sel','bey'],'biz':['biz'],'rom':['rom'],'hel':['hel'],'dem':['gec','fri','per'],'tun':['tun'],'kal':['kal'],'neo':['neo'],'pal':['pal']}[k]
    r['b'],r['s']=(1923,None) if not ana else (min(C[u]['aralik'][0][0] for u in ana),max(C[u]['aralik'][-1][1] for u in ana))
    if k=='osm': r['s']=None # veri 1500'de kesiliyor, dönem değil
    kat.append(r)
yer=[]
for p in D['noktalar']:
    if not p.get('uy'): continue
    x,y=O.dunya(p['lo'],p['la']);e=p.get('bas')
    q={'id':p['id'],'ad':p['ad'],'il':p['il'],'la':round(p['la'],4),'lo':round(p['lo'],4),'x':round(x),'y':round(y),'t':p['t'],'alt':p['alt'],'k':katmanlar(p),'uy':[C[u]['ad'] for u in p['uy']],'e':p['ar'][0][0],'bas':e,'son':p.get('son'),'metin':p.get('metin'),'v':p.get('v'),'q':None if p.get('v') else p.get('q'),'ge':None if p.get('kesin') else 1}
    assert q['k'],p['ad'];yer.append({a:b for a,b in q.items() if b is not None})
# ülkenin dış çizgisi (iller.json ile aynı birim)
P=[]
for f in O.coz('iller.json'):
    for h in f['h']:
        if len(h)>3: P.append(Polygon(h).buffer(.35))
U=unary_union(P).buffer(-.3).simplify(.55);L=[g for g in (U.geoms if isinstance(U,MultiPolygon) else [U]) if g.area>14]
dis=[[round(v*4) for x,y in list(g.exterior.coords)[:-1] for v in (x,y)] for g in L]
V={'kat':kat,'yer':yer,'dis':dis,'tarihsiz':len(D['noktalar'])-len(yer),'il':O.IL}
O.yaz('kurek',V)
if __name__=='__main__':
    from collections import Counter
    c=Counter(k for p in yer for k in p['k']);il=Counter(p['il'] for p in yer)
    for i,k in enumerate(kat):print(i,k['ad'],k['b'],k['s'],c[i],sum(1 for p in yer if i in p['k'] and p.get('metin')))
    print(len(yer),'yer; hiç yeri olmayan iller:',[O.IL[i] for i in O.IL if not il[i]],'dış çizgi',[len(d)//2 for d in dis])
