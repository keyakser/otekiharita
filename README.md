# Öteki Harita

Türkiye üzerine 82 etkileşimli harita: adı değiştirilen köylerden yöresel peynirlere, göçten depreme.

**[otekiharita.com](https://otekiharita.com)** · [Katkı rehberi](CONTRIBUTING.md) · [Veri kaynakları](VERI.md) · [English](#english)

[![Eski Adı haritası: köylerin eski ve yeni adları üç boyutlu harita üzerinde](kaynak/ana/gorsel/eski-adi-paylas.jpg)](https://otekiharita.com/eski-adi/)

| [Tabelayı kazı](https://otekiharita.com/tabela/) | [Merhaba](https://otekiharita.com/merhaba/) | [Altıgen İstanbul](https://otekiharita.com/istanbul/) |
| --- | --- | --- |
| ![Tabelayı kazı](kaynak/ana/gorsel/tabela-paylas.jpg) | ![Merhaba](kaynak/ana/gorsel/merhaba-paylas.jpg) | ![Altıgen İstanbul](kaynak/ana/gorsel/istanbul-paylas.jpg) |

## Haritalar

- **Adlar ve diller:** Eski Adı, Ana dil, Bebek adları, Tabelayı kazı, Merhaba
- **Tarih ve göç:** Götürülen eserler, Demiryolları, Köy Enstitüleri, Göç, Boşalan köyler ve başkaları
- **Doğa:** Kuruyan göller, Orman yangınları, Kuşların göç yolu, Deprem kaç saniyede gelir? ve başkaları
- **Sofra:** Yemek, Peynir, Üzüm bağları, Tarım ve başkaları
- **Hayat ve ekonomi:** Kira ve ev fiyatları, Maaşın nereye yeter?, Pasta, Borç, Grevler ve başkaları
- **Siyaset ve adalet:** Seçim, Kayyum, Cezaevleri ve başkaları

Hepsi: [otekiharita.com](https://otekiharita.com). Bütün haritaların İngilizcesi de var.

## İçinde ne var?

| Klasör | İçerik |
| --- | --- |
| `kaynak/<harita>/` | Her haritanın sayfası, kodu ve verisi |
| `kaynak/ortak/`, `kaynak/ana/` | Haritaların ortak kodu ve ana sayfa |
| `ingilizce/` | İngilizce çeviriler |
| `haritalar.json` | Haritaların adı, metni, rengi, sırası |
| `kur.py` | Siteyi kuran betik |
| `araclar/` | Ham veriyi sayfaya çeviren betikler ve sınama araçları |

Haritalar çerçeve ya da derleme aracı kullanmaz: düz HTML, CSS ve JavaScript. Üç boyutlu olanlarda three.js var.

## Çalıştırmak

Python 3.9 ve üstü yeter. macOS dışında küçük resimlerin de üretilmesi için `pip install pillow` önerilir; şart değildir.

```bash
python3 kur.py yayin
python3 -m http.server 8771 --directory yayin
```

Sonra tarayıcıda `http://localhost:8771` adresini açın.

İsteğe bağlı: arama robotları ve yapay zekâ ajanları için düz metin sürümleri. Node.js ve Google Chrome ister; Chrome yolu betikte macOS'e göre yazılıdır.

```bash
npm install
node araclar/ajan.mjs
```

`araclar/<harita>.py` betikleri ham veriyi `ham/` klasöründe arar. Ham veri büyük olduğu ve bir bölümü başka kurumlara ait olduğu için bu depoda yok; işlenmiş veri `kaynak/` içindedir.

## Lisans

- **Kod:** MIT ([LICENSE](LICENSE)).
- **Veri:** tek bir lisansı yok, her kaynağın kendi koşulu geçerli. Yeniden kullanmadan önce [VERI.md](VERI.md) dosyasını okuyun.
- "Öteki Harita" adı ve logosu lisansın dışındadır.

## Katkı ve hata bildirme

Yanlış bir ad, sayı ya da yer görürseniz kaynağıyla birlikte "Issues" bölümüne yazın. Kodla katkı için [CONTRIBUTING.md](CONTRIBUTING.md).

Eski Adı haritasında dillerin çoğu yapay zekâ tahminidir ve haritada öyle işaretlidir; bir dilbilimci denetlemedi.

---

## English

82 interactive maps of Turkey, from renamed villages to regional cheeses, migration and earthquakes. Live at **https://otekiharita.com/en/**.

Plain HTML, CSS and JavaScript, built by one Python script. Build and serve locally with the two commands above, then open `http://localhost:8771/en/`.

Code is MIT licensed. The data is not under a single licence: each source keeps its own terms, see [VERI.md](VERI.md). The "Öteki Harita" name and logo are not covered. Raw data is not included. Most code comments and names are in Turkish.
