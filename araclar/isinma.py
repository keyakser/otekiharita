"""ham/isinma/sonuc.json -> kaynak/isinma/veri.json"""
from ortakveri import *
d=oku('isinma');(K/'kaynak/isinma').mkdir(exist_ok=True)
o=lambda s,a,b:sum(s[a-1950:b-1949])/(b-a+1)
IS={}
for k,r in d['iller'].items():
    m=r['mgm'];q=lambda x:[x['c'],gun(x['t']),int(x['t'][:4])]
    IS[k]={'t':r['t'],'g':[[round(o(r[v],1961,1990),1),round(o(r[v],2016,2025),1)] for v in('hd35','tr','fd','pr')],'h':[round(x) for x in r['hd35']],'n':[round(x) for x in r['tr']],
           'm':{'y':q(m['yuksek']),'d':q(m['dusuk']),'b':m['donem'][0],'u':m['u'],'o':m['normal'] or None}}
U=d['ulusal']
yaz('isinma',{'bas':1950,'son':2025,'il':IS,'tr':[x[1] for x in U['era5']['tas']],'mgm':U['mgm']['seri'],'trg':[[round(o([x[1] for x in U['era5'][v]],a,b),1) for a,b in((1961,1990),(2016,2025))] for v in('hd35','tr','fd','pr')],
 'rekor':[[U[x]['yer'],U[x]['c'],gun(U[x]['t'])] for x in('rekor_yuksek','rekor_dusuk')],'mgmU':adres(U['mgm']['u']),'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
