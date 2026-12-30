import re
trn=lambda s:s.replace("'",'’')
def uu(n): return [x for x in(n.get('u'),n.get('u2')) if x]
N=[{'b':'İki ayrı sayım','m':'1965–2000 arası genel nüfus sayımıdır: sayım günü köyde bulunanlar. 2007 ve sonrası adrese kayıtlı nüfustur. 2000 ile 2007 arasındaki farkın bir bölümü göç değil, yöntem farkıdır.','u':[]},
 {'b':'Mahalle olan köyler','m':'2013’te 30 büyükşehirde köyler resmen mahalle oldu. Bu haritada onlar da köy olarak izlendi. TÜİK nüfusu 10 ve altında olan mahalleleri yayımlamaz; en küçük yerlerin sayısı bu yüzden eksiktir.','u':[]},
 {'b':'Eşleşmeyen köyler','m':f'Eski sayımlardaki köyler bugünküyle ad ve ilçeye göre eşlendi. 1965’teki 35.680 yerleşimin 29.777’si bağlanabildi; tek tek hata olabilir. {yersiz} köyün haritadaki yeri bulunamadı. Bir köyde veri olmaması boş olduğu anlamına gelmez.','u':[]}]
for n in d['notlar']:
    if n['b'].startswith('Güvenlik') : n['b']='1990’larda boşalan köyler'
    n['m']=re.sub(r'\s*\((?:Bostan|Kuyaksil|Sönmez)[^)]*\)','',n['m'])
    N.append({'b':trn(n['b']),'m':trn(n['m']),'u':uu(n)})
V['notlar']=N;V.pop('uyarilar',None);V['zorU']=[z['u'] for z in d['zorunluKaynak']]
V['kirAlt']='1927–2012. “Köy” köyleri ve beldeleri, “kent” il ve ilçe merkezlerini kapsar. Çizgi 2012’de duruyor, çünkü 2013’te 30 ilde köyler mahalle sayıldı. 2008’deki düşüşün bir bölümü de idari değişiklikten.'
V['kaynak']=[['TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi','https://biruni.tuik.gov.tr/medas/','2007–2025, köy ve mahalle nüfusları.'],['TÜİK, genel nüfus sayımları','https://biruni.tuik.gov.tr/nufusmenuapp/menu.zul','1965–2000, bütün köyler.'],['Vikipedi, nüfus sayımı maddeleri','https://tr.wikipedia.org/wiki/1950_T%C3%BCrkiye_n%C3%BCfus_say%C4%B1m%C4%B1','1927–1960 kır nüfusu (CC BY-SA).'],['TBMM araştırma komisyonu raporu, 1998','https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/TBMM/d20/c053/tbmm20053096.pdf','1990’larda boşalan köy ve mezralar.'],['Hacettepe Nüfus Etütleri Enstitüsü, 2006',d['zorunluKaynak'][2]['u'],'yerinden olanların tahmini.'],['OpenStreetMap','https://www.openstreetmap.org/copyright','köy konumları. © OpenStreetMap katkıcıları (ODbL). Bir bölümü GeoNames ve Wikidata’dan.']]
