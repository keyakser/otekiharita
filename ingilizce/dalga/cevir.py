import re
ATLA={'fay','sec'} # fay türleri dalga.js içinde çevrilir; sec: yıl ve yer adı
N={'Vikipedi 44 yazıyor.':'Wikipedia gives 44.','Yunanistan’da 2 kişi daha öldü.':'2 more people died in Greece.','Aynı gün 7,8 ve 7,5 büyüklüğünde iki deprem. Suriye’de 8.476 kişi daha öldü.':'There were two earthquakes, of magnitude 7.8 and 7.5, on the same day. 8,476 more people died in Syria.','NOAA 6 yazıyor.':'NOAA gives 6.','NOAA 1 yazıyor.':'NOAA gives 1.'}
def cevir(alan,s):
    if alan!='q':return None
    if s in N:return N[s]
    m=re.fullmatch(r'([^(),]+), ([^(),]+?)(?: \((\d+) km uzağında\))?',s)
    if m:
        a,il,km=m.groups();a=re.sub(r' Merkez$',' (center)',a);return f'{a}, {il}'+(f' ({km} km away)' if km else '')
    for a,b in (('Türkiye–İran sınırı','Turkey–Iran border'),('Silivri açıkları (İstanbul)','Off Silivri (İstanbul)'),('İran sınırı','Iran border'),('Ege Denizi, Sisam','Aegean Sea, Samos'),('Ermenistan','Armenia'),('Rodos','Rhodes'),(' ve ',' and ')):s=s.replace(a,b)
    return s
