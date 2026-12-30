"""Götürülen eserler: ham/eserler/sonuc.json -> kaynak/eserler/veri.json"""
import re
from ortakveri import oku,yaz,IL,kimlik,temiz,adres,notlar,yer
D=oku('eserler');ILK=1800;var=set();mv=set();M={};N=[]
ON="""Zeus Sunağı (Büyük Sunak)|Priamos’un Hazinesi|Halikarnas Mozolesi’nin heykelleri ve atlı arabası|Efes Artemis Tapınağı’nın parçaları|Milet Pazar Kapısı|Nereidler Anıtı|Boğazköy Sfenksi|Zeugma’nın Çingene Kızı mozaiğinin parçaları|Karun Hazinesi (Lidya Hazinesi)|Yorgun Herakles heykelinin üst yarısı|San Marco’nun tunç atları|Knidos Demeteri|Efesli atlet (tunç heykel)|Satala Afroditi|Zeytun İncili’nin sekiz yaprağı|Kral İdrimi’nin heykeli|Konya Beyhekim Mescidi’nin çini mihrabı|Elmalı sikkeleri|Asur kralı Esarhaddon’un zafer steli|Sinop İncili""".split('|')
def muze(s):
    if not s or s.get('lat') is None:return None
    a=(s['muze'],s['sehir'])
    if a not in M:M[a]=temiz({'id':kimlik(s['muze'],mv),'ad':s['muze'],'sehir':s['sehir'],'ulke':s['ulke'],'la':s['lat'],'lo':s['lon']})
    return M[a]['id']
def yaklasik(e):
    """kaydırıcı için yaklaşık yıl; kartta kaynağın sözü yazılır"""
    if e['gidis_yil']:return e['gidis_yil']
    t=e.get('gidis_metin') or '';m=re.search(r'(1[2-9]\d\d|20\d\d)(’[a-zçğıöşü]+)?',t)
    if m:return int(m[1])+(5 if m[2] and m[2][1:4] in('lar','ler') else 0)
    m=re.search(r'(\d\d)\. yüzyıl',t);return (int(m[1])-1)*100+50 if m else None
DU={'yurt dışında':'dis','isteniyor':'iste','geri geldi':'don'}
for e in D['eser']:
    s=e.get('simdi') or {};g=e.get('geldigi') or {}
    N.append(temiz({'id':kimlik(e['ad'],var),'ad':e['ad'],'il':e['il'],'la':e['lat'],'lo':e['lon'],'kesin':1 if e['kesin'] else None,'g':DU[e['durum']],
     'm':muze(s),'ms':None if s.get('lat') is not None else s.get('muze'),'gl':', '.join(x for x in(g.get('muze'),g.get('sehir'),g.get('ulke')) if x),
     'gy':e['gidis_yil'],'gt':yaklasik(e),'gm':e['gidis_metin'],'yer':e['yer'],'alt':yer(e),'on':1 if e['ad'] in ON else None,'donem':e['donem'],'yapim':e['yapim'],
     'tur':None if e['tur']=='öteki' else e['tur'],'nasil':{'bilinmiyor':None}.get(e['nasil'],e['nasil']),'kim':e['goturen'],'dy':e['donus_yil'],'dm':e['donus_metin'],'env':e['envanter_no'],'metin':e['metin'],'not':e['not'],'u':adres(e['u'])}))
assert sum(1 for n in N if n.get('on'))==len(ON),[a for a in ON if a not in[n['ad'] for n in N]]
U=D['ulusal'];yy=U['yillar']
NT=notlar(D['notlar'])+[{'b':'Geri gelen eser sayıları neden tutmuyor?','m':'1980’den beri dönen eser için Ocak 2026’da 26.767, Ağustos 2026’da 28.811 denmiş. Aradaki 2.044, o yıl dönen eser sayısından çok fazla; Bakanlık farkı açıklamamış. 2006, 2016–2018, 2020 ve 2021 için ayrı sayı bulunamadı, grafikte bu yıllar yok.','u':U['toplamlar'][2]['u']+U['toplamlar'][3]['u']}]
yaz('eserler',{'noktalar':N,'muze':list(M.values()),'ilkYil':ILK,'isaret':[1800,1850,1900,1950,2000,2026],
 'donen':{'s':[[y['yil'],y['sayi']] for y in yy if y['sayi']],'u':sorted({u for y in yy for u in y['u']})[:4]},'ulkeler':U['ulkeler'],'notlar':NT,'kaynaklar':[k for k in D['kaynaklar'] if k[1].startswith('http')]})
print(len(N),'eser',len(M),'müze; yılı hiç bilinmeyen',sum('gt' not in n for n in N),'1800 öncesi',sum(n.get('gt',9999)<1800 for n in N))
