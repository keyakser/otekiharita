// Türkiye 100 daireli bir apartman olsaydı. Veri: araclar/apartman.py -> veri.json (82 apartman x 100 daire)
import{$,$$,al,say,yuz,kacis,arama,cubuklar,tablo,notlar,secenek,siraIl,sade,rasgele,AZ}from'../ortak/harita.js';
import{CW,CH,PX,PY,PW,PH,TAU,sahne,hucre,icerisi,canak,kepenk,duman,araba,kutu}from'./cizim.js';
const[D,ham]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url))]);
// --- iller (billboard haritası)
const IL=ham.map(f=>{const h=f.r.map(r=>{let x=r[0]/8,y=r[1]/8;const L=[[x,y]];for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;L.push([x,y])}return L});return{k:f.k,n:f.n,o:f.o,h}}).sort(siraIl),il=Object.fromEntries(IL.map(i=>[i.k,i]));
const TX=IL.flatMap(i=>i.h.flat()),X0=Math.min(...TX.map(p=>p[0])),X1=Math.max(...TX.map(p=>p[0])),Y0=Math.min(...TX.map(p=>p[1])),Y1=Math.max(...TX.map(p=>p[1])),TW=X1-X0,TH=Y1-Y0;
for(const i of IL){i.p=new Path2D();for(const r of i.h){r.forEach((p,n)=>i.p[n?'lineTo':'moveTo'](p[0]-X0,p[1]-Y0));i.p.closePath()}}
const ilBul=(x,y)=>{let e=null,u=70;for(const f of IL){let v=false;for(const r of f.h)for(let i=0,j=r.length-1;i<r.length;j=i++){const p=r[i],q=r[j];if(p[1]-Y0>y!==q[1]-Y0>y&&x<(q[0]-p[0])*(y-p[1]+Y0)/(q[1]-p[1])+p[0]-X0)v=!v}if(v)return f.k;const d=Math.hypot(f.o[0]-X0-x,f.o[1]-Y0-y);if(d<u){u=d;e=f.k}}return e};
// --- veri
const GS=['tek','cocuk','yasli','yalniz','ebeveyn','genis','kira','kati','gaz','tuvalet','net','oto'],coz={};
const daireler=k=>coz[k]||=Array.from({length:100},(_,i)=>{const s=D.il[k].d.substr(i*7,7);return{t:+s[0],c:+s[1],y:+s[2],m:+s[3],f:+s[4],w:+s[5],i:+s[6]}});
const g=(k,q)=>D.il[k].g[GS.indexOf(q)];
const ad=k=>k?il[k].n:'Türkiye';
// sayı ekleri: 28’i, 28’inde, 28’inin
const EK=n=>{const u=n%10,o=n%100;return n===0?'ı':u?['','i','si','ü','ü','i','sı','si','i','u'][u]:o?({10:'u',20:'si',30:'u',40:'ı',50:'si',60:'ı',70:'i',80:'i',90:'ı'})[o]:'ü'};
const INCE={i:'e',ı:'a',u:'a',ü:'e'},de=n=>{const e=EK(n);return`${n}’${e}n${'d'}${INCE[e.at(-1)]}`},nin=n=>{const e=EK(n);return`${n}’${e}n${e.at(-1)}n`},si=n=>`${n}’${EK(n)}`;
const BL=['','İstanbul','Batı Marmara','Ege','Doğu Marmara','Batı Anadolu','Akdeniz','Orta Anadolu','Batı Karadeniz','Doğu Karadeniz','Kuzeydoğu Anadolu','Ortadoğu Anadolu','Güneydoğu Anadolu'];
// d: evet mi; b: düğme; kisa: tabela; cumle(n); vur: öne çıkan; alt: açıklama
const Q={hepsi:{b:'Herkes evde',d:()=>true,kisa:'hane',cumle:()=>'100 dairenin hepsinde ışık yanıyor.'},
 cocuk:{b:'Kaçında çocuk var?',d:d=>d.c>0,vur:'cocuk',kisa:'dairede çocuk var',tb:'Çocuk',cumle:n=>`100 dairenin ${de(n)} 18 yaşından küçük en az bir çocuk var.`,yil:2025},
 tek:{b:'Tek başına yaşayan',d:d=>d.t===0,vur:'hep',kisa:'dairede tek kişi var',tb:'Tek kişi',cumle:n=>`100 dairenin ${de(n)} tek kişi yaşıyor.`,yil:2025},
 yasli:{b:'Kaçında yaşlı var?',d:d=>d.y>0,vur:'yasli',kisa:'dairede yaşlı var',tb:'Yaşlı',cumle:n=>`100 dairenin ${de(n)} 65 yaşında ya da daha yaşlı biri var.`,yil:2025},
 yalniz:{b:'Yalnız yaşayan yaşlı',d:d=>d.t===0&&d.y>0,vur:'yasli',kisa:'yaşlı tek başına',tb:'Yalnız yaşlı',cumle:n=>`100 dairenin ${de(n)} bir yaşlı tek başına yaşıyor.`,yil:2025},
 ebeveyn:{b:'Tek ebeveyn',d:d=>d.t===3||d.t===4,vur:'hep',kisa:'dairede tek ebeveyn var',tb:'Tek ebeveyn',cumle:n=>`100 dairenin ${de(n)} çocuklar yalnız annesiyle ya da yalnız babasıyla yaşıyor.`,yil:2025,alt:'Çocuk sözü burada her yaştan evladı kapsıyor.'},
 genis:{b:'Geniş aile',d:d=>d.t===5,vur:'hep',kisa:'dairede geniş aile var',tb:'Geniş aile',cumle:n=>`100 dairenin ${de(n)} geniş aile yaşıyor.`,yil:2025,alt:'En az bir çekirdek aile ile birlikte başka kişiler: dede, nine, gelin, damat, hala, amca…'},
 kira:{b:'Kaçı kiracı?',d:d=>d.m===1,vur:'hep',kisa:'daire kirada',tb:'Kiracı',cumle:n=>`100 dairenin ${si(n)} kirada.`,yil:2021},
 kati:{b:'Kömür ya da odun',d:d=>d.f===0,vur:'soba',kisa:'daire kömür, odun yakıyor',tb:'Kömür, odun',cumle:n=>`100 dairenin ${si(n)} kömür, odun gibi katı yakıtla ısınıyor.`,yil:2021},
 gaz:{b:'Doğalgaz',d:d=>d.f===1,vur:'kombi',kisa:'daire doğalgazlı',tb:'Doğalgaz',cumle:n=>`100 dairenin ${si(n)} doğalgazla ısınıyor.`,yil:2021},
 tuvalet:{b:'Tuvaleti dışarıda',d:d=>d.w>0,vur:'hep',kisa:'dairenin tuvaleti dışarıda',tb:'Tuvalet dışarıda',cumle:n=>n?`100 dairenin ${nin(n)} tuvaleti evin dışında ya da hiç yok.`:'100 dairenin hepsinin tuvaleti içeride.',yil:2021},
 net:{b:'İnternet',d:d=>d.i>0,vur:'net',kisa:'dairede internet var',tb:'İnternet',cumle:n=>`100 dairenin ${de(n)} internet var.`,yil:2026,bolge:1},
 oto:{b:'Kaç otomobil?',d:()=>false,kisa:'otomobil',tb:'Otomobil',cumle:n=>`100 daireye ${n} otomobil düşüyor.`,yil:2025}};
const SQ=Object.keys(Q).filter(q=>q!=='hepsi');
const kac=(k,q)=>q==='oto'?Math.round(g(k,'oto')):daireler(k).filter(Q[q].d).length;
// --- durum
let soru='hepsi',secili=0,yan=null,daire=null; // daire: {b:bina sırası, n:0-99}
const H=$('#h'),cv=document.createElement('canvas'),c=cv.getContext('2d');H.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');
let W=0,Y=0,dp=1,kir=true,tel=false;const kirlet=()=>{kir=true};
const BW=CW*10,BH=CH*10,ARA=150,ZH=86,YOL=118; // bina, iki bina arası, zemin kat, cadde
const pano=()=>yan!=null?{h:tel?640:400,w:tel?1500:1160}:tel?{h:350,w:1000}:{h:212,w:880};
const binalar=()=>yan!=null?[secili,yan]:[secili];
const binaX=b=>b*(BW+ARA),genis=()=>yan!=null?BW*2+ARA:BW;
const TAB=()=>yan!=null?150:0; // iki binada her çatıda sayı tabelası
const dunya=()=>{const p=pano();return[-64,-(p.h+TAB()+(yan!=null?96:58)),genis()+64,BH+ZH+YOL+6]};
let kam={x:0,y:0,s:1},ucus=null;
const sigdir=k=>{const w=k[2]-k[0],h=k[3]-k[1],s=Math.min(W/w,Y/h);return{s,x:(k[0]+k[2])/2,y:k===null?0:h*s<Y-2&&k.taban?k[3]-Y/2/s:(k[1]+k[3])/2}};
const evKam=()=>{const k=dunya();k.taban=1;return sigdir(k)},dKam=n=>{const x=binaX(n.b)+(n.n%10)*CW,y=(9-Math.floor(n.n/10))*CH,m=tel?8:26;return sigdir([x-m,y-m*.7,x+CW+m,y+CH+m*.7])};
const git=(h,ms=900)=>{if(AZ||!ms){kam={...h};ucus=null}else ucus={a:{...kam},b:h,t:performance.now(),ms};kirlet()};
const yakin=()=>kam.s>evKam().s*1.25;
// binaların içerik durumu
const B=[0,1].map(()=>({k:null,L:null,S:null,isik:new Float32Array(100),hedef:new Float32Array(100),bas:new Float64Array(100),kep:null,K0:null,K1:null,oto:0,otoIsik:0,otoH:0}));
const kurBina=(b,k)=>{const o=B[b];o.k=k;o.L=daireler(k);o.S=o.L.map((d,i)=>sahne(d,i,k));o.K0=o.K1=null;o.oto=Math.round(g(k,'oto'));o.otoT=performance.now()};
const isikKur=(b,hemen,gec=0)=>{const o=B[b],t=performance.now(),f=Q[soru].d,r=rasgele(soru.length*31+b);o.L.forEach((d,i)=>{const h=f(d)?1:0;o.hedef[i]=h;o.bas[i]=t+gec+(hemen?0:r()*750);if(hemen)o.isik[i]=h});o.otoH=soru==='oto'?1:0;if(hemen)o.otoIsik=o.otoH;kirlet()};
// --- önbellek: bir kez karanlık, bir kez ışıklı
const onbellek=o=>{const s=evKam().s*dp;for(const[ad2,lit]of[['K0',0],['K1',1]]){const q=o[ad2]&&o.on===s&&o.sor===soru?o[ad2]:null;if(q)continue;const e=document.createElement('canvas');e.width=Math.ceil(BW*s);e.height=Math.ceil(BH*s);const x=e.getContext('2d');for(let i=0;i<100;i++){x.setTransform(s,0,0,s,(i%10)*CW*s,(9-Math.floor(i/10))*CH*s);x.save();x.beginPath();x.rect(0,0,CW+.5,CH+.5);x.clip();hucre(x,o.L[i],o.S[i],i%10,Math.floor(i/10),lit,Q[soru].vur);x.restore()}o[ad2]=e}o.on=s;o.sor=soru};
const dur0=o=>o.on!==evKam().s*dp||o.sor!==soru||!o.K1;
// --- arka plan: gökyüzü, ay, yıldız, uzaktaki evler
const YIL=(()=>{const r=rasgele(7);return Array.from({length:150},()=>[r(),r()*.72,r()*1.1+.35,r()])})(),UZAK=(()=>{const r=rasgele(21),L=[];let x=-2600;while(x<4800){const w=90+r()*150;L.push({x,w,h:120+r()*420,p:Array.from({length:14},()=>[r(),r(),r()])});x+=w+(r()<.3?20:-4)}return L})();
const gok=()=>{const q=c.createLinearGradient(0,0,0,Y);q.addColorStop(0,'#080d20');q.addColorStop(.62,'#141d3c');q.addColorStop(1,'#232e59');c.fillStyle=q;c.fillRect(0,0,W,Y);const z=Math.min(1,evKam().s/kam.s*1.6);c.fillStyle='#fff6dc';for(const[x,y,r,a]of YIL){c.globalAlpha=(.25+a*.6)*z;c.beginPath();c.arc(x*W,y*Y,r,0,TAU);c.fill()}
  c.globalAlpha=z;const ax=tel?W*.93:W*.075,ay=tel?20:58,ar=tel?11:24;c.beginPath();c.arc(ax,ay,ar,0,TAU);c.fillStyle='#fff1c9';c.fill();c.beginPath();c.arc(ax-ar*.42,ay-ar*.16,ar*.86,0,TAU);c.fillStyle='#0b1128';c.fill();c.globalAlpha=1};
const dunyaKur=()=>c.setTransform(kam.s*dp,0,0,kam.s*dp,(W/2-kam.x*kam.s)*dp,(Y/2-kam.y*kam.s)*dp);
const YUV=(k,q)=>q==='oto'?Math.round(g(k,'oto')):kac(k,q);
const karis=(a,b,u)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*u)).join()})`;
const RM=[[38,51,98],[97,86,110],[214,138,74],[255,207,90],[255,240,190]],renk=u=>{const q=Math.max(0,Math.min(1,u))*(RM.length-1),i=Math.min(RM.length-2,Math.floor(q));return karis(RM[i],RM[i+1],q-i)};
let olcek=null;const olc=()=>{if(soru==='hepsi'){olcek=null;return}const L=IL.map(i=>g(i.k,soru));olcek=[Math.min(...L),Math.max(...L)]};
let panoIl=null;
const yazi=(t,x,y,p,f,k=800,a='left',aile='"Darker Grotesque"')=>{c.font=`${k} ${p}px ${aile},sans-serif`;c.textAlign=a;c.fillStyle=f;c.fillText(t,x,y);return c.measureText(t).width};
const panoYer=()=>{const p=pano(),x=genis()/2-p.w/2,y=-(p.h+TAB()+(yan!=null?62:34)),mh=p.h-(tel?44:30)*(yan!=null?1.6:1),mw=mh*TW/TH,tek=yan==null;const mW=tek?Math.min(mw,p.w*(tel?.66:.535)):Math.min(mw,p.w-60);return{...p,x,y,mW,mx:tek?x+p.w-mW-(tel?20:16):x+p.w/2-mW/2,my:y+(p.h-mW*TH/TW)/2-(tel?8:4)}};
const ciztPano=()=>{const p=panoYer();c.fillStyle='#4a5887';const bacak=yan!=null?[BW-70,BW+ARA+70]:[p.x+60,p.x+p.w/3,p.x+p.w*2/3,p.x+p.w-60];for(const x of bacak){const alt=yan!=null?-6:-12;c.fillRect(x-4,p.y+p.h-4,8,alt-(p.y+p.h-4))}c.strokeStyle='#4a5887';c.lineWidth=3;if(yan==null)for(let i=0;i<3;i++){const a=bacak[i],b=bacak[i+1];c.beginPath();c.moveTo(a,p.y+p.h);c.lineTo(b,-12);c.moveTo(b,p.y+p.h);c.lineTo(a,-12);c.stroke()}
  kutu(c,p.x-7,p.y-7,p.w+14,p.h+14,8,'#5a699b');kutu(c,p.x,p.y,p.w,p.h,4,'#090e20');
  c.save();c.translate(p.mx,p.my);const s=p.mW/TW;c.scale(s,s);for(const i of IL){c.fillStyle=olcek?renk((g(i.k,soru)-olcek[0])/(olcek[1]-olcek[0]||1)):binalar().includes(i.k)?'#ffcf5a':'#3a4a80';c.fill(i.p);c.lineWidth=1.3/s;c.strokeStyle='#090e20';c.stroke(i.p)}
  for(const[k,f]of[[panoIl,'#ffffff'],[yan,'#8fd3ff'],[secili||null,'#ffffff']])if(k){c.lineWidth=(k===panoIl?2:3.4)/s;c.strokeStyle='#090e20';c.lineJoin='round';c.lineWidth=7/s;c.stroke(il[k].p);c.lineWidth=(k===panoIl?2:3.4)/s;c.strokeStyle=f;c.stroke(il[k].p)}c.restore();
  // led ızgarası
  c.strokeStyle='#090e2066';c.lineWidth=.8;c.beginPath();for(let x=p.x+6;x<p.x+p.w;x+=6){c.moveTo(x,p.y);c.lineTo(x,p.y+p.h)}for(let y=p.y+6;y<p.y+p.h;y+=6){c.moveTo(p.x,y);c.lineTo(p.x+p.w,y)}c.stroke();
  const kucuk=tel?30:19;c.textBaseline='alphabetic';
  if(yan==null){const n=Math.round(panoSay),x=p.x+(tel?26:24),w=p.mx-x-14;let b=p.h*(tel?.56:.8);const t=String(n);c.font=`800 ${b}px "Darker Grotesque",sans-serif`;const gw=c.measureText(t).width;if(gw>w)b*=w/gw;yazi(t,x-b*.03,p.y+p.h*(tel?.5:.63),b,'#ffcf5a');let f=tel?40:29;const L=Q[soru].kisa.split(' ');let S=[''];c.font=`800 ${f}px "Darker Grotesque",sans-serif`;for(const q of L){const d=(S.at(-1)+' '+q).trim();if(c.measureText(d).width>w&&S.at(-1))S.push(q);else S[S.length-1]=d}S.forEach((q,i)=>yazi(q,x,p.y+p.h*(tel?.5:.63)+f*(1.02+i*.78),f,'#fdf3dc'))}
  if(olcek){const gw=tel?150:110,gx=p.mx+(tel?6:4),gy=p.y+p.h-(tel?24:17),bi=soru==='oto'?'':'';for(let i=0;i<gw;i+=2){c.fillStyle=renk(i/gw);c.fillRect(gx+(tel?46:34)+i,gy-(tel?17:11),2.4,tel?17:11)}yazi(say(olcek[0]),gx+(tel?40:29),gy,kucuk,'#fdf3dc',700,'right','Overpass');yazi(say(olcek[1])+bi,gx+(tel?52:39)+gw,gy,kucuk,'#fdf3dc',700,'left','Overpass')}
  if(yan!=null){let f=tel?78:54;yazi(Q[soru].b,p.x+p.w/2,p.y-22,f,'#fdf3dc',800,'center')}};
let panoSay=0;
const zeminKat=(o,b)=>{const x=binaX(b),y=BH,k=o.k;c.fillStyle='#18213c';c.fillRect(x-10,y,BW+20,ZH);c.fillStyle='#2c3a68';c.fillRect(x-14,y,BW+28,7);
  // kapı
  const kx=x+BW/2;c.fillStyle='#ffcf5a22';c.beginPath();c.moveTo(kx-44,y+22);c.lineTo(kx+44,y+22);c.lineTo(kx+74,y+ZH+20);c.lineTo(kx-74,y+ZH+20);c.fill();kutu(c,kx-38,y+30,76,ZH-30,2,'#ffd98a');c.fillStyle='#8a4f2a';c.fillRect(kx-36,y+32,34,ZH-32);c.fillRect(kx+2,y+32,34,ZH-32);c.fillStyle='#ffe9b0';c.fillRect(kx-31,y+37,24,ZH-46);c.fillRect(kx+7,y+37,24,ZH-46);c.fillStyle='#ffd98a';c.fillRect(kx-5,y+58,3,12);c.fillRect(kx+2,y+58,3,12);
  // dükkânlar
  const DK=[['Fırın','#e08a2e',-405],['Bakkal','#2f7f86',-207],['Terzi','#8a4a7a',207],['Berber','#b5402f',405]];for(const[a,f,dx]of DK){const X=kx+dx,isik=a==='Bakkal'||a==='Fırın';kutu(c,X-92,y+13,184,17,2,f);yazi(a,X,y+27,19,'#fff6e2',800,'center');kutu(c,X-88,y+34,176,ZH-40,1,isik?'#f7bf5e':'#121a34');c.fillStyle=isik?'#b8762f':'#1b2547';for(let i=0;i<3;i++)c.fillRect(X-84,y+44+i*13,isik?120:168,2);if(isik){for(let j=0;j<2;j++)for(let i=0;i<12;i++){c.fillStyle=a==='Fırın'?['#a4602a','#c98240'][i%2]:['#c94f3c','#3f8f5b','#f4f0e6','#3f5fa8'][(i+j)%4];if(a==='Fırın'){c.beginPath();c.ellipse(X-78+i*10,y+42+j*13,4.6,2.6,0,0,TAU);c.fill()}else c.fillRect(X-82+i*10,y+35+j*13,6,9)}}else{c.fillStyle='#2a3562';for(let i=0;i<9;i++)c.fillRect(X-88,y+36+i*5,176,1)}}
  const t=`${ad(k)} Apartmanı`;c.font='800 30px "Darker Grotesque",sans-serif';const w=c.measureText(t).width+34;kutu(c,kx-w/2,y-1,w,29,3,b?'#8fd3ff':'#ffcf5a');c.textBaseline='alphabetic';yazi(t,kx,y+21.5,30,'#1d2846',800,'center');};
const cati=(o,b)=>{const x=binaX(b);c.fillStyle='#2c3a68';c.fillRect(x-12,-12,BW+24,14);c.fillStyle='#1a2340';c.fillRect(x-6,-20,BW+12,9);const r=rasgele(3+b);for(const q of yan!=null?[60,150,870,940]:[24,82,926,972])canak(c,x+q,-34,13,r()<.5?1:-1);if(yan!=null){const t=String(YUV(o.k,soru==='hepsi'?'cocuk':soru)),f=b?'#8fd3ff':'#ffcf5a',cx=x+BW/2;c.font='800 190px "Darker Grotesque",sans-serif';if(soru!=='hepsi')yazi(t,cx,-34,190,f,800,'center')}};
const cadde=()=>{const y=BH+ZH,a=-4000,w=9000;c.fillStyle='#3a466f';c.fillRect(a,y,w,12);c.fillStyle='#4d5b8a';c.fillRect(a,y,w,2.4);c.fillStyle='#131a33';c.fillRect(a,y+12,w,900);c.fillStyle='#ffffff14';for(let i=0;i<3;i++)c.fillRect(-20,y+12+25*(i+1)+2.4,genis()+40,.9);
  for(const lx of[-36,genis()+36]){c.fillStyle='#5a699b';c.fillRect(lx-2,y-150,4,152);c.fillRect(lx-(lx<0?2:20),y-150,22,3.4);const X=lx+(lx<0?17:-17),q=c.createRadialGradient(X,y-140,2,X,y-140,150);q.addColorStop(0,'#ffe9a866');q.addColorStop(1,'#ffe9a800');c.fillStyle=q;c.fillRect(X-150,y-290,300,300);c.fillStyle='#fff3cf';c.beginPath();c.ellipse(X,y-145,7,3,0,0,TAU);c.fill()}};
const otolar=(o,b,t)=>{const x=binaX(b),y=BH+ZH+12,g0=(BW-6)/28;for(let i=0;i<Math.max(o.oto,0);i++){const s=Math.floor(i/28),u=AZ?1:Math.max(0,Math.min(1,(t-(o.otoT||0)-i*9)/800)),e=1-(1-u)**3;if(u<=0)continue;c.globalAlpha=1;araba(c,x+3+(i%28)*g0+(1-e)*500,y+22+s*25,i,o.otoIsik>.5)}};
const ciz=t=>{c.setTransform(dp,0,0,dp,0,0);gok();dunyaKur();const v=[kam.x-W/2/kam.s,kam.y-Y/2/kam.s,kam.x+W/2/kam.s,kam.y+Y/2/kam.s];
  for(const u of UZAK){if(u.x>v[2]||u.x+u.w<v[0])continue;const y=BH+ZH-u.h;c.fillStyle='#131b38';c.fillRect(u.x,y,u.w,u.h);c.fillStyle='#ffcf5a55';for(const[a,b,q]of u.p)if(q<.5)c.fillRect(u.x+10+a*(u.w-26),y+14+b*(u.h-40),7,9)}
  cadde();let canli=false;const L=binalar();
  L.forEach((k,b)=>{const o=B[b],bx=binaX(b);cati(o,b);
    // hareketli ışıklar
    for(let i=0;i<100;i++){if(o.isik[i]!==o.hedef[i]){if(t>=o.bas[i]){const p=(t-o.bas[i])/(o.hedef[i]?300:240);o.isik[i]=p>=1||AZ?o.hedef[i]:o.hedef[i]?(p>.25&&p<.42?.25:Math.min(1,p*1.2)):1-p}canli=true}}
    if(o.otoIsik!==o.otoH){o.otoIsik=o.otoH;canli=true}
    c.save();c.beginPath();c.rect(bx-1,-1,BW+2,BH+2);c.fillStyle='#1d2846';c.fill();
    const gor=[];for(let i=0;i<100;i++){const x=bx+(i%10)*CW,y=(9-Math.floor(i/10))*CH;if(x<v[2]&&x+CW>v[0]&&y<v[3]&&y+CH>v[1])gor.push([i,x,y])}
    const vek=kam.s>evKam().s*1.6||gor.length<30;let kepli=false;
    if(!vek){onbellek(o);c.drawImage(o.K0,bx,0,BW,BH);const q=o.on;for(const[i,x,y]of gor){const a=o.isik[i];if(a>0){c.globalAlpha=a;const sx=(i%10)*CW*q,sy=(9-Math.floor(i/10))*CH*q;c.drawImage(o.K1,sx,sy,CW*q,CH*q,x,y,CW,CH)}}c.globalAlpha=1}
    else for(const[i,x,y]of gor){const a=o.isik[i];c.save();c.translate(x,y);c.save();c.beginPath();c.rect(0,0,CW+.3,CH+.3);c.clip();if(a<1)hucre(c,o.L[i],o.S[i],i%10,0,0,null,t/1e3,1);if(a>0){c.globalAlpha=a;hucre(c,o.L[i],o.S[i],i%10,0,1,daire&&daire.b===b?null:Q[soru].vur,AZ?0:t/1e3,1,daire&&daire.b===b&&daire.n===i);c.globalAlpha=1}c.restore();c.restore();if(!AZ)canli=true}
    // ışık yayılımı
    c.globalCompositeOperation='lighter';for(const[i,x,y]of gor)if(o.isik[i]>0){c.globalAlpha=o.isik[i]*.085;c.drawImage(hale,x-30,y-28,CW+60,CH+48)}c.globalCompositeOperation='source-over';c.globalAlpha=1;
    if((soru==='kati'||vek)&&!AZ){for(const[i,x,y]of gor)if(o.L[i].f===0&&o.isik[i]>.5){c.save();c.translate(x,y);duman(c,o.L[i],o.S[i],t/1e3,i);c.restore();canli=true}}
    if(o.kep){const q=(t-o.kep.t)/1e3;for(const[i,x,y]of gor){const s=(9-Math.floor(i/10))*.035+(i%10)*.012,a=Math.min(1,Math.max(0,(q-s)/.28)),b2=Math.min(1,Math.max(0,(q-.62-s)/.34)),p=a*(1-b2);if(p>0){c.save();c.translate(x,y);kepenk(c,p);c.restore()}}if(q>.6&&!o.kep.ok){o.kep.ok=1;kurBina(b,o.kep.k);isikKur(b,true)}if(q>1.4)o.kep=null;canli=true}
    if(ustunde&&ustunde.b===b&&!daire){const n=ustunde.n;c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(bx+(n%10)*CW+PX-5,(9-Math.floor(n/10))*CH+PY-5,PW+10,PH+10)}
    if(daire&&daire.b===b&&yakin()){const n=daire.n,no=n+1;c.fillStyle='#fdf3dc';kutu(c,bx+(n%10)*CW+PX-2,(9-Math.floor(n/10))*CH-1.5,12,6.6,1,'#ffcf5a');yazi(String(no),bx+(n%10)*CW+PX+4,(9-Math.floor(n/10))*CH+3.8,6.4,'#1d2846',800,'center')}
    c.restore();zeminKat(o,b);otolar(o,b,t);if(t-(o.otoT||0)<1900&&!AZ)canli=true});
  const hs=soru==='oto'?B[0].oto:soru==='hepsi'?100:B[0].hedef.reduce((a,b)=>a+b,0);if(Math.abs(panoSay-hs)>.4&&!AZ){panoSay+=(hs-panoSay)*.14;canli=true}else panoSay=hs;
  ciztPano();return canli};
const hale=(()=>{const e=document.createElement('canvas');e.width=e.height=128;const x=e.getContext('2d'),q=x.createRadialGradient(64,64,18,64,64,64);q.addColorStop(0,'#ffcf5a');q.addColorStop(1,'#ffcf5a00');x.fillStyle=q;x.fillRect(0,0,128,128);return e})();
let ustunde=null,gorunur=true,sonra=0;new IntersectionObserver(e=>{gorunur=e[0].isIntersecting;kirlet()}).observe(H);
const dongu=t=>{requestAnimationFrame(dongu);if(!W||!gorunur||document.hidden)return;if(ucus){let u=Math.min(1,(t-ucus.t)/ucus.ms);u=u<.5?4*u*u*u:1-(-2*u+2)**3/2;const{a,b}=ucus,s=Math.exp(Math.log(a.s)*(1-u)+Math.log(b.s)*u),q=Math.abs(b.s-a.s)<1e-4?u:(1/a.s-1/s)/(1/a.s-1/b.s);kam={s,x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q};if(u>=1){kam={...b};ucus=null}kir=true}if(!kir&&!sonra)return;kir=false;sonra=ciz(t);H.classList.toggle('yak',yakin());H.classList.toggle('cift',yan!=null);$('#geri').hidden=!yakin()};
const boy=()=>{const w=H.clientWidth,h=H.clientHeight;if(!w||!h)return;W=w;Y=h;tel=innerWidth<861;dp=Math.min(devicePixelRatio||1,2);cv.width=w*dp;cv.height=h*dp;kam=daire?dKam(daire):evKam();ucus=null;kirlet()};new ResizeObserver(boy).observe(H);
// --- girdi
const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},yer=(x,y)=>[(x-W/2)/kam.s+kam.x,(y-Y/2)/kam.s+kam.y];
const bul=(px,py)=>{const[x,y]=yer(px,py),p=panoYer();if(x>=p.mx-8&&x<=p.mx+p.mW+8&&y>=p.my-6&&y<=p.my+p.mW*TH/TW+6){const s=p.mW/TW,k=ilBul((x-p.mx)/s,(y-p.my)/s);if(k)return{il:k}}for(let b=0;b<binalar().length;b++){const u=x-binaX(b);if(u>=0&&u<BW&&y>=0&&y<BH)return{b,n:(9-Math.floor(y/CH))*10+Math.floor(u/CW)}}return null};
const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;H.append(ip);
const PT=new Map();let bas=null,kaydi=false;
const sinirla=()=>{const e=evKam(),k=dunya();kam.s=Math.max(e.s,Math.min(kam.s,e.s*14));const mx=W/2/kam.s,my=Y/2/kam.s,o=(a,b,m,v)=>b-a<2*m?(a+b)/2:Math.max(a+m,Math.min(b-m,v));kam.x=o(k[0],k[2],mx,kam.x);kam.y=o(Math.min(k[1],e.y-Y/2/e.s),k[3],my,kam.y);if(kam.s<=e.s*1.001)kam={...e}};
const olcekle=(px,py,z)=>{ucus=null;const[x,y]=yer(px,py);kam.s*=z;const e=evKam();kam.s=Math.max(e.s,Math.min(kam.s,e.s*14));kam.x=x-(px-W/2)/kam.s;kam.y=y-(py-Y/2)/kam.s;sinirla();kirlet()};
cv.addEventListener('pointerdown',e=>{PT.set(e.pointerId,nerede(e));bas=nerede(e);if(PT.size===1)kaydi=false;ip.hidden=true;if(yakin()||e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const p=nerede(e);if(PT.has(e.pointerId)){const o=PT.get(e.pointerId);if(Math.hypot(p[0]-bas[0],p[1]-bas[1])>6)kaydi=true;if(PT.size===2){const d=[...PT].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-d[0],o[1]-d[1]),b=Math.hypot(p[0]-d[0],p[1]-d[1]);if(a>1)olcekle((p[0]+d[0])/2,(p[1]+d[1])/2,b/a)}else if(kaydi&&yakin()){ucus=null;kam.x-=(p[0]-o[0])/kam.s;kam.y-=(p[1]-o[1])/kam.s;sinirla();kirlet()}PT.set(e.pointerId,p);return}
  if(e.pointerType==='touch')return;const q=bul(...p);panoIl=q?.il||null;ustunde=q?.n!=null?q:null;kirlet();cv.style.cursor=q?'pointer':yakin()?'grab':'default';let y='';if(q?.il)y=`<b>${il[q.il].n}</b>${soru==='hepsi'?'Apartmanına git':soru==='oto'?`100 daireye ${say(g(q.il,'oto'))} otomobil`:`${yuz(g(q.il,soru))}${Q[soru].bolge?`, ${BL[D.bol[q.il-1]]} bölgesi`:''}`}`;else if(q&&!yakin())y=`<b>${q.n+1} numara</b>${kimler(B[q.b].L[q.n])}`;
  if(y){ip.innerHTML=y;ip.hidden=false;const w=ip.offsetWidth,h=ip.offsetHeight;ip.style.transform=`translate(${Math.min(W-w-8,Math.max(8,p[0]+16))}px,${p[1]+20+h>Y?p[1]-h-12:p[1]+20}px)`}else ip.hidden=true});
const bitir=e=>{if(!PT.has(e.pointerId))return;PT.delete(e.pointerId);if(!kaydi&&e.type==='pointerup'&&!PT.size){const q=bul(...nerede(e));if(q?.il)q.il===secili&&yan==null?0:ilAc(q.il);else if(q)daire&&daire.b===q.b&&daire.n===q.n?kapaDaire():daireAc(q.n,q.b)}};
cv.addEventListener('pointerup',bitir);cv.addEventListener('pointercancel',bitir);cv.addEventListener('pointerleave',()=>{ip.hidden=true;ustunde=null;panoIl=null;kirlet()});
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!yakin())return;e.preventDefault();olcekle(...nerede(e),Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?16:1)))*(e.ctrlKey?.012:.0024)))},{passive:false});
cv.addEventListener('keydown',e=>{const n=daire?.n??0,b=daire?.b??0,d={ArrowLeft:n%10?-1:0,ArrowRight:n%10<9?1:0,ArrowUp:n<90?10:0,ArrowDown:n>9?-10:0}[e.key];if(d!=null){daireAc(daire?n+d:55,b);e.preventDefault()}else if(e.key==='Enter'||e.key===' '){daire?kapaDaire():daireAc(55,0);e.preventDefault()}else if(e.key==='Escape')kapaDaire()});
const z=document.createElement('div');z.className='yakin';z.innerHTML='<button type="button" aria-label="Yakınlaş">+</button><button type="button" aria-label="Uzaklaş">−</button>';H.append(z);z.children[0].onclick=()=>olcekle(W/2,Y*.55,1.6);z.children[1].onclick=()=>olcekle(W/2,Y*.55,1/1.6);
$('#geri').onclick=()=>{lambaGeri();daire=null;git(evKam());secili||yan!=null?kart():ozet()};
// --- metin
const kimler=d=>{const n=d.c,cc=n===1?'bir çocuk':`${n} çocuk`;return[d.y?'Tek başına bir yaşlı':'Tek başına biri','Çocuksuz bir çift',n?`Anne, baba ve ${cc}`:'Anne, baba ve yetişkin çocukları',n?`Bir baba ve ${n===1?'çocuğu':n+' çocuğu'}`:'Bir baba ve yetişkin çocuğu',n?`Bir anne ve ${n===1?'çocuğu':n+' çocuğu'}`:'Bir anne ve yetişkin çocuğu',n?`Geniş aile, ${cc}`:'Geniş aile',n?`Akraba ya da arkadaş birkaç kişi, ${cc}`:'Akraba ya da arkadaş, birkaç kişi'][d.t]};
const anlat=d=>{const S=[];S.push(kimler(d)+(d.y&&d.t!==0?'; içlerinden en az biri 65 yaşında ya da daha yaşlı.':d.y?', 65 yaşında ya da daha yaşlı.':'.'));S.push(['Oturdukları ev kendilerinin.','Kiracılar.','Kira ödemeden ya da lojmanda oturuyorlar.','Evin kime ait olduğu araştırmada bilinmiyor.'][d.m]);S.push(['Kömür ya da odunla ısınıyorlar.','Doğalgazla ısınıyorlar.','Elektrik ya da başka bir yakıtla ısınıyorlar.'][d.f]);S.push(d.i?'İnternet var.':'İnternet yok.');if(d.w)S.push('Tuvalet evin dışında.');let t=S.join(' ');if(d.t===0)t=t.replace('Oturdukları ev kendilerinin','Oturduğu ev kendisinin').replace('Kiracılar','Kiracı').replace('oturuyorlar','oturuyor').replace('ısınıyorlar','ısınıyor');return t};
const TIPAD=['tek kişi yaşıyor','çocuksuz bir çift yaşıyor','anne, baba ve çocuklar yaşıyor','bir baba çocuklarıyla yaşıyor','bir anne çocuklarıyla yaşıyor','geniş aile yaşıyor','çekirdek aile olmayan birkaç kişi yaşıyor'];
const adres=()=>{const L=[];if(secili)L.push('il='+secili);if(yan!=null)L.push('yan='+yan);if(soru!=='hepsi')L.push('soru='+soru);if(daire)L.push('daire='+(daire.n+1)+(daire.b?'b':''));history.replaceState(null,'',L.length?'#'+L.join('&'):location.pathname+location.search)};
const yaz=h=>{const A=$('#a');A.innerHTML=h;A.scrollTop=0;const x=$('.kapa',A);if(x)x.onclick=()=>daire?kapaDaire():kapa();$$('[data-v]',A).forEach(b=>b.onclick=()=>ilAc(+b.dataset.v));$$('[data-q]',A).forEach(b=>b.onclick=()=>sor(b.dataset.q));$$('[data-d]',A).forEach(b=>b.onclick=()=>daireAc(+b.dataset.d,+b.dataset.b||0));const y=$('.yanara .ara',A);if(y)arama(y,{yer:'Yanına bir il koyun',ad:'Karşılaştırılacak il',liste:()=>[{a:'Türkiye',b:'ortalama',v:0},...IL.map(i=>({a:i.n,b:'',v:i.k}))].filter(x=>x.v!==secili),sec:k=>yanKoy(k)});const s=$('.yansil',A);if(s)s.onclick=()=>yanSil()};
const kaynakAd=q=>Q[q].yil===2021?'2021 araştırması':q==='net'?'2026 araştırması':q==='oto'?'Aralık 2025':'2025 nüfus kaydı';
const gercek=(k,q)=>q==='oto'?`Kayıtlı otomobil ${say(D.il[k].h*g(k,'oto')/100/1e3)} bin, hane ${say(D.il[k].h/1e3)} bin. Şirket ve kiralama araçları da sayıya dahil.`:`Gerçek oran ${yuz(g(k,q))}${Q[q].bolge?k?` (il düzeyinde yok; ${BL[D.bol[k-1]]} bölgesinin oranı)`:'':''}, ${kaynakAd(q)}.`;
const soruTablo=k=>`<h3>Bütün sorular</h3><div class="sor"><div class="bs"><span></span><span>${ad(k)}</span><span>${k?'Türkiye':''}</span></div><table class="sor"><tbody>${SQ.map(q=>`<tr><td><button type="button" data-q="${q}" aria-pressed="${q===soru}"><span>${Q[q].tb}</span><b>${kac(k,q)}</b><b>${k?kac(0,q):''}</b></button></td></tr>`).join('')}</tbody></table></div>`;
const sirala=(q=soru)=>IL.map(i=>({k:i.k,v:g(i.k,q)})).sort((a,b)=>b.v-a.v);
const uclar=()=>{if(soru==='hepsi')return'';const f=x=>soru==='oto'?say(x):yuz(x),en=sirala()[0].v;if(Q[soru].bolge){const L=BL.slice(1).map((a,i)=>({a,v:g(D.bol.indexOf(i+1)+1,'net')})).sort((a,b)=>b.v-a.v);return`<h3>12 bölgede</h3>${cubuklar(L,{yaz:f,en:100})}<p class="kay">Bu bilgi il düzeyinde yayımlanmıyor; panoda her il bölgesinin rengini taşıyor.</p>`}const L=sirala(),c2=x=>({id:x.k,a:il[x.k].n,v:x.v});return`<h3>En çok</h3>${cubuklar(L.slice(0,6).map(c2),{tik:true,yaz:f,en})}<h3>En az</h3>${cubuklar(L.slice(-5).reverse().map(c2),{tik:true,yaz:f,en})}`};
const TEMSIL='Oranlar gerçek, daireler temsilî: bir evde hangi özelliklerin bir araya geldiği il il bilinmiyor.';
const ornek=k=>{const L=daireler(k).map((d,i)=>i).filter(i=>soru==='hepsi'||soru==='oto'||Q[soru].d(daireler(k)[i]));return L.length?L[Math.floor(L.length*.55)]:55};
function kart(){const k=secili,n=kac(k,soru==='hepsi'?'cocuk':soru);
  if(yan!=null){const q=soru==='hepsi'?'cocuk':soru;yaz(`<div class="bas"><h2>${ad(k)} ile ${ad(yan)}</h2><button class="kapa" aria-label="Kapat">×</button></div><p class="ne" style="margin-top:10px">${Q[q].b}</p><div class="yanyana"><div><p class="buyuk">${kac(k,q)}</p><p>${ad(k)}, ${q==='oto'?say(g(k,q),1):yuz(g(k,q))}</p></div><div><p class="buyuk">${kac(yan,q)}</p><p>${ad(yan)}, ${q==='oto'?say(g(yan,q),1):yuz(g(yan,q))}</p></div></div><h3>Bütün sorular</h3><div class="sor iki"><div class="bs"><span></span><span>${ad(k)}</span><span>${ad(yan)}</span></div></div><table class="sor iki"><tbody>${SQ.map(q=>`<tr><td><button type="button" data-q="${q}" aria-pressed="${q===soru}"><span>${Q[q].tb}</span><b>${kac(k,q)}</b><b style="color:inherit">${kac(yan,q)}</b></button></td></tr>`).join('')}</tbody></table><button type="button" class="dugme yansil">Tek apartmana dön</button><p class="kay">${TEMSIL}</p>`);return}
  yaz(`<div class="bas"><h2>${ad(k)} Apartmanı</h2><button class="kapa" aria-label="Kapat">×</button></div>${soru==='hepsi'?`<p class="buyuk">${say(D.il[k].b,1)}</p><p class="ne">Bir dairede ortalama bu kadar kişi yaşıyor.</p><p>Her daire yaklaşık ${say(D.il[k].h/100)} haneyi temsil ediyor. ${ad(k)}: ${say(D.il[k].h)} hane.</p>`:`<p class="buyuk">${n}</p><p class="ne">${Q[soru].cumle(n)}</p><p>${gercek(k,soru)} ${Q[soru].alt||''}</p><p>Türkiye Apartmanı’nda bu sayı ${kac(0,soru)}. ${Q[soru].bolge?'':`${ad(k)}, 81 il içinde ${sirala().findIndex(x=>x.k===k)+1}. sırada.`}</p>`}<div class="yanara"><b>Başka bir ille karşılaştırın</b><div class="ara"></div></div>${soruTablo(k)}<button type="button" class="dugme" data-d="${ornek(k)}">Bir pencereden bakın</button><p class="kay">${TEMSIL}</p>`)}
function ozet(){const n=soru==='hepsi'?100:kac(0,soru);
  yaz(soru==='hepsi'?`<h2>Türkiye Apartmanı</h2><p class="ne" style="margin-top:8px">27 milyon hane, 100 daire.</p><p>Her pencere yaklaşık 270 bin haneyi temsil ediyor. ${kac(0,'cocuk')} dairede çocuk var, ${kac(0,'tek')} dairede tek kişi yaşıyor, ${kac(0,'kira')} daire kirada.</p>${soruTablo(0)}<button type="button" class="dugme" data-d="${ornek(0)}">Bir pencereden bakın</button><p class="kay">${TEMSIL}</p>`
   :`<h2>Türkiye Apartmanı</h2><p class="buyuk">${n}</p><p class="ne">${Q[soru].cumle(n)}</p><p>${gercek(0,soru)} ${Q[soru].alt||''}</p>${uclar()}${soruTablo(0)}<p class="kay">${TEMSIL}</p>`)}
function daireAc(n,b=0){lambaGeri();daire={n,b};{const o=B[b];if(!o.hedef[n]){o.hedef[n]=1;o.bas[n]=performance.now()+(AZ?0:650);if(AZ)o.isik[n]=1;elle={b,n}}}const o=B[b],d=daireler(binalar()[b])[n],k=binalar()[b],es=daireler(k).filter(x=>x.t===d.t).length;adres();git(dKam(daire),1100);$('#ipu').hidden=true;
  yaz(`<div class="bas"><h2>${ad(k)} Apartmanı, ${n+1} numara</h2><button class="kapa" aria-label="Kapat">×</button></div><p class="alt1">${Math.floor(n/10)+1}. kat</p><p class="ne" style="margin-top:12px">${anlat(d)}</p><p>Bu apartmanın ${es} dairesinde ${TIPAD[d.t]}.</p><div class="sec" style="margin-top:14px"><button type="button" data-d="${(n+1)%100}" data-b="${b}">Yan daire</button><button type="button" data-d="${(n+10)%100}" data-b="${b}">Üst kat</button></div><p class="uyari">Bu hane temsilî. ${k?ad(k)+'’'+bulunma(ad(k)):'Türkiye’de'} oranlar bunlar; ama kiracılık, yakıt ve internetin hangi evde bir araya geldiği bilinmiyor, burada rastgele dağıtıldı.</p>`)}
const bulunma=a=>{const u=[...a.toLocaleLowerCase('tr')].filter(x=>'aıoueiöü'.includes(x)).at(-1),s='fstkçşhp'.includes(a.at(-1));return(s?'t':'d')+('aıou'.includes(u)?'a':'e')};
let elle=null;const lambaGeri=()=>{if(elle){const o=B[elle.b];o.hedef[elle.n]=0;o.bas[elle.n]=performance.now()+300;elle=null}};
const kapaDaire=()=>{if(!daire)return;lambaGeri();daire=null;git(evKam());adres();secili||yan!=null?kart():ozet()};
function kapa(){if(yan!=null)return yanSil();secili=0;degistir(0,0);adres();ozet()}
const degistir=(b,k)=>{if(AZ||!W){kurBina(b,k);isikKur(b,true)}else B[b].kep={t:performance.now(),k};kirlet()};
function ilAc(k){k=+k;if(k&&!il[k])return;const yk=daire||yakin();lambaGeri();daire=null;if(yk)git(evKam(),700);if(yan===k)yan=null;secili=k;degistir(0,k);if(!k&&yan==null)ozet();else kart();adres();olc();baslikYaz();$('#ipu').hidden=true}
function yanKoy(k){yan=+k;daire=null;kurBina(1,yan);isikKur(1,true);B[0].K0=B[1].K0=null;if(soru==='hepsi')sor('cocuk');git(evKam(),700);kart();adres();baslikYaz()}
function yanSil(){yan=null;daire=null;B[0].K0=null;git(evKam(),700);secili?kart():ozet();adres();baslikYaz()}
function sor(q){soru=q;elle=null;$$('#soru button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===q));const b=$(`#soru [data-v=${q}]`);if(b)b.parentNode.scrollTo({left:b.offsetLeft-60,behavior:AZ?'auto':'smooth'});olc();binalar().forEach((_,b)=>{isikKur(b,AZ)});if(daire||yakin()){daire=null;git(evKam(),700)}adres();secili||yan!=null?kart():ozet();baslikYaz();$('#ipu').hidden=true}
const baslikYaz=()=>cv.setAttribute('aria-label',`${binalar().map(k=>ad(k)+' Apartmanı').join(' ve ')}, 100 daire. ${soru==='hepsi'?'Bütün ışıklar yanıyor.':binalar().map(k=>ad(k)+': '+Q[soru].cumle(kac(k,soru))).join(' ')} Ok tuşlarıyla daireler arasında gezilir.`);
$('#soru').innerHTML=Object.entries(Q).map(([q,x])=>`<button type="button" data-v="${q}" aria-pressed="${q==='hepsi'}">${x.b}</button>`).join('');secenek($('#soru'),sor);
arama($('#ara'),{yer:'Hangi il?',ad:'İl ara',liste:()=>IL.map(i=>({a:i.n,b:say(D.il[i.k].h)+' hane',v:i.k})),sec:k=>ilAc(k)});
// --- alt bölümler
$('#s').innerHTML=`<div class="sat bas0"><span>Soru</span><span>Türkiye</span><span>En çok</span><span>En az</span></div>`+SQ.map(q=>{const L=sirala(q),f=x=>q==='oto'?say(x):yuz(x,q==='net'||q==='tuvalet'?1:0),bg=(x,b)=>`<span data-b="${b}">${Q[q].bolge?BL[D.bol[x.k-1]]:`<button type="button" data-v="${x.k}" data-s="${q}">${il[x.k].n}</button>`}, ${f(x.v)}</span>`;return`<div class="sat"><span>${Q[q].b.replace(/\?$/,'')}</span><b>${kac(0,q)}</b>${bg(L[0],'En çok')}${bg(L.at(-1),'En az')}</div>`}).join('');
const yukari=()=>$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'});
$$('#s button').forEach(b=>b.onclick=()=>{sor(b.dataset.s);ilAc(+b.dataset.v);yukari()});
tablo($('#t'),{sutun:[{b:'İl',v:k=>il[k].n},...SQ.map(q=>({b:Q[q].tb,v:k=>g(k,q),y:k=>kac(k,q),sayi:1})),{b:'Hane',v:k=>D.il[k].h,y:k=>say(D.il[k].h),sayi:1}],veri:()=>IL.map(i=>i.k),sira:14-1,yon:-1,ilk:15,tikla:k=>{ilAc(k);yukari()}});
const TU='https://veriportali.tuik.gov.tr/tr/press/';
$('#n').innerHTML=notlar([{b:'Bir daire ne demek?',m:'Bütün haneler 100’e bölündü. Türkiye Apartmanı’nda bir daire yaklaşık 270 bin hane, Van Apartmanı’nda yaklaşık 2.600 hane. Yurt, kışla, huzurevi, cezaevi gibi yerlerde yaşayanlar hane sayılmıyor.',u:[TU+'58137']},
{b:'Haneler neden temsilî?',m:'Bir ilde kaç evin kirada, kaçında çocuk olduğu biliniyor; aynı evin hem kirada hem doğalgazlı hem çocuklu olup olmadığı bilinmiyor. Yaşlıların hangi hane tipinde yaşadığı il verisinden, kiracılığın hane tipine göre farkı ülke verisinden geliyor. Gerisi rastgele dağıtıldı. Dairelerdeki kişiler, eşyalar ve renkler çizim.',u:[TU+'58231',TU+'45870']},
{b:'Yuvarlama',m:'Paylar 100 daireye tamamlanacak biçimde yuvarlandı; bir sayı gerçek orandan en çok bir daire sapabilir. Kartlarda gerçek oran da yazıyor.'},
{b:'Kiracı, yakıt, tuvalet: 2021',m:'Bu üç bilgi TÜİK’in Ekim 2021 ile Nisan 2022 arasında yaptığı araştırmadan. İl düzeyinde daha yenisi yok. O günden beri oranlar değişmiş olabilir. Tuvalet sorusu, tuvaleti konutun dışında olan ya da hiç olmayan haneleri sayıyor.',u:[TU+'45870']},
{b:'İnternet',m:'Araştırma il düzeyinde değil, 12 bölge için yayımlanıyor. Bir ilin apartmanında bölgesinin oranı kullanıldı: 2026’da en yüksek İstanbul, en düşük Kuzeydoğu Anadolu.',u:[TU+'58006']},
{b:'Otomobil',m:`Kaç evde araba olduğu il il yayımlanmıyor. Burada ilde kayıtlı otomobil sayısı hane sayısına bölündü. Bir evin iki arabası olabilir; şirket ve kiralama araçları da kayıtlı oldukları ilde sayılıyor. Ankara’da 100 daireye 109 otomobil düşüyor. TÜİK’in 2025 gelir ve yaşam koşulları araştırmasına göre nüfusun ${yuz(D.araba_kisi,0)} kadarı otomobili olan bir hanede yaşıyor.`,u:[TU+'53994']},
{b:'Evcil hayvan?',m:'Kaç evde kedi ya da köpek yaşadığına dair il il, hatta ülke için güvenilir bir resmî sayı bulunamadı. Bu yüzden apartmanda evcil hayvan yok.'}]);
$('#k').innerHTML=[['TÜİK, İstatistiklerle Aile 2025',TU+'58137','hane tipleri, il il'],['TÜİK, İstatistiklerle Çocuk 2025',TU+'58149','18 yaşından küçük çocuk bulunan haneler ve çocuk sayısı, il il'],['TÜİK, İstatistiklerle Yaşlılar 2025',TU+'58231','65 yaş ve üstü bulunan haneler, yaşlıların yaşadığı hane tipleri, il il'],['TÜİK, Bina ve Konut Nitelikleri Araştırması 2021',TU+'45870','ev sahibi ve kiracı, ısınma yakıtı, tuvalet; il il. Hane tipine göre kiracılık, ülke'],['TÜİK, Hanehalkı Bilişim Teknolojileri Kullanım Araştırması 2026',TU+'58006','internet erişimi, 12 bölge'],['TÜİK, Motorlu Kara Taşıtları','https://veriportali.tuik.gov.tr/tr/databrowser/tuik/TR,DF_MOTORLU_KARA_TASIT_ILLER_V3,1.0','il il kayıtlı otomobil, Aralık 2025'],['TÜİK, Yoksulluk ve Yaşam Koşulları İstatistikleri 2025',TU+'53994','otomobili olan hanelerde yaşayanların payı']].map(k=>`<li><a href="${k[1]}" target="_blank" rel="noopener">${k[0]}</a>: ${k[2]}</li>`).join('')+'<li>İl sınırları: geoBoundaries (CC BY 4.0).</li>';
// --- açılış
await Promise.all([document.fonts.load('800 40px "Darker Grotesque"','ğşıİçöü'),document.fonts.load('700 20px Overpass','ğş')]).catch(()=>{});
const h0=new URLSearchParams(location.hash.slice(1)),hi=+h0.get('il')||0,hs=h0.get('soru'),hy=h0.get('yan'),hd=/^(\d+)(b?)$/.exec(h0.get('daire')||'');
if(il[hi])secili=hi;if(Q[hs])soru=hs;kurBina(0,secili);boy();olc();
if(hy!=null&&(hy==='0'||il[hy])&&+hy!==secili){yan=+hy;kurBina(1,yan);if(soru==='hepsi')soru='cocuk';olc();boy()}
$$('#soru button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===soru));
const ilk=!secili&&yan==null&&soru==='hepsi'&&!hd;
if(ilk&&!AZ){const t=performance.now();B[0].L.forEach((d,i)=>{B[0].hedef[i]=1;B[0].bas[i]=t+200+Math.floor(i/10)*90+rasgele(i)()*500});const p=$('#ipu');p.textContent='Bir pencereye basın ya da bir soru sorun.';p.hidden=false}else binalar().forEach((_,b)=>isikKur(b,true));
secili||yan!=null?kart():ozet();baslikYaz();if(hd&&+hd[1]>=1&&+hd[1]<=100)daireAc(+hd[1]-1,hd[2]&&yan!=null?1:0);
$('.yuk')?.remove();requestAnimationFrame(dongu);
window.HARITA={yenidenSigdir:()=>{lambaGeri();daire=null;kam=evKam();kirlet()},ilAc,sor,daireAc,yanKoy,yanSil,kapa,kac,g,D,daireler};window.NH=window.HARITA;
