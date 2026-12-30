"""Kuruyan göller: ham/goller/cikti/*.json (uydudan ölçülen alan ve sınırlar) + ham/goller/bilgi/sonuc.json -> kaynak/goller/{veri.json,gol/*.json}
Önce: ham/goller/{uydu,bicim}.py"""
import json,statistics as st,sys
from ortakveri import K,IL,oku,yaz,kimlik,temiz,adres,notlar,yer,coz,icinde,dunya
C=K/'ham/goller/cikti';BP=K/'ham/goller/bilgi/sonuc.json';BI=json.loads(BP.read_text()) if BP.exists() else {'gol':[],'kayip':[],'notlar':[],'kaynaklar':[]}
BG=BI['gol'];B=BG if isinstance(BG,dict) else {g['ad']:g for g in BG};IG=coz('iller.json')
(K/'kaynak/goller/gol').mkdir(parents=True,exist_ok=True);var=set();N=[];top=0
def g1(d,s):
    AYL='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split();y,a,g=d.split('-');return f'{int(g)} {AYL[int(a)-1]}'
for f in sorted(C.glob('*.json')):
    d=json.loads(f.read_text());R=d['R'];b=B.get(d['ad'],{});x,y=dunya(d['lo'],d['la'])
    il=b.get('il') or [next((i['k'] for i in IG if icinde(i,x,y)),None)];il=il if isinstance(il,list) else[il]
    ilk=st.median(r[1] for r in R[:5]);son=st.median(r[1] for r in R[-5:]);deg=(son-ilk)/ilk*100 if ilk>.05 else None
    en=max(R,key=lambda r:r[1])
    t='artan' if deg is None or deg>15 else 'kurudu' if deg<=-90 else 'kuculen' if deg<=-15 else 'azalan' if deg<=-4 else 'duran'
    if d['ad']=='Sultan Sazlığı':t='kuculen' # açık su ölçülüyor; sazlık duruyor
    var.add(d['id']);N.append(temiz({'id':d['id'],'ad':d['ad'],'il':il[0],'iller':il if len(il)>1 else None,'la':d['la'],'lo':d['lo'],'kesin':1,'g':t,'km':[[r[0],r[1],g1(r[2],0),r[3].replace('landsat-','Landsat ')] for r in R],
      'ilk':round(ilk,1 if ilk<100 else 0),'son':round(son,2 if son<1 else 1 if son<100 else 0),'deg':None if deg is None else round(deg),
      'alt':', '.join(IL[i] for i in il),'tur':b.get('tur'),'der':b.get('derinlik'),'kor':b.get('koruma'),'metin':b.get('metin'),'ned':b.get('nedenler'),'canli':b.get('canli'),'not':b.get('not'),'u':adres(b.get('u'))}))
    s=json.dumps({'y':[r[0] for r in R],'en':d['en'],'S':d['S']},separators=(',',':'));(K/f"kaynak/goller/gol/{d['id']}.json").write_text(s);top+=len(s)
for k in BI['kayip']:
    if any(n['ad']==k['ad'] for n in N) or k.get('lat') is None:print('kayıp listesinden atlanan',k['ad']);continue
    N.append(temiz({'id':kimlik(k['ad'],var),'ad':k['ad'],'il':k['il'],'la':k['lat'],'lo':k['lon'],'kesin':1 if k.get('kesin') else None,'g':'eski','alt':', '.join(filter(None,[IL.get(k['il']),k.get('ne_zaman')])),'zam':k.get('ne_zaman'),'kim':k.get('kim'),'alan':k.get('alan_km2'),'metin':k.get('metin'),'not':k.get('not'),'u':adres(k.get('u'))}))
NOT=[{'b':'Alanlar nasıl ölçüldü?','m':'Landsat 4, 5, 7, 8 ve 9 uydularının 1984–2026 görüntülerinden. Her göl için her yılın yaz sonundan (ağustos, eylül; bulut varsa temmuz ya da ekim) bir gün seçildi, su kaplı 30 metrelik kareler sayıldı. Büyük göllerde 60–120 metrelik örnekleme kullanıldı.','u':['https://planetarycomputer.microsoft.com/dataset/landsat-c2-l2']},
{'b':'Neden yaz sonu?','m':'Göllerin en çekildiği dönem. Tuz Gölü gibi sığ tuzlu göller yazın doğal olarak kurur, kışın yine dolar; orada tek bir yılın değerine değil, yılların gidişine bakın.'},
{'b':'Kartlardaki karşılaştırma','m':'“Önce” ve “şimdi” tek bir günün değeri değil: ilk beş yıl ile son beş yılın ortancası. Böylece çok yağışlı ya da çok kurak tek bir yıl sonucu değiştirmiyor.'},
{'b':'Neler sayılmadı?','m':'Yalnız açık su yüzeyi ölçüldü. Sazlık ve bataklık, içinde su olsa da görünmez; Eber, Karamık, Sultan Sazlığı ve Hotamış’ta gerçek sulak alan bu sayılardan büyüktür. Derinlik ve su miktarı da bu ölçümde yok: bir göl alanını korurken de su kaybediyor olabilir.'}]
NB=notlar(BI['notlar'])
for n in NB:
    n['m']=n['m'].replace(' Tek sayı gösterilecekse kimin iddiası olduğu yazılmalı.',' Bu yüzden burada tek bir ülke toplamı verilmiyor.').replace('Yalnız aynı ayın görüntüleri kıyaslanmalı.','Bu yüzden burada hep yaz sonu görüntüleri kıyaslandı.')
    if n['b']=='Kıyaslarken mevsime dikkat':n['b']='Göller mevsimle de değişir'
KAY=[['Landsat Collection 2, Level 2 (USGS/NASA), Microsoft Planetary Computer üzerinden','https://planetarycomputer.microsoft.com/dataset/landsat-c2-l2','1984–2026 yaz sonu görüntüleri; su yüzeyi bu haritanın kendi hesabıdır']]
# "haber", "akademik makale" gibi genel adlar yerine sitenin adı
from urllib.parse import urlparse
def kad(k):
    h=urlparse(k[1]).netloc.replace('www.','');a=k[0]
    if a.lower() in('haber','akademik makale','makale'):a={'haber':'Haber','makale':'Makale','akademik makale':'Makale'}[a.lower()]+', '+h
    return [a,k[1],*k[2:]]
KL=sorted((kad(k) for k in BI['kaynaklar'] if k[1].startswith('http')),key=lambda k:(k[0].startswith('Haber'),k[0]))
if __name__=='__main__':
    yaz('goller',{'noktalar':N,'notlar':NOT+NB,'kaynaklar':KAY+KL})
    print(len(N),'kayıt; sınırlar',top//1024,'KB')
    for n in sorted((n for n in N if n['g']!='eski'),key=lambda n:n.get('deg',999)):print(f"{n['ad']}: {n['ilk']} -> {n['son']} km² ({n.get('deg')}%) {n['g']} {n['alt']}")
    # denetim: kaynaklardaki alanlar ile bizim ölçüm
    for a,b in B.items():
        n=next((n for n in N if n['ad']==a),None)
        for q in b.get('alan') or []:
            r=n and n.get('km') and next((r for r in n['km'] if r[0]==q.get('yil')),None)
            if r and q.get('km2'):print('  denetim',a,q['yil'],'kaynak',q['km2'],'biz',r[1])
