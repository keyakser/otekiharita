import{$,al,say,cubuklar,cizgi,kacis,zaman,kaynakBagi,tablo}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json'),ILK=1925,SON=2026,YI=Object.fromEntries(D.yil);let yil=SON,S0=null;
const GR={dokuma:'Dokuma, deri, giyim',seker:'Şeker',gida:'Et, süt, yem, gıda',tutun:'Tütün, içki, tuz',kagit:'Kâğıt, kereste',cimento:'Çimento',maden:'Maden, metal, kimya',makine:'Makine, lastik, elektronik',liman:'Liman',elektrik:'Elektrik, gaz'};
const T=Object.fromEntries(Object.entries(GR).map(([k,a])=>[k,{a,c:'transparent'}]));
const DR={acik:['Kamunun, çalışıyor','#ffb000'],bilinmez:['Kamunun, açılış yılı bilinmiyor','#ffb000'],satildi:['Satıldı','#ffffff'],devir:['İşletme hakkı devredildi','#8fdcf2'],kapandi:['Kapatıldı','#161c20'],kamu:['Başka bir kuruma geçti','#e9c98f']};
const hal=p=>yil>=p.sy?p.d:p.k?'acik':'bilinmez';
const fab=(c,x,y,k)=>{c.beginPath();c.moveTo(x-k,y+k*.8);c.lineTo(x-k,y-k*.05);c.lineTo(x-k*.42,y-k*.5);c.lineTo(x-k*.42,y-k*.05);c.lineTo(x+k*.16,y-k*.5);c.lineTo(x+k*.16,y-k*.05);c.lineTo(x+k*.42,y-k*.25);c.lineTo(x+k*.42,y-k*1.05);c.lineTo(x+k*.82,y-k*1.05);c.lineTo(x+k*.82,y+k*.8);c.closePath()};
// Fabrika: testere çatı ve baca. Kamudayken sarı ve dumanlı, satılınca beyaz, kapanınca içi kara ve çarpılı.
const simge=(c,x,y,r,p,s)=>{const h=hal(p);c.lineJoin='round';c.lineCap='round';
  if(h==='bilinmez'&&!s){c.beginPath();c.rect(x-2.6,y-2.6,5.2,5.2);c.strokeStyle='#ffb000b0';c.lineWidth=1.3;c.stroke();return}
  const k=r;fab(c,x,y,k);c.fillStyle=DR[h][1];c.fill();c.lineWidth=1.3;c.strokeStyle=h==='kapandi'?'#ffffffd9':'#1d262c';c.stroke();
  if(h==='acik'){c.beginPath();c.arc(x+k*.72,y-k*1.5,k*.24,0,7);c.arc(x+k*1.15,y-k*1.85,k*.32,0,7);c.fillStyle='#ffffffb8';c.fill()}
  if(h==='kapandi'){c.beginPath();c.moveTo(x-k*.4,y+k*.12);c.lineTo(x+k*.3,y+k*.6);c.moveTo(x+k*.3,y+k*.12);c.lineTo(x-k*.4,y+k*.6);c.strokeStyle='#ffffff';c.lineWidth=1.2;c.stroke()}
  if(yil<SON&&yil===p.sy){c.beginPath();c.arc(x,y,k*1.75,0,7);c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke()}};
const sayi=L=>{const s={};for(const p of L){const h=hal(p);s[h]=(s[h]||0)+1}return s};
const dagil=L=>{const s=sayi(L);return cubuklar(['acik','bilinmez','satildi','devir','kapandi','kamu'].filter(k=>s[k]).map(k=>({a:DR[k][0],v:s[k]})))};
const ozet=(L,S)=>{S0=S;const p$=(a,b)=>(b.usd||0)-(a.usd||0);
  if(S.grup){return`<p class="buyuk">${say(L.length)}</p><p>${GR[S.grup].toLocaleLowerCase('tr')} tesisi${yil<SON?`, ${yil} yılında`:''}.</p>${dagil(L)}<h3>Tesisler</h3>${S.liste(L.slice().sort((a,b)=>b.sy-a.sy||p$(a,b)),14)}`}
  if(yil<SON){const A=L.filter(p=>p.k===yil),G=L.filter(p=>p.sy===yil).sort(p$);return`<p class="buyuk">${yil}</p>${YI[yil]!=null?`<p>Bu yıl özelleştirme tutarı ${say(Math.round(YI[yil]))} milyon dolar.</p>`:yil<1986?'<p>Özelleştirme 1986’da başladı.</p>':''}${dagil(L)}${A.length?`<h3>Bu yıl açılan</h3>${S.liste(A)}`:''}${G.length?`<h3>Bu yıl elden çıkan ya da kapanan ${G.length} tesis</h3>${S.liste(G,20)}`:''}`}
  return`<p class="buyuk">${say(L.length)}</p><p>fabrika, maden, liman ve santral. Hepsi kamunundu.</p>${dagil(L)}<h3>Bugün yerinde başka bir şey var</h3>${S.liste(L.filter(p=>p.bu&&p.bu!=='Üretim sürüyor').sort((a,b)=>a.k-b.k),8)}<h3>En yeni devirler</h3>${S.liste(L.filter(p=>p.sy>=2018).sort((a,b)=>b.sy-a.sy||p$(a,b)),6)}`};
const kart=p=>`<p class="ne ${p.d}">${p.da}, ${p.tarih}</p>${kv([['İşi',p.ur],['Kurum',p.kr],['Kuruluş',p.k],['Satılan pay',p.pay],[p.d==='devir'?'Alan':p.d==='kamu'?'Yeni sahibi':'Alıcı',p.kime],['Bedel',p.para],['Çalışan',p.cal],['Bugün',p.bu]])}<p class="metin">${kacis(p.metin)}</p>${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}`;
const ilKart=(k,L)=>L.length?dagil(L):'';
const S=await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy:p=>{const h=hal(p);if(h==='bilinmez')return 4;return(S0&&S0.H.g.s<2.4?innerWidth<700?.85:1.15:1)*(p.usd?Math.max(5.2,Math.min(13,1.2+(Math.log10(p.usd)-4)*2.35)):5.6)},yay:17,adEsik:5,adet:'tesis',yer:'Fabrika, şirket, ürün ya da il ara',ozet,kart,ilKart,suz:p=>!p.k||p.k<=yil,
  acarken:p=>{if(p.k>yil)Z?.kur(SON)},
  harita:{ad:'Özelleştirilen ve kapatılan kamu işletmeleri haritası. Tesis seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#2f3a41',komsu:'#3d4a52',kara:'#4c5a63',sinir:'#ffffff59',ilce:'#ffffff1a',kabartma:.3,yazi:'#ffffff',hale:'#2f3a41e6',vurgu:'#ffb000'}},
  tablo:()=>({sutun:[{b:'Ad',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Yer',v:p=>p.alt,y:p=>kacis(p.alt)},{b:'Kuruluş',v:p=>p.k??null,y:p=>p.k??'–',sayi:1},{b:'Sonuç',v:p=>p.da,y:p=>p.da},{b:'Yıl',v:p=>p.sy,sayi:1},{b:'Bedel (bin $)',v:p=>p.usd??null,y:p=>p.usd?say(Math.round(p.usd/1000)):'–',sayi:1},{b:'Alıcı',v:p=>p.kime||'',y:p=>p.kime?kacis(p.kime):'–'}],sira:5,yon:-1,ilk:15})});
var Z=zaman($('#z'),{bas:ILK,son:SON,hiz:240,isaret:innerWidth>700?[1925,1938,1950,1970,1986,2000,2026]:[1925,1955,1986,2026],degis:y=>{yil=y;if(S.sec)S.hazirla();else if(S.il)S.ilAc(S.il);else S.ozet()}});
const im=(h,p={})=>`<canvas width="48" height="44" data-h="${h}"></canvas>`;
$('#leg').innerHTML=['acik','satildi','devir','kapandi'].map(h=>`<span>${im(h)}${{acik:'Kamunun',satildi:'Satıldı',devir:'İşletmesi devredildi',kapandi:'Kapatıldı'}[h]}</span>`).join('');
for(const e of document.querySelectorAll('#leg canvas')){const c=e.getContext('2d');c.scale(2,2);const h=e.dataset.h,q=yil;yil=h==='acik'?1:SON+1;simge(c,10,13.5,7.5,{k:1,sy:SON,d:h});yil=q}
$('#ge').innerHTML=`<div class="uc"><div>${cizgi(D.yil,{ad:'Özelleştirme tutarı, milyon dolar',w:760,h:260})}</div><div class="yz"><p>1986’dan 2025 sonuna kadar toplam 73,5 milyar dolar.</p><p>En yüksek yıl 2013: ${say(YI[2013])} milyon dolar. 2004 ile 2016 arasında her yıl bir milyar doların üstünde satış yapıldı.</p>${kaynakBagi(D.yilU)}</div></div>`;
tablo($('#pa'),{sutun:[{b:'Ne satıldı?',v:p=>p.ad,y:p=>kacis(p.ad)+(p.ne?` <span class="alt1">${kacis(p.ne)}</span>`:'')},{b:'Alıcı',v:p=>p.kime||'',y:p=>p.kime?kacis(p.kime):'–'},{b:'Yıl',v:p=>p.y,sayi:1},{b:'Bedel',v:p=>p.usd,y:p=>p.para,sayi:1}],veri:()=>D.buyuk,sira:3,yon:-1,ilk:12});
$('#paAlt').textContent='Tek bir yere bağlı olmayan şirketler de bu listede. Bedel dolar.';
$('#tAlt').textContent=`${say(D.noktalar.length)} tesis. Satıra basınca haritada açılır.`;
