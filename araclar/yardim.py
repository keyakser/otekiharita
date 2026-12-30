"""Yardım alan haneler: ham/yardim/{kitapcik,gss}.json + TÜİK hane, nüfus -> kaynak/yardim/veri.json"""
import json,csv
from ortakveri import K,IL,yaz
H=K/'ham/yardim';B=json.load(open(H/'kitapcik.json'));G=json.load(open(H/'gss.json'))
N={};HH={}
for r in csv.DictReader(open(K/'ham/goc/t30.csv')):
    if r.get('ADNKS_GOSTERGE')=='NUFUS':N[r['IKAMET_YERI'],r['TIME_PERIOD']]=float(r['OBS_VALUE'])
for r in csv.DictReader(open(H/'hane_t06.csv')):
    if r['HANEHALKI_TIPI']=='_T' and r['ADNKS_GOSTERGE']=='HH_SAY':HH[r['IKAMET_YERI'],r['TIME_PERIOD']]=float(r['OBS_VALUE'])
GO=json.load(open(K/'kaynak/goc/veri.json')) # TÜİK bölge kodu, nüfus dizisinin tamamı eşlenerek
kn=kh={k:next(a for a,y0 in N if y0=='2025' and a not in('TR','_T') and all(N[a,str(y)]==GO['nuf'][k-1][i] for i,y in enumerate(GO['yil']))) for k in IL};Y=[str(y) for y in range(2012,2026)]
tr=lambda D,y:D.get(('_T',y)) or D.get(('TR',y))
for y in('2023','2024'):assert abs(sum(HH[kh[k],y] for k in IL)-tr(HH,y))<2,y
o={'yil':[int(y) for y in Y],'il':{}}
for k in IL:
    a=B['1'].get(str(k)) or B['2'][str(k)];c=B['3'][str(k)];assert a['yil']==2023 and c['yil']==2024
    o['il'][k]={'h':[a['hane'],c['hane']],'tl':[a['tl'],c['tl']],'hs':[int(HH[kh[k],'2023']),int(HH[kh[k],'2024'])],'ev':a['evde'],'g':[G['il'][y][str(k)] for y in Y],'n':[int(N[kn[k],y]) for y in Y]}
o['tr']={'h':[4989456,4574684],'hs':[int(tr(HH,'2023')),int(tr(HH,'2024'))],'n':[int(tr(N,y)) for y in Y],'g':[sum(v['g'][i] for v in o['il'].values()) for i in range(len(Y))],
 'devlet':[G['ulus'][y]['devlet'] if int(y)>=2016 else None for y in Y],'hane':{'2019':3282975,'2020':6630682,'2021':5903515,'2023':4989456,'2024':4574684,'2025':3991766},
 'yasli':[829853,690071,629590,601793,620019,618162,709590,805432,825573,836665,828360,812694],'engelli':[530720,579703,600470,605394,623765,613480,621934,623840,617031,616548,616026,618249]}
print('il toplamı 2023',sum(v['h'][0] for v in o['il'].values()),'ülke',4989456,'2024 9ay',sum(v['h'][1] for v in o['il'].values()))
yaz('yardim',o)
L=sorted((round(v['h'][0]/v['hs'][0]*100,1),IL[k]) for k,v in o['il'].items());print(L[:8],L[-10:]);print('TR',4989456/o['tr']['hs'][0])
L=sorted((round(v['g'][-1]/v['n'][-1]*100,1),IL[k]) for k,v in o['il'].items());print(L[:8],L[-10:],o['tr']['g'][-1]/o['tr']['n'][-1])
print([sum(1 for k,v in o['il'].items() if v['h'][0]/v['hs'][0]>.5)])
