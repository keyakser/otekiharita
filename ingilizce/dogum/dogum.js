// Doğduğundan beri: doğum yılının ilk on yılı ile son on yıl arasındaki fark, eriyen bir Türkiye maketi olarak.
import{$,$$,al,say,kacis,arama,cubuklar,tablo,notlar,secenek}from'../ortak/harita.js';
import{maket,AZ,KAL}from'./maket.js';
const D=await al('veri.json'),B=D.bas,SON=D.son,ENC=2015,IL=Object.entries(D.ad).map(([k,n])=>({k:+k,n})).sort((a,b)=>a.n.localeCompare(b.n,'tr')),TAM=2.95;
// ---- hesap: on yıllık ortalamalar
const ort=(s,a)=>{let t=0;for(let i=0;i<10;i++)t+=s[a-B+i];return t/10},son=s=>ort(s,SON-9);
const isi=(r,b,y=SON)=>ort(r.t,y-9)-ort(r.t,b); // b yılında doğanın ilk on yılı -> y yılında biten on yıl
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),yv=v=>{const x=Number(v.toFixed(1));return x<0?'−'+say(-x,1):say(x,1)},ar=v=>(Number(v.toFixed(1))>0?'+':'')+yv(v)+'°';
const cok=(n,a,b)=>say(n)+' '+(n===1?a:b);
const ara=y=>y+'–'+(y+9);
// ---- durum
let sec=null,kip='',yil=1984,yil2=1957,oyn=null,M=null;const adres=()=>{const q=[];if(sec)q.push('il='+sec);q.push('y='+yil);if(kip)q.push(kip+'='+yil2);history.replaceState(null,'','#'+q.join('&'))};
const el=$('#h'),cv=document.createElement('canvas');el.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','A melting model of Turkey. Provinces that warmed more sink more. Use the search box on the left to pick a province.');
// ---- yıl tekeri: silindir üstünde yıllar
function teker(kok,{ad,degis}){
 const c=document.createElement('canvas'),x=c.getContext('2d');kok.append(c);kok.tabIndex=0;kok.setAttribute('role','slider');kok.setAttribute('aria-label',ad);kok.setAttribute('aria-valuemin',B);kok.setAttribute('aria-valuemax',ENC);
 let p=ENC,v=0,hedef=null,tut=null,W=0,Y=0,d=1,raf=0,ilk=0,sonT=0;let AC=.40;
 const R=()=>Math.min(W*.5,560)*.98,PX=()=>R()*AC;
 const boy=()=>{W=kok.clientWidth;AC=W<600?.64:.40;Y=kok.clientHeight;d=Math.min(devicePixelRatio||1,2);if(!W)return;c.width=W*d;c.height=Y*d;ciz()};
 const ciz=()=>{if(!W)return;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,Y);const r=R(),bu=Y*.60,yz=getComputedStyle(kok).getPropertyValue('--yazi')||'#2a1a17';x.textAlign='center';x.textBaseline='alphabetic';
  // dişler
  x.fillStyle=yz;for(let k=Math.ceil((p-1.5/AC)*5);k<=(p+1.5/AC)*5;k++){const t=(k/5-p)*AC,q=Math.cos(t);if(q<.05||k/5<B-.01||k/5>ENC+.01)continue;const b=k%5===0,h=(b?17:9)*(.55+.45*q);x.globalAlpha=(b?.85:.38)*q*q;x.fillRect(W/2+Math.sin(t)*r-(b?1.2:.7)*q,Y-6-h,(b?2.4:1.4)*q+.3,h)}
  for(let y=Math.max(B,Math.floor(p-3.6));y<=Math.min(ENC,Math.ceil(p+3.6));y++){const t=(y-p)*AC,q=Math.cos(t);if(q<.12)continue;const u=Math.max(0,1-Math.abs(y-p)),b=(W<600?23:30)+(W<600?25:38)*u*u*(3-2*u);x.save();x.globalAlpha=Math.min(1,.14+q*q*.36+u*.62);x.translate(W/2+Math.sin(t)*r,Y-32);x.scale(q,1);x.font=`700 ${b}px Unbounded,sans-serif`;try{x.letterSpacing=-b*.055+'px'}catch(e){}x.fillStyle=yz;x.fillText(y,0,0);x.restore()}
  x.globalAlpha=1;x.fillStyle=getComputedStyle(kok).getPropertyValue('--vurgu')||'#b8432a';x.beginPath();x.moveTo(W/2-8,Y);x.lineTo(W/2+8,Y);x.lineTo(W/2,Y-10);x.fill()};
 const bildir=s=>{const y=Math.round(p);kok.setAttribute('aria-valuenow',y);ciz();degis(p,y,s)};
 const don=t=>{raf=0;const dt=Math.min(.04,(t-sonT)/1000||.016);sonT=t;if(tut)return;if(hedef!=null){const f=hedef-p;v+=(f*90-v*17)*dt;p+=v*dt;if(Math.abs(f)<.004&&Math.abs(v)<.03){p=hedef;v=0;hedef=null}}else{v*=Math.exp(-2.6*dt);p+=v*dt;if(p<B||p>ENC){hedef=kis(Math.round(p),B,ENC)}else if(Math.abs(v)<3.2)hedef=kis(Math.round(p+v*.14),B,ENC)}bildir(hedef==null&&v===0);if(hedef!=null||v)raf=requestAnimationFrame(don)};
 const kos=()=>{if(!raf){sonT=performance.now();raf=requestAnimationFrame(don)}};
 kok.addEventListener('pointerdown',e=>{if(e.button)return;gosteri=false;kok.setPointerCapture(e.pointerId);durdur();tut={x:e.clientX,p,x0:e.clientX,t:e.timeStamp,v:0};hedef=null;v=0;kok.focus({preventScroll:true})});
 kok.addEventListener('pointermove',e=>{if(!tut)return;const dx=e.clientX-tut.x,dt=Math.max(1,e.timeStamp-tut.t);let y=tut.p-(e.clientX-tut.x0)/PX();if(y<B)y=B-(1-Math.exp((y-B)*.8))*.9;if(y>ENC)y=ENC+(1-Math.exp((ENC-y)*.8))*.9;p=y;tut.v=.6*tut.v+.4*(-dx/PX()/dt*1000);tut.x=e.clientX;tut.t=e.timeStamp;bildir(false)});
 const bit=e=>{if(!tut)return;const q=tut;tut=null;if(e.type==='pointerup'&&Math.abs(e.clientX-q.x0)<5){const k=(e.clientX-kok.getBoundingClientRect().left-W/2)/R();hedef=kis(Math.round(p+Math.asin(kis(k,-.98,.98))/AC),B,ENC);v=0}else v=e.timeStamp-q.t>90?0:kis(q.v,-60,60);if(AZ){p=hedef??kis(Math.round(p),B,ENC);hedef=null;v=0;bildir(true);return}if(!v&&hedef==null)hedef=kis(Math.round(p),B,ENC);kos()};
 kok.addEventListener('pointerup',bit);kok.addEventListener('pointercancel',bit);
 kok.addEventListener('keydown',e=>{const a={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10,Home:-99,End:99}[e.key];if(!a)return;e.preventDefault();durdur();git(kis(Math.round(hedef??p)+a,B,ENC))});
 kok.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();durdur();hedef=null;p=kis(p+e.deltaX/PX(),B,ENC);bildir(false);clearTimeout(ilk);ilk=setTimeout(()=>{hedef=Math.round(p);kos()},140)},{passive:false});
 const git=(y,hemen)=>{y=kis(y,B,ENC);if(AZ||hemen){p=y;v=0;hedef=null;bildir(true)}else{hedef=y;kos()}};
 new ResizeObserver(boy).observe(kok);document.fonts?.ready.then(boy);boy();return{git,ciz:boy,get p(){return p},get hareket(){return!!tut||!!raf},koy(y){p=y;ciz()}}}
// ---- sahne
let sonEg=.93;const EG=()=>S.W<700&&!kip?1.14:kip?.86:.93,S={W:0,Y:0,d:1,kir:true,duz:1},ham={yon:0,eg:.93,yk:1},kam={yon:0,eg:.93,yk:1};const hedefM=[new Float32Array(82),new Float32Array(82)],hizM=[new Float32Array(82),new Float32Array(82)];let pis=[true,true],goster=1;
const gor=()=>{const dar=S.W<700,t=dar?84:104,k=dar?24:26;if(!kip){return[{i:1,x:0,y:0,w:S.W,h:S.Y,mx:0,my:dar?46:0,mw:S.W,mh:S.Y-t-k-(dar?46:0),t:S.Y-t-2,k:S.Y-t-k}]}const h=S.Y/2;return[0,1].map(j=>({i:j,x:0,y:Math.round(j*h),w:S.W,h:Math.round(h),mw:S.W,mh:h-t-k+8,my:0,t:(j+1)*h-t-2,k:(j+1)*h-t-k+2}))};
// kamera uzaklığı: maketin eni ve boyu ayrılan yere sığsın; maket görüş alanının üst bölümünde dursun
const TANA=Math.tan(.2);const kamera=v=>{const en=M.A*.985,boyu=Math.sin(kam.eg)*.93+.17;const pw=v.w*(v.mw<700?.975:.93),ph=v.mh*.95,s=Math.min(pw/en,ph/boyu)*kam.yk,d=v.w/(2*TANA*s);const kay=(v.h/2-(v.my+v.mh/2))/s;return{x:0,y:-kay/Math.sin(kam.eg)*.985,yon:kam.yon,eg:kam.eg,d:d,k:{x:v.x,y:v.y,w:v.w,h:v.h}}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),ZEM=rgb('#f3efe8');
function hedefle(){for(const[j,b]of[[0,yil2],[1,yil]]){const y=oyn?Math.max(b+9,oyn.y):SON,p=j?T1.p:T0.p,a=kis(Math.floor(p),B,ENC),c=Math.min(ENC,a+1),u=kis(p-a),yy=Math.floor(y),yu=y-yy,y2=Math.min(SON,yy+1);for(const k in D.il){const r=D.il[k];const f=q=>oyn&&yy<q+9?0:isi(r,q,yy)*(1-yu)+isi(r,q,y2)*yu;hedefM[j][k]=kis((f(a)*(1-u)+f(c)*u)/TAM,0,1.02)}}S.kir=true;uyan()}
let sonZ=0,yav=.0167,oran=1,calis=false,gorunur=true;
const uyan=()=>{if(calis||!M||!gorunur)return;calis=true;bos=0;sonZ=performance.now();requestAnimationFrame(dongu)};
let bos=0;function dongu(t){if(!gorunur){calis=false;return}const dt=Math.min(.05,(t-sonZ)/1000||.016);sonZ=t;const can=adim(dt);
 if(can||S.kir){bos=0;S.kir=false;cizHep(can,dt)}else if(++bos===1)cizHep(false,dt);else if(bos>2){calis=false;return}requestAnimationFrame(dongu)}
function adim(dt){let can=T1.hareket||T0.hareket;if(oyn){oyn.y+=dt*oyn.hiz;if(oyn.y>=SON){const b=oyn.b;oyn=null;dugme();surYaz(b)}else surYaz();hedefle();can=true}
 for(let j=kip?0:1;j<2;j++){const q=M.Q[j].v,h=hedefM[j];let f=false;for(let i=1;i<82;i++){const a=h[i]-q[i*2],b=h[i]-q[i*2+1];if(Math.abs(a)>4e-4||Math.abs(b)>8e-4){q[i*2]+=a*(AZ?1:1-Math.exp(-dt*9));q[i*2+1]+=b*(AZ?1:1-Math.exp(-dt*(b>0?3.4:5)));f=true}}if(f||pis[j]){M.pisir(j,sec);pis[j]=false;can=true}}
 for(const a of['yon','eg','yk']){const f=ham[a]-kam[a];if(Math.abs(f)>2e-4){kam[a]+=f*(AZ?1:1-Math.exp(-dt*12));can=true}}return can}
function cizHep(uz,dt){if(uz){yav=.93*yav+.07*Math.min(dt,.034);if(yav>.0225&&oran>.55){oran=Math.max(.55,oran*.92);yav=.018}else if(yav<.0176&&oran<1)oran=Math.min(1,oran*1.004)}const o=uz?oran:1,w=Math.round(S.W*S.d*o),h=Math.round(S.Y*S.d*o);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}for(const v of gor()){const K=kamera(v);M.ciz(v.i,K,K.k,S.d*o,S.Y,ZEM)}etiket()}

// ---- etiketler
const et=$('#et'),EL=new Map();function etiket(){const L=[];for(const v of gor()){const K=kamera(v),b=v.i?yil:yil2,q=M.Q[v.i].v,yz=i=>oyn?ar(q[i*2]*TAM):ar(isi(D.il[i],Math.round((v.i?T1:T0).p)));
  const ekle=(i,ana)=>{const o=D.o[i],[x,y]=M.yer(i,o),z=KAL*(1-.90*q[i*2])+.012,[X,Y]=M.izdus(K,K.k,[x,y,z]);L.push({id:v.i+'_'+i,X,Y,ana,h:`${kacis(D.ad[i])} <b>${yz(i)}</b>`})};
  if(sec)ekle(sec,true);if(goster&&!oyn){const s=IL.map(i=>[isi(D.il[i.k],Math.round((v.i?T1:T0).p)),i.k]).sort((a,b)=>a[0]-b[0]);if(s[80][0]>.3)for(const[,k]of[s[80],s[0]])if(k!==sec)ekle(k,false)}}
 const var1=new Set;const ana=L.filter(l=>l.ana);for(const l of L){if(!l.ana&&ana.some(a=>a.id[0]===l.id[0]&&Math.abs(a.X-l.X)<130&&Math.abs(a.Y-24-l.Y)<46))continue;var1.add(l.id);let e=EL.get(l.id);if(!e){e=document.createElement('div');et.append(e);EL.set(l.id,e)}if(e._h!==l.h){e.innerHTML=l.h;e._h=l.h;e._w=0}e.className=l.ana?'ana':'';e._w=e.offsetWidth;const x=kis(l.X-e._w/2,4,S.W-e._w-4);e.style.transform=`translate(${x.toFixed(1)}px,${(l.Y-(l.ana?e.offsetHeight:8)).toFixed(1)}px)`}
 for(const[k,e]of EL)if(!var1.has(k)){e.remove();EL.delete(k)}}
// ---- girdi: sürükle = çevir, dokun = il seç
const el2=new Map();let bas0=null,kaydi=false;const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;el.append(ip);
const ner=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},vur=([x,y])=>{for(const v of gor())if(y>=v.y&&y<v.y+v.h){const K=kamera(v);return{i:v.i,k:M.bul(v.i,K,K.k,x,y)}}return{i:1,k:0}};
cv.addEventListener('pointerdown',e=>{if(!M)return;const p=ner(e);el2.set(e.pointerId,p);if(el2.size===1){bas0={p,yon:ham.yon,eg:ham.eg};kaydi=false}ip.hidden=true;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!M)return;const p=ner(e);if(el2.has(e.pointerId)){const o=el2.get(e.pointerId);if(el2.size===1){const dx=p[0]-bas0.p[0],dy=p[1]-bas0.p[1];if(Math.hypot(dx,dy)>5)kaydi=true;if(kaydi){ham.yon=kis(bas0.yon-dx/S.W*1.6,-.75,.75);if(e.pointerType==='mouse')ham.eg=kis(bas0.eg+dy/S.Y*1.6,.42,1.45);uyan()}}else{kaydi=true;const d=[...el2].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-d[0],o[1]-d[1]),b=Math.hypot(p[0]-d[0],p[1]-d[1]);if(a>1)ham.yk=kis(ham.yk*b/a,.8,2.6);uyan()}el2.set(e.pointerId,p);return}
 if(e.pointerType==='touch')return;const q=vur(p);cv.style.cursor=q.k?'pointer':'grab';if(q.k){const b=q.i?yil:yil2,r=D.il[q.k];ip.innerHTML=`<b>${kacis(D.ad[q.k])} ${ar(isi(r,b))}</b><span>${ara(b)} average ${yv(ort(r.t,b))}°C, last ten years ${yv(son(r.t))}°C</span>`;ip.hidden=false;const w=ip.offsetWidth,h=ip.offsetHeight;ip.style.transform=`translate(${kis(p[0]+16,8,S.W-w-8)}px,${p[1]+20+h>S.Y?p[1]-h-12:p[1]+20}px)`}else ip.hidden=true});
const birak=e=>{if(!el2.delete(e.pointerId))return;if(!kaydi&&e.type==='pointerup'){const q=vur(ner(e));q.k?ilAc(q.k):ozet()}else if(!el2.size&&Math.abs(ham.yon)<.12){ham.yon=0;uyan()}};cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',birak);cv.addEventListener('pointerleave',()=>ip.hidden=true);
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&ham.yk<=1.001&&e.deltaY>0)return;e.preventDefault();ham.yk=kis(ham.yk*Math.exp(-kis(e.deltaY,-90,90)*(e.ctrlKey?.012:.002)),1,2.6);uyan()},{passive:false});
cv.addEventListener('keydown',e=>{const a={ArrowLeft:['yon',.12],ArrowRight:['yon',-.12],ArrowUp:['eg',.08],ArrowDown:['eg',-.08]}[e.key];if(a)ham[a[0]]=kis(ham[a[0]]+a[1],a[0]==='yon'?-.75:.42,a[0]==='yon'?.75:1.45);else if(e.key==='0'){ham.yon=0;ham.eg=EG();ham.yk=1}else return;e.preventDefault();uyan()});
// ---- yazılar
const GER=[['h',['hot day','hot days'],3],['n',['hot night','hot nights'],8],['d',['frost day','frost days'],-1]]; // hangi sayı anlatılsın: ilde anlamlı olan ilki
function olay(r,b){const f=k=>[Math.round(ort(r[k],b)),Math.round(son(r[k]))];for(const[k,ne,az]of GER){const[a,c]=f(k);if(c>=az){return a===c?`There are ${cok(c,...ne)} a year on average, the same as in your childhood.`:a===0?`In your childhood there were almost no ${ne[1]}. Now there ${c===1?'is':'are'} ${say(c)} a year.`:`In your childhood there ${a===1?'was':'were'} ${cok(a,...ne)} a year. Now there ${c===1?'is':'are'} ${say(c)}.`}}}
const satirlar=(r,b)=>`<table class="ikikol"><thead><tr><th></th><th class="n">${ara(b)}</th><th class="n">${ara(SON-9)}</th></tr></thead><tbody>${[['Annual mean',s=>yv(s)+'°','t'],['Hot days, 35°C and above',s=>say(Math.round(s)),'h'],['Hot nights, never below 20°C',s=>say(Math.round(s)),'n'],['Frost days',s=>say(Math.round(s)),'d']].map(([a,f,k])=>`<tr><td>${a}</td><td class="n">${f(ort(r[k],b))}</td><td class="n"><b>${f(son(r[k]))}</b></td></tr>`).join('')}</tbody></table>`;
const cizim=(r,b,ad)=>{const N=SON-B,w=Math.min(380,innerWidth-36),h=176,K=[];for(let y=B;y<=SON-9;y++)K.push([y+4.5,ort(r.t,y)]);const a=Math.min(...r.t)-.2,z=Math.max(...r.t)+.2,X=y=>4+(y-B)/N*(w-8),Y=v=>16+(z-v)/(z-a)*(h-44),o1=ort(r.t,b),o2=son(r.t),ust=Math.abs(b-(SON-9))<14;
 return`<svg class="cizgi" viewBox="0 0 ${w} ${h}" role="img" aria-label="${kacis(ad)}: ${ara(b)} average ${yv(o1)}°C, ${ara(SON-9)} average ${yv(o2)}°C">${r.t.map((v,i)=>`<circle cx="${X(B+i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.1" fill="#d9a48c"/>`).join('')}<path d="M${K.map(([y,v])=>X(y).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}" fill="none" stroke="#c9775a" stroke-width="2"/>${[[b,o1,'#3f7fa5'],[SON-9,o2,'var(--vurgu)']].map(([y,v,c],i)=>`<path d="M${X(y)} ${Y(v)}H${X(y+9)}" stroke="${c}" stroke-width="6"/><text x="${X(y+4.5)}" y="${Y(v)+(i&&!ust?-12:i?-12:24)}" text-anchor="${i?'end':X(y)<40?'start':'middle'}" ${i?`dx="${X(y+9)-X(y+4.5)}"`:X(y)<40?`dx="${-(X(y+4.5)-X(y))}"`:''}>${yv(v)}°</text>`).join('')}${[1950,1975,2000,2025].map(y=>`<text class="y" x="${X(y)}" y="${h-4}" text-anchor="${y===2025?'end':y===1950?'start':'middle'}">${y}</text>`).join('')}</svg>`};
const kusak=(r,ad)=>kip?`<h3>${kip==='anne'?'Your mother and you':'You and your child'}</h3><div class="kusak">${[[yil2,kip==='anne'?`Your mother, if born in ${yil2}`:`Your child, if born in ${yil2}`],[yil,`You, ${yil}`]].sort((a,b)=>a[0]-b[0]).map(([y,s])=>`<div><b>${ar(isi(r,y))}</b><span>${s}</span></div>`).join('')}</div><p style="margin-top:10px">${kusakCumle(r,ad)}</p>`:'';
function kusakCumle(r,ad){const x=ort(r.t,yil2),y=ort(r.t,yil),f=Number((Number(y.toFixed(1))-Number(x.toFixed(1))).toFixed(1)),k=kip==='anne'?'your mother':'your child';return`${ad} averaged ${yv(x)}°C in the first ten years of ${k}’s life and ${yv(y)}°C in yours. ${f===0?'Both childhoods were equally warm.':`${f>0?'Your childhood':kip==='anne'?'Your mother’s childhood':'Your child’s childhood'} was ${yv(Math.abs(f))}°C warmer.`}`}
const bin=b=>b>2006?`<p class="uyari">${ara(b)} partly overlaps with the last ten years, so the difference comes out small.</p>`:'';
const yont=b=>`<p class="kay">Comparison: the average of your first ten years (${ara(b)}) and of the last ten years (${ara(SON-9)}). Whole province, ERA5 model, degrees Celsius.</p>`;
function yaz(h,ust){const A=$('#a'),t=A.scrollTop;A.innerHTML=h;A.scrollTop=ust?0:t;const x=$('.kapa',A);if(x)x.onclick=()=>ozet();$$('.cubuk button',A).forEach(b=>b.onclick=()=>ilAc(+b.dataset.v))}
const isindi=(ad,f)=>Number(f.toFixed(1))<=0?`${ad} has not warmed since then.`:`${ad} has warmed ${yv(f)}°C since then.`;
function kart(ust){if(!sec)return ozetYaz(ust);const r=D.il[sec],ad=D.ad[sec],f=isi(r,yil);yaz(`<div class="bas"><h2>${ad}</h2><button class="kapa" aria-label="Close">×</button></div><p class="buyuk">${ar(f)}</p><p class="cumle">You were born in ${yil}. ${isindi(ad,f)}</p><p class="cumle">${olay(r,yil)}</p>${bin(yil)}${kusak(r,ad)}<h3>Your childhood and now</h3>${satirlar(r,yil)}<h3>76 years of temperature</h3>${cizim(r,yil,ad)}<p class="kay">Dots are single years, the thin line is the ten-year average, and the thick segments are the two periods compared.</p>${yont(yil)}`,ust)}
function ozetYaz(ust){const f=isi(D.tr,yil),L=IL.map(i=>({id:i.k,a:i.n,v:isi(D.il[i.k],yil)})).sort((a,b)=>b.v-a.v),k=x=>({...x,v:Math.max(0,x.v),c:x.v>1.9?'#d9694a':x.v>1?'#e9a184':'#8fb9d2'}),yy=v=>ar(v);yaz(`<p class="buyuk">${ar(f)}</p><p class="cumle">You were born in ${yil}. ${isindi('Turkey',f)}</p><p style="margin-top:8px">Pick your province or tap the model.</p>${bin(yil)}${kusak(D.tr,'Turkey')}<h3>Provinces that melted most</h3>${cubuklar(L.slice(0,6).map(k),{tik:true,en:TAM,yaz:yy})}<h3>Melted least</h3>${cubuklar(L.slice(-4).reverse().map(k),{tik:true,en:TAM,yaz:yy})}${yont(yil)}`,ust)}
function ilAc(k){k=+k;if(!D.il[k])return;sec=k;goster=0;pis=[true,true];kart(true);adres();S.kir=true;uyan()}
function ozet(){sec=null;goster=1;pis=[true,true];ozetYaz(true);adres();S.kir=true;uyan()}
// ---- yıl, kuşak, oynatma
const kun=()=>{const a=$('#k1'),b=$('#k0');a.textContent='Your birth year';b.textContent=kip==='anne'?'Your mother’s birth year':'Your child’s birth year'};
let tb=0;const tabloBas=()=>{clearTimeout(tb);tb=setTimeout(()=>{$('#tB').textContent=`All provinces since ${yil}`;$('#tAlt').textContent=`Difference between the ${ara(yil)} average and the ${ara(SON-9)} average, in °C. Click a province to open it on the model. Differences can be off by 0.1 because of rounding.`;tabloCiz()},160)};
let hazir=false,gosteri=false;const yilDegis=(kim)=>(p,y,bitti)=>{if(!hazir)return;if(kim?y!==yil:y!==yil2){if(kim)yil=y;else yil2=y;kart(false);if(kim)tabloBas()}if(bitti){if(gosteri)gosteri=false;else adres()}hedefle();S.kir=true;uyan()};
const T1=teker($('#t1'),{ad:'Your birth year',degis:yilDegis(1)}),T0=teker($('#t0'),{ad:'Birth year to compare',degis:yilDegis(0)});
const yerles=()=>{S.W=el.clientWidth;S.Y=el.clientHeight;S.d=Math.min(devicePixelRatio||1,2);if(!S.W)return;for(const v of gor()){const t=v.i?'1':'0';$('#t'+t).style.top=v.t+'px';$('#k'+t).style.top=v.k+'px'}$('#t0').hidden=$('#k0').hidden=!kip;{const o=$('#oy'),d=S.W<700;o.style.top=kip?gor()[0].k-(d?12:10)+'px':d?'8px':'14px';o.classList.toggle('kucuk',!!kip&&d)}const e=EG();if(e!==sonEg){sonEg=e;ham.eg=e}S.kir=true;uyan()};
function kipSec(v){kip=v;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));if(v){yil2=v==='anne'?Math.max(B,yil-27):Math.min(ENC,yil+28);T0.koy(yil2)}kun();yerles();if(v)T0.ciz();hedefle();kart(false);adres()}
const surYaz=b=>{const e=$('#sur');if(!oyn){if(b){e.innerHTML=`<b>${SON}</b><span>${ara(SON-9)} average</span>`;clearTimeout(surYaz.z);surYaz.z=setTimeout(()=>{if(!oyn)e.hidden=true},1800)}return}e.hidden=false;const y=Math.floor(oyn.y);e.innerHTML=`<b>${y}</b><span>${y-9}–${y} average</span>`};
const dugme=()=>{const o=!!oyn;$('#oy span').textContent=o?'Pause':'Play the years';$('#oy').setAttribute('aria-label',o?'Pause':'Play the years');$('#oy path').setAttribute('d',o?'M4 3h4v14H4zM12 3h4v14h-4z':'M4 2l14 8-14 8z')};
function durdur(){if(!oyn)return;oyn=null;$('#sur').hidden=true;dugme();hedefle()}
function oynat(){if(oyn)return durdur();const b=kip?Math.min(yil,yil2):yil,s=SON-b-9;if(s<=0)return;if(AZ)return;oyn={b,y:b+9,hiz:Math.max(2.2,s/7)};for(const j of[0,1])for(let i=1;i<82;i++)M.Q[j].v[i*2]=Math.min(M.Q[j].v[i*2],.02);dugme();hedefle()}
$('#oy').onclick=oynat;if(AZ)$('#oy').hidden=true;
secenek($('#kip'),kipSec);
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>IL.map(i=>({a:i.n,b:ar(isi(D.il[i.k],yil)),v:i.k})),sec:ilAc});
const n0=k=>r=>Math.round(ort(D.il[r][k],yil)),n1=k=>r=>Math.round(son(D.il[r][k]));
const tabloCiz=tablo($('#t'),{sutun:[{b:'Province',v:r=>D.ad[r]},{b:'Difference',v:r=>isi(D.il[r],yil),y:r=>ar(isi(D.il[r],yil)),sayi:1},{b:'First ten years',v:r=>ort(D.il[r].t,yil),y:r=>yv(ort(D.il[r].t,yil))+'°',sayi:1},{b:'Last ten years',v:r=>son(D.il[r].t),y:r=>yv(son(D.il[r].t))+'°',sayi:1},{b:'Hot days, then',v:n0('h'),sayi:1},{b:'Hot days, now',v:n1('h'),sayi:1},{b:'Frost days, then',v:n0('d'),sayi:1},{b:'Frost days, now',v:n1('d'),sayi:1}],veri:()=>IL.map(i=>i.k),sira:1,yon:-1,ilk:15,tikla:k=>{ilAc(k);scrollTo({top:0,behavior:AZ?'auto':'smooth'})}});
$('#n').innerHTML=notlar([
 {b:'What does “warmed” mean?',m:'A single year can be unusually hot or cold. So two ten-year periods are compared: the ten years starting with your birth year, and 2016–2025. The difference is in annual mean temperature.'},
 {b:'Born in 2007 or later',m:'Your first ten years partly overlap with the last ten, so the difference looks smaller than it is. Ten years have not yet passed for people born after 2016, so the wheel ends at 2015.'},
 {b:'Born before 1950',m:'The data starts in 1950. If you were born earlier, the wheel stops at 1950 and the comparison uses 1950–1959.'},
 {b:'Where do the numbers come from?',m:'From ERA5, which combines measurements from around the world with a weather model to rebuild the past. A province’s number is the average of the roughly 25-kilometer squares inside it, mountains and plains together. It differs from a thermometer in the city center.'},
 {b:'Hot days, hot nights, frost days',m:'Hot day: the high reaches 35°C (95°F). Hot night: the temperature never drops below 20°C (68°F). Frost day: the temperature drops below freezing. These are province averages; in mountainous provinces, hot days in the city can get lost in the average.'},
 {b:'What does the model show?',m:`A province sinks in proportion to its warming: with no warming it stands at full height, at ${say(TAM,1)}°C it is down to one tenth. The drips and puddles are part of the picture and carry no measurement. This is not actual ice or snow melt.`},
 {b:'No future',m:'This covers only the measured and rebuilt past. There is no forecast for the temperatures your child will see. The year and province you pick are not sent anywhere; they only appear in the address bar.'}]);
// ---- açılış
const H0=Object.fromEntries(location.hash.slice(1).split('&').map(x=>x.split('=')).filter(x=>x[1])),sayiMi=(v)=>v&&+v>=B&&+v<=ENC?Math.round(+v):null;
yil=sayiMi(H0.y)||1984;if(D.il[H0.il])sec=+H0.il;for(const k of['anne','cocuk'])if(H0[k]){kip=k;yil2=sayiMi(H0[k])||1957}
if(sec)goster=0;kun();
try{M=await maket(cv,D.mak)}catch(e){console.warn(e)}
if(!M){$('.yuk').textContent='This browser cannot draw the model. The numbers are in the card on the left and in the table below.';el.classList.add('yok')}else $('.yuk').remove();
$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===kip));hazir=true;
new ResizeObserver(yerles).observe(el);new IntersectionObserver(L=>{gorunur=L[0].isIntersecting;if(gorunur){S.kir=true;uyan()}}).observe(el);
const y0=yil;T0.koy(yil2);if(AZ||!M){T1.koy(yil)}else{yil=ENC;T1.koy(ENC);gosteri=true;setTimeout(()=>T1.git(y0),500)}
yil=y0;kart(true);yerles();hedefle();tabloBas();if(!sec&&!location.hash)history.replaceState(null,'',location.pathname);
window.HARITA={yenidenSigdir:()=>{ham.yon=0;ham.eg=EG();ham.yk=1;yerles()},ilAc,ozet,kip:kipSec,yil:y=>T1.git(y),yil2:y=>T0.git(y),oynat,D,isi,kam:ham,get durum(){return{sec,kip,yil,yil2,oyn:!!oyn,oran,calis,yav}},M};
