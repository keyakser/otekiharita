// Veren, alan. Veri: araclar/veren.py -> veri.json (Muhasebat il tabloları 2007-2025, bin TL, yıl sonu birikimli)
import{$,$$,al,say,yuz,kacis,harita,arama,zaman,cizgi,tablo,notlar,secenek,siraIl,AZ}from'../ortak/harita.js';
const D=await al('veri.json'),Y=D.yil,SON=Y.length-1;
let yi=SON,olcu='top',p=0,secili=0,H=null;
const RT='#ff8b26',RS='#74ead8',RB='#f4e6c2',RF='#d98cb3',RA='#a9c4e6',RO='#8fa9a6';
const il=k=>D.il[k],vergi=(k,i=yi)=>il(k).v[i],gider=(k,i=yi)=>il(k).g[i],kisi=(v,k,i=yi)=>v*1000/il(k).n[i];
// bin TL -> okunur para
const para=b=>{const x=b*1000;return x>=9.995e11?say(x/1e12,2)+' trillion TL':x>=9.95e9?say(x/1e9,0)+' billion TL':x>=1e9?say(x/1e9,1)+' billion TL':say(x/1e6,0)+' million TL'};
const tl=x=>say(Math.round(x/(x>=1e4?100:10))*(x>=1e4?100:10))+' TL';
const oran=(k,i=yi)=>gider(k,i)/vergi(k,i)*100,lira=o=>say(o,o<10?1:0);
const TRO=()=>(D.toplam.gi[yi]-D.merkez.gi[yi])/D.toplam.gi[yi]*100;

// --- damla birimi: toplam vergi en çok 1150 damla olsun
const ADIM=[1,1.5,2,2.5,3,4,5,6,8];
const birimBul=()=>{const t=olcu==='top'?D.toplam.v[yi]/1150:Math.max(...Object.keys(D.il).map(k=>Math.max(kisi(vergi(k),k),kisi(gider(k),k))))/46;let u=1;while(ADIM[8]*u*10<t)u*=10;while(u>t)u/=10;for(;;u*=10)for(const a of ADIM)if(a*u>=t)return a*u};
let birim=1;const damlaYaz=()=>olcu==='top'?para(birim).replace('.0 ',' '):say(birim)+' TL';

// --- yerleşim: damla öbekleri, borular, havuz (dünya birimi)
let AR=20,OB=11.4;const HV={x0:560,x1:3560,y1:-70},SUT=150;
const OBEK=n=>OB*Math.sqrt(n+.5)+AR*.5;
let N={},hepV=0,hepG=0,YOL={},UZ={},KOK=6,PAR=[],ENUZ=1;
const agac=()=>{const L=H.iller,g=new Set([KOK]),y={[KOK]:0},u={[KOK]:null};while(g.size<81){let e=1e9,a,b;for(const i of g)for(const j of L)if(!g.has(j.k)){const A=H.il[i].o,d=Math.hypot(A[0]-j.o[0],A[1]-j.o[1])+.42*y[i];if(d<e){e=d;a=i;b=j.k}}g.add(b);u[b]=a;y[b]=y[a]+Math.hypot(H.il[a].o[0]-H.il[b].o[0],H.il[a].o[1]-H.il[b].o[1])}return u};
let UST={};
const kur=()=>{birim=birimBul();AR=olcu==='top'?20:31;OB=AR*.57;N={};let enY=0;
  for(const i of H.iller){const k=i.k,a=olcu==='top'?vergi(k):kisi(vergi(k),k),b=olcu==='top'?gider(k):kisi(gider(k),k);N[k]={v:a/birim,g:b/birim,x:i.o[0],y:i.o[1],r:OBEK(Math.max(a,b)/birim)}}
  const A=H.iller.map(i=>N[i.k]);
  for(let t=0;t<420;t++){for(let i=0;i<81;i++)for(let j=i+1;j<81;j++){const a=A[i],b=A[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=a.r+b.r+5-d;if(m>0){const w=b.r/(a.r+b.r);dx/=d;dy/=d;a.x-=dx*m*w*.5;a.y-=dy*m*w*.5;b.x+=dx*m*(1-w)*.5;b.y+=dy*m*(1-w)*.5}}
    for(let i=0;i<81;i++){const a=A[i],o=H.iller[i].o,c=t<330?.05:.004;a.x+=(o[0]-a.x)*c;a.y+=(o[1]-a.y)*c;a.x=Math.max(340+a.r,Math.min(3800-a.r,a.x));a.y=Math.max(a.r+16,Math.min(1725-a.r,a.y))}}
  // yol: öbek -> il -> ... -> Ankara -> ana boru -> havuz
  const an=H.il[KOK].o;PAR=[];
  for(const i of H.iller){const L=[[N[i.k].x,N[i.k].y]];let k=i.k;for(;;){L.push(H.il[k].o);if(k===KOK)break;k=UST[k]}L.push([an[0],HV.y1]);const u=[0];for(let j=1;j<L.length;j++)u.push(u[j-1]+Math.hypot(L[j][0]-L[j-1][0],L[j][1]-L[j-1][1]));YOL[i.k]=L;UZ[i.k]=u}
  ENUZ=Math.max(...Object.values(UZ).map(u=>u.at(-1)));
  // boru kalınlığı: içinden geçen toplam
  const ak={};for(const i of H.iller){let k=i.k;const q=Math.max(N[k].v,N[k].g);for(;;){ak[k]=(ak[k]||0)+q;if(k===KOK)break;k=UST[k]}}PAR=ak;
  damlaKur()};
const nokta=(k,s)=>{const L=YOL[k],u=UZ[k];let j=1;while(j<u.length-1&&u[j]<s)j++;const f=u[j]-u[j-1]?Math.min(1,(s-u[j-1])/(u[j]-u[j-1])):1;return[L[j-1][0]+(L[j][0]-L[j-1][0])*f,L[j-1][1]+(L[j][1]-L[j-1][1])*f]};
const yerObek=(k,i)=>{const r=OB*Math.sqrt(i+.5),a=i*2.39996323;return[N[k].x+Math.cos(a)*r,N[k].y+Math.sin(a)*r]};
const yerHavuz=(i,sira)=>[HV.x0+AR*.5+(i%SUT)*AR,HV.y1-AR*.6-Math.floor(i/SUT)*AR];
// damlalar: t=vergi, g=gider; her biri [il, öbekteki sıra, büyüklük, kalkış, süre, havuz sırası]
let T=[],G=[],KAL=[],EK=0,SAT=1;
const damlaKur=()=>{T=[];G=[];KAL=[];const yap=(L,al)=>{for(const i of H.iller){const n=al(N[i.k]),t=Math.floor(n),b=n-t;for(let j=0;j<t;j++)L.push({k:i.k,i:j,b:1});if(b>.02)L.push({k:i.k,i:t,b:Math.sqrt(b)})}};
  yap(T,n=>n.v);yap(G,n=>n.g);let h=7;const rs=()=>(h=(h*16807)%2147483647)/2147483647;
  for(const d of T){const n=N[d.k].v,s=.05+.16*UZ[d.k].at(-1)/ENUZ;d.s=s;d.t=(1-(d.i+.5)/Math.max(1,n))*(.34-s)*.92+rs()*.03}
  for(const d of G){const n=N[d.k].g,s=.05+.18*UZ[d.k].at(-1)/ENUZ;d.s=s;d.t=((d.i+.5)/Math.max(1,n))*(.38-s)*.92+rs()*.03}
  if(olcu!=='top')return;
  T.slice().sort((a,b)=>a.t+a.s-b.t-b.s).forEach((d,i)=>{d.h=i});
  const top=D.toplam.gi[yi]/birim,mer=D.merkez,m=[mer.faiz[yi],mer.cari[yi]],m3=mer.gi[yi]-m[0]-m[1];const nk=[...m,m3].map(x=>Math.round(x/birim)),kt=nk[0]+nk[1]+nk[2];
  G.sort((a,b)=>a.t-b.t).forEach((d,i)=>{d.h=kt+G.length-1-i});EK=Math.max(0,kt+G.length-T.length);SAT=Math.ceil(kt/SUT*1.0001);
  // kalan damlalar sütun sütun üç bölüme ayrılır
  let c=0;const sat=Math.max(4,Math.ceil(kt/SUT)+1);nk.forEach((n,b)=>{for(let i=0;i<n;i++)KAL.push({b,i:KAL.length,x:HV.x0+AR*.5+(c+Math.floor(i/sat))*AR,y:HV.y1-AR*.6-(i%sat)*AR});c+=Math.ceil(n/sat)+3});KAL.sut=c;KAL.sat=sat;KAL.nk=nk;const k=(SUT-c)/2|0;for(const d of KAL)d.x+=Math.max(0,k)*AR};
const yum=u=>u<0?0:u>1?1:u*u*(3-2*u);

// --- çizim
const daire=(c,x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,r,0,7)};
const ciz=(c,H)=>{const s=H.g.s;c.lineCap='round';c.lineJoin='round';const an=H.il[KOK].o,top=olcu==='top';
  // borular
  const boru=(a,b,w)=>{c.lineWidth=w+9;c.strokeStyle='#02252a';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.lineWidth=w;c.strokeStyle='#2f777b';c.stroke();if(w*s>2.2){c.lineWidth=w*.28;c.strokeStyle='#7fb9b5';c.save();c.translate(-w*.16,-w*.18);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore()}};
  const kal=k=>top?5+.95*Math.sqrt(PAR[k]):7;
  for(const i of H.iller){const n=N[i.k];if(Math.hypot(n.x-i.o[0],n.y-i.o[1])>n.r*.4)boru(i.o,[n.x,n.y],kal(i.k)*.7+2)}
  for(const i of H.iller)if(i.k!==KOK)boru(i.o,H.il[UST[i.k]].o,kal(i.k));if(top)boru(an,[an[0],HV.y1+12],kal(KOK)+8);
  if(top){// havuz
    const a=HV.x0-16,b=HV.x1+16,y0=-330;c.fillStyle='#0a474d';c.beginPath();c.roundRect(a,y0,b-a,HV.y1-y0+14,26);c.fill();c.lineWidth=Math.max(9,1.6/s);c.strokeStyle='#8cc4bd';c.beginPath();c.moveTo(a,y0);c.lineTo(a,HV.y1-12);c.quadraticCurveTo(a,HV.y1+14,a+26,HV.y1+14);c.lineTo(b-26,HV.y1+14);c.quadraticCurveTo(b,HV.y1+14,b,HV.y1-12);c.lineTo(b,y0);c.stroke()}
  // öbek zemini ve boş halka
  c.fillStyle='#04282dcc';c.beginPath();for(const i of H.iller)daire(c,N[i.k].x,N[i.k].y,N[i.k].r);c.fill();
  if(p>.02){c.strokeStyle=RT;c.lineWidth=1.4/s;c.globalAlpha=yum(p*6);c.beginPath();for(const i of H.iller)daire(c,N[i.k].x,N[i.k].y,Math.max(2.4,OB*Math.sqrt(N[i.k].v)+2));c.stroke();c.globalAlpha=1}
  const R=AR*.41,tur=[],su=[],bej=[],kal3=[[],[],[]];
  const dam=(L,x,y,b)=>{L.push(x,y,R*b)};
  if(top){const p1=p/.46,ode=yum((p-.5)/.07);
    if(p<.57)for(const d of T){const a=(p/.46-d.t/.34)/(d.s/.34*.55+.04),u=UZ[d.k].at(-1);let x,y;if(a<=0)[x,y]=yerObek(d.k,d.i);else if(a<.9){const q=yerObek(d.k,d.i),f=Math.min(1,a/.08);[x,y]=nokta(d.k,a/.9*u);x=q[0]+(x-q[0])*f;y=q[1]+(y-q[1])*f}else{const h=yerHavuz(d.h),f=yum((a-.9)/.1);x=an[0]+(h[0]-an[0])*f;y=HV.y1+(h[1]-HV.y1)*f}if(ode<1)dam(tur,x,y,d.b)}
    if(p>.44&&p<.57){const n=Math.round(EK*yum((p-.44)/.05));for(let i=0;i<n;i++)dam(bej,...yerHavuz(T.length+i),1)}
    if(p>=.5){const m=yum((p-.6)/.16);for(const d of KAL){const h=yerHavuz(d.i);dam(kal3[d.b],h[0]+(d.x-h[0])*m,h[1]+(d.y-h[1])*m,1)}
      for(const d of G){const a=((p-.56)/.44-d.t/.38)/(d.s/.38*.55+.04),u=UZ[d.k].at(-1);let x,y;const h=yerHavuz(d.h);if(a<=0)[x,y]=h;else if(a<.1){const f=yum(a/.1);x=h[0]+(an[0]-h[0])*f;y=h[1]+(HV.y1-h[1])*f}else if(a<1){[x,y]=nokta(d.k,u*(1-(a-.1)/.9));const f=yum((a-.92)/.08);if(f>0){const q=yerObek(d.k,d.i);x+=(q[0]-x)*f;y+=(q[1]-y)*f}}else[x,y]=yerObek(d.k,d.i);dam(su,x,y,d.b)}
      if(ode<1){c.globalAlpha=1}}
    const boya=(L,r)=>{if(!L.length)return;c.fillStyle=r;c.beginPath();for(let i=0;i<L.length;i+=3)daire(c,L[i],L[i+1],L[i+2]);c.fill()};
    const o2=ode;if(o2<1){c.globalAlpha=1;boya(tur,RT);boya(bej,RB)}c.globalAlpha=o2;boya(su,RS);const ay=yum((p-.6)/.16);[RF,RA,RO].forEach((r,b)=>{c.globalAlpha=o2*(1-ay);boya(kal3[b],RS);c.globalAlpha=o2*ay;boya(kal3[b],r)});c.globalAlpha=1}
  else{const a=yum((p-.1)/.35),b=yum((p-.5)/.4);c.fillStyle=RT;c.beginPath();if(a<1)for(const d of T){const q=yerObek(d.k,d.i),f=yum(a*2.2-(1-d.i/Math.max(1,N[d.k].v))*1.2);if(f<1)daire(c,q[0]+(H.il[d.k].o[0]-q[0])*f,q[1]+(H.il[d.k].o[1]-q[1])*f,R*d.b*(1-f*.8))}c.fill();
    c.fillStyle=RS;c.beginPath();if(b>0)for(const d of G){const q=yerObek(d.k,d.i),f=yum(b*2.2-(d.i/Math.max(1,N[d.k].g))*1.2);if(f>0)daire(c,H.il[d.k].o[0]+(q[0]-H.il[d.k].o[0])*f,H.il[d.k].o[1]+(q[1]-H.il[d.k].o[1])*f,R*d.b*f)}c.fill()}
};
const yazi=(c,H)=>{H.ekranKur();const tel=H.W<600,s=H.g.s,Lb=[];const yaz=(t,x,y,o={})=>{c.font=`${o.k||800} ${o.b||15}px ${o.f||'Overpass'},sans-serif`;c.textAlign=o.h||'center';c.textBaseline='middle';const w=c.measureText(t).width,x0=o.h==='left'?x:o.h==='right'?x-w:x-w/2,q=[x0-3,y-(o.b||15)*.62,x0+w+3,y+(o.b||15)*.62];if(!o.zor&&(q[0]<0||q[2]>H.W||q[1]<0||q[3]>H.Y||Lb.some(z=>z[0]<q[2]&&z[2]>q[0]&&z[1]<q[3]&&z[3]>q[1])))return false;Lb.push(q);c.lineJoin='round';c.lineWidth=4;c.strokeStyle=o.hale||'#05343aee';c.strokeText(t,x,y);c.fillStyle=o.r||'#f2fbf6';c.fillText(t,x,y);return true};
  if(olcu==='top'){const[hx,hy]=H.ekran(HV.x0-16,-330),b=tel?14:17;const m=p<.44?`Pool: tax collected`:p<.56?`Tax ${para(D.toplam.v[yi]).replace(' TL','')}, plus other income and debt`:p<.8?`Spending ${para(D.toplam.gi[yi]).replace(' TL','')}`:`Not assigned to provinces: ${para(D.merkez.gi[yi]).replace(' TL','')}`;yaz(m,hx+2,hy-b*.75,{h:'left',b,k:900,f:'"Hanken Grotesk"',zor:1});
    if(p>.82&&!tel){c.globalAlpha=yum((p-.82)/.1);const ad=['Interest','Transfers','Other central payments'],bas=[0,KAL.nk[0],KAL.nk[0]+KAL.nk[1]];ad.forEach((t,i)=>{const L=KAL.filter(d=>d.b===i);if(!L.length)return;const x=(L[0].x+L.at(-1).x)/2,q=H.ekran(x,HV.y1-AR*(KAL.sat+1.6));yaz(t,q[0],q[1],{b:14.5,k:700,r:[RF,RA,'#c9d9d6'][i],hale:'#0a474d'})});c.globalAlpha=1}}
  // il adları: seçili, sonra damlası çok olanlar
  const n=k=>Math.max(N[k].v,N[k].g),L=H.iller.slice().sort((a,b)=>(b.k===secili)-(a.k===secili)||(b.k===H.ustunde?.il)-(a.k===H.ustunde?.il)||n(b.k)-n(a.k));
  const say_=s>H.g0*1.5?81:tel?7:olcu==='top'?16:20;let j=0;for(const i of L){if(j++>=say_&&i.k!==secili)break;const q=N[i.k],[x,y]=H.ekran(q.x,q.y),r=q.r*s,b=i.k===secili?17:tel?13:14.5,o={b,k:i.k===secili?800:700,r:i.k===secili?'#fff':'#e3f1ec'};if(i.k!==secili&&r<4&&s<H.g0*1.5&&!tel&&j>16)continue;yaz(i.n,x,y+r+b*.7,o)||yaz(i.n,x,y-r-b*.7,o)||yaz(i.n,x+r+5,y,{...o,h:'left'})||yaz(i.n,x-r-5,y,{...o,h:'right'})}
  if(secili){const q=N[secili],[x,y]=H.ekran(q.x,q.y);c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.arc(x,y,Math.max(9,q.r*s+3),0,7);c.stroke()}};

// --- vana
const TK=$('#teker');TK.innerHTML=`<svg viewBox="-75 -75 150 150" aria-hidden="true"><path d="M-68.5 -13A70 70 0 1 1 -68.5 13" fill="none" stroke="#1d5358" stroke-width="5" stroke-linecap="round"/><path id="yay" d="M-68.5 -13A70 70 0 1 1 -68.5 13" fill="none" stroke="#ff8b26" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="0 200"/><g id="don"><circle r="52" fill="none" stroke="#9c3a00" stroke-width="15"/><circle r="52" fill="none" stroke="#ff8b26" stroke-width="10"/><circle r="54.5" fill="none" stroke="#ffc48a" stroke-width="2"/>${[0,72,144,216,288].map(a=>`<path d="M0 0V-49" transform="rotate(${a})" stroke="#9c3a00" stroke-width="13"/><path d="M0 0V-49" transform="rotate(${a})" stroke="#ff8b26" stroke-width="8"/>`).join('')}<circle r="16" fill="#9c3a00"/><circle r="12" fill="#ffc48a"/><path d="M-5 0H5M0 -5V5" stroke="#9c3a00" stroke-width="2.6"/><circle cy="-52" r="4.5" fill="#fff"/></g></svg>`;
const DON=$('#don'),YAY=$('#yay'),PR=$('#p'),AC=$('#ac'),TUR=540;
const halYaz=()=>{const top=olcu==='top',ort=D.toplam.v[yi]/D.nufus[yi]*1000;let b,s;
  if(p<.02){b=top?`1 drop is ${damlaYaz()}`:`1 drop is ${damlaYaz()}`;s=top?`Orange: tax collected in each province in ${Y[yi]}. Turn the valve with your finger.`:`Orange: tax collected per person in ${Y[yi]}. National average: ${tl(ort)}.`}
  else if(top&&p<.46){b='Tax flows into the pool';s=`About ${yuz(vergi(34)/D.toplam.v[yi]*100,0)} of it comes from İstanbul.`}
  else if(top&&p<.58){b='Tax does not cover spending';s=`The gap of ${para(D.toplam.gi[yi]-D.toplam.v[yi])} was met by other income and borrowing.`}
  else if(top&&p<.98){b='Spending reaches the provinces';s='Turquoise: salaries, investment, purchases and other payments made by accounting offices in that province.'}
  else if(top){b=`About ${yuz(TRO(),0)} of spending is recorded in provinces`;s='The rest is paid by ministries’ central offices with no provincial split. Ring: tax collected in the province.'}
  else if(p<.5){b='Orange drains away';s='Spending per person will take its place.'}
  else{b=`1 drop is ${damlaYaz()}`;s=`Turquoise: spending per person recorded in the province in ${Y[yi]}. Ring: tax per person.`}
  if($('#hb').textContent!==b)$('#hb').textContent=b;if($('#hs').textContent!==s)$('#hs').textContent=s};
let oyn=null;const pKoy=(v,el)=>{p=Math.max(0,Math.min(1,v));if(el!=='r')PR.value=Math.round(p*1000);DON.setAttribute('transform',`rotate(${p*TUR})`);YAY.setAttribute('stroke-dasharray',p*100+' 200');halYaz();PR.setAttribute('aria-valuetext',`${$('#hb').textContent}. ${$('#hs').textContent}`);if(!oyn)AC.textContent=p>.98?'Start over':'Open the valve';H?.kirlet()};
const dur=()=>{oyn=null;AC.textContent=p>.98?'Start over':'Open the valve'};
const git=(h=1,ms=9000)=>{if(AZ){pKoy(h);return dur()}oyn={a:p,b:h,t:performance.now(),ms:ms*Math.abs(h-p)};AC.textContent='Stop'};
AC.onclick=()=>{if(oyn)return dur();if(p>.98)pKoy(0);git()};PR.oninput=()=>{oyn=null;pKoy(PR.value/1000,'r')};
{let ac=null;const aci=e=>{const r=TK.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};let oynadi=false;
  TK.addEventListener('pointerdown',e=>{oyn=null;ac=aci(e);oynadi=false;TK.setPointerCapture(e.pointerId)});
  TK.addEventListener('pointermove',e=>{if(ac==null)return;const a=aci(e);let d=a-ac;if(d>180)d-=360;if(d<-180)d+=360;if(Math.abs(d)>.3)oynadi=true;ac=a;pKoy(p+d/TUR)});
  const bit=()=>{ac=null};TK.addEventListener('pointerup',bit);TK.addEventListener('pointercancel',bit);TK.addEventListener('click',()=>{if(!oynadi)AC.click()});
  TK.addEventListener('keydown',e=>{const d={ArrowRight:.04,ArrowUp:.04,ArrowLeft:-.04,ArrowDown:-.04}[e.key];if(d){e.preventDefault();oyn=null;pKoy(p+d)}})}

// --- bilgi
const TUR_=[['Income and corporate',0,'#c24e00'],['Domestic VAT',1,'#e98a3a'],['Special consumption tax',2,'#0b6f6a'],['Imports and customs',3,'#4f9fa0'],['Bank transactions',4,'#24506b']];
const turler=t=>{const L=TUR_.map(([a,i,r])=>[a,Math.max(0,t[i]),r]),o=Math.max(0,t[5]-L.reduce((s,x)=>s+x[1],0));L.push(['Others',o,'#9ab0ab']);const S=L.reduce((s,x)=>s+x[1],0);return`<div class="kar" role="img" aria-label="Types of tax">${L.map(x=>`<i style="width:${x[1]/S*100}%;background:${x[2]}"></i>`).join('')}</div><ul class="karl">${L.filter(x=>x[1]/S>.0005).map(x=>`<li><i style="background:${x[2]}"></i><span>${x[0]}</span><b>${yuz(x[1]/S*100,x[1]/S<.0995?1:0)}</b></li>`).join('')}</ul>`};
const bilgi=()=>{const a=$('#a'),y=Y[yi];if(!secili&&olcu==='kis'){const f=(q,al)=>H.iller.slice().sort((u,v)=>q*(al(v)-al(u)))[0],V=i=>kisi(vergi(i.k),i.k),G_=i=>kisi(gider(i.k),i.k),e=f(1,V),z=f(-1,V),e2=f(1,G_),z2=f(-1,G_);a.innerHTML=`<p class="buyuk">${say(V(e)/V(z))} times</p><p class="ne">Tax collected per person in ${e.n} compared with ${z.n} in ${y}. For spending, the highest province is ${say(G_(e2)/G_(z2),1)} times the lowest.</p><div class="ikili"><div><p class="buyuk">${tl(V(e))}</p><p>${e.n}, most tax</p></div><div><p class="buyuk">${tl(G_(e2))}</p><p>${e2.n}, most spending</p></div><div><p class="buyuk">${tl(V(z))}</p><p>${z.n}, least tax</p></div><div><p class="buyuk">${tl(G_(z2))}</p><p>${z2.n}, least spending</p></div></div><h3>Small populations raise the figure</h3><p>Every province needs a governor’s office, hospitals, schools and roads. Shared among fewer people, these costs mean higher spending per person.</p>`;return}
  if(!secili){const t=D.toplam,m=D.merkez,alt=H.iller.filter(i=>oran(i.k)<100).length;
    a.innerHTML=`<p class="buyuk">${yuz(vergi(34)/t.v[yi]*100,0)}</p><p class="ne">This share of the tax collected in ${y} was recorded in İstanbul. Its share of recorded spending was ${yuz(gider(34)/t.gi[yi]*100,1)}.</p>
    <div class="ikili"><div><p class="buyuk">${para(t.v[yi])}</p><p>tax collected</p></div><div><p class="buyuk">${para(t.gi[yi])}</p><p>budget spending</p></div></div>
    <h3>Most spending is not assigned to provinces</h3><p>About ${yuz(m.gi[yi]/t.gi[yi]*100,0)} left from ministries’ central offices, including ${para(m.faiz[yi])} in interest and ${para(m.cari[yi])} in transfers. Treasury tables do not divide this money among provinces, and neither does this map.</p>
    <h3>Is recorded tax higher than spending?</h3><p>In ${alt} provinces, yes. In the other ${81-alt}, recorded spending exceeds recorded tax. Tap a province to see its figures.</p>`;return}
  const k=secili,n=H.il[k].n,o=oran(k),d=il(k);
  a.innerHTML=`<div class="bas"><h2>${n}</h2><button type="button" class="kapa" aria-label="Close">×</button></div><p class="buyuk">${lira(o)} liras</p><p class="ne">Budget spending recorded in this province in ${y} for every 100 liras of tax collected here.</p>
  <div class="ikili"><div><p class="buyuk">${para(vergi(k))}</p><p>tax, ${yuz(vergi(k)/D.toplam.v[yi]*100,vergi(k)/D.toplam.v[yi]<.0095?2:1)} of the country’s</p></div><div><p class="buyuk">${para(gider(k))}</p><p>spending, ${yuz(d.p[yi]/gider(k)*100,0)} of it salaries</p></div><div><p class="buyuk">${tl(kisi(vergi(k),k))}</p><p>tax per person</p></div><div><p class="buyuk">${tl(kisi(gider(k),k))}</p><p>spending per person</p></div></div>
  <p class="uyari">${gorusu(k)}</p>
  <h3>Public investment</h3><p>Capital spending recorded here was ${para(d.s[yi])}, or ${tl(kisi(d.s[yi],k))} per person. It covers roads, buildings and equipment.</p>
  <h3>Which taxes were recorded here? (2025)</h3>${turler(d.t)}
  <h3>Spending per 100 liras of tax since 2007</h3>${cizgi(Y.map((q,i)=>[q,oran(k,i)]),{ad:n+', spending per 100 liras of tax',yaz:v=>lira(v),h:140})}`;
  $('.kapa',a).onclick=()=>sec(0)};
const gorusu=k=>{const t=il(k).t,i=t[3]/t[5],o=t[2]/t[5];return k===34?'Banks and large companies have their head offices here. Much of the payroll, bank and corporate tax from all over Türkiye is recorded in İstanbul.':k===6?'Ministries and many public bodies are based in Ankara, so both tax and spending look high.':i>.3?`About ${yuz(i*100,0)} of the tax here comes from imports and customs. The people using the goods may live elsewhere.`:o>.25?`About ${yuz(o*100,0)} of the tax here is special consumption tax. It is recorded here because the factory or refinery is here, while the whole country uses the product.`:'If a bank, store or factory operating here pays its tax in the province of its head office, that money does not show up here.'};
const sec=(k,kay=true)=>{secili=k;H.secili=null;bilgi();H.kirlet();$('#a').scrollTop=0;history.replaceState(null,'',k?'#il='+k:location.pathname+location.search);if(k&&kay&&innerWidth<861&&$('#a').getBoundingClientRect().top>innerHeight*.8)$('.tesisat').scrollIntoView({block:'start',behavior:AZ?'auto':'smooth'})};

// --- kur
H=await harita({el:$('#h'),ad:'Map of Türkiye: tax collected and spending recorded in each province, shown as drops',kabartma:false,etiket:false,sinirEn:1,cerceve:[300,-400,3820,1740],renk:{deniz:'#05343a',kara:'#0e4c52',sinir:'#2a6d71',vurgu:'#ffffff'},pay:()=>({s:18,g:18,u:14,a:14}),
  ilRengi:i=>i.k===secili?'#1d6a6e':'#0e4c52',ciz,enUst:yazi,isabet:(x,y)=>{for(const i of H?.iller||[]){const n=N[i.k];if(n&&Math.hypot(n.x-x,n.y-y)<n.r)return{il:i.k}}return null},tikla:q=>sec(q?.il&&q.il!==secili?q.il:0),ipucu:q=>q?.il?`<b>${H.il[q.il].n}</b><span>tax ${para(vergi(q.il))}<br>spending ${para(gider(q.il))}</span>`:''});
H.g0=1;UST=agac();H.g0=H.g.s;const yh=H.yenidenSigdir;H.yenidenSigdir=()=>{yh();H.g0=H.g.s};addEventListener('resize',()=>setTimeout(()=>{H.g0=Math.min(...[H.g.s,H.g0])},80));
kur();
H.surekli(t=>{if(!oyn)return false;const u=oyn.ms?Math.min(1,(t-oyn.t)/oyn.ms):1;pKoy(oyn.a+(oyn.b-oyn.a)*u);if(u>=1)dur();return true});
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>H.iller.slice().sort(siraIl).map(i=>({a:i.n,b:yuz(vergi(i.k)/D.toplam.v[yi]*100,2),v:i.k})),sec:k=>sec(k)});
secenek($('#olcu'),v=>{olcu=v;H.TR[1]=v==='top'?-400:120;kur();H.yenidenSigdir();if(p<.02&&!oyn)git(1,7000);pKoy(p);bilgi()});
const Z=zaman($('#z'),{bas:Y[0],son:Y[SON],deger:Y[SON],hiz:650,isaret:[2007,2016,2025],degis:v=>{yi=v-Y[0];kur();pKoy(p);bilgi();tab()}});
const tab=()=>{$('#tp').textContent=`Figures for ${Y[yi]}. The last column is spending recorded in the province for every 100 liras of tax collected there. Tax counts where it is paid; spending counts in the province of the accounting office that pays.`;tabCiz()};
let tabCiz=()=>{};tabCiz=tablo($('#t'),{sutun:[{b:'Province',v:x=>x.n},{b:'Tax',v:x=>vergi(x.k),y:x=>para(vergi(x.k)),sayi:1},{b:'Spending',v:x=>gider(x.k),y:x=>para(gider(x.k)),sayi:1},{b:'Tax per person',v:x=>kisi(vergi(x.k),x.k),y:x=>tl(kisi(vergi(x.k),x.k)),sayi:1},{b:'Spending per person',v:x=>kisi(gider(x.k),x.k),y:x=>tl(kisi(gider(x.k),x.k)),sayi:1},{b:'Per 100 liras',v:x=>oran(x.k),y:x=>lira(oran(x.k)),sayi:1}],veri:()=>H.iller,sira:1,yon:-1,ilk:12,tikla:x=>{sec(x.k,false);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})}});tab();
{const S=D.tur,L=[['Tax on bank transactions',4,'Banks have their head offices in İstanbul.'],['Special consumption tax on fuel and gas',6,'Recorded wherever refineries and distributors pay it.'],['Special consumption tax on tobacco',7,'Smokers bear the cost, but it is recorded in the producer’s province.'],['Import taxes and customs',3,'Recorded at the customs gate where goods enter.'],['Income and corporate tax',0,'Companies often pay their employees’ tax from the head office.']];
  $('#s').innerHTML=L.map(([a,j,m])=>{const T=H.iller.map(i=>[i.n,il(i.k).t[j]/S[j]*100,i.k]).sort((x,y)=>y[1]-x[1]).slice(0,3),g=100-T.reduce((s,x)=>s+x[1],0);return`<div class="vt"><h3>${a}</h3><p>${m}</p><div class="kar" role="img" aria-label="${a}: ${T.map(x=>x[0]+' '+yuz(x[1],0)).join(', ')}">${T.map((x,i)=>`<i style="width:${x[1]}%;background:${['#c24e00','#e98a3a','#f3b27a'][i]}"></i>`).join('')}<i style="width:${g}%;background:#b9ccc6"></i></div><p>${T.map(x=>`<button type="button" class="damlasi" data-k="${x[2]}">${x[0]}</button> ${yuz(x[1],x[1]<9.95?1:0)}`).join(', ')}, other provinces ${yuz(g,g<9.95?1:0)}</p></div>`}).join('');
  $$('#s button').forEach(b=>b.onclick=()=>{sec(+b.dataset.k,false);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})})}
const M1='https://muhasebat.hmb.gov.tr/iller-itibariyle-merkezi-yonetim-butce-istatistikleri-2004-2026',M2='https://muhasebat.hmb.gov.tr/genel-butce-gelirlerinin-iller-itibariyle-tahakkuk-ve-tahsilati-2004-2026';
$('#n').innerHTML=notlar([{b:'This does not show whose pocket the tax came from',m:'Tax counts in the province where the paying body is registered. Consumption tax on gasoline bought in Van may be recorded in Kocaeli, and the income tax of a bank employee in Sivas may be recorded in İstanbul. The map shows which door the money entered through, not how much each province contributed.',u:[M2]},
 {b:'Spending is also recorded where it is paid',m:'A province’s figure is what accounting offices within its borders paid. Payments by ministries’ central offices are on a separate line and are not split among provinces. In 2025 that line was 60% of all spending.',u:[M1]},
 {b:'Spending that is not here',m:'Pensions paid by the Social Security Institution (SGK), municipalities’ own budgets and build-operate-transfer projects are not in the provincial columns. The total public money a province receives is larger than this figure.',u:[M1]},
 {b:'Where does the investment figure come from?',m:'It is the capital spending column in the Treasury table. The provincial breakdown of the annual investment program is not published in machine-readable form, so it was not used.',u:[M1,'https://www.sbb.gov.tr/yatirimlarin-illere-gore-dagilimi/']},
 {b:'Comparing years',m:'Amounts are in each year’s money and are not adjusted for inflation. The value of a drop also changes with the year. Across years, compare shares and spending per 100 liras, not amounts.',u:[M1]},
 {b:'How were the drops counted?',m:'Every drop is the same amount, and any remainder is drawn as a smaller drop. Large clusters were shifted slightly to avoid overlap. The pipes are illustrative and do not show a real line.'}]);
$('#k').innerHTML=[['Ministry of Treasury and Finance, General Directorate of Public Accounts, central government budget statistics by province (tax, revenue, spending), December tables 2007-2025',M1],['General Directorate of Public Accounts, general budget revenue by province, 2025 (types of tax, 81 provinces and central offices)',M2],['Ministry of Treasury and Finance, December 2025 budget report (check on national totals)','https://ms.hmb.gov.tr/uploads/sites/23/2026/01/2025-Aralik-Aylik-Butce-Gerceklesme-Raporu_V2_14.01.2026-e6324968422ea9d9.pdf'],['Turkish Statistical Institute (TÜİK), Address Based Population Registration System, 2007-2025 (per-person figures)','https://veriportali.tuik.gov.tr/']].map(([a,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${a}</a></li>`).join('');
const adr=()=>{const m=location.hash.match(/il=(\d+)/);return m&&D.il[+m[1]]?+m[1]:0};
Object.assign(H,{sec,vana:v=>{oyn=null;pKoy(v)},oynatVana:git,yil:v=>Z.kur(v),olcuSec:v=>$(`#olcu [data-v=${v}]`).click(),durum:()=>({p,yil:Y[yi],olcu,secili,birim,vergiDamla:T.length,giderDamla:G.length,kalan:KAL.length})});
pKoy(0);if(adr())sec(adr(),false);else bilgi();addEventListener('hashchange',()=>{const k=adr();if(k!==secili)sec(k)});
document.fonts?.load('900 20px "Hanken Grotesk"').then(()=>H.kirlet());$('.yuk')?.remove();
if(!AZ)setTimeout(()=>{if(!oyn&&p===0)git(1,9000)},900);
