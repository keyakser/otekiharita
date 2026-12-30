"""ham/karatren/arazi.npz -> kaynak/yol/{renk.webp (ışıksız renk), egim.webp (üst yarı x eğimi, alt yarı y eğimi; gri)}"""
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
K=Path(__file__).resolve().parent.parent;A=np.load(K/'ham/karatren/arazi.npz');g=lambda a,s:nd.gaussian_filter(a.astype('f4'),s);O=K/'kaynak/yol'
B=(2048,1097);yar=lambda a,b=B:np.asarray(Image.fromarray(a.astype('f4')).resize(b,Image.LANCZOS));H0=A['H']
KARA=np.clip(yar(A['KARA'])/255,0,1);TR=np.clip(yar(A['TR'])/255,0,1);OR=np.clip(g(yar(A['OR'])/255,2),0,1);GO=np.clip(yar(A['GO'])/255,0,1);AK=np.clip(yar(A['AK'])/255,0,1)*(1-GO);SI=np.clip(yar(A['SI'])/255,0,1)
H=yar(np.maximum(H0,0));D=yar(np.minimum(H0,0))
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])
mix=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
def gec(v,D):
    k=[a for a,_ in D];c=np.array([hx(b) for _,b in D]);return np.dstack([np.interp(v,k,c[:,i]) for i in range(3)])
R=np.random.default_rng(5);h,w=H.shape;nz=g(R.random((h,w)),.8);nz=(nz-nz.mean())/nz.std();bz=g(R.random((h,w)),9);bz=(bz-bz.mean())/bz.std()
c=gec(H+bz*60,[(0,'#dcc28c'),(500,'#e0bd7e'),(1100,'#d9ae6d'),(1700,'#c8955b'),(2400,'#b3815a'),(3000,'#cdb39b'),(3600,'#f3ebdf')]);c=mix(c,hx('#a3a15f'),OR*.62*np.clip((2700-H)/600,0,1));c=c*(1+nz*.028)[...,None]
kom=np.ones_like(c)*hx('#bfae92')*(1+nz*.02)[...,None];c=mix(kom,c,g(TR,.7))
de=gec(-D,[(0,'#7ea6a2'),(80,'#5f8d8e'),(600,'#467377'),(2500,'#345b63')]);c=mix(c,hx('#6f9fa0'),AK*TR*.55);c=mix(c,hx('#5f9296'),GO);IC=TR*np.clip(1-g(1-TR,1.2)*2,0,1);c=mix(c,c*.72,SI*.35*IC)
s=TR>.5;kn=(s^nd.binary_erosion(s,iterations=2))&(KARA>.5);c=mix(c,hx('#fff6e2'),g(kn,.6)*.55)
o=mix(de,c,g(KARA,.5));Image.fromarray((np.clip(o,0,1)*255).astype('u1')).save(O/'renk.webp',quality=80,method=6)
b=(2560,1371);h2=g(yar(np.maximum(H0,0),b),.7);kk=np.clip(yar(A['KARA'],b)/255,0,1)*(1-np.clip(yar(A['GO'],b)/255,0,1));gy,gx=np.gradient(h2);P=112/2560*16560;S=5.5 # 5,5 kat yükseltilmiş eğim
f=lambda a:np.clip(.5+np.arctan(a/P*S)/np.pi*kk,0,1);Image.fromarray((np.vstack([f(gx),f(gy)])*255).round().astype('u1')).save(O/'egim.webp',quality=82,method=6)
for f in('renk.webp','egim.webp'):print(f,(O/f).stat().st_size//1024,'KB')
