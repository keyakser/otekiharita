"""Yeşil alan kaybı haritasının verisi. Ham: ham/yesil (indir.py, katman.py, siniflama.py, kare.py). Çalıştır: araclar/venv/bin/python araclar/yesil.py"""
import sys,json,os,shutil,numpy as np
from pathlib import Path
K=Path(__file__).resolve().parent.parent;HM=K/'ham/yesil';C=K/'kaynak/yesil';C.mkdir(exist_ok=True);(C/'il').mkdir(exist_ok=True);(C/'kare').mkdir(exist_ok=True)
sys.path.insert(0,str(HM));os.chdir(HM)
from siniflama import sinif;from indir import CRS,TR,W,H,X0,Y1,P
from rasterio.warp import reproject,Resampling,transform;from rasterio.transform import Affine
from scipy import ndimage;from PIL import Image;from shapely.geometry import shape,Point
YIL=[1985,1990,1995,2000,2005,2010,2015,2020,2026];PK=P*P/1e6
S,a,b,il=sinif();_v={y:np.load(f'k_{y}.npz')['a2'] for y in YIL if os.path.exists(f'k_{y}.npz')}
if len(_v)<9:
    assert os.environ.get('DENEME'),'eksik dönem var'
V=np.stack([_v[min(_v,key=lambda q:abs(q-y))] for y in YIL])
# ne zaman: değeri 1985 ile 2026'nın ortasının üstünde olan son dönemden sonraki ilk dönem
k=(S>0)&(S<9);r,c=np.nonzero(k);v=V[:,r,c].astype('i2');orta=(v[0]+v[-1])/2
son=np.zeros(len(r),int)
for i in range(8):son=np.where((v[i]>=orta)&(v[i]>0),i,son)
D=np.zeros(S.shape,'u1');D[r,c]=son+1
KZ=(il>0)&(V[0]>0)&(V[1]>0)&(V[0]<61)&(V[1]<61)&(V[6]>=81)&(V[7]>=81)&(V[8]>=81)
e,_=ndimage.label(KZ,np.ones((3,3)));n=np.bincount(e.ravel());KZ&=n[e]>=3
N={i['k']:i['n'] for i in json.load(open(K/'kaynak/ortak/geo/iller.json'))}
say=lambda m:np.bincount(il[m],minlength=82)*PK
yes=say((a>=81)&(il>0));hz=np.load('hansen.npz');hn=sum(np.bincount(il.ravel(),hz[f't{i}'].ravel(),82) for i in range(5))*PK/100
sey=say(S==9);kaz=say(KZ);kare=json.load(open('kare.json'));ILC=[(shape(f['geometry']),f['properties']) for f in json.load(open('../geo/ilce_s.json'))['features']]
BJ=json.load(open(K/'kaynak/sular/veri.json'))['barajlar'];BJ=list(BJ.items()) if isinstance(BJ,dict) else [(x['ad'],x) for x in BJ]
dunya=lambda lon,lat:((lon+180)/360*65536-37120,(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*65536-24064)
t=np.stack([np.stack([say((S==s)&(D==d)) for d in range(1,9)]) for s in(1,2,3)]) # tür, dönem, il
# en yakın barajı elle denetlenenler
BARAJ={2:'Atatürk',63:'Atatürk',15:'Karacaören',32:'Karacaören',23:'Karakaya',24:'Bağıştaş',69:'Demirözü',66:'Süreyyabey',56:'Ilısu',42:None,18:None}
IL={}
for q in range(1,82):
    R=kare[str(q)];p=Point(R['lon'],R['lat']);ic=next((x['n'] for s,x in ILC if x['k']==q and s.contains(p)),None) or min(((s.distance(p),x['n']) for s,x in ILC if x['k']==q))[1]
    g=int(np.argmax(R['n']));bj=None
    if g==1:
        z=min(((np.hypot((x['lon']-R['lon'])*.78,x['lat']-R['lat'])*111,ad) for ad,x in BJ if x.get('lon')),default=(99,None));bj=BARAJ[q] if q in BARAJ else z[1] if z[0]<15 else None
    ic='merkez' if ic.endswith(' Merkez') or ic=='Merkez' else ic
    x,y=dunya(R['lon'],R['lat'])
    IL[q]={'y':round(float(yes[q])),'t':[[round(float(z),1) for z in t[s,:,q]] for s in range(3)],'a':round(float(hn[q]),1),'s':round(float(sey[q])),'z':round(float(kaz[q])),'k':{'ilce':ic,'g':g,'n':R['n'],'t':R['t'],'x':round(x,1),'y':round(y,1),**({'b':bj} if bj else {})}}
# ülke görünümü: 8 birimlik hücreler [x,y,tür,dönem,yüzde]
m3=lambda s:Affine(40075016.6856/65536/s,0,0,0,-40075016.6856/65536/s,0) # dünya birimi -> 3857
def yansit(A,k_,s,kip,x0,y0,w,h,dt='u1'):
    T=Affine(40075016.6856/65536/s,0,(x0+37120)/65536*40075016.6856-20037508.3428,0,-40075016.6856/65536/s,20037508.3428-(y0+24064)/65536*40075016.6856);o=np.zeros((h,w),dt);reproject(A,o,src_transform=TR,src_crs=CRS,dst_transform=T,dst_crs='EPSG:3857',resampling=kip);return o
il_j=json.load(open(K/'kaynak/ortak/geo/iller.json'));KU={}
for i in il_j:
    X=[];Yy=[]
    for g in i['r']:
        z=np.array(g).reshape(-1,2).cumsum(0)/8;X+=[z[:,0].min(),z[:,0].max()];Yy+=[z[:,1].min(),z[:,1].max()]
    KU[i['k']]=(min(X),min(Yy),max(X),max(Yy))
x0=int(min(v[0] for v in KU.values()))//8*8-8;y0=int(min(v[1] for v in KU.values()))//8*8-8;x1=int(max(v[2] for v in KU.values()))+16;y1=int(max(v[3] for v in KU.values()))+16;w=(x1-x0)//8*8;h=(y1-y0)//8*8
kod=np.where((S>0)&(S<9),S*10+D,0).astype('u1');M=yansit(kod,0,4,Resampling.nearest,x0,y0,w*4,h*4)
hu=[]
for s in(1,2,3):
    for d in range(1,9):
        z=(M==s*10+d).reshape(h//8,32,w//8,32).sum((1,3));yy,xx=np.nonzero(z>=8);hu+=[[int(x),int(y),s,d,int(min(99,max(1,round(z[y,x]/1024*100))))] for y,x in zip(yy,xx)]
hu.sort(key=lambda q:(q[3],q[4]))
G=yansit(KZ.astype('u1'),0,4,Resampling.nearest,x0,y0,w*4,h*4).reshape(h//8,32,w//8,32).sum((1,3));yy,xx=np.nonzero(G>=60);gz=[[int(x),int(y),int(min(99,round(G[y,x]/1024*100)))] for y,x in zip(yy,xx)]
ILM=yansit(il,0,4,Resampling.nearest,x0,y0,w*4,h*4);boyut=0
for q,(p0,p1,p2,p3) in KU.items():
    a0,b0=int(p0)-1,int(p1)-1;a1,b1=int(p2)+2,int(p3)+2;s=np.s_[(b0-y0)*4:(b1-y0)*4,(a0-x0)*4:(a1-x0)*4];o=np.where(ILM[s]==q,M[s],0).astype('u1');f=C/'il'/f'{q}.png';Image.fromarray(o).save(f,optimize=True);boyut+=f.stat().st_size;IL[q]['d']=[a0,b0,a1-a0,b1-b0]
# zemin: 1985 yeşilliği
z=np.load('k_1985.npz');nd=np.where(a>0,(a.astype('f4')-1)/200,np.nan);sv=(z['su']*2>z['say'])&(il>0)
idx=ndimage.distance_transform_edt((il==0)|np.isnan(nd),return_distances=False,return_indices=True);nd=nd[tuple(idx)];sv=sv[tuple(idx)]
B=yansit(nd.astype('f4'),0,1,Resampling.average,x0,y0,w,h,'f4');SU=yansit(sv.astype('f4'),0,1,Resampling.average,x0,y0,w,h,'f4')
nk=[.08,.22,.36,.52,.75,.92];rk=np.array([[240,233,214],[236,228,200],[216,218,170],[167,191,132],[112,156,104],[80,128,90]],'f4');im=np.stack([np.interp(B,nk,rk[:,i]) for i in range(3)],-1);su=np.array([150,182,194],'f4');im=im*(1-SU[...,None])+su*SU[...,None]
Image.fromarray(im.clip(0,255).astype('u1')).save(C/'zemin.webp',quality=70,method=6)
for q in range(1,82):
    for ad in 'ab':shutil.copy(HM/f'kare/{q}{ad}.jpg',C/f'kare/{q}{ad}.jpg')
VR={'yil':YIL,'kutu':[x0,y0,w,h],'iller':IL,'hucre':[v for q in hu for v in q],'yeseren':[v for q in gz for v in q]}
eski=json.loads((C/'veri.json').read_text()) if (C/'veri.json').is_file() else {}
for f in('notlar','kaynaklar'):VR[f]=eski.get(f,[])
mt=HM/'metin.json'
if mt.is_file():
    def nk_(v,d=0):return f'{v:,.{d}f}'.replace(',','_').replace('.',',').replace('_','.')
    VR.update(json.loads(mt.read_text().replace('{{SEY}}',nk_(round(float(sey[1:].sum()),-2))).replace('{{ILINTI}}','0,89')))
(C/'veri.json').write_text(json.dumps(VR,ensure_ascii=False,separators=(',',':')))
T=t[:,:,1:].sum(2);print('dönem dönem birikimli km²',T.sum(0).cumsum().round().tolist());print('tür',T.sum(1).round().tolist(),'toplam',T.sum().round(),'seyrelen',sey[1:].sum().round(),'yeşeren (kalıcı)',kaz[1:].sum().round(),'ağaç kaybı',hn[1:].sum().round(),'1985 yeşil',yes[1:].sum().round(),'2026 yeşil',say((b>=81)&(il>0))[1:].sum().round())
n=t.sum((0,1));print([(N[q],round(n[q])) for q in np.argsort(-n)[:12]]);o=n/np.maximum(yes,1);print([(N[q],round(o[q]*100,1)) for q in np.argsort(-o)[:12] if q]);print('hücre',len(hu),len(gz),'il png KB',boyut//1024,'veri KB',(C/'veri.json').stat().st_size//1024,'zemin KB',(C/'zemin.webp').stat().st_size//1024,'kare',w,h)
print([(N[q],IL[q]['k']['ilce'],IL[q]['k']['g'],IL[q]['k'].get('b')) for q in IL])
