# Ay sonu: il kirası (TCMB 2026-3Ç), mutfak (TÜRK-İŞ Kasım 2026, Ankara; TÜİK bölge fiyat düzeyiyle taşındı), elektrik ve gaz (TÜİK Kasım 2026). -> kaynak/aysonu/veri.json
import csv,json,sys
from pathlib import Path
K=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(K/'ham/ekmek'));from bolge26 import B
P={r['REF_AREA']:float(r['OBS_VALUE']) for r in csv.DictReader(open(K/'ham/ekmek/fde_genel.csv')) if r['TIME_PERIOD']=='2025'}
F={(r['COICOP_2018'],r['TIME_PERIOD']):float(r['OBS_VALUE']) for r in csv.DictReader(open(K/'ham/ekmek/madde.csv'))}
kira=json.load(open(K/'kaynak/kira/veri.json'));M={'e':11780.71,'k':9692.92,'g':11649.46,'c':6384.86}
assert abs(sum(M.values())-39507.96)<.02
il={}
for i,(b,v) in enumerate(B.items()):
    for p in v:il[p]=[kira['il'][str(p)]['kira'][-1],i]
o={'kira':{str(p):il[p][0] for p in sorted(il)},'bolge':[{'il':v,'p':P[b]} for b,v in B.items()],'ankara':P['TR51'],'mutfak':M,'elk':F['0451001','2026-11'],'gaz':F['0452101','2026-11'],'gelir':{'asgari':28075.5,'emekli':23552,'asgari2':56151,'asgari27':36521.1}}
json.dump(o,open(K/'kaynak/aysonu/veri.json','w'),separators=(',',':'))
def gun(p,gelir,kisi,m2,kat=1,kwh=150,m3=50):
    k=o['kira'][str(p)]
    if k is None:return None
    f=sum(M[x] for x in kisi)*kat*P[list(B)[il[p][1]]]/P['TR51']/30;para=gelir-k*m2
    if para<0:return 0
    for d in range(1,31):
        para-=f+(kwh*o['elk']+m3*o['gaz'] if d==10 else 0)
        if para<0:return d-1
    return 30
if __name__=='__main__':
    from collections import Counter
    for ad,g,ks,m in[('tek asgari 50',28075.5,'e',50),('tek asgari 75',28075.5,'e',75),('cift 1 asg 75',28075.5,'ek',75),('cift 2 asg 75',56151,'ek',75),('3 1asg 75',28075.5,'ekc',75),('4 1 asg 100',28075.5,'ekgc',100),('4 2asg 100',56151,'ekgc',100),('3 2asg 75',56151,'ekc',75)]:
        for kat in(1,.5):
            R={p:gun(p,g,ks,m,kat) for p in il};c=Counter(v for v in R.values() if v is not None)
            print(ad,kat,sorted(c.items()),'34:',R[34],'4:',R[4],'63:',R[63],'48:',R[48])
