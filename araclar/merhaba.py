#!/usr/bin/env python3
"""Merhaba haritası: kaynak/ana-dil + ham/ana-dil (nüfus sayımları) + ham/merhaba/diller.json (elle doğrulanmış selamlar) -> kaynak/merhaba/{veri.json,iller.json}
Bir insan = bir il × bir dil: o ilde, dilin ayrı yazıldığı son sayımda (1965; Tatarca ve Kıptice 1945) en az 50 kişi o dili ana dili diye söylemiş."""
import json,math,random
from pathlib import Path
K=Path(__file__).resolve().parent.parent;C=K/'kaynak/merhaba';C.mkdir(exist_ok=True)
S=json.loads((K/'ham/ana-dil/sonuc.json').read_text())['iller'];A=json.loads((K/'kaynak/ana-dil/veri.json').read_text());I=json.loads((K/'kaynak/ana-dil/iller65.json').read_text())
DL=json.loads((K/'ham/merhaba/diller.json').read_text());ESIK=50
def coz(r):
    x,y=r[0]/8,r[1]/8;L=[(x,y)]
    for i in range(2,len(r),2):x+=r[i]/8;y+=r[i+1]/8;L.append((x,y))
    return L
ILS={i['k']:i for i in I};G={}
alan=lambda h:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(h,h[1:]+h[:1])))/2
for i in I:
    L=sorted([coz(r) for r in i['r'] if len(r)>7],key=alan,reverse=True);G[i['k']]=[h for h in L if alan(h)>alan(L[0])*.3]  # adacıklar değil, büyük parçalar (İstanbul'un iki yakası)
def icinde(h,x,y):
    v=False
    for (ax,ay),(bx,by) in zip(h,h[-1:]+h[:-1]):
        if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax:v=not v
    return v
def kenar(h,x,y):
    e=1e9
    for (ax,ay),(bx,by) in zip(h,h[1:]+h[:1]):
        dx,dy=bx-ax,by-ay;t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/((dx*dx+dy*dy) or 1)));e=min(e,math.hypot(x-ax-t*dx,y-ay-t*dy))
    return e
say={}
for d in DL:
    y=str(d.get('yil',1965));say[d['id']]={int(k):n for k,o in S[y].items() if int(k) not in d.get('haric',[]) for n in [sum(o['diller'].get(b,0) for b in d['sayim'])] if n>0} if d['sayim'] else {}
kisi=[];ESKI={}
# Zazaca 1965'te bazı illerde neredeyse hiç yazılmadı (Tunceli 7 kişi); 1950 tablosu ayrı verdiği için oraya bakılır. Malatya alınmadı: 1950'de Adıyaman'ı da kapsıyordu.
for k,o in S['1950'].items():
    n=o['diller'].get('Zazaca',0)
    if n>=ESIK and say['zza'].get(int(k),0)<ESIK and int(k)!=44:ESKI[('zza',int(k))]=n
for d in DL:
    for k,n in say[d['id']].items():
        if n>=ESIK and k in G:kisi.append([d['id'],k,n])
    for (a,k),n in ESKI.items():
        if a==d['id'] and k in G:kisi.append([a,k,n])
    for k in d.get('yer',[]):kisi.append([d['id'],k,0])
R=random.Random(11);sira={d['id']:j for j,d in enumerate(DL)};nerede={};P=[]
# il içinde birbirinden en uzak noktalar; önce kalabalık diller ortaya
for k in G:
    L=sorted([x for x in kisi if x[1]==k],key=lambda x:-x[2]);g=G[k];xs,ys=[q[0] for h in g for q in h],[q[1] for h in g for q in h];ic=min(15,math.sqrt(alan(g[0]))*.11);ada=[]
    while len(ada)<260:
        p=(R.uniform(min(xs),max(xs)),R.uniform(min(ys),max(ys)))
        if any(icinde(h,*p) and kenar(h,*p)>ic for h in g):ada.append(p)
    kon=[]
    for j,(d,_,n) in enumerate(L):
        if j==0:o=ILS[k]['o'];p=min(ada,key=lambda q:(q[0]-o[0])**2+(q[1]-o[1]-8)**2)
        else:p=max(ada,key=lambda q:min(((q[0]-a[0])**2+((q[1]-a[1])*1.25)**2) for a in kon))
        kon.append(p);P.append([sira[d],k,round(p[0],1),round(p[1],1),n]+([1950] if (d,k) in ESKI else []))
# 1965'ten sonra kurulan iller: bugünkü ilin yeri + bağlı olduğu il
yeni=[[a,k,m] for a,k,m in A['yeni']]
ses=0
for d in DL:
    d['n']={k:v for k,v in sorted(say[d['id']].items(),key=lambda x:-x[1])}
    for s in d.get('ses',[]):
        f=C/'ses'/(s['f']+'.mp3');assert f.exists(),f;assert f.stat().st_size<=60000,(f,f.stat().st_size);ses+=1
NOT=[
 dict(b='Haritadaki her insan neyi gösteriyor?',m=f'Bir ilde bir dili. O ilde en az {ESIK} kişi, dilin ayrı yazıldığı son sayımda o dili ana dili olarak yazdırmışsa oraya bir insan koyduk. İnsan sayısı nüfusu göstermez: bir milyon kişi de elli kişi de tek insanla duruyor. İldeki yeri, yüzü ve giysisi temsilîdir; giysinin rengi dili gösterir.'),
 dict(b='Bugün kaç kişi konuşuyor?',m='Bilinmiyor. Nüfus sayımlarında ana dil sorusunun yayımlanan son sonucu 1965’e ait. Kentlere göçten önceki bu dağılım bugünü göstermez. Bugünkü sayı için bir tahmin yazmadık.',u=['https://kutuphane.tuik.gov.tr/pdf/0015257.pdf']),
 dict(b='Sayımların adlandırması',m='1965 sayımı Kürtçe ile Zazacayı, Çerkesçe ile Abazacayı ayrı yazdı. Süryanice, Azerice ve Hemşince için ise ayrı başlık yok; onları sayıyla değil, dilin bilinen yurduna göre yerleştirdik. Tatarca ve Kıptice (Romanca) en son 1945’te ayrı yazıldı. Zazaca 1965’te bazı illerde yok denecek kadar az görünüyor (Tunceli’de 7 kişi); öyle illerde 1950 sayımına baktık. Sayılar sayım memuruna söylenen dile dayanır; bir ölçüm değildir ve etnik köken sayısı olarak okunamaz. Bazı illerde komşu sayımlar birbirini tutmaz.',u=['https://kutuphane.tuik.gov.tr/pdf/0015257.pdf','https://kutuphane.tuik.gov.tr/pdf/0014844.pdf']),
 dict(b='Sesler kimin?',m='Hepsi gerçek insanların kaydı ve hepsinin lisansı açık. Konuşanların çoğu Türkiye’den değil: Arapça kayıtlar Suriye ve Filistin ağzında, Rumca kayıtlar Yunanistan ölçünlüsünde, Tatarca kayıt Kazan ağzında. Nereli olduğu bilinen her konuşanı kartında yazdık. Kendi yörenizin selamını kaydedip açık lisansla Lingua Libre’ye yüklerseniz bu harita da kullanabilir.',u=['https://lingualibre.org/']),
 dict(b='Sesi bulunmayan diller',m='Lazca, Romanca, Hemşince ve Pomakça için hem gerçek hem kullanımı serbest hem de selam olduğundan emin olduğumuz bir kayıt bulamadık. Yerlerine yapay ses ya da başka bir dilin sesini koymadık. Bu dillerin insanları el sallar ama susar.'),
 dict(b='İl sınırları',m='Harita 1965’in 67 ilini gösteriyor. Sonradan kurulan 14 ili ararsanız, o yıllarda bağlı olduğu il açılır. Adana ve Kars gibi illerin sınırı da bu yüzden bugünkünden genişti.')]
KAY=[['1965 genel nüfus sayımı','https://kutuphane.tuik.gov.tr/pdf/0015257.pdf','DİE/TÜİK, Tablo 19, basılı s. 184-187. İllere göre ana dil.'],['1950 genel nüfus sayımı','https://kutuphane.tuik.gov.tr/pdf/0015094.pdf','DİE/TÜİK, basılı s. 142-145. Beş ilde Zazaca için.'],['1945 genel nüfus sayımı','https://kutuphane.tuik.gov.tr/pdf/0014844.pdf','DİE/TÜİK, basılı s. 138-145. Tatarca ve Kıptice için.'],['Wikimedia Commons','https://commons.wikimedia.org/','Lingua Libre ve Wikitongues kayıtları; her dosyanın kendi sayfası yukarıda.'],['Mozilla Common Voice 17','https://huggingface.co/datasets/fsicoli/common_voice_17_0','Zazaca, Abhazca, Gürcüce, Tatarca. CC0.'],['Mozilla Common Voice Scripted Speech 26','https://huggingface.co/datasets/Peacockery/common-voice-scripted-speech-26','Kabardeyce. CC0.'],['Zazaki Genc Speech','https://huggingface.co/datasets/stronganchor/zazaki-genc-speech','Bingöl’ün Genç ilçesinden Zazaca kayıtlar. CC0.'],['Una Fraza al Diya','https://huggingface.co/datasets/collectivat/una-fraza-al-diya','Osmanlı-Türk Sefarad Kültürü Araştırma Merkezi ve Collectivat. CC BY 4.0.'],['Wikitongues arşivi','https://archive.org/details/wikitongues-arh','Turoyo kaydı. CC BY-SA 4.0.'],['Omniglot','https://www.omniglot.com/language/phrases/','Selamların yazımı ve anlamı.'],['Vikisözlük','https://en.wiktionary.org/','Selamların yazımı ve anlamı; Kurmancî için Kürtçe Vikisözlük.']]
V={'notlar':NOT,'kaynak':KAY,'esik':ESIK,'dil':DL,'kisi':P,'yeni':yeni}
(C/'veri.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')));(C/'iller.json').write_text((K/'kaynak/ana-dil/iller65.json').read_text())
print('1950den',ESKI);print('dil',len(DL),'sesli',sum(1 for d in DL if d.get('ses')),'kayıt',ses,'insan',len(P),'il',len(G),'en kalabalık',max((sum(1 for p in P if p[1]==k),ILS[k]['n']) for k in G),'veri',(C/'veri.json').stat().st_size//1024,'KB')
