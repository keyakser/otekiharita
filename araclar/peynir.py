from ortakveri import *
from collections import Counter
d=oku('peynir');SUT={'inek':'inek','koyun':'koyun','keci':'keçi','manda':'manda','karisik':'karışık'};TUR={'beyaz/salamura':'beyaz','çökelek/lor':'cokelek','tulum':'tulum','kaşar tipi':'kasar','küflü':'kuflu','örgü/telli':'orgu','otlu':'otlu','diğer':'diger'}
var=set();N=[];SS=Counter()
for p in d['peynirler']:
    s=[SUT[x] for x in p['sut'] or []];ci=p.get('cografiIsaret');c=None
    for x in s:SS[x]+=1
    if ci:c=(f"{ci['tur']}, {gun(ci['tarih'])} tarihinde tescil edildi. Tescil no {ci['no']}." if ci['durum']=='Tescilli' else f"{ci['tur']} için başvuru yapıldı ({gun(ci.get('tarih') or ci.get('basvuru'))}), henüz tescilli değil.")
    N.append(temiz({'id':kimlik(p['ad'],var),'ad':p['ad'],'il':p['il'],'iller':p['iller'] if len(p['iller'])>1 else None,'illerAd':', '.join(IL[i] for i in p['iller']) if len(p['iller'])>1 else None,'la':p['lat'],'lo':p['lon'],'kesin':p['kesin'] or None,'g':TUR[p['tur']],'alt':yer(p),'sag':IL[p['il']],'ara':' '.join(p['digerAdlar']+[p.get('ilce') or '',p.get('koy') or '']),'diger':', '.join(p['digerAdlar']),'sut':', '.join(s),'olgun':p['olgunlasma'],'ci':c,'tes':1 if ci and ci['durum']=='Tescilli' else None,'az':1 if p['bilgi']!='var' else None,'metin':p['metin'],'u':adres(p['u'])}))
U=d['ulusal']['sutPeynirUretimi'];dz=[[x['yil'],x['inek']] for x in U['dizi'] if x['yil']<2026 and x.get('inek')]
nt=notlar(d['notlar'])
for n in nt:n['m']=n['m'].replace('Bunlar "bilgi: yalnız ad" diye işaretlidir.','Bunlar haritada daha soluk görünür.').replace('bunları "diğer adlar" altında topladık','bunları “öteki adları” satırında topladık').replace(' Aynı merkezdeki noktalar üst üste gelir.',' Aynı merkeze düşen noktalar okunabilsin diye birbirinden uzaklaştırıldı.')
yaz('peynir',{'noktalar':N,'sut':[[k,v] for k,v in SS.most_common()],'sutlu':sum(1 for x in N if x.get('sut')),'uretim':dz,'uretimU':sorted({u for x in U['dizi'] for u in x['u']}),'notlar':nt,'kaynaklar':d['kaynaklar']})
print(len(N),SS,sum(1 for x in N if x.get('tes')),dz[0],dz[-1])
