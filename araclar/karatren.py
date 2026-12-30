"""ham/demiryolu/sonuc.json + OSM tünelleri -> kaynak/karatren/veri.json (yol ağı, istasyon, tünel, ağaç).
Çalıştır: ~/Projeler/yer-adlari-video/harita/araclar/venv/bin/python araclar/karatren.py  (önce karatren_arazi.py)"""
import json,math,pickle,sys,re
from pathlib import Path
import numpy as np
from collections import Counter,defaultdict
from shapely.geometry import LineString,Point
from shapely.ops import substring
sys.path.insert(0,str(Path(__file__).resolve().parent))
from ortakveri import K,IL,dunya,kimlik,temiz,gun,adres,oku
W,CX,CY=3486.125,2063.3125,976.3125
mp=lambda lo,la:((lambda p:((p[0]-CX)/W*100,(CY-p[1])/W*100))(dunya(lo,la))) # maket birimi: ülke 100 birim en
km=lambda lo,la:(lo*math.cos(math.radians(39))*111.32,la*110.95)
kd=lambda a,b:math.hypot((a[0]-b[0])*math.cos(math.radians((a[1]+b[1])/2))*111.32,(a[1]-b[1])*110.95)
d=oku('demiryolu')
ELEK={1955:'sirkeci-yedikule yedikule-kucukcekmece',1969:'haydarpasa-pendik pendik-gebze',1977:'gebze-izmit izmit-arifiye arifiye-adapazari',1989:'arifiye-ankara1',1993:'eskisehir-ankara',1994:'cetinkaya-divrigi hekimhan-cetinkaya malatya-hekimhan golbasi-malatya fevzipasa-golbasi mamure-fevzipasa toprakkale-mamure toprakkale-iskenderun',1997:'kcekmece-ispartakule ispartakule-catalca-yeni catalca-pehlivankoy pehlivankoy-kapikule',2015:'eskisehir-alayunt alayunt-kutahya',2016:'adana-toprakkale',2017:'bogazkopru-ulukisla ulukisla-belemedik belemedik-durak durak-yenice',2018:'basmane-manisa manisa-soma soma-bandirma',2021:'ankara-yahsihan yahsihan-yerkoy yerkoy-kayseri',2013:'marmaray'} # Trains of Turkey, History/TCDD, elektrifikasyon tablosu
ELEK={a:y for y,s in ELEK.items() for a in s.split()}
YUK0={'bozdemir-mazidagi','cobanisa-kemalpasa','tavsanli-tuncbilek','kutahya-seyitomer','zonguldak-kozlu','eregli-armutcuk'} # açılışından beri maden/yük hattı
KS=[]
for k in d['kesim']:
    if not k['geometri']:continue
    g=k['geometri'][0] if isinstance(k['geometri'][0][0],list) else k['geometri'];KS.append({**k,'g':[tuple(p) for p in g]})
# --- ülke dışından geçen bağlantılar: ray vardı, yolu haritada yok; düz çizgi, km sayılmaz
G0={k['id']:k for k in KS}
def ek(id_,ad,y,kap,a,b,metin):KS.append({'id':id_,'ad':ad,'hat':'Ülke dışı bağlantı','acilis':y,'kapanis':kap,'km':None,'g':[a,b],'tur':'dış','durum':'dış','donem':'','metin':metin,'ara':None,'u':G0[{'dis-yunan':'karaagac','dis-suriye':'cobanbey-karkamis'}[id_]]['u']})
pi=G0['pehlivankoy-pityon']['g'][-1];ka=min(G0['karaagac']['g'][0],G0['karaagac']['g'][-1],key=lambda p:kd(p,pi))
ek('dis-yunan','Pityon–Karaağaç (Yunanistan)',1873,1971,pi,ka,'Edirne’nin eski istasyonu Karaağaç’a giden tren, 1971’e kadar sınırın öbür yanından, Yunanistan topraklarından geçiyordu.')
me=max(G0['fevzipasa-meydanekbez']['g'][0],G0['fevzipasa-meydanekbez']['g'][-1],key=lambda p:-p[1]);co=min(G0['cobanbey-karkamis']['g'][0],G0['cobanbey-karkamis']['g'][-1],key=lambda p:p[0])
ek('dis-suriye','Meydanekbez–Çobanbey (Suriye)',1912,2011,me,co,'Bağdat Demiryolu burada bugünkü Suriye’ye girer, Halep’in kuzeyinden dolanıp yeniden Türkiye’ye çıkardı.')
# --- uçları birleştir, T kavşaklarda böl
L=[LineString([km(*p) for p in k['g']]) for k in KS];U=[]
for i,l in enumerate(L):U+=[(i,0,l.coords[0]),(i,1,l.coords[-1])]
par=list(range(len(U)))
def kok(a):
    while par[a]!=a:a=par[a]
    return a
DIS={i for i,k in enumerate(KS) if k['durum']=='dış'}
for a in range(len(U)):
    for b in range(a):
        t=.6 if not({U[a][0],U[b][0]}&DIS) else .6
        if U[a][0]!=U[b][0] and math.dist(U[a][2],U[b][2])<t:par[kok(a)]=kok(b)
bol=defaultdict(list);kop=[]
ELLE={('tecer-kangal',1):('sivas-cetinkaya',7),('marmaray',1):('haydarpasa-pendik',.6)}
for a,(i,uc,p) in enumerate(U):
    E=ELLE.get((KS[i]['id'],uc));grup={U[b][0] for b in range(len(U)) if kok(b)==kok(a)}
    q=sorted((l.distance(Point(p)),j) for j,l in enumerate(L) if j not in grup and (not E or KS[j]['id']==E[0]))
    q=[(m,j) for m,j in q if m<(E[1] if E else .5 if len(grup)==1 else .1)];q=[x for x in q if x[0]<q[0][0]+.1]
    for m,j in q:
        s=L[j].project(Point(p))
        if .3<s<L[j].length-.3:bol[j].append((s,a));kop.append((KS[i]['id'],uc,KS[j]['id'],round(m,2)))
# İzmir'in iki hattı Hilal'de kesişir, aralarında bağlantı üçgeni vardır
ia,ib=[next(i for i,k in enumerate(KS) if k['id']==x) for x in('alsancak-gaziemir','basmane-manisa')];h=L[ia].intersection(L[ib]);h=h if h.geom_type=='Point' else (h.geoms[0] if hasattr(h,'geoms') and len(h.geoms) else None)
if h is None or h.is_empty:h=L[ia].interpolate(L[ia].project(L[ib].interpolate(1)));print('Hilal kesişmiyor')
hu=len(par);par.append(hu)
for i in(ia,ib):bol[i].append((L[i].project(h),hu))
print('T kavşak',len(kop),[k for k in kop if k[3]>.1])
DU={};EK=[]
def dug(a):return DU.setdefault(kok(a),len(DU))
for i,l in enumerate(L):
    S=[(0,2*i)]+sorted((s,a) for s,a in bol[i])+[(l.length,2*i+1)]
    for (s,a),(t,b) in zip(S,S[1:]):
        if t-s<.02:par[kok(a)]=kok(b);continue
        EK.append([i,s,t,a,b])
KN=[]
for i,s,t,a,b in EK:
    k=KS[i];n=substring(L[i],s,t);g=[(x/(math.cos(math.radians(39))*111.32),y/110.95) for x,y in n.simplify(.03).coords];K1=None if not k['km'] else k['km']*(t-s)/L[i].length
    KN.append({'k':i,'a':dug(a),'b':dug(b),'g':g,'km':K1,'l':n.length})
# yön: raylar, eldeki ağa bağlı uçtan başlayarak döşensin
acil=lambda e:KS[e['k']]['acilis'];gor={}
for e in sorted(KN,key=lambda e:(acil(e),e['k'])):
    for n in(e['a'],e['b']):gor.setdefault(n,acil(e))
for e in KN:
    k=KS[e['k']];ea=min((acil(f) for f in KN if f is not e and e['a'] in(f['a'],f['b'])),default=9999);eb=min((acil(f) for f in KN if f is not e and e['b'] in(f['a'],f['b'])),default=9999)
    if eb<ea and eb<=acil(e):e['g'].reverse();e['a'],e['b']=e['b'],e['a']
# düğüm yeri: uçlar birbirine değsin (büyük boşluk yalnız Tecer–Kangal'ın ucunda, 6 km)
YER={}
for e in KN:
    for n,p in((e['a'],e['g'][0]),(e['b'],e['g'][-1])):YER.setdefault(n,[]).append(p)
for a,(i,uc,p) in enumerate(U):
    if (KS[i]['id'],uc)==('tecer-kangal',1):
        c=[(s,j) for j,B_ in bol.items() for s,b in B_ if kok(b)==kok(a)][0];q=L[c[1]].interpolate(c[0]);YER[DU[kok(a)]]=[(q.x/(math.cos(math.radians(39))*111.32),q.y/110.95)]
for e in KN:
    a,b=YER[e['a']][0],YER[e['b']][0]
    if e['g'][0]!=a:e['g']=[a]+e['g']
    if e['g'][-1]!=b:e['g']=e['g']+[b]
P=lambda g:[mp(*p) for p in g]
for e in KN:e['p']=P(e['g']);e['ls']=LineString([km(*p) for p in e['g']]);e['l']=e['ls'].length
# --- tüneller (OSM)
D=pickle.load(open(K/'ham/demiryolu/ham/osm_ray.pkl','rb'));T=[]
for wid,t,r,g in D['ways']:
    if t.get('tunnel') in(None,'no') or t.get('railway') not in('rail','narrow_gauge','disused','abandoned') or t.get('service'):continue
    if re.search('metro|M\\d|Tram|T\\d',t.get('name') or ''):continue
    a=LineString([km(*p) for p in g]);o=a.interpolate(.5,normalized=True)
    q=min(((e['ls'].distance(o),i) for i,e in enumerate(KN)),default=None)
    if q and q[0]<.25:
        e=KN[q[1]];s,u=sorted((e['ls'].project(Point(a.coords[0])),e['ls'].project(Point(a.coords[-1]))));T.append([q[1],s,u,t.get('tunnel:name') or ''])
T.sort();B=[]
for i,s,u,ad in T:
    if B and B[-1][0]==i and s<=B[-1][2]+.4:B[-1][2]=max(B[-1][2],u);B[-1][3]=B[-1][3] or ad
    else:B.append([i,s,u,ad])
B=[b for b in B if b[2]-b[1]>.5];print('tünel',len(T),'->',len(B),'en uzun',sorted([(round(b[2]-b[1],1),KS[KN[b[0]]['k']]['id'],b[3]) for b in B])[-8:])
# --- istasyonlar
IG=json.loads((K/'kaynak/ortak/geo/iller.json').read_text());MZ={i['k']:((i['m'][0]-CX)/W*100,(CY-i['m'][1])/W*100) for i in IG}
var=set();ST=[];uzak=[]
bu=G0['mudanya-bursa']['g'];bu=min(bu[0],bu[-1],key=lambda p:-p[0]) # hattın Bursa ucu: istasyon kaydı yok, yeri hattın sonu
d['istasyon'].append({'ad':'Bursa','il':16,'ilce':None,'lat':bu[1],'lon':bu[0],'acilis':1892,'kapanis':1948,'durum':'sökülmüş','u':G0['mudanya-bursa']['u'],'metin':None})
for x in d['istasyon']:
    p=Point(km(x['lon'],x['lat']));q=sorted((e['ls'].distance(p),i) for i,e in enumerate(KN));q=[(a,i) for a,i in q if a<(3 if x['ad']=='Adapazarı' else 1.1)][:3]
    if not q:uzak.append(x['ad']);continue
    yl=x.get('acilis') or x.get('hat_acilis');r=[]
    for a,i in q:
        if a>q[0][0]+.35:continue
        e=KN[i];r+=[i,round(e['ls'].project(p)/e['l'],4)]
    il=int(x['il']) if str(x['il']).isdigit() else None
    if not il:continue
    X,Y=mp(x['lon'],x['lat']);ST.append({'ad':x['ad'],'il':il,'ilce':x.get('ilce'),'x':X,'y':Y,'yl':yl,'kp':x.get('kapanis'),'kpl':x['durum'] in('kapalı','sökülmüş') or None,'yuk':x['durum']=='yük' or None,'m':x.get('metin'),'r':r,'u':adres(x['u'])[:2]})
ANA={1:['Adana'],2:['Gölbaşı'],3:['Ali Çetinkaya'],5:['Amasya'],6:['Ankara'],9:['Aydın'],10:['Balıkesir'],11:['Bilecik'],12:['Genç'],13:['Tatvan'],15:['Burdur'],16:['Bursa','Mudanya'],18:['Çankırı'],20:['Denizli'],21:['Diyarbakır'],22:['Edirne Karaağaç','Edirne Şehir'],23:['Elazığ'],24:['Erzincan'],25:['Erzurum'],26:['Eskişehir'],27:['Gaziantep'],31:['İskenderun'],32:['Isparta'],33:['Mersin Garı'],34:['Haydarpaşa','Sirkeci','Pendik','Halkalı'],35:['Alsancak','Basmane'],36:['Kars'],38:['Kayseri'],39:['Kırklareli','Lüleburgaz'],41:['İzmit'],42:['Konya'],43:['Kütahya'],44:['Malatya'],45:['Manisa'],46:['Kahramanmaraş','Türkoğlu'],47:['Mardin'],49:['Muş'],51:['Niğde'],54:['Adapazarı','Arifiye'],55:['Samsun'],56:['Kurtalan'],58:['Sivas'],59:['Muratlı','Tekirdağ'],60:['Turhal'],64:['Uşak'],65:['Van'],66:['Yerköy'],67:['Zonguldak'],70:['Karaman'],71:['Kırıkkale'],72:['Batman'],78:['Karabük'],79:['Çobanbey'],80:['Osmaniye']}
gr=defaultdict(list)
for s in ST:gr[(s['ad'],s['il'])].append(s)
TS=[]
for L_ in gr.values():
    L_.sort(key=lambda s:(not s['m'],s['yl'] or 9999));t=[]
    for s in L_:
        if any(math.hypot(s['x']-o['x'],s['y']-o['y'])<.12 for o in t):continue
        t.append(s)
    TS+=t
ST=TS
for s in ST:s['id']=kimlik(s['ad'],var)
print('istasyon',len(ST),'hattan uzak',len(uzak),uzak[:12],'yılsız',sum(not s['yl'] for s in ST))
# il merkezine en yakın istasyonlar (merkez 40 km çevresi)
ILI={}
for k in IL:
    c=sorted((math.hypot(s['x']-MZ[k][0],s['y']-MZ[k][1])*16*.78,i) for i,s in enumerate(ST) if s['il']==k)
    ILI[k]=[i for a,i in c]
for k,L_ in ANA.items():
    e=[]
    for ad in L_:
        c=[i for i in ILI[k] if ST[i]['ad']==ad and not(ST[i]['kpl'] and ad not in('Edirne Karaağaç','Çobanbey','Mudanya'))] or [i for i in ILI[k] if ST[i]['ad']==ad]
        if not c:print('ANA yok',IL[k],ad,[ST[i]['ad'] for i in ILI[k] if ad[:4] in ST[i]['ad']][:5]);continue
        e.append(c[0]);ST[c[0]]['ana']=1
    ILI[k]=e+[i for i in ILI[k] if i not in e]
for s in ST:
    if s.get('ana'):s['hy']=min(KS[KN[i]['k']]['acilis'] for i in s['r'][::2])
# --- ağaçlar: OSM orman alanlarından örnek, raydan uzak
A=np.load(K/'ham/karatren/arazi.npz');OR=A['OR'];ys,xs=np.nonzero((OR>0)&(A['TR']>0));R=np.random.default_rng(7);sec=R.permutation(len(xs));HX,HY=.56,.30;h,w=OR.shape
from scipy.spatial import cKDTree
RP=[]
for e in KN:
    l=LineString(e['p'])
    RP+=[l.interpolate(t).coords[0] for t in np.arange(0,l.length+.1,.1)]
RT=cKDTree(np.array(RP));SP=cKDTree(np.array([(s['x'],s['y']) for s in ST]));gz={};AG=[]
for n in sec:
    X,Y=((xs[n]+.5)/w*2-1)*HX*100,(1-(ys[n]+.5)/h*2)*HY*100;c=(int(X/.42),int(Y/.42))
    if any(math.hypot(X-q[0],Y-q[1])<.42 for a in(-1,0,1) for b in(-1,0,1) for q in gz.get((c[0]+a,c[1]+b),[])):continue
    if RT.query((X,Y))[0]<.3 or SP.query((X,Y))[0]<.35:continue
    gz.setdefault(c,[]).append((X,Y));AG.append((X,Y))
    if len(AG)>=5200:break
print('ağaç',len(AG))
# --- yaz
Q=400
def kod(p):
    o=[];s=None
    for a,b in p:
        x,y=round(a*Q),round(b*Q)
        if s is None:o=[x,y]
        elif(x,y)!=s:o+=[x-s[0],y-s[1]]
        else:continue
        s=(x,y)
    return o if len(o)>3 else o+[1,0]
hat=[];
for i,k in enumerate(KS):
    t='dis' if k['durum']=='dış' else 'hiz' if 'hızlı' in k['tur'] else 'fer' if k['tur']=='feribot' else 'dar' if 'dar' in k['tur'] else 'ray'
    # Pendik–Gebze: hızlı tren 25 Temmuz 2014'te Pendik'e ulaştı, banliyö 2019'da döndü; ray 2014'ten beri var
    hat.append(temiz({'id':k['id'],'ad':k['ad'],'y':k['acilis'],'kap':k['kapanis'],'km':k['km'],'t':t,'e':ELEK.get(k['id']),'yuk':(2 if k['id'] in YUK0 else 1 if k['durum']=='yük' else None),'ara':[[2012,2014]] if k['id']=='pendik-gebze' else k.get('ara'),'u':adres(k['u'])[:3]}))
ki=[[e['k'],e['a'],e['b'],round(e['km'],2) if e['km'] else 0,kod(e['p'])] for e in KN]
tun=[[b[0],round(b[1]/KN[b[0]]['l'],4),round(b[2]/KN[b[0]]['l'],4),round(b[2]-b[1],1),b[3]] for b in B]
st=[temiz({'id':s['id'],'ad':s['ad'],'il':s['il'],'ic':s['ilce'] if s['ilce'] and s['ilce']!='Merkez' else None,'x':round(s['x']*Q),'y':round(s['y']*Q),'yl':s['yl'],'kp':s['kp'],'kpl':1 if s['kpl'] else None,'yuk':1 if s['yuk'] else None,'ana':s.get('ana'),'hy':s['hy'] if s.get('hy') and s['hy']!=s['yl'] else None,'m':s['m'],'r':s['r'],'u':s['u'] if s['m'] else None}) for s in ST]
U_={q['yil']:round(q['km']) for q in d['ulusal']['hesap']};IU={int(k):temiz({'km':round(v['km']) if v['km'] else None,'ilk':v['ilk_tren_yili']}) for k,v in d['il'].items()}
v={'Q':Q,'hat':hat,'kes':ki,'dug':len(DU),'tun':tun,'ist':st,'il':IU,'ili':ILI,'mz':{k:[round(c*Q) for c in p] for k,p in MZ.items()},'agac':[c for a,b in AG for c in(round(a*Q),round(b*Q))],'uzun':[[y,k] for y,k in U_.items()]}
# şehir içi yeraltına alma işleri (OSM'de tünel, hat açıldığında yoktu): 6. alan = en erken gösterilecek yıl
YENI={'Eskişehir','Eryaman YHT','Eski Karşıyaka','Adliye'}
for t in tun:
    m=(t[1]+t[2])/2;y=[(abs(s['r'][j+1]-m)*ki[t[0]][3],s['ad']) for s in st for j in range(0,len(s['r']),2) if s['r'][j]==t[0]]
    if t[3]>=1 and y and min(y)[1] in YENI:t.append(2010);print('yeni tünel',min(y),t[3])
import re
for s in st:
    y=re.sub('(?<=[a-zçğıöşü])Köy','köy',s['ad'])
    if y!=s['ad']:print('ad düzeltildi',s['ad'],y);s['ad']=y
p=K/'kaynak/karatren/veri.json';p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')));print(p.stat().st_size//1024,'KB; kesit',len(KN),'düğüm',len(DU))
json.dump({'kesit':[{'id':KS[e['k']]['id'],'a':e['a'],'b':e['b'],'km':e['km'],'g':e['g']} for e in KN],'ist':[{'id':s['id'],'ad':s['ad'],'il':s['il'],'x':s['x'],'y':s['y'],'r':s['r']} for s in ST]},open(K/'ham/karatren/ag.json','w'),ensure_ascii=False)
