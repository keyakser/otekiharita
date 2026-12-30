# Maaşın nereye yeter? Kira ve asgari ücret verisi + harita dokuları.
# Çalıştırma: ham/maas/venv/bin/python araclar/maas.py   (kök klasörden)
import json,math,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf,map_coordinates
K=Path(__file__).resolve().parent.parent;C=K/'kaynak/maas';C.mkdir(exist_ok=True)
kira=json.load(open(K/'kaynak/kira/veri.json'));iller=json.load(open(K/'kaynak/ortak/geo/iller.json'))
W0,cx,cy=json.load(open(K/'kaynak/kalabalik/veri.json'))['cer']
Y0=2018;i0=Y0-kira['bas'];il={}
for k in range(82):
    v=kira['il'][str(k)]['kira'][i0:] if str(k) in kira['il'] else [None]*9
    assert len(v)==9;il[k]=v
var=[k for k in range(1,82) if il[k][-1]]
print('2026 verisi olan',len(var),'olmayan',[i['n'] for i in iller if i['k'] not in var])
asg=kira['asgari'][i0:];assert asg[-1]==28075.5 and len(asg)==9
json.dump({'bas':Y0,'son':2026,'il':{str(k):v for k,v in il.items()},'asgari':asg,'hazir':{'asgari':28075.5,'asgari2':56151,'asgari27':36521.1,'emekli':23552}},open(C/'veri.json','w'),separators=(',',':'))
for ad,g in(('emekli',23552),('asgari',28075.5),('asgari27',36521.1),('35000',35000),('2 asgari',56151),('100000',100000)):
    print(ad,{(o,m):sum(il[k][-1]*m<=g/o for k in var) for o in(4,3,2) for m in(50,75,100)})
# dokular: X -.52...52, Y +.28..-.28
GX,GY,S=1536,827,3;XM,YM=.52,.28
def hal(r):
    x,y=r[0]/8,r[1]/8;L=[(x,y)]
    for i in range(2,len(r),2):x+=r[i]/8;y+=r[i+1]/8;L.append((x,y))
    return[(((x-cx)/W0+XM)/(2*XM)*GX*S,(YM-(cy-y)/W0)/(2*YM)*GY*S)for x,y in L]
im=Image.new('L',(GX*S,GY*S),0);d=ImageDraw.Draw(im)
for f in iller:
    for r in f['r']:d.polygon(hal(r),fill=f['k'])
A=np.array(im);print('kaplama',(A>0).mean(),'il',len(np.unique(A))-1)
D=np.zeros(A.shape,np.float32);N=np.zeros(A.shape,np.uint8)
for k in range(82):
    ys,xs=np.where(A==k);p=4;a,b,c,e=max(ys.min()-p,0),ys.max()+p+1,max(xs.min()-p,0),xs.max()+p+1
    alt=A[a:b,c:e];m=alt==k;dd,ix=edt(m,return_indices=True);D[a:b,c:e][m]=dd[m];N[a:b,c:e][m]=alt[ix[0],ix[1]][m]
o=S//2;A1,N1,D1=A[o::S,o::S],N[o::S,o::S],D[o::S,o::S]/S
Image.fromarray(np.dstack([A1,N1,np.clip(D1*4,0,255).astype(np.uint8)])).save(C/'iller.webp',lossless=True,quality=100,method=6)
# yükselti (yalnız kabartma süsü; il yüksekliği kiradan)
P=np.array(Image.open(K/'kimlik/film/sahne/g_besli_yukselti.png').convert('RGB')).astype(np.float32);H=P[...,0]*256+P[...,1]-8000
X=np.linspace(-XM,XM,GX,endpoint=False)+XM/GX;Y=np.linspace(YM,-YM,GY,endpoint=False)-YM/GY
yy,xx=np.meshgrid((.26-Y)/.52*H.shape[0]-.5,(X+.5)*H.shape[1]-.5,indexing='ij')
E=np.clip(map_coordinates(H,[yy,xx],order=1,mode='nearest'),0,4200);print('yükselti',E.max(),E[A1>0].mean())
E=gf(E,.7);gy,gx=np.gradient(E);t=1/260
Image.fromarray(np.dstack([np.clip(np.sqrt(E/4200)*255,0,255),np.clip(127.5+127.5*np.tanh(gx*t),0,255),np.clip(127.5+127.5*np.tanh(gy*t),0,255)]).astype(np.uint8)).save(C/'kabartma.webp',quality=82,method=6)
for f in C.iterdir():print(f.name,f.stat().st_size)
