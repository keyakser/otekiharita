// Bir ekmek kaç dakika? Veri: araclar/ekmek.py -> veri.json (asgari ücret, fiyatlar, bölge fiyat düzeyi, il kirası ve ev fiyatı)
import{$,$$,al,say,arama,cizgi,tablo,notlar,secenek,siraIl,zaman,harita,rasgele,AZ}from'../ortak/harita.js';
const D=await al('veri.json'),BL={};D.bolge.forEach(b=>b.il.forEach(k=>BL[k]=b));
// tur: saatin bir turu kaç dakika. y: yazı biçimi (dk, saat, yıl)
const E={ekmek:{a:'Ekmek',n:'200 gramlık bir ekmek',t:'Ekmek, 200 gramlık',tur:60},et:{a:'Kıyma',n:'1 kilo kıyma',t:'Kıyma, kilo',tur:540},benzin:{a:'Benzin',n:'1 litre benzin',t:'Benzin, litre',tur:60},elektrik:{a:'Elektrik',n:'100 kilovatsaat elektrik',t:'Elektrik, kilovatsaat',k:100,tur:540},gaz:{a:'Doğal gaz',n:'100 metreküp doğal gaz',t:'Doğal gaz, metreküp',k:100,tur:540},
 kira:{a:'Bir aylık kira',n:'100 metrekarelik evin bir aylık kirası',tur:11700,il:1},ev:{a:'Ev',n:'100 metrekarelik ev',tur:1404e3,il:1},
 yumurta:{a:'Yumurta',n:'Yumurta',g:1,tur:60},cay:{a:'Çay',n:'Çay',g:1,tur:60},sut:{a:'Süt',n:'Süt',g:1,tur:60},buzdolabi:{a:'Buzdolabı',n:'Buzdolabı ve büyük mutfak eşyası',g:1,tur:60}};
let es='ekmek',yil=D.son,secili=0,serbest=0,ac=0,hedef=0;
const uc=(y=yil)=>D.ucret[y-D.bas]/(D.saat*60); // bir dakikalık net ücret
const bas0=e=>e==='kira'?2018:e==='ev'?2010:2005;
const dk=(e,y=yil,k=0)=>{if(y<bas0(e))return null;if(E[e].g)return D.goreli[e][y-D.bas];if(D.tl[e])return D.tl[e][y-D.bas]/uc(y);const o=k?D.il[k]:D.tr,v=e==='kira'?o.kira[y-2018]:o.m2[y-2010];return v?v*100/uc(y):null};
const YIL=D.saat*12*60;
const yaz=(m,e=es)=>m==null?['veri yok','']:e==='ev'?[say(m/YIL,1),'yıl']:m>=600?[say(m/60,m<1200?1:0),'saat']:m<100?[say(m,m<20?1:0),'dakika']:[say(Math.floor(Math.round(m)/60))+':'+String(Math.round(m)%60).padStart(2,'0'),'saat ve dakika'];
const duz=(m,e=es)=>{if(m==null)return'veri yok';if(e==='ev')return say(m/YIL,1)+' yıl';if(m>=600)return say(m/60,m<1200?1:0)+' saat';const r=Math.round(m);if(m<60)return say(m,m<20?1:0)+' dakika';return`${Math.floor(r/60)} saat${r%60?` ${r%60} dakika`:''}`};
const sepet=(k,y=yil)=>{const p=BL[k].p;return p[Math.max(0,Math.min(p.length-1,y-D.bbas))]*.6},sepY=(y=yil)=>Math.max(2008,Math.min(2025,y));
// --- harita
const RK=[[255,248,230],[238,196,128],[203,131,56],[145,74,24],[84,38,14]],renk=u=>{u=Math.max(0,Math.min(.9999,u))*4;const i=u|0;return`rgb(${RK[i].map((v,j)=>Math.round(v+(RK[i+1][j]-v)*(u-i)))})`};
const deger=k=>E[es].il?dk(es,yil,k):sepet(k);
let mn=0,mx=1;const olcek=()=>{const L=H?.iller.map(i=>deger(i.k)).filter(Boolean)||[1];mn=Math.min(...L);mx=Math.max(...L)};
let H=null;H=await harita({el:$('#m'),ad:'Türkiye haritası',kabartma:false,tekerlek:false,etiket:false,pay:{s:4,g:4,u:4,a:4},sinirEn:.9,renk:{deniz:'#ead0a4',kara:'#ead0a4',sinir:'#8a5a2c',vurgu:'#3a2010',kabartma:0},
 ilRengi:i=>{const v=deger(i.k);return v?renk(E[es].il?(Math.log(v)-Math.log(mn))/(Math.log(mx)-Math.log(mn)):(v-mn)/(mx-mn)):'#ead0a4'},
 ipucu:q=>`<b>${H.il[q.il].n}</b>${E[es].il?duz(deger(q.il)):`içinde olduğu bölgede ${say(sepet(q.il),1)} dakika`}`,tikla:q=>{if(q)q.il===secili?kapa():ilAc(q.il)}});
const IL=H.iller.slice().sort(siraIl),il=H.il;
// --- fırın saati: yüzü yuvarlak bir ekmek, geçen süre kadar dilimi kesiliyor
const U=$('#sa'),cv=document.createElement('canvas'),c=cv.getContext('2d');U.prepend(cv);Object.assign(cv.style,{position:'absolute',inset:0,width:'100%',height:'100%',cursor:'grab'});cv.tabIndex=0;cv.setAttribute('role','slider');cv.setAttribute('aria-valuemin',0);
let W=0,Y=0,R=0,dp=1,kir=true,gor=true,hz=0,tut=null,somun=null,ic=null;
const DS=(r,f)=>{const o=document.createElement('canvas');o.width=o.height=Math.ceil(r*2*dp+8*dp);const x=o.getContext('2d');x.setTransform(dp,0,0,dp,o.width/2,o.height/2);f(x,r);return o};
const hazirla=()=>{const r=R*.80;
 const cev=(x,r,s,o)=>{const z=rasgele(s);x.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,q=r*(1-o*(.5+.5*Math.sin(a*5+1)*Math.sin(a*3)));x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.closePath()};
 somun=DS(r,(x,r)=>{const z=rasgele(4);cev(x,r,1,.022);x.fillStyle='#8a4715';x.fill();x.save();x.clip();for(const[q,rn]of[[.965,'#a65a1e'],[.90,'#bd7029'],[.80,'#cb8136'],[.66,'#d59247']]){cev(x,r*q,1,.03);x.fillStyle=rn;x.fill()}
  // pişme benekleri
  for(let i=0;i<420;i++){const a=z()*6.283,q=Math.sqrt(z())*r,b=1+z()*z()*r*.028;x.fillStyle=z()<.6?'#8a471526':'#f0bd7830';x.beginPath();x.ellipse(Math.cos(a)*q,Math.sin(a)*q,b*1.5,b,a,0,7);x.fill()}
  // bıçak izleri
  for(const g of[-.62,-.21,.21,.62])for(const d of[0,1]){x.save();x.rotate(d?Math.PI/4:-Math.PI/4);const h=Math.sqrt(1-g*g)*r*.9,e=r*.036;for(const[k,rn]of[[1.75,'#8a4715'],[1,'#f0cf95'],[.45,'#f9e3b8']]){x.fillStyle=rn;x.beginPath();x.moveTo(-h,g*r);x.quadraticCurveTo(0,g*r-e*k*2,h,g*r);x.quadraticCurveTo(0,g*r+e*k*2,-h,g*r);x.fill()}x.restore()}
  // un
  for(let i=0;i<2600;i++){const a=z()*6.283,q=Math.pow(z(),.62)*r,b=.4+z()*1.25;x.fillStyle=`rgba(255,250,238,${.25+z()*.55})`;x.beginPath();x.arc(Math.cos(a)*q,Math.sin(a)*q,b,0,7);x.fill()}x.restore()});
 ic=DS(r,(x,r)=>{const z=rasgele(8);x.beginPath();x.arc(0,0,r*.985,0,7);x.fillStyle='#fbeed0';x.fill();x.save();x.clip();for(let i=0;i<520;i++){const a=z()*6.283,q=Math.sqrt(z())*r*.97,b=1+z()*z()*r*.03;x.fillStyle=z()<.75?'#ecd5a5':'#fff8e6';x.beginPath();x.ellipse(Math.cos(a)*q,Math.sin(a)*q,b*(1+z()),b,z()*3,0,7);x.fill()}x.restore()})};
const TK={60:[60,12,i=>String(i*5)],540:[54,9,i=>String(i)],11700:[39,13,i=>String(i*15)],1404e3:[40,10,i=>String(i)]};
const TY={60:'Bir tur 60 dakika',540:'Bir tur 9 saat, bir iş günü',11700:'Bir tur 195 saat, bir ayın işi',1404e3:'Bir tur 10 yıl, bütün ücretle'};
function ciz(){c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,Y);const x=W/2,y=Y/2,tur=E[es].tur,n=ac/tur,tam=Math.floor(n+1e-6),a=(n-tam)*Math.PI*2;c.save();c.translate(x,y);
 // un serpintisi ve kasnak
 c.fillStyle='#5d2f12';c.beginPath();c.arc(0,R*.012,R*.995,0,7);c.fill();c.fillStyle='#fff8e8';c.beginPath();c.arc(0,0,R*.965,0,7);c.fill();
 const[ks,ky,ye]=TK[tur];for(let i=0;i<ks;i++){c.save();c.rotate(i/ks*Math.PI*2);const b=i%(ks/ky)===0;c.fillStyle='#3a2010';c.fillRect(-(b?1.6:.7),-R*.955,b?3.2:1.4,b?R*.034:R*.02);c.restore()}
 c.font=`700 ${R*.062}px Corben,serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3a2010';for(let i=0;i<ky;i++){const q=i/ky*Math.PI*2;c.fillText(i?ye(i):'0',Math.sin(q)*R*.872,-Math.cos(q)*R*.872+R*.006)}
 const q=somun.width/dp;
 // dilimin yeri (ekmeğin içi)
 if(tam>0||a>.001){c.save();c.beginPath();if(tam>0)c.arc(0,0,R,0,7);else{c.moveTo(0,0);c.arc(0,0,R,-Math.PI/2,-Math.PI/2+a);c.closePath()}c.clip();c.drawImage(ic,-q/2,-q/2,q,q);if(tam>0&&a>.001){c.fillStyle='#d8923f66';c.beginPath();c.moveTo(0,0);c.arc(0,0,R*.79,-Math.PI/2,-Math.PI/2+a);c.closePath();c.fill()}c.restore()}
 if(tam===0){c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,R,-Math.PI/2+a,Math.PI*1.5);c.closePath();c.clip();c.drawImage(somun,-q/2,-q/2,q,q);c.restore();if(a>.02){c.strokeStyle='#7a3d12';c.lineWidth=R*.016;c.lineCap='round';c.beginPath();c.moveTo(0,-R*.78);c.lineTo(0,0);c.lineTo(Math.sin(a)*R*.78,-Math.cos(a)*R*.78);c.stroke()}}
 // ibre: ahşap bıçak
 c.save();c.rotate(a);c.fillStyle='#3a2010';c.beginPath();c.moveTo(-R*.02,0);c.lineTo(-R*.02,-R*.66);c.lineTo(0,-R*.815);c.lineTo(R*.02,-R*.66);c.lineTo(R*.02,0);c.fill();c.fillStyle='#fff8e8';c.beginPath();c.arc(0,-R*.62,R*.052,0,7);c.fill();c.strokeStyle='#3a2010';c.lineWidth=R*.016;c.stroke();c.restore();
 // orta göbek
 c.fillStyle='#5d2f12';c.beginPath();c.arc(0,0,R*.425,0,7);c.fill();c.fillStyle='#fff8e8';c.beginPath();c.arc(0,0,R*.402,0,7);c.fill();
 // tamamlanan turlar
 const g=Math.min(tam,9);for(let i=0;i<g;i++){const s=R*.036,X=(i-(g-1)/2)*s*2.5,Yy=R*.285;c.fillStyle='#a65a1e';c.beginPath();c.arc(X,Yy,s,0,7);c.fill();c.strokeStyle='#f9e3b8';c.lineWidth=s*.24;c.beginPath();c.moveTo(X-s*.5,Yy-s*.4);c.lineTo(X+s*.4,Yy+s*.5);c.moveTo(X-s*.4,Yy+s*.5);c.lineTo(X+s*.5,Yy-s*.4);c.stroke()}
 c.restore()}
let son=0,yz='';const orta=()=>{const v=serbest?ac:hedef?ac:null,o=hedef||serbest?yaz(v):['veri yok',''];const s=o[0]+'|'+o[1];if(s===yz)return;yz=s;$('#o1').textContent=o[0];$('#o1').style.setProperty('--f',R*(o[0].length>6?.13:o[0].length>4?.2:.235)+'px');$('#o2').textContent=o[1];$('#o2').style.setProperty('--g',Math.max(15,R*.062)+'px')};
const dongu=t=>{requestAnimationFrame(dongu);const dt=Math.min(.034,(t-son)/1e3);son=t;if(!W||!gor||document.hidden)return;if(!tut){const T=E[es].tur,d=(hedef-ac)/T;if(AZ){if(d){ac=hedef;kir=true}}else if(Math.abs(d)>.0004||Math.abs(hz)>.002){hz+=(d*46-hz*11.5)*dt;ac=Math.max(0,ac+hz*dt*T);kir=true}else if(ac!==hedef){ac=hedef;kir=true}}if(kir){kir=false;ciz();orta()}};
new ResizeObserver(()=>{const w=U.clientWidth,h=U.clientHeight;if(!w||!h)return;W=w;Y=h;R=Math.min(w,h)/2-3;dp=Math.min(devicePixelRatio||1,2);cv.width=w*dp;cv.height=h*dp;yz='';hazirla();kir=true}).observe(U);
new IntersectionObserver(e=>{gor=e[0].isIntersecting;kir=true}).observe(U);
const aci=e=>{const r=cv.getBoundingClientRect();return[Math.atan2(e.clientX-r.left-W/2,-(e.clientY-r.top-Y/2)),Math.hypot(e.clientX-r.left-W/2,e.clientY-r.top-Y/2)]};
const enCok=()=>E[es].tur*5;
cv.addEventListener('pointerdown',e=>{const[a,l]=aci(e);if(l>R||l<R*.2)return;z.dur();tut={a,m:0,id:e.pointerId};hz=0;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{if(!tut)return;const[a]=aci(e);let d=a-tut.a;if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;tut.a=a;tut.m+=Math.abs(d);if(tut.m<.02)return;ac=Math.max(0,Math.min(enCok(),ac+d/(Math.PI*2)*E[es].tur));hedef=ac;if(!serbest){serbest=1;$('#al').hidden=false}kir=true;liste()});
for(const o of['pointerup','pointercancel'])cv.addEventListener(o,()=>{if(!tut)return;const m=tut.m;tut=null;cv.style.cursor='grab';if(m>=.02)panel()});
// dokunmada: saatin üstünde parmak ibreyi çevirir, kenarında sayfa kayar
cv.addEventListener('touchmove',e=>{if(tut&&tut.m>.05&&e.cancelable)e.preventDefault()},{passive:false});
cv.addEventListener('touchstart',e=>{if(e.touches.length!==1||!e.cancelable)return;const[a,l]=aci(e.touches[0]);let d=a-(ac/E[es].tur%1)*Math.PI*2;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));if(d<.42&&l>R*.38&&l<R)e.preventDefault()},{passive:false});
cv.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();z.dur();serbest=1;$('#al').hidden=false;hedef=Math.max(0,Math.min(enCok(),Math.round(hedef/E[es].tur*60+d)*E[es].tur/60));liste();panel()});
// --- yazılar
const liste=()=>{const m=tut?ac:hedef;$('#cumle').textContent=`${yil} fiyatlarıyla ${duz(m)} çalışınca ${yil===D.son?'bunlardan biri alınabilir':'bunlardan biri alınabilirdi'}:`;$('#al').innerHTML=['ekmek','et','benzin','elektrik','gaz'].map(k=>{const n=m/dk(k)*(E[k].k||1);return`<li><span>${E[k].t}</span><b>${say(n,n<20?1:0)}</b></li>`}).join('')};
const adres=()=>{const L=[];if(secili)L.push('il='+secili);if(es!=='ekmek')L.push('ne='+es);if(yil!==D.son)L.push('yil='+yil);history.replaceState(null,'',L.length?'#'+L.join('&'):location.pathname+location.search)};
const YD=y=>y+'’'+({2010:'da',2020:'de'}[y]||['da','de','de','te','te','te','da','de','de','da'][y%10]);
const nerede=()=>secili&&E[es].il?il[secili].n:'';
const ulke=()=>{const m=dk(es,yil,E[es].il?secili:0),n=nerede(),o=E[es];if(m==null)return yil<bas0(es)?`${o.a} verisi ${bas0(es)} yılında başlıyor.`:`${n} için ${yil} verisi yok.`;return o.g?`2005’te bir saat çalışarak alınan ${o.n.toLocaleLowerCase('tr')}, ${YD(yil)} ${duz(m)} istiyor.`:`${YD(yil)} ${n?n+' ilinde ':''}${o.n}, asgari ücretle ${duz(m)} çalışmaya denk.`};
const zy=(e,k=0)=>{const saatMi=['kira','gaz'].includes(e),b=bas0(e),L=[];for(let y=b;y<=D.son;y++){const v=dk(e,y,k);if(v)L.push([y,e==='ev'?v/YIL:saatMi?v/60:v])}return L.length>1?cizgi(L,{ad:E[e].n,alt:0,yaz:v=>say(v,e==='ev'||v<20?1:0)+(e==='ev'?' yıl':saatMi?' sa':' dk')}):''};
const yazA=h=>{const A=$('#a');A.innerHTML=h;A.scrollTop=0;const x=$('.kapa',A);if(x)x.onclick=kapa;const g=$('#geri',A);if(g)g.onclick=()=>sec_(es)};
function panel(){cv.setAttribute('aria-label',serbest?`Fırın saati ${duz(hedef)}`:ulke());cv.setAttribute('aria-valuenow',Math.round(hedef));cv.setAttribute('aria-valuemax',Math.round(enCok()));cv.setAttribute('aria-valuetext',duz(hedef));
 if(secili)return kart();const o=E[es],m=dk(es),i=dk(es,bas0(es));
 if(serbest){yazA(`<p class="buyuk">${duz(hedef)}</p><p class="ne">Asgari ücretle bu sürenin karşılığı ${YD(yil)} ${say(hedef*uc(),hedef*uc()<100?2:0)} lira.</p><p>${TY[o.tur]}. İbreyi çevirmeye devam edin ya da seçili ürüne dönün.</p><div class="sec"><button type="button" id="geri">${o.a} süresine dön</button></div>`);return}
 yazA(`<p class="buyuk">${duz(m)}</p><p class="ne">${ulke()}</p>${m!=null&&yil!==bas0(es)?`<p>${YD(bas0(es))} ${o.g?'60 dakikaydı (başlangıç kabul edildi)':duz(i)+(es==='ev'?'dı':['kira'].includes(es)||i>=600?'ti':'')}${o.g||es==='ev'||es==='kira'||i>=600?'':' sürüyordu'}.</p>`:''}<h3>Yıl yıl</h3>${zy(es)}<p class="kay">${o.g?'Bu üründe lira fiyatı yayımlanmıyor. Yalnız 2005’e göre değişim biliniyor.':es==='ekmek'||es==='et'?'2026 fiyatı resmî, geçmiş yıllar TÜİK endeksiyle yaklaşık.':o.il?'Türkiye ortancası. Haritadan bir il seçince saat o ile döner.':'TÜİK ortalama fiyatı, kasım ayı.'}</p>`)}
function kart(){const k=secili,n=il[k].n,b=BL[k],bl=b.il.map(p=>il[p].n).join(', '),s=sepet(k),kr=dk('kira',D.son,k),ev=dk('ev',D.son,k);
 yazA(`<div class="bas"><h2>${n}</h2><button class="kapa" aria-label="Kapat">×</button></div><p class="buyuk">${E[es].il?duz(dk(es,yil,k)):say(s,1)+' dakika'}</p><p class="ne">${E[es].il?ulke():`${sepY()} fiyatlarıyla, Türkiye ortalamasında bir saatlik ücretle alınan sepet ${n} ilinin bölgesinde bu kadar sürüyor.`}</p>
 <ul class="ol"><li><span>100 m² evin aylık kirası, 2026</span><b>${duz(kr,'kira')}</b></li><li><span>100 m² ev, bütün ücretle, 2026</span><b>${duz(ev,'ev')}</b></li><li><span>Bir saatlik sepet, bölge, ${sepY()}</span><b>${say(s,1)} dk</b></li></ul>
 ${zy('ev',k)?`<h3>100 metrekarelik ev kaç yıl?</h3>${zy('ev',k)}`:''}<p class="kay">Kira ve ev fiyatı ilin kendi verisi. Sepet ${b.il.length>1?`bölgenin (${bl}) ortak verisi; iller arasında ayrılmıyor`:'yalnız bu ilden oluşan bölgenin verisi'}. Ekmek, et, benzin ve enerji fiyatı bütün ülke için.</p>`)}
function hepsi(sifir){serbest=0;$('#al').hidden=true;olcek();H.kirlet();const m=dk(es,yil,E[es].il?secili:0);hedef=m||0;if(sifir&&!AZ){ac=0;hz=0}yz='';$('#cumle').textContent=ulke();
 $('#hne').textContent=E[es].il?`Harita: ${E[es].n}, il il. En kısa ${duz(mn)}, en uzun ${duz(mx)}. Boş illerde veri yok.`:`Harita: Türkiye ortalamasında 60 dakika süren alışveriş, 26 bölgede. ${sepY()} yılında ${say(mn,1)} ile ${say(mx,1)} dakika arası.`;H.cv.setAttribute('aria-label',$('#hne').textContent);
 $$('#es button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===es));panel();adres();altlar();kir=true}
const sec_=e=>{es=e;hepsi(true)};
function ilAc(k){k=+k;if(!il[k])return;secili=k;H.secili=k;hepsi(!!E[es].il)}
function kapa(){secili=0;H.secili=null;hepsi(false)}
$('#es').innerHTML=Object.entries(E).map(([k,o])=>`<button type="button" data-v="${k}" aria-pressed="${k===es}">${o.a}</button>`).join('');secenek($('#es'),sec_);
arama($('#ara'),{yer:'Hangi il?',ad:'İl ara',liste:()=>IL.map(i=>({a:i.n,b:E[es].il?duz(deger(i.k)):say(sepet(i.k),1)+' dk',v:i.k})),sec:ilAc});
const h0=new URLSearchParams(location.hash.slice(1)),y0=+h0.get('yil');if(E[h0.get('ne')])es=h0.get('ne');if(y0>=D.bas&&y0<=D.son)yil=y0;
let tc=null;function altlar(){if(tc)return;$('#tne').textContent='2026 asgari ücretiyle 100 m² bir evin aylık kirası kaç saat, kendisi kaç yıl çalışmaya denk? Ücretin tamamı ayrılırsa. Fiyatlar üçüncü çeyrek.';tc=tablo($('#t'),{sutun:[{b:'İl',v:i=>i.n},{b:'Ev, yıl',v:i=>dk('ev',2026,i.k),y:i=>dk('ev',2026,i.k)?say(dk('ev',2026,i.k)/YIL,1):'veri yok',sayi:1},{b:'Aylık kira, saat',v:i=>dk('kira',2026,i.k),y:i=>dk('kira',2026,i.k)?say(dk('kira',2026,i.k)/60):'veri yok',sayi:1},{b:'Bölgede sepet, dakika (2025)',v:i=>sepet(i.k,2025),y:i=>say(sepet(i.k,2025),1),sayi:1}],veri:()=>IL,sira:1,yon:-1,ilk:15,tikla:i=>{ilAc(i.k);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'})}})}
let z={dur(){}};z=zaman($('#z'),{bas:D.bas,son:D.son,deger:yil,hiz:380,isaret:[2005,2010,2015,2020,2026],degis:y=>{if(y===yil&&hazir)return;yil=y;hazir&&hepsi(false)}});let hazir=true;
$('#ybant').innerHTML=['ekmek','et','benzin','elektrik','gaz','ev','yumurta','sut','cay','buzdolabi'].map(k=>`<div><h3>${E[k].a}</h3><p>${E[k].g?'2005’te 60 dakikaya alınan miktar':E[k].n}</p>${zy(k)}</div>`).join('');
const TU='https://veriportali.tuik.gov.tr/',EV='https://evds3.tcmb.gov.tr/',AS='https://csgb.gov.tr/poco-pages/asgari-ucret/',ES='https://www.esk.gov.tr/',TI='https://www.turkis.org.tr/';
$('#n').innerHTML=notlar([{b:'Süre nasıl hesaplandı?',m:`O yılın kasım ayındaki net asgari ücret ayda ${D.saat} saate bölündü: haftada 45 saat, yılda 52 hafta, 12 ay. 2026’da bir saat ${say(uc(2026)*60)} lira eder. Yasal saat ücreti hesabında tatil günleri de sayılır ve 225 saat kullanılır; o hesapla bütün süreler yaklaşık yüzde 15 uzar. Yol, mola, fazla mesai yok.`,u:[AS]},
{b:'Herkes asgari ücret almıyor',m:'Asgari ücret ortak bir ölçü olsun diye seçildi. Daha çok kazanan için süreler aynı oranda kısalır. Kısalan süre, gelirin tümünün rahatladığını göstermez: kira ve ev aynı yönde gitmeyebilir.'},
{b:'Ekmek ve kıyma yaklaşık',m:'TÜİK 2022’den beri tek tek ürünlerin ortalama fiyatını yayımlamıyor. 2026 için Ankara’daki 200 gramlık ekmek tarifesi (17,50 lira) ve Et ve Süt Kurumunun kıyma fiyatı (kilosu 600 lira) alındı. Kasaplarda kıyma daha pahalı olabilir. Geçmiş yıllar, TÜİK’in ekmek ve taze et endeksleriyle geriye doğru hesaplandı.',u:[TI,ES,TU]},
{b:'Yumurta, süt, çay, buzdolabı',m:'Bunların lira fiyatı yok, yalnız fiyat endeksi var. 2005’te 60 dakikaya alınan miktarın bugün kaç dakika istediği gösteriliyor. 60 dakikanın kendisi başlangıç kabulü. Buzdolabı çizgisi TÜİK’in “büyük mutfak eşyası” sınıfından; kalite artışı endeksten arındırıldığı için gerçek etiketten farklı olabilir.',u:[TU]},
{b:'Benzin, elektrik, gaz',m:'TÜİK’in kasım ayı ortalama fiyatları, vergiler dahil. Elektrik ve gazda kademeli tarife ve devlet desteği kullanıma göre değişir; harita ortalama birim fiyatı kullanıyor.',u:[TU]},
{b:'Kira ve ev',m:'Merkez Bankasının il il ortanca metrekare değerleri, 2026 için üçüncü çeyrek. Yeni kiralanan ya da satılan evlerin değerleme raporlarından. “Yıl”, ücretin tamamının eve ayrıldığı bir hesap; kimse bunu yapamaz, faiz de yok. Bazı küçük illerde veri yok.',u:[EV]},
{b:'Bölge haritası il haritası değil',m:'Genel fiyat düzeyi 26 bölge için yayımlanıyor. Aynı bölgedeki iller aynı renkte, çünkü aralarındaki fark bilinmiyor. 2025 düzeyi 2026 için, 2008 düzeyi öncesi için kullanıldı. Bu sepete kira da girer.',u:[TU]},
{b:'Sinema, ayakkabı, telefon neden yok?',m:'Bunlar için yıllar boyunca karşılaştırılabilir resmî bir fiyat bulunamadı. Tahmin koymak yerine dışarıda bırakıldılar.'}]);
$('#k').innerHTML=[['Çalışma ve Sosyal Güvenlik Bakanlığı, Asgari Ücret',AS,'net asgari ücret, 2005–2026'],['TÜİK, Tüketici Fiyat Endeksi',TU,'sınıf endeksleri; elektrik, gaz ve benzin ortalama fiyatı'],['TÜİK, Bölgesel Satınalma Gücü Paritesi',TU,'26 bölgenin fiyat düzeyi, 2008–2025'],['Merkez Bankası, Birim Kiralar ve Konut Birim Fiyatları',EV,'il il ortanca metrekare değeri'],['TÜRK-İŞ, Nisan 2026 raporu',TI,'Ankara ekmek tarifesi'],['Et ve Süt Kurumu',ES,'kıyma satış fiyatı, 2026']].map(k=>`<li><a href="${k[1]}" target="_blank" rel="noopener">${k[0]}</a>: ${k[2]}</li>`).join('')+'<li>İl sınırları: geoBoundaries (CC BY 4.0).</li>';
await Promise.all([document.fonts.load('700 40px Corben','ğşıİçöü'),document.fonts.load('600 15px Overpass','ğş')]).catch(()=>{});
const i0=+h0.get('il');if(il[i0]){secili=i0;H.secili=i0}
hepsi(true);$('.yuk')?.remove();requestAnimationFrame(dongu);
window.HARITA=Object.assign(H,{ilAc,kapa,sec:sec_,dk,sepet,D,YIL,z,yil:y=>z.kur(y),cevir:m=>{serbest=1;hedef=m;$('#al').hidden=false;liste();panel()}});Object.defineProperties(H,{ac:{get:()=>ac},serbest:{get:()=>serbest}});window.NH=window.HARITA;
