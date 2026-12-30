"""Baraj kapağı: yükseklik + göl çizimi + sular kayıtları -> kaynak/kapak/ (veri.json, goller.json, arazi/*.webp)
Önce: ham/kapak/dem.py. Yükseklik SRTM (Şubat 2000): o tarihten sonra dolan göllerde gerçek vadi, öncekilerde göl yüzeyi vardır; ikincilerde vadi tabanı kıyı eğiminden tahmin edilir."""
import json,sys,heapq,math
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from ortakveri import K,IL,yaz,temiz,adres
src=(K/'ham/kapak/dem.py').read_text().split('s=requests')[0].replace('Path(__file__).parent','None');ns={};exec(src,ns);PEN,px=ns['PEN'],ns['px']
GJ=json.loads((K/'ham/sular/goller.geojson').read_text())['features'];V=json.loads((K/'kaynak/sular/veri.json').read_text());HAM={(y['ad'],y.get('baraj')):y for y in json.loads((K/'ham/sular/sonuc.json').read_text())['yerler']}
BA={b['ad']:b for b in V['barajlar']}
SL={'Ilısu':'ilisu','Yusufeli':'yusufeli','Deriner':'deriner','Birecik':'birecik','Boyabat':'boyabat','Keban':'keban','Karakaya':'karakaya','Atatürk':'ataturk','Hirfanlı':'hirfanli','Altınkaya':'altinkaya'}
# yazılı su düzeyi (m) ve kaynağı; ötekiler göl çiziminin kıyısına en iyi uyan düzey
KOT={'Ilısu':(525,'https://en.wikipedia.org/wiki/Il%C4%B1su_Dam'),'Yusufeli':(710,'https://en.wikipedia.org/wiki/Yusufeli_Dam'),'Atatürk':(542,'https://tr.wikipedia.org/wiki/Atat%C3%BCrk_Baraj%C4%B1_ve_Hidroelektrik_Santrali')}
GERCEK={'Ilısu','Yusufeli','Deriner','Boyabat'}
N=430
def cokgen(ad,W,H,f):
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
    for g in GJ:
        if g['properties']['ad']!=ad:continue
        G=g['geometry']
        for p in (G['coordinates'] if G['type']=='MultiPolygon' else [G['coordinates']]):
            for i,r in enumerate(p):d.polygon([f(*q[:2]) for q in r],fill=0 if i else 1)
    return np.asarray(im)>0
def dijkstra(mal,bas):
    """mal: hücre maliyeti (inf geçilmez); uzaklık ve önceki"""
    H,W=mal.shape;D=np.full(mal.shape,np.inf);P=np.full(mal.shape,-1,np.int64);q=[]
    for i,j in bas:D[i,j]=0;q.append((0.,i,j))
    heapq.heapify(q);K8=[(a,b,math.hypot(a,b)) for a in(-1,0,1) for b in(-1,0,1) if a or b]
    while q:
        d,i,j=heapq.heappop(q)
        if d>D[i,j]:continue
        for a,b,l in K8:
            y,x=i+a,j+b
            if 0<=y<H and 0<=x<W and mal[y,x]<np.inf:
                e=d+l*(mal[y,x]+mal[i,j])/2
                if e<D[y,x]-1e-9:D[y,x]=e;P[y,x]=i*W+j;heapq.heappush(q,(e,y,x))
    return D,P
def yap(ad):
    b,s,d,k,z=PEN[ad];M=np.load(K/f'ham/kapak/dem/{ad}.npy');x0,y0=px(b,k,z);h0,w0=M.shape;o=N/max(M.shape);W,H=round(w0*o),round(h0*o)
    mpp=40075016*math.cos(math.radians((s+k)/2))/(256*2**z);hu=mpp*w0/W # hücre, metre
    zz=np.asarray(Image.fromarray(M).resize((W,H),Image.BOX)).astype(np.float64);F=lambda lo,la:((px(lo,la,z)[0]-x0)*o,(px(lo,la,z)[1]-y0)*o)
    pol=cokgen(ad,W,H,F);B=BA[ad];bx,by=F(B['lon'],B['lat'])
    # su düzeyi: çizime en çok uyan (kesişim/birleşim), çizimin 6 hücre çevresinde
    yak=nd.binary_dilation(pol,iterations=6);uy=[]
    ic=float(np.median(zz[nd.binary_erosion(pol,iterations=2)]))
    for L in range(int(zz[pol].min()),int(zz[pol].max())):
        a=(zz<=L)&yak;uy.append(((a&pol).sum()/(a|pol).sum(),L))
    en=max(uy);L=KOT[ad][0] if ad in KOT else max(en[1],round(ic)) ;duz=None
    tah=ad not in GERCEK
    if tah:
        L0=ic;duz=nd.binary_closing((np.abs(zz-L0)<1.6)&yak,iterations=1);lab,n=nd.label(duz)
        say=nd.sum(duz,lab,range(1,n+1));duz=np.isin(lab,[i+1 for i,v in enumerate(say) if v>40])
        if ad not in KOT:L=max(L,round(L0)+ (13 if ad=='Birecik' else 0)) # Birecik Şubat 2000'de daha doluyordu
        # barajdan göl içi yol uzaklığı, bütün göl üstünde (pencere dışı da)
        P=[q for g in GJ if g['properties']['ad']==ad for p in ([g['geometry']['coordinates']] if g['geometry']['type']!='MultiPolygon' else g['geometry']['coordinates']) for q in p[0]]
        gx=[px(*q[:2],z)[0] for q in P];gy=[px(*q[:2],z)[1] for q in P];a0,b0=min(gx),min(gy);oo=520/max(max(gx)-a0,max(gy)-b0);gw,gh=int((max(gx)-a0)*oo)+3,int((max(gy)-b0)*oo)+3
        tum=nd.binary_dilation(cokgen(ad,gw,gh,lambda lo,la:((px(lo,la,z)[0]-a0)*oo+1,(px(lo,la,z)[1]-b0)*oo+1)),iterations=1)
        q0=(px(B['lon'],B['lat'],z)[1]-b0)*oo+1,(px(B['lon'],B['lat'],z)[0]-a0)*oo+1;yy,xx=np.nonzero(tum);i=np.argmin((yy-q0[0])**2+(xx-q0[1])**2)
        D,_=dijkstra(np.where(tum,1.,np.inf),[(yy[i],xx[i])]);Dm=D[np.isfinite(D)].max();ix=nd.distance_transform_edt(~np.isfinite(D),return_indices=True)[1];D=D[ix[0],ix[1]]/Dm
        jj,ii=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5);Dw=nd.map_coordinates(D,[((ii/o+y0)-b0)*oo+1,((jj/o+x0)-a0)*oo+1],order=1,mode='nearest')
        r=max(2,int(3000/hu));wy,wx=int(by),int(bx);taban=float(zz[max(0,wy-r):wy+r,max(0,wx-r):wx+r].min())
        eg=np.hypot(*np.gradient(nd.gaussian_filter(zz,.8),hu));kara=~nd.binary_dilation(duz,iterations=1);g=lambda a:nd.gaussian_filter(a.astype(float),500/hu)
        eg=np.clip(g(eg*kara)/np.maximum(g(kara),.02),.07,.55);w,ix=nd.distance_transform_edt(duz,return_indices=True);sh=eg[ix[0],ix[1]]
        ana=(L0-taban)*(1-np.clip(Dw,0,1)**.85)+2;yam=w*hu*sh*.85;de=(ana**-3+np.maximum(yam,.01)**-3)**(-1/3)
        yer=zz.copy();de=np.where(duz,de,0);de=np.where(duz,.35*de+.65*nd.gaussian_filter(de,1.3),0);yer[duz]=L0-de[duz];zz=yer
    # ırmak: göl kollarının pencere kenarından barajın altına, alçaktan giden yol
    r=max(3,int(5000/hu));iy,ix=int(round(by)),int(round(bx))
    halka=np.zeros((H,W),bool);halka[0]=halka[-1]=True;halka[:,0]=halka[:,-1]=True
    zen=zz.min();mal=((zz-zen)/(L-zen)*30+1)**2
    gol=pol|(duz if tah else False);lab,n=nd.label(nd.binary_dilation(gol,iterations=1)&halka);gir=[]
    for i in range(1,n+1):
        ys,xs=np.nonzero(lab==i);j=np.argmin(zz[ys,xs]);gir.append((int(ys[j]),int(xs[j])))
    # aşağı uç: barajdan uzaklaşan, göle ait olmayan en alçak kenar
    dis=halka&~nd.binary_dilation(gol,iterations=5);ys,xs=np.nonzero(dis);cz=zz[ys,xs]+np.hypot(ys-by,xs-bx)*.4;j=np.argmin(cz);cik=(int(ys[j]),int(xs[j]))
    D,P=dijkstra(mal,[cik]);yol=[]
    if not gir:
        ys,xs=np.nonzero(pol);j=np.argmax(np.hypot(ys-by,xs-bx));gir=[(int(ys[j]),int(xs[j]))]
    # göl kollarının uçları da ırmak kolu olsun
    q=D.copy();q[~nd.binary_erosion(gol,iterations=1)]=-1
    for _ in range(3):
        j=int(np.argmax(q));c=(j//W,j%W)
        if q[c]<=0:break
        gir.append(c);yy,xx=np.ogrid[:H,:W];q[(yy-c[0])**2+(xx-c[1])**2<(N*.16)**2]=-1
    ir=np.zeros((H,W),bool)
    for i,j in gir:
        L_=[(i,j)]
        while P[i,j]>=0:
            i,j=divmod(int(P[i,j]),W);L_.append((i,j))
        yol.append(L_)
        for i,j in L_:ir[i,j]=True
    ud=nd.distance_transform_edt(~ir);ud=nd.gaussian_filter(ud,.7)
    ana_=yol[0];t=np.array(ana_,float);t=nd.gaussian_filter1d(t,2.5,axis=0);j=int(np.argmin(np.hypot(t[:,0]-by,t[:,1]-bx)));g=t[min(len(t)-1,j+7)]-t[max(0,j-7)];g/=np.hypot(*g);cy,cx=t[j]
    if tah: # gövde bugünkü yükseklikte zaten duruyor; çizgiyi gerçek yerine koy
        cy,cx=by,bx
    # gövde çizgisi: akışa dik, iki yanda kot üstüne çıkana kadar; en kısa yön
    ens=None
    for ac in np.radians(range(-50,51,5)):
        n_=np.array([g[1]*math.cos(ac)-(-g[0])*math.sin(ac),-g[0]*math.cos(ac)+g[1]*-math.sin(ac)]);n_/=np.hypot(*n_);u=[]
        for yo in(1,-1):
            for m in np.arange(1,4200/hu,.5):
                y,x=cy+n_[0]*m*yo,cx+n_[1]*m*yo
                if not(0<=y<H-1 and 0<=x<W-1) or nd.map_coordinates(zz,[[y],[x]],order=1)[0]>L+3:break
            u.append(m)
        if ens is None or sum(u)<ens[0]:ens=(sum(u),n_,u)
    _,n_,u=ens;A_=[cx+n_[1]*(u[0]+1),cy+n_[0]*(u[0]+1)];B_=[cx-n_[1]*(u[1]+1),cy-n_[0]*(u[1]+1)]
    # göl olabilecek yer: çizimin çevresi, barajın aşağısı hariç
    yy,xx=np.mgrid[0:H,0:W];as_=((yy+.5-cy)*g[0]+(xx+.5-cx)*g[1]);uz=np.hypot(yy-cy,xx-cx);R=nd.binary_dilation(gol,iterations=5)&~((as_>0)&(uz<9000/hu+12))
    lab,_=nd.label(R&(zz<=L+2));R=lab==np.bincount(lab[lab>0]).argmax() if (lab>0).any() else R;R=nd.binary_dilation(R,iterations=1)&~((as_>.6)&(uz<9000/hu+12))
    zz=zz-np.clip(1.6-ud,0,1)*(3 if not tah else 5)
    # yerler
    kayit=[y for y in V['yerler'] if y.get('baraj')==ad];Y=[];dol=[]
    ic_=R&(zz<L-2);dd,ii=nd.distance_transform_edt(~ic_,return_indices=True)
    for y in kayit:
        e=temiz({k_:y.get(k_) for k_ in('ad','eski','tur','il','ilce','konum','olcu','yeni','nufus','bilgi','celiski','u')});e['no']=V['yerler'].index(y)
        if y.get('lat') is not None:
            x_,y_=F(y['lon'],y['lat'])
            if 3<x_<W-3 and 3<y_<H-3:
                tas=0;i,j=int(y_),int(x_)
                if y.get('olcu')=='tamamı' and not ic_[i,j]:
                    m=dd[i,j]*hu
                    if m<=3300:
                        p=np.array([ii[0][i,j]-i,ii[1][i,j]-j],float);y_,x_=i+.5+p[0]*1.15,j+.5+p[1]*1.15;tas=round(m)
                    else:e['uzak']=1
                for _ in range(40):
                    if all(math.hypot(x_-a,y_-c)>4.6 for a,c in dol):break
                    ac=len(dol)*2.4+_*2.4;ry=1.6+_*.35;x2,y2=x_+math.cos(ac)*ry,y_+math.sin(ac)*ry
                    if 3<x2<W-3 and 3<y2<H-3 and (not ic_[int(y_),int(x_)] or ic_[int(y2),int(x2)]) and all(math.hypot(x2-a,y2-c)>4.6 for a,c in dol):x_,y_=x2,y2;break
                dol.append((x_,y_));e['p']=[round(x_,1),round(y_,1)]
                if tas>150:e['tas']=tas
        Y.append(e)
    zq=np.clip(np.round(zz-zen),0,65535).astype(np.uint16);im=np.dstack([zq>>8,zq&255,np.where(R,128,0)|np.minimum(127,ud*10).astype(int)]).astype(np.uint8)
    f=K/f'kaynak/kapak/arazi/{SL[ad]}.webp';Image.fromarray(im).save(f,lossless=True,quality=100,method=6)
    zi=lambda e:float(zz[int(e['p'][1]),int(e['p'][0])]);bat=sum(1 for e in Y if 'p' in e and R[int(e['p'][1]),int(e['p'][0])] and zi(e)<L)
    print(ad,(W,H),'hücre',round(hu),'m düzey',L,'uyum',round(en[0],2),en[1],'taban',round(float(zen)),'gövde',[round(v) for v in A_+B_],'yer',len(Y),'makette',sum('p' in e for e in Y),'batan',bat,round(f.stat().st_size/1024),'KB',flush=True)
    on=np.zeros((H,W,3),np.uint8);v=((zz-zen)/(zz.max()-zen)*200+30);on[...]=v[...,None];on[R&(zz<L)]=[40,110,120];on[ud<.8]=[120,200,255]
    im=Image.fromarray(on);dr=ImageDraw.Draw(im);dr.line([tuple(A_),tuple(B_)],fill=(255,60,30),width=2)
    for e in Y:
        if 'p' in e:x,y=e['p'];dr.ellipse([x-1.5,y-1.5,x+1.5,y+1.5],fill=(255,220,60))
    im.resize((W*2,H*2)).save(K/f'ham/kapak/on_{SL[ad]}.png')
    q=nd.map_coordinates(zz,[[cy],[cx]],order=1)[0]
    return {'id':SL[ad],'ad':ad,'W':W,'H':H,'hu':round(hu,1),'z0':round(float(zen),1),'zs':round(float(zz.max())),'L':L,'dip':round(float(zz[ic_].min())),'tah':int(tah),'kot':KOT[ad][1] if ad in KOT else None,'A':[round(v,1) for v in A_],'B':[round(v,1) for v in B_],'ak':[round(float(g[1]),3),round(float(g[0]),3)],'cer':[round(v,4) for v in(b,s,d,k)],'yer':Y}
if __name__=='__main__':
    sec=[a for a in sys.argv[1:] if a in PEN];ara=K/'ham/kapak/maket.json';E=json.loads(ara.read_text()) if ara.exists() else {}
    for ad in sec or PEN:E[ad]=yap(ad)
    ara.write_text(json.dumps(E,ensure_ascii=False))
    PEN.pop('Altınkaya',None) # hiçbir yerin noktası göl içinde değil
    if all(a in E for a in PEN):
        BB=[temiz({k:b.get(k) for k in('ad','il','akarsu','lat','lon','yil','yil_tur','alan','koy','kisi','not','u')}) for b in V['barajlar']]
        YY=[temiz({k:(round(y[k],4) if k in('lat','lon') and y.get(k) else y.get(k)) for k in('ad','eski','tur','il','ilce','lat','lon','konum','baraj','yil','olcu','yeni','nufus','bilgi','celiski','u')}) for y in V['yerler']]
        yaz('kapak',{'maket':[{**{k:v for k,v in E[a].items() if k!='yer'},'yer':[temiz({k:e.get(k) for k in('no','p','tas','uzak')}) for e in E[a]['yer']]} for a in PEN],'baraj':BB,'yer':YY})
        (K/'kaynak/kapak/goller.json').write_bytes((K/'kaynak/sular/goller.json').read_bytes())
