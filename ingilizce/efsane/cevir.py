import re
ATLA={'ara','alt','sag','g','tur','kanit'}
THBMER='Öcal Oğuz ve Petek Ersoy, Türkiye’de 2006 Yılında Yaşayan Taş Kesilme Efsaneleri (Gazi Üniversitesi THBMER, 2007)'
EN={THBMER:'Öcal Oğuz and Petek Ersoy, Türkiye’de 2006 Yılında Yaşayan Taş Kesilme Efsaneleri (legends of turning to stone still told in 2006; Gazi University THBMER, 2007)',
'Mustafa Ceylan, Türk Dünyası Efsaneleri 1 (2015), şiirli yeniden anlatım':'Mustafa Ceylan, Türk Dünyası Efsaneleri 1 (legends of the Turkic world, 2015), retold in verse',
'Mehmet Karaaslan, Van Yöresinde Anlatılan Dağ Konulu Efsaneler (2010)':'Mehmet Karaaslan, Van Yöresinde Anlatılan Dağ Konulu Efsaneler (mountain legends of the Van area, 2010)',
'Metin Eren, Van Gölü Havzası Sözlü Kültüründe Van Gölü (YYÜ SBE Dergisi 70, 2025)':'Metin Eren, Van Gölü Havzası Sözlü Kültüründe Van Gölü (Lake Van in the oral culture of its basin; YYÜ SBE Dergisi 70, 2025)',
'Aziz Ayva, göl efsaneleri üzerine makale (SUTAD 45, 2019)':'Aziz Ayva, article on lake legends (SUTAD 45, 2019)',
'İpek Bozlar Balcı, Batman İli Efsaneleri (ALKAD 6/1, 2024)':'İpek Bozlar Balcı, Batman İli Efsaneleri (legends of Batman province; ALKAD 6/1, 2024)',
'Houshamadyan, Sasonlu Ermenilerin bayramları':'Houshamadyan, on the feasts of the Armenians of Sason',
'Şakire Çelik Balıkçı, Mardin’de Kutsal Mekânlara Bağlı Efsaneler (Folklor/Edebiyat 100, 2019)':'Şakire Çelik Balıkçı, Mardin’de Kutsal Mekânlara Bağlı Efsaneler (legends of sacred sites in Mardin; Folklor/Edebiyat 100, 2019)',
'Yılmaz Kaval, Harput Kalesi Efsaneleri (FÜHAD 12/23, 2025)':'Yılmaz Kaval, Harput Kalesi Efsaneleri (legends of Harput Castle; FÜHAD 12/23, 2025)',
'Aytuğ Arslan, Egeria’nın Anlatılarında Balıklıgöl ve Kral Abgar (CBÜ SBD 13/3, 2015)':'Aytuğ Arslan, Egeria’nın Anlatılarında Balıklıgöl ve Kral Abgar (Balıklıgöl and King Abgar in Egeria’s account; CBÜ SBD 13/3, 2015)',
'Fevziye Alsaç, Trajedya Mitinin Kahramanı Suzan/Suzi (2021)':'Fevziye Alsaç, Trajedya Mitinin Kahramanı Suzan/Suzi (Suzan/Suzi as the heroine of a tragic myth, 2021)',
'bianet, Suzan Suzi yazısı':'bianet, article on Suzan Suzi',
'M. F. Ekici, Ekolojik Mitoloji Bağlamında Tunceli Efsaneleri (Kültür Araştırmaları Dergisi 27, 2025)':'M. F. Ekici, Ekolojik Mitoloji Bağlamında Tunceli Efsaneleri (Tunceli legends and ecological mythology; Kültür Araştırmaları Dergisi 27, 2025)',
'Hüseyin Özcan ve İsmail Peker, Munzur Baba Efsanesi Üzerine Bir Değerlendirme':'Hüseyin Özcan and İsmail Peker, Munzur Baba Efsanesi Üzerine Bir Değerlendirme (an assessment of the Munzur Baba legend)',
'Zerrin Karakuzulu ve Gülhan Atnur, Tortum, Çıldır ve Tödürge gölleri (TAED 34, 2007)':'Zerrin Karakuzulu and Gülhan Atnur, on Lakes Tortum, Çıldır and Tödürge (TAED 34, 2007)',
'Metin Karadağ, Kaz Dağları Yöresi Efsaneleri Üzerinde Bir Araştırma':'Metin Karadağ, Kaz Dağları Yöresi Efsaneleri Üzerinde Bir Araştırma (a study of legends of the Mount Ida area)',
'Özlem Ünalan, Türk Halk Kültüründe Köprünün Yeri (2025)':'Özlem Ünalan, Türk Halk Kültüründe Köprünün Yeri (the bridge in Turkish folk culture, 2025)',
'Aydın Durdu, Hatay Nusayrîlerinde Eren İnancı (TKHBV 54, 2010)':'Aydın Durdu, Hatay Nusayrîlerinde Eren İnancı (belief in holy men among the Nusayris of Hatay; TKHBV 54, 2010)',
'Turan ve Gökşen, Dinî Nitelikli Giresun Efsaneleri (Millî Folklor 138, 2023)':'Turan and Gökşen, Dinî Nitelikli Giresun Efsaneleri (religious legends of Giresun; Millî Folklor 138, 2023)',
'Semavi Eyice, Trabzon Yakınında Meryem Ana (Sumela) Manastırı (Belleten 118, 1966)':'Semavi Eyice, Trabzon Yakınında Meryem Ana (Sumela) Manastırı (the Sumela Monastery near Trabzon; Belleten 118, 1966)',
'istanbul.com, Kız Kulesi efsaneleri':'istanbul.com, legends of the Maiden’s Tower',
'Hukuki Haber, Yalova’nın efsanesi roman oldu':'Hukuki Haber, “Yalova’nın efsanesi roman oldu” (news story: Yalova’s legend becomes a novel)',
}
def cevir(alan,y):
    m=re.fullmatch(r'(.*), s\. ([\d\-–, ]+)',y)
    if m and m[1] in EN:return f'{EN[m[1]]}, {"pp." if re.search(r"[-–,]",m[2]) else "p."} {m[2]}'
    if y in EN:return EN[y]
    if y.startswith('Vikipedi, '):
        a=y[10:];return ('Wikipedia, ' if a=='Mount Ararat' else 'Turkish Wikipedia, ')+a
    return None
