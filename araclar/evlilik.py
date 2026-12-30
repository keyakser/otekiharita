"""Çocuk yaşta evlilik: ham/evlilik (TÜİK SDMX) -> kaynak/evlilik/veri.json"""
from collections import defaultdict,Counter
from ortakveri import K,IL,yaz
from nufus import csvoku,bolgeler
H=K/'ham/evlilik';B=bolgeler()
def T(ad,suz):
    o=defaultdict(dict)
    for r in csvoku(H/f'{ad}.csv'):
        b=r['REF_AREA']
        if (b=='TR' or b in B) and r['OBS_VALUE'] and suz(r):
            k='TR' if b=='TR' else B[b];y=int(r['TIME_PERIOD']);assert y not in o[k],(ad,k,y);o[k][y]=float(r['OBS_VALUE'])
    return o
Y=list(range(2002,2026));YD=list(range(2001,2026));YH=list(range(2009,2026));KK=['TR',*IL]
ev=T('DF_EVLENME_IL_AY',lambda r:r['AY']=='_T')
O={s:T('DF_EVLENME_1617_ORAN',lambda r:r['SEX']==s) for s in'12'}
S={s:T('DF_EVLENME_YAS_GR_CINS',lambda r:r['SEX']==s and r['YAS_GRUP']=='Y16T17') for s in'12'}
say={}
for s in'12':
    say[s]={k:[int(S[s][k].get(y,0)) for y in Y] for k in KK};fark=0
    for i,y in enumerate(Y):
        assert sum(say[s][k][i] for k in IL)==say[s]['TR'][i],(s,y)
        for k in KK:
            if abs(O[s][k].get(y,0)*ev[k][y]/100-say[s][k][i])>.02:fark+=1
    print('cinsiyet',s,'oran x toplam = sayı, sapan hücre:',fark,'sıfır hücre:',sum(v==0 for k in IL for v in say[s][k]))
for y in Y:assert sum(ev[k][y] for k in IL)==ev['TR'][y],y
D=T('DF_DOGUM_ANNEYASGR_IL_C',lambda r:r['ANNE_YAS_GRUP']=='Y15T17');A=T('DF_DOGUM_ANNEYASGR_IL_C',lambda r:r['ANNE_YAS_GRUP']=='Y_LT15');P=T('DF_DOGUM_ANNEYASGR_IL_C',lambda r:r['ANNE_YAS_GRUP']=='_T')
print('15-17 doğum, illerin toplamı - Türkiye:',{y:int(sum(D[k].get(y,0) for k in IL)-D['TR'][y]) for y in YD if sum(D[k].get(y,0) for k in IL)!=D['TR'][y]})
Z=T('DF_DOGUM_IL_YASA_OZEL_DOGHIZ_C',lambda r:r['ANNE_YAS_GRUP']=='Y15T19');assert all(y in Z[k] for k in KK for y in YH)
ZT=T('DF_DOGUM_YASA_OZEL_DOGHIZ_C',lambda r:r['ANNE_YAS_GRUP']=='Y15T19')['TR']
print('ulusal hız iki tabloda',max(abs(ZT[y]-Z['TR'][y]) for y in YH))
R='https://turkiye.unfpa.org/sites/default/files/pub-pdf/2024-12/2023%20T%C3%BCrkiye%20Gen%C3%A7lik%20Ara%C5%9Ft%C4%B1rmas%C4%B1%2C%20Nitel%20Bulgular%2C%20Gen%C3%A7lerin%20Perspektifinden%20%C3%87ocuk%20Ya%C5%9Fta%2C%20Erken%20ve%20Zorla%20Evlilikler_0.pdf'
TN='https://fs.hacettepe.edu.tr/hips/dosyalar/Ara%C5%9Ft%C4%B1rmalar%20-%20raporlar/2018%20TNSA/TNSA2018_ana_Rapor_compressed.pdf';V='https://veriportali.tuik.gov.tr/';A183='https://www.aile.gov.tr/alo-183/alo183pages/hakkinda/'
not_=[{'b':'Hangi evlilikler sayılıyor?','m':'Yalnız resmî nikâh. 16–17 yaşında, izinle ya da mahkeme kararıyla kıyılan nikâhlar. 16 yaşından küçükler resmen evlenemediği için bu sayılarda yok. Yalnız dinî nikâhla kurulan birliktelikler de yok. Gerçek sayı bundan yüksektir; ne kadar yüksek olduğunu bu veri söylemez.','u':[V]},
 {'b':'Oran neye göre?','m':'O ilde o yıl kıyılan bütün resmî nikâhlar içinde, gelinin ya da damadın 16–17 yaşında olduğu nikâhların payı. 16–17 yaşındaki kız çocukların yüzde kaçının evlendirildiğini göstermez. Küçük illerde birkaç nikâh oranı çok değiştirir.','u':[V]},
 {'b':'Doğumlar nikâha bakmaz','m':'Doğum sayıları, annenin medeni durumundan bağımsız bütün kayıtlı canlı doğumları kapsar. Anne yaşı bilinmeyen doğumlar ayrı tutulur. 15 yaşından küçük annelerin doğumlarını yalnız Türkiye toplamıyla verdik: illerde sayılar tek tek çocukları işaret edecek kadar küçük.','u':[V]},
 {'b':'Sayının düşmesi ne demek?','m':'Resmî sayı 2005’te 51.944’tü, 2025’te 8.068’e indi. Bu veri nedenini göstermez; azalmanın bir kısmının resmî kayda girmeyen birlikteliklere kayıp kaymadığı da buradan anlaşılamaz.','u':[V]}]
bil=[{'b':'Yasa evlenme yaşı için ne diyor?','m':'Kendi kararıyla evlenmek için 18 yaşını doldurmuş olmak gerekir. Medeni Kanun’un 124. maddesine göre 17 yaşını dolduran, anne babasının ya da vasisinin izniyle evlenebilir. 16 yaşını dolduran için olağanüstü bir durum ve hâkim kararı aranır. 16 yaşını doldurmadan evlenilemez.','u':[R]},
 {'b':'Ceza yasası','m':'Türk Ceza Kanunu’nun 103. maddesi çocukların cinsel istismarını suç sayar; 8 yıldan 15 yıla kadar hapis öngörür. 104. madde, 15 yaşını bitirmiş çocukla cinsel ilişkiyi şikâyet üzerine cezalandırır. 278. madde, işlenmekte olan bir suçu yetkililere bildirmemeyi de suç sayar.','u':[R]},
 {'b':'Dinî nikâh','m':'Resmî nikâh olmadan dinî nikâh kıymayı suç sayan hüküm, Anayasa Mahkemesinin 2015 tarihli kararıyla kalktı. Bu birliktelikler evlenme istatistiklerine girmiyor.','u':[R]},
 {'b':'Araştırmalar ne buldu?','m':'Hacettepe Üniversitesi’nin 2018 araştırmasında 20–24 yaşındaki kadınların %14,7’si 18 yaşından önce, %2’si 15 yaşından önce evlenmiş ya da birlikte yaşamaya başlamıştı. Bu ölçü resmî nikâhla sınırlı değildir.','u':[TN]}]
kay=[['TÜİK Veri Portalı',V,'evlenme istatistikleri: 16–17 yaş evlenmeler ve toplam evlenme, il il, 2002–2025; doğum istatistikleri: anne yaşına göre doğum (2001–2025), 15–19 yaş doğurganlık hızı (2009–2025)'],['Hacettepe Üniversitesi Nüfus Etütleri Enstitüsü, TNSA 2018',TN,'18 ve 15 yaşından önce evlenenlerin payı'],['Hacettepe Üniversitesi Nüfus Etütleri Enstitüsü ve UNFPA, 2023 Türkiye Gençlik Araştırması',R,'yasaların özeti'],['Aile ve Sosyal Hizmetler Bakanlığı, Alo 183',A183,'destek hattı']]
r2=lambda v:round(v,2)
yaz('evlilik',{'yil':Y,'yd':YD,'yh':YH,'ev':{k:[int(ev[k][y]) for y in Y] for k in KK},'kiz':say['2'],'erkek':say['1'],'dogum':{k:[int(D[k][y]) if y in D[k] else 0 for y in YD] for k in KK},'dt':{k:[int(P[k][y]) for y in YD] for k in KK},'kucuk':[int(A['TR'][y]) for y in YD],'hiz':{k:[round(Z[k][y],1) for y in YH] for k in KK},'bilgi':bil,'a183':A183,'notlar':not_,'kaynaklar':kay,'bag':{}})
if __name__=='__main__':
    o=lambda k,i:say['2'][k][i]/ev[k][Y[i]]*100
    for i in(0,3,-1):print(Y[i],say['2']['TR'][i],r2(o('TR',i)),[(IL[k],r2(o(k,i)),say['2'][k][i]) for k in sorted(IL,key=lambda k:-o(k,i))[:6]])
    q=sorted((o(k,i),k) for k in IL for i in range(24));print('dağılım',[r2(q[int(len(q)*p)][0]) for p in(.1,.25,.5,.75,.9,.99)],'hız',sorted((Z[k][2025],IL[k]) for k in IL)[::10],Z['TR'])
