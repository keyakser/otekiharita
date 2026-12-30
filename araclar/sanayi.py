"""ham/sanayi -> kaynak/sanayi/veri.json : ham/sanayi/venv/bin/python araclar/sanayi.py"""
import sys,json,re,os
import numpy as np
from ortakveri import K,IL,kimlik,dunya,yaz,coz,temiz
H=K/'ham/sanayi';os.chdir(H);sys.path.insert(0,str(H))
from hesap import sk,SP,SG,SB,SBS,PBS
import xlrd
from shapely import wkb
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
AD={10:'Gıda',11:'İçecek',12:'Tütün',13:'Tekstil',14:'Giyim',15:'Deri ve ayakkabı',16:'Ahşap ürünler',17:'Kâğıt ve karton',18:'Basım',19:'Petrol ürünleri',20:'Kimya',21:'İlaç',22:'Plastik ve kauçuk',23:'Mermer, seramik, cam, çimento',24:'Demir, çelik, metal',25:'Metal eşya',26:'Elektronik',27:'Elektrikli teçhizat',28:'Makine',29:'Otomotiv',30:'Uçak, gemi, raylı araç',31:'Mobilya',32:'Diğer imalat',33:'Makine kurulum ve onarım'}
GR={**{k:'dokuma' for k in(13,14,15)},**{k:'gida' for k in(10,11,12)},**{k:'metal' for k in(24,25,26,27,28,33)},29:'tasit',30:'tasit',**{k:'kimya' for k in(19,20,21,22)},23:'tas',**{k:'agac' for k in(16,17,18,31,32)}}
m=[i for i,k in enumerate(sk) if 10<=int(k)<=33];S=[int(sk[i]) for i in m]
n=np.load('n.npy')[m][:,:,7:];n=np.stack([n[...,0],n[...,1],n[...,2],n[...,3]+n[...,4],n[...,5]],-1)
B=SB[m][:,7:];B=np.stack([B[:,0],B[:,1],B[:,2],B[:,3]+B[:,4],B[:,5]],-1)
# tam sayıya çevirme: her iş kolu × büyüklük toplamı resmî sayıya eşit kalır; kalanlar il toplamı en çok eksik olana gider
t=np.floor(n+1e-9);top=n.sum((0,2))
for z in(4,3,2,1,0):
    for s in range(len(S)):
        while t[s,:,z].sum()<B[s,z]-.5:
            f=n[s,:,z]-t[s,:,z]+.35*np.clip(top-t.sum((0,2)),-2,2)*(n[s,:,z]>.02);t[s,int(np.argmax(f)),z]+=1
for _ in range(400): # ili eksik kalan, aynı iş kolu ve büyüklükte fazlası olan ilden alır
    d=top-t.sum((0,2));a=int(np.argmax(d))
    if d[a]<.5:break
    e=None
    for q in np.argsort(-n[:,a,:].ravel())[:60]:
        s_,z_=divmod(int(q),5);f=[(d[b],b) for b in range(81) if b!=a and t[s_,b,z_]>0]
        if f and (e is None or min(f)[0]<e[0]) and n[s_,a,z_]>.05:e=(*min(f),s_,z_)
    if not e or e[0]>d[a]-1:break
    t[e[2],e[1],e[3]]-=1;t[e[2],a,e[3]]+=1
assert (t.sum(1)==B).all() and t.sum()==13508,(t.sum())
sap=abs(t.sum((0,2))-top);print('il yuvarlama farkı en çok',sap.max().round(2),'toplam',t.sum())
# ---- noktaların yeri: ilin OSM sanayi alanları
R=np.random.default_rng(27)
il_={i['k']:unary_union([Polygon(h).buffer(0) for h in i['h'] if len(h)>3]) for i in coz('iller.json')}
A={k:[] for k in IL};KOTU=re.compile(r'(?i)port|liman|mine|quarry|ocağı|depot|depo|storage|logist|oil|gas|refuse|water|arıtma|power|santral|termik|railway|scrap|auto|ges\b|res\b|güneş|rüzgar|petrol|akaryak')
for g,w in json.load(open('osb.json'))['alan']:
    if KOTU.search(' '.join(str(g.get(x,'')) for x in('industrial','name','resource','product','operator'))):continue
    s=wkb.loads(bytes.fromhex(w));q=unary_union([Polygon([dunya(*c[:2]) for c in p.exterior.coords]).buffer(0) for p in s.geoms])
    if q.area<.004:continue
    c=q.representative_point()
    for k,i in il_.items():
        if i.contains(c):A[k].append(q);break
print('sanayi alanı',sum(map(len,A.values())),'en az',sorted((len(v),IL[k]) for k,v in A.items())[:6])
def yerlestir(k,N):
    L=A[k];w=np.array([min(q.area,14)**.85 for q in L]);w/=w.sum();o=[]
    for j in R.choice(len(L),N,p=w):
        q=L[j];a,b,c,d=q.bounds
        for _ in range(60):
            x,y=R.uniform(a,c),R.uniform(b,d)
            if q.contains(Point(x,y)):break
        else:p=q.representative_point();x,y=p.x,p.y
        o.append((round(x*8),round(y*8)))
    # üst üste binen noktaları ilin içinde ~1 km aralığa kadar açar (yer zaten yaklaşık)
    from scipy.spatial import cKDTree
    from shapely import contains_xy,prepare
    q=np.array(o,float)/8;i=il_[k];prepare(i);ARA=2.1
    for _ in range(260):
        ç=cKDTree(q).query_pairs(ARA,output_type='ndarray')
        if not len(ç):break
        d=q[ç[:,1]]-q[ç[:,0]];u=np.hypot(*d.T);d[u<1e-6]=R.normal(size=((u<1e-6).sum(),2));u=np.maximum(np.hypot(*d.T),1e-6);h=(d/u[:,None])*((ARA-np.minimum(u,ARA))*.3)[:,None]
        y=q.copy();np.add.at(y,ç[:,0],-h);np.add.at(y,ç[:,1],h);ic=contains_xy(i,y[:,0],y[:,1]);q[ic]=y[ic]
    return [(round(a*8),round(b*8)) for a,b in q]
nokta={}
for k in IL:
    L=[(s,z) for s in range(len(S)) for z in range(5) for _ in range(int(t[s,k-1,z]))];P=yerlestir(k,len(L)) if L else []
    nokta[k]=[v for (s,z),(x,y) in sorted(zip(L,P),key=lambda q:q[0][1]) for v in(x,y,S[s],z)]
# ---- TOBB
tr=str.maketrans('çğıöşüÇĞİÖŞÜâ','cgiosuCGIOSUa');sd=lambda x:re.sub('[^A-Z]','',str(x).translate(tr).upper());K2={sd(v):k for k,v in IL.items()};K2.update(AFYON=3,ICEL=33,KMARAS=46,URFA=63,ANTEP=27)
b=xlrd.open_workbook('tobb/2025.xls');s=b.sheet_by_name('İllere Göre Dağılım');T={}
for i in range(8,s.nrows):
    r=s.row_values(i)
    if isinstance(r[0],float) and sd(r[2]) in K2:T[K2[sd(r[2])]]=int(r[3])
s=b.sheet_by_name('İllerde En Çok Kodlanan Ürün');U={};k=None
ATL=re.compile(r'(?i)başka yerde|^b\.y\.s|^hs |^muhtelif|elektrik enerjisi|güneş enerjisi|yazılım|destekleyici|tığ işi|^diğer|^pasa$|^kapı (kasası|pervazı)|kahvaltı|hazırlama hizmet|^plastik parçalar|^metal parçalar|^sebzeler$|yemeği?$|ara öğün')
ESD={'pestil tatlısı':'Pestil','kaşar peynir':'Kaşar peyniri','hazır beton üretimi':'Hazır beton','mıcır üretimi':'Mıcır','t-shirt':'Tişört','tişört- örme':'Tişört','tişört, fanila, atlet vs. giyim eşyası':'Tişört','tops - örme':'Tişört','blok mermer':'Mermer blok','tuvenan blok mermer':'Mermer blok','plaka mermer':'Mermer plaka','ham zeytinyağı':'Zeytinyağı','naturel zeytin yağı':'Zeytinyağı','buğday unu':'Un','kepek+elek altı un':'Kepek','kepek, kavuz ve diğer artıklar':'Kepek','iç fındık':'Fındık içi','kavrulmuş iç fındık':'Kavrulmuş fındık','kıyılmış iç fındık':'Kıyılmış fındık','açma,poğaça, simit vb.':'Simit, açma, poğaça','somun ekmek':'Ekmek','bay pantolon':'Erkek pantolonu','mesleki pantolon- erkek':'İş pantolonu','bayan elbise':'Kadın elbisesi','elbise- bayan- örme':'Kadın elbisesi','bayan abiye':'Abiye elbise','gömlek, bluz - bayan- dokuma':'Kadın gömleği, bluz','şort erkek dokuma':'Erkek şortu','yelek-erkek-dokuma':'Erkek yeleği','köme':'Köme (cevizli sucuk)','tekstil telefi açma':'Tekstil telefi','kayısı - kurutulmuş':'Kuru kayısı','av tüfeği parçaları':'Av tüfeği parçası','pompalı av tüfeği':'Av tüfeği','askeri harp gemisi':'Savaş gemisi','s-shirt':'Sweatshirt','inşaatlık ve doğramalık kereste':'Kereste','yağlı prina':'Prina','kuruyemiş kavurma ve ambalajlama, kuru meyve, bakliyat ambalajlama':'Kuruyemiş, bakliyat paketleme','kuruyemiş ambalajlanması':'Kuruyemiş, bakliyat paketleme','tuvenan kalker':'Kalker taşı','çeşni baharat':'Baharat','lif pamuk':'Lif pamuk','eşofman takımı':'Eşofman','açık':'Açık'}
def kis(x):
    x=re.sub(r'\s*\(.*?\)','',str(x)).strip().split(';')[0];x=re.sub(r'\s+',' ',x)
    if len(x)>70 or ATL.search(x):return None
    y=x.replace('I','ı').replace('İ','i').lower();x=ESD.get(y) or (x[0]+x[1:].replace('I','ı').replace('İ','i').lower() if not x.startswith(('PVC','HS')) else x)
    return x
for i in range(5,s.nrows):
    r=s.row_values(i)
    if r[2]=='' and r[1] and sd(r[1]) in K2:k=K2[sd(r[1])];U[k]=[]
    elif isinstance(r[1],float) and k:
        a=kis(r[3])
        if a and a not in[q[0] for q in U[k]]:U[k].append([a,int(r[4])])
eksik=[IL[k] for k in IL if k not in T or not U.get(k)];print('TOBB il',len(T),sum(T.values()),'ürün',len(U),'eksik',eksik)
yil=[]
for y in range(2011,2026):
    s=xlrd.open_workbook(f'tobb/{max(y,2012)}.xls').sheet_by_name('Genel Görünüm');D={}
    for i in range(s.nrows):
        r=[c for c in s.row_values(i) if c!='']
        if r and r[0] in('50-99','100-249','250+'):
            v=[c for c in r[1:]];D[r[0]]=int(v[0] if y==2011 else v[-5+ (0)] if False else (v[1] if y!=2013 else v[2]))
    yil.append([y,D['50-99'],D['100-249'],D['250+']])
print(yil)
# ---- adı bilinen fabrikalar
YANLIS={'Afyon Çimento','Cem Zeytin','Gediz Ambalaj','Koç Metalurji','Kütahya Porselen','Kütahya Şeker Fabrikası','Söke Un','Orta Anadolu Islt.t','Kalyon Güneş Teknolojileri Üretim','Bosch Fren Sistemleri','Bien Yapı Ürünleri'}
DUZ={'Orta Anadolu Islt.t':'Orta Anadolu Mensucat','Calık Denım Tekstıl':'Çalık Denim','Sanko Tekstıl Isletmelerı -ısko Dıvısıon':'Sanko Tekstil (İSKO)','Atlas Denım Tekstıl':'Atlas Denim','Sırıkcıoglu Iplık Denım Isletmelerı':'Sırıkçıoğlu İplik ve Denim','Altınyıldız Tekstıl Konfeksıyon':'Altınyıldız Tekstil','Kasar Dual Tekstıl':'Kasar Dual Tekstil','Iskur Boya Tekstıl':'İskur Boya','Bony Tekstıl Isl':'Bony Tekstil','Ersat Tekstıl Konf':'Ersat Tekstil','Eurotex Tekstıl':'Eurotex Tekstil','Unlu Tekstıl Dıs':'Ünlü Tekstil','Tayeks Dıs Tekstıl -bolu Fabrıka':'Tayeks Tekstil','Zorluteks Tekstıl':'Zorluteks Tekstil','Jnr Mensucat Tekstıl':'JNR Mensucat','Akkanat Konf.ımal.ıhr':'Akkanat Konfeksiyon','Erateks Tekstıl (fts)':'Erateks Tekstil','Gelal Corap (Cankiri)':'Gelal Çorap','Gelal Corap - IST':'Gelal Çorap','Bozkurt Konfeksiyon [Tokat Branch]':'Bozkurt Konfeksiyon','Gelisim Tekstil':'Gelişim Tekstil','Gelisim Tekstil Corlu Sb':'Gelişim Tekstil','Gelisim Tekstil - (Adiyaman Branch)':'Gelişim Tekstil','Everest Magazacilik Tekstil':'Everest Mağazacılık Tekstil','SLN Tekstil Moda (KDZ)':'SLN Tekstil','Aliya Giyim Teks':'Aliya Giyim','Beydur Konfeksiyon Imalat Ihracat':'Beydur Konfeksiyon','Ikinci Bahar Tekstil Gomlek Konf':'İkinci Bahar Tekstil','Dilateks Giyim Co':'Dilateks Giyim','Avery Dennsion Tekstil Urunleri - Saray Branch':'Avery Dennison Tekstil Ürünleri','Kipas Mensucat Isletmeleri':'Kipaş Mensucat','YKK Metal Plastik Urunleri':'YKK Metal ve Plastik','Henateks Boya Apre':'Henateks Boya Apre','Fetıh Tekstıl Malatya 1':'Fetih Tekstil','Rbk Yatırım Tekstil':'RBK Yatırım Tekstil','Hektaş T':'Hektaş','Bossa İşletmeleri T':'Bossa','Yünsa Yünlü':'Yünsa','Turk İlaç Serum':'Türk İlaç ve Serum','Sdt Uzay Savunma Teknolojileri':'SDT Uzay ve Savunma','QUA Granıte Hayal Yapı Ürünleri':'QUA Granite','Niğbaş Niğde Beton':'Niğbaş','Europap Tezol Kağıt':'Europap Tezol Kâğıt','Birko Birleşik Koyunlulular Mensucat':'Birko','Bilici Yatırım':'Bilici Tekstil','Ulusoy Un':'Ulusoy Un','Ayes Çelik Hasır Çit':'Ayes Çelik Hasır','Akhan Un Fabrikası Tarım Ürünleri Gıda':'Akhan Un','Bayrak Ebt Taban':'Bayrak EBT Taban','Lüks Kadife':'Lüks Kadife','Tarkim Bitki Koruma':'Tarkim','Kalyon Güneş Teknolojileri Üretim':'Kalyon Güneş Teknolojileri','Teknika Plast Teknik Kalıp Plastik':'Teknika Plast','Hateks Hatay Tekstil İşletmeleri':'Hateks','Panelsan Çatı Cephe Sistemleri':'Panelsan','İhlas Ev Aletleri İmalat':'İhlas Ev Aletleri','Dinamik Isı Makina Yalıtım Malzemeleri':'Dinamik Isı','Temapol Polimer Plastik İnşaat':'Temapol','Kalekim Kimyevi Maddeler':'Kalekim','Yayla Agro Gıda':'Yayla Agro','Eksun Gıda Tarım':'Eksun Gıda'}
SEKD={'Yünsa':'13','Meditera Tıbbi Malzeme':'32','Alarko Carrier':'28','Elba Bant':'22','Henateks Boya Apre':'13','YKK Metal ve Plastik':'25'}
KAP='https://kap.org.tr/tr/tumKalemler/kpy41_acc1_uretim_adres';UR={'KAP':KAP,'H&M':'https://hmgroup.com/wp-content/uploads/spur/HM-Group-Supplier-List-Nov-2026.xlsx','OSM':'https://www.openstreetmap.org/copyright'}
UR.update(json.load(open('liste/adres.json')) if os.path.exists('liste/adres.json') else {})
F=[];V=set();goz=set()
for o in json.load(open('sonuc.json')):
    if o['ad']=='Kıpas' or (o['ad'].startswith('Gelal Corap (') and 'Merkez' in o['i']):continue
    if o['ad']=='Çimsa Çimento' and o['i']=='Pamukova':continue
    kes=o['kes'] and o['ad'] not in YANLIS and 'Yoğurt' not in (o['osm'] or '')
    ad=DUZ.get(o['ad'],o['ad']);ic='Çerkezköy' if o['i']=='Tekirdağ Merkez' else o['i'].replace(IL[o['k']]+' Merkez','Merkez').replace('Hakkâri Merkez','Merkez');x,y=dunya(o['lon'],o['lat'])
    if (ad,o['k'],ic) in goz:continue
    goz.add((ad,o['k'],ic));sek=int(SEKD.get(ad,o['s']))
    F.append(temiz({'id':kimlik(ad+' '+(ic if ic!='Merkez' else IL[o['k']]),V),'ad':ad,'k':o['k'],'ic':ic,'x':round(x*8),'y':round(y*8),'kes':1 if kes else None,'s':sek,'c':o['c'],'u':o['u']}))
nuf=json.loads((K/'kaynak/nufus/veri.json').read_text());N=nuf['n'];NF=lambda k:(N[str(k)] if isinstance(N,dict) else N[k-1])[-1]
iller={}
for k in IL:
    e=t[:,k-1,:];iller[k]={'n':int(e.sum()),'t':round(float(top[k-1]),1),'z':[int(v) for v in e.sum(0)],'s':{S[j]:int(e[j].sum()) for j in range(len(S)) if e[j].sum()},'ig':int(SG[m][:,k-1].sum()),'iy':int(SP[m][:,k-1].sum()),'nf':NF(k),'r':T[k],'u':U.get(k,[])}
assert sum(i['n'] for i in iller.values())==13508
ulke={'z':[int(v) for v in B.sum(0)],'cal':int(SBS[m][:,7:].sum()),'ig':int(SG[m].sum()),'iy':int(SP[m].sum()),'yil':yil}
print('ülke',ulke['z'],ulke['cal'],ulke['ig'],ulke['iy'],'adı bilinen',len(F),'kesin',sum('kes' in f for f in F),'çalışan',sum('c' in f for f in F))
print(sorted(((IL[k],v['n'],round(v['n']/v['nf']*1e5,1)) for k,v in iller.items()),key=lambda q:-q[2])[:12]);print({IL[k]:max(v['s'],key=v['s'].get) if v['s'] else 0 for k,v in iller.items()})
yaz('sanayi',{'sek':AD,'gr':GR,'iller':iller,'ulke':ulke,'nokta':nokta,'fab':F,'ur':UR})
