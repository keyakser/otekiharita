"""Ortak coğrafya: il/ilçe sınırları (nicemlenmiş) ve kabartma. Dünya birimi: z8 Web Mercator pikseli, köşe 145/94."""
import pickle,json,math,subprocess,sys,numpy as np
from pathlib import Path
from shapely.geometry import mapping,shape
from PIL import Image
K=Path(__file__).resolve().parent.parent;Y=K.parent/'yer-adlari-video/harita';G=K/'kaynak/ortak/geo';T=K/'ham/geo';T.mkdir(exist_ok=True)
AD=json.load(open(K/'kaynak/borc/iller.json'));PL={x['ad']:x['k'] for x in AD};PL['Afyon']=3;PL['Hakkâri']=30
def w(lon,lat): return (lon+180)/360*65536-145*256,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*65536-94*256
A1,R=pickle.load(open(Y/'ham/sinir/ilce.pkl','rb'))
DUZ={'Ulukisla':'Ulukışla','Ayvacik':'Ayvacık','Ilıç':'İliç','İbradi':'İbradı','Şarkîkaraağaç':'Şarkikaraağaç','Karakeçeli':'Karakeçili','Gediz Merkez':'Gediz','Imbros':'Gökçeada','Prince Islands':'Adalar','Elâzığ':'Elazığ'}
def adla(n,il):
    if n in DUZ: return DUZ[n]
    if 'erkez' in n or 'District' in n or n==il: return il+' Merkez'
    return n
F=[{'type':'Feature','properties':{'n':adla(r['ad'],r['il']),'k':PL[r['il']]},'geometry':mapping(r['g'])} for r in R]
json.dump({'type':'FeatureCollection','features':F},open(T/'ilce.json','w'))
subprocess.run('npx --yes mapshaper ilce.json -clean gap-fill-area=2km2 -simplify visvalingam weighted 9% keep-shapes -filter-islands min-area=0.6km2 -o ilce_s.json format=geojson precision=0.0001 -dissolve k -o il_s.json format=geojson precision=0.0001',shell=True,cwd=T,check=True)
def kod(g):
    P=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];O=[]
    for p in P:
        for h in p:
            q=[];L=None
            for lo,la,*_ in h:
                x,y=w(lo,la);t=(round(x*8),round(y*8))
                if t!=L: q.append(t);L=t
            if len(q)<4: continue
            d=[q[0][0],q[0][1]]
            for a,b in zip(q,q[1:-1] if q[0]==q[-1] else q[1:]): d+=[b[0]-a[0],b[1]-a[1]]
            O.append(d)
    return O
mer={f['properties']['k']:f['properties']['c'] for f in json.load(open(K/'kaynak/emek/data/iller.json'))['features']}
n={v:k for k,v in PL.items() if k not in('Afyon','Hakkâri')}
il=[];
for f in json.load(open(T/'il_s.json'))['features']:
    k=f['properties']['k'];p=shape(f['geometry']).buffer(0);b=max(getattr(p,'geoms',[p]),key=lambda q:q.area).representative_point()
    c=w(*mer[k]);o=w(b.x,b.y);il.append({'k':k,'n':n[k],'m':[round(v,1) for v in c],'o':[round(v,1) for v in o],'r':kod(f['geometry'])})
il.sort(key=lambda x:x['k']);assert len(il)==81
ic=[]
for f in json.load(open(T/'ilce_s.json'))['features']:
    if not f['geometry']: continue
    b=shape(f['geometry']).buffer(0).representative_point();ic.append({'n':f['properties']['n'],'k':f['properties']['k'],'o':[round(v,1) for v in w(b.x,b.y)],'r':kod(f['geometry'])})
for a,d in(('iller',il),('ilceler',ic)): p=G/f'{a}.json';p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')));print(a,len(d),p.stat().st_size//1024,'KB')
# Kabartma: x 142-163, y 91-104 (haritanın çevresinde boşluk kalmasın diye geniş). Eldeki karolar kullanılır, eksikler AWS'den iner.
import urllib.request;from concurrent.futures import ThreadPoolExecutor
X0,X1,Y0,Y1=142,163,91,104;D=K/'ham/dem';D.mkdir(exist_ok=True)
def karo(a):
    x,y=a;f=f'8_{x}_{y}.png';p=Y/'ham/dem'/f
    if not p.exists():
        p=D/f
        if not p.exists(): p.write_bytes(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/8/{x}/{y}.png',timeout=30).read())
    q=np.asarray(Image.open(p).convert('RGB')).astype('f4');return x,y,q[...,0]*256+q[...,1]+q[...,2]/256-32768
m=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),'f4')
with ThreadPoolExecutor(6) as e:
    for x,y,q in e.map(karo,[(x,y) for x in range(X0,X1+1) for y in range(Y0,Y1+1)]): m[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=q
h=np.maximum(m,0);h=(h[::2,::2]+h[1::2,::2]+h[::2,1::2]+h[1::2,1::2])/4
gy,gx=np.gradient(h);s=2.6/930.;gx*=s;gy*=s;nz=1/np.sqrt(1+gx*gx+gy*gy);l=.5;lz=math.sqrt(.5)
sh=np.clip(((gx*l+gy*l+lz)*nz-lz)*1.15+.5,0,1);kara=np.where(m[::2,::2]>0,1.,0.)
b=70;hh,ww=kara.shape;yy=np.minimum(np.arange(hh),np.arange(hh)[::-1])/b;xx=np.minimum(np.arange(ww),np.arange(ww)[::-1])/b;kara*=np.clip(np.minimum(yy[:,None],xx[None,:]),0,1)
Image.fromarray(np.dstack([(sh*255).astype('u1')]*3+[(kara*255).astype('u1')])).save(G/'kabartma.webp',quality=58,method=6,alpha_quality=60)
print('kabartma',sh.shape,(G/'kabartma.webp').stat().st_size//1024,'KB; köşe',(X0-145)*256,(Y0-94)*256,ww*2,hh*2)
