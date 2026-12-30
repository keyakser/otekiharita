"""ham/secim -> kaynak/secim/{veri,ilce}.json
veri.secim[i]: {id,tur,ad,yil,gun,metin,not,soru,u,p:[[kısa,uzun,renk,pid]],ulke:{…},il:{k:[secmen,oy,gecerli,katilim,kazananNo,[[partiNo,oy,yüzde,mv]…],not]},yok:{k:[k…]}}
ilce[id]: {p:[…], d:{ilceNo:[katilim,gecerli,kazananNo,[[partiNo,oy]…],ad?]}}"""
from ortakveri import *
d=oku('secim');I=oku('secim','ilce.json')
# Birbirine karışan tonlar ayrıldı; ötekiler yaygın seçim haritalarındaki renk
RENK={'MP1948':'#b58a2b','CMP':'#8a5a3c','ANAP':'#f2d024','DYP':'#17877a','SHP2002':'#c2588f','YRP':'#2c8a5c','TKP':'#ff7d96','BGMZ':'#97a0aa','DP1970':'#c9ae72','GP1967':'#5e7f2f','CGP':'#5e7f2f','DP1946':'#6a2be0','DTP2005':'#e3bd12','DEHAP':'#e3bd12','Evet':'#2e7d5b','Hayır':'#b5532a','SODEP':'#f2933a','MP1962':'#d3b34c','CKMP':'#7a583f'}
KISA={'AKP':'AK Parti'}
def partiler(P):
    L=list(P);return L,[[KISA.get(k,k.replace('BAĞ','Bağımsız').replace('DİĞER','Diğer')),P[k]['ad'],RENK.get(P[k].get('pid',k),P[k]['renk'] or '#97a0aa'),P[k].get('pid',k)] for k in L]
TUR=lambda s:s.get('alt') or s['tur']
S=[];yenile=None
for s in d['secim']:
    L,P=partiler(s['partiler']);no={k:i for i,k in enumerate(L)}
    def satir(v):
        q=sorted(([no[k],x['oy'],x['yuzde'],x.get('mv')] for k,x in v['parti'].items() if x.get('oy')),key=lambda x:-(x[1] or 0))
        w=v.get('kazanan');w=no[w] if w in no else (q[0][0] if q and not v.get('not','').startswith('Kaynak kitaptan okunan') else None)
        return [v['secmen'],v['oy'],v['gecerli'],v['katilim'],w,[x if x[3] is not None else x[:3] for x in q],v.get('not')]
    o=temiz({'id':s['id'],'tur':TUR(s),'ad':s['ad'],'yil':int(s['tarih'][:4]),'gun':gun(s['tarih']),'metin':s.get('metin'),'not':s.get('not'),'soru':s.get('soru'),'u':adres(s.get('u')),'p':P,'yd':s.get('yurtdisi'),
        'yok':{k:v['icinde'] for k,v in s['ilYok'].items()},'il':{k:satir(v) for k,v in s['il'].items()}})
    u=s['ulke'];o['ulke']=temiz({'secmen':u.get('secmen'),'oy':u.get('oy'),'katilim':u.get('katilim'),'mv':u.get('mv'),'p':sorted(([no[k],x['oy'],x['yuzde'],x.get('mv')] for k,x in u['parti'].items()),key=lambda x:-(x[1] or 0)),'kaz':sorted(([no[k],n] for k,n in (u.get('kazanilanIl') or {}).items() if k in no),key=lambda x:-x[1])})
    if s['id']=='yerel2019i':yenile=o
    else:S.append(o)
for o in S:
    if o['id']=='yerel2019':o['yenile']={'il':34,'ad':yenile['ad'],'gun':yenile['gun'],'metin':yenile['metin'],'p':yenile['p'],'d':yenile['il']['34']}
G=json.loads((K/'kaynak/ortak/geo/ilceler.json').read_text());GN={(str(g['k']),g['n']):i for i,g in enumerate(G)}
C={};eks=0
for s in I['secim']:
    L,P=partiler(s['partiler']);no={k:i for i,k in enumerate(L)};D={}
    for k,v in s['ilce'].items():
        for ad,x in v.items():
            if not x or not x.get('parti'):eks+=1;continue
            q=sorted(([no[p],y['oy']] for p,y in x['parti'].items() if y.get('oy')),key=lambda a:-a[1]);w=x.get('kazanan')
            r=[x['katilim'],x['gecerli'],no[w] if w in no else q[0][0],q]
            if x.get('ad') and x['ad']!=ad:r.append(x['ad'])
            D[GN[(k,ad)]]=r
    C[s['id']]={'p':P,'d':D}
N=[n for n in notlar(d['notlar']) if n['b']!='Renkler']
for n in N:n['m']=n['m'].replace('“ilYok” alanındadır','il bilgisinde yazar').replace(' ve “yurtdisi” alanında verilir','')
N.append({'b':'Renkler','m':'Renkler yaygın seçim haritalarındaki renklerdir; birbirine çok yakın olan birkaç partinin rengi bu haritada değiştirildi. Halk oylaması renkleri bu harita için seçildi. Koyu renk, birincinin oy payının daha yüksek olduğunu gösterir.'})
KUR={k:[v['ad'],gun(v['tarih']),v['not']] for k,v in d['ilKurulus'].items()}
yaz('secim',{'secim':S,'kurulus':KUR,'notlar':N,'kaynaklar':d['kaynaklar']});yaz('secim',C,'ilce.json')
print(len(S),{k:len(v['d']) for k,v in C.items()},'boş',eks)
for s in S:
    b=[k for k,v in s['il'].items() if v[4] is None]
    if b:print(s['id'],'kazanansız',b)
