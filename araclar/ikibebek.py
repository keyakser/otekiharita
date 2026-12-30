"""İki bebek: TÜİK + MEB il verisi -> kaynak/ikibebek/veri.json
Çalıştırma: ham/apartman/venv/bin/python araclar/ikibebek.py   (xlrd gerekir)"""
import csv,json,sys,xlrd
from pathlib import Path
K=Path(__file__).resolve().parent.parent;H=K/'ham/ikibebek';M=K/'ham/sinav/meb'
I=json.loads((K/'kaynak/ortak/geo/iller.json').read_text());AD={i['n']:i['k'] for i in I};AD['Hakkari']=AD.get('Hakkâri') or AD.get('Hakkari');AD['Türkiye']=0
KOD={}
def f(x):
    x=str(x).strip().replace('"','')
    return None if x in('','-','–') else float(x.replace(',','.'))
def meb(n,ilk=9,i=0):
    s=xlrd.open_workbook(M/f'{n}.xls').sheet_by_index(i);o={}
    for r in range(ilk,s.nrows):
        v=s.row_values(r);j=next((j for j in(0,1) if str(v[j]).startswith('TR')),None)
        if j is None:continue
        a=str(v[j]).split();o.setdefault(a[0],v)
    return o
for k,v in meb(20).items():KOD[k]=0 if k=='TR' else AD[str(v[0]).split(None,1)[1].strip()]
assert len(KOD)==82 and len(set(KOD.values()))==82
BOL={}
for k,p in KOD.items():
    if p:BOL[p]=k[:4]
D={p:{} for p in range(82)}
def sdmx(d,ad,yil,cins=None,alan='CINSIYET',ek=lambda r:True):
    n=0
    for r in csv.DictReader(open(H/d)):
        if r['TIME_PERIOD']!=str(yil) or r['REF_AREA'] not in KOD or not ek(r):continue
        a=ad+{'_T':'','1':'e','2':'k'}.get(r[alan],'?') if cins else ad
        if '?' in a:continue
        assert a not in D[KOD[r['REF_AREA']]],(d,a,r);D[KOD[r['REF_AREA']]][a]=float(r['OBS_VALUE']);n+=1
    print(d,ad,yil,n);assert n in(82,246)
sdmx('boh.csv','boh',2025)
sdmx('muh18.csv','muh',2025,1)
sdmx('ortegit.csv','ort',2025,1)
for r in csv.reader(open(H/'omur.csv')):
    if r and r[0]=='2023':
        d=D[KOD[r[1]]]
        for a,v in zip(('omur','omure','omurk'),r[3:6]):d[a]=f(v)
def al(n,ad,sut):
    T=meb(n)
    for k,p in KOD.items():
        for a,s in zip(ad,sut):D[p][a]=float(T[k][s])
s=xlrd.open_workbook(M/'20.xls').sheet_by_index(0);print([ (j,str(x)[:14]) for j,x in enumerate(s.row_values(5)) if x!=''])
bas={str(x).strip().split(' Yaş')[0]:j for j,x in enumerate(s.row_values(5)) if x!=''}
for ad,g in(('oo','5'),('i','6-9'),('o','10-13'),('l','14-17')):al(20,[ad,ad+'e',ad+'k'],[bas[g],bas[g]+1,bas[g]+2])
s=xlrd.open_workbook(M/'21.xls').sheet_by_index(0);y=[j for j,x in enumerate(s.row_values(6)) if x!=''];print('tek yaş sütunları',y,s.cell_value(6,y[-1])[:30])
al(21,['y17','y17e','y17k'],[y[-1],y[-1]+1,y[-1]+2])
al(29,['si','so','ogi','ogo','di','do','dio','sl','ogl','dl'],[4,5,6,7,8,9,10,13,14,15])
# bölge verileri
B={}
for r in csv.reader(open(H/'isgucu2.csv')):
    if r and r[0]=='2025':B.setdefault(r[1],{}).update(ad=r[2],isz=f(r[4]),ist=f(r[5]))
for r in csv.reader(open(H/'yoksul2.csv')):
    if r and r[0]=='2025':B[r[1]].update(sinir=f(r[4]),yok=f(r[6]),gini=f(r[3]))
assert len(B)==26
for k,b in B.items():b['iller']=[p for p,c in BOL.items() if c==k];b['gelir']=round(b['sinir']/.6)
assert sum(len(b['iller']) for b in B.values())==81
tr=[r for r in csv.reader(open(H/'isgucu3.csv')) if r and r[0]=='2025'][0];ty=[r for r in csv.reader(open(H/'yoksul.csv')) if r and r[0]=='2025'][0]
D[0].update(isz=f(tr[4]),ist=f(tr[5]),yok=f(ty[6]),gelir=round(f(ty[4])/.6))
for p,c in BOL.items():D[p].update(isz=B[c]['isz'],ist=B[c]['ist'],gelir=B[c]['gelir'],yok=B[c]['yok'])
for r in csv.DictReader(open(K/'ham/ilce/kisibasi.csv')):
    if r['UNIT_MEASURE']=='TRY' and r['REF_AREA'] in KOD and r['TIME_PERIOD'] in('2024','2025'):D[KOD[r['REF_AREA']]]['kb'+r['TIME_PERIOD'][2:]]=float(r['OBS_VALUE'])
if __name__=='__main__':
    print({k:sum(k in D[p] and D[p][k] is not None for p in D) for k in D[0]|D[1]});print(D[0]);print(D[49])
    json.dump({'D':D,'B':B,'BOL':BOL,'KOD':KOD},open(H/'tablo.json','w'),ensure_ascii=False)
    # denetim 1: bebek ölümü / canlı doğum
    fark=[]
    for r in csv.reader(open(H/'bebekolum.csv')):
        if r and r[0]=='2025' and r[1] in KOD:
            a=D[KOD[r[1]]]['boh'];b=f(r[4])/f(r[3])*1000;fark.append((round(abs(a-b),3),r[2],round(a,2),round(b,2),r[4]))
    print('bebek ölümü denetimi',len(fark),sorted(fark)[-4:])
    ad={i['k']:i['n'] for i in I}
    for k in('boh','oo','i','o','l','y17','muh','ort','omur','omure','omurk','kb24','kb25','si','so','sl','dio','do','ogi','ogo','ogl','dl','muhk','lk'):
        L=sorted((D[p][k],ad[p]) for p in range(1,82) if D[p].get(k) is not None);print(k,'TR',round(D[0].get(k) or 0,2),[(round(a,2),n) for a,n in L[:4]],[(round(a,2),n) for a,n in L[-4:]])
    # denetim 2: ilkokul şube ve öğretmen başına öğrenci, tablo 1.17.a'daki ham sayılardan
    s=xlrd.open_workbook(M/'34.xls').sheet_by_index(0);n=0;top=[0,0,0];fk=0
    for r in range(10,s.nrows):
        v=s.row_values(r);a=(str(v[0])+' '+str(v[1])).split()
        if not a or a[0] not in KOD or 'Toplam' not in str(v[2]):continue
        p=KOD[a[0]];sb,og,ot=v[18],v[19],v[23];n+=1;fk=max(fk,abs(og/sb-D[p]['si']),abs(og/ot-D[p]['ogi']))
        if p:top=[x+y for x,y in zip(top,(sb,og,ot))]
        else:tr=[sb,og,ot]
    print('ilkokul denetimi',n,'en büyük fark',fk,'iller toplamı = ülke:',top==tr,tr)
    al=lambda p:{k:round(D[p][k],2) for k in('boh','oo','ooe','ook','si','so','l','le','lk','y17','y17e','y17k','muh','muhe','muhk','ort','orte','ortk','isz','gelir','omur','omure','omurk')}
    V={'il':{p:al(p) for p in range(82)},'bol':BOL,'bolge':{k:b['iller'] for k,b in B.items()}}
    C=K/'kaynak/ikibebek';C.mkdir(exist_ok=True);(C/'veri.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print((C/'veri.json').stat().st_size)
