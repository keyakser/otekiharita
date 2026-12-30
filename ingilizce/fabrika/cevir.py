import re
ATLA={'ad','id','alt'}
AY=dict(zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split()))
D=r'\d{1,2} (?:%s) \d{4}'%'|'.join(AY)
def tarih(s):
    g,a,y=s.split();return f'{AY[a]} {g}, {y}'
def sayi(s): return s.replace('.','\x00').replace(',','.').replace('\x00',',')
def para(n,b): return f'${sayi(n)}'+(' thousand' if b=='bin' else ' million' if b=='milyon' else ' billion')
UR=dict(x.split('=') for x in '''süt ve süt ürünleri=milk and dairy products|süt toplama=milk collection|hayvan yemi=animal feed|et ve et ürünleri=meat and meat products|hazır giyim=ready-made clothing|kereste ve orman ürünleri=timber and forest products|limancılık=port operations|yat limanı=marina|emprenyeli ağaç=treated timber|kükürt=sulfur|kâğıt=paper|traktör=tractors|bakır=copper|motor ve traktör=engines and tractors|gübre=fertilizer|sentetik deri=synthetic leather|deri ve ayakkabı=leather and footwear|ayakkabı=footwear|elektrik (su)=electricity (hydro)|elektrik (jeotermal)=electricity (geothermal)|elektrik (gaz türbini)=electricity (gas turbine)|elektrik (kömür)=electricity (coal)|linyit kömürü=lignite coal|pancar şekeri=beet sugar|elektrik (gaz)=electricity (gas)|çırçırlanmış pamuk=ginned cotton|tarım makinesi=farm machinery|yaprak tütün işleme=leaf tobacco processing|tarım ürünü=farm produce|pamuklu dokuma=cotton textiles|yünlü kumaş=woolen cloth|halı=carpets|balık ürünleri=fish products|alkollü içki=alcoholic drinks|suni ipek ve viskoz=rayon and viscose|basma kumaş=printed cotton cloth|klor ve alkali=chlorine and alkali|şarap=wine|tarım makinesi araştırması=farm machinery research|kumaş boyası=textile dyes|jüt ipliği=jute yarn|çimento=cement|soğuk hava deposu=cold storage|kâğıt torba=paper bags|soya yağı=soybean oil|demir çelik=iron and steel|çinko ve kurşun=zinc and lead|ateş tuğlası=firebrick|ateşe dayanıklı tuğla=refractory brick|çelik=steel|takım tezgâhı=machine tools|doğalgaz dağıtımı=natural gas distribution|demir cevheri=iron ore|gümüş=silver|krom ve ferrokrom=chromium and ferrochrome|maden alaşımı=metal alloys|alüminyum=aluminum|selüloz=cellulose|telefon santralı=telephone exchanges|yassı çelik=flat steel|akaryakıt=fuel|uzun çelik=long steel|zeytinyağı=olive oil|yün ipliği=wool yarn|halı ve yün ipliği=carpets and wool yarn|ray, profil ve uzun çelik=rails, sections and long steel'''.split('|'))
UR.update({'manyezit':'magnesite','un':'flour','petrokimya':'petrochemicals','tuz':'salt','kibrit':'matches','peynir':'cheese','palamut':'valonia oak extract','sigara':'cigarettes','porselen':'porcelain','seramik':'ceramics','bira':'beer','fosfat':'phosphate','suma':'suma (raw rakı spirit)','kazak':'sweaters','lastik':'tires','elektronik':'electronics'})
UR['Dokuma, deri, giyim']='Textiles, leather, clothing'
KR=dict(zip(['Süt Endüstrisi Kurumu','Yem Sanayii','Et ve Balık Kurumu','Köyteks','Testaş','Orman Ürünleri Sanayii (ORÜS)','Sümerbank (Sümer Holding)','Türkiye Denizcilik İşletmeleri','Turban','Türkiye Zirai Donatım Kurumu','SEKA','TEKEL','Karadeniz Bakır İşletmeleri','Türkiye Gübre Sanayii','Devlet Demiryolları','Ankara Doğal Elektrik Üretim','Elektrik Üretim A.Ş.','Türkiye Şeker Fabrikaları','Çitosan (kamu çimento şirketi)','Etibank (Eti Holding)'],
 ['Milk Industry Board','State Feed Industry','Meat and Fish Board','Köyteks','Testaş','Forest Products Industry (ORÜS)','Sümerbank (Sümer Holding)','Turkish Maritime Organization','Turban','Turkish Agricultural Supply Board','SEKA','TEKEL','Black Sea Copper Works','Turkish Fertilizer Industry','State Railways','Ankara Natural Electricity Generation','Electricity Generation Co. (EÜAŞ)','Turkish Sugar Factories','Çitosan (state cement company)','Etibank (Eti Holding)']))
KIME={'Koç ve Shell ortaklığı (Enerji Yatırımları A.Ş.)':'Koç and Shell consortium (Enerji Yatırımları A.Ş.)','Bir kişi (adı resmî listede)':'An individual (named in the official list)','İki kişi (adları resmî listede)':'Two individuals (named in the official list)','Bir kişi ve 14 çalışan':'One individual and 14 employees',
 'Tarım Kredi Kooperatifleri Merkez Birliği':'Central Union of Agricultural Credit Cooperatives','Trakya Yağlı Tohumlar Tarım Satış Kooperatifleri Birliği':'Union of Thrace Oilseed Agricultural Sales Cooperatives','Adilcevaz Sulama Kooperatifi':'Adilcevaz Irrigation Cooperative','Amasya Pancar Ekicileri Kooperatifi':'Amasya Beet Growers’ Cooperative','Adapazarı Pancar Ekicileri Kooperatifi':'Adapazarı Beet Growers’ Cooperative','Sivas Ticaret Borsası':'Sivas Commodity Exchange','Kayseri Yem Fabrikası ortakları':'Shareholders of the Kayseri Feed Factory','Bursa Belediyesi':'Bursa Municipality','Kilis Belediyesi':'Kilis Municipality','Gaziantep Belediyesi':'Gaziantep Municipality','Aksaray Belediyesi':'Aksaray Municipality','Burdur Valiliği':'Burdur Governor’s Office','Jandarma ve Emniyet genel müdürlükleri':'the Gendarmerie and Police general directorates','Türkiye Şeker Fabrikaları':'Turkish Sugar Factories','Çitosan memurları yardımlaşma derneği':'Çitosan Civil Servants’ Mutual Aid Association','Tarım Kredi Kooperatifleri':'Agricultural Credit Cooperatives','Tarım Kredi Kooperatifi':'Agricultural Credit Cooperative','Karabük’teki işçi, sanayici ve esnaf':'Workers, industrialists and tradespeople in Karabük','Cengiz ve Kolin':'Cengiz and Kolin','Alarko ve Cengiz':'Alarko and Cengiz','OYAK ve Sabancı':'OYAK and Sabancı','OYAK ve H. Ömer Sabancı':'OYAK and H. Ömer Sabancı','Çimentaş Grubu':'Çimentaş Group','Akkök, Ak Enerji ve CEZ':'Akkök, Ak Enerji and CEZ'}
def kime(s):
    if s in KIME:return KIME[s]
    m=re.fullmatch(r'(.+?) ve (.+?) ortaklığı',s)
    if m:return f'{m[1]} and {m[2]} consortium'
    m=re.fullmatch(r'(.+?),? (.+?) ve (.+?) ortaklığı',s)
    if s.endswith(' ortaklığı'):return s[:-len(' ortaklığı')].replace(' ve ',' and ')+' consortium'
    return s
C={ # tekil cümleler
'Kamunun payı olan bir işletmeydi.':'A business in which the state held a share.',
'Bir kamu tesisiydi.':'It was a state-owned facility.',
'Burada bugün de bir çimento fabrikası çalışıyor.':'A cement plant still operates here today.',
'Tesiste kâğıt üretimi sürüyor.':'The plant still produces paper.',
'Kamunun yapımına başladığı, bitmeden kalan bir tesisti.':'The state began building this facility, but it was never finished.',
'İlçede kereste sanayisini 1929’da kurulan Zingal şirketi başlattı.':'The timber industry in the district was started by the Zingal company, founded in 1929.',
'2020’de sahibi, eski buhar makinelerini ziyarete açmak istediğini söyledi.':'In 2020 the owner said they wanted to open the old steam engines to visitors.',
'Bütün yapılar 2000’lerin başında yıkıldı.':'All the buildings were demolished in the early 2000s.',
'Tesiste üretim sürüyor.':'The plant is still in production.',
'Çay ilçesindeki fabrika çalışmıyor.':'The factory in Çay district is not operating.',
'Fabrikanın temeli 1937’de atıldı.':'The factory’s foundation was laid in 1937.',
'Arazide bugün bir alışveriş merkezi var.':'A shopping mall stands on the land today.',
'İzabe tesisi Cengiz Holding’e bağlı Eti Bakır’ın elinde.':'The smelter is held by Eti Bakır, part of Cengiz Holding.',
'Fabrika bugün de motor ve traktör üretiyor.':'The factory still makes engines and tractors.',
'Cumhuriyet döneminde yenilenip 1934’te büyük bir bez fabrikası olarak açıldı.':'It was renovated under the Republic and opened in 1934 as a large cloth factory.',
'Alan 2013’te Bakırköy Botanik Park oldu.':'The site became Bakırköy Botanical Park in 2013.',
'Fabrikanın yerinde bugün Sümerpark var.':'Sümerpark stands where the factory was.',
'Alan film ve dizi çekimlerinde, sinema ve sahne olarak kullanılıyor.':'The site is used for film and TV shoots, and as a cinema and stage.',
'Limanı PSA ve Akfen ortaklığı işletiyor.':'The port is run by a PSA and Akfen joint venture.',
'1863’te İtalyanlar kurdu.':'Italians founded it in 1863.',
'2003’te Türkiye’nin tuzunun dörtte biri buradan çıkıyordu.':'In 2003 a quarter of Turkey’s salt came from here.',
'Fabrika bugün de şeker üretiyor.':'The factory still produces sugar.',
'Türkiye’nin ilk şeker fabrikalarındandır.':'It is one of Turkey’s first sugar factories.',
'Kentin Dokuma semti adını bu fabrikadan alır.':'The city’s Dokuma (“weaving”) quarter takes its name from this factory.',
'Bugün Kepez Belediyesi’nin Dokumapark’ı: sanayi müzesi, kütüphaneler ve oyuncak müzesi.':'Today it is Kepez Municipality’s Dokumapark, with an industry museum, libraries and a toy museum.',
'Bugün kampüs olarak kullanılıyor.':'Today it is used as a campus.',
'Alan belediyeye bedelsiz verildi, bugün park, kültür merkezi ve müze.':'The site was given to the municipality free of charge; today it is a park, cultural center and museum.',
'Kapandıktan sonra bir süre boş kaldı, sonra eğitim kampüsüne ayrıldı.':'After closing it stood empty for a while, then was set aside as an education campus.',
'Reji İdaresi kurdu.':'The Régie (the Ottoman tobacco monopoly) founded it.',
'Türkiye’nin ilk büyük kâğıt fabrikasıydı.':'It was Turkey’s first large paper mill.',
'Yerinde bugün bir kâğıt müzesi var.':'A paper museum stands there today.',
'Alan Adnan Menderes Üniversitesi’ne verildi.':'The site was given to Adnan Menderes University.',
'Binaların bir bölümü bakımsız.':'Some of the buildings are neglected.',
'Fabrika yıkıldı.':'The factory was demolished.',
'Şirket bugün de traktör üretiyor.':'The company still makes tractors.',
'Şirket üretimi sürdürüyor.':'The company is still in production.',
'Türkiye’nin çinko ihtiyacının üçte birini karşılıyordu.':'It met a third of Turkey’s zinc needs.',
'Fabrika bugün de lastik üretiyor.':'The factory still makes tires.',
'Fabrika bugün de çelik üretiyor.':'The factory still produces steel.',
'Madenden bugün de bakır çıkarılıyor, işleten Cengiz Holding.':'Copper is still mined here, operated by Cengiz Holding.',
'Oymapınar Barajı da satışa dahildi.':'Oymapınar Dam was included in the sale.',
'Tesis bugün de alüminyum üretiyor.':'The plant still produces aluminum.',
'Fabrika bugün de çalışıyor.':'The factory is still operating.',
'Fabrika bugün de yassı çelik üretiyor.':'The factory still produces flat steel.',
'Rafineri bugün de çalışıyor.':'The refinery is still operating.',
'Tesis bugün de çalışıyor.':'The plant is still operating.',
'Sahibi SOCAR.':'SOCAR owns it.',
'Fabrika bugün de gübre üretiyor.':'The factory still produces fertilizer.',
'Erdemir 2006’da özelleşince bu fabrika da özel sektöre geçti, bugün de çalışıyor.':'When Erdemir was privatized in 2006, this factory passed to the private sector with it; it still operates.',
'Çalışanlarının büyük bölümü kadındı.':'Most of its workers were women.',
'Bina bugün özel bir üniversitenin kampüsü.':'The building is now a private university campus.',
'Binalar bugün eğlence ve yeme içme yeri.':'The buildings now house entertainment and dining venues.',
}
# cümle kalıpları (sırayla denenir)
P=[]
def kalip(r):
    def f(g):P.append((re.compile(r),g));return g
    return f
kalip(r'(%s) (tesisiydi|santraliydi|limanıydı)\.'%'|'.join(map(re.escape,KR)))(lambda m:f"{'A plant' if m[2]=='santraliydi' else 'A port' if m[2]=='limanıydı' else 'A facility'} of {'' if m[1][:4] in('SEKA','TEKE','Köyt','Test','Sume','Süme','Turb','Etib','Çito') else 'the '}{KR[m[1]]}."+'')
kalip(r'İşi: ([^.]+)\.')(lambda m:f'Line of business: {UR[m[1]]}.')
kalip(r'(\d{4}) yılında kuruldu\.')(lambda m:f'Founded in {m[1]}.')
kalip(r'İşletme hakkı (%s) tarihinde devredildi\.'%D)(lambda m:f'Operating rights were transferred on {tarih(m[1])}.')
kalip(r'Tesis (%s) tarihinde kiraya verildi\.'%D)(lambda m:f'The facility was leased out on {tarih(m[1])}.')
kalip(r'Yüzde ([\d,]+) payı (%s) tarihinde satıldı\.'%D)(lambda m:f'A {sayi(m[1])}% stake was sold on {tarih(m[2])}.')
kalip(r'Şirketin yüzde ([\d,]+) payı (%s) tarihinde satıldı\.'%D)(lambda m:f'A {sayi(m[1])}% stake in the company was sold on {tarih(m[2])}.')
kalip(r'Şirketin tamamı (%s) tarihinde satıldı\.'%D)(lambda m:f'The entire company was sold on {tarih(m[1])}.')
kalip(r'(%s) tarihinde satıldı\.'%D)(lambda m:f'Sold on {tarih(m[1])}.')
kalip(r'Özelleştirme İdaresi kayıtlarına göre (%s) tarihinde kapatıldı\.'%D)(lambda m:f'According to Privatization Administration records, it was closed on {tarih(m[1])}.')
kalip(r'Bedel ([\d.,]+) (bin|milyon|milyar) dolar\.')(lambda m:f'Price: {para(m[1],m[2])}.')
kalip(r'Bu para (\d+) tesis için birlikte ödendi; öbür(?:ü|leri): ([^.]+)\.')(lambda m:f"This sum was paid jointly for {m[1]} facilities; the other{'s' if int(m[1])>2 else ''}: {m[2]}.")
kalip(r'İşleten şirket: ([^.]+)\.')(lambda m:f'Operator: {m[1]}.')
kalip(r'(%s) tarihinde başka bir kamu kurumuna ya da kuruluşuna geçti: ([^.]+)\.'%D)(lambda m:f'On {tarih(m[1])} it passed to another public body or enterprise: {kime(m[2])}.')
kalip(r'(.+?) için yapımına başlanmış, bitmeden kalmış bir tesisti\.')(lambda m:f'Construction began for {KR[m[1]] if m[1] in("SEKA","TEKEL","Sümerbank (Sümer Holding)") else "the "+KR[m[1]]}, but the facility was never finished.')
kalip(r'(%s) tarihinde TÜPRAŞ bünyesine geçti\.'%D)(lambda m:f'It became part of TÜPRAŞ on {tarih(m[1])}.')
kalip(r'(%s) tarihinde Erdemir bünyesine geçti\.'%D)(lambda m:f'It became part of Erdemir on {tarih(m[1])}.')
kalip(r'Kapatma kararı (\d{4})’de alındı, üretim (\d{4})’te durdu\.')(lambda m:f'The decision to close it was made in {m[1]}; production stopped in {m[2]}.')
kalip(r'(%s)’(?:de|da|te|ta) açıldı\.'%D)(lambda m:f'Opened on {tarih(m[1])}.')
kalip(r'Fabrikanın içinde (%s)’(?:de|da|te|ta) bir şeker müzesi açıldı\.'%D)(lambda m:f'A sugar museum opened inside the factory on {tarih(m[1])}.')
kalip(r'(%s)’(?:de|da|te|ta) İzmir Kültür Sanat Fabrikası olarak açıldı\.'%D)(lambda m:f'It opened on {tarih(m[1])} as the İzmir Culture and Art Factory.')
kalip(r'(%s)’(?:de|da|te|ta) Galataport adıyla açıldı: yolcu limanı, otel, ofis ve alışveriş alanı\.'%D)(lambda m:f'It opened on {tarih(m[1])} as Galataport: a cruise terminal with hotel, office and shopping space.')
kalip(r'İlk kâğıt (%s)’(?:de|da|te|ta) üretildi\.'%D)(lambda m:f'The first paper was produced on {tarih(m[1])}.')
kalip(r'Resmî listede kapanış Kasım (\d{4}), haberlerde (%s) diye geçer\.'%D)(lambda m:f'The official list dates the closure to November {m[1]}; news reports give {tarih(m[2])}.')
kalip(r'Yerleşke (\d{4})’de Abdullah Gül Üniversitesi’ne verildi, binalar kampüs oldu\.')(lambda m:f'The grounds were given to Abdullah Gül University in {m[1]}, and the buildings became a campus.')
kalip(r'Arazi satıldı, (\d{4}) ve (\d{4}) imar planları mahkemeye taşındı\.')(lambda m:f'The land was sold; the {m[1]} and {m[2]} zoning plans were taken to court.')
kalip(r'Alıcı şirketin yüzde (\d+)’i İran Maden Bakanlığı’nındı\.')(lambda m:f'Iran’s Ministry of Mines owned {m[1]}% of the buying company.')
kalip(r'Şirket (\d{4})’ta kuruldu, fabrika (%s)’(?:de|da|te|ta) açıldı\.'%D)(lambda m:f'The company was founded in {m[1]}; the factory opened on {tarih(m[2])}.')
kalip(r'Temeli (%s)’(?:de|da|te|ta) atıldı\.'%D)(lambda m:f'Its foundation was laid on {tarih(m[1])}.')
kalip(r'(\d{4})’te işçilere, sanayicilere ve esnafa bedelsiz devredildi\.')(lambda m:f'In {m[1]} it was handed over free of charge to workers, industrialists and tradespeople.')
kalip(r'Reji İdaresi kurdu, (\d{4})’te devlete geçti\.')(lambda m:f'The Régie (the Ottoman tobacco monopoly) founded it; it passed to the state in {m[1]}.')
kalip(r'Üretim (\d{4}) yılında durdu\.')(lambda m:f'Production stopped in {m[1]}.')
kalip(r'İsviçreli Bomonti kardeşler kurdu, sonra TEKEL’e geçti\.')(lambda m:'The Swiss Bomonti brothers founded it; it later passed to TEKEL.')
kalip(r'Devir yılı bir kaynakta (\d{4}), bir kaynakta (\d{4})\.')(lambda m:f'One source gives {m[1]} for the transfer, another {m[2]}.')
kalip(r'(\d{4})’da tabakhane olarak kuruldu, orduya ayakkabı ve deri üretti\.')(lambda m:f'Founded as a tannery in {m[1]}, it made shoes and leather for the army.')
kalip(r'(\d{4})’te Sümerbank’a geçti\.')(lambda m:f'It passed to Sümerbank in {m[1]}.')
kalip(r'Makineler (\d{4})’da hurdaya ayrıldı, fabrika yıkıldı\.')(lambda m:f'The machinery was scrapped in {m[1]} and the factory was demolished.')
kalip(r'Arazi (\d{4})’te il özel idaresine geri geçti\.')(lambda m:f'The land reverted to the Special Provincial Administration in {m[1]}.')
SON=[r' Bedel ',r' Bu para ',r' Burada ',r'$']+[' '+re.escape(x.split()[0]+' '+x.split()[1]) for x in C]+[r' \d{1,2} (?:%s) \d{4}'%'|'.join(AY),r' \d{4}’',r' Alıcı şirket',r' Şirket \d{4}']
ALICI=re.compile(r'(Alıcı|İşletmeyi alan): (.+?)(?=%s)'%'|'.join(SON))
def metin(s):
    out=[];i=0
    while i<len(s):
        if s[i]==' ':i+=1;continue
        for tr in sorted(C,key=len,reverse=True):
            if s.startswith(tr,i):out.append(C[tr]);i+=len(tr);break
        else:
            m=ALICI.match(s,i)
            if m:
                ad=m[2] if m[2] in KIME else m[2].rstrip('.') if kime(m[2].rstrip('.'))!=m[2].rstrip('.') else m[2]
                ad=kime(ad);out.append(f"{'Buyer' if m[1]=='Alıcı' else 'Operator'}: {ad}"+('' if ad.endswith('.') else '.'));i=m.end();continue
            for r,g in P:
                m=r.match(s,i)
                if m:out.append(g(m));i=m.end();break
            else:return None
    return ' '.join(out)
T={ # not, m, b, ne, kaynaklar, bu, da, cal
'Liman 2013’te kamuya geri döndü, 2014’te bedelsiz olarak Ordu Büyükşehir Belediyesi’ne verildi.':'The port returned to public ownership in 2013 and was given free of charge to Ordu Metropolitan Municipality in 2014.',
'Danıştay bu satışı 25 Aralık 1991’de iptal etti. Bakanlar Kurulu 27 Nisan 1992’de iptalin geriye yürümeyeceğine karar verdi.':'The Council of State (Turkey’s top administrative court) annulled this sale on December 25, 1991. On April 27, 1992, the Council of Ministers ruled that the annulment would not apply retroactively.',
'495 tesisin büyük bölümü Özelleştirme İdaresi’nin kendi listelerinden: işletme satışları ve devirleri, blok hisse satışları, kapatılan tesisler. Yalnız arsa ve bina satışları haritada yok.':'Most of the 495 facilities come from the Privatization Administration’s own lists: business sales and transfers, block share sales and closed facilities. Sales of land and buildings alone are not on the map.',
'Satışta fabrika ya da şirketin hissesi alıcıya geçer. İşletme hakkı devrinde alan taraf tesisi belli bir süre işletir. Kapatma kararı verilen tesislerin arsası çoğu kez sonradan ayrıca satıldı.':'In a sale, the factory or the company’s shares pass to the buyer. In a transfer of operating rights, the recipient runs the facility for a set period. The land of closed facilities was often sold separately later.',
'Resmî listeler kuruluş yılını yazmaz. 79 tesisin yılını başka kaynaklardan bulduk. Ötekiler, satılana ya da kapanana kadar soluk görünür.':'The official lists do not give founding years. We found them for 79 facilities in other sources. The others appear faded until they are sold or closed.',
'Bazı tesisler tek sözleşmeyle, tek bedelle devredildi. Karttaki para, o gruptaki tesislerin hepsi için ödenen toplamdır.':'Some facilities were transferred under one contract for one price. The sum on the card is the total paid for all the facilities in that group.',
'Resmî listede lira ve dolar yan yana durur. Enflasyon ve 2005’te altı sıfırın atılması yüzünden eski lira tutarları karşılaştırılamaz, bu yüzden dolar yazdık.':'The official list gives both lira and dollars. Because of inflation and the removal of six zeros from the lira in 2005, old lira amounts cannot be compared, so we give dollars.',
'Türk Telekom, Petrol Ofisi, elektrik dağıtım şirketleri ve TEKEL’in içki bölümü tek bir yere bağlı değil. Onlar “En pahalı satışlar” bölümünde.':'Türk Telekom, Petrol Ofisi, the electricity distribution companies and TEKEL’s alcoholic drinks division are not tied to a single place. They are in the “Most expensive sales” section.',
'Kamu işletmelerinde 1985’te 653 bin, 2000’de 435 bin, 2014 sonunda 122 bin kişi çalışıyordu.':'State enterprises employed 653,000 people in 1985, 435,000 in 2000 and 122,000 at the end of 2014.',
'66 tesisin bugünkü durumunu yazılı bir kaynakta bulduk. Ötekiler için bir şey söylemiyoruz.':'We found the present state of 66 facilities in a written source. We say nothing about the others.',
'Liste nereden geliyor?':'Where does the list come from?','Satıldı, devredildi, kapandı':'Sold, transferred, closed','Kuruluş yılı bilinmeyenler':'Unknown founding years','Toplu satışlar':'Group sales','Dolar neden?':'Why dollars?','Haritada olmayan satışlar':'Sales not on the map','Kamu şirketlerinde çalışanlar':'Employees of state companies','Bugün ne var?':'What is there today?',
'İstanbul’un Avrupa yakası':'European side of İstanbul','Adana, Mersin, Gaziantep ve çevresi':'Adana, Mersin, Gaziantep and surroundings','İstanbul’un Anadolu yakası':'Asian side of İstanbul','Ankara ve çevresi':'Ankara and surroundings','Eskişehir, Afyon ve çevresi':'Eskişehir, Afyon and surroundings','Konya ve çevresi':'Konya and surroundings','%51 pay, dört rafineri':'51% stake, four refineries','6 fabrika':'6 factories',
'Özelleştirme İdaresi Başkanlığı':'Privatization Administration','İşletme satış ve devirleri, 1986–2018':'Business sales and transfers, 1986–2018','Özelleştirme İdaresi, arşivlenmiş sayfalar':'Privatization Administration, archived pages','Hisse satışları, kapatılan ve yarım kalan tesisler':'Share sales, closed and unfinished facilities','Özelleştirme İdaresi 2025 Faaliyet Raporu':'Privatization Administration 2025 Annual Report','Yıllık tutarlar, 2025 satışları':'Annual totals, 2025 sales','Özelleştirme İdaresi 2008 Faaliyet Raporu':'Privatization Administration 2008 Annual Report','1986–2003 tutarları':'1986–2003 totals','TMMOB Sanayi Analizleri':'TMMOB (Union of Chambers of Engineers and Architects) Industry Analyses','Kapatılan 113 tesisin listesi, çalışan sayıları':'List of 113 closed facilities, employee numbers','Atatürk Araştırma Merkezi Dergisi':'Atatürk Araştırma Merkezi Dergisi (journal of the Atatürk Research Center)','Çimento fabrikalarının açılış yılları':'Opening years of cement plants','Dergipark makaleleri':'Dergipark journal articles','SEKA, Sümerbank ve Bomonti fabrikaları':'SEKA, Sümerbank and Bomonti factories','İzmir Kalkınma Ajansı':'İzmir Development Agency','İzmir’deki eski fabrikaların bugünü':'İzmir’s old factories today','Vikipedi':'Turkish Wikipedia','Şeker fabrikaları, rafineriler, limanlar':'Sugar factories, refineries, ports','Bugün çalışan sayıları':'Current employee numbers','Bugün çalışan çimento fabrikaları ve santraller':'Cement plants and power plants operating today','Elektrik dağıtım bölgelerinin satış bedelleri':'Sale prices of electricity distribution regions','2025 satış bedelleri, eski fabrikaların bugünü':'2025 sale prices, old factories today','OpenStreetMap ve GeoNames':'OpenStreetMap and GeoNames','Yerler':'Places','İSO 500':'ISO 500 (İstanbul Chamber of Industry’s top 500 firms)','Global Energy Monitor':'Global Energy Monitor','Sözcü':'Sözcü (newspaper)',
'Çalışmıyor':'Not operating','Yıkıldı':'Demolished','Üretim sürüyor':'Still producing','Alışveriş ve ticaret alanı':'Shopping and commercial area','Park':'Park','Kültür ve eğlence alanı':'Culture and entertainment area','Müze, park ya da kültür alanı':'Museum, park or cultural area','Üniversite ya da okul':'University or school','Arsa satıldı':'Land sold',
'İşletme hakkı devredildi':'Operating rights transferred','Satıldı':'Sold','Kapatıldı':'Closed','Başka bir kuruma geçti':'Moved to another public body','Bedelsiz devredildi':'Transferred free of charge',
'2.500 erkek, 400 kadın (açılışta)':'2,500 men, 400 women (at opening)','400 işçi, 300 memur (1943)':'400 workers, 300 salaried staff (1943)',
}
def cevir(alan,s):
    if alan=='metin': return metin(s) or T.get(s)
    if alan in('ur','alt2'): return UR.get(s)
    if alan=='kr': return KR.get(s)
    if alan=='kime': return kime(s)
    if alan=='ara':
        for a,b in sorted(list(KR.items())+list(UR.items())+list(KIME.items()),key=lambda x:-len(x[0])):
            s=re.sub(r'(?<!\w)'+re.escape(a)+r'(?!\w)',lambda m:b,s)
        return s.replace(' ortaklığı',' consortium')
    if s in T:return T[s]
    m=re.fullmatch(D,s)
    if m:return tarih(s)
    m=re.fullmatch(r'([\d.,]+) (bin|milyon|milyar) \$(?: \(birlikte satılan (\d+) tesis için\))?',s)
    if m:return para(m[1],m[2])+(f' (for {m[3]} facilities sold together)' if m[3] else '')
    m=re.fullmatch(r'%([\d,]+) pay',s)
    if m:return f'{sayi(m[1])}% stake'
    m=re.fullmatch(r'%([\d,]+)',s)
    if m:return f'{sayi(m[1])}%'
    m=re.fullmatch(r'([\d.]+) \((\d{4})\)',s)
    if m:return f'{m[1].replace(".",",")} ({m[2]})'
    m=re.fullmatch(r'([\d.]+) \(Vikipedi, yılı yazılmamış\)',s)
    if m:return f'{m[1].replace(".",",")} (Wikipedia, year not given)'
    m=re.fullmatch(r'Resmî listede önceki bir devir daha var: (%s), ([\d,]+) milyon dolar\. Tesis sonra yeniden devredildi\.'%D,s)
    if m:return f'The official list has an earlier transfer: {tarih(m[1])}, {para(m[2],"milyon")}. The facility was transferred again later.'
    if alan=='ne' and re.fullmatch(r'[^%]*(,[^%]*)+',s) and ' ve ' not in s:return s
    return None
