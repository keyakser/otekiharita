#!/usr/bin/env python3
"""sandik: seçim çevresi oyları + dönem kuralı -> kaynak/sandik/veri.json; hesap resmî vekil dağılımıyla karşılaştırılır.
python3 araclar/sandik.py        -> veri.json ve ham/sandik/dogrulama.json"""
import json,re,glob,html,os,sys
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));H=K+'/ham/sandik/'
V=json.load(open(K+'/kaynak/secim/veri.json'))
SEC={s['id'][2:]:s for s in V['secim'] if s['tur']=='mv'}
_g=json.load(open(K+'/kaynak/ortak/geo/iller.json'));_g=_g if isinstance(_g,list) else _g['iller']
ILNO={i['n']:str(i['k']) for i in _g};ILAD={v:k for k,v in ILNO.items()}
def duz(s):
    s=s.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('û','u').replace('î','i')
    return re.sub(r'\s+',' ',s).strip()
ILNO2={duz(k):v for k,v in ILNO.items()};ILNO2.update({'afyon':'3','içel':'33','hakkari':'30','urfa':'63','k.maraş':'46','kmaras':'46','kmaraş':'46','kahraman maraş':'46'})
ILASC={k.translate(str.maketrans('çğıöşü','cgiosu')):v for k,v in ILNO2.items()}
BB=K+'/ham/secim/dep/hamikumbasar__turkiye-secim-haritasi/data/raw/tuik/secimdagitimapp-ilce-1991-2023/'
def oku(f):
    t=re.sub(r'<script.*?</script>','',open(f,'rb').read().decode('cp1254'),flags=re.S|re.I)
    for r in re.findall(r'<tr.*?</tr>',t,re.S|re.I):
        c=[re.sub(r'<[^>]+>|\s+',' ',html.unescape(c)).strip() for c in re.findall(r'<td.*?</td>',r,re.S|re.I)]
        c=[re.sub(r'\s+',' ',x) for x in c if x]
        if c: yield c
E={'ak parti':'AKP','anavatan':'ANAP','bbp':'BBP','büyük birlik':'BBP','bağımsız türkiye partisi':'BTP','bağımsızlar':'B','bğmz':'B','bağımsız':'B','demokratik halk partisi':'DEHAP','demokratik sol parti':'DSP','doğru yol partisi':'DYP',
'genç parti':'GENC','genç':'GENC','liberal demokrat parti':'LDP','millet partisi':'MILLET','millet':'MILLET','saadet':'SP','saadet partisi':'SP','yeni türkiye partisi':'YTP','yurt partisi':'YURT','yurt-p':'YURT','özgürlük ve dayanışma partisi':'ODP','ödp':'ODP','işçi partisi':'IP','ip':'IP','iyi':'IYI','iyi parti':'IYI',
'aydınlık türkiye partisi':'ATP','demokrat parti':'DP','emek partisi':'EMEP','halkın yükselişi partisi':'HYP','hak ve eşitlik partisi':'HEPAR','halkın sesi partisi':'HAS','milliyetçi ve muhafazakar parti':'MMP','yeni parti':'YENIP','yeni p.':'YENIP','anadolu partisi':'ANADOLU','anadolu':'ANADOLU','hak-par':'HAKPAR','hak par':'HAKPAR',
'hüda par':'HUDA','vatan partisi':'VATAN','vatan':'VATAN','sol parti':'SOL','sol':'SOL','memleket':'MEMLEKET','yeniden refah':'YRP','yrp':'YRP','yeşil sol parti':'YSP','ysp':'YSP','ab parti':'AB','ab parti̇':'AB','ab':'AB','milli yol':'MILLIYOL','zafer partisi':'ZP','zp':'ZP','turk parti':'TURKP','turk-p':'TURKP','mıllet partisi':'MILLET','türk parti':'TURKP','sosp':'SP91','sp91':'SP91','has parti':'HAS','has':'HAS','mmp':'MMP','hepar':'HEPAR'}
def an(s):
    d=duz(s.replace('(*)','')).replace('i̇','i')
    if d=='ip' or s in('İP',):return 'IP'
    return E.get(d,d.upper().replace('ı'.upper(),'I'))
def ara(y,f):   # TÜİK çevre dosyası: ilk çevre satırı + başlık
    bas=None;L=list(oku(f))
    for i,c in enumerate(L):
        if any(x=='BĞMZ' for x in c):bas=c;break
    for c in L[i+1:]:
        if re.search(r'\(\d',c[0]) or len(c)>len(bas)-3 and not c[0].startswith(('İl/','il/')) :break
    s=[x for x in c if re.fullmatch(r'\d+',x)]
    b=[x for x in bas if not re.search(r'sayısı|Seçim çevresi',x)]
    # fazladan sütun (kırsal/boş 0) sona gelebilir
    n=[int(x) for x in s];top=n[-len(b):]
    # başı: sandık, seçmen, oy, geçerli
    for bas_i in range(3,7):
        if len(n)>=bas_i+1+len(b)-0 or True:
            g=n[bas_i-0] if bas_i<len(n) else None
            o=n[bas_i+1:bas_i+1+len(b)]
            if g and len(o)==len(b) and abs(sum(o)-g)<6:return c[0],{an(p):x for p,x in zip(b,o)}
    raise SystemExit(('okunamadı',f,c,b))
def ilp(y):   # veri.json il satırı -> {il:({parti:oy},{parti:mv},toplam mv)}
    s=SEC[y];P=[x[0] for x in s['p']];O={}
    for k,r in s['il'].items():
        O[k]=({an(P[p]):o for p,o,_,_ in r[5]},{an(P[p]):m for p,_,_,m in r[5] if m},sum(m or 0 for *_,m in r[5]))
    return O
def buyuk(L,n):
    """en büyük kalan yöntemiyle tamsayı pay: L oranında n"""
    t=sum(L) or 1;q=[x*n/t for x in L];r=[int(x) for x in q]
    for i in sorted(range(len(L)),key=lambda i:r[i]-q[i])[:n-sum(r)]:r[i]+=1
    return r
def dagit(C,IL,k):
    """Çevre oylarını (yurt içi) il toplamına eşitle: gümrük payı çevrelerin oylarıyla orantılı."""
    T,_,_=IL[k];ps=set(T)
    for c in C:ps|=set(c)
    for p in ps:
        t=T.get(p,0);x=[c.get(p,0) for c in C]
        r=buyuk(x if sum(x) else [1]*len(C),t)
        for c,v in zip(C,r):c[p]=v
    return C
def kazanan(f):
    """aday listesinden (* kazandı) parti başına vekil; aday2/ = ilk raporda sayfa sınırına takılan partiler"""
    O={}
    for g in [f]+sorted(glob.glob(f.replace('/aday/','/aday2/').replace('.html','*.html'))):
        for p,v in _kazanan(g).items():O[p]=v
    return O
def _kazanan(f):
    O={};p=None
    for c in oku(f):
        if c[0]=='*' and p:O[p]=O.get(p,0)+1
        elif len(c)==1 and re.fullmatch(r'[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ .\-]*(PARTİSİ|PARTİ)?',c[0]) and c[0]==c[0].upper():p=an(c[0])
    return O
MV=json.load(open(H+'mv.json'));mvil=lambda y:{ILNO2[duz(a)]:c for a,c in MV[y].items()}
RG91={ILNO2[a]:b for a,b in {'adana':[6,5,3],'ankara':[6,6,6,5],'antalya':[6,3],'balıkesir':[4,3],'bursa':[6,6],'diyarbakır':[5,3],'erzurum':[4,3],'gaziantep':[6,3],'hatay':[5,3],'içel':[6,3],'istanbul':[6,6,6,6,6,6,6,5,3],'izmir':[6,6,4,3],'kayseri':[4,3],'kocaeli':[4,3],'konya':[6,4,3],'manisa':[6,3],'kahramanmaraş':[4,3],'samsun':[6,3],'şanlıurfa':[5,3],'zonguldak':[4,3]}.items()}
def topla():
    D={}
    # 1983
    L=[]
    for l in open(H+'1983.txt'):
        if l[0]=='#':continue
        q=l.split();x=list(map(int,q[1:]));L.append([ILNO2[duz(q[0])],x[0],x[2],{'ANAP':x[3],'HP':x[5],'MDP':x[7],'B':x[9]},None,{'ANAP':x[4],'HP':x[6],'MDP':x[8]}])
    D['1983']=L
    # 1987
    j=json.load(open(H+'1987.json'));I=ilp('1987');L=[]
    for k,(o,m,n) in I.items():
        if k in j:
            for i,r in enumerate(j[k]):
                assert sum(r[2:])==r[0],(k,i)
                L.append([k,i+1,r[1],dict(zip(['ANAP','SHP','DYP','DSP','RP','MÇP','IDP','B'],r[2:])),None,None])
            assert sum(r[1] for r in j[k])==n
            for q,p in enumerate(['ANAP','SHP','DYP','DSP','RP','MÇP','IDP','B']):assert sum(r[2+q] for r in j[k])==o.get(p,0),(k,p)
        else:L.append([k,1,n,o,None,None])
    D['1987']=L
    # 1991-2002: TÜİK çevre dosyaları (bölünmüş iller)
    for y in ('1991','1995','1999','2002'):
        I=ilp(y);G={};L=[]
        for f in glob.glob(BB+y+'/*.html'):
            m=re.match(r'\d+-([a-z]+)-?(\d?)\.html',os.path.basename(f));G.setdefault(ILASC[m[1]],[]).append((int(m[2] or 1),f))
        for k,(o,m,n) in I.items():
            if y=='2002' and k=='56':   # veri.json 2003 yenilemesi; 3 Kasım 2002 oyları
                c=mvil('2002')['56'][0];L.append([k,1,c['mv'],{an(p):v[0] for p,v in c['p'].items() if v[0]},[x[1] for x in c['b']] if c['b'] else None,{an(p):v[1] for p,v in c['p'].items() if v[1]}]);continue
            fs=sorted(G[k])
            if len(fs)==1:L.append([k,1,n,o,None,m]);continue
            C=dagit([ara(y,f)[1] for _,f in fs],I,k)
            if y=='2002':M=[c['mv'] for c in mvil(y)[k]];W=[{an(p):v[1] for p,v in c['p'].items() if v[1]} for c in mvil(y)[k]]
            else:
                W=[kazanan(H+f'tuik/aday/{y}-{ILAD[k] if not(y=="1991" and k=="33") else "İçel"}_{i}_.html'.replace('Kahramanmaraş','K_Maraş')) for i,_ in fs];M=[sum(w.values()) for w in W]
                if y=='1991' and sum(M)!=n:   # çevre vekil sayısı RG 20950 (4.8.1991) Ek II, SHP = kalan
                    M=RG91[k];W=[{**w,**({'SHP':a-sum(w.values())} if a>sum(w.values()) else {})} for a,w in zip(M,W)];assert sum(w.get('SHP',0) for w in W)==m.get('SHP',0),k
            if sum(M)!=n:print('MV TUTMADI',y,k,M,n)
            for (i,_),c,mv,w in zip(fs,C,M,W):L.append([k,i,mv,c,None,w])
        D[y]=L
    # 2007, 2011: bağımsız aday oyları
    for y in ('2007','2011'):
        I=ilp(y);A=mvil(y);L=[]
        for k,(o,m,n) in I.items():
            C=[{an(p):v[0] for p,v in c['p'].items()} for c in A[k]];C=dagit(C,I,k) if len(C)>1 else [o]
            for c,q in zip(A[k],C):
                L.append([k,c['n'],c['mv'],q,sorted([x[1] for x in c['b'] or []],reverse=True),{an(p):v[1] for p,v in c['p'].items() if v[1]}])
        D[y]=L
    for y in ('2015h','2015k','2018','2023'):
        A=ilp(y);L=[];R=list(oku(H+f'tuik/cevre-{y}.html'));bas=next(c for c in R if 'BĞMZ' in c);b=[an(re.sub(r'\s+',' ',x)) for x in bas if not re.search(r'sayısı|oranı|Seçim çevresi',x)]
        kap={}
        for c in R:
            if len(c)>1 and c[1]=='Seçim çevresi' and c[0]!='Türkiye':
                m=re.match(r'(.*?)\s*(?:\((\d).*\))?$',c[0]);k=ILNO2[duz(m[1])];n=[int(re.sub(r',0$','',x)) for x in c[-len(b):]]
                g=int(re.sub(r',0$','',c[-len(b)-1]));assert abs(sum(n)-g)<9,(y,c[0],sum(n),g)
                kap.setdefault(k,[]).append([int(m[2] or 1),{p:v for p,v in zip(b,n)}])
        D[y]=[];J={y:{k:[int(x) for x in re.findall(r'seçim çevresi · (\d+) sandalye',open(H+'mv/mv2-'+y.replace('h','-haziran').replace('k','-kasim')+'-'+a+'.html').read())] for k,a in (('6','ankara'),('34','istanbul'),('35','izmir'),('16','bursa'))}}
        for k,C in kap.items():
            for i,o in C:
                mv=A[k][2] if len(C)==1 else J.get(y,{}).get(k,[None]*9)[i-1]
                D[y].append([k,i,mv,o,None,None])
    for y in D:   # bağımsız: aday oyu bilinmiyorsa kazanan tek adaya il toplamı yazılır; kontenjan: 6'lı çevre ya da bölünmüş ilin 4-5'li çevresi
        say={}
        for r in D[y]:say[r[0]]=say.get(r[0],0)+1
        I=ilp(y)
        for r in D[y]:
            if r[4] is None:
                w=(r[5] or I[r[0]][1]).get('B',0);r[4]=[r[3]['B']] if w and r[3].get('B') else []
                if w>1:print('birden çok bağımsız',y,r[0],w)
            r.append(int(y in('1987','1991') and (r[2]==6 or r[2]>3 and say[r[0]]>1)))
    for y in D:D[y].sort(key=lambda r:(int(r[0]),r[1]))
    return D
ITT={'2018':[['Cumhur İttifakı','AKP','MHP'],['Millet İttifakı','CHP','IYI','SP']],
'2023':[['Cumhur İttifakı','AKP','MHP','BBP','YRP'],['Millet İttifakı','CHP','IYI'],['Emek ve Özgürlük İttifakı','YSP','TIP'],['ATA İttifakı','ZP','AP'],['Sosyalist Güç Birliği','TKP','TKH','SOL']]}
ORD={}
def dhondt(oy,n):
    """oy: {ad:oy} -> {ad:vekil}; eşitlikte çok oy alan öne (yasada kura)"""
    def sira(a):return (0,ORD[a]) if isinstance(a,str) else (1 if a[0]=='G' else 2,a[1])
    q=sorted((-v/d,-v,sira(a),a) for a,v in oy.items() if v>0 for d in range(1,2 if isinstance(a,tuple) and a[0]=='B' else n+1))[:n];O={}
    for _,_,_,a in q:O[a]=O.get(a,0)+1
    return O
def hesap(y,L,baraj,ittifak='yok',liste='il',ek=True):
    """ittifak: yok | 2018 (vekil önce ittifaka) | 2023 (yalnız baraj birlikte). ek: 1983-91 çevre barajı ve kontenjan."""
    ORD.clear();ORD.update({an(p[0]):i for i,p in enumerate(SEC[y]['p'])})
    U={}
    for r in L:
        for p in r[3]:ORD.setdefault(p,99)
        for p,v in r[3].items():U[p]=U.get(p,0)+v
    G=sum(U.values());gr={}
    if ittifak!='yok':
        for i,g in enumerate(ITT[y]):
            for p in g[1:]:gr[p]=i
    gt={}
    for p,v in U.items():
        if p in gr:gt[gr[p]]=gt.get(gr[p],0)+v
    gec={p for p,v in U.items() if p!='B' and (gt[gr[p]] if p in gr else v)*100>baraj*G}   # 2839 md. 33: 'geçmeyen partiler çıkaramazlar'
    if not gec:gec={p for p in U if p!='B'}   # md. 34: hiçbiri aşamazsa barajsız
    S={};C=[]
    def ver(oy,n,b,ekk=None):
        o={p:v for p,v in oy.items() if p in gec}
        if b:o.update({('B',i):v for i,v in enumerate(b)})
        if ekk:o={p:v for p,v in o.items() if v>=ekk} or o
        if ittifak=='2018':
            t={}
            for p,v in o.items():t.setdefault(('G',gr[p]) if p in gr else p,{})[p]=v
            w=dhondt({a:sum(x.values()) for a,x in t.items()},n);R={}
            for a,m in w.items():R.update(dhondt(t[a],m))
            return R
        return dhondt(o,n)
    if liste=='ulke':
        n=sum(r[2] for r in L);return ver(U,n,[]),None
    for r in L:
        oy=dict(r[3]);b=r[4] or [];n=r[2];w={};e=None;m=n
        if ek and y in('1983','1987','1991'):
            g=sum(oy.values())
            if y=='1983':e=g/n
            elif y=='1987':e=g/(5 if n==6 else n)
            else:e=g*(.25 if n<5 else .2)
            if r[6]:
                aday={p:v for p,v in oy.items() if p in gec} or oy
                w={max(aday,key=aday.get):1};m=n-1
        for p,v in ver(oy,m,b,e).items():
            p='B' if isinstance(p,tuple) else p;w[p]=w.get(p,0)+v
        C.append(w)
        for p,v in w.items():S[p]=S.get(p,0)+v
    return S,C

KUR={'1983':(10,'yok'),'1987':(10,'yok'),'1991':(10,'yok'),'1995':(10,'yok'),'1999':(10,'yok'),'2002':(10,'yok'),'2007':(10,'yok'),'2011':(10,'yok'),'2015h':(10,'yok'),'2015k':(10,'yok'),'2018':(10,'2018'),'2023':(7,'2023')}
if __name__=='__main__':
    D=topla()
    for y,L in D.items():
        r={an(SEC[y]['p'][p][0]):m for p,_,_,m in SEC[y]['ulke']['p'] if m};I=ilp(y)
        print(y,len(L),'çevre',sum(x[2] or 0 for x in L),'vekil',end=' ')
        if any(x[2] is None for x in L):print('EKSİK MV',[(x[0],x[1]) for x in L if x[2] is None]);continue
        S,C=hesap(y,L,*KUR[y]);print('hesap',S,'resmî',r,'TUTTU' if S==r else 'FARK')
        il={}
        for x,w in zip(L,C):
            if x[5] and {a:b for a,b in w.items() if b}!={a:b for a,b in x[5].items() if b}:print('   çevre farkı',ILAD[x[0]],x[1],x[2],w,'resmî',x[5],x[3] if len(x[3])<9 else '')
            t=il.setdefault(x[0],{}); 
            for a,b in w.items():t[a]=t.get(a,0)+b
        for k,t in il.items():
            if y=='2002' and k=='56':continue
            if t!=I[k][1]:print('   il farkı',ILAD[k],t,'resmî',I[k][1])
    # ---- sayfa verisi
    AD={'1983':['6 Kasım 1983','1983'],'1987':['29 Kasım 1987','1987'],'1991':['20 Ekim 1991','1991'],'1995':['24 Aralık 1995','1995'],'1999':['18 Nisan 1999','1999'],'2002':['3 Kasım 2002','2002'],'2007':['22 Temmuz 2007','2007'],'2011':['12 Haziran 2011','2011'],'2015h':['7 Haziran 2015','2015 Haziran'],'2015k':['1 Kasım 2015','2015 Kasım'],'2018':['24 Haziran 2018','2018'],'2023':['14 Mayıs 2023','2023']}
    O=[];SN=[]
    for y,L in D.items():
        s=SEC[y];P=s['p'];ks=[an(p[0]) for p in P];tum=sorted({p for r in L for p in r[3]}-set(ks));assert not tum or all(sum(r[3].get(t,0) for r in L)==0 for t in tum),(y,tum)
        Yy={'y':y,'tarih':AD[y][0],'ad':AD[y][1],'baraj':KUR[y][0],'itt':KUR[y][1],'ek':int(y in('1983','1987','1991')),'p':[p[:3] for p in P],'b':ks.index('B') if 'B' in ks else -1,
            'g':[[g[0]]+[ks.index(p) for p in g[1:]] for g in ITT.get(y,[])],'yok':s.get('yok') or {},'secmen':s['ulke']['secmen'],'oy':s['ulke']['oy'],
            'c':[[int(r[0]),r[1],r[2],[r[3].get(k,0) for k in ks],r[4],r[6]] for r in L],'r':[next((m for q,_,_,m in s['ulke']['p'] if q==i),0) or 0 for i in range(len(P))],
            'bb':int(any(r[3].get('B',0) and not r[4] for r in L) and y not in('2007','2011'))}
        O.append(Yy)
        for (b,i,l,e) in [(KUR[y][0],KUR[y][1],'il',True)]+[(b,i,l,e) for b in (0,3,5,7,10,12.5,15) for i in (('yok','2018','2023') if y in ITT else ('yok',)) for l in ('il','ulke') for e in ((True,False) if Yy['ek'] and l=='il' else (True,))]:
            S,C=hesap(y,L,b,i,l,e);SN.append([y,b,i,l,e,[S.get(k,0) for k in ks],[[w.get(k,0) for k in ks] for w in C] if C else None])
    os.makedirs(K+'/kaynak/sandik',exist_ok=True)
    json.dump({'s':O},open(K+'/kaynak/sandik/veri.json','w'),ensure_ascii=False,separators=(',',':'))
    json.dump(SN,open(H+'sinama.json','w'));print('veri.json',os.path.getsize(K+'/kaynak/sandik/veri.json'),'sınama',len(SN))
    for y in ('2002','2023','1987','1995','2018'):
        for x in SN:
            if x[0]==y and x[3]=='il' and x[4]:print(y,x[1],x[2],{O[[o['y'] for o in O].index(y)]['p'][i][0]:v for i,v in enumerate(x[5]) if v})
