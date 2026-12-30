#!/usr/bin/env python3
"""ham/sular/{sonuc.json,goller.geojson} -> kaynak/sular/{veri.json,goller.json}"""
import json,math
from pathlib import Path
from shapely.geometry import shape,MultiPolygon
K=Path(__file__).resolve().parent.parent;C=K/'kaynak/sular';d=json.load(open(K/'ham/sular/sonuc.json'));G=json.load(open(K/'ham/sular/goller.geojson'))['features']
def dunya(lon,lat): return ((lon+180)/360*65536-37120,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*65536-24064)
YIL={b['ad']:b['yil'] for b in d['barajlar']};O=[];eksik=[]
for f in G:
    g=shape(f['geometry']);g=g if g.geom_type=='MultiPolygon' else MultiPolygon([g]);R=[]
    for p in g.geoms:
        for h in [p.exterior,*p.interiors]:
            L=[(round(x*8*4),round(y*8*4)) for x,y in (dunya(*c[:2]) for c in h.coords)];r=[*L[0]];o=L[0]
            for q in L[1:]:
                if q!=o: r+=[q[0]-o[0],q[1]-o[1]];o=q
            if len(r)>=8: R.append(r)
    ad=f['properties']['ad']
    if ad not in YIL: eksik.append(ad)
    O.append({'ad':ad,'yil':YIL.get(ad),'r':R})
(C/'goller.json').write_text(json.dumps(O,ensure_ascii=False,separators=(',',':')))
V={k:d[k] for k in('yerler','barajlar')}
exec((K/'araclar/sular_metin.py').read_text())
p=C/'veri.json';p.write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print(len(V['yerler']),'yer',len(V['barajlar']),'baraj',p.stat().st_size//1024,(C/'goller.json').stat().st_size//1024,'KB; barajı eşleşmeyen göl',eksik)
