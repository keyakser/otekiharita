"""İngilizce site: yayin/en/<harita>/ . Kaynak her zaman yayın sürümüdür (kaynak/ + acik/ + isınma düzeltmesi).
ingilizce/<harita>/ içinde:
  index.html, *.js   elle çevrilmiş tam kopyalar (kaynak değişince uyarı verir: .ozet)
  sozluk.json        veri dosyalarındaki yazılar {"türkçe":"english"} (tam eşleşme); yalnız bir alana özel ise {"@alan":{…}}
  cevir.py           isteğe bağlı: ATLA={alan adları}  ve  cevir(alan,yazi)->str|None  (kalıplı yazılar)
  kunye.json         ad, baslik, kisa, aciklama, metin, ek (ana sayfa ve paylaşım yazıları)
Komutlar: python3 kur.py en [harita…]   kurar;   python3 araclar/ingilizce.py hazirla|eksik <harita…>"""
import hashlib,importlib.util,json,re,shutil,sys
from collections import Counter
from pathlib import Path
K=Path(__file__).resolve().parent.parent;KAY=K/'kaynak';ACIK=K/'acik';EN=K/'ingilizce'
# eski-adi ve istanbul kendi içinde iki dilli: /en/<harita>/ çerçevesini kur.py cerceve() yazar, burada çevrilecek dosyaları yok
def kaynak(k,f):
    a=ACIK/k/f;return a if a.is_file() else KAY/k/f
def dosyalar(k): return sorted({f.relative_to(d).as_posix() for d in(KAY/k,ACIK/k) if d.is_dir() for f in d.rglob('*') if f.is_file() and f.name!='.DS_Store'})
ozet=lambda p:hashlib.sha1(p.read_bytes()).hexdigest()[:12]
def modul(k):
    p=EN/k/'cevir.py'
    if not p.is_file():return None
    s=importlib.util.spec_from_file_location('cevir_'+k.replace('-','_'),p);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
GEC=re.compile(r'^(https?://|#[0-9a-fA-F]{3,8}$|[\d\s.,:;%+–-]*$|[a-z0-9_-]{1,40}$)')
def cevirici(k):
    p=EN/k/'sozluk.json';S=json.loads(p.read_text()) if p.is_file() else {};m=modul(k);atla=set(getattr(m,'ATLA',()));f=getattr(m,'cevir',None);yok={};n=Counter()
    def tek(alan,s):
        if not s:return s
        g=GEC.match(s) # adres, renk, sayı, küçük harfli tek sözcük: çoğu anahtar; yalnız @alan sözlüğü ya da cevir() açıkça çevirirse değişir
        r=S.get('@'+alan,{}).get(s) if isinstance(S.get('@'+alan),dict) else None
        if r is None and f and (not g or re.fullmatch('[a-z ]{3,40}',s)) and alan not in('id','u','g'):r=f(alan,s)
        if g:return r if r is not None else s
        if r is None and isinstance(S.get(s),str):r=S[s]
        if r is not None:n['çevrilen']+=1;return r
        if alan not in atla:yok.setdefault(alan,[]);yok[alan].append(s) if s not in yok[alan][-400:] else None
        return s
    def gez(o,alan=''):
        if isinstance(o,dict):return {x:gez(y,x if not re.fullmatch(r'[\d.]+',x) and len(x)<16 else alan) for x,y in o.items()}
        if isinstance(o,list):return [gez(y,alan) for y in o]
        return tek(alan,o) if isinstance(o,str) else o
    return gez,yok,n
def veri(k,f):
    t=kaynak(k,f).read_text()
    if k=='isinma' and f=='veri.json' and (K/'yayin/isinma/veri.json').is_file():t=(K/'yayin/isinma/veri.json').read_text()
    return json.loads(t)
ORTAK={'harita.js':[("toLocaleString('tr-TR'","toLocaleString('en-US'"),("'%'+say(p,d)","say(p,d)+'%'"),("'geo/kabartma.webp'","'../../ortak/geo/kabartma.webp'"),("'geo/iller.json'","'../../ortak/geo/iller.json'"),("'geo/ilceler.json'","'../../ortak/geo/ilceler.json'"),("o.ad||'Türkiye haritası'","o.ad||'Map of Turkey'"),('aria-label="Yakınlaş"','aria-label="Zoom in"'),('aria-label="Uzaklaş"','aria-label="Zoom out"'),("aria-label=\"${o.butun||'Bütün Türkiye'}\" title=\"${o.butun||'Bütün Türkiye'}\"","aria-label=\"${o.butun||'All of Turkey'}\" title=\"${o.butun||'All of Turkey'}\""),("ad='Ara'","ad='Search'"),("<p>Bu adla bir kayıt yok.</p>","<p>Nothing found with this name.</p>"),('aria-label="Oynat"','aria-label="Play"'),('aria-label="Yıl"','aria-label="Year"'),("'aria-label','Oynat'","'aria-label','Play'"),("'aria-label','Durdur'","'aria-label','Pause'"),("${D[0][0]} yılında ${yaz(D[0][1])}, ${s[0]} yılında ${yaz(s[1])}","${yaz(D[0][1])} in ${D[0][0]}, ${yaz(s[1])} in ${s[0]}"),("${say(L.length)} kaydın hepsini göster","Show all ${say(L.length)}"),("Kaynak: ${L.map","Source: ${L.map"),(", ${n+1}. sayfa",", page ${n+1}"),("' milyon'","' million'"),("say(Math.round(n/1e3))+' bin'","say(Math.round(n/1e3))+' thousand'")],
'nokta.js':[(":'Kayıt yok'}",":'No records'}"),("${say(L.length)} kaydın hepsini göster","Show all ${say(L.length)}"),('aria-label="Kapat"','aria-label="Close"'),("<p>Bu ilde ${grup||o.suz?'seçime uyan ':''}kayıt yok.</p>","<p>No records in this province${grup||o.suz?' match the filter':''}.</p>"),("Haritadaki yeri yaklaşıktır.","Its position on the map is approximate."),(">Hepsi</button>",">All</button>"),("b:'il',v:{k:i.k}","b:'province',v:{k:i.k}"),("<li>Kabartma: Mapzen/AWS Terrain Tiles (Türkiye’de çoğunlukla EU-DEM; Avrupa Birliği’nin finanse ettiği Copernicus verisiyle üretilmiştir). İl ve ilçe sınırları: geoBoundaries (CC BY 4.0). Yerleşim noktaları: OpenStreetMap (ODbL), GeoNames (CC BY 4.0).</li>","<li>Relief: Mapzen/AWS Terrain Tiles (in Turkey mostly EU-DEM, produced using Copernicus data funded by the European Union). Province and district boundaries: geoBoundaries (CC BY 4.0). Settlement points: OpenStreetMap (ODbL), GeoNames (CC BY 4.0).</li>")]}
def ortak(hedef):
    hedef.mkdir(parents=True,exist_ok=True)
    for f in('harita.js','nokta.js'):
        s=(KAY/'ortak'/f).read_text()
        for a,b in ORTAK[f]:
            assert s.count(a)==1,(f,a,s.count(a));s=s.replace(a,b)
        (hedef/f).write_text(s)
    shutil.copy(KAY/'ortak/harita.css',hedef/'harita.css')
def kur(k,hedef):
    """en/<k> klasörünü yazar; giydirme (üst şerit, künye, meta) kur.py'de"""
    if hedef.exists():shutil.rmtree(hedef)
    hedef.mkdir(parents=True);E=EN/k;oz=json.loads((E/'.ozet').read_text()) if (E/'.ozet').is_file() else {};gez,yok,n=cevirici(k)
    for f in dosyalar(k):
        h=hedef/f;h.parent.mkdir(parents=True,exist_ok=True);e=E/f
        if e.is_file():
            if oz.get(f) and oz[f]!=ozet(kaynak(k,f)):print(f'!! {k}/{f}: Türkçe kaynak değişti, İngilizcesi eski kaldı')
            shutil.copy(e,h)
        elif f.endswith('.json'):h.write_text(json.dumps(gez(veri(k,f)),ensure_ascii=False,separators=(',',':')))
        else:shutil.copy(kaynak(k,f),h)
        if h.suffix in('.js','.html'):h.write_text(h.read_text().replace('../ortak/geo/','../../ortak/geo/'))
    return yok,n
def hazirla(k):
    E=EN/k;E.mkdir(parents=True,exist_ok=True);oz=json.loads((E/'.ozet').read_text()) if (E/'.ozet').is_file() else {}
    for f in dosyalar(k):
        if f.endswith(('.js','.html')):
            if not (E/f).exists():(E/f).parent.mkdir(parents=True,exist_ok=True);shutil.copy(kaynak(k,f),E/f);oz[f]=ozet(kaynak(k,f));print('kopyalandı',f,(E/f).stat().st_size)
    (E/'.ozet').write_text(json.dumps(oz))
def eksik(k,yaz=True):
    gez,yok,n=cevirici(k)
    for f in dosyalar(k):
        if f.endswith('.json') and not (EN/k/f).is_file():gez(veri(k,f))
    yok={a:list(dict.fromkeys(L)) for a,L in yok.items()}
    if yaz:(EN/k/'eksik.json').write_text(json.dumps(yok,ensure_ascii=False,indent=0))
    print(k,'çevrilen',n['çevrilen'],'| eksik',{a:(len(L),sum(map(len,L))) for a,L in sorted(yok.items(),key=lambda x:-sum(map(len,x[1])))});return yok
if __name__=='__main__':
    for k in sys.argv[2:]:{'hazirla':lambda k:(hazirla(k),eksik(k)),'eksik':eksik}[sys.argv[1]](k)
