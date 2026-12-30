"""Avrupa'daki Türkiyeliler + Türkiye'ye gelenler verisi. Çalıştır: python3 araclar/disgoc.py"""
import json,csv,collections,os
K=os.path.expanduser('~/Projeler/haritalar/');H=K+'ham/disgoc/'
yaz=lambda y,d:(json.dump(d,open(K+y,'w'),ensure_ascii=False,separators=(',',':')),print(y,os.path.getsize(K+y)))
def ES(f,agg=None):
    d=json.load(open(H+f));g=d['dimension']['geo']['category']['index'];t=d['dimension']['time']['category']['index'];nt,ng=len(t),len(g);G={v:k for k,v in g.items()};T={v:int(k) for k,v in t.items()};o=collections.defaultdict(dict)
    for k,v in d['value'].items():
        k=int(k);b=k//nt//ng
        o[{'EL':'GR','UK':'GB'}.get(G[(k//nt)%ng],G[(k//nt)%ng])].setdefault(b,{})[T[k%nt]]=v
    return {c:max(v.values(),key=len) for c,v in o.items()} # yaş tanımı iki kez gelirse uzun olanı
I3='DEU DE FRA FR NLD NL AUT AT GBR GB BEL BE CHE CH SWE SE DNK DK NOR NO FIN FI ITA IT ESP ES PRT PT GRC GR BGR BG ROU RO HUN HU CZE CZ SVK SK SVN SI POL PL LUX LU IRL IE ISL IS EST EE LVA LV LTU LT HRV HR MLT MT CYP CY MKD MK ALB AL SRB RS BIH BA MNE ME MDA MD UKR UA BLR BY RUS RU LIE LI'.split();I3=dict(zip(I3[::2],I3[1::2]))
def OE(f,olcu,dim):
    o=collections.defaultdict(dict)
    for r in csv.DictReader(open(H+f)):
        if r['SEX']=='_T' and r['OBS_VALUE'] and r['MEASURE']==olcu:o[r[dim]][int(r['TIME_PERIOD'])]=int(float(r['OBS_VALUE']))
    return o
# --- A) Avrupa
U=json.load(open(H+'undesa_tr.json'));UY=[1990,1995,2000,2005,2010,2015,2020,2024];UK='HIJKLMNO'
UA={276:'DE',250:'FR',528:'NL',40:'AT',826:'GB',56:'BE',756:'CH',752:'SE',208:'DK',578:'NO',246:'FI',380:'IT',724:'ES',620:'PT',300:'GR',100:'BG',642:'RO',348:'HU',203:'CZ',703:'SK',705:'SI',616:'PL',442:'LU',372:'IE',352:'IS',233:'EE',428:'LV',440:'LT',191:'HR',470:'MT',196:'CY',807:'MK',8:'AL',688:'RS',70:'BA',499:'ME',498:'MD',804:'UA',112:'BY',643:'RU',438:'LI'}
A={}
for r in U['A']:
    k=UA.get(int(r['E']))
    if k and r.get('D'):A[k]={'dogum':[int(r.get(c,0) or 0) for c in UK]}
dog,vat,bas,esk,yur=[ES('es_%s.json'%x) for x in('dogum','vatandas','siginma','siginma_eski','yurttaslik')]
gel,cik,ov=OE('oecd.csv','B11','REF_AREA'),OE('oecd.csv','B12','REF_AREA'),OE('oecd.csv','B15','REF_AREA')
DE={1961:7,1967:172,1969:322,1971:653,1973:911,1975:1077,1977:1118,1979:1268,1981:1546,1983:1552,1985:1402,1987:1454,1989:1613,1991:1780,1993:1918,1995:2014,1997:2107}
ISY=['1961–66',1967,1968,1969,1970,1971,1972,1973,1974,1975]
ISCI={'DE':[168991,7199,41409,98142,96936,65684,65875,103753,1228,237],'FR':[88,0,0,191,9036,7897,10610,17544,10577,19],'AT':[4973,1043,673,973,10622,4620,4472,7083,2501,197],'CH':[504,215,97,183,1598,1342,1312,1109,770,90],'NL':[6598,48,875,3404,4843,4853,744,1994,1503,22],'BE':[13917,0,0,0,431,583,113,265,555,39],'GB':[8,0,0,4,536,1289,82,116,133,64]}
ANL={'DE':'30 Ekim 1961','AT':'15 Mayıs 1964','BE':'16 Temmuz 1964','NL':'19 Ağustos 1964','FR':'8 Nisan 1965','SE':'10 Mart 1967'}
for k,a in A.items():
    i3=next((x for x,y in I3.items() if y==k),None)
    if dog.get(k):y=max(dog[k]);a['es']=[y,dog[k][y]]
    v={**(ov.get(i3) or {}),**(vat.get(k) or {})}
    if k=='GB':v=ov.get('GBR',{})
    if k=='DE':v={**{y:n*1000 for y,n in DE.items()},**v}
    if v:a['vat']=sorted(v.items())
    g=gel.get(i3)
    if g:a['gel']=sorted((y,n) for y,n in g.items())
    if cik.get(i3):a['cik']=sorted(cik[i3].items())
    s={**(esk.get(k) or {}),**(bas.get(k) or {})}
    if s:a['sig']=sorted(s.items())
    if yur.get(k):a['yur']=[min(yur[k]),max(yur[k]),sum(yur[k].values())]
    if k in ISCI:a['isci']=ISCI[k]
    if k in ANL:a['anl']=ANL[k]
A['DE']['kok']=[2025,2648000];A['NL']['kok']=[2026,479880]
O=lambda o:{int(y):o[y] for y in o}
TOP=[195095,8947,43204,103975,129575,88442,85229,135820,20211,1985]
BOL={1973:[132670,3146],1974:[18272,1939],1975:[1612,2786],1976:[3569,6215],1977:[3927,14128],1978:[2364,14492],1979:[1847,19375],1980:[2754,25749],1981:[1300,57600],1982:[402,48976],1983:[464,52006],1984:[164,45551],1985:[450,46903],1986:[810,34898]}
yaz('kaynak/avrupa/veri.json',{'uy':UY,'isy':ISY,'isciToplam':TOP,'bolge':[[y,*v] for y,v in BOL.items()],'u':A})
t=[sum(a['dogum'][i] for a in A.values()) for i in range(8)];print('Avrupa Türkiye doğumlu',dict(zip(UY,t)),len(A))
dunya=next(r for r in U['A'] if r['B']=='World');print('Dünya',dunya['O'],dunya['H'])
for k in sorted(A,key=lambda k:-A[k]['dogum'][-1])[:14]:
    a=A[k];g=dict(a.get('gel',[]));m=max(g,key=g.get) if g else None;print(k,a['dogum'][-1],a.get('es'),a['vat'][-1] if 'vat' in a else None,'zirve',m,g.get(m),'95-24',sum(g.values()),'yur',a.get('yur'),'isci',sum(a.get('isci',[0])))
# --- B) Gelenler
E={'EL':'GR','UK':'GB','EX_MK':'MK','CT':'KKTC'}
def TU(f,s):
    o=collections.defaultdict(lambda:collections.defaultdict(int))
    for r in csv.DictReader(open(H+f)):
        if r['SEX']=='_T' and r['OBS_VALUE']:o[E.get(r[s],r[s])][int(r['TIME_PERIOD'])]+=int(float(r['OBS_VALUE']))
    return {k:sorted(v.items()) for k,v in o.items()}
D,V=TU('dogum.csv','DOGUM_YERI_ULKE'),TU('vatandas.csv','VATANDASLIK_ULKESI')
print('kod dışı',[k for k in D if len(k)!=2]);
ge=OE('oecd_tr.csv','B11','CITIZENSHIP');geY=sorted(ge['W'])
n=json.load(open(H+'unhcr_tr2.json'))['items'];M=collections.defaultdict(dict)
UN={'Syrian Arab Rep.':'SY','Iraq':'IQ','Afghanistan':'AF','Iran (Islamic Rep. of)':'IR','Bosnia and Herzegovina':'BA','Ukraine':'UA','Somalia':'SO'}
for x in n:
    v=int(x['refugees'] or 0)+int(x['asylum_seekers'] or 0);k=UN.get(x['coo_name'].strip())
    if k and v and x['year']>=1985:M[k][x['year']]=v
s=open(H+'belge/geray.txt').read();import re;i=s.index('1923             50,259');b=s[i:s.index('Toplam',i)+60];YL={int(m[1]):int(m[3].replace(',','')) for m in re.finditer(r'(19[2-7]\d)\s*(?:\([^)]*\))?\s+([\d.]+,?\d*)\s+([\d]+,\d{3})',b)}
NE=json.load(open(K+'ham/geo/ne_tur.geojson'))['features'];P=[f['properties'] for f in NE];I=lambda a:next((p['ISO_A2_EH'] for p in P if p['ISO_A3_EH']==a),None)
from importlib.util import spec_from_file_location as _s
AD={p['ISO_A2_EH']:p['NAME_TR'] for p in P if p['ISO_A2_EH']!='-99'};AD.update({o['k']:o['n'] for o in json.load(open(K+'kaynak/ortak/geo/ulkeler.json'))});AD.update({'US':'ABD','KR':'Güney Kore','ZA':'Güney Afrika','CD':'Kongo DC','EX_SU':'Eski SSCB','EX_YU':'Eski Yugoslavya','RS_ME':'Sırbistan-Karadağ','CZ_SK':'Çekoslovakya','EX_CZ':'Çekoslovakya','_O':'Öteki','KKTC':'Kuzey Kıbrıs'})
print('adsız',[(k,D[k][-1]) for k in {*D,*V} if k in D and k not in AD])
ge={('W' if k=='W' else I(k)):v for k,v in ge.items() if k=='W' or I(k)}
yaz('kaynak/gelenler/veri.json',{'ad':{k:AD[k] for k in {*D,*V,*ge} if k in AD},'dogum':D,'vat':V,'yillik':sorted(YL.items()),'mulk':{k:sorted(v.items()) for k,v in M.items()},'akY':geY,'ak':{k:[v.get(y) for y in geY] for k,v in ge.items() if max(v.values())>=1500 }})
print([(k,D[k][-1][1]) for k in sorted(D,key=lambda k:-D[k][-1][1])[:40]])
print(geY,sorted(ge,key=lambda k:-max(ge[k].values()))[:40])
