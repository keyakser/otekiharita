"""ham/katlar/ilce_veri.json + kaynak/ilce/veri.json (SEGE) -> kaynak/katlar/veri.json; ilçe sırası geo/ilceler.json ile aynı."""
from ortakveri import *
V=oku('katlar','ilce_veri.json');S=json.loads((K/'kaynak/ilce/veri.json').read_text())['ilce'];G=json.loads((K/'kaynak/ortak/geo/ilceler.json').read_text())
assert len(V)==len(S)==len(G)==973 and sorted(s[1] for s in S)==list(range(1,974))
L=[]
for v,s,g in zip(V,S,G):
    b=v['t25']-v['bil']
    L.append([s[0],g['k'],s[1],s[3],int(v['n']),round(100*v['uni']/b,3),round(100*v['okz']/b,1),round(100*v['c']/v['n'],1),round(100*v['y']/v['n'],1),v['o']])
N=[{'b':'Kat neyi gösteriyor?','m':'973 ilçe bir binanın katları gibi üst üste dizildi. Gelişmişlik düğmesinde kat, Sanayi ve Teknoloji Bakanlığının 2022 ilçe sıralamasının tersidir: 973. kat sıralamada birinci ilçe, 1. kat sonuncu ilçedir. Sıralama 56 göstergeden hesaplanır: nüfus, iş, eğitim, sağlık, para, internet ve yaşam.','u':['https://www.sanayi.gov.tr/assets/pdf/birimler/2022-ilce-sege.pdf']},
{'b':'Öteki iki düzen','m':'Üniversite düğmesinde katlar, 25 yaş ve üstünde yüksekokul, fakülte, yüksek lisans ya da doktora bitirenlerin payına göre dizilir; eğitimi bilinmeyenler hesaba katılmaz. Yaş düğmesinde ortanca yaşa göre dizilir: en üst katta en yaşlı ilçe vardır. İkisi de 2025 verisidir.'},
{'b':'Kat yüksekliği uzaklık değildir','m':'Sıra, iki ilçe arasında kaç ilçe olduğunu söyler; hayatın kaç kat farklı olduğunu söylemez. Ortalarda ilçeler birbirine çok yakındır, küçük bir fark onlarca kat edebilir. Bir ilçenin içindeki mahalleler de birbirinden farklıdır.'},
{'b':'Ortanca yaş yaklaşıktır','m':'TÜİK ilçe için ortanca yaşı ayrıca yayımlamıyor. Buradaki sayı, beşer yıllık yaş gruplarından hesaplandı; gerçeğinden birkaç ay sapabilir.'},
{'b':'Farklı yıllar','m':'Gelişmişlik sırası 2022’de yayımlandı ve daha eski göstergelere dayanıyor. Nüfus, yaş ve eğitim 2025 sonunun adres kaydından. 6 Şubat 2023 depremlerinin etkisi sıralamada yok, nüfusta var.'},
{'b':'Üniversite kentleri ve küçük ilçeler','m':'Yurt, kışla ya da cezaevi olan küçük ilçelerde yaş ve eğitim payları birden değişebilir. Sayı adreste kayıtlı kişileri gösterir.'}]
Q=[['Sanayi ve Teknoloji Bakanlığı, İlçelerin Sosyo-Ekonomik Gelişmişlik Sıralaması Araştırması 2022','https://www.sanayi.gov.tr/assets/pdf/birimler/2022-ilce-sege.pdf','973 ilçenin sırası ve kademesi'],['TÜİK Merkezi Dağıtım Sistemi, Adrese Dayalı Nüfus Kayıt Sistemi','https://biruni.tuik.gov.tr/medas/?kn=95&locale=tr','973 ilçede yaş gruplarına göre nüfus, 2025'],['TÜİK Merkezi Dağıtım Sistemi, Ulusal Eğitim İstatistikleri','https://biruni.tuik.gov.tr/medas/?kn=130&locale=tr','973 ilçede 25 yaş üstü nüfusun bitirdiği eğitim düzeyi, 2025'],['İlçe sınırları: geoBoundaries','https://www.geoboundaries.org/','CC BY 4.0']]
yaz('katlar',{'ilce':L,'notlar':notlar(N),'kaynaklar':Q})
if __name__=='__main__':
    ad=lambda i:f'{L[i][0]}/{IL[L[i][1]]}'
    for nm,f in(('sege',lambda r:-r[2]),('üni',lambda r:r[5]),('yaş',lambda r:r[9])):
        o=sorted(range(973),key=lambda i:f(L[i]));kat={i:j+1 for j,i in enumerate(o)}
        print(nm,'üst',[(ad(i),L[i][5],L[i][9],L[i][6]) for i in o[-4:]],'alt',[(ad(i),L[i][5],L[i][9],L[i][6]) for i in o[:4]])
        A=[]
        for k in IL:
            I=[i for i in range(973) if L[i][1]==k];a=min(I,key=kat.get);b=max(I,key=kat.get);A.append((kat[b]-kat[a],IL[k],L[a][0],kat[a],L[b][0],kat[b],len(I)))
        A.sort(reverse=True);print(A[:6]);print(A[-4:])
    z=max(L,key=lambda r:r[6]);print('okumaz en çok',z)
