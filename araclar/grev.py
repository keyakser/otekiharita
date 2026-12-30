"""ham/grev -> kaynak/grev/veri.json"""
from ortakveri import *
from collections import Counter
import re
def kes(o):return re.sub(r"(?<=\w)'(?=\w)",'’',o) if isinstance(o,str) and not o.startswith('http') else [kes(x) for x in o] if isinstance(o,list) else {k:kes(v) for k,v in o.items()} if isinstance(o,dict) else o
d=kes(oku('grev'));var=set();N=[]
TA={'grev':'Grev','isgal':'İşyeri işgali','direnis':'Direniş','yuruyus':'Yürüyüş','genel':'Genel eylem'}
SO={'kazanim':'İşçilerin istemi kabul edildi','kismi':'İstemin bir bölümü kabul edildi','yenilgi':'İstem kabul edilmedi','mudahale':'Polis, asker ya da mahkeme durdurdu','erteleme':'Hükümet kararıyla ertelendi'}
for x in d['kayit']:
    y=int(x['bas'][:4]);s=x.get('sonuc')
    g='yasak' if s=='erteleme' else 'genel' if x['tur'] in('genel','yuruyus') else x['tur']
    a,b=gun(x['bas']),gun(x['bit']) if x.get('bit') else None
    if x.get('bit') and x['bit'][:4]<x['bas'][:4]:print('TARİH',x['ad'])
    N.append(temiz({'id':kimlik(x['ad']+'-'+str(y) if str(y) not in x['ad'] else x['ad'],var),'ad':x['ad'],'il':x['il'],'la':x['lat'],'lo':x['lon'],'g':g,'yl':y,'yb':int(x['bit'][:4]) if x.get('bit') else None,
      'alt':'Birçok ilde' if x.get('genis') else IL[x['il']] if (x.get('ilce') or '').endswith(' merkez') else yer(x),'gen':1 if x.get('genis') else None,'sag':str(y),'alt2':', '.join(q for q in(x.get('isyeri') if x.get('isyeri')!=x['ad'] else None,f"{x['isci']:,} işçi".replace(',','.') if x.get('isci') else None) if q) or x['kol'],
      'ara':' '.join(str(x.get(k) or '') for k in('ilce','isyeri','sendika','kol'))+' '+str(y),'tarih':a if not b or a==b else f'{a} – {b}','n':x.get('isci'),'isyeri':x.get('isyeri'),'kol':x['kol'],'sen':x.get('sendika'),'istem':x.get('istem'),'son':SO.get(s),'sk':s if s!='erteleme' else None,'tr':TA[x['tur']],'olen':x.get('olen'),'metin':x['metin'],'not':x.get('not'),'u':adres(x['u'])}))
U=d['ulusal'];Q=[temiz({**q,'ta':gun(q['tarih']),'u':adres(q['u'])}) for q in U['yasak']]
yaz('grev',{'noktalar':N,'yil':[[q['yil'],q['grev'],q.get('isci'),q.get('gun')] for q in U['yil']],'yilU':adres(sorted({v for q in U['yil'] for v in q['u']})),'yasak':Q,'osm':U['osmanli'],'osmU':adres(U['osmanliU']),'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(N),Counter(n['g'] for n in N),[n['ad'] for n in N if not n.get('u')])
