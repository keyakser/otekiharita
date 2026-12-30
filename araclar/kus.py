"""ham/kus -> kaynak/kus/veri.json"""
from ortakveri import *
d=oku('kus');T=[];N=[]
ID=[t['id'] for t in d['turler']]
for t in d['turler']:
    il={m:[sorted(int(k) for k,v in x.items() if v[1]<1),sorted(int(k) for k,v in x.items() if v[1]>=1)] for m,x in t['il'].items()}
    T.append(temiz({k:t.get(k) for k in('id','ad','bil','grup','nereden','nereye','yol','metin','kayit','uc')}|{'ay':[round(x*100) for x in t['ay']],'il':il,'sayim':[[s['yer'],s['donem'],s['n'],s['u']] for s in t['sayim']],'u':adres(t['u'])}))
for y in d['yerler']:
    N.append(temiz({'id':y['id'],'ad':y['ad'],'il':y['il'],'la':round(y['la'],2),'lo':round(y['lo'],2),'g':y['tur'],'metin':y['metin'],'n':y['n'],'kis':[[k['t'],k['top'],{ID.index(a):b for a,b in k['tur'].items()}] for k in y['kis']],'ay':{ID.index(a):''.join(map(str,v)) for a,v in y['ay'].items()},'u':adres(y['u'])}))
yaz('kus',{'turler':T,'noktalar':N,'yollar':d['yollar'],'izler':d['izler'],'izkaynak':d['izkaynak'],'kis':d['kis'],'dunya':d['dunya'],'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(T),len(N))
