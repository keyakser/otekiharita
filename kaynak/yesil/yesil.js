import{$,$$,harita,al,say,yuz,kacis,arama,cubuklar,cizgi,tablo,notlar,secenek,zaman,AZ}from'../ortak/harita.js';
import{yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),Y=D.yil,SON=Y.length-1,[KX,KY,KW,KH]=D.kutu,HB=8;let kip='yer',don=SON,il=null;
const TUR=[{a:'Bina, yol, sanayi',c:'#cf1f17'},{a:'Baraj, göl, gölet',c:'#0b4fc4'},{a:'Maden, taş ocağı, çıplak toprak',c:'#1b1108'}];
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],ay=t=>AY[+t.slice(5,7)-1]+' '+t.slice(0,4);
const topla=(L,d=SON)=>{let t=0;for(let i=0;i<d;i++)t+=L[i];return t};
const kay=(k,d=SON)=>D.iller[k].t.reduce((a,L)=>a+topla(L,d),0),oran=(k,d=SON)=>kay(k,d)/D.iller[k].y*100,IK=Object.keys(D.iller).map(Number);
const TT=TUR.map((_,s)=>Array.from({length:SON},(_,i)=>IK.reduce((a,k)=>a+D.iller[k].t[s][i],0))),TOP=(d=SON)=>TT.reduce((a,L)=>a+topla(L,d),0),YES=IK.reduce((a,k)=>a+D.iller[k].y,0),ZES=IK.reduce((a,k)=>a+D.iller[k].z,0);
const km=v=>say(v,v&&v<10?1:0)+' km²',futbol=v=>say(Math.round(v/.00714/1000)*1000);
// il il: 1985 yeşilinin yüzdesi
const E1=[.25,.5,1,2,4],R1=['#eef0d8','#f6dcae','#f2b27c','#e57f55','#c93f30','#84130f'],kat=v=>{let i=0;while(i<E1.length&&v>=E1[i])i++;return i};
const zemin=new Image();zemin.src='zemin.webp';await zemin.decode().catch(()=>{});
// yakınlaşınca ilin ayrıntılı kaybı: her piksel tür*10+dönem
const AYR={};let ayrV=0;
const ayrinti=k=>{if(AYR[k])return AYR[k];const o=AYR[k]={hazir:false,v:-1};const g=new Image();g.onload=()=>{const w=g.naturalWidth,h=g.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(g,0,0);const q=x.getImageData(0,0,w,h);o.p=new Uint8Array(w*h);for(let i=0;i<w*h;i++)o.p[i]=q.data[i*4];o.c=c;o.x=x;o.q=q;o.hazir=true;H.kirlet()};g.src=`il/${k}.png`;return o};
const RG=TUR.map(t=>[1,3,5].map(i=>parseInt(t.c.slice(i,i+2),16)));
const boya=o=>{if(o.v===don)return;o.v=don;const d=o.q.data,p=o.p;for(let i=0;i<p.length;i++){const v=p[i],t=v/10|0,e=v%10,j=i*4;if(v&&e<=don){const r=RG[t-1];d[j]=r[0];d[j+1]=r[1];d[j+2]=r[2];d[j+3]=255}else d[j+3]=0}o.x.putImageData(o.q,0,0)};
const uzak=()=>H.g.s<3.2;
const H=await harita({el:$('#h'),ad:'Kaybolan yeşil haritası. İl seçmek için soldaki aramayı kullanabilirsiniz.',pay:()=>({s:26,g:60,u:30,a:110}),etiketEsik:innerWidth<861?40:52,ilCok:12,enCok:26,etiketSira:i=>innerWidth<861?0:kay(i.k),
  renk:{deniz:'#b7ced5',komsu:'#d9dfcf',kara:'#e6e6c8',sinir:'#17220f66',ilce:'#17220f2e',kabartma:.42,yazi:'#17220f',hale:'#f6f9efd8',vurgu:'#17220f'},
  ilRengi:i=>kip==='il'?R1[kat(oran(i.k,don))]:null,
  altCiz(c,H){if(kip==='il')return;c.save();const m=new Path2D();for(const i of H.iller)m.addPath(i.p);c.clip(m);if(kip==='yes')c.globalAlpha=.22;c.drawImage(zemin,KX,KY,KW,KH);c.restore()},
  ciz(c,H){H.dunyaKur();if(kip==='yes'){c.fillStyle='#0a6b2c';for(let i=0;i<D.yeseren.length;i+=3){const r=HB*.62*Math.max(1,Math.min(1.3,.95/H.g.s**.35))*Math.sqrt(D.yeseren[i+2]/100),x=KX+D.yeseren[i]*HB+HB/2,y=KY+D.yeseren[i+1]*HB+HB/2;c.globalAlpha=1;c.fillRect(x-r,y-r,r*2,r*2)}c.globalAlpha=1;return}
    if(kip!=='yer')return;
    if(uzak()){const h=D.hucre,b=Math.max(1,Math.min(1.3,.95/H.g.s**.35));for(let i=0;i<h.length;i+=5){if(h[i+3]>don)continue;const r=Math.max(.5/H.g.s,HB*.66*b*Math.sqrt(h[i+4]/100)),x=KX+h[i]*HB+HB/2,y=KY+h[i+1]*HB+HB/2;c.fillStyle=TUR[h[i+2]-1].c;c.fillRect(x-r,y-r,r*2,r*2)}}
    else{c.imageSmoothingEnabled=false;for(const i of H.iller){if(!H.gorunur(i.kutu))continue;const o=ayrinti(i.k);if(!o.hazir)continue;boya(o);const d=D.iller[i.k].d;c.drawImage(o.c,d[0],d[1],d[2],d[3])}c.imageSmoothingEnabled=true}
    if(il){const q=D.iller[il].k,b=10.7,[x,y]=H.ekran(q.x-b,q.y-b),[x2,y2]=H.ekran(q.x+b,q.y+b);H.ekranKur();if(x2-x>16){c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(x,y,x2-x,y2-y);c.strokeStyle='#17220f';c.lineWidth=1.6;c.strokeRect(x,y,x2-x,y2-y)}}},
  ipucu:q=>q.il?`<b>${H.il[q.il].n}</b><span>${kip==='yes'?km(D.iller[q.il].z)+' yer yeşerdi':don?`${km(kay(q.il,don))} yeşil kayboldu, ${Y[don]} yılına kadar`:'1985: başlangıç'}</span>`:'',
  tikla:q=>{if(q?.il)ilAc(q.il);else ozet()}});
// önce ve sonra: sürüklenen perde
const kiyas=(k,b='')=>{const q=D.iller[k].k,ad=yer(k);return`<figure class="ks" style="--p:50%"><img src="kare/${k}b.jpg" loading="lazy" width="440" height="440" alt="${kacis(ad)}, ${ay(q.t[1])} uydu görüntüsü"><img class="ust" src="kare/${k}a.jpg" loading="lazy" width="440" height="440" alt="${kacis(ad)}, ${ay(q.t[0])} uydu görüntüsü"><i></i><b class="sol">${q.t[0].slice(0,4)}</b><b class="sag">${q.t[1].slice(0,4)}</b><input type="range" min="0" max="100" value="50" aria-label="${kacis(ad)}: soldaki eski, sağdaki yeni görüntü"></figure>`};
const perde=kok=>$$('.ks input',kok).forEach(r=>r.oninput=()=>r.parentElement.style.setProperty('--p',r.value+'%'));
const yer=k=>{const i=D.iller[k].k.ilce;return i==='merkez'?`${H.il[k].n} merkezi`:`${i}, ${H.il[k].n}`};
const olay=q=>q.b?`${q.b} Barajı’nın suyu altında kalan yer`:q.g===1?'Suyun altında kalan yer':q.g===0?'Yapılaşan yer':'Maden, ocak ya da çıplak toprağa dönen yer';
const turler=(f)=>cubuklar(TUR.map((t,s)=>({a:t.a,v:f(s),c:t.c})),{yaz:km});
const seri=f=>Y.map((y,i)=>[y,f(i)]);
const bagla=()=>{const x=$('#a .kapa');if(x)x.onclick=()=>{ozet();H.basa()};$$('#a .cubuk button').forEach(b=>b.onclick=()=>ilAc(+b.dataset.v,1));const g=$('#a .git');if(g)g.onclick=()=>{const q=D.iller[il].k;if(kip!=='yer')kipSec('yer');H.noktaGit(q.x,q.y,14);if(innerWidth<861)yukari()};perde($('#a'))};
function yaz(h,ust){const A=$('#a'),t=A.scrollTop;A.innerHTML=h;A.scrollTop=ust?0:t;bagla()}
const sirala=f=>IK.map(k=>({id:k,a:H.il[k].n,v:f(k)})).sort((a,b)=>b.v-a.v);
function ozet(e){il=null;H.secili=null;H.kirlet();history.replaceState(null,'',location.pathname+location.search);
  if(kip==='yes')return yaz(`<p class="buyuk">${say(ZES)} <small>km²</small></p><p>1985 ile 1990’da çıplak ya da seyrek otluyken 2015’ten beri her dönem yeşil görünen yer. Sulanan ovalar, dikilen ve kendiliğinden büyüyen ağaçlar.</p><p class="uyari">Bu, kaybın telafisi demek değil: Harran’da sulanan bir tarla, İstanbul’da giden ormanın yerini tutmaz.</p><h3>En çok yeşeren iller</h3>${cubuklar(sirala(k=>D.iller[k].z).slice(0,12).map(x=>({...x,c:'#0a6b2c'})),{tik:true,yaz:km})}`,e!==0);
  if(!don)return yaz(`<p class="buyuk">1985</p><p>Haritanın başlangıcı. O yıllarda yazın yeşil görünen yer ${say(Math.round(YES/1000)*1000)} km²: orman, çayır, bahçe ve ekili tarla. Koyu yeşil yerler en gür olanlar.</p><p class="uyari">Yılı ilerletin; o günden sonra kaybolan yerler tek tek belirir.</p>`,e!==0);
  yaz(`<p class="buyuk">${say(TOP(don))} <small>km²</small></p><p>En az bu kadar yeşil alan 1985 ile ${Y[don]} arasında yok oldu. Yerinde bugün bina, su ya da çıplak toprak var.${don===SON?` Yaklaşık ${futbol(TOP())} futbol sahası.`:''}</p><h3>Yeşilin yerine ne geldi?</h3>${turler(s=>topla(TT[s],don))}<h3>${kip==='il'?'Yeşilinin en büyük payını kaybeden iller':'En çok yeşil kaybeden iller'}</h3>${cubuklar(sirala(k=>kip==='il'?oran(k,don):kay(k,don)).slice(0,12),{tik:true,yaz:kip==='il'?v=>yuz(v):km})}`,e!==0)}
function ilAc(k,git,e){k=+k;il=k;H.secili=k;H.kirlet();history.replaceState(null,'','#il='+k);const r=D.iller[k],q=r.k,ad=H.il[k].n,v=kay(k,don||SON),s=sirala(kay).findIndex(x=>x.id===k)+1;
  yaz(`<div class="bas"><h2>${ad}</h2><button class="kapa" aria-label="Kapat">×</button></div><p class="buyuk">${say(v,v<10?1:0)} <small>km²</small></p><p>En az bu kadar yeşil alan 1985 ile ${Y[don||SON]} arasında kayboldu. 1985’te yeşil olan yerin ${yuz(oran(k,don||SON))} kadarı.${!don||don===SON?` 81 il içinde ${s}. sırada.`:''}</p>
  <h3>En çok değişen yer: ${kacis(q.ilce==='merkez'?'il merkezi':q.ilce)}</h3>${kiyas(k)}<p class="kap">${olay(q)}. Solda ${ay(q.t[0])}, sağda ${ay(q.t[1])}. Kare yaklaşık 10 kilometre. <button type="button" class="bag git">Haritada göster</button></p>
  <h3>Yerine ne geldi?</h3>${turler(s=>topla(r.t[s],don||SON))}<h3>Yıldan yıla kaybolan, km²</h3>${cizgi(seri(i=>Math.round(kay(k,i)*10)/10),{ad:'Kaybolan yeşil alan',yaz:x=>say(x,x&&x<10?1:0),h:150})}
  <dl class="kv"><dt>Ağaç örtüsü kaybı, 2001–2025</dt><dd>${km(r.a)}</dd><dt>Yeşeren yer</dt><dd>${km(r.z)}</dd></dl><p class="kay">Ağaç örtüsü kaybı ayrı bir ölçümdür (Maryland Üniversitesi): kesilen, yanan ve sonra yeniden büyüyen ormanı da sayar.</p>`,e!==0);if(git)H.ilGit(k)}
const tazele=()=>{H.kirlet();leg();if(il)ilAc(il,0,0);else ozet(0)};
const leg=()=>{$('#z').hidden=kip==='yes';$('#leg').innerHTML=kip==='il'?'<span>1985 yeşilinin kaybolan payı</span>'+R1.map((c,i)=>`<span><i style="background:${c}"></i>${i===0?yuz(E1[0],2)+' altı':i===E1.length?yuz(E1[i-1],0)+' ve üstü':yuz(E1[i-1],E1[i-1]<1?2:0)+' – '+say(E1[i],E1[i]<1?2:0)}</span>`).join(''):kip==='yes'?'<span><i style="background:#0a6b2c"></i>1985’te çıplaktı, şimdi yeşil</span>':TUR.map(t=>`<span><i style="background:${t.c}"></i>${t.a}</span>`).join('')};
const Z=zaman($('#z'),{bas:0,son:SON,deger:SON,hiz:620,yaz:v=>Y[v],isaret:innerWidth>700?[0,2,4,6,8]:[0,3,5,8],degis:v=>{don=v;tazele()}});
function kipSec(k){kip=k;if(k==='yes')Z.dur();$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));tazele()}
secenek($('#kip'),kipSec);
arama($('#ara'),{yer:'Şehir ara',ad:'Şehir ara',liste:()=>H.iller.map(i=>({a:i.n,b:km(kay(i.k)),v:i.k})),sec:v=>ilAc(v,1)});
// aynı yer, kırk yıl arayla
const SEC=[34,1,16,57,49,38,7,41,15,33,26,43];
$('#onAlt').textContent='Her karede ortadaki çizgiyi sürükleyin: solda 1980’lerin, sağda bugünün yazı. Bütün illerin karesi kendi kartında.';
$('#on').innerHTML=SEC.map(k=>`<div>${kiyas(k)}<p class="kap"><b>${kacis(yer(k))}</b>${olay(D.iller[k].k)}. <button type="button" class="bag" data-il="${k}">İli aç</button></p></div>`).join('');perde($('#on'));
$('#on').addEventListener('click',e=>{const b=e.target.closest('[data-il]');if(b){ilAc(b.dataset.il,1);yukari()}});
// dönem dönem
{const T=Array.from({length:SON},(_,i)=>TT.reduce((a,L)=>a+L[i],0)),en=Math.max(...T.map((v,i)=>v/(Y[i+1]-Y[i])));
 $('#neAlt').textContent=`Kaybolan yeşilin yüzde ${say(topla(TT[0])/TOP()*100)} kadarı yapılaşmaya, yüzde ${say(topla(TT[1])/TOP()*100)} kadarı suya, yüzde ${say(topla(TT[2])/TOP()*100)} kadarı maden, ocak ve çıplak toprağa gitti. Sütunlar her dönemde yılda ortalama kaç km² kaybolduğunu gösterir.`;
 $('#ne').innerHTML=`<div class="anah">${TUR.map(t=>`<span><i style="background:${t.c}"></i>${t.a}</span>`).join('')}</div><div class="yg">${T.map((v,i)=>{const n=Y[i+1]-Y[i];return`<div><b>${say(v/n)}</b><u role="img" aria-label="${Y[i]}–${Y[i+1]}: yılda ${say(v/n)} km²">${[2,1,0].map(s=>`<i style="height:${TT[s][i]/n/en*88}%;background:${TUR[s].c}" title="${TUR[s].a}: yılda ${say(TT[s][i]/n)} km²"></i>`).join('')}</u><small>${Y[i]}–${Y[i+1]}</small></div>`}).join('')}</div>`}
$('#yeAlt').textContent=`Uydu kaydında Türkiye’nin bütünü 1985’e göre daha yeşil. Kalıcı olarak yeşeren yer ${say(ZES)} km².`;
$('#ye').innerHTML=`<div class="iki"><div><h3>En çok yeşeren iller</h3>${cubuklar(sirala(k=>D.iller[k].z).slice(0,8).map(x=>({...x,c:'#0a6b2c'})),{yaz:km})}</div><div>${D.yeseren_not.map(p=>`<p style="margin-bottom:12px">${kacis(p)}</p>`).join('')}</div></div>`;
$('#tAlt').textContent='İl adına basınca haritada açılır. Kayıp 1985’ten 2026’ya; pay, 1985’te yeşil olan yerin yüzdesi.';
tablo($('#t'),{sutun:[{b:'İl',v:k=>H.il[k].n},{b:'Kayıp, km²',v:k=>kay(k),y:k=>say(kay(k),1),sayi:1},{b:'Payı',v:k=>oran(k),y:k=>yuz(oran(k)),sayi:1},...['Yapılaşma','Su','Maden, çıplak'].map((b,s)=>({b,v:k=>topla(D.iller[k].t[s]),y:k=>say(topla(D.iller[k].t[s]),1),sayi:1})),{b:'Yeşeren',v:k=>D.iller[k].z,y:k=>say(D.iller[k].z),sayi:1}],veri:()=>IK,sira:1,yon:-1,ilk:15,tikla:k=>{ilAc(k,1);yukari()}});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>: ${kacis(k[2])}</li>`).join('')+'<li>Kabartma: Mapzen/AWS Terrain Tiles. İl sınırları: geoBoundaries (CC BY 4.0).</li>';
$('.yuk')?.remove();leg();const m=/^#il=(\d+)/.exec(location.hash);ozet();if(m&&H.il[m[1]])ilAc(m[1],1);else if(!AZ)setTimeout(()=>{if(kip==='yer'&&!il&&don===SON&&!document.hidden)Z.oyna()},900);H.ilceYukle();
window.NH={ilAc,ozet,H,kip:kipSec,Z,D};
