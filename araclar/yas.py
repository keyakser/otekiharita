"""Kaç çocuk, kaç yaşlı?: ham/yas (TÜİK SDMX) + ham/nufus/nip_*.json -> kaynak/yas/veri.json"""
import collections
from ortakveri import K,IL,yaz
from nufus import nip,csvoku,ilno,tam,bolgeler,BAG,OLDU,SINIR,bagli,W
H=K/'ham/yas';B=bolgeler();f=lambda s:float(s.replace('.','').replace(',','.')) if s not in('','-') else None
def tablo(ad,kolon='REF_AREA',suz=lambda r:True):
    o=collections.defaultdict(dict)
    for r in csvoku(H/f'{ad}.csv'):
        if suz(r) and r['OBS_VALUE']:
            b=r[kolon];k='TR' if b in('TR','_T') else B[b];y=int(r['TIME_PERIOD']);assert y not in o[k],(ad,k,y);o[k][y]=float(r['OBS_VALUE'])
    return o
# --- geniş yaş grupları 1935-2025: [0-14, 15-64, 65+]
G=collections.defaultdict(dict)
for r in nip('YasBagimlilikOrani')[1:]:
    y=int(r[0]);k=ilno(r[1]);a=[tam(x) or 0 for x in r[3:6]];t=tam(r[2])
    if not t:continue
    bil=tam(r[14]) or 0;assert sum(a)+bil==t,(r[:7],bil);G[k][y]=a
Y=sorted({y for k in G for y in G[k]})
for k in IL:
    for y in Y:assert bool(bagli(k,y) or (k==31 and y<1939))!=(y in G[k]),(IL[k],y)
# denetim: 2007+ ikinci kaynak (T35), ulusal dizi (T27)
s=collections.Counter()
for r in csvoku(H/'DF_ADNKS_T35.csv'):
    k=r['IKAMET_YERI'];g={'Y_LT14':0,'Y15T64':1,'Y_GE65':2}.get(r['YAS_GRUBU'])
    if k in B and g is not None and float(r['OBS_VALUE'])>100:
        s[G[B[k]][int(r['TIME_PERIOD'])][g]==int(float(r['OBS_VALUE']))]+=1
print('T35 ile aynı/farklı',s)
TR={y:[sum(G[k][y][i] for k in G if y in G[k]) for i in range(3)] for y in Y}
for r in csvoku(K/'ham/nufus/DF_ADNKS_T27.csv'):
    g={'Y_LT14':0,'Y15T64':1,'Y_GE65':2}.get(r['YAS_GRUBU']);y=int(r['TIME_PERIOD'])
    if r['SEX']=='_T' and r['ADNKS_GOSTERGE']=='NUFUS' and g is not None and y in TR and TR[y][g]!=int(float(r['OBS_VALUE'])):print('ulusal fark',y,g,TR[y][g],r['OBS_VALUE'])
# --- ortanca yaş
O=collections.defaultdict(dict)
for r in nip('OrtancaYas')[1:]:
    if f(r[2]):O[ilno(r[1])][int(r[0])]=f(r[2])
T=tablo('DF_ADNKS_T23','IKAMET_YERI',lambda r:r['SEX']=='_T');n=0
for k in IL:
    for y,v in T[k].items():
        if abs(O[k][y]-v)>.06:n+=1
print('ortanca farkı',n)
for r in csvoku(K/'ham/nufus/DF_ADNKS_T28.csv'):
    if r['SEX']=='_T':O['TR'][int(r['TIME_PERIOD'])]=round(float(r['OBS_VALUE']),1)
# --- doğurganlık, doğum, ölüm
TD=tablo('DF_DOGUM_IL_TDH_C');td={k:{y:round(v,2) for y,v in d.items()} for k,d in TD.items()}
for r in csvoku(H/'DF_DOGUM_TEMEL_DOG_GOST_C.csv'):
    if r['INDICATOR']=='NG_TDH':
        y=int(r['TIME_PERIOD']);v=round(float(r['OBS_VALUE']),2);assert y not in td['TR'] or abs(td['TR'][y]-v)<.011,(y,td['TR'][y],v);td['TR'][y]=v
for r in nip('ToplamDoHizi'):
    a=TD[ilno(r[1])][int(r[0])]-f(r[2]);assert -.0501<=a<.1,r # portal tek haneye keserek yazıyor
DO=collections.defaultdict(dict);OL=collections.defaultdict(dict)
for L,o in((nip('CanliDogum'),DO),(nip('Olum')[1:],OL)):
    for r in L:o[ilno(r[1])][int(r[0])]=tam(r[2])
for o,t,g in((DO,'DF_DOGUM_KDH_C','NG_KDH'),(OL,'DF_OLUM_IL_KOH_C',None)):
    H1=tablo(t);R=collections.Counter()
    for y in range(2009,2026):
        o['TR'][y]=sum(o[k][y] for k in IL)
        for k in IL:
            # kaba hız = olay / yıl ortası nüfus
            a=sum(G[k][y]);b=sum(G[k][y-1]);h=o[k][y]/((a+b)/2)*1000;R[abs(h-H1[k][y])<.03]+=1
    print(t,'kaba hız denetimi',R)
eksi={y:[k for k in IL if DO[k][y]<OL[k][y]] for y in range(2009,2026)};print('ölümü doğumundan çok il',{y:len(v) for y,v in eksi.items()})
gec={}
for k in IL:
    c=[y for y in Y if y in G[k] and G[k][y][2]>G[k][y][0]]
    if c:
        i=min(c);assert all(G[k][y][2]>G[k][y][0] for y in Y if y>=i),k;gec[k]=i
print('yaşlısı çocuğundan çok',len(gec),sorted((v,IL[k]) for k,v in gec.items()))
P='https://nip.tuik.gov.tr/?value=';V='https://veriportali.tuik.gov.tr/'
not_=[{'b':'Çocuk ve yaşlı kim?','m':'Çocuk: 0–14 yaş. Yaşlı: 65 yaş ve üstü. Bu, TÜİK’in yaş bağımlılık tablolarındaki ayrımdır; yasada çocuk 18 yaşın altındaki herkestir. 1935–2000 nüfus sayımlarından, 2007’den sonrası Adrese Dayalı Nüfus Kayıt Sisteminden.','u':[P+'YasBagimlilikOrani']},
 {'b':'Kadın başına çocuk','m':'Toplam doğurganlık hızı: bir kadın, 15–49 yaşları boyunca o yılın doğum oranlarıyla karşılaşsa dünyaya getireceği ortalama çocuk sayısı. Göç olmasa nüfusun aynı kalması için bu sayının 2,1 olması gerektiği kabul edilir. İl düzeyinde 2009’dan, Türkiye için 2001’den beri var.','u':[P+'Dogum',V]},
 {'b':'Ölümler neden arttı?','m':'2020 ve 2021’de Covid-19 salgını, 2023’te 6 Şubat depremleri ölümleri yükseltti. Bu yıllarda bazı illerde ölümün doğumu geçmesi kalıcı bir eğilim göstermeyebilir. Ölüm, kişinin oturduğu ile yazılır.','u':[P+'Olum']},
 {'b':'Doğum eksi ölüm nüfusun değişimi değildir','m':'Bir ilin nüfusu göçle de artar ya da azalır. Ölümü doğumundan çok olan bir il, göç alıyorsa büyüyebilir.','u':[P+'NufusArtisHizi']},
 {'b':'Eski sınırlar','m':'2000 ve öncesinde sayılar o yılın il sınırlarına göredir. Henüz il olmayan yer, bağlı olduğu ilin rengini alır. 1940’ta il il yaş dağılımı portalda yok.','u':[W+'Türkiye%27nin_illeri']}]
kay=[['TÜİK Nüfus İstatistikleri Portalı, yaş bağımlılık oranı',P+'YasBagimlilikOrani','il il 0–14, 15–64 ve 65+ nüfus, 1935–2025'],['TÜİK Nüfus İstatistikleri Portalı, ortanca yaş',P+'OrtancaYas','il il ortanca yaş, 1985–2025'],['TÜİK Nüfus İstatistikleri Portalı, doğum',P+'Dogum','canlı doğum sayısı ve toplam doğurganlık hızı, 2009–2025'],['TÜİK Nüfus İstatistikleri Portalı, ölüm',P+'Olum','il il ölüm sayısı, 2009–2025'],['TÜİK Veri Portalı',V,'aynı göstergelerin ayrıntılı tabloları ve Türkiye geneli diziler']]
g={k:[G[k].get(y) for y in Y] for k in IL};g['TR']=[TR[y] for y in Y]
yaz('yas',{'yil':Y,'g':g,'o':O,'td':td,'do':DO,'ol':OL,'gec':gec,'bag':BAG,'oldu':OLDU,'notlar':not_,'kaynaklar':kay})
if __name__=='__main__':
    print({y:round(TR[y][2]/TR[y][0]*100,1) for y in Y});a=sorted(IL,key=lambda k:td[k][2025]);print([(IL[k],td[k][2025]) for k in a[:5]+a[-5:]],td['TR'])
    print([(IL[k],O[k][2025]) for k in sorted(IL,key=lambda k:O[k][2025])[::16]],DO['TR'],OL['TR'])
