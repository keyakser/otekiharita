import re
ATLA={'alt','en','sag'}
import json
from pathlib import Path
C=json.loads((Path(__file__).parent/'cumleler.json').read_text())
AY=dict(zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split()))
A='|'.join(AY)
def tarih(s):
    m=re.fullmatch(rf'(\d{{1,2}}) ({A}) (\d{{4}})',s)
    if m:return f'{AY[m[2]]} {m[1]}, {m[3]}'
    m=re.fullmatch(rf'({A}) (\d{{4}})',s)
    if m:return f'{AY[m[1]]} {m[2]}'
    if re.fullmatch(r'\d{4}',s):return s
    m=re.fullmatch(rf'({A}) – ({A}) (\d{{4}})',s)
    if m:return f'{AY[m[1]]} – {AY[m[2]]} {m[3]}'
    m=re.fullmatch(r'(.+?) – (.+)',s)
    if m:
        a,b=tarih(m[1]),tarih(m[2])
        if a and b:return f'{a} – {b}'
def tur(t):
    t=t.replace('c tipi','C tipi').replace('e tipi','E tipi').replace('a3 tipi','A3 tipi')
    X={'açık':'open prison','kapalı':'closed prison','kadın açık':"open women’s prison",'kadın kapalı':"closed women’s prison",'kapalı ve açık':'closed and open prison','açık (bağlı)':'open prison (attached unit)','yüksek güvenlikli kapalı':'high-security closed prison','çocuk eğitimevi':'juvenile education home','çocuk ve gençlik kapalı':'closed prison for children and young people','çocuk kapalı':'closed prison for children','“BTOİC” kısaltmasıyla anılan':'prison listed under the abbreviation “BTOİC”','“BTOKC” kısaltmasıyla anılan':'prison listed under the abbreviation “BTOKC”'}
    if t in X:return X[t]
    m=re.fullmatch(r'(\w+) tipi kapalı',t)
    if m:return f'type {m[1]} closed prison'
    m=re.fullmatch(r'(\w+) tipi kapalı ve açık',t)
    if m:return f'type {m[1]} closed and open prison'
    m=re.fullmatch(r'(\w+) tipi yüksek güvenlikli( kapalı)?',t)
    if m:return f'type {m[1]} high-security prison'
    m=re.fullmatch(r'(\w+) tipi açık',t)
    if m:return f'type {m[1]} open prison'
    m=re.fullmatch(r'(.+) açık',t)
    if m and tur(m[1]+' açık') if False else False:pass
    if t=='çocuk ve gençlik':return 'prison for children and young people'
def cap(s):return s[0].upper()+s[1:]
def cumle(s):
    if s in C:return C[s]
    for q,e in((r'Bakanlığın Aralık 2026 listesinde açık.','Listed as open in the Ministry’s December 2026 list.'),(r'Kaynak, Adalet Bakanlığının o yılki faaliyet raporu.','The source is the Justice Ministry’s annual report for that year.'),('Haritadaki nokta ilçe merkezidir.','The point on the map is the district center.'),('Haritadaki nokta yaklaşıktır.','The point on the map is approximate.'),('Haritadaki nokta kent merkezidir.','The point on the map is the city center.')):
        if s==q:return e
    m=re.fullmatch(r'Resmî kaynaklara göre açılışı (\d{4}), kapasitesi ([\d.]+) kişi\.',s)
    if m:return f'According to official sources, it opened in {m[1]} and holds {m[2].replace(".",",")} people.'
    m=re.fullmatch(r'Resmî kaynaklara göre açılışı (\d{4})\.',s)
    if m:return f'According to official sources, it opened in {m[1]}.'
    m=re.fullmatch(r'Resmî kaynaklara göre kapasitesi ([\d.]+) kişi\.',s)
    if m:return f'According to official sources, its capacity is {m[1].replace(".",",")}.'
    m=re.fullmatch(r'(?:(.+?) ilçesinde \((.+?)\)|(.+?) merkez ilçede) (.+?)(?: ceza infaz kurumu| cezaevi)?\.',s)
    if m:
        k=tur(m[4]) or ({'eğitimevi':'juvenile education home','çocuk eğitimevi':'juvenile education home'}.get(m[4]))
        if k:return f'{cap(k)} in {m[1]} district, {m[2]}.' if m[1] else f'{cap(k)} in the central district of {m[3]}.'
    m=re.fullmatch(r'(?:(.+?) ilçesindeki \((.+?)\)|(.+?) merkezdeki) (.+?)(?: ceza infaz kurumu|,)? (?:(\d{4}) yılında|(\d{1,2} (?:'+A+r') \d{4}) tarihinde) kapatıldı(?:; kapasitesi ([\d.]+) kişiydi)?\.',s)
    if m:
        t=m[4]
        k='prison' if t=='' else tur(t)
        yer=f'in {m[1]} district, {m[2]},' if m[1] else f'in central {m[3]}'
        if k:
            when=f'in {m[5]}' if m[5] else f'on {tarih(m[6])},'
            end=f'; its capacity was {m[7].replace(".",",")}.' if m[7] else '.'
            r=f'The {k} {yer} was closed {when}'.rstrip(',')
            return r+end
    m=re.fullmatch(r'(?:(.+?) ilçesindeki \((.+?)\)|(.+?) merkezdeki) (\w+ tipi) kapalı bölüm (\d{1,2} \S+ \d{4}) tarihinde kapatıldı; kurum açık ceza infaz kurumuna dönüştürülerek çalışmayı sürdürüyor\.',s)
    if m:
        yer=f'in {m[1]} district, {m[2]},' if m[1] else f'in central {m[3]}'
        return f'The type {m[4].split()[0]} closed section {yer} was closed on {tarih(m[5])}; the institution continues to operate as an open prison.'
    m=re.fullmatch(r'Kapanan bölümün kapasitesi ([\d.]+) kişiydi\.',s)
    if m:return f'The capacity of the closed section was {m[1]}.'
    m=re.fullmatch(r'Aynı adı taşıyan başka ilçe de var; (.+) olduğu tablodaki sıraya bakılarak varsayıldı\.',s)
    if m:return f'Another district has the same name; {m[1]} was assumed from its position in the table.'
    m=re.fullmatch(r'Açık bölümünün kapasitesi ([\d.]+)\.',s)
    if m:return f'The capacity of its open section is {m[1].replace(".",",")}.'
def bol(x):return re.split(r'(?<=[.!?])(?<!II\.)\s+(?=[A-ZÇĞİÖŞÜ0-9“])',x)
def ad(s):
    m=re.fullmatch(r'(.+?) (?:Cezaevi|Cezaevleri)',s)
    for q,e in((r'(.+) Kadın Açık Cezaevi',r'\1 Women’s Open Prison'),(r'(.+) Kadın Kapalı Cezaevi',r'\1 Women’s Closed Prison'),(r'(.+) Çocuk ve Gençlik Kapalı Cezaevi',r'\1 Closed Prison for Children and Youth'),(r'(.+) Çocuk Kapalı Cezaevi',r'\1 Closed Prison for Children'),(r'(.+) Yüksek Güvenlikli Kapalı Cezaevi',r'\1 High-Security Closed Prison'),(r'(.+) Yüksek Güvenlikli Cezaevi',r'\1 High-Security Prison'),(r'(.+) Tipi Yüksek Güvenlikli',None),(r'(.+) Kapalı ve Açık Cezaevi',r'\1 Closed and Open Prison'),(r'(.+) Kapalı ?/ ?Açık Cezaevi',r'\1 Closed and Open Prison'),(r'(.+) Açık \(bağlı\) Cezaevi',r'\1 Open Prison (attached unit)'),(r'(.+) Açık Cezaevi \( S Tipi \)',r'\1 Open Prison (type S)'),(r'(.+) Kapalı Cezaevi',r'\1 Closed Prison'),(r'(.+) Açık Cezaevi',r'\1 Open Prison'),(r'(.+) Çocuk Eğitimevi',r'\1 Juvenile Education Home'),(r'(.+) Cezaevi',r'\1 Prison')):
        if e and re.fullmatch(q,s):
            r=re.sub(q,e,s)
            r=re.sub(r'\b(\w+) Tipi \(5 No’lu\)',r'Type \1 (No. 5)',r)
            r=re.sub(r'\b(\w+) Tipi\b',r'Type \1',r)
            r=re.sub(r'(\d+) Nolu\b',r'No. \1',r).replace('Kampüs','Campus').replace(' Askerî',' Military').replace('(5 No’lu)','(No. 5)')
            return re.sub(r'(?<!Type) T Closed',' Type T Closed',r)
def cevir(alan,s):
    if alan=='ad':
        return C.get(s) or ad(s)
    t=tarih(s)
    if t and alan in('kg','gun'):return t
    if s in C:return C[s]
    if alan in('tur','alt2'):
        m=re.fullmatch(r'Kapanış (\d{4})',s)
        if m:return f'Closed {m[1]}'
    if alan=='metin':
        L=[cumle(x) for x in bol(s)]
        if all(L):return ' '.join(L)
    if alan=='tur' and re.fullmatch(r'[A-Z0-9]{1,3}',s):return s
    return None
