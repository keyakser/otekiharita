"""ham/fabrika -> kaynak/fabrika/veri.json"""
from ortakveri import *
from collections import Counter
import re
d=oku('fabrika');var=set();N=[];G={}
KU={'dokuma':'Dokuma, deri, giyim','seker':'Şeker','gida':'Et, süt, yem, gıda','tutun':'Tütün, içki, tuz','kagit':'Kâğıt, kereste','cimento':'Çimento','maden':'Maden, metal, kimya','makine':'Makine, lastik, elektronik','liman':'Liman','elektrik':'Elektrik, gaz'}
DU={'satildi':'Satıldı','devir':'İşletme hakkı devredildi','kapandi':'Kapatıldı','kamu':'Başka bir kuruma geçti'}
def para(v):
    if v>=1e9:return f'{v/1e9:.2f}'.rstrip('0').rstrip('.').replace('.',',')+' milyar $'
    if v>=1e6:return f'{v/1e6:.1f}'.rstrip('0').rstrip('.').replace('.',',')+' milyon $'
    return f'{round(v/1000)} bin $'
def tarih(t):return gun(t) if len(t)==10 else t
for x in d['kayit']:
    y=int(x['son'][:4]);c=x.get('calisan');da=DU[x['durum']]
    if x['ad'].startswith('Kardemir'):da='Bedelsiz devredildi'
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'kesin':1 if x['kesin'] else None,'g':x['grup'],'k':x.get('kur'),'sy':y,'d':x['durum'],'alt':yer({'il':x['il'],'ilce':x.get('ilce')}),'sag':str(y),'alt2':x.get('urun') or KU[x['grup']],
     'ara':' '.join(str(x.get(k) or '') for k in('ilce','kurum','kime','urun'))+' '+str(y),'da':da,'tarih':tarih(x['son']),'kr':x.get('kurum'),'ur':x.get('urun'),'pay':'%'+str(x['pay']).replace('.',',') if x.get('pay') and x['pay']<99 else None,'kime':x.get('kime'),'usd':x.get('usd'),'para':para(x['usd'])+(' (birlikte satılan '+str(x['diger']+1)+' tesis için)' if x.get('diger') else '') if x.get('usd') else None,
     'cal':f'{c[0]} ({c[1]})' if c else None,'bu':x.get('bugun'),'yarim':x.get('yarim'),'metin':x['metin'],'not':x.get('not'),'u':adres(x['u'])}))
    if x.get('usd') and x['usd']>=1e8:G.setdefault((x['son'],x['usd']),[]).append((x['ad'],x.get('kime'),x['u'][0]))
U=d['ulusal'];B=[{**b,'yer':b['ne']} for b in U['buyuk']];var2={b['usd'] for b in B}
for (t,u),L in G.items():
    if u in var2:continue
    B.append({'ad':L[0][0] if len(L)==1 else ', '.join(a for a,_,_ in L[:3])+(f' ve {len(L)-3} tesis daha' if len(L)>3 else ''),'yer':None,'tarih':t,'kime':L[0][1],'usd':u,'u':[L[0][2]]})
B=sorted(B,key=lambda b:-b['usd'])[:30]
yaz('fabrika',{'noktalar':N,'yil':U['yil'],'yilU':adres(U['yilU']),'buyuk':[temiz({'ad':b['ad'],'ne':b['yer'],'y':int(b['tarih'][:4]),'ta':tarih(b['tarih']),'kime':b['kime'],'usd':b['usd'],'para':para(b['usd']),'u':adres(b['u'])}) for b in B],'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(N),Counter(n['g'] for n in N),Counter(n['d'] for n in N));[print(b['ad'],b['usd']/1e6) for b in B]
