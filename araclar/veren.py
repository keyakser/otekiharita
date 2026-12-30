"""Veren, alan: ham/veren/{tablo,tur}.json + nüfus -> kaynak/veren/veri.json   (python3 araclar/veren.py)
Birim: bin TL, yıl sonu birikimli, cari fiyat. İki yoldan denetim: iller+Merkez = Muhasebat'ın Toplam satırı; vergi tablosu = gelir tablosunun vergi sütunu; gider tablosu = karşılaştırma tablosu (cikar.py)."""
import json,csv
from ortakveri import K,IL,yaz
H=K/'ham/veren';T=json.load(open(H/'tablo.json'));R=json.load(open(H/'tur.json'));Y=[str(y) for y in range(2007,2026)]
N={}
for r in csv.DictReader(open(K/'ham/goc/t30.csv')):
    if r.get('ADNKS_GOSTERGE')=='NUFUS':N[r['IKAMET_YERI'],r['TIME_PERIOD']]=float(r['OBS_VALUE'])
kod=sorted({a for a,_ in N});print(kod[:5],len(kod))
TR='_T' if '_T' in kod else 'TR'
from pathlib import Path
import sys
g=lambda d,k:[d[y][k] for y in Y]
def nuf(k):return [int(N[KD[k],y]) for y in Y]
GO=json.load(open(K/'kaynak/goc/veri.json'));KD={k:next(a for a in kod if a!=TR and all(N[a,str(y)]==GO['nuf'][k-1][i] for i,y in enumerate(GO['yil']))) for k in IL} # TÜİK bölge kodu, nüfus dizisinin tamamı eşlenerek
o={'yil':[int(y) for y in Y],'il':{},'merkez':{k:g(T['merkez'],k) for k in('v','gi','faiz','cari','ser','per')},'toplam':{k:g(T['toplam'],k) for k in('ge','v','gi','faiz','cari','ser','per')},'nufus':[int(N[TR,y]) for y in Y]}
for k in IL:
    d=T['il'][str(k)];t=R[f'{k:02d}']
    o['il'][k]={'v':g(d,'v'),'g':g(d,'gi'),'s':g(d,'ser'),'p':g(d,'per'),'n':nuf(k),'t':[t['kazanc'],t['kdv'],t['otv'],t['ithal'],t['bsmv'],t['vergi'],t['petrol'],t['tutun'],t['tasit']]}
for i,y in enumerate(Y):
    for a,b in(('v','v'),('g','gi'),('s','ser'),('p','per')):
        S=sum(v[a][i] for v in o['il'].values())+o['merkez'][b][i];assert abs(S-o['toplam'][b][i])<100,(y,a,S,o['toplam'][b][i])
    assert sum(v['n'][i] for v in o['il'].values())==o['nufus'][i],y
o['tur']=[sum(v['t'][i] for v in o['il'].values()) for i in range(9)]
yaz('veren',o)
