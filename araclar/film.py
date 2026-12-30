"""ham/film/sonuc.json -> kaynak/film/veri.json"""
import collections
from ortakveri import *
D=oku('film');F={f['k']:f for f in coz('iller.json')};N=[]
def tir(s):return s.replace("'",'’') if s else s
def ici(y):
    x0,y0=dunya(y['lo'],y['la'])
    # kıyı çizgisi sadeleştirilmiş: 1,5 km pay
    return any(icinde(F[y['il']],*dunya(y['lo']+a,y['la']+b)) for a in(0,.018,-.018) for b in(0,.014,-.014))
for r in D['filmler']:
    for y in r['yerler']:
        if not ici(y):print('İL DIŞI',r['ad'],y)
    # işaret en belirgin yere: ad verilen yer > ilçe > il; İstanbul geneli en sona
    def puan(y):return (0 if y['kesin'] else 1,0 if y['yer'] else 1 if y['ilce'] else 3 if y['il']==34 else 2)
    Y=sorted(r['yerler'],key=puan);i1=next((y for y in r['yerler'] if y['ilce'] and y['il']!=34 and (y['kesin'] or not any(z['kesin'] and z['il']!=34 for z in r['yerler']) or y is r['yerler'][0])),None)
    if i1:Y.remove(i1);Y.insert(0,i1)
    ad=lambda y:', '.join(x for x in [y['yer'],None if y['ilce'] in('Merkez',y['yer']) else y['ilce'],IL[y['il']]] if x)
    b=Y[0];il=list(dict.fromkeys(y['il'] for y in Y))
    # aynı ilde daha belirgin satır varken "il geneli" yazma
    T=[temiz(dict(ad=ad(y),il=y['il'],la=y['la'],lo=y['lo'],liste=y['liste'] or None)) for y in Y]
    p=dict(id=r['id'],ad=tir(r['ad']),g=r['tur'],yil=r['yil'],yon=tir(r['yon']),dil=r['dil'] if r['dil']!=['Türkçe'] else None,metin=tir(r['metin']),odul=r['odul'],kanit=None if r['kanit']=='vikipedi' else r['kanit'],
        il=b['il'],iller=il if len(il)>1 else None,la=b['la'],lo=b['lo'],yerler=T,gecen=r.get('gecen'),u=adres(r['u']))
    if p['gecen']:p['gecen']['f']=bool(p['gecen']['il'] is None or p['gecen']['il'] not in il)
    p['not']=r['not_'];p['alt']=', '.join(str(x) for x in [r['yil'],tir(r['yon'])] if x);p['sag']=IL[b['il']] if b['il'] else ''
    p['ara']=' '.join([tir(r['yon']) or '',' '.join(t['ad'] for t in T),' '.join(p['dil'] or [])])
    p=temiz(p);p['kesin']=b['kesin'];N.append(p)
    assert p['u'],r['ad']
N.sort(key=lambda p:(p.get('yil') or 9999,p['ad']))
print(len(N),'film;',collections.Counter(p['g'] for p in N),'kesin',sum(p['kesin'] for p in N),'başka yerde geçen',sum(1 for p in N if p.get('gecen',{}).get('f')),'yıl',min(p.get('yil',9999) for p in N),max(p.get('yil',0) for p in N))
yaz('film',dict(noktalar=N,notlar=notlar(D['notlar']),kaynaklar=D['kaynaklar']))
