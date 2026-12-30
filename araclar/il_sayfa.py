"""Eski Adı haritasının 81 il sayfası (/eski-adi/<il>/) ve bütün iller sayfası (/eski-adi/iller/). kur.py çağırır."""
import json,shutil,collections
from html import escape as E
from pathlib import Path
TRS=str.maketrans('çğıöşüâî','cgiosuai')
ALF={c:i for i,c in enumerate('aâbcçdefgğhıiîjklmnoöpqrsştuüûvwxyz')}
kucuk=lambda s:s.replace('İ','i').replace('I','ı').lower()
sirala=lambda s:[ALF.get(c,-1) for c in kucuk(s)]
import re
duz=lambda s:re.sub('[^a-z]+','-',kucuk(s).translate(TRS))
sy=lambda n:f'{n:,}'.replace(',','.')
G=['','zayıf tahmin','güçlü tahmin','kaynakta yazıyor']
DK=[('ku','Kürtçe'),('zza','Zazaca'),('hy','Ermenice'),('el','Rumca'),('ka','Gürcüce'),('lzz','Lazca'),('syr','Süryanice'),('ar','Arapça')]
YER=('il','ilçe','belde','köy','mahalle','mezra')
def iller(): return json.loads((Path(__file__).resolve().parent.parent/'kaynak/eski-adi/veri/yerler.json').read_text())['il']
def cokla(p): # [x,y,x,y…] -> SVG yolu
    return 'M'+'L'.join(f'{p[i]:g} {p[i+1]:g}' for i in range(0,len(p),2))+'Z'
def yaz(K,SITE,ADRES,menu,alt,MARKA):
    Y=SITE/'eski-adi';V=json.loads((Y/'veri/yerler.json').read_text());H=json.loads((Y/'veri/harita.json').read_text());S=K/'kaynak/il-sayfa';hs=__import__('hashlib').md5
    O=SITE/'eski-adi/iller';O.mkdir(exist_ok=True)
    for f in('il.css','il.js','ara.js'): shutil.copy(S/f,O/f)
    sur=lambda f:f'{f}?s={hs((S/f).read_bytes()).hexdigest()[:8]}'
    BEL=len(V['diller'])-1;ILI={a:i for i,a in enumerate(V['il'])};IL=collections.defaultdict(list)
    for i,r in enumerate(V['y']): IL[H['ilce'][r[9]][1]].append(i)
    SINIR={a[0]:a for a in H['il']};nk=collections.defaultdict(set)
    for a in H['il']:
        for h in a[3]:
            for j in range(0,len(h),2): nk[(h[j],h[j+1])].add(a[0])
    KOM=collections.defaultdict(collections.Counter)
    for q in nk.values():
        for a in q:
            for b in q:
                if a!=b: KOM[a][b]+=1
    def bas(ad,ac,u,css,ld,md):
        return f'''<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{ad} · {MARKA}</title>
<meta name="description" content="{E(ac)}"><link rel="canonical" href="{u}"><link rel="alternate" type="text/markdown" href="{md}"><meta property="og:type" content="website"><meta property="og:url" content="{u}"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="{MARKA}"><meta property="og:title" content="{ad}"><meta property="og:description" content="{E(ac)}"><meta property="og:image" content="{ADRES}/gorsel/eski-adi-paylas.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../simge.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;700;800;900&display=swap"><link rel="stylesheet" href="../../ortak.css"><link rel="stylesheet" href="{css}">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False).replace('<',chr(92)+'u003c')}</script></head>'''
    kir=lambda *L:{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':a,'item':u} for i,(a,u) in enumerate([(MARKA,ADRES+'/'),('Eski Adı',ADRES+'/eski-adi/')]+list(L))]}
    toplam=0
    for il,L in IL.items():
        s=duz(il);u=f'{ADRES}/eski-adi/{s}/';D=json.loads((Y/f'veri/detay/{ILI[il]}.json').read_text());R=V['y'];n=len(L);toplam+=n
        d=Y/s;assert not (d.exists() and not (d/'index.html').exists() and any(d.iterdir())),s;d.mkdir(exist_ok=True)
        ilc=collections.defaultdict(list)
        for i in L: ilc[R[i][9]].append(i)
        ilad=lambda q:f'{il} Merkez' if H['ilce'][q][0]=='Merkez' else H['ilce'][q][0]
        QS=sorted(ilc,key=lambda q:sirala(ilad(q)))
        DS=collections.Counter(R[i][4] for i in L);ds=sorted(DS,key=lambda k:(k==BEL,-DS[k]));mx=max(DS.values())
        tur=collections.Counter(V['tur'][R[i][8]] for i in L);yer=sum(tur[t] for t in YER);doga=n-yer
        kay=sum(R[i][5]==3 for i in L);bas_='İstanbul’un eski yer adları' if il=='İstanbul' else f'{il} köylerinin eski adları'
        once=sorted(L,key=lambda i:-(D.get(str(i),{}).get('nf') or [0])[0])[:3];orn=', '.join(f'{R[i][2]} ({R[i][3]})' for i in once)
        ne=f'{sy(yer)} yerleşim'+(f' ve {sy(doga)} doğal yer' if doga else '')
        ac=f'{bas_}: {orn}… {il} ilinde adı değişen {sy(n)} yer; eski adı, dili ve değişim yılı, ilçe ilçe.'
        M=[i for i in L if V['tur'][R[i][8]] in('il','ilçe')];M.sort(key=lambda i:sirala(R[i][2]))
        YS=collections.Counter(R[i][6] for i in L if R[i][7]==1);yn=sum(YS.values());yil=''
        if yn>=10:
            (a,b),*k2=YS.most_common(2)
            if not k2 or k2[0][1]<b: yil=f' Değişim yılı yalnız {sy(yn)} yerde kesin biliniyor; en çok ad {a} yılında değişti ({sy(b)}).'
        M_=set(M);ornek=[i for i in sorted(L,key=lambda i:-(D.get(str(i),{}).get('nf') or [0])[0]) if i not in M_ and V['tur'][R[i][8]] in YER and kucuk(R[i][2])!=kucuk(R[i][3])][:2]
        ilkdil=[k for k in ds if k!=BEL][:3];og=(' Örnekler: '+', '.join(f'{E(R[i][2])} (eski adı {E(R[i][3])})' for i in ornek)+'.') if ornek else ''
        dg=' Eski adlar en çok şu dillerde: '+', '.join(V['diller'][k][0]+' '+sy(DS[k]) for k in ilkdil)+('; dillerin çoğu tahmindir' if kay<n/2 else '')+'.'
        met=f'<p>{il} ilinde adı değişen {sy(n)} yer biliyoruz: {ne}.{og}{dg}{yil}</p>'+(f'<p>Adı değişen il ve ilçe merkezleri: {", ".join(f"{E(R[i][2])} ({E(R[i][3])})" for i in M)}.</p>' if M else '')
        # çizim
        P=[p for h in SINIR[il][3] for p in [h]];xs=[v for h in P for v in h[0::2]]+[R[i][0] for i in L];ys=[v for h in P for v in h[1::2]]+[R[i][1] for i in L]
        w=max(xs)-min(xs);h_=max(ys)-min(ys);pad=max(w,h_)*.03;x0,y0,w,h_=min(xs)-pad,min(ys)-pad,w+2*pad,h_+2*pad
        od=min(600/w,500/h_);om=min(350/w,400/h_);bd,bm=14/od,13/om;T=[]
        for q in sorted(ilc,key=lambda q:-len(ilc[q])):
            a=H['ilce'][q];t='Merkez' if a[0]=='Merkez' else a[0];k=lambda f:(a[2]-len(t)*f*.31,a[3]-f*.6,a[2]+len(t)*f*.31,a[3]+f*.6);T.append((t,a,k(bd),k(bm)))
        kes=lambda a,b:a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3];ic=lambda k:k[0]>x0 and k[2]<x0+w;yz=[];gd=[];gm=[]
        for t,a,kd,km in T:
            m=ic(km) and not any(kes(km,z) for z in gm);dd=ic(kd) and not any(kes(kd,z) for z in gd)
            if not dd: continue
            gd.append(kd);m and gm.append(km);yz.append(f'<text x="{a[2]:g}" y="{a[3]+bd*.35:.2f}"{"" if m else " class=az"}>{E(t)}</text>')
        nok=''.join(f'<circle cx="{R[i][0]:g}" cy="{R[i][1]:g}" r="{(4 if n<450 else 3.3)/od:.2f}" fill="{V["diller"][R[i][4]][1]}" data-y="y{i}"/>' for i in sorted(L,key=lambda i:-DS[R[i][4]]))
        svg=f'<svg viewBox="{x0:.2f} {y0:.2f} {w:.2f} {h_:.2f}" width="{w*od:.0f}" height="{h_*od:.0f}" style="max-width:{w*od:.0f}px;--b:{bd:.2f}px;--m:{bm:.2f}px" role="img" aria-label="{il} ilinde adı değişen yerlerin haritası. Bütün adlar aşağıdaki listede.">'+''.join(f'<path class="il" d="{cokla(h)}"/>' for h in SINIR[il][3])+nok+''.join(yz)+'</svg>'
        def satir(i):
            r=R[i];z=D.get(str(i),{});dl=z.get('dl') or V['diller'][r[4]][0];y=z.get('y',{});kv=lambda a:kucuk(a)
            ob=[f'{ad} {E(y[k])}' for k,ad in DK if y.get(k) and kv(y[k])!=kv(r[2])]
            a1=V['tur'][r[8]]+(' ('+', '.join(ob)+')' if ob else '')
            a2=([f'“{E(z["a"])}”'] if z.get('a') else [])+(['kayıtlı öbür biçimler: '+E(', '.join(z['d'][:6]))] if z.get('d') else [])+(['sonradan verilmiş bir ada benziyor; dil, '+E(r[2])+' için yazıldı'] if z.get('ara') else [])+(['bir dönem kullanıldı; daha eski ad geri verildi'] if z.get('iade') else [])
            yl=str(r[6]) if r[7]==1 else f'{z["ar"][0]}–{z["ar"][1]} arası' if r[7]==2 and z.get('ar') else f'{r[6]} dolayı' if r[7] else ''
            a3=[] if r[4]==BEL else [G[r[5]]] if r[5] else []
            if yl: a3.append(yl)
            ad2=f'<a href="https://tr.wikipedia.org/wiki/{__import__("urllib.parse").parse.quote(z["w"].replace(" ","_"))}" rel="noopener" target="_blank">{E(r[2])}</a>' if z.get('w') else E(r[2])
            return f'<tr id="y{i}" role="row" data-d="{r[4]}"><td role="cell">{ad2}<small>{a1}</small></td><td role="cell">{E(r[3])}{f"<small>{chr(59).join(a2).replace(chr(59),chr(59)+chr(32))}</small>" if a2 else ""}</td><td role="cell"><i style="background:{V["diller"][r[4]][1]}"></i>{"Belirsiz" if r[4]==BEL else E(dl)}{f"<small>{chr(44).join(a3).replace(chr(44),chr(44)+chr(32))}</small>" if a3 else ""}</td></tr>'
        kap='<thead role="rowgroup"><tr role="row"><th role="columnheader">Bugünkü adı</th><th role="columnheader">Eski adı</th><th role="columnheader">Eski adın dili, değişim yılı</th></tr></thead>'
        bol=[]
        for q in QS:
            A=sorted(ilc[q],key=lambda i:(sirala(R[i][2]),i));bol.append(f'<section class="ilce" id="{duz(ilad(q))}"><h2>{E(ilad(q))}</h2><table role="table" aria-label="{E(ilad(q))}: adı değişen yerler">{kap}<tbody role="rowgroup">{"".join(satir(i) for i in A)}</tbody></table></section>')
        YZ=[q for q in V['yersiz'] if V['il'][q[5]]==il]
        if YZ: bol.append(f'<section class="ilce" id="yeri-bilinmeyenler"><h2>Yeri saptanamayan dağlar, akarsular, geçitler</h2><table role="table" aria-label="Yeri saptanamayan doğal yerler">{kap}<tbody role="rowgroup">'+''.join(f'<tr role="row"><td role="cell">{E(q[1])}</td><td role="cell">{E(q[0])}</td><td role="cell"><i style="background:{V["diller"][q[2]][1]}"></i>{V["diller"][q[2]][0]}{f"<small>{G[q[3]]}</small>" if G[q[3]] else ""}</td></tr>' for q in sorted(YZ,key=lambda q:sirala(q[1])))+'</tbody></table></section>')
        kom=sorted([a for a,c in KOM[il].items() if c>1],key=sirala);tah=n-kay-sum(R[i][4]==BEL and R[i][5]!=3 for i in L)
        dn=f'{sy(kay)} adın dilini kaynak bildiriyor, {sy(tah)} adınki tahmin.' if kay else f'Dillerin hepsi tahmin; kaynaklar {il} için dil bildirmiyor.'
        ld={'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':u,'url':u,'name':bas_,'description':ac,'inLanguage':'tr','dateModified':'{{TARIH}}','isPartOf':{'@id':ADRES+'/#site'},'about':{'@type':'AdministrativeArea','name':il,'containedInPlace':{'@type':'Country','name':'Türkiye'}},'mainEntity':{'@id':ADRES+'/eski-adi/#veri'}},kir(('İl il eski adlar',ADRES+'/eski-adi/iller/'),(il,u))]}
        html=bas(f'{bas_}: {sy(n)} yer',ac,u,'../iller/'+sur('il.css'),ld,u+'index.md')+f'''
<body>{menu}<main>
<div class="ust"><nav class="yol" aria-label="Neredesiniz"><a href="../">Eski Adı haritası</a> › <a href="../iller/">Bütün iller</a> › {il}</nav>
<div><h1>{bas_}</h1>{met}
<ul class="dil" aria-label="Eski adların dili">{''.join(f'<li><button type="button" data-d="{k}" aria-pressed="false"><span>{V["diller"][k][0]}</span><i style="width:{DS[k]/mx*100:.1f}%;background:{V["diller"][k][1]}"></i><b>{sy(DS[k])}</b></button></li>' for k in ds)}</ul>
<p class="not">{dn}</p><!--guncel--></div>
<div class="cizim">{svg}<div class="ipucu" hidden></div><a class="ac" href="../#il={ILI[il]}">Üç boyutlu haritada aç</a></div></div>
<div class="bul"><input id="ara" type="search" placeholder="{il} içinde köy ara" aria-label="{il} içinde eski ya da yeni adla ara" autocomplete="off" spellcheck="false"><p id="durum" role="status"></p></div>
<div class="govde"><nav class="ilceler" aria-label="İlçeler"><b>İlçeler</b>{''.join(f'<a href="#{duz(ilad(q))}">{E(ilad(q))} <span>{sy(len(ilc[q]))}</span></a>' for q in QS)}</nav><div>{''.join(bol)}</div></div>
<div class="son"><section><h2>Bu liste nasıl hazırlandı?</h2><p>Adlar Vikipedi, OpenStreetMap, Wikidata, GeoNames, resmî “Köylerimiz” listeleri (1968, 1981) ve 1977 tarihli “Yeni Tabii Yer Adları” listesinden derlendi. Liste tam değildir.</p><p>Kaynağın dilini yazmadığı adları bir yapay zekâ dil modeli kökü, eki ve yöresiyle değerlendirdi; bir dilbilimci denetlemedi. Bir adın bir dilde olması, köyde o dilin konuşulduğunu kanıtlamaz.</p><p>Yanlış ya da eksik gördüğünüz adı <a href="https://x.com/otekiharita" target="_blank" rel="noopener">X’te @otekiharita</a> hesabına yazın.</p></section>
<section><h2>Komşu iller</h2><p class="komsu">{''.join(f'<a href="../{duz(a)}/">{a}</a>' for a in kom)}</p><p><a href="../iller/">81 ilin hepsi</a></p></section></div>
</main><footer class="hs-alt">{alt}</footer><script src="../iller/{sur('il.js')}" defer></script></body></html>
'''
        assert 'None' not in html and 'undefined' not in html,il;(d/'index.html').write_text(html)
    assert toplam==len(V['y']) and len(IL)==81
    AD=sorted(V['il'],key=sirala);u=ADRES+'/eski-adi/iller/'
    (O/'ara.json').write_text(json.dumps({'il':[[a,duz(a)] for a in V['il']],'ilce':[[('Merkez' if a[0]=='Merkez' else a[0]),ILI[a[1]]] for a in H['ilce']],'y':[[r[2],r[3],r[9]] for r in V['y']]},ensure_ascii=False,separators=(',',':')))
    X=[v for a in H['il'] for h in a[3] for v in h[0::2]];Z=[v for a in H['il'] for h in a[3] for v in h[1::2]]
    tr=f'<svg viewBox="{min(X)-1:.1f} {min(Z)-1:.1f} {max(X)-min(X)+2:.1f} {max(Z)-min(Z)+2:.1f}" aria-label="İl seçme haritası">'+''.join(f'<a href="../{duz(a[0])}/" tabindex="-1" aria-label="{a[0]}"><title>{a[0]}: {sy(len(IL[a[0]]))} yer</title>{"".join(f"""<path d="{cokla(h)}"/>""" for h in a[3])}</a>' for a in H['il'])+''.join(f'<text x="{a[1]:g}" y="{a[2]+.7:g}">{a[0]}</text>' for a in H['il'])+'</svg>'
    ac=f'Köyünüzün eski adını bulun: Türkiye’nin 81 ilinde adı değişen {sy(len(V["y"]))} köy, mahalle, dağ ve akarsu, eski adı ve diliyle.'
    ld={'@context':'https://schema.org','@graph':[{'@type':'CollectionPage','@id':u,'url':u,'name':'İl il köylerin eski adları','description':ac,'inLanguage':'tr','isPartOf':{'@id':ADRES+'/#site'}},kir(('İl il eski adlar',u)),{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'name':a,'url':f'{ADRES}/eski-adi/{duz(a)}/'} for i,a in enumerate(AD)]}]}
    (O/'index.html').write_text(bas('Köyünüzün eski adı neydi? İl il eski köy adları',ac,u,sur('il.css'),ld,ADRES+'/eski-adi/index.md')+f'''
<body class="hepsi">{menu}<main>
<div class="ust"><nav class="yol" aria-label="Neredesiniz"><a href="../">Eski Adı haritası</a> › Bütün iller</nav>
<div><h1>Köyünüzün eski adı neydi?</h1><p>Türkiye’de adı değişen {sy(len(V['y']))} köy, mahalle, dağ ve akarsu. Eski ya da yeni adını yazın.</p>
<div class="ara"><label for="ara">Köy, mahalle ya da dağ adı</label><input id="ara" type="search" autocomplete="off" spellcheck="false" aria-controls="sonuc"><div id="sonuc" aria-live="polite" hidden></div></div></div></div>
<div class="tr">{tr}</div>
<ul class="liste" aria-label="İller">{''.join(f'<li><a href="../{duz(a)}/">{a} <span>{sy(len(IL[a]))}</span></a></li>' for a in AD)}</ul>
</main><footer class="hs-alt">{alt}</footer><script src="{sur('ara.js')}" defer></script></body></html>
''')
    return {f'/eski-adi/{duz(a)}/':f'{a}: eski adlar' for a in AD}|{'/eski-adi/iller/':'İl il eski adlar'}
