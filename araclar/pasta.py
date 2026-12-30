# Pasta: ham/pasta/tuik (TÜİK MEDAS) -> kaynak/pasta/veri.json.  python3 araclar/pasta.py
import csv,json,re,pathlib
K=pathlib.Path(__file__).resolve().parent.parent
PL={ 'Adana':1,'Adıyaman':2,'Afyonkarahisar':3,'Ağrı':4,'Amasya':5,'Ankara':6,'Antalya':7,'Artvin':8,'Aydın':9,'Balıkesir':10,'Bilecik':11,'Bingöl':12,'Bitlis':13,'Bolu':14,'Burdur':15,'Bursa':16,'Çanakkale':17,'Çankırı':18,'Çorum':19,'Denizli':20,'Diyarbakır':21,'Edirne':22,'Elazığ':23,'Erzincan':24,'Erzurum':25,'Eskişehir':26,'Gaziantep':27,'Giresun':28,'Gümüşhane':29,'Hakkari':30,'Hatay':31,'Isparta':32,'Mersin':33,'İstanbul':34,'İzmir':35,'Kars':36,'Kastamonu':37,'Kayseri':38,'Kırklareli':39,'Kırşehir':40,'Kocaeli':41,'Konya':42,'Kütahya':43,'Malatya':44,'Manisa':45,'Kahramanmaraş':46,'Mardin':47,'Muğla':48,'Muş':49,'Nevşehir':50,'Niğde':51,'Ordu':52,'Rize':53,'Sakarya':54,'Samsun':55,'Siirt':56,'Sinop':57,'Sivas':58,'Tekirdağ':59,'Tokat':60,'Trabzon':61,'Tunceli':62,'Şanlıurfa':63,'Uşak':64,'Van':65,'Yozgat':66,'Zonguldak':67,'Aksaray':68,'Bayburt':69,'Karaman':70,'Kırıkkale':71,'Batman':72,'Şırnak':73,'Bartın':74,'Ardahan':75,'Iğdır':76,'Yalova':77,'Karabük':78,'Kilis':79,'Osmaniye':80,'Düzce':81}
def oku(f):
    """MEDAS csv -> {(kırılım,yıl):{düzey:değer}}"""
    R=[r for r in csv.reader(open(f,encoding='utf-8-sig'),delimiter='|')];k=[x for x in R[1][3:] if x];o={};b=''
    for r in R[4:]:
        if len(r)<4:continue
        b=r[1] or b
        if r[2]:o[b,int(r[2])]={a:float(v) for a,v in zip(k,r[3:]) if re.fullmatch(r'-?[\d.]+',v)}
    return o
def bolgeler(*f):
    A=set()
    for x in f:
        for v in oku(x).values():A|=set(v)
    B=[{'d':a,'i':[PL[n] for n in a.rsplit('-',1)[0].split(', ')]} for a in A]
    assert len(B)==26 and sorted(i for b in B for i in b['i'])==list(range(1,82)),len(B)
    return sorted(B,key=lambda b:min(b['i']))
if __name__=='__main__':
    T=K/'ham/pasta/tuik';B=bolgeler(T/'pay20_b.csv');E='Eşdeğer'
    bas,bas_b,son=2006,2014,2026
    def dizi(f,no=None):
        D=oku(f);return{y:v for(k,y),v in D.items() if E in k and (no is None or re.search(rf"gruplar:{no}\. ",k))}
    al=lambda D,d,b:[D.get(y,{}).get(d) for y in range(b,son+1)]
    def blok(ek,d,b):
        q=[al(dizi(T/f'pay20_{ek}.csv',n),d,b) for n in range(1,6)];o=[al(dizi(T/f'ort20_{ek}.csv',n),d,b) for n in range(1,6)]
        return{'pay':q,'ort':o,'gini':al(dizi(T/f'gini_{ek}.csv'),d,b),'p80':al(dizi(T/f'p80_{ek}.csv'),d,b),'hep':al(dizi(T/f'ort_{ek}.csv'),d,b)}
    V={'bas':bas,'basB':bas_b,'son':son,'tr':blok('tr','Türkiye-TR',bas),'b':[{'i':b['i'],**blok('b',b['d'],bas_b)} for b in B]}
    # --- denetim: iki ayrı yol
    kotu=0;enf=0
    for ad,q,b in [('TR',V['tr'],bas)]+[(x['d'],y,bas_b) for x,y in zip(B,V['b'])]:
        for t in range(son-b+1):
            p=[x[t] for x in q['pay']];m=[x[t] for x in q['ort']]
            if None in p or None in m: print('eksik',ad,b+t);kotu+=1;continue
            if abs(sum(p)-100)>.03: print('toplam',ad,b+t,sum(p));kotu+=1
            f=max(abs(a-c/sum(m)*100) for a,c in zip(p,m));enf=max(enf,f)      # payı ortalamalardan yeniden kur
            if f>.6: print('pay/ortalama',ad,b+t,round(f,2),p,[round(c/sum(m)*100,2) for c in m]);kotu+=1
            r=p[4]/p[0]
            if abs(r-q['p80'][t])>.06: print('p80',ad,b+t,round(r,3),q['p80'][t]);kotu+=1
            if q['hep'][t] and abs(sum(m)/5/q['hep'][t]-1)>.02: print('ortalama',ad,b+t,sum(m)/5,q['hep'][t]);kotu+=1
    print('uyumsuz:',kotu,'pay ile ortalamalardan kurulan pay arasında en büyük fark:',round(enf,3))
    p=K/'kaynak/pasta';p.mkdir(exist_ok=True);json.dump(V,open(p/'veri.json','w'),separators=(',',':'));print((p/'veri.json').stat().st_size)
