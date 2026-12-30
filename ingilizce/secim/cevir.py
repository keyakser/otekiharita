import re
# 'd': district names
ATLA={'d'}
AY={'Ocak':'January','Şubat':'February','Mart':'March','Nisan':'April','Mayıs':'May','Haziran':'June','Temmuz':'July','Ağustos':'August','Eylül':'September','Ekim':'October','Kasım':'November','Aralık':'December'}
def sayi(x):return x.replace('.',',')
def yz(x):return x+'%'
def cumle(s):
    m=re.fullmatch(r'Kaynakta (.+) için yazılı oy ile yüzde birbirini tutmuyor; ikisi de kaynaktaki gibi bırakıldı\.',s)
    if m:return f'In the source, the vote count and percentage given for {m[1]} do not match; both are left as in the source.'
    m=re.fullmatch(r'Kaynakta yazılı yüzdelerin toplamı %([\d.,]+); en az birinde baskı hatası var\.',s)
    if m:return f'The percentages given in the source add up to {m[1].replace(",",".")}%; at least one of them has a printing error.'
    m=re.fullmatch(r'Oy kullanan sayısı iki kaynakta farklı: TÜİK tablosundaki sayı %([\d.,]+) katılım verir, YSK yayınındaki oran %([\d.,]+)\.',s)
    if m:return f'The number of voters differs between two sources: the figure in the TÜİK table gives a turnout of {m[1].replace(",",".")}%, while the rate in the publication of the Supreme Election Council (YSK) is {m[2].replace(",",".")}%.'
    m=re.fullmatch(r'Kaynakta parti oylarının toplamı \(([\d.]+)\) geçerli (?:oy sayısını|oyu) \(([\d.]+)\) tutmuyor\.',s)
    if m:return f'In the source, the party votes add up to {sayi(m[1])}, which does not match the number of valid votes ({sayi(m[2])}).'
    m=re.fullmatch(r'TÜİK kitabının tablosunda Evet ([\d.]+), Hayır ([\d.]+) yazılı ve toplamı geçerli oyu tutmuyor; ülke toplamıyla tutan değer kullanıldı\.',s)
    if m:return f'The table in the TÜİK book gives Yes {sayi(m[1])} and No {sayi(m[2])}, which do not add up to the valid votes; the value that matches the national total was used.'
    m=re.fullmatch(r'TÜİK tablosunda yazılı katılım oranı %([\d.,]+), aynı tablodaki sayılardan hesaplanan %([\d.,]+)\.',s)
    if m:return f'The turnout printed in the TÜİK table is {m[1].replace(",",".")}%; calculated from the figures in the same table it is {m[2].replace(",",".")}%.'
    m=re.fullmatch(r'(\w+) adayı ([\d.]+), en yüksek bağımsız aday ([\d.]+) oy aldı; “bağımsızlar” satırı (birden fazla|iki|dört) adayın toplamıdır\.',s)
    if m:return f'The {m[1]} candidate received {sayi(m[2])} votes and the leading independent candidate {sayi(m[3])}; the “independents” row is the total of {dict([("birden fazla","several"),("iki","two"),("dört","four")])[m[4]]} candidates.'
    m=re.fullmatch(r'“Bağımsızlar” satırı birden fazla adayın toplamıdır; başkanlığı (\w+) adayı kazandı\.',s)
    if m:return f'The “Independents” row is the total of several candidates; the {m[1]} candidate won the mayoralty.'
    return None
def cevir(alan,s):
    if alan=='il':
        r=cumle(s)
        if r:return r
        i=s.find(' Oy kullanan sayısı iki kaynakta')
        if i>0:
            a,b=cumle(s[:i]),cumle(s[i+1:])
            if a and b:return a+' '+b
    m=re.fullmatch(r'(\d{1,2}) (%s) (\d{4})'%'|'.join(AY),s)
    if m:return f'{AY[m[2]]} {m[1]}, {m[3]}'
    if alan=='kurulus':
        m=re.fullmatch(r'(\w+) bu tarihe kadar (\w+) içindeydi; daha eski seçimlerde oyları orada sayıldı\.',s)
        if m:return f'Until this date {m[1]} was part of {m[2]}; in earlier elections its votes were counted there.'
        if re.fullmatch(r'\w+',s):return s
    m=re.fullmatch(r'(\d{4}) (milletvekili genel seçimi)',s)
    if m:return f'{m[1]} general election'
    m=re.fullmatch(r'(Haziran|Kasım) (\d{4}) milletvekili genel seçimi',s)
    if m:return f'{AY[m[1]]} {m[2]} general election'
    m=re.fullmatch(r'(\d{4}) yerel seçimleri \(belediye başkanlığı\)',s)
    if m:return f'{m[1]} local elections (mayors)'
    m=re.fullmatch(r'(\d{4}) il genel meclisi seçimi',s)
    if m:return f'{m[1]} provincial council election'
    return None
