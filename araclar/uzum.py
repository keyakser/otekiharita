from ortakveri import *
d=oku('uzum');Y=[str(y) for y in range(2004,2026)]
G=coz('ilceler.json');IX={(g['n'],g['k']):i for i,g in enumerate(G)}
A=('sofralikAlan','kurutmalikAlan','saraplikAlan')
ilce=[];kayip=[]
for v in d['ilce'].values():
    k=IX.get((v['shapeName'],v['il']))
    if k is None:
        x,y=dunya(v['lon'],v['lat']);k=next((i for i,g in enumerate(G) if g['k']==v['il'] and icinde(g,x,y)),None)
    if k is None:kayip.append(v['ad']);continue
    ilce.append([k,v['ad'],[[round(v['yil'].get(y,{}).get(a) or 0) for a in A] for y in Y]])
il={k:[[v[y].get('alan') or 0,round(v[y].get('uretim') or 0),*[round(v[y].get(a) or 0) for a in A],*[round(v[y].get(a) or 0) for a in('sofralik','kurutmalik','saraplik')]] if y in v else None for y in Y] for k,v in d['il'].items() if any((v.get(y) or {}).get('alan') for y in Y)}
REN={'beyaz':'beyaz','siyah':'siyah','kırmızı/pembe':'kirmizi',None:'belirsiz'}
var=set();N=[]
def ci(c):
    if not c:return None
    return f"{c['tur']}, {gun(c['tarih'])} tarihinde tescil edildi. Tescil no {c['no']}." if c['durum']=='tescilli' else f"{c['tur']} için başvuru yapıldı ({gun(c.get('basvuru') or c.get('tarih'))}), henüz tescilli değil."
for c in d['cesit']:
    N.append(temiz({'id':kimlik(c['ad'],var),'ad':c['ad'],'il':c['il'],'iller':c['iller'] if len(c['iller'])>1 else None,'illerAd':', '.join(IL[i] for i in c['iller']) if len(c['iller'])>1 else None,'la':c['lat'],'lo':c['lon'],'kesin':c['kesin'] or None,'g':REN[c['renk']],'alt':yer(c),'sag':IL[c['il']],'ara':' '.join(c['digerAdlar']+[c.get('yer') or '']),'diger':', '.join(c['digerAdlar']),'renk':c.get('renkMetin'),'kul':', '.join(c['kullanim']),'ci':ci(c['cografiIsaret']),'metin':c['metin'],'u':adres(c['u'])+adres((c['cografiIsaret'] or {}).get('u'))}))
UR=[temiz({'ad':u['ad'],'tur':u['tur'],'il':u['il'],'metin':u['metin'],'ci':ci(u['cografiIsaret']),'u':adres(u.get('u'))+adres((u['cografiIsaret'] or {}).get('u'))}) for u in d['urun']]
for n in N:n['u']=list(dict.fromkeys(n['u']))
for n in UR:n['u']=list(dict.fromkeys(n['u']))
U={int(k):v for k,v in d['ulusal'].items() if k.isdigit()}
ta=[[y,round(v['alan'])] for y,v in sorted(U.items()) if v.get('alan')];tu=[[y,round(v['uretim'])] for y,v in sorted(U.items()) if v.get('uretim')]
nt=[n for n in notlar(d['notlar']) if not n['b'].startswith('Haritadaki bağ parselleri')]
nt.insert(0,{'b':'Noktalar ne gösteriyor?','m':'Her nokta yaklaşık 500 dekar bağ. Noktalar ilçenin içine rastgele serpildi; tek tek bağların yeri değildir. Sayılar TÜİK’in ilçe tablolarından, renkler üzümün ne için yetiştirildiğinden geliyor.'})
yaz('uzum',{'yil':[int(y) for y in Y],'ilce':ilce,'il':il,'noktalar':N,'urun':UR,'alan':ta,'uretim':tu,'notlar':nt,'kaynaklar':d['kaynaklar']})
print(len(ilce),kayip,len(il),len(N),ta[0],ta[-1],tu[0],tu[-1],d['ulusal'].get('1945'))
print('ilçe=ülke 2025',sum(sum(r[2][-1]) for r in ilce),sum(v[-1][0] for v in il.values() if v[-1]))

T=[k for k,_,_ in ilce];print('aynı biçime düşen',len(T)-len(set(T)),sum((v[-1] or [0]*5)[4] for v in il.values()))
