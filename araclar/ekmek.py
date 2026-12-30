# Bir ekmek kaç dakika? Fiyat / (net asgari ücret / 195 saat). -> kaynak/ekmek/veri.json
import csv,json,glob,sys,re
from pathlib import Path
K=Path(__file__).resolve().parent.parent;H=K/'ham/ekmek';sys.path.insert(0,str(H));from bolge26 import B
Y=list(range(2005,2027));SAAT=45*52/12
# kasım ayında geçerli net asgari ücret (ÇSGB tablosu, ham/kira/ucret/netbrut.pdf); 2010 sonrası kira haritasındaki diziyle karşılaştırılır
U=[350.15,380.46,419.15,503.26,546.48,599.12,658.95,739.79,803.68,891.03,1000.54,1300.99,1404.06,1603.12,2020.90,2324.71,2825.90,5500.35,11402.32,17002.12,22104.67,28075.50]
kira=json.load(open(K/'kaynak/kira/veri.json'));assert all(abs(a-b)<.02 for a,b in zip(U[5:],kira['asgari'])),kira['asgari']
F={}
for r in csv.DictReader(open(H/'madde.csv')):F[r['COICOP_2018'],r['TIME_PERIOD']]=float(r['OBS_VALUE'])
I={}
for f in sorted(glob.glob(str(H/'tt09_*.csv'))):
    for r in csv.DictReader(open(f)):
        if r['DEGISIM']=='1' and r['OBS_VALUE']:I[r['COICOP_2018'],r['TIME_PERIOD']]=float(r['OBS_VALUE'])
k=lambda D,c:[D.get((c,f'{y}-11')) for y in Y]
kur=lambda L:[None if v is None else float(f'{v:.5g}') for v in L]
ek=k(I,'01113');et=k(I,'01122')
O={}
# 1) TL fiyatı doğrudan yayımlananlar
O['benzin']=kur(k(F,'0722201'));O['elektrik']=kur([v*100 for v in k(F,'0451001')]);O['gaz']=kur([v*100 for v in k(F,'0452101')])
# 2) 2026 fiyatı bilinen, geçmişi TÜİK sınıf endeksiyle hesaplananlar. Ekmek: nisanda 17,50 lira oldu, kasımda aynıydı.
E4=I['01113','2026-04'];O['ekmek']=kur([17.5*v/E4 for v in ek[:-1]]+[17.5])
O['et']=kur([600*v/I['01122','2026-06'] for v in et[:-1]]+[600])
print('denetim: ekmek Kasım 2025 hesap',O['ekmek'][-2],'tarife 15')
# 3) fiyatı yayımlanmayanlar: 2005 = 60 dakika
G={}
for ad,c in(('yumurta','01148'),('cay','01230'),('sut','01141'),('buzdolabi','05311')):
    v=k(I,c);assert all(v),c;G[ad]=[round(60*(v[i]/v[0])/(U[i]/U[0]),1) for i in range(len(Y))]
# bölge genel fiyat düzeyi
P={}
for r in csv.DictReader(open(H/'fde_genel.csv')):P.setdefault(r['REF_AREA'],{})[int(r['TIME_PERIOD'])]=float(r['OBS_VALUE'])
YB=list(range(2008,2026));assert set(P)=={'TR',*B} and all(set(v)>=set(YB) for v in P.values())
il={}
for p in range(1,82):
    q=kira['il'][str(p)];il[p]={'m2':q['m2'][:],'kira':q['kira'][8:]}
o={'bas':2005,'son':2026,'saat':SAAT,'ucret':U,'tl':O,'goreli':G,'bolge':[{'il':v,'p':[P[b][y] for y in YB]} for b,v in B.items()],'bbas':2008,'il':il,'tr':{'m2':kira['il']['0']['m2'],'kira':kira['il']['0']['kira'][8:]}}
json.dump(o,open(K/'kaynak/ekmek/veri.json','w'),separators=(',',':'))
d=lambda tl,i:tl/(U[i]/SAAT)*60
for n,v in O.items():print(n,'TL',v[0],v[-1],'dk',[round(d(v[i],i),1) for i in(0,5,10,13,16,17,20,21)])
for n,v in G.items():print(n,v[0],v[10],v[-1],min(v),Y[v.index(min(v))],max(v),Y[v.index(max(v))])
for a in('tr','34','4','48','65'):
    q=o['tr'] if a=='tr' else il[int(a)];print(a,'ev yılı',[round(x*100/U[5+i]/12,1) if x else None for i,x in enumerate(q['m2'])][::4],'kira saat',[round(x*100/U[13+i]*SAAT) if x else None for i,x in enumerate(q['kira'])])
print({b:round(60*P[b][2025]/100,1) for b in P})
