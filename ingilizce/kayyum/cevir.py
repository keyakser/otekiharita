import re
# person names, district names; 'duzey' is matched by regex in kayyum.js and translated there
ATLA={'baskan','vekil','ilce','duzey'}
AY={'Ocak':'January','Şubat':'February','Mart':'March','Nisan':'April','Mayıs':'May','Haziran':'June','Temmuz':'July','Ağustos':'August','Eylül':'September','Ekim':'October','Kasım':'November','Aralık':'December'}
AYR='|'.join(AY)
PARTI={'Saadet Partisi':'the Felicity Party (Saadet)','Yeniden Refah Partisi':'the New Welfare Party','bağımsız aday':'an independent candidate'}
def tarih(t):
    if t=='Tarihi bilinmiyor':return 'date unknown'
    t=t.replace('yak. ','c. ')
    t=re.sub(r'(\d{1,2}) (%s) (\d{4})'%AYR,lambda m:f'{AY[m[2]]} {m[1]}, {m[3]}',t)
    return re.sub(r'(%s)'%AYR,lambda m:AY[m[1]],t)
def sure(t):
    L=[]
    for n,b in re.findall(r'(\d+) (yıl|ay|gün)',t):
        e={'yıl':'year','ay':'month','gün':'day'}[b];L.append(f'{n} {e}{"" if n=="1" else "s"}')
    return ' '.join(L)
def cumle(c):
    m=re.fullmatch(r'31 Mart (2019|2024) seçimini (.+?) kazandı( \(seçim sayfasında sandıkların tamamı açılmamış görünüyor\))?\.',c)
    if m:
        kim=PARTI.get(m[2],m[2]);kim=kim[0].upper()+kim[1:]
        return f'{kim} won the election of March 31, {m[1]}'+(' (the election page appears not to show all ballot boxes counted)' if m[3] else '')+'.'
    m=re.fullmatch(r'Eş başkan (.+) tutuklandı \((.+)\)\.',c)
    if m:return f'Co-mayor {m[1]} was jailed pending trial ({tarih(m[2])}).'
    m=re.fullmatch(r'Eş başkanlar tutuklandı \((.+)\)\.',c)
    if m:return f'The co-mayors were jailed pending trial ({tarih(m[1])}).'
    m=re.fullmatch(r'HDP’nin 2019 raporuna göre (.+?) ((?:\d+ (?:yıl|ay|gün) ?)+)hapis cezası aldı \(kesinleşme durumu kaynakta belirtilmiyor\)\.',c)
    if m:return f'According to the HDP’s 2019 report, {m[1].replace(" ve "," and ")} received a prison sentence of {sure(m[2])} (the source does not say whether it became final).'
    m=re.fullmatch(r'Kaynaklarda görevden alınan eş başkan olarak da geçen ad: (.+)\.',c)
    if m:return f'Sources also name {m[1]} as a removed co-mayor.'
    m=re.fullmatch(r'bianet listesi atama tarihini (.+) veriyor\.',c)
    if m:return f'The bianet list gives the appointment date as {tarih(m[1])}.'
    return None
CUMLE={}
EKSIK=[]
def cevir(alan,s):
    if alan=='ad':
        return s[:-len(' Büyükşehir')]+' Metropolitan' if s.endswith(' Büyükşehir') else s
    if alan=='atanan':
        if s=='vali yardımcısı':return 'deputy governor'
        m=re.fullmatch(r'kaymakam \((.+)\)',s)
        if m:return f'district governor ({m[1]})'
        return {'belediye meclis üyesi (MHP)':'member of the municipal council (MHP)','belediye başkan yardımcısı (AK Parti)':'deputy mayor (AK Parti)','belediye meclis üyesi':'member of the municipal council','belediye meclis üyesi (AK Parti)':'member of the municipal council (AK Parti)','kaymakam vekili':'acting district governor','meclisin seçtiği başkanvekili':'acting mayor elected by the council'}.get(s)
    if alan in('sonra','not'):
        L=re.split(r'(?<=[^ \d.]\.)(?<! [A-Z]\.)(?<!yak\.) (?=[A-ZÇĞİÖŞÜ“0-9b])',s);R=[]
        for c in L:
            r=cumle(c) or CUMLE.get(c)
            if r is None:EKSIK.append(c)
            R.append(r)
        return None if None in R else ' '.join(R)
    return None
import json,pathlib
p=pathlib.Path(__file__).with_name('cumle.json')
if p.is_file():CUMLE.update(json.loads(p.read_text()))
