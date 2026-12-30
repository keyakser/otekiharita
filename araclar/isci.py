#!/usr/bin/env python3
"""ham/isci/sonuc.json -> kaynak/isci/veri.json (toplamları denetler)"""
import json
from pathlib import Path
K=Path(__file__).resolve().parent.parent;d=json.load(open(K/'ham/isci/sonuc.json'));A,S=d['isig'],d['sgk']
FARK={'2012':2,'2013':728,'2024':2,'2026':27}
for y in map(str,A['yillar']):
    t=sum(A['il'][k].get(y) or 0 for k in A['il'])+sum((A['disi'].get(y) or {}).values());assert A["ulke"][y]-t in(0,FARK.get(y,0)),(y,A['ulke'][y],t)
for y in map(str,S['yillar']):
    for a in('olum','sigortali'): assert sum(S[a][k][y] for k in S[a])==S['ulke'][a][y],(a,y)
tr=S['oran_5yil']['ulke']
def kis(o,atla=()): return {k:v for k,v in (o or {}).items() if v and k not in atla}
DG={'kadın':'Kadın','çocuk (0-17)':'18 yaşından küçük','göçmen':'Göçmen','sendikalı':'Sendikalı','kendi hesabına (çiftçi, esnaf)':'Kendi hesabına çalışan (çiftçi, esnaf)'}
Y='2025'
N=d['notlar']
for n in N: n['m']=n['m'].replace(' (oran_5yil)','').replace('SGK dan','SGK’dan')
N.append({'b':'Noktalar ve konumlar','m':'“Her nokta bir işçi” görünümünde noktaların il içindeki yeri rastgeledir. Toplu ölümlerin çoğu yerleşim ya da ilçe merkezinde gösterilir; yalnız dört olayın yeri kesindir. 2017’nin il sayıları İSİG’in harita görselinden okundu.','u':[]})
V={'isig':{'yillar':A['yillar'],'ulke':A['ulke'],'il':A['il'],'iskolu':{Y:kis(A['iskolu'][Y])},'neden':{Y:kis(A['neden'][Y])},'yas':{Y:{('Bilinmiyor' if k=='bilinmiyor' else k):v for k,v in A['yas'][Y].items()}},'diger':{Y:{DG[k]:v for k,v in A['diger'][Y].items() if k in DG and v}},'u':A['u']},
 'sgk':{'yillar':S['yillar'],'ulke':S['ulke']['olum'],'olum':S['olum'],'sigortali':S['sigortali']},
 'varsayilan':2025,'gun':{'2026':334},'trOran':tr,'oranEsik':[8,10,12,15,20],'dagilimYil':2025,
 'yilNot':{'2011':'İSİG’in ilk sayımı; kapsamı dar. Sonraki yıllarla karşılaştırmayın.','2013':'İSİG bu yıl yalnız 11 ilin sayısını yayımladı. Boş görünen iller sıfır değil.','2020':'Sayının 741’i Covid-19 ölümü.','2021':'Sayının 625’i Covid-19 ölümü.','2022':'Sayının 46’sı Covid-19 ölümü.','2023':'Sayının 158’i çalışırken depremde ölenler.','2026':'Yılın ilk 11 ayı.'},
 'ilNot':{'74':'Bu oranı 2022’deki Amasra maden faciası belirliyor: 43 işçi öldü.'},
 'ikiAlt':'İSİG Meclisi basından, ailelerden ve sendikalardan derler. SGK yalnız kendisine bildirilen, sigortalı işçileri sayar. 2024’te ikisinin de 1.897 olması rastlantı.',
 'olaylar':[{k:o.get(k) for k in('ad','il','ilce','lat','lon','tarih','olu','iskolu','bilgi','dava','not','u','konum')} for o in d['olaylar']],'notlar':N,
 'kaynak':[['İşçi Sağlığı ve İş Güvenliği Meclisi (İSİG)','https://www.isigmeclisi.org/','2011–2025 yıllık raporları ve 2026 aylık raporları. İl, iş kolu, neden, yaş.'],['SGK istatistik yıllıkları','https://www.sgk.gov.tr/Istatistik/Yillik/fcd5e59b-6af9-4d90-a451-ee7500eb1cb4/','2013–2025. İllere göre iş kazası ölümü ve zorunlu sigortalı (4/a) sayısı.'],['GeoNames','https://www.geonames.org/','olay konumları (CC BY 4.0).'],['OpenStreetMap','https://www.openstreetmap.org/copyright','olay konumları. © OpenStreetMap katkıcıları (ODbL).']]}
p=K/'kaynak/isci/veri.json';p.write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print(p.stat().st_size//1024,'KB, denetim tuttu')
