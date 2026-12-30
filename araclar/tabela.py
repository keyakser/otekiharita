#!/usr/bin/env python3
"""kaynak/eski-adi/veri -> kaynak/tabela/{veri.json,d/<plaka>.json,yuk.webp}: yeni adı bugünkü tabelada, eski adı altında duran yerler"""
import json,math,re,sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent))
from ortakveri import K,IL,dunya,yaz
E=K/'kaynak/eski-adi/veri';Y=json.loads((E/'yerler.json').read_text());H=json.loads((E/'harita.json').read_text());C=K/'kaynak/tabela';(C/'d').mkdir(parents=True,exist_ok=True)
PL={n:k for k,n in IL.items()};sira=lambda n:PL.get(n) or PL[{'Hakkâri':'Hakkari','Hakkari':'Hakkâri'}[n]]
D={}
for i in range(81):D.update({int(k):v for k,v in json.loads((E/f'detay/{i}.json').read_text()).items()})
y=Y['y'];assert len(D)==len(y)==19501
sebep={'tarihî ad bugünkü ad':0,'eski ad geri verilmiş':0,'adda ayraç, eğik çizgi ya da birden çok ad':0,'boş ad':0}
GARIP=re.compile(r'[/?(),;]| veya | ya da |\bnan\b',re.I);SORU=re.compile(r'doğrulanmal|çelişki|çelişiyor',re.I)
ormanli={}
for q,r,t,e,o,i in H['hex']:
    if i>=0:ormanli.setdefault(i,[]).append(o)
ilce=[[a[0] if a[0]!='Merkez' else a[1]+' Merkez',sira(a[1]),round(sum(ormanli.get(j,[0]))/max(1,len(ormanli.get(j,[0]))),2)] for j,a in enumerate(H['ilce'])]
ilOrt={}
for j,a in enumerate(H['ilce']):ilOrt.setdefault(a[1],[]).extend(ormanli.get(j,[]))
for j,a in enumerate(H['ilce']):
    o=ormanli.get(j,[]);m=sum(ilOrt[a[1]])/max(1,len(ilOrt[a[1]]));ilce[j][2]=round((sum(o)+m*4)/(len(o)+4),2)  # az altıgenli ilçede il ortalamasına yaklaşır
P=[0]*len(y);det={k:{} for k in IL};say_dil={};soru=0;yilli=0
for i,r in enumerate(y):
    x,z,yeni,eski,dil,guv,yil,yt,tur,ic=r;d=D[i];yeni,eski=yeni.strip(),eski.strip()
    s=('tarihî ad bugünkü ad' if d.get('ara') else 'eski ad geri verilmiş' if d.get('iade') else 'boş ad' if not yeni or not eski else 'adda ayraç, eğik çizgi ya da birden çok ad' if GARIP.search(yeni) or GARIP.search(eski) or ' - ' in eski else None)
    if s:sebep[s]+=1;continue
    lo,la=H['LO']+x*H['R']/H['KX'],H['LA']-z*H['R']/H['KY'];X,Q=dunya(lo,la)
    q=1 if SORU.search(d.get('nn','')) else 0;soru+=q;yilli+=bool(yt);say_dil[dil]=say_dil.get(dil,0)+1
    v=[round(X),round(Q),yeni,eski,dil,guv,yil if yt else 0,yt,tur,ic]+([1] if q else [])
    P[i]=v
    o={k:d[k] for k in('a','h','n','dl','cv','nf','wk') if d.get(k)}
    if d.get('dy'):o['dy']=d['dy']
    if d.get('z'):o['z']=d['z']
    if d.get('c'):o['c']=[c for c in d['c']]
    if d.get('ar'):o['ar']=d['ar']
    if d.get('yp') or d.get('ya'):o['yk']=1
    if d.get('li'):o['li']=1
    if d.get('gd'):o['gd']=1
    if d.get('w'):o['w']=d['w']
    if d.get('o'):o['o']=d['o'][1:]
    if d.get('s'):o['s']=d['s']
    L=[]
    for k in d.get('k',[]):
        t=[(k[0] or '')[:110]]+([k[2]] if k[2] and k[2].startswith('http') else [])
        if t not in L:L.append(t)
    if L:o['k']=L[:3]
    det[ilce[ic][1]][i]=o
n=sum(1 for p in P if p);print('kayıt',n,'dışarıda',sebep,'soru işaretli',soru,'yılı bilinen',yilli)
assert n+sum(sebep.values())==len(y)
yaz('tabela',{'dil':[[a,b] for a,b,_ in Y['diller']],'tur':Y['tur'],'ilce':ilce,'y':P,'cikan':sebep})
for k,v in det.items():(C/f'd/{k}.json').write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')))
b=[(C/f'd/{k}.json').stat().st_size for k in IL];print('ayrıntı: en büyük',max(b)//1024,'KB, toplam',sum(b)//1024,'KB')
print({Y['diller'][k][0]:v for k,v in sorted(say_dil.items(),key=lambda a:-a[1])})
print('harfler',''.join(sorted({c for p in P if p for c in p[2]+p[3] if ord(c)>126})))
# yükselti: z8 karoları (Mapzen/AWS terrarium), 2 pikselde bir; ufuk bu veriden çizilir
def karo(x,q):
    f=f'8_{x}_{q}.png'
    for d in(K.parent/'yer-adlari-video/harita/ham/dem',K/'ham/dem'):
        if (d/f).exists():
            a=np.asarray(Image.open(d/f).convert('RGB')).astype('f4');return a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return np.zeros((256,256),'f4')
m=np.vstack([np.hstack([karo(x,q) for x in range(144,162)]) for q in range(93,103)])  # köşe: dünya (-256,-256)
A=2;h=m[:m.shape[0]//A*A,:m.shape[1]//A*A];h=np.maximum(h,0);h=h.reshape(h.shape[0]//A,A,h.shape[1]//A,A);ort,enb=h.mean((1,3)),h.max((1,3));h=ort*.45+enb*.55
print('yükselti',h.shape,'en yüksek',h.max());g=np.where(h<=.5,0,np.clip(np.sqrt(h/5200)*254+1,1,255)).astype('u1')
Image.fromarray(g).save(C/'yuk.webp',quality=70,method=6);print('yuk.webp',(C/'yuk.webp').stat().st_size//1024,'KB')
