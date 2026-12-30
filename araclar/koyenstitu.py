"""ham/koyenstitu/sonuc.json -> kaynak/koyenstitu/veri.json"""
from ortakveri import *
D=oku('koyenstitu');F={f['k']:f for f in coz('iller.json')}
def denet(p):
    x,y=dunya(p['lo'],p['la'])
    if not icinde(F[p['il']],x,y):print('İL DIŞI',p['ad'],p['il'],[k for k in F if icinde(F[k],x,y)])
N=[]
for e in D['enstitu']+[D['yuksek']]:
    denet(e);g='yuksek' if e['id']=='yuksek' else 'enstitu'
    N.append(temiz({**{k:v for k,v in e.items() if k!='not_'},'not':e.get('not_'),'g':g,'alt':yer(e),'sag':IL[e['il']],'u':adres(e['u']),'ara':' '.join(IL[k] for k in e['bolge'])}))
    N[-1]['kesin']=bool(e['kesin'])
A={e['id']:e['ad'] for e in N}
for p in D['mezun']:
    denet(p);p['g']='mezun';p['kesin']=True;p['alt']=p['is']+', '+p['yil'];p['sag']=' ve '.join(A[k].replace(' Köy Enstitüsü','') for k in p['okul']);N.append(temiz(p))
# komşu bölgeler ayrı renk alsın
B={}
for e in D['enstitu']:
    for k in e['bolge']:B.setdefault(k,e['id'])
B[13]='ernis';B[34]='arifiye'
pt={k:{(round(x),round(y)) for h in F[k]['h'] for x,y in h} for k in F}
gen={k:{(x+a,y+b) for x,y in pt[k] for a in(-1,0,1) for b in(-1,0,1)} for k in pt}
kom={}
for a in F:
    for b in F:
        if a<b and B[a]!=B[b] and len(gen[a]&pt[b])>2:kom.setdefault(B[a],set()).add(B[b]);kom.setdefault(B[b],set()).add(B[a])
R={}
for i in sorted(kom,key=lambda i:-len(kom[i])):R[i]=next(c for c in range(9) if c not in {R.get(j) for j in kom[i]})
print('renk sayısı',max(R.values())+1,'il',len(B))
yaz('koyenstitu',dict(noktalar=N,bolge=B,renk=R,yillar=D['yillar'],olay=D['olay'],ulusal=D['ulusal'],notlar=notlar(D['notlar']),kaynaklar=D['kaynaklar']))
