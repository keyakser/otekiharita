#!/usr/bin/env python3
"""ham/koyler/sonuc.json -> kaynak/koyler/{veri.json,koyler.txt}"""
import json,math,csv,sys
from pathlib import Path
K=Path(__file__).resolve().parent.parent;d=json.load(open(K/'ham/koyler/sonuc.json'));Y=d['yillar'];C=K/'kaynak/koyler'
def dunya(lon,lat): return ((lon+180)/360*65536-37120,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*65536-24064)
IC=[];IX={};S=[];yersiz=0;i07=Y.index(2007)
for k in d['koyler']:
    if k['lat'] is None: yersiz+=1
    IX.setdefault(k['ilce'],len(IX));x,y=dunya(k['lon'],k['lat']) if k['lat'] is not None else (None,None)
    n=[];o=None
    for i,v in enumerate(k['n']):
        if v is None: n.append('');continue
        if i>i07 and o is not None: n.append(str(v-o))
        else: n.append(str(v))
        if i>=i07: o=v
    s='j' if k.get('sicrama') else ''
    S.append('|'.join([k['ad'],str(k['il']),str(IX[k['ilce']]),('m' if k['tur']=='mahalle' else 'k')+s,'' if x is None else str(round(x*10)),'' if y is None else str(round(y*10)),','.join(n)]))
(C/'koyler.txt').write_text('\n'.join(S))
# Türkiye toplamı: genel nüfus sayımları (TÜİK); 2007 sonrası ADNKS T30
T={1927:13648270,1935:16158018,1940:17820950,1945:18790174,1950:20947188,1955:24064763,1960:27754820,1965:31391421,1970:35605176,1975:40347719,1980:44736957,1985:50664458,1990:56473035,2000:67803927}
for r in csv.DictReader(open(K/'ham/goc/t30.csv')):
    if r['REF_AREA']=='TR' and r['ADNKS_GOSTERGE']=='NUFUS' and r['IKAMET_YERI']=='_T': T[int(r['TIME_PERIOD'])]=int(r['OBS_VALUE'])
kt={int(y):v for y,v in d['denetim']['kirTurkiye'].items()}
for y,v in d['denetim']['kirIlToplami'].items():
    if int(y)>=2007 and int(y)<=2012: kt[int(y)]=v
kir=[[y,kt[y],T[y]-kt[y]] for y in sorted(kt)]
Z={k:{a:v[a] for a in('koy','mezra','kisi') if v.get(a)} for k,v in d['zorunlu'].items()}
V={'yil':Y,'ilce':list(IX),'isaret':[0,Y.index(1980),Y.index(2000),Y.index(2012),len(Y)-1],'kir':kir,'zor':Z,'zorT':[sum(v['koy'] for v in Z.values()),sum(v.get('mezra',0) for v in Z.values()),378335],'zorU':d['zorunluKaynak'],'yersiz':yersiz,'notlar':d['notlar'],'uyarilar':d.get('uyarilar')}
exec((K/'araclar/koyler_metin.py').read_text()) if (K/'araclar/koyler_metin.py').exists() else V.update(kaynak=[],kirAlt='')
p=C/'veri.json';p.write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print(len(S),'köy',yersiz,'yersiz',(C/'koyler.txt').stat().st_size//1024,'KB');print(kir[:2],kir[-6:])
