import{$,$$,al,say,yuz,cubuklar,cizgi,kacis,zaman,tablo,secenek,kaynakBagi,rasgele,icinde}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),YIL=D.yil,SON=YIL.length-1;let t=SON,kip='alan',NOK=[];
const TUR={sofralik:{a:'Table',c:'#ff6f91'},kurutmalik:{a:'Drying',c:'#ffc247'},saraplik:{a:'Wine',c:'#b98bff'}},TK=Object.keys(TUR);
const REN={beyaz:{a:'White, green',c:'#d9ec6a'},siyah:{a:'Black, purple',c:'#8f6bff'},kirmizi:{a:'Red, pink',c:'#ff6f91'},belirsiz:{a:'Color not stated',c:'#9fb3a4'}};
const BIR=500,CES={};for(const c of D.noktalar)for(const k of c.iller||[c.il])(CES[k]||=[]).push(c);
const v=(k,i=t)=>D.il[k]?.[i],deg=(k,i=t)=>{const r=v(k,i);return r?kip==='alan'||kip==='cesit'?r[0]:r[2+TK.indexOf(kip)]:0};
const ulke=(i=t)=>{const s=Array(8).fill(0);for(const k in D.il){const r=v(k,i);if(r)r.forEach((q,j)=>s[j]+=q)}return s};
// İlçe başına, türe göre sabit sıralı noktalar; yıl değişince ilk n tanesi çizilir
function serp(G){const R=rasgele(11);NOK=D.ilce.map(([ix,,dz])=>{const f=G[ix],[a,b,c,d]=f.kutu;return[0,1,2].map(j=>{const n=Math.ceil(Math.max(...dz.map(q=>q[j]))/BIR),P=[];let e=0;while(P.length<n*2&&e++<n*60+200){const x=a+R()*(c-a),y=b+R()*(d-b);if(icinde(f,x,y))P.push(x,y)}return P})})}
const ciz=(c,H)=>{if(kip==='cesit'||!NOK.length)return;H.dunyaKur();const s=H.g.s,r=Math.max(1.25,Math.min(3.4,.75+s*1.25))/s;
  TK.forEach((k,j)=>{if(kip!=='alan'&&kip!==k)return;c.fillStyle=TUR[k].c;c.beginPath();D.ilce.forEach((q,i)=>{const n=Math.round(q[2][t][j]/BIR),P=NOK[i][j];for(let m=0;m<n&&m*2<P.length;m++){const x=P[m*2],y=P[m*2+1];c.moveTo(x+r,y);c.arc(x,y,r,0,7)}});c.fill()})};
const da=n=>say(n)+' decares';
const pay=r=>`<h3>What is it grown for?</h3>${cubuklar(TK.map((k,j)=>({a:TUR[k].a,v:r[2+j],c:TUR[k].c})).filter(x=>x.v),{yaz:da})}`;
const abc=L=>L.slice().sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
const ozet=(G,Q)=>{
  if(kip==='cesit')return`<p class="buyuk">${say(G.length)}</p><p>${Q.grup?`grapes: ${REN[Q.grup].a.toLowerCase()}.`:'local grapes. Tap a grape for its details.'}</p><h3>Provinces with the most grape entries</h3>${cubuklar(Object.entries(Q.SAY).map(([k,n])=>({id:k,a:Q.H.il[k].n,v:n})).sort((a,b)=>b.v-a.v).slice(0,8),{tik:true})}<h3>Grapes</h3>${Q.liste(abc(G))}`;
  const u=ulke(),i0=ulke(0),j=2+TK.indexOf(kip),n=kip==='alan'?u[0]:u[j],e=kip==='alan'?i0[0]:i0[j],L=Object.keys(D.il).map(k=>({id:k,a:Q.H.il[k].n,v:deg(k)})).filter(x=>x.v).sort((a,b)=>b.v-a.v);
  return`<p class="buyuk">${say(n/1e6,2)} million</p><p>decares of ${kip==='alan'?'vineyard':{sofralik:'table',kurutmalik:'drying',saraplik:'wine'}[kip]+' grape vineyard'}, ${YIL[t]}. ${t?`${n<e?'Down':'Up'} ${yuz(Math.abs(n-e)/e*100,0)} since ${YIL[0]}.`:''}</p>${kip==='alan'?pay(u):''}<h3>Largest vineyards</h3>${cubuklar(L.slice(0,12),{tik:true,yaz:da})}`};
const S=await noktaHaritasi({D,noktalar:D.noktalar,grup:REN,adet:'grapes',yer:'Search a province or grape',yay:34,kenar:'#0f2417',boy:()=>6,suz:()=>kip==='cesit',gizli:()=>kip!=='cesit',acarken:()=>kipSec('cesit',1),ozet,
  kart:p=>`${kv([['Color',p.renk],['Use',p.kul],['Other names',p.diger],['Provinces where it grows',p.illerAd]])}<p class="metin">${kacis(p.metin||'')}</p>${p.ci?`<p class="uyari"><b>Geographical indication:</b> ${kacis(p.ci)}</p>`:''}`,
  ilKart:(k,L,Q)=>{if(kip==='cesit')return'';const r=v(k),c=abc(CES[k]||[]),ur=D.urun.filter(u=>u.il===k),uz=c.length?`<h3>${say(c.length)} local ${c.length===1?'grape':'grapes'}</h3>${Q.liste(c)}`:'';if(!r||!r[0])return`<p>The ${YIL[t]} statistics record no vineyard in this province.</p>${uz}`;
    return`<div class="ikili"><div><p class="buyuk">${say(r[0])}</p><p>decares of vineyard, ${YIL[t]}</p></div><div><p class="buyuk">${say(r[1])}</p><p>metric tons of grapes</p></div></div>${pay(r)}<h3>Vineyard area, decares</h3>${cizgi(YIL.map((y,i)=>[y,v(k,i)?.[0]??null]),{ad:'Vineyard area, decares'})}${uz}${ur.length?`<h3>Made from grapes</h3>${ur.map(u=>`<p style="margin-top:10px"><b>${kacis(u.ad)}.</b> ${kacis(u.metin)}</p>${kaynakBagi(u.u)}`).join('')}`:''}`},
  ipucu:(q,H)=>q.il&&kip!=='cesit'?`<b>${H.il[q.il].n}</b>${deg(q.il)?da(deg(q.il)):'No vineyard record'}`:'',
  harita:{ad:'Vineyard map. Use the search on the left to choose a province or grape.',ciz,etiketSira:i=>deg(i.k),renk:{deniz:'#091810',komsu:'#12291b',kara:'#1f4a2f',sinir:'#0b1e1299',ilce:'#0b1e1255',kabartma:.5,yazi:'#f1f8e8',hale:'#10281acc',vurgu:'#f1f8e8'}}});
const leg=()=>{$('#leg').hidden=$('#z').hidden=kip==='cesit';$('#leg').innerHTML=TK.filter(k=>kip==='alan'||kip===k).map(k=>`<span><i style="background:${TUR[k].c}"></i>${TUR[k].a}</span>`).join('')+`<span>Each dot: ${BIR} decares</span>`};
function kipSec(k,sus){if(kip===k)return;kip=k;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));leg();S.hazirla();if(!sus){if(S.il)S.ilAc(S.il);else S.ozet()}}
secenek($('#kip'),k=>kipSec(k));
zaman($('#z'),{bas:YIL[0],son:YIL[SON],hiz:600,isaret:[2004,2015,2025],degis:y=>{t=y-YIL[0];S.H.kirlet();if(S.il)S.ilAc(S.il);else S.ozet()}});leg();
S.H.ilceYukle().then(G=>{serp(G);S.H.kirlet()});
const a0=D.alan[0],aE=D.alan.reduce((a,b)=>b[1]>a[1]?b:a),aS=D.alan[D.alan.length-1];
$('#taAlt').textContent=`In ${a0[0]} there were ${say(a0[1]/1e6,1)} million decares of vineyard. The largest extent was in ${aE[0]}, ${say(aE[1]/1e6,1)} million decares. In ${aS[0]}, ${say(aS[1]/1e6,1)} million decares were left.`;
$('#ta').innerHTML=`<h3>Vineyard area, decares</h3>${cizgi(D.alan.filter(x=>x[0]!==1945),{w:900,h:240,ad:'Vineyard area, decares'})}<h3>Grape production, metric tons</h3>${cizgi(D.uretim,{w:900,h:240,ad:'Grape production, metric tons',renk:TUR.sofralik.c})}<p class="kay">The 1945 area figure was most likely misprinted in the source; it is not on the line.</p>`;
$('#ceAlt').textContent=`${say(D.noktalar.length)} local grapes from ${say(new Set(D.noktalar.flatMap(c=>c.iller||[c.il])).size)} provinces. Tap a name to open it on the map.`;
tablo($('#ce'),{sutun:[{b:'Grape',v:c=>c.ad,y:c=>kacis(c.ad)},{b:'Province',v:c=>S.H.il[c.il].n},{b:'Color',v:c=>REN[c.g].a,y:c=>c.g==='belirsiz'?'–':REN[c.g].a},{b:'Use',v:c=>c.kul||'',y:c=>kacis(c.kul||'–')}],veri:()=>D.noktalar,sira:0,yon:1,ilk:12,tikla:c=>S.ac(c,2)});
$('#tAlt').textContent=`Year ${YIL[SON]}, area in decares. Tap a province name to open it on the map.`;
const fark=k=>{const a=v(k,0)?.[0],b=v(k,SON)?.[0];return a&&b!=null?(b-a)/a*100:null};
tablo($('#t'),{sutun:[{b:'Province',v:k=>S.H.il[k].n},{b:'Vineyard area',v:k=>v(k,SON)?.[0],y:k=>say(v(k,SON)?.[0]),sayi:1},{b:'Production, t',v:k=>v(k,SON)?.[1],y:k=>say(v(k,SON)?.[1]),sayi:1},...TK.map((q,j)=>({b:TUR[q].a,v:k=>v(k,SON)?.[2+j],y:k=>say(v(k,SON)?.[2+j]),sayi:1})),{b:`Since ${YIL[0]}`,v:fark,y:k=>{const f=fark(k);return f==null?'–':(f<0?'−':'+')+yuz(Math.abs(f),0)},sayi:1}],veri:()=>Object.keys(D.il),sira:1,yon:-1,ilk:15,tikla:k=>{kipSec('alan',1);S.ilAc(+k,1);yukari()}});
