"""Yemek haritası: ham/tarim/ci_liste.json + ham/yemek/belge.json (tescil belgeleri) -> kaynak/yemek/veri.json
Önce: ham/yemek/{indir,indir2,oku}.py"""
import json,re,sys,unicodedata,math
from collections import Counter,defaultdict
from ortakveri import K,IL,oku,yaz,kimlik,temiz,gun
def nn(s):
    s=(s or '').replace('İ','i').replace('I','ı').lower().replace('ı','i');return ' '.join(re.sub('[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))).split())
G=json.loads((K/'kaynak/ortak/geo/ilceler.json').read_text());IG={i['k']:i for i in json.loads((K/'kaynak/ortak/geo/iller.json').read_text())};IK={nn(n):k for k,n in IL.items()}
ozel={(59,'tekirdag merkez'):'Çerkezköy',(20,'denizli merkez'):'Merkezefendi'};ye={};AD=[]
for i,x in enumerate(G):
    a=ozel.get((x['k'],nn(x['n']))) or ('Merkez' if x['n'].endswith(' Merkez') else x['n']);AD.append(a);ye[x['k'],nn(a)]=i
def enlem(o):x,y=o;return round((x+37120)/65536*360-180,4),round(math.degrees(math.atan(math.sinh((1-2*(y+24064)/65536)*math.pi))),4)
B=oku('yemek','belge.json')
TUR=[ # sıra önemli; ad (ve belgedeki ürün türü) içinde aranır
('tatli',r'tatli\w*|helva\w*|baklava\w*|kadayif\w*|lokum\w*|sutlac\w*|kunefe\w*|kurabiye\w*|kek|keki|seker\w*|revani\w*|gullac\w*|dondurma\w*|muhallebi\w*|zerde\w*|pestil\w*|kome\w*|lokma\w*|hosmerim\w*|cezerye\w*|akide\w*|pismaniye\w*|asure\w*|hosaf\w*|paluze\w*|kazandibi|tavukgogsu|kerebic\w*|gerebic\w*|samsa\w*|zulbiye\w*|macun\w*|cikolata\w*|orcik|orcig\w*|sucugu cevizli|cevizli sucuk\w*|cevizli sucug\w*|sambali\w*|sobiyet\w*|nuriye|pasta|pastasi|badem ezmesi|findik ezmesi|fistik ezmesi|antep ezmesi|bici|hasita\w*|pepecura\w*|nevzine\w*|sarayli\w*|bulama\w*|marmelat\w*|kavut\w*|kiliçe|harire\w*|alluciye|haytali\w*|cirli|muska|muskasi|bastik|bastig\w*|krokan\w*|halkasi|sekerleme\w*|kedibatmaz'),
('corba',r'corba\w*|lebeni\w*|beyran\w*|arabasi\w*|tutmac\w*|tarhana\w*|toyga\w*|yuvalama\w*|sirik|siron\w*|sulusu|paca|pacasi|harse|alacas\w*|ayran as\w*|gendime as\w*|mahluta\w*'),
('ekmek',r'ekme[kg]\w*|lavas\w*|simid\w*|simit\w*|corek|coregi|bazlama\w*|yufka\w*|kombe\w*|gombe\w*|pogaca\w*|bagaca\w*|kahke\w*|peksimet\w*|somun\w*|gevre[kg]\w*|kulce|kulcesi|kulunce\w*|nokul\w*|boyoz\w*|hamursuz\w*|ketesi?|kete|kumru\w*|tapla\w*|lokul\w*|halka'),
('hamur',r'bore[kg]\w*|manti|mantisi|pide|pidesi|lahmacun\w*|gozleme\w*|katmer\w*|eriste\w*|hingal\w*|hingel\w*|hinkal\w*|etli ?ekmek|semse[kg]\w*|sembusek|bukme\w*|hamur\w*|makarna\w*|sehriye\w*|tatar\w*|cantik\w*|pisi|pisisi|tost\w*|cizla\w*|akitma\w*|akiti|kaygana\w*|tirit|tirid\w*|sac ici|yaglama\w*|haluj|piruhi|cig ?bore[kg]\w*|dolama\w*|hosmak|lalanga|agziacig\w*|omac\w*|holuska\w*|kivirma\w*'),
('balik',r'bali[kg]i?|baligi|hamsi\w*|midye\w*|alabali\w*|lakerda\w*|kefal\w*|sardalya\w*|istakoz|karides|ahtapot\w*|inci kefali|levrek\w*|firkiye|kalkan\w*|etbaligi'),
('et',r'keba[bp]\w*|kofte\w*|kavurma\w*|doner\w*|tandir\w*|pirzola\w*|sucuk\w*|sucug\w*|pastirma\w*|kokorec\w*|kelle\w*|et|eti|tavuk|tavugu|kaz|kazi|buryan\w*|biryan\w*|cop sis\w*|sis|ciger\w*|yahni\w*|guvec\w*|kuzu\w*|kaburga\w*|bonfile\w*|iskembe\w*|mumbar\w*|sirdan\w*|cagirtlak|tantuni\w*|kiyma\w*|kapama\w*|haslama\w*|cebic|oruk|orug\w*|icli kofte\w*|kibe\w*|kubbe\w*|kaytaz|sogus|durum\w*|pehli\w*|bandirma\w*|banduma\w*|dovme et|tava|tavasi|hindi\w*|oglak\w*|keci\w*|soguru?me\w*|tas kebab\w*|tuzlama\w*'),
('pilav',r'pila[vf]\w*|kesk[eae]\w*|bulgur\w*|firik\w*|herise\w*|herse\w*|gendime\w*|asur\w*|hedig\w*|hedik|kisir|batiri[kg]\w*|dovme\w*|hasil\w*'),
('icecek',r'serbet\w*|surub\w*|surup\w*|kahve\w*|cay|cayi|boza\w*|ayran\w*|sira|sirasi|salep\w*|limonata\w*|gazoz\w*|salgam\w*|hardaliye\w*|sirkencubin|reyhani|suyu|nektar\w*|soda\w*'),
('cesni',r'tursu\w*|baharat\w*|salca\w*|tuz|tuzu|eksi|eksisi|egsisi|nardeg\w*|sirke\w*|keki[kg]\w*|suma[kg]\w*|zahter\w*|cemen\w*|sos|sosu|safran\w*|nanesi|biberiye\w*|tarhun\w*|pul biber\w*|acika\w*|taratoru?|haspir|aspir|corek otu|kisnis|isot\w*'),
('kahvalti',r'bal|bali|tereyag\w*|sadeyag\w*|kaymak|kaymag\w*|yogur[td]\w*|recel\w*|pekmez\w*|tahin\w*|zeytinyag\w*|zeytin|zeytini|yag|yagi|ezme|ezmesi|kuymak|kuymag\w*|mihlama\w*|muhlama\w*|menemen\w*|cokelek\w*|kes|kesi|petek|susam|hashas\w*|hashasi|katik|yumurta\w*|kahvalti\w*|kurut|leblebi\w*'),
('sebze',r'dolma\w*|sarma\w*|salata\w*|piyaz\w*|meze\w*|cacik|cacig\w*|humus\w*|borani\w*|meftune\w*|musakka\w*|turlu\w*|kabak\w*|patates\w*|fasulye\w*|mercimek\w*|nohut\w*|bakla\w*|pancar\w*|lahana\w*|ot|otu|fava|babagan\w*|muhammara\w*|haydari|kizartma\w*|bostana\w*|yaglisi|mantar\w*|ispanak|asma yapra\w*'),
]
TUR=[(a,re.compile(r'(?<!\w)(?:'+p+r')(?!\w)')) for a,p in TUR]
OZEL=[('et',r'(kaburga|ciger|dalak|mumbar|iskembe) (dolmasi|sarma)|ikbebet|imlebbes'),('hamur',r'tiriti$'),('balik',r'balik ekmek|balik cokrat'),('hamur',r'etli ?ekme|lahmacun|kiymali ekme|sucuk ekme|sac ici'),('sebze',r'yalanci|zeytinyagli|yogurtlu (patates|taze)|cevizli biber|muhammara|sarma ici|zilk'),('ekmek',r'tahinlisi|mayalisi'),('tatli',r'cevizli sucu|badem ezme|findik ezme|kabak tatli|ceviz ezme|antep fistik ezme|et sekeri'),('et',r'cig ?kofte|simit kebab|et doner|(?<!\w)(mercimek|patates)li kebap'),('corba',r'(?<!\w)(eksi|simit|ayran|lebeniye|tutmac|gendime|bugday|dovme|nohutlu|mercimekli|tirsik)(li)? (asi)$')]
MAL=[('Bulgur',r'bulgur\w*|simit\b(?=.*bulgur)|dugu\b|dugurcuk\w*'),('Döğme, yarma buğday',r'dovme\w*|yarma\w*|gendime\w*|asurelik|keskeklik|firik\w*|siyez\w*|(?<!karanlik )kara bugday'),('Mısır',r'misir\w*'),('Pirinç',r'pirin[cç]\w*'),('Yoğurt, ayran',r'yogur[td]\w*|ayran\w*|kurut\b|keş\b'),('Peynir, çökelek',r'peynir\w*|cokele[kg]\w*|\blor\w*|minci\b'),('Süt, kaymak',r'sut|sutu|sutle|kayma[kg]\w*'),
('Kuzu, koyun eti',r'kuzu\w*|koyun\w*|oglak\w*|kuyruk yag\w*|keci\w*'),('Dana, sığır eti',r'dana\w*|sigir\w*|manda\w*'),('Tavuk, hindi, kaz',r'tavu[kg]\w*|hindi\w*|\bkaz\b|\bkaz eti\w*|ordek\w*|horoz\w*'),('Balık, deniz ürünü',r'bali[kg](?!esir)(?! otu| cesit)\w*|hamsi(?!koy)\w*|midye(?! sekli)\w*|alabali\w*|karides\w*|kefal\w*'),('Sakatat',r'ciger\w*|iskembe\w*|bagirsa[kg]\w*|bumbar\w*|mumbar\w*|kelle\w*|\bpaca\w*|sirdan\w*|bobre[kg]\w*|yure[kg]\w*'),
('Nohut',r'nohut\w*|noh[uo]d\w*|leblebi\w*'),('Mercimek',r'mercime[kg]\w*'),('Fasulye, börülce, bakla',r'fasulye\w*|borulce\w*|bakla\b|baklasi'),('Patlıcan',r'patlican\w*'),('Kabak',r'kaba[kg]\w*'),('Patates',r'patates\w*'),('Lahana, pazı, pancar',r'lahana\w*|\bpazi\w*|pancar\w*'),('Ispanak, yabani otlar',r'ispana[kg]\w*|madima[kg]\w*|semizotu\w*|ebegumec\w*|isirgan\w*|pirpirim\w*|ciris\w*|kenger\w*|kuzukula\w*|yabani ot\w*|gulik|evelik|efelik|labada|yemlik'),('Asma yaprağı',r'asma yapra\w*|uzum yapra\w*|bag yapra\w*'),('Domates, salça',r'domates\w*|salca\w*'),
('Ceviz',r'ceviz\w*'),('Fıstık',r'antep fisti\w*|antepfisti\w*|fisti[kg] ici|boz ic|yesil fistik'),('Fındık',r'findi[kg]\w*'),('Badem',r'badem\w*'),('Kestane',r'kestane\w*'),('Susam, tahin',r'susam\w*|tahin\w*'),('Haşhaş',r'hashas\w*'),('Üzüm, pekmez',r'uzum\w*|pekmez\w*|sira|sirasi'),('Kayısı, erik, elma',r'kayisi\w*|\beri[kg]\w*|elma\w*|ayva\w*|armut\w*'),('Nar, sumak ekşisi',r'\bnar\b|\bnar eksi\w*|sumak\w*|sumag\w*'),('Bal',r'\bbal\b|\bbali\b|\bbalin\b|\bballi\b'),('Zeytinyağı, zeytin',r'zeytin\w*'),('Tereyağı',r'tereyag\w*|sadeyag\w*|tere yag\w*'),('Tarhana',r'tarhana\w*')]
MAL=[(a,re.compile(r'(?<!\w)(?:'+p+')')) for a,p in MAL]
PIS=[('Tandırda',r'tandir\w*'),('Taş fırında',r'tas firin\w*|kara firin\w*|odun firin\w*'),('Köz ya da ateşte',r'kozde|koz uzerinde|mangal\w*|odun atesi\w*|odun komuru\w*|komur ates\w*'),('Sacda',r'\bsac\b|\bsacda\b|\bsac uzerinde\b'),('Kuyuda',r'\bkuyu\w*'),('Güveçte',r'guvec\w*|toprak kap\w*|comle[kg]\w*'),('Yağda kızartılarak',r'kizgin yag\w*|kizartil\w*')]
PIS=[(a,re.compile(r'(?<!\w)(?:'+p+')')) for a,p in PIS]
HAM={43,50,55,121,44,48};GIDA={47,49,51,52,53,54,56,57,58,59}
IS46=re.compile(r'(?<!\w)(?:tursu\w*|recel\w*|pekmez\w*|salca\w*|pestil\w*|basti[kg]\w*|leblebi\w*|sirke\w*|marmelat\w*|kome\w*|eksisi|egsisi|\w*ezmesi|muskasi|hosaf\w*|kavurga\w*|cevizli sucu\w*|orci[kg]\w*|kuru kayisi\w*|salgam\w*|cir|ciri)(?!\w)')
def duz(s):
    s=re.sub(r'\s+',' ',(s or '').replace('i̇','i').strip()).strip(' .,“”"')
    if s.isupper() or s.islower():s=' '.join((w[0].replace('i','İ').upper() if w[0]!='i' else 'İ')+w[1:].replace('I','ı').replace('İ','i').lower() for w in s.split())
    return s
def ikiad(s):
    p=[q.strip() for q in re.split(r'\s*/\s*',s) if q.strip()]
    if len(p)>1 and len(p[0].split())==1 and len(p[1].split())>1:p=[p[0]+' '+' '.join(p[1].split()[1:])]+p[1:]
    return p[0],p[1:]
var=set();N=[];dis=[];gor=set()
S=sorted(oku('tarim','ci_liste.json').values(),key=lambda x:(not x['registered'],nn(x['name'])))
for x in S:
    g=(x.get('productGroup')or{}).get('id');ad,diger=ikiad(duz(x['name']));a=nn(ad);b=B.get(str(x['id'])) or {}
    if g not in GIDA and not((g in(46,None)) and IS46.search(a)):continue
    if re.search(r'(?<!\w)(sabun\w*|mermer\w*|tasi|kolonya\w*|koyunu|kupu|peyniri|sarab\w*|sarap)(?!\w)',a) and 'taratoru' not in a:dis.append(ad);continue
    det=(K/f"ham/yemek/ci/{x['id']}.json");dt=json.loads(det.read_text()) if det.exists() else {}
    c=dt.get('city') or x.get('city') or {};d=dt.get('district') or x.get('district') or {}
    sin=b.get('sinir') or '';ns=nn(sin)
    # il: belgedeki coğrafi sınır > listedeki il
    iller=[IK[m] for m in dict.fromkeys(re.findall('|'.join(sorted(map(re.escape,IK),key=len,reverse=True)),ns)) if re.search(rf'(?<!\w){m} (?:ili|illeri|ilinin|ilinde|il |ve |merkez)',ns+' ') or ns==m]
    k=IK.get(nn(c.get('name') or ''))
    ilk=next((IK[m] for m in sorted(IK,key=len,reverse=True) if re.match(m+r'(?!\w)',a)),None) or {'antep':27,'maras':46,'urfa':63,'antakya':31,'afyon':3,'izmit':41}.get(a.split()[0] if a else '')
    if iller and k not in iller:k=iller[0]
    if not iller and ilk and ilk!=k:k=ilk
    if not iller and ilk is None: # il adı geçmiyor: adın başındaki ilçe ya da başvuranın ili
        u=[kk for (kk,n) in ye if n!='merkez' and len(n)>3 and a.startswith(n+' ')]
        if len(set(u))==1:k=u[0]
        elif k is None or 'kontrol' in sys.argv:
            q=[IK[m] for m in IK if re.search(rf'(?<!\w){m}(?!\w)',nn((dt.get('applicantOrRegistrant') or '')+' '+(dt.get('address') or '')))]
            if q and k not in q:
                if 'kontrol' in sys.argv:print('İL?',ad,'| liste',IL.get(k),'| başvuran',[IL[z] for z in q],dt.get('applicantOrRegistrant'))
                if k is None and len(q)==1 and not re.search('turk |geleneksel|yogurt$|doner$|gullac|kazandibi|tavukgogsu|lokum',a):k=q[0]
    if k is None:dis.append(ad+' [il yok]');continue
    ic=None;tok=' '+a+' ';h=[i for (kk,n),i in ye.items() if kk==k and n not in('merkez',nn(IL[k])) and f' {n} ' in tok]
    if h:ic=max(h,key=lambda i:len(AD[i]))
    if ic is None and len(iller)<2 and ' ilceler' not in ns and len(re.findall(r' ilces|ilcesi',ns))==1:
        for q in re.findall(r'(\w+(?: \w+)?) ilce',ns):
            for z in(q,q.split()[-1]):
                if ic is None and (k,z) in ye:ic=ye[k,z]
    if ic is None and not b and ilk!=k and d.get('name'):
        bas=nn(dt.get('applicantOrRegistrant'));dn=nn(d['name'])
        if (k,dn) in ye and (dn in bas or dn in a):ic=ye[k,dn]
    bt=nn((b.get('tur') or '').split('/')[0]);tn=nn(b.get('tanim'))
    aa=nn(re.sub(r'\(.*?\)','',ad)) or a;son=aa.split()
    t=next((y for y,p in OZEL if re.search(p,aa)),None)
    for w in(' '.join(son[-2:]) if len(son)>2 and re.search(r' (ekmek|ekmegi|sucugu?|ezmesi|et|bore[kg]\w*|as\w*|kofte\w*|sis)$',aa) else '',son[-1] if son else '',aa):
        if t is None and w:t=next((y for y,p in TUR if p.search(w)),None)
    if t is None or (t=='ekmek' and re.search(r'etli ekmek|kiymali ekmek|sucuk ekmek',a)):t=next((y for y,p in TUR if bt not in('yemek','') and p.search(bt)),None) or t
    mtn=tn[:900]+' '+nn((b.get('metot') or '')[:1100]);ML=[y for y,p in MAL if p.search(a+' '+mtn)] if b else [y for y,p in MAL if p.search(a)]
    if re.search('kaz dagi|kaz daglari',mtn+a) and 'Tavuk, hindi, kaz' in ML and not re.search('tavuk|hindi|kaz eti',mtn):ML.remove('Tavuk, hindi, kaz')
    ta=g==52
    if g==52:t='kahvalti';ML=['Bal']
    if g==53:t='kahvalti';ML=[y for y in ML if y in('Zeytinyağı, zeytin','Tereyağı')] or (['Zeytinyağı, zeytin'] if 'zeytin' in a else [])
    if g==57:t='icecek'
    if g==58 and t in(None,'kahvalti','et'):t='cesni'
    if g==59 or g==47:t='tatli'
    if g==56 and t is None:t='kahvalti'
    if t is None:
        if g==54:t='hamur'
        elif re.search(r'(?<!\w)asi$',a):t='corba'
        elif {'Kuzu, koyun eti','Dana, sığır eti','Tavuk, hindi, kaz','Sakatat'}&set(ML) or re.search(r'(?<!\w)(et|eti|etli|kiyma\w*)(?!\w)',tn[:500]):t='et'
        elif 'Balık, deniz ürünü' in ML:t='balik'
        elif {'Bulgur','Döğme, yarma buğday','Pirinç'}&set(ML):t='pilav'
        elif g==49:t='et'
        elif g in(46,None):t='kahvalti'
        else:t='sebze'
    if t in('icecek',) and g==51:t='sebze' if 'ayran' not in a else 'corba'
    key=(a,k)
    if key in gor:dis.append(ad+' [ikinci kayıt]');continue
    gor.add(key)
    f=G[ic] if ic is not None else IG[k];lo,la=enlem(f['o'])
    PS=[y for y,p in PIS if p.search(mtn)] if b and t in('et','ekmek','hamur','tatli','balik','sebze','pilav') else []
    no=dt.get('registrationNumber') or x.get('registrationNumber');ic_ad=AD[ic] if ic is not None else None
    N.append(temiz({'id':kimlik(ad,var),'ad':ad,'il':k,'diger':', '.join(diger),'iller':iller if 1<len(iller)<12 else None,'la':la,'lo':lo,'ic':(ic_ad if ic_ad!='Merkez' else IL[k]+' merkez') if ic_ad else None,'g':t,'m':ML,'p':PS,'tes':1 if x['registered'] else None,
      'bt':(b.get('tur') or '').split('/')[0].strip() or None,'sin':sin[:160] if sin and nn(sin)!=nn(IL[k]+' ili') else None,'no':no if x['registered'] else None,'ta':(dt.get('registrationDate') if x['registered'] else dt.get('applicationDate')) or x.get('registrationDate'),
      'yap':duz(dt.get('applicantOrRegistrant')),'ci':x['id'],'pdf':dt.get('pdfLink') if x['registered'] else None}))
C=Counter(n['g'] for n in N);M=Counter(m for n in N for m in n.get('m',[]))
if 'liste' in sys.argv:
    for t in C:print('##',t,C[t],' ; '.join(n['ad']+('/'+n['ic'] if n.get('ic') else '') for n in N if n['g']==t))
    print('DIŞARIDA',len(dis),dis)
Y=Counter(n['ta'][:4] for n in N if n.get('tes') and n.get('ta'))
for n in N:n['ta']=gun(n['ta'][:10]) if n.get('ta') else None
NOT=[{'b':'Bu harita neyi gösteriyor?','m':f"Türk Patent ve Marka Kurumunun coğrafi işaret sicilindeki yemek, çorba, tatlı, ekmek, içecek ve öteki yiyecekler: {sum(1 for n in N if n.get('tes'))} tescilli kayıt, {sum(1 for n in N if not n.get('tes'))} başvuru. Peynirlerin, şarapların ve tarım ürünlerinin kendi haritaları var; burada yer almazlar.",'u':['https://ci.turkpatent.gov.tr/cografi-isaretler']},
{'b':'Bir yemeğin haritada olmaması ne demek?','m':'Yalnızca o yemek için başvuru yapılmadığını gösterir. Bir ilde çok kayıt olması, o ilin mutfağının daha zengin olduğu anlamına gelmez; belediyelerin ve odaların ne kadar başvuru yaptığını da yansıtır.'},
{'b':'Yemek nereye ait?','m':'Yer, tescil belgesindeki coğrafi sınırdan alındı. Aynı yemek komşu illerde, başka ülkelerde ya da başka bir adla da yapılıyor olabilir. Sicil, yemeği orada kimlerin, hangi halkın yaptığını yazmaz.'},
{'b':'Malzemeler nasıl bulundu?','m':'Malzemeler ve pişirme biçimi, tescil belgesindeki tanım ve bileşen listesinden bilgisayarla tarandı; küçük hatalar olabilir. Başvuru aşamasındaki kayıtların belgesi yayımlanmadığı için yalnızca adında geçen malzeme sayılır. Tarifin tamamı belgededir.'},
{'b':'Noktaların yeri','m':'Sınırı bir ilçe olan yemek o ilçeye, bütün il olan yemek ilin içine dağıtılarak kondu. Nokta, tek bir lokantanın ya da köyün yeri değildir.'}]
KAY=[['Türk Patent ve Marka Kurumu, Coğrafi İşaretler Sicili','https://ci.turkpatent.gov.tr/cografi-isaretler','Ad, tür, coğrafi sınır, tescil ve başvuru bilgisi; tescil belgelerindeki tanım ve bileşen listeleri (Aralık 2026)']]
if __name__=='__main__':
    (K/'kaynak/yemek').mkdir(exist_ok=True)
    DZ=json.loads((K/'ham/yemek/duzelt.json').read_text()) # elle kısaltılan yer tarifleri
    for a in N:
        for k,v in DZ.get(a['id'],{}).items(): a.pop(k,None) if v is None else a.update({k:v})
    yaz('yemek',{'noktalar':N,'mal':[[a,n] for a,n in M.most_common()],'yil':sorted([int(y),v] for y,v in Y.items()),'notlar':NOT,'kaynaklar':KAY})
    print(len(N),C.most_common(),'\n',M.most_common(),'\nilçesi olan',sum(1 for n in N if n.get('ic')),'il',len({n['il'] for n in N}),'dışarıda',len(dis),sorted(Y.items()))
