"""ham/maden -> kaynak/maden/{veri,alan}.json"""
from ortakveri import *
from collections import Counter
d=oku('maden')
A={'altin':'altın gümüş platin','komur':'kömür linyit taşkömürü antrasit asfaltit bitümlü şist turba bitüm','bakir':'bakır kurşun çinko molibden kadmiyum pirit','demir':'demir manganez krom nikel kobalt titanyum tungsten vanadyum antimon cıva boksit alüminyum kalay arsenik uranyum toryum',
   'tas':'mermer traverten granit andezit bazalt kireçtaşı taş kum çakıl kalker oniks doğaltaş tuğla-kiremit'}
def grup(M):
    if set(M)&{'altın','gümüş'}:return 'altin'
    m=M[0]
    if m=='belirtilmemiş':return 'yok'
    for g,l in A.items():
        if any(w in l.split() for w in m.split()):return g
    return 'sanayi'
DR={'yatak':'Bilinen yatak','zuhur':'Maden izi','işletme':'İşletiliyor','proje':'Proje','durdu':'Durmuş','kapalı':'Kapalı',None:None}
var=set();N=[]
for x in d['saha']:
    g=grup(x['maden']);yk=x['maden']!=['belirtilmemiş']
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'kesin':x['kesin'] or None,'g':g,'d':x.get('durum'),'durum':DR[x.get('durum')],'dy':x.get('durum_yil'),'alt':yer(x),'alt2':', '.join(x['maden']) if yk else 'Madeni yazılmamış','ara':(x['ilce'] or '')+' '+' '.join(x['maden']),
        'maden':', '.join(x['maden']) if yk else None,'sirket':x.get('sirket'),'yil':x.get('yil'),'yontem':x.get('yontem'),'tenor':x.get('tenor'),'rezerv':x.get('rezerv'),'ha':x.get('alan_ha'),'metin':x['metin'],'u':adres(x['u'])}))
sec=lambda n:0 if n.get('d')=='işletme' else 1
for x in d['facia']:
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'kesin':x['kesin'] or None,'g':'facia','alt':yer(x),'sag':f"{x['olen']} ölü" if x.get('olen') else None,'alt2':gun(x['tarih']),'gun':gun(x['tarih']),'yl':int(str(x['tarih'])[:4]),'ara':(x['ilce'] or '')+' '+str(x['tarih'])[:4],'olen':x.get('olen'),'yarali':x.get('yarali'),'ne':x.get('tur'),'maden':x.get('maden'),'metin':x['metin'],'not':x.get('not'),'u':adres(x['u'])}))
R={k:[v['oran'],v.get('izinli_oran'),v.get('kazilan_oran')] for k,v in d['ruhsat'].items()}
U=d['ulusal'];P=[]
for p in oku('maden','poligon.json'):
    s=None;o=[]
    for a,b in p['r']:
        x,y=dunya(a,b);x,y=round(x*8),round(y*8)
        if s is None:o=[x,y]
        elif (x,y)!=s:o+=[x-s[0],y-s[1]]
        s=(x,y)
    P.append([p['ha'],o])
sr=lambda k,a='deger':[[q['yil'],q.get(a)] for q in U[k]['seri']]
yaz('maden',{'noktalar':N,'ruhsat':R,'ruhsatU':'https://www.mapeg.gov.tr/','altin':sr('altin_uretimi_ton'),'altinU':U['altin_uretimi_ton']['u'],'ruhsatSayi':sr('ruhsat_yil_sonu','toplam'),'orman':sr('orman_maden_izni','ha'),'ormanU':adres(sorted({q['u'] for q in U['orman_maden_izni']['seri'] if q.get('u')})),'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
yaz('maden',P,'alan.json')
print(len(N),Counter(n['g'] for n in N));print('sanayi:',Counter(m for x in d['saha'] if grup(x['maden'])=='sanayi' for m in x['maden'][:1]).most_common(60))
