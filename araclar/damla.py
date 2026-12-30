"""ham/damla -> kaynak/damla ve kaynak/leylek: yukseklik (uzak, orta, yakin karolar), akis yonu, akarsu agi, renk dokusu, veri.json
Calistirma: ham/damla/venv/bin/python araclar/damla.py [taban|karo|ag|renk|hepsi]"""
import numpy as np,json,zlib,os,sys,re,math,gzip
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(KOK+'/ham/damla');sys.path.insert(0,'.')
from akis import *
from PIL import Image
def adduz(s): # OpenStreetMap adlarındaki yazım artıkları
    s=re.sub(r'[\s,?.]+$','',s);s=re.sub(r' (Deresı|Deresii|Dersi)$',' Deresi',s);s=re.sub(r' [Cc]ay$',' Çayı',s);s=re.sub(r' Der$',' Dere',s)
    return {'Eşek deresi Çayı':'Eşek Deresi','Lihsor Deresi ve Kanyonu':'Lihsor Deresi','Dere ezaz':'Dere Ezaz','Kadı batak':'Kadı Batak','Ulupinar Çayı':'Ulupınar Çayı'}.get(s,s)
NE=sys.argv[1] if len(sys.argv)>1 else 'hepsi';C1,C2=KOK+'/kaynak/damla/',KOK+'/kaynak/leylek/'
def tahmin(q):
    q=q.astype(np.int32);w=np.pad(q,((1,0),(1,0)),mode='constant');w[1:,0]=0;A=w[1:,:-1].copy();B=w[:-1,1:].copy();C=w[:-1,:-1]
    A[:,0]=B[:,0];B[0]=A[0];Cc=C.copy();Cc[:,0]=B[:,0];Cc[0]=A[0];A[0,0]=B[0,0]=Cc[0,0]=0
    mx=np.maximum(A,B);mn=np.minimum(A,B);p=np.where(Cc>=mx,mn,np.where(Cc<=mn,mx,A+B-Cc));d=q-p;return np.where(d>=0,2*d,-2*d-1)
def katman(q,su,ek=b''):  # q: tam sayi yukseklik, su: 0..255 ortu
    z=tahmin(q);lo=np.minimum(z,255).astype(np.uint8);tas=z[z>=255].astype('<u2');s4=np.round(su/17).astype(np.uint8);s=(s4[:,::2]|(s4[:,1::2]<<4)).tobytes()
    return zlib.compress(np.array([q.shape[1],q.shape[0],len(tas)],'<u4').tobytes()+lo.tobytes()+tas.tobytes()+s+ek,9)
yaz=lambda ad,b,ikisi=True:[open(c+ad,'wb').write(b) for c in((C1,C2) if ikisi else(C1,))]
D=np.load('deniz.npy');G=np.load('gol.npy');SU=np.maximum(D,G);T=np.load('il.npy')
kucult=lambda M,n:M[:M.shape[0]//n*n,:M.shape[1]//n*n].reshape(M.shape[0]//n,n,-1,n).mean((1,3),dtype=np.float32)
# deniz altinda yalniz sig yer: -120 m'ye kadar; kiyi hucresinde kara yuksekligi korunur
Hn=np.maximum(H,-120.)
if NE in('taban','hepsi'):
    a=katman(np.round(kucult(Hn,12)/8).astype(int),kucult(SU,12));yaz('uzak.bin',a)
    y0,y1,x0,x1=int(1.5*K),int(8.5*K),1*K,int(22.5*K);b=katman(np.round(kucult(Hn[y0:y1,x0:x1],4)/5).astype(int)[:,:1934],kucult(SU[y0:y1,x0:x1],4)[:,:1934]);yaz('orta.bin',b);print('uzak',len(a),'orta',len(b))
if NE in('karo','hepsi'):
    o=np.load('yon.npy');SIM=np.load('sim.npy');L=[];top=0;hp=np.pad(Hn,1,mode='edge');sp=np.pad(SU,1,mode='edge')
    for la in range(35,43):
        for lo in range(25,45):
            r=(43-la)*K;c=(lo-24)*K
            if not(T[r:r+K,c:c+K]>0).any():continue
            q=np.round(hp[r:r+K+2,c:c+K+2]/3).astype(int);s=sp[r:r+K+2,c:c+K+2];b2=katman(q,s)
            y=o[r:r+K,c:c+K].copy();sm=SIM[r:r+K,c:c+K]>0;dn=D[r:r+K,c:c+K]>127;y[y>7]=9;y[sm]=8;ek=(y[:,::2]|(y[:,1::2]<<4)).tobytes();b1=katman(q,s,ek)
            open(f'{C1}k/{lo}_{la}.bin','wb').write(b1);open(f'{C2}k/{lo}_{la}.bin','wb').write(b2);L.append([lo,la]);top+=len(b1)
    print('karo',len(L),'toplam KB',top//1024);json.dump(L,open('karolar.json','w'))
if NE in('ag','hepsi'):
    z=np.load('ag.npz');J=json.load(open('ag_ad.json'));AL,UL=J['ad'],J['ulke'];hc,zb,zn,zs,an,uh,ah=[z[k] for k in('hc','zb','zn','zs','an','uh','ah')];o=np.load('yon.npy').ravel();SIM=np.load('sim.npy').ravel();AD=json.load(open('simler.json'))
    # adlari temizle
    KOTU=re.compile(r'(?i)sokak|sokağı|park\b|köprüsü|savak|savağı|road|rooms|bellis|hattı|gully|creek|stream|kemeri|barajı|bulvarı|kolu$|dere#|\(|rafting|şelalesi|boğazı|havuz|iğdır| sou$|ushelie|işıklar|yolu|valley|depo|\bark|çatağı|^düden$|^antar$|^su yolu$|^çay$|turkuaz|pınarı$|göze$|fluvius|^digle|^koma$|^ağıllar$|^köprü|kemeri|\d')
    DUZ={'Çeyhan':'Ceyhan','Göksu çayı':'Göksu Çayı','Kura Irmağı':'Kura','Büyük Zap Suyu':'Büyük Zap','Habur Çayı':'Habur','Afrin':'Afrin Çayı','Çağçağ deresi':'Çağçağ Deresi','Dalaman çayı':'Dalaman Çayı','Beyşehir Kanal Çayı':'Beyşehir Çayı','Porsuk':'Porsuk Çayı','Köprüçayı':'Köprüçay','Avaşin Doski Vadisi':'Avaşin','AVAŞIN':'Avaşin','Çağ Çağ':'Çağçağ Deresi','Payas çayı.':'Payas Çayı'}
    def ad(s):
        if not s:return None
        s=__import__('unicodedata').normalize('NFC',s);s=DUZ.get(s,s)
        if KOTU.search(s):return None
        k=lambda w:w[0]+w[1:].replace('I','ı').replace('İ','i').lower()
        P=s.replace('Cayı','Çayı').replace('Cayi','Çayı').split(' ');P=[k(w) if len(w)>2 and w.upper()==w and not w.islower() else w for w in P]
        if P[-1] in('deresi','çayı','suyu','dere','çay','ırmağı'):P[-1]={'ırmağı':'Irmağı'}.get(P[-1],P[-1][0].upper()+P[-1][1:])
        s=' '.join(P);return s if len(s)>2 and not re.search(r' D\.?$',s) else None
    yeni=[ad(s) for s in AL];adlar=[None];ix={None:0}
    for s in yeni:
        if s not in ix:ix[s]=len(adlar);adlar.append(s)
    an=np.array([ix[s] for s in yeni])[an]
    Z=len(zb);segA=[];segU=[]
    def doldur(i,a0,b0,s):an[zb[i]+a0:zb[i]+b0]=ix[s]
    agiz={(round(B1-int(hc[b])//W/K,1),round(L0+int(hc[b])%W/K,1)):i for i,b in enumerate(zb) if zs[i]<0 and ah[b]>5000}
    i=min(agiz.items(),key=lambda q:abs(q[0][0]-39.3)+abs(q[0][1]-49.4))[1];n=an[zb[i]:zb[i]+zn[i]];f=np.flatnonzero(n==ix['Aras'])[0];doldur(i,0,f,'Kura')
    r=hc[zb]//W;c=hc[zb]%W;i=int(np.argmin((B1-r/K-30.94)**2+(L0+c/K-46.74)**2+(ah[zb]<2e5)*9));n=an[zb[i]:zb[i]+zn[i]];doldur(i,0,np.flatnonzero(n==ix['Dicle'])[0],'Dicle');i0=int(np.argmax(ah[zb]));doldur(i0,0,int(np.flatnonzero(hc[zb[i0]:zb[i0]+zn[i0]]==zs[i])[0])+1,'Şattülarap')
    for i in range(Z):  # agizdaki adsiz parca, yukaridaki adin devamidir
        n=an[zb[i]:zb[i]+zn[i]]
        if n[0]==0 and n.any():
            f=np.flatnonzero(n)[0]
            if f<150 and ah[zb[i]]>300:n[:f]=n[f]
        for kay,seg in((n,segA),(uh[zb[i]:zb[i]+zn[i]],segU)):
            q=np.r_[0,np.flatnonzero(np.diff(kay.astype(int)))+1]
            for x in q:
                if x or kay[x]:seg.append((i,int(x),int(kay[x])))
    yer=np.full(W*Y,-1,np.int64) if 0 else None
    sira=np.argsort(hc);sh=hc[sira];hz=np.repeat(np.arange(Z),zn);hk=np.arange(len(hc))-np.repeat(zb,zn)
    def bul(h):
        i=np.searchsorted(sh,h);i=sira[min(i,len(sh)-1)];return(int(hz[i]),int(hk[i])) if hc[i]==h else None
    ust=np.array([bul(h) if h>=0 else(0xffffffff,0) for h in zs]);ilk=np.where(zs>=0,o[hc[zb]],8)
    kod=o[hc].astype(int);pr=np.r_[0,kod[:-1]];tur=(kod-pr)&7;tur[zb]=255;tur=tur[tur<255].astype(np.uint8)
    lg=lambda v:np.clip(np.round(np.log2(np.maximum(v,1))*12),0,255).astype(np.uint8)
    kok=np.flatnonzero(zs<0);sim=SIM[hc[zb[kok]]];kd=(D.ravel()[hc[zb[kok]]]>127)
    print('kok',len(kok),'golde',(sim>0).sum(),'kenar',((sim==0)&~kd).sum())
    bas=np.array([Z,len(tur),len(segA),len(segU),len(kok)],'<u4');A=np.array(segA);U=np.array(segU)
    # hizali: once u4, sonra u2, sonra u1
    p=[bas,ust[:,0].astype('<u4'),hc[zb[kok]].astype('<u4'),A[:,0].astype('<u4'),U[:,0].astype('<u4'),zn.astype('<u2'),ust[:,1].astype('<u2'),A[:,1].astype('<u2'),A[:,2].astype('<u2'),U[:,1].astype('<u2'),sim.astype('<u2'),U[:,2].astype(np.uint8),ilk.astype(np.uint8),lg(ah[zb]),lg(ah[zb+zn-1]),tur]
    assert zn.max()<65535 and (kok==np.arange(len(kok))).all()
    b=zlib.compress(b''.join(x.tobytes() for x in p),9);yaz('ag.bin',b,False);print('ag.bin',len(b),'zincir',Z,'hucre',len(hc),'ad',len(adlar))
    np.savez('ag2.npz',an=an);json.dump({'ad':adlar,'ulke':UL,'sim':AD},open('ag2.json','w'),ensure_ascii=False)
if NE in('renk','hepsi'):
    from scipy.ndimage import gaussian_filter as gf
    s=kucult(SU,6)[:900,:1620]/255
    for m in range(1,13):
        a=np.asarray(Image.open(f'bmng/k{m:02d}.png').convert('RGB')).astype(np.float32);kr=(s<.04)&~((a[...,2]>a[...,0]*1.05)&(a.sum(2)<200));w=kr.astype(np.float32);b=a.copy();don=np.zeros_like(w)
        # suyun yerine yakin karanin rengi: kiyida koyu sizinti olmasin
        ds=np.zeros_like(a);ag=np.zeros_like(w)
        for sg in(1.2,3,8,24):
            g=gf(w,sg);k=np.stack([gf(a[...,i]*w,sg) for i in range(3)],-1)/np.maximum(g,1e-4)[...,None];m0=(ag==0)&(g>.02);ds[m0]=k[m0];ag[m0]=1
        b[~kr]=ds[~kr];b[(~kr)&(ag==0)]=[120,112,92];im=Image.fromarray(np.clip(b,0,255).astype(np.uint8))
        if m==4:im.save(C1+'renk.webp',quality=78,method=6)
        # leylek: 24-46.5 D, 34-43.5 K
        im.crop((0,30,1350,600)).save(f'{C2}ay{m}.webp',quality=74,method=6)
    print({f:os.path.getsize(C2+f) for f in os.listdir(C2) if f.startswith('ay')},os.path.getsize(C1+'renk.webp'))
if NE in('veri','hepsi'):
    J=json.load(open('ag2.json'));I=json.load(open('ist.json'));z=np.load('ag.npz');hc,ah=z['hc'],z['ah'];an=np.load('ag2.npz')['an'];B=json.load(open(KOK+'/kaynak/sular/veri.json'))['barajlar'];C=np.load('varis.npy');T=np.load('il.npy')
    r=hc//W;c=hc%W;bar=[]
    sd=lambda s:re.sub(r'\s*(Nehri|Irmağı|Çayı|Deresi|Suyu|Çay)$','',(s or '').split(',')[0].split('(')[0].strip()).lower()
    for b in B:
        if b['lat'] is None:print('koordinatsiz',b['ad']);continue
        y=(B1-b['lat'])*K;x=(b['lon']-L0)*K;m=np.hypot(r-y,(c-x)*.78)*.309;q=np.flatnonzero(m<3.2)
        if not len(q):print('baraj agda yok',b['ad']);continue
        adu=np.array([sd(J['ad'][an[k]]) for k in q]);es=adu==sd(b.get('akarsu'))
        puan=np.log(ah[q])*1.0-m[q]*.55+es*2;k=q[puan.argmax()];ok=es.any()
        if m[k]>1.6 or ah[k]<20 or not ok:print(b['ad'],b.get('akarsu'),'->',J['ad'][an[k]],round(float(ah[k])),'km2',round(float(m[k]),2),'km')
        bar.append([b['ad'],int(hc[k]),b.get('yil')])
    # uc yone ayrilan sirtlar: her yonden, uclu noktaya en yakin saglam hucre
    ORN=[]
    for ad,il,la,lo,ks in[('Kargapazarı Dağları',25,40.175,41.567,(0,4,5)),('Kulmaç Dağları',58,39.192,36.792,(0,4,3)),('Tavşanlı ile Gediz arası',43,39.025,29.708,(0,1,2)),('Güven Dağı',65,38.342,44.125,(6,4,5))]:
        y=int((B1-la)*K);x=int((lo-L0)*K);a=16;w=C[y-a:y+a+1,x-a:x+a+1];h=H[y-a:y+a+1,x-a:x+a+1];yy,xx=np.mgrid[-a:a+1,-a:a+1];P=[]
        from scipy.ndimage import minimum_filter,maximum_filter
        sag=(minimum_filter(w,3)==w)&(maximum_filter(w,3)==w)
        kk=[(lambda q:q[np.argsort((yy.ravel()[q]**2+xx.ravel()[q]**2))[:45]])(np.flatnonzero(((w==k)&sag).ravel())) for k in ks];best=None
        for i in kk[0]:
            for j in kk[1]:
                if abs(yy.flat[i]-yy.flat[j])+abs(xx.flat[i]-xx.flat[j])>8:continue
                for k in kk[2]:
                    u=[(yy.flat[v],xx.flat[v]) for v in(i,j,k)];d=max(math.hypot(p[0]-q[0],(p[1]-q[1])*.78) for p in u for q in u)
                    if best is None or d<best[0]:best=(d,u)
        print(ad,round(best[0]*.309,2),'km');ORN.append([ad,il,[[round(L0+(x+u[1]+.5)/K,5),round(B1-(y+u[0]+.5)/K,5)] for u in best[1]]])
    # gosterge: havza renkleri icin 1/60 derece sinif gorseli (24-46.5 D, 34.5-43.5 K)
    c6=C[3:-1,3:-1] if 0 else C[int(.5*K)+3:int(9.5*K)+3:6,3:int(22.5*K)+3:6];Image.fromarray(np.where(c6>7,7,c6).astype(np.uint8)*32).save(C1+'havza.png',optimize=True)
    sim={}
    for k,v in J['sim'].items():
        n,la,lo,km2=v[0],v[1],v[2],v[3];i=int(k);tur=1 if i<1000 else 2;yak=None
        if n=='Hoyran Gölü':n='Eğirdir Gölü'
        if n[0]=='~':yak=n[1:];n=None
        y=int((B1-la)*K);x=int((lo-L0)*K);sim[i]=[n or yak,tur if n else 3,round(lo,3),round(la,3),round(math.sqrt(km2/math.pi),1) if km2 else 0,int(T[y,x])]
    V={'ad':[a and adduz(a) for a in J['ad']],'ulke':J['ulke'],'sim':sim,'baraj':bar,'ornek':ORN,'pay':I['pay'],'alan':I['alan'],'en':I['en'],'ort':I['ort'],'karo':json.load(open('karolar.json'))}
    s=json.dumps(V,ensure_ascii=False,separators=(',',':'));open(C1+'veri.json','w').write(s);print('veri.json',len(s.encode()),'havza',os.path.getsize(C1+'havza.png'))
