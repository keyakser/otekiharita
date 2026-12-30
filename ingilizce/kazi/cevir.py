import re
# ara/dg: arama ve oteki adlar ozgun; t, kisaltmalar anahtar
ATLA={'ara','dg','q','v','t','k','r','o','id','alt','s','e','y'}
ULKE={'Fransa':'France','İngiltere':'England','Osmanlı':'Ottoman Empire','Kanada':'Canada','Rusya':'Russia','ABD':'United States','Almanya':'Germany','Hollanda':'Netherlands','Japonya':'Japan','İtalya':'Italy','Belçika':'Belgium','İsveç':'Sweden','Avusturya':'Austria','Avustralya':'Australia','İsviçre':'Switzerland','Prusya':'Prussia','Türkiye':'Turkey'}
UNI={'Van Yüzüncü Yıl Üniversitesi':'Van Yüzüncü Yıl University','Atatürk Üniversitesi':'Atatürk University','Mimar Sinan Güzel Sanatlar Üniversitesi':'Mimar Sinan Fine Arts University','Orta Doğu Teknik Üniversitesi':'Middle East Technical University','İstanbul Teknik Üniversitesi':'İstanbul Technical University','Karadeniz Teknik Üniversitesi':'Karadeniz Technical University','Boğaziçi Üniversitesi':'Boğaziçi University',
'Ghent Üniversitesi':'Ghent University','Chicago Üniversitesi':'University of Chicago','Delaware Üniversitesi':'University of Delaware','Oxford Üniversitesi':'University of Oxford',
'İstanbul Üniversitesi, Edebiyat Fakültesi, Eskiçağ Tarihi Anabilim Dalı':'İstanbul University, Faculty of Letters, Department of Ancient History'}
KURUM={'Ankara İngiliz Arkeoloji Enstitüsü':'British Institute of Archaeology at Ankara','Alman Arkeoloji Enstitüsü':'German Archaeological Institute','Amerikan Arkeoloji Enstitüsü':'Archaeological Institute of America','Japon Anadolu Arkeoloji Enstitüsü':'Japanese Institute of Anatolian Archaeology','Anadolu Medeniyetleri Müzesi':'Museum of Anatolian Civilizations','Kültür ve Turizm Bakanlığı':'Ministry of Culture and Tourism','MÜZE DENETİMLİ':'MUSEUM-SUPERVISED','ODTÜ':'Middle East Technical University (ODTÜ)','İzmir Arkeoloji Müzesi':'İzmir Archaeology Museum'}
def kurum(y):
    for a,b in {**KURUM,**UNI}.items(): y=y.replace(a,b)
    y=re.sub(r'[Üü]niversitesi','University',y).replace('Müzesi','Museum').replace(' ve ',' and ').replace('; sonra ','; later ')
    return ', '.join(ULKE.get(p,'-'.join(ULKE.get(q,q) for q in p.split('-')) if all(q in ULKE for q in p.split('-')) else p) for p in y.split(', '))
# yer adlari
TAM={'Bin Tepe Lidya Tümülüsleri':'Bin Tepe Lydian Tumuli','Ahlat Selçuklu Mezarlığı':'Ahlat Seljuk Cemetery','Aşağı Pınar Höyüğü':'Aşağı Pınar Mound','Bodrum Antik Tiyatrosu':'Bodrum Ancient Theater','Cebirli fosil yatağı':'Cebirli fossil bed','İzmir Agorası':'Agora of İzmir','İznik Roma Tiyatrosu':'İznik Roman Theater','Kapadokya Kayseri\'si':'Caesarea in Cappadocia','Mezopotamya Antakyası':'Antioch in Mesopotamia','Kilikya\'daki Roma yolu':'Roman road in Cilicia','Zeugma\'daki Seleucia':'Seleucia at Zeugma','Nemrut Dağı':'Mount Nemrut','Nif Dağı':'Mount Nif','Sedir Adası':'Sedir Island','Gemiler Adası':'Gemiler Island','Yesemek Taş Ocağı ve Heykel Atölyesi':'Yesemek Quarry and Sculpture Workshop','Karabel Kaya Kabartması':'Karabel Rock Relief','Amasya Harşena Kalesi ve Kızlar Sarayı':'Amasya Harşena Castle and Kızlar Palace','Halikarnas Mozolesi':'Mausoleum at Halicarnassus','Aziz Nikolaos Kilisesi':'Church of Saint Nicholas','Ahlatlıbel Düz Yerleşmesi':'Ahlatlıbel flat settlement'}
S={'Höyüğü':'Mound','Kalesi':'Castle','Mağarası':'Cave','Mağaraları':'Caves','Tapınağı':'Temple','Köprüsü':'Bridge','Kilisesi':'Church','Manastırı':'Monastery','Sarayı':'Palace','Tümülüsü':'Tumulus','Tepesi':'Hill','Vadisi':'Valley','Tiyatrosu':'Theater','Hamamı':'Bath','Mezarı':'Tomb','Mezarlığı':'Cemetery','Anıtı':'Monument','Nekropolü':'Necropolis','Bazilikası':'Basilica','Kulesi':'Tower','Dökümhanesi':'Foundry','Yeraltı':'Underground','Şehri':'City','batığı':'shipwreck','fosil':'fossil','yatağı':'bed','Tarlası':'Field','Mevkii':'locality','Kaya':'Rock','Antik':'Ancient','antik':'ancient','Kenti':'City','kent':'city','Roma':'Roman','Aziz':'Saint','ve':'and',
'Karya':'Caria','İyonya':'Ionia','Lidya':'Lydia','Trakya':'Thrace','Pisidya':'Pisidia','Frigya':'Phrygia','Misya':'Mysia','Bitinya':'Bithynia','Kilikya':'Cilicia','Pamfilya':'Pamphylia','Likya':'Lycia','Kapadokya':'Cappadocia','Paflagonya':'Paphlagonia','Halikarnas':'Halicarnassus'}
def ad(y):
    if y in TAM:return TAM[y]
    y=y.replace('Müzesi ve Örenyeri','Museum and Archaeological Site').replace('Arkeoloji Müzesi','Archaeology Museum').replace('Uygarlıkları Müzesi','Civilizations Museum').replace('Müzesi','Museum').replace('Örenyeri','Archaeological Site').replace('Ören Yeri','Archaeological Site').replace('Antik Kenti','Ancient City').replace('Apollon Tapınağı','Temple of Apollo').replace('Bergama Asklepion','Pergamon Asklepieion').replace('Roman Hamamı','Roman Bath')
    y=re.sub(r'[^\W\d_]+',lambda m:S.get(m[0],m[0]),y)
    return y.replace('Likya Civilizations','Lycian Civilizations').replace('Lycia Civilizations','Lycian Civilizations')
def cevir(alan,y):
    if alan in ('ad','zi'):return ad(y)
    if alan in ('kim','ku','ul'):return kurum(y)
    return None
