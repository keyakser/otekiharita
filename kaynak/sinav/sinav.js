// Okul yarışı: 81 il bir koşu pistinde. Koşullar başlangıç yerini geriye çeker, bitiş gerçek okullaşma verisidir.
// Veri: araclar/sinav.py -> veri.json
import{$,$$,al,say,yuz,kacis,arama,tablo,notlar,secenek,siraIl,zaman,AZ}from'../ortak/harita.js';
const[D,ham]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url))]);
const IL=ham.map(f=>{const p=new Path2D(),h=[];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const r of f.r){let x=r[0]/8,y=r[1]/8;const L=[x,y];p.moveTo(x,y);for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;p.lineTo(x,y);L.push(x,y)}p.closePath();h.push(L);for(let i=0;i<L.length;i+=2){a=Math.min(a,L[i]);c=Math.max(c,L[i]);b=Math.min(b,L[i+1]);d=Math.max(d,L[i+1])}}return{k:f.k,n:f.n,o:f.o,p,h,kutu:[a,b,c,d]}}).sort(siraIl),il=Object.fromEntries(IL.map(i=>[i.k,i]));
const TR=[Math.min(...IL.map(i=>i.kutu[0])),Math.min(...IL.map(i=>i.kutu[1])),Math.max(...IL.map(i=>i.kutu[2])),Math.max(...IL.map(i=>i.kutu[3]))];
const v=(k,a)=>D.il[k][D.alan.indexOf(a)];
const de=n=>{const h=n.toLocaleLowerCase('tr'),x=[...h].filter(c=>'aıouâeiöü'.includes(c)).pop();return n+'’'+('fstkçşhp'.includes(h.at(-1))?'t':'d')+('aıouâ'.includes(x)?'a':'e')};
// ---------- koşullar: yon 1 ise düşük değer iyi. En iyi il çizgide, en geride kalan 20 metre geride, ötekiler arada orantılı.
const OL=[{a:'dio',y:1,ad:'Kalabalık derslik',ne:'Derslik başına öğrenci',yz:x=>say(x,1)},{a:'ogo',y:1,ad:'Öğretmen azlığı',ne:'Öğretmen başına öğrenci',yz:x=>say(x,1)},{a:'oo',y:-1,ad:'Okul öncesine gidememek',ne:'5 yaşta okulda olan',yz:x=>yuz(x,1)},{a:'ort',y:-1,ad:'Büyüklerin az okumuş olması',ne:'Yetişkinlerin okuduğu yıl',yz:x=>say(x,1)},{a:'kb25',y:-1,ad:'Düşük üretim',ne:'Kişi başına üretim, lira',yz:x=>say(Math.round(x/1e3)*1e3)}];
for(const o of OL){const L=IL.map(i=>v(i.k,o.a)*o.y);o.en=[Math.min(...L),Math.max(...L)];o.acik=true;o.m=k=>(v(k,o.a)*o.y-o.en[0])/(o.en[1]-o.en[0])*20}
const BT={y17:{ad:'17 yaşında okulda',ne:'17 yaşındakilerden okula kayıtlı olan',yz:x=>yuz(x,1),kisa:'17 yaşta okulda'},muh:{ad:'Beklenen okul yılı',ne:'okula başlayan bir çocuğun okulda geçirmesi beklenen yıl',yz:x=>say(x,1)+' yıl',kisa:'Beklenen okul yılı'}};
let bitis='y17',sec=null,ust=null,hed=0,u=0;const GR={},BS={},VS={},BM={},MET={};
const sirala=f=>{const o={};for(const i of IL)o[i.k]=1+IL.filter(j=>f(j.k)<f(i.k)-1e-9).length;return o};
function hesap(){for(const i of IL)GR[i.k]=OL.reduce((s,o)=>s+(o.acik?o.m(i.k):0),0);Object.assign(BS,sirala(k=>GR[k]));Object.assign(VS,sirala(k=>-v(k,bitis)));const L=IL.map(i=>v(i.k,bitis)),a=Math.min(...L),b=Math.max(...L);for(const i of IL)BM[i.k]=(b-v(i.k,bitis))/(b-a)*100}
const n=()=>OL.filter(o=>o.acik).length;
// ---------- pist
const el=$('#h'),cv=document.createElement('canvas'),c=cv.getContext('2d');el.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');
let W=0,Y=0,dp=1,tel=false,kir=true,yer={},G=null,g={s:1,x:0,y:0},zem=null;const kis=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// s: çizgiden sonraki yol (px, orta kulvar), o: dışa doğru kayma
const nokta=(s,o)=>{const{L,r,P}=G;s=((s%P)+P)%P;let x,y,a;const y1=Math.PI*r;
  if(s<y1){const t=s/r;x=L/2+Math.sin(t)*(r+o);y=Math.cos(t)*(r+o);a=-t}else if(s<y1+L){const t=s-y1;x=L/2-t;y=-(r+o);a=Math.PI}else if(s<2*y1+L){const t=(s-y1-L)/r;x=-L/2-Math.sin(t)*(r+o);y=-Math.cos(t)*(r+o);a=Math.PI-t}else{const t=s-2*y1-L;x=-L/2+t;y=r+o;a=0}
  return G.dik?[G.x+y,G.y-x,a-Math.PI/2]:[G.x+x,G.y+y,a]};
const mpx=m=>m/400*G.P;
function boy(){const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h||(w===W&&h===Y&&d===dp&&G))return;W=w;Y=h;dp=d;cv.width=w*d;cv.height=h*d;tel=innerWidth<861;
  const alt=tel?10:92,us=tel?12:16,B=tel?58:Math.min(118,h*.14),dik=w<(h-alt-us),A=(dik?h-alt-us:w-36)/2-B/2,R=(dik?w-14:h-alt-us)/2-B/2,r=Math.min(R,A);G={dik,B,r,L:2*(A-r),x:w/2,y:us+(h-alt-us)/2,kul:tel?4:6};G.P=2*G.L+2*Math.PI*r;
  const iw=2*((dik?r:A)-B/2),ih=2*((dik?A:r)-B/2),tw=TR[2]-TR[0],th=TR[3]-TR[1],s=dik?(iw-40)/tw:Math.min((iw*.84)/tw,(ih-98)/th);g={s,x:G.x-(dik?15:0)-(TR[0]+TR[2])/2*s,y:G.y-(dik?tel?0:14:33)-(TR[1]+TR[3])/2*s};
  zem=document.createElement('canvas');zem.width=cv.width;zem.height=cv.height;const z=zem.getContext('2d');z.scale(d,d);z.fillStyle='#23683f';z.fillRect(0,0,w,h);const cz=tel?34:56;z.fillStyle='#2a7548';for(let x=0;x<w;x+=cz*2)z.fillRect(x,0,cz,h);
  const yol=(o,ad=160)=>{z.beginPath();for(let i=0;i<=ad;i++){const p=nokta(i/ad*G.P,o);i?z.lineTo(p[0],p[1]):z.moveTo(p[0],p[1])}z.closePath()};
  z.lineWidth=B+10;z.strokeStyle='#e9e2d5';yol(0);z.stroke();z.lineWidth=B;z.strokeStyle='#b93420';yol(0);z.stroke();
  z.save();z.lineWidth=B;let t=5;const rs=()=>(t=t*16807%2147483647)/2147483647;for(let i=0;i<(tel?1400:5200);i++){const p=nokta(rs()*G.P,(rs()-.5)*(B-4));z.fillStyle=rs()<.5?'#a02a18':'#cd4a34';z.fillRect(p[0],p[1],1.6,1.6)}z.restore();
  z.strokeStyle='#ffffffb8';z.lineWidth=1.4;for(let i=1;i<G.kul;i++){yol(-B/2+i*B/G.kul);z.stroke()}
  // metre çizgileri ve başlangıç/bitiş çizgisi
  z.textAlign='center';z.textBaseline='middle';for(let m=20;m<=100;m+=20){const a=nokta(-mpx(m),-B/2),b=nokta(-mpx(m),B/2);z.strokeStyle='#ffffff';z.globalAlpha=.75;z.lineWidth=2;z.setLineDash([5,4]);z.beginPath();z.moveTo(a[0],a[1]);z.lineTo(b[0],b[1]);z.stroke();z.setLineDash([]);z.globalAlpha=1;const q=nokta(-mpx(m),-B/2-(tel?17:19));z.fillStyle='#fff';z.font=`800 ${tel?15:19}px "Sofia Sans Extra Condensed"`;z.fillText(m+' m',q[0],q[1])}
  const a=nokta(0,-B/2-6),b=nokta(0,B/2+6);z.strokeStyle='#fff';z.lineWidth=tel?6:8;z.beginPath();z.moveTo(a[0],a[1]);z.lineTo(b[0],b[1]);z.stroke();
  // kulvarlar: çakışan formaları yana dağıt
  kir=true;kulvar()}
const KL={};function kulvar(){if(!G)return;const bo=tel?20:27;for(const[ad,M]of[['b',GR],['v',BM]]){const L=IL.slice().sort((a,b)=>M[a.k]-M[b.k]),son=Array(G.kul).fill(-1e9);KL[ad]={};L.forEach((i,j)=>{const x=mpx(M[i.k]);let q=son.map((s,k)=>[x-s,(k*5+j*3)%G.kul,k]);const bos=q.filter(a=>a[0]>=bo);q=bos.length?bos.sort((a,b)=>a[1]-b[1])[0]:q.sort((a,b)=>b[0]-a[0])[0];son[q[2]]=x;KL[ad][i.k]=n()||ad==='v'?-G.B/2+(q[2]+.5)*G.B/G.kul:(j/80-.5)*(G.B-14)})}}
const RM=[[255,250,235],[255,196,87],[38,58,110]],renk=t=>{t=kis(t)*2;const i=Math.min(1,Math.floor(t)),f=t-i;return RM[i].map((a,j)=>Math.round(a+(RM[i+1][j]-a)*f))},rgb=a=>`rgb(${a.join()})`;
const CK={};let CM={};function renkler(){for(const i of IL)CK[i.k]=renk(n()?(BS[i.k]-1)/80:0);const son=hed>99.5;CM={};for(const i of IL)CM[i.k]=son?renk((VS[i.k]-1)/80):CK[i.k]}
const KY={},KO={};for(const i of IL){KY[i.k]=0;KO[i.k]=0}
const GUR={};{let t=11;for(const i of IL){t=t*16807%2147483647;GUR[i.k]=[t%628/100,(t>>8)%628/100]}}
const konum=k=>{const e=u/100,a=KY[k],q=-mpx(a)*(1-e)+(G.P-mpx(BM[k]))*e,w=Math.sin(Math.PI*e);return[q+w*G.P*.018*Math.sin(e*7+GUR[k][0]),KO[k]*(1-e)+KL.v[k]*e+w*3*Math.sin(e*26+GUR[k][1])]};
function forma(k,x,y,a,b,vur){const C=CK[k],kk=C[0]+C[1]+C[2]<430,w=(tel?20:26)*b,h=(tel?15:19)*b;c.save();c.translate(x,y);if(u>.5&&u<99.5&&!AZ)c.rotate(Math.sin(u*.9+GUR[k][0])*.10);c.beginPath();c.roundRect(-w/2,-h/2,w,h,2.5);c.fillStyle=vur?'#1c1a17':rgb(C);c.fill();c.lineWidth=vur?2.5:1.1;c.strokeStyle=vur?'#fff':'#5c1509';c.stroke();c.fillStyle=vur||kk?'#fff':'#1c1a17';c.font=`800 ${(tel?14:18)*b}px "Sofia Sans Extra Condensed"`;c.textAlign='center';c.textBaseline='middle';c.fillText(k,0,1);c.restore()}
const etiket=(s,x,y,koy)=>{c.font=`800 ${tel?17:22}px "Sofia Sans Extra Condensed"`;const w=c.measureText(s).width+14,h=tel?22:27;x=kis(x,w/2+4,W-w/2-4);y=kis(y,h/2+4,Y-h/2-4);c.fillStyle=koy?'#1c1a17':'#fff';c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,3);c.fill();c.fillStyle=koy?'#fff':'#1c1a17';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y+1)};
function ciz(){c.setTransform(1,0,0,1,0,0);c.drawImage(zem,0,0);c.setTransform(dp,0,0,dp,0,0);
  c.save();c.translate(g.x,g.y);c.scale(g.s,g.s);c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=7/g.s;for(const i of IL)c.stroke(i.p);for(const i of IL){c.fillStyle=rgb(CM[i.k]);c.fill(i.p);c.strokeStyle='#23683f';c.lineWidth=.9/g.s;c.stroke(i.p)}for(const k of[ust,sec])if(k){c.strokeStyle='#1c1a17';c.lineWidth=(k===sec?3.4:2)/g.s;c.stroke(il[k].p)}c.restore();
  const son=hed>99.5,my=TR[3]*g.s+g.y+(tel?24:30),rw=tel?50:150;c.font=`800 ${tel?16:20}px "Sofia Sans Extra Condensed"`;c.textBaseline='middle';c.fillStyle='#fff';c.textAlign='right';c.fillText(son?'önde bitiren':'önde başlayan',G.x-rw/2-9,my);c.textAlign='left';c.fillText(son?'geride bitiren':'geride başlayan',G.x+rw/2+9,my);const gr=c.createLinearGradient(G.x-rw/2,0,G.x+rw/2,0);[0,.5,1].forEach(t=>gr.addColorStop(t,rgb(renk(t))));c.fillStyle=gr;c.fillRect(G.x-rw/2,my-6,rw,11);
  if(sec&&!tel){const o=il[sec].o;etiket(il[sec].n,o[0]*g.s+g.x,il[sec].kutu[1]*g.s+g.y-13,1)}
  yer={};const L=IL.map(i=>[i.k,...konum(i.k)]).sort((a,b)=>a[1]-b[1]);for(const[k,s,o]of L){const p=nokta(s,o);yer[k]=p;if(k!==sec&&k!==ust)forma(k,p[0],p[1],p[2],1)}
  const cz=(k,ic,koy,ot=0)=>{const[s,o]=konum(k),q=nokta(s+ot,ic*(G.B/2+(tel?16:20)));etiket(il[k].n,q[0],q[1],koy)};
  if(n()||u>3){const a=L.at(-1)[0],b=L[0][0];if(a!==sec&&!tel&&!(sec&&Math.hypot(yer[sec][0]-yer[a][0],yer[sec][1]-yer[a][1])<170))cz(a,-1,0,u>12&&u<99?0:34);if(b!==sec&&!tel)cz(b,1)}
  for(const k of new Set([ust,sec]))if(k){const p=yer[k];forma(k,p[0],p[1],p[2],tel?1.35:1.4,1);cz(k,-1,1)}}
let onc=0;function dongu(z){requestAnimationFrame(dongu);boy();const dt=Math.min(40,z-onc);onc=z;if(!G)return;const q=AZ?1:1-Math.exp(-dt/210);let f=hed-u;if(Math.abs(f)>.02){u+=f*(AZ?1:1-Math.exp(-dt/90));kir=true}else if(u!==hed){u=hed;kir=true}
  for(const i of IL){const k=i.k,h=demo?0:GR[k],o=KL.b[k];if(Math.abs(KY[k]-h)>.02||Math.abs(KO[k]-o)>.05){KY[k]+=(h-KY[k])*q;KO[k]+=(o-KO[k])*q;kir=true}}
  if(kir){kir=false;ciz()}}
let demo=false;
// ---------- girdi
const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const ilBul=(x,y,gev=22)=>{const a=(x-g.x)/g.s,b=(y-g.y)/g.s;for(const i of IL){const q=i.kutu;if(a<q[0]||a>q[2]||b<q[1]||b>q[3])continue;let t=false;for(const h of i.h)for(let k=0,j=h.length-2;k<h.length;j=k,k+=2)if(h[k+1]>b!==h[j+1]>b&&a<(h[j]-h[k])*(b-h[k+1])/(h[j+1]-h[k+1])+h[k])t=!t;if(t)return i.k}let en=gev,s=null;for(const k in yer){const d=Math.hypot(yer[k][0]-x,yer[k][1]-y);if(d<en){en=d;s=+k}}return s};
// pistte gösterilen yerin çizgiden uzaklığı (0..1)
const yolda=(x,y)=>{let en=1e9,b=0;for(let i=0;i<200;i++){const p=nokta(i/200*G.P,0),d=Math.hypot(p[0]-x,p[1]-y);if(d<en){en=d;b=i/200}}return[b,en]};
const oncu=()=>{const e=Object.keys(yer).reduce((a,k)=>konum(k)[0]>konum(a)[0]?k:a);return yer[e]};
let cek=null,bas=null;
cv.addEventListener('touchstart',e=>{const q=nerede(e.touches[0]),o=oncu();if(e.touches.length===1&&Math.hypot(q[0]-o[0],q[1]-o[1])<44)e.preventDefault()},{passive:false});cv.addEventListener('touchmove',e=>{if(cek?.tut)e.preventDefault()},{passive:false});
cv.addEventListener('pointerdown',e=>{const p=nerede(e),[b,d]=yolda(...p);bas=p;const o=oncu(),ya=Math.hypot(p[0]-o[0],p[1]-o[1])<44;if(d<G.B/2+8&&(e.pointerType!=='touch'||ya)){cek={s:b,u,tut:ya,hr:false};cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{const p=nerede(e);if(cek){if(!cek.hr&&Math.hypot(p[0]-bas[0],p[1]-bas[1])<7)return;cek.hr=true;ipuKapat();Z.dur();let[b]=yolda(...p),d=b-cek.s;if(d>.5)d-=1;if(d<-.5)d+=1;cek.s=b;cek.u=kis(cek.u+d*100,0,100);git(cek.u);cv.style.cursor='grabbing';return}
  if(e.pointerType==='touch')return;const k=ilBul(...p,16);if(k!==ust){ust=k;kir=true}cv.style.cursor=k?'pointer':yolda(...p)[1]<G.B/2?'grab':'default'});
const birak=e=>{const c0=cek;cek=null;if(e.type==='pointercancel'||!bas)return;const p=nerede(e);if(!c0?.hr&&Math.hypot(p[0]-bas[0],p[1]-bas[1])<9){const k=ilBul(...p);if(k)ilAc(k)}bas=null};cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',birak);cv.addEventListener('pointerleave',()=>{if(ust){ust=null;kir=true}});
cv.addEventListener('keydown',e=>{const a={ArrowRight:5,ArrowLeft:-5,Home:-100,End:100}[e.key];if(!a)return;e.preventDefault();Z.dur();ipuKapat();git(kis(Math.round(hed)+a,0,100))});
const ipuKapat=()=>{demo=false;$('#ipu').hidden=true};
// ---------- panel
let sonD=-1;const asama=()=>hed<.5?0:hed>99.5?2:1;
function git(x,zdan){hed=x;if(!zdan)Z.sessiz(x);const a=asama();if(a!==sonD){sonD=a;renkler();yaz()}kir=true}
const ek=(k,kac)=>`<li><button type="button" data-v="${k}"><b>${il[k].n}</b><span>${kac}</span></button></li>`,met=k=>say(GR[k],0)+' m';
const listeB=(L,f)=>`<ul class="sr">${L.map(i=>ek(i.k,f(i.k))).join('')}</ul>`;
const uyum=()=>IL.filter(i=>BS[i.k]<=20&&VS[i.k]<=20).length;
function ozet(){const L=IL.slice().sort((a,b)=>GR[a.k]-GR[b.k]||siraIl(a,b)),B=BT[bitis];
  if(!n())return`<p class="ne">Koşulların hepsi kapalı: 81 il aynı çizgide.</p><p>Gerçekte böyle bir başlangıç yok. Koşulları tek tek açın, hangisi hangi ili geriye çekiyor görün.</p>`;
  if(asama()<2){const a=L[0],z=L.at(-1);return`<p class="ne">En önde ${a.n} başlıyor, çizginin ${met(a.k)} gerisinden. En geride ${z.n}, ${met(z.k)}.</p><p>${n()===1?'Açık olan tek koşula':`Açık olan ${n()} koşula`} göre. En iyi durumdaki il çizgide, en zor durumdaki 20 metre geride sayılıyor.</p><h3>Önde başlayanlar</h3>${listeB(L.slice(0,5),met)}<h3>Geride başlayanlar</h3>${listeB(L.slice(-5).reverse(),met)}`}
  const F=IL.slice().sort((a,b)=>VS[a.k]-VS[b.k]),yk=IL.slice().sort((a,b)=>(VS[a.k]-BS[a.k])-(VS[b.k]-BS[b.k])),ya=k=>`${BS[k]}. → ${VS[k]}.`;
  return`<p class="ne">İlk 20’de başlayan illerden ${uyum()} tanesi ilk 20’de bitirdi. İlk sırada ${F[0].n} var.</p><p>Bitiş sırası: ${B.ne}. Başlangıçla bitiş birbirine benziyor ama aynı değil; benzerlik de neden demek değil.</p><h3>En çok öne geçenler</h3>${listeB(yk.slice(0,6),ya)}<h3>En çok geriye düşenler</h3>${listeB(yk.slice(-6).reverse(),ya)}<h3>Bitişin son sıraları</h3>${listeB(F.slice(-5).reverse(),k=>B.yz(v(k,bitis)))}`}
function kart(){const k=sec,B=BT[bitis],f=BS[k]-VS[k];return`<div class="bas"><h2>${il[k].n}</h2><button type="button" class="kapa" aria-label="Kapat">×</button></div><div class="iki"><div><b>${n()?BS[k]+'.':'Çizgide'}</b><span>${n()?`başlıyor, çizginin ${met(k)} gerisinden`:'koşullar kapalı'}</span></div><div><b>${VS[k]}.</b><span>bitiriyor: ${B.kisa}, ${B.yz(v(k,bitis))}</span></div></div>
 <p>${!n()?'':f>0?`Başladığı yerden ${f} sıra önde bitiriyor.`:f<0?`Başladığı yerden ${-f} sıra geride bitiriyor.`:'Başladığı sırada bitiriyor.'}</p><h3>Onu ne kadar geriye çekiyor?</h3>
 <table class="kars"><thead><tr><th>Koşul</th><th>${il[k].n}</th><th>Geriye</th></tr></thead><tbody>${OL.map(o=>`<tr${o.acik?'':' class="yok"'}><td>${o.ne}</td><td>${o.yz(v(k,o.a))}</td><td>${o.acik?say(o.m(k),0)+' m':'kapalı'}</td></tr>`).join('')}</tbody></table>
 <h3>17 yaşında okulda olan</h3><p>Kızların ${yuz(v(k,'y17k'),1)}, oğlanların ${yuz(v(k,'y17e'),1)} kadarı. Türkiye ortalaması ${yuz(v(0,'y17'),1)}.</p><p class="kay">Metreler gerçek bir uzaklık değil, illerin birbirine göre yerini gösteren bir çizim kuralı.</p>`}
function yaz(){const A=$('#a');A.innerHTML=sec?kart():ozet();A.scrollTop=0;const x=$('.kapa',A);if(x)x.onclick=kapa;$$('[data-v]',A).forEach(b=>b.onclick=()=>ilAc(+b.dataset.v));cv.setAttribute('aria-label',`Koşu pisti, ortasında Türkiye haritası. ${sec?il[sec].n+' seçili. ':''}Sağ ve sol oklar yarışı ilerletir. İl seçmek için aramayı kullanabilirsiniz.`)}
const adres=()=>{const L=[];if(sec)L.push('il='+sec);if(n()<5)L.push('kosul='+(OL.map((o,i)=>o.acik?i+1:'').join('')||0));if(bitis!=='y17')L.push('bitis='+bitis);history.replaceState(null,'',L.length?'#'+L.join('&'):location.pathname+location.search)};
function ilAc(k){k=+k;if(!il[k])return;sec=k;ipuKapat();yaz();adres();kir=true;isaretle()}
function kapa(){sec=null;yaz();adres();kir=true;isaretle()}
const degis=()=>{hesap();kulvar();renkler();yaz();adres();altCiz();kir=true};
$('#olc').innerHTML=OL.map((o,i)=>`<button type="button" data-i="${i}">${o.ad}</button>`).join('');const olcY=()=>$$('#olc button').forEach((b,i)=>b.setAttribute('aria-pressed',OL[i].acik));
$('#olc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=OL[+b.dataset.i];o.acik=!o.acik;olcY();ipuKapat();Z.dur();git(0);degis()};
$('#bit').innerHTML=Object.entries(BT).map(([k,b])=>`<button type="button" data-v="${k}">${b.ad}</button>`).join('');const bitY=()=>$$('#bit button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===bitis));secenek($('#bit'),k=>{bitis=k;ipuKapat();degis()});
arama($('#ara'),{yer:'İl ara',ad:'İl ara',liste:()=>IL.map(i=>({a:i.n,v:i.k})),sec:k=>ilAc(k)});
const Z=zaman($('#z'),{bas:0,son:100,deger:0,hiz:65,yaz:x=>x<1?'Çıkış':x>99?'Varış':x*4+' m',degis:x=>{ipuKapat();git(x,1)}});{const r=$('#z input'),o=$('#z output'),y=x=>x<1?'Çıkış':x>99?'Varış':Math.round(x*4)+' m';r.setAttribute('aria-label','Yarışın neresi');o.style.minWidth='3.2em';o.style.textAlign='end';Z.sessiz=x=>{r.value=x;o.textContent=y(x);r.setAttribute('aria-valuetext',y(x));r.style.setProperty('--o',x+'%')}}
// ---------- alt bölümler
const sahneye=()=>(tel?el:$('.sahne')).scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'});
const isaretle=()=>$$('#bul circle').forEach(q=>{const s=+q.dataset.k===sec;q.setAttribute('fill',s?'#1c1a17':'#b93420');q.setAttribute('r',s?9:q.dataset.r)});
function bulut(){const w=980,h=520,x0=70,x1=950,y0=16,y1=455,B=BT[bitis],L=IL.map(i=>v(i.k,bitis)),a=Math.floor(Math.min(...L)-.5),b=Math.ceil(Math.max(...L)+.3),mx=Math.max(1,n()*20),X=m=>x1-(m/mx)*(x1-x0),Q=t=>y1-(t-a)/(b-a)*(y1-y0),ad=bitis==='y17'?10:1,ET=n()?new Set([IL.reduce((p,q)=>GR[q.k]<GR[p.k]?q:p).k,IL.reduce((p,q)=>GR[q.k]>GR[p.k]?q:p).k,IL.reduce((p,q)=>v(q.k,bitis)>v(p.k,bitis)?q:p).k,34,6,80,8]):new Set();
  let s='';for(let t=Math.ceil(a/ad)*ad;t<=b;t+=ad)s+=`<line x1="${x0}" x2="${x1}" y1="${Q(t)}" y2="${Q(t)}" stroke="#ddd3c6"/><text x="${x0-10}" y="${Q(t)+5}" text-anchor="end">${t}</text>`;for(let m=0;m<=mx;m+=20)s+=`<line x1="${X(m)}" x2="${X(m)}" y1="${y0}" y2="${y1}" stroke="#ddd3c6"${m?' stroke-dasharray="4 5"':' stroke-width="4"'}/><text x="${X(m)}" y="${y1+26}" text-anchor="middle">${m?m+' m':'çizgi'}</text>`;
  s+=`<text x="${(x0+x1)/2}" y="${y1+56}" text-anchor="middle">Çizginin kaç metre gerisinden başladı?</text>`;const nk=IL.map(i=>[i,X(GR[i.k]),Q(v(i.k,bitis))]);for(const[i,x,y]of nk)s+=`<circle cx="${x}" cy="${y}" r="${tel?9:6.5}" data-r="${tel?9:6.5}" data-k="${i.k}" fill="#b93420" fill-opacity=".85" stroke="#fff"><title>${i.n}: ${say(GR[i.k],0)} m, ${B.yz(v(i.k,bitis))}</title></circle>`;for(const[i,x,y]of nk)if(ET.has(i.k)){const sa=x>x1-110;s+=`<text x="${x+(sa?-11:11)}" y="${y+(i.k===6?-9:5)}" text-anchor="${sa?'end':'start'}" stroke="#fff" stroke-width="4" paint-order="stroke">${i.n}</text>`}
  $('#bul').innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Her nokta bir il. Yatayda başlangıç yeri, dikeyde ${B.ne}.">${s}</svg>`;$$('#bul circle').forEach(q=>q.onclick=()=>{ilAc(+q.dataset.k);sahneye()});$('#bulne').textContent=`Her nokta bir il. Sağdakiler çizgiye yakın başladı. Yukarıdakiler: ${B.ne}${bitis==='y17'?' daha çok, yüzde':' daha uzun'}. Bir ile basın.`;isaretle()}
let tc=null;function altCiz(){bulut();$('#tne').textContent='Metreler açık olan koşullara göre. Yukarıdan koşul kapatınca tablo da değişir.';if(tc)return tc();tc=tablo($('#t'),{sutun:[{b:'İl',v:i=>i.n},{b:'Çizgiden geri',v:i=>GR[i.k],y:i=>met(i.k),sayi:1},{b:'Çıkış sırası',v:i=>BS[i.k],sayi:1},{b:'Varış sırası',v:i=>VS[i.k],sayi:1},{b:'17 yaş okulda',v:i=>v(i.k,'y17'),y:i=>yuz(v(i.k,'y17'),1),sayi:1},{b:'Beklenen okul yılı',v:i=>v(i.k,'muh'),y:i=>say(v(i.k,'muh'),1),sayi:1},...OL.map(o=>({b:o.ne,v:i=>v(i.k,o.a),y:i=>o.yz(v(i.k,o.a)),sayi:1}))],veri:()=>IL,sira:2,yon:1,ilk:15,tikla:i=>{ilAc(i.k);sahneye()}})}
const MEB='https://sgb.meb.gov.tr/www/milli-egitim-istatistikleri-orgun-egitim-2025-2026/icerik/914',VP='https://veriportali.tuik.gov.tr/tr/databrowser/tuik/TR,',OS='https://cdn.osym.gov.tr/2026-yks-yerlestirme-sonuclarina-liskin-sayisal-bilgiler-bxo4wg-18092428.pdf',BI='https://biruni.tuik.gov.tr/bolgeselistatistik/';
$('#n').innerHTML=notlar([
{b:'Neden sınav puanı yok?',m:'ÖSYM üniversite sınavının sonuçlarını yalnız ülke geneli için yayımlıyor, illere göre başarı ya da yerleştirme sayısı vermiyor. Lise sınavı için de güncel, resmî bir il listesi bulamadık. Bu yüzden bitişte sınav başarısı değil, okulda kalma var.',u:[OS]},
{b:'Metreler nasıl hesaplandı?',m:'Her koşulda en iyi durumdaki il çizgide, en zor durumdaki il 20 metre geride. Ötekiler aradaki yerlerine göre orantılı. Açık koşulların metreleri toplanıyor. Koşullara eşit ağırlık vermek bizim seçimimiz; başka bir ağırlık başka bir sıra verir.'},
{b:'İlişki, neden değildir',m:'Geride başlayan iller çoğu zaman geride bitiriyor. Ama bu harita, dersliği ya da öğretmeni artırmanın bitişi ne kadar değiştireceğini söylemez. Taşımalı eğitim, çalışmak zorunda kalan çocuklar, göç ve daha pek çok şey burada yok.'},
{b:'17 yaşında okulda olan',m:'17 yaşındaki öğrencilerin 17 yaşındaki nüfusa oranı (net okullaşma), 2025-2026. Yalnız Türkiye vatandaşları. Erken mezun olanlar da okulda sayılmıyor. Çocuğun kayıtlı adresi ile okulu ayrı illerdeyse oran oynayabilir. Birbirine yakın illerin sırası küçük farklarla değişir.',u:[MEB]},
{b:'Beklenen okul yılı',m:'TÜİK’in muhtemel eğitim süresi, 2025: bugünkü okullaşma sürse okula yeni başlayan bir çocuğun ilkokuldan yükseköğretimin sonuna dek okulda geçireceği yıl.',u:[VP+'DF_MUHTEMEL_EGITIM_SURE_ISCED_1_8,1.0']},
{b:'Koşullar tam olarak ne?',m:'Derslik başına öğrenci: ilkokul ve ortaokul birlikte. Öğretmen başına öğrenci: ortaokul. Okul öncesi: 5 yaş net okullaşma. Üçü de 2025-2026 öğretim yılı. Büyüklerin okuduğu yıl: 25 yaş ve üstünün ortalaması, 2025.',u:[MEB,VP+'DF_ORTALAMA_EGITIM_SURE,1.0']},
{b:'Kişi başına üretim gelir değildir',m:'İlde bir yılda üretilen mal ve hizmetin nüfusa bölümü, 2025, o yılın lirasıyla. Ailelerin eline geçen para değil: bir sanayi ilinde üretilen değerin hepsi orada yaşayanlara kalmaz.',u:[BI]},
{b:'Kalabalık derslik her yerde aynı şey mi?',m:'Hayır. Az öğrenci, nüfusu azalan ve köyleri dağınık illerde de görülür. Sabah ve öğleden sonra iki ayrı grubun aynı dersliği kullandığı okullarda bu sayı, sınıfta oturan öğrenciden fazladır.'}]);
$('#k').innerHTML=[['Millî Eğitim Bakanlığı, Örgün Eğitim 2025-2026',MEB,'derslik, öğretmen, okul öncesi ve 17 yaş okullaşma'],['TÜİK, Muhtemel Eğitim Süresi',VP+'DF_MUHTEMEL_EGITIM_SURE_ISCED_1_8,1.0','2025'],['TÜİK, Ortalama Eğitim Süresi',VP+'DF_ORTALAMA_EGITIM_SURE,1.0','25 yaş ve üstü, 2025'],['TÜİK, İl Bazında Gayrisafi Yurt İçi Hasıla',BI,'kişi başına, 2025'],['ÖSYM, 2026-YKS sayısal bilgiler',OS,'il ayrımı olmadığını gösteren belge']].map(k=>`<li><a href="${k[1]}" target="_blank" rel="noopener">${k[0]}</a>: ${k[2]}</li>`).join('')+'<li>İl sınırları: geoBoundaries (CC BY 4.0).</li>';
// ---------- açılış
await Promise.all([document.fonts.load('800 20px "Sofia Sans Extra Condensed"','ğşıİçöü0'),document.fonts.load('900 40px "Sofia Sans Extra Condensed"','ğş')]).catch(()=>{});
const h0=new URLSearchParams(location.hash.slice(1));if(il[+h0.get('il')])sec=+h0.get('il');if(BT[h0.get('bitis')])bitis=h0.get('bitis');if(h0.has('kosul'))OL.forEach((o,i)=>o.acik=h0.get('kosul').includes(i+1));
olcY();bitY();hesap();new ResizeObserver(boy).observe(el);boy();sonD=0;renkler();yaz();altCiz();if(AZ||location.hash)for(const i of IL){KY[i.k]=GR[i.k];KO[i.k]=KL.b[i.k]}else demo=true;
$('.yuk')?.remove();requestAnimationFrame(dongu);if(demo)setTimeout(()=>demo=false,700);
if(!location.hash)setTimeout(()=>{if(hed===0&&!sec){const p=$('#ipu');p.textContent=tel?'Başlat’a basın ya da öndeki formayı pist boyunca çekin.':'Başlat’a basın ya da formaları pist boyunca elinizle çekin.';p.hidden=false}},AZ?0:2300);
window.HARITA={yenidenSigdir:()=>{W=0;boy();kir=true},ilAc,kapa,git:x=>{Z.dur();ipuKapat();git(x)},kosul:L=>{OL.forEach((o,i)=>o.acik=L.includes(i));olcY();degis()},bitis:b=>{bitis=b;bitY();degis()},oyna:()=>Z.oyna(),durum:()=>({GR,BS,VS,hed,u,uyum:uyum()}),oncu,yer:()=>yer};window.NH=window.HARITA;
