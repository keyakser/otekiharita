"""ham/mahalle/topo_*.json + İstanbul mahalle verisi + ilçe verisi -> kaynak/mahalle/{veri,ist,ank,izm,ilce}.json"""
from ortakveri import *
import csv,statistics
def sadelestir(p,t):
    if len(p)<3:return p
    (x0,y0),(x1,y1)=p[0],p[-1];d=math.hypot(x1-x0,y1-y0);m=0;k=0
    for i in range(1,len(p)-1):
        x,y=p[i];u=abs((x1-x0)*(y0-y)-(x0-x)*(y1-y0))/d if d else math.hypot(x-x0,y-y0)
        if u>m:m,k=u,i
    return sadelestir(p[:k+1],t)[:-1]+sadelestir(p[k:],t) if m>t else [p[0],p[-1]]
def yay(Y,ters,t):
    o=[]
    for a,b,p in Y:
        p=sadelestir(p,t)
        q=[]
        for x,y in p:
            y=-y if ters else y
            if q and (x,y)==son:continue
            q+=[x,y] if not q else [x-son[0],y-son[1]];son=(x,y)
        if len(q)>2:o.append([a,b,q])
    return o
I=json.loads((K/'kaynak/istanbul/data/mahalle.json').read_text());ij={str(k):i for i,k in enumerate(I['kod'])}
AD={}
for c,g in(('ist','İstanbul'),('ank','Ankara'),('izm','İzmir')):
    T=oku('mahalle',f'topo_{c}.json');n=len(T['ad']);T['ilce']=['Eyüpsultan' if x=='Eyüp' else x for x in T['ilce']];ic=list(dict.fromkeys(T['ilce']))
    f=lambda i,k:T[k][i]
    D={'birim':5,'yay':yay(T['yay'],True,{'ist':3,'ank':4.6,'izm':6}[c]),'kom':T['kom'],'n':T['n25'],
     'v':{'cocuk':[round(100*T['c25'][i]/T['n25'][i],1) if T['n25'][i] and T['c25'][i] is not None and T['n25'][i]>=200 else None for i in range(n)],
      'yog':[round(T['n25'][i]/T['km2'][i]) if T['n25'][i] and T['km2'][i] else None for i in range(n)],
      'deg':[round(100*(T['n25'][i]/T['n15'][i]-1),1) if T['n25'][i] and T['n15'][i] and T['n15'][i]>=1000 else None for i in range(n)]}}
    if c=='ist':
        J=[ij[str(k)] for k in T['kod']];Y=I['yardim']['2025'];S=I['ses']
        assert sum(kimlik(T['ad'][i],set())==kimlik(I['ad'][j].replace(' Mahallesi',''),set()) for i,j in enumerate(J))>940
        D['v']={'yardim':[round(1000*Y[j]/T['n25'][i],1) if Y[j] is not None and T['n25'][i] and T['n25'][i]>=500 else None for i,j in enumerate(J)],'ses':[S[j] for j in J],**D['v']};D['hane']=[Y[j] for j in J]
    AD[c]=[T['ad'],[ic.index(x) for x in T['ilce']],ic]
    yaz('mahalle',D,c+'.json')
    for k,v in D['v'].items():
        P=[(abs(v[a]-v[b]),a,b,m) for a,b,m in T['kom'] if m>=150 and min(T['n25'][a] or 0,T['n25'][b] or 0)>=3000 and v[a] is not None and v[b] is not None]
        P.sort(reverse=True);print(c,k,len(P),'ortanca fark',round(statistics.median(p[0] for p in P),1),[(T['ad'][a],T['ilce'][a],v[a],T['ad'][b],T['ilce'][b],v[b],m) for _,a,b,m in P[:3]])
T=oku('mahalle','topo_ilce.json');L=json.loads((K/'kaynak/katlar/veri.json').read_text())['ilce']
yaz('mahalle',{'birim':59.4,'yay':yay(T['yay'],False,2.4),'kom':[[a,b,round(m*59.4)] for a,b,m in T['kom']],'n':[r[4] for r in L],'v':{'sege':[r[2] for r in L],'uni':[round(r[5],1) for r in L],'cocuk':[r[7] for r in L],'yasli':[r[8] for r in L],'yas':[r[9] for r in L]}},'ilce.json')
ILL=sorted(IL);AD['tr']=[[r[0] for r in L],[ILL.index(r[1]) for r in L],[IL[k] for k in ILL]]
N=[{'b':'Komşu ne demek?','m':'İki mahallenin sınırı en az 150 metre boyunca ortaksa ve ikisinde de en az 3.000 kişi yaşıyorsa komşu sayıldı. Aradaki sınır çoğu yerde bir sokak ya da cadde, bazı yerlerde dere, park, demiryolu veya otoyoldur. İlçelerde ortak sınır en az 1 kilometre.'},
{'b':'Yardım kartı verisi','m':'İstanbul Büyükşehir Belediyesinin 2025’te kart üzerinden sosyal yardım verdiği hane sayısı, 1.000 kişiye bölündü. Kaymakamlıkların, Bakanlığın ve ilçe belediyelerinin yardımları içinde yok. Yardım başvuruya bağlı: sayının düşük olması ihtiyaç olmadığını göstermez.','u':['https://data.ibb.gov.tr/dataset/mahallelere-gore-sosyal-yardim-alan-hane-sayisi']},
{'b':'Sosyoekonomik puan 2016’dan','m':'Puan, “Mahallem İstanbul” araştırmasının 100 üzerinden puanıdır; eğitim, iş, hane ve yaşam koşullarından hesaplandı. Yaklaşık on yıllık bir ölçüm. O günden beri yenilenen ya da büyüyen mahallelerde durum değişmiş olabilir.','u':['https://data.ibb.gov.tr/dataset/mahallem-istanbul-projesi-ses-sosyo-ekonomik-statu-skorlari']},
{'b':'Yurt, kışla, cezaevi','m':'Üniversite yurdu, kışla veya cezaevi olan mahallelerde çocuk payı ve nüfus artışı olağan dışı çıkar. Örnek: Ankara’da Çankaya’nın Üniversiteler mahallesi. Sayılar adreste kayıtlı kişileri gösterir.'},
{'b':'Mahalle sınırları','m':'Resmî ve açık bir mahalle sınırı dosyası yok. İstanbul’un 961 mahallesinin tümü, Ankara’da nüfusun %97,5’i, İzmir’de %98,3’ü eşleşti; kalanlar haritada boş. Nüfus değişimi, 2015’te 1.000’den az kişi yaşayan mahallelerde gösterilmiyor. Bölünen ya da birleşen mahallelerde değişim yanıltıcı olabilir.'},
{'b':'Ortalama, insan değildir','m':'Bir mahallenin sayısı orada yaşayan tek tek insanları anlatmaz. Aynı apartmanda bile gelirler birbirinden çok farklı olabilir. Harita iki yanın farkını gösterir, nedenini açıklamaz.'},
{'b':'81 ilde neden ilçe var?','m':'Mahalle düzeyinde yaşam koşulu verisi ülkenin tamamı için yayımlanmıyor. Üç büyük şehir dışında yan yana duran ilçeler karşılaştırıldı. Gelişmişlik sırası 2022’nin, öteki sayılar 2025’in.'}]
Q=[['TÜİK Merkezi Dağıtım Sistemi, Adrese Dayalı Nüfus Kayıt Sistemi','https://biruni.tuik.gov.tr/medas/?kn=95&locale=tr','mahalle nüfusu ve 18 yaş altı nüfus, 2015 ve 2025; ilçelerde yaş grupları, 2025'],
['İstanbul Büyükşehir Belediyesi Açık Veri Portalı','https://data.ibb.gov.tr/','mahallelere göre sosyal yardım alan hane sayısı, 2025; Mahallem İstanbul sosyoekonomik puanı, 2016'],
['TÜİK Merkezi Dağıtım Sistemi, Ulusal Eğitim İstatistikleri','https://biruni.tuik.gov.tr/medas/?kn=130&locale=tr','ilçelerde 25 yaş üstü nüfusun eğitimi, 2025'],
['Sanayi ve Teknoloji Bakanlığı, İlçe SEGE-2022','https://www.sanayi.gov.tr/assets/pdf/birimler/2022-ilce-sege.pdf','973 ilçenin gelişmişlik sırası'],
['OpenStreetMap katkıcıları','https://www.openstreetmap.org/copyright','mahalle sınırları, ODbL'],['İlçe sınırları: geoBoundaries','https://www.geoboundaries.org/','CC BY 4.0']]
yaz('mahalle',{'ad':AD,'plaka':ILL,'notlar':notlar(N),'kaynaklar':Q})
