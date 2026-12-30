"""ham/giden -> kaynak/giden/veri.json"""
from ortakveri import *
from collections import Counter
d=oku('giden')
def sayi(x):
    a,b=x.get('enAz'),x.get('enCok');f=lambda n:f'{n:,.0f}'.replace(',','.')
    return None if not(a or b) else f(a or b) if not a or not b or a==b else f'{f(a)}–{f(b)}'
W=[]
for x in d['dalga']:
    U=[]
    for q in x['nereye']:U.append([q['ulke'].replace('Yurt içi (','').rstrip(')') if q['ulke'].startswith('Yurt içi') else q['ulke'],round(q['lat'],3),round(q['lon'],3)])
    W.append(temiz({'id':x['id'],'ad':x['ad'],'g':x['grup'],'kim':x['kim'],'y0':x['yil0'],'y1':x['yil1'],'az':x.get('enAz'),'cok':x.get('enCok'),'sayi':sayi(x),'S':[[q['sayi'],q['kim'],(adres(q.get('u')) or [None])[0]] for q in x['sayi_kaynaklari']],'il':x['nereden'],'yer':U,'ic':1 if x.get('yurtici') else None,'tem':1 if any(q.get('temsili') for q in x['nereye']) else None,'neden':x.get('neden'),'kalan':x.get('geriyeKalan'),'metin':x['metin'],'not':x.get('not'),'u':adres(x['u'])}))
W.sort(key=lambda w:(w['y0'],w['y1']));AD={w['id']:w['ad'] for w in W}
var=set();N=[]
for x in d['yer']:
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'kesin':x['kesin'] or None,'g':x['grup'],'alt':yer(x),'alt2':x.get('yil'),'yil':x.get('yil'),'kim':x.get('kim'),'nereye':x.get('nereye'),'bugun':x.get('bugun'),'dalga':x.get('dalga') if x.get('dalga') in AD else None,'ara':(x['ilce'] or '')+' '+(x.get('nereye') or ''),'metin':x['metin'],'u':adres(x['u'])}))
I={}
for k in IL:
    k=str(k);a=d['il1914'].get(k);r={}
    if a and a.get('toplam'):r['1914']=temiz({'t':a['toplam'],'d':a['toplam']-(a['musluman'] or 0),'S':[[n,a[v]] for n,v in(('Rum Ortodoks','rum'),('Ermeni','ermeni'),('Süryani','suryani'),('Yahudi','yahudi'),('Protestan','protestan'),('Rum Katolik','rumKatolik'),('Öteki','diger')) if a.get(v)],'not':a.get('not'),'u':adres(a.get('u'))[:1]})
    for y in('1927','1965'):
        s=d['ilSayim'].get(k,{}).get(y)
        if s and s.get('toplam'):
            S=[[n,s[v]] for n,v in(('Ortodoks','ortodoks'),('Ermeni','ermeni'),('Katolik','katolik'),('Protestan','protestan'),('Öteki Hristiyan','hristiyanDiger'),('Yahudi','musevi')) if s.get(v)]
            r[y]=temiz({'t':s['toplam'],'d':sum(q[1] for q in S),'S':S,'not':s.get('not'),'u':adres(s.get('u'))})
    y=d['ilYapi'].get(k)
    if y:r['yapi']=[y['toplam'],sorted([[e,v['toplam']] for e,v in y['etnisite'].items()],key=lambda q:-q[1])]
    I[k]=r
UL=d['ulkeAd'];IT=[[int(y),v['toplam']] for y,v in sorted(d['iltica'].items())]
top=Counter()
for y,v in d['iltica'].items():
    if int(y)>=2016:
        for u,n in v['ulke'].items():top[UL.get(u,u)]+=n if isinstance(n,(int,float)) else sum(n)
NT=[n for n in notlar(d['notlar']) if not n['b'].startswith('1935')]
DG=[("o sayımda bağlı oldukları ilin rakamı 'ana' alanıyla birlikte gösterilir","o sayımda bağlı oldukları ilin rakamı gösterilir"),(" 1927 ve 1935'te yoktur"," 1927'de yoktur"),("her yılın eksik ülkeleri 'not' alanındadır","bazı yıllarda birkaç ülke eksiktir"),("'iltica' o yıl yapılan başvurudur; 'siginmaciStok' yıl sonunda mülteci ya da sığınmacı olarak kayıtlı kişilerdir. ","Haritadaki sayı o yıl yapılan başvurudur. Stok ise yıl sonunda mülteci ya da sığınmacı olarak kayıtlı kişilerdir. "),("'Türkiye'ye gelenler' haritasındadır","“Türkiye’ye gelenler” haritasındadır")]
for a,b in DG:
    assert any(a in n['m'] for n in NT),a
    for n in NT:n['m']=n['m'].replace(a,b)
yaz('giden',{'dalga':W,'noktalar':N,'il':I,'varis':[temiz({'ad':v['ad'],'ulke':v['ulke'],'la':v['lat'],'lo':v['lon'],'dalga':v.get('dalga'),'metin':v['metin'],'u':adres(v['u'])}) for v in d['varis']],'azinlik':{k:d['ulusal']['azinlikBin'][k] for k in('yil','rum','ermeni','yahudi','diger','aciklama','u')},'iltica':IT,'ilticaU':sorted({(adres(v.get('u')) or [None])[0] for v in d['iltica'].values()}-{None}),'ulke':top.most_common(12),'notlar':NT,'kaynaklar':d['kaynaklar']})
print(len(W),len(N),IT[0],IT[-3:],top.most_common(5));print({y:sum(1 for v in I.values() if y in v) for y in('1914','1927','1965','yapi')});print([(w['id'],w.get('sayi'),len(w.get('il',[]))) for w in W])
