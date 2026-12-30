# Merdiven: gelir basamaklarının sınırları -> kaynak/merdiven/veri.json.  python3 araclar/merdiven.py
import csv,json,math,re
from pasta import K,oku,bolgeler
T=K/'ham/pasta/tuik';Y=2026;E='Eşdeğer'
O,OB,ES,MB,MT=[oku(T/f) for f in('ort10_tr.csv','ort10_b.csv','esik_tr.csv','med_b.csv','med_tr.csv')]
def dec(D,y,d): return [next((v.get(d) for (k,yy),v in D.items() if yy==y and E in k and re.search(rf'gruplar:{n}\. ',k)),None) for n in range(1,11)]
esik=lambda y,p:next(v['Türkiye-TR'] for (k,yy),v in ES.items() if yy==y and E in k and f'(%{p})' in k)
med=lambda D,y,d:next(v.get(d) for (k,yy),v in D.items() if yy==y and E in k)
L=math.log
def konum(m,d,b): return (L(b)-L(m[d-1]))/(L(m[d])-L(m[d-1]))
def sinir(m,w1,w9,orta=None):
    s=[math.exp(L(m[d-1])+(w1 if d==1 else w9 if d==9 else .5)*(L(m[d])-L(m[d-1]))) for d in range(1,10)]
    if orta: s[4]=orta
    assert all(m[i]<s[i]<m[i+1] for i in range(9)),(m,s)
    return s
TR='Türkiye-TR';m=dec(O,Y,TR);w1,w9=konum(m,1,esik(Y,10)),konum(m,9,esik(Y,90))
tr=sinir(m,w1,w9,esik(Y,50));tr[0]=esik(Y,10);tr[8]=esik(Y,90)
# --- denetim 1: yöntemi her yılın yayımlanmış eşikleriyle sına (Türkiye, %10 %50 %90; ağırlık 2026'nınki)
f=[];
for y in range(2006,Y+1):
    a=dec(O,y,TR)
    if None in a: continue
    s=sinir(a,w1,w9);f+=[(abs(s[i]/esik(y,p)-1),y,p) for i,p in((0,10),(4,50),(8,90))]
print('Türkiye eşikleri, 21 yıl: en büyük sapma',max(f),'ortalama',round(sum(x[0] for x in f)/len(f),4))
# --- denetim 2: bölgelerin yayımlanmış ortancası
g=[]
for y in range(2014,Y+1):
    for d in MB[next(k for k in MB if k[1]==y)]:
        a=dec(OB,y,d);c=med(MB,y,d)
        if None in a or not c: continue
        g.append((abs(math.sqrt(a[4]*a[5])/c-1),y,d))
print('bölge ortancaları',len(g),'karşılaştırma, en büyük sapma',max(g))
assert abs(esik(Y,50)-med(MT,Y,TR))<1
r=[x for x in csv.DictReader(open(K/'ham/kira/tuik/tufe_tt01.csv')) if x['INDICATOR']=='F_TFE' and x['COICOP_2018']=='0' and x['FREQ']=='M' and x['DEGISIM']=='1']
F={x['TIME_PERIOD']:float(x['OBS_VALUE']) for x in r};o25=sum(F[f'2025-{i:02d}'] for i in range(1,13))/12;son=max(F)
B=bolgeler(T/'ort10_b.csv');R=lambda a:[round(x) for x in a];bb=[]
for b in B:
    a=dec(OB,Y,b['d']);c=med(MB,Y,b['d']);bb.append({'i':b['i'],'o':R(a),'s':R(sinir(a,w1,w9,c)),'m':round(c)})
V={'tufe':round(F[son]/o25,5),'ay':son,'tr':{'o':R(m),'s':R(tr),'m':round(esik(Y,50))},'b':bb,'kat':[[y,round(a[9]/a[0],2)] for y in range(2006,Y+1) if None not in(a:=dec(O,y,TR))]}
json.dump(V,open(K/'kaynak/merdiven/veri.json','w'),separators=(',',':'));print(V['tufe'],son,V['tr'],V['kat'][0],V['kat'][-1])
def bas(s,x): return 1+sum(x>=q for q in s)
for ad,ay,e in(('tek kişi, bir asgari ücret',28075.5,1),('4 kişi, iki asgari ücret',56151,2.1),('4 kişi, 100 bin',100000,2.1),('tek kişi, iki asgari',56151,1)):
    x=ay*12/V['tufe']/e;L_=sorted((bas(b['s'],x),b['i']) for b in bb);print(ad,round(x),'TR',bas(tr,x),'bölge',L_[0],L_[-1])
