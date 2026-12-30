# Santraller: İngilizce çeviri kuralları (kalıplar + elle çevrilen cümleler).
import re

CUMLE = {
"Dört üniteli santral Türkiye’nin ilk nükleer santrali olacak.": "The four-unit plant will be Turkey’s first nuclear power plant.",
"Rosatom’un başkanı Kasım 2026’da ilk yakıtın aralıkta yükleneceğini, elektriğin Ocak ya da Şubat 2027’de verileceğini söyledi.": "The head of Rosatom said in November 2026 that the first fuel would be loaded in December and electricity would be delivered in January or February 2027.",
"Danıştay, meslek odaları ile baroların çevre raporuna (ÇED) itirazını Mart 2018’de reddetti.": "In March 2018 the Council of State (top administrative court) rejected the objection of professional chambers and bar associations to the environmental impact assessment (EIA).",
"İşçiler, Mayıs 2025’te binlerce kişinin işten çıkarıldığını ya da ücretsiz izne gönderildiğini anlattı.": "Workers said in May 2025 that thousands of people had been laid off or sent on unpaid leave.",
"Çevre raporuna karşı açılan üçüncü davayı Samsun 3. İdare Mahkemesi reddetti; Ocak 2026’da davacılar kararı Danıştay’a taşıyacaklarını açıkladı.": "The third case against the environmental report was dismissed by the Samsun 3rd Administrative Court; in January 2026 the plaintiffs announced they would take the ruling to the Council of State.",
"2016’da eklenen son bölümünün gücü 1.400 MW.": "The last section, added in 2016, has a capacity of 1,400 MW.",
"Baraj Ocak 1991’de su tutmaya başladı, ilk ünitesi Temmuz 1992’de çalıştı.": "The dam began holding water in January 1991, and its first unit started in July 1992.",
"Sekiz türbini var.": "It has eight turbines.",
"300 MW’lık altı ünitesi var.": "It has six units of 300 MW.",
"Lapseki’deki projenin ÇED kararını Çanakkale İdare Mahkemesi 2014’te iptal etti.": "The Çanakkale Administrative Court annulled the EIA decision for the Lapseki project in 2014.",
"Santrale kömür veren Çöllolar sahasında 6 ve 10 Şubat 2011’de iki göçük oldu, 11 işçi öldü, dokuzunun cenazesine ulaşılamadı.": "At the Çöllolar field, which supplies coal to the plant, there were two collapses on February 6 and 10, 2011; 11 workers died, and the bodies of nine could not be reached.",
"Ocak 2017’de biten davada dört kişiye taksitli para cezası verildi, 19 sanık beraat etti.": "In the trial that ended in January 2017, four people were given fines payable in installments and 19 defendants were acquitted.",
"Baca gazı arıtması kurulmadığı için 1 Ocak 2020’de kapatıldı; İklim Değişikliği Politika ve Araştırma Derneği’ne göre kapatılan santrallerin tümü Haziran 2021’de yeniden çalışıyordu.": "It was shut on January 1, 2020, because no flue gas treatment had been installed; according to the Climate Change Policy and Research Association, all of the shut plants were running again in June 2021.",
"Santrale iki yeni ünite eklenmesi için verilen ÇED olumlu kararını Kahramanmaraş 4. İdare Mahkemesi 8 Temmuz 2026’da iptal etti; Bakanlık ve şirket karara itiraz etti.": "On July 8, 2026, the Kahramanmaraş 4th Administrative Court annulled the positive EIA decision for adding two new units to the plant; the Ministry and the company appealed.",
"Çanakkale İdare Mahkemesi santralin ÇED olumlu kararını Kasım 2018’de iptal etti.": "The Çanakkale Administrative Court annulled the plant’s positive EIA decision in November 2018.",
"Santral çalışmayı sürdürdü, şirket yeni rapor alacağını söyledi.": "The plant kept running, and the company said it would obtain a new report.",
"HEAL’in 2022 raporundaki modele göre İskenderun Körfezi’ndeki büyük kömür santralleri lisansları bitene kadar çalışırsa 18.032, 2030’da kapatılırsa 2.612 erken ölüme yol açar.": "According to the model in HEAL’s 2022 report, the large coal plants around İskenderun Bay would cause 18,032 premature deaths if they run until their licenses expire, and 2,612 if closed in 2030.",
"Santral Çinli şirketlerin kurduğu Emba’ya ait.": "The plant belongs to Emba, set up by Chinese companies.",
"Deniz kaplumbağalarının korunması için toplanan 80 bin imza, Temmuz 2021’de Çin bankası ICBC’ye teslim edildi.": "80,000 signatures collected to protect sea turtles were delivered to the Chinese bank ICBC in July 2021.",
"Baraj gölü 2019’da dolmaya başladı, 2020’de eski Hasankeyf’in büyük bölümü su altında kaldı.": "The reservoir began filling in 2019, and in 2020 most of old Hasankeyf was submerged.",
"Barajın ilk projesi 1954’te hazırlanmıştı.": "The first project for the dam was drawn up in 1954.",
"Danıştay İdari Dava Daireleri Kurulu santralin 2006 tarihli lisansını 24 Haziran 2026’da ikinci kez ve kesin olarak iptal etti.": "On June 24, 2026, the Plenary Session of the Administrative Law Chambers of the Council of State annulled the plant’s 2006 license for the second time and with final effect.",
"Projeye 2014’te 43 bin itiraz dilekçesi verilmiş, 2016’da 2.003 kişi dava açmıştı.": "43,000 objection petitions were filed against the project in 2014, and 2,003 people sued in 2016.",
"Yaykıl köylülerinin yıllarca karşı çıktığı projenin ÇED sürecini Bakanlık 23 Şubat 2015’te bitirdi; gerekçe alanın orman olmasıydı.": "On February 23, 2015, the Ministry ended the EIA process for the project, which Yaykıl villagers had opposed for years; the reason was that the area was forest.",
"TMMOB’un davasında Eskişehir 1. İdare Mahkemesi ÇED kararını iptal etti (Mayıs 2023 haberi).": "In the case brought by TMMOB (Union of Chambers of Turkish Engineers and Architects), the Eskişehir 1st Administrative Court annulled the EIA decision (May 2023 report).",
"Ekim 2014’te Soma A ve B santrallerinde 854 kişi çalışıyordu.": "In October 2014, 854 people worked at the Soma A and B plants.",
"Baca gazı arıtması olmadığı için 1 Ocak 2020’de bir bölümü kapatıldı.": "Part of it was shut on January 1, 2020, because it had no flue gas treatment.",
"İlk ünitesi Eylül 2008’de açıldı, gücü 2011’de 1.150 MW’a çıktı, sonra 900 MW’a düştü.": "The first unit opened in September 2008; its capacity rose to 1,150 MW in 2011 and later fell to 900 MW.",
"Yap-işlet-devret modeliyle yapıldı, Ekim 2016’da EÜAŞ’a geçti.": "It was built under the build-operate-transfer model and passed to EÜAŞ (the state Electricity Generation Company) in October 2016.",
"Gövdesi 249 metre yüksekliğinde, dört ünitesi var.": "Its dam body is 249 meters high and it has four units.",
"4 Ağustos 2021’de orman yangını santrale ulaştı, üretim durduruldu ve çalışanlar tahliye edildi.": "On August 4, 2021, a forest fire reached the plant; generation was stopped and staff were evacuated.",
"Kömür sahasını genişletmek için altı köyde 679 parsel acele kamulaştırıldı; Danıştay 6. Dairesi Mayıs 2026’da işlemi durdurdu, Ekim 2026’da davayı reddetti.": "To expand the coal field, 679 parcels in six villages were expropriated under urgent procedure; the 6th Chamber of the Council of State stayed the action in May 2026 and dismissed the case in October 2026.",
"Haziran 2014’te santralde 552 kişi çalışıyordu.": "In June 2014, 552 people worked at the plant.",
"Bianet’in HEAL verisine dayanan haberine göre santral, kirlilik önleyici sistem olmadan 16 yıl çalıştı ve açıldığından bu yana 33.129 erken ölüme yol açtı.": "According to a Bianet report based on HEAL data, the plant ran for 16 years without pollution control systems and has caused 33,129 premature deaths since it opened.",
"Özelleştirmeye karşı 500 madenci 20 Kasım 2024’te kendini yer altına kapattı; ihale ertelenince eylem dokuz gün sonra bitti.": "On November 20, 2024, 500 miners shut themselves underground in protest against privatization; the action ended nine days later when the tender was postponed.",
"Santral 7 Mart 2025’te 20 milyar liraya satıldı, devir sözleşmesi 1 Ağustos 2025’te imzalandı.": "The plant was sold on March 7, 2025, for 20 billion lira, and the transfer agreement was signed on August 1, 2025.",
"Eti Alüminyum’la birlikte 17 Haziran 2005’te 305 milyon dolara özelleştirildi; elektriği Seydişehir’deki alüminyum tesisine gidiyor.": "It was privatized together with Eti Alüminyum on June 17, 2005, for $305 million; its electricity goes to the aluminum plant in Seydişehir.",
"Barajda su 22 Kasım 2022’de tutulmaya başlandı.": "The dam began holding water on November 22, 2022.",
"Yusufeli ilçe merkezi su altında kaldı ve yeni yerine taşındı.": "The Yusufeli district center was submerged and moved to its new location.",
"İlk projede 7 Kasım 2014’te Yırca köyünde 6 bin zeytin ağacı kesildi; Danıştay acele kamulaştırmayı iptal etti.": "For the first project, 6,000 olive trees were cut in Yırca village on November 7, 2014; the Council of State annulled the urgent expropriation.",
"Santral sonradan değişen yer ve projeyle yapıldı.": "The plant was later built at a different site and under a changed project.",
"Global Energy Monitor santrali durdurulmuş, ama sökülmemiş olarak gösteriyor.": "Global Energy Monitor shows the plant as halted but not dismantled.",
"Üniteleri 1989, 1990 ve 2000’de açıldı.": "Its units opened in 1989, 1990 and 2000.",
"Baca gazı arıtması olmadığı için 1 Ocak 2020’de kapatıldı, aynı ay bir ünitesine geçici izin verildi.": "It was shut on January 1, 2020, because it had no flue gas treatment; one unit was given a temporary permit the same month.",
"Lisansı 2004’te verildi; üç ünitesi Aralık 2015 ile Mart 2016 arasında çalışmaya başladı.": "It was licensed in 2004; its three units began operating between December 2015 and March 2016.",
"Yakıtı asfaltit.": "It burns asphaltite.",
"Üniteleri 2009 ve 2015’te açıldı.": "Its units opened in 2009 and 2015.",
"Global Energy Monitor’un Mart 2026 listesinde yapım aşamasında görünüyor.": "It appears as under construction on the Global Energy Monitor list of March 2026.",
"Kükürt arıtma sistemi ancak 2021’de kuruldu; HEAL santralin 1.309 erken ölüme yol açtığını hesaplıyor.": "The sulfur treatment system was installed only in 2021; HEAL calculates that the plant caused 1,309 premature deaths.",
"İki ünitesi Temmuz 2015 ve Ocak 2016’da çalışmaya başladı.": "Its two units began operating in July 2015 and January 2016.",
"41 yeni türbin eklenmesi için verilen ÇED olumlu kararını İzmir 4. İdare Mahkemesi 18 Şubat 2026’da iptal etti.": "On February 18, 2026, the İzmir 4th Administrative Court annulled the positive EIA decision for adding 41 new turbines.",
"Genç ile Lice arasındaki Sarım Çayı’nda planlanan 86,3 MW’lık proje.": "An 86.3 MW project planned on Sarım Creek between Genç and Lice.",
"Beş tünelin toplamı 18 kilometreyi buluyordu.": "The five tunnels totaled 18 kilometers.",
"Bingöl İdare Mahkemesi ÇED olumlu kararını oy birliğiyle iptal etti.": "The Bingöl Administrative Court unanimously annulled the positive EIA decision.",
"İşletme hakkının devri Temmuz 2025’te onaylandı; 2025 raporunda devir sürüyordu.": "The transfer of operating rights was approved in July 2025; the transfer was still in progress in the 2025 report.",
"İşletme hakkı 11 Temmuz 2025’te imzalanan sözleşmeyle Çamlıgöze HES’le birlikte 49 yıllığına devredildi.": "Operating rights were transferred for 49 years, together with the Çamlıgöze hydroelectric plant (HPP), under a contract signed on July 11, 2025.",
"Soma’da 1957’de iki 22 MW’lık üniteyle açılan linyit santrali.": "A lignite plant opened in Soma in 1957 with two 22 MW units.",
"TEİAŞ 2025 listesinde üretimi görünmüyor.": "No output appears for it in the TEİAŞ (Turkish Electricity Transmission Corporation) 2025 list.",
"Haziran 2026’da 436 milyon liraya CAE Danışmanlık ve DC Kömür ortaklığına satıldı.": "In June 2026 it was sold for 436 million lira to a partnership of CAE Danışmanlık and DC Kömür.",
"Güvercinlik çevresinde 8 türbin kurulacaktı.": "8 turbines were to be built around Güvercinlik.",
"Muğla 1. İdare Mahkemesi ÇED kararını iptal etti, Danıştay 4. Dairesi iptali 2026’da onadı.": "The Muğla 1st Administrative Court annulled the EIA decision, and the 4th Chamber of the Council of State upheld the annulment in 2026.",
"Haberde bu, köylülerin aynı projeye karşı kazandığı üçüncü karar diye geçiyor.": "The news report calls this the third ruling villagers have won against the same project.",
"İşletme hakkı 11 Temmuz 2025’te imzalanan sözleşmeyle Koyulhisar HES’le birlikte 49 yıllığına devredildi.": "Operating rights were transferred for 49 years, together with Koyulhisar HPP, under a contract signed on July 11, 2025.",
"Santral dava sürerken yapılıp çalıştırıldı.": "The plant was built and put into operation while the case was still going on.",
"Mahkeme iki ayrı davada “ÇED gerekli değildir” kararını iptal etti (Ekim 2021 haberi).": "The court annulled the “EIA not required” decision in two separate cases (October 2021 report).",
"Ankara 3. İdare Mahkemesi Aralık 2018’de Munzur’daki bütün baraj ve HES projelerini, 2003’ten beri çalışan Mercan HES’le birlikte iptal etti.": "In December 2018 the Ankara 3rd Administrative Court annulled all dam and HPP projects in Munzur, together with the Mercan HPP, in operation since 2003.",
"Gücü kaynaklarda yazmıyor.": "Its capacity is not given in the sources.",
"Devri 17 Ekim 2025’te onaylandı; 2025 raporunda devir sürüyordu.": "The transfer was approved on October 17, 2025; it was still in progress in the 2025 report.",
"Tarihi Tağar Köprüsü’nün yanındaki yapının yüzde 90’ı bitmişti.": "90% of the structure next to the historic Tağar Bridge was complete.",
"Tunceli Barosu’nun davasında Erzincan İdare Mahkemesi projeyi, yaban keçilerine, balık geçişine ve köprüye zarar vereceği gerekçesiyle iptal etti.": "In the case brought by the Tunceli Bar Association, the Erzincan Administrative Court annulled the project on the grounds that it would harm wild goats, fish passage and the bridge.",
"Van İdare Mahkemesi, çevreye zararı azaltacak önlemler alınmadığı için projeyi iptal etti.": "The Van Administrative Court annulled the project because measures to reduce environmental harm had not been taken.",
"Köyceğiz ve Ula sınırındaki DSİ projesi.": "A project of DSİ (State Hydraulic Works) on the Köyceğiz–Ula boundary.",
"91 kişinin davasında Muğla 4. İdare Mahkemesi ÇED kararını iptal etti, Danıştay Eylül 2026’da bu iptali kaldırdı.": "In a case brought by 91 people, the Muğla 4th Administrative Court annulled the EIA decision; the Council of State overturned that annulment in September 2026.",
"UNESCO biyosfer rezervi olan Macahel Vadisi’nde planlanıyordu.": "It was planned in the Macahel Valley, a UNESCO biosphere reserve.",
"Çevre Bakanlığı ÇED sürecini bitirdi.": "The Environment Ministry ended the EIA process.",
"Arhavi’deki Pilarget Vadisi’nde planlanan projenin ÇED raporunu Rize İdare Mahkemesi iki kez iptal etti; Danıştay şirketin başvurusunu reddetti.": "The Rize Administrative Court twice annulled the EIA report for the project planned in the Pilarget Valley in Arhavi; the Council of State rejected the company’s application.",
"Rize İdare Mahkemesi, geri dönüşü olmayan zararlar vereceğini belirterek projenin ÇED kararını Ağustos 2010’da iptal etti.": "In August 2010 the Rize Administrative Court annulled the project’s EIA decision, stating that it would cause irreversible harm.",
"Sonraki durumu bu haberde yok.": "This report does not give its later status.",
"Alakır Vadisi’nde, 2017’de açılan Dereköy HES’e eklenmek istenen güneş santrali.": "A solar plant proposed as an addition to the Dereköy HPP, opened in 2017, in the Alakır Valley.",
"Danıştay 6. Dairesi, köylülerin tarlaları için çıkan acele kamulaştırma kararının yürütmesini durdurdu.": "The 6th Chamber of the Council of State stayed the urgent expropriation decision issued for villagers’ fields.",
"Sekiz türbinli santral ve elektrik depolama projesi.": "A project for an eight-turbine plant with electricity storage.",
"Aydın 2. İdare Mahkemesi ÇED davasını reddetmişti; Danıştay 4. Dairesi bu kararı bozdu.": "The Aydın 2nd Administrative Court had dismissed the EIA case; the 4th Chamber of the Council of State overturned that ruling.",
"Kuzey Ormanları’nda 29 türbinli proje.": "A 29-turbine project in the Northern Forests.",
"Mahkeme ilk ÇED kararını iptal etti, Bakanlık projeye yeniden onay verdi.": "A court annulled the first EIA decision, and the Ministry approved the project again.",
"Haberde 41.172 ağacın kesileceği yazıyor.": "The news report says 41,172 trees will be cut.",
"Ayvacık’ın Cemaller, Söğütlü ve Keçikaya köylerindeki projeye köylüler dava açtı; Şubat 2026’da bilirkişi incelemesi yapıldı.": "Villagers sued over the project in the villages of Cemaller, Söğütlü and Keçikaya in Ayvacık; a site inspection by court experts was held in February 2026.",
"Köyün merasında 313 dönümde kurulacaktı.": "It was to be built on 313 decares (1,000 m²) of village pasture.",
"Diyarbakır 1. İdare Mahkemesi ÇED olumlu kararını iptal etti.": "The Diyarbakır 1st Administrative Court annulled the positive EIA decision.",
"Karaburun Belediyesi’nin davasında İzmir 5. İdare Mahkemesi ÇED kararını iptal etti.": "In the case brought by Karaburun Municipality, the İzmir 5th Administrative Court annulled the EIA decision.",
"Bilirkişiler alanın mera ve özel çevre koruma bölgesinde kaldığını yazdı.": "Court experts wrote that the area lies within pasture and a special environmental protection zone.",
"Büyükorhan’daki projeyi Bursa 3. İdare Mahkemesi, endemik türlere, antik yerleşime ve köyün suyuna zarar vereceği gerekçesiyle iptal etti.": "The Bursa 3rd Administrative Court annulled the project in Büyükorhan on the grounds that it would harm endemic species, an ancient settlement and the village’s water.",
"Foça’daki projeyi İzmir 6. İdare Mahkemesi iptal etti.": "The İzmir 6th Administrative Court annulled the project in Foça.",
"Aydın 2. İdare Mahkemesi, birinci sınıf tarım arazisi ve incir bahçesi olan alandaki arama sondajını durdurdu.": "The Aydın 2nd Administrative Court stopped the exploratory drilling on an area of prime farmland and fig orchards.",
"Bilirkişi, kuyunun dosyada yaklaşık 3 kilometre uzakta gösterildiğini saptadı.": "A court expert found that the well had been shown about 3 kilometers away in the file.",
"Anamur’da sit alanlarına komşu arama sondajı için verilen “ÇED gerekli değildir” kararı iptal edildi; Danıştay 4. Dairesi iptali onadı.": "The “EIA not required” decision for exploratory drilling next to protected sites in Anamur was annulled; the 4th Chamber of the Council of State upheld the annulment.",
"Bingöl İdare Mahkemesi projenin sahada bilirkişilerce incelenmesine karar verdi.": "The Bingöl Administrative Court ruled that the project be examined on site by court experts.",
"Haberde Muş ile Bingöl sınırındaki 16 köyün etkileneceği ve köylülerin çadır nöbeti tuttuğu yazıyor.": "The news report says 16 villages on the Muş–Bingöl boundary would be affected and villagers kept a protest tent vigil.",
"Seferihisar’daki üç jeotermal sahanın ruhsatını mahkeme, İzmir’in su idaresi İZSU’nun açtığı davalarda iptal etti.": "The court annulled the licenses of three geothermal fields in Seferihisar in cases brought by İZSU, İzmir’s water authority.",
"Şirket ilk iptalden sonra kuyu sayısını 14’ten 9’a indirip yeniden başvurdu.": "After the first annulment the company reapplied, cutting the number of wells from 14 to 9.",
"Manisa İdare Mahkemesi ikinci kararı da iptal etti.": "The Manisa Administrative Court annulled the second decision too.",
"Munzur Vadisi’nde planlanıyordu.": "It was planned in the Munzur Valley.",
"Ankara 3. İdare Mahkemesi Aralık 2018’de Munzur’daki bütün baraj ve HES projelerini iptal etti; Konaktepe’nin süreci 2022’de sona erdi.": "In December 2018 the Ankara 3rd Administrative Court annulled all dam and HPP projects in Munzur; the Konaktepe process ended in 2022.",
"Kaynak kömürün türünü yazmıyor; ithal kömür grubunda gösterildi.": "The source does not state the type of coal; shown in the imported coal group.",
"Gücün 335 MW’lık dördüncü ünitesi Global Energy Monitor’da durdurulmuş görünüyor.": "The 335 MW fourth unit appears as halted in Global Energy Monitor.",
"HEAL santralin ithal taş kömürü yaktığını yazıyor; Global Energy Monitor yakıtı linyit gösteriyor.": "HEAL says the plant burns imported hard coal; Global Energy Monitor shows the fuel as lignite.",
"Global Energy Monitor ilk ünite için 1981, Enerji Atlası 4 Ağustos 1984 yazıyor.": "Global Energy Monitor gives 1981 for the first unit, Enerji Atlası August 4, 1984.",
"Global Energy Monitor 65 MW’lık 3. üniteyi durdurulmuş sayıyor.": "Global Energy Monitor counts the 65 MW 3rd unit as halted.",
"Kaynaklar kömürün yerli mi ithal mi olduğunu yazmıyor.": "The sources do not say whether the coal is domestic or imported.",
"Global Energy Monitor yenilenen santral için 2013 yazıyor.": "Global Energy Monitor gives 2013 for the renovated plant.",
"Santral 2008’de özelleştirildiğine göre daha eski; ilk açılış yılı kaynaklarda bulunamadı.": "It is older, since it was privatized in 2008; the year it first opened was not found in the sources."
}
TAM = {}

ATLA = {'ad', 's', 'l', 'yersiz', 'id', 'd', 'g', 'uz'}

AY = {'Ocak':'January','Şubat':'February','Mart':'March','Nisan':'April','Mayıs':'May','Haziran':'June','Temmuz':'July','Ağustos':'August','Eylül':'September','Ekim':'October','Kasım':'November','Aralık':'December'}
AYR = '(?:' + '|'.join(AY) + ')'

def tr_tarih(s):
    s = re.sub(r'\b(\d{1,2}) (' + AYR + r') (\d{4})', lambda m: f'{AY[m[2]]} {m[1]}, {m[3]}', s)
    return re.sub(r'\b(' + AYR + r') (\d{4})', lambda m: f'{AY[m[1]]} {m[2]}', s)

def say(s):
    if re.fullmatch(r'\d{1,3}(\.\d{3})*(,\d+)?|\d+(,\d+)?', s):
        return s.replace('.', '#').replace(',', '.').replace('#', ',')
    return s

TUR = {'güneş santrali':'solar power plant','rüzgâr santrali':'wind power plant','hidroelektrik santral':'hydroelectric plant','biyokütle ve çöp gazı santrali':'biomass and landfill gas plant','doğal gaz santrali':'natural gas power plant','yerli kömür santrali':'domestic coal power plant','ithal kömür santrali':'imported coal power plant','kömür santrali':'coal power plant','jeotermal santral':'geothermal plant','akaryakıt ve atık ısı santrali':'fuel oil and waste heat plant','nükleer santral':'nuclear power plant','akaryakıt santrali':'fuel oil power plant','atık ısı santrali':'waste heat plant','biyokütle santrali':'biomass plant','akaryakıt ya da atık ısı santrali':'fuel oil or waste heat plant','termik santral':'thermal power plant'}
_T = '|'.join(sorted(map(re.escape, TUR), key=len, reverse=True))

def artikel(x):
    return 'an' if x[0] in 'aeio' or re.match(r'(8|11\b|18\b)', x) else 'a'

def yer(il, ilce):
    if ilce == 'Merkez' or 'Merkez İlçe' in ilce:
        return f'the central district of {il}'
    return f'{ilce} district of {il}'

def _bas(m):
    il, ilce = m['il'], m['ilce']
    return yer(il, ilce)

YER = r"(?P<il>[^’'.]+)[’'](?:nin|nın|nun|nün|in|ın|un|ün) (?P<ilce>.+?) ilçesinde"

def cumle(s):
    if s in CUMLE:
        return CUMLE[s]
    m = re.fullmatch(YER + r' (?P<w>[\d.,]+) MW gücünde (?P<t>' + _T + r')\.', s)
    if m:
        t = TUR[m['t']]
        w = say(m['w'])
        return f'{artikel(w).capitalize()} {w} MW {t} in {_bas(m)}.'
    m = re.fullmatch(YER + r' (?P<t>' + _T + r')\.', s)
    if m:
        t = TUR[m['t']]
        return f'{artikel(t).capitalize()} {t} in {_bas(m)}.'
    m = re.fullmatch(YER + r' (?P<v>kurulmak istenen|yapılan|yapılmak istenen) (?P<w>[\d.,]+) MW[’\'](?:lık|lik|luk|lük) (?P<t>' + _T + r')\.', s)
    if m:
        v = 'under construction' if m['v'] == 'yapılan' else 'proposed'
        return f'{say(m["w"])} MW {TUR[m["t"]]} {v} in {_bas(m)}.'
    m = re.fullmatch(YER + r' (?P<v>kurulmak istenen|yapılan|yapılmak istenen) (?P<t>' + _T + r')\.', s)
    if m:
        v = 'under construction' if m['v'] == 'yapılan' else 'proposed'
        t = TUR[m['t']]
        return f'{t.capitalize()} {v} in {_bas(m)}.'
    m = re.fullmatch(r"(\d{4})[’'](?:de|te|da|ta) devreye girdi\.", s)
    if m:
        return f'Came online in {m[1]}.'
    m = re.fullmatch(r"Enerji Bakanlığı listesine göre (\d{4})[’'](?:de|te|da|ta) devreye girdi\.", s)
    if m:
        return f'According to the Energy Ministry list, it came online in {m[1]}.'
    m = re.fullmatch(r"Enerji Bakanlığı listelerine göre ilk bölümü (\d{4})[’'](?:de|te|da|ta), son bölümü (\d{4})[’'](?:de|te|da|ta) devreye girdi\.", s)
    if m:
        return f'According to Energy Ministry lists, the first section came online in {m[1]} and the last in {m[2]}.'
    m = re.fullmatch(r"(\d{4})[’'](?:de|te|da|ta) ([\d.,]+) (milyon|milyar) kWh elektrik üretti\.", s)
    if m:
        return f'Generated {say(m[2])} {"million" if m[3] == "milyon" else "billion"} kWh of electricity in {m[1]}.'
    m = re.fullmatch(r'(Sahibi|Projenin sahibi|İşletmecisi|İşletmeci) (.+)', s)
    if m:
        x = m[2].rstrip('.') if not m[2].endswith(('A.Ş.', 'Şti.', 'Inc.', 'Ltd.', 'Co.')) else m[2]
        k = {'Sahibi':'Owner', 'Projenin sahibi':'Project owner'}.get(m[1], 'Operator')
        return f'{k}: {x}' + ('' if x.endswith('.') else '.')
    m = re.fullmatch(r'Global Energy Monitor’un (' + AYR + r') (\d{4}) listesine göre (.+)\.', s)
    if m and m[3] in DURUM:
        return f'According to the Global Energy Monitor list of {AY[m[1]]} {m[2]}, {DURUM[m[3]]}.'
    m = re.fullmatch(r'Global Energy Monitor projeyi (.+) sayıyor\.', s)
    if m and m[1] in SAYIYOR:
        return f'Global Energy Monitor counts the project as {SAYIYOR[m[1]]}.'
    m = re.fullmatch(r'Açılış yılı (\d{4})\.', s)
    if m:
        return f'Opened in {m[1]}.'
    m = re.fullmatch(r'Enerji Atlası’na göre (?P<n>[\d.]+) rüzgâr türbini var\.', s)
    if m:
        return f'According to Enerji Atlası, there {"is 1 wind turbine" if m["n"] == "1" else "are " + say(m["n"]) + " wind turbines"}.'
    m = re.fullmatch(r'Güç, Bakanlık listelerindeki devreye alma toplamıdır\.', s)
    if m:
        return 'The capacity is the total commissioned according to Ministry lists.'
    m = re.fullmatch(r'Global Energy Monitor ([\d.,]+) MW yazıyor\.', s)
    if m:
        return f'Global Energy Monitor gives {say(m[1])} MW.'
    m = re.fullmatch(r'Bakanlık listelerindeki toplam ([\d.,]+) MW; Global Energy Monitor ([\d.,]+) MW yazıyor\.', s)
    if m:
        return f'The total in Ministry lists is {say(m[1])} MW; Global Energy Monitor gives {say(m[2])} MW.'
    m = re.fullmatch(YER + r' (?P<w>[\d.,]+) MW gücünde, (?P<r>Kızılırmak|Yeşilırmak|.+? (?:Nehri|Irmağı|Çayı)) üzerinde kurulu hidroelektrik santral\.', s)
    if m:
        w = say(m['w'])
        return f'{artikel(w).capitalize()} {w} MW hydroelectric plant on the {re.sub(r" (Nehri|Irmağı|Çayı)$", "", m["r"])} River in {_bas(m)}.'
    m = re.fullmatch(r'Özelleştirme İdaresi santrali (\d+ \w+ \d{4}) günü (?:(.+?) birlikte )?([\d.,]+) (milyon|milyar) (dolar|lira)(?: karşılığında|ya)? (.+?)(?: şirketine|’ye) devretti\.', s)
    if m:
        ile = f', together with {BIRLIKTE[m[2]]},' if m[2] else ''
        para = f'{"$" if m[5] == "dolar" else ""}{say(m[3])} {"million" if m[4] == "milyon" else "billion"}{"" if m[5] == "dolar" else " lira"}'
        return f'On {tr_tarih(m[1])}, the Privatization Administration transferred the plant{ile} to {m[6]} for {para}.'
    m = re.fullmatch(r'Lisans sahibi (.+)', s)
    if m:
        x = m[1].rstrip('.')
        return f'License holder: {x}.'
    m = re.fullmatch(r'HEAL’in 2022 raporundaki modele göre (.+?)’(?:ta|te|da|de)ki büyük kömür santralleri lisansları bitene kadar çalışırsa ([\d.]+), 2030’da kapatılırsa ([\d.]+) erken ölüme yol açar\.', s)
    if m:
        yeri = 'around İskenderun Bay' if m[1] == 'İskenderun Körfezi' else f'in {m[1]}'
        return f'According to the model in HEAL’s 2022 report, the large coal plants {yeri} would cause {say(m[2])} premature deaths if they run until their licenses expire, and {say(m[3])} if closed in 2030.'
    m = re.fullmatch(r'İlk bölümü (\d{4})’(?:de|te|da|ta) açıldı; Enerji Bakanlığı listelerinde (?:(\d{4})–(\d{4}) arasında|(\d{4})’(?:de|te|da|ta)) ([\d.,]+) MW’lık ek güç var\.', s)
    if m:
        z = f'between {m[2]} and {m[3]}' if m[2] else f'in {m[4]}'
        return f'The first section opened in {m[1]}; Energy Ministry lists show {say(m[5])} MW of added capacity {z}.'
    m = re.fullmatch(r'İlk ünitesi (\d{4})’(?:de|te|da|ta) devreye girdi\.', s)
    if m:
        return f'The first unit came online in {m[1]}.'
    return None

BIRLIKTE = {'Eti Alüminyum’la':'Eti Alüminyum','Kılavuzlu HES’le':'Kılavuzlu HPP','Menzelet HES’le':'Menzelet HPP','Doğankent ve Kürtün HES’leriyle':'the Doğankent and Kürtün HPPs','Doğankent ve Torul HES’leriyle':'the Doğankent and Torul HPPs','Kürtün ve Torul HES’leriyle':'the Kürtün and Torul HPPs','Almus HES’le':'Almus HPP','Köklüce HES’le':'Köklüce HPP','Adıgüzel HES’le':'Adıgüzel HPP','Kemer HES’le':'Kemer HPP','Suçatı HES’le':'Suçatı HPP','Yenice HES’le':'Yenice HPP','Kadıncık 1 ile':'Kadıncık 1','Kadıncık 2 ile':'Kadıncık 2','Karacaören 1 ile':'Karacaören 1','Karacaören 2 ile':'Karacaören 2','öteki Kovada santraliyle':'the other Kovada plant','ADÜAŞ’ın öteki santralleriyle':'ADÜAŞ’s other plants','Yeniköy Termik Santrali ve linyit sahasıyla':'Yeniköy Thermal Power Plant and its lignite field','Kemerköy Termik Santrali ve linyit sahasıyla':'Kemerköy Thermal Power Plant and its lignite field','Orhaneli santrali ve Bursa linyitleriyle':'Orhaneli power plant and the Bursa lignite fields','Tunçbilek santrali ve Bursa linyitleriyle':'Tunçbilek power plant and the Bursa lignite fields'}

DURUM = {'proje aşamasında':'it is at the project stage','yapım aşamasında':'it is under construction','inşaat aşamasında':'it is under construction'}
SAYIYOR = {'iptal edilmiş':'canceled','rafa kaldırılmış':'shelved','durdurulmuş':'halted','kapanmış':'closed'}

def bol(s):
    return [x for x in re.split(r'(?<!A\.Ş\.)(?<!San\.)(?<!Tic\.)(?<!Ltd\.)(?<!Şti\.)(?<!Elk\.)(?<!Üret\.)(?<!Ür\.)(?<!Paz\.)(?<!İth\.)(?<!ve )(?<!\b\d\.)(?<=[.!?])\s+(?!AŞ|A\.Ş)(?=[A-ZÇĞİÖŞÜ0-9“])', s) if x]

def cevir(alan, s):
    if s in TAM:
        return TAM[s]
    m = re.fullmatch(r'Santralin adı kaynakta yok, “(.+)” sırasıyla geçiyor\. Bu yüzden ilçesinin adıyla yazıldı\.', s)
    if m:
        return s
    if s.startswith(('~', '#')):
        return s
    if alan == 'ic':
        return 'Center' if s == 'Merkez' else re.sub(r' \(Merkez İlçe\)', ' (center)', s)
    if ' ' not in s:
        return None
    p = [cumle(x) for x in bol(s)]
    if all(p):
        return ' '.join(p)
    return None


DV={"Acele kamulaştırma durduruldu (Şubat 2026)":"Urgent expropriation stayed (February 2026)","Danıştay ÇED iptalini bozdu (Eylül 2026)":"Council of State overturned the EIA annulment (September 2026)","Danıştay, davanın reddini bozdu (Eylül 2026)":"Council of State overturned dismissal of the case (September 2026)","Davası sürüyor (Temmuz 2026)":"Case ongoing (July 2026)","Davası sürüyor (Şubat 2026)":"Case ongoing (February 2026)","Ek iki ünitenin ÇED kararı iptal edildi (Temmuz 2026)":"EIA decision for two added units annulled (July 2026)","Kapasite artışının ÇED kararı iptal edildi (Şubat 2026)":"EIA decision for capacity increase annulled (February 2026)","Kömür sahası için acele kamulaştırma davası reddedildi (Ekim 2026)":"Case against urgent expropriation for coal field dismissed (October 2026)","Lisansı kesin olarak iptal edildi (2026)":"License annulled with final effect (2026)","Munzur projeleri iptal edildi (2018)":"Munzur projects annulled (2018)","ÇED davası reddedildi, karar Danıştay’a taşınıyor (Ocak 2026)":"EIA case dismissed, ruling being appealed to the Council of State (January 2026)","ÇED iptali Danıştay’da onandı (2026)":"EIA annulment upheld by the Council of State (2026)","ÇED kararı ikinci kez iptal edildi (Temmuz 2023)":"EIA decision annulled for the second time (July 2023)","ÇED kararı iptal edildi":"EIA decision annulled","ÇED kararı iptal edildi, santral çalışmayı sürdürdü (2018)":"EIA decision annulled, plant kept running (2018)","ÇED kararı üçüncü kez iptal edildi (Aralık 2022)":"EIA decision annulled for the third time (December 2022)","ÇED süreci sonlandırıldı (2015)":"EIA process ended (2015)","ÇED süreci sonlandırıldı (Temmuz 2026)":"EIA process ended (July 2026)","ÇED’e itiraz Danıştay’da reddedildi (2018)":"EIA objection rejected by the Council of State (2018)","Üç sahanın ruhsatı iptal edildi (Kasım 2022)":"Licenses of three fields annulled (November 2022)","İlk projenin kamulaştırması ve ÇED’i iptal edildi (2014)":"Expropriation and EIA of the first project annulled (2014)","İptal Danıştay’da onandı (Eylül 2026)":"Annulment upheld by the Council of State (September 2026)","İptalden sonra yeniden ÇED onayı aldı (Ağustos 2026)":"Received EIA approval again after annulment (August 2026)","“ÇED gerekli değildir” kararı iki kez iptal edildi (2021)":"“EIA not required” decision annulled twice (2021)","“ÇED gerekli değildir” kararı iptal edildi (Şubat 2026)":"“EIA not required” decision annulled (February 2026)"}
def dv(s):
    if s in DV: return DV[s]
    m=re.fullmatch(r'(ÇED kararı iptal edildi|İptal edildi) \((?:(\w+) )?(\d{4})\)',s)
    if m:
        a='EIA decision annulled' if m[1].startswith('ÇED') else ('Canceled' if m[1]=='İptal edildi' else m[1])
        return f'{a} ({AY[m[2]]+" " if m[2] else ""}{m[3]})'
    return None
def oz(s):
    m=re.fullmatch(r'(\d{1,2} \w+ \d{4}), (?:Eti Alüminyum’la birlikte )?(?:([\d.,]+) (milyon|milyar) (dolar|lira)(?: \((.+?) birlikte\))?|49 yıllık işletme hakkı)(?:, (.+))?',s)
    if not m: return None
    d=tr_tarih(m[1])
    if not m[2]: return f'{d}, 49-year operating rights'
    u='million' if m[3]=='milyon' else 'billion'
    para=f'${say(m[2])} {u}' if m[4]=='dolar' else f'{say(m[2])} {u} lira'
    w=BIRLIKTE[m[5]] if m[5] else ('Eti Alüminyum' if 'Eti Alüminyum’la' in s else None)
    return f'{d}, {para}'+(f' (together with {w})' if w else '')+(f', {m[6]}' if m[6] else '')

_cevir = cevir

def cevir(alan, s):
    if alan == 'dv':
        return dv(s)
    if alan == 'oz':
        return oz(s)
    return _cevir(alan, s)
