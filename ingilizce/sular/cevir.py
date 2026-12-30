import re
# kişi, köy, baraj adları ve JS'de gösterirken çevrilen anahtarlar
ATLA={'ad','eski','ilce','baraj','akarsu','tur','olcu','yil_tur','id'}
AD={'Yukarı ve Aşağı Zilek':'Upper and Lower Zilek','Sungur Bey ve Çelebi Ali camilerinin ilk yeri':'Original site of the Sungur Bey and Çelebi Ali mosques',
'Halfeti Ulu Camii':'Halfeti Grand Mosque','Apamea (Fırat)':'Apamea (Euphrates)','Zeynel Bey Türbesi’nin ilk yeri':'Original site of the Zeynel Bey Tomb',
'Hasankeyf eski köprüsünün ayakları':'Piers of the old Hasankeyf bridge','Salat Cami Yanı':'Beside Salat Mosque','Hz. Elyesa türbesinin ilk yeri':'Original site of the tomb of the prophet Elisha',
'Caferiye (Lala Kasım) Medresesi':'Caferiye (Lala Kasım) Madrasa','Deran Hamamı':'Deran Bathhouse','Solhan’daki eski demir yolu istasyonları':'Old railway stations in Solhan',
'Kavkasidzeler Kalesi’nin aşağısındaki yapılar':'Buildings below Kavkasidzeler Castle','Urzuma Asma Köprüsü':'Urzuma Suspension Bridge','Fıstıklı’daki tarihî köprü':'Historic bridge in Fıstıklı',
'Karşıköy merkez mahallesi':'Central neighborhood of Karşıköy','Köprüköy’deki tarihî köprü':'Historic bridge in Köprüköy','Bayramhacı eski köyü':'Old village of Bayramhacı',
'Koyunağılı arazisi':'Koyunağılı farmland','Keler arazisi':'Keler farmland','Güzelce Kemeri':'Güzelce Aqueduct','Dumanlı kaynağı':'Dumanlı spring','Augusta (Kilikya)':'Augusta (Cilicia)',
'Hicaz Demiryolu’nun Tahtaköprü kesimi':'Tahtaköprü section of the Hejaz Railway','Altınapa Hanı':'Altınapa Caravanserai','Esenli eski köyü':'Old village of Esenli',
'Aşağıçat (eski Çat)':'Aşağıçat (old Çat)','Ağın Deresi':'Ağın Stream','Arapkir Çayı':'Arapkir Stream','Aşağı Şeyhhacı Tepesi':'Aşağı Şeyhhacı hill','Ataf Harabesi':'Ataf ruins',
'Çiftlik Yamaçları':'Çiftlik slopes','Haroğlu Tarlası':'Haroğlu field','Karataş Kaya Sığınağı':'Karataş rock shelter','Kemaksı Mevkii / Maşatlık':'Kemaksı site / Maşatlık',
'Sokulu Tarla':'Sokulu field','Aşağı Hamili Harabesi':'Aşağı Hamili ruins','Kırmızı - Acıdere Sırtları':'Kırmızı - Acıdere ridges','Şehremuz ve Çevresi':'Şehremuz and surroundings',
'Çavi Tarlası':'Çavi field','Hasimerte Bağları':'Hasimerte vineyards','Büyük Höyük':'Büyük Höyük','Adsız (Merkez / Ahur)':'Unnamed (Merkez / Ahur)','Eski Mamareş (Torsuuşağı)':'Old Mamareş (Torsuuşağı)'}
SON=[(' mezrası',' hamlet'),(' Höyük Tepe',' Mound'),(' Höyüğü',' Mound'),(' Höyük',' Mound'),(' Kalesi',' Castle'),(' Köprüsü (eski)',' Bridge (old)'),(' Köprüsü',' Bridge'),(' Mahallesi (Sakalar)',' neighborhood (Sakalar)'),(' Mahallesi',' neighborhood'),(' Kilisesi',' Church'),(' Mevkii',' site'),(' Harabesi',' ruins'),(' Sırtı',' ridge'),(' Öreni',' ruins')]
def ad(s):
    if s in AD: return AD[s]
    m=re.fullmatch(r'Yerleşme No: (\S+)',s)
    if m: return f'Site no. {m[1]}'
    if s.startswith('Adsız ('): return 'Unnamed '+s[6:]
    r=s
    for a,b in SON:
        if a in r: r=r.replace(a,b);break
    if r.startswith('Eski '): r='Old '+r[5:]
    return r if r!=s else None
NEHIR={'Fırat':'Euphrates','Dicle':'Tigris'}
def akarsu(s):
    s=NEHIR.get(s,s)
    s=s.replace('(Dicle)','(Tigris)').replace('(Dragon)','(Dragon)')
    return re.sub(r' (Çayı|Deresi|Suyu)\b',' Stream',s)
def yas(s): return s
DONEM={'İlk Tunç Çağı':'Early Bronze Age','Kalkolitik Çağ':'Chalcolithic','Demir Çağı':'Iron Age','Paleolitik Çağ':'Paleolithic','Neolitik Çağ':'Neolithic'}
TIP={'Höyük':'Mound','Düz yerleşme':'Flat settlement','Konaklama / işlik yeri':'Camp / workshop site','Kaya sığınağı':'Rock shelter','Mezarlık alanı':'Cemetery','Dağınık buluntu yeri':'Scatter of finds',
'Tepe üstü yerleşme':'Hilltop settlement','Düz yerleşme ve kale':'Flat settlement and castle','Tekil buluntu yeri':'Isolated find spot'}
LAKE={'baraj':'the dam lake','Keban Barajı':'the Keban Dam lake','Karakaya Barajı':'the Karakaya Dam lake','Atatürk Barajı':'the Atatürk Dam lake'}
def tay(s):
    m=re.fullmatch(r'(.+?)\. TAY Projesi (kaydına göre (.+?) gölü altında kaldı|kaydında tahribat nedeni olarak baraj yazıyor; ne ölçüde su altında kaldığı belirtilmemiş)\.',s)
    if not m: return None
    h=m[1];p=re.fullmatch(r'(.+?) \((.+)\)',h)
    def don(x):
        L=x.split(', ')
        return ', '.join(DONEM[d] for d in L) if all(d in DONEM for d in L) else None
    if p and p[1] in TIP and don(p[2]): bas=f'{TIP[p[1]]} ({don(p[2])})'
    elif don(h): bas=don(h)
    elif h in TIP: bas=TIP[h]
    else: return None
    if m[3]:
        if m[3] not in LAKE: return None
        return f'{bas}. According to the TAY Project record, it was submerged by {LAKE[m[3]]}.'
    return f'{bas}. The TAY Project record lists the dam as the cause of damage; it does not say how much was submerged.'
def cevir(alan,s):
    if alan=='ad': return ad(s)
    if alan=='eski':
        return ad(s) if re.search(r'(Köprü|Höyüğü)',s) else None
    if alan=='ilce':
        if s=='Merkez': return 'Central district'
        m=re.fullmatch(r'(.+) [Mm]erkez',s)
        return f'{m[1]} (central district)' if m else None
    if alan=='akarsu': return akarsu(s)
    if alan=='bilgi': return tay(s)
    if alan=='konum_not':
        m=re.fullmatch(r'Nokta köyün bugünkü yerine ait; göl kıyısına uzaklığı yaklaşık (\d+),(\d) km\.',s)
        if m: return f'The point is at the village\'s present location, about {m[1]}.{m[2]} km from the lake shore.'
    if alan=='nufus':
        for rx,f in [(r'(\d+) hane, yaklaşık (\d+) kişi','{} households, about {} people'),(r'(\d+) hane, (\d+) kişi','{} households, {} people'),(r'yaklaşık (\d+) aile','about {} families'),(r'(\d+) aile, yaklaşık (\d+) kişi','{} families, about {} people'),(r'(\d+) aile','{} families'),(r'yaklaşık (\d+) hane','about {} households'),(r'(\d+) hane','{} households'),(r'(\d+) kişi \(1985\)','{} people (1985)'),(r'yaklaşık (\d+) ev','about {} houses'),(r'(\d+) ev','{} houses')]:
            m=re.fullmatch(rx,s)
            if m: return f.format(*m.groups())
    if alan=='yeni':
        m=re.fullmatch(r'Bugünkü (.+) ilçe merkezi',s)
        if m: return f'Present-day {m[1]} district center'
        m=re.fullmatch(r'Bugünkü (.+)',s)
        if m: return f'Present-day {m[1]}'
        m=re.fullmatch(r'Yeni yerleşim alanı \((\d+) parsel\)',s)
        if m: return f'New settlement area ({m[1]} plots)'
    return None
