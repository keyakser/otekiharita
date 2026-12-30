// İki bebek: iki ilin ortalamaları iki kilime ilmek ilmek dokunur; kilim çekildikçe yaş ilerler.
// Veri: araclar/ikibebek.py -> veri.json
import{$,$$,al,say,yuz,kacis,arama,tablo,notlar,secenek,siraIl,zaman,rasgele,AZ}from'../ortak/harita.js';
const[D,ham]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url))]);
const IL=ham.map(f=>{const p=new Path2D(),h=[];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const r of f.r){let x=r[0]/8,y=r[1]/8;const L=[x,y];p.moveTo(x,y);for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;p.lineTo(x,y);L.push(x,y)}p.closePath();h.push(L);for(let i=0;i<L.length;i+=2){a=Math.min(a,L[i]);c=Math.max(c,L[i]);b=Math.min(b,L[i+1]);d=Math.max(d,L[i+1])}}return{k:f.k,n:f.n,o:f.o,p,h,kutu:[a,b,c,d]}}).sort(siraIl),il=Object.fromEntries(IL.map(i=>[i.k,i]));
const TR=[Math.min(...IL.map(i=>i.kutu[0])),Math.min(...IL.map(i=>i.kutu[1])),Math.max(...IL.map(i=>i.kutu[2])),Math.max(...IL.map(i=>i.kutu[3]))];
const de=n=>'in '+n;
const R1='#1d2d5c',R2='#a83c55',KR='#fdeceb',ALTIN='#f2c14e';
// ---------- duraklar. a: alan; c: cinsiyete göre var mı; t: çizim; bol: bölge verisi
const DR=[
 {a:'boh',y:0,yy:'Birth',ad:'Babies who die before age one',bi:'per 1,000 live births',yz:v=>say(v,1),t:'bin',c:0,kay:'2025'},
 {a:'oo',y:5,yy:'Age 5',ad:'In preschool',bi:'of 100 five-year-olds',yz:v=>say(v,1),t:'yuz',c:1,kay:'2025-2026'},
 {a:'si',y:8,yy:'Age 8',ad:'Primary school class size',bi:'pupils per class',yz:v=>say(v,1),t:'sira',c:0,kay:'2025-2026'},
 {a:'so',y:12,yy:'Age 12',ad:'Middle school class size',bi:'pupils per class',yz:v=>say(v,1),t:'sira',c:0,kay:'2025-2026'},
 {a:'y17',y:17,yy:'Age 17',ad:'Still in school',bi:'of 100 seventeen-year-olds',yz:v=>say(v,1),t:'yuz',c:1,kay:'2025-2026'},
 {a:'muh',y:22,yy:'Age 22',ad:'Expected time in school',bi:'years, primary to university',yz:v=>say(v,1),t:'yil',c:1,kay:'2025'},
 {a:'isz',y:30,yy:'Age 30',ad:'Looking for work, not finding it',bi:'of 100 in the labour force, region',yz:v=>say(v,1),t:'yuzeks',c:0,bol:1,kay:'2025'},
 {a:'gelir',y:40,yy:'Age 40',ad:'Yearly income of the middle person',bi:'lira, region, 2024 income',yz:v=>say(Math.round(v/100)*100),t:'para',c:0,bol:1,kay:'2025 survey'},
 {a:'omur',y:78,yy:'Lifespan',ad:'Life expectancy',bi:'years, at birth',yz:v=>say(v,1),t:'omur',c:1,kay:'2021-2023'}],N=DR.length;
const CI={'':'Average',k:'Girl',e:'Boy'};
const B=[{k:63,c:'',r:R1,koyu:'#14204a'},{k:34,c:'',r:R2,koyu:'#8a2c44'}];let et=0,durak=0,acik=false;
const deg=(b,d)=>D.il[b.k][d.a+(d.c?b.c:'')],bolAd=k=>D.bolge[D.bol[k]].map(p=>il[p].n);
const bolge=k=>{const L=bolAd(k);return L.length===1?`${L[0]} alone`:L.join(', ')};
// ---------- çizim
const el=$('#h'),cv=document.createElement('canvas'),c=cv.getContext('2d');el.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');
let W=0,Y=0,dp=1,tel=false,HM=0,SW=0,SH=0,LN=0,Y1=0,Y2=0,g={s:1,x:0,y:0},kir=true,t=-1,hed=0,sur=null,pin=null,ust=null,orgu=[1,1],hizT=0;
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),yum=u=>u*u*(3-2*u);
// ilmek dokusu
const doku=(()=>{const q=document.createElement('canvas');q.width=12;q.height=8;const x=q.getContext('2d');x.fillStyle='#ffffff16';x.fillRect(0,0,6,3);x.fillRect(6,4,6,3);x.fillStyle='#00000024';x.fillRect(0,3,6,1);x.fillRect(6,7,6,1);x.fillStyle='#0000001a';x.fillRect(5.4,0,.6,4);x.fillRect(11.4,4,.6,4);return q})();
const ESK=[6,4,2,2,4,6];
// bir durağın panosu: ekran dışı tuval
function pano(b,i){const d=DR[i],v=deg(b,d),q=document.createElement('canvas'),w=SW,h=SH;q.width=Math.ceil(w*dp);q.height=Math.ceil(h*dp);const x=q.getContext('2d');x.scale(dp,dp);
  const son=d.t==='omur',kw=son?w*.985:w;x.fillStyle=b.r;x.fillRect(0,0,kw,h);
  // kenar suyu: basamaklı üçgenler
  const bs=tel?14:17,n=Math.round(w/bs),e=w/n,p=e/6;for(const al of[0,1]){x.save();if(al){x.translate(0,h);x.scale(1,-1)}x.fillStyle=b.koyu;x.fillRect(0,0,w,bs+5);for(let j=0;j<n;j++){x.fillStyle=j%2?KR:ALTIN;for(let r=0;r<3;r++)x.fillRect(j*e+r*p+p*.5,4+r*(bs/3.4),e-(r*2+1)*p,bs/3.4+.4)}x.restore()}
  // durak sınırı
  x.fillStyle=KR;for(let r=0;r<h;r+=8)x.fillRect(0,r,3,4);
  const ic=bs+13,ih=h-ic*2,mw=(w-34)*(tel?.47:.5),x0=18,y0=ic;
  const kare=(a,o,s,f)=>{x.beginPath();x.moveTo(a,o-s);x.lineTo(a+s,o);x.lineTo(a,o+s);x.lineTo(a-s,o);x.closePath();if(f){x.fillStyle=f;x.fill()}else{x.strokeStyle='#ffffff78';x.lineWidth=1.3;x.stroke()}};
  if(d.t==='bin'){const kx=50,ky=20,a=mw/kx,o=Math.min(a,ih/ky),oy=y0+(ih-ky*o)/2,rs=rasgele(77+i),bos=new Set();while(bos.size<Math.round(v))bos.add(Math.floor(rs()*1000));for(let j=0;j<1000;j++){const X=x0+(j%kx)*a,Z=oy+Math.floor(j/kx)*o;if(bos.has(j)){x.fillStyle='#070c1e';x.fillRect(X-.4,Z-.4,a+.3,o+.3)}else{x.fillStyle=(j%kx+Math.floor(j/kx))%2?'#fbd9d9':'#f0b9bd';x.fillRect(X,Z,a*.8,o*.8)}}}
  else if(d.t==='yuz'||d.t==='yuzeks'){const kx=tel?10:20,ky=100/kx,a=mw/kx,o=ih/ky,s=Math.min(a,o)*.43,n=Math.round(v);for(let j=0;j<100;j++){const X=x0+(j%kx+.5)*a,Z=y0+(Math.floor(j/kx)+.5)*o,q=d.t==='yuz'?j<n:j>=n;kare(X,Z,s,q?(d.t==='yuz'?ALTIN:'#f0b9bd'):null)}}
  else if(d.t==='sira'){const n=Math.round(v),kx=6,ky=5,a=mw/kx,o=ih/ky;for(let j=0;j<30;j++){const X=x0+(j%kx)*a,Z=y0+Math.floor(j/kx)*o;if(j<n){x.fillStyle=ALTIN;x.fillRect(X+a*.12,Z+o*.18,a*.76,o*.34);x.fillStyle='#f0b9bd';x.fillRect(X+a*.26,Z+o*.6,a*.48,o*.2)}else{x.fillStyle='#ffffff26';x.fillRect(X+a*.42,Z+o*.42,a*.16,o*.12)}}}
  else if(d.t==='yil'){const a=mw/20;for(let j=0;j<20;j++){const f=kis(v-j);x.fillStyle='#ffffff20';x.fillRect(x0+j*a,y0,a*.7,ih);if(f>0){const hh=ih*f;x.fillStyle=j<8?'#f0b9bd':j<12?'#fbd9d9':ALTIN;x.fillRect(x0+j*a,y0+ih-hh,a*.7,hh)}}}
  else if(d.t==='para'){const kx=8,ky=4,a=mw/kx,o=ih/ky,s=Math.min(a,o)*.42,q=v/1e4;for(let j=0;j<32;j++){const X=x0+(j%kx+.5)*a,Z=y0+(Math.floor(j/kx)+.5)*o,f=kis(q-j);x.beginPath();x.arc(X,Z,s,0,7);x.strokeStyle='#ffffff45';x.lineWidth=1.2;x.stroke();if(f>.02){x.save();x.clip();x.fillStyle=ALTIN;x.fillRect(X-s,Z+s-2*s*f,2*s,2*s*f);x.restore();x.beginPath();x.arc(X,Z,s*.62,0,7);x.strokeStyle='#8a641366';x.stroke()}}}
  else{const a=mw/84;for(let j=0;j<84;j++){const f=kis(v-j);x.fillStyle=f>0?(j%10===9?ALTIN:'#f0b9bd'):'#ffffff1c';x.fillRect(x0+j*a,y0+(j%10===9?0:ih*.14),a*.66*(f>0?Math.max(.4,f):1),ih*(j%10===9?1:.72))}}
  // sayı ve yazı
  const X=x0+mw+(tel?12:22),yer=w-(X)-10;x.fillStyle='#fff';x.textBaseline='alphabetic';let f=tel?38:56;const s=d.yz(v);do{x.font=`900 ${f}px Nunito`;f-=2}while(x.measureText(s).width>yer&&f>18);const by=y0+ih*(tel?.44:.5);x.fillText(s,X,by);
  x.font=`600 ${tel?14:16}px Overpass`;const sz=(d.bi).split(' '),sat=[''];for(const k of sz){const y=(sat.at(-1)+' '+k).trim();if(x.measureText(y).width>yer&&sat.at(-1))sat.push(k);else sat[sat.length-1]=y}sat.slice(0,3).forEach((y,j)=>x.fillText(y,X,by+(tel?21:25)+j*(tel?17:20)));
  x.globalCompositeOperation='source-atop';x.fillStyle=x.createPattern(doku,'repeat');x.fillRect(0,0,w,h);return q}
let P=[[],[]];const tazele=i=>{P[i]=DR.map((_,j)=>pano(B[i],j));kir=true};
function boy(){const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h||(w===W&&h===Y&&d===dp))return;W=w;Y=h;dp=d;cv.width=w*d;cv.height=h*d;tel=innerWidth<861;
  const alt=tel?14:86;LN=tel?34:46;SH=tel?138:Math.round(kis(h*.2,130,190));SW=tel?Math.min(340,w*.84):kis(w*.56,430,640);Y2=h-alt-SH;Y1=Y2-LN-SH;HM=Y1-(tel?14:20);
  const s=Math.min((w-(tel?16:56))/(TR[2]-TR[0]),(HM-(tel?92:26))/(TR[3]-TR[1]));g={s,x:tel?w/2-(TR[0]+TR[2])/2*s:Math.max((w-(TR[2]-TR[0])*s)/2,w-26-(TR[2]-TR[0])*s-Math.max(0,(w-(TR[2]-TR[0])*s-290)/2))-TR[0]*s,y:(tel?88:16)+(HM-(tel?92:26))/2-(TR[1]+TR[3])/2*s};tazele(0);tazele(1)}
// harita rengi: o durağın değerine göre
const RM=[[251,233,230],[233,169,174],[141,95,134],[43,58,109]],renk=u=>{u=kis(u)*3;const i=Math.min(2,Math.floor(u)),f=u-i;return`rgb(${RM[i].map((a,j)=>Math.round(a+(RM[i+1][j]-a)*f)).join()})`};
const ARA=DR.map(d=>{const L=IL.map(i=>D.il[i.k][d.a]);return[Math.min(...L),Math.max(...L)]});let RG={};
const boya=()=>{const d=DR[durak],[a,b]=ARA[durak];for(const i of IL)RG[i.k]=renk((D.il[i.k][d.a]-a)/(b-a));$('#leg').innerHTML=`<b>${d.yy==='Lifespan'||d.yy==='Birth'?'':d.yy+': '}${d.ad}</b><span class="rm">${d.yz(a)}<i></i>${d.yz(b)}</span><span>${d.bi}</span>`;kir=true};
const yerP=k=>[il[k].o[0]*g.s+g.x,il[k].o[1]*g.s+g.y];
const pinYer=i=>{if(pin&&pin.i===i&&pin.x!=null)return[pin.x,pin.y];const p=yerP(B[i].k);return B[0].k===B[1].k?[p[0]+(i?13:-13),p[1]]:p};
function kundak(x,y,b,s,sec){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.ellipse(0,3,11,4,0,0,7);c.fillStyle='#17244a33';c.fill();c.beginPath();c.moveTo(0,2);c.bezierCurveTo(-13,-4,-14,-33,0,-36);c.bezierCurveTo(14,-33,13,-4,0,2);c.fillStyle=b.r;c.fill();c.lineWidth=2.4;c.strokeStyle='#fff';c.stroke();c.beginPath();c.ellipse(0,-27,5.6,5.4,0,0,7);c.fillStyle=KR;c.fill();c.strokeStyle=ALTIN;c.lineWidth=2;c.beginPath();c.moveTo(-9.6,-17);c.quadraticCurveTo(2,-14,8,-7);c.moveTo(9.6,-17);c.quadraticCurveTo(0,-13,-7,-7);c.stroke();if(sec){c.beginPath();c.arc(0,-46,3.6,0,7);c.fillStyle=b.r;c.fill()}c.restore()}
const yaziH=(s,x,y,f,r,hiza='center')=>{c.font=f;c.textAlign=hiza;c.lineJoin='round';c.lineWidth=4.5;c.strokeStyle='#fdf1f0';c.strokeText(s,x,y);c.fillStyle=r;c.fillText(s,x,y)};
function serit(i,y){const b=B[i],bas=(t+1)*SW,kam=bas-W*(tel?.93:.8),on=bas-kam;c.save();c.beginPath();c.rect(0,y-2,W,SH+4);c.clip();
  // çözgü ipleri: dokunmamış yıllar. Son duraktan sonra saçak
  const uz=N*SW-kam,ipS=Math.max(0,Math.min(on,W)),ipB=Math.min(W,uz);if(ipB>ipS){for(let q=0;q<SH;q+=5){c.fillStyle=q%10?'#e9b9bd':'#fffaf8';c.fillRect(ipS,y+q+1,ipB-ipS,1.7)}for(let j=Math.ceil(t+1);j<N;j++){const X=j*SW-kam;if(X>on+4&&X<W){c.fillStyle='#17244a30';c.fillRect(X,y,2,SH)}}}
  const j0=Math.max(0,Math.floor(kam/SW)),og=orgu[i];for(let j=j0;j<N;j++){const X=j*SW-kam;if(X>W)break;const wo=Math.min(SW,on-X);if(wo<=0)break;const or=og<1&&j===durak?wo*yum(og):wo;c.drawImage(P[i][j],0,0,or*dp,SH*dp,X,y,or,SH);if(or<wo)mekik(X+or,y,b)}
  if(kam<0){c.strokeStyle='#fffaf8';c.lineWidth=2;for(let q=4;q<SH;q+=7){c.beginPath();c.moveTo(-kam-22,y+q+((q*7)%5)-2);c.lineTo(-kam,y+q);c.strokeStyle=q%2?KR:b.r;c.stroke()}}
  const sn=N*SW*1-kam-SW*.015;if(t>N-1.35&&sn<W+30&&on>=uz-SW*.4){for(let q=4;q<SH;q+=7){c.beginPath();c.moveTo(sn-1,y+q);c.lineTo(sn+24,y+q+((q*7)%5)-2);c.strokeStyle=q%2?ALTIN:b.r;c.lineWidth=2;c.stroke()}}
  else if(on<W+20&&t<N-1.01)mekik(on,y,b);c.restore()}
function mekik(x,y,b){const u=.5+.5*Math.sin(x*.09),Z=y+16+(SH-32)*u;c.fillStyle='#17244a';c.fillRect(x-1.5,y,3,SH);c.save();c.translate(x+1,Z);c.beginPath();c.moveTo(0,-17);c.quadraticCurveTo(9,0,0,17);c.quadraticCurveTo(-9,0,0,-17);c.fillStyle='#d9a566';c.fill();c.strokeStyle='#6d4619';c.lineWidth=1.4;c.stroke();c.fillStyle=b.r;c.fillRect(-2,-7,4,14);c.restore()}
function ciz(){c.setTransform(dp,0,0,dp,0,0);c.fillStyle='#f6d9d9';c.fillRect(0,0,W,Y);
  // battaniye kapitonesi
  c.strokeStyle='#e9bfc1';c.lineWidth=1.2;c.setLineDash([5,5]);c.beginPath();const q=tel?46:64;for(let x=-Y;x<W;x+=q){c.moveTo(x,0);c.lineTo(x+Y,Y);c.moveTo(x+Y,0);c.lineTo(x,Y)}c.stroke();c.setLineDash([]);
  c.save();c.translate(g.x,g.y);c.scale(g.s,g.s);c.lineJoin='round';c.save();c.translate(0,5/g.s);c.fillStyle='#d79ea4';for(const i of IL)c.fill(i.p);c.restore();
  for(const i of IL){c.fillStyle=RG[i.k];c.fill(i.p);c.strokeStyle='#fffaf8';c.lineWidth=1.1/g.s;c.stroke(i.p)}
  for(const j of[0,1]){c.strokeStyle=B[j].r;c.lineWidth=3/g.s;c.stroke(il[B[j].k].p)}if(ust&&il[ust]){c.strokeStyle='#17244a';c.lineWidth=1.8/g.s;c.stroke(il[ust].p)}c.restore();
  const s=tel?.86:1.12;for(const j of[1-et,et]){const p=pinYer(j);kundak(p[0],p[1],B[j],pin?.i===j&&pin.x!=null?s*1.25:s,j===et)}
  if(B[0].k===B[1].k){const p=yerP(B[0].k);yaziH(il[B[0].k].n,p[0],p[1]+20,`900 ${tel?15:18}px Nunito`,'#17244a')}else for(const j of[0,1]){const p=pinYer(j),n=il[B[j].k].n;c.font=`900 ${tel?15:18}px Nunito`;const w=c.measureText(n).width/2+6;yaziH(n,kis(p[0],w,W-w),p[1]+20,c.font,B[j].r)}
  serit(0,Y1);serit(1,Y2);
  // iki kilimin arasında durak adları
  const kam=(t+1)*SW-W*(tel?.93:.8),yy=Y1+SH+LN/2;for(let j=0;j<N;j++){const X=j*SW-kam;if(X>W||X+SW<0||j>t+1)continue;const f=kis((t+1-j)*2);if(f<=0)continue;c.globalAlpha=f;c.textBaseline='middle';const x0=Math.max(tel?12:16,X+16);c.font=`900 ${tel?20:27}px Nunito`;c.textAlign='left';c.fillStyle='#17244a';const w=c.measureText(DR[j].yy).width;if(X+SW-x0>w+40){c.fillText(DR[j].yy,x0,yy+1);c.font=`700 ${tel?15:18}px Overpass`;c.save();c.beginPath();c.rect(0,yy-LN/2,X+SW-8,LN);c.clip();c.fillText(DR[j].ad,x0+w+12,yy+3);c.restore()}c.globalAlpha=1}
  c.textBaseline='alphabetic'}
let onc=0;function dongu(z){requestAnimationFrame(dongu);boy();const dt=Math.min(40,z-onc);onc=z;if(!W)return;
  if(!sur){const f=hed-t;if(Math.abs(f)>.0008){t=AZ?hed:t+f*(1-Math.exp(-dt/(yavas?520:190)));kir=true}else if(t!==hed){t=hed;yavas=false;kir=true}}
  for(const i of[0,1])if(orgu[i]<1){orgu[i]=AZ?1:Math.min(1,orgu[i]+dt/750);kir=true}
  if(kir){kir=false;ciz()}}
let acilis=true,yavas=true;
function durakSec(j,zam=true){j=kis(Math.round(j),0,N-1);hed=j;if(acilis===false)yavas=false;if(j===durak&&!zam)return;durak=j;boya();yaz();if(zam&&Z&&Z.deger!==j)Z.sessiz(j);adres()}
// ---------- girdi
const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const ilBul=(x,y)=>{const a=(x-g.x)/g.s,b=(y-g.y)/g.s;for(const i of IL){const q=i.kutu;if(a<q[0]||a>q[2]||b<q[1]||b>q[3])continue;let v=false;for(const h of i.h)for(let k=0,j=h.length-2;k<h.length;j=k,k+=2)if(h[k+1]>b!==h[j+1]>b&&a<(h[j]-h[k])*(b-h[k+1])/(h[j+1]-h[k+1])+h[k])v=!v;if(v)return i.k}return null};
const yakinIl=(x,y)=>{const k=ilBul(x,y);if(k)return k;let en=26,q=null;for(const i of IL){const p=yerP(i.k),u=Math.hypot(p[0]-x,p[1]-y);if(u<en){en=u;q=i.k}}return q};
const pinBul=(x,y)=>{let q=null,en=tel?30:26;for(const j of[et,1-et]){const p=pinYer(j),u=Math.hypot(p[0]-x,p[1]-14-y);if(u<en){en=u;q=j}}return q};
cv.addEventListener('touchstart',e=>{const q=e.touches[0];if(e.touches.length===1&&pinBul(...nerede(q))!=null)e.preventDefault()},{passive:false});
cv.addEventListener('touchmove',e=>{if(pin)e.preventDefault()},{passive:false});
cv.addEventListener('pointerdown',e=>{const p=nerede(e);ipuKapat();if(p[1]>Y1-8){Z.dur();sur={x:p[0],t,b:p[0],z:e.timeStamp};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'}else{const j=pinBul(...p);if(j!=null){pin={i:j,x0:p[0],y0:p[1],x:null};cv.setPointerCapture(e.pointerId);et=j;bebekler();kir=true}else sur0=p}});let sur0=null;
cv.addEventListener('pointermove',e=>{const p=nerede(e);if(sur){const x=t;t=kis(sur.t-(p[0]-sur.b)/SW,-.12,N-1+.12);hizT=t-x;kir=true;const j=kis(Math.round(t),0,N-1);if(j!==durak){durak=j;hed=j;boya();yaz();Z.sessiz(j)}return}
  if(pin){if(pin.x==null&&Math.hypot(p[0]-pin.x0,p[1]-pin.y0)<5)return;pin.x=p[0];pin.y=p[1]+14;const k=yakinIl(p[0],p[1]+8);if(k&&k!==B[pin.i].k)ata(pin.i,k,true);kir=true;return}
  if(e.pointerType==='touch')return;const k=p[1]<HM?ilBul(...p):null;if(k!==ust){ust=k;kir=true}cv.style.cursor=p[1]>Y1-8||pinBul(...p)!=null?'grab':k?'pointer':'default'});
const birak=e=>{if(sur){const p=nerede(e),az=Math.abs(p[0]-sur.x)<6;sur=null;cv.style.cursor='grab';if(az&&e.type==='pointerup'){const kam=(t+1)*SW-W*(tel?.93:.8);durakSec(Math.min(N-1,Math.floor((p[0]+kam)/SW)))}else durakSec(t+kis(hizT*9,-.6,.6));return}
  if(pin){const s=pin.x!=null;pin=null;kir=true;if(s){acik=true;yaz();adres()}return}
  if(sur0&&e.type==='pointerup'){const p=nerede(e);if(Math.hypot(p[0]-sur0[0],p[1]-sur0[1])<9){const k=yakinIl(...p);if(k)ilAc(k)}}sur0=null};
cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',birak);cv.addEventListener('pointerleave',()=>{if(ust){ust=null;kir=true}});
cv.addEventListener('keydown',e=>{const a={ArrowRight:1,ArrowLeft:-1,Home:-N,End:N}[e.key];if(!a)return;e.preventDefault();Z.dur();ipuKapat();durakSec(durak+a)});
const ipuKapat=()=>{acilis=false;$('#ipu').hidden=true};
// ---------- panel
function ata(i,k,surerken){B[i].k=k;orgu[i]=surerken?1:0;if(surerken){P[i][durak]=pano(B[i],durak);clearTimeout(ata.z);ata.z=setTimeout(()=>tazele(i),140)}else tazele(i);bebekler();yaz()}
function bebekler(){for(const i of[0,1]){const e=$('#b'+(i+1)),b=B[i];if(!e.firstChild){e.innerHTML=`<button type="button" class="kim"><i></i><span></span></button><div class="sec" role="group">${Object.entries(CI).map(([k,a])=>`<button type="button" data-v="${k}">${a}</button>`).join('')}</div>`;$('.kim',e).onclick=()=>{et=i;bebekler();kir=true;$('#ara input').value='';$('#ara input').focus({preventScroll:true})};secenek($('.sec',e),k=>{b.c=k;orgu[i]=0;tazele(i);bebekler();yaz();adres()})}
  $('.kim span',e).textContent=il[b.k].n;$('.kim',e).setAttribute('aria-pressed',i===et);$('.kim',e).setAttribute('aria-label',`Baby ${i+1}: ${il[b.k].n}. Press to change the province.`);$('.sec',e).setAttribute('aria-label',`Baby ${i+1}`);$$('.sec button',e).forEach(q=>q.setAttribute('aria-pressed',q.dataset.v===b.c))}
  const g=$('#ara input');if(g){g.placeholder=`Province of baby ${et+1}`;g.setAttribute('aria-label',`Search where baby ${et+1} is born`)}}
const yr=(b,d)=>de(il[b.k].n)+(d.c&&b.c?b.c==='k'?' for girls':' for boys':''),
 iki=(d,son='')=>{const[a,b]=B,p=yr(a,d),q=yr(b,d),x=d.yz(deg(a,d)),y=d.yz(deg(b,d));return p===q?`${x}${son} ${p}`:a.k===b.k?`${x}${son} ${p}, ${y} ${q.slice(-(b.c==='k'?9:8))}`:`${x}${son} ${p}, ${y} ${q}`},
 ikiB=(d,son='')=>{const[a,b]=B,x=d.yz(deg(a,d)),y=d.yz(deg(b,d));return D.bol[a.k]===D.bol[b.k]?`${x}${son} in the region both babies live in`:`${x}${son} in the first baby’s region, ${y} in the second’s`};
const CUM=[d=>`Babies who die before their first birthday, per 1,000 live births: ${iki(d)}.`,d=>`Of 100 five-year-olds, in preschool: ${iki(d)}.`,d=>`How many pupils are in an average primary school class? ${iki(d)}.`,d=>`How many pupils are in an average middle school class? ${iki(d)}.`,d=>`Of 100 seventeen-year-olds, enrolled in school: ${iki(d)}.`,d=>`If today’s enrolment holds, the time a child starting school can expect to spend there: ${iki(d,' years')}.`,d=>`Unemployed, of 100 people in the labour force: ${ikiB(d)}.`,d=>`Yearly income of the middle person: ${ikiB(d,' lira')}.`,d=>`Life expectancy: ${iki(d,' years')}.`];
const cinsNot=d=>(B[0].c||B[1].c)&&!d.c?' This number is not published separately for girls and boys.':'';
function yaz(){const d=DR[durak],[a,b]=B,an=il[a.k].n,bn=il[b.k].n;cv.setAttribute('aria-label',`Map of Turkey and two kilims. ${d.yy}. ${CUM[durak](d)} The left and right arrows change the age.`);
  const tb=`<table class="kars"><thead><tr><th>Age and measure</th><th>${an}${a.c?', '+CI[a.c].toLocaleLowerCase('tr'):''}</th><th>${bn}${b.c?', '+CI[b.c].toLocaleLowerCase('tr'):''}</th></tr></thead><tbody>${DR.map((q,j)=>`<tr${j===durak?' aria-current="true"':''}><td><button type="button" data-d="${j}">${q.yy==='Birth'||q.yy==='Lifespan'?'':q.yy+': '}${q.ad}<small>${q.bi}</small></button></td><td>${q.yz(deg(a,q))}</td><td>${q.yz(deg(b,q))}</td></tr>`).join('')}</tbody></table>`;
  const A=$('#a'),us=A.scrollTop;
  const bolNot=`<p class="kay">Unemployment and income are for the region, not the province. ${an}: ${bolge(a.k)}. ${bn}: ${bolge(b.k)}.</p><p class="kay">These are today’s averages. They are nobody’s fate, and not a forecast for the two representative babies.</p>`;
  const c1=`<p class="ne">${CUM[durak](d)}${cinsNot(d)}</p>`;
  if(acik){A.innerHTML=`<div class="bas"><h2>${an===bn?an:an+' and '+bn}</h2><button type="button" class="kapa" aria-label="Close">×</button></div>${c1}${tb}${bolNot}`;$('.kapa',A).onclick=kapa}
  else{A.innerHTML=`${c1}<h3>Try these</h3><ul class="cift">${CIFT.map((q,j)=>`<li><button type="button" data-c="${j}"><b>${q.b}</b><span>${q.m}</span></button></li>`).join('')}</ul><h3>The whole journey</h3>${tb}${bolNot}`;$$('[data-c]',A).forEach(q=>q.onclick=()=>{const z=CIFT[+q.dataset.c];[B[0].k,B[0].c,B[1].k,B[1].c]=z.v;acik=true;orgu=[0,0];tazele(0);tazele(1);bebekler();ipuKapat();durakSec(z.d);yaz();adres();sahneye()})}
  $$('[data-d]',A).forEach(q=>q.onclick=()=>{Z.dur();ipuKapat();durakSec(+q.dataset.d)});A.scrollTop=acik===yaz.o?us:0;yaz.o=acik}
const sahneye=()=>{const r=el.getBoundingClientRect();if(r.top<-40||r.bottom>innerHeight+200||r.top>innerHeight*.6)(tel?el:$('.sahne')).scrollIntoView({behavior:AZ?'auto':'smooth',block:tel?'center':'start'})};
const CIFT=[
 {v:[49,'k',35,'k'],d:4,b:'A girl in Muş, a girl in İzmir',m:`In school at 17: ${say(D.il[49].y17k)} and ${say(D.il[35].y17k)} girls of 100`},
 {v:[63,'',69,''],d:5,b:'Şanlıurfa and Bayburt',m:'The provinces with the shortest and longest expected schooling'},
 {v:[62,'k',62,'e'],d:8,b:'A girl and a boy in one province: Tunceli',m:`Life expectancy ${say(D.il[62].omurk,1)} and ${say(D.il[62].omure,1)} years`},
 {v:[4,'',34,''],d:2,b:'Ağrı and İstanbul',m:'This time the crowded class is in İstanbul'}];
const adres=()=>{const L=[];if(acik)L.push('il='+B[0].k+(B[0].c||'')+','+B[1].k+(B[1].c||''));if(durak)L.push('yas='+(DR[durak].a==='omur'?'omur':DR[durak].y));history.replaceState(null,'',L.length?'#'+L.join('&'):location.pathname+location.search)};
function ilAc(k,i=et){k=+k;if(!il[k])return;et=i;ipuKapat();acik=true;ata(i,k);adres()}
function kapa(){acik=false;yaz();adres()}
bebekler();arama($('#ara'),{yer:'Province of baby 1',ad:'Search provinces',liste:()=>IL.map(i=>({a:i.n,v:i.k})),sec:k=>ilAc(k)});bebekler();
let Z=null;{let ic=false;Z=zaman($('#z'),{bas:0,son:N-1,deger:0,hiz:2300,yaz:v=>DR[v].yy,isaret:[],degis:v=>{if(ic)return;ipuKapat();hed=v;durak=v;boya();yaz();adres()}});
  const r=$('#z input'),o=$('#z output');r.setAttribute('aria-label','Age');o.style.minWidth='4.1em';o.style.textAlign='end';Z.sessiz=v=>{r.value=v;o.textContent=DR[v].yy;r.setAttribute('aria-valuetext',DR[v].yy);r.style.setProperty('--o',v/(N-1)*100+'%')}}
// ---------- alt bölümler
const H=(a,b,n)=>({b,v:i=>D.il[i.k][a],y:i=>say(D.il[i.k][a],n),sayi:1});
tablo($('#t'),{sutun:[{b:'Province',v:i=>i.n},H('boh','Infant deaths',1),H('oo','In school at 5, %',1),H('si','Primary school class',1),H('so','Middle school class',1),H('y17','In school at 17, %',1),H('muh','School years',1),H('omur','Lifespan, years',1),{b:'Regional unemployment, %',v:i=>D.il[i.k].isz,y:i=>say(D.il[i.k].isz,1),sayi:1},{b:'Regional income, lira',v:i=>D.il[i.k].gelir,y:i=>say(Math.round(D.il[i.k].gelir/100)*100),sayi:1}],veri:()=>IL,sira:6,yon:1,ilk:15,tikla:i=>{ilAc(i.k);sahneye()}});
const BI='https://biruni.tuik.gov.tr/bolgeselistatistik/',VP='https://veriportali.tuik.gov.tr/tr/databrowser/tuik/TR,',MEB='https://sgb.meb.gov.tr/www/milli-egitim-istatistikleri-orgun-egitim-2025-2026/icerik/914';
$('#n').innerHTML=notlar([
{b:'Who are these babies?',m:'They are not two real children. Every number is today’s average for that province or region. Not every child born in a province lives the same life; there are large differences within each province too.'},
{b:'Today, not the future',m:'The figure at age 17 describes people who are 17 today, and the income at age 40 is today’s income. By the time babies born today reach those ages, the numbers will have changed.'},
{b:'Infant mortality rate',m:'Babies who died before their first birthday in a year, per thousand live births (2025). In small provinces a few deaths move the rate a lot: do not draw conclusions from a single year in places like Sinop and Tunceli.',u:[VP+'DF_OLUM_IL_BOH_C,1.0']},
{b:'In school',m:'Pupils of a given age as a share of the population of that age (net enrolment), school year 2025-2026. Turkish citizens only. The rate can shift if a pupil’s registered address and school are in different provinces; in Gümüşhane even the primary-age rate shows as 86%.',u:[MEB]},
{b:'Class size',m:'Pupils per class. A small class does not always mean a good school: classes are also small in provinces with shrinking populations or scattered villages.',u:[MEB]},
{b:'Expected years of schooling',m:'If today’s enrolment rates never changed, the years a child starting school would spend there, from primary to the end of higher education. It is not how long today’s adults studied. Open education counts too. Each bar on the kilim at age 22 is one year.',u:[VP+'DF_MUHTEMEL_EGITIM_SURE_ISCED_1_8,1.0']},
{b:'Regional figures',m:'Unemployment and income are not published by province; they exist for 26 regions. At those two stops, provinces in the same region share a colour. Unemployment is the share of the labour force aged 15 and over looking for work without finding it, 2025.',u:[BI]},
{b:'Income of the middle person',m:'If everyone in the region lined up by income, this is the yearly income of the person in the exact middle (the median), adjusted for household size. TÜİK publishes the regional poverty threshold; since that is 60% of the median, we worked the median out from it. 2025 survey, 2024 income, 2024 lira.',u:[BI]},
{b:'Life expectancy',m:'The average years a newborn would live if death rates of 2021-2023 did not change. This is the latest period published by province. It includes the earthquakes of 6 February 2023.',u:[BI]},]);
$('#k').innerHTML=[['TÜİK (Turkish Statistical Institute), Death and Causes of Death Statistics',VP+'DF_OLUM_IL_BOH_C,1.0','infant mortality rate by province, 2025'],['Ministry of National Education, Formal Education 2025-2026',MEB,'enrolment by age, pupils per class'],['TÜİK, Expected Years of Schooling',VP+'DF_MUHTEMEL_EGITIM_SURE_ISCED_1_8,1.0','by province and sex, 2025'],['TÜİK, Regional Statistics',BI,'unemployment 2025, poverty threshold 2025, life expectancy 2021-2023']].map(k=>`<li><a href="${k[1]}" target="_blank" rel="noopener">${k[0]}</a>: ${k[2]}</li>`).join('')+'<li>Province boundaries: geoBoundaries (CC BY 4.0).</li>';
// ---------- açılış
await Promise.all([document.fonts.load('900 40px Nunito','ğşıİçöü0'),document.fonts.load('600 16px Overpass','ğş'),document.fonts.load('700 18px Overpass','ğş')]).catch(()=>{});
const h0=new URLSearchParams(location.hash.slice(1));{const L=(h0.get('il')||'').split(',').map(s=>/^(\d+)([ke]?)$/.exec(s));let v=0;for(const i of[0,1])if(L[i]&&il[+L[i][1]]){B[i].k=+L[i][1];B[i].c=L[i][2]||'';v=1}if(v)acik=true;if(v&&!L[1]&&B[0].k===34)B[1].k=63;const y=h0.get('yas'),j=DR.findIndex(d=>y==='omur'?d.a==='omur':y&&d.y===+y);if(j>=0)durak=hed=j}
new ResizeObserver(boy).observe(el);boy();bebekler();boya();Z.sessiz(durak);t=AZ?hed:hed-1;yaz();$('.yuk')?.remove();requestAnimationFrame(dongu);
if(!location.hash)setTimeout(()=>{if(acilis){const p=$('#ipu');p.textContent=tel?'Pull the kilim left and they grow up. Move a baby to another province on the map.':'Pull the kilim left and they grow up. Drag the babies to other provinces.';p.hidden=false}},AZ?0:1900);
window.HARITA={yenidenSigdir:()=>{W=0;boy();kir=true},ilAc,kapa,durakSec,B,D,DR,cift:j=>$$('[data-c]')[j]?.click(),pin:i=>pinYer(i),kilim:()=>({Y1,Y2,SH,SW,t}),ara:h=>{t=h;hed=h}};window.NH=window.HARITA;
