# -*- coding: utf-8 -*-
"""Bin yıllık yol: karayolu ağı, hanlar, tren sefer süreleri, uçuşlar -> kaynak/yol/veri.json
~/Projeler/yer-adlari-video/harita/araclar/venv/bin/python araclar/yol.py   (ham: ham/yol/ham/*)"""
import json,pickle,math,re,collections,sys
from pathlib import Path
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from shapely.geometry import LineString
K=Path(__file__).resolve().parent.parent;R=K/'ham/yol/ham';W,CX,CY=3486.125,2063.3125,976.3125;Q=400
def dun(lon,lat):return (lon+180)/360*65536-37120,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*65536-24064
def bir(lon,lat):x,y=dun(lon,lat);return (x-CX)/W*100,(CY-y)/W*100
def ters(x,y):
    X=x/100*W+CX+37120;Y=CY-y/100*W+24064;return X/65536*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*Y/65536))))
def hv(a,b):
    la,lb=math.radians(a[1]),math.radians(b[1]);d=math.sin((lb-la)/2)**2+math.cos(la)*math.cos(lb)*math.sin(math.radians(b[0]-a[0])/2)**2;return 12742*math.asin(math.sqrt(d))
IG=json.loads((K/'kaynak/ortak/geo/iller.json').read_text());MER={i['k']:ters((i['m'][0]-CX)/W*100,(CY-i['m'][1])/W*100) for i in IG};AD={i['k']:i['n'] for i in IG};MER[54]=(30.403,40.780) # ortak dosyada Sakarya noktası şehirden 13 km doğuda
O=pickle.load(open(R/'osm.pkl','rb'));ARA=R/'ara.pkl';HIZLI='hizli' in sys.argv and ARA.exists() # hizli: 1-3. adımı önbellekten al
def duz(p):
    if p is None:return None
    if isinstance(p[0],(int,float)):return p
    return sum(q[0] for q in p)/len(p),sum(q[1] for q in p)/len(p)
if not HIZLI:exec(compile((K/'araclar/yol_ag.py').read_text(encoding='utf-8'),'yol_ag.py','exec'))
else:G,KN,no,DUG,km,KTP=pickle.load(open(ARA,'rb'))
# ---- 4. tren
AG=json.loads((K/'ham/karatren/ag.json').read_text());VK=json.loads((K/'kaynak/karatren/veri.json').read_text());TR=json.loads((R/'tren.json').read_text())
sade=lambda s:re.sub(r'[^a-z0-9]','',re.sub(r'\b(yht|ht|duragi|gar|gari|durak|d)\b','',re.sub(r'\(.*?\)','',s.replace('İ','i').replace('I','ı').lower()).translate(str.maketrans('çğıöşüâî','cgiosuai'))))
ES={'İzmir (Basmane)':'Basmane','Afyon A.çetinkaya':'Ali Çetinkaya','Yeşilyurt (Tokat)':'Yeşilyurt','Tepeköy':'Tepeköy','Kemaliye Çaltı':'Çaltı','Adnanmenderes Havaalanı':'Adnan Menderes Havalimanı'}
IS=collections.defaultdict(list)
for i,s in enumerate(AG['ist']):IS[sade(s['ad'])].append(i)
var=lambda k:VK['hat'][VK['kes'][k][0]]['t']!='dis' and not VK['hat'][VK['kes'][k][0]].get('kap')
YK=collections.Counter();SEF=[]
for ad,du,dos in TR:
    if any('saat' in s or 'Sefer Günleri' in s for _,s in du):du=[(t,s) for t,s in du if 'saat' not in s and 'Sefer' not in s]
    if len(du)<2:continue
    ad_=[]
    for t,s in du:
        L=IS.get(sade(ES.get(s,s)),[]);
        if not L:YK[s]+=1
        ad_.append((t,s,L))
    ad_=[x for x in ad_ if x[2]]
    if len(ad_)<2:continue
    # aynı adlı duraklarda sıraya en uygunu seç
    ci=lambda i,j:math.dist((AG['ist'][i]['x'],AG['ist'][i]['y']),(AG['ist'][j]['x'],AG['ist'][j]['y']))
    H=[{i:(0,None) for i in ad_[0][2]}]
    for a,b in zip(ad_,ad_[1:]):H.append({j:min(((H[-1][i][0]+ci(i,j),i) for i in H[-1])) for j in b[2]})
    j=min(H[-1],key=lambda i:H[-1][i][0]);yo=[j]
    for h in H[:0:-1]:j=h[j][1];yo.append(j)
    SEF.append((ad,dos,[(t,i) for (t,_,_),i in zip(ad_,yo[::-1])]))
print('sefer',len(SEF),'eşleşmeyen durak',len(YK),[k for k,_ in YK.most_common(45)])
# ray çizgesi: kesit + istasyon
RK=collections.defaultdict(list)
for i,s in enumerate(AG['ist']):
    for m in range(0,len(s['r']),2):RK[s['r'][m]].append((s['r'][m+1],i))
RC=collections.defaultdict(list)
def kes(e,a,b):
    g=[bir(*p) for p in AG['kesit'][e]['g']];L=LineString(g);n=L.length;s=sorted((a,b));p=[L.interpolate(s[0]*n).coords[0]]+[c for c in g if s[0]*n<L.project(__import__('shapely').Point(c))<s[1]*n]+[L.interpolate(s[1]*n).coords[0]];return p if a<=b else p[::-1]
for e,k in enumerate(AG['kesit']):
    if not var(e):continue
    N=[(0,('d',k['a']))]+[(f,('i',i)) for f,i in sorted(RK[e])]+[(1,('d',k['b']))]
    for (f,p),(g,q) in zip(N,N[1:]):RC[p].append((q,(g-f)*k['km'],e,f,g));RC[q].append((p,(g-f)*k['km'],e,g,f))
import heapq
def ray(i,j):
    h=[(0,0,('i',i),None)];D_={};c=0
    while h:
        d,_,n,o=heapq.heappop(h)
        if n in D_:continue
        D_[n]=(d,o)
        if n==('i',j):break
        for q,w,e,f,g in RC[n]:
            if q not in D_:c+=1;heapq.heappush(h,(d+w,c,q,(n,e,f,g)))
    if ('i',j) not in D_:return None
    P=[];n=('i',j)
    while D_[n][1]:P.append(D_[n][1]);n=D_[n][1][0]
    return D_[('i',j)][0],[(e,f,g) for _,e,f,g in P[::-1]]
EN={};kotu=collections.Counter();RY={};duzc=set()
def rayo(i,j):
    if (i,j) not in RY:RY[(i,j)]=ray(i,j)
    return RY[(i,j)]
for ad,dos,L in SEF:
    a=0
    while a<len(L)-1:
        t0,i=L[a];ok_=False
        for b in range(a+1,min(a+5,len(L))):
            t1,j=L[b];dk=(t1-t0)%1440
            if i==j:break
            if dk<=0 or dk>600:continue
            y=rayo(i,j)
            if not y:
                A_,B_=AG['ist'][i],AG['ist'][j];ku=hv(ters(A_['x'],A_['y']),ters(B_['x'],B_['y']))
                if 'YHT' in ad and ku/dk*60<262:y=(ku*1.03,None);duzc.add((A_['ad'],B_['ad']))
                else:kotu[(A_['ad'],B_['ad'],'yol yok')]+=1;continue
            v=y[0]/dk*60
            if v>262 or v<8 and y[0]>12:kotu[(A['ad'] if (A:=AG['ist'][i]) else '',AG['ist'][j]['ad'],dk,round(y[0]),round(v))]+=1;continue
            k=(j,i) if (j,i) in EN else (i,j);r=EN.get(k)
            if r is None or dk<r['dk']:EN[k]={'dk':dk,'km':y[0],'y':y[1] if k==(i,j) or not y[1] else [(e,g,f) for e,f,g in y[1][::-1]],'ad':ad}
            ok_=True;break
        a=b if ok_ or i==j else a+1
print('düz çizilen',duzc)
EN={k:v for k,v in EN.items() if v and v['km']/v['dk']*60<=262};print('tren kenarı',len(EN),'şüpheli',len(kotu),kotu.most_common(25))
# Marmaray: Halkalı–Söğütlüçeşme–Pendik–Gebze (e-yasamrehberi.com/tren-saatleri/marmaray: Halkalı–Gebze 108 dk; haberlerde 115)
def tek(ad,il):return [i for i,s in enumerate(AG['ist']) if s['ad']==ad and s['il']==il][0]
mar=['Halkalı','Yenikapı','Söğütlüçeşme','Bostancı','Pendik','Gebze'];mi=[tek(a,41 if a=='Gebze' else 34) for a in mar];mk=[ray(a,b) for a,b in zip(mi,mi[1:])];top=sum(k[0] for k in mk);print('marmaray km',round(top,1))
for (a,b),k in zip(zip(mi,mi[1:]),mk):
    dk=round(108*k[0]/top)
    if (a,b) not in EN and (b,a) not in EN:EN[(a,b)]={'dk':dk,'km':k[0],'y':k[1],'ad':'Marmaray'}
TI={};TE=[];ti=[]
def tn(i):
    if i not in TI:s=AG['ist'][i];TI[i]=len(ti);ti.append([s['ad'],s['il'],round(s['x']*Q),round(s['y']*Q)])
    return TI[i]
for (i,j),r in EN.items():
    p=[]
    if not r['y']:p=[(AG['ist'][q]['x'],AG['ist'][q]['y']) for q in(i,j)]
    for e,f,g in r['y'] or []:q=kes(e,f,g);p+=q if not p else q[1:]
    s=list(LineString(p).simplify(.02).coords) if len(p)>1 else p;q=[(round(x*Q),round(y*Q)) for x,y in s];d=[q[0][0],q[0][1]];[d.extend((q[a][0]-q[a-1][0],q[a][1]-q[a-1][1])) for a in range(1,len(q)) if q[a]!=q[a-1]]
    TE.append([tn(i),tn(j),r['dk'],round(r['km'],1),r['ad'],d])
sfa=sorted({e[4] for e in TE});[e.__setitem__(4,sfa.index(e[4])) for e in TE]
# il -> istasyonlar (merkeze uzaklık)
TIL={}
for k in MER:
    c=bir(*MER[k]);L=sorted((hv(ters(s[2]/Q,s[3]/Q),MER[k]),i) for i,s in enumerate(ti) if s[1]==k);TIL[k]=[[i,round(d,1)] for d,i in L if d<(45 if k==34 else 25)][:(9 if k==34 else 3)]
print('trensiz iller',[AD[k] for k in TIL if not TIL[k]]);print({AD[k]:(ti[L[0][0]][0],L[0][1]) for k,L in TIL.items() if L})
# ---- 5. uçak
HV=json.loads((R/'hava.json').read_text());ek={'BGG':(40.5925,38.8611),'YKO':(44.2336,37.5497)}
for x in O['hava']:
    n=x[2].get('name','')
    if ('Bingöl' in n or 'Yüksekova' in n) and duz(x[3]):print('OSM',n,duz(x[3]));ek['BGG' if 'Bing' in n else 'YKO']=duz(x[3])
hv_k=[k for k in HV['H'] if HV['S'].get(k)];ucus=[]
for k in hv_k:
    h=HV['H'][k];c=h['c'] or ek[k];d=[(hv(c,MER[p]),p) for p in MER];ucus.append([k,h['ad'],h['il'],*[round(v*Q) for v in bir(*c)],[hv_k.index(q) for q in HV['S'][k] if q in hv_k],round(hv(c,MER[h['il']]))])
# ---- 6. şehir ışıkları: ilçe merkezleri
import csv
IL=json.loads((K/'kaynak/ortak/geo/ilceler.json').read_text())
KALAN=[h for h in G];hanlar=[]
KT=cKDTree(KTP)
for h in KALAN:
    p=bir(*h['c'])
    if KT.query(p)[0]*16.56>5:continue
    ad=re.sub(r'\s*\(.*?\)|,.*$','',h['ad']).strip();ad=re.sub(r'\s+',' ',ad).replace('Kenvansarayı','Kervansarayı').replace(' kervansarayı',' Kervansarayı')
    if not re.search(r'han(ı|i)?\b|kervansaray|ribat|menzil',ad.lower()):print('han değil',ad);continue
    if ad.lower() in('han','tarihi han','han kalıntısı','kervansaray') or re.search('otel|restaurant|cafe|kafe',ad.lower()):continue
    y=h['y'];y=re.sub(r'um |zwischen |ca\. |etwa ','',y).replace(' und ','–').replace('/','–') if y else None
    if y:m=re.findall(r'\d{4}',y);y=m[0] if len(m)==1 else f'{m[0]}–{m[1]}' if len(m)>1 else None
    hanlar.append([ad,round(p[0]*Q),round(p[1]*Q),y,h['s']])
print('yol üstü han',len(hanlar),'yıllı',sum(1 for h in hanlar if h[3]),[h[0] for h in hanlar[:30]])
v={'Q':Q,'il':{k:[round(c*Q) for c in bir(*MER[k])]+[no[DUG[k]]] for k in sorted(MER)},'yol':KN,'km':[[int(km[i,j]) for j in range(1,i)] for i in range(2,82)],'han':hanlar,'ti':ti,'te':TE,'sfa':sfa,'til':TIL,'hava':ucus,'isik':[[round((i['o'][0]-CX)/W*100*Q),round((CY-i['o'][1])/W*100*Q)] for i in IL]}
p=K/'kaynak/yol/veri.json';p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')));print({k:len(json.dumps(x,ensure_ascii=False,separators=(',',':')))//1024 for k,x in v.items() if not isinstance(x,int)},p.stat().st_size//1024,'KB')
