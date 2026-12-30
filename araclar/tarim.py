"""Tarım haritası: ham/tarim/birlesik.json + ci_liste.json -> kaynak/tarim/veri.json, ilce.json
Kullanım: python3 araclar/tarim.py [liste]   (önce ham/tarim/derle.py)"""
import json,re,sys,unicodedata
from collections import defaultdict
from ortakveri import K,IL,oku,yaz
sys.path.insert(0,str(K/'ham/tarim'))
import derle
def nn(s):
    s=s.replace('İ','i').replace('I','ı').lower().replace('ı','i');return ' '.join(re.sub('[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))).split())
D=oku('tarim','birlesik.json');U=D['urun'];N=len(U);YS=range(2021,2026)
G=json.loads((K/'kaynak/ortak/geo/ilceler.json').read_text());IK={nn(n):k for k,n in IL.items()}
AD=[re.sub(' Merkez$','',x['n']) if x['n'].endswith(' Merkez') else x['n'] for x in G]
ozel={(59,'tekirdag merkez'):'Çerkezköy',(20,'denizli merkez'):'Merkezefendi'} # sınır dosyasında eski adla duran iki ilçe
ye={}
for i,x in enumerate(G):
    a=ozel.get((x['k'],nn(x['n'])))
    if a:AD[i]=a
    elif x['n'].endswith(' Merkez'):AD[i]='Merkez'
    ye[x['k'],nn(AD[i])]=i
TI=dict(D['ilce']) # ekili ürünü olmayan ilçeler yalnız tarım alanı dosyasında
AL=(K/'ham/tarim/tuik/alan_ilce_2025_2025.csv').read_text(encoding='utf-8-sig').split('\n');bas=AL[1].rstrip('|').split('|')[3:]
for b in bas:
    m=re.match(r'(.*)\((.*)\)-(\d+)$',b);TI.setdefault(m[3],[m[1],m[2]])
ES={c:ye[IK[nn(p)],nn(q)] for c,(p,q) in TI.items()}
assert len(ES)==len(set(ES.values())),'aynı ilçe iki kez'
print('sınırı olup sayısı olmayan ilçe:',[AD[i] for i in range(len(G)) if i not in set(ES.values())])
# --- toplamlar (2021-2025 ortalaması ve 2025)
ILC=[{} for _ in G];ILL={k:defaultdict(lambda:[0,0,0]) for k in IL};TR=[[0,0,0] for _ in U]
for r in D['v']:
    i=ES[r[0]];u=r[1];a=sum(r[2:7])/5;t=sum(r[7:12])/5;q=(a,t,r[11])
    if a<.05 and t<.05:continue
    ILC[i][u]=q
    for h in(ILL[G[i]['k']][u],TR[u]):
        for j in range(3):h[j]+=q[j]
# --- fiyat 2024 (yalnız sıralamada ağırlık)
P={k:v[0] for _,k,ad,br,y,v in derle.oku(str(K/'ham/tarim/tuik/fiyat_tr_2021_2025.csv'))[1] if y==2024 and v[0]}
top=defaultdict(list)
for g in('tahil','sebze','meyve'):
    for _,k,ad,br,y,v in derle.oku(str(K/f'ham/tarim/tuik/{g}_tr_2004_2025.csv'))[1]:
        u=derle.bul(k)
        if u is not None and br=='Ton' and y==2024 and k in P and v[0]:top[u].append((v[0],P[k]))
F={u:sum(t*p for t,p in L)/sum(t for t,_ in L) for u,L in top.items()}
ek=defaultdict(list)
for k,p in P.items():ek[derle.bul(k)].append(p)
for u,L in ek.items():
    if u is not None:F.setdefault(u,sum(L)/len(L))
deg=[TR[u][1]*F.get(u,0)/1e6 for u in range(N)] # milyar TL
yem=lambda u:U[u][1]=='yem'
skor=lambda L,u:0 if yem(u) or not TR[u][1] else L[u][1]/TR[u][1]*max(deg[u],.02)**.6
def one(L,az=0):
    c=[u for u in L if not yem(u) and L[u][1]>0 and deg[u]>=az];return max(c,key=lambda u:skor(L,u)) if c else None
def cok(L):
    c=[u for u in L if not yem(u) and L[u][0]>0];return max(c,key=lambda u:L[u][0]) if c else None
y1=lambda x:int(round(x)) if x>=10 else round(x,1)
def satir(L):return [[u,y1(L[u][0]),y1(L[u][1]),y1(L[u][2])] for u in sorted(L,key=lambda u:-(skor(L,u) or 1e-12*L[u][0]))]
alan={}
r=[l for l in AL[4:] if l.startswith('Tarım Alanı')][0].split('|')
for b,v in zip(bas,r[3:]):alan[ES[b.rsplit('-',1)[1]]]=round(float(v or 0))
# --- coğrafi işaret
IS=[('Antep fıstığı',r'antepfistig|(antep|siirt|maras|koynegi) fistig|boz ic'),('Yer fıstığı','yer fistig'),('Karpuz','karpuz'),('Kavun','kavun|yesilcomlu|cefan|kasaba'),('Kestane',r'kestane(si)?$|kuzu kestane'),('Kabak','sakiz kabag|uzun kabag'),('Bal kabağı','bal ?kabag|kestane kabag|kara kabag|kabagi$'),('Kabak çekirdeği','kabak cekirdeg|cekirdeklik kabak'),('Ayçiçeği (çerezlik)','ay ?cekirdeg|aycicegi cekirdeg'),('Çeltik (pirinç)','pirinc|beyaz altin'),('Siyez (kaplıca)','siyez bugday'),('Buğday','bugday'),('Kırmızı mercimek','mercimeg'),('Nohut','nohut'),('Kuru fasulye','fasulye|sulfan'),('Taze börülce','borulce'),('Domates','domates'),('Kuru kırmızı biber','maras biberi|urfa biberi|yenice kirmizi biber'),('Biber',r'biber(i|leri)?( |$)|sivrisi'),('Patlıcan','patlican(i|$)|patlican kuru'),('Hıyar','hiyar|kornison'),('Acur',r'acur|selengo'),('Sarımsak','sarimsa'),('Kuru soğan','sogan|alaca moru'),('Patates','patates'),('Havuç','havuc'),('Lahana','lahana|kelemi'),('Enginar','enginar'),('Marul','marul'),('Pırasa','pirasa'),('Bamya','bamya'),('Turp','turp'),('Taze bezelye','bezelye'),('Taze bakla','baklasi'),('Şeker pancarı','seker pancar'),('Pamuk','pamug'),('Tütün','tutun'),('Susam','susam(i|$)'),('Haşhaş','hashasi$'),('Şerbetçiotu','serbetciotu'),('Üzüm','uzum|narince|calkarasi|musmule|osmancik karasi'),('Elma','elma'),('Armut','armud'),('Ayva','ayvasi'),('Kayısı','kayisi'),('Kiraz','kiraz'),('Vişne','visne'),('Şeftali, nektarin','seftali|bayramic beyazi'),('Erik','erig'),('Yenidünya','yenidunya'),('Kızılcık','kizilcig|kireni'),('Hünnap','hunnab'),('İncir',r'incir|bursa siyahi'),('Muz','muzu'),('Avokado','avokado'),('Kivi','kivi'),('Çilek','cileg'),('Dut',r'(^| |mor|kara)dut(u|$)|dut kurusu'),('Nar',r' nari( |$)'),('Trabzon hurması','cennet hurmasi'),('Keçiboynuzu','keciboynuzu'),('Portakal','portakal'),('Mandalina','mandalina|mandarin'),('Limon','limonu'),('Fındık','findig'),('Ceviz','cevizi'),('Badem','bademi'),('Zeytin',r'zeytini( |$)|zeytinyag'),('Çay',r'(rize|tirebolu) cayi'),('Anason','anasonu'),('Rezene','rezenesi'),('Kişniş','kisnisi'),('Kekik','kekigi'),('Safran','safrani'),('Defne','defnesi'),('Sumak','sumagi'),('Çörek otu','corekotu'),('Biberiye','biberiyesi'),('Yağ gülü','isparta gulu'),('Salep','salebi'),('Nane','nanesi'),('Yonca','yoncasi')]
NO={u[0]:i for i,u in enumerate(U)};IS=[(NO[a],re.compile(p)) for a,p in IS]
ISL=re.compile(r'\b(tursu\w*|recel\w*|pekmez\w*|salcasi|pestil\w*|bastigi|salatasi|leblebisi|tarhanasi|sirkesi|marmelati|kavurmasi|piyazi|haslamasi|corbasi|bulguru|sabunu|suyu|serbeti|yapragi|lifi|eksisi|egsisi|kolonyasi|tahini|unu|yemegi|kahvesi|hosafi|mermeri|koyunu|bali|helvasi|ekmegi|lakerdasi|tatlisi|salamurasi|hapsasi|kutesi|kifayesi|borku?|korovasi|kurutmaligi|kestel kurutmasi|likoru|lokumu|tostu)\b|kayisi cekirdegi')
# listede ili yanlış ya da boş olanlar
DUZ={37889:('Gaziantep',None),38701:('Kahramanmaraş','Maraş Fıstığı'),13923:('Uşak','Eşme Beyaz Börülcesi')}
CI=[];kalan=[]
for x in oku('tarim','ci_liste.json').values():
    g=(x.get('productGroup')or{}).get('id');ad=re.sub(r'\s+',' ',(x['name'] or '').strip());a=nn(ad)
    if g not in(46,45,58,121) and not(g==53 and 'zeytinyag' in a):continue
    if x['id'] in DUZ:x['city']={'name':DUZ[x['id']][0]};x['name']=ad=DUZ[x['id']][1]or ad;a=nn(ad);x['district']=None
    k=IK.get(nn((x.get('city')or{}).get('name') or ''))
    if k is None:
        if g==46:kalan.append(ad+' [il yok]')
        continue
    u=next((u for u,p in IS if p.search(a)),None)
    if ISL.search(a):
        if u is not None or g==46:kalan.append(ad+' [işlenmiş]')
        continue
    if u is None:
        if g!=46:continue
        kalan.append(ad+' [ürün yok]')
    if ad.isupper():ad=' '.join(w[0]+w[1:].replace('I','ı').replace('İ','i').lower() for w in ad.split())
    tok=' '+a+' ';ic=[i for (kk,n),i in ye.items() if kk==k and n!='merkez' and f' {n} ' in tok];ic=max(ic,key=lambda i:len(AD[i])) if ic else None
    dn=nn((x.get('district')or{}).get('name') or '')
    if ic is None and dn and not re.match(nn(IL[k])+r'\b|antep|maras|urfa|ege |cukurova|karacadag',a):ic=ye.get((k,dn))
    if ic is None and re.search('merkez',(nn((x.get('district')or{}).get('name') or ''))):ic=ye.get((k,'merkez'))
    CI.append([ad,k,ic,u,1 if x['registered'] else 0,x.get('registrationNumber') if x['registered'] else None,(x.get('registrationDate') or '')[:4] or None,x['id'],(x.get('district')or{}).get('name')])
if 'liste' in sys.argv:
    print('\n'.join(f"{c[0]} | {IL[c[1]]} | {AD[c[2]] if c[2] is not None else '–'} ({c[8]}) | {U[c[3]][0] if c[3] is not None else '???'}" for c in sorted(CI)));print('DIŞARIDA',len(kalan),' ; '.join(sorted(kalan)))
seen=set();CI=[c for c in sorted(CI,key=lambda c:(-c[4],nn(c[0]))) if not((nn(c[0]),c[1]) in seen or seen.add((nn(c[0]),c[1])))]
# --- çıktı
ser=lambda u:[y1(D['tr'].get(str(u),{}).get(str(y),[0,0])[1]) for y in range(2004,2026)]
def en(kay,u,n):return sorted((k for k in kay if u in kay[k] and kay[k][u][1]>0),key=lambda k:-kay[k][u][1])[:n]
SIR=[{k:n+1 for n,k in enumerate(en(ILL,u,99))} for u in range(N)]
out={'urun':[[U[u][0],U[u][1],y1(TR[u][0]),y1(TR[u][1]),y1(TR[u][2]),ser(u)] for u in range(N)],
 'il':{k:{'o':one(ILL[k],.5),'c':cok(ILL[k]),'a':sum(alan.get(i,0) for i,x in enumerate(G) if x['k']==k),'u':satir(ILL[k])} for k in IL},
 'ilce':[[AD[i],one(ILC[i]),cok(ILC[i]),alan.get(i,0)] for i in range(len(G))],'ci':[c[:8] for c in CI]}
TA=sum(alan.values())
out['notlar']=[
 {'b':'Sayılar nereden?','m':'Üretim ve alan sayıları TÜİK’in bitkisel üretim istatistiklerinden, ilçe ilçe alındı. İl sayıları ilçelerin toplamıdır; ilçelerin toplamı, her ürün ve her yıl için TÜİK’in Türkiye sayılarıyla karşılaştırıldı ve tuttu.','u':['https://biruni.tuik.gov.tr/medas/?kn=92&locale=tr']},
 {'b':'Neden beş yılın ortalaması?','m':'2025’te nisan donu ve kuraklık yüzünden ülkenin meyve üretimi yüzde 30,9 azaldı. Malatya’da 2024’te 693 bin ton olan kayısı 2025’te 2.655 tona indi. Tek yıla bakmak yanıltmasın diye paylar ve sıralar 2021–2025 ortalamasıyla hesaplandı. 2025 çok farklıysa kartta ayrıca yazıyor.','u':['https://bianet.org/haber/turkiye-2025-i-tahilda-yuzde-12-3-meyvede-yuzde-30-9-uretim-dususuyle-kapatti-314998']},
 {'b':'“Öne çıkan ürün” nasıl seçildi?','m':'Bir yerin ülke üretimindeki payına ve o ürünün ülke için para değerine birlikte bakıldı. Böylece ne her yer buğday çıktı ne de çok az yetişen bir ot koca bir ili temsil etti. Seçim bir hesaptır, resmî bir unvan değildir.'},
 {'b':'“En çok ekilen” ne demek?','m':'En çok yer kaplayan üründür, dekar olarak. Yonca, fiğ, silajlık mısır gibi yem bitkileri bu seçimin dışında tutuldu ama listelerde duruyor.'},
 {'b':'Adıyla anılan ürünler','m':'Bir yerin adıyla tescillenen ya da başvurusu yapılan ürünler Türk Patent’in coğrafi işaret listesinden alındı. Pekmez, salça, turşu gibi işlenmiş yiyecekler burada yok. İlçe, adın içinde geçiyorsa yazıldı.','u':['https://ci.turkpatent.gov.tr/cografi-isaretler']},
 {'b':'Birleştirilen ürünler','m':'TÜİK elmayı, portakalı, üzümü çeşit çeşit yazıyor; burada tek ürün olarak toplandı. Pamuk kütlü olarak, bir kez sayıldı. Zeytinde sofralık ve yağlık birlikte.'},
 {'b':'Burada olmayanlar','m':'Hayvancılık, bal, balık, süs bitkileri ve doğadan toplanan otlar yok. Çok az üretilen birkaç ürün de haritaya alınmadı.'}]
out['kaynaklar']=[['TÜİK, Bitkisel Üretim İstatistikleri','https://biruni.tuik.gov.tr/medas/?kn=92&locale=tr','ilçe, il ve Türkiye, 2004–2025'],['TÜİK, Tarımsal Ürün Fiyatları','https://biruni.tuik.gov.tr/medas/?kn=92&locale=tr','2024, yalnız öne çıkan ürünü seçerken'],['Türk Patent, Coğrafi İşaretler Portalı','https://ci.turkpatent.gov.tr/cografi-isaretler','tescil ve başvurular']]
(K/'kaynak/tarim').mkdir(exist_ok=True);yaz('tarim',out);yaz('tarim',[satir(x) for x in ILC],'ilce.json')
if 'liste' not in sys.argv:
    print('fiyatsız:',[U[u][0] for u in range(N) if u not in F]);print('CI',len(CI),sum(c[4] for c in CI),'tarım alanı',TA)
    for k in sorted(IL,key=lambda k:IL[k]):
        o=out['il'][k];print(IL[k],'|',U[o['o']][0],round(ILL[k][o['o']][1]/TR[o['o']][1]*100,1),SIR[o['o']][k],'|',U[o['c']][0],'|',', '.join(U[x[0]][0] for x in o['u'][1:4]))
