"""Bebek adları: ham/bebek -> kaynak/bebek/veri.json, kiz.json, erkek.json (ada göre il il sıra, istenince iner)"""
import json,csv,re,subprocess
import xml.etree.ElementTree as ET
from collections import defaultdict,Counter
from ortakveri import K,IL,yaz
from nufus import ilno,csvoku
H=K/'ham/bebek'
def bas(s):
    t=lambda w:w[0]+w[1:].replace('İ','i').replace('I','ı').lower()
    return ' '.join(t(w) for w in s.strip().split())
YI=list(range(2018,2026));C={'k':'2','e':'1'}
nip=json.loads((H/'nip_bebek.json').read_text());v={'yil':YI,'il':{},'tr':{},'bir':{},'seri':{},'on':{},'nufus':{},'kutuk':{}}
for c,s in C.items():
    il={k:[None]*8 for k in IL};A=defaultdict(lambda:[[] for _ in YI]);tr=[]
    for i,y in enumerate(YI):
        g=defaultdict(list)
        for r in map(list,dict.fromkeys(map(tuple,nip[f'{y}_{s}_Hepsi']))): # portalda birebir yinelenen 22 satır var
            k=ilno(r[0]);assert k and r[4]==y,r;g[k].append((r[3],r[2],bas(r[1])));A[bas(r[1])][i]+=[k,r[3],r[2]]
        assert len(g)==81
        for k,L in g.items():
            L.sort(key=lambda x:(x[0],x[2]));assert L[0][0]==1 and all(a[1]>=b[1] for a,b in zip(L,L[1:])),(IL[k],y)
            assert len({x[2] for x in L})==len(L),(IL[k],y);il[k][i]=[[n,q,m] for q,m,n in L if q<=10]
        T=nip[f'{y}_{s}_TR'];tr.append([[bas(r[1]),r[3],r[2]] for r in sorted(T,key=lambda r:r[3])])
        for r in T: # illerdeki toplam ülke sayısını aşamaz
            t=sum(A[bas(r[1])][i][2::3]);assert t<=r[2],(r,t)
    v['il'][c]=il;v['tr'][c]=tr
    yaz('bebek',{n:[x or 0 for x in L] for n,L in sorted(A.items())},{'k':'kiz.json','e':'erkek.json'}[c])
    print(c,'ayrı ad',len(A),'il-yıl kaydı',sum(len(x)//3 for L in A.values() for x in L),'81 ilin hepsinde listede (2025)',[n for n,L in A.items() if len(L[7])//3==81])
    v['adlar']=v.get('adlar',{});v['adlar'][c]=sorted(A)
# doğum yılına göre bugün yaşayanlar arasında ilk 100 (ADNKS 2025)
NS={'s':'http://www.sdmx.org/resources/sdmxml/schemas/v2_1/structure','c':'http://www.sdmx.org/resources/sdmxml/schemas/v2_1/common'};X='{http://www.w3.org/XML/1998/namespace}lang'
for c,f,x,kol in(('e','DF_ADNKS_T32','ERKEK','ERKEK_ISIM'),('k','DF_ADNKS_T33','KADIN','KADIN_ISIM')):
    kod={e.get('id'):next(n.text for n in e.findall('c:Name',NS) if n.get(X)=='tr') for e in ET.parse(H/f'y_codelist_TR_CL_{x}_ISIM_latest.xml').iter('{%s}Code'%NS['s'])}
    se=defaultdict(dict)
    for r in csvoku(H/f'{f}.csv'):
        if r['TIME_PERIOD']=='2025':se[bas(kod[r[kol]])][int(r['DOGUM_YIL'])]=int(float(r['OBS_VALUE']))
    v['seri'][c]=se;ys=sorted({y for d in se.values() for y in d});v['sy']=ys
    for y in ys:
        L=sorted(d[y] for d in se.values() if y in d);assert L[0]==1 and 95<=len(L)<=110 and L[-1]<=100,(y,L[-3:],len(L))
    # portaldaki doğum listesiyle ilk 10 uyumu
    for i,y in enumerate(YI):
        a={n for n,q,m in v['tr'][c][i] if q<=10};b={n for n in se if se[n].get(y,999)<=10}
        if len(a&b)<9:print('uyum',c,y,a^b)
# Nüfus ve Vatandaşlık İşleri: on yılda en çok konan 50 ad
nvi=json.loads((H/'nvi.json').read_text())
for d,(k,e) in nvi.items():
    assert len(k)==len(e)==50 or print('eksik',d,len(k),len(e)) is None
    if '_' in d:
        v['on'][d.replace('_','–')]={'k':[bas(x) for x in k[:50]],'e':[bas(x) for x in e[:50]]}
# il kütüklerinde bütün yaşlar
import fitz
t=[x.strip() for p in fitz.open(H/'nvi/il.pdf') for x in p.get_text().split('\n')];t=t[t.index('ERKEK ADI')+1:] if 'ERKEK ADI' in t else t
t=[x for x in t if x and not x.startswith('____') and 'NÜFUS İSTAT' not in x and not re.fullmatch(r'\d+/17',x) and x not in('İL','KADIN ADI','ERKEK ADI')]
ku={};i=0
while i<len(t):
    k=ilno(t[i])
    if not k:print('atlanan',t[i]);i+=1;continue
    L=t[i+1:i+11];ku[k]={'k':[bas(x) for x in L[0::2]],'e':[bas(x) for x in L[1::2]]};i+=11
print('kütük',len(ku),Counter(d['k'][0] for d in ku.values()),Counter(d['e'][0] for d in ku.values()));assert len(ku)==81;v['kutuk']=ku
# anlam: yalnız TDK Güncel Türkçe Sözlük'te görülen sözcükler, kendi sözümüzle
v['anlam']={'Defne':'Yaprakları güzel kokan, kışın da yeşil kalan bir ağaç. Rumcadan gelir.','Gökçe':'Gök rengi, mavi.','Elif':'Arap alfabesinin ilk harfi.','Asya':'Dünyanın kıtalarından biri.','Nehir':'Irmak. Arapçadan gelir.','Eylül':'Yılın dokuzuncu ayı. Arapçadan gelir.','Kumsal':'Kumlu kıyı.','Ada':'Dört yanı suyla çevrili kara parçası.','Masal':'Hayale dayanan, ağızdan ağıza anlatılan öykü. Arapçadan gelir.','İpek':'İpek böceğinin kozasından çıkan ince tel ve onun kumaşı.','Miraç':'Göğe çıkma. Arapçadan gelir.','Atlas':'Parlak, sık dokunmuş ipekli kumaş (Arapçadan); harita kitabı (Latinceden).','Yiğit':'Güçlü, yürekli kişi.','Yamaç':'Dağın ya da tepenin yan yüzü.','Aslan':'Yelesiyle tanınan yırtıcı hayvan; mecazda yiğit kişi.','Kuzey':'Yüz doğuya dönükken sol yanda kalan yön.','Kerem':'Soyluluk, iyilik. Arapçadan gelir.','Alperen':'Eski Türklerde bir tarikata bağlı savaşçı.','Çınar':'Uzun ömürlü, kalın gövdeli bir ağaç. Farsçadan gelir.','Poyraz':'Kuzeydoğudan esen soğuk rüzgâr. Rumcadan gelir.','Devran':'Dünya; yazgı. Arapçadan gelir.','Ali':'Yüce, yüksek. Arapçadan gelir.','Mert':'Yiğit, sözünün eri. Farsçadan gelir.','Umut':'Ummaktan doğan duygu.','Yağmur':'Gökten düşen su damlaları.','Deniz':'Yeryüzünün çukurlarını dolduran büyük tuzlu su.','Duru':'Berrak, bulanık olmayan.','Ela':'Açık kestane rengi göz rengi.','Güneş':'Dünya’nın çevresinde döndüğü yıldız.','İnci':'İstiridyenin içinde oluşan değerli tane.','Öykü':'Ayrıntılarıyla anlatılan olay, hikâye.','Melisa':'Oğul otu. Rumcadan gelir.','Nisa':'Kadın. Arapçadan gelir.','Doğa':'Kendi kurallarıyla sürüp giden canlı ve cansız varlıkların bütünü.','Ayaz':'Açık havada çıkan kuru soğuk.','Cihan':'Dünya, evren. Farsçadan gelir.','Damla':'Çok küçük, yuvarlak sıvı parçası.','Berat':'Osmanlı’da görev, nişan ya da ayrıcalık veren padişah buyruğu. Arapçadan gelir.','Derin':'Dibi yüzeyinden uzak olan.','Yaman':'Gücü ya da becerisiyle alışılmışın üstünde olan.','Arya':'Operada bir kişinin söylediği şarkı. İtalyancadan gelir.','Emir':'Buyruk; bazı Müslüman ülkelerde bir yerin başındaki kişi. Arapçadan gelir.'}
gts=json.loads((H/'gts.json').read_text())
for n in v['anlam']:assert any(bas(g)==n for g in gts),n
P='https://nip.tuik.gov.tr/';VP='https://veriportali.tuik.gov.tr/';N='https://nvi.gov.tr/kurumlar/nvi.gov.tr/Genel_Mudurluk/istatistikler/';G='https://sozluk.gov.tr/'
v['notlar']=[{'b':'İl il sayılar 2018’de başlıyor','m':'TÜİK, illerde en çok konan bebek adlarını 2018–2025 için yayımlıyor. Her il ve yıl için yaklaşık 85 ad var. Listede olmayan bir ad o ilde hiç konmamış demek değildir. Eşit sayıda konan adlar aynı sırayı paylaşır.','u':[P]},
 {'b':'1950’den bugüne sıra','m':'Bir adın yıllara göre sırası, o yıl doğmuş olup 2025 sonunda Türkiye’de yaşayanlar arasındaki sıradır. O yıl doğanların tamamı değildir. 1950, 1960, 1970 ve 1980 ile 1981’den sonraki her yıl var; ilk 100 ad gösterilir.','u':[VP]},
 {'b':'1923’ten 2000’e','m':'On yıllık listeler Nüfus ve Vatandaşlık İşleri Genel Müdürlüğünün, o yıllarda doğanlara en çok verilen 50 ad listesidir. Kaç kişiye verildiği yazılmamış.','u':[N+'1941_1950-Tarihleri-Arasinda-En-Cok-Verilen-Isimler.pdf']},
 {'b':'Bütün yaşlar','m':'“Kadın, bütün yaşlar” ve “Erkek, bütün yaşlar” görünümleri, il kütüklerine kayıtlı herkes içinde en çok kullanılan beş adı gösterir. Kütük, ailenin kayıtlı olduğu ildir; oturulan il olmayabilir. Belge 2012’de hazırlanmış.','u':[N+'Illere-Gore-En-Cok-Kullanilan-Ad-Istatistigi.pdf']},
 {'b':'Adın anlamı','m':'Yalnız Türk Dil Kurumunun Güncel Türkçe Sözlük’ünde karşılığı bulunan sözcükler için yazdık. Bu, sözcüğün anlamıdır; ailenin adı neden seçtiğini göstermez. Sözlükte bulamadığımız adlara anlam yazmadık.','u':[G]},
 {'b':'Yazılış','m':'Adlar kayıttaki yazılışıyla ayrı sayılır: “Muhammed” ile “Muhammet”, “Ömer” ile “Ömer Asaf” ayrı adlardır.','u':[P]}]
v['kaynaklar']=[['TÜİK Nüfus İstatistikleri Portalı',P,'illere göre en çok konan bebek adları, 2018–2025'],['TÜİK Veri Portalı',VP,'doğum yılına göre en çok kullanılan 100 kadın ve erkek adı, ADNKS 2025'],['Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü',N+'Illere-Gore-En-Cok-Kullanilan-Ad-Istatistigi.pdf','illere göre en çok kullanılan adlar; 1923–2000 arası onar yıllık ad listeleri'],['Türk Dil Kurumu, Güncel Türkçe Sözlük',G,'sözcük anlamları']]
v['bag']={};del v['bir'],v['nufus'];yaz('bebek',v)
if __name__=='__main__':
    for c in'ke':print(c,[[y for y in(1950,1970,1990,2010,2025) for n in v['seri'][c] if v['seri'][c][n].get(y)==1],[n for y in(1950,1970,1990,2010,2025) for n in v['seri'][c] if v['seri'][c][n].get(y)==1]],{d:v['on'][d][c][:3] for d in v['on']})
