// İki Türkiye. Veri: araclar/ucurum.py -> veri.json (TÜİK il kişi başı GSYH ve Dünya Bankası kişi başı GSYH, cari ABD doları)
import{$,$$,al,say,arama,cizgi,tablo,notlar,secenek,siraIl,zaman,harita,rasgele,AZ}from'../ortak/harita.js';
const D=await al('veri.json'),RM=6.5;
let yil=D.son,A=34,B=63,yan=1,acik=0;
const v=(k,y=yil)=>D.il[k][y-D.bas],tr=(y=yil)=>D.tr[y-D.bas],oranY=(a,b,y=yil)=>Math.max(v(a,y),v(b,y))/Math.min(v(a,y),v(b,y)),oran=()=>oranY(A,B);
const es=(k,y=yil)=>{let e=null,d=9;for(const u of D.ulke){const q=u[2][y-D.bas];if(!q)continue;const f=Math.abs(Math.log(q/v(k,y)));if(f<d){d=f;e=u}}return{ad:e[0],d:e[2][y-D.bas]}};
const KS=Object.keys(D.il).map(Number),sirali=(y=yil)=>KS.slice().sort((a,b)=>v(b,y)-v(a,y)),uclar=(y=yil)=>{const s=sirali(y);return[s[0],s.at(-1)]};
const unlu=a=>[...a.toLocaleLowerCase('tr')].filter(x=>'aıoueiöü'.includes(x)).at(-1),de=a=>a+'’'+('fstkçşhp'.includes(a.at(-1))?'t':'d')+('aıou'.includes(unlu(a))?'a':'e'),YDE={0:'’da',1:'’de',2:'’de',3:'’te',4:'’te',5:'’te',6:'’da',7:'’de',8:'’de',9:'’da'},yd=y=>y+(y===2010?'’da':y===2020?'’de':YDE[y%10]);
// --- gökteki küçük harita
const GOK='#8fd0ea';
const H=await harita({el:$('#kose'),ad:'Türkiye haritası. Bir ile basınca seçili yakaya geçer',kabartma:false,tekerlek:false,etiket:false,pay:{s:4,g:4,u:4,a:4},sinirEn:.8,renk:{deniz:GOK,kara:'#fffaf0',sinir:'#7fbfda',vurgu:'#3a1608',kabartma:0},
 ilRengi:i=>i.k===A?'#c2410c':i.k===B?'#5b1f0b':'#fffaf0',ipucu:q=>`<b>${H.il[q.il].n}</b>${say(v(q.il))} dolar, ${es(q.il).ad} kadar`,tikla:q=>{if(q)ilAc(q.il)}});
const IL=H.iller.slice().sort(siraIl),il=H.il;
// --- uçurum
const U=$('#uc'),cv=document.createElement('canvas'),c=cv.getContext('2d');U.append(cv);cv.tabIndex=0;cv.setAttribute('role','img');
let W=0,Y=0,dp=1,tel=false,r_=1,hz=0,kir=true,sur=null,gor=true,tas=[];
const rs=rasgele(11),PR=[];{let y=0;while(y<1.02){PR.push([y,(rs()-.5)*2]);y+=.014+rs()*.034}PR.push([1.1,0])}
const JG=()=>tel?9:19;
// iki yakanın kenarı aynı çizgi: kapandığında birbirine oturur
const kenar=(ust,alt,f)=>{const L=[];for(let i=0;i<PR.length;i++){const y=ust+PR[i][0]*(alt-ust),x=f+PR[i][1]*JG()*(i?1:.2);if(i&&i%3===0)L.push([L.at(-1)[0],y]);L.push([x,y])}return L};
const KAT=[[0,'#f0a04e'],[.035,'#e07a30'],[.17,'#cf6324'],[.23,'#e58a42'],[.29,'#c4541d'],[.47,'#a94318'],[.53,'#d06a2c'],[.58,'#963712'],[.76,'#7c2c0f'],[.9,'#64220c']];
const dalg=(x,i)=>Math.sin(x*.006+i*1.7)*7+Math.sin(x*.017+i*3.1)*3;
const kara=()=>Math.max(tel?104:176,W*(tel?.27:.2)),g0=()=>tel?18:30,gMax=()=>W-2*kara(),bos=r=>g0()+(gMax()-g0())*(r-1)/(RM-1),oranOf=g=>1+Math.max(0,Math.min(1,(g-g0())/(gMax()-g0())))*(RM-1);
const USTU=()=>Y*(tel?.42:.47);
function yaka(sol,x,ust){ // x: kenarın yeri
 const alt=Y+30,K=kenar(ust,alt,x);c.save();c.beginPath();c.moveTo(sol?-10:W+10,ust);for(const p of K)c.lineTo(...p);c.lineTo(sol?-10:W+10,alt);c.closePath();c.clip();
 const h=alt-ust,a=sol?-10:x-40,b=sol?x+40:W+10,kay=sol?x:x; // katmanlar kenara göre: iki yakada aynı hizada
 for(let i=0;i<KAT.length;i++){c.fillStyle=KAT[i][1];c.beginPath();const y0=ust+KAT[i][0]*h;c.moveTo(a,alt);for(let q=a;q<=b;q+=14)c.lineTo(q,i?y0+dalg(q-kay,i):y0);c.lineTo(b,alt);c.fill()}
 // çatlaklar
 c.strokeStyle='#4a180748';c.lineWidth=1.4;const z=rasgele(sol?5:9);for(let i=0;i<(tel?16:34);i++){const q=(sol?x-z()*x:x+z()*(W-x)),y=ust+30+z()*(h-60);c.beginPath();c.moveTo(q,y);c.lineTo(q+(z()-.5)*10,y+12+z()*34);c.stroke()}
 // kenarın gölgeli yüzü
 const gen=tel?13:30;c.fillStyle=sol?'#3a10042e':'#ffd9a02e';c.beginPath();c.moveTo(...K[0]);for(const p of K)c.lineTo(...p);for(let i=K.length-1;i>=0;i--){const p=K[i];c.lineTo(p[0]+(sol?-1:1)*gen*(.5+.5*Math.abs(Math.sin(i*2.3))),p[1])}c.fill();
 c.restore();
 c.fillStyle='#6f7f2e';c.beginPath();c.moveTo(sol?-10:W+10,ust-1);const n=sol?x+K[0][0]-x:K[0][0];c.lineTo(n,ust-1);c.lineTo(n,ust+5);for(let q=0;q<=Math.abs((sol?-10:W+10)-n);q+=9)c.lineTo(sol?n-q:n+q,ust+5+(q/9%2)*4);c.fill();
 return K}
function uzak(or,ust){ // arkadaki soluk duvarlar ve ırmak
 const G=[[.62,'#e9b98d',.09,3],[.8,'#dc9562',.17,8]];for(const[o,rn,dus,t]of G){const g=bos(or)*o,cx=W/2,y=ust+Y*dus,z=rasgele(t);c.fillStyle=rn;for(const s of[-1,1]){c.beginPath();let x=cx+s*g/2,yy=y;c.moveTo(s<0?-10:W+10,y);c.lineTo(x,y);while(yy<Y){const h=Y*(.05+z()*.09);yy+=h;c.lineTo(x-s*3,yy);x-=s*g*(.02+z()*.075);c.lineTo(x,yy)}c.lineTo(s<0?-10:W+10,Y+10);c.fill()}}
 const g=bos(or);c.fillStyle='#2f86a8';c.beginPath();const yb=Y-(tel?112:128);c.moveTo(W/2-g*.13,yb);c.bezierCurveTo(W/2-g*.02,yb+14,W/2-g*.3,yb+44,W/2-g*.34,Y+4);c.lineTo(W/2+g*.34,Y+4);c.bezierCurveTo(W/2+g*.2,yb+30,W/2+g*.16,yb+12,W/2+g*.10,yb);c.fill()}
const yazi=(t,x,y,f,al,rn='#fff',kal=400,ai='"Bree Serif"')=>{c.font=`${kal} ${f}px ${ai},sans-serif`;c.textAlign=al;c.fillStyle=rn;c.fillText(t,x,y)};
const sig=(t,en,f)=>{c.font=`400 ${f}px "Bree Serif",serif`;const w=c.measureText(t).width;return w>en?f*en/w:f};
const siluet=(k,sol,x,ust)=>{const i=il[k],q=i.kutu,bx=tel?66:126,by=tel?48:88,s=Math.min(bx/(q[2]-q[0]),by/(q[3]-q[1])),w=(q[2]-q[0])*s,cx=sol?Math.min(x-(tel?14:34)-w,kara()*.5-w/2+(x-kara())*.5):Math.max(x+(tel?14:34),W-kara()*.5-w/2-(W-kara()-x)*.5);c.save();c.translate(cx-q[0]*s,ust-2-q[3]*s);c.scale(s,s);for(let j=6;j>=0;j--){c.save();c.translate((sol?1:-1)*j*1.1/s,-j*.0);c.fillStyle=j?'#7c2c0f':(k===A?'#c2410c':'#5b1f0b');c.fill(i.p);c.restore()}c.strokeStyle='#ffe9cc';c.lineWidth=1.6/s;c.stroke(i.p);c.restore()};
function ciz(){c.setTransform(dp,0,0,dp,0,0);c.fillStyle=GOK;c.fillRect(0,0,W,Y);const g=bos(r_),ust=USTU(),L=W/2-g/2,Rr=W/2+g/2;uzak(r_,ust);
 // taşlar
 for(const t of tas){c.fillStyle=t[5];c.beginPath();c.arc(t[0],t[1],t[4],0,7);c.fill()}
 const k1=yaka(true,L,ust),k2=yaka(false,Rr,ust);siluet(A,true,L,ust);siluet(B,false,Rr,ust);
 // köprü
 const x0=k1[0][0]-8,x1=k2[0][0]+8,sk=Math.min(tel?30:62,(x1-x0)*.13),ip=x=>{const u=(x-x0)/(x1-x0);return 4*u*(1-u)*sk},yb=ust+2;c.lineCap='round';
 const cz=(dy,en,rn)=>{c.strokeStyle=rn;c.lineWidth=en;c.beginPath();for(let i=0;i<=30;i++){const x=x0+(x1-x0)*i/30;c[i?'lineTo':'moveTo'](x,yb+dy+ip(x))}c.stroke()};
 const ks=tel?15:25,n=Math.max(3,Math.round((x1-x0)/(tel?7:10)));c.lineCap='butt';for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n;c.fillStyle=i%2?'#7a4720':'#93582a';c.fillRect(x-(x1-x0)/n*.4,yb+ip(x)-3,(x1-x0)/n*.8,tel?5:7);if(i%3===1){c.fillStyle='#f6e0bb';c.fillRect(x-.8,yb+ip(x)-ks,1.6,ks)}}c.lineCap='round';cz(-ks,tel?2:3,'#f6e0bb');cz(-1,tel?1.6:2.4,'#f6e0bb');for(const x of[x0,x1]){c.fillStyle='#5b2f12';c.fillRect(x-(tel?2.5:4),yb-ks-7,tel?5:8,ks+13)}
 // kaç kat: köprüdeki işaretler
 for(let q=2;q<r_-.12;q++){const x=L+bos(q);if(x>Rr-14)break;const y=yb+ip(x);c.fillStyle='#fffdf8';c.strokeStyle='#3a1608';c.lineWidth=1.4;c.fillRect(x-1,y-ks-(tel?15:22),2,tel?15:22);const w=tel?15:24,h=tel?14:19;c.beginPath();c.rect(x,y-ks-(tel?15:22)-h/2,w,h);c.fill();c.stroke();yazi(q,x+w/2,y-ks-(tel?15:22)+h/2-(tel?2.5:4),tel?13:16,'center','#3a1608')}
 // oran
 const f=tel?38:Math.min(84,W*.082),yo=ust+sk+(tel?46:104);c.lineJoin='round';c.strokeStyle='#3a1608';c.lineWidth=tel?6:10;c.font=`400 ${f}px "Bree Serif",serif`;c.textAlign='center';const t=say(oran(),1)+' kat';c.strokeText(t,W/2,yo);c.fillStyle='#fffdf8';c.fillText(t,W/2,yo);
 // yakalara oyulan yazı
 const pd=tel?10:24,en=kara()-pd-(tel?16:32),yz=(k,sol)=>{const x=sol?pd:W-pd,al=sol?'left':'right',e=es(k),f1=sig(il[k].n,en,tel?25:40);let y=ust+(tel?52:92);c.shadowColor='#4a1807';c.shadowOffsetY=dp*1.5;yazi(il[k].n,x,y,f1,al);y+=tel?25:42;const s1=say(v(k))+(tel?' $':' dolar');yazi(s1,x,y,sig(s1,en,tel?20:29),al);c.shadowOffsetY=0;c.shadowColor='#0000';y+=tel?24:40;yazi(tel?'Yaklaşık':'Bugünkü eşi yaklaşık'.replace('Bugünkü',yil+'’'+({0:yil===2010?'daki':'deki',1:'deki',2:'deki',3:'teki',4:'teki',5:'teki',6:'daki',7:'deki',8:'deki',9:'daki'})[yil%10]),x,y,tel?14:16,al,'#ffe9cc',600,'Overpass');y+=tel?20:30;const f2=sig(e.ad,en,tel?20:28);yazi(e.ad,x,y,f2,al,'#ffe9cc')};yz(A,true);yz(B,false);
 // tutma yeri
 for(const[x,s]of[[L,-1],[Rr,1]]){const X=x+s*(tel?17:32),Yy=ust+(Y-ust)*(tel?.66:.76),q=tel?13:19;c.fillStyle='#fffdf8';c.beginPath();c.arc(X,Yy,q,0,7);c.fill();c.strokeStyle='#3a1608';c.lineWidth=2.4;c.beginPath();c.moveTo(X-q*.55,Yy);c.lineTo(X+q*.55,Yy);c.moveTo(X-q*.25,Yy-q*.3);c.lineTo(X-q*.58,Yy);c.lineTo(X-q*.25,Yy+q*.3);c.moveTo(X+q*.25,Yy-q*.3);c.lineTo(X+q*.58,Yy);c.lineTo(X+q*.25,Yy+q*.3);c.stroke()}}
let son=0;const dongu=t=>{requestAnimationFrame(dongu);const dt=Math.min(.034,(t-son)/1e3);son=t;if(!W||!gor||document.hidden)return;
 if(!sur){const h=oran();if(AZ){if(r_!==h){r_=h;kir=true}}else if(Math.abs(h-r_)>.0008||Math.abs(hz)>.003){hz+=((h-r_)*95-hz*13)*dt;r_=Math.max(1,r_+hz*dt);kir=true;if(Math.abs(hz)>.9&&tas.length<46){const s=Math.random()<.5?-1:1,g=bos(r_);tas.push([W/2+s*(g/2-4),USTU()+10+Math.random()*Y*.2,-s*(20+Math.random()*60),0,1.5+Math.random()*(tel?2.5:5),KAT[1+Math.floor(Math.random()*7)][1]])}}else r_=h}
 if(tas.length){for(const p of tas){p[3]+=900*dt;p[0]+=p[2]*dt;p[1]+=p[3]*dt}tas=tas.filter(p=>p[1]<Y+10);kir=true}
 if(kir){kir=false;ciz()}};
new ResizeObserver(()=>{const w=U.clientWidth,h=U.clientHeight;if(!w||!h)return;W=w;Y=h;tel=w<700;dp=Math.min(devicePixelRatio||1,2);cv.width=w*dp;cv.height=h*dp;const k=$('#kose');k.style.width=tel?'60%':Math.min(gMax()*.86,h*.40*2.05)+'px';k.style.top=tel?'52px':'34px';k.style.bottom='auto';kir=true}).observe(U);
new IntersectionObserver(e=>{gor=e[0].isIntersecting;kir=true}).observe(U);
// --- çekme
const yer=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},hangi=x=>{const g=bos(r_);return x<W/2-g/2+10?0:x>W/2+g/2-10?1:-1};
cv.addEventListener('pointerdown',e=>{const[x,y]=yer(e),s=hangi(x);if(s<0||y<USTU()-(tel?50:90))return;$('#ipu').hidden=true;z?.dur();gosteriDur();sur={s,x,g:bos(r_),k:s?B:A,m:0};yanKur(s);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const[x]=yer(e);if(!sur){cv.style.cursor=hangi(x)<0?'default':'grab';return}cv.style.cursor='grabbing';const dx=(x-sur.x)*(sur.s?1:-1);sur.m=Math.max(sur.m,Math.abs(dx));if(sur.m<4)return;const g=Math.max(g0(),Math.min(gMax(),sur.g+2*dx));r_=oranOf(g);
 const S=sur.s?A:B,V=v(S),ust=v(sur.k)>=V,h=ust?V*r_:V/r_;let en=null,d=9;for(const k of KS){if(k===S)continue;const f=Math.abs(Math.log(v(k)/h));if(f<d){d=f;en=k}}if(en!==(sur.s?B:A)){if(sur.s)B=en;else A=en;H.kirlet();panel()}kir=true});
for(const o of['pointerup','pointercancel'])cv.addEventListener(o,()=>{if(!sur)return;const m=sur.m;sur=null;hz=0;kir=true;if(m>=4){acik=0;panel();adres()}});
cv.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();const s=sirali(),k=yan?B:A,o=yan?A:B;let i=s.indexOf(k)+d;if(s[i]===o)i+=d;if(s[i]==null)return;if(yan)B=s[i];else A=s[i];acik=0;yenile()});
// --- panel
const adres=()=>{const L=['il='+(acik||B),'ile='+(acik===A?B:acik?(acik===B?A:B):A)];if(yil!==D.son)L.push('yil='+yil);history.replaceState(null,'',!acik&&A===34&&B===63&&yil===D.son?location.pathname+location.search:'#'+L.join('&')+(acik?'':'&cift=1'))};
const yaz=h=>{const a=$('#a');a.innerHTML=h;const x=$('.kapa',a);if(x)x.onclick=kapa};
function yanKur(s){yan=s;$('#yak').innerHTML=[A,B].map((k,i)=>`<button type="button" data-v="${i}" aria-pressed="${i===yan}"><b>${il[k].n}</b><span>${i===yan?'Değişecek yaka':i?'Sağ yaka':'Sol yaka'}</span></button>`).join('')}
const cum=()=>{const[u,a]=v(A)>=v(B)?[A,B]:[B,A];return`${yd(yil)} ${de(il[u].n)} kişi başına ${say(v(u))} dolarlık üretim düştü, ${de(il[a].n)} ${say(v(a))} dolarlık.`};
function panel(){yanKur(yan);cv.setAttribute('aria-label',`İki yakalı bir uçurum. ${cum()} Oran ${say(oran(),1)} kat. Sağ ve sol oklar seçili yakanın ilini değiştirir.`);
 const Yl=Array.from({length:D.son-D.bas+1},(_,i)=>D.bas+i);
 if(acik){const k=acik,o=k===A?B:A,e=es(k),n=il[k].n,s=sirali().indexOf(k)+1,uL=D.ulke.filter(u=>u[2][yil-D.bas]).sort((a,b)=>Math.abs(Math.log(a[2][yil-D.bas]/v(k)))-Math.abs(Math.log(b[2][yil-D.bas]/v(k)))).slice(0,4);
  yaz(`<div class="bas"><h2>${n}</h2><button class="kapa" aria-label="Kapat">×</button></div><p class="buyuk">${say(v(k))} $</p><p class="ne">${yd(yil)} kişi başına üretim. Yaklaşık ${e.ad} kadar.</p><p>81 il içinde ${s}. sırada. Türkiye ortalaması ${say(tr())} dolar; ${n} bunun ${v(k)>=tr()?say(v(k)/tr(),1)+' katı':'yüzde '+say(v(k)/tr()*100)+'’'+({1:'i',2:'si',3:'ü',4:'ü',5:'i',6:'sı',7:'si',8:'i',9:'u',0:'ı'})[Math.round(v(k)/tr()*100)%10].replace(/^.*$/,q=>{const p=Math.round(v(k)/tr()*100);return p%10?q:({10:'u',20:'si',30:'u',40:'ı',50:'si',60:'ı',70:'i',80:'i',90:'ı',100:'ü'})[p]||'ü'})}.</p><p>${de(il[o].n)} ${say(v(o))} dolar: aradaki oran ${say(oran(),1)} kat.</p><h3>En yakın dört ülke</h3><ul class="kv" style="list-style:none;padding:0;display:block">${uL.map(u=>`<li style="display:flex;justify-content:space-between;padding:6px 0 4px;border-top:1px solid var(--cizgi)"><span>${u[0]}</span><b>${say(u[2][yil-D.bas])} $</b></li>`).join('')}</ul><h3>Yıl yıl, cari dolar</h3>${cizgi(Yl.map(y=>[y,v(k,y)]),{ad:n,yaz:q=>say(q)})}<p class="kay">Kişi başına üretim, bir kişinin geliri değildir.</p>`);return}
 const d=[A,B].map(k=>{const e=es(k);return`<div><b>${il[k].n}</b><span>${say(v(k))} dolar</span><span>≈ ${e.ad}, ${say(e.d)} dolar</span></div>`}).join('');
 yaz(`<p class="buyuk">${say(oran(),1)} kat</p><p class="ne">${cum()}</p><div class="cift">${d}</div><h3>Bu iki il arasındaki oran</h3>${cizgi(Yl.map(y=>[y,oranY(A,B,y)]),{ad:'Oran',yaz:q=>say(q,1),alt:0})}<p class="kay">Kişi başına üretim, bir kişinin geliri değildir: ilde üretilen değerin nüfusa bölümü. Ülkeler, aynı yıl aynı düzeye en yakın olanlar.</p>`)}
const yenile=()=>{H.kirlet();panel();adres();kir=true};
function ilAc(k){k=+k;if(!il[k])return;gosteriDur();$('#ipu').hidden=true;if(k!==A&&k!==B){if(yan)B=k;else A=k}acik=k;yenile()}
function kapa(){acik=0;yenile()}
function cift(a,b){gosteriDur();$('#ipu').hidden=true;A=a;B=b;acik=0;yenile()}
$('#yak').addEventListener('click',e=>{const b=e.target.closest('button');if(b)yanKur(+b.dataset.v)});
$('#haz').innerHTML=[['uc','En yüksek ve en düşük'],['kom','Komşu iki il'],['deg','Yer değiştir']].map(([k,a])=>`<button type="button" data-h="${k}">${a}</button>`).join('');
$('#haz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gosteriDur();if(b.dataset.h==='uc')cift(...uclar());else if(b.dataset.h==='kom')cift(...D.komsu);else cift(B,A)});
arama($('#ara'),{yer:'Hangi il?',ad:'İl ara',liste:()=>IL.map(i=>({a:i.n,b:say(v(i.k))+' dolar',v:i.k})),sec:k=>ilAc(k)});
let tc=null;const altlar=()=>{$('#tne').textContent=`${yd(yil)} kişi başına üretimi her ile en yakın olan ülke. İki sayı da cari ABD doları.`;tc?tc():tc=tablo($('#t'),{sutun:[{b:'İl',v:i=>i.n},{b:'Kişi başına, dolar',v:i=>v(i.k),y:i=>say(v(i.k)),sayi:1},{b:'En yakın ülke',v:i=>es(i.k).ad},{b:'O ülkede',v:i=>es(i.k).d,y:i=>say(es(i.k).d),sayi:1},{b:'Türkiye = 100',v:i=>v(i.k)/tr(),y:i=>say(v(i.k)/tr()*100),sayi:1},{b:'2004’te en yakın ülke',v:i=>es(i.k,2004).ad}],veri:()=>IL,sira:1,yon:-1,ilk:15,tikla:i=>{ilAc(i.k);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'})}})};
const z=zaman($('#z'),{bas:D.bas,son:D.son,hiz:420,isaret:[2004,2010,2015,2020,2025],degis:y=>{yil=y;H.kirlet();panel();adres();altlar();kir=true}});
{const Yl=Array.from({length:D.son-D.bas+1},(_,i)=>D.bas+i),or=Yl.map(y=>oranY(...uclar(y),y)),en=Math.max(...or),eny=Yl[or.indexOf(en)],az=Math.min(...or),azy=Yl[or.indexOf(az)];$('#yne').textContent=`Her yılın en yüksek ve en düşük ili. En geniş yıl ${eny}: ${say(en,1)} kat. En dar yıl ${azy}: ${say(az,1)} kat. Karşılaştırılan iller yıldan yıla değişiyor.`;
 $('#mak').innerHTML=Yl.map((y,i)=>{const[a,b]=uclar(y);return`<button type="button" data-y="${y}" aria-label="${y}: ${il[a].n} ve ${il[b].n}, ${say(or[i],1)} kat"><b>${y}</b><div><i style="--o:${((or[i]-1)/(RM-1)).toFixed(3)}">${il[a].n} / ${il[b].n}</i></div><em>${say(or[i],1)}</em></button>`}).join('');
 $('#mak').onclick=e=>{const b=e.target.closest('button');if(!b)return;const y=+b.dataset.y;z.kur(y);cift(...uclar(y));$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'})}}
const TU='https://veriportali.tuik.gov.tr/',WB='https://data.worldbank.org/indicator/NY.GDP.PCAP.CD';
$('#n').innerHTML=notlar([{b:'Üretim, gelir değildir',m:'Kişi başına gayrisafi yurt içi hasıla, bir ilde bir yılda üretilen mal ve hizmetin değerinin o ildeki nüfusa bölümü. Kimsenin cebine giren para değil. Bir fabrikanın kârı başka şehirdeki ortağa gidebilir, çalışanı komşu ilde oturabilir. Kocaeli’nin sayısı bu yüzden orada yaşayanların gelirinden çok daha yüksek.',u:[TU]},
{b:'Uçurumun genişliği',m:'Yalnız genişlik bir şey ölçer: iki sayının oranı. Oran 1 iken yakalar bitişir, her bir kat aynı uzunlukta açılır. Köprüdeki bayraklar 2 katı, 3 katı gösterir. Kayaların yüksekliği, katmanları ve ırmak süs. “Komşu iki il” düğmesi, sınırı olan iller arasında 2025’te en büyük oranı açar: Ankara ile Kırşehir.'},
{b:'Ülke eşi ne demek?',m:'Aynı yıl kişi başına üretimi o ilin sayısına en yakın olan ülke. Nüfusu bir milyonun altındaki ülkeler ve Türkiye dışarıda bırakıldı. “Yaklaşık” sözü önemli: hesap yöntemleri ülkeden ülkeye değişir. Eş, o ilde yaşamın o ülkedeki gibi olduğu anlamına gelmez.',u:[WB]},
{b:'Neden dolar?',m:'Başka ülkelerle karşılaştırmak için. Cari dolar, o yılın kuruyla çevrilmiş tutar. Kur değişince bütün illerin sayısı birlikte iner çıkar; iki il arasındaki oran bundan etkilenmez. Fiyat farkları hesaba katılmadı: aynı dolar her ilde ve her ülkede aynı şeyi almaz.'},
{b:'İki kaynak arasındaki küçük fark',m:`Dünya Bankası 2025’te Türkiye için 18.664, TÜİK ${say(tr(2025))} dolar veriyor. Fark, kullanılan nüfustan ve kurdan geliyor. İllerde TÜİK’in, ülkelerde Dünya Bankasının sayısı var.`},
{b:'Oran nedeni söylemez',m:'Sanayinin, limanın, başkent olmanın, tarımın payı illerde farklı. Harita yalnız farkın büyüklüğünü gösteriyor, nedenini değil. 2025 sayıları ilk sonuç; sonradan küçük düzeltmeler olabilir.'}]);
$('#k').innerHTML=[['TÜİK, İl Bazında Gayrisafi Yurt İçi Hasıla',TU,'81 ilde kişi başına GSYH, cari ABD doları, 2004–2025'],['Dünya Bankası, NY.GDP.PCAP.CD',WB,'ülkelerde kişi başına GSYH, cari ABD doları, 2004–2025 (CC BY 4.0)'],['Dünya Bankası, SP.POP.TOTL','https://data.worldbank.org/indicator/SP.POP.TOTL','nüfusu bir milyonu geçen ülkeleri seçmek için']].map(k=>`<li><a href="${k[1]}" target="_blank" rel="noopener">${k[0]}</a>: ${k[2]}</li>`).join('')+'<li>İl sınırları: geoBoundaries (CC BY 4.0).</li>';
// --- açılış
await Promise.all([document.fonts.load('400 40px "Bree Serif"','ğşıİçöüŞ'),document.fonts.load('600 15px Overpass','ğş')]).catch(()=>{});
const h0=new URLSearchParams(location.hash.slice(1)),i0=+h0.get('il'),i1=+h0.get('ile'),y0=+h0.get('yil');if(y0>=D.bas&&y0<=D.son){yil=y0;$('#z input').value=y0;z.kur(y0)}
if(il[i1]&&i1!==i0)A=i1;if(il[i0]){if(i0===A)A=i0===34?6:34;B=i0;if(!h0.get('cift'))acik=i0}
let gt=null;function gosteriDur(){clearTimeout(gt);gt=null}
const ipu=()=>{const p=$('#ipu');p.textContent=innerWidth<861?'Yakayı parmağınızla çekin.':'Bir yakayı tutup çekin ya da haritadan bir il seçin.';p.hidden=false};
panel();altlar();$('.yuk')?.remove();requestAnimationFrame(dongu);
if(!i0&&!AZ){r_=1;gt=setTimeout(ipu,2100)}else r_=oran();
window.HARITA=Object.assign(H,{ilAc,kapa,cift,D,es,v,oran,z,yil:y=>z.kur(y)});Object.defineProperties(H,{r:{get:()=>r_},cift_:{get:()=>[A,B]}});window.NH=window.HARITA;
