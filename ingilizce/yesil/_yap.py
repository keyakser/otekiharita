# yesil sayfasının İngilizcesini kaynaktan kurar: python3 ingilizce/yesil/_yap.py
from pathlib import Path
K=Path(__file__).resolve().parent.parent.parent;E=K/'ingilizce/yesil'
def d(f,L):
    s=(K/'kaynak/yesil'/f).read_text()
    for a,b,*n in L:
        assert s.count(a)==(n[0] if n else 1),(s.count(a),a);s=s.replace(a,b)
    (E/f).write_text(s)
d('index.html',[('<html lang="tr">','<html lang="en">'),('Kaybolan yeşil','Vanished green',2),('1985’te yeşil olup bugün bina, su ya da çıplak toprak olan yerler, uydudan. Yılı ilerletin, bir ile basın.','Places that were green in 1985 and are now buildings, water or bare ground, seen from satellite. Move the year, tap a province.'),
 ('aria-label="Görünüm"','aria-label="View"'),('>Kaybolan yerler<','>Lost places<'),('>İl il<','>By province<'),('>Yeşeren yerler<','>Greened places<'),('Harita açılıyor…','Opening the map…'),('Aynı yer, kırk yıl arayla','Same place, forty years apart'),('Yeşilin yerine ne geldi?','What replaced the green?'),('Yeşeren yerler de var','Some places turned green'),('Bütün iller','All provinces'),('<h2>Okurken</h2>','<h2>Reading the map</h2>'),('<h2>Kaynaklar</h2>','<h2>Sources</h2>')])
d('yesil.js',[
 ("a:'Bina, yol, sanayi'","a:'Buildings, roads, industry'"),("a:'Baraj, göl, gölet'","a:'Dams, lakes, ponds'"),("a:'Maden, taş ocağı, çıplak toprak'","a:'Mines, quarries, bare ground'"),
 ("['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']","['January','February','March','April','May','June','July','August','September','October','November','December']"),
 ("Kaybolan yeşil haritası. İl seçmek için soldaki aramayı kullanabilirsiniz.","Map of vanished green. Use the search on the left to pick a province."),
 ("' yer yeşerdi'","' turned green'"),("${km(kay(q.il,don))} yeşil kayboldu, ${Y[don]} yılına kadar","${km(kay(q.il,don))} of green lost by ${Y[don]}"),("'1985: başlangıç'","'1985: starting point'"),
 ("`${H.il[k].n} merkezi`","`${H.il[k].n} city center`"),("uydu görüntüsü","satellite image",2),("soldaki eski, sağdaki yeni görüntü","older image on the left, newer on the right"),
 ("`${q.b} Barajı’nın suyu altında kalan yer`","`Flooded by the ${q.b} Dam`"),("'Suyun altında kalan yer'","'Now under water'"),("'Yapılaşan yer'","'Built over'"),("'Maden, ocak ya da çıplak toprağa dönen yer'","'Turned into a mine, quarry or bare ground'"),
 ("1985 ile 1990’da çıplak ya da seyrek otluyken 2015’ten beri her dönem yeşil görünen yer. Sulanan ovalar, dikilen ve kendiliğinden büyüyen ağaçlar.","Land that was bare or sparsely covered in 1985 and 1990 and has looked green in every period since 2015: irrigated plains, planted trees and trees that grew on their own."),
 ("Bu, kaybın telafisi demek değil: Harran’da sulanan bir tarla, İstanbul’da giden ormanın yerini tutmaz.","This does not make up for the loss: an irrigated field in Harran does not replace a forest lost in İstanbul."),
 ("En çok yeşeren iller","Provinces that greened the most",2),
 ("Haritanın başlangıcı. O yıllarda yazın yeşil görünen yer ${say(Math.round(YES/1000)*1000)} km²: orman, çayır, bahçe ve ekili tarla. Koyu yeşil yerler en gür olanlar.","Where the map starts. In those years ${say(Math.round(YES/1000)*1000)} km² looked green in the growing season: forest, meadow, orchard and cropland. Darker green means denser."),
 ("Yılı ilerletin; o günden sonra kaybolan yerler tek tek belirir.","Move the year forward and the places lost since then appear one by one."),
 ("En az bu kadar yeşil alan 1985 ile ${Y[don]} arasında yok oldu. Yerinde bugün bina, su ya da çıplak toprak var.","At least this much green land disappeared between 1985 and ${Y[don]}. Buildings, water or bare ground stand there today."),
 (" Yaklaşık ${futbol(TOP())} futbol sahası."," About ${futbol(TOP())} football pitches."),
 ("Yeşilin yerine ne geldi?","What replaced the green?"),("Yeşilinin en büyük payını kaybeden iller","Provinces that lost the largest share"),("En çok yeşil kaybeden iller","Provinces that lost the most"),
 ('aria-label="Kapat"','aria-label="Close"'),
 ("En az bu kadar yeşil alan 1985 ile ${Y[don||SON]} arasında kayboldu. 1985’te yeşil olan yerin ${yuz(oran(k,don||SON))} kadarı.","At least this much green land disappeared between 1985 and ${Y[don||SON]}: ${yuz(oran(k,don||SON))} of what was green in 1985."),
 (" 81 il içinde ${s}. sırada."," Rank ${s} of 81 provinces."),
 ("En çok değişen yer: ${kacis(q.ilce==='merkez'?'il merkezi':q.ilce)}","Biggest change: ${kacis(q.ilce==='merkez'?'the city center':q.ilce)}"),
 ("Solda ${ay(q.t[0])}, sağda ${ay(q.t[1])}. Kare yaklaşık 10 kilometre.","Left: ${ay(q.t[0])}. Right: ${ay(q.t[1])}. The square is about 10 kilometers wide."),("Haritada göster","Show on the map"),
 ("<h3>Yerine ne geldi?</h3>","<h3>What replaced it?</h3>"),("Yıldan yıla kaybolan, km²","Lost over time, km²"),("ad:'Kaybolan yeşil alan'","ad:'Green land lost'"),
 ("Ağaç örtüsü kaybı, 2001–2025","Tree cover loss, 2001–2025"),("<dt>Yeşeren yer</dt>","<dt>Land that greened</dt>"),
 ("Ağaç örtüsü kaybı ayrı bir ölçümdür (Maryland Üniversitesi): kesilen, yanan ve sonra yeniden büyüyen ormanı da sayar.","Tree cover loss is a separate measurement (University of Maryland): it also counts forest that was cut or burned and later grew back."),
 ("1985 yeşilinin kaybolan payı","Share of 1985 green that was lost"),("yuz(E1[0],2)+' altı'","'Under '+yuz(E1[0],2)"),("yuz(E1[i-1],0)+' ve üstü'","yuz(E1[i-1],0)+' or more'"),("1985’te çıplaktı, şimdi yeşil","Bare in 1985, green now"),
 ("+' – '+say(E1[i],E1[i]<1?2:0)","+' – '+yuz(E1[i],E1[i]<1?2:0)"),
 ("yer:'Şehir ara',ad:'Şehir ara'","yer:'Search a province',ad:'Search a province'"),
 ("Her karede ortadaki çizgiyi sürükleyin: solda 1980’lerin, sağda bugünün yazı. Bütün illerin karesi kendi kartında.","Drag the line in each picture: the 1980s on the left, today on the right. Every province has one on its own card."),("İli aç","Open the province"),
 ("Kaybolan yeşilin yüzde ${say(topla(TT[0])/TOP()*100)} kadarı yapılaşmaya, yüzde ${say(topla(TT[1])/TOP()*100)} kadarı suya, yüzde ${say(topla(TT[2])/TOP()*100)} kadarı maden, ocak ve çıplak toprağa gitti. Sütunlar her dönemde yılda ortalama kaç km² kaybolduğunu gösterir.","About ${say(topla(TT[0])/TOP()*100)}% of the lost green went to construction, ${say(topla(TT[1])/TOP()*100)}% to water and ${say(topla(TT[2])/TOP()*100)}% to mines, quarries and bare ground. The columns show the average loss per year in each period, in km²."),
 ("yılda ${say(v/n)} km²","${say(v/n)} km² a year"),("yılda ${say(TT[s][i]/n)} km²","${say(TT[s][i]/n)} km² a year"),
 ("Uydu kaydında Türkiye’nin bütünü 1985’e göre daha yeşil. Kalıcı olarak yeşeren yer ${say(ZES)} km².","In the satellite record Turkey as a whole is greener than in 1985. ${say(ZES)} km² turned green and stayed that way."),
 ("İl adına basınca haritada açılır. Kayıp 1985’ten 2026’ya; pay, 1985’te yeşil olan yerin yüzdesi.","Tap a province to open it on the map. Loss is from 1985 to 2026; share is the percentage of land that was green in 1985."),
 ("{b:'İl',","{b:'Province',"),("b:'Kayıp, km²'","b:'Lost, km²'"),("b:'Payı'","b:'Share'"),("['Yapılaşma','Su','Maden, çıplak']","['Built over','Water','Mines, bare']"),("b:'Yeşeren'","b:'Greened'"),
 ("Kabartma: Mapzen/AWS Terrain Tiles. İl sınırları: geoBoundaries (CC BY 4.0).","Relief: Mapzen/AWS Terrain Tiles. Province boundaries: geoBoundaries (CC BY 4.0).")])
