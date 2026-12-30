#!/usr/bin/env python3
"""Pazar yeri: tarım verisinden (kaynak/tarim) dökülebilir taneler çıkarır -> kaynak/pazar/veri.json
Her ürün için bir tanenin kaç ton ettiği seçilir; ildeki tane = yuvarla(il üretimi / tane tonu). 2021-2025 ortalaması, ton."""
import json,math
from pathlib import Path
K=Path(__file__).resolve().parent.parent
D=json.loads((K/'kaynak/tarim/veri.json').read_text());IC=json.loads((K/'kaynak/tarim/ilce.json').read_text())
ILK={i['k']:i['n'] for i in json.loads((K/'kaynak/ortak/geo/iller.json').read_text())}
# ilçe -> il: ilceler.json sırası tarım verisindeki sırayla aynı
IL_ILCE=[i['k'] for i in json.loads((K/'kaynak/ortak/geo/ilceler.json').read_text())]
import unicodedata
def kimlik(s):
    s=s.replace('İ','i').lower().replace('ı','i');s=''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
    return '-'.join(''.join(c if c.isalnum() else ' ' for c in s).split())
BUYUK={'karpuz','kavun','lahana','bal-kabagi','kabak','karnabahar','seker-pancari','misir','muz','brokoli','marul'}
ORTA={'uzum','elma','armut','ayva','nar','portakal','mandalina','limon','greyfurt','turunc','seftali-nektarin','domates','patates','kuru-sogan','patlican','hiyar','biber','havuc','avokado','enginar','kereviz','kirmizi-pancar','salgam','turp','trabzon-hurmasi','pamuk','kivi','incir','acur','pirasa','kultur-mantari','cay','ispanak','pazi','sarimsak'}
SIN={2:320,1:480,0:680} # boya göre en çok tane
SEC={'findik':500} # elle seçilenler
BAS=[1,1.5,2,2.5,3,4,5,6,8]
def secim(t,en):
    for e in range(-4,7):
        for b in BAS:
            q=b*10**e
            if t/q<=en: return round(q,6)
sayi=lambda v:int(v) if v==int(v) else v
U=[]
for no,u in enumerate(D['urun']):
    if u[1]=='yem': continue
    L=sorted(((int(k),q[2]) for k,v in D['il'].items() for q in v['u'] if q[0]==no and q[2]>0),key=lambda x:(-x[1],x[0]));T=sum(x[1] for x in L)
    if T<50: print('dışarıda',u[0],T);continue
    i=kimlik(u[0]);b=2 if i in BUYUK else 1 if i in ORTA else 0;q=SEC.get(i) or secim(T,SIN[b])
    ilce=sorted(((d,x[2]) for d,v in enumerate(IC) for x in v if x[0]==no and x[2]>0),key=lambda x:-x[1])[:5]
    U.append({'id':i,'ad':u[0],'t':u[1],'top':round(T),'b':b,'tane':sayi(q),'il':[[k,sayi(round(v,1))] for k,v in L],'ic':[[D['ilce'][d][0],IL_ILCE[d],sayi(round(v))] for d,v in ilce],'s25':u[4]})
on={k:next((x['id'] for x in U if x['ad']==D['urun'][v['o']][0]),None) for k,v in D['il'].items()}
V={'urun':U,'one':on,'il':ILK}
p=K/'kaynak/pazar/veri.json';p.write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print(len(U),'ürün',p.stat().st_size,'bayt')
if __name__=='__main__':
    for x in U:
        n=[round(v/x['tane']) for _,v in x['il']]
        print(x['id'],x['b'],x['tane'],'ton; tane',sum(n),'|',ILK[x['il'][0][0]],n[0],'%%%.0f'%(x['il'][0][1]/x['top']*100),x['ic'][0][:2])
