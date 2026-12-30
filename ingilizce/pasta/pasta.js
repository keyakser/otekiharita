// Pastayı siz bölün. Veri: araclar/pasta.py -> veri.json (TÜİK gelir dağılımı, %20'lik gruplar, 26 bölge)
import{$,$$,al,say,yuz,kacis,arama,zaman,cizgi,tablo,notlar,secenek,AZ}from'../ortak/harita.js';
import{IL,ILLER,bolgeHarita,adlar,de,in_,karis}from'./bolge.js';
import{sahneKur}from'./sahne.js';
const D=await al('veri.json'),B=D.b,P2=Math.PI*2,M=()=>innerWidth<861,kis=(v,a,b)=>Math.max(a,Math.min(b,v));
const BO={};B.forEach(b=>b.i.forEach(k=>BO[k]=b));
const RENK=['#fff0d2','#ffc7a6','#f0776f','#c9243f','#6f0b24'];
let il=0,yil=D.son,mod='ben',dokundu=false,ben=[20,20,20,20,20],cur=ben.slice(),hedef=ben.slice(),ac=.12,acH=.12,son=1,ust=-1,surur=-1;
const kay=(k=il)=>k?BO[k]:D.tr,bas=(k=il)=>k?D.basB:D.bas,pay=(k=il,y=yil)=>{const q=kay(k).pay.map(x=>x[y-bas(k)]);return q.some(v=>v==null)?null:q},de_=(a,k=il,y=yil)=>kay(k)[a][y-bas(k)];
const yer=(k=il)=>k?(BO[k].i.length>1?'the region of '+adlar(BO[k]):IL[k].n):'Turkey';
const lira=v=>say(Math.round(v/100)*100),p1=v=>yuz(v,1);
const yuzu=v=>say(v,1)+'%';
// --- sahne
const el=$('#sah'),cv=document.createElement('canvas');el.prepend(cv);cv.tabIndex=-1;cv.setAttribute('role','img');
let S=null;try{S=sahneKur(cv,M())}catch(e){console.warn(e)}
const ET=[0,1,2,3,4].map(i=>{const d=document.createElement('div');d.className='et';el.append(d);return d});
const KS=[1,2,3,4].map(i=>{const b=document.createElement('button');b.type='button';b.className='kes';b.setAttribute('role','slider');b.setAttribute('aria-valuemin',0);b.setAttribute('aria-valuemax',100);b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M8 5L2.5 12L8 19M16 5L21.5 12L16 19M3 12H21" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';el.append(b);return b});
let W=0,Y=0,kir=true,dil=true;const kirlet=(d=true)=>{kir=true;if(d)dil=true};
const acilar=()=>{const K=[0];for(const p of cur)K.push(K.at(-1)+p/100*P2);K[5]=P2;return K};
let bicA=0,bicY=1.4,bicAH=0,bicYH=.62;
const yerles=()=>{if(!S||!W)return;const K=acilar();for(let i=0;i<5;i++){const m=(K[i]+K[i+1])/2,ge=K[i+1]-K[i],dis=ge<P2*.135,[x,y]=dis?S.iz(m,M()?1.3:1.5,.02,i):S.iz(m,ge>P2*.3?.44:.5,S.H,i),e=ET[i];e.classList.toggle('dis',dis);const h=`<b>${yuz(cur[i],mod==='ben'?0:1)}</b><span>person ${i+1}</span>`;if(e._h!==h){e._h=h;e.innerHTML=h}const w=e.offsetWidth,q=e.offsetHeight;e.style.transform=`translate(${kis(x-w/2,3,W-w-3)}px,${kis(y-q/2,3,Y-q-3)}px)`}
  KS.forEach((b,i)=>{const[x,y]=S.iz(K[i+1],1.2,.1);b.style.transform=`translate(${x}px,${y}px)`;b.hidden=mod!=='ben';b.setAttribute('aria-valuenow',Math.round(K[i+1]/P2*100));b.setAttribute('aria-label',`Cut between person ${i+1} and person ${i+2}`);b.setAttribute('aria-valuetext',`person ${i+1}: ${yuz(cur[i],0)}, person ${i+2}: ${yuz(cur[i+1],0)}`)})};
let gec=null;const git=(h,a,ms=1300,f)=>{hedef=h.slice();acH=a;if(AZ||!W){cur=h.slice();ac=a;gec=null;kirlet();yerles();f?.();return}gec={a:cur.slice(),b:h.slice(),x:ac,y:a,t:performance.now(),ms,f};kirlet()};
let gor=true;new IntersectionObserver(e=>{gor=e[0].isIntersecting;kirlet()}).observe(el);
const yum=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,sek=u=>1+1.9*(u-1)**3+.9*(u-1)**2;
const dongu=t=>{requestAnimationFrame(dongu);if(!W||!gor||document.hidden||!S)return;
  if(gec){const u=kis((t-gec.t)/gec.ms,0,1),e=yum(kis(u/.72,0,1));cur=gec.a.map((v,i)=>v+(gec.b[i]-v)*e);const v=kis((u-.42)/.58,0,1);ac=gec.x+(gec.y-gec.x)*(v?sek(v):0);const K=acilar();if(u<.72&&mod==='gercek'){const j=kis(Math.floor(e*4),0,3);bicAH=K[j+1];bicYH=.34}else bicYH=.62;kirlet();if(u>=1){const f=gec.f;gec=null;f?.()}}
  if(surur>=0){bicAH=acilar()[surur+1];bicYH=.3}else if(!gec)bicYH=.62;
  let d=bicAH-bicA;if(d>Math.PI)d-=P2;if(d<-Math.PI)d+=P2;if(Math.abs(d)>.001||Math.abs(bicYH-bicY)>.001){const h=surur>=0?.6:.16;bicA+=d*h;bicY+=(bicYH-bicY)*.16;kir=true}
  if(!kir)return;if(dil){S.dilim(acilar(),ac,ust);dil=false;for(let i=0;i<5;i++)if(Math.abs(S.merkez[i].y-(i===ust?.09:0))>.002)dil=true}yerles();S.bicak(bicA,bicY,!M()||surur>=0||gec);S.ciz();kir=dil};
const boy=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;W=w;Y=h;const m=M();S?.boy(w,h,Math.min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(w*h))),m?[0,6,6,16]:[-Math.min(135,w*.13),-34,Math.min(270,w*.25),130]);kirlet()};new ResizeObserver(boy).observe(el);
// --- kesikleri sürükle
const kesYaz=(j,a)=>{const K=acilar(),e=P2*.01;K[j+1]=kis(a,K[j]+e,K[j+2]-e);cur=[0,1,2,3,4].map(i=>(K[i+1]-K[i])/P2*100)};
const tut=j=>{surur=j;gec=null;if(mod!=='ben'){modYaz('ben')}ac=acH=.12;dokundu=true;$('#ses').hidden=true;kirlet()};
const birak=()=>{if(surur<0)return;surur=-1;/* yüzler tam sayıya otursun */const y=cur.map(Math.round);let f=100-y.reduce((a,b)=>a+b,0);while(f){const i=y.indexOf(Math.max(...y));y[i]+=Math.sign(f);f-=Math.sign(f)}ben=y;git(ben,.12,320);kart();adres()};
KS.forEach((b,j)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.focus({preventScroll:true});b.setPointerCapture(e.pointerId);tut(j)});
  b.addEventListener('pointermove',e=>{if(surur!==j)return;const r=cv.getBoundingClientRect(),[a]=S.aci(e.clientX-r.left,e.clientY-r.top),K=acilar();let q=a;if(q-K[j+1]>Math.PI)q-=P2;if(K[j+1]-q>Math.PI)q+=P2;kesYaz(j,q);kirlet();canli()});
  for(const t of['pointerup','pointercancel'])b.addEventListener(t,birak);
  b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];if(!d)return;e.preventDefault();if(mod!=='ben')modYaz('ben');const y=ben.slice();const q=kis(d,1-y[j],y[j+1]-1);y[j]+=q;y[j+1]-=q;ben=y;dokundu=true;git(ben,.12,160);kart();adres()})});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!S)return;const r=cv.getBoundingClientRect(),[a,u]=S.aci(e.clientX-r.left,e.clientY-r.top),K=acilar(),i=u<1.08?[1,2,3,4,5].findIndex(j=>a<K[j]):-1;if(i!==ust){ust=i;kirlet()}});cv.addEventListener('pointerleave',()=>{ust=-1;kirlet()});
// --- metin
const kapa_='<button class="kapa" aria-label="Close">×</button>';
const yaz=h=>{$('#a').innerHTML=h};
const karsi=(a,b)=>{const en=Math.max(...a,...(b||[]));return`<div class="karsi">${[0,1,2,3,4].map(i=>b?`<b>${i+1}</b><i class="s" style="width:${a[i]/en*100}%"></i><span>${yuz(a[i],0)}</span><i style="width:${b[i]/en*100}%"></i><span>${p1(b[i])}</span>`:`<b style="grid-row:auto">${i+1}</b><i class="s" style="width:${a[i]/en*100}%"></i><span>${yuz(a[i],0)}</span>`).join('')}</div>`};
const canli=()=>{const k=$('.karsi');if(!k||mod!=='ben')return;const en=Math.max(...cur);$$('i',k).forEach((x,i)=>x.style.width=cur[i]/en*100+'%');$$('span',k).forEach((x,i)=>x.textContent=yuz(cur[i],0))};
const bolgeSatir=()=>{if(!il)return'';const b=BO[il];return b.i.length>1?`<p class="alt1">The region that includes ${IL[il].n}: ${adlar(b)}. Income distribution is not published by province.</p>`:`<p class="alt1">This region is ${IL[il].n} province alone.</p>`};
function kart(){const p=pay(),q=kay();
  if(mod==='ben'){const es=ben.every(v=>v===20);yaz(`<div class="bas"><h2>${il?'Your cut for '+IL[il].n:'Your cut'}</h2>${il||!es?kapa_:''}</div>${bolgeSatir()}<p class="ne">${es?'Everyone gets an equal share for now. Grab one of the cuts and drag it.':`Smallest slice ${yuz(Math.min(...ben),0)}, largest slice ${yuz(Math.max(...ben),0)}.`}</p>${karsi(ben)}<p style="margin-top:14px">Each person is one fifth of the population. Person 1 sits in for the fifth with the lowest income, person 5 for the fifth with the highest.</p>`);return}
    if(!p){yaz(`<div class="bas"><h2>${IL[il].n}</h2>${kapa_}</div>${bolgeSatir()}<p class="ne">No data for this region in the ${yil} survey.</p><p>There is no 2023 result for the region of Hatay, Kahramanmaraş, and Osmaniye. Choose another year.</p>`);return}
  const el_=ben.reduce((a,v,i)=>a+Math.abs(v-p[i]),0)/2,o=q.ort.map(x=>x[yil-bas()]),Y1=bas(),seri=q.pay[4].map((v,i)=>[Y1+i,v]),r=de_('p80'),L=B.map(b=>({b,v:pay(b.i[0])?.[4]})).filter(x=>x.v!=null).sort((a,b)=>b.v-a.v),s=il?L.findIndex(x=>x.b===BO[il])+1:0;
  yaz(`<div class="bas"><h2>${il?IL[il].n:'Turkey'}, ${yil}</h2>${kapa_}</div>${bolgeSatir()}
  <p class="buyuk">${yuz(p[4],1)}</p><p class="ne">This much of the cake goes to one person in five. Person 1 is left with ${p1(p[0])}.</p>
  <h3>${dokundu?'Your cut and the real one':'Equal cut and the real one'}</h3>${karsi(ben,p)}<div class="anah" style="margin:12px 0 0"><span><i style="background:#7ea9dc"></i>${dokundu?'Yours':'Equal cut'}</span><span><i style="background:var(--vurgu)"></i>Real</span></div>
  <p style="margin-top:10px">To get from the real cake to ${dokundu?'your cut':'an equal cut'}, <b>${yuzu(el_)}</b> of the cake has to change hands.</p>
  <h3>How many times?</h3><p>Person 5’s share is <b>${say(r,1)}</b> times person 1’s.${s?` By person 5’s share, the region ranks number ${s} of 26.`:''} The Gini coefficient is ${say(de_('gini'),3)} (0 is full equality, 1 is full inequality).</p>
  ${o.every(v=>v)?`<p>Person 1’s average equivalised income is TL ${lira(o[0]/12)} a month, person 5’s is TL ${lira(o[4]/12)} (in ${yil-1} money).</p>`:''}
  <h3>Person 5’s share over the years</h3>${cizgi(seri,{yaz:v=>p1(v),alt:Math.min(...seri.map(x=>x[1]??99))-6,ad:'Person 5’s share'})}
  ${il?'':`<h3>Regions</h3><ul class="liste">${[...L.slice(0,3),...L.slice(-3)].map(x=>`<li><button type="button" data-il="${x.b.i[0]}"><b>${adlar(x.b)}</b><span>${p1(x.v)}</span></button></li>`).join('')}</ul>`}`)}
$('#a').addEventListener('click',e=>{if(e.target.closest('.kapa')){if(il)ilAc(0);else{ben=[20,20,20,20,20];dokundu=false;modSec('ben')}return}const b=e.target.closest('[data-il]');if(b)ilAc(+b.dataset.il)});
// --- bölge haritası
const BH=bolgeHarita($('#bh'),{bolge:B,sec:k=>k===il?ilAc(0):ilAc(k),secRenk:'#17294d',ad:b=>{if(!b)return'Map of 26 regions';const p=pay(b.i[0]);return`${adlar(b)}: ${p?'person 5’s share '+p1(p[4]):'no data'}`},yaz:b=>{const p=pay(b.i[0]);return`<b>${adlar(b)}</b>${p?`person 5: ${p1(p[4])}, person 1: ${p1(p[0])}`:'no data'}`}});
$('#bh').insertAdjacentHTML('beforeend',`<div class="olc"><span>36%</span><i style="background:linear-gradient(90deg,${RENK.join()})"></i><span>54%</span></div>`);
const renk=v=>karis(RENK,(v-36)/(54-36)),boya=()=>{const yy=Math.max(yil,D.basB);$('#bb').textContent=yil<D.basB?'Regional data start in 2014':`Person 5’s share, ${yil}`;BH.boya(b=>{const p=yil<D.basB?null:b.pay[4][yy-D.basB];return p==null?'':renk(p)},il)};
// --- durum
let Z=null,zb=0;const zamanKur=()=>{const b=bas();if(zb===b){return}zb=b;$('#z').innerHTML='';if(yil<b)yil=b;Z=zaman($('#z'),{bas:b,son:D.son,deger:yil,hiz:520,isaret:b===2006?(M()?[2006,2016,2026]:[2006,2010,2014,2018,2022,2026]):[2014,2018,2022,2026],degis:v=>{yil=v;if(mod!=='gercek')modYaz('gercek');const p=pay();if(p)git(p,1,AZ?0:480);boya();kart();adres()}})};
const modYaz=m=>{mod=m;$$('#mod button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===m));$('#gos').textContent=m==='ben'?'Now show the real one':'Cut it again'};
function modSec(m,ms){modYaz(m);$('#ses').hidden=true;if(m==='ben')git(ben,.12,900);else{const p=pay();git(p||cur,1,ms??1700)}kart();adres();boya()}
function ilAc(k){k=+k;if(k&&!IL[k])return;il=k;zamanKur();modYaz('gercek');const p=pay();git(p||cur,1,900);$('#ses').hidden=true;boya();kart();adres()}
const adres=()=>{const h=[];if(il)h.push('il='+il);if(mod==='gercek'){if(yil!==D.son)h.push('yil='+yil);if(!il)h.push('gercek')}if(dokundu)h.push('kesim='+ben.join('-'));history.replaceState(null,'',h.length?'#'+h.join('&'):location.pathname+location.search)};
$('#gos').onclick=()=>modSec(mod==='ben'?'gercek':'ben');secenek($('#mod'),v=>modSec(v));
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>ILLER.map(i=>({a:i.n,b:BO[i.k].i.length>1?'with its region':'',ek:i.n==='Hakkâri'?'Hakkari':'',v:i.k})),sec:ilAc});
// --- 26 pasta
const dilimYolu=(a,b,r)=>{const f=t=>[60+Math.sin(t)*r,60-Math.cos(t)*r],[x,y]=f(a),[u,v]=f(b);return`M60 60L${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${u.toFixed(2)} ${v.toFixed(2)}Z`};
const DR=['#dcebfb','#fbe3c4','#f7c6a5','#ee9080','#c41e3a'],kucuk=p=>{let a=0;return`<svg viewBox="0 0 120 120" aria-hidden="true">${p.map((v,i)=>{const b=a+v/100*P2,s=dilimYolu(a,b,55);a=b;return`<path d="${s}" fill="${DR[i]}" stroke="#fffaf0" stroke-width="2.4" stroke-linejoin="round"/>`}).join('')}</svg>`};
const S26=B.map(b=>({b,p:b.pay.map(x=>x.at(-1)),r:b.p80.at(-1),g:b.gini.at(-1),o:b.hep.at(-1)})).sort((a,b)=>b.p[4]-a.p[4]);
$('#kekAlt').textContent=`${D.son} survey, sorted by person 5’s share, largest first. The red slice is person 5’s, the light blue slice person 1’s.`;
const yukari=()=>$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'});
$('#kek').innerHTML=S26.map(x=>`<button type="button" data-il="${x.b.i[0]}">${kucuk(x.p)}<b>${p1(x.p[4])}</b><span>${adlar(x.b)}</span></button>`).join('');$('#kek').onclick=e=>{const b=e.target.closest('button');if(b){yil=D.son;Z.kur(yil);ilAc(+b.dataset.il);yukari()}};
$('#tAlt').textContent=`${D.son} survey. Incomes are for ${D.son-1}. Equivalised income is household income converted to a per-person figure according to household size.`;
tablo($('#t'),{sutun:[{b:'Region',v:x=>adlar(x.b)},{b:'Person 1',v:x=>x.p[0],y:x=>p1(x.p[0]),sayi:1},{b:'Person 5',v:x=>x.p[4],y:x=>p1(x.p[4]),sayi:1},{b:'Ratio',v:x=>x.r,y:x=>say(x.r,1),sayi:1},{b:'Gini',v:x=>x.g,y:x=>say(x.g,3),sayi:1},{b:'Average monthly equivalised income (TL)',v:x=>x.o,y:x=>lira(x.o/12),sayi:1}],veri:()=>S26,sira:2,yon:-1,ilk:26,tikla:x=>{yil=D.son;Z.kur(yil);ilAc(x.b.i[0]);yukari()}});
const TU='https://biruni.tuik.gov.tr/medas/?locale=tr';
$('#n').innerHTML=notlar([{b:'Who are the five people?',m:'They are symbolic. The population is lined up from lowest to highest income and split into five equal parts; each person sits in for one part. These are the shares of five groups of about 17 million people each.',u:[TU]},
{b:'Which income?',m:'Equivalised household disposable income. All after-tax income of the household (wages, earnings, pensions, benefits, rent, interest) is added up and converted to a per-person figure by household size. The first adult counts as 1, others aged 14 and over as 0.5, younger children as 0.3.'},
{b:'Year',m:`Survey year and income year differ: the ${D.son} survey asks about income in ${D.son-1}. The slider shows the survey year.`},
{b:'Regions, not provinces',m:'The survey gives no results by province; the smallest level is 26 regions. Clicking a province opens the cake of the region it belongs to. A region’s cake shows how income is shared among the people living there: balanced slices do not mean high income.'},
{b:'Limits of the survey',m:'The results come from asking households. Very high-income households are hard to reach with surveys, so the last slice may in reality be larger. Regional samples are small, so a change of a few points from year to year may be chance.'},
{b:'Gaps',m:'Regional results start in 2014. There is no 2023 result for Hatay, Kahramanmaraş, and Osmaniye. The 2026 shares of Kastamonu, Çankırı, and Sinop do not fully match the average incomes in the same source; the published share is used.'}]);
$('#k').innerHTML=`<li><a href="${TU}" target="_blank" rel="noopener">Turkish Statistical Institute (TÜİK), Central Dissemination System, Income Distribution and Living Conditions Statistics</a>: income shares and average incomes of each fifth, Gini coefficient, P80/P20 ratio; Turkey 2006–2026, 26 regions 2014–2026.</li><li>Province boundaries: geoBoundaries (CC BY 4.0).</li>`;
// --- açılış
await Promise.all([document.fonts.load('800 40px Gluten','ğşıİçöü%'),document.fonts.load('700 20px Overpass','ğş')]).catch(()=>{});
const h0=new URLSearchParams(location.hash.slice(1)),hi=+h0.get('il')||0,hy=+h0.get('yil')||0,hk=(h0.get('kesim')||'').split('-').map(Number);
if(hk.length===5&&hk.every(v=>v>=1&&v<=96)&&hk.reduce((a,b)=>a+b,0)===100){ben=hk;dokundu=true}
if(IL[hi])il=hi;if(hy>=bas()&&hy<=D.son)yil=hy;cv.setAttribute('aria-label','A cake cut into five slices. The shares are in the text beside it.');
zamanKur();boy();boya();const dogru=il||hy||h0.has('gercek');
if(dogru){modYaz('gercek');const p=pay();cur=(p||ben).slice();ac=acH=1;kart();kirlet()}
else{cur=ben.slice();kart();const s=$('#ses');s.textContent='Drag one of the red buttons.';s.hidden=false;if(!AZ&&!dokundu){cur=[1,1,1,1,96];ac=0;bicY=1.2;git(ben,.12,1500)}}
$('.yuk')?.remove();requestAnimationFrame(dongu);
window.HARITA={yenidenSigdir:()=>{oncekiBoy();},ilAc,modSec,kes:y=>{ben=y;dokundu=true;modSec('ben')},yilKur:v=>Z.kur(v),pay,D};function oncekiBoy(){boy()}window.NH=window.HARITA;
