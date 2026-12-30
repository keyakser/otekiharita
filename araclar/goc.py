import csv,json
from pathlib import Path
K=Path(__file__).resolve().parent.parent;H=K/'ham/goc';C=K/'kaynak/goc';C.mkdir(exist_ok=True)
nuf={};
for r in csv.DictReader(open(H/'t30.csv')): nuf.setdefault(r['IKAMET_YERI'],{})[int(r['TIME_PERIOD'])]=int(float(r['OBS_VALUE']))
E={x['nuf']:(x['k'],x['n']) for x in json.load(open(K/'kaynak/emek/data/iller-veri.json'))}
KOD={c:E[v[2025]] for c,v in nuf.items() if v.get(2025) in E}
print('kod eşlendi',len(KOD),'yıllar',sorted(nuf['_T'])[0],sorted(nuf['_T'])[-1])
def oku(f,s):
    M={};diger={}
    for r in csv.DictReader(open(H/f)):
        a,b,v=r[s],r['IKAMET_YERI'],int(float(r['OBS_VALUE']))
        if a in KOD and b in KOD: M[KOD[a][0],KOD[b][0]]=v
        else: diger[a,b]=v
    return M,diger
for f,s in(('t09_2025.csv','NUFUS_KAYIT_IL'),('t09_2008.csv','NUFUS_KAYIT_IL'),('t05_2025.csv','DOGUM_YERI_IL'),('t05_2014.csv','DOGUM_YERI_IL')):
    M,d=oku(f,s);print(f,len(M),sum(M.values()),'ülke',d.get(('_T','_T')),{k:v for k,v in d.items() if k[1]=='_T' and k[0] not in KOD},[k for k in d if k[0] not in KOD and k[0]!='_T'][:4])
def duz(M): return [M[a,b] for a in range(1,82) for b in range(1,82)]
V={}
for a,f,s in(('k25','t09_2025.csv','NUFUS_KAYIT_IL'),('k08','t09_2008.csv','NUFUS_KAYIT_IL'),('d25','t05_2025.csv','DOGUM_YERI_IL'),('d14','t05_2014.csv','DOGUM_YERI_IL')): V[a]=duz(oku(f,s)[0])
Y=[y for y in range(2007,2026)];V['yil']=Y;V['nuf']=[[nuf[c][y] for y in Y] for c,_ in sorted(((c,k[0]) for c,k in KOD.items()),key=lambda t:t[1])]
yd=oku('t05_2025.csv','DOGUM_YERI_IL')[1];V['yurtdisi']=[yd.get(('X_TR',c),0) for c,_ in sorted(((c,k[0]) for c,k in KOD.items()),key=lambda t:t[1])]
import csv as _c
AD={'9':'Daha iyi konut ve yaşam koşulları','3':'Eğitim','10':'Aileden birine bağlı taşınma','2':'Tayin, iş değişikliği','7':'İşe başlamak, iş bulmak','8':'Medeni durum, aile','11':'Aile yanına ya da memlekete dönüş','13':'Ev alınması','14':'Emeklilik','12':'Sağlık, bakım','_O':'Diğer','_U':'Bilinmeyen'}
V['neden']={y:{} for y in ('2018','2024')};V['nedenT']={}
for r in _c.DictReader(open(K/'ham/goc/icgoc1.csv')):
    y=r['TIME_PERIOD']
    if r['EGITIM_SEVIYESI']!='_T' or y not in V['neden']: continue
    n=r['GOC_ETME_NEDEN'];v=int(r['OBS_VALUE'])
    if n=='_T': V['nedenT'][y]=v
    else: V['neden'][y][AD[n]]=v
for y in V['neden']: assert sum(V['neden'][y].values())==V['nedenT'][y],(y,sum(V['neden'][y].values()))
p=C/'veri.json';p.write_text(json.dumps(V,separators=(',',':')));print(p.stat().st_size//1024,'KB')
