import re
# yer adları kazi haritasındakiyle aynı kuralla çevrilir; ilçe ve il adları Türkçe kalır
ATLA={'alt','il','v','q','id','k'}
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
    if alan=='ad':return KAT.get(y) or ad(y)
    if alan=='alt':return re.sub(r'\bMerkez\b','(central district)',y).replace(' (central district), ',' (central district), ')
    return None
KAT={'Cumhuriyet': 'Republic', 'Osmanlı': 'Ottoman', 'Selçuklu ve Beylikler': 'Seljuk and Beylik', 'Bizans': 'Byzantine', 'Roma': 'Roman', 'Helenistik': 'Hellenistic', 'Demir Çağı': 'Iron Age', 'Tunç Çağı': 'Bronze Age', 'Bakır Çağı': 'Chalcolithic', 'Cilalı Taş Çağı': 'Neolithic', 'Yontma Taş Çağı': 'Paleolithic'}
