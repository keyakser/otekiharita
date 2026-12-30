"""Arama motorları ve yapay zekâ ajanları için sayfa parçaları: kısa cevap bölümü, ilgili haritalar, başlık, küçük görseller.
Metinler haritalar.json ve ingilizce/<harita>/kunye.json içinde: seo_baslik, seo_aciklama, cevap, sorular, veri_donemi, veri_iso (yalnız haritalar.json), ilgi, oyun. kur.py çağırır."""
import hashlib,re,shutil,subprocess
from html import escape as E
from pathlib import Path
ALAN=('seo_baslik','seo_aciklama','cevap','sorular')
def baslik(t,marka): return f'{t} · {marka}' if len(t)+len(marka)+3<=62 else t # uzun başlıkta marka yazılmaz, arama sonucunda kesilir
def bolum(h,en,sinif='alt'):
    """Haritanın altındaki kısa cevap. <!--guncel--> yerine araclar/ajan.mjs veri dönemini ve güncelleme tarihini yazar."""
    return f'''<section class="{sinif} cevap" id="cevap"><div class="cv"><div><h2>{"In short" if en else "Kısaca"}</h2><p>{E(h["cevap"],False)}</p><!--guncel--></div><div>{"".join(f"<h3>{E(s,False)}</h3><p>{E(c,False)}</p>" for s,c in h["sorular"])}</div></div></section>'''
def ekle(s,b,ad):
    """Bölümü <main> içindeki ilk bölümden (harita, lejant ve bilgi kutusu) sonra koyar."""
    i=s.index('<main');d=0
    for m in re.finditer(r'<(/?)section\b',s[i:]):
        d+=-1 if m[1] else 1
        if d==0: j=s.index('>',i+m.start())+1;return s[:j]+'\n'+b+s[j:]
    raise ValueError(ad)
def ilgi(L,en): # L: [(adres, ad)…]
    return f'<nav class="hs-ilgi" aria-label="{"Related maps" if en else "İlgili haritalar"}"><b>{"Related maps" if en else "İlgili haritalar"}</b>{"".join(f"""<a href="{y}">{a}</a>""" for y,a in L)}</nav>' if L else ''
def kucult(f,o,p):
    """macOS'te sips, yoksa Pillow; ikisi de yoksa resim küçültülmeden kopyalanır (site yine çalışır, resimler büyük kalır)."""
    if shutil.which('sips'): subprocess.run(['sips','-s','format','jpeg','-s','formatOptions','80' if p else '70',*([] if p else ['-Z','800']),str(f),'--out',str(o)],check=True,capture_output=True);return
    try: from PIL import Image
    except ImportError: shutil.copy(f,o);return
    r=Image.open(f).convert('RGB')
    if not p: r.thumbnail((800,800))
    r.save(o,'JPEG',quality=80 if p else 70)
def kucuk(K,S):
    """Ana sayfa kartları için 800 piksellik kopyalar (gorsel/<harita>-800.jpg) ve 300 KB altı paylaşım görseli. Asıllar durur."""
    O=K/'araclar/kucuk-gorsel';O.mkdir(exist_ok=True);G=S/'gorsel';tut=set()
    for f in sorted(G.iterdir()):
        if f.suffix not in('.jpg','.png') or f.stem.endswith(('-paylas','-800')) or f.stem=='logo-kare': continue
        p=f.stem=='paylas'
        if p and f.suffix=='.jpg': continue
        if f.suffix=='.png' and not p: continue
        o=O/f'{f.stem}.{hashlib.md5(f.read_bytes()).hexdigest()[:10]}.jpg';tut.add(o.name)
        if not o.is_file(): kucult(f,o,p)
        shutil.copy(o,G/('paylas.jpg' if p else f'{f.stem}-800.jpg'))
