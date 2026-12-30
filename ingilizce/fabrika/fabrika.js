import{$,al,say,cubuklar,cizgi,kacis,zaman,kaynakBagi,tablo}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json'),ILK=1925,SON=2026,YI=Object.fromEntries(D.yil);let yil=SON,S0=null;
const GR={dokuma:'Textiles, leather, clothing',seker:'Sugar',gida:'Meat, milk, feed, food',tutun:'Tobacco, alcohol, salt',kagit:'Paper, timber',cimento:'Cement',maden:'Mining, metal, chemicals',makine:'Machinery, tires, electronics',liman:'Ports',elektrik:'Electricity, gas'};
const T=Object.fromEntries(Object.entries(GR).map(([k,a])=>[k,{a,c:'transparent'}]));
const DR={acik:['State-owned, operating','#ffb000'],bilinmez:['State-owned, opening year unknown','#ffb000'],satildi:['Sold','#ffffff'],devir:['Operating rights transferred','#8fdcf2'],kapandi:['Closed','#161c20'],kamu:['Moved to another public body','#e9c98f']};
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
  if(S.grup){return`<p class="buyuk">${say(L.length)}</p><p>${L.length===1?'facility':'facilities'} in ${GR[S.grup].toLowerCase()}${yil<SON?`, in ${yil}`:''}.</p>${dagil(L)}<h3>Facilities</h3>${S.liste(L.slice().sort((a,b)=>b.sy-a.sy||p$(a,b)),14)}`}
  if(yil<SON){const A=L.filter(p=>p.k===yil),G=L.filter(p=>p.sy===yil).sort(p$);return`<p class="buyuk">${yil}</p>${YI[yil]!=null?`<p>Privatization total this year: $${say(Math.round(YI[yil]))} million.</p>`:yil<1986?'<p>Privatization began in 1986.</p>':''}${dagil(L)}${A.length?`<h3>Opened this year</h3>${S.liste(A)}`:''}${G.length?`<h3>${G.length} ${G.length===1?'facility':'facilities'} sold or closed this year</h3>${S.liste(G,20)}`:''}`}
  return`<p class="buyuk">${say(L.length)}</p><p>factories, mines, ports and power plants. All were state-owned.</p>${dagil(L)}<h3>Something else is there today</h3>${S.liste(L.filter(p=>p.bu&&p.bu!=='Still producing').sort((a,b)=>a.k-b.k),8)}<h3>Latest transfers</h3>${S.liste(L.filter(p=>p.sy>=2018).sort((a,b)=>b.sy-a.sy||p$(a,b)),6)}`};
const kart=p=>`<p class="ne ${p.d}">${p.da}, ${p.tarih}</p>${kv([['Business',p.ur],['Institution',p.kr],['Founded',p.k],['Stake sold',p.pay],[p.d==='devir'?'Operator':p.d==='kamu'?'New owner':'Buyer',p.kime],['Price',p.para],['Employees',p.cal],['Today',p.bu]])}<p class="metin">${kacis(p.metin)}</p>${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}`;
const ilKart=(k,L)=>L.length?dagil(L):'';
const S=await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy:p=>{const h=hal(p);if(h==='bilinmez')return 4;return(S0&&S0.H.g.s<2.4?innerWidth<700?.85:1.15:1)*(p.usd?Math.max(5.2,Math.min(13,1.2+(Math.log10(p.usd)-4)*2.35)):5.6)},yay:17,adEsik:5,adet:'facilities',yer:'Search factory, company, product, province',ozet,kart,ilKart,suz:p=>!p.k||p.k<=yil,
  acarken:p=>{if(p.k>yil)Z?.kur(SON)},
  harita:{ad:'Map of privatized and closed state enterprises. Use the search on the left to choose a facility.',renk:{deniz:'#2f3a41',komsu:'#3d4a52',kara:'#4c5a63',sinir:'#ffffff59',ilce:'#ffffff1a',kabartma:.3,yazi:'#ffffff',hale:'#2f3a41e6',vurgu:'#ffb000'}},
  tablo:()=>({sutun:[{b:'Name',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Place',v:p=>p.alt,y:p=>kacis(p.alt)},{b:'Founded',v:p=>p.k??null,y:p=>p.k??'–',sayi:1},{b:'Outcome',v:p=>p.da,y:p=>p.da},{b:'Year',v:p=>p.sy,sayi:1},{b:'Price ($ thousand)',v:p=>p.usd??null,y:p=>p.usd?say(Math.round(p.usd/1000)):'–',sayi:1},{b:'Buyer',v:p=>p.kime||'',y:p=>p.kime?kacis(p.kime):'–'}],sira:5,yon:-1,ilk:15})});
var Z=zaman($('#z'),{bas:ILK,son:SON,hiz:240,isaret:innerWidth>700?[1925,1938,1950,1970,1986,2000,2026]:[1925,1955,1986,2026],degis:y=>{yil=y;if(S.sec)S.hazirla();else if(S.il)S.ilAc(S.il);else S.ozet()}});
const im=(h,p={})=>`<canvas width="48" height="44" data-h="${h}"></canvas>`;
$('#leg').innerHTML=['acik','satildi','devir','kapandi'].map(h=>`<span>${im(h)}${{acik:'State-owned',satildi:'Sold',devir:'Operating rights transferred',kapandi:'Closed'}[h]}</span>`).join('');
for(const e of document.querySelectorAll('#leg canvas')){const c=e.getContext('2d');c.scale(2,2);const h=e.dataset.h,q=yil;yil=h==='acik'?1:SON+1;simge(c,10,13.5,7.5,{k:1,sy:SON,d:h});yil=q}
$('#ge').innerHTML=`<div class="uc"><div>${cizgi(D.yil,{ad:'Privatization total, $ million',w:760,h:260})}</div><div class="yz"><p>A total of $73.5 billion from 1986 to the end of 2025.</p><p>The highest year was 2013: $${say(YI[2013])} million. Every year from 2004 to 2016 saw sales of more than a billion dollars.</p>${kaynakBagi(D.yilU)}</div></div>`;
tablo($('#pa'),{sutun:[{b:'What was sold?',v:p=>p.ad,y:p=>kacis(p.ad)+(p.ne?` <span class="alt1">${kacis(p.ne)}</span>`:'')},{b:'Buyer',v:p=>p.kime||'',y:p=>p.kime?kacis(p.kime):'–'},{b:'Year',v:p=>p.y,sayi:1},{b:'Price',v:p=>p.usd,y:p=>p.para,sayi:1}],veri:()=>D.buyuk,sira:3,yon:-1,ilk:12});
$('#paAlt').textContent='Companies not tied to a single place are also listed here. Prices are in US dollars.';
$('#tAlt').textContent=`${say(D.noktalar.length)} facilities. Click a row to open it on the map.`;
