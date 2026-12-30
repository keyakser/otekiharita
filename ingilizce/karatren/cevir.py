"""İstasyon ve ilçe adları Türkçe kalır; hat adlarındaki ayraç içi açıklamalar çevrilir."""
A={'Afyon Şehir–Ali Çetinkaya bağlantısı':'Afyon Şehir–Ali Çetinkaya link','(eski geçki)':'(old route)','Yunanistan sınırı':'Greek border','Karaağaç (Edirne) kesimi':'Karaağaç (Edirne) section','Suriye sınırı':'Syrian border','(sınır)':'(border)','(Eskiköy üzerinden)':'(via Eskiköy)','(standart hat)':'(standard gauge)','İran sınırı':'Iranian border','Deliktaş tüneli':'Deliktaş tunnel','(dar hat)':'(narrow gauge)','(yeni geçki)':'(new route)','(Toros tünelleri)':'(Taurus tunnels)','(Amanos tünelleri)':'(Amanus tunnels)','(hızlı tren)':'(high-speed)','(YHT)':'(high-speed)','Gürcistan sınırı':'Georgian border','Ermenistan sınırı':'Armenian border','Van Gölü tren feribotu':'Lake Van train ferry','(Yunanistan)':'(Greece)','(Suriye)':'(Syria)','sınırı':'border','(merkez)':'(merkez)'}
def cevir(alan,yazi):
    if alan in('ad','ic'):
        for a,b in A.items():yazi=yazi.replace(a,b)
        return yazi
