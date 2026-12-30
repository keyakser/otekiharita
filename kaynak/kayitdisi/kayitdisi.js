// Sigortasız. Veri: araclar/kayitdisi.py -> veri.json (26 bölge 2009-2021: TÜİK'ten SGK; Türkiye 2014-2025: TÜİK, dört çeyreğin ortalaması)
import{$,$$,al,say,yuz,harita,arama,zaman,cubuklar,cizgi,tablo,notlar,secenek,siraIl,rasgele,AZ}from'../ortak/harita.js';
const D=await al('veri.json'),BY=D.yil,TY=D.tryil,SB=BY.length-1,ST=TY.length-1,B=D.bolge;
const BOL={};B.forEach((b,j)=>b.il.forEach(k=>BOL[k]=j));
let H=null,secili=0,grup='TT',yil=TY[ST],q=0,arka=0,cevrik=false;
const GA={TT:'Herkes','2T':'Kadınlar','1T':'Erkekler',T1:'Tarımda çalışanlar',T2:'Tarım dışında çalışanlar'};
const tr=(g,y=yil)=>{const i=TY.indexOf(y);return D.tr[g][1][i]/D.tr[g][0][i]*100},trk=(g,y=yil)=>{const i=TY.indexOf(y);return[D.tr[g][0][i],D.tr[g][1][i]]};
const bv=(j,y)=>B[j].v[Math.max(0,Math.min(SB,y-BY[0]))],hy=()=>Math.min(yil,2021);
const deger=()=>secili?bv(BOL[secili],yil):tr(grup),kac=()=>Math.round(deger());
const bad=j=>B[j].il.map(k=>H.il[k].n).join(', '),bin=n=>n>=1000?`${Math.floor(n/1000)} milyon${n%1000?` ${n%1000} bin`:''}`:`${n} bin`;

// --- kartların arkası: 5510 ve 4447 sayılı kanunlar
const K5='https://www.mevzuat.gov.tr/mevzuatmetin/1.5.5510.pdf',K4='https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4447.pdf';
const ARKA=[['Emeklilik','Yeni sigortalı bir işçi için en az 7.200 prim günü aranır. Bildirilmeyen gün sayılmaz.','5510 sayılı Kanun, madde 28',K5],['İşsizlik ödeneği','Son üç yılda en az 600 gün işsizlik sigortası primi yoksa ödenek bağlanmaz.','4447 sayılı Kanun, madde 50',K4],['İş kazası','Hak sürer, ama önce o iş yerinde çalıştığının saptanması gerekir.','5510 sayılı Kanun, madde 23',K5],['Hastalık raporu','Raporlu günün parası için son bir yılda en az 90 gün prim gerekir.','5510 sayılı Kanun, madde 18',K5],['Doğum izni','İzin parası için doğumdan önceki bir yılda en az 90 gün prim gerekir.','5510 sayılı Kanun, madde 18',K5],['Geride kalanlar','Ölen işçinin ailesine aylık için en az 5 yıllık sigorta ve 900 prim günü aranır.','5510 sayılı Kanun, madde 32',K5],['Geçmiş günler','Bildirilmeyen çalışma için, o yılın bitiminden sonraki beş yıl içinde iş mahkemesine gidilebilir.','5510 sayılı Kanun, madde 86',K5]];
const ONARKA=['Primi yatıyor','Çalıştığı günler emeklilik, işsizlik ödeneği ve hastalık parası hesabına giriyor.',''];

// --- çekmece
const S=$('#d'),cv=document.createElement('canvas'),c=cv.getContext('2d');S.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','slider');cv.setAttribute('aria-valuemin',0);cv.setAttribute('aria-valuemax',100);cv.setAttribute('aria-label','100 kartlık çekmece; ok tuşlarıyla kart ayırın');
const R=rasgele(5510),SIRA=Array.from({length:100},(_,i)=>[i,R()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),RANK=[];SIRA.forEach((e,i)=>RANK[e]=i);
const EGR=Array.from({length:100},()=>({a:(R()-.5)*.05,x:(R()-.5)*7,d:(R()-.5)*.5,r:['#f1dfb1','#ecd6a2','#f5e6be','#e9d3a6'][R()*4|0]}));
let W=0,Y=0,dp=1,kir=true,cev=0;const boy=()=>{const w=S.clientWidth,h=S.clientHeight;dp=Math.min(devicePixelRatio||1,2);if(!w||!h)return;W=w;Y=h;cv.width=w*dp;cv.height=h*dp;kir=true};new ResizeObserver(boy).observe(S);
const damgasiz=i=>RANK[i]<kac();
const olcu=()=>{const tel=W<600,kw=tel?Math.min(216,W*.56):Math.min(330,W*.33,(Y-150)*1.34),kh=kw*.64,pw=tel?W*.29:Math.min(230,W*.23,(Y-150)*.72),ph=pw*.64;return{tel,kw,kh,pw,ph,cx:W/2,cy:tel?98+kh/2:(Y-60)/2+kh*.12,sx:tel?14+pw/2:W*.03+pw/2+14,rx:tel?W-14-pw/2:W-W*.03-pw/2-14,py:Y-(tel?134:66)-10-ph/2,ad:tel?.72:Math.min(1.1,(Y-196-ph)/84)}};
const kut=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const metin=(t,x,y,w,sat)=>{let s='',n=0;for(const k of t.split(' ')){if(s&&c.measureText(s+' '+k).width>w){c.fillText(s,x,y+n++*sat);s=k}else s=s?s+' '+k:k}c.fillText(s,x,y+n*sat);return n+1};
const damga=(x,y,r,al=1)=>{c.save();c.translate(x,y);c.rotate(-.24);c.globalAlpha*=al;c.strokeStyle='#a81f28';c.fillStyle='#a81f28';c.lineWidth=r*.09;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.lineWidth=r*.035;c.beginPath();c.arc(0,0,r*.8,0,7);c.stroke();c.fillStyle='#f3e2b6';c.fillRect(-r*1.16,-r*.27,r*2.32,r*.54);c.strokeRect(-r*1.16,-r*.27,r*2.32,r*.54);c.fillStyle='#a81f28';c.font=`700 ${r*.4}px "Courier Prime",monospace`;c.textAlign='center';c.textBaseline='middle';c.fillText('sigortalı',0,r*.03);c.restore()};
const kart=(i,x,y,w,yon,ay,arkaMi)=>{const h=w*.64,e=EGR[i],z=damgasiz(i);c.save();c.translate(x,y);c.rotate(yon);
  c.fillStyle='#1b2621';c.globalAlpha=.22;c.fillRect(-w/2+3,-h/2+4,w,h);c.globalAlpha=1;c.fillStyle=e.r;kut(-w/2,-h/2,w,h,w*.018);c.fill();c.strokeStyle='#8c7440';c.lineWidth=1;c.stroke();
  if(ay){const p=w*.06,f=Math.max(W<600?14:14.5,olcu().kw*.05)*w/olcu().kw;c.textBaseline='alphabetic';c.textAlign='left';
    if(arkaMi){const A=z?ARKA[(i*3)%ARKA.length]:ONARKA;c.fillStyle='#a81f28';c.font=`700 ${f*1.35}px "Courier Prime",monospace`;c.fillText(A[0],-w/2+p,-h/2+p+f*1.05);c.fillStyle='#1d2b3a';c.font=`500 ${f*1.02}px Overpass,sans-serif`;metin(A[1],-w/2+p,-h/2+p+f*2.75,w-2*p,f*1.4);if(A[2]){c.fillStyle='#5c5236';c.font=`400 ${f*.94}px Overpass,sans-serif`;c.fillText(A[2],-w/2+p,h/2-p*.8)}}
    else{c.strokeStyle='#a99258';c.lineWidth=1;c.fillStyle='#1d2b3a';c.font=`700 ${f*1.12}px "Courier Prime",monospace`;c.fillText('İşe giriş kartı',-w/2+p,-h/2+p+f*.95);c.textAlign='right';c.fillText(String(i+1).padStart(3,'0'),w/2-p,-h/2+p+f*.95);c.textAlign='left';
      c.beginPath();for(const k of[.27,.45,.63]){c.moveTo(-w/2+p,-h/2+h*k);c.lineTo(w*(k>.5?.06:.44),-h/2+h*k)}c.stroke();c.font=`400 ${f}px "Courier Prime",monospace`;const kis=(t,g)=>{while(c.measureText(t).width>g&&t.length>4)t=t.slice(0,-2).replace(/[ ,.…]+$/,'')+'…';return t};c.fillText(kis(secili?bad(BOL[secili]):'Türkiye',w-2*p),-w/2+p,-h/2+h*.425);c.fillText(String(yil),-w/2+p,-h/2+h*.605);c.fillStyle='#5c5236';c.font=`400 ${f*.94}px Overpass,sans-serif`;c.fillText('Temsilî kart',-w/2+p,h/2-p*.8);
      if(z){c.setLineDash([5,5]);c.strokeStyle='#7d6d45';c.lineWidth=1.6;kut(w*.06,h*.04,w*.4,h*.36,3);c.stroke();c.setLineDash([]);c.fillStyle='#5c5236';c.font=`700 ${f}px "Courier Prime",monospace`;c.textAlign='center';c.fillText('damga yok',w*.26,h*.24)}else damga(w*.26,h*.2,w*.125)}}
  else if(!z)damga(w*.24,h*.12,w*.15,.92);else{c.setLineDash([3,3]);c.strokeStyle='#7d6d45';c.lineWidth=1.2;c.strokeRect(w*.1,-h*.06,w*.3,h*.4);c.setLineDash([])}
  c.restore()};
const say2=v=>{let z=0;const t=Math.floor(v+1e-6);for(let i=0;i<t;i++)if(damgasiz(i))z++;return[z,t-z]};
const ciz=()=>{c.setTransform(dp,0,0,dp,0,0);const o=olcu();c.fillStyle='#3d4e47';c.fillRect(0,0,W,Y);
  // masa çizgisi ve çekmece
  c.fillStyle='#33433c';c.fillRect(0,o.py-o.ph*.28,W,Y);const n=Math.floor(q+1e-6),f=q-n,kalan=100-n,ys=o.tel?.42:.62;
  const cw=o.kw*1.16,ux=o.cx-cw/2,uy=o.cy+o.kh*.44;c.fillStyle='#22302a';kut(ux,o.cy-o.kh*.62,cw,o.kh*1.3,6);c.fill();
  for(let j=Math.min(kalan-1,60);j>0;j--){const i=n+j,e=EGR[i],yy=o.cy-o.kh/2-j*ys-4,w=o.kw*(1-j*.0011);c.fillStyle=e.r;c.strokeStyle='#8c7440';c.lineWidth=.8;c.fillRect(o.cx-w/2+e.x*.3,yy,w,14);c.strokeRect(o.cx-w/2+e.x*.3,yy,w,14)}
  // iki deste
  const yig=(x,L)=>{const son=L.length;for(let j=Math.max(0,0);j<son;j++){const e=EGR[L[j]],yy=o.py-j*o.ad;if(j<son-1){c.fillStyle=e.r;c.strokeStyle='#8c7440';c.lineWidth=.8;c.fillRect(x-o.pw/2+e.x*.5,yy+o.ph/2-7,o.pw,7);c.strokeRect(x-o.pw/2+e.x*.5,yy+o.ph/2-7,o.pw,7)}else kart(L[j],x+e.x*.5,yy,o.pw,e.a*.5,false)}};
  const za=[],zb=[];for(let i=0;i<n;i++)(damgasiz(i)?za:zb).push(i);
  for(const x of[o.sx,o.rx]){c.setLineDash([6,6]);c.strokeStyle='#81958a';c.lineWidth=1.5;kut(x-o.pw/2,o.py-o.ph/2,o.pw,o.ph,4);c.stroke();c.setLineDash([])}
  yig(o.sx,za);yig(o.rx,zb);
  const yaz=(x,L,t,r)=>{const ust=o.py-o.ph/2-Math.max(0,L.length-1)*o.ad-12;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=r;c.font=`700 ${o.tel?34:46}px "Courier Prime",monospace`;c.fillText(L.length,x,ust-(o.tel?16:19));c.fillStyle='#fbf3df';c.font=`600 ${o.tel?14.5:16}px Overpass,sans-serif`;c.fillText(t,x,ust)};
  yaz(o.sx,za,'damgasız','#f7b9a6');yaz(o.rx,zb,'sigortalı','#d5e4c9');
  if(kalan>0){const i=n,sol=damgasiz(i),hx=sol?o.sx:o.rx,L=sol?za:zb,hy2=o.py-L.length*o.ad;if(kalan>1&&f>0)kart(n+1,o.cx,o.cy,o.kw,0,true,false);
    const u=f<.12?0:(f-.12)/.88,e=u*u*(3-2*u),x=o.cx+(hx-o.cx)*e,y=o.cy+(hy2-o.cy)*e-Math.sin(e*Math.PI)*o.kh*.28,w=o.kw+(o.pw-o.kw)*e;const cs=cev;if(cs>0&&cs<1){c.save();c.translate(o.cx,0);c.scale(Math.max(.02,Math.abs(Math.cos(cs*Math.PI))),1);c.translate(-o.cx,0);kart(i,x,y,w,0,true,cs>.5);c.restore()}else kart(i,x,y,w,(sol?-1:1)*Math.sin(e*Math.PI)*.16,e<.75,cs>=1)}
  else{const k=kac();c.textAlign='center';c.fillStyle='#f7b9a6';c.font=`700 ${o.kh*.62}px "Courier Prime",monospace`;c.textBaseline='alphabetic';c.fillText(k,o.cx,o.cy+o.kh*.08);c.fillStyle='#fbf3df';c.font=`600 ${o.tel?16:18}px Overpass,sans-serif`;c.fillText('kart damgasız kaldı',o.cx,o.cy+o.kh*.34)}};
let oyn=null;
const levha=()=>{const t=Math.floor(q+1e-6),[z,s]=say2(q);$('#db').textContent=secili?H?.il[secili].n+' ve bölgesi':grup==='TT'?'Türkiye':GA[grup];const y=secili?`${bad(BOL[secili])}, ${yil}`:`100 çalışanın kartı, ${yil}`;if($('#ds').textContent!==y)$('#ds').textContent=y;$('#ayir').textContent=oyn?'Dur':t>=100?'Baştan':'Kartları ayır';$('#cevir').disabled=t>=100;$('#cevir').style.opacity=t>=100?.5:1;$('#cevir').textContent=cevrik?'Ön yüzü':'Kartı çevir';cv.setAttribute('aria-valuenow',t);cv.setAttribute('aria-valuetext',`${t} kart ayrıldı: ${z} damgasız, ${s} sigortalı`)};
const qKoy=v=>{const e=Math.floor(q);q=Math.max(0,Math.min(100,v));if(Math.floor(q)!==e&&cevrik){cevrik=false;cev=0}kir=true;levha()};
const dur=()=>{oyn=null;levha()},ayir=(a=0,ms=6000)=>{cevrik=false;cev=0;if(AZ){qKoy(100);return}oyn={a,t:performance.now(),ms:ms*(100-a)/100};levha()};
const cevir=()=>{if(q>=100)return;dur();qKoy(Math.round(q-.001<0?0:Math.floor(q+.001)));cevrik=!cevrik;if(AZ)cev=cevrik?1:0;if(cevrik){const i=Math.floor(q),A=damgasiz(i)?ARKA[(i*3)%ARKA.length]:ONARKA;$('#son').textContent=A[0]+'. '+A[1]}levha();kir=true};
$('#ayir').onclick=()=>oyn?dur():ayir(q>=100?0:q);$('#cevir').onclick=cevir;{const e=document.createElement('p');e.id='son';e.setAttribute('aria-live','polite');e.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';S.append(e)}
const dongu=t=>{requestAnimationFrame(dongu);if(!W)return boy();if(oyn){const u=Math.min(1,(t-oyn.t)/oyn.ms);const e=u*u*(3-2*u)*.6+u*.4;qKoy(oyn.a+(100-oyn.a)*e);if(u>=1)dur()}else if(yerles!=null){const h=yerles,d=h-q;if(Math.abs(d)<.02){yerles=null;qKoy(h)}else qKoy(q+d*.2)}const h=cevrik?1:0;if(cev!==h){cev=h>cev?Math.min(1,cev+.07):Math.max(0,cev-.07);kir=true}if(kir){kir=false;ciz()}};
let yerles=null;
{let tut=null;const n=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{tut={p:n(e),q,s:false,x:n(e)[0]};cv.setPointerCapture(e.pointerId);yerles=null;if(e.pointerType==='mouse'&&oyn)dur()});
 cv.addEventListener('pointermove',e=>{if(!tut)return;const p=n(e);if(!tut.s&&Math.abs(p[0]-tut.p[0])>5){tut.s=true;if(oyn)dur();tut.q=q;tut.top=0}if(tut.s){tut.top+=Math.abs(p[0]-tut.x);tut.x=p[0];const yon=tut.yon||(tut.yon=1);qKoy(tut.q+tut.top/(W<600?17:26)*yon)}}); // hangi yöne çekilirse çekilsin deste ilerler
 const bit=e=>{if(!tut)return;if(!tut.s&&e.type==='pointerup'){const o=olcu(),p=tut.p;if(oyn)dur();if(Math.abs(p[0]-o.cx)<o.kw/2&&Math.abs(p[1]-o.cy)<o.kh/2+20)cevir()}else if(tut.s)yerles=Math.min(100,Math.round(q+.25));tut=null};cv.addEventListener('pointerup',bit);cv.addEventListener('pointercancel',bit);
 cv.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10,Home:-100,End:100}[e.key];if(d){e.preventDefault();oyn=null;qKoy(Math.round(q)+d)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();cevir()}})}

// --- bilgi
const y1=x=>say(x,1);
const bilgi=()=>{const a=$('#a'),A=D.aile;if(!secili){const[t,s]=trk(grup),[kt,ks]=trk('2T'),[et,es]=trk('1T');a.innerHTML=`<h2>${grup==='TT'?'Türkiye':GA[grup]}</h2><p class="buyuk">${kac()}<small>/ 100 çalışan</small></p><p class="ne">${yil} yılında ${GA[grup]==='Herkes'?'çalışan':GA[grup].toLocaleLowerCase('tr')+' arasında'} ${bin(s)} kişi, yaptığı işten dolayı sosyal güvenliğe kayıtlı değildi.</p>
   <div class="ikili"><div><p class="buyuk">${yuz(ks/kt*100)}</p><p>kadın çalışanlarda sigortasızlık</p></div><div><p class="buyuk">${yuz(es/et*100)}</p><p>erkek çalışanlarda</p></div><div><p class="buyuk">${yuz(tr('T1'),0)}</p><p>tarımda</p></div><div><p class="buyuk">${yuz(tr('T2'),0)}</p><p>tarım dışında</p></div></div>
   <h3>Yıldan yıla, 100 çalışanda</h3>${cizgi(TY.map(y=>[y,tr(grup,y)]),{ad:GA[grup]+', 100 çalışanda sigortasız',yaz:v=>y1(v),h:140})}
   <h3>Ücretsiz aile işçileri</h3><p>2025’te 2 milyon ${A[2025].T-2000} bin kişi ailesinin işinde ücret almadan çalıştı. Üçte ikisi kadın: 1 milyon ${A[2025].K-1000} bin. Bu kadınların ${yuz(A[2025].KT/A[2025].K*100,0)} kadarı tarımda.</p>
   <p class="uyari">En yeni çeyrek: 2026’nın üçüncü çeyreğinde ${bin(D.son['2026-Q3'][1])} kişi, 100 çalışanda ${y1(D.son['2026-Q3'][1]/D.son['2026-Q3'][0]*100)}. Bölgeler için yayımlanan son yıl 2021.</p>`;return}
  const j=BOL[secili],b=B[j],v=bv(j,yil),u=D.ulke[yil-BY[0]],sr=B.filter(x=>x.v[yil-BY[0]]>v).length+1,f=b.v[SB]-b.v[0];
  a.innerHTML=`<div class="bas"><h2>${H.il[secili].n}</h2><button type="button" class="kapa" aria-label="Kapat">×</button></div>${b.il.length>1?`<p class="alt1">Bu veri il il yayımlanmıyor. Sayı, şu illerin birlikte oluşturduğu bölgenin: ${bad(j)}.</p>`:'<p class="alt1">Bu il, istatistikte tek başına bir bölge.</p>'}<p class="buyuk">${Math.round(v)}<small>/ 100 çalışan</small></p><p class="ne">${yil} yılında bölgede her 100 çalışandan ${Math.round(v)} kadarı sigortasızdı. Türkiye’de aynı yıl ${Math.round(u)}.</p>
  <p class="uyari">26 bölge içinde ${sr}. sırada (en yüksek orandan başlayarak). 2009’da ${y1(b.v[0])}, 2021’de ${y1(b.v[SB])}.</p>
  <h3>Bölgede, 100 çalışanda</h3>${cizgi(BY.map((y,i)=>[y,b.v[i]]),{ad:bad(j)+', 100 çalışanda sigortasız',yaz:x=>y1(x),h:150})}
  <h3>Türkiye’de, aynı yıllar</h3>${cizgi(BY.map((y,i)=>[y,D.ulke[i]]),{ad:'Türkiye, 100 çalışanda sigortasız',yaz:x=>y1(x),h:120,renk:'var(--ikincil)'})}<p class="kay">Bölgeler için kadın, erkek ve tarım ayrımı bulunamadı. Bu ayrımlar yalnız Türkiye geneli için.</p>`;
  $('.kapa',a).onclick=()=>sec(0)};
let Z=null;const zKur=()=>{Z?.dur();const L=secili?BY:TY;yil=Math.max(L[0],Math.min(L.at(-1),yil));if(secili&&!zKur.b)yil=2021;if(!secili&&zKur.b)yil=2025;zKur.b=!!secili;Z=zaman($('#z'),{bas:L[0],son:L.at(-1),deger:yil,hiz:800,isaret:[L[0],L.at(-1)],degis:v=>{yil=v;hk();H.kirlet();kir=true;levha();bilgi()}})};
const hk=()=>{$('#hk').innerHTML=`100 çalışanda sigortasız, <b>${hy()}</b>${yil>2021?' (bölgeler için son yıl)':''}`};
const sec=(k,kay=true)=>{secili=k;if(k){grup='TT';$$('#grup button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==='TT'))}zKur();hk();bilgi();H.kirlet();$('#a').scrollTop=0;history.replaceState(null,'',k?'#il='+k:location.pathname+location.search);qKoy(0);ayir(0,3800);if(kay&&innerWidth<861){const r=S.getBoundingClientRect();if(r.top<-60||r.top>innerHeight*.45)S.scrollIntoView({block:'start',behavior:AZ?'auto':'smooth'})}};

// --- harita
const BAS=[[14,'#f6ecd2'],[28,'#ecc99a'],[42,'#dd9569'],[56,'#bf5745'],[75,'#7f1d28']];
const renk=v=>{let i=0;while(i<BAS.length-2&&v>BAS[i+1][0])i++;const f=Math.max(0,Math.min(1,(v-BAS[i][0])/(BAS[i+1][0]-BAS[i][0]))),p=(s,j)=>parseInt(s.slice(1+j*2,3+j*2),16);return`rgb(${[0,1,2].map(j=>Math.round(p(BAS[i][1],j)+(p(BAS[i+1][1],j)-p(BAS[i][1],j))*f)).join()})`};
let KEN=null,BKEN=null;
const kenar=()=>{const M=new Map();for(const i of H.iller)for(const h of i.h)for(let n=0,m=h.length-2;n<h.length;m=n,n+=2){const a=h[m]+','+h[m+1],b=h[n]+','+h[n+1];if(a===b)continue;const k=a<b?a+'|'+b:b+'|'+a,e=M.get(k);if(e)e.b.add(BOL[i.k]),e.n++;else M.set(k,{b:new Set([BOL[i.k]]),n:1,q:[h[m],h[m+1],h[n],h[n+1]]})}
  KEN=new Path2D();BKEN=B.map(()=>new Path2D());for(const e of M.values()){if(e.n>1&&e.b.size===1)continue;for(const j of e.b){BKEN[j].moveTo(e.q[0],e.q[1]);BKEN[j].lineTo(e.q[2],e.q[3])}if(e.b.size>1){KEN.moveTo(e.q[0],e.q[1]);KEN.lineTo(e.q[2],e.q[3])}}};
H=await harita({el:$('#h'),ad:'Türkiye haritası: 26 bölgede sigortasız çalışanların payı',etiket:false,tekerlek:false,renk:{deniz:'#b9c2b4',komsu:'#cdd0bf',sinir:'#4a3a2a26',kabartma:.16,vurgu:'#0000'},pay:()=>({s:165,g:66,u:16,a:16}),
  ilRengi:i=>renk(bv(BOL[i.k],hy())),tikla:x=>sec(x?.il&&x.il!==secili?x.il:0),ipucu:x=>x?.il?`<b>${bad(BOL[x.il])}</b><span>${hy()}: 100 çalışanda ${y1(bv(BOL[x.il],hy()))}</span>`:'',
  ciz:(c,H)=>{if(!KEN)return;c.lineCap='round';c.strokeStyle='#4a3a2a99';c.lineWidth=1.2/H.g.s;c.stroke(KEN);const u=H.ustunde?.il;if(u){c.strokeStyle='#1d2b3a';c.lineWidth=1.8/H.g.s;c.stroke(BKEN[BOL[u]])}if(secili){c.strokeStyle='#1d2b3a';c.lineWidth=3.4/H.g.s;c.stroke(BKEN[BOL[secili]])}},
  enUst:(c,H)=>{H.ekranKur();c.textAlign='center';c.textBaseline='middle';const tel=H.W<600;B.forEach((b,j)=>{const O=b.il.map(k=>H.il[k].o),m=[O.reduce((s,o)=>s+o[0],0)/O.length,O.reduce((s,o)=>s+o[1],0)/O.length];let e=O[0],d=1e9;for(const o of O){const x=Math.hypot(o[0]-m[0],o[1]-m[1]);if(x<d){d=x;e=o}}const[x,y]=H.ekran(...e),v=bv(j,hy());c.font=`700 ${tel?14:19}px "Courier Prime",monospace`;c.fillStyle=v>45?'#fff5e2':'#1d2b3a';c.fillText(Math.round(v),x,y+1)})}});
kenar();
arama($('#ara'),{yer:'İlinizi yazın',ad:'İl ara',liste:()=>H.iller.slice().sort(siraIl).map(i=>({a:i.n,b:`bölgesi: ${Math.round(bv(BOL[i.k],2021))}`,v:i.k})),sec:k=>sec(k)});
secenek($('#grup'),v=>{grup=v;if(secili){secili=0;zKur();history.replaceState(null,'',location.pathname+location.search)}hk();H.kirlet();bilgi();qKoy(0);ayir(0,3800)});

// --- alt bölümler
$('#y').innerHTML=ARKA.map(a=>`<li><h3>${a[0]}</h3><p>${a[1]}</p><p class="kay"><a href="${a[3]}" target="_blank" rel="noopener">${a[2]}</a></p></li>`).join('');
$('#x').innerHTML=cubuklar(D.sektor.map(([a,v])=>({a:a.replace(/ faal\.$/,' faaliyetleri').replace('Sanayi','sanayi'),v:v[SB]})).sort((a,b)=>b.v-a.v),{en:100,yaz:v=>say(v,1)});
tablo($('#t'),{sutun:[{b:'Bölge',v:x=>x.ad},{b:'2009',v:x=>x.v[0],y:x=>y1(x.v[0]),sayi:1},{b:'2015',v:x=>x.v[6],y:x=>y1(x.v[6]),sayi:1},{b:'2021',v:x=>x.v[SB],y:x=>y1(x.v[SB]),sayi:1},{b:'2009’dan 2021’e',v:x=>x.v[SB]-x.v[0],y:x=>(x.v[SB]>x.v[0]?'+':'−')+y1(Math.abs(x.v[SB]-x.v[0]))+' puan',sayi:1}],veri:()=>B.map((b,j)=>({...b,ad:bad(j)})),sira:3,yon:-1,ilk:26,tikla:x=>{sec(x.il[0],false);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})}});
const SG='https://web.archive.org/web/20240720135919/http://eski.sgk.gov.tr/wps/portal/sgk/tr/calisan/kayitdisi_istihdam/kayitdisi_istihdam_oranlari',TU='https://veriportali.tuik.gov.tr/';
$('#n').innerHTML=notlar([{b:'Kime sigortasız deniyor?',m:'TÜİK, hanelere giderek çalışanlara yaptıkları işten dolayı sosyal güvenlik kurumuna kayıtlı olup olmadıklarını sorar. Kayıtlı değilim diyenler burada sayılır. Emekli olup kayıtsız çalışan da, eşinin sigortasından yararlanan da bu sayının içindedir.',u:[TU]},
 {b:'Hepsi bir patronun yanında çalışmıyor',m:'Kendi tarlasında çalışan çiftçi, kendi hesabına çalışan esnaf ve ücretsiz aile işçisi de sayının içinde. Kartın arkasındaki sözlerin çoğu, bir işverene bağlı çalışanlar içindir.',u:[TU]},
 {b:'Bölge verisi 2021’de bitiyor',m:'26 bölgenin oranlarını SGK, TÜİK verisinden derleyip sitesinde yayımlıyordu. Bulunabilen son yıl 2021. O sayfa kapandığı için arşivlenmiş kopyası kullanıldı ve iki ayrı tarihteki kopya karşılaştırıldı, bütün sayılar aynıydı.',u:[SG]},
 {b:'Türkiye sayıları iki ayrı dizi',m:'Bölge haritası SGK’nın yayımladığı yıllık oranları, Türkiye kartları TÜİK’in yenilenmiş çeyreklik dizisini kullanır. Yıllık sayı dört çeyreğin ortalamasıdır. TÜİK dizisi sonradan güncellendiği için 2014’te iki dizi arasında yarım puan fark var, 2021’de fark yok.',u:[TU,SG]},
 {b:'2014 ve 2021’de yöntem değişti',m:'Hanehalkı İşgücü Araştırması bu yıllarda yenilendi. Bölgelerde bir yıldan ötekine görülen küçük değişmeler örneklemden de gelebilir.',u:[TU]},
 {b:'Kartlar temsilîdir',m:'Kartların üzerinde gerçek bir kişi yok. Oran en yakın tam sayıya yuvarlandı, damgasız kartların desteye dağılımı rastgele.'}]);
$('#k').innerHTML=[['SGK, Kayıtdışı İstihdam Oranı (TÜİK Hanehalkı İşgücü Araştırması’ndan), bölge, cinsiyet ve iş kolu tabloları 2009-2021, arşivlenmiş sayfa',SG],['TÜİK, Hanehalkı İşgücü Araştırması, sosyal güvenlik kaydına ve işteki duruma göre istihdam, 2014-2026 çeyreklik',TU],['5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu',K5],['4447 sayılı İşsizlik Sigortası Kanunu',K4]].map(([a,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${a}</a></li>`).join('');
const adr=()=>{const m=location.hash.match(/il=(\d+)/);return m&&BOL[+m[1]]!=null?+m[1]:0};
Object.assign(H,{sec,kart:v=>{oyn=null;yerles=null;qKoy(v)},cevir,ayir,grupSec:v=>$(`#grup [data-v="${v}"]`).click(),yil:v=>Z.kur(v),durum:()=>({q,secili,grup,yil,damgasiz:say2(q)[0],hedef:kac()})});
boy();zKur();hk();levha();requestAnimationFrame(dongu);document.fonts?.load('700 20px "Courier Prime"').then(()=>{kir=true;H.kirlet()});$('.yuk')?.remove();
if(adr())sec(adr(),false);else{bilgi();ayir(0,7000)}addEventListener('hashchange',()=>{const k=adr();if(k!==secili)sec(k)});
