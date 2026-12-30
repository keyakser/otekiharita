"""ham/ibadet -> kaynak/ibadet/veri.json"""
from ortakveri import *
from collections import Counter
d=oku('ibadet');TOP={'R':'Rum ve Bizans','E':'Ermeni','G':'Gürcü','S':'Süryani ve Keldani','Y':'Yahudi','K':'Katolik','P':'Protestan ve Anglikan','B':'Bulgar'}
AR={'R':'rum bizans ortodoks','E':'ermeni','G':'gürcü','S':'süryani keldani','Y':'yahudi musevi havra','K':'katolik latin levanten','P':'protestan anglikan','B':'bulgar'}
def ys(y):
    if not y:return None
    a=re.search(r'\d+',y);n=int(a[0]);return n*100-50 if 'yüzyıl' in y else n
var=set();N=[]
for x in sorted(d['yapi'],key=lambda x:(not x['metin'],x['ad'])):
    g=x['durum'] or 'yok';g={'b':'k'}.get(g,g);yy=yer(x)
    vk=next((u for u in x['u'] if 'wikipedia.org' in u),None)
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'kesin':1,'g':g,'b':1 if x['durum']=='b' else None,'t':x['topluluk'],'tur':x['tur'],'alt':yy,'yil':x['yil'],'ys':ys(x['yil']),'metin':x['metin'],'dd':{'metin':None,'Vikiveri':'v','OpenStreetMap':'o','adı':'a'}.get(x['dayanak']),'oi':1 if x.get('osmIbadet') else None,'dg':x['diger'][:3],'ara':' '.join([x['ilce'] or '',AR.get(x['topluluk'],''),x['tur'],*x['diger']]).strip(),'v':vk,'q':x['q'],'o':x['osm']}))
yaz('ibadet',{'top':TOP,'noktalar':N,'saha':[temiz(s) for s in d['saha']],'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(N),Counter(n['g'] for n in N))
