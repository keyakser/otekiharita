"""ham/*/tanim.json dosyalarını haritalar.json'a alır, kısa adları düzeltir, grupları kurar. Sayfası (kaynak/<ad>/index.html) olmayanlar menüye girmez."""
import json
from pathlib import Path
K=Path(__file__).resolve().parent.parent;P=K/'haritalar.json';V=json.loads(P.read_text());H=V['haritalar']
for f in sorted((K/'ham').glob('*/tanim.json')):
    for k,v in json.loads(f.read_text()).items():H[k]={**H.get(k,{}),**v}
# menü ve ana sayfa için elle düzeltmeler
D={'grev':{'baslik':'Grevler ve direnişler','kisa':'Grevler','metin':'1862’den bugüne 370 grev, direniş ve işyeri işgali: işçiler nerede iş bıraktı, ne istedi, ne oldu?','renk':{**H['grev']['renk'],'s':'#ffd9d6'}},
'hayvan':{'baslik':'Kaybolan hayvanlar','kisa':'Hayvanlar','metin':'Kaplan, aslan, kunduz, kelaynak. Hangi hayvan nerede yaşardı, en son nerede görüldü?','renk':{**H['hayvan']['renk'],'s':'#ecd9b4'}},
'isinma':{'baslik':'Isınan şehirler','kisa':'Isınma'},'ilce':{'kisa':'İlçeler'},'yas':{'kisa':'Çocuk ve yaşlı'},'kadin':{'kisa':'Kadın cinayetleri'},'koyenstitu':{'kisa':'Köy Enstitüleri'},'kayip':{'kisa':'Kayıplar'},
'ibadet':{'kisa':'Kiliseler'}}
ek=Path(__file__).with_name('yerlestir-ek.json')
if ek.exists():
    for k,v in json.loads(ek.read_text()).items():D[k]={**D.get(k,{}),**v}
for k,v in D.items():
    if k in H:H[k].update(v)
V['gruplar']=[{'ad':a,'h':h.split()} for a,h in [
 ('Adlar ve diller','eski-adi ana-dil bebek'),
 ('Gelenler, gidenler','giden gelenler avrupa goc mevsimlik'),
 ('Kaybolan yerler','koyler sular deprem'),
 ('Tarih','eserler ibadet kazi demiryolu koyenstitu'),
 ('Anlatılanlar','turku efsane film'),
 ('Doğa ve hava','goller hava isinma yangin hayvan cicek kus'),
 ('Bağ ve sofra','yemek tarim peynir uzum sarap'),
 ('Hayat','nufus yas doktor ilce kira'),
 ('Emek ve para','emek fabrika grev isci maden santral borc'),
 ('Siyaset','secim kayyum'),
 ('Şiddet ve adalet','kadin evlilik kayip cezaevi'),
 ('Bir şehir','istanbul')]]
T=[k for g in V['gruplar'] for k in g['h']];assert len(T)==len(set(T))
P.write_text(json.dumps(V,ensure_ascii=False,indent=1))
print('menüde olmayan',[k for k in H if k not in T],'| tanımı eksik',[k for k in T if k not in H])
s=set()
for k in T:
    h=H.get(k)
    if not h:continue
    for a in('ad','baslik','kisa','aciklama','metin','renk','sinif','gonderi'):
        if not h.get(a):print(k,'eksik',a)
    if h['sinif'] in s:print('SINIF ÇAKIŞIYOR',k,h['sinif'])
    s.add(h['sinif'])
    if len(h['kisa'])>18:print('uzun menü adı',k,h['kisa'])
    if len(h['aciklama'])>160:print('uzun açıklama',k,len(h['aciklama']))
    if len(h['gonderi'][0])>30:print('uzun gönderi başlığı',k,h['gonderi'][0])
    if len(h.get('x',''))>252:print('uzun x',k,len(h['x']))
