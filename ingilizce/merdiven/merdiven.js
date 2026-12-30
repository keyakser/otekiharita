// Gelir merdiveni. Veri: araclar/merdiven.py -> veri.json (TÜİK gelir dağılımı 2026, %10'luk gruplar, 26 bölge)
import{$,$$,al,say,arama,cizgi,tablo,notlar,secenek,AZ}from'../ortak/harita.js';
import{IL,ILLER,bolgeHarita,adlar,in_}from'./bolge.js';
import{sahneKur}from'./sahne.js';
const D=await al('veri.json'),B=D.b,kis=(v,a,b)=>Math.max(a,Math.min(b,v)),M=()=>innerWidth<861,BO={};B.forEach(b=>b.i.forEach(k=>BO[k]=b));
const RENK=['#243a86','#31539f','#3f74ae','#5597ac','#7bb39a','#a9c684','#d8d06c','#f7c948','#fca437','#ff7d3b'];
let il=0,gelir=56000,yet=2,coc=2,para='bugun',dokundu=false,surur=false;
const kati=()=>1+(yet-1)*.5+coc*.3,car=()=>para==='bugun'?D.tufe:1;
const esd=(g=gelir)=>g*12/car()/kati(),kay=()=>il?BO[il]:D.tr;                  // 2025 lirasıyla yıllık eşdeğer gelir
const bas=(s,x)=>{let n=1;for(const q of s)if(x>=q)n++;return n};               // 1..10
const hane=x=>x*kati()*car()/12;                                                 // eşdeğer yıllık -> bu hanenin aylık geliri
const yv=v=>v<2e4?Math.round(v/100)*100:v<2e5?Math.round(v/500)*500:Math.round(v/1000)*1000,lira=v=>say(yv(v));
const aralik=(s,x)=>[bas(s,x*.95),bas(s,x*1.05)],sirali=n=>n+'.';
const yer=()=>il?(BO[il].i.length>1?adlar(BO[il]):IL[il].n):'Turkey';
// --- sahne
const el=$('#sah'),cv=document.createElement('canvas');cv.setAttribute('role','img');el.prepend(cv);let S=null;try{S=sahneKur(cv,M())}catch(e){console.warn(e)}
const ET=[...Array(10)].map(()=>{const d=document.createElement('div');d.className='bs';el.append(d);return d}),fen=document.createElement('button');fen.type='button';fen.className='fen';fen.setAttribute('role','slider');fen.setAttribute('aria-label','Rung of the lantern');fen.setAttribute('aria-valuemin',1);fen.setAttribute('aria-valuemax',10);el.append(fen);
let W=0,H=0,p=0,v=0,sal=0,sv=0,hed=0,gor=true,kir=true;new IntersectionObserver(e=>gor=e[0].isIntersecting).observe(el);
const boy=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h||!S)return;W=w;H=h;S.boy(w,h,Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h))),M()?-w*.23:-w*.36);ET.forEach((d,i)=>{const[x,y]=S.nokta(i,S.enYari(i));d.style.transform=`translate(${x+(M()?4:12)}px,${y-13}px)`});kir=true};new ResizeObserver(boy).observe(el);
let son=0;const dongu=t=>{requestAnimationFrame(dongu);if(!W||!gor||document.hidden)return;const dt=Math.min(.033,(t-son)/1000);if(AZ&&!kir)return;if(!AZ&&!surur&&!kir&&Math.abs(v)<.002&&Math.abs(hed-p)<.002&&Math.abs(sal)<.002&&t-son<70)return;/* durunca yalnız alev, 14 kare */son=t;
  if(AZ){p=hed;sal=0}else{for(let i=0;i<2;i++){const d=dt/2;v+=((hed-p)*(surur?520:70)-v*(surur?40:11))*d;p+=v*d;sv+=(-sal*46-sv*3.2-v*2.6)*d;sal+=sv*d}sal=kis(sal,-.5,.5)}
  const ti=AZ?0:Math.sin(t*.011)*.5+Math.sin(t*.0273)*.5;S.fener(p,sal,ti);const[x,y]=S.nokta(p);fen.style.transform=`translate(${x}px,${y}px)`;S.ciz();kir=false};
const basla=i=>{const s=kay().s;return i===0?s[0]*.8:i===9?s[8]*1.25:Math.sqrt(s[i-1]*s[i])};
const surus=e=>{const r=cv.getBoundingClientRect(),y=e.clientY-r.top-14,a=S.nokta(0)[1],b=S.nokta(9)[1];hed=kis((y-a)/(b-a)*9,-.2,9.2);const i=kis(Math.round(hed),0,9);if(i!==bas(kay().s,esd())-1){gelir=yv(hane(basla(i)));yazGelir();ciz(false)}};
fen.addEventListener('pointerdown',e=>{e.preventDefault();fen.focus({preventScroll:true});fen.setPointerCapture(e.pointerId);surur=true;dokundu=true;$('#ses').hidden=true;surus(e)});fen.addEventListener('pointermove',e=>surur&&surus(e));for(const t of['pointerup','pointercancel'])fen.addEventListener(t,()=>{if(!surur)return;surur=false;ciz()});
fen.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();dokundu=true;gelir=yv(hane(basla(kis(bas(kay().s,esd())-1+d,0,9))));yazGelir();ciz()});
// --- form
const gi=$('#gelir'),yazGelir=()=>{if(document.activeElement!==gi)gi.value=say(gelir)};
gi.addEventListener('input',()=>{const n=gi.value.replace(/\D/g,'').slice(0,8),g=+n;const sondan=gi.value.length-gi.selectionStart;gi.value=n?say(g):'';const q=Math.max(0,gi.value.length-sondan);gi.setSelectionRange(q,q);gelir=g;dokundu=true;$('#ses').hidden=true;ciz()});gi.addEventListener('blur',yazGelir);gi.addEventListener('keydown',e=>e.key==='Enter'&&gi.blur());
$('#hazir').innerHTML='<button type="button" data-g="28075">One minimum wage</button><button type="button" data-g="56151">Two minimum wages</button>';$('#hazir').onclick=e=>{const b=e.target.closest('button');if(b){para='bugun';$$('#para button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===para));gelir=+b.dataset.g;dokundu=true;yazGelir();ciz()}};
const sayac=(k,al_,koy,en,ust,ad)=>{k.innerHTML=`<button type="button" aria-label="${ad}: decrease">−</button><output></output><button type="button" aria-label="${ad}: increase">+</button>`;const o=$('output',k),y=()=>o.textContent=al_();const[a,b]=$$('button',k);a.onclick=()=>{koy(kis(al_()-1,en,ust));y();dokundu=true;ciz()};b.onclick=()=>{koy(kis(al_()+1,en,ust));y();dokundu=true;ciz()};y();return y};
const yY=sayac($('#yet'),()=>yet,x=>yet=x,1,9,'Aged 14 and over'),yC=sayac($('#coc'),()=>coc,x=>coc=x,0,9,'Younger children');
secenek($('#para'),x=>{para=x;ciz()});
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>ILLER.map(i=>({a:i.n,b:BO[i.k].i.length>1?'with its region':'',ek:i.n==='Hakkâri'?'Hakkari':'',v:i.k})),sec:k=>ilAc(k)});
// --- harita
const BH=bolgeHarita($('#bh'),{bolge:B,sec:k=>ilAc(k===il?0:k),secRenk:'#ffffff',ad:b=>b?`${adlar(b)}: rung ${bas(b.s,esd())}`:'Map of 26 regions',yaz:b=>`<b>${adlar(b)}</b>rung ${bas(b.s,esd())}`});
$('#bh').insertAdjacentHTML('beforeend',`<div class="olc" aria-hidden="true">${RENK.map(r=>`<i style="background:${r}"></i>`).join('')}${RENK.map((r,i)=>`<span>${i+1}</span>`).join('')}</div>`);
// --- metin
const hKisi=()=>yet===1&&!coc?'one-person':`${yet+coc}-person`;
const altta=n=>n===1?'At most 10 in every 100 people have a lower income than yours.':n===10?'At least 90 in every 100 people have a lower income than yours.':`Between ${(n-1)*10} and ${n*10} in every 100 people have a lower income than yours.`;
function ciz(sonuc=true){const q=kay(),x=esd(),n=bas(q.s,x),[a,b]=aralik(q.s,x);if(!surur)hed=n-1;kir=true;
  fen.setAttribute('aria-valuenow',n);fen.setAttribute('aria-valuetext',`rung ${n}, TL ${lira(gelir)} a month`);cv.setAttribute('aria-label',`A ladder with ten rungs. The lantern is on rung ${n}.`);
  ET.forEach((d,i)=>{d.classList.toggle('on',i===n-1);const y=j=>lira(hane(q.s[j])),h=`<b>${i+1}</b><span>${i===n-1?(i===0?`under TL ${y(0)}`:i===9?`TL ${y(8)} and over`:`TL ${y(i-1)} – ${y(i)}`):i?y(i-1):'lowest'}</span>`;if(d._h!==h){d._h=h;d.innerHTML=h}});
  BH.boya(b=>RENK[bas(b.s,x)-1],il);$('#bb').textContent=gelir?`Which rung are you on in each region with the same income?`:'Enter your income';
  if(!gelir){$('#a').innerHTML='<h2>Your place</h2><p>Enter the money your household receives in a month. Wages, pensions, rent, benefits: the total of all.</p>';return}
  const L=B.map(b=>({b,n:bas(b.s,x)})),mn=Math.min(...L.map(z=>z.n)),mx=Math.max(...L.map(z=>z.n)),t=bas(D.tr.s,x),ust=n<10?hane(q.s[n-1]):0,alt=n>1?hane(q.s[n-2]):0;
  $('#a').innerHTML=`<div class="bas"><h2>${il?IL[il].n:'Turkey'}</h2>${il||dokundu?'<button class="kapa" aria-label="Close">×</button>':''}</div>${il?`<p class="alt1">${BO[il].i.length>1?`The region that includes ${IL[il].n}: ${adlar(BO[il])}. Income distribution is not published by province.`:`This region is ${IL[il].n} province alone.`}</p>`:''}
  <p class="buyuk">Rung ${n}</p><p class="ne">${dokundu?altta(n):`Example: a household of four with two children, living on two minimum wages. ${altta(n).replaceAll('yours','theirs')}`}</p>
  ${a!==b?`<p>Close to the edge: if income moved by 5 percent, it could also be rung ${a!==n?a:b}.</p>`:''}
  ${il?`<p>On the ladder for all of Turkey, the same income is rung ${t}.</p>`:`<p>Across regions the same income ${mn===mx?`is always on rung ${mn}`:`ranges from rung ${mn} to rung ${mx}`}.</p>`}
  <h3>One up, one down</h3><p>${n<10?`For a ${hKisi()} household, rung ${n+1} starts at about <b>TL ${lira(ust)}</b> a month.`:'There is no rung above this. Incomes also differ widely within the top rung.'} ${n>1?`Below TL ${lira(alt)} is rung ${n-1}.`:''}</p>
  <h3>The math</h3><p>TL ${say(gelir)} a month${para==='bugun'?`, or TL ${lira(gelir/D.tufe)} in average 2025 money`:''}. The factor for a ${hKisi()} household is ${say(kati(),1)}; dividing gives an equivalised income of TL ${lira(x/12)} a month. The median for ${il?'the region':'Turkey'} is TL ${lira(q.m/12)}.</p>
  <h3>The two ends of the ladder</h3><p>In ${il?'this region':'Turkey'}, the average income on the top rung is <b>${say(q.o[9]/q.o[0],1)}</b> times that on the bottom rung.</p>${il?'':`${cizgi(D.kat,{yaz:v=>say(v,1)+'×',alt:8,ad:'Income of the top tenth as a multiple of the bottom tenth'})}<p class="kay">By survey year, Turkey.</p>`}`;
  if(sonuc){katlar(L);TB?.();adres()}}
$('#a').addEventListener('click',e=>{if(!e.target.closest('.kapa'))return;if(il)ilAc(0);else{gelir=56000;yet=2;coc=2;yY();yC();dokundu=false;yazGelir();ciz()}});
function ilAc(k){k=+k;if(k&&!IL[k])return;il=k;$('#ses').hidden=true;ciz()}
// --- 26 merdiven
const katlar=L=>{$('#kAlt').textContent=`TL ${say(gelir)} a month, ${hKisi()} household. ${para==='bugun'?'Today’s money, converted to 2025 prices.':'2025 money.'}`;$('#kat').innerHTML=[...Array(10)].map((_,i)=>10-i).map(n=>{const q=L.filter(z=>z.n===n).sort((a,b)=>a.b.m-b.b.m);return`<div class="${q.length?'on':''}"><h3>Rung ${n}</h3>${q.length?`<ul>${q.map(z=>`<li><button type="button" data-il="${z.b.i[0]}">${adlar(z.b)}</button></li>`).join('')}</ul>`:'<span class="bos">No region</span>'}</div>`}).join('')};
const yukari=()=>$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'});$('#kat').onclick=e=>{const b=e.target.closest('button');if(b){ilAc(+b.dataset.il);yukari()}};
$('#tAlt').textContent='2026 survey; amounts are monthly equivalised income in 2025 money. Your rung changes with the income you enter.';
const TB0=()=>{const q=tablo($('#t'),{sutun:[{b:'Region',v:z=>adlar(z)},{b:'Your rung',v:z=>bas(z.s,esd()),y:z=>bas(z.s,esd()),sayi:1},{b:'Median income (TL)',v:z=>z.m,y:z=>lira(z.m/12),sayi:1},{b:'Bottom rung average',v:z=>z.o[0],y:z=>lira(z.o[0]/12),sayi:1},{b:'Top rung average',v:z=>z.o[9],y:z=>lira(z.o[9]/12),sayi:1},{b:'Ratio',v:z=>z.o[9]/z.o[0],y:z=>say(z.o[9]/z.o[0],1),sayi:1}],veri:()=>B,sira:2,yon:-1,ilk:26,tikla:z=>{ilAc(z.i[0]);yukari()}});return()=>{$$('#t tbody tr').forEach(r=>{const a=$('.bag',r)?.textContent,b=B.find(z=>adlar(z)===a);if(b)r.children[1].textContent=bas(b.s,esd())});q?.ciz?.()}};let TB=null;
const TU='https://biruni.tuik.gov.tr/medas/?locale=tr';
$('#n').innerHTML=notlar([{b:'What is a rung?',m:'The population is lined up from lowest to highest income and split into ten equal parts. Each rung holds one tenth of the population, about 8.5 million people. Rung 1 is the tenth with the lowest income.',u:[TU]},
{b:'Why ask how many people?',m:'The same money goes further for one person than for four. The survey’s scale counts the first adult as 1, others aged 14 and over as 0.5, and younger children as 0.3. Household income is divided by this total; the result is called equivalised income.'},
{b:'Which year’s money?',m:`The rungs are built from 2025 incomes; the 2026 survey asks about the previous year. Income entered in today’s money is converted to the 2025 average with consumer prices: prices in November 2026 were ${say(D.tufe,2)} times the 2025 average. If incomes have since grown faster or slower than prices, your rung today is different. “2025 money” turns the conversion off.`},
{b:'Edges of the rungs',m:'The 10%, 50%, and 90% limits for Turkey and the medians for the regions are figures published by the Turkish Statistical Institute (TÜİK). The limits in between are not published; they were calculated from the average incomes of neighboring rungs. The same method was tested against published limits for 21 years, and the largest difference was 4%. That is why the result is a rung and not an exact percentage.'},
{b:'Regions, not provinces',m:'Income distribution is not published by province. Clicking a province opens the ladder of the region it belongs to. Being on a high rung in a region says nothing about prices or rents there.'},
{b:'What counts?',m:'After-tax wages, earnings, pensions, rent, interest, and benefits of everyone in the household. The minimum wage buttons use the net amount for 2026 (TL 28,075 a month). The income you enter is not sent anywhere; the calculation runs in your browser.'}]);
$('#k').innerHTML=`<li><a href="${TU}" target="_blank" rel="noopener">Turkish Statistical Institute (TÜİK), Central Dissemination System, Income Distribution and Living Conditions Statistics</a>: average equivalised income of each tenth, income limits, median; Turkey and 26 regions, 2026.</li><li>TÜİK, Consumer Price Index (2025 = 100), November 2026.</li><li>Province boundaries: geoBoundaries (CC BY 4.0).</li>`;
// --- adres ve açılış
const adres=()=>{const h=[];if(il)h.push('il='+il);history.replaceState(null,'',h.length?'#'+h.join('&'):location.pathname+location.search)};// gelir adrese yazılmaz
const h0=new URLSearchParams(location.hash.slice(1)),hi=+h0.get('il')||0;if(IL[hi])il=hi;
await Promise.all([document.fonts.load('400 20px "Paytone One"','ğş'),document.fonts.load('600 16px Karla','ğş')]).catch(()=>{});
yazGelir();ciz();TB=TB0();boy();$('.yuk')?.remove();if(S){if(AZ)p=hed;else{p=-.2;v=0}requestAnimationFrame(dongu)}
if(!il){const s=$('#ses');s.textContent='You can also drag the lantern.';s.hidden=false}
window.HARITA={yenidenSigdir:boy,ilAc,gir:(g,y=yet,c=coc)=>{gelir=g;yet=y;coc=c;yY();yC();dokundu=true;gi.value=say(g);ciz()},paraSec:x=>$(`#para [data-v=${x}]`).click(),bas:()=>bas(kay().s,esd()),D};window.NH=window.HARITA;
