"""ham/isik -> kaynak/isik/veri.json + isik/<yıl>.webp + il.png  (araclar/venv/bin/python araclar/isik.py)
Görüntüler dünya biriminde (z8 mercator pikseli) KUTU dikdörtgenini kaplar; bayt = asinh ölçeğinde parlaklık."""
from ortakveri import *
import numpy as np,csv
from PIL import Image
from scipy.ndimage import map_coordinates
Z=np.load(K/'ham/isik/viirs_yil.npz');T=Z['t'];M=Z['m'];P=K/'kaynak/isik/isik';P.mkdir(parents=True,exist_ok=True)
KUTU=[-10,60,4110,1990] # dünya x0,y0,x1,y1
def izgara(w):
    h=round(w*(KUTU[3]-KUTU[1])/(KUTU[2]-KUTU[0]));x=KUTU[0]+(np.arange(w)+.5)/w*(KUTU[2]-KUTU[0]);y=KUTU[1]+(np.arange(h)+.5)/h*(KUTU[3]-KUTU[1])
    lon=(x+37120)/65536*360-180;lat=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(y+24064)/65536))));return np.meshgrid(lon,lat)
def cek(a,t,w,sira=1):
    LO,LA=izgara(w);c=(LO-t[2])/t[0]-.5;r=(LA-t[5])/t[4]-.5;return map_coordinates(a,[r,c],order=sira,mode='constant',cval=0)
from scipy.ndimage import uniform_filter
EN=np.arcsinh(250/1.5);bayt=lambda r:np.clip(np.arcsinh(np.maximum(r,0)/1.5)/EN*255,0,255).astype('uint8')
t6=lambda t:[float(x) for x in np.asarray(t).ravel()[:6]]
top=0
for y in range(2013,2025):
    w=2600 if y==2024 else 1300
    a=np.nan_to_num(Z[str(y)].astype('float32'));a[a<.8]=0
    adim=(KUTU[2]-KUTU[0])/w/65536*360*240;a=uniform_filter(a,max(1,round(adim)));t=t6(T)
    f=P/f'{y}.webp';Image.fromarray(bayt(cek(a,t,w))).save(f,quality=62 if y!=2024 else 70,method=6);top+=f.stat().st_size
m=cek(M.astype('float32'),t6(T),2060,0).astype('uint8');from scipy.ndimage import distance_transform_edt;u,ix=distance_transform_edt(m==0,return_indices=True);m=np.where(u<=4,m[tuple(ix)],0).astype('uint8');Image.fromarray(m).save(P/'il.png',optimize=True);print('görüntü KB',top//1024,'il',(P/'il.png').stat().st_size//1024)
V=oku('isik','viirs_il.json');Y=json.loads((K/'kaynak/yas/veri.json').read_text())
yi=[str(y) for y in Y['yil']]
D={'yil':[2013,2024],'kutu':KUTU,'il':{}}
for k in IL:
    D['il'][k]={'v':[round(V[str(y)]['1'][k]) for y in range(2013,2025)],'n':[sum(Y['g'][str(k)][yi.index(str(y))]) for y in range(2013,2025)]}
N=[{'b':'Işık nasıl ölçüldü?','m':'Uydu, geceleri yerden göğe çıkan ışığı ölçer. 2013–2024 için her yılın nisan, mayıs, ağustos, eylül ve ekim aylarının ortanca parlaklığı alındı; yaz ortası ve kar mevsimi dışarıda bırakıldı. Çok sönük noktalar (1 birimin altı) gürültü sayılıp toplanmadı.','u':['https://registry.opendata.aws/wb-light-every-night/']},
{'b':'Işık zenginlik demek değildir','m':'Sera, fabrika, maden, havalimanı, otoyol ve petrol sahası da parlar. Seyrek nüfuslu illerde yol ve köy ışıkları az kişiye bölündüğü için kişi başına ışık yüksek çıkar. İstanbul’da ise çok insan aynı lambanın altında yaşar.'},
{'b':'LED’e geçiş','m':'Uydu mavi ışığı iyi görmez. Sokak lambaları LED’e çevrildiğinde yer aynı aydınlıkta kalsa da uydu daha az ışık ölçebilir. Yıldan yıla küçük oynamaları yorumlamayın.'},
{'b':'Kişi başına ışık','m':'İlin toplam ışığı aynı yılın nüfusuna bölündü, Türkiye ortalaması 100 sayıldı. Üst sıralar, hangi sönük ışıkların sayıldığına göre yer değiştiriyor: bütün ışıklar sayılırsa Tunceli ve Ardahan öne geçiyor. İstanbul bu hesapta da sonuncu; ancak yalnız parlak yerler (5 birimin üstü) sayılırsa Artvin, Trabzon ve Ordu onun altına iniyor.'},
{'b':'Başka hesapla karşılaştırma','m':'İl toplamları, yıllık uydu ürününü ayrıca toplayan Gece Atlası ile karşılaştırıldı: 2013–2024 arasında bakılan beş yılda iki hesabın uyumu 1 üzerinden 0,997 ile 0,999 arasında. Türkiye toplamındaki artış bizde %89, orada %97 çıkıyor.','u':['https://geceatlasi.com/']},
{'b':'Sınır ötesi','m':'Komşu ülkelerin ve Kıbrıs’ın ışıkları yönünüzü bulun diye sönük çizildi, hesaba katılmadı.'}]
Q=[['Dünya Bankası, NOAA ve Michigan Üniversitesi, Light Every Night','https://registry.opendata.aws/wb-light-every-night/','VIIRS aylık gece ışığı görüntüleri, 2013–2024; işleyen: Earth Observation Group, Colorado School of Mines'],
['TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi','https://data.tuik.gov.tr/','il nüfusu, 2013–2024'],['Gece Atlası','https://geceatlasi.com/','karşılaştırma için il toplamları, CC BY 4.0']]
yaz('isik',{**D,'notlar':notlar(N),'kaynaklar':Q})
# doğrulama ve bulgular
I=D['il'];TT=sum(i['v'][-1] for i in I.values());NN=sum(i['n'][-1] for i in I.values());kb={k:i['v'][-1]/i['n'][-1]/(TT/NN)*100 for k,i in I.items()}
o=sorted(kb,key=kb.get);print('kişi başı 100=TR',[(IL[k],round(kb[k])) for k in o[:5]],[(IL[k],round(kb[k])) for k in o[-6:]])
s=sorted(I,key=lambda k:-I[k]['v'][-1]);c=0
for j,k in enumerate(s,1):
    c+=I[k]['v'][-1]
    if c*2>=TT:print('ışığın yarısı',j,'il');break
print('İst pay',100*I[34]['v'][-1]/TT,'nüfus',100*I[34]['n'][-1]/NN,'TR artış',TT/sum(i['v'][0] for i in I.values()));g=sorted(I,key=lambda k:I[k]['v'][-1]/I[k]['v'][0]);print([(IL[k],round(I[k]['v'][-1]/I[k]['v'][0],2)) for k in g[:3]+g[-4:]])
L={r['il'].replace('Hakkâri','Hakkari'):r for r in csv.DictReader(open(K/'ham/isik/atlas/il-istatistikleri.csv',encoding='utf-8-sig'))}
x=np.array([kb[k] for k in I]);z=np.array([float(L[IL[k]]['toplam_2024'])/I[k]['n'][-1] for k in I]);print('kişi başı atlasla r',np.corrcoef(x,z)[0,1],'atlasta sonuncu',min(I,key=lambda k:float(L[IL[k]]['toplam_2024'])/I[k]['n'][-1]))
