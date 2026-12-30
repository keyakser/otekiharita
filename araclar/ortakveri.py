"""Yeni nokta haritalarının betikleri için ortak yardımcılar."""
import json,re,unicodedata
from pathlib import Path
K=Path(__file__).resolve().parent.parent
IL={i['k']:i['n'] for i in json.loads((K/'kaynak/ortak/geo/iller.json').read_text())}
AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
def oku(ad,f='sonuc.json'):return json.loads((K/'ham'/ad/f).read_text())
def yaz(ad,d,f='veri.json'):
    p=K/'kaynak'/ad/f;p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')));print(p.relative_to(K),round(p.stat().st_size/1024),'KB')
def kimlik(s,var):
    s=s.replace('ı','i').replace('İ','i').lower();s=unicodedata.normalize('NFD',s);s=re.sub('[^a-z0-9]+','-',''.join(c for c in s if not unicodedata.combining(c))).strip('-')
    k=s;n=2
    while k in var:k=f'{s}-{n}';n+=1
    var.add(k);return k
def gun(t):
    if not t:return None
    p=str(t).split('-');return ' '.join(x for x in ((str(int(p[2])) if len(p)>2 else ''),(AY[int(p[1])-1] if len(p)>1 else ''),p[0]) if x)
def adres(u):return [x.strip().replace(' ','%20') for x in (u if isinstance(u,list) else [u] if u else []) if x and x.startswith('http')]
def temiz(d):return {k:v for k,v in d.items() if v not in (None,'',[],{})}
def notlar(L):return [temiz({'b':n['b'],'m':n['m'],'u':adres(n.get('u'))}) for n in L]
def yer(p):
    """alt başlık: ilçe, il"""
    il=IL.get(p.get('il'));ic=p.get('ilce');return ', '.join(dict.fromkeys(x for x in(ic if ic!='Merkez' else None,il) if x))
import math
def dunya(lo,la):return (lo+180)/360*65536-37120,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*65536-24064
def coz(dosya):
    """geo/iller.json ya da geo/ilceler.json: her biçime halkalarını ekler"""
    L=json.loads((K/'kaynak/ortak/geo'/dosya).read_text())
    for f in L:
        f['h']=[]
        for r in f['r']:
            x,y=r[0]/8,r[1]/8;h=[(x,y)]
            for i in range(2,len(r),2):x+=r[i]/8;y+=r[i+1]/8;h.append((x,y))
            f['h'].append(h)
    return L
def icinde(f,x,y):
    v=False
    for h in f['h']:
        j=len(h)-1
        for i in range(len(h)):
            (a,b),(c,d)=h[i],h[j]
            if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:v=not v
            j=i
    return v
