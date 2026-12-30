"""Yüz yılın nüfusu: ham/nufus/nip_CinsiyeteGoreNufus.json + TÜİK SDMX tabloları -> kaynak/nufus/veri.json
yas.py, evlilik.py ve bebek.py buradaki yardımcıları (il adı, bölge kodu, eski il sınırları) kullanır."""
import json,csv,re,unicodedata
from collections import defaultdict
from ortakveri import K,IL,yaz
H=K/'ham/nufus';W='https://tr.wikipedia.org/wiki/'
def nn(s):
    s=s.replace('İ','i').replace('I','ı').lower().replace('ı','i');return re.sub('[^a-z]','',''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)))
IK={nn(n):k for k,n in IL.items()}
# nüfus portalındaki eski adlar: il adı değişmiş ya da kaldırılmış
ESKI={'bayazit':(4,'Bayazıt'),'elazigelaziz':(23,'Elaziz'),'icelicelvemersin':(33,'İçel'),'sanliurfaurfa':(63,'Urfa'),'cebelibereket':(80,'Cebelibereket')}
def ilno(ad):
    a=nn(ad);return IK.get(a) or ESKI.get(a,(None,))[0]
def tam(s):return int(s.replace('.','')) if s not in('','-') else None
def csvoku(yol):return list(csv.DictReader(open(yol,encoding='utf-8-sig')))
def nip(ad,yer='nufus'):return json.loads((K/'ham'/yer/f'nip_{ad}.json').read_text())
def bolgeler():
    """TR100 -> 34 … : 2025 nüfusu iki kaynakta da aynı olan il"""
    a={r['IKAMET_YERI']:int(r['OBS_VALUE']) for r in csvoku(H/'DF_ADNKS_T30.csv') if r['TIME_PERIOD']=='2025' and r['ADNKS_GOSTERGE']=='NUFUS'}
    b={tam(r[2]):ilno(r[1]) for r in nip('CinsiyeteGoreNufus')[1:] if r[0]=='2025'}
    m={k:b[v] for k,v in a.items() if v in b};assert len(m)==len(set(m.values()))==81;return m
# il olmadığı yıllarda merkezinin bağlı olduğu il: plaka -> [(ilk yıl, son yıl, bağlı olduğu il)]; kaynak Vikipedi il maddeleri
BAG={68:[(1933,1988,51)],80:[(1933,1995,1)],13:[(1929,1935,49)],49:[(1926,1928,13)],30:[(1933,1935,65)],53:[(1933,1935,8)],12:[(1927,1935,23)],62:[(1926,1935,23)],
 64:[(1923,1952,43)],2:[(1923,1953,44)],50:[(1923,1953,51)],54:[(1923,1953,41)],40:[(1954,1956,50)],69:[(1926,1988,29)],70:[(1923,1988,42)],71:[(1923,1988,6)],72:[(1923,1989,56)],73:[(1923,1989,56)],
 74:[(1923,1990,67)],75:[(1926,1991,36)],76:[(1923,1933,4),(1934,1991,36)],77:[(1923,1928,41),(1929,1994,34)],78:[(1923,1994,67)],79:[(1923,1994,27)],81:[(1923,1998,14)]}
# yeniden ya da ilk kez il olduğu yıl
OLDU={68:1989,80:1996,13:1935,49:1929,30:1936,53:1935,12:1935,62:1935,64:1953,2:1954,50:1954,54:1954,40:1957,69:1989,70:1989,71:1989,72:1990,73:1990,74:1991,75:1992,76:1992,77:1995,78:1995,79:1995,81:1999,31:1939}
# iki sayım arasında sınırı büyük ölçüde değişen iller: sayım yılı -> plakalar (o yılın sayısı bir öncekiyle karşılaştırılmaz)
SINIR={1935:[1,28,51,49,65,8,4,36,34,41],1940:[49,65,8,23],1955:[43,44,51,41,38,45],1960:[50],1990:[51,29,42,6,56,47,30],2000:[67,36,34,27,1,14,18]}
def bagli(k,y):
    for a,b,p in BAG.get(k,[]):
        if a<=y<=b:return p
def nufus():
    L=nip('CinsiyeteGoreNufus')[1:];Y=sorted({int(r[0]) for r in L});N={k:[None]*len(Y) for k in IL};eski=defaultdict(dict);T=[0]*len(Y);disari={}
    for r in L:
        y=int(r[0]);i=Y.index(y);v=tam(r[2]);T[i]+=v
        if not v:continue
        k=ilno(r[1])
        if k is None:disari[y]=[r[1],v];continue
        assert N[k][i] is None;N[k][i]=v
        a=nn(r[1])
        if a in ESKI:eski[y][k]=ESKI[a][1]
    # 2001-2006: TÜİK'in ADNKS'ye göre düzelttiği yıl ortası/sonu tahminleri (T30, NUFUS_TAHMINI); 2000 tahmini ayrı durur
    B=bolgeler();TH=defaultdict(dict)
    for r in csvoku(H/'DF_ADNKS_T30.csv'):
        if r['ADNKS_GOSTERGE']=='NUFUS_TAHMINI':TH[int(r['TIME_PERIOD'])]['TR' if r['IKAMET_YERI']=='_T' else B[r['IKAMET_YERI']]]=int(r['OBS_VALUE'])
    for y in TH:assert abs(sum(v for k,v in TH[y].items() if k!='TR')-TH[y]['TR'])<=60,(y,sum(v for k,v in TH[y].items() if k!='TR')-TH[y]['TR'])
    Y2=sorted(Y+list(range(2001,2007)));N={k:[TH[y][k] if 2000<y<2007 else N[k][Y.index(y)] for y in Y2] for k in N};T=[TH[y]['TR'] if 2000<y<2007 else T[Y.index(y)] for y in Y2]
    return Y2,N,T,eski,disari,TH[2000]
if __name__=='__main__':
    Y,N,T,eski,disari,T2000=nufus();B=bolgeler();eski[1935][8]='Çoruh'
    # denetim 1: ulusal dizi (TÜİK T26) ile iller toplamı
    U={r['TIME_PERIOD']:r for r in csvoku(H/'DF_ADNKS_T26.csv') if r['SEX']=='_T' and r['YERLESIM_YERI_TUR']=='_T' and r['ADNKS_GOSTERGE']=='NUFUS'}
    for y,t in zip(Y,T):
        if str(y) in U:assert int(U[str(y)]['OBS_VALUE'])==t,(y,t)
        else:print('ulusal tabloda yok:',y,t)
    # denetim 2: il olmayan yılda sayı yok, olanda var
    for k in N:
        for y,v in zip(Y,N[k]):
            b=bagli(k,y) or (k==31 and y<1939)
            assert bool(b)!=bool(v),(IL[k],y,v,b)
            if b and b is not True:assert N[b][Y.index(y)],(k,y,b)
    # denetim 3: 2007 sonrası, ikinci kaynak (SDMX T30)
    for r in csvoku(H/'DF_ADNKS_T30.csv'):
        if r['IKAMET_YERI'] in B and r['ADNKS_GOSTERGE']=='NUFUS':assert N[B[r['IKAMET_YERI']]][Y.index(int(r['TIME_PERIOD']))]==int(r['OBS_VALUE'])
    # sınırı sabit kaldığı dönemin başı ve bu dönemdeki zirve
    bas={};zirve={}
    for k in N:
        c=[y for y in SINIR if k in SINIR[y]]+[next(y for y,v in zip(Y,N[k]) if v)]+[min(y for y in Y if y>b) for a,b,_ in BAG.get(k,[])]
        bas[k]=max(c);D=[(T2000[k] if y==2000 else v,y) for y,v in zip(Y,N[k]) if v and y>=bas[k]];zirve[k]=max(D)[1]
    kir=defaultdict(dict)
    for r in csvoku(K/'ham/goc/t14.csv'):
        if r['SEX']=='_T' and int(r['TIME_PERIOD'])<=2012 and r['YERLESIM_YERI_TUR'] in'12_T':
            kir[r['IKAMET_YERI'],int(r['TIME_PERIOD'])][r['YERLESIM_YERI_TUR']]=int(r['OBS_VALUE'])
    for r in csvoku(H/'DF_ADNKS_T37.csv'):
        if r['SEX']=='_T':kir[r['IKAMET_YERI'],int(r['TIME_PERIOD'])][r['ADNKS_GOSTERGE'][:3]]=int(r['OBS_VALUE'])
    koy=defaultdict(dict)
    for (b,y),d in kir.items():
        k='TR' if b=='_T' else B[b]
        p=d.get('2',0)/d['_T'] if y<=2012 else d.get('KIR',0)/sum(d.values());koy[k][y]=round(p*100,1)
        t=d['_T'] if y<=2012 else sum(d.values());g=T[Y.index(y)] if k=='TR' else N[k][Y.index(y)];assert t==g,(k,y,t,g)
    kk=[[int(r['TIME_PERIOD']),round(float(r['OBS_VALUE']),1)] for r in csvoku(H/'DF_ADNKS_T26.csv') if r['SEX']=='_T' and r['YERLESIM_YERI_TUR']=='2' and r['ADNKS_GOSTERGE']=='NUFUS_ORAN' and int(r['TIME_PERIOD'])<=2012];kk.sort()
    nip_='https://nip.tuik.gov.tr/?value=CinsiyeteGoreNufus'
    not_=[{'b':'Sayılar nereden?','m':'1927–2000 arası genel nüfus sayımları, 2007’den sonrası Adrese Dayalı Nüfus Kayıt Sistemi. İki yöntem farklı: sayımda herkes bulunduğu yerde, kayıt sisteminde oturduğu adreste sayılır. Sayımı yapılan il o yılın ilidir. İllerin toplamı her sayımda Türkiye toplamını tutuyor.','u':[nip_]},
     {'b':'2000 sayımı fazla saydı','m':'2000 sayımı Türkiye’yi 67.803.927 kişi buldu. TÜİK kayıt sistemine geçtikten sonra 2000–2006 yıllarını yeniden hesapladı: 2000 için 64.729.501. Haritada 2000 yılında sayımın sonucu, 2001–2006’da bu tahminler var. 2001’deki değişim ile en kalabalık yıl hesabında 2000 için sayım değil tahmin kullanıldı.','u':['https://veriportali.tuik.gov.tr/']},
     {'b':'İl sınırları yıllar içinde değişti','m':'1927’de 62, 1935’te 57, 1957’den 1989’a kadar 67 il vardı; bugün 81. Sayılar her yılın kendi sınırına göredir, geriye doğru bölünmedi. Bir yer o yıl il değilse haritada bağlı olduğu ilin rengini alır ve kartında bu yazar. Sınırı büyük ölçüde değişen ilde o iki sayım arasındaki değişim hesaplanmaz. Tek tek ilçe ve köy aktarmaları ayrıca işaretlenmedi.','u':[W+'Türkiye%27nin_illeri']},
     {'b':'Bağlı olduğu il','m':'Yeni iller bazen birkaç ilden toplandı: Batman’a Siirt’ten ve Mardin’den, Şırnak’a Siirt’ten, Mardin’den ve Hakkâri’den, Bingöl’e Elazığ’dan ve Muş’tan ilçeler katıldı. Haritada yalnız il merkezinin ya da en büyük parçanın bağlı olduğu il gösterilir.','u':[W+'Batman_(il)',W+'Şırnak_(il)',W+'Bingöl_(il)']},
     {'b':'En kalabalık olduğu yıl','m':'Her il için, bugünkü sınırlarına en yakın hâlini aldığı sayımdan bu yana en yüksek nüfus alınır. Örneğin Siirt’te 1990 öncesi, Batman ve Şırnak’ı da kapsadığı için karşılaştırmaya girmez.','u':[nip_]},
     {'b':'Köyde yaşayanlar','m':'2007–2012 için belde ve köylerin payı verildi. 2012’de çıkan yasayla büyükşehir illerinde köyler mahalle sayıldığı için bu tanım sonraki yıllarda köylüyü göstermiyor. 2022’den sonrası TÜİK’in nüfus yoğunluğuna göre yaptığı kent-kır sınıflamasındaki kır nüfusudur. İki dönem birbiriyle karşılaştırılamaz; 2013–2021 bu yüzden boş.','u':['https://data.tuik.gov.tr/Kategori/GetKategori?p=nufus-ve-demografi-109']}]
    kay=[['TÜİK Nüfus İstatistikleri Portalı',nip_,'illerin nüfusu, genel nüfus sayımları 1927–2000 ve ADNKS 2007–2025'],['TÜİK Veri Portalı','https://veriportali.tuik.gov.tr/','ADNKS tabloları: il nüfusları, il/ilçe merkezi ve belde/köy nüfusu, kent-kır sınıflaması'],['Vikipedi, Türkiye’nin illeri',W+'Türkiye%27nin_illeri','hangi yerin ne zaman il olduğu, hangi ilden ayrıldığı (il maddeleriyle birlikte)']]
    yaz('nufus',{'yil':Y,'tr':T,'n':N,'t2000':T2000,'bag':BAG,'oldu':OLDU,'sinir':SINIR,'bas':bas,'zirve':zirve,'eski':eski,'disari':disari,'koy':koy,'kk':kk,'notlar':not_,'kaynaklar':kay})
    import collections;print('zirve yılları',sorted(collections.Counter(zirve.values()).items()))
    print([(IL[k],zirve[k],bas[k]) for k in zirve if zirve[k]<2007])
