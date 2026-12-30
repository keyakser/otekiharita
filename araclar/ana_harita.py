"""Ana sayfanın tepesindeki canlı harita: 12 konu, 81 il. kur.py çağırır; sayılar haritaların kendi veri dosyalarından gelir.
parca(K,H,en) -> (html, veri sözlüğü). Yeni konu: KONU'ya satır, deger()'e hesap, RENK'e renkler."""
import json,re,collections
from html import escape as E
L=None
def oku(K,k): return json.loads((K/f'kaynak/{k}/veri.json').read_text())
# --- sınırlar: komşu iller aynı çizgiyi paylaşır, sadeleştirince arada boşluk kalmaz
def yollar(K,esik=9):
    G=json.loads((K/'kaynak/ortak/geo/iller.json').read_text());R=[];kom=collections.defaultdict(set)
    for f in G:
        for r in f['r']:
            x,y=r[0],r[1];h=[(x,y)]
            for i in range(2,len(r),2): x+=r[i];y+=r[i+1];h.append((x,y))
            if h[0]==h[-1]: h.pop()
            R.append((f['k'],h))
            for a,b in zip(h,h[1:]+h[:1]): kom[a].add(b);kom[b].add(a)
    def dp(p):
        if len(p)<3: return p
        (ax,ay),(bx,by)=p[0],p[-1];n=((bx-ax)**2+(by-ay)**2)**.5;en,j=-1,0
        for i in range(1,len(p)-1):
            d=abs((bx-ax)*(ay-p[i][1])-(ax-p[i][0])*(by-ay))/n if n else ((p[i][0]-ax)**2+(p[i][1]-ay)**2)**.5
            if d>en: en,j=d,i
        return [p[0],p[-1]] if en<esik else dp(p[:j+1])[:-1]+dp(p[j:])
    yol=collections.defaultdict(list)
    for k,h in R:
        alan=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(h,h[1:]+h[:1])))/2
        if alan<2600: continue # küçük adacıklar
        d=[i for i,p in enumerate(h) if len(kom[p])!=2]
        if len(d)<2: o=min(range(len(h)),key=lambda i:h[i]);d=[o,(o+len(h)//2)%len(h)];d.sort()
        c=[]
        for a,b in zip(d,d[1:]+[d[0]+len(h)]):
            p=[h[i%len(h)] for i in range(a,b+1)];t=p[0]>p[-1] or (p[0]==p[-1] and p[1]>p[-2]);q=dp(p[::-1] if t else p);q=q[::-1] if t else q;c+=q[:-1]
        if len(c)>2: yol[k].append(c)
    X=[p for v in yol.values() for c in v for p in c];x0,y0=min(p[0] for p in X),min(p[1] for p in X);W,HH=max(p[0] for p in X)-x0,max(p[1] for p in X)-y0;o=1000/W
    def d(c):
        q=[(round((x-x0)*o,1),round((y-y0)*o,1)) for x,y in c];s=f'M{q[0][0]:g} {q[0][1]:g}l';a=q[0]
        for b in q[1:]: s+=f'{b[0]-a[0]:.1f} {b[1]-a[1]:.1f} '.replace('.0 ',' ');a=b
        return s.strip().replace(' -','-')+'z'
    M={f['k']:(round((f['m'][0]*8-x0)*o,1),round((f['m'][1]*8-y0)*o,1)) for f in G}
    return {k:''.join(d(c) for c in v) for k,v in yol.items()},M,round(HH*o,1),{f['k']:f['n'] for f in G}
# konu: ölçünün adı (tr, en), ondalık, birim (tr, en), ilin adresi
KONU={'eski-adi':('Adı değişen yer sayısı','Places renamed',0,('',''),None),
 'kira':('Metrekare kira, lira, 2026','Rent per m², lira, 2026',0,(' ₺',' ₺'),'#il='),
 'hava':('PM10 tozu, µg/m³, 2025','PM10 dust, µg/m³, 2025',0,('',''),'#il='),
 'yas':('Ortanca yaş, 2025','Median age, 2025',1,('',''),None),
 'bebek':('En çok konan kız adı, 2025','Top name for baby girls, 2025',None,('',''),None),
 'doktor':('Bir doktora düşen kişi, 2024','People per doctor, 2024',0,('',''),'#il='),
 'yesil':('1985’ten beri giden yeşil, en az','Green lost since 1985, at least',1,('%','%'),'#il='),
 'ucurum':('Kişi başına üretim, dolar, 2025','Output per person, US dollars, 2025',0,(' $',' $'),None),
 'isinma':('1961–1990’dan beri ısınma','Warming since 1961–1990, °C',1,('°','°'),'#il='),
 'yemek':('Haritadaki yöresel yemek sayısı','Local dishes on the map',0,('',''),'#il='),
 'ikibebek':('17 yaşında okulda olan','17-year-olds in school',0,('%','%'),None),
 'nufus':('Nüfus, 2025','Population, 2025',0,('',''),None)}
RENK={'eski-adi':('#1f4b4f','#3d6f6e','#6f9b90','#adc4b0','#f4ecda'),'kira':('#fbd58a','#f0ae5a','#dd7c33','#b5400b','#6e2206'),'hava':('#f3e8cc','#ecc27c','#dd9a45','#a9501f','#4a1c12'),
 'yas':('#ffe6ec','#f78fae','#d94f7e','#9c2254','#4a0a2a'),'bebek':('#e0357a','#1a7f78','#f2a900','#5b4bb5','#0b5fa5','#ffffff'),'doktor':('#cfeaf0','#86c5d2','#3f96aa','#1d6577','#0b3440'),
 'yesil':('#f4f7e6','#f2c9a0','#e28d5c','#c3241b','#74110c'),'ucurum':('#fff3d6','#f6cf8f','#e6964c','#c2410c','#6b1f06'),'isinma':('#fff3e4','#f9a27a','#e4593d','#b01717','#5e0808'),
 'yemek':('#fff0dc','#ffcf9c','#c9501a','#8a3008','#3a1404'),'ikibebek':('#fffaf6','#e5a9ae','#c0687c','#84405f','#17244a'),'nufus':('#f7fcdc','#a9c93c','#6f8f1f','#425a10','#1d2600')}
def deger(K,k,ad):
    I=range(1,82);d=None if k=='eski-adi' else oku(K,k)
    if k=='eski-adi':
        V,H=(json.loads((K/f'kaynak/eski-adi/veri/{f}.json').read_text()) for f in('yerler','harita'));c=collections.Counter(H['ilce'][r[9]][1].replace('â','a') for r in V['y']);t={ad[i]:i for i in I}
        assert set(c)<=set(t),set(c)-set(t);return {i:c.get(ad[i],0) for i in I}
    if k=='kira': return {i:d['il'][str(i)]['kira'][-1] for i in I}
    if k=='hava':
        o={}
        for i in I:
            v=[p['pm10'][2025-d['bas']][0] for p in d['noktalar'] if p['il']==i and p.get('pm10') and p['pm10'][2025-d['bas']]];o[i]=sum(v)/len(v) if v else None
        return o
    if k=='yas': return {i:d['o'][str(i)]['2025'] for i in I}
    if k=='doktor': assert d['son']==2024;return {i:d['il'][str(i)]['n'][-1]/d['il'][str(i)]['hekim'][-1] for i in I}
    if k=='yesil': return {i:sum(map(sum,d['iller'][str(i)]['t']))/d['iller'][str(i)]['y']*100 for i in I}
    if k=='ucurum': return {i:d['il'][str(i)][-1] for i in I}
    if k=='isinma': b=d['bas'];return {i:(lambda t:sum(t[2016-b:2026-b])/10-sum(t[1961-b:1991-b])/30)(d['il'][str(i)]['t']) for i in I}
    if k=='yemek': c=collections.Counter(p['il'] for p in d['noktalar']);return {i:c.get(i,0) for i in I}
    if k=='ikibebek': return {i:d['il'][str(i)]['y17'] for i in I}
    if k=='nufus': assert d['yil'][-1]==2025;return {i:d['n'][str(i)][-1] for i in I}
    if k=='bebek': assert d['yil'][-1]==2025;return {i:d['il']['k'][str(i)][-1][0][0] for i in I}
def yaz(v,o,b,en):
    if v is None: return 'no data' if en else 'veri yok'
    if o is None: return v
    s=f'{v:,.{o}f}'
    if not en: s=s.replace(',','_').replace('.',',').replace('_','.')
    return ('%'+s if not en else s+'%') if b=='%' else s+b
_ON={}
def hazir(K):
    if not _ON:
        Y,M,HH,ad=yollar(K);_ON.update(Y=Y,M=M,H=HH,ad=ad,v={k:deger(K,k,ad) for k in KONU})
    return _ON
def parca(K,H,en,slug=None):
    o=hazir(K);T=[]
    for k,(tr,ing,on,bir,_) in KONU.items():
        if k not in H: continue
        v=o['v'][k];x={'k':k,'b':H[k]['baslik'],'m':H[k]['metin'],'o':ing if en else tr,'z':H[k]['renk'],'r':RENK[k]}
        if on is None:
            c=collections.Counter(v.values()).most_common(5);x['g']=[[a,n] for a,n in c];s=[a for a,_ in c];x['s']=[s.index(v[i]) if v[i] in s else 5 for i in range(1,82)];x['y']=[v[i] for i in range(1,82)]
        else:
            D=sorted((q for q in v.values() if q is not None));kes=[D[len(D)*j//5] for j in(1,2,3,4)];x['s']=[-1 if v[i] is None else sum(v[i]>=q for q in kes) for i in range(1,82)]
            x['y']=[yaz(v[i],on,bir[en],en) for i in range(1,82)];S=sorted((i for i in v if v[i] is not None),key=lambda i:-v[i]);x['u']=[[o['ad'][i],yaz(v[i],on,bir[en],en)] for i in(S[-1],S[0])]
            x['n']=[0 if v[i] is None else 1+sum(q>v[i] for q in D) for i in range(1,82)];x['yok']=any(q is None for q in v.values())
        x['l']=KONU[k][4] or '';T.append(x)
    ad=[o['ad'][i] for i in range(1,82)];veri={'k':T,'il':ad,'m':[o['M'][i] for i in range(1,82)]}
    if slug and not en: veri['sl']=[slug(a) for a in ad]
    f=T[0];sr=lambda s:sorted(range(81),key=lambda i:[' abcçdefgğhıiijklmnoöpqrsştuüvwxyz'.find(c) for c in s[i].replace('İ','i').replace('I','ı').lower()])
    Z=lambda t,e:e if en else t
    yol=''.join(f'<path d="{o["Y"][i]}" data-i="{i-1}" fill="{f["r"][f["s"][i-1]]}"/>' for i in range(1,82))
    h=f'''<section class="canli" id="canli" aria-label="{Z("Canlı harita","Live map")}" style="--z:{f['z']['z']};--y:{f['z']['y']};--s:{f['z']['s']};--d:{f['z']['d']};--dy:{f['z']['dy']}">
<div class="cn-yazi"><div class="cn-konu"><h2>{f['b']}</h2><p>{f['m']}</p><a class="ac" href="{f['k']}/">{Z("Haritayı aç","Open the map")}</a></div><div class="cn-il" hidden></div></div>
<div class="cn-harita"><svg viewBox="-6 -6 1012 {o['H']+12:g}" role="img" aria-label="{Z("Türkiye haritası, 81 il","Map of Turkey, 81 provinces")}">{yol}<path class="cn-sec" d=""/></svg><div class="cn-ip" hidden></div></div>
<div class="cn-alt"><div class="cn-lej"></div><label class="cn-ilsec"><span>{Z("İliniz","Your province")}</span><select><option value="">{Z("İl seçin","Choose")}</option>{"".join(f'<option value="{i}">{ad[i]}</option>' for i in sr(ad))}</select></label></div>
<div class="cn-konular"><button type="button" class="cn-dur" aria-label="{Z("Konuların kendiliğinden değişmesini durdur","Stop changing topics automatically")}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z" fill="currentColor"/></svg></button>{"".join(f'<button type="button" data-k="{x["k"]}" aria-pressed="{str(x is f).lower()}">{H[x["k"]]["kisa"]}</button>' for x in T)}</div>
</section>'''
    return h,veri
