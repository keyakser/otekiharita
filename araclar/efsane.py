"""ham/efsane/sonuc.json -> kaynak/efsane/veri.json"""
import collections,re
from ortakveri import *
D=oku('efsane');F={f['k']:f for f in coz('iller.json')};N=[]
def tir(s):
    if not s:return s
    s=re.sub(r'(?<=\w)\'(?=\w)','’',s);s=re.sub(r'"([^"]*)"',r'“\1”',s);return s.replace("'",'’')
def ici(e):
    x0=e['lo'],e['la']
    return any(icinde(F[e['il']],*dunya(e['lo']+a,e['la']+b)) for a in(0,.018,-.018) for b in(0,.014,-.014))
for e in D['efsaneler']:
    if not ici(e):print('İL DIŞI',e['ad'],e['la'],e['lo'])
    T=e['tur'];g=T[1] if T[0]=='hazine' else T[0];ic=None if e['ilce'] in(None,'Merkez') else e['ilce']
    al=', '.join(dict.fromkeys(x for x in [e['yer'],ic,IL[e['il']]] if x))
    if len(T)==1 and T[0]=='hazine':g='dağ'
    p=temiz(dict(id=e['id'],ad=tir(e['ad']),g=g,il=e['il'],la=e['la'],lo=e['lo'],alt=tir(al),sag=IL[e['il']],tur=T,halk=e['halk'],metin=tir(e['metin']),**{'not':tir(e['not_'])},kanit=None if e['kanit']=='derleme' else e['kanit'],ky=[tir(k) for k in e['kaynak']],motif=e['motif'],u=adres(e['u'])))
    p['ara']=' '.join(x for x in [e['yer'],e['ilce'],IL[e['il']],e['halk']] if x);p['kesin']=e['kesin'];N.append(p)
    assert p['u'] and len(p['u'])<=len(p['ky']),e['ad']
print(len(N),collections.Counter(p['g'] for p in N))
yaz('efsane',dict(noktalar=N,motifler=D['motifler'],notlar=notlar(D['notlar']),kaynaklar=D['kaynaklar']))
