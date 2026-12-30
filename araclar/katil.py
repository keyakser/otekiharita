"""ham/<ad>/tanim.json -> haritalar.json + gruplar; onaya kadar yayin.json bekleyen. python3 katil.py ad…"""
import json,sys,shutil,datetime
from pathlib import Path
K=Path(__file__).resolve().parent.parent;G={'tabela':'Adlar ve diller','merhaba':'Adlar ve diller','kurek':'Tarih','yol':'Tarih','karatren':'Tarih','pazar':'Bağ ve sofra','maas':'Hayat','apartman':'Hayat','dogum':'Hayat','sandik':'Siyaset','dalga':'Doğa ve hava','leylek':'Doğa ve hava','damla':'Doğa ve hava','kapak':'Doğa ve hava'}
h=json.loads((K/'haritalar.json').read_text());y=json.loads((K/'yayin.json').read_text());H=h['haritalar']
for a in sys.argv[1:]:
    t=json.loads((K/'ham'/a/'tanim.json').read_text());t=t.get(a,t);s=[k for k,v in H.items() if v['sinif']==t['sinif'] and k!=a]
    assert not s,(a,'sınıf çakışıyor',s);z=[k for k,v in H.items() if v['renk']['z']==t['renk']['z'] and k!=a];print(a,t['sinif'],t['renk']['z'],'AYNI RENK '+str(z) if z else '');H[a]=t
    g=next(q for q in h['gruplar'] if q['ad']==G[a]);a in g['h'] or g['h'].append(a);y['bekleyen'].setdefault(a,'Kullanıcı önizlemeyi onaylayınca yayına girecek (26 Aralık 2026).')
(K/'yayin.json').write_text(json.dumps(y,ensure_ascii=False,indent=1)+'\n');(K/'haritalar.json').write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
