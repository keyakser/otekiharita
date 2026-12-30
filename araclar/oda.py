"""Çocuğun odası: TÜİK Çocuk Sağlığı ve Yoksunluğu 2024 + bölge yoksulluğu 2025 -> kaynak/oda/veri.json
Çalıştırma: ham/apartman/venv/bin/python araclar/oda.py   (önce araclar/ikibebek.py)"""
import json,csv,xlrd
from pathlib import Path
K=Path(__file__).resolve().parent.parent;T=json.loads((K/'ham/ikibebek/tablo.json').read_text())
I=json.loads((K/'kaynak/ortak/geo/iller.json').read_text())
# [anahtar, para yetmediği için %, başka nedenle %, yoksunların yoksul olan payı %]: Türkiye'deki Çocuklar 2024 s.28-29; İstatistiklerle Çocuk 2024 s.2 ile aynı
E=[['giysi',9.2,2.2,71.4],['ayakkabi',9.4,2.3,72.4],['meyve',10.0,3.3,76.7],['et',23.1,7.2,63.1],['kitap',8.0,8.7,75.8],['bisiklet',16.5,19.0,66.8],['oyuncak',11.7,12.8,72.2],['bosz',18.2,45.9,63.8],['kutlama',10.1,21.3,74.7],['arkadas',8.7,32.6,75.0],['tatil',22.2,26.6,59.5],['gezi',18.7,26.3,65.1],['masa',11.2,10.3,67.4]]
s=xlrd.open_workbook(K/'ham/apartman/cocuk_il.xls').sheet_by_index(0);k={i['n']:i['k'] for i in I};k['Toplam-Total']=0;il={};top=0
for r in range(4,86):
    v=s.row_values(r);p=k[str(v[0]).strip()];il[p]=[round(v[1]*v[3]/100),round(v[3],1)]
assert len(il)==82;print('çocuklu hane: iller toplamı',sum(il[p][0] for p in il if p),'ülke',il[0][0])
B={c:{'il':b['iller'],'yok':b['yok'],'gelir':b['gelir'],'sinir':b['sinir']} for c,b in T['B'].items()};D=T['D']['0']
V={'esya':E,'il':il,'bolge':B,'tr':{'yok':D['yok'],'gelir':D['gelir']},'dizi':{'yil':[2014,2017,2020,2024],'cocuk':[42.2,34.6,33.7,30.4],'toplam':[29.4,28.7,27.4,23.9]},'risk':{'yil':[2024,2025],'cocuk':[38.9,36.8],'toplam':[29.3,27.9]}}
C=K/'kaynak/oda';C.mkdir(exist_ok=True);(C/'veri.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));print((C/'veri.json').stat().st_size)
for b in sorted(B.values(),key=lambda b:b['gelir']):print(b['gelir'],b['yok'],b['il'])
