"""ham/demiryolu/sonuc.json -> kaynak/demiryolu/veri.json"""
from ortakveri import *
from collections import Counter
d=oku('demiryolu');IG=coz('iller.json');N=[];var=set()
DR={'işliyor':'Tren işliyor','yük':'Yalnız yük treni','kapalı':'Kapalı','sökülmüş':'Sökülmüş','geçici kapalı':'Geçici olarak kapalı','yapımda':'Yapımda','belirsiz':None}
def il(x):
    try:return int(x)
    except(TypeError,ValueError):return None
def cz(g):
    """[[lon,lat]…] ya da çok parçalı -> [[x0,y0,dx,dy…]…] 1/16 birim"""
    if not g:return None
    P=g if isinstance(g[0][0],list) else[g];O=[]
    for p in P:
        o=[];s=None
        for a,b in p:
            x,y=dunya(a,b);x,y=round(x*16),round(y*16)
            if s is None:o=[x,y]
            elif(x,y)!=s:o+=[x-s[0],y-s[1]]
            else:continue
            s=(x,y)
        if len(o)>=4:O.append(o)
    return O
def illeri(g):
    if not g:return []
    P=g if isinstance(g[0][0],list) else[g];C=Counter()
    for p in P:
        for (a,b),(c,e) in zip(p,p[1:]):
            n=max(1,int(max(abs(a-c),abs(b-e))/.03))
            for t in range(n+1):
                x,y=dunya(a+(c-a)*t/n,b+(e-b)*t/n);k=next((i['k'] for i in IG if icinde(i,x,y)),None)
                if k:C[k]+=1
    return sorted(C)
K_=[];HA={}
for k in d['kesim']:
    HA[k['id']]=k['ad'];t='hiz' if 'hızlı' in k['tur'] else 'cu' if k['donem']=='Cumhuriyet' else 'os'
    ara=[f"{a[0]}–{a[1]} arasında tren işlemedi" if a[1] else f"{a[0]} yılından beri tren işlemiyor" for a in k.get('ara') or[]]
    K_.append(temiz({'id':k['id'],'ad':k['ad'],'hat':k['hat'],'y':k['acilis'],'ta':gun(k['acilis_tarih']) if k.get('acilis_tarih') and len(k['acilis_tarih'])==10 else None,'kap':k['kapanis'],'km':k['km'],'yapan':k['yapan'],'t':t,'d':'; '.join(filter(None,[DR.get(k['durum'])]+ara)),'tr':k['tur'][0].upper()+k['tur'][1:],'rus':1 if k['donem']=='Rus yönetimi' else None,
        'm':' '.join(filter(None,[k['metin']])),'not':k.get('not'),'il':illeri(k['geometri']),'r':cz(k['geometri']),'u':adres(k['u'])}))
for x in d['istasyon']:
    on=bool(x.get('metin'));yl=x.get('acilis') or x.get('hat_acilis')
    N.append(temiz({'id':kimlik(x['ad'],var),'ad':x['ad'],'il':il(x['il']),'la':x['lat'],'lo':x['lon'],'kesin':1 if x['kesin'] else None,'g':'onemli' if on else 'ist','alt':yer({'il':il(x['il']),'ilce':x.get('ilce')}),'yl':yl,
        'ac':gun(x.get('acilis_tarih')) if x.get('acilis') and x.get('acilis_tarih') and not str(x['acilis_tarih']).endswith('12-31') and not str(x['acilis_tarih']).endswith('01-01') else x.get('acilis'),'hy':x.get('hat_acilis') if not x.get('acilis') else None,'kp':x.get('kapanis'),'kpl':1 if x['durum']=='kapalı' else None,'d':DR.get(x['durum']),'hat':HA.get(x.get('hat')),'metin':x.get('metin'),'not':x.get('not') if on else None,'u':adres(x['u'])[:4]}))
for x in d['kaza']:
    N.append(temiz({'id':kimlik(x['ad']+' kazası',var),'ad':x['ad']+(' kazası' if 'kaza' not in x['ad'].lower() else ''),'il':il(x['il']),'la':x['lat'],'lo':x['lon'],'kesin':1 if x['kesin'] else None,'g':'kaza','alt':yer({'il':il(x['il']),'ilce':x.get('ilce')}),'alt2':f"{gun(x['tarih'])}, {x['olen']} ölü",'gun':gun(x['tarih']),'yl':int(str(x['tarih'])[:4]),'ara':str(x['tarih'])[:4],'olen':x['olen'],'yarali':x.get('yarali'),'metin':x['metin'],'not':x.get('not'),'u':adres(x['u'])}))
U=d['ulusal'];H=[[q['yil'],round(q['km']),round(q['hizli_km'])] for q in U['hesap']]
IL_={int(k):temiz({'km':round(v['km']) if v['km'] else None,'ilk':v['ilk_tren_yili']}) for k,v in d['il'].items()}
yaz('demiryolu',{'kesim':K_,'noktalar':N,'il':IL_,'uzun':H,'yolcu':[[q['yil'],q['yolcu_bin']] for q in U['yillar'] if q.get('yolcu_bin')],'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
print(len(K_),len(N),Counter(n['g'] for n in N),'ilsiz',[n['ad'] for n in N if not n.get('il')][:9],'çizgisiz',[k['ad'] for k in K_ if not k.get('r')]);print(H[-3:],U['yillar'][-2:])
