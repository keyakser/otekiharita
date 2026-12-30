"""100 dairelik apartman: ham/apartman/*.csv,*.xls (TÜİK) -> kaynak/apartman/veri.json
Çalıştırma: ham/apartman/venv/bin/python araclar/apartman.py   (xlrd gerekir)
Her ilin oranları en büyük artık yöntemiyle 100 daireye tamamlanır; dairelere dağıtım temsilîdir (bağlar yalnız bilinen yerde: yaşlı × hane tipi il düzeyinde, kiracılık × hane tipi ülke düzeyinde)."""
import csv,json,random,sys
import xlrd
from ortakveri import K,IL,yaz
H=K/'ham/apartman'
PL={v:k for k,v in IL.items()}
def xls(f,i=0):
    s=xlrd.open_workbook(H/f).sheet_by_index(i);return[s.row_values(r) for r in range(s.nrows)]
def iller(f,sutun):
    """satır başı il adı olan tablodan {plaka|0: [sütunlar]}"""
    d={}
    for r in xls(f):
        a=str(r[0]).strip()
        a={'K.Maraş':'Kahramanmaraş','Afyon':'Afyonkarahisar','Hakkâri':'Hakkari'}.get(a,a)
        if a.startswith('Toplam-Total') or a=='Türkiye' or a.startswith('Türkiye-'):k=0
        elif a in PL:k=PL[a]
        else:continue
        assert k not in d,(f,a);d[k]=[r[c] for c in sutun]
    assert len(d)==82,(f,len(d),[IL[k] for k in IL if k not in d]);return d
def cs(f):return list(csv.DictReader(open(H/f)))
# --- hane sayıları 2025 (ADNKS)
cocuk=iller('cocuk_il.xls',[1,2,3,5,6,7,8,9]) # toplam, çocuksuz%, çocuklu%, 1..5+ %
t06={(r['IKAMET_YERI'],r['HANEHALKI_TIPI']):float(r['OBS_VALUE']) for r in cs('t06.csv') if r['TIME_PERIOD']=='2025'}
top={int(v):k for (k,t),v in t06.items() if t=='_T'};KOD={}
for k,v in cocuk.items():KOD[k]=top[int(v[0])]
assert len(set(KOD.values()))==82
t08={(r['IKAMET_YERI'],r['HANEHALKI_TIPI']):float(r['OBS_VALUE']) for r in cs('t08.csv') if r['TIME_PERIOD']=='2025'}
TIP=['1','2_1','2_2','2_3_1','2_3_2','3','4']
hane={k:[t06[c,'1'],t08.get((c,'2_1'),0),t08.get((c,'2_2'),0),t08.get((c,'2_3_1'),0),t08.get((c,'2_3_2'),0),t06[c,'3'],t06[c,'4']] for k,c in KOD.items()}
for k,v in hane.items():assert abs(sum(v)-t06[KOD[k],'_T'])<.5,(k,sum(v),t06[KOD[k],'_T'])
boy={r['IKAMET_YERI']:float(r['OBS_VALUE']) for r in cs('t25.csv') if r['TIME_PERIOD']=='2025'}
boy={k:boy.get(c,boy.get('TR')) for k,c in KOD.items()}
yas=iller('yasli_tip_il.xls',range(1,6)) # en az bir yaşlı: toplam, tek, tek çekirdek, geniş, öteki
yor=iller('yasli_oran_il.xls',range(1,3))
for k in yas:assert abs(yas[k][0]/cocuk[k][0]*100-yor[k][0])<1e-6 and abs(yas[k][1]/cocuk[k][0]*100-yor[k][1])<1e-6,k
# --- otomobil: Aralık 2025
oto={}
for r in cs('tasit.csv'):
    if r['TIME_PERIOD']=='2025-12' and r['ARAC_TUR']=='1' and r['UNIT_MEASURE']=='PN':oto[r['REF_AREA']]=float(r['OBS_VALUE'])
oto={k:oto['TR' if k==0 else c] for k,c in KOD.items()}
assert abs(sum(v for k,v in oto.items() if k)-oto[0])<200,(sum(v for k,v in oto.items() if k),oto[0])
# --- 2021 araştırması
mulk=json.load(open(K/'kaynak/kira/veri.json'))['il'];mulk={int(k):v['mulk'] for k,v in mulk.items()} # ev sahibi, kiracı, öteki, bilinmeyen
yak=iller('yakit_il.xls',range(1,6)) # hane, katı, doğalgaz, diğer, bilinmeyen (sayı)
yakit={k:[x/v[0]*100 for x in v[1:]] for k,v in yak.items()}
kol=xls('kolaylik_il.xls');tuv=iller('kolaylik_il.xls',[1,7,8,9]) # hane, tuvalet içeride, dışarıda, yok
tuvalet={k:(v[2]+v[3])/v[0]*100 for k,v in tuv.items()}
for k,v in tuv.items():assert abs(sum(v[1:])-v[0])<3,(k,v)
# --- internet: 12 bölge, 2026
BOL={1:[34],2:[59,22,39,10,17],3:[35,9,20,48,45,3,43,64],4:[16,26,11,41,54,81,14,77],5:[6,42,70],6:[7,32,15,1,33,31,46,80],7:[71,68,51,50,40,38,58,66],8:[67,78,74,37,57,18,55,60,19,5],9:[61,52,28,53,8,29],10:[25,24,69,4,36,76,75],11:[44,23,12,62,65,49,13,30],12:[27,2,79,63,21,47,72,56,73]}
assert sorted(sum(BOL.values(),[]))==list(range(1,82))
net=[r[-1] for r in xls('internet_ibbs1.xls')[5:18]];netad=[str(r[1]).split('\n')[0].strip() for r in xls('internet_ibbs1.xls')[5:18]]
bol={i:b for b,L in BOL.items() for i in L};internet={k:net[bol.get(k,0)] for k in KOD}
esya=xls('esya.xls');oy=[r for r in esya if r and 'tomobil' in str(r[0])];ei=max(i for i,r in enumerate(esya) if 'tomobil' in str(r[0]));araba_kisi=esya[ei+1][1]
# --- kiracılık × hane tipi (ülke, 2021): sıra TIP ile aynı
tm=xls('tip_mulk.xls');ust=next(i for i,r in enumerate(tm) if str(r[0]).startswith('Tek kişilik'))
sira=[ust,ust+2,ust+3,ust+5,ust+6,ust+7,ust+8];TM=[[tm[i][2],tm[i][3],tm[i][4]+tm[i][5],tm[i][6]] for i in sira]
assert abs(sum(map(sum,TM))-tm[ust-1][1])<5
def art(w,n):
    """en büyük artık: toplamı n olan tamsayılar"""
    s=sum(w)
    if s<=0:return[0]*len(w)
    q=[x/s*n for x in w];b=[int(x) for x in q]
    for i in sorted(range(len(w)),key=lambda i:(b[i]-q[i],i))[:n-sum(b)]:b[i]+=1
    return b
def kap(w,n,c):
    """tavanlı dağıtım"""
    b=[0]*len(w);w=list(w)
    while n>0:
        ac=[i for i in range(len(w)) if b[i]<c[i]]
        if not ac:raise SystemExit('sığmadı')
        ek=art([w[i]+1e-6 if i in ac else 0 for i in range(len(w))],n);y=0
        for i in ac:
            e=min(ek[i],c[i]-b[i]);b[i]+=e;y+=e
        n-=y
    return b
def ipf(T,sat,sut):
    M=[[x+1e-9 for x in r] for r in T]
    for _ in range(80):
        for i,r in enumerate(M):
            s=sum(r);M[i]=[x*sat[i]/s for x in r]
        for j in range(len(sut)):
            s=sum(r[j] for r in M)
            for r in M:r[j]*=sut[j]/s
    return M
def apartman(k):
    R=random.Random(1000+k);n=art(hane[k],100);D=[]
    for t,c in enumerate(n):D+=[{'t':t,'c':0,'y':0,'m':0,'f':0,'w':0,'i':1} for _ in range(c)]
    R.shuffle(D);G=lambda *t:[d for d in D if d['t'] in t]
    # yaşlı: hane tipine göre il verisi
    tek=min(round(yor[k][1]),n[0]);E=round(yor[k][0]);ob=[[1,2,3,4],[5],[6]];kal=kap([yas[k][2],yas[k][3],yas[k][4]],E-tek,[sum(n[t] for t in o) for o in ob])
    for d in G(0)[:tek]:d['y']=1
    # çekirdek aile içinde: önce yalnız eşler, sonra çocuklu olanlar (temsilî)
    c1=kap([n[1]*3,n[2]*.7,n[3]*1.5,n[4]*1.5],kal[0],[n[1],n[2],n[3],n[4]])
    for t,e in zip([1,2,3,4],c1):
        for d in G(t)[:e]:d['y']=1
    for d in G(5)[:kal[1]]:d['y']=1
    for d in G(6)[:kal[2]]:d['y']=1
    # çocuk: sayıları il verisi; hangi hane tipinde oldukları temsilî
    C=round(cocuk[k][2]);kac=art(cocuk[k][3:8],C);bos={t:[d for d in G(t) if t==5 or not d['y']] for t in(2,3,4,5,6)};
    if sum(map(len,bos.values()))<C:bos={t:G(t) for t in(2,3,4,5,6)}
    yer=kap([n[2]*.78,n[3]*.4,n[4]*.4,n[5]*.62,n[6]*.12],C,[len(bos[t]) for t in(2,3,4,5,6)]);S=[]
    for t,e in zip((2,3,4,5,6),yer):S+=bos[t][-e:] if e else []
    R.shuffle(S);S.sort(key=lambda d:d['t'] in(3,4,6)) # çok çocuk önce kalabalık hanelerde
    sayi=[c for c in range(5,0,-1) for _ in range(kac[c-1])];bas=sayi[:sum(1 for x in sayi if x>2)];son=sayi[len(bas):];R.shuffle(son)
    for d,c in zip(S,bas+son):d['c']=c
    # kiracılık: ilin payları, hane tipiyle bağı ülkeden
    q=mulk[k];M=art(q if len(q)==4 else q+[max(0,100-sum(q))],100);X=ipf(TM,[max(x,1e-6) for x in n],[max(x,1e-6) for x in M]);bosta={t:R.sample(G(t),n[t]) for t in range(7)}
    for j in(3,2,1):
        e=kap([X[t][j] for t in range(7)],M[j],[len(bosta[t]) for t in range(7)])
        for t in range(7):
            for _ in range(e[t]):bosta[t].pop()['m']=j
    # yakıt, tuvalet, internet: bağ bilinmiyor
    y=yakit[k];F=art([y[0],y[1],y[2]+y[3]],100);L=D[:];R.shuffle(L)
    for j,d in enumerate(L):d['f']=0 if j<F[0] else 1 if j<F[0]+F[1] else 2
    W=round(tuvalet[k]);L.sort(key=lambda d:d['f']!=0)
    for d in L[:W]:d['w']=1
    N=100-round(internet[k]);L=D[:];R.shuffle(L);L.sort(key=lambda d:not(d['y'] and d['t']<2))
    for d in L[:N]:d['i']=0
    return D
SORU=['tek','cocuk','yasli','yalniz','ebeveyn','genis','kira','kati','gaz','tuvalet','net']
SAY={'tek':lambda d:d['t']==0,'cocuk':lambda d:d['c']>0,'yasli':lambda d:d['y'],'yalniz':lambda d:d['t']==0 and d['y'],'ebeveyn':lambda d:d['t'] in(3,4),'genis':lambda d:d['t']==5,'kira':lambda d:d['m']==1,'kati':lambda d:d['f']==0,'gaz':lambda d:d['f']==1,'tuvalet':lambda d:d['w'],'net':lambda d:d['i']}
def gercek(k):
    h=hane[k];s=sum(h);y=yakit[k]
    return {'tek':h[0]/s*100,'cocuk':cocuk[k][2],'yasli':yor[k][0],'yalniz':yor[k][1],'ebeveyn':(h[3]+h[4])/s*100,'genis':h[5]/s*100,'kira':mulk[k][1],'kati':y[0],'gaz':y[1],'tuvalet':tuvalet[k],'net':internet[k],'oto':oto[k]/s*100}
out={'il':{},'net':netad[1:],'bol':[bol[i] for i in range(1,82)],'araba_kisi':araba_kisi};en=0
for k in range(82):
    D=apartman(k);g=gercek(k);assert len(D)==100
    for s in SORU:
        a=sum(1 for d in D if SAY[s](d));f=abs(a-g[s]);en=max(en,f);assert f<1.35,(k,s,a,g[s])
    out['il'][k]={'d':''.join(f"{d['t']}{d['c']}{d['y']}{d['m']}{d['f']}{d['w']}{d['i']}" for d in D),'g':[round(g[s],2) for s in SORU+['oto']],'h':int(cocuk[k][0]),'b':round(boy[k],2),'m':[round(x,1) for x in(mulk[k]+[max(0,100-sum(mulk[k]))])[:4]],'y':[round(x,1) for x in yakit[k][:3]],'c':[round(x,1) for x in cocuk[k][3:8]]}
print('en büyük yuvarlama farkı',round(en,2),'| Türkiye',dict(zip(SORU+['oto'],out['il'][0]['g'])),out['il'][0]['m'])
yaz('apartman',out)
