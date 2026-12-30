// Yardım alan haneler. Veri: araclar/yardim.py -> veri.json (ASHB il kitapçıkları, SGK yıllıkları, TÜİK hane ve nüfus)
import{$,$$,al,say,yuz,kisa,harita,arama,zaman,cizgi,tablo,notlar,secenek,siraIl,rasgele,AZ}from'../ortak/harita.js';
const D=await al('veri.json'),YG=D.yil;let H=null,olcu='h0',yi=YG.length-1,secili=0,q=0;
const o=k=>k?D.il[k]:D.tr;
const deger=(k,m=olcu,i=yi)=>{const x=o(k);return m==='g'?x.g[i]/x.n[i]*100:x.h[+m[1]]/x.hs[+m[1]]*100};
const kac=k=>Math.round(deger(k)),ad=k=>k?H.il[k].n:'Türkiye';
const birim=()=>olcu==='g'?'people':'households',donem=(m=olcu)=>m==='h0'?'2023':m==='h1'?'First 9 months of 2024':String(YG[yi]);

// --- sokak: 100 ev, kıvrılan bir yol
const S=$('#s'),cv=document.createElement('canvas'),c=cv.getContext('2d');S.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','slider');cv.setAttribute('aria-valuemin',0);cv.setAttribute('aria-valuemax',100);cv.setAttribute('aria-label','Street of 100 households; use arrow keys to walk');
const R0=rasgele(2023),SIRA=Array.from({length:100},(_,i)=>i).map(i=>[i,R0()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),RANK=[];SIRA.forEach((e,i)=>RANK[e]=i); // hangi evlerin yanacağı: her ilde aynı sırayla
const DUV=['#efe3cf','#dccbc2','#e8d6b8','#cfc3cd','#f3ead9','#d9c2ae','#c9c9cf'],CATI=['#7b4a45','#8a5a4a','#5f4c63','#6d5560','#94664f'],EV=Array.from({length:100},()=>({d:DUV[R0()*7|0],c:CATI[R0()*5|0],t:R0()*4|0,g:.8+R0()*.17,y:.78+R0()*.24,k:R0()<.5,b:R0()}));
let W=0,Y=0,dp=1,SA=4,SU=25,G=[],YOL=[],kir=true,YAK=new Float32Array(100);
const boy=()=>{const w=S.clientWidth,h=S.clientHeight;dp=Math.min(devicePixelRatio||1,2);if(!w||!h)return;W=w;Y=h;cv.width=w*dp;cv.height=h*dp;SU=w<600?20:w<760?20:25;SA=100/SU;const ust=w<600?74:76,alt=w<600?66:62,ke=w<600?20:46,sy=(h-ust-alt)/SA,hw=(w-2*ke)/SU;G=[];YOL=[];for(let i=0;i<100;i++){const r=i/SU|0,j=i%SU,x=ke+(r%2?SU-1-j:j)*hw+hw/2,y=ust+(r+1)*sy-Math.min(16,sy*.17);G.push({x,y,w:hw,h:Math.min(sy*.74,hw*2.1)})}
  for(let i=0;i<100;i++){const g=G[i];YOL.push([g.x,g.y+Math.min(9,sy*.1)])}kir=true};
new ResizeObserver(boy).observe(S);
const yer=v=>{const i=Math.max(0,Math.min(99,v-.5)),a=Math.floor(i),b=Math.min(99,a+1),f=i-a,p=YOL[a],r=YOL[b];if(p[1]!==r[1]&&f>0){const yn=(a/SU|0)%2?-1:1,m=Math.sin(f*Math.PI)*G[a].w*.62;return[p[0]+yn*m,p[1]+(r[1]-p[1])*f]}return[p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f]};
const kar=(a,b,f)=>{const p=(s,j)=>parseInt(s.slice(1+j*2,3+j*2),16);return`rgb(${[0,1,2].map(j=>Math.round(p(a,j)+(p(b,j)-p(a,j))*f)).join()})`};
const ev=(i,isik,gec)=>{const g=G[i],e=EV[i],w=g.w*e.g,h=g.h*e.y*.7,x=g.x-w/2,y=g.y-h,ck=g.h*.3;c.globalAlpha=gec?1:.42;
  const duv=kar(e.d,'#81779a',gec?.62*(1-isik):.35);c.fillStyle=duv;c.fillRect(x,y,w,h);c.fillStyle='#33264022';c.fillRect(x+w*.86,y,w*.14,h);
  const cat=kar(e.c,'#544b68',gec?.45*(1-isik):.2);c.fillStyle=cat;c.beginPath();if(e.t===0){c.moveTo(x-w*.06,y);c.lineTo(g.x,y-ck);c.lineTo(x+w*1.06,y)}else if(e.t===1){c.moveTo(x-w*.06,y);c.lineTo(x+w*.2,y-ck*.72);c.lineTo(x+w*.8,y-ck*.72);c.lineTo(x+w*1.06,y)}else if(e.t===2){c.rect(x-w*.05,y-ck*.24,w*1.1,ck*.26)}else{c.moveTo(x-w*.06,y);c.lineTo(x+w*.12,y-ck*.85);c.lineTo(x+w*1.06,y)}c.fill();
  if(e.b<.6&&e.t!==2){c.fillStyle='#584456';c.fillRect(x+w*.68,y-ck*.86,w*.12,ck*.55)}
  const pw=w*.25,ph=h*.3,py=y+h*.2,px=[x+w*.14,x+w*.6],dw=w*.24,dh=h*.42,dx=e.k?x+w*.14:x+w*.6,p2=e.k?x+w*.6:x+w*.14;
  const cam=(a,b,ww,hh)=>{c.fillStyle='#3a3350';c.fillRect(a,b,ww,hh);if(isik>0){c.globalAlpha=(gec?1:.42)*isik;c.fillStyle='#ffb52e';c.fillRect(a,b,ww,hh);c.globalAlpha=gec?1:.42}if(ww>5){c.fillStyle=duv;c.fillRect(a+ww*.46,b,Math.max(.7,ww*.08),hh);c.fillRect(a,b+hh*.46,ww,Math.max(.7,hh*.06))}};
  cam(px[0],py,pw,ph);cam(px[1],py,pw,ph);if(h>26)cam(p2,g.y-dh*.93,pw,ph*.92);
  c.fillStyle=cat;c.fillRect(dx,g.y-dh,dw,dh);
  if(isik>0){c.globalAlpha=isik*.5;c.fillStyle='#ffc95c';c.beginPath();c.moveTo(dx,g.y);c.lineTo(dx+dw,g.y);c.lineTo(dx+dw*1.9,g.y+7);c.lineTo(dx-dw*.9,g.y+7);c.fill();c.globalAlpha=isik;c.fillStyle='#fff3c9';c.beginPath();c.arc(dx+dw/2,g.y-dh-Math.max(2,h*.05),Math.max(1.5,w*.055),0,7);c.fill()}c.globalAlpha=1};
const ciz=()=>{c.setTransform(dp,0,0,dp,0,0);const g=c.createLinearGradient(0,0,0,Y);g.addColorStop(0,'#645b7d');g.addColorStop(1,'#85748a');c.fillStyle=g;c.fillRect(0,0,W,Y);
  c.lineCap='round';c.lineJoin='round';const yl=w=>{c.lineWidth=w;c.beginPath();for(let i=0;i<=990;i+=5){const[a,b]=yer(.5+i/10);i?c.lineTo(a,b):c.moveTo(a,b)}c.stroke()};const en=Math.min(15,G[0].w*.62);c.strokeStyle='#4c4460';yl(en);
  const n=kac(secili);let v=0;for(let i=0;i<100;i++){const gec=i<q;ev(i,YAK[i],gec)}
  // kapıdaki fener
  if(q>0||!AZ){const[x,y]=yer(Math.max(.5,q)),r=G[0].w*1.25,w=c.createRadialGradient(x,y,0,x,y,r);w.addColorStop(0,'#ffe7a8cc');w.addColorStop(1,'#ffe7a800');c.fillStyle=w;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#fff6da';c.strokeStyle='#332b40';c.lineWidth=2;c.beginPath();c.arc(x,y,Math.max(6,en*.52),0,7);c.fill();c.stroke()}
  if(bas>=0){const e=G[bas];c.strokeStyle='#fff';c.lineWidth=2.4;c.strokeRect(e.x-e.w/2-1,e.y-e.h*.95,e.w+2,e.h*.95+3)}};
let bas=-1;
const yanan=v=>{const n=kac(secili);let s=0;for(let i=0;i<Math.floor(v+1e-6);i++)if(RANK[i]<n)s++;return s};
const levha=()=>{const n=kac(secili),t=Math.floor(q+1e-6),s=yanan(q);$('#sb').innerHTML=`${ad(secili)}<span>${olcu==='g'?`${donem()}, each house is one person`:`${donem()}, each house is one household`}</span>`;$('#so').innerHTML=`${s} lit<span>of ${t} doors</span>`;
  const p=bas>=0?(RANK[bas]<n?(olcu==='g'?'Lit: a person registered directly for general health insurance. The house is illustrative.':'Lit: a household that received social assistance. The house is illustrative; nothing is known about who lives there.'):(olcu==='g'?'Not lit: a person covered through work, retirement or family. The house is illustrative.':'Not lit: a household that received no social assistance in that period. The house is illustrative.')):t>=100?`${n} of 100 ${birim()}. Pick another province.`:t>0?'Lit house: '+(olcu==='g'?'person registered directly.':'household that received assistance.'):'Drag the lantern along the road.';
  if($('#sp').textContent!==p)$('#sp').textContent=p;$('#yur').textContent=yur?'Stop':t>=100?'Walk again':'Walk the street';cv.setAttribute('aria-valuenow',t);cv.setAttribute('aria-valuetext',`${s} lit of ${t} doors`)};
const qKoy=v=>{q=Math.max(0,Math.min(100,v));kir=true;levha()};
let yur=null;const dur=()=>{yur=null;levha()},yuru=(a=0,ms=6500)=>{bas=-1;if(AZ){qKoy(100);return}yur={a,t:performance.now(),ms:ms*(100-a)/100};levha()};
$('#yur').onclick=()=>yur?dur():yuru(q>=100?0:q);
const dongu=t=>{requestAnimationFrame(dongu);if(!W)return boy();if(yur){const u=Math.min(1,(t-yur.t)/yur.ms);qKoy(yur.a+(100-yur.a)*u);if(u>=1)dur()}const n=kac(secili);let oy=false;for(let i=0;i<100;i++){const h=i<Math.floor(q+1e-6)&&RANK[i]<n?1:0;if(YAK[i]!==h){YAK[i]=AZ?h:h>YAK[i]?Math.min(1,YAK[i]+.09):Math.max(0,YAK[i]-.12);oy=true}}if(oy||kir){kir=false;ciz()}};
const enYakin=(x,y)=>{let e=1e9,r=0;const sy=G[SU]?G[SU].y-G[0].y:80;for(let i=0;i<100;i++){const g=G[i],d=Math.abs(g.x-x)+Math.abs(g.y-g.h*.35-y)*(Math.abs(g.y-g.h*.35-y)>sy*.55?4:.6);if(d<e){e=d;r=i}}return r};
{let tut=null;const n=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{const p=n(e);tut={p,s:false};cv.setPointerCapture(e.pointerId);if(e.pointerType==='mouse'){yur=null}});
 cv.addEventListener('pointermove',e=>{if(!tut)return;const p=n(e);if(!tut.s&&Math.hypot(p[0]-tut.p[0],p[1]-tut.p[1])>5){tut.s=true;yur=null;bas=-1}if(tut.s){const i=enYakin(...p),g=G[i],yn=(i/SU|0)%2?-1:1;qKoy(i+.5+Math.max(-.5,Math.min(.5,(p[0]-g.x)/g.w*yn))+.02)}});
 cv.addEventListener('pointerup',e=>{if(tut&&!tut.s){const i=enYakin(...n(e));yur=null;bas=bas===i?-1:i;if(q<i+1)qKoy(i+1);else{kir=true;levha()}}tut=null});cv.addEventListener('pointercancel',()=>{tut=null});
 cv.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10,Home:-100,End:100}[e.key];if(d){e.preventDefault();yur=null;bas=-1;qKoy(q+d)}})}

// --- bilgi
const DEPREM=[1,2,21,23,27,31,44,46,63,79,80];
const yaz1=x=>say(x,1),sirasi=k=>H.iller.filter(i=>deger(i.k)>deger(k)).length+1;
const YS=(L,b)=>L.map((v,i)=>[b+i,v]);
const bilgi=()=>{const a=$('#a'),k=secili,x=o(k),g=olcu==='g',n=kac(k);
  const say1=g?`At the end of ${donem()}, ${say(x.g[yi])} people were registered directly for general health insurance, ${yaz1(deger(k))} per 100 people.`:`${say(x.h[+olcu[1]])} households received social assistance in ${olcu==='h0'?'2023':k?'the first nine months of 2024':'2024'}.`;
  const bas_=k?`<div class="bas"><h2>${ad(k)}</h2><button type="button" class="kapa" aria-label="Close">×</button></div>`:'<h2>Türkiye</h2>';
  const ort=!k?'':`<p class="uyari">National average: ${yaz1(deger(0))}. ${ad(k)} ranks number ${sirasi(k)} among 81 provinces, counting from the highest rate.</p>`;
  a.innerHTML=`${bas_}<p class="buyuk">${n} <small>/ 100 ${birim()}</small></p><p class="ne">${say1}</p>${olcu==='h0'&&(!k||DEPREM.includes(k))?`<p class="kay">2023 was the earthquake year${k?'':' (Hatay, Adıyaman, Kahramanmaraş, Malatya and nearby)'}. The source does not separate earthquake aid.</p>`:''}${!k&&olcu==='h1'?'<p class="kay">The national figure covers all of 2024; provincial figures cover the first nine months.</p>':''}${ort}
  ${k?`<h3>From the ministry’s provincial booklet</h3><div class="ikili"><div><p class="buyuk">${say(x.h[0])}</p><p>households, 2023</p></div><div><p class="buyuk">${say(x.h[1])}</p><p>households, first 9 months of 2024</p></div><div><p class="buyuk">${say(x.tl[0]/1000,x.tl[0]<9950?2:1)} billion TL</p><p>social assistance in 2023</p></div>${x.ev?`<div><p class="buyuk">${say(x.ev)}</p><p>people supported by the home care allowance</p></div>`:''}</div>`:`<h3>Among provinces</h3><p>${uc()}</p>`}
  <h3>General health insurance, per 100 people</h3>${cizgi(YG.map((y,i)=>[y,x.g[i]/x.n[i]*100]),{ad:ad(k)+', people registered directly for general health insurance, per 100',yaz:v=>say(v,1),h:140})}<p class="kay">Includes people whose premium the state pays and people who pay their own. Provincial tables do not separate them. ${YG[yi]>=2016||!g?`Nationally, the state paid the premium for about ${yuz(D.tr.devlet[g?yi:YG.length-1]/D.tr.g[g?yi:YG.length-1]*100,0)} of them at the end of ${g?YG[yi]:2025}.`:''}</p>`;
  const b=$('.kapa',a);if(b)b.onclick=()=>sec(0)};
const uc=()=>{const L=H.iller.slice().sort((a,b)=>deger(b.k)-deger(a.k)),f=i=>`<button type="button" class="bag" data-k="${i.k}">${i.n}</button> ${yaz1(deger(i.k))}`;return`Highest: ${L.slice(0,3).map(f).join(', ')}. Lowest: ${L.slice(-3).reverse().map(f).join(', ')}.`};
$('#a').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)sec(+b.dataset.k)});
const sec=(k,kay=true)=>{secili=k;H.secili=k||null;bas=-1;bilgi();H.kirlet();$('#a').scrollTop=0;history.replaceState(null,'',k?'#il='+k:location.pathname+location.search);yuru(0,3200);if(kay&&innerWidth<861){const r=S.getBoundingClientRect();if(r.top<-60||r.top>innerHeight*.5)S.scrollIntoView({block:'start',behavior:AZ?'auto':'smooth'})}};

// --- harita
const BAS=[[0,'#efe6e1'],[15,'#f1d9b0'],[30,'#eebd70'],[45,'#dd9440'],[60,'#b9671f'],[75,'#8a430f']],BAG=[[0,'#efe6e1'],[7,'#f1d9b0'],[14,'#eebd70'],[21,'#dd9440'],[28,'#b9671f'],[40,'#8a430f']];
const renk=v=>{const B=olcu==='g'?BAG:BAS;let i=0;while(i<B.length-2&&v>B[i+1][0])i++;const f=Math.max(0,Math.min(1,(v-B[i][0])/(B[i+1][0]-B[i][0]))),p=(s,j)=>parseInt(s.slice(1+j*2,3+j*2),16);return`rgb(${[0,1,2].map(j=>Math.round(p(B[i][1],j)+(p(B[i+1][1],j)-p(B[i][1],j))*f)).join()})`};
H=await harita({el:$('#h'),ad:'Map of Türkiye: share of households receiving social assistance by province',etiket:false,tekerlek:false,renk:{deniz:'#5b5470',komsu:'#6b6380',sinir:'#5b547088',kabartma:.18,vurgu:'#2a2238'},pay:()=>({s:20,g:70,u:14,a:olcu==='g'?70:14}),
  ilRengi:i=>H?renk(deger(i.k)):'#efe6e1',tikla:x=>sec(x?.il&&x.il!==secili?x.il:0),ipucu:x=>x?.il?`<b>${H.il[x.il].n}</b><span>${yaz1(deger(x.il))} of 100 ${birim()}</span>`:'',
  enUst:(c,H)=>{H.ekranKur();c.textAlign='center';c.textBaseline='middle';const s=H.g.s;let ku=null;if(secili){const i=H.il[secili],[x]=H.ekran(...i.o),[,y]=H.ekran(0,i.kutu[1]);ku=[x-34,Math.max(12,y-9)-15,x+34,Math.max(12,y-9)+15]}for(const i of H.iller){const en=(i.kutu[2]-i.kutu[0])*s;if(en<25&&i.k!==secili)continue;const v=deger(i.k),[x,y]=H.ekran(...i.o);if(ku&&i.k!==secili&&x>ku[0]-8&&x<ku[2]+8&&y>ku[1]-4&&y<ku[3]+4)continue;const b=i.k===secili?17:en>44?15:14;c.font=`${i.k===secili?800:600} ${b}px Overpass,sans-serif`;c.fillStyle=v>(olcu==='g'?22:48)?'#fff8ea':'#332b40';c.fillText(Math.round(v),x,y+1)}
    if(secili){const i=H.il[secili],[x]=H.ekran(...i.o),[,y]=H.ekran(0,i.kutu[1]);c.font='700 16px "Source Serif 4",serif';c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#fff8ea';c.strokeText(i.n,x,Math.max(12,y-9));c.fillStyle='#332b40';c.fillText(i.n,x,Math.max(12,y-9))}}});
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>H.iller.slice().sort(siraIl).map(i=>({a:i.n,b:`${Math.round(deger(i.k,'h0'))} of 100 households`,v:i.k})),sec:k=>sec(k)});
let Z=null;const zKur=()=>{Z=zaman($('#yil'),{bas:YG[0],son:YG.at(-1),deger:YG[yi],hiz:700,isaret:[2012,2018,2025],degis:v=>{yi=v-YG[0];H.kirlet();kir=true;levha();bilgi()}})};
secenek($('#olcu'),v=>{olcu=v;bas=-1;$('#yil').hidden=v!=='g';$('#h').classList.toggle('yk',v==='g');Z?.dur();if(v==='g')zKur();else{Z=null;$('#yil').innerHTML=''}H.yenidenSigdir();bilgi();yuru(0,3200)});

// --- alt bölümler
{const T=D.tr,h=Object.entries(T.hane).map(([y,v])=>[+y,v]),seri=[];for(let y=2019;y<=2025;y++)seri.push([y,T.hane[y]??null]);
 $('#u').innerHTML=`<div><h3>Households receiving social assistance</h3><p>The number rose to 6.6 million in 2020, the pandemic year. In 2025, 3,991,766 households received assistance. A comparable 2022 figure was not found in the annual report, so the line breaks there.</p>${cizgi(seri,{ad:'Households receiving social assistance in Türkiye',yaz:v=>say(v/1e6,1)+' million'})}</div>
 <div><h3>People on the age-65 benefit</h3><p>812,694 people in 2023. No provincial figures were found for this benefit.</p>${cizgi(YS(T.yasli,2012),{ad:'People on the age-65 benefit',yaz:v=>say(v/1e3)+'K'})}</div>
 <div><h3>People on the disability benefit</h3><p>618,249 people in 2023. This, too, was found only as a national total.</p>${cizgi(YS(T.engelli,2012),{ad:'People on the disability benefit',yaz:v=>say(v/1e3)+'K'})}</div>
 <div><h3>People whose premium the state pays</h3><p>The year-end figure was 9.1 million in 2019 and 5.7 million in 2025.</p>${cizgi(YG.map((y,i)=>[y,T.devlet[i]]).filter(x=>x[1]),{ad:'People whose general health insurance premium is paid by the state',yaz:v=>say(v/1e6,1)+' million'})}</div>`}
tablo($('#t'),{sutun:[{b:'Province',v:x=>x.n},{b:'Households, 2023',v:x=>deger(x.k,'h0'),y:x=>yaz1(deger(x.k,'h0')),sayi:1},{b:'Households, first 9 months of 2024',v:x=>deger(x.k,'h1'),y:x=>yaz1(deger(x.k,'h1')),sayi:1},{b:'Number of households, 2023',v:x=>o(x.k).h[0],y:x=>say(o(x.k).h[0]),sayi:1},{b:'Health insurance, 2025',v:x=>deger(x.k,'g',YG.length-1),y:x=>yaz1(deger(x.k,'g',YG.length-1)),sayi:1}],veri:()=>H.iller,sira:1,yon:-1,ilk:12,tikla:x=>{sec(x.k,false);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})}});
const A1='https://www.aile.gov.tr/sgbd/istatistik-sayfalari/il-verileri/',A2='https://www.aile.gov.tr/raporlar/yillik-faaliyet-raporlari/',SG='https://www.sgk.gov.tr/Istatistik/Yillik/fcd5e59b-6af9-4d90-a451-ee7500eb1cb4/';
$('#n').innerHTML=notlar([{b:'Which households count?',m:'Those that received at least one form of social assistance from the Ministry of Family and Social Services during the year. There are many kinds, including electricity support, family support, conditional education aid, and old-age and disability benefits. A household paid once counts the same as one paid every month.',u:[A1,A2]},
 {b:'How was the rate per 100 households found?',m:'The ministry’s household count was divided by the number of households reported for the same year by the Turkish Statistical Institute (TÜİK). The two may define a household differently, so the rate is approximate.',u:[A1,'https://veriportali.tuik.gov.tr/']},
 {b:'Provinces add up to slightly more than the country',m:'The 81 booklets for 2023 add up to 5,109,642 households. The ministry’s national figure is 4,989,456. The booklets do not explain the difference.',u:[A1,A2]},
 {b:'Why not compare 2023 with 2024?',m:'The 2024 booklets were prepared in September, so the last three months of the year are missing. A gap between the two columns does not mean assistance fell.',u:[A1]},
 {b:'2023 was the earthquake year',m:'The February 6, 2023 earthquakes struck Hatay, Adıyaman, Kahramanmaraş, Malatya and nearby provinces. The ministry lists disaster aid among its social assistance programs. It reports 1.85 billion TL sent to local aid foundations for the earthquakes, but not how many households received earthquake aid or how they were spread across provinces. These figures therefore cannot show how much of the 2023 rate came from the earthquakes. Population movement may also have affected it.',u:[A1,A2]},
 {b:'What does the health insurance figure show?',m:'People who are not covered through a job, retirement or family and are registered directly. The state pays the premium if income is below a set limit; otherwise the person pays. The provincial table of the Social Security Institution (SGK) combines the two.',u:[SG]},
 {b:'The lights are illustrative',m:'The lit houses were chosen at random. There is no information about who lives behind any door, and none is guessed here.'}]);
$('#k').innerHTML=[['Ministry of Family and Social Services, provincial information booklets for 81 provinces, January 2024 (2023 data) and September 2024 editions',A1],['Ministry of Family and Social Services, annual activity reports, 2019-2025 (national totals)',A2],['Ministry of Family and Social Services, Statistical Bulletin, 2024 (age-65 and disability benefits)','https://www.aile.gov.tr/sgbd/istatistik-sayfalari/'],['Social Security Institution (SGK), Statistical Yearbooks 2012-2025, Tables 1.1 and 1.6',SG],['Turkish Statistical Institute (TÜİK), Address Based Population Registration System, households and population','https://veriportali.tuik.gov.tr/']].map(([a,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${a}</a></li>`).join('');
const adr=()=>{const m=location.hash.match(/il=(\d+)/);return m&&D.il[+m[1]]?+m[1]:0};
Object.assign(H,{sec,yuru:v=>{yur=null;qKoy(v)},oynatSokak:yuru,olcuSec:v=>$(`#olcu [data-v=${v}]`).click(),yil:v=>Z?.kur(v),durum:()=>({q,secili,olcu,yil:YG[yi],isik:yanan(q),hedef:kac(secili)})});
boy();levha();requestAnimationFrame(dongu);$('.yuk')?.remove();
if(adr())sec(adr(),false);else{bilgi();yuru(0,6500)}addEventListener('hashchange',()=>{const k=adr();if(k!==secili)sec(k)});
