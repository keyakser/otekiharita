def d_(s): return s.replace("'",'’') if isinstance(s,str) else s
for y in V['yerler']:
    y['bilgi']=d_(y.get('bilgi'));
    for k in('cbs','kanit','konum_kaynak','gole_km','sayfa'): y.pop(k,None)
    if (y.get('konum_not') or '').startswith('Barajın adı kayıtta geçmiyor'): y['barajNot']=1;y['konum_not']=None
    for k in [k for k,v in y.items() if v is None]: y.pop(k)
    if (y.get('bilgi') or '').startswith('('): y['bilgi']='Dönemi: '+y['bilgi'][1:].replace(')','',1)
for b in V['barajlar']:
    b['not']=d_(b.get('not'))
    for k in('konum_kaynak','kayit'): b.pop(k,None)
    if b.get('alan') is None and b.get('alan_osm'): b['alan']=round(b['alan_osm'],1);b['alanO']=1
    b.pop('alan_osm',None)
for b in V['barajlar']:
    if b['ad'] in('Alpaslan-1','Uzunçayır'): b['not']=f"Vikipedi yapımın {b['yil']} yılında bittiğini yazıyor; su tutma yılı doğrulanamadığı için zaman çizgisinde kullanılmadı.";b['yil']=None;YIL.pop(b['ad'],None)
for y in V['yerler']:
    if y.get('baraj')=='Alpaslan-1' and y.get('yil')==2002: y.pop('yil')
for o in O:
    if o['ad'] in('Alpaslan-1','Uzunçayır'): o['yil']=None
(C/'goller.json').write_text(json.dumps(O,ensure_ascii=False,separators=(',',':')))
AT=('Ilısu köyleri','Konumlar','GeoNames adayları','Göl sınırları')
N=[{'b':n['b'],'m':d_(n['m'])+(' Tarihî yerler için TAY Projesi’nin Batman, Siirt, Mardin, Şırnak, İzmir ve Aydın sayfalarına bakılmadı.' if n['b']=='Liste eksiksiz değil' else ''),'u':n['u']} if 1 else {'b':n['b'],'m':d_(n['m']),'u':n['u']} for n in d['notlar'] if n['b'] not in AT]
nb=sum(1 for y in V['yerler'] if y.get('olcu')=='bilinmiyor')
N[1:1]=[{'b':'İçi boş işaretler','m':f'{nb} yer için kaynak ne kadarının su altında kaldığını yazmıyor. Ilısu’daki köylerin çoğu, baraj yapılmadan önce yayımlanan “göl altında kalacak yerler” listesinden; her birinin sonradan ne olduğu tek tek doğrulanamadı. Bunlar haritada içi boş duruyor ve ayrı sayılıyor.','u':['http://hasankeyf.itgo.com/birimler.html']},
 {'b':'İşaretlerin yeri','m':'Konumların çoğu yaklaşıktır: köyün bilinen noktası ya da yakınındaki bir yer. Taşınan köylerde nokta yeni köyü gösteriyor olabilir; bu, yerin kartında yazar.','u':[]},
 {'b':'Yıllar ve göller','m':'Barajın su tutmaya başladığı yıl bulunamadığında tamamlandığı yıl yazıldı; bunların çoğu Vikipedi’den ve su tutmadan birkaç yıl önce ya da sonra olabilir. Yılı hiç bulunamayan göller zaman çizgisinin yalnız sonunda görünür. Göl çizimleri tek bir ana aittir; su düzeyi mevsime göre değişir.','u':[]}]
V['notlar']=N
V['kaynak']=[['OpenStreetMap','https://www.openstreetmap.org/copyright','baraj göllerinin sınırları ve yer konumları. © OpenStreetMap katkıcıları (ODbL).'],['TAY Projesi','http://www.tayproject.org/','arkeolojik yerleşmelerin kayıtları.'],['Vikipedi','https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_barajlar_listesi','baraj, köy ve höyük maddeleri (CC BY-SA).'],['GeoNames','https://www.geonames.org/','bazı köylerin konumu (CC BY 4.0).'],['TBMM ve Senato tutanakları','https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/CS__/t06/c037/b006/cs__060370060174.pdf','Keban’da etkilenen yerleşimler.'],['Akademik makaleler, tezler ve haberler','https://dergipark.org.tr/tr/download/article-file/223356','her yerin kaynağı kendi kartındadır; bağlantı Keban örneği.']]
