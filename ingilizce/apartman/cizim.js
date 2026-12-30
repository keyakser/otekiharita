// Apartmanın çizimi: her daire kendi tohumuyla aynı kalır. Birim: hücre 100 x 78, pencere 80 x 54.
import{rasgele}from'../ortak/harita.js';
export const CW=100,CH=78,PX=10,PY=9,PW=80,PH=54,TAU=Math.PI*2;
const TEN=['#f2c9a1','#e8b48a','#d99d72','#c98a5f'],SAC=['#2b1b17','#3d2519','#59361f','#1c1a22','#7a4a26'],GIYSI=['#e2574c','#2f7f86','#f4f0e6','#3f5fa8','#e08a2e','#6d4a8e','#3f8f5b','#c94f7c','#22314f','#8a5a3a','#d8c14a','#7fb2c9'],PANT=['#26304a','#4a3a34','#5b6b8c','#2d2a33','#7c6a55'];
const DUVAR=['#ffc95c','#ffd074','#fdb94a','#f6c765','#ffb95c','#ffd68c','#f2bd62'],PERDE=['#fff3d6','#f6b26b','#e9775c','#fbe3b0','#c9dcc0','#ffd9c2','#b7d3e6'],ORTU=['#c94f7c','#2f7f86','#6d4a8e','#e8dcc0','#3f5fa8','#b5402f'];
const sec=(r,L)=>L[Math.floor(r()*L.length)];
export const kutu=(c,x,y,w,h,q,f)=>{c.beginPath();c.roundRect(x,y,w,h,q);if(f){c.fillStyle=f;c.fill()}};
const cizgi=(c,P,lw,s)=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=lw;c.strokeStyle=s;c.stroke()};
const daire=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()};
// --- insan: k 'kadin','erkek','cocuk','nine','dede','bebek' ; poz 'dur','otur','masa'
function kisi(c,x,y,h,o,t=0){const cocuk=o.k==='cocuk'||o.k==='bebek',r=h*(cocuk?.165:.12),sal=t?Math.sin(t*1.7+o.z*9)*h*.006:0,otur=o.poz==='otur',masa=o.poz==='masa',yas=o.k==='nine'||o.k==='dede';
  c.lineCap='round';c.lineJoin='round';const omuz=h*(cocuk?.12:o.k==='erkek'||o.k==='dede'?.145:.12),kal=h*(o.k==='kadin'||o.k==='nine'?.11:.095),kalcaY=otur?y-h*.27:y-h*.44,omY=kalcaY-h*.32+sal,bas=omY-h*.05-r;
  if(!masa){const lw=h*.095;if(o.etek&&!otur){c.beginPath();c.moveTo(x-kal*.9,kalcaY-h*.03);c.lineTo(x+kal*.9,kalcaY-h*.03);c.lineTo(x+kal*1.75,y-h*.13);c.lineTo(x-kal*1.75,y-h*.13);c.closePath();c.fillStyle=o.pant;c.fill();for(const s of[-1,1])cizgi(c,[[x+s*kal*.55,y-h*.13],[x+s*kal*.55,y-h*.02]],lw*.7,o.ten)}
    else for(const s of[-1,1])cizgi(c,otur?[[x+s*kal*.6,kalcaY],[x+s*kal*.95,kalcaY+h*.05],[x+s*kal*.95,y-h*.03]]:[[x+s*kal*.55,kalcaY-h*.02],[x+s*kal*.65,y-h*.03]],lw,o.pant);
    for(const s of[-1,1])cizgi(c,[[x+s*kal*(otur?.95:.65),y-h*.015],[x+s*kal*(otur?1.35:1.15),y-h*.012]],h*.05,'#2a2430')}
  // uzun saç / örtü arkası
  if(o.k==='kadin'&&!o.ortu&&o.uzun){c.beginPath();c.ellipse(x,bas+r*.55,r*1.22,r*1.55,0,0,TAU);c.fillStyle=o.sac;c.fill()}
  // gövde
  c.beginPath();c.moveTo(x-omuz,omY+h*.035);c.quadraticCurveTo(x-omuz,omY,x-omuz*.55,omY);c.lineTo(x+omuz*.55,omY);c.quadraticCurveTo(x+omuz,omY,x+omuz,omY+h*.035);c.lineTo(x+kal,kalcaY+h*.03);c.lineTo(x-kal,kalcaY+h*.03);c.closePath();c.fillStyle=o.ust;c.fill();
  if(o.desen){c.save();c.clip();c.fillStyle='#ffffff55';for(let i=0;i<4;i++)c.fillRect(x-omuz*1.2,omY+h*(.05+i*.08),omuz*2.4,h*.03);c.restore()}
  // kollar
  const kol=h*.07,el=(P)=>{cizgi(c,P,kol,o.ust);daire(c,...P[P.length-1],kol*.62,o.ten)};
  const a=o.kol||'dur',sl=a==='salla'?Math.sin((t||0)*5+o.z*7)*h*.05:0;
  el(a==='masa'?[[x-omuz,omY+h*.04],[x-omuz*1.35,omY+h*.2],[x-omuz*.5,omY+h*.25]]:a==='kucak'?[[x-omuz,omY+h*.04],[x-omuz*1.2,omY+h*.19],[x-omuz*.1,omY+h*.24]]:a==='bel'?[[x-omuz,omY+h*.04],[x-omuz*1.9,omY+h*.17],[x-kal,omY+h*.28]]:[[x-omuz,omY+h*.04],[x-omuz*1.25,omY+h*.18],[x-omuz*1.15,omY+h*.32]]);
  el(a==='salla'?[[x+omuz,omY+h*.04],[x+omuz*1.75,omY-h*.02],[x+omuz*1.75+sl,omY-h*.17]]:a==='masa'?[[x+omuz,omY+h*.04],[x+omuz*1.35,omY+h*.2],[x+omuz*.5,omY+h*.25]]:a==='kucak'?[[x+omuz,omY+h*.04],[x+omuz*1.2,omY+h*.19],[x+omuz*.1,omY+h*.24]]:a==='tel'?[[x+omuz,omY+h*.04],[x+omuz*1.6,omY+h*.14],[x+r*1.05,bas+r*.5]]:[[x+omuz,omY+h*.04],[x+omuz*1.25,omY+h*.18],[x+omuz*1.15,omY+h*.32]]);
  if(a==='kucak'&&o.tut){if(o.tut==='kitap'){kutu(c,x-h*.11,omY+h*.17,h*.22,h*.12,h*.01,'#b5402f');kutu(c,x-h*.095,omY+h*.18,h*.09,h*.1,0,'#fff6e0');kutu(c,x+h*.005,omY+h*.18,h*.09,h*.1,0,'#fff6e0')}else if(o.tut==='bebek'){kutu(c,x-h*.13,omY+h*.14,h*.27,h*.12,h*.06,'#fff6e0');daire(c,x-h*.1,omY+h*.17,h*.05,o.ten)}else if(o.tut==='orgu'){kutu(c,x-h*.08,omY+h*.2,h*.16,h*.14,h*.02,'#c94f7c');cizgi(c,[[x-h*.12,omY+h*.14],[x+h*.06,omY+h*.24]],h*.012,'#eee');cizgi(c,[[x+h*.12,omY+h*.14],[x-h*.06,omY+h*.24]],h*.012,'#eee')}}
  // boyun, baş
  c.fillStyle=o.ten;c.fillRect(x-r*.3,omY-h*.07,r*.6,h*.09);daire(c,x,bas,r,o.ten);c.fillStyle=o.sac;
  if(o.ortu){c.fillStyle=o.ortu;c.beginPath();c.arc(x,bas-r*.03,r*1.17,0,TAU);c.fill();c.beginPath();c.moveTo(x-r*1.1,bas);c.lineTo(x+r*1.1,bas);c.lineTo(x+r*1.25,omY+h*.06);c.lineTo(x-r*1.25,omY+h*.06);c.closePath();c.fill();c.beginPath();c.ellipse(x,bas+r*.1,r*.74,r*.84,0,0,TAU);c.fillStyle=o.ten;c.fill()}
  else if(o.k==='dede'){c.beginPath();c.arc(x,bas,r*1.03,Math.PI*.98,Math.PI*1.22);c.lineTo(x,bas);c.fill();c.beginPath();c.arc(x,bas,r*1.03,-Math.PI*.22,Math.PI*.02);c.lineTo(x,bas);c.fill();daire(c,x,bas+r*.02,r*.86,o.ten);c.fillStyle=o.sac;c.beginPath();c.ellipse(x,bas+r*.42,r*.42,r*.14,0,0,TAU);c.fill()}
  else{c.beginPath();c.arc(x,bas,r*1.06,Math.PI*1.02,-Math.PI*.02);c.quadraticCurveTo(x+r*.5,bas-r*.55,x-r*.1,bas-r*.42);c.quadraticCurveTo(x-r*.8,bas-r*.4,x-r*1.06,bas);c.fill();if(o.k==='nine')daire(c,x,bas-r*1.12,r*.42,o.sac);if(o.kuyruk)for(const s of[-1,1])daire(c,x+s*r*1.12,bas+r*.2,r*.34,o.sac)}
  daire(c,x-r*.34,bas+r*.14,r*.1,'#2a1c1c');daire(c,x+r*.34,bas+r*.14,r*.1,'#2a1c1c');if(yas&&o.gozluk){c.lineWidth=r*.08;c.strokeStyle='#4a3a3a';for(const s of[-1,1]){c.beginPath();c.arc(x+s*r*.35,bas+r*.14,r*.26,0,TAU);c.stroke()}}
  if(o.k!=='dede'){c.beginPath();c.arc(x,bas+r*.38,r*.25,.2,Math.PI-.2);c.lineWidth=r*.1;c.strokeStyle='#a5583f';c.stroke()}c.lineCap='butt'}
const insan=(r,k)=>{const yas=k==='nine'||k==='dede',ortu=k==='nine'?r()<.6:k==='kadin'&&r()<.33;return{k,z:r(),ten:sec(r,TEN),sac:yas?sec(r,['#e6e3dc','#cfcac2','#b9b4ad']):sec(r,SAC),ust:sec(r,GIYSI),pant:sec(r,PANT),desen:r()<.25,uzun:r()<.75,ortu:ortu?sec(r,ORTU):null,etek:k==='nine'||(k==='kadin'&&r()<.45),gozluk:r()<.5,kuyruk:k==='cocuk'&&r()<.42}};
// --- eşyalar (x sol, y taban)
const E={
  koltuk(c,x,y,w,f,g){kutu(c,x,y-19,w,15,4,g);kutu(c,x-2,y-14,6,12,2.5,f);kutu(c,x+w-4,y-14,6,12,2.5,f);kutu(c,x+3,y-10,w-6,7,2,f);c.fillStyle='#3a2a22';c.fillRect(x+2,y-2.4,2.4,2.4);c.fillRect(x+w-4.4,y-2.4,2.4,2.4)},
  masa(c,x,y,w){c.fillStyle='#8a4f2a';c.fillRect(x+3,y-13,2.2,13);c.fillRect(x+w-5.2,y-13,2.2,13);kutu(c,x,y-15.5,w,3,1,'#a9643a')},
  cay(c,x,y){c.fillStyle='#fff8e8';c.beginPath();c.ellipse(x,y,2.3,.7,0,0,TAU);c.fill();c.fillStyle='#b5301c';c.beginPath();c.moveTo(x-1.1,y-4);c.lineTo(x+1.1,y-4);c.lineTo(x+.65,y-2.3);c.lineTo(x+1,y-.3);c.lineTo(x-1,y-.3);c.lineTo(x-.65,y-2.3);c.closePath();c.fill()},
  tabak(c,x,y){c.fillStyle='#fff8e8';c.beginPath();c.ellipse(x,y-.4,3.4,1,0,0,TAU);c.fill();c.fillStyle='#d9772e';c.beginPath();c.ellipse(x,y-1,2,.8,0,0,TAU);c.fill()},
  lamba(c,x,y){cizgi(c,[[x,y],[x,y-30]],1,'#6b4a33');c.fillStyle='#6b4a33';c.fillRect(x-3,y-1.2,6,1.2);c.beginPath();c.moveTo(x-3.4,y-37);c.lineTo(x+3.4,y-37);c.lineTo(x+5.6,y-29);c.lineTo(x-5.6,y-29);c.closePath();c.fillStyle='#fff6d8';c.fill()},
  cicek(c,x,y,r){kutu(c,x-3,y-6,6,6,1,'#c4633a');for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42;c.save();c.translate(x+Math.cos(a)*5,y-6+Math.sin(a)*6.5);c.rotate(a);c.beginPath();c.ellipse(0,0,5.5,1.7,0,0,TAU);c.fillStyle=i%2?'#3f8f5b':'#2f7048';c.fill();c.restore()}},
  kitaplik(c,x,y,r){kutu(c,x,y-37,17,37,1,'#7a4526');for(let k=0;k<4;k++){c.fillStyle='#4e2b18';c.fillRect(x+1.4,y-35+k*9,14.2,7.6);let q=x+2;while(q<x+14){const w=1.2+r()*1.4;if(r()<.88){c.fillStyle=sec(r,GIYSI);const h=4.8+r()*2.2;c.fillRect(q,y-27.6+k*9-h,w,h)}q+=w+.25}}},
  tablo(c,x,y,r){const w=9+r()*7,h=7+r()*4;kutu(c,x-w/2,y,w,h,.5,'#7a4526');c.fillStyle=sec(r,['#bcd7e0','#f4e6c8','#cfe0c0']);c.fillRect(x-w/2+1,y+1,w-2,h-2);c.fillStyle=sec(r,GIYSI);c.beginPath();c.moveTo(x-w/2+1,y+h-1);c.lineTo(x-1,y+h*.4);c.lineTo(x+w/2-1,y+h-1);c.fill()},
  saat(c,x,y,t){daire(c,x,y,4,'#7a4526');daire(c,x,y,3.2,'#fff8e8');cizgi(c,[[x,y],[x+1.7,y-1]],.5,'#222');cizgi(c,[[x,y],[x,y-2.5]],.4,'#222')},
  dolap(c,x,y){kutu(c,x,y-34,15,34,1,'#dfe6ea');c.fillStyle='#a9b6bf';c.fillRect(x,y-22,15,.7);kutu(c,x+12,y-30,1,5,.5,'#8795a0');kutu(c,x+12,y-19,1,7,.5,'#8795a0')},
  ocak(c,x,y){kutu(c,x,y-15,24,15,1,'#c9793f');c.fillStyle='#fff3da';c.fillRect(x-1,y-16.5,26,2);kutu(c,x+3,y-12,8,9,1,'#3a3f4c');kutu(c,x+5,y-21,9,4.5,1.5,'#d9483b');c.fillStyle='#2a2f3b';c.fillRect(x+4,y-17.2,11,.9)},
  tv(c,x,y,p){c.fillStyle='#3a2a22';c.fillRect(x-9,y-7,18,7);kutu(c,x-10,y-20,20,12,1,'#1b1f2c');c.fillStyle=p>.5?'#8fd3ff':'#6fb7ea';c.fillRect(x-9,y-19,18,10);c.fillStyle='#ffffff88';c.beginPath();c.arc(x-3+p*4,y-14,2.4,0,TAU);c.fill()},
  // ısınma
  soba(c,x,y,t,on){c.lineCap='butt';cizgi(c,[[x,y-16],[x,-1]],3,'#5a5f6d');c.fillStyle='#737a8b';for(let q=y-20;q>0;q-=9)c.fillRect(x-1.9,q,3.8,1);kutu(c,x-6.5,y-17,13,14,2,'#4a3230');c.fillStyle='#33211f';c.fillRect(x-5.5,y-3,2,3);c.fillRect(x+3.5,y-3,2,3);const p=on?.75+.25*Math.sin((t||0)*9+x):.7;kutu(c,x-4,y-13,8,6.4,1,`rgba(255,${120+60*p|0},40,1)`);c.fillStyle=`rgba(255,220,120,${p})`;c.beginPath();c.moveTo(x-3,y-7);c.quadraticCurveTo(x-2.4,y-11.4,x-.5,y-12);c.quadraticCurveTo(x+.2,y-9,x+1.6,y-11);c.quadraticCurveTo(x+3.2,y-8.6,x+2.8,y-7);c.fill();kutu(c,x-7.5,y-18.4,15,1.8,.8,'#5d403d')},
  kombi(c,x,y){cizgi(c,[[x-3,y+14],[x-3,y+24]],.9,'#d08a4a');cizgi(c,[[x+3,y+14],[x+3,y+24]],.9,'#e8edf2');kutu(c,x-6.5,y,13,15,1.5,'#f6f8fa');kutu(c,x-3.5,y+9.5,7,3,.6,'#26304a');c.fillStyle='#4aa8ff';for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-2.6+i*1.9,y+12);c.quadraticCurveTo(x-2.4+i*1.9,y+9.6,x-1.7+i*1.9,y+9.2);c.quadraticCurveTo(x-1+i*1.9,y+9.8,x-.9+i*1.9,y+12);c.fill()}},
  petek(c,x,y){for(let i=0;i<7;i++)kutu(c,x+i*3,y-12,2.4,11,1,'#f6f8fa')},
  isitici(c,x,y){kutu(c,x-6,y-12,12,10,1.5,'#59606f');for(let i=0;i<3;i++){c.fillStyle='#ff8a3c';c.fillRect(x-4.6,y-10.4+i*2.8,9.2,1.2)}},
  modem(c,x,y,t){kutu(c,x-4,y-2.4,8,2.4,.6,'#f6f8fa');cizgi(c,[[x-3,y-2.4],[x-3.8,y-6.5]],.6,'#f6f8fa');cizgi(c,[[x+3,y-2.4],[x+3.8,y-6.5]],.6,'#f6f8fa');daire(c,x,y-1.2,.6,Math.sin((t||0)*8)>0?'#43e08a':'#1c8a50')}};
// daire kaydı -> çizilecek sahne (hep aynı)
export function sahne(d,no,il){const r=rasgele(no*7919+il*131+d.t*17+d.c*5+13),K=[],yasli=()=>insan(r,r()<.6?'nine':'dede');
  if(d.t===0)K.push(d.y?insan(r,r()<.74?'nine':'dede'):insan(r,r()<.5?'kadin':'erkek'));
  if(d.t===1)K.push(...(d.y?[insan(r,'nine'),insan(r,'dede')]:[insan(r,'kadin'),insan(r,'erkek')]));
  if(d.t===2)K.push(...(d.y&&!d.c?[insan(r,'nine'),insan(r,'dede')]:[insan(r,'kadin'),insan(r,d.y?'dede':'erkek')]));
  if(d.t===3)K.push(insan(r,d.y?'dede':'erkek'));if(d.t===4)K.push(insan(r,d.y?'nine':'kadin'));
  if(d.t===5)K.push(insan(r,'kadin'),insan(r,'erkek'),d.y?yasli():insan(r,r()<.5?'kadin':'erkek'));
  if(d.t===6)K.push(d.y?yasli():insan(r,r()<.5?'kadin':'erkek'),insan(r,r()<.5?'kadin':'erkek'));
  if((d.t===2||d.t===3||d.t===4)&&!d.c)K.push({...insan(r,r()<.5?'kadin':'erkek'),ortu:null,evlat:1}); // yetişkin çocuk
  const C=Array.from({length:d.c},()=>insan(r,'cocuk'));
  const n=K.length+C.length,duzen=n===1?sec(r,['koltuk','kitap','masa','mutfak','pencere']):n<=4?sec(r,['koltuk','masa','ayakta']):'ayakta';
  return{r0:Math.floor(r()*1e6),K,C,duzen,duvar:sec(r,DUVAR),perde:sec(r,PERDE),perdeA:r()<.2?.25:.12+r()*.06,koltuk:sec(r,[['#b5402f','#94301f'],['#2f7f86','#22636a'],['#6d4a8e','#543673'],['#c07b2c','#9c5f1c'],['#3f5fa8','#2f4a89']]),ters:r()<.5}}
// lit pencere içi; vur: öne çıkan ('cocuk','yasli','soba','kombi','net', null)
export function icerisi(c,d,s,vur,t=0){const r=rasgele(s.r0),W=PW,H=PH,y=H-3;c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,s.duvar);g.addColorStop(1,'#ec9a3c');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#b06a35';c.fillRect(0,H-8,W,8);c.fillStyle='#8d4f27';c.fillRect(0,H-8.6,W,1);c.fillStyle=sec(r,['#a83a2c','#2f6f77','#7a4a8a','#b8862c']);c.beginPath();c.ellipse(W/2,H-3.4,27,2.6,0,0,TAU);c.fill();
  const isl=W*(s.ters?.1:.9),kar=s.ters?1:-1,soluk=x=>{c.globalAlpha=vur&&!x?.42:1},yer=x=>s.ters?W-x:x;
  // tavan lambası
  c.fillStyle='#fff8dc';const lx=W/2;cizgi(c,[[lx,0],[lx,5]],.5,'#7a4526');c.beginPath();c.arc(lx,8,3.4,Math.PI,0);c.fill();const ig=c.createRadialGradient(lx,9,1,lx,9,30);ig.addColorStop(0,'#fff6cf66');ig.addColorStop(1,'#fffbe000');c.fillStyle=ig;c.fillRect(0,0,W,H);
  soluk(vur==='hep');
  // duvar
  const du=yer(30),q=r();if(s.duzen==='mutfak'||s.duzen==='pencere');else if(q<.4)E.tablo(c,du,9,r);else if(q<.6)E.saat(c,du,13,t);else{E.tablo(c,du-6,8,r);E.tablo(c,du+8,11,r)}
  // ısınma aracı köşede
  soluk(vur==='soba');if(d.f===0)E.soba(c,isl,y-2,t,1);else if(d.f===1){soluk(vur==='kombi');E.kombi(c,isl,9)}else{soluk(0);E.isitici(c,isl,y)}
  if(d.f===1&&vur==='kombi'){soluk(1);E.petek(c,s.ters?22:37,y)}
  const N=s.K.length+s.C.length,H1=42,poz=[];soluk(0);
  const ad=(o,x,yy,h,poz2,kol,tut)=>{const on=!vur||vur==='hep'||(vur==='cocuk'?o.k==='cocuk':vur==='yasli'?o.k==='nine'||o.k==='dede':0);if(on&&vur&&vur!=='hep'){c.globalAlpha=1;const p=c.createRadialGradient(x,yy-h*.5,1,x,yy-h*.5,h*.75);p.addColorStop(0,'#fffce8dd');p.addColorStop(1,'#fffce800');c.fillStyle=p;c.fillRect(x-h,yy-h*1.3,h*2,h*1.7)}soluk(on);kisi(c,x,yy,h,{...o,poz:poz2,kol,tut},t);soluk(0)};
  const boy=o=>H1*(o.k==='nine'?.88:o.k==='kadin'?.94:o.k==='dede'?.95:1);
  const cocuklar=(x0,x1)=>s.C.forEach((o,i)=>{const h=17+((o.z*97)%9)+(s.C.length<3?3:0),x=s.C.length===1?(x0+x1)/2:x0+(x1-x0)*i/(s.C.length-1);ad(o,x,y+1+(i%2),h,'dur',o.z<.4?'salla':o.z<.7?'bel':'dur')});
  if(s.duzen==='pencere'){soluk(0);E.cicek(c,yer(16),y,r);E.kitaplik(c,s.ters?52:14,y,r);ad(s.K[0],W*.5,y+13,54,'dur',s.K[0].z<.5?'tel':'kucak')}
  else if(s.duzen==='kitap'){E.kitaplik(c,yer(18)-8.5,y,r);E.koltuk(c,yer(48)-12,y,24,...s.koltuk);E.lamba(c,yer(31),y);ad(s.K[0],yer(48),y,boy(s.K[0]),'otur','kucak',d.y?'orgu':'kitap')}
  else if(s.duzen==='mutfak'){E.dolap(c,yer(26)-7,y);E.ocak(c,yer(48)-12,y);ad(s.K[0],yer(36),y+2,boy(s.K[0]),'dur','bel');kutu(c,yer(48)-12,10,24,9,1,'#e8a765')}
  else if(s.duzen==='masa'&&N<=4){const L=[...s.K],n=L.length,m=W/2-(s.ters?-4:4);L.forEach((o,i)=>ad(o,m+(n===1?0:(i-(n-1)/2)*(n>2?15:21)),y+4,boy(o)+2,'masa','masa'));soluk(0);E.masa(c,m-24,y+2,48);for(let i=0;i<n;i++){E.cay(c,m+(i-(n-1)/2)*15+5,y-13.6);E.tabak(c,m+(i-(n-1)/2)*15-3,y-13.4)}cocuklar(s.C.length>1?m-27:m+27,m+27)}
  else if(s.duzen==='koltuk'){const n=s.K.length,w=n===1?26:n===2?38:52,m=yer(44);E.koltuk(c,m-w/2,y,w,...s.koltuk);if(n<3)E.lamba(c,m-(w/2+7)*kar*-1,y);s.K.forEach((o,i)=>ad(o,m+(i-(n-1)/2)*15,y,boy(o),'otur',i%2?'dur':'kucak',i===0&&o.z<.35?'kitap':null));cocuklar(s.C.length>1?m-20:m+w/2+5,m+(s.C.length>1?20:w/2+5));}
  else{const n=s.K.length,m=yer(43),a=n===1?0:Math.min(15,48/n);if(n+s.C.length>3)E.koltuk(c,m-27,y-3,54,...s.koltuk);else E.cicek(c,yer(18),y,r);s.K.forEach((o,i)=>ad(o,m+(i-(n-1)/2)*a,y-1,boy(o),'dur',['kucak','salla','bel','dur'][(i+Math.floor(o.z*4))%4],i===0&&o.k==='kadin'&&s.C.length>2?'bebek':null));cocuklar(m-(s.C.length>1?6+s.C.length*4.6:-18),m+(s.C.length>1?6+s.C.length*4.6:18))}
  // modem
  const mx=yer(s.duzen==='pencere'?60:s.duzen==='kitap'?18:12),my=s.duzen==='kitap'?y-37.4:18;if(d.i){soluk(vur==='net');c.fillStyle='#7a4526';c.fillRect(mx-6,my,12,1.2);E.modem(c,mx,my,t);if(vur==='net'){c.globalAlpha=1;for(let i=1;i<4;i++){c.beginPath();c.arc(mx,my-5,i*4.2,-Math.PI*.8,-Math.PI*.2);c.lineWidth=1.6;c.strokeStyle='#1f6f4a';c.stroke()}}}
  c.globalAlpha=1;
  // perdeler
  const pw=W*s.perdeA;c.globalAlpha=.93;for(const z of[0,1]){const x0=z?W-pw:0;c.fillStyle=s.perde;c.beginPath();if(z){c.moveTo(W,0);c.lineTo(W-pw,0);c.quadraticCurveTo(W-pw*.95,H*.6,W-pw*.6,H);c.lineTo(W,H)}else{c.moveTo(0,0);c.lineTo(pw,0);c.quadraticCurveTo(pw*.95,H*.6,pw*.6,H);c.lineTo(0,H)}c.fill();c.strokeStyle='#00000018';c.lineWidth=.6;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x0+pw*i/4,0);c.lineTo(x0+(z?pw-(pw*(1-i/4))*.6:pw*i/4*.6),H);c.stroke()}}c.globalAlpha=1;c.fillStyle='#8a5a34';c.fillRect(0,0,W,1.6);
  c.restore()}
const giysi=(c,x,y,k,r)=>{c.fillStyle=k?sec(r,GIYSI):sec(r,GIYSI);const s=k?.62:1,q=r();if(q<.45){c.beginPath();c.moveTo(x-4.5*s,y);c.lineTo(x+4.5*s,y);c.lineTo(x+7*s,y+4*s);c.lineTo(x+4.6*s,y+5*s);c.lineTo(x+4.6*s,y+12*s);c.lineTo(x-4.6*s,y+12*s);c.lineTo(x-4.6*s,y+5*s);c.lineTo(x-7*s,y+4*s);c.fill()}else if(q<.75){c.beginPath();c.moveTo(x-3.6*s,y);c.lineTo(x+3.6*s,y);c.lineTo(x+4.4*s,y+14*s);c.lineTo(x+.9*s,y+14*s);c.lineTo(x,y+4*s);c.lineTo(x-.9*s,y+14*s);c.lineTo(x-4.4*s,y+14*s);c.fill()}else c.fillRect(x-5.5*s,y,11*s,13*s)};
// cephe: hücrenin duvarı, camı (karanlık), çerçeve; lit=true ise pencere içi de çizilir
export function hucre(c,d,s,kol,kat,lit,vur,t=0,canli=0,acik=false){if(acik)s={...s,perdeA:.09};const r=rasgele(s.r0+99),balkon=[1,4,5,8].includes(kol),B=6;
  c.fillStyle='#1d2846';c.fillRect(0,0,CW+.6,CH+.6);c.fillStyle='#24315a';c.fillRect(0,CH-4,CW+.6,4.6);c.fillStyle='#18213c';c.fillRect(0,CH-.8,CW+.6,1.4);
  if(kol%5===0){c.fillStyle='#1a2340';c.fillRect(0,0,3,CH)}
  if(lit){const g=c.createRadialGradient(CW/2,PY+PH/2,20,CW/2,PY+PH/2,66);g.addColorStop(0,'#ffcf5a70');g.addColorStop(1,'#ffcf5a00');c.fillStyle=g;c.fillRect(0,0,CW,CH)}
  // söve
  c.fillStyle=lit?'#4a4358':'#2f3d68';c.fillRect(PX-3.4,PY-3.4,PW+6.8,PH+6.8);
  c.save();c.translate(PX,PY);
  if(lit)icerisi(c,d,s,vur,t);else{const g=c.createLinearGradient(0,0,PW,PH);g.addColorStop(0,'#16203f');g.addColorStop(.5,'#0f1730');g.addColorStop(1,'#141d3a');c.fillStyle=g;c.fillRect(0,0,PW,PH);const pw=PW*s.perdeA;c.fillStyle='#33416e66';c.fillRect(0,0,pw,PH);c.fillRect(PW-pw,0,pw,PH);c.fillStyle='#8fa6dd14';c.beginPath();c.moveTo(PW*.3,0);c.lineTo(PW*.48,0);c.lineTo(PW*.26,PH);c.lineTo(PW*.08,PH);c.fill()}
  // doğrama
  c.fillStyle=lit?'#fff3d8':'#5a6a99';const orta=acik?.955:balkon?.62:.5;c.fillRect(PW*orta-.9,0,1.8,PH);if(balkon)c.fillRect(PW*orta-1.6,0,.7,PH);c.fillRect(0,0,PW,1.3);c.fillRect(0,PH-1.6,PW,1.6);c.fillRect(0,0,1.3,PH);c.fillRect(PW-1.3,0,1.3,PH);c.restore();
  // soba borusu dışarı, doğalgaz bacası
  const dx=s.ters?PX-6:PX+PW+1;if(d.f===0){const bx=s.ters?4.5:CW-4.5;c.lineCap='butt';c.lineJoin='round';cizgi(c,[[s.ters?PX+6:PX+PW-6,PY+3.5],[bx,PY+3.5],[bx,PY-6]],3.2,'#79809a');c.fillStyle='#8f97b2';c.fillRect(bx-3.4,PY-8.2,6.8,2.2);c.fillStyle='#565d78';c.fillRect(bx-2.6,PY-1,5.2,1)}
  else if(d.f===1){kutu(c,dx-1,PY+8,6,4,1.4,'#c5cde0');c.fillStyle='#8a94b0';c.fillRect(dx+(s.ters?-1:4),PY+8.6,1,2.8)}
  if(balkon){const y=PY+PH+4,yk=17,tip=Math.floor(r()*4),n=11;c.fillStyle='#0c122699';c.fillRect(0,y+3.4,CW,2.6);
    // çamaşır ya da eşya, korkuluğun önünde
    c.fillStyle='#3a4a7c';c.fillRect(-1,y,CW+2,4);
    if(tip===0){for(let i=0;i<=16;i++){c.fillStyle='#7f8dbb';c.fillRect(2+i*6-.4,y-yk,.8,yk)}c.fillRect(0,y-yk-1.2,CW,1.6)}else if(tip===1){c.fillStyle='#8fb4e02e';c.fillRect(1,y-yk+1,CW-2,yk-1);c.fillStyle='#a6b4dd';c.fillRect(0,y-yk-1,CW,1.7);for(const i of[0,33,66,98.6])c.fillRect(i,y-yk,1.2,yk)}else if(tip===2){kutu(c,0,y-yk,CW,yk+.5,0,'#314070');c.fillStyle='#3e4f86';for(let i=0;i<5;i++)kutu(c,4+i*19,y-yk+4,16,yk-7,1,'#26335c');c.fillStyle='#4a5c96';c.fillRect(-1,y-yk-1.4,CW+2,2)}else{for(let i=0;i<8;i++){c.beginPath();c.arc(7+i*12.3,y-yk/2,5.6,0,TAU);c.lineWidth=.9;c.strokeStyle='#7f8dbb';c.stroke()}c.fillStyle='#7f8dbb';c.fillRect(0,y-yk-1.2,CW,1.6);c.fillRect(0,y-1.4,CW,1)}
    const q=r();if(q<.5){const yy=y-yk-5;cizgi(c,[[2,yy],[CW/2,yy+1.6],[CW-2,yy]],.5,'#a6b4dd');const m=4+Math.floor(r()*4);for(let i=0;i<m;i++){const x=12+i*(76/(m-1)),sx=canli?Math.sin(t*1.6+i*.9)*.05:0;c.save();c.translate(x,yy+1);c.transform(1,0,sx,1,0,0);c.globalAlpha=lit?1:.62;giysi(c,0,0,d.c>0&&r()<.5,r);c.restore()}c.globalAlpha=1}
    else if(q<.75){for(let i=0;i<4;i++){const x=12+i*24+r()*6;kutu(c,x-4,y-yk-3.4,8,4,1,'#a5533a');for(let j=0;j<4;j++)daire(c,x-3+j*2,y-yk-5-r()*3,2,sec(r,['#3f8f5b','#2f7048','#d8637f','#3f8f5b']))}}
    if(r()<.35){const x=r()<.5?10:CW-10;canak(c,x,y-yk-7,6.5,r()<.5?1:-1)}
  }else{c.fillStyle='#3a4a7c';c.fillRect(PX-5,PY+PH+3,PW+10,2.6);const q=r();if(q<.38){kutu(c,PX+(r()<.5?2:PW-22),PY+PH+6,20,8.4,1,'#8f9cc4');}else if(q<.72)for(let i=0;i<3;i++){const x=PX+10+i*26+r()*6;kutu(c,x-4,PY+PH-1.4,8,4.4,1,'#a5533a');for(let j=0;j<4;j++)daire(c,x-3+j*2,PY+PH-3-r()*3,1.9,sec(r,['#3f8f5b','#2f7048','#e2a33c','#d8637f']))}
    if(r()<.16)canak(c,PX+PW+4,PY+PH-4,6,1)}
}
export function canak(c,x,y,r,yon=1){cizgi(c,[[x,y],[x-yon*r*.3,y+r*1.3]],r*.16,'#7884aa');c.save();c.translate(x,y);c.rotate(-.5*yon);c.beginPath();c.ellipse(0,0,r*.55,r,0,0,TAU);c.fillStyle='#d5dbec';c.fill();c.beginPath();c.ellipse(yon*r*.14,0,r*.4,r*.82,0,0,TAU);c.fillStyle='#aab4d0';c.fill();c.restore();cizgi(c,[[x,y],[x+yon*r*.95,y-r*.35]],r*.1,'#d5dbec');daire(c,x+yon*r*.95,y-r*.35,r*.16,'#eef2fb')}
export function kepenk(c,p){if(p<=0)return;const h=PH*p;c.fillStyle='#6f7da8';c.fillRect(PX,PY,PW,h);c.fillStyle='#55628d';for(let y=PY+h-3.4;y>PY-3;y-=3.6)c.fillRect(PX,Math.max(PY,y),PW,.9);c.fillStyle='#8996bf';c.fillRect(PX,PY+h-2,PW,2)}
export function duman(c,d,s,t,i){if(d.f!==0)return;const x=s.ters?4.5:CW-4.5,y=PY-9;for(let k=0;k<5;k++){const u=((t*.23+k/5+i*.137)%1),a=(1-u)*.34*Math.min(1,u*6);c.globalAlpha=a;daire(c,x+Math.sin(u*5+i+k)*4*u+u*13,y-u*34,2+u*7,'#c9d2ea')}c.globalAlpha=1}
export function araba(c,x,y,i,on){const f=['#d8483b','#e9edf5','#4a5a86','#aeb8d2','#2f7f86','#f0b13c','#7a87ad','#e9edf5'][i*7%8];c.save();c.translate(x,y);c.globalAlpha=on?1:.62;kutu(c,0,-9,30,7,2.4,f);c.beginPath();c.moveTo(6,-8.6);c.lineTo(9.6,-14);c.lineTo(20.4,-14);c.lineTo(25,-8.6);c.fill();c.fillStyle=on?'#ffe9a8':'#1a2344';c.beginPath();c.moveTo(8.2,-9);c.lineTo(10.6,-12.8);c.lineTo(14.4,-12.8);c.lineTo(14.4,-9);c.fill();c.beginPath();c.moveTo(15.6,-9);c.lineTo(15.6,-12.8);c.lineTo(19.7,-12.8);c.lineTo(22.8,-9);c.fill();daire(c,7,-2.4,2.7,'#0b1024');daire(c,23,-2.4,2.7,'#0b1024');daire(c,7,-2.4,1.1,'#8a94b0');daire(c,23,-2.4,1.1,'#8a94b0');c.globalAlpha=1;if(on){daire(c,29.4,-6.4,1.3,'#fff6cf');const g=c.createLinearGradient(30,0,41,0);g.addColorStop(0,'#fff0b0aa');g.addColorStop(1,'#fff0b000');c.fillStyle=g;c.beginPath();c.moveTo(30,-7);c.lineTo(41,-10);c.lineTo(41,-1);c.lineTo(30,-5);c.fill()}else daire(c,.8,-6.4,1,'#b5402f');c.restore()}
