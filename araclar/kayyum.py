#!/usr/bin/env python3
"""ham/kayyum/sonuc.json -> kaynak/kayyum/veri.json"""
import json,collections
from pathlib import Path
K=Path(__file__).resolve().parent.parent;d=json.load(open(K/'ham/kayyum/sonuc.json'));R=d['kayitlar']
c=collections.Counter(r['tur'] for r in R);assert c=={'kayyum':165,'mazbata':6,'vekil-secim':45},c
assert sum(1 for r in R if r['suruyor'] and r['tur']=='kayyum')==11 and all(r['u'] and r['tarih'] and r['lat'] for r in R)
bek={('Hakkari','2024-06-03'),('Van Büyükşehir','2025-02-15'),('Mardin Büyükşehir','2019-08-19'),('Diyarbakır Büyükşehir','2019-08-19'),('Şişli','2025-03-23')}
assert bek<={(r['ad'],r['tarih']) for r in R},bek-{(r['ad'],r['tarih']) for r in R}
AL=('ad','duzey','tur','il','ilce','lat','lon','donem','tarih','gerekce_tur','parti','oy','baskan','atanan','gerekce','sonra','suruyor','vekil','vekilParti','vekilTarih','not','u')
duz=lambda v:v.replace("'",'’') if isinstance(v,str) else v
K2=[{k:(duz(r[k]) if k!='u' else r[k]) for k in AL if r.get(k) not in(None,'',False)} for r in R]
N=[{'b':duz(n['b']),'m':duz(n['m']),'u':n['u']} for n in d['notlar']]
N[:0]=[{'b':'Gerekçeler iddiadır','m':'Gerekçeler resmî açıklamaların ya da haberlerin aktardığı iddialardır. Aksi yazmadıkça kesinleşmiş mahkeme kararı değildir. 2014 döneminden 70 kayıtta belediyeye özgü bir resmî açıklama bulunamadı; kayıtta bu yazıyor.','u':[]},
 {'b':'Kayyum olan, olmayan','m':'Mazbatası verilmeyenler ile meclisin yeni başkan ya da vekil seçtiği belediyeler kayyum değildir; ayrı gösterilir. Meclis seçimi listesi eksik olabilir. Güncel durum 24 Aralık 2026 itibarıyladır.','u':[]},
 {'b':'Partiler','m':'Başkanın seçime girdiği parti yazılıdır. 2014’te BDP’den seçilen başkanların çoğu sonradan DBP’ye geçti. Oy oranları haber sitesinin seçim sayfalarından alındı, resmî tutanak değildir.','u':[]}]
V={'kayitlar':K2,'notlar':N,'kaynak':[['İçişleri Bakanlığı açıklamaları ve haberler','https://www.ntv.com.tr/turkiye/28-belediyeye-kayyum-atandi,6AzhWrgYDEWRuNa0vwxIIg','her kaydın altında ayrı ayrı yazılı.'],['Sandıktan Kayyuma (Mustafa Eren)','https://sandiktankayyuma.net/','belediye belediye vaka dökümü.'],['SETA raporu, 2018','https://media.setav.org/tr/dosya/2018/06/kayyum-atanan-belediyelerin-pkk-teroru-ile-mucadeledeki-rolu.pdf','2014 dönemindeki 94 atamanın tarihi.'],['Evrensel, HDP’nin dökümü','https://www.evrensel.net/haber/415521/hdpnin-65-belediyesinden-48i-kayyumla-6si-mazbata-verilmeyerek-gasbedildi','2019 dönemi.'],['Diken dökümü','https://www.diken.com.tr/mart-2024ten-beri-kac-belediye-baskani-tutuklandi-kaci-gorevden-alindi/','2024 dönemi.'],['Yeni Şafak seçim sayfaları','https://secim.yenisafak.com/','seçim sonuçları.'],['OpenStreetMap','https://www.openstreetmap.org/copyright','belediye konumları. © OpenStreetMap katkıcıları (ODbL).']]}
p=K/'kaynak/kayyum/veri.json';p.write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print(len(K2),p.stat().st_size//1024,'KB')
