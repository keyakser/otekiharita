"""Hava haritası: ham/hava/gun/*.json.gz (bakanlık istasyonlarının günlük ortalamaları) -> kaynak/hava/veri.json"""
import json,gzip,glob,re,statistics as st
from collections import defaultdict,Counter
from ortakveri import K,IL,coz,icinde,dunya,yaz,kimlik,temiz
B=2010;Y=range(B,2027);P=('pm10','pm25');SINIR={'pm10':50,'pm25':15}
G=coz('iller.json')
def gun_say(y):return 357 if y==2026 else 366 if y%4==0 else 365
def temizle(D):
    """D: [(tarih,değer)] sıralı. Sıfır ve altı, art arda dört ve daha çok gün aynı kalan (takılan cihaz), komşu günlerin ortancasını 10 kat aşan değerler atılır."""
    n=len(D);at=set();i=0;V=[v for _,v in D]
    while i<n:
        j=i
        while j+1<n and V[j+1]==V[i]:j+=1
        if j-i>=3:at.update(range(i,j+1))
        i=j+1
    for i,v in enumerate(V):
        if v<=0:at.add(i)
        elif v>250:
            k=[V[q] for q in range(max(0,i-10),min(n,i+11)) if q!=i and q not in at]
            if v>1500 or(k and v>10*st.median(k)):at.add(i)
    return [d for i,d in enumerate(D) if i not in at],len(at)
var=set();N=[];atilan=toplam=0;oran_at=[]
for f in sorted(glob.glob(str(K/'ham/hava/gun/*.gz'))):
    x=json.load(gzip.open(f));ad=re.sub(r'\s+',' ',x['ad']).strip();s=x['st'] or {}
    m=re.match(r'POINT \(([\d.]+) ([\d.]+)',s.get('Location') or '')
    if not m:print('konum yok',ad);continue
    lo,la=float(m[1]),float(m[2]);X,Z=dunya(lo,la);il=next((g['k'] for g in G if icinde(g,X,Z)),None)
    if il is None:il=min(G,key=lambda g:min((a-X)**2+(b-Z)**2 for h in g['h'] for a,b in h))['k']
    S={};ay={}
    for i,p in enumerate(P):
        D=[(g[0],g[i+1]) for g in x['gun'] if g[i+1] is not None and g[0]>=str(B)];toplam+=len(D);D,a=temizle(D);atilan+=a
        yl=defaultdict(list);am=defaultdict(list)
        for t,v in D:
            yl[int(t[:4])].append(v)
            if t[:4] in('2023','2024','2025'):am[int(t[5:7])].append(v)
        S[p]={y:(sum(v)/len(v),sum(q>SINIR[p] for q in v),len(v)) for y,v in yl.items() if len(v)>=.75*gun_say(y)}
        if len(am)==12 and min(map(len,am.values()))>=15:ay[p]=[round(st.mean(am[a])) for a in range(1,13)]
    for y in list(S['pm25']):
        if y in S['pm10'] and S['pm25'][y][0]>S['pm10'][y][0]*.95:oran_at.append((ad,y,round(S['pm25'][y][0]),round(S['pm10'][y][0])));del S['pm25'][y]
    if not S['pm10'] and not S['pm25']:continue
    N.append(temiz({'id':kimlik(ad,var),'ad':ad,'il':il,'la':round(la,4),'lo':round(lo,4),'kesin':1,'kod':s.get('Code'),
      **{p:[[round(S[p][y][0],1),S[p][y][1],S[p][y][2]] if y in S[p] else None for y in Y] if S[p] else None for p in P},'ay10':ay.get('pm10'),'ay25':ay.get('pm25')}))
print(len(N),'istasyon; günlük değer',toplam,'atılan',atilan,'PM2.5>PM10 yıl',oran_at)
for n in N:
    if IL[n['il']].split()[0].lower()[:4] not in n['ad'].lower().replace('i̇','i') :print('il?',n['ad'],IL[n['il']],end=' ; ')
print()
for y in Y:
    v=[(n['pm10'][y-B][0],n['ad']) for n in N if n.get('pm10') and n['pm10'][y-B]];w=[n['pm25'][y-B][0] for n in N if n.get('pm25') and n['pm25'][y-B]];v.sort()
    print(y,len(v),'ort',round(st.mean(a for a,_ in v),1),'<=15',sum(a<=15 for a,_ in v),'>40',sum(a>40 for a,_ in v),v[0],v[-3:],'| pm25',len(w),round(st.mean(w),1) if w else '')
json.dump({'N':N,'atilan':atilan,'toplam':toplam},open(K/'ham/hava/ara.json','w'),ensure_ascii=False)
# --- çıktı
SB=[n for n in N if n.get('pm10') and all(n['pm10'][y-B] for y in range(2016,2026))]
SAB=[[y,round(st.mean(n['pm10'][y-B][0] for n in SB),1)] for y in range(2016,2026)]
ORT={p:[[y,round(st.mean(v),1),len(v),sum(a<=e for a in v),sum(a>40 for a in v)] for y in Y for v in[[n[p][y-B][0] for n in N if n.get(p) and n[p][y-B]]] if len(v)>=10] for p,e in(('pm10',15),('pm25',5))}
print('sabit istasyon',len(SB),SAB,'\n',ORT)
U='https://sim.csb.gov.tr/STN/STN_Report/StationDataDownloadNew';UB='https://webdosya.csb.gov.tr/v2/ced/2026/03/BultenRaporu_2025_yillik-20260311150604.pdf';UD='https://www.ncbi.nlm.nih.gov/books/NBK574591/'
NOT=[{'b':'PM10 ve PM2.5 nedir?','m':'Havada asılı duran çok küçük parçacıklar. PM10, çapı 10 mikrondan küçük olanlar: toz, is, duman. PM2.5 daha da küçük; akciğerin derinine iner, kana karışabilir. Birimi metreküp havada mikrogram (µg/m³).','u':[UD]},
{'b':'Sınır ne?','m':'Dünya Sağlık Örgütü 2021’den beri yıllık ortalamanın PM10’da 15, PM2.5’te 5 mikrogramı geçmemesini öneriyor. Türkiye’de PM10’un yasal sınırı yılda 40; bir günde 50’nin üstüne yılda en çok 35 kez çıkabilir. Bakanlığın 2025 bültenine göre PM2.5 için ulusal bir sınır yok.','u':[UB,UD]},
{'b':'Yıllık ortalama nasıl hesaplandı?','m':f'Bakanlığın istasyon istasyon yayımladığı günlük ortalamalardan. Yılın en az dörtte üçünde ölçüm yapılmışsa o yıl sayıldı. Sıfır ve altı, dört günden uzun süre hiç değişmeyen ve komşu günlerin on katını aşan değerler cihaz hatası sayılıp çıkarıldı: {toplam:,} değerden {atilan:,} tanesi.'.replace(',','.'),'u':[U]},
{'b':'Bakanlığın kendi sayılarıyla tutuyor mu?','m':'2025 yılı için bakanlığın yıllık bültenindeki 251 istasyonla karşılaştırıldı. 237’sinde fark en çok 1 mikrogram, 249’unda en çok 3.','u':[UB]},
{'b':'İller nasıl karşılaştırılmalı?','m':'İlin rengi, o ildeki istasyonların ortalamasıdır; bütün ilin havası değil. Kimi istasyon trafiğin dibinde, kimi şehir dışında. Tek istasyonu olan il ile yirmi istasyonu olan il aynı güvenle karşılaştırılamaz.'},
{'b':'Yıllar nasıl karşılaştırılmalı?','m':f'İstasyon sayısı her yıl değişti: 2010’da 90, 2025’te 282. Ülke ortalamasının değişmesinde bunun da payı var. Aşağıdaki çizgi, yalnız 2016’dan 2025’e her yıl ölçüm yapan {len(SB)} istasyonu izliyor. Çöl tozu, orman yangını ve kışın havanın durgunluğu da sonucu etkiler.'},
{'b':'2026 yılı','m':'2026 sayıları 23 Aralık’a kadar olan günlerden hesaplandı.'}]
KAY=[['Çevre, Şehircilik ve İklim Değişikliği Bakanlığı, istasyon verisi indirme sayfası',U,'356 istasyonun günlük PM10 ve PM2.5 ortalamaları, 2010–23 Aralık 2026'],['Hava Kalitesi Bülteni, Yıllık 2025',UB,'Sınır değerler; istasyon ortalamalarının karşılaştırılması'],['Dünya Sağlık Örgütü, Küresel Hava Kalitesi Kılavuzu (2021)',UD,'Önerilen üst değerler']]
(K/'kaynak/hava').mkdir(exist_ok=True)
yaz('hava',{'bas':B,'son':2026,'noktalar':N,'ort':ORT,'sabit':SAB,'sabitN':len(SB),'notlar':[temiz(n) for n in NOT],'kaynaklar':KAY})
