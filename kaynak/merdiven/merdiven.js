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
const yer=()=>il?(BO[il].i.length>1?adlar(BO[il]):IL[il].n):'Türkiye';
// --- sahne
const el=$('#sah'),cv=document.createElement('canvas');cv.setAttribute('role','img');el.prepend(cv);let S=null;try{S=sahneKur(cv,M())}catch(e){console.warn(e)}
const ET=[...Array(10)].map(()=>{const d=document.createElement('div');d.className='bs';el.append(d);return d}),fen=document.createElement('button');fen.type='button';fen.className='fen';fen.setAttribute('role','slider');fen.setAttribute('aria-label','Fenerin basamağı');fen.setAttribute('aria-valuemin',1);fen.setAttribute('aria-valuemax',10);el.append(fen);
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
$('#hazir').innerHTML='<button type="button" data-g="28075">Bir asgari ücret</button><button type="button" data-g="56151">İki asgari ücret</button>';$('#hazir').onclick=e=>{const b=e.target.closest('button');if(b){para='bugun';$$('#para button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===para));gelir=+b.dataset.g;dokundu=true;yazGelir();ciz()}};
const sayac=(k,al_,koy,en,ust,ad)=>{k.innerHTML=`<button type="button" aria-label="${ad}: azalt">−</button><output></output><button type="button" aria-label="${ad}: artır">+</button>`;const o=$('output',k),y=()=>o.textContent=al_();const[a,b]=$$('button',k);a.onclick=()=>{koy(kis(al_()-1,en,ust));y();dokundu=true;ciz()};b.onclick=()=>{koy(kis(al_()+1,en,ust));y();dokundu=true;ciz()};y();return y};
const yY=sayac($('#yet'),()=>yet,x=>yet=x,1,9,'14 yaş ve üstü'),yC=sayac($('#coc'),()=>coc,x=>coc=x,0,9,'Daha küçük çocuk');
secenek($('#para'),x=>{para=x;ciz()});
arama($('#ara'),{yer:'İlinizi yazın',ad:'İl ara',liste:()=>ILLER.map(i=>({a:i.n,b:BO[i.k].i.length>1?'bölgesiyle birlikte':'',ek:i.n==='Hakkâri'?'Hakkari':'',v:i.k})),sec:k=>ilAc(k)});
// --- harita
const BH=bolgeHarita($('#bh'),{bolge:B,sec:k=>ilAc(k===il?0:k),secRenk:'#ffffff',ad:b=>b?`${adlar(b)}: ${bas(b.s,esd())}. basamak`:'26 bölge haritası',yaz:b=>`<b>${adlar(b)}</b>${bas(b.s,esd())}. basamak`});
$('#bh').insertAdjacentHTML('beforeend',`<div class="olc" aria-hidden="true">${RENK.map(r=>`<i style="background:${r}"></i>`).join('')}${RENK.map((r,i)=>`<span>${i+1}</span>`).join('')}</div>`);
// --- metin
const hKisi=()=>yet===1&&!coc?'tek kişilik':`${yet+coc} kişilik`;
const altta=n=>n===1?'Her 100 kişiden en çok 10’unun geliri sizinkinden düşük.':n===10?'Her 100 kişiden en az 90’ının geliri sizinkinden düşük.':`Her 100 kişiden ${(n-1)*10} ile ${n*10} arasında kişinin geliri sizinkinden düşük.`;
function ciz(sonuc=true){const q=kay(),x=esd(),n=bas(q.s,x),[a,b]=aralik(q.s,x);if(!surur)hed=n-1;kir=true;
  fen.setAttribute('aria-valuenow',n);fen.setAttribute('aria-valuetext',`${n}. basamak, ayda ${lira(gelir)} lira`);cv.setAttribute('aria-label',`On basamaklı merdiven. Fener ${n}. basamakta.`);
  ET.forEach((d,i)=>{d.classList.toggle('on',i===n-1);const y=j=>lira(hane(q.s[j])),h=`<b>${i+1}</b><span>${i===n-1?(i===0?`${y(0)} liranın altı`:i===9?`${y(8)} lira ve üstü`:`${y(i-1)} – ${y(i)} lira`):i?y(i-1):'en alt'}</span>`;if(d._h!==h){d._h=h;d.innerHTML=h}});
  BH.boya(b=>RENK[bas(b.s,x)-1],il);$('#bb').textContent=gelir?`Aynı gelirle her bölgede kaçıncı basamaktasınız?`:'Gelirinizi yazın';
  if(!gelir){$('#a').innerHTML='<h2>Yeriniz</h2><p>Hanenize bir ayda giren parayı yazın. Maaş, emekli aylığı, kira, yardım: hepsinin toplamı.</p>';return}
  const L=B.map(b=>({b,n:bas(b.s,x)})),mn=Math.min(...L.map(z=>z.n)),mx=Math.max(...L.map(z=>z.n)),t=bas(D.tr.s,x),ust=n<10?hane(q.s[n-1]):0,alt=n>1?hane(q.s[n-2]):0;
  const siz=dokundu?'Haneniz':'Örnek hane';
  $('#a').innerHTML=`<div class="bas"><h2>${il?IL[il].n:'Türkiye'}</h2>${il||dokundu?'<button class="kapa" aria-label="Kapat">×</button>':''}</div>${il?`<p class="alt1">${BO[il].i.length>1?`${in_(IL[il].n)} içinde olduğu bölge: ${adlar(BO[il])}. Gelir dağılımı il il yayımlanmıyor.`:`Bu bölge yalnız ${IL[il].n} ilinden oluşuyor.`}</p>`:''}
  <p class="buyuk">${n}. basamak</p><p class="ne">${dokundu?altta(n):`Örnek: iki asgari ücretle geçinen, iki çocuklu dört kişilik bir hane. ${altta(n).replaceAll('sizinkinden','onlarınkinden')}`}</p>
  ${a!==b?`<p>Sınıra yakın: gelir yüzde 5 oynasa ${a!==n?a:b}. basamak da olabilir.</p>`:''}
  ${il?`<p>Türkiye merdiveninde aynı gelir ${t}. basamak.</p>`:`<p>Aynı gelir bölgeden bölgeye ${mn===mx?`hep ${mn}. basamakta`:`${mn}. ile ${mx}. basamak arasında değişiyor`}.</p>`}
  <h3>Bir üstü, bir altı</h3><p>${n<10?`${n+1}. basamak, ${hKisi()} bir hanede ayda yaklaşık <b>${lira(ust)}</b> lirada başlıyor.`:'Bunun üstünde basamak yok. Son basamağın içinde de gelirler çok farklı.'} ${n>1?`${lira(alt)} liranın altı ${n-1}. basamak.`:''}</p>
  <h3>Hesap</h3><p>Ayda ${say(gelir)} lira${para==='bugun'?`, 2025 ortalamasının parasıyla ${lira(gelir/D.tufe)} lira`:''}. ${hKisi()[0].toLocaleUpperCase('tr')+hKisi().slice(1)} hanenin katsayısı ${say(kati(),1)}; bölünce eşdeğer gelir ayda ${lira(x/12)} lira. ${il?'Bölgenin':'Türkiye’nin'} ortancası ${lira(q.m/12)} lira.</p>
  <h3>Merdivenin iki ucu</h3><p>${il?'Bu bölgede':'Türkiye’de'} son basamaktakilerin ortalama geliri, ilk basamaktakilerin <b>${say(q.o[9]/q.o[0],1)}</b> katı.</p>${il?'':`${cizgi(D.kat,{yaz:v=>say(v,1)+' kat',alt:8,ad:'Son onda birin geliri ilk onda birin kaç katı'})}<p class="kay">Araştırma yılına göre, Türkiye.</p>`}`;
  if(sonuc){katlar(L);TB?.();adres()}}
$('#a').addEventListener('click',e=>{if(!e.target.closest('.kapa'))return;if(il)ilAc(0);else{gelir=56000;yet=2;coc=2;yY();yC();dokundu=false;yazGelir();ciz()}});
function ilAc(k){k=+k;if(k&&!IL[k])return;il=k;$('#ses').hidden=true;ciz()}
// --- 26 merdiven
const katlar=L=>{$('#kAlt').textContent=`Ayda ${say(gelir)} lira, ${hKisi()} hane. ${para==='bugun'?'Bugünün parası, 2025 fiyatlarına çevrilerek yerleştirildi.':'2025 parası.'}`;$('#kat').innerHTML=[...Array(10)].map((_,i)=>10-i).map(n=>{const q=L.filter(z=>z.n===n).sort((a,b)=>a.b.m-b.b.m);return`<div class="${q.length?'on':''}"><h3>${n}. basamak</h3>${q.length?`<ul>${q.map(z=>`<li><button type="button" data-il="${z.b.i[0]}">${adlar(z.b)}</button></li>`).join('')}</ul>`:'<span class="bos">Bölge yok</span>'}</div>`}).join('')};
const yukari=()=>$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'});$('#kat').onclick=e=>{const b=e.target.closest('button');if(b){ilAc(+b.dataset.il);yukari()}};
$('#tAlt').textContent='2026 araştırması; tutarlar 2025 yılının parasıyla, ayda, eşdeğer gelir. Sizin basamağınız yazdığınız gelire göre değişir.';
const TB0=()=>{const q=tablo($('#t'),{sutun:[{b:'Bölge',v:z=>adlar(z)},{b:'Basamağınız',v:z=>bas(z.s,esd()),y:z=>bas(z.s,esd())+'.',sayi:1},{b:'Ortanca gelir (lira)',v:z=>z.m,y:z=>lira(z.m/12),sayi:1},{b:'İlk basamağın ortalaması',v:z=>z.o[0],y:z=>lira(z.o[0]/12),sayi:1},{b:'Son basamağın ortalaması',v:z=>z.o[9],y:z=>lira(z.o[9]/12),sayi:1},{b:'Kaç katı',v:z=>z.o[9]/z.o[0],y:z=>say(z.o[9]/z.o[0],1),sayi:1}],veri:()=>B,sira:2,yon:-1,ilk:26,tikla:z=>{ilAc(z.i[0]);yukari()}});return()=>{$$('#t tbody tr').forEach(r=>{const a=$('.bag',r)?.textContent,b=B.find(z=>adlar(z)===a);if(b)r.children[1].textContent=bas(b.s,esd())+'.'});q?.ciz?.()}};let TB=null;
const TU='https://biruni.tuik.gov.tr/medas/?locale=tr';
$('#n').innerHTML=notlar([{b:'Basamak ne?',m:'Nüfus gelirine göre küçükten büyüğe diziliyor ve on eşit parçaya ayrılıyor. Her basamakta nüfusun onda biri var, yaklaşık 8,5 milyon kişi. 1. basamak geliri en düşük onda bir.',u:[TU]},
{b:'Kişi sayısı neden soruluyor?',m:'Aynı para bir kişiye başka, dört kişiye başka yeter. Araştırmanın ölçeği ilk yetişkini 1, 14 yaş ve üstündeki ötekileri 0,5, daha küçük çocukları 0,3 sayıyor. Hane geliri bu toplama bölünüyor; çıkan sayıya eşdeğer gelir deniyor.'},
{b:'Hangi yılın parası?',m:`Merdivenin basamakları 2025 yılının gelirleriyle kuruldu; 2026 araştırması bir önceki yılın gelirini soruyor. Bugünün parasıyla yazdığınız gelir, tüketici fiyatlarıyla 2025 ortalamasına çevriliyor: Kasım 2026 fiyatları 2025 ortalamasının ${say(D.tufe,2)} katı. O günden bu yana gelirler fiyatlardan farklı arttıysa bugünkü basamağınız da farklıdır. “2025 parası” bu çeviriyi kapatır.`},
{b:'Basamakların sınırı',m:'Türkiye için %10, %50 ve %90 sınırları, bölgeler için ortanca TÜİK’in yayımladığı sayılar. Aradaki sınırlar yayımlanmıyor; komşu iki basamağın ortalama gelirinden hesaplandı. Aynı yöntem yayımlanmış sınırlarla 21 yıl için denendi, en büyük fark %4 çıktı. Bu yüzden sonuç bir basamak, tek bir yüzde değil.'},
{b:'Bölge, il değil',m:'Gelir dağılımı il il yayımlanmıyor. Bir ile basınca o ilin içinde olduğu bölgenin merdiveni açılır. Bir bölgede üst basamakta olmak orada fiyatların, kiranın ne kadar olduğunu söylemez.'},
{b:'Ne sayılır?',m:'Hanedeki herkesin vergiden sonra eline geçen ücret, kazanç, emekli aylığı, kira, faiz ve yardımlar. Asgari ücret düğmeleri 2026’nın net tutarını (ayda 28.075 lira) kullanır. Yazdığınız gelir hiçbir yere gönderilmez, hesap tarayıcınızda yapılır.'}]);
$('#k').innerHTML=`<li><a href="${TU}" target="_blank" rel="noopener">TÜİK Merkezi Dağıtım Sistemi, Gelir Dağılımı ve Yaşam Koşulları İstatistikleri</a>: %10’luk grupların ortalama eşdeğer geliri, gelir sınırları, ortanca; Türkiye ve 26 bölge, 2026.</li><li>TÜİK, Tüketici Fiyat Endeksi (2025 = 100), Kasım 2026.</li><li>İl sınırları: geoBoundaries (CC BY 4.0).</li>`;
// --- adres ve açılış
const adres=()=>{const h=[];if(il)h.push('il='+il);history.replaceState(null,'',h.length?'#'+h.join('&'):location.pathname+location.search)};// gelir adrese yazılmaz
const h0=new URLSearchParams(location.hash.slice(1)),hi=+h0.get('il')||0;if(IL[hi])il=hi;
await Promise.all([document.fonts.load('400 20px "Paytone One"','ğş'),document.fonts.load('600 16px Karla','ğş')]).catch(()=>{});
yazGelir();ciz();TB=TB0();boy();$('.yuk')?.remove();if(S){if(AZ)p=hed;else{p=-.2;v=0}requestAnimationFrame(dongu)}
if(!il){const s=$('#ses');s.textContent='Fenerin yerini sürükleyerek de değiştirebilirsiniz.';s.hidden=false}
window.HARITA={yenidenSigdir:boy,ilAc,gir:(g,y=yet,c=coc)=>{gelir=g;yet=y;coc=c;yY();yC();dokundu=true;gi.value=say(g);ciz()},paraSec:x=>$(`#para [data-v=${x}]`).click(),bas:()=>bas(kay().s,esd()),D};window.NH=window.HARITA;
