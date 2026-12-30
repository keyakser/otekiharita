# -*- coding: utf-8 -*-
# yol.py içinden çalıştırılır: hanlar, yol çizgesi, KGM mesafeleri
# ---- 1. hanlar
HAN=[]
for b in json.loads((R/'wd_han.json').read_text())['results']['bindings']:
    m=re.match(r'Point\(([\d.]+) ([\d.]+)\)',b['c']['value']);n=b['xLabel']['value']
    if m and not re.match(r'Q\d+$',n):HAN.append({'ad':n,'c':(float(m[1]),float(m[2])),'k':'wd','u':b['x']['value'],'y':None,'s':0})
de=json.loads((R/'de_han.json').read_text())['parse']['wikitext']['*'];nd=0
for s in de.split('\n|-')[1:]:
    a=re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\](?: *\(([^)]*)\))?',s);c=re.search(r'NS=([\d./]+)\|EW=([\d./]+)',s);sat=[x for x in s.split('\n|')[1:]]
    if not(a and len(sat)>3):continue
    yil=re.sub(r'^\s*align\s*=\s*"?right"?\s*\|','',sat[2]).strip();yil=re.sub(r'\[\[|\]\]|<.*?>','',yil)
    g=None
    if c:
        def f(t):p=[float(x) for x in t.split('/') if x];return p[0]+(p[1]/60 if len(p)>1 else 0)+(p[2]/3600 if len(p)>2 else 0)
        g=(f(c[2]),f(c[1]))
    HAN.append({'ad':(a[2] or a[1]).split(' (')[0],'c':g,'k':'de','u':'https://de.wikipedia.org/wiki/Liste_der_Seldschuken-Hane_in_der_T%C3%BCrkei','y':yil if re.search(r'\d{3,4}|Jahrhundert',yil) else None,'s':1,'t':[x.strip() for x in (a[3] or '').split(',') if x.strip()]});nd+=1
for x in O['han']:
    t=x[2];c=duz(x[3])
    if c and t.get('historic')in('caravanserai','ruins','building','yes','monument') and re.search(r'han[ıi]?\b|kervansaray|caravans',t.get('name','').lower()):HAN.append({'ad':t['name'],'c':c,'k':'osm','u':'https://www.openstreetmap.org/','y':t.get('start_date'),'s':0,'w':t.get('wikidata')})
sd=lambda s:re.sub(r'[^a-z]','',s.lower().translate(str.maketrans('çğıöşüâîİ','cgiosuaii')).replace('kervansarayi','').replace('kervansaray','').replace('hani','').replace('han',''))
G=[];HAN.sort(key=lambda h:{'wd':0,'de':1,'osm':2}[h['k']])
for h in HAN:
    e=None
    for g in G:
        if h['c'] and g['c'] and hv(h['c'],g['c'])<(.35 if sd(h['ad'])[:4]!=sd(g['ad'])[:4] else 4):e=g;break
        if not h['c'] and h['k']=='de' and g['k']=='wd' and len(sd(h['ad']))>3 and sd(h['ad'])==sd(g['ad']):e=g;break
    if e:
        if h['s']:e['s']=1
        if h['y'] and not e['y']:e['y']=h['y']
    elif h['c']:G.append(h)
print('han',len(G),'selçuklu',sum(h['s'] for h in G),'almanca liste',nd)
# ---- 2. yol çizgesi
say=collections.Counter();YOL=[]
for id_,tur,ref,name,ow,mv,nn,gg in O['yol']:
    if tur=='ferry':continue
    YOL.append((tur,nn,gg));say.update(nn);say[nn[0]]+=1;say[nn[-1]]+=1
D={};KE=[];yer=[]
def dn(n,g):
    if n not in D:D[n]=len(yer);yer.append(g)
    return D[n]
for tur,nn,gg in YOL:
    b=0
    for i in range(1,len(nn)):
        if say[nn[i]]>1 or i==len(nn)-1:
            g=gg[b:i+1];KE.append((dn(nn[b],g[0]),dn(nn[i],g[-1]),sum(hv(g[j],g[j+1]) for j in range(len(g)-1)),tur,g));b=i
# Boğaz geçişleri elle: iskele çiftleri en yakın karayolu düğümüne bağlanır
_ix=[i for i,_ in enumerate(yer)];_kara=sorted({q for a,b,km,t,g in KE if t in('trunk','primary','secondary') for q in(a,b)});_T=cKDTree([bir(*yer[i]) for i in _kara])
for ad,A,B in(('Üsküdar–Eminönü',(29.015,41.028),(28.974,41.018)),('Çanakkale–Eceabat',(26.402,40.151),(26.360,40.184)),('Lapseki–Gelibolu',(26.684,40.349),(26.658,40.406))):
    a_,b_=[_kara[_T.query(bir(*q))[1]] for q in(A,B)];g=[yer[a_],A,B,yer[b_]];KE.append((a_,b_,sum(hv(g[j],g[j+1]) for j in range(3)),'ferry',g));print('kayık',ad,[round(hv(g[j],g[j+1]),2) for j in range(3)])
print('düğüm',len(yer),'kenar',len(KE))
HIZ={'motorway':112,'trunk':92,'primary':78,'secondary':62,'motorway_link':50,'trunk_link':45,'primary_link':45,'ferry':12}
HT=cKDTree([bir(*h['c']) for h in G]);KM=16.56/100*100/100 # 1 birim ≈ 16,6 km
yak=[]
for a,b,km,t,g in KE:
    m=[bir(*g[0]),bir(*g[len(g)//2]),bir(*g[-1])];yak.append(min(HT.query(m)[0])<3/16.56)
def agir(prof):
    w=[]
    for (a,b,km,t,g),y in zip(KE,yak):
        km=max(km,1e-4)
        if prof=='car':w.append(np.inf if t=='ferry' else km/HIZ[t])
        else:w.append(np.inf if t.startswith('motorway') else km*(.62 if prof=='kervan' and y else 1)*(1.5 if t=='ferry' else 1))
    return np.array(w)
def cizge(w):
    M={}
    for i,(a,b,*_) in enumerate(KE):
        if a==b or not np.isfinite(w[i]):continue
        for p in((a,b),(b,a)):
            if p not in M or w[M[p]]>w[i]:M[p]=i
    r=np.fromiter((p[0] for p in M),int);c=np.fromiter((p[1] for p in M),int);v=np.fromiter((w[i] for i in M.values()),float);return csr_matrix((v,(r,c)),shape=(len(yer),)*2),M
P=np.array([bir(*g) for g in yer]);ana=np.zeros(len(yer),bool)
for a,b,km,t,g in KE:
    if t in('trunk','primary','secondary'):ana[a]=ana[b]=True
# en büyük bağlı parça (iki yaka ayrı): araç çizgesinde
from scipy.sparse.csgraph import connected_components
prof={p:agir(p) for p in('car','yaya','kervan')};CZ={p:cizge(w) for p,w in prof.items()}
ok=ana.copy()
for p in CZ:
    n,l=connected_components(CZ[p][0],directed=False);b=np.bincount(l).argmax();ok&=l==b;print(p,'ana parça',(l==b).mean().round(3))
idx=np.where(ok)[0];T=cKDTree(P[idx]);DUG={k:int(idx[T.query(bir(*MER[k]))[1]]) for k in MER};print('merkez uzaklığı km en çok',max(hv(MER[k],yer[DUG[k]]) for k in MER))
kul=collections.defaultdict(set);UZ={}
S=[DUG[k] for k in sorted(DUG)]
for p,(M,I) in CZ.items():
    di,pr=dijkstra(M,indices=S,return_predecessors=True);UZ[p]=di[:,S]
    for i in range(81):
        gor=set()
        for j in S:
            n=j
            while n!=S[i] and n not in gor:
                gor.add(n);q=pr[i,n]
                if q<0:raise SystemExit(('yol yok',p,i,n))
                kul[I[(q,n)]].add(p);n=q
print('kullanılan kenar',len(kul),'km',round(sum(KE[i][2] for i in kul)))
# büzme: yalnız kullanılan kenarlarla, 2. derece düğümleri birleştir
kom=collections.defaultdict(list)
for i,ps in kul.items():a,b=KE[i][:2];kom[a].append(i);kom[b].append(i)
sab=set(S)|{n for n,L in kom.items() if len(L)!=2 or kul[L[0]]!=kul[L[1]] or KE[L[0]][3].startswith('ferry')!=KE[L[1]][3].startswith('ferry')}
git=set();CI=[]
for n in sab:
    for e in kom[n]:
        if e in git:continue
        zin=[];c=n;x=e
        while True:
            git.add(x);a,b,km,t,g=KE[x];il=b if a==c else a;zin.append((x,g if a==c else g[::-1]));c=il
            if c in sab:break
            x=[y for y in kom[c] if y!=x][0]
        CI.append((n,c,zin))
print('büzülmüş kenar',len(CI))
no={};KN=[];nokta=0
for a,b,z in CI:
    g=[p for i,(x,h) in enumerate(z) for p in(h if i==0 else h[1:])];km=sum(KE[x][2] for x,_ in z);ps=set.intersection(*[kul[x] for x,_ in z]);pt=[bir(*q) for q in g];s=list(LineString(pt).simplify(.011).coords) if len(pt)>2 else pt
    w=[max(.0001,round(float(sum(prof[p][x] for x,_ in z)),4)) if p in ps else 0 for p in('car','yaya','kervan')];mot=sum(KE[x][2] for x,_ in z if KE[x][3].startswith('motorway'))/km>.5
    q=[(round(x*Q),round(y*Q)) for x,y in s];d=[q[0][0],q[0][1]];[d.extend((q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])) for i in range(1,len(q)) if q[i]!=q[i-1]]
    KN.append([no.setdefault(a,len(no)),no.setdefault(b,len(no)),round(km,1),*w,(2 if KE[z[0][0]][3]=='ferry' else 1 if mot else 0),d]);nokta+=len(q)
print('nokta',nokta,'düğüm',len(no))
# ---- 3. KGM mesafeleri
import zipfile;from xml.etree import ElementTree as ET
Z=zipfile.ZipFile(R/'kgm/ilmesafe.xlsx');ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
SS=[''.join(t.text or '' for t in s.iter('{%s}t'%ns['m'])) for s in ET.fromstring(Z.read('xl/sharedStrings.xml'))]
KG={}
for r in ET.fromstring(Z.read('xl/worksheets/sheet1.xml')).iter('{%s}row'%ns['m']):
    v={}
    for c in r:
        t=c.find('m:v',ns)
        if t is not None:v[re.match('[A-Z]+',c.get('r'))[0]]=SS[int(t.text)] if c.get('t')=='s' else t.text
    if v.get('A','').isdigit() and 1<=int(v['A'])<=81:KG[int(v['A'])]=v
def sut(i):
    s='';i+=1
    while i:i,q=divmod(i-1,26);s=chr(65+q)+s
    return s
km=np.zeros((82,82),int)
for i in KG:
    for j in range(1,82):
        x=KG[i].get(sut(j+1));km[i,j]=int(float(x)) if x and i!=j else 0
assert (km[1:,1:]==km[1:,1:].T).all(),'KGM simetrik değil'
# karşılaştır
so=sorted(DUG);yol_km=np.zeros((81,81))
kmM=csr_matrix((np.array([x[2] for x in KN]*2),([x[0] for x in KN]+[x[1] for x in KN],[x[1] for x in KN]+[x[0] for x in KN])),shape=(len(no),)*2)
C2=UZ['yaya'];o=C2/np.maximum(km[1:,1:],1);iu=np.triu_indices(81,1);print('yaya km / KGM km: ortanca',np.median(o[iu]).round(3),'uçlar',np.percentile(o[iu],[1,99]).round(3));KOT=[(round(o[i,j],2),AD[i+1],AD[j+1],round(C2[i,j]),int(km[i+1,j+1])) for i,j in zip(*iu) if o[i,j]>1.12 or o[i,j]<.75];print(len(KOT),sorted(KOT)[:6],sorted(KOT)[-6:])
KTP=[bir(*q) for i in kul if 'kervan' in kul[i] or 'yaya' in kul[i] for q in KE[i][4]]
pickle.dump((G,KN,no,DUG,km,KTP),open(ARA,'wb'))
