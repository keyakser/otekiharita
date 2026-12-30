#!/usr/bin/env python3
"""Bütün haritaları ve ana sayfayı site/ klasöründe birleştirir.
Kullanım: python3 kur.py            -> kaynakları tazeler, siteyi kurar
          python3 kur.py ekle       -> silmeden site/ üstüne yazar (elli haritalı önizleme)
          python3 kur.py en [harita…] -> yalnız İngilizce sayfaları yeniden kurar (yayin/en ve site/en; çeviri: ingilizce/, araclar/ingilizce.py)
          python3 kur.py lejant [harita…] -> yalnız önizlemedeki lejantları tazeler (metin: lejant/<harita>.json)
          python3 kur.py yayin      -> yalnız yayına hazır haritaları yayin/ klasörüne kurar (ayar: yayin.json)
Haritaların kendi klasörlerine dokunmaz; ekler yalnız site/ içindeki kopyaya yazılır."""
import csv,html,io,json,re,shutil,subprocess,datetime,sys
EKLE='ekle' in sys.argv # python3 kur.py ekle -> silmeden, eldeki kopyalarla üstüne yazar
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent/'araclar'))
import ingilizce as ING
import il_sayfa
import seo as SEO
import ana_harita as ANAH
K=Path(__file__).resolve().parent;KAY=K/'kaynak';ACIK=K/'acik' # acik/: izne bağlı bilgisi çıkarılmış yayın sürümleri, araclar/acik/ üretir
ENK='en' in sys.argv;YAYIN='yayin' in sys.argv or ENK;SITE=K/('yayin' if YAYIN else 'site')
ADRES=(K/'adres.txt').read_text().strip().rstrip('/')
ASIL={k:K/'asil'/k for k in('eski-adi','istanbul','borc')} # kendi düzeni olan üç harita
V=json.loads((K/'haritalar.json').read_text());MARKA=V['marka']['ad'] # bütün haritaların adı, metni, rengi, sırası
AY=json.loads((K/'yayin.json').read_text()) if YAYIN else {'bekleyen':{},'tasi':{},'metin':{}}
for g in V['gruplar']: g['h']=[k for k in g['h'] if k not in AY['bekleyen'] and k not in AY['tasi']]+[k for k,y in AY['tasi'].items() if y==g['ad']]
for k,m in AY['metin'].items(): V['haritalar'][k].update(m)
GRUP=[{**g,'h':[k for k in g['h'] if (KAY/k/'index.html').is_file() and k in V['haritalar']]} for g in V['gruplar']];GRUP=[g for g in GRUP if g['h']]
SIRA=[k for g in GRUP for k in g['h']];H={k:V['haritalar'][k] for k in SIRA};KISA={k:h['kisa'] for k,h in H.items()}
YENI=[k for k in SIRA if k not in ASIL and k!='emek'] # ortak motoru kullananlar
SAYI=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on'];ONLUK=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];sayi=lambda n:SAYI[n] if n<11 else (ONLUK[n//10]+' '+(SAYI[n%10] if n%10 else '')).strip()
KISI=() # listeden çıkarılacak unvanlar
KUNYE='Hazırlayan: <b>Cihad İlbaş</b> · <a href="https://x.com/cihadilbas" target="_blank" rel="noopener">X (Twitter)</a> · <a href="https://www.linkedin.com/in/cihad-ilbas/" target="_blank" rel="noopener">LinkedIn</a>'
# Lisansların istediği atıflar, sayfanın altında
ATIF={'yangin':'Yanan alanlar: © European Union, Copernicus EFFIS (CC BY 4.0)','isinma':'Copernicus İklim Değişikliği Servisi bilgisi kullanılarak hazırlandı (ERA5, CC BY 4.0)','secim':'Seçim verisi CC BY-SA 4.0 ile paylaşılabilir','maden':'Maden alanları: Maus ve ark. 2022, CC BY-SA 4.0'}
KUNYE_EN=KUNYE.replace('Hazırlayan','Made by')+' · <a href="/en/about/">About</a>'
KUNYE+=' · <a href="/hakkinda/">Hakkında</a>'
ATIF_EN={'yangin':'Burned areas: © European Union, Copernicus EFFIS (CC BY 4.0)','isinma':'Generated using Copernicus Climate Change Service information (ERA5, CC BY 4.0)','secim':'Election data shareable under CC BY-SA 4.0','maden':'Mining areas: Maus et al. 2022, CC BY-SA 4.0'}
def atif(k,en=False):
    osm=any('openstreetmap' in f.read_text(errors='ignore').lower() for f in (SITE/'en'/k if en else SITE/k).rglob('*') if f.suffix in('.js','.json','.html'))
    A=ATIF_EN if en else ATIF;L=[A[k]] if k in A else []
    if osm: L.append(f'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap {"contributors" if en else "katkıcıları"}</a> (ODbL)')
    return '<br>'+' · '.join(L) if L else ''
def tazele():
    for k,y in ASIL.items():
        if (y/'index.html').is_file(): subprocess.run(['rsync','-a','--delete','--exclude','README.md','--exclude','.DS_Store',f'{y}/',f'{KAY/k}/'],check=True)
def bir(s,a,b,ad):
    assert s.count(a)==1,(ad,a,s.count(a))
    return s.replace(a,b)
ENVAR=lambda k:(K/'ingilizce'/k/'kunye.json').is_file() # İngilizcesi hazır mı?
def HEN(k): # haritanın İngilizce künyesi
    p=K/'ingilizce'/k/'kunye.json';e=json.loads(p.read_text()) if p.is_file() else {}
    assert not e or all(e.get(a) for a in SEO.ALAN),(k,'İngilizce arama metni eksik') # yoksa sayfada Türkçesi görünürdü
    return {**H[k],'ek':None,'veri_donemi':None,**e}
def ilgi(k,en): return SEO.ilgi([(f'../{q}/',(HEN(q) if en else H[q])['baslik']) for q in H[k].get('ilgi',[]) if q in H and (not en or ENVAR(q))],en)
def dilleri(k): return ''.join(f'<link rel="alternate" hreflang="{d}" href="{ADRES}/{y}">' for d,y in(('tr',f'{k}/'),('en',f'en/{k}/'),('x-default',f'{k}/'))) if ENVAR(k) else ''
DILJS="""onclick="this.href=this.href.split('#')[0]+location.hash;try{localStorage.setItem('oh.dil',this.hreflang)}catch(e){}\""""
# logonun altındaki hesaplar; açılmamış hesap False kalır (Instagram açılınca True yapın)
HESAP=[('x','X','https://x.com/otekiharita',True,'<path fill="currentColor" d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9.1L1 2h7l4.8 6.4zm-1.2 18h1.9L7 3.9H5z"/>'),
 ('instagram','Instagram','https://www.instagram.com/otekiharita/',False,'<g fill="none" stroke="currentColor" stroke-width="2.1"><rect x="2" y="2" width="20" height="20" rx="5.6"/><circle cx="12" cy="12" r="4.7"/></g><circle cx="17.6" cy="6.4" r="1.35" fill="currentColor"/>')]
# harita sayfalarında menünün başı: logo + hesap simgeleri; menü yana kaysa da solda durur
def menubas(kok,yer,en): return f'<span class="hs-bas"><a href="{yer}" class="hs-logo"><img src="{kok}logo-beyaz.svg" alt="{"Öteki Harita: all maps" if en else "Öteki Harita: bütün haritalar"}" height="26"></a>'+''.join(f'<a class="hs-hesap" rel="me noopener" target="_blank" href="{u}" aria-label="{a}: @otekiharita" title="{a}: @otekiharita"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">{i}</svg></a>' for _,a,u,v,i in HESAP if v or 'ig' in sys.argv)+f'<input type="search" class="hs-ara" autocomplete="off" spellcheck="false" aria-expanded="false" aria-label="{"Search maps" if en else "Harita ara"}" placeholder="{"Search maps" if en else "Harita ara"}"></span>'
# menü sırası: önce bu üçü, sonra kalanlar menüdeki adıyla alfabetik
MENUBAS=['istanbul','eski-adi','ana-dil'];MENUAD={'istanbul':('Altıgen İstanbul','Hexagon İstanbul')}
def menuad(q,en): return MENUAD[q][en] if q in MENUAD else (HEN(q) if en else H[q])['kisa']
ABC={c:i for i,c in enumerate(' abcçdefgğhıijklmnoöpqrsştuüvwxyz')}
def menusira(en): return [q for q in MENUBAS if q in H]+sorted((q for q in H if q not in MENUBAS),key=(lambda q:menuad(q,1).lower()) if en else (lambda q:[ABC.get(c,99) for c in menuad(q,0).replace('I','ı').replace('İ','i').lower()]))
def bagla(q,y,sec,en):
    h=HEN(q) if en else H[q];ad=menuad(q,bool(en));t='' if h['baslik']==ad else f' data-t="{h["baslik"]}"'
    return f'<a href="{y}"'+(' aria-current=page' if sec else '')+t+f'>{ad}</a>'
MENUD=lambda en:f'<button type="button" class="hs-ac" aria-haspopup="dialog"><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M0 1.5h18M0 7h18M0 12.5h18" stroke="currentColor" stroke-width="2"/></svg>{"Maps" if en else "Haritalar"}</button>'
def serit(k,en):
    yer=lambda q:f'../{q}/';kok='../../' if en else '../'
    dil=f'<a class="hs-dil" href="../../{k}/" hreflang="tr" lang="tr" {DILJS}>Türkçe</a>' if en else f'<a class="hs-dil" href="../en/{k}/" hreflang="en" lang="en" {DILJS}>English</a>' if ENVAR(k) else ''
    return f'<body><nav class="hs-serit" aria-label="{"Maps" if en else "Haritalar"}">'+menubas(kok,'../',en)+dil+''.join(bagla(q,yer(q),q==k,en) for q in menusira(en))+MENUD(en)+'</nav><script>{const n=document.querySelector(".hs-serit"),a=n.querySelector("[aria-current]"),f=()=>{if(a.offsetWidth&&a.offsetLeft+a.offsetWidth>n.clientWidth-40)n.scrollLeft=a.offsetLeft-(n.clientWidth+n.firstElementChild.offsetWidth-a.offsetWidth)/2};f();addEventListener("load",f);document.fonts&&document.fonts.ready.then(f)}</script>'
TAM=('eski-adi','istanbul') # ekranı kaplayan iki harita: asıl sayfa harita.html, index.html üstte menüyü gösteren çerçeve
def cerceve(k,en=False):
    """Menü + harita.html çerçevesi; İngilizcesi /en/<harita>/, aynı harita.html'i ?dil=en ile açar. Haritanın dili değişince menünün dili de değişir; adres çubuğu haritanın adresini izler.
    Sayfanın yazısı (#hs-oku) menüdeki düğmeyle açılan panelde durur; <!--metin--> yerini araclar/ajan.mjs doldurur."""
    h=HEN(k) if en else H[k];kok='../../' if en else '../';hy=f'../../{k}/harita.html' if en else 'harita.html'
    def menu(e): # e: menünün dili
        yer=(lambda q:f'../{q}/') if e==en else (lambda q:f'../en/{q}/') if e else (lambda q:f'../../{q}/')
        ana='../' if e==en else '../en/' if e else '../../'
        dil=(f'../../{k}/' if e==en else '?dil=tr') if e else f'../en/{k}/' if e==en else './'
        if not e and en: dil='./'
        return f'<nav class="hs-serit" lang="{"en" if e else "tr"}" aria-label="{"Maps" if e else "Haritalar"}"{"" if e==en else " hidden"}>{menubas(kok,ana,e)}<a class="hs-dil" href="{dil}" hreflang="{"tr" if e else "en"}" lang="{"tr" if e else "en"}" {DILJS}>{"Türkçe" if e else "English"}</a><button type="button" class="hs-metin" aria-haspopup="dialog"><span>{"About this map" if e else "Harita hakkında"}</span><span class="kisa">{"Info" if e else "Bilgi"}</span></button>'+''.join(bagla(q,yer(q),q==k,e) for q in menusira(e))+MENUD(e)+'</nav>'
    return f'''<!DOCTYPE html>
<html lang="{"en" if en else "tr"}"><head><meta charset="utf-8"><title>{SEO.baslik(h["seo_baslik"],MARKA)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>if(self!==top)location.replace('{hy}'+{"'?dil=en'" if en else "location.search"}+location.hash)</script>
{bas(k,en).replace("</head>","")}<link rel="icon" href="{kok}simge.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;800&display=swap">
<link rel="stylesheet" href="{kok}ortak/lejant.css"><link rel="stylesheet" href="{kok}ortak/cerceve.css">
</head><body class="cerceve">{menu(en)}{menu(not en)}
<iframe id="hs-c" title="{h['ad']}" allow="fullscreen; clipboard-write; web-share; autoplay" allowfullscreen></iframe>
<section class="lejant tam" data-k="{k}" hidden></section>{benzer(k,en,' tamk')}<script src="{kok}ortak/lejant-tam.js"></script>
<div id="hs-oku" role="dialog" aria-modal="true" aria-label="{"About this map" if en else "Harita hakkında"}"><button type="button" class="kapa" aria-label="{"Close" if en else "Kapat"}">×</button>
<main><h1>{h['ad']}</h1>
{SEO.bolum(h,en,"alt")}
<!--metin--></main><footer class="hs-alt">{ilgi(k,en)}{KUNYE_EN if en else KUNYE}</footer></div>
<script src="{kok}ortak/cerceve.js" data-harita="{hy}" data-oteki="{f"../../{k}/" if en else f"../en/{k}/"}"></script>
</body></html>
'''
TEK="<script>if(self===top&&!/[?&]tek\\b/.test(location.search))location.replace('./'+location.search+location.hash)</script>"
def bas(k,en=False):
    h=HEN(k) if en else H[k];ad,ac=(html.escape(h[a]) for a in('seo_baslik','seo_aciklama'));u=f'{ADRES}/{"en/" if en else ""}{k}/'
    return f'''<meta name="description" content="{ac}"><link rel="canonical" href="{u}">{dilleri(k)}<meta property="og:type" content="website"><meta property="og:url" content="{u}"><meta property="og:locale" content="{"en_US" if en else "tr_TR"}"><meta property="og:site_name" content="{MARKA}"><meta property="og:title" content="{ad}"><meta property="og:description" content="{ac}"><meta property="og:image" content="{ADRES}/gorsel/{k}-paylas.jpg"><meta name="twitter:card" content="summary_large_image">
{'<link rel="icon" href="../../simge.svg" type="image/svg+xml">' if en and k not in TAM else ""}<link rel="stylesheet" href="{"../../" if en else "../"}ortak.css">\n</head>'''
ILS={} # il sayfaları: adres -> adı
def son_ekler():
    """Ortak stil dosyasının sürümünü ve telefon düzenini bütün sayfalara ekler."""
    arama();os_=__import__('hashlib').md5((KAY/'ana/ortak.css').read_bytes()).hexdigest()[:8];mo=__import__('hashlib').md5(b''.join((KAY/'ortak'/f).read_bytes() for f in('mobil.css','mobil.js'))).hexdigest()[:8]
    for p in sorted(SITE.rglob('index.html')):
        y=p.parent.relative_to(SITE).as_posix()
        y='/' if y=='.' else f'/{y}/';en=y.startswith('/en/');k=y.strip('/').split('/')[-1]
        if y not in ILS and k not in('','en') and k not in H: continue
        s=p.read_text();y2=s.replace('ortak.css"',f'ortak.css?s={os_}"')
        if y2!=s: p.write_text(y2);s=y2
        if 'class="hs-serit"' in s: # telefon düzeni
            s=re.sub(r'<link rel="stylesheet" href="/ortak/mobil\.css[^>]*>|<script src="/ortak/mobil\.js[^>]*></script>\n?','',s);s=s.replace('<section class="sahne">',f'<section class="sahne" data-k="{p.parent.name}">',1).replace('</head>',f'<link rel="stylesheet" href="/ortak/mobil.css?s={mo}"></head>',1);i=s.rindex('</body>') if '</body>' in s else len(s);j=s.find('</footer>',s.find('class="hs-alt"')) if 'class="hs-alt"' in s else -1;i=j+9 if j>0 else i;s=s[:i]+f'<script src="/ortak/mobil.js?s={mo}"></script>\n'+s[i:];p.write_text(s)
def lejant():
    """Her haritanın altına lejant şeridi: ortak/lejant.{js,css} + lejant/<harita>.json (yayında varsa lejant/<harita>.acik.json)"""
    oz=__import__('hashlib').md5(b''.join((KAY/'ortak'/f).read_bytes() for f in('lejant.js','lejant.css'))).hexdigest()[:8];eksik=[]
    for k in H:
        if k in TAM: continue
        A=K/'lejant'/f'{k}.acik.json'
        # İngilizce sayfalar hep acik/ sürümünden kurulur
        for p,kok,acik in((SITE/k/'index.html','../',YAYIN),(SITE/'en'/k/'index.html','../../',True)):
            if not p.is_file(): continue
            d=A if acik and A.is_file() else K/'lejant'/f'{k}.json';j='{}'
            if d.is_file(): j=json.dumps(json.loads(d.read_text()),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
            elif k not in eksik: eksik.append(k)
            s=re.sub(r'<link rel="stylesheet" href="[./]*ortak/lejant\.css.*?lejant\.js\?s=\w+" defer></script>','',p.read_text(),flags=re.S)
            p.write_text(bir(s,'</head>',f'<link rel="stylesheet" href="{kok}ortak/lejant.css?s={oz}"><script type="application/json" id="hs-lj">{j}</script><script src="{kok}ortak/lejant.js?s={oz}" defer></script></head>',k))
    if eksik: print('lejant metni yok:',*eksik)
def hesap(): return '<div class="hesap">'+''.join(f'<a rel="me noopener" target="_blank" href="{u}" aria-label="{a}: @otekiharita"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{i}</svg>@otekiharita</a>' for k,a,u,v,i in HESAP if v or 'ig' in sys.argv)+'</div>'
def canli(H,en): # ana sayfanın canlı haritası (araclar/ana_harita.py)
    h,v=ANAH.parca(K,H,en,__import__('il_sayfa').duz);j=json.dumps(v,ensure_ascii=False,separators=(',',':'));f=f'{"en/" if en else ""}canli.json';(SITE/f).write_text(j)
    return h.replace('id="canli"',f'id="canli" data-v="/{f}?s={__import__("hashlib").md5(j.encode()).hexdigest()[:8]}"',1)
def benzer(k,en=False,sinif=''):
    """Haritanın sağındaki üç küçük pencere: benzer haritalar. Dar ekranda haritanın altında yan yana durur."""
    L=[q for q in H[k].get('ilgi',[]) if q in H and (not en or ENVAR(q))][:3]
    if not L: return ''
    kok='../../' if en else '../';hd=lambda q:HEN(q) if en else H[q]
    def g(q):
        f=next(x for x in(f'gorsel/{q}-800.jpg',f'gorsel/{q}.jpg',f'gorsel/{q}.png') if (SITE/x).is_file());return f'<a href="../{q}/"><img src="{kok}{f}" alt="" loading="lazy" decoding="async"'+(' class="tam"' if f.endswith('.png') else '')+f'><b>{hd(q)["baslik"]}</b></a>'
    return f'<aside class="hs-benzer{sinif}" aria-label="{"Similar maps" if en else "Benzer haritalar"}"><h2>{"Similar maps" if en else "Benzer haritalar"}</h2><div>{"".join(map(g,L))}</div></aside>'
def ana(en=False):
    kok='../' if en else '';H={k:HEN(k) for k in SIRA if ENVAR(k)} if en else globals()['H'];EA=json.loads((K/'ingilizce/ana.json').read_text()) if en else {};GRUP=[{**g,'ad':EA['gruplar'][g['ad']],'h':[k for k in g['h'] if k in H]} for g in globals()['GRUP']] if en else globals()['GRUP'];GRUP=[g for g in GRUP if g['h']]
    yer=lambda k:k+'/'
    ek=lambda k:"dolu" if k=="borc" else ""
    def bolum(k,ilk=False,tek=False):
        h=H[k];g=next((p for p in(f'gorsel/{k}.jpg',f'gorsel/{k}.png') if (SITE/p).is_file()),'')
        r=';'.join(f'--{a}:{b}' for a,b in h['renk'].items())
        kc=f' srcset="{kok}gorsel/{k}-800.jpg 800w, {kok}{g} 1600w" sizes="(max-width:820px) {"100vw" if tek else "50vw"}, {"62vw" if tek else "50vw"}"' if (SITE/f'gorsel/{k}-800.jpg').is_file() else ''
        return f'''<section class="{h['sinif']}" id="{k}" style="{r}">
  <a class="gor {ek(k)}" href="{yer(k)}" tabindex="-1" aria-hidden="true"><img src="{kok}{g}"{kc} alt="" {'fetchpriority="high"' if ilk else 'loading="lazy"'}></a>
  <div class="yazi"><h3>{h['baslik']}</h3><p>{h['metin']}</p>{f'<p class="ek">{h["ek"]}</p>' if h.get('ek') else ''}<a class="ac" href="{yer(k)}" aria-label="{h['ad']}: {'open the map' if en else 'haritayı aç'}">{'Open the map' if en else 'Haritayı aç'}</a></div>
</section>'''
    B=[];ilk=True
    for g in GRUP:
        L=g['h'];o=f'<h2 class="grup" id="{re.sub("[^a-z]+","-",g["ad"].lower().translate(str.maketrans("ığüşöç","igusoc"))).strip("-")}">{g["ad"]}</h2>'
        if len(L)%2: o+=bolum(L[0],ilk,True);L=L[1:];ilk=False
        for i in range(0,len(L),2): o+='<div class="iki">'+bolum(L[i],ilk)+bolum(L[i+1])+'</div>';ilk=False
        B.append(o)
    nav=''.join(f'<div><b>{g["ad"]}</b>'+''.join(f'<a href="{yer(k)}">{H[k]["baslik"]}</a>' for k in g['h'])+'</div>' for g in GRUP)
    ozet=', '.join(H[k]['kisa'].replace('İ','i').lower() if k not in('istanbul','avrupa') else H[k]['kisa'] for k in H)
    p=SITE/'index.html';s=p.read_text()
    if en:
        s=(KAY/'ana/index.html').read_text();p=SITE/'en/index.html';ozet=', '.join(h['kisa'] if k in('istanbul','avrupa') else h['kisa'].lower() for k,h in H.items())
        for a,b in EA['html']: s=bir(s,a,b,'en/ana')
        n=len(H);B1=['','one','two','three','four','five','six','seven','eight','nine'];s=s.replace('{{SAYI}}',({40:'forty',50:'fifty',60:'sixty'}[n//10*10]+('-'+B1[n%10] if n%10 else '')) if 40<=n<70 else str(n)).replace('{{ADRES}}',ADRES)
    for a,b in(('{{SAYI}}',sayi(len(H)).strip()),('{{NAV}}',nav),('{{GRUPLAR}}',''.join(f'<a href="#{x}">{y}</a>' for x,y in re.findall(r'<h2 class="grup" id="([^"]*)">(.*?)</h2>',''.join(B)))),('{{BOLUM}}','\n'.join(B)),('{{CANLI}}',canli(H,en)),('{{NAV2}}',nav),('{{LISTE}}','All maps' if en else 'Bütün haritalar'),('{{CANLIS}}',__import__('hashlib').md5((KAY/'ana/canli.js').read_bytes()).hexdigest()[:8]),('{{OZET}}',ozet),('{{LOGO}}',(SITE/'logo.svg').read_text()),('{{HESAP}}',hesap()),('{{SURUM}}',__import__('hashlib').md5((KAY/'ana/ana.css').read_bytes()).hexdigest()[:8]),('{{MARKA}}',MARKA),('{{SOZ}}',V['marka']['soz'])): s=s.replace(a,b)
    p.write_text(s)
def arama():
    """Arama kutuları için: haritanın açıklaması ve ana sayfadaki metni (yalnız ada göre bulunamayınca bakılır)."""
    m=lambda h:re.sub(r'<[^>]+>',' ',' '.join(h.get(x,'') for x in('ad','aciklama','metin')))
    (SITE/'ortak/ara.json').write_text(json.dumps({'tr':{k:m(H[k]) for k in H},'en':{k:m(HEN(k)) for k in H if ENVAR(k)}},ensure_ascii=False,separators=(',',':')))
def ingilizce(L):
    # yayın sürümünden İngilizce sayfalar; site/ aynı klasörün kopyasını alır
    E=SITE/'en';ING.ortak(E/'ortak')
    for k in L:
        if not ENVAR(k): continue
        if k in TAM: (E/k).mkdir(parents=True,exist_ok=True);(E/k/'index.html').write_text(cerceve(k,True));continue
        yok,n=ING.kur(k,E/k);p=E/k/'index.html';s=p.read_text()
        s=re.sub(r'<meta (?:name="(?:claude:search|description|twitter:card)"|property="og:[a-z]+") content="[^"]*">\n?','',s)
        s=re.sub(r'<link rel="icon"[^>]*>\n?','',s);s=bir(s,'</head>',bas(k,True),k);assert '<html lang="en"' in s,k
        s=bir(s,'<body>',serit(k,True),k);s=bir(s,'</main>',f'</main><footer class="hs-alt">{ilgi(k,True)}{KUNYE_EN}{atif(k,True)}</footer>',k);s=SEO.ekle(SEO.ekle(s,SEO.bolum(HEN(k),True,'band' if k in('borc','emek') else 'alt'),k),benzer(k,True,' serit' if k in('borc','emek') else ''),k)
        s=re.sub(r'<title>.*?</title>',lambda m:f'<title>{html.escape(SEO.baslik(HEN(k)["seo_baslik"],MARKA),False)}</title>',s,count=1);p.write_text(s)
        if yok: print('  çevrilmemiş',k,{a:len(v) for a,v in yok.items()})
    if (E/'borc/firmalar.csv').is_file() and 'borc' in L:
        p=E/'borc/firmalar.csv';R=[r for r in csv.reader(io.StringIO(p.read_text())) if r[2] not in KISI]
        with p.open('w',newline='') as f: csv.writer(f,lineterminator='\n').writerows(R)
    if (K/'ingilizce/ana.json').is_file(): ana(True)
    if ENK: lejant()
    if ENK and (K/'site').is_dir(): shutil.copytree(E,K/'site/en',dirs_exist_ok=True)
def kur():
    if EKLE: # hiçbir şey silmez: site/ üstüne yazar
        yok=lambda d,a:[f for f in a if Path(d)==KAY/'istanbul' and f in('_headers','robots.txt','404.html')]
        shutil.copytree(KAY/'ana',SITE,dirs_exist_ok=True);shutil.copytree(KAY/'ortak',SITE/'ortak',dirs_exist_ok=True)
        for k in H: shutil.copytree(KAY/k,SITE/k,dirs_exist_ok=True,ignore=yok)
    else:
        if SITE.exists():
            assert (SITE/'sitemap.xml').is_file(),f'{SITE} bu betiğin kurduğu klasör değil'
            shutil.rmtree(SITE)
        shutil.copytree(KAY/'ana',SITE);shutil.copytree(KAY/'ortak',SITE/'ortak')
        for k in H: shutil.copytree(KAY/k,SITE/k)
        if YAYIN: # izin gerektirmeyen sürümler: acik/<harita>/ asıl kopyanın üstüne yazılır
            for k in H:
                if (ACIK/k).is_dir(): shutil.copytree(ACIK/k,SITE/k,dirs_exist_ok=True)
            for f in (ACIK/'gorsel').glob('*.jpg'): shutil.copy(f,SITE/'gorsel'/f.name)
        for f in ('istanbul/_headers','istanbul/robots.txt','istanbul/404.html'): (SITE/f).unlink(missing_ok=True)
    if YAYIN:
        for f in list((SITE/'gorsel').iterdir()):
            if re.sub(r'(-paylas)?\.\w+$','',f.name) in AY['bekleyen']: f.unlink()
    SEO.kucuk(K,SITE)
    for k in H:
        p=SITE/k/'index.html';s=p.read_text()
        s=re.sub(r'<meta (?:name="(?:claude:search|description|twitter:card)"|property="og:[a-z]+") content="[^"]*">\n?','',s)
        s=bir(s,'</head>',bas(k),k)
        if 'rel="icon"' not in s: s=bir(s,'</head>','<link rel="icon" href="../simge.svg" type="image/svg+xml">\n</head>',k)
        if k in('borc','emek') or k in YENI:
            s=bir(s,'<body>',serit(k,False),k)
            s=bir(s,'</main>',f'</main><footer class="hs-alt">{ilgi(k,False)}{KUNYE}{atif(k)}</footer>',k);s=SEO.ekle(SEO.ekle(s,SEO.bolum(H[k],False,'band' if k in('borc','emek') else 'alt'),k),benzer(k,False,' serit' if k in('borc','emek') else ''),k)
        else: # TAM
            s=re.sub(r'<link rel="canonical"[^>]*>|<meta (?:property="og:|name="twitter:)[^>]*>','',s)
            s=bir(s,'<meta charset="utf-8">','<meta charset="utf-8"><meta name="robots" content="noindex,indexifembedded">'+TEK,k)
            if k=='eski-adi': s=bir(s,'</head>','<script>self.ILSAYFA=1</script>\n</head>',k)
            if k=='istanbul': s=bir(s,'</head>',"<script>try{const d=new URLSearchParams(location.search).get('dil');if(d)localStorage.setItem('dil',d)}catch(e){}</script>\n</head>",k)
            if k=='istanbul':
                # ayrı yayının eski adresi (pages.dev Türkiye'de engelli) yerine bu sitenin adresi
                for f in('istanbul/hikayeler.html','istanbul/js/kolay.js'): q=SITE/f;q.write_text(q.read_text().replace('altigen-istanbul.pages.dev',ADRES.split('//')[1]+'/istanbul'))
                s=s.replace('altigen-istanbul.pages.dev',ADRES.split('//')[1]+'/istanbul')
            if k=='istanbul': q=SITE/'istanbul/hikayeler.html';q.write_text(bir(bir(q.read_text(),'<title>Başka İstanbul</title>',f'<title>Başka İstanbul: açık verilerle yedi hikâye · {MARKA}</title><link rel="canonical" href="{ADRES}/istanbul/hikayeler">',k),'property="og:type"','property="og:site_name" content="'+MARKA+'"><meta property="og:type"',k).replace('href="index.html"','href="harita.html"').replace('href="index.html#','href="harita.html#'))
            # telefon düzeni: paneller haritanın üstünde değil altında; harita kodu ölçüyü ve parmağın yerini oradan alır
            cm=__import__('hashlib').md5(b''.join((KAY/'ortak'/f).read_bytes() for f in('cerceveli-mobil.css','cerceveli-mobil.js'))).hexdigest()[:8]
            s=bir(s,'</head>',f'<link rel="stylesheet" href="/ortak/cerceveli-mobil.css?s={cm}">\n</head>',k);s=re.sub(r'(<body[^>]*>)(.*?)(<script)',lambda m:m[1]+m[2]+f'<script src="/ortak/cerceveli-mobil.js?s={cm}"></script>\n'+m[3],s,count=1,flags=re.S)
            if k=='eski-adi':
                q=SITE/k/'harita.js';t=bir(q.read_text(),',120,320)',',120,self.mbY?620:320)',k);t=bir(t,'ku.maxDistance=330','ku.maxDistance=innerWidth<900?640:330',k);t=t.replace('innerHeight','(self.mbY||innerHeight)')
                t=bir(t,'alt=w<900?h*.18:0','alt=w<900&&!self.mbY?h*.18:0',k);t=bir(t,'p[1]<150||p[1]>(innerWidth<900?(self.mbY||innerHeight)*.4:','p[1]<(self.mbY?40:150)||p[1]>(innerWidth<900?(self.mbY?self.mbY-40:innerHeight*.4):',k)
                assert t.count('bul(e.clientX,e.clientY)')==2;t=t.replace('bul(e.clientX,e.clientY)','bul(e.clientX,e.clientY-(self.mbT||0))');q.write_text(t)
            else: q=SITE/k/'js/arayuz.js';q.write_text(bir(q.read_text(),'al=innerWidth<=700?.18:0,uz=al?1.35:1','al=0,uz=innerWidth<=700?1.35:1',k))
            (SITE/k/'harita.html').write_text(s);p.write_text(cerceve(k));continue
        s=re.sub(r'<title>.*?</title>',lambda m:f'<title>{html.escape(SEO.baslik(H[k]["seo_baslik"],MARKA),False)}</title>',s,count=1)
        p.write_text(s)
    p=SITE/'borc/firmalar.csv';L=list(csv.reader(io.StringIO(p.read_text())));once=len(L)
    L=[r for r in L if r[2] not in KISI];print('vergi listesinden çıkan kişi kaydı:',once-len(L))
    with p.open('w',newline='') as f: csv.writer(f,lineterminator='\n').writerows(L)
    ana()
    if YAYIN: ingilizce(SIRA)
    elif (K/'yayin/en').is_dir():
        shutil.copytree(K/'yayin/en',SITE/'en',dirs_exist_ok=True)
        B=[k for k in json.loads((K/'yayin.json').read_text())['bekleyen'] if k in H and ENVAR(k)] # onay bekleyenlerin İngilizcesi yalnız önizlemede
        if B: ingilizce(B)
    for a in('index.html','404.html','hakkinda/index.html','en/about/index.html'): q=SITE/a;q.write_text(q.read_text().replace('{{ADRES}}',ADRES))
    menu=re.sub(r'<a class="hs-dil".*?</a>','',serit('eski-adi',False)).replace('<body>','').replace('"../','"../../')
    ILS.update(il_sayfa.yaz(K,SITE,ADRES,menu,KUNYE+'<br><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap katkıcıları</a> (ODbL) · Vikipedi (CC BY-SA 4.0)',MARKA))
    if not YAYIN: # yayında tarihi araclar/ajan.mjs yazar
        for y in ILS: q=SITE/y[1:]/'index.html';q.write_text(q.read_text().replace('{{TARIH}}',datetime.date.today().isoformat()))
    ILS.update({'/hakkinda/':'Hakkında','/en/about/':'Hakkında (İngilizce)'})
    son_ekler();lejant()
    g=datetime.date.today().isoformat()
    (SITE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{ADRES}/{k}</loc><lastmod>{g}</lastmod></url>' for k in['']+[f'{k}/' for k in H]+[f'en/{k}/' for k in H if YAYIN and ENVAR(k)]+['istanbul/hikayeler']*('istanbul' in H)+(['en/'] if (SITE/'en/index.html').is_file() else [])+[y[1:] for y in ILS])+'</urlset>\n')
    (SITE/'robots.txt').write_text(f'# Yapay zekâ ajanları: düz metin sürümler {ADRES}/llms.txt içinde\nUser-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: {ADRES}/sitemap.xml\n')
    (SITE/'_headers').write_text('/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n  Strict-Transport-Security: max-age=31536000\n/istanbul/vendor/*\n  Cache-Control: public, max-age=31536000, immutable\n')
    D=[f for f in SITE.rglob('*') if f.is_file()];b=max(D,key=lambda f:f.stat().st_size)
    print(len(D),'dosya',round(sum(f.stat().st_size for f in D)/1e6,1),'MB; en büyük',b.name,round(b.stat().st_size/1048576,1),'MB (sınır 25)')
    assert b.stat().st_size<25*1048576
if 'lejant' in sys.argv: # python3 kur.py lejant harita… -> yalnız site/ içindeki lejantı tazeler
    H={k:H[k] for k in sys.argv[2:]} or H;[shutil.copy(KAY/'ortak'/f,SITE/'ortak'/f) for f in('lejant.js','lejant.css','lejant-tam.js')];lejant()
elif ENK:
    yok=[a for a in sys.argv[1:] if a not in H and a not in('en','yayin','ekle')]
    if yok: raise SystemExit('Tanımadığım ad: '+', '.join(yok))
    L=[a for a in sys.argv[1:] if a in H] or SIRA;ingilizce(L);print('İngilizce kuruldu:',len(L))
else:
    if not EKLE and not YAYIN: tazele()
    kur()
