"""ham/ilce/sonuc.json -> kaynak/ilce/veri.json (ilçe sırası geo/ilceler.json ile aynı)"""
from ortakveri import *
D=oku('ilce');(K/'kaynak/ilce').mkdir(exist_ok=True);AD={('Tekirdağ','Tekirdağ Merkez'):'Çerkezköy',('Denizli','Denizli Merkez'):'Merkezefendi'}
print('endeks ortalaması',round(sum(r['e22'] for r in D['ilce'])/973,4))
ilce=[[AD.get((r['il'],r['ilce']),r['ilce']),*[r.get(k) for k in('s22','e22','k22','ii','s17','e17','k17','s04','g04')]] for r in D['ilce']]
Y=[str(y) for y in range(2004,2026)]
il={k:{'s':[v['s2011'],v['s2017'],v['s2025']],'e':v['e2025'],'k':v['k2025'],'usd':[v['usd'][y] for y in Y],'tl':[v['tl'][y] for y in Y]} for k,v in D['il'].items()}
def cumle(s):
    L=re.split(r'([ -]|’|\()',s);o=[]
    for i,w in enumerate(L):o.append(w if i==0 or w in('Türkiye','Ar','Ge') or w[:2].isupper() else w.replace('İ','i').replace('I','ı').lower())
    return ''.join(o)
T=D['ulusal']['kisi_basi']
yaz('ilce',{'ilce':ilce,'il':il,'tr':{'usd':[T['usd'][y] for y in Y],'tl':[T['tl'][y] for y in Y]},'agirlik':[[cumle(a),b,c] for a,b,c in D['agirlik']],'notlar':notlar(D['notlar']),'kaynaklar':D['kaynaklar']})
