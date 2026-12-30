import re
ATLA={'k','s','fay'}
def cevir(alan,s):
    if alan=='q':
        m=re.fullmatch(r'([^(),]+), ([^(),]+?)(?: \((\d+) km uzağında\))?',s)
        if m:
            a,il,km=m.groups();a=re.sub(r' Merkez$',' (center)',a)
            return f'{a}, {il}'+(f' ({km} km away)' if km else '')
    if alan=='y':
        for a,b in (('Türkiye–İran sınırı','Turkey–Iran border'),('Silivri açıkları (İstanbul)','Off Silivri (İstanbul)'),('İran sınırı','Iran border'),('Ege Denizi, Sisam','Aegean Sea, Samos'),('Ermenistan','Armenia'),('Rodos','Rhodes'),(' ve ',' and ')):
            s=s.replace(a,b)
        return s
    return None
