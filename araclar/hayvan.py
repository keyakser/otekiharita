"""ham/hayvan -> kaynak/hayvan/veri.json"""
from ortakveri import *
d=oku('hayvan');var=set();N=[];TA={t['id']:t for t in d['turler']}
yy=lambda y:f'MÖ {-y}' if y<0 else str(y)
for x in d['kayitlar']:
    t=TA[x['tur']];gb=x.get('b')=='gbif';ye=x.get('yer') or IL[x['il']]
    a,b=x['y0'],x['y1'];z=None if a is None else yy(a) if a==b else f'{yy(a)}–{yy(b)}'
    n=temiz({'id':kimlik(f"{t['id']} {ye} {a if a is not None else ''}",var),'ad':f"{t['ad']}, {ye}",'tur':t['id'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'g':t['durum'],'alt':yer({'il':x['il'],'ilce':x['yer']}) if x.get('yer') and x['yer']!=IL[x['il']] else None,'z':x.get('z') or z,'sup':x.get('sup'),'yb':a,'y1':b,'gb':1 if gb else None,'n':x.get('n'),'mz':x.get('mz'),'ne':x.get('ne'),'metin':x.get('metin'),'b':x.get('b') if not gb else None,'u':adres(x['u'])})
    N.append(n)
T=[temiz({k:t.get(k) for k in('id','ad','bilimsel','sinif','durum','son','neden','sayi','koruma','metin','iucn')}|{'u':adres(t['u'])}) for t in d['turler']]
yaz('hayvan',{'turler':T,'noktalar':N,'ulusal':{k:[[q['yil'],q['deger']] for q in v['seri']] for k,v in d['ulusal'].items()},'ulusalU':{k:adres(v['u']) for k,v in d['ulusal'].items()},'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(T),len(N))
