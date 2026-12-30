# Leylek ol: kus haritasinin verisinden (kaynak/kus/veri.json) kucuk veri.json + damla ile ortak dosyalar
# kullanim: python3 araclar/leylek.py   (arazi/renk dosyalari: araclar/damla.py)
import json,os,shutil
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C=K+'/kaynak/leylek/'
V=json.load(open(K+'/kaynak/kus/veri.json'));J=json.load(open(K+'/kaynak/damla/veri.json'))
T=V['turler'];L=T[0];assert L['id']=='leylek'
nok=[]
for p in V['noktalar']:
    ay=p.get('ay') or {}
    if not ay and not p.get('metin') and not p.get('kis'):continue
    d={'ad':p['ad'],'il':p['il'],'la':p['la'],'lo':p['lo'],'g':p['g'],'ay':ay}
    if p.get('metin'):d['m']=p['metin']
    if p.get('kis'):e=max(p['kis'],key=lambda k:k[1]);d['kis']=[e[0][:4],e[1]]
    if p.get('u'):d['u']=p['u'][:2]
    nok.append(d)
# il il leylek: ay basina 0 yok/cok az, 1 goruluyor, 2 sik
il={}
for k in range(1,82):il[k]=''.join('2' if k in L['il'][str(a)][1] else '1' if k in L['il'][str(a)][0] else '0' for a in range(1,13))
# verici yollari: ardisik ayni gunluk yerleri at; yalniz Turkiye'ye degenler zaten izler.tr icinde
iz=[]
for no,pk,a,b,yon,yil,P in V['izler']['tr']['leylek']:
    Q=[q for i,q in enumerate(P) if i==0 or q!=P[i-1]]
    if len(Q)>2:iz.append([no,pk,a,b,yon,yil,Q])
bul=lambda no,yil,yon:next(t for t in iz if t[0]==no and t[5]==yil and t[4]==yon)
R={'ilk':bul(83,1999,-1),'son':bul(117,2010,1)}
for k,t in R.items():assert t[1]==0 and t[4]==(-1 if k=='ilk' else 1),(k,t)
v={'tur':[[t['ad'],t['grup']] for t in T],'nok':nok,'leylek':{'ay':L['ay'],'il':il,'sayim':L['sayim'],'metin':L['metin']},'iz':iz,'rota':{k:t[6] for k,t in R.items()},'rotaBilgi':{k:[t[5],t[2],t[3]] for k,t in R.items()},'bogaz':V['yollar'][0]['metin'],'ad':J['ad'],'karo':json.load(open(K+'/ham/damla/karolar.json'))}
v.pop('ad');s=json.dumps(v,ensure_ascii=False,separators=(',',':'));open(C+'veri.json','w').write(s)
for f in('arazi.js','akis.js'):shutil.copy(K+'/kaynak/damla/'+f,C+f)
shutil.copy(K+'/kaynak/damla/ag.bin',C+'ag.bin')
print(len(s.encode()),'nokta',len(nok),'iz',len(iz),'il',len({p['il'] for p in nok}));print(R);print({k:il[k] for k in(10,31,34,42,65)});from collections import Counter;print(Counter(t['grup'] for t in T))
top=sorted(nok,key=lambda p:-len(p['ay']))[:6];print([(p['ad'],len(p['ay'])) for p in top]);print([(p['ad'],[sum(c[a]!='0' for c in p['ay'].values()) for a in range(12)]) for p in top])
