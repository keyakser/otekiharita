"""ham/mevsimlik -> kaynak/mevsimlik/veri.json"""
from ortakveri import *
from collections import Counter
d=oku('mevsimlik');var=set();N=[]
KIS=[a[:3] for a in AY]
def dizi(A,ad):
    """[5,6,10,11] -> 'Mayıs–Haziran, Ekim–Kasım'"""
    if not A:return None
    if len(A)==12:return 'Bütün yıl'
    B=[];
    for m in A:
        if B and B[-1][-1]==m-1:B[-1].append(m)
        else:B.append([m])
    return ', '.join(ad[b[0]-1]+('–'+ad[b[-1]-1] if len(b)>1 else '') for b in B)
yuz=lambda v:'%'+f'{v:g}'.replace('.',',')
for x in d['kayit']:
    F=[k for k in x['nereden'] if k!=x['il']];p=x.get('pay') or {}
    ner=', '.join(IL[k]+(f' {yuz(p[IL[k]])}' if IL[k] in p else '') for k in x['nereden'])
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'g':x['grup'],'ay':x['ay'],'fr':F,'alt':yer(x),'sag':dizi(x['ay'],KIS) or 'ay yok','alt2':x['urun'][:1].upper().replace('I','I')+x['urun'][1:] if x['urun'][0]!='i' else 'İ'+x['urun'][1:],
      'ara':' '.join([x.get('ilce') or '',x['urun'],ner]),'ays':dizi(x['ay'],AY),'ur':x['urun'],'ner':ner,'kisi':x.get('kisi'),'yil':x.get('yil'),'metin':x['metin'],'not':x.get('not'),'u':adres(x['u'])}))
U=d['ulusal']
yaz('mevsimlik',{'noktalar':N,'ag':[k for a in d['ag'] for k in a],'agU':adres(d['agU']),'ogr':d['ogrenci'],'ogrU':adres(d['ogrenciU']),'isci':d['isci2010'],'isciU':adres(d['isciU']),
 'ucret':[[w['yil'],w.get('kadin'),w.get('erkek'),w.get('toplam')] for w in U['ucret']],'ucretU':adres(U['ucretU']),'ucretIl':U['ucretIl'],'olum':[[o['yil'],o['tarim'],o['hepsi']] for o in U['olum']],'olumU':adres([o['u'] for o in U['olum']][-3:]),'kaza':U['kaza'],'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(N),Counter(n['g'] for n in N),'ay yok',sum('ay' not in n for n in N))
