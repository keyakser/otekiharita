import{$,$$,harita,al,say,yuz,kacis,arama,cubuklar,cizgi,tablo,notlar,secenek,icinde,kisa}from'../ortak/harita.js';
import{yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),U=D.urun;let IC=null;
const KU={tahil:['Grains','#e8b51e'],bakla:['Beans, chickpeas, lentils','#a8743a'],sanayi:['Cotton, sugar beet, sunflower, tobacco','#7a68c9'],sebze:['Vegetables','#d8432f'],meyve:['Fruit','#d6498e'],turunc:['Citrus','#f5821f'],kabuklu:['Hazelnuts, pistachios, walnuts','#6d4224'],zeytin:['Olives','#74842a'],koku:['Tea, spices','#12876a'],yem:['Fodder crops','#93a867']};
const TIK='#eee7c6',BOS='#f3eed6';
const renk=u=>u==null?TIK:KU[U[u][1]][1],ad=u=>U[u][0],kucuk=s=>s.toLocaleLowerCase('en'),sira_=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
// il ve ilçe kayıtları: ürün no -> [dekar, ton, ton 2025]
const esle=L=>Object.fromEntries(L.map(q=>[q[0],q]));const IL={};for(const k in D.il)IL[k]=esle(D.il[k].u);
let ILC=null;const pay=(q,u)=>q&&U[u][3]?q[2]/U[u][3]*100:0;
const py=p=>p>=10?yuz(p,0):p>=.95?yuz(p,1):p>=.1?yuz(p,1):p>0?'under 0.1%':'none';
const da=n=>kisa(n)+' decares',tn=n=>n<10?say(n,1)+' metric tons':kisa(n)+' metric tons';
// sıra: ürün -> yer no'ları, en çoktan aza
const sirala=(K,u)=>Object.keys(K).filter(k=>K[k][u]?.[2]>0).sort((a,b)=>K[b][u][2]-K[a][u][2]),SI={},SC={};
const siraIl=u=>SI[u]||=sirala(IL,u),siraIlce=u=>ILC?SC[u]||=sirala(ILC,u):[];
let kip='one',duz='il',urun=null,il=null,ilce=null,enI=1,enC=1;
const ustu=q=>q==null?null:kip==='cok'?q[1]:q[0]; // [öne çıkan, en çok ekilen]
const ilK=k=>[D.il[k].o,D.il[k].c],icK=n=>[D.ilce[n][1],D.ilce[n][2]];
const on=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kar=(h,o)=>{const a=on(h),b=on(BOS);return`rgb(${a.map((v,i)=>Math.round(b[i]+(v-b[i])*o)).join()})`};
const dolgu=(q,enc)=>{const p=pay(q,urun);return p?kar(renk(urun),.12+.88*Math.sqrt(p/enc)):BOS};
const ilceli=H=>H.ilceler&&(duz==='ilce'||H.g.s>(H.secili||ilce!=null?1:1.5));
const H=await harita({el:$('#h'),ad:'Farming map. Use the search box on the left to choose a province, district or crop.',pay:()=>innerWidth>860?{s:30,g:60,u:30,a:120}:{s:8,g:8,u:14,a:150},ilceSinir:1.3,etiket:false,ilCok:7,
  renk:{deniz:'#a9d5e3',komsu:'#cfdcb4',kara:TIK,sinir:'#fffbe6d9',ilce:'#fffbe670',kabartma:.34,yazi:'#1d2b12',hale:'#fffdf0d9',vurgu:'#1d2b12'},
  ilRengi:i=>kip==='urun'?dolgu(IL[i.k][urun],enI):renk(ustu(ilK(i.k))),
  ilceRengi:(i,H)=>{if(!ilceli(H))return null;const n=i.no;if(kip==='urun')return ILC?dolgu(ILC[n][urun],enC):null;return renk(ustu(icK(n)))},
  ciz(c,H){if(ilce!=null&&H.ilceler){c.strokeStyle='#1d2b12';c.lineWidth=2.6/H.g.s;c.stroke(H.ilceler[ilce].p)}},
  isabet:(x,y,H)=>{if(!ilceli(H))return null;const i=H.ilceler.find(i=>x>=i.kutu[0]&&x<=i.kutu[2]&&y>=i.kutu[1]&&y<=i.kutu[3]&&icinde(i,x,y));return i?{ic:i.no,il:i.k,no:'c'+i.no}:null},
  ipucu:q=>{const c=q.ic!=null,b=c?`${D.ilce[q.ic][0]}, ${H.il[q.il].n}`:H.il[q.il].n,K=c?ILC?.[q.ic]:IL[q.il],u=kip==='urun'?urun:ustu(c?icK(q.ic):ilK(q.il));if(u==null)return`<b>${kacis(b)}</b>No planted crop on record`;
    const v=K?.[u];return`<b>${kacis(b)}</b>${kip==='cok'?`Most planted: ${kucuk(ad(u))}${v?', '+da(v[1]):''}`:`${ad(u)}${K?`: ${py(pay(v,u))} of national output`:''}`}`},
  tikla:q=>{if(q?.ic!=null)ilceAc(q.ic);else if(q?.il)ilAc(q.il);else ozet()},
  enUst:etiketle});
function etiketle(c,H){H.ekranKur();const s=H.g.s,L=[];c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const blok=(x,y,a,b,t,zor)=>{c.font=`800 ${t}px Overpass,sans-serif`;let w=c.measureText(a).width;if(b){c.font=`600 ${t-.5}px Overpass,sans-serif`;w=Math.max(w,c.measureText(b).width)}const h=b?t*1.12:t*.6,k=[x-w/2-3,y-h,x+w/2+3,y+h];
    if(k[2]<0||k[0]>H.W||k[3]<0||k[1]>H.Y||(!zor&&L.some(q=>q[0]<k[2]&&q[2]>k[0]&&q[1]<k[3]&&q[3]>k[1])))return false;L.push(k);c.lineWidth=3.6;c.strokeStyle=H.R.hale;c.fillStyle=H.R.yazi;
    const ya=(f,yy,kal,t)=>{c.font=`${kal} ${t}px Overpass,sans-serif`;c.strokeText(f,x,yy);c.fillText(f,x,yy)};ya(a,b?y-t*.52:y,800,t);if(b)ya(b,y+t*.6,600,t-.5);return true};
  const alt=(u,q)=>kip==='urun'?(pay(q,urun)>=1?py(pay(q,urun)):''):u==null?'':ad(u).replace(/ \(.*/,'');
  const ic=ilceli(H)&&s>1;
  if(ic){const S=H.ilceler.filter(i=>H.gorunur(i.kutu)&&(i.kutu[2]-i.kutu[0])*s>(s>2.1?54:46)).sort((a,b)=>(b.no===ilce)-(a.no===ilce)||(b.kutu[2]-b.kutu[0])-(a.kutu[2]-a.kutu[0]));
    for(const i of S){const e=H.ekran(...i.o);blok(e[0],e[1],D.ilce[i.no][0]==='Merkez'?H.il[i.k].n:D.ilce[i.no][0],alt(ustu(icK(i.no)),ILC?.[i.no]?.[urun]),12.5)}return}
  const T=H.iller.slice().sort((a,b)=>(b.k===il)-(a.k===il)||(kip==='urun'?pay(IL[b.k][urun],urun)-pay(IL[a.k][urun],urun):(b.kutu[2]-b.kutu[0])-(a.kutu[2]-a.kutu[0])));
  const t=innerWidth<861&&s<.5?10.5:12.5;for(const i of T){const a=alt(ustu(ilK(i.k)),IL[i.k][urun]);if(kip==='urun'&&!a&&i.k!==il&&s<1)continue;const e=H.ekran(...i.o);blok(e[0],e[1],i.n,duz==='ilce'&&kip!=='urun'?'':a,t)||blok(e[0],e[1],i.n,'',t)}}
// --- panel
const UL='https://ci.turkpatent.gov.tr/cografi-isaretler/';
const adres=a=>history.replaceState(null,'',a||location.pathname+location.search);
const yaz=h=>{const A=$('#a');A.innerHTML=h;A.scrollTop=0;const x=$('.kapa',A);if(x)x.onclick=()=>{if(ilce!=null)ilAc(il);else if(il)ozet();else kipSec('one')};
  $$('[data-v]',A).forEach(b=>b.onclick=()=>{const v=b.dataset.v,n=v.slice(1);if(v[0]==='u')urunSec(+n);else if(v[0]==='i')ilAc(+n,1);else ilceAc(+n,1)});
  $$('.hep',A).forEach(d=>d.onclick=()=>{d.previousElementSibling.classList.remove('kis');d.remove()})};
const tepe=(a,b)=>`<div class="bas"><div><h2>${kacis(a)}</h2>${b?`<p class="alt1">${kacis(b)}</p>`:''}</div><button class="kapa" aria-label="Close">×</button></div>`;
const tur=u=>`<p class="tur"><i style="background:${renk(u)}"></i>${KU[U[u][1]][0]}</p>`;
const kis=(L,n,ne)=>L.length?`<ul class="liste${L.length>n?' kis':''}" style="--n:${n}">${L.map((x,i)=>x.replace('<li',i>=n?'<li class="faz"':'<li')).join('')}</ul>${L.length>n?`<button type="button" class="dugme hep">Show all ${say(L.length)} ${ne}</button>`:''}`:'';
const ciL=L=>L.length?`<h3>Products named after a place</h3><p class="kay">From the geographical indication list of the Turkish Patent and Trademark Office.</p>${kis(L.map(c=>`<li><a href="${UL}${c[7]}" target="_blank" rel="noopener"><b>${kacis(c[0].split(' / ')[0])}</b><span>${c[4]?`registered${c[6]?', '+c[6]:''}`:'application'}</span></a></li>`),8,'products')}`:'';
function yerKart(K,sira,yer,cok,C){ // ürün listesi, en öne çıkandan başlar
  const Q=Object.values(K).filter(q=>q[2]>0||q[1]>0),L=(yer.u||Q).filter(q=>q[2]>0||q[1]>0);if(!L.length)return'';
  return`<h3>What grows here?</h3><p class="kay">The percentage is the share of national output. Click a crop to open its map.</p>${kis(L.map(q=>{const s=sira(q[0]);return`<li><button type="button" data-v="u${q[0]}"><b><i class="ren" style="background:${renk(q[0])}"></i>${kacis(ad(q[0]))}</b><span>${py(pay(q,q[0]))}</span><small>${tn(q[2])}, ${da(q[1])}${s&&s<=3?`, ${sira_(s)} in Turkey`:''}</small></button></li>`}),12,'crops')}`}
const bas1=(u,q,s,cok,K,nerede)=>{let h='';if(u!=null){const p=pay(q,u);h+=`<h3>Signature crop</h3><p class="cikan" style="--r:${renk(u)}">${kacis(ad(u))}</p><p class="buyuk">${p<.1?'under 0.1%':py(p)}</p><p>Share of national output. ${tn(q[2])} a year${s?`, ranked ${sira_(s)} ${nerede}`:''}.${q[3]!=null&&Math.abs(q[3]-q[2])/q[2]>.25?` In 2025: ${tn(q[3])}.`:''}</p>`}
  if(cok!=null)h+=`<h3>Most planted</h3><p><b>${kacis(ad(cok))}</b>, ${da(K[cok][1])}.</p>`;return h};
function ilAc(k,git){il=k;ilce=null;H.secili=k;H.kirlet();if(kip==='urun')adres(`#u=${urun}&il=${k}`);else adres('#il='+k);const Y=D.il[k],K=IL[k],yeri=u=>siraIl(u).indexOf(String(k))+1;
  let h=tepe(H.il[k].n,`${da(Y.a)} of farmland`);
  if(kip==='urun'){const q=K[urun],s=yeri(urun);h+=`<h3>${kacis(ad(urun))}</h3>${q&&q[2]?`<p class="buyuk">${py(pay(q,urun))}</p><p>Share of national output. ${tn(q[2])} a year, ranked ${sira_(s)}.</p>`:'<p>No record in this province.</p>'}`}
  h+=bas1(Y.o,K[Y.o],yeri(Y.o),Y.c,K,'among provinces');
  const bir=Y.u.filter(q=>q[2]>0&&U[q[0]][1]!=='yem'&&siraIl(q[0])[0]===String(k)&&q[0]!==Y.o);if(bir.length)h+=`<h3>Other crops it leads in</h3>${cubuklar(bir.map(q=>({id:'u'+q[0],a:ad(q[0]),v:pay(q,q[0]),c:renk(q[0])})),{tik:true,en:100,yaz:py})}`;
  h+=ciL(D.ci.filter(c=>c[1]===k))+yerKart(K,yeri,Y);
  const I=D.ilce.map((d,n)=>({d,n})).filter(x=>H.ilceler?.[x.n].k===k).sort((a,b)=>a.d[0].localeCompare(b.d[0],'tr'));
  if(I.length)h+=`<h3>Districts</h3>${kis(I.map(({d,n})=>{const u=kip==='urun'?urun:ustu(icK(n)),q=ILC?.[n]?.[u];return`<li><button type="button" data-v="c${n}"><b>${kacis(d[0])}</b><span>${kip==='urun'?(q?py(pay(q,u)):'none'):u==null?'no record':`<i class="ren" style="background:${renk(u)}"></i>${kacis(ad(u))}`}</span></button></li>`}),40,'districts')}`;
  yaz(h);if(git)H.ilGit(k)}
function ilceAc(n,git){const d=D.ilce[n],k=H.ilceler[n].k;il=k;ilce=n;H.secili=null;H.kirlet();adres((kip==='urun'?`#u=${urun}&`:'#')+'ilce='+n);const K=ILC?.[n]||{},yeri=u=>siraIlce(u).indexOf(String(n))+1;
  let h=tepe(d[0]==='Merkez'?H.il[k].n+' (center)':d[0],`${H.il[k].n}, ${da(d[3])} of farmland`);
  if(kip==='urun'){const q=K[urun],s=yeri(urun);h+=`<h3>${kacis(ad(urun))}</h3>${q&&q[2]?`<p class="buyuk">${py(pay(q,urun))}</p><p>Share of national output. ${tn(q[2])} a year, ranked ${sira_(s)} among districts.</p>`:'<p>No record in this district.</p>'}`}
  if(d[1]==null)h+='<p>TÜİK’s 2021–2025 tables list no planted crop for this district.</p>';else if(ILC)h+=bas1(d[1],K[d[1]],yeri(d[1]),d[2],K,'among 973 districts');
  h+=ciL(D.ci.filter(c=>c[2]===n))+(ILC?yerKart(K,yeri,{u:IC[n]}):'');yaz(h);if(git){const q=H.ilceler[n].kutu,e=(q[2]-q[0])*.9;H.git([q[0]-e,q[1]-e,q[2]+e,q[3]+e],9)}}
const tek=U.map((u,i)=>{const k=siraIl(i)[0];return k&&u[1]!=='yem'?{i,k:+k,p:pay(IL[k][i],i)}:null}).filter(Boolean).sort((a,b)=>b.p-a.p);
function ozet(){il=ilce=null;H.secili=null;H.kirlet();
  if(kip==='urun'){adres('#u='+urun);const u=U[urun],S=siraIl(urun),C=siraIlce(urun),y=u[5].map((v,i)=>[2004+i,v||null]);
    return yaz(tepe(u[0],'2021–2025 average')+tur(urun)+`<p class="buyuk">${tn(u[3])}</p><p>Turkey’s yearly output, on ${da(u[2])}.</p>${cizgi(y,{yaz:kisa,ad:u[0]+' output, metric tons',renk:renk(urun)})}<h3>How much of national output comes from which province?</h3>${cubuklar(S.slice(0,12).map(k=>({id:'i'+k,a:H.il[k].n,v:pay(IL[k][urun],urun),c:renk(urun)})),{tik:true,yaz:py})}${C.length?`<h3>Top districts</h3>${cubuklar(C.slice(0,10).map(n=>({id:'c'+n,a:`${D.ilce[n][0]}, ${H.il[H.ilceler[n].k].n}`,v:pay(ILC[n][urun],urun),c:renk(urun)})),{tik:true,yaz:py})}`:''}${ciL(D.ci.filter(c=>c[3]===urun))}`)}
  adres();
  if(kip==='cok'){const T=U.map((u,i)=>({id:'u'+i,a:u[0],v:u[2],c:renk(i),y:u[1]})).filter(x=>x.y!=='yem').sort((a,b)=>b.v-a.v),b=Object.keys(D.il).filter(k=>ad(D.il[k].c)==='Wheat').length;
    return yaz(`<h2>Most planted</h2><p style="margin-top:8px">In ${b} provinces, wheat covers the most land. Click a province or a district.</p><h3>Crops covering the most land in Turkey</h3>${cubuklar(T.slice(0,15),{tik:true,yaz:da})}`)}
  yaz(`<h2>What grows where?</h2><p style="margin-top:8px">The map shows each province’s signature crop. Click a province, zoom in and look at the districts.</p><h3>Crops concentrated in one province</h3><p class="kay">How much of national output comes from a single province?</p>${cubuklar(tek.filter(x=>U[x.i][3]>=1e4).slice(0,16).map(x=>({id:'u'+x.i,a:`${ad(x.i)}, ${H.il[x.k].n}`,v:x.p,c:renk(x.i)})),{tik:true,en:100,yaz:py})}`)}
// --- denetimler
const leg=()=>{const K=kip==='urun'?null:[...new Set((duz==='ilce'?D.ilce.map((d,n)=>ustu(icK(n))):Object.keys(D.il).map(k=>ustu(ilK(k)))).filter(u=>u!=null).map(u=>U[u][1]))];
  $('#leg').innerHTML=K?Object.keys(KU).filter(k=>K.includes(k)).map(k=>`<span><i style="background:${KU[k][1]}"></i>${KU[k][0]}</span>`).join(''):`<span class="olcek"><b>${kacis(ad(urun))}: share of national output</b><i style="background:linear-gradient(90deg,${[0,.25,.5,.75,1].map(o=>kar(renk(urun),.12+.88*Math.sqrt(o))).join()})"></i><em>0</em><em>${py(duz==='ilce'?enC:enI)}</em></span>`};
const olcek=()=>{if(urun==null)return;enI=Math.max(...siraIl(urun).slice(0,1).map(k=>pay(IL[k][urun],urun)),.01);const c=siraIlce(urun)[0];enC=c!=null?Math.max(pay(ILC[c][urun],urun),.001):enI};
const tazele=()=>{olcek();leg();H.kirlet();if(ilce!=null)ilceAc(ilce);else if(il)ilAc(il);else ozet()};
function kipSec(k){kip=k;if(k!=='urun'){urun=null;$('#urun').value=''}$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));tazele()}
function urunSec(u,kal){urun=u;$('#urun').value=u;if(!kal){if(il||ilce!=null)H.basa();il=ilce=null;H.secili=null}kipSec('urun')}
secenek($('#kip'),kipSec);secenek($('#duz'),v=>{duz=v;leg();H.kirlet()});
$('#urun').innerHTML='<option value="">Choose a crop</option>'+Object.keys(KU).map(k=>`<optgroup label="${KU[k][0]}">${U.map((u,i)=>[u,i]).filter(x=>x[0][1]===k&&x[0][3]>0).sort((a,b)=>a[0][0].localeCompare(b[0][0],'tr')).map(([u,i])=>`<option value="${i}">${kacis(u[0])}</option>`).join('')}</optgroup>`).join('');
$('#urun').onchange=e=>e.target.value===''?kipSec('one'):urunSec(+e.target.value);
const ilceAdi=n=>D.ilce[n][0]==='Merkez'?H.il[H.ilceler[n].k].n+' (center)':D.ilce[n][0];
await H.ilceYukle();H.ilceler.forEach((i,n)=>i.no=n);
arama($('#ara'),{yer:'Search province, district or crop',ad:'Search province, district or crop',liste:()=>[...H.iller.map(i=>({a:i.n,b:'province',v:'i'+i.k})),...U.map((u,i)=>({a:u[0],b:'crop',v:'u'+i})).filter(x=>U[+x.v.slice(1)][3]>0),...D.ilce.map((d,n)=>({a:ilceAdi(n),b:H.il[H.ilceler[n].k].n,v:'c'+n})),...D.ci.map(c=>({a:c[0].split(' / ')[0],b:'geographical indication, '+H.il[c[1]].n,v:c[2]!=null?'c'+c[2]:'i'+c[1]}))],
  sec:v=>{const n=+v.slice(1);v[0]==='u'?urunSec(n):v[0]==='i'?ilAc(n,1):ilceAc(n,1)}});
// --- alt bölümler
$('#uAlt').textContent='Average of the last five years. Click a crop name to open its map.';
const V=U.map((u,i)=>i).filter(i=>U[i][3]>0);
function urunTablo(){tablo($('#u'),{sutun:[{b:'Crop',v:i=>ad(i),y:i=>`<i class="ren" style="background:${renk(i)}"></i>${kacis(ad(i))}`},{b:'Output, metric tons',v:i=>U[i][3],y:i=>say(U[i][3],U[i][3]<10?1:0),sayi:1},{b:'Area, decares',v:i=>U[i][2],y:i=>say(U[i][2]),sayi:1},{b:'Top province',v:i=>H.il[siraIl(i)[0]].n},{b:'Its share',v:i=>pay(IL[siraIl(i)[0]][i],i),y:i=>py(pay(IL[siraIl(i)[0]][i],i)),sayi:1},{b:'Top district',v:i=>{const n=siraIlce(i)[0];return n==null?'':ilceAdi(n)}},{b:'District’s share',v:i=>{const n=siraIlce(i)[0];return n==null?null:pay(ILC[n][i],i)},y:i=>{const n=siraIlce(i)[0];return n==null?'':py(pay(ILC[n][i],i))},sayi:1}],veri:()=>V,sira:2,yon:-1,ilk:15,tikla:i=>{urunSec(i);yukari()}})}
function ilceTablo(){tablo($('#ic'),{sutun:[{b:'District',v:n=>ilceAdi(n),y:n=>kacis(ilceAdi(n))},{b:'Province',v:n=>H.il[H.ilceler[n].k].n},{b:'Signature crop',v:n=>D.ilce[n][1]==null?'':ad(D.ilce[n][1])},{b:'National share',v:n=>D.ilce[n][1]==null?null:pay(ILC[n][D.ilce[n][1]],D.ilce[n][1]),y:n=>D.ilce[n][1]==null?'–':py(pay(ILC[n][D.ilce[n][1]],D.ilce[n][1])),sayi:1},{b:'Most planted',v:n=>D.ilce[n][2]==null?'':ad(D.ilce[n][2])},{b:'Farmland, decares',v:n=>D.ilce[n][3],y:n=>say(D.ilce[n][3]),sayi:1}],veri:()=>D.ilce.map((d,n)=>n),sira:3,yon:-1,ilk:15,tikla:n=>{ilceAc(n,1);yukari()}})}
const TS=D.ci.filter(c=>c[4]).length;$('#ciAlt').textContent=`The Turkish Patent and Trademark Office list has ${say(D.ci.length)} farm products named after a place: ${say(TS)} registered, ${say(D.ci.length-TS)} applications. Click a name to open its location.`;
tablo($('#ci'),{sutun:[{b:'Name',v:c=>c[0],y:c=>kacis(c[0].split(' / ')[0])},{b:'Crop',v:c=>c[3]==null?'':ad(c[3]),y:c=>c[3]==null?'–':kacis(ad(c[3]))},{b:'Province',v:c=>H.il[c[1]].n},{b:'District',v:c=>c[2]==null?'':ilceAdi(c[2]),y:c=>c[2]==null?'–':kacis(ilceAdi(c[2]))},{b:'Status',v:c=>c[4]?`registered${c[6]?', '+c[6]:''}`:'application'}],veri:()=>D.ci,sira:0,yon:1,ilk:12,tikla:c=>{c[2]!=null?ilceAc(c[2],1):ilAc(c[1],1);yukari()}});
$('#tAlt').textContent='Click a province name to open it on the map. Share means share of national output.';
tablo($('#t'),{sutun:[{b:'Province',v:k=>H.il[k].n},{b:'Signature crop',v:k=>ad(D.il[k].o)},{b:'National share',v:k=>pay(IL[k][D.il[k].o],D.il[k].o),y:k=>py(pay(IL[k][D.il[k].o],D.il[k].o)),sayi:1},{b:'Rank',v:k=>siraIl(D.il[k].o).indexOf(k)+1,sayi:1},{b:'Most planted',v:k=>ad(D.il[k].c)},{b:'Farmland, decares',v:k=>D.il[k].a,y:k=>say(D.il[k].a),sayi:1}],veri:()=>Object.keys(D.il),sira:2,yon:-1,ilk:15,tikla:k=>{if(kip==='urun')kipSec('one');ilAc(+k,1);yukari()}});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>${k[2]?': '+kacis(k[2]):''}</li>`).join('')+'<li>Relief: Mapzen/AWS Terrain Tiles. Province and district boundaries: geoBoundaries (CC BY 4.0).</li>';
$('.yuk')?.remove();const h0=location.hash;leg();ozet();
IC=await al('ilce.json');ILC=Object.fromEntries(IC.map((L,n)=>[n,esle(L)]));urunTablo();ilceTablo();
{const u=/u=(\d+)/.exec(h0),a=/il=(\d+)/.exec(h0),c=/ilce=(\d+)/.exec(h0);if(u&&U[u[1]])urunSec(+u[1]);if(c&&D.ilce[c[1]])ilceAc(+c[1],1);else if(a&&H.il[a[1]])ilAc(+a[1],1);else if(!u&&(il||ilce!=null||kip==='urun'))tazele()}
window.TAR={H,get kip(){return kip},urunSec,ilAc,ilceAc,D};
