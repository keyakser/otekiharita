"""ham/kazi -> kaynak/kazi/veri.json"""
from ortakveri import *
from collections import Counter
d=oku('kazi');W='https://www.wikidata.org/wiki/'
var=set();N=[];KAY=[]
def kay(u):
    if u.startswith('https://kvmgm'):
        if u not in KAY:KAY.append(u)
        return KAY.index(u)
    return u
for x in sorted(d['yer'],key=lambda x:(not x['metin'],not x['yil'],x['ad'])):
    vk=next((u for u in x['kay'] if 'wikipedia.org' in u),None);r=[kay(u) for u in x['kay'] if u.startswith('https://kvmgm')]
    q=x['id'] if x['id'][0]=='Q' else None
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['la'],'lo':x['lo'],'kesin':1 if x['kesin'] else None,'g':x['durum'],'t':x['tur'],'alt':yer(x),'uy':x['u'],'ar':x['aralik'],'bas':x['bas'],'son':x['son'],'ilk':x['ilk'],'kim':x['kim'],'ku':x['kurum'],'ul':x['ulke'],'yb':1 if x['yabanci'] else None,'yl':x['yil'],'mz':x['muze'],'zi':x['ziyaret'],'kp':x['kapali'],'mi':x['miras'],'ge':x['gecici'],'metin':x['metin'],'dg':x['diger'][:4],'ara':' '.join([x['ilce'] or '',x['tur'],*x['diger']]),'v':vk[8:] if vk else None,'q':q,'r':r}))
yaz('kazi',{'cag':[temiz(c) for c in d['cag']],'noktalar':N,'ulusal':d['ulusal'],'liste':KAY,'haric':len(d['haric']),'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(N),Counter(n['g'] for n in N),sum(1 for n in N if 'metin' in n))
