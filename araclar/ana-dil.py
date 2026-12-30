#!/usr/bin/env python3
"""ham/ana-dil/sonuc.json -> kaynak/ana-dil/{veri.json,iller65.json}"""
import json,math
from pathlib import Path
from shapely.geometry import shape,mapping
from shapely.ops import unary_union
K=Path(__file__).resolve().parent.parent;C=K/'kaynak/ana-dil';d=json.load(open(K/'ham/ana-dil/sonuc.json'))
RENK={'Türkçe':'#c9a23a','Kürtçe':'#d9562b','Zazaca':'#e88a5a','Arapça':'#7f9a35','Rumca':'#3f7fc4','Ermenice':'#a83a6b','Çerkesçe':'#5b6fb8','Abazaca':'#94a5dd','Gürcüce':'#4f9a6a','Lazca':'#2fa7a0','Pomakça':'#b07a4c','Boşnakça':'#77602f','Arnavutça':'#cf5f95','Yahudice':'#33557f','Tatarca':'#9a6fb5','Bulgarca':'#5e7d52','Kıptice':'#c98fb0','Diğer':'#8b8f98'}
ES={'Kırmanca':'Kürtçe','Kırdaşça':'Kürtçe'}
def grup(q):
    o={}
    for k,v in q.items():
        if v: a=ES.get(k,k if k in RENK else 'Diğer');o[a]=o.get(a,0)+v
    return o
ad={int(k):v['ad'] for k,v in d['iller']['1965'].items()};iller={};bagli={}
for y,Q in d['iller'].items():
    T={}
    for k,q in Q.items():
        # 1927: Aksaray bugün Niğde'ye (1933), Şebinkarahisar Giresun'a, Osmaniye (Cebelibereket) Adana'ya eklenir
        h={'SK':28,'68':51,'80':1}.get(k) or int(k);assert h in ad,(y,k)
        t=T.setdefault(h,{'t':0,'d':{}});t['t']+=q['toplam']
        for a,v in grup(q['diller']).items(): t['d'][a]=t['d'].get(a,0)+v
    iller[y]=T;bagli[y]={k:d['ilEslemeYil'][y].get(str(k)) for k in ad if k not in T}
    s=sum(t['t'] for t in T.values());f=d['ulke'][y]['toplam']-s
    print(y,len(T),'il; ülke - iller =',f,'eksik iller',{ad[k]:ad.get(v) for k,v in bagli[y].items()})
    assert all(v in T for v in bagli[y].values() if v)
ulke={y:{'diller':grup(q['diller']),'t':q['toplam']} for y,q in d['ulke'].items()}
# 1965 illeri: ilçelerden birleştir
G={}
for f in json.load(open(K/'ham/geo/ilce_s.json'))['features']:
    if not f['geometry']: continue
    k,n=f['properties']['k'],f['properties']['n'];e=d['ilce65'].get(str(k),{});h=e.get(n,k)
    assert h in ad,(k,n);G.setdefault(h,[]).append(shape(f['geometry']).buffer(0))
w=lambda lo,la:((lo+180)/360*65536-37120,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*65536-24064)
BUG={i['k']:i for i in json.load(open(K/'kaynak/ortak/geo/iller.json'))};L=[]
def temiz(g,e=.0006): return unary_union(g).buffer(e).buffer(-e)
for k in sorted(ad):
    g=temiz(G[k]);P=[]
    for p in getattr(g,'geoms',[g]):
        for h in [p.exterior,*[i for i in p.interiors if i.length>.15]]:
            q=[]
            for x,y in (w(*c[:2]) for c in h.simplify(.0012).coords):
                t=(round(x*8),round(y*8))
                if not q or q[-1]!=t: q.append(t)
            if len(q)<4: continue
            r=[*q[0]]
            for a,b in zip(q,q[1:-1]): r+=[b[0]-a[0],b[1]-a[1]]
            P.append(r)
    b=max(getattr(g,'geoms',[g]),key=lambda s:s.area).representative_point();o=w(b.x,b.y)
    L.append({'k':k,'n':BUG[k]['n'],'m':BUG[k]['m'],'o':[round(v,1) for v in o],'r':P})
assert len(L)==67;(C/'iller65.json').write_text(json.dumps(L,ensure_ascii=False,separators=(',',':')))
YENI=[];KAP={}
for k,e in d['ilEsleme'].items():
    n=BUG[int(k)]['n'];YENI.append([n,e['ana'],f"1965’te {', '.join(ad[i] for i in e['iller65'])}"])
    for i in e['iller65']: KAP.setdefault(i,[]).append((n,len(e['iller65'])>1))
def ve(l): return l[0] if len(l)==1 else ', '.join(l[:-1])+' ve '+l[-1]
KAP={k:'1965’te bu ilin sınırları içinde: bugünkü '+ve([n+(' ilinin bir bölümü' if b else '') for n,b in v])+'.' for k,v in KAP.items()}
U=lambda *a:list(a);P='https://kutuphane.tuik.gov.tr/pdf/'
notlar=[{'b':x['b'],'m':x['m'].replace("'",'’'),'u':[x[z] for z in('u','u2','u3') if x.get(z)]} for x in d['notlar']]
notlar.insert(3,{'b':'İl sınırları değişti','m':'Haritada 1965’in 67 ili var. Önceki sayımlarda ayrı satırı olmayan iller, o gün bağlı oldukları ilin sayısıyla gösterildi; bu yaklaşık bir eşlemedir. 1927’deki Şebinkarahisar ili Giresun’a, Aksaray Niğde’ye, Cebelibereket Adana’ya eklendi. Hatay 1927 ve 1935’te Türkiye sınırları dışındaydı.','u':[]})
notlar.append({'b':'“Diğer” neleri kapsıyor','m':'İngilizce, Almanca, Fransızca, İtalyanca, İspanyolca, Rusça, Farsça gibi diller, sayımın kendi “diğer” satırı ve dili bilinmeyenler burada toplandı. 1965’te 45 kişi Kırmanca, 42 kişi Kırdaşça yazıldı; bunlar ve 1950’deki 3.378 Kırdaşça Kürtçeye eklendi.','u':[]})
Y2={ES.get(k,k):0 for k in d['ikinciDil1965']['diller']}
for k,v in d['ikinciDil1965']['diller'].items(): Y2[ES.get(k,k)]+=v['ikinciDil']
V={'renk':RENK,'sira':list(RENK),'yillar':[int(y) for y in iller],'iller':iller,'bagli':bagli,'ulke':ulke,'ikinciUlke':{k:v for k,v in Y2.items() if k in RENK and k!='Diğer'},'kapsam':KAP,'yeni':YENI,
 'dilNot':{'Zazaca':'Zazaca yalnız 1950 ve 1965 sayımlarında ayrı yazıldı.','Kürtçe':'1950 ve 1965’te Zazaca ayrı yazıldı; öteki yıllarla karşılaştırırken ikisini birlikte düşünün.','Yahudice':'“Yahudice” sayım yayınlarındaki addır. 1935 ve 1945’te ayrıca İspanyolca yazılan 14.242 ve 11.152 kişi var; Ladino konuşanlar iki başlığa dağılmış olabilir.','Kıptice':'“Kıptice” sayım yayınlarındaki addır; Romanlar için kullanılmıştır. Yalnız 1935 ve 1945’te ayrı yazıldı.',**{x:f'{x} 1927 sayımında ayrı yazılmadı.' for x in('Gürcüce','Lazca','Abazaca','Pomakça','Boşnakça')}},
 'serAlt':'Yedi sayımın ülke toplamları. Zazaca yalnız 1950 ve 1965’te ayrı yazıldı.','notlar':notlar,
 'kaynak':[[f'{y} genel nüfus sayımı',q['kaynak'],'DİE/TÜİK, '+q['yer'].split(', ',1)[-1].replace(' + ',' ve ')+'.'] for y,q in d['ulke'].items()]+[['1965 ikinci dil tablosu',d['ikinciDil1965']['kaynak'],'Tablo 18, basılı s. 166-167.'],['İllerin kuruluşu','https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27nin_illeri','Vikipedi il maddeleri (CC BY-SA); 1965 ilçeleri sayım cildinden denetlendi.']]}
(C/'veri.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')))
for f in('veri.json','iller65.json'): print(f,(C/f).stat().st_size//1024,'KB')
for x in V['kaynak']: print(x)
