"""Maket arazisi: yükselti karoları (AWS Terrain Tiles, z8) + iller + OSM orman/göl/akarsu -> ham/karatren/arazi.npz
Çerçeve: harita birimi X = (x-cx)/W, Y = (cy-y)/W; X ±0,56, Y ±0,30. Yol haritası da bu dosyayı kullanır."""
import numpy as np,json,math,pickle,sys
from pathlib import Path
from PIL import Image,ImageDraw
from scipy import ndimage as nd
K=Path(__file__).resolve().parent.parent;YH=Path('../yer-adlari-video/harita/ham')
W,CX,CY=3486.125,2063.3125,976.3125;HX,HY=.56,.30
x0,y0=CX-HX*W,CY-HY*W;w,h=round(2*HX*W),round(2*HY*W)
def dunya(lo,la):return (lo+180)/360*65536-37120,(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*65536-24064
X0,X1,Y0,Y1=142,163,91,104;m=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),'f4');eksik=0
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        f=f'8_{x}_{y}.png';p=next((q for q in(YH/'dem'/f,K/'ham/dem'/f) if q.exists()),None)
        if not p:eksik+=1;continue
        q=np.asarray(Image.open(p).convert('RGB')).astype('f4');m[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=q[...,0]*256+q[...,1]+q[...,2]/256-32768
print('eksik karo',eksik)
ox,oy=(X0-145)*256,(Y0-94)*256;a,b=round(x0-ox),round(y0-oy);H=m[b:b+h,a:a+w];print(H.shape,(h,w),H.min(),H.max())
S=1 # maske ölçeği
def ciz(P,kal=0,renk=255):
    im=Image.new('L',(w*S,h*S));d=ImageDraw.Draw(im)
    for L in P:
        L=[((x-x0)*S,(y-y0)*S) for x,y in L]
        if kal:d.line(L,fill=renk,width=kal)
        elif len(L)>2:d.polygon(L,fill=renk)
    return np.asarray(im)
ham=json.loads((K/'kaynak/ortak/geo/iller.json').read_text());IL=[];TR=np.zeros((h,w),'u1')
for f in ham:
    for r in f['r']:
        x,y=r[0]/8,r[1]/8;L=[(x,y)]
        for i in range(2,len(r),2):x+=r[i]/8;y+=r[i+1]/8;L.append((x,y))
        IL.append(L)
TR=ciz(IL);SI=ciz([L+[L[0]] for L in IL],2)
A=pickle.load(open(YH/'osm/arazi.pkl','rb'))
def halka(g):
    for p in getattr(g,'geoms',[g]):
        c=np.asarray(p.exterior.coords);X,Y=dunya(c[:,0],c[:,1]);yield list(zip(X,Y))
OR=ciz([L for g,_ in A[0] for L in halka(g)]);GO=ciz([L for g,ad in A[1] for L in halka(g)])
def cizgi(g):
    for p in getattr(g,'geoms',[g]):
        c=np.asarray(p.coords);X,Y=dunya(c[:,0],c[:,1]);yield list(zip(X,Y))
AK=ciz([L for q in A[2] for L in cizgi(q[0])],2)
KARA=((H>0)|(TR>0)).astype('u1')*255
# iç bölgedeki deniz seviyesi altı küçük lekeleri kara say
l,n=nd.label(KARA==0);boy=nd.sum(KARA==0,l,range(1,n+1));KARA[np.isin(l,[i+1 for i,v in enumerate(boy) if v<4000])]=255
np.savez_compressed(K/'ham/karatren/arazi.npz',H=H.astype('f4'),TR=TR,SI=SI,OR=OR,GO=GO,AK=AK,KARA=KARA);print({k:round(float((v>0).mean()),4) for k,v in dict(TR=TR,OR=OR,GO=GO,AK=AK,KARA=KARA).items()})
