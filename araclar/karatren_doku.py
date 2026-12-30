"""arazi.npz -> kaynak/karatren/{zemin.webp (renk + pişmiş ışık), yukselti.png (8 bit, h=5600*(v/255)^1.5), tur.png (R ülke, G orman, B su)}"""
import numpy as np,json
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
K=Path(__file__).resolve().parent.parent;A=np.load(K/'ham/karatren/arazi.npz');g=lambda a,s:nd.gaussian_filter(a.astype('f4'),s)
yar=lambda a:np.asarray(Image.fromarray(a.astype('f4')).resize((2048,1097),Image.LANCZOS));H0=A['H'];h,w=1097,2048
KARA=np.clip(yar(A['KARA'])/255,0,1);TR=np.clip(yar(A['TR'])/255,0,1);SI=np.clip(yar(A['SI'])/255,0,1);OR=np.clip(g(yar(A['OR'])/255,3.2),0,1);OR1=np.clip(yar(A['OR'])/255,0,1);GO=np.clip(yar(A['GO'])/255,0,1);AK=np.clip(yar(A['AK'])/255,0,1)*(1-GO)
H=yar(np.maximum(H0,0));D=yar(np.minimum(H0,0));H=g(H,.7)*KARA
P=112/2048;VS=.00075;Z=H*VS/P # yükseklik, piksel cinsinden
az,al=np.radians(253),np.radians(23);L=np.array([np.sin(az)*np.cos(al),-np.cos(az)*np.cos(al),np.sin(al)]) # x doğu, y aşağı
gy,gx=np.gradient(Z);n=1/np.sqrt(1+gx*gx+gy*gy);dif=np.clip((-gx*L[0]-gy*L[1]+L[2])*n,0,None)
# gölge: güneşe doğru yürü
gol=np.ones((h,w),'f4');yy,xx=np.mgrid[0:h,0:w].astype('f4');dx,dy=L[0]/np.cos(al),L[1]/np.cos(al)
t=1.;
while t<120:
    q=nd.map_coordinates(Z,[yy+dy*t,xx+dx*t],order=1,mode='nearest');gol=np.minimum(gol,np.clip(1-(q-(Z+np.tan(al)*t))/(.25+t*.05),0,1));t+=max(1,t*.05)
gol=g(gol,.8)
ao=np.clip(1+(Z-g(Z,5))*.10+(Z-g(Z,18))*.045,.45,1.25)
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])**2.2
def mix(a,b,t):return a*(1-t[...,None])+b*t[...,None]
def gec(v,D):
    o=np.zeros(v.shape+(3,));k=[a for a,_ in D];c=np.array([hx(b) for _,b in D])
    for i in range(3):o[...,i]=np.interp(v,k,c[:,i])
    return o
R=np.random.default_rng(3);nz=g(R.random((h,w)),1.2);nz=(nz-nz.mean())/nz.std();bz=g(R.random((h,w)),14);bz=(bz-bz.mean())/bz.std()
yes=np.clip(g(OR1,16)*3.2,0,1)
kuru=gec(H+bz*70,[(0,'#b9b269'),(300,'#c2ad63'),(900,'#cfa95f'),(1500,'#bd8a52'),(2200,'#9c6b47'),(2900,'#8a6a58'),(3500,'#efe6d6')])
nem=gec(H+bz*70,[(0,'#7f9449'),(600,'#6f8743'),(1300,'#7d8547'),(2000,'#957d4b'),(2700,'#8a6a58'),(3500,'#efe6d6')])
c=mix(kuru,nem,yes);c=mix(c,hx('#4a6636'),OR*.82*np.clip((2600-H)/500,0,1));c*=(1+nz*.045)[...,None]
kom=np.broadcast_to(hx('#cdbfa9'),c.shape)*(1+nz*.03+bz*.02)[...,None] # komşular: boyanmamış alçı
c=mix(kom,c,g(TR,.5))
de=gec(-D,[(0,'#86aaa0'),(60,'#6a988f'),(400,'#4d7f7c'),(1500,'#3c6b6e'),(3000,'#305a62')]);de*=(1+nz*.02)[...,None]
c=mix(c,hx('#5f949a'),AK*TR*.8);c=mix(c,hx('#4f878f'),GO)
IC=TR*np.clip(1-nd.gaussian_filter(1-TR,1.2)*2,0,1);c=mix(c,c*.55,SI*.33*IC)
# ülke sınırı: krem dikiş
s0=(TR>.5);kn=(s0^nd.binary_erosion(s0,iterations=2));lab=(np.floor((xx*.9+yy*.7)/7)%2==0);c=mix(c,hx('#fff3df'),g((kn&(KARA>.5)&(GO<.5)).astype('f4'),.55)*.75)
isik=np.array([1.55,1.13,.74])*1.02;gok=np.array([.36,.44,.60])
G=(dif*gol)[...,None]*isik+(ao*(.62+.38*n))[...,None]*gok*1.05
suz=np.clip(np.maximum(GO,0),0,1);G=mix(G,np.broadcast_to(isik*.40+gok*1.0,G.shape),suz*.9)
kr=g(KARA,.6);ks=np.clip(nd.gaussian_filter(KARA,5)*1.0,0,1);Gd=np.ones((h,w,1))*(isik*.39)+gok*(1-.45*ks)[...,None]*1.0
# kıyının denize düşen gölgesi
q=nd.map_coordinates(KARA,[yy+dy*4,xx+dx*4],order=1);Gd*= (1-.42*q*(1-kr))[...,None]
o=mix(de*Gd,c*G,kr);lu=(o*np.array([.3,.55,.15])).sum(-1,keepdims=True);o=lu+(o-lu)*.8;o=o/(1+o*.12);o=np.clip(o,0,1)**(1/2.2)
O=K/'kaynak/karatren';Image.fromarray((o*255).astype('u1')).save(O/'zemin.webp',quality=84,method=6)
hh=np.asarray(Image.fromarray(g(np.maximum(H0,0),1.6)).resize((1024,549),Image.LANCZOS));Image.fromarray(np.round(255*(np.clip(hh,0,5600)/5600)**(1/1.5)).astype('u1')).save(O/'yukselti.png',optimize=True)
Image.fromarray(np.dstack([np.asarray(Image.fromarray((x*255).astype('u1')).resize((1024,549),Image.LANCZOS)) for x in(TR,OR,np.maximum(GO,1-KARA))])).save(O/'tur.webp',quality=70,method=6)
for f in('zemin.webp','yukselti.png','tur.webp'):print(f,(O/f).stat().st_size//1024,'KB')
