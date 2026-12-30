# ad, alt, ara: yer adları; '' = alan.json içindeki ilçe adları
ATLA={'','ad','alt','ara','id'}
def cevir(alan,s):
    if alan=='' and s=='Merkez': return 'Central district'
    return None

import re
_AY={'Ocak':'January','Şubat':'February','Mart':'March','Nisan':'April','Mayıs':'May','Haziran':'June','Temmuz':'July','Ağustos':'August','Eylül':'September','Ekim':'October','Kasım':'November','Aralık':'December'}
def _ad(s):
    r=re.sub(r'(\d{1,2}) ('+'|'.join(_AY)+r') (\d{4})$',lambda m:f'{_AY[m[2]]} {m[1]}, {m[3]}',s)
    r=re.sub(r'\b('+'|'.join(_AY)+r') (\d{4})$',lambda m:f'{_AY[m[1]]} {m[2]}',r)
    r=r.replace(' Yarımadası ',' Peninsula ').replace(' tarım alanı ',' farmland ')
    return r if r!=s else None
_eski=cevir
def cevir(alan,s):
    if alan=='ad': return _ad(s)
    return _eski(alan,s)

_e2=cevir
def cevir(alan,s):
    if alan=='alt2' and ',' not in s and 'hektar' not in s: return s
    return _e2(alan,s)
