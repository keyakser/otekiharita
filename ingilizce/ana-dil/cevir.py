import re
# 'n': province names; 'sira': language keys used by the code (translated in ana-dil.js)
ATLA={'n','sira'}
def cevir(alan,s):
    m=re.fullmatch(r'1965’te bu ilin sınırları içinde: bugünkü (.+)\.',s)
    if m:
        p=m[1].replace(' ilinin bir bölümü','').replace(' ve ',' and ')
        L=[]
        for x in m[1].split(' ve '):
            if x.endswith(' ilinin bir bölümü'):L.append('part of today’s '+x.split(' ilinin')[0])
            else:L.append('today’s '+x)
        return 'Within this province’s borders in 1965: '+' and '.join(L)+'.'
    if alan=='yeni':
        m=re.fullmatch(r'1965’te (.+)',s)
        if m:return 'in 1965: '+m[1]
        return s
    return None
