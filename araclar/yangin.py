from ortakveri import *
d=oku('yangin');P=oku('yangin','yangin.json')
B=[]
for x in P:
    R=[]
    for r in x.get('r',[]):
        q=[]
        for i in range(0,len(r),2):
            a,b=dunya(x['lo']+r[i]/1e4,x['la']+r[i+1]/1e4);q.append((round(a*8),round(b*8)))
        s=[q[0][0],q[0][1]]
        for i in range(1,len(q)):
            u,v=q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]
            if u or v:s+=[u,v]
        R.append(s)
    a,b=dunya(x['lo'],x['la'])
    B.append([x['id'],x['y'],x['t'][5:],x['il'],x['ilce'],x['ha'],x['tarim'],x['k'],round(a*8),round(b*8),R])
var=set();N=[]
NT={'resmî':'Resmî kayda göre','mahkeme':'Mahkeme kararına göre','iddia':'İddia'}
for b in d['buyuk']:
    dg='; '.join(f"{x[0]:,.0f}".replace(',','.')+f' hektar ({x[1]})' for x in b['haDiger'] or [])
    ha=b['haOgm'] or b['haEffis'] or (b['haDiger'][0][0] if b['haDiger'] else 0)
    N.append(temiz({'id':kimlik(b['ad'],var),'ad':b['ad'],'il':b['il'],'la':b['la'],'lo':b['lo'],'kesin':b['kesin'] or None,'g':'tarla' if b['tur'].startswith('tarım') else 'orman' if b['tur']=='orman' else 'otlak','yl':b['y'],'gun':gun(b['t']),'ha':ha,'ogm':b['haOgm'],'eff':b['haEffis'],'dg':dg,'olu':b['olu'],'neden':b['neden'],'nt':NT.get(b['nedenTur']),'alt':yer(b),'sag':str(b['y']),'alt2':IL[b['il']]+(', '+f'{ha:,.0f}'.replace(',','.')+' hektar' if ha else ''),'ara':(b['ilce'] or '')+' '+str(b['y']),'metin':b['metin'],'not':b.get('not'),'ef':b['effisId'],'u':adres(b['u'])}))
Y={int(y):[v['ogmSayi'],v['ogmHa'],v['effisSayi'],v['effisHa'],v['effisTarimHa'],[[v['neden'][k]['sayi'],v['neden'][k]['ha']] for k in('kasit','ihmalKaza','dogal','bilinmeyen')] if v['neden'] else 0] for y,v in d['yil'].items()}
IY={k:{int(y):[x['sayi'],x['ha'],x['effisSayi'],x['effisHa']] for y,x in v.items() if x['ha'] is not None or x['effisHa']} for k,v in d['il'].items()}
yaz('yangin',{'yil':Y,'il':IY,'noktalar':N,'notlar':notlar(d['notlar']),'kaynaklar':d['kaynaklar']})
yaz('yangin',B,'alan.json')
print(len(B),len(N),max(N,key=lambda n:n['ha'])['ad'],N[0]['alt2'])
