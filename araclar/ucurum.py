# İki Türkiye: TÜİK il kişi başı GSYH (ABD doları, 2004-2025) + Dünya Bankası kişi başı GSYH. -> kaynak/ucurum/veri.json
import csv,json,sys
from pathlib import Path
K=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(K/'ham/ekmek'));from bolge26 import IL3
Y=list(range(2004,2026));D={}
for r in csv.DictReader(open(K/'ham/ilce/kisibasi.csv')):
    if r['UNIT_MEASURE']=='USD' and int(r['TIME_PERIOD']) in Y:D[r['REF_AREA'],int(r['TIME_PERIOD'])]=float(r['OBS_VALUE'])
il={IL3[k]:[round(D[k,y]) for y in Y] for k in IL3};tr=[round(D['TR',y]) for y in Y]
# ikinci yol: ilçe haritasına ayrı bir betikle çıkarılmış sayılar
E=json.load(open(K/'kaynak/ilce/veri.json'));fark=[(k,y) for k in il for y,a,b in zip(Y,il[k],E['il'][str(k)]['usd']) if abs(a-b)>1];print('ilçe haritasıyla fark',len(fark),fark[:5]);assert not fark
A=json.load(open(K/'ham/ucurum/adlar.json'));P={};W={}
for x in json.load(open(K/'ham/ucurum/wb_nufus.json'))[1]:
    if x['value'] and x['countryiso3code'] in A:P[x['countryiso3code']]=max(P.get(x['countryiso3code'],0),x['value'])
for x in json.load(open(K/'ham/ucurum/wb_gdppc.json'))[1]:
    if x['value'] and x['countryiso3code'] in A:W.setdefault(x['countryiso3code'],{})[int(x['date'])]=x['value']
DUZ={'COD':('Demokratik Kongo','DR Congo'),'COG':('Kongo Cumhuriyeti','Republic of the Congo'),'CIV':('Fildişi Sahili','Côte d’Ivoire'),'PSE':('Filistin','Palestine'),'HKG':('Hong Kong','Hong Kong'),'MMR':('Myanmar','Myanmar'),'BIH':('Bosna-Hersek','Bosnia and Herzegovina'),'MKD':('Kuzey Makedonya','North Macedonia'),'TTO':('Trinidad ve Tobago','Trinidad and Tobago')}
ul=[]
for c,v in sorted(W.items()):
    if c=='TUR' or P.get(c,0)<1e6 or len(v)<10:continue
    a,b=DUZ.get(c,A[c][1:]);ul.append([a,b,[round(v[y]) if y in v else None for y in Y]])
print(len(ul),'ülke; 2025 verisi olan',sum(1 for u in ul if u[2][-1]),[u[0] for u in ul])
o={'bas':2004,'son':2025,'il':{str(k):il[k] for k in sorted(il)},'tr':tr,'ulke':ul}
json.dump(o,open(K/'kaynak/ucurum/veri.json','w'),ensure_ascii=False,separators=(',',':'))
N={i['k']:i['n'] for i in json.load(open(K/'kaynak/ortak/geo/iller.json'))}
for y in(2004,2014,2020,2024,2025):
    i=y-2004;L=sorted(il,key=lambda k:-il[k][i]);a,b=L[0],L[-1]
    es=lambda v:min((u for u in ul if u[2][i]),key=lambda u:abs(__import__('math').log(u[2][i]/v)))
    print(y,N[a],il[a][i],es(il[a][i])[0],es(il[a][i])[2][i],'|',N[b],il[b][i],es(il[b][i])[0],es(il[b][i])[2][i],'oran',round(il[a][i]/il[b][i],2),'TR üstü il',sum(v[i]>tr[i] for v in il.values()))
print('en yüksek 6 2025',[(N[k],il[k][-1]) for k in sorted(il,key=lambda k:-il[k][-1])[:6]],'en düşük 6',[(N[k],il[k][-1]) for k in sorted(il,key=lambda k:il[k][-1])[:6]])
print('oran dizisi',[round(max(v[i] for v in il.values())/min(v[i] for v in il.values()),2) for i in range(22)])
# komşu iller arasındaki en büyük oran (ortak sınır noktasına bakar)
from collections import defaultdict
G={}
for f in json.load(open(K/'kaynak/ortak/geo/iller.json')):
    s=set()
    for r in f['r']:
        x,y=r[0],r[1];s.add((x//6,y//6))
        for i in range(2,len(r),2):x+=r[i];y+=r[i+1];s.add((x//6,y//6))
    G[f['k']]=s
kom=[(a,b) for a in G for b in G if a<b and len(G[a]&G[b])>=3]
kk=sorted(kom,key=lambda q:-max(il[q[0]][-1],il[q[1]][-1])/min(il[q[0]][-1],il[q[1]][-1]))[:6]
print('komşu',len(kom),[(N[a],N[b],round(max(il[a][-1],il[b][-1])/min(il[a][-1],il[b][-1]),2)) for a,b in kk])
a,b=kk[0];o['komsu']=[a,b] if il[a][-1]>il[b][-1] else [b,a];json.dump(o,open(K/'kaynak/ucurum/veri.json','w'),ensure_ascii=False,separators=(',',':'))
