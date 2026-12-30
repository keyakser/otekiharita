# -*- coding: utf-8 -*-
"""ham/santral -> kaynak/santral/{veri,metin}.json"""
from ortakveri import *
from collections import Counter
d=oku('santral');var=set();N=[];M={};G='https://www.gem.wiki/'
sayi=lambda n:f"{n:,.{0 if n>=100 or abs(n-round(n))<.05 else 1}f}".replace(',','_').replace('.',',').replace('_','.')
DR={'işletmede':None,'durmuş':'durmus','yapım aşamasında':'yapim','planlanıyor':'plan','askıda':'aski','iptal edildi':'iptal','davalık':'dava'}
UZ=[]
def kaynak(u):
    o=[]
    for x in adres(u):
        if x.startswith(G):o.append('~'+x[len(G):]);continue
        if x not in UZ:UZ.append(x)
        o.append(UZ.index(x))
    return o
for x in d['santral']:
    k=kimlik(x['ad'],var);n=x.get('not') or '';m=re.search('diye sıralıyor',n) and re.search('“(.+?)”',n)
    N.append(temiz({'id':k,'ad':x['ad'],'il':x['il'],'la':round(x['lat'],4),'lo':round(x['lon'],4),'kesin':1 if x['kesin'] else None,'g':x['tur'],'d':DR[x['durum']],'w':round(x['guc'],1 if x['guc']<100 else 0) if x.get('guc') else None,'yl':x.get('yil'),'ic':x['ilce'] if x.get('ilce')!='Merkez' else None,'s':x.get('sahip'),'l':x.get('lisans'),'oz':x.get('ozellestirme'),'dv':x.get('dava')}))
    M[k]=[x['metin'],kaynak(x['u']),'#'+m[1] if m else n]
    if not M[k][2]:M[k].pop()
Y=[[y['ad'],y['sirket'] if y['sirket']!=y['ad'] else 0,y['il'][0] if len(y['il'])==1 else y['il'],y['tur'],round(y['guc'],1),y['yil']] for y in d['yersiz']]
yaz('santral',{'noktalar':N,'yersiz':Y,'ulusal':d['ulusal'],'uz':UZ,'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
yaz('santral',M,'metin.json')
print(len(N),Counter(n['g'] for n in N),Counter(n.get('d') for n in N),'dava',sum('dv' in n for n in N),'özel',sum('oz' in n for n in N))
