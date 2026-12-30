"""ham/kira/sonuc.json -> kaynak/kira/veri.json"""
from ortakveri import *
D=oku('kira');(K/'kaynak/kira').mkdir(exist_ok=True)
for v in D['il'].values():v['m2']=[None if x is None else round(x) for x in v['m2']];v['kira']=[None if x is None else round(x,1) for x in v['kira']]
yaz('kira',{'bas':2010,'son':2026,'sbas':2013,'il':D['il'],'tufe':D['tufe'],'asgari':D['asgari'],**D['ulusal'],'notlar':notlar(D['notlar']),'kaynaklar':D['kaynaklar']})
