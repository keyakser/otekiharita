"""Sigortasız: ham/kayitdisi (SGK sayfası + TÜİK akışları) -> kaynak/kayitdisi/veri.json"""
import json,csv,sys,re
from ortakveri import K,IL,yaz
sys.path.insert(0,str(K/'ham/kayitdisi'));from cikar import satir,say
H=K/'ham/kayitdisi'
def coz(f):
    R=satir(f);bol,sek,yil,cin={},{},{},{};m='yil'
    for r in R:
        a=r[0];v=[say(c) for c in r[1:]]
        if 'Bölgelere Göre' in a:m='bol';continue
        if 'Faaliyet Koluna' in a:m='sek';continue
        if sum(x is not None for x in v)<3:continue
        if re.fullmatch(r'\d{4}',a):(yil if m=='yil' else cin)[a]=v[:6 if m=='yil' else 3]
        else:
            w=v[:13];assert len(w)==13 and None not in w,(a,v);(bol if m=='bol' else sek)[a]=w
            if a=='Toplam':m='sek'
    return bol,sek,yil,cin
A,B2=coz('o_2024.html'),coz('o_2023.html');assert A==B2
bol,sek,yil,cin=A;ulke=bol.pop('Toplam');assert len(bol)==26 and len(sek)==18
PL={v:k for k,v in IL.items()};PL.update({'Afyon':PL['Afyonkarahisar'],'Hakkari':30})
BL=[]
for a,v in bol.items():BL.append({'il':[PL[x.strip()] for x in a.split(',')],'v':v})
assert sorted(i for b in BL for i in b['il'])==list(range(1,82))
for i,y in enumerate(range(2009,2022)):
    assert abs(ulke[i]-yil[str(y)][5])<.01 and abs(ulke[i]-cin[str(y)][2])<.01 and min(b['v'][i] for b in BL)<ulke[i]<max(b['v'][i] for b in BL)
V={}
for r in csv.DictReader(open(H/'tr_ceyrek.csv')):
    if r['UNIT_MEASURE']=='PER_THOU' and r['OBS_VALUE']:V[r['SEX'],r['TARIM_TARIMDISI'],r['SGK_KAYIT'],r['TIME_PERIOD']]=float(r['OBS_VALUE'])
Y=range(2014,2026);TR={}
for c in('_T','1','2'):
    for t in('_T','1','2'):
        TR[c[-1]+t[-1]]=[[round(sum(V[c,t,s,f'{y}-Q{q}'] for q in(1,2,3,4))/4) for y in Y] for s in('1','2')]
for i,y in enumerate(Y): # parçalar bütünü veriyor mu
    for s in(0,1):
        assert abs(TR['T1'][s][i]+TR['T2'][s][i]-TR['TT'][s][i])<4 and abs(TR['1T'][s][i]+TR['2T'][s][i]-TR['TT'][s][i])<4
u={}
for r in csv.DictReader(open(H/'tr_isteki.csv')):
    if r['UNIT_MEASURE']=='PER_THOU' and r['TARIM_TARIMDISI'] in('_T','1') and r['OBS_VALUE']:u.setdefault((r['ISTEKI_DURUM'],r['SEX'],r['TARIM_TARIMDISI']),{})[r['TIME_PERIOD']]=float(r['OBS_VALUE'])
f=lambda k,y:round(sum(u[k][f'{y}-Q{q}'] for q in(1,2,3,4))/4)
aile={y:{'E':f(('3','1','_T'),y),'K':f(('3','2','_T'),y),'KT':f(('3','2','1'),y),'T':f(('3','_T','_T'),y),'ist':f(('_T','_T','_T'),y)} for y in(2021,2025)}
for y in aile:
    P=sum(f((d,'_T','_T'),y) for d in('1','21','22','3'));print(y,aile[y],'durumlar toplamı',P,{d:f((d,'_T','_T'),y) for d in('1','21','22','3')})
son={q:[V['_T','_T','1',q],V['_T','_T','2',q]] for q in('2026-Q3',)}
print(son,{k:round(v[1][-1]/v[0][-1]*100,1) for k,v in TR.items()},'2021',round(TR['TT'][1][7]/TR['TT'][0][7]*100,2),'SGK',ulke[-1])
yaz('kayitdisi',{'yil':list(range(2009,2022)),'bolge':BL,'ulke':ulke,'sektor':[[a,v] for a,v in sek.items()],'cins':{y:v for y,v in cin.items()},'tarim':{y:v[:2]+[v[5]] for y,v in yil.items()},'tryil':list(Y),'tr':TR,'aile':aile,'son':son})
