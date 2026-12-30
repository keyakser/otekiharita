"""Natural Earth 1:10m ülke sınırları (Türkiye bakışı sürümü, kamu malı) -> kaynak/ortak/geo/ulkeler.json
Çalıştır: ~/Projeler/yer-adlari-video/harita/araclar/venv/bin/python -I araclar/ulkeler.py"""
import json,math,os
from shapely.geometry import shape,box,Polygon
from shapely.ops import transform
K=os.path.expanduser('~/Projeler/haritalar/')
X=lambda lon:(lon+180)/360*65536-37120
Y=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*65536-24064
AD={'DE':'Almanya','CZ':'Çekya','BY':'Belarus','UK':'Birleşik Krallık','GB':'Birleşik Krallık','US':'ABD','RU':'Rusya','CN':'Çin','BA':'Bosna Hersek','MK':'Kuzey Makedonya','CY':'Kıbrıs Cumhuriyeti','AE':'BAE','SA':'Suudi Arabistan','CD':'Kongo DC','KR':'Güney Kore','ZA':'Güney Afrika'}
KUTU=box(-26,8,92,71.6) # Avrupa, Kuzey Afrika, Batı ve Orta Asya
d=json.load(open(K+'ham/geo/ne_tur.geojson'));O=[]
for f in d['features']:
    p=f['properties'];k=p['ISO_A2_EH'];a=p['ADM0_A3']
    if a=='CYN':k='KKTC'
    if k in('-99',None):continue
    g=shape(f['geometry']).buffer(0).intersection(KUTU)
    if g.is_empty:continue
    g=transform(lambda x,y,z=None:([X(v) for v in x],[Y(v) for v in y]) if hasattr(x,'__iter__') else (X(x),Y(y)),g).simplify(2.2)
    P=[q for q in(g.geoms if hasattr(g,'geoms') else[g]) if isinstance(q,Polygon)]
    if not P:continue
    P.sort(key=lambda q:-q.area);P=[P[0]]+[q for q in P[1:] if q.area>60]
    b=P[0]
    if k=='FR':m=(X(2.5),Y(47))
    elif k=='RU':m=(X(39),Y(55.5))
    elif k=='NO':m=(X(9.5),Y(61.2))
    else:c=b.representative_point() if not b.contains(b.centroid) else b.centroid;m=(c.x,c.y)
    R=[]
    for q in P:
        for r in[q.exterior]+[i for i in q.interiors if Polygon(i).area>60]:
            c=[(round(x*8),round(y*8)) for x,y in r.coords[:-1]];z=[c[0][0],c[0][1]]
            for u,v in zip(c,c[1:]):
                if u!=v:z+=[v[0]-u[0],v[1]-u[1]]
            if len(z)>=6:R.append(z)
    O.append({'k':k,'n':AD.get(k,p['NAME_TR']),'m':[round(m[0]),round(m[1])],'o':[round(m[0]),round(m[1])],'r':R})
O.sort(key=lambda o:o['k'])
json.dump(O,open(K+'kaynak/ortak/geo/ulkeler.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(O),os.path.getsize(K+'kaynak/ortak/geo/ulkeler.json'),[(o['k'],o['n']) for o in O])
