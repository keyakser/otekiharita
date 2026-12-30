# Kadının cüzdanı: ham/cuzdan/tuik, ham/pasta/tuik/isgelir_tr -> kaynak/cuzdan/veri.json.  python3 araclar/cuzdan.py
import csv,json
from pasta import K,oku,bolgeler
C=K/'ham/cuzdan/tuik';TR='Türkiye-TR'
def cift(f,ad):
    """{etiket:[[yıl,kadın,erkek]...]}"""
    D=oku(f);o={}
    for e,q in ad.items():
        q=lambda c,y,q=q:next((v.get(TR) for (k,yy),v in D.items() if yy==y and k.endswith('Cinsiyet:'+c) and q in k),None)
        o[e]=[[y,round(q('Kadın',y)),round(q('Erkek',y))] for y in range(2006,2027) if q('Kadın',y) and q('Erkek',y)]
    return o
U={'hep':cift(K/'ham/pasta/tuik/isgelir_tr.csv',{'Bütün çalışanlar':''}),
 'egt':cift(C/'isgelir_egt.csv',{'Okuma yazma bilmiyor':'Okuma Yazma Bilmeyen','Okul bitirmedi':'Bir Okul Bitirmeyen','Lise altı':'Lise Altı','Lise':'Lise Ve Dengi','Üniversite':'Yüksek Öğretim'}),
 'mes':cift(C/'isgelir_mes.csv',{'Yöneticiler':'1. (','Profesyonel meslekler':'2. (','Teknisyenler':'3. (','Büro çalışanları':'4. (','Hizmet ve satış':'5. (','Çiftçiler ve balıkçılar':'6. (','Zanaatkârlar':'7. (','Makine operatörleri':'8. (','Nitelik gerektirmeyen işler':'9. ('}),
 'dur':cift(C/'isgelir_isd.csv',{'Ücretli ya da maaşlı':'Ücretli Veya Maaşlı','Yevmiyeli':'Yevmiyeli','Kendi hesabına':'Kendi Hesabına','İşveren':'İşveren'})}
for a,b in U.items():
    for e,s in b.items(): print(a,e,s[0][0],s[-1],round(s[-1][1]/s[-1][2]*100,1))
B=bolgeler(C/'istoran_b.csv');O,I,A=oku(C/'istoran_b.csv'),oku(C/'ist_b.csv'),oku(C/'isteki_b.csv');YY=range(2014,2026)
def al(D,c,y,ek=''): return next(v for (k,yy),v in D.items() if yy==y and f've {c}' in k and (ek in k))
bb=[{'i':b['i'],'is':[[],[]],'a':[[],[]]} for b in B];tr={'is':[[],[]],'a':[[],[]]}
for y in YY:
    for j,c in enumerate(('Kadın','Erkek')):
        o,i,a=al(O,c,y),al(I,c,y),al(A,c,y,'Ücretsiz Aile');n=0
        for b,q in zip(B,bb):
            d=b['d'];q['is'][j].append(o.get(d));q['a'][j].append(round(a[d]/i[d]*100,1) if d in a else None);n+=i[d]/o[d]*100
        tr['is'][j].append(round(sum(i.values())/n*100,1));tr['a'][j].append(round(sum(a.values())/sum(i.values())*100,1))
eks=[(b['d'],2014+t) for b,q in zip(B,bb) for t in range(12) if None in(q['is'][0][t],q['a'][0][t],q['a'][1][t])];print('eksik',eks)
# --- denetim: "İstatistiklerle Kadın 2025" kitapçığındaki 2024 değerleri
t=2024-2014;kod=lambda k:next(q for b,q in zip(B,bb) if b['d'].endswith(k))
for ad,x,y in[('TR kadın istihdam',tr['is'][0][t],32.5),('TR erkek istihdam',tr['is'][1][t],66.9)]+[(k,kod('-'+k)['is'][0][t],v) for k,v in dict(TR61=39.3,TR32=36.5,TR21=36.2,TR90=36.8,TR82=38.4).items()]:
    print(ad,x,y);assert abs(x-y)<=.15,ad
T=oku(C/'isteki_tr.csv')# ayrı indirilen Türkiye tablosu, bölge toplamına karşı
for y in YY:
    for j,c in enumerate(('Kadın','Erkek')):
        s={k[-7:]:v[TR] for (k,yy),v in T.items() if yy==y and f've {c}' in k};u=next(v[TR] for (k,yy),v in T.items() if yy==y and f've {c}' in k and 'Ücretsiz Aile' in k)
        assert len(s)==3 and abs(u/sum(s.values())*100-tr['a'][j][y-2014])<.11,(y,c)
print('ücretsiz aile işçisi: bölge toplamı ile Türkiye tablosu 12 yıl uyumlu')
# --- zaman kullanımı 2025, saat
def zk(f,**s): return next(float(r['OBS_VALUE']) for r in csv.DictReader(open(C/f,encoding='utf-8-sig')) if r['TIME_PERIOD']=='2025' and all(r[k]==v for k,v in s.items()))
Z={}
for e,c in(('hep',None),('var','1'),('yok','2')):
    f=lambda x,s:zk('DF_ZK_FAALIYETSURE.csv',SEX=s,YAS='Y_GE10',FAALYET_ADI=x,HAFTAICI_HAFTASONU='_T') if c is None else zk('DF_ZK_FAALCALISMA_SURE.csv',SEX=s,FAALYET_ADI=x,CALISMA_DURUMU=c)
    Z[e]={'ev':[round(f('3',s)*60) for s in'21'],'is':[round(f('1',s)*60) for s in'21']}
M=oku(K/'ham/pasta/tuik/zk.csv');h=[next(v[TR] for (k,y),v in M.items() if y==2025 and 'Aile Bakımı' in k and k.endswith(c)) for c in('Kadın','Erkek')]
print(Z,'MEDAS:',h);assert all(abs(a/60-b)<.02 for a,b in zip(Z['hep']['ev'],h))
Z['2015']=[round(next(v[TR] for (k,y),v in M.items() if y==2015 and 'Aile Bakımı' in k and k.endswith(c))*60) for c in('Kadın','Erkek')]
V={'gelir':U,'bas':2014,'son':2025,'tr':tr,'b':bb,'zaman':Z}
json.dump(V,open(K/'kaynak/cuzdan/veri.json','w'),ensure_ascii=False,separators=(',',':'));print(tr['is'][0],tr['is'][1],tr['a'],Z['2015'])
t=11
for a in('is','a'):
    L=sorted((q[a][0][t],b['d'],q[a][1][t]) for b,q in zip(B,bb) if q[a][0][t] is not None);print(a,L[:3],L[-3:])
