import re
# ara/dg: arama ve oteki adlar ozgun; q,o,id,t,tur anahtar; alt yer adi
ATLA={'ara','dg','q','o','id','t','tur','alt','P','S','R','K','E','Y','B','G'}
S={'Kilisesi':'Church','Kilise':'Church','kilisesi':'church','kilise':'church','Kiliseleri':'Churches','Manastırı':'Monastery','manastırı':'monastery','Manastır':'Monastery',
'Sinagogu':'Synagogue','Sinagog':'Synagogue','Şapeli':'Chapel','Şapel':'Chapel','Camii':'Mosque','Cami':'Mosque','Mescidi':'Mosque','Katedrali':'Cathedral','Bazilikası':'Basilica','Bazilika':'Basilica','Bazilikal':'Basilical',
'Kalıntısı':'Ruin','Kalıntıları':'Ruins','Harabeleri':'Ruins','Kompleksi':'Complex','Yerleşimi':'Settlement','Alanı':'Site','Hastanesi':'Hospital','Türbesi':'Tomb','Türbe':'Tomb','Mezarlık':'Cemetery',
'Rum':'Greek','Ermeni':'Armenian','Ortodoks':'Orthodox','Katolik':'Catholic','Süryani':'Syriac','Protestan':'Protestant','Bulgar':'Bulgarian','Latin':'Latin','Keldani':'Chaldean','Alman':'German','Fransız':'French','İtalyan':'Italian','Rus':'Russian','Kadim':'Ancient','Bizans':'Byzantine','Gürcü':'Georgian','Anglikan':'Anglican','Yahudi':'Jewish','Cizvit':'Jesuit',
'Aziz':'Saint','Azize':'Saint','Kutsal':'Holy','Haç':'Cross','Peygamber':'Prophet','Başmelek':'Archangel','Havariler':'Apostles','Şehit':'Martyr','Kırk':'Forty',
'Köyü':'Village','Mahallesi':'Neighborhood','Mahalle':'Neighborhood','Mevkii':'locality','Mevki':'locality','Vadisi':'Valley','Vadi':'Valley','Adası':'Island','Dağı':'Mountain','Kalesi':'Castle','Antik':'Ancient','Kenti':'City','Arkeolojik':'Archaeological',
'Kaya':'Rock','Mağara':'Cave','Yeraltı':'Underground','Yapı':'Building','Tarihi':'Historic','Nolu':'No.','ve':'and','church':'church','kiliseler':'churches','kalıntısı':'ruin','Müzesi':'Museum','Havrası':'Synagogue','Mağarası':'Cave','mağaraları':'caves','Kayası':'Rock','Sunağı':'Altar','Tepesi':'Hill','Deresi':'Creek','Ayazması':'Holy Spring','Abidesi':'Monument','Beldesi':'Town','İncil':'Bible','Pentikostal':'Pentecostal','Derneği':'Association','Temsilciliği':'Office','Patriklik':'Patriarchal','Metropolitlik':'Metropolitan','Metropolithanesi':'Metropolitan’s Residence','Bahçesi':'Garden','Sarayı':'Palace','Apostolik':'Apostolic'}
TAM={'Lisieux\'lü Azize Tereza Kilisesi':'Church of Saint Thérèse of Lisieux','Lisieux’lü Azize Tereza Kilisesi':'Church of Saint Thérèse of Lisieux','Türbe Mevkii Kilisesi':'Church at Türbe Mevkii','Küçük Ayasofya Camii':'Little Ayasofya Mosque','Geç Roma':'Late Roman','Arpalı Köyü Kilise Camii Çan Kulesi':'Arpalı Village Church-Mosque Bell Tower','Ayazini Metropolisi\'ndeki kiliseler':'Churches in the Ayazini Metropolis','Ayazini Metropolisi’ndeki kiliseler':'Churches in the Ayazini Metropolis',
'Meryem’in Göğe Yükselişi Kilisesi':'Church of the Assumption of the Virgin Mary','İsa’nın Yükselişi Kilisesi':'Church of the Ascension','East Gymnasionu\'ndaki Bazilika':'Basilica in the East Gymnasium','Doğu Gymnasionu\'ndaki Bazilika':'Basilica in the East Gymnasium','Doğu Gymnasionu’ndaki Bazilika':'Basilica in the East Gymnasium','Aralık Kilisesi (Soğanlı Köyü)':'Aralık Church (Soğanlı Village)','Lisieux\'lü Aziz Tereza Kilisesi':'Church of Saint Thérèse of Lisieux','Lisieux’lü Aziz Tereza Kilisesi':'Church of Saint Thérèse of Lisieux','Hisardere Bazilika ve Nekropol Alanı':'Hisardere Basilica and Necropolis Site'}
def ad(y):
    if y in TAM:return TAM[y]
    y=y.replace('Geç Roma','Late Roman')
    y=y.replace('Meryem Ana','Virgin Mary').replace('Meryemana','Virgin Mary')
    y=re.sub(r'(\d+) No[’\']?lu',r'No. \1',y)
    y=re.sub(r'[^\W\d_]+',lambda m:S.get(m[0],m[0]),y)
    m=re.fullmatch(r'(.*?) locality (.*?)( \d)?',y)
    return f'{m[2]} at {m[1]}{m[3] or ""}' if m else y
def cevir(alan,y):
    if alan=='ad':return ad(y)
    if alan=='yil':
        def o(n):n=int(n);return f"{n}{'th' if 10<n%100<14 else {1:'st',2:'nd',3:'rd'}.get(n%10,'th')}"
        m=re.fullmatch(r'(\d+)(?:–(\d+))?\. yüzyıl',y)
        if m:return f'{o(m[1])}–{o(m[2])} centuries' if m[2] else f'{o(m[1])} century'
        m=re.fullmatch(r'(.*\d)’l[ea]r',y)
        if m:return m[1]+'s'
        return None
    if alan=='sayfa':return y.replace('s. ','pp. ' if ',' in y else 'p. ')
    return None
