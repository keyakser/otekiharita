"""ham/doktor/sonuc.json -> kaynak/doktor/veri.json"""
from ortakveri import *
D=oku('doktor');B=2007;SON=2024;Y=[str(y) for y in range(B,SON+1)];(K/'kaynak/doktor').mkdir(exist_ok=True)
G='hekim uzman pratisyen asistan dis hemsire ebe eczaci hastane yatak ybu hsb huni hoz'.split()
il={k:{'n':[D['nufus'][k][y] for y in Y],**{g:[D['il'][k][y].get(g) for y in Y] for g in G}} for k in D['il']}
yaz('doktor',{'bas':B,'son':SON,'il':il,'u25':D['ulusal']['2025'],'sehir':D['sehir'],'notlar':notlar(D['notlar']),'kaynaklar':D['kaynaklar']})
