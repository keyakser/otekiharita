// Ortak harita motoru: tuval üzerinde yakınlaşan Türkiye haritası + küçük arayüz yardımcıları.
// Dünya birimi: z8 Web Mercator pikseli (köşe 145/94), 4096 x 2048.
export const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
export const say=(n,d=0)=>n==null||isNaN(n)?'–':Number(n).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
export const yuz=(p,d=1)=>p==null||isNaN(p)?'–':'%'+say(p,d);
export const kacis=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const dunya=(lon,lat)=>[(lon+180)/360*65536-37120,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*65536-24064];
export const sade=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
export const AZ=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KOK=new URL('.',import.meta.url);
export const al=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
export const siraIl=(a,b)=>a.n.localeCompare(b.n,'tr');
// tohumlu rastgele: noktalar her açılışta aynı yerde dursun
export const rasgele=t=>()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};

function coz(L){for(const f of L){const p=new Path2D();let a=1e9,b=1e9,c=-1e9,d=-1e9;f.h=[];
  for(const r of f.r){let x=r[0]/8,y=r[1]/8;const h=[x,y];p.moveTo(x,y);for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;p.lineTo(x,y);h.push(x,y)}p.closePath();f.h.push(h);
    for(let i=0;i<h.length;i+=2){if(h[i]<a)a=h[i];if(h[i]>c)c=h[i];if(h[i+1]<b)b=h[i+1];if(h[i+1]>d)d=h[i+1]}}
  f.p=p;f.kutu=[a,b,c,d];delete f.r}return L}
export function icinde(f,x,y){const[a,b,c,d]=f.kutu;if(x<a||x>c||y<b||y>d)return false;let v=false;
  for(const h of f.h)for(let i=0,j=h.length-2;i<h.length;j=i,i+=2){const yi=h[i+1],yj=h[j+1];if(yi>y!==yj>y&&x<(h[j]-h[i])*(y-yi)/(yj-yi)+h[i])v=!v}return v}

export async function harita(o){
  const el=o.el,cv=document.createElement('canvas'),c=cv.getContext('2d');el.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',o.ad||'Türkiye haritası');
  const kab=new Image();if(o.kabartma!==false)kab.src=new URL('geo/kabartma.webp',KOK);
  const[iller]=await Promise.all([al(o.iller?new URL(o.iller,location.href):new URL('geo/iller.json',KOK)).then(coz),o.kabartma===false?0:kab.decode().catch(()=>{})]);
  const R={deniz:'#cfdde2',komsu:'#dfe3e0',kara:'#f6f6f2',sinir:'#0003',ilce:'#0000001c',kabartma:.55,yazi:'#1c2326',hale:'#ffffffd0',vurgu:'#000',...o.renk};
  const maske=document.createElement('canvas');maske.width=kab.naturalWidth||1;maske.height=kab.naturalHeight||1;{const m=maske.getContext('2d');if(kab.naturalWidth)m.drawImage(kab,0,0);m.globalCompositeOperation='source-in';m.fillStyle=R.komsu;m.fillRect(0,0,9999,9999)}
  const H={iller,il:Object.fromEntries(iller.map(i=>[i.k,i])),ilceler:null,R,cv,ctx:c,g:{x:0,y:0,s:1},W:0,Y:0,secili:null,ustunde:null};
  const TR=o.cerceve||[Math.min(...iller.map(i=>i.kutu[0])),Math.min(...iller.map(i=>i.kutu[1])),Math.max(...iller.map(i=>i.kutu[2])),Math.max(...iller.map(i=>i.kutu[3]))];H.TR=TR;
  let kir=true,surekli=null,ucus=null,oncekiBoy='',ilk=true;
  H.kirlet=()=>{kir=true};
  // telefonda haritanın üstünde bir şey durmaz (mobil.js): sayfaların ayırdığı üst ve alt boşluk gerekmez
  const pay=()=>{const p={s:16,u:16,g:16,a:16,...(typeof o.pay==='function'?o.pay():o.pay)};if(innerWidth<861)for(const k in p)p[k]=Math.min(p[k],10);return p};
  const sigdir=(k,cok=60)=>{const p=pay(),w=Math.max(80,H.W-p.s-p.g),h=Math.max(80,H.Y-p.u-p.a),s=Math.min(w/(k[2]-k[0]),h/(k[3]-k[1]),cok);return{s,x:(k[0]+k[2])/2-(p.s+w/2)/s,y:(k[1]+k[3])/2-(p.u+h/2)/s}};
  const enAz=()=>sigdir(TR).s*(innerWidth<861?1:.8),yakinMi=()=>H.g.s>sigdir(TR).s*1.12;
  const sinirla=()=>{const g=H.g;g.s=Math.max(enAz(),Math.min(g.s,o.enCok||40));const mx=H.W/g.s,my=H.Y/g.s;g.x=Math.max(TR[0]-mx*.7,Math.min(g.x,TR[2]-mx*.3));g.y=Math.max(TR[1]-my*.7,Math.min(g.y,TR[3]-my*.3))};
  H.git=(k,cok,ms=650)=>{const h=sigdir(k,cok);if(AZ||!ms){H.g=h;ucus=null;kir=true;return}ucus={a:{...H.g},b:h,t:performance.now(),ms};kir=true};
  H.basa=()=>H.git(TR);H.ilGit=k=>{const q=H.il[k].kutu,e=(q[2]-q[0])*.35;H.git([q[0]-e,q[1]-e,q[2]+e,q[3]+e],o.ilCok||6)};
  H.noktaGit=(x,y,s=8)=>H.git([x-150/s*2,y-100/s*2,x+150/s*2,y+100/s*2],s);
  const boy=()=>{const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2),a=w+'x'+h+'x'+d;if(a===oncekiBoy||!w||!h)return;oncekiBoy=a;const e=H.g,mx=H.W/2/e.s+e.x,my=H.Y/2/e.s+e.y;H.W=w;H.Y=h;H.d=d;cv.width=w*d;cv.height=h*d;if(ilk||e.s<=enAz()*1.35){H.g=sigdir(TR);ilk=false}else{e.x=mx-w/2/e.s;e.y=my-h/2/e.s}kir=true};
  new ResizeObserver(boy).observe(el);H.yenidenSigdir=()=>{H.g=sigdir(TR);kir=true};
  H.ekran=(x,y)=>[(x-H.g.x)*H.g.s,(y-H.g.y)*H.g.s];H.yer=(x,y)=>[x/H.g.s+H.g.x,y/H.g.s+H.g.y];
  H.dunyaKur=()=>c.setTransform(H.g.s*H.d,0,0,H.g.s*H.d,-H.g.x*H.g.s*H.d,-H.g.y*H.g.s*H.d);H.ekranKur=()=>c.setTransform(H.d,0,0,H.d,0,0);
  H.gorunur=k=>{const a=H.g.x,b=H.g.y;return k[2]>a&&k[3]>b&&k[0]<a+H.W/H.g.s&&k[1]<b+H.Y/H.g.s};
  const etiketle=()=>{if(o.etiket===false)return;H.ekranKur();const s=H.g.s,L=[],bas=(f,x,y,t,kal,alfa=1)=>{c.font=`${kal} ${t}px ${o.yazitipi||'Overpass'},system-ui,sans-serif`;const w=c.measureText(f).width,k=[x-w/2-4,y-t*.7,x+w/2+4,y+t*.7];if(k[2]<0||k[0]>H.W||k[3]<0||k[1]>H.Y||L.some(q=>q[0]<k[2]&&q[2]>k[0]&&q[1]<k[3]&&q[3]>k[1]))return;L.push(k);c.globalAlpha=alfa;c.lineWidth=3.5;c.strokeStyle=R.hale;c.lineJoin='round';c.strokeText(f,x,y);c.fillStyle=R.yazi;c.fillText(f,x,y);c.globalAlpha=1};
    c.textAlign='center';c.textBaseline='middle';const sira=o.etiketSira?iller.slice().sort((a,b)=>o.etiketSira(b)-o.etiketSira(a)):iller.slice().sort((a,b)=>BUYUK.indexOf(b.k)-BUYUK.indexOf(a.k));
    if(H.secili)sira.sort((a,b)=>(b.k===H.secili)-(a.k===H.secili));
    for(const i of sira){const en=(i.kutu[2]-i.kutu[0])*s;if(en<(o.etiketEsik||44)&&i.k!==H.secili)continue;const e=H.ekran(...i.o);bas(o.etiketYaz?o.etiketYaz(i):i.n,e[0],e[1],s>2?14:12.5,700)}
    if(H.ilceler&&s>(o.ilceEtiket||3.2))for(const i of H.ilceler){if((i.kutu[2]-i.kutu[0])*s<60||!H.gorunur(i.kutu))continue;const e=H.ekran(...i.o);bas(i.n,e[0],e[1],12,500,.85)}
    o.etiketUst?.(H,bas)};
  const ciz=t=>{const g=H.g;H.ekranKur();c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=R.deniz;c.fillRect(0,0,H.W,H.Y);H.dunyaKur();c.imageSmoothingQuality='high';
    if(kab.naturalWidth)c.drawImage(maske,-768,-768,5632,3584);
    c.lineJoin='round';for(const i of iller){if(!H.gorunur(i.kutu))continue;c.fillStyle=o.ilRengi?.(i,H)||R.kara;c.fill(i.p);c.strokeStyle=c.fillStyle;c.lineWidth=.7/g.s;c.stroke(i.p)}
    if(o.ilceRengi&&H.ilceler)for(const i of H.ilceler){if(!H.gorunur(i.kutu))continue;const r=o.ilceRengi(i,H);if(r){c.fillStyle=r;c.fill(i.p)}}
    o.altCiz?.(c,H,t);
    if(R.kabartma&&kab.naturalWidth){c.globalCompositeOperation='hard-light';c.globalAlpha=R.kabartma*Math.max(.3,Math.min(1,1.5/g.s));c.drawImage(kab,-768,-768,5632,3584);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    if(H.ilceler&&g.s>(o.ilceSinir||1.6)){c.strokeStyle=R.ilce;c.lineWidth=.8/g.s;for(const i of H.ilceler)if(H.gorunur(i.kutu))c.stroke(i.p)}
    c.strokeStyle=R.sinir;c.lineWidth=(o.sinirEn||1)/g.s;for(const i of iller)if(H.gorunur(i.kutu))c.stroke(i.p);
    o.ciz?.(c,H,t);H.dunyaKur();
    for(const[k,w]of[[H.ustunde?.il,1.6],[H.secili,2.6]])if(k&&H.il[k]){c.strokeStyle=R.vurgu;c.lineWidth=w/g.s;c.stroke(H.il[k].p)}
    etiketle();o.enUst?.(c,H,t);H.ekranKur();o.sonra?.(H)};
  let hizV=null;const dongu=t=>{requestAnimationFrame(dongu);if(!H.W)return boy();
    if(ucus){let u=Math.min(1,(t-ucus.t)/ucus.ms);u=u<.5?4*u*u*u:1-(-2*u+2)**3/2;const{a,b}=ucus,s=Math.exp(Math.log(a.s)*(1-u)+Math.log(b.s)*u),q=Math.abs(b.s-a.s)<1e-6?u:(1/a.s-1/s)/(1/a.s-1/b.s);H.g={s,x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q};if(u>=1){H.g={...b};ucus=null}kir=true}
    if(hizV){const d=Math.min(40,t-hizV.t);hizV.t=t;H.g.x-=hizV.x*d/H.g.s;H.g.y-=hizV.y*d/H.g.s;sinirla();hizV.x*=Math.exp(-d/190);hizV.y*=Math.exp(-d/190);if(Math.hypot(hizV.x,hizV.y)<.02)hizV=null;kir=true}
    if(surekli&&surekli(t)!==false)kir=true;if(!kir)return;kir=false;const ta=yakinMi()||el.closest('.mb-tam')?'none':'pan-y';if(cv.style.touchAction!==ta)cv.style.touchAction=ta;ciz(t)};
  H.surekli=f=>{surekli=f;kir=true};
  // --- girdi
  // Dokunma: bütün ülke görünürken tek parmak sayfayı kaydırır; yakınlaşınca (ve tam ekranda) haritayı kaydırır.
  // İki parmak ya da çift dokunuş yakınlaştırır; ikinci dokunuşta parmağı kaldırmadan aşağı yukarı çekmek de yakınlaştırır.
  const el2=new Map();let bas0=null,kaydi=false,sonT=0,sonP=[-99,-99],cift=null,izler=[],sonDok=-1e4;
  const yakinda=p=>performance.now()-sonT<330&&Math.hypot(p[0]-sonP[0],p[1]-sonP[1])<34;
  cv.addEventListener('touchstart',e=>{const q=e.touches[0];if(e.touches.length>1||yakinda(nerede(q)))e.preventDefault()},{passive:false});
  cv.addEventListener('touchmove',e=>{if(e.touches.length>1||cift)e.preventDefault()},{passive:false});
  // parmak ucu geniştir: tam altında bir işaret yoksa çevresine bakılır
  const parmakBul=(x,y)=>{if(o.isabet)for(const r of[0,7,14])for(let i=0;i<(r?8:1);i++){const q=o.isabet(...H.yer(x+Math.cos(i*Math.PI/4)*r,y+Math.sin(i*Math.PI/4)*r),H);if(q)return q}return bul(x,y)};
  const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;el.append(ip);
  const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const bul=(px,py)=>{const[x,y]=H.yer(px,py),q=o.isabet?.(x,y,H);if(q)return q;const i=iller.find(i=>icinde(i,x,y));return i?{il:i.k}:null};H.bul=bul;
  const yakin=(px,py,k)=>{ucus=null;const[x,y]=H.yer(px,py);H.g.s*=k;sinirla();H.g.x=x-px/H.g.s;H.g.y=y-py/H.g.s;sinirla();kir=true};
  H.yakinlas=(k,px=H.W/2,py=H.Y/2)=>{const a={...H.g};yakin(px,py,k);if(!AZ){const b=H.g;H.g=a;ucus={a:{...a},b,t:performance.now(),ms:220}}};
  cv.addEventListener('wheel',e=>{if(o.tekerlek!==false){e.preventDefault();yakin(...nerede(e),Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?16:1)))*(e.ctrlKey?.012:.0024)))}},{passive:false});
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);el2.set(e.pointerId,nerede(e));bas0=nerede(e);hizV=null;izler=[];if(el2.size===1){kaydi=false;cift=e.pointerType==='touch'&&yakinda(bas0)?bas0[1]:null}else cift=null;ip.hidden=true});
  cv.addEventListener('pointermove',e=>{const p=nerede(e);if(el2.has(e.pointerId)){const ö=el2.get(e.pointerId);
      if(cift!=null){if(Math.abs(p[1]-bas0[1])>6)kaydi=true;if(kaydi){yakin(bas0[0],bas0[1],Math.exp((p[1]-cift)/110));cift=p[1]}}
      else if(el2.size===1){const dk=e.pointerType==='touch';if(Math.hypot(p[0]-bas0[0],p[1]-bas0[1])>(dk?9:5))kaydi=true;if(kaydi&&!(dk&&cv.style.touchAction==='pan-y')){if(dk){izler.push([e.timeStamp,...p]);if(izler.length>5)izler.shift()}ucus=null;H.g.x-=(p[0]-ö[0])/H.g.s;H.g.y-=(p[1]-ö[1])/H.g.s;sinirla();kir=true}}
      else if(el2.size===2){kaydi=true;const d=[...el2].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(ö[0]-d[0],ö[1]-d[1]),b=Math.hypot(p[0]-d[0],p[1]-d[1]);if(a>1)yakin((p[0]+d[0])/2,(p[1]+d[1])/2,b/a);H.g.x-=(p[0]-ö[0])/2/H.g.s;H.g.y-=(p[1]-ö[1])/2/H.g.s;sinirla()}
      el2.set(e.pointerId,p);return}
    if(e.pointerType==='touch')return;const q=bul(...p),yaz=q&&o.ipucu?.(q,H);if((q?.il||null)!==(H.ustunde?.il||null)||q?.no!==H.ustunde?.no)kir=true;H.ustunde=q;cv.style.cursor=q?'pointer':'grab';
    if(yaz){ip.innerHTML=yaz;ip.hidden=false;const w=ip.offsetWidth,h=ip.offsetHeight;ip.style.transform=`translate(${Math.min(H.W-w-8,Math.max(8,p[0]+16))}px,${p[1]+20+h>H.Y?p[1]-h-12:p[1]+20}px)`}else ip.hidden=true});
  const bitir=e=>{if(!el2.has(e.pointerId))return;const p=nerede(e);el2.delete(e.pointerId);const dk=e.pointerType==='touch',c2=cift;cift=null;if(dk)sonDok=performance.now();if(e.type!=='pointerup'||el2.size)return;
    if(kaydi){const i=izler[0];if(dk&&i&&e.timeStamp-i[0]>8&&e.timeStamp-izler.at(-1)[0]<60&&!AZ){const d=e.timeStamp-i[0],x=(p[0]-i[1])/d,y=(p[1]-i[2])/d;if(Math.hypot(x,y)>.25)hizV={x,y,t:performance.now()}}return}
    if(c2!=null){sonT=0;H.yakinlas(2.2,...p);return}if(dk){sonT=performance.now();sonP=p}o.tikla?.(dk?parmakBul(...p):bul(...p),H,p)};
  cv.addEventListener('pointerup',bitir);cv.addEventListener('pointercancel',bitir);cv.addEventListener('pointerleave',()=>{ip.hidden=true;if(H.ustunde){H.ustunde=null;kir=true}});
  cv.addEventListener('dblclick',e=>{if(performance.now()-sonDok>900)yakin(...nerede(e),1.8)});
  cv.addEventListener('keydown',e=>{const a={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(a){H.g.x+=a[0]/H.g.s;H.g.y+=a[1]/H.g.s;sinirla();kir=true}else if(e.key==='+'||e.key==='=')H.yakinlas(1.4);else if(e.key==='-')H.yakinlas(1/1.4);else if(e.key==='0')H.basa();else return;e.preventDefault()});
  const z=document.createElement('div');z.className='yakin';z.innerHTML=`<button type="button" aria-label="Yakınlaş">+</button><button type="button" aria-label="Uzaklaş">−</button><button type="button" aria-label="${o.butun||'Bütün Türkiye'}" title="${o.butun||'Bütün Türkiye'}"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>`;
  el.append(z);const[b1,b2,b3]=z.children;b1.onclick=()=>H.yakinlas(1.5);b2.onclick=()=>H.yakinlas(1/1.5);b3.onclick=()=>H.basa();
  H.ilceYukle=async()=>{H.ilceler=coz(await al(new URL('geo/ilceler.json',KOK)));kir=true;return H.ilceler};
  boy();requestAnimationFrame(dongu);document.fonts?.ready.then(()=>kir=true);window.HARITA=H;return H}
// etiket önceliği (sondaki en önemli)
const BUYUK=[69,8,18,79,74,14,78,80,29,40,64,43,15,73,30,2,13,49,12,24,36,4,25,65,61,55,52,37,67,58,38,7,16,33,31,48,17,10,45,20,26,42,1,27,63,47,21,34,35,6];

// --- arayüz yardımcıları
export function arama(kok,{yer,liste,sec,ad='Ara'}){ // liste: ()=>[{a:ad, b:alt yazı, v:değer}]
  kok.classList.add('ara');kok.innerHTML=`<input type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-label="${kacis(ad)}" placeholder="${kacis(yer)}"><div class="sonuc" role="listbox" hidden></div>`;const g=$('input',kok),s=$('.sonuc',kok);let L=null,B=[],i=-1;
  const kapat=()=>{s.hidden=true;g.setAttribute('aria-expanded','false');i=-1},goster=()=>{L||=liste().map(x=>({...x,n:sade(x.a),s:sade(x.a+' '+(x.ek||''))}));const q=sade(g.value.trim());if(!q)return kapat();B=[];for(const x of L)if(x.s.startsWith(q))B.push(x);if(B.length<40)for(const x of L)if(!x.s.startsWith(q)&&x.s.includes(q))B.push(x);B=[...B.filter(x=>x.n===q),...B.filter(x=>x.n!==q)].slice(0,30);s.innerHTML=B.length?B.map((x,j)=>`<button type="button" role="option" data-j="${j}"><b>${kacis(x.a)}</b><span>${kacis(x.b||'')}</span></button>`).join(''):'<p>Bu adla bir kayıt yok.</p>';s.hidden=false;g.setAttribute('aria-expanded','true');i=-1};
  const secil=j=>{const x=B[j];if(!x)return;g.value=x.a;kapat();sec(x.v,x)};g.addEventListener('input',goster);g.addEventListener('focus',()=>g.value&&goster());
  s.addEventListener('click',e=>{const b=e.target.closest('button');if(b)secil(+b.dataset.j)});kok.addEventListener('focusout',e=>{if(!kok.contains(e.relatedTarget))kapat()});
  g.addEventListener('keydown',e=>{const d=$$('button',s);if(e.key==='Escape')kapat();else if(e.key==='Enter'){e.preventDefault();secil(Math.max(0,i))}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(s.hidden||!d.length)return;e.preventDefault();i=(i+(e.key==='ArrowDown'?1:-1)+d.length)%d.length;d.forEach((b,j)=>b.classList.toggle('on',j===i));d[i].scrollIntoView({block:'nearest'})}})}
export function zaman(kok,{bas,son,adim=1,deger=son,hiz=350,yaz=v=>v,degis,isaret=[]}){
  kok.classList.add('zaman');kok.innerHTML=`<button type="button" class="oynat" aria-label="Oynat"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor"/></svg></button><div class="ray"><input type="range" min="${bas}" max="${son}" step="${adim}" aria-label="Yıl"><div class="isr" aria-hidden="true">${isaret.map(v=>`<i style="left:${(v-bas)/(son-bas)*100}%">${yaz(v)}</i>`).join('')}</div></div><output></output>`;
  const b=$('button',kok),r=$('input',kok),c=$('output',kok),p=$('path',kok);let z=null;const N=(v,s)=>{r.value=v;c.textContent=yaz(+r.value);r.setAttribute('aria-valuetext',c.textContent);r.style.setProperty('--o',(r.value-bas)/(son-bas)*100+'%');if(!s)degis(+r.value)};
  const dur=()=>{clearInterval(z);z=null;p.setAttribute('d','M5 3l12 7-12 7z');b.setAttribute('aria-label','Oynat')},oyna=()=>{if(+r.value>=son)N(bas);z=setInterval(()=>{const v=+r.value+adim;if(v>son)return dur();N(v)},hiz);p.setAttribute('d','M4 3h4v14H4zM12 3h4v14h-4z');b.setAttribute('aria-label','Durdur')};
  b.onclick=()=>z?dur():oyna();r.oninput=()=>{dur();N(+r.value)};dur();N(deger,true);return{kur:v=>{dur();N(v)},oyna,dur,get deger(){return+r.value},get oynuyor(){return!!z}}}
export const cubuklar=(L,{en=Math.max(...L.map(x=>x.v)),yaz=say,tik=false}={})=>`<ul class="cubuk">${L.map(x=>`<li${x.c?` style="--r:${x.c}"`:''}>${tik?`<button type="button" data-v="${kacis(x.id??x.a)}">`:'<div>'}<span>${kacis(x.a)}</span><b>${yaz(x.v)}</b><i style="width:${en?Math.max(.6,x.v/en*100):0}%"></i>${tik?'</button>':'</div>'}</li>`).join('')}</ul>`;
export function cizgi(S,{w=340,h=130,yaz=say,alt=0,renk='var(--vurgu)',ad=''}={}){ // S:[[yıl,değer|null]...]
  const D=S.filter(d=>d[1]!=null);if(D.length<2)return'';if(w>innerWidth-30){w=innerWidth-30;h=Math.min(h,190)}const x0=S[0][0],x1=S[S.length-1][0],en=Math.max(...D.map(d=>d[1]),alt+1e-9),X=v=>6+(v-x0)/(x1-x0)*(w-12),Y=v=>h-22-(v-alt)/(en-alt)*(h-44);let p='',o=null;for(const d of S){if(d[1]==null){o=null;continue}p+=(o?'L':'M')+X(d[0]).toFixed(1)+' '+Y(d[1]).toFixed(1);o=d}
  const e=D.reduce((a,b)=>b[1]>a[1]?b:a),s=D[D.length-1],T=[D[0],s];const ya=(q,r)=>Math.abs(X(q[0])-X(r[0]))<w*.17;if(e!==s&&e!==D[0]&&!ya(e,s)&&!ya(e,D[0]))T.push(e);
  return`<svg class="cizgi" viewBox="0 0 ${w} ${h}" role="img" aria-label="${kacis(ad)}: ${D[0][0]} yılında ${yaz(D[0][1])}, ${s[0]} yılında ${yaz(s[1])}"><path d="M0 ${h-22}H${w}" stroke="var(--cizgi)"/><path d="${p}" fill="none" stroke="${renk}" stroke-width="2.4" stroke-linejoin="round"/>${T.map(d=>{const x=X(d[0]),a=x<w*.2?'start':x>w*.8?'end':'middle';return`<circle cx="${x}" cy="${Y(d[1])}" r="3.6" fill="${renk}"/><text x="${x}" y="${Y(d[1])-9}" text-anchor="${a}">${yaz(d[1])}</text><text class="y" x="${x}" y="${h-6}" text-anchor="${a}">${d[0]}</text>`}).join('')}</svg>`}
export function tablo(kok,{sutun,veri,sira=0,yon=-1,ilk=15,tikla}){ // sutun:{b,v:x=>,y:x=>html,sayi}
  let n=ilk;const ciz=()=>{const L=veri().slice().sort((a,b)=>{const p=sutun[sira].v(a),q=sutun[sira].v(b);if(p==null||p==='')return q==null||q===''?0:1;if(q==null||q==='')return-1;return yon*(typeof p==='string'?-p.localeCompare(q,'tr')*-1:p-q)});
    kok.innerHTML=`<div class="tb"><table><thead><tr>${sutun.map((s,i)=>`<th${s.sayi?' class="n"':''} aria-sort="${i===sira?(yon>0?'ascending':'descending'):'none'}"><button type="button" data-i="${i}">${s.b}${i===sira?(yon>0?' ↑':' ↓'):''}</button></th>`).join('')}</tr></thead><tbody>${L.slice(0,n).map((x,j)=>`<tr${tikla?` data-j="${j}"`:''}>${sutun.map((s,i)=>`<td${s.sayi?' class="n"':''}>${i===0&&tikla?`<button type="button" class="bag">${(s.y||s.v)(x)??'–'}</button>`:(s.y||s.v)(x)??'–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${L.length>n?`<button type="button" class="dugme daha">${say(L.length)} kaydın hepsini göster</button>`:''}`;
    $$('th button',kok).forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i===sira)yon=-yon;else{sira=i;yon=sutun[i].sayi?-1:1}ciz()});const d=$('.daha',kok);if(d)d.onclick=()=>{n=1e9;ciz()};if(tikla)$$('tbody .bag',kok).forEach(b=>b.onclick=()=>tikla(L[+b.closest('tr').dataset.j]))};ciz();return ciz}
export const kaynakBagi=u=>{const L=(Array.isArray(u)?u:[u]).filter(Boolean);return L.length?`<p class="kay">Kaynak: ${L.map((a,i)=>{const e=q=>{try{return new URL(q).hostname.replace(/^www\./,'')}catch(e){return q}},h=e(a),n=L.slice(0,i).filter(q=>e(q)===h).length;return`${n?' ':i?', ':''}<a href="${kacis(a)}" target="_blank" rel="noopener"${n?` aria-label="${kacis(h)}, ${n+1}. sayfa"`:''}>${n?n+1:kacis(h)}</a>`}).join('')}</p>`:''};
export const notlar=L=>L.map(n=>`<div><h3>${kacis(n.b)}</h3><p>${kacis(n.m)}</p>${kaynakBagi(n.u)}</div>`).join('');
export const secenek=(kok,f)=>kok.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;$$('button[data-v]',kok).forEach(x=>x.setAttribute('aria-pressed',x===b));f(b.dataset.v)});

// yıl şeritleri: her satır kendi en yüksek yılına göre ölçeklenir. satir:{id,a,s:sağdaki yazı,b:[{y0,y1,v:yıllık boy,t:açıklama,c:renk}]}
export function seritler(kok,{bas,son,satir,isaret,tikla}){const G=(son-bas+1)*10;
  kok.classList.add('srt');kok.innerHTML=satir.map(r=>{const en=Math.max(...r.b.map(b=>b.v));return`<div><${tikla?`button type="button" data-v="${kacis(r.id)}"`:'b'}>${kacis(r.a)}</${tikla?'button':'b'}><svg viewBox="0 0 ${G} 100" preserveAspectRatio="none" role="img" aria-label="${kacis(r.a)}: ${kacis(r.b.map(b=>b.t).join('; '))}">${r.b.map(b=>{const h=Math.max(2.5,b.v/en*100);return`<rect x="${(b.y0-bas)*10+.8}" y="${100-h}" width="${(b.y1-b.y0+1)*10-1.6}" height="${h}" fill="${b.c||'var(--vurgu)'}"><title>${kacis(b.t)}</title></rect>`}).join('')}</svg><span>${r.s}</span></div>`}).join('')+`<div class="eks" aria-hidden="true"><b></b><p>${isaret.map(y=>`<i style="left:${(y-bas+.5)/(son-bas+1)*100}%">${y}</i>`).join('')}</p><span></span></div>`;
  if(tikla)$$('button',kok).forEach(b=>b.onclick=()=>tikla(b.dataset.v))}
export const kisa=n=>n>=1e6?say(n/1e6,n<9.95e6?1:0)+' milyon':n>=9500?say(Math.round(n/1e3))+' bin':say(n);
