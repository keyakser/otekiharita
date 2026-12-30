import re
ATLA={'bil','id','dunya'}
AD={'İstanbul Boğazı':'Bosphorus','Çanakkale Boğazı':'Dardanelles','Çanakkale Boğazı (Kilitbahir)':'Dardanelles (Kilitbahir)','Aras Kuş Araştırma İstasyonu':'Aras Bird Research Station',
'Artvin kıyıları':'Artvin coast','Rize kıyıları':'Rize coast','Trabzon kıyıları':'Trabzon coast','Sinop kıyıları':'Sinop coast','Zonguldak kıyıları':'Zonguldak coast','Riva ve Şile kıyıları':'Riva and Şile coasts','Kozlu sahili':'Kozlu shore',
'Gediz Deltası':'Gediz Delta','Milas Havaalanı çevresi':'Around Milas Airport','Van Gölü Güneyi':'South of Lake Van','Manyas Gölü':'Lake Manyas','Tuz Gölü':'Lake Tuz','Ereğli Limanı':'Ereğli Harbor',
'Güvercinlik ve Mumcular Barajı':'Güvercinlik and Mumcular Dams','Seyhan Baraj Gölü':'Seyhan Dam lake','Kamil Abduş Gölü (Tuzla)':'Lake Kamil Abduş (Tuzla)','Bayburt Barajı (Kars)':'Bayburt Dam (Kars)',
'Soğuksu Millî Parkı':'Soğuksu National Park','Termessos (Güllük Dağı)':'Termessos (Mount Güllük)','Ağrı Dağı':'Mount Ağrı (Ararat)','Prens Adaları':'Princes’ Islands','Büyük Çamlıca Tepesi':'Büyük Çamlıca Hill','Büyük Çamlıca':'Büyük Çamlıca','Keskin Viraj (Sarıyer)':'Keskin Viraj (Sarıyer)',
'Birecik kelaynak istasyonu':'Birecik bald ibis station','Eskikaraağaç leylek köyü':'Eskikaraağaç stork village','Doğu Karadeniz':'Eastern Black Sea','Sarımazı ve Belen':'Sarımazı and Belen','Aras Vadisi':'Aras Valley','Karadeniz’in ortası':'Middle of the Black Sea',
'Geniş cephe':'Broad front','Kuzeyden kışa inenler':'Winter visitors from the north','Yaylalardan kıyıya':'From the highlands to the coast','Kelaynağın kaybolan yolu':'The lost route of the bald ibis','Boğaz’ın yelkovanları':'The shearwaters of the Bosphorus'}
SON=[(' Gölü','Lake {}'),(' Göleti','{} Pond'),(' Barajı (Çınar)','{} Dam (Çınar)'),(' Barajı','{} Dam'),(' Sazlıkları','{} Marshes'),(' Sazlığı','{} Marsh'),(' Deltası','{} Delta'),(' Körfezi','Gulf of {}'),(' Lagünü','{} Lagoon'),(' Lagünleri','{} Lagoons'),(' Kalderası','{} Caldera'),(' Obruğu','{} Sinkhole'),(' Dağları','{} Mountains'),(' Dağı','Mount {}'),(' Ovası','{} Plain'),(' Yarımadası','{} Peninsula'),(' Adası','{} Island'),(' Adaları','{} Islands'),(' Geçidi','{} Pass')]
def ad(s):
    if s in AD: return AD[s]
    for a,f in SON:
        if s.endswith(a): return f.format(s[:-len(a)])
    return s if re.fullmatch(r'[A-ZÇĞİÖŞÜ][\wçğıöşüâ]+( \(Boğaziçi\))?|Milas Tuzla \(Boğaziçi\)|Ayvalık Tuzla',s) else None
AY={'ilkbahar':'spring','sonbahar':'fall','eylül':'September'}
def cevir(alan,s):
    if alan=='ad': return ad(s)
    if alan=='sayim':
        m=re.fullmatch(r'(ilkbahar|sonbahar|eylül) (\d{4})',s)
        if m: return f'{AY[m[1]]} {m[2]}'
        if s=='Tuz Gölü (yavru)': return 'Lake Tuz (chicks)'
        if s=='Türkiye, kış': return 'Turkey, winter'
        return ad(s)
    if alan=='izkaynak': return s.replace(' ve ark.',' et al.')
    return None
