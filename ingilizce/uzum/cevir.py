import re
ATLA={'ad','diger','ara','alt','sag','illerAd','ilce','id'}
AY=dict(zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split()))
T={'Menşe Adı':'Designation of Origin','Mahreç İşareti':'Geographical Indication'}
D=r'(\d{1,2}) (\w+) (\d{4})'
def tarih(g,a,y): return f'{AY[a]} {g}, {y}'
ZAMAN={'ağustos ortası-eylül başı':'from mid-August to early September','eylül başı-ortası':'in early to mid-September','eylül başı':'in early September','eylül ortası':'in mid-September','eylül sonu':'in late September','ağustos sonu':'in late August'}
RENK={'beyaz':'white','siyah':'black','kırmızı':'red','kırmızımsı beyaz':'reddish white','beyaz-kırmızı':'white-red'}
BICIM={'oval':'oval','elips':'elliptical','yuvarlak':'round','küt-kalın':'blunt and thick','uzun elips':'long elliptical'}
KUL={'sofrada yenir ve kurutulur':'eaten fresh and dried','pekmezi yapılır ve kurutulur':'made into pekmez (grape molasses) and dried','sofrada yenir':'eaten fresh','sofrada yenir ve pekmezi yapılır':'eaten fresh and made into pekmez (grape molasses)','pekmezi yapılır ve sofrada yenir':'made into pekmez (grape molasses) and eaten fresh'}
YAY={'İl bağlarında orta derecede yaygındır.':'It is moderately common in the province’s vineyards.','İl bağlarında yaygındır.':'It is common in the province’s vineyards.','Az rastlanan bir çeşittir.':'It is a rarely found variety.'}
M2019='Mardin Midyat’ta yetişen yerel üzüm; 2019-2020’de yapılan ve 28 çeşidi inceleyen araştırmada tanımlandı.'
MEK={'Tanesi yeşil sarı renkte, biçimi elips.':'Its berry is yellow-green and elliptical.',
'Adı siyah olduğu hâlde makaledeki çizelgede kabuk rengi yeşil-sarı yazıyor; olası bir dizgi hatası nedeniyle renk boş bırakıldı.':'Although its name means black, the table in the article gives the skin color as yellow-green; because of a possible typesetting error the color is left blank.',
'Tanesi pembe renkte, biçimi yuvarlak.':'Its berry is pink and round.','Tanesi siyah renkte, biçimi elips.':'Its berry is black and elliptical.',
'Tanesi yeşil sarı renkte, biçimi yuvarlak. Çiçeği dişidir; döllenmek için başka bir çeşide ihtiyaç duyar.':'Its berry is yellow-green and round. Its flower is female; it needs another variety for pollination.',
'Tanesi siyah renkte, biçimi elips. Çiçeği dişidir, salkımı çok sıktır.':'Its berry is black and elliptical. Its flower is female and the bunch is very tight.',
'Tanesi yeşil sarı renkte, biçimi silindirik.':'Its berry is yellow-green and cylindrical.','Tanesi yeşil sarı renkte, biçimi yuvarlak.':'Its berry is yellow-green and round.','Tanesi siyah renkte, biçimi yuvarlak.':'Its berry is black and round.',
'Tanesi yeşil sarı renkte, biçimi yuvarlak. İncelenen 28 çeşidin en uzun salkımlısıdır.':'Its berry is yellow-green and round. It has the longest bunch of the 28 varieties studied.',
'Tanesi koyu kırmızı mor renkte, biçimi elips. İncelenen 28 çeşidin en iri tanelisidir.':'Its berry is dark red-purple and elliptical. It has the largest berries of the 28 varieties studied.',
'Tanesi yeşil sarı renkte. Suda çözünen kuru maddesi yüzde 11,52 ile 28 çeşidin en düşüğü çıkmıştır.':'Its berry is yellow-green. Its soluble solids, 11.52 percent, were the lowest of the 28 varieties.',
'Tanesi yeşil sarı renkte.':'Its berry is yellow-green.','Tanesi koyu kırmızı mor renkte.':'Its berry is dark red-purple.'}
def cevir(alan,s):
    m=re.fullmatch(fr'(Menşe Adı|Mahreç İşareti), {D} tarihinde tescil edildi\. Tescil no (\d+)\.',s)
    if m: return f'{T[m[1]]}, registered on {tarih(*m.group(2,3,4))}. Registration no. {m[5]}.'
    m=re.fullmatch(fr'(Menşe Adı|Mahreç İşareti) için başvuru yapıldı \({D}\), henüz tescilli değil\.',s)
    if m: return f'Application filed for {T[m[1]]} ({tarih(*m.group(2,3,4))}); not yet registered.'
    m=re.fullmatch(fr'(.+?) için “(.+?)” adıyla {D}’[dt][ea] coğrafi işaret başvurusu yapıldı\. Başvuru sonuçlanmadığından ürün belgesi yayımlanmamış; henüz tescilli değildir\.(.*)',s)
    if m:
        ek=m[6].strip(); 
        if ek and ek!='Decanter dergisi Acıkara’yı kalın kabuklu, kırmızı şaraplık bir Antalya üzümü olarak anıyor.': return None
        yer=m[1].split(' ',1); yer=f'{yer[1]}, {yer[0]}' if len(yer)==2 else yer[0]
        r=f'A geographical indication application was filed for {yer} under the name “{" ".join(m[2].split())}” on {tarih(*m.group(3,4,5))}. The application is not yet concluded, so the product document has not been published; it is not registered yet.'
        return r+(' Decanter magazine mentions Acıkara as a thick-skinned red wine grape of Antalya.' if ek else '')
    m=re.fullmatch(fr'(\S+) için {D}’[dt][ea] coğrafi işaret başvurusu yapıldı\. Henüz tescil edilmedi, ürün belgesi de yayımlanmadı\.',s)
    if m: return f'A geographical indication application was filed for {m[1]} on {tarih(*m.group(2,3,4))}. It is not registered yet, and no product document has been published.'
    m=re.fullmatch(r'Şırnak bağlarının yerel üzümü\. Tanesi (.+?), (.+?) ve ortalama ([\d,]+) gramdır; (.+?) olgunlaşır, (.+?)\. (İl bağlarında orta derecede yaygındır\.|İl bağlarında yaygındır\.|Az rastlanan bir çeşittir\.)(.*)',s)
    if m:
        ek=m[7].strip()
        if ek and ek!='5 Kasım 2025’te “Şırnak Kıtılnefs Üzümü” adıyla coğrafi işaret başvurusu yapıldı.': return None
        r=f'A local grape of the Şırnak vineyards. Its berry is {RENK[m[1]]}, {BICIM[m[2]]} and weighs {m[3].replace(",",".")} grams on average; it ripens {ZAMAN[m[4]]} and is {KUL[m[5]]}. {YAY[m[6]]}'
        return r+(' On November 5, 2025 a geographical indication application was filed under the name “Şırnak Kıtılnefs Üzümü”.' if ek else '')
    if s.startswith(M2019):
        k=s[len(M2019):].strip()
        return 'A local grape grown in Midyat, Mardin; it was described in a 2019-2020 study of 28 varieties. '+MEK[k] if k in MEK else None
    return None
