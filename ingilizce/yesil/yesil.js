import{$,$$,harita,al,say,yuz,kacis,arama,cubuklar,cizgi,tablo,notlar,secenek,zaman,AZ}from'../ortak/harita.js';
import{yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),Y=D.yil,SON=Y.length-1,[KX,KY,KW,KH]=D.kutu,HB=8;let kip='yer',don=SON,il=null;
const TUR=[{a:'Buildings, roads, industry',c:'#cf1f17'},{a:'Dams, lakes, ponds',c:'#0b4fc4'},{a:'Mines, quarries, bare ground',c:'#1b1108'}];
const AY=['January','February','March','April','May','June','July','August','September','October','November','December'],ay=t=>AY[+t.slice(5,7)-1]+' '+t.slice(0,4);
const topla=(L,d=SON)=>{let t=0;for(let i=0;i<d;i++)t+=L[i];return t};
const kay=(k,d=SON)=>D.iller[k].t.reduce((a,L)=>a+topla(L,d),0),oran=(k,d=SON)=>kay(k,d)/D.iller[k].y*100,IK=Object.keys(D.iller).map(Number);
const TT=TUR.map((_,s)=>Array.from({length:SON},(_,i)=>IK.reduce((a,k)=>a+D.iller[k].t[s][i],0))),TOP=(d=SON)=>TT.reduce((a,L)=>a+topla(L,d),0),YES=IK.reduce((a,k)=>a+D.iller[k].y,0),ZES=IK.reduce((a,k)=>a+D.iller[k].z,0);
const km=v=>say(v,v&&v<10?1:0)+' km²',futbol=v=>say(Math.round(v/.00714/1000)*1000);
// il il: 1985 yeşilinin yüzdesi
const E1=[.25,.5,1,2,4],R1=['#eef0d8','#f6dcae','#f2b27c','#e57f55','#c93f30','#84130f'],kat=v=>{let i=0;while(i<E1.length&&v>=E1[i])i++;return i};
const zemin=new Image();zemin.src='zemin.webp';await zemin.decode().catch(()=>{});
// yakınlaşınca ilin ayrıntılı kaybı: her piksel tür*10+dönem
const AYR={};let ayrV=0;
const ayrinti=k=>{if(AYR[k])return AYR[k];const o=AYR[k]={hazir:false,v:-1};const g=new Image();g.onload=()=>{const w=g.naturalWidth,h=g.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(g,0,0);const q=x.getImageData(0,0,w,h);o.p=new Uint8Array(w*h);for(let i=0;i<w*h;i++)o.p[i]=q.data[i*4];o.c=c;o.x=x;o.q=q;o.hazir=true;H.kirlet()};g.src=`il/${k}.png`;return o};
const RG=TUR.map(t=>[1,3,5].map(i=>parseInt(t.c.slice(i,i+2),16)));
const boya=o=>{if(o.v===don)return;o.v=don;const d=o.q.data,p=o.p;for(let i=0;i<p.length;i++){const v=p[i],t=v/10|0,e=v%10,j=i*4;if(v&&e<=don){const r=RG[t-1];d[j]=r[0];d[j+1]=r[1];d[j+2]=r[2];d[j+3]=255}else d[j+3]=0}o.x.putImageData(o.q,0,0)};
const uzak=()=>H.g.s<3.2;
const H=await harita({el:$('#h'),ad:'Map of vanished green. Use the search on the left to pick a province.',pay:()=>({s:26,g:60,u:30,a:110}),etiketEsik:innerWidth<861?40:52,ilCok:12,enCok:26,etiketSira:i=>innerWidth<861?0:kay(i.k),
  renk:{deniz:'#b7ced5',komsu:'#d9dfcf',kara:'#e6e6c8',sinir:'#17220f66',ilce:'#17220f2e',kabartma:.42,yazi:'#17220f',hale:'#f6f9efd8',vurgu:'#17220f'},
  ilRengi:i=>kip==='il'?R1[kat(oran(i.k,don))]:null,
  altCiz(c,H){if(kip==='il')return;c.save();const m=new Path2D();for(const i of H.iller)m.addPath(i.p);c.clip(m);if(kip==='yes')c.globalAlpha=.22;c.drawImage(zemin,KX,KY,KW,KH);c.restore()},
  ciz(c,H){H.dunyaKur();if(kip==='yes'){c.fillStyle='#0a6b2c';for(let i=0;i<D.yeseren.length;i+=3){const r=HB*.62*Math.max(1,Math.min(1.3,.95/H.g.s**.35))*Math.sqrt(D.yeseren[i+2]/100),x=KX+D.yeseren[i]*HB+HB/2,y=KY+D.yeseren[i+1]*HB+HB/2;c.globalAlpha=1;c.fillRect(x-r,y-r,r*2,r*2)}c.globalAlpha=1;return}
    if(kip!=='yer')return;
    if(uzak()){const h=D.hucre,b=Math.max(1,Math.min(1.3,.95/H.g.s**.35));for(let i=0;i<h.length;i+=5){if(h[i+3]>don)continue;const r=Math.max(.5/H.g.s,HB*.66*b*Math.sqrt(h[i+4]/100)),x=KX+h[i]*HB+HB/2,y=KY+h[i+1]*HB+HB/2;c.fillStyle=TUR[h[i+2]-1].c;c.fillRect(x-r,y-r,r*2,r*2)}}
    else{c.imageSmoothingEnabled=false;for(const i of H.iller){if(!H.gorunur(i.kutu))continue;const o=ayrinti(i.k);if(!o.hazir)continue;boya(o);const d=D.iller[i.k].d;c.drawImage(o.c,d[0],d[1],d[2],d[3])}c.imageSmoothingEnabled=true}
    if(il){const q=D.iller[il].k,b=10.7,[x,y]=H.ekran(q.x-b,q.y-b),[x2,y2]=H.ekran(q.x+b,q.y+b);H.ekranKur();if(x2-x>16){c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(x,y,x2-x,y2-y);c.strokeStyle='#17220f';c.lineWidth=1.6;c.strokeRect(x,y,x2-x,y2-y)}}},
  ipucu:q=>q.il?`<b>${H.il[q.il].n}</b><span>${kip==='yes'?km(D.iller[q.il].z)+' turned green':don?`${km(kay(q.il,don))} of green lost by ${Y[don]}`:'1985: starting point'}</span>`:'',
  tikla:q=>{if(q?.il)ilAc(q.il);else ozet()}});
// önce ve sonra: sürüklenen perde
const kiyas=(k,b='')=>{const q=D.iller[k].k,ad=yer(k);return`<figure class="ks" style="--p:50%"><img src="kare/${k}b.jpg" loading="lazy" width="440" height="440" alt="${kacis(ad)}, ${ay(q.t[1])} satellite image"><img class="ust" src="kare/${k}a.jpg" loading="lazy" width="440" height="440" alt="${kacis(ad)}, ${ay(q.t[0])} satellite image"><i></i><b class="sol">${q.t[0].slice(0,4)}</b><b class="sag">${q.t[1].slice(0,4)}</b><input type="range" min="0" max="100" value="50" aria-label="${kacis(ad)}: older image on the left, newer on the right"></figure>`};
const perde=kok=>$$('.ks input',kok).forEach(r=>r.oninput=()=>r.parentElement.style.setProperty('--p',r.value+'%'));
const yer=k=>{const i=D.iller[k].k.ilce;return i==='merkez'?`${H.il[k].n} city center`:`${i}, ${H.il[k].n}`};
const olay=q=>q.b?`Flooded by the ${q.b} Dam`:q.g===1?'Now under water':q.g===0?'Built over':'Turned into a mine, quarry or bare ground';
const turler=(f)=>cubuklar(TUR.map((t,s)=>({a:t.a,v:f(s),c:t.c})),{yaz:km});
const seri=f=>Y.map((y,i)=>[y,f(i)]);
const bagla=()=>{const x=$('#a .kapa');if(x)x.onclick=()=>{ozet();H.basa()};$$('#a .cubuk button').forEach(b=>b.onclick=()=>ilAc(+b.dataset.v,1));const g=$('#a .git');if(g)g.onclick=()=>{const q=D.iller[il].k;if(kip!=='yer')kipSec('yer');H.noktaGit(q.x,q.y,14);if(innerWidth<861)yukari()};perde($('#a'))};
function yaz(h,ust){const A=$('#a'),t=A.scrollTop;A.innerHTML=h;A.scrollTop=ust?0:t;bagla()}
const sirala=f=>IK.map(k=>({id:k,a:H.il[k].n,v:f(k)})).sort((a,b)=>b.v-a.v);
function ozet(e){il=null;H.secili=null;H.kirlet();history.replaceState(null,'',location.pathname+location.search);
  if(kip==='yes')return yaz(`<p class="buyuk">${say(ZES)} <small>km²</small></p><p>Land that was bare or sparsely covered in 1985 and 1990 and has looked green in every period since 2015: irrigated plains, planted trees and trees that grew on their own.</p><p class="uyari">This does not make up for the loss: an irrigated field in Harran does not replace a forest lost in İstanbul.</p><h3>Provinces that greened the most</h3>${cubuklar(sirala(k=>D.iller[k].z).slice(0,12).map(x=>({...x,c:'#0a6b2c'})),{tik:true,yaz:km})}`,e!==0);
  if(!don)return yaz(`<p class="buyuk">1985</p><p>Where the map starts. In those years ${say(Math.round(YES/1000)*1000)} km² looked green in the growing season: forest, meadow, orchard and cropland. Darker green means denser.</p><p class="uyari">Move the year forward and the places lost since then appear one by one.</p>`,e!==0);
  yaz(`<p class="buyuk">${say(TOP(don))} <small>km²</small></p><p>At least this much green land disappeared between 1985 and ${Y[don]}. Buildings, water or bare ground stand there today.${don===SON?` About ${futbol(TOP())} football pitches.`:''}</p><h3>What replaced the green?</h3>${turler(s=>topla(TT[s],don))}<h3>${kip==='il'?'Provinces that lost the largest share':'Provinces that lost the most'}</h3>${cubuklar(sirala(k=>kip==='il'?oran(k,don):kay(k,don)).slice(0,12),{tik:true,yaz:kip==='il'?v=>yuz(v):km})}`,e!==0)}
function ilAc(k,git,e){k=+k;il=k;H.secili=k;H.kirlet();history.replaceState(null,'','#il='+k);const r=D.iller[k],q=r.k,ad=H.il[k].n,v=kay(k,don||SON),s=sirala(kay).findIndex(x=>x.id===k)+1;
  yaz(`<div class="bas"><h2>${ad}</h2><button class="kapa" aria-label="Close">×</button></div><p class="buyuk">${say(v,v<10?1:0)} <small>km²</small></p><p>At least this much green land disappeared between 1985 and ${Y[don||SON]}: ${yuz(oran(k,don||SON))} of what was green in 1985.${!don||don===SON?` Rank ${s} of 81 provinces.`:''}</p>
  <h3>Biggest change: ${kacis(q.ilce==='merkez'?'the city center':q.ilce)}</h3>${kiyas(k)}<p class="kap">${olay(q)}. Left: ${ay(q.t[0])}. Right: ${ay(q.t[1])}. The square is about 10 kilometers wide. <button type="button" class="bag git">Show on the map</button></p>
  <h3>What replaced it?</h3>${turler(s=>topla(r.t[s],don||SON))}<h3>Lost over time, km²</h3>${cizgi(seri(i=>Math.round(kay(k,i)*10)/10),{ad:'Green land lost',yaz:x=>say(x,x&&x<10?1:0),h:150})}
  <dl class="kv"><dt>Tree cover loss, 2001–2025</dt><dd>${km(r.a)}</dd><dt>Land that greened</dt><dd>${km(r.z)}</dd></dl><p class="kay">Tree cover loss is a separate measurement (University of Maryland): it also counts forest that was cut or burned and later grew back.</p>`,e!==0);if(git)H.ilGit(k)}
const tazele=()=>{H.kirlet();leg();if(il)ilAc(il,0,0);else ozet(0)};
const leg=()=>{$('#z').hidden=kip==='yes';$('#leg').innerHTML=kip==='il'?'<span>Share of 1985 green that was lost</span>'+R1.map((c,i)=>`<span><i style="background:${c}"></i>${i===0?'Under '+yuz(E1[0],2):i===E1.length?yuz(E1[i-1],0)+' or more':yuz(E1[i-1],E1[i-1]<1?2:0)+' – '+yuz(E1[i],E1[i]<1?2:0)}</span>`).join(''):kip==='yes'?'<span><i style="background:#0a6b2c"></i>Bare in 1985, green now</span>':TUR.map(t=>`<span><i style="background:${t.c}"></i>${t.a}</span>`).join('')};
const Z=zaman($('#z'),{bas:0,son:SON,deger:SON,hiz:620,yaz:v=>Y[v],isaret:innerWidth>700?[0,2,4,6,8]:[0,3,5,8],degis:v=>{don=v;tazele()}});
function kipSec(k){kip=k;if(k==='yes')Z.dur();$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));tazele()}
secenek($('#kip'),kipSec);
arama($('#ara'),{yer:'Search a province',ad:'Search a province',liste:()=>H.iller.map(i=>({a:i.n,b:km(kay(i.k)),v:i.k})),sec:v=>ilAc(v,1)});
// aynı yer, kırk yıl arayla
const SEC=[34,1,16,57,49,38,7,41,15,33,26,43];
$('#onAlt').textContent='Drag the line in each picture: the 1980s on the left, today on the right. Every province has one on its own card.';
$('#on').innerHTML=SEC.map(k=>`<div>${kiyas(k)}<p class="kap"><b>${kacis(yer(k))}</b>${olay(D.iller[k].k)}. <button type="button" class="bag" data-il="${k}">Open the province</button></p></div>`).join('');perde($('#on'));
$('#on').addEventListener('click',e=>{const b=e.target.closest('[data-il]');if(b){ilAc(b.dataset.il,1);yukari()}});
// dönem dönem
{const T=Array.from({length:SON},(_,i)=>TT.reduce((a,L)=>a+L[i],0)),en=Math.max(...T.map((v,i)=>v/(Y[i+1]-Y[i])));
 $('#neAlt').textContent=`About ${say(topla(TT[0])/TOP()*100)}% of the lost green went to construction, ${say(topla(TT[1])/TOP()*100)}% to water and ${say(topla(TT[2])/TOP()*100)}% to mines, quarries and bare ground. The columns show the average loss per year in each period, in km².`;
 $('#ne').innerHTML=`<div class="anah">${TUR.map(t=>`<span><i style="background:${t.c}"></i>${t.a}</span>`).join('')}</div><div class="yg">${T.map((v,i)=>{const n=Y[i+1]-Y[i];return`<div><b>${say(v/n)}</b><u role="img" aria-label="${Y[i]}–${Y[i+1]}: ${say(v/n)} km² a year">${[2,1,0].map(s=>`<i style="height:${TT[s][i]/n/en*88}%;background:${TUR[s].c}" title="${TUR[s].a}: ${say(TT[s][i]/n)} km² a year"></i>`).join('')}</u><small>${Y[i]}–${Y[i+1]}</small></div>`}).join('')}</div>`}
$('#yeAlt').textContent=`In the satellite record Turkey as a whole is greener than in 1985. ${say(ZES)} km² turned green and stayed that way.`;
$('#ye').innerHTML=`<div class="iki"><div><h3>Provinces that greened the most</h3>${cubuklar(sirala(k=>D.iller[k].z).slice(0,8).map(x=>({...x,c:'#0a6b2c'})),{yaz:km})}</div><div>${D.yeseren_not.map(p=>`<p style="margin-bottom:12px">${kacis(p)}</p>`).join('')}</div></div>`;
$('#tAlt').textContent='Tap a province to open it on the map. Loss is from 1985 to 2026; share is the percentage of land that was green in 1985.';
tablo($('#t'),{sutun:[{b:'Province',v:k=>H.il[k].n},{b:'Lost, km²',v:k=>kay(k),y:k=>say(kay(k),1),sayi:1},{b:'Share',v:k=>oran(k),y:k=>yuz(oran(k)),sayi:1},...['Built over','Water','Mines, bare'].map((b,s)=>({b,v:k=>topla(D.iller[k].t[s]),y:k=>say(topla(D.iller[k].t[s]),1),sayi:1})),{b:'Greened',v:k=>D.iller[k].z,y:k=>say(D.iller[k].z),sayi:1}],veri:()=>IK,sira:1,yon:-1,ilk:15,tikla:k=>{ilAc(k,1);yukari()}});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>: ${kacis(k[2])}</li>`).join('')+'<li>Relief: Mapzen/AWS Terrain Tiles. Province boundaries: geoBoundaries (CC BY 4.0).</li>';
$('.yuk')?.remove();leg();const m=/^#il=(\d+)/.exec(location.hash);ozet();if(m&&H.il[m[1]])ilAc(m[1],1);else if(!AZ)setTimeout(()=>{if(kip==='yer'&&!il&&don===SON&&!document.hidden)Z.oyna()},900);H.ilceYukle();
window.NH={ilAc,ozet,H,kip:kipSec,Z,D};
