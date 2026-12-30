"""Sınav yarışı: MEB + TÜİK il verisi -> kaynak/sinav/veri.json (önce araclar/ikibebek.py)
Çalıştırma: ham/apartman/venv/bin/python araclar/sinav.py"""
import json
from pathlib import Path
K=Path(__file__).resolve().parent.parent;T=json.loads((K/'ham/ikibebek/tablo.json').read_text())['D']
A=['dio','ogo','oo','ort','kb25','y17','y17e','y17k','l','muh','muhe','muhk']
V={'alan':A,'il':{p:[round(T[p][a],0 if a=='kb25' else 2) for a in A] for p in T}}
C=K/'kaynak/sinav';C.mkdir(exist_ok=True);(C/'veri.json').write_text(json.dumps(V,separators=(',',':')));print(len(V['il']))
ad={str(i['k']):i['n'] for i in json.loads((K/'kaynak/ortak/geo/iller.json').read_text())}
# en iyi il çizgide, en kötü il 20 metre geride, aradakiler orantılı
OLC=[('dio',1),('ogo',1),('oo',-1),('ort',-1),('kb25',-1)];g={p:0 for p in ad}
for k,y in OLC:
    v=[T[p][k]*y for p in ad];a,b=min(v),max(v)
    for p in ad:g[p]+=(T[p][k]*y-a)/(b-a)*20
bas=sorted(ad,key=lambda p:g[p])
for f in('y17','muh'):
    son=sorted(ad,key=lambda p:-T[p][f]);n=81;d=[(bas.index(p)-son.index(p)) for p in ad]
    print(f,'sıra uyumu',round(1-6*sum(x*x for x in d)/(n*(n*n-1)),2));print('  yükselen',[(ad[p],bas.index(p)+1,son.index(p)+1) for p in sorted(ad,key=lambda p:son.index(p)-bas.index(p))[:6]]);print('  düşen',[(ad[p],bas.index(p)+1,son.index(p)+1) for p in sorted(ad,key=lambda p:bas.index(p)-son.index(p))[:6]])
print([(ad[p],round(g[p],1)) for p in bas[:3]+bas[-3:]])
