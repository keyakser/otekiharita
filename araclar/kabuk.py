"""Sekiz yeni haritanın index.html iskeletini üretir (24 Aralık 2026). Kullanım: python3 kabuk.py [ad…]
Renk, yazı tipi ve bölümler burada; davranış kaynak/<ad>/<ad>.js, veri kaynak/<ad>/veri.json."""
import sys
from pathlib import Path
K=Path(__file__).resolve().parent.parent/'kaynak'
def r(s):return ';'.join('--'+a.replace('=',':') for a in s.split())
ACIK='panel=#fff '
S={
'peynir':dict(ad='Peynir haritası',alt='Hangi yörede hangi peynir yapılıyor? Bir peynire basın: sütü, yapılışı, yöresi ve kaynağı açılsın.',yf='Bricolage+Grotesque:wght@800',f='"Bricolage Grotesque",sans-serif',
  renk=ACIK+'zemin=#f2f8ec ton=#dfeed3 yazi=#17301a ikincil=#4e6550 cizgi=#c6dbb9 vurgu=#2c7a34 deniz=#cbe2ea',
  bol=[('sut','Hangi sütten?','','tr'),('uretim','Ne kadar peynir yapılıyor?','ton','ur'),('hep','Bütün peynirler','','t')]),
'sarap':dict(ad='Şarap haritası',alt='Türkiye’de şarap nerede üretiliyor, nerede üretiliyordu? Bir noktaya basın, bilgisi açılsın.',yf='Abril+Fatface',f='"Abril Fatface",serif',kalin=400,
  renk='panel=#35131f zemin=#1f0a13 ton=#2a0e1a yazi=#fbeef0 ikincil=#d3adb7 cizgi=#5c2738 vurgu=#ff97a8 vurguYazi=#2a0a14 deniz=#15060d',
  bol=[('iller','Hangi ilde kaç üretici var?','','ro'),('uretim','Yıldan yıla üretim','ton','ur'),('hep','Bütün kayıtlar','','t')]),
'uzum':dict(ad='Üzüm bağları',alt='Hangi ilde ne kadar bağ var, hangi üzüm yetişiyor? İle ya da üzüme basın.',yf='Bitter:wght@800',f='Bitter,serif',kalin=800,
  renk='panel=#1b3a27 zemin=#0f2417 ton=#152f1f yazi=#f1f8e8 ikincil=#aecaa9 cizgi=#325f40 vurgu=#c6e34a vurguYazi=#14240a deniz=#091810',
  bol=[('tarih','Bağlar nasıl azaldı?','','ta'),('cesit','Üzümler','ton','ce'),('hep','Bütün iller','','t')]),
'cezaevi':dict(ad='Cezaevleri haritası',alt='Hangi ilde kaç cezaevi var, ne zaman açıldı, kaç kişilik? Bir cezaevine basın, bilgisi açılsın.',yf='Big+Shoulders+Display:wght@800',f='"Big Shoulders Display",sans-serif',kalin=800,
  renk=ACIK+'zemin=#e7eaeb ton=#d6dbdd yazi=#191d1f ikincil=#4f585d cizgi=#bac2c6 vurgu=#b93a0a deniz=#c9d0d4',
  bol=[('nufus','Kaç kişi hapiste?','','nu'),('avrupa','Avrupa ile yan yana','ton','av'),('olay','Bu cezaevlerinde ne oldu?','','ol'),('hep','Bütün cezaevleri','ton','t')]),
'maden':dict(ad='Maden sahaları',alt='Altından linyite, hangi maden nerede çıkarılıyor? Bir sahaya basın: madeni, işleteni, durumu açılsın.',yf='Saira+Semi+Condensed:wght@800',f='"Saira Semi Condensed",sans-serif',kalin=800,
  renk=ACIK+'zemin=#e8f3f0 ton=#d3e7e1 yazi=#10231f ikincil=#46625b cizgi=#b8d3cb vurgu=#0b7866 deniz=#bcd2d6',
  bol=[('ruhsat','Ne kadarı ruhsatlı?','','ru'),('facia','Maden faciaları','ton','fa'),('altin','Altın ve maden üretimi','','al'),('hep','Bütün sahalar','ton','t')]),
'yangin':dict(ad='Orman yangınları',alt='Yıl yıl nereler yandı? Yılı ilerletin, bir yangına basın.',yf='Barlow+Condensed:wght@800',f='"Barlow Condensed",sans-serif',kalin=800,
  renk='panel=#2c1912 zemin=#170d09 ton=#20120c yazi=#fdf1ea ikincil=#d3ae9d cizgi=#543125 vurgu=#ff7d24 vurguYazi=#2a0f00 deniz=#0c0706',
  bol=[('yillar','1937’den bugüne','','yi'),('neden','Neden çıkıyor?','ton','ne'),('buyuk','Büyük yangınlar','','t')]),
'giden':dict(ad='Gitmek zorunda kalanlar',alt='1913’ten bugüne bu topraklardan kimler, ne zaman, nereden nereye gitmek zorunda kaldı?',yf='Young+Serif',f='"Young Serif",serif',kalin=400,
  renk=ACIK+'zemin=#fdf0ea ton=#f8dfd3 yazi=#2a1526 ikincil=#73505f cizgi=#ebc8b8 vurgu=#a62f49 deniz=#d9e1ea',
  bol=[('dalga','Dalga dalga','','da'),('iltica','Bugün: yurt dışında sığınma arayanlar','ton','il'),('hep','Geride kalan yerler','','t')]),
'tarim':dict(ad='Tarım haritası',alt='Hangi şehirde ne yetişiyor, ülke üretiminin ne kadarı orada? İle, ilçeye ya da ürüne bakın.',yf='Gabarito:wght@800',f='Gabarito,sans-serif',kalin=800,
  renk=ACIK+'zemin=#fdf0ad ton=#f7e385 yazi=#1d2b12 ikincil=#566036 cizgi=#e0cc78 vurgu=#1c6b38 deniz=#a9d5e3',
  bol=[('hep','Her ilin ürünü','','t'),('ilceler','Her ilçenin ürünü','ton','ic'),('urunler','Hangi ürün nerede?','','u'),('isaret','Adıyla anılan ürünler','ton','ci')]),
'secim':dict(ad='Seçim haritası',alt='1950’den bugüne il il seçim sonuçları. Seçimi değiştirin, bir ile basın.',yf='Libre+Franklin:wght@900',f='"Libre Franklin",sans-serif',kalin=900,
  renk=ACIK+'zemin=#fff ton=#eff2f5 yazi=#111418 ikincil=#535c66 cizgi=#d6dce2 vurgu=#0b57d0 deniz=#e3e8ed',
  bol=[('oy','Oylar yıldan yıla','','oy'),('katilim','Kaç kişi sandığa gitti?','ton','ka'),('hep','Bütün iller','','t')]),
'yemek':dict(ad='Yemek haritası',alt='Her yörenin yemeği, tatlısı, ekmeği. Bir yemeğe basın ya da malzeme seçin: bulgur nerede pişiyor, balık nerede?',yf='Sansita:wght@800',f='Sansita,serif',kalin=800,
  renk=ACIK+'zemin=#fff3e6 ton=#ffe1c4 yazi=#33150a ikincil=#77503d cizgi=#f0c9a6 vurgu=#c2390b deniz=#cfe3e4',
  bol=[('malzeme','Ne nerede yeniyor?','','ma'),('yillar','Kayıtlar yıl yıl','ton','yi'),('hep','Bütün yemekler','','t')]),
'hava':dict(ad='Soluduğumuz hava',alt='Şehrinizin havası ne kadar kirli, yıllar içinde ne oldu? Bir şehre ya da ölçüm istasyonuna basın.',yf='Syne:wght@800',f='Syne,sans-serif',kalin=800,
  renk=ACIK+'zemin=#f3ede1 ton=#e6dccb yazi=#22190f ikincil=#63543f cizgi=#d5c7b0 vurgu=#a9501f deniz=#d3dde0',
  bol=[('yillar','On yılda ne değişti?','','yi'),('hep','Bütün istasyonlar','ton','t')]),
'goller':dict(ad='Kuruyan göller',alt='1984’ten bugüne, yıl yıl uydudan. Bir göle basın, zamanı oynatın, suyun çekilişini görün.',yf='Gloock',f='Gloock,serif',kalin=400,
  renk=ACIK+'zemin=#fdeeea ton=#f8dcd5 yazi=#2b1512 ikincil=#74504a cizgi=#ecc6bd vurgu=#1f86b0 deniz=#c3dfe6',
  bol=[('yillar','Yıl yıl çekilen su','','si'),('hep','Bütün göller','ton','t')]),
}
GOV={ # kimlik ve harita içindeki sayfaya özgü denetimler
'peynir':('<div class="sec" id="grup" role="group" aria-label="Peynir türü"></div>',''),
'sarap':('<div class="sec" id="grup" role="group" aria-label="Tür"></div>',''),
'uzum':('<div class="sec" id="kip" role="group" aria-label="Görünüm"><button data-v="alan" aria-pressed="true">Bağ alanı</button><button data-v="sofralik" aria-pressed="false">Sofralık</button><button data-v="kurutmalik" aria-pressed="false">Kurutmalık</button><button data-v="saraplik" aria-pressed="false">Şaraplık</button><button data-v="cesit" aria-pressed="false">Üzüm çeşitleri</button></div>','<div class="kutu ank" id="leg"></div><div id="z"></div>'),
'cezaevi':('<div class="sec" id="grup" role="group" aria-label="Tür"></div>','<div id="z"></div>'),
'maden':('<div class="sec" id="grup" role="group" aria-label="Maden"></div>','<div class="kutu ank" id="leg"></div>'),
'yangin':('<div class="sec" id="kip" role="group" aria-label="Görünüm"><button data-v="yil" aria-pressed="true">O yıl</button><button data-v="hepsi" aria-pressed="false">Bütün yıllar</button><button data-v="buyuk" aria-pressed="false">Büyük yangınlar</button></div>','<div class="kutu ank" id="leg"></div><div id="z"></div>'),
'giden':('<div class="sec" id="kip" role="group" aria-label="Görünüm"><button data-v="dalga" aria-pressed="true">Kim, nereden?</button><button data-v="kalan" aria-pressed="false">Kaç kişi kaldı?</button><button data-v="yer" aria-pressed="false">Geride kalan yerler</button></div>','<div class="kutu ank" id="leg"></div><div id="z"></div>'),
'tarim':('<div class="sec" id="kip" role="group" aria-label="Görünüm"><button data-v="one" aria-pressed="true">Öne çıkan ürün</button><button data-v="cok" aria-pressed="false">En çok ekilen</button></div><select id="urun" class="urunsec" aria-label="Ürün seçin"></select><div class="sec" id="duz" role="group" aria-label="Düzey"><button data-v="il" aria-pressed="true">İl il</button><button data-v="ilce" aria-pressed="false">İlçe ilçe</button></div>','<div class="kutu ank" id="leg"></div>'),
'secim':('<div class="sec" id="tur" role="group" aria-label="Seçim türü"></div><div class="sec" id="kip" role="group" aria-label="Görünüm"></div>','<div class="kutu ank" id="leg"></div><div id="z"></div>'),
'yemek':('<div class="sec" id="grup" role="group" aria-label="Yemek türü"></div><select id="mal" class="urunsec" aria-label="Malzeme seçin"></select>',''),
'hava':('<div class="sec" id="kip" role="group" aria-label="Ölçülen"><button data-v="pm10" aria-pressed="true">PM10: toz, is</button><button data-v="pm25" aria-pressed="false">PM2.5: en ince parçacık</button></div>','<div class="kutu ank" id="leg"></div><div id="z"></div>'),
'goller':('<div class="sec" id="grup" role="group" aria-label="Durum"></div>','<div class="kutu ank" id="leg"></div><div id="z"></div>'),
}
STIL={'goller':'.kimlik h1{font-size:clamp(42px,4.1vw,62px);letter-spacing:-.01em;line-height:1}.ayrinti h2{font-size:34px}.ayrinti h3,.alt h3{font-size:21px}.buyuk{font-size:58px}.oncesi{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 14px}.oncesi div{display:grid;gap:1px;padding:10px 14px;border-radius:8px;background:#f3d3cb}.oncesi div+div{background:#cfe6ee}.oncesi span,.oncesi small{font-size:15px;color:var(--ikincil)}.oncesi b{font:400 30px/1.1 var(--baslik);white-space:nowrap}','hava':'.kimlik h1{font-size:clamp(28px,2.32vw,38px);letter-spacing:-.03em;line-height:1.02}.ayrinti h2{font-size:32px}.olcum{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:10px;margin:8px 0 12px}.olcum b{font:800 54px/1 var(--baslik);letter-spacing:-.03em}.olcum span{font-size:16px;line-height:1.3}.ay12{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;margin-top:10px}.ay12 div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px}.ay12 b{font-size:13px;font-weight:700}.ay12 i{display:block;width:100%;border-radius:3px 3px 0 0}.ay12 span{font-size:14px;color:var(--ikincil)}','yemek':'.kimlik h1{font-size:clamp(42px,4vw,60px);letter-spacing:-.015em}.urunsec{display:block;width:100%;margin-top:10px;min-height:44px;padding:0 12px;font:600 16px Overpass,sans-serif;color:var(--yazi);background:var(--panel);border:1.5px solid var(--cizgi);border-radius:8px}.mlz{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}.mlz button{font:600 15px Overpass,sans-serif;color:var(--yazi);background:var(--ton);border:0;border-radius:99px;padding:7px 13px;cursor:pointer}.mlz button:hover{background:var(--yazi);color:var(--zemin)}#ma{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:22px 34px}#ma>div{border-top:2px solid var(--cizgi);padding-top:10px}#ma h3{margin:0 0 4px}#ma h3 button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}#ma h3 button:hover{text-decoration:underline}#ma p{margin:0;font-size:16px}@media(max-width:860px){#grup{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-18px;padding-right:18px}#grup button{flex:none}}','tarim':'.kimlik h1{font-size:clamp(40px,3.8vw,58px);letter-spacing:-.02em}.ayrinti h2{font-size:32px}.cikan{font:800 30px/1.1 var(--baslik);padding-left:14px;border-left:8px solid var(--r);margin-top:6px}.urunsec{display:block;width:100%;margin-top:10px;min-height:44px;padding:0 12px;font:600 16px Overpass,sans-serif;color:var(--yazi);background:var(--panel);border:1.5px solid var(--cizgi);border-radius:8px}.ren{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:7px}.kis .faz{display:none}.liste a{display:flex;justify-content:space-between;gap:12px;padding:9px 0;color:inherit;text-decoration:none}.liste a:hover b{text-decoration:underline}.olcek{display:grid!important;grid-template-columns:1fr auto;gap:4px 8px}.olcek b,.olcek i{grid-column:1/-1}#leg .olcek i{width:220px;height:12px;border-radius:3px}.olcek em{font-style:normal}','giden':'.kimlik h1{font-size:clamp(34px,3vw,46px);letter-spacing:-.02em}','cezaevi':'.kimlik h1{font-size:clamp(42px,4vw,62px);letter-spacing:-.01em}.ayrinti h2{font-size:34px}.alt h2{font-size:clamp(34px,3.6vw,52px)}.buyuk{font-size:58px}','yangin':'.kimlik h1{font-size:clamp(44px,4.4vw,68px);letter-spacing:-.01em}.ayrinti h2{font-size:34px}.alt h2{font-size:clamp(36px,3.8vw,56px)}.buyuk{font-size:62px}.zaman output{font-size:32px}'}
# Yeni haritalar kendi dosyasında: kabuk.d/<ad>.json {"S":{…}, "GOV":[üst,alt], "STIL":"…"}
import json
for f in sorted((Path(__file__).resolve().parent/'kabuk.d').glob('*.json')):
    q=json.loads(f.read_text());S[f.stem]=q['S'];GOV[f.stem]=tuple(q['GOV']);STIL[f.stem]=q.get('STIL','')
def yaz(k):
    s=S[k];ust,alt=GOV[k]
    bid=lambda i,y:i if i!=y else i+'-bolum'
    b=''.join(f'\n<section class="alt{" "+c if c else ""}" id="{bid(i,y)}"><h2>{h}</h2><p id="{y}Alt"></p><div id="{y}"></div></section>' for i,h,c,y in s['bol'])
    n=len(s['bol'])
    h=f'''<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<title>{s['ad']}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={s['yf']}&family=Overpass:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="../ortak/harita.css">
<style>
:root{{{r(s['renk'])};--baslik:{s['f']}{';--baslikKalin:'+str(s['kalin']) if 'kalin' in s else ';--baslikKalin:800' if k=='peynir' else ''}}}
{STIL.get(k,'')}
</style></head>
<body><main>
<section class="sahne">
 <div class="kimlik"><h1>{s['ad']}</h1><p>{s['alt']}</p><div id="ara"></div>
  {ust}</div>
 <div class="harita" id="h"><div class="yuk">Harita açılıyor…</div><div class="altlik">{alt}</div></div>
 <div class="ayrinti" id="a" aria-live="polite"></div>
</section>{b}
<section class="alt{' ton' if n%2 else ''}"><h2>Okurken</h2><div class="not" id="n"></div></section>
<section class="alt"><h2>Kaynaklar</h2><ul class="kaynaklar" id="k"></ul></section>
</main><script type="module" src="{k}.js"></script></body></html>
'''
    (K/k).mkdir(exist_ok=True);(K/k/'index.html').write_text(h)
if __name__=='__main__':
    for k in sys.argv[1:] or S:yaz(k);print(k)
