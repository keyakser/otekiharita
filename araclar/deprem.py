import csv,json,re,html,math,datetime as dt,sys
from pathlib import Path
from shapely.geometry import shape,Point,LineString
from shapely.strtree import STRtree
K=Path(__file__).resolve().parent.parent;H=K/'ham/deprem';C=K/'kaynak/deprem'
def w(lon,lat): return (lon+180)/360*65536-145*256,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*65536-94*256
ILC=json.load(open(K/'ham/geo/ilce_s.json'))['features'];ad={x['k']:x['ad'] for x in json.load(open(K/'kaynak/borc/iller.json'))};PL={v:k for k,v in ad.items()}
G=[shape(f['geometry']) for f in ILC];T=STRtree(G);M=[(g.representative_point().x,g.representative_point().y) for g in G]
def km(a,b,c,d): p=math.radians;return 6371*2*math.asin(math.sqrt(math.sin(p(d-b)/2)**2+math.cos(p(b))*math.cos(p(d))*math.sin(p(c-a)/2)**2))
def yer(lo,la):
    q=Point(lo,la);i=[j for j in T.query(q) if G[j].contains(q)]
    if i: f=ILC[i[0]]['properties'];return f"{f['n']}, {ad[f['k']]}",f['k']
    j=T.nearest(q);from shapely.ops import nearest_points as np_;a=np_(G[j],q)[0];d=km(lo,la,a.x,a.y);f=ILC[j]['properties'];return f"{f['n']}, {ad[f['k']]} ({max(1,round(d))} km uzağında)",(f['k'] if d<50 else 0)
Q=[];
for r in csv.DictReader(open(H/'usgs45.csv')):
    if r['type']!='earthquake': continue
    lo,la,m=float(r['longitude']),float(r['latitude']),float(r['mag']);y,k=yer(lo,la);x=w(lo,la)
    if k==0 and m<5.5: continue
    if not(0<x[0]<4096 and 0<x[1]<2048): continue
    Q.append({'t':r['time'][:16],'lo':lo,'la':la,'m':m,'d':round(float(r['depth'] or 0)),'y':y,'k':k,'x':[round(v,1) for v in x],'u':r['id']})
# hasar yapanlar: Kandilli listesi; 2014 sonrası NOAA/NCEI
# Kandilli listesinde 28.3.1970 03:48 yazan Alaşehir depremi 28 Mart 1969'dur (USGS kaydı ve listedeki sıra)
s=open(H/'koeri.html',errors='ignore').read()
R=[[re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',c))).strip() for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',r,re.S)] for r in re.findall(r'<tr.*?</tr>',s,re.S)][1:]
say=lambda s:int(s) if s and s.isdigit() else None
N=json.load(open(H/'ncei.json'))['items'];HS=[]
up=lambda s:s[:1]+s[1:].replace('I','ı').replace('İ','i').lower() if s.isupper() else s
for r in R:
    d,m,y=map(int,r[0].split('.'))
    if r[2].startswith('Alaşehir'): y=1969
    t=dt.date(y,m,d);o=say(r[5]);b=say(r[6])
    if not o and not b: continue
    ye=re.sub(r'\s*\(\s*([^)]+)\)?',lambda q:' ('+up(q[1].strip())+')',r[2]);ye=' '.join(up(p) if not p.startswith('(') else p for p in ye.split(' ')).replace('–',' – ').replace('  ',' ')
    ye={'Türk – iran Sınırı':'Türkiye–İran sınırı','Türk – İran Sınırı':'Türkiye–İran sınırı'}.get(ye,ye).replace('FethiyeRodos','Fethiye – Rodos').replace('Yozgat -kayseri','Yozgat – Kayseri').replace('Kars - Ermenistan','Kars – Ermenistan').replace('Kars - ermenistan','Kars – Ermenistan').replace('Varto-H','Varto – H').replace('Gerede-Ç','Gerede – Ç').replace('Çay - ','Çay – ').replace('Söke-B','Söke – B').replace('Kandilli-A','Kandilli – A').replace('Başyurt-K','Başyurt – K').replace('Ceyhan-M','Ceyhan – M').replace('Kars – ermenistan','Kars – Ermenistan')
    HS.append({'t':t,'y':ye,'mk':float(r[4]),'o':o,'b':b,'s':r[3],'kay':'KOERI'})
def bagla(h):
    # USGS'te ±1 gün, büyüklüğü en yakın ve en büyük olay; il adı geçiyorsa o ilde/yakınında olmalı
    A=[]
    for i,q in enumerate(Q):
        g=(dt.date.fromisoformat(q['t'][:10])-h['t']).days
        if -1<=g<=0 and abs(q['m']-h['mk'])<=1: A.append((abs(q['m']-h['mk']),i))
    il=[k for n,k in PL.items() if n.lower().replace('i̇','i') in h['y'].lower()]
    esk={'adapazarı':54,'antakya':31,'uşak':64,'afyon':3,'zonguldak':67,'istanbul':34,'izmir':35,'türk':0,'ermeni':36}
    il+= [v for k,v in esk.items() if k in h['y'].lower()]
    def uz(i):
        if not il or il==[0]: return 0
        return min(km(Q[i]['lo'],Q[i]['la'],*G_IL[k]) for k in il if k)
    A=[(a,i) for a,i in A if uz(i)<190];return min(A)[1] if A else None
from collections import defaultdict
B=defaultdict(list)
for f,(x,y) in zip(ILC,M): B[f['properties']['k']].append((x,y))
G_IL={k:(sum(a for a,_ in v)/len(v),sum(b for _,b in v)/len(v)) for k,v in B.items()}
V='https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_depremler_listesi'
SON=[('2019-09-26','Silivri açıkları (İstanbul)',5.7,1,None),('2020-01-24','Sivrice (Elazığ)',6.8,41,'Vikipedi 44 yazıyor.'),('2020-02-23','Başkale (Van), İran sınırı',5.8,10,None),('2020-06-14','Karlıova (Bingöl)',5.9,1,None),('2020-10-30','Ege Denizi, Sisam (İzmir)',7.0,117,'Yunanistan’da 2 kişi daha öldü.'),('2022-11-23','Gölyaka (Düzce)',6.0,2,None),('2023-02-06','Pazarcık ve Elbistan (Kahramanmaraş)',7.8,53537,'Aynı gün 7,8 ve 7,5 büyüklüğünde iki deprem. Suriye’de 8.476 kişi daha öldü.'),('2023-02-20','Samandağ (Hatay)',6.3,11,'NOAA 6 yazıyor.'),('2023-02-27','Yeşilyurt (Malatya)',5.2,2,None),('2025-04-23','Silivri (İstanbul)',6.2,1,None),('2025-06-02','Marmaris (Muğla)',5.8,1,None),('2025-08-10','Sındırgı (Balıkesir)',6.1,2,'NOAA 1 yazıyor.')]
for t,y,mk,o,n in SON: HS.append({'t':dt.date.fromisoformat(t),'y':y,'mk':mk,'o':o,'b':None,'s':None,'kay':'V','not':n})
ELLE={'1943-11-27':'1943-11-26'}
for h in HS:
    e=ELLE.get(h['t'].isoformat())
    h['i']=max((i for i,q in enumerate(Q) if q['t'][:10]==e),key=lambda i:Q[i]['m']) if e else bagla(h)
yok=[h for h in HS if h['i'] is None];print('hasar',len(HS),'eşleşmeyen',[(str(h['t']),h['y']) for h in yok])
from collections import Counter
print('çift',[(str(h['t']),h['y']) for h in HS if h['i'] is not None and Counter(x['i'] for x in HS)[h['i']]>1])
for h in yok: # USGS kataloğunda yok: yeri NOAA/NCEI'den
    n=next(n for n in N if abs((dt.date(n['year'],n['month'],n['day'])-h['t']).days)<=1);lo,la=n['longitude'],n['latitude'];y,k=yer(lo,la)
    Q.append({'t':h['t'].isoformat()+'T','lo':lo,'la':la,'m':n['eqMagnitude'],'d':0,'y':y,'k':k,'x':[round(v,1) for v in w(lo,la)],'u':None});h['i']=len(Q)-1
O=sorted(range(len(Q)),key=lambda i:Q[i]['t']);yeni={a:b for b,a in enumerate(O)}
q=[[Q[i]['t'][:10],Q[i]['t'][11:16],*Q[i]['x'],Q[i]['m'],Q[i]['d'],Q[i]['y'],Q[i]['k'],Q[i]['u'],round(Q[i]['lo'],3),round(Q[i]['la'],3)] for i in O]
hs=[{'i':yeni[h['i']],'t':h['t'].isoformat(),'y':h['y'],'mk':h['mk'],'o':h['o'],'b':h['b'],'s':h['s'],'k':h['kay'],**({'n':h['not']} if h.get('not') else {})} for h in HS]
KT={'Normal':'normal','Dextral':'sağ yanal','Sinistral':'sol yanal','Reverse':'ters'};fay=[]
for f in json.load(open(H/'faults.geojson'))['features']:
    c=f['geometry']['coordinates']
    if not any(25<x<45.5 and 35<y<43 for x,y,*_ in c): continue
    pr=f['properties'];r=re.match(r'\(([\d.]+)',pr.get('net_slip_rate') or '');fay.append([[round(v,1) for p in c for v in w(p[0],p[1])],' '.join(KT[t] for t in pr['slip_type'].split('-')),float(r[1]) if r else None])
C.mkdir(exist_ok=True);p=C/'veri.json';p.write_text(json.dumps({'q':q,'hs':hs,'fay':fay},ensure_ascii=False,separators=(',',':')))
print(len(q),len(hs),len(fay),p.stat().st_size//1024,'KB; M5+',sum(x[4]>=5 for x in q),'; toplam ölüm',sum(h['o'] or 0 for h in hs))
print([ (x[0],x[4],x[6]) for x in q if x[4]>=7])
