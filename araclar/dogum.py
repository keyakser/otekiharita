"""Doğduğundan beri: ERA5 il dizileri + balmumu maketin dokuları -> kaynak/dogum/
Yalnız ERA5: t yıllık ortalama, h 35° ve üstü gün, n 20° altına inmeyen gece (kaynak/isinma/veri.json), d don günü (ham/isinma/ara.json, aynı ERA5 indirmesi)."""
import json,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from ortakveri import K,IL,coz,yaz
v=json.loads((K/'kaynak/isinma/veri.json').read_text());a=json.loads((K/'ham/isinma/ara.json').read_text())
il={}
for k,r in v['il'].items():
    q=a['iller'][k];assert r['t']==q['t'];assert all(abs(x-y)<.51 for x,y in zip(r['h'],q['hd35']))
    il[k]={'t':r['t'],'h':r['h'],'n':r['n'],'d':[round(x) for x in q['fd']]}
u=lambda ad,nd=1:[round(x,nd) for _,x in a['ulusal_ham'][ad]]
D={'bas':1950,'son':2025,'il':il,'tr':{'t':v['tr'],'h':u('hd35'),'n':u('tr'),'d':u('fd')}}
# maket: dünya birimi (ortak harita) -> doku
X0,Y0,GW,GH,W,H=205,122,3712,1702,1536,704
D['mak']=[X0,Y0,GW,GH,W,H];s=W/GW;iller=sorted(coz('iller.json'),key=lambda f:int(f['k']))
D['ad']={f['k']:f['n'] for f in iller};D['o']={f['k']:[round((f['o'][0]-X0)/GW,4),round((f['o'][1]-Y0)/GH,4)] for f in iller}
yaz('dogum',D)
if 'veri' in sys.argv:sys.exit()
SS=2
def maske(f):
    m=Image.new('L',(W*SS,H*SS));d=ImageDraw.Draw(m)
    for h in f['h']:d.polygon([((x-X0)*s*SS,(y-Y0)*s*SS) for x,y in h],fill=255)
    return np.asarray(m)>0
kara=np.zeros((H*SS,W*SS),bool);d1=np.full((H,W),1e9,np.float32);d2=d1.copy();i1=np.zeros((H,W),np.uint8);i2=i1.copy()
for f in iller:
    m=maske(f);kara|=m;e=nd.distance_transform_edt(~m)[SS//2::SS,SS//2::SS].astype(np.float32)/SS;k=int(f['k'])
    y=e<d1;z=~y&(e<d2);d2[y]=d1[y];i2[y]=i1[y];d1[y]=e[y];i1[y]=k;d2[z]=e[z];i2[z]=k
kara=nd.binary_closing(kara,iterations=2)
kar2=nd.binary_fill_holes(kara)
sd=(nd.distance_transform_edt(kar2)-nd.distance_transform_edt(~kar2))/SS
sd=nd.gaussian_filter(sd,1.2)[SS//2::SS,SS//2::SS]
b=np.clip((d2-d1)*2,0,63).astype(np.uint8);i2[(b>=63)|(d1>90)]=0;kucuk=lambda z:Image.fromarray(z.astype(np.float32)).resize((W//2,H//2),Image.BOX)
Image.fromarray(np.dstack([i1,i2,b])).save(K/'kaynak/dogum/il.webp',lossless=True,quality=100,method=6)
# kabartma
dem=np.load(str(__import__('pathlib').Path.home())+'/Projeler/yer-adlari-video/harita/ham/dem/mozaik.npy').astype(np.float32);print('dem',dem.shape,dem.min(),dem.max())
yy,xx=np.mgrid[0:H,0:W];o=dem.shape[1]/4096
dm=nd.map_coordinates(nd.gaussian_filter(np.clip(dem,0,None),1.0),[((yy+.5)/s+Y0)*o,((xx+.5)/s+X0)*o],order=1,mode='nearest')
bas=nd.gaussian_filter(dm,26);dt=dm-bas;kab=np.clip(.5+dt/1500*.5+bas/3200*.22,0,1)
q=np.clip(np.asarray(kucuk(sd))*64+32768,0,65535).astype(np.uint16);q[q<32768-90*64]=32768-90*64
Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save(K/'kaynak/dogum/kiyi.webp',lossless=True,quality=100,method=6)
# damlalar: kıyı boyunca düzgün gürültü, her nokta en yakın kıyı noktasının değerini alır
yk=nd.gaussian_filter(kar2[::SS,::SS].astype(np.float32),7)>.5
r=np.random.default_rng(7);g=lambda k:(lambda z:(z-z.mean())/z.std())(nd.gaussian_filter(r.standard_normal((H,W)),k))
ic=nd.distance_transform_edt(~yk,return_indices=True)[1];f=g(6.5)+.45*g(20)
par=nd.gaussian_filter(f[ic[0],ic[1]],3.2);par=np.clip(.5+par/5,0,1)
Image.fromarray((np.dstack([np.asarray(kucuk(x)) for x in(kab,par,g(2)*0)])*255).astype(np.uint8)).save(K/'kaynak/dogum/yuzey.webp',quality=92,method=6)
