import re,json
from pathlib import Path
ATLA={'ad','id','alt','sen','sendika','isyeri','alt2'}  # ozgun adlar; aciklayici olanlar sozluk.json'da
AY=dict(zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split()))
A='|'.join(AY)
def cevir(alan,s):
    m=re.fullmatch(r'(\d{1,2}) (%s) (\d{4})'%A,s)
    if m:return f'{AY[m[2]]} {m[1]}, {m[3]}'
    m=re.fullmatch(r'(%s) (\d{4})'%A,s)
    if m:return f'{AY[m[1]]} {m[2]}'
    if alan=='ara':
        S=json.loads((Path(__file__).parent/'sozluk.json').read_text())
        C={**S['@isyeri'],**S['@sen'],**S['@kol']}
        C={a:b for a,b in C.items() if a!=b}
        if not C:return s
        r=re.compile(r'(?<!\w)('+'|'.join(map(re.escape,sorted(C,key=len,reverse=True)))+r')(?!\w)')
        return r.sub(lambda m:C[m[1]],s)
    return None
