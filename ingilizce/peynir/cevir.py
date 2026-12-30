import re
ATLA={'ad','diger','ara','alt','sag','illerAd','id'}
AY={a:b for a,b in zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split())}
T={'Menşe Adı':'Designation of Origin','Mahreç İşareti':'Geographical Indication'}
def tarih(s):
    g,a,y=s.split(); return f'{AY[a]} {g}, {y}'
def cevir(alan,s):
    m=re.fullmatch(r'(Menşe Adı|Mahreç İşareti), (\d+ \w+ \d{4}) tarihinde tescil edildi\. Tescil no (\d+)\.',s)
    if m: return f'{T[m[1]]}, registered on {tarih(m[2])}. Registration no. {m[3]}.'
    m=re.fullmatch(r'(Menşe Adı|Mahreç İşareti) için başvuru yapıldı \((\d+ \w+ \d{4})\), henüz tescilli değil\.',s)
    if m: return f'Application filed for {T[m[1]]} ({tarih(m[2])}); not yet registered.'
    return None
