import{$,al,say,yuz,cubuklar,kacis,kaynakBagi}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),N=D.noktalar;let top='';
const T={a:{a:'İbadete açık',c:'#f2c14e'},c:{a:'Cami oldu',c:'#4fc794'},m:{a:'Müze, kültür yeri',c:'#6fc7ee'},k:{a:'Kapalı, başka işte',c:'#f08a4b'},d:{a:'Yerinde duruyor',c:'#e6e1d2'},y:{a:'Yıkıntı',c:'#c79be0'},x:{a:'Yıkılmış',c:'#ff8b8b'},yok:{a:'Bilinmiyor',c:'#8fa3c9'}};
const DD={v:'Vikiveri kaydı',o:'OpenStreetMap kaydı',a:'Yapının adı'};
for(const p of N)p.u=[p.v,p.q&&'https://www.wikidata.org/wiki/'+p.q,p.o&&'https://www.openstreetmap.org/'+p.o].filter(Boolean);
const ilkH=s=>s[0].toLocaleUpperCase('tr')+s.slice(1),turT=p=>(p.t?D.top[p.t]+' · ':'')+ilkH(p.tur);
for(const p of N)p.alt2=turT(p);
// kemerli pencere: ayaktaki yapı dolu, yıkıntı kırık, yıkılmış yalnız çizgi. Sinagog altı köşeli yıldız.
const kemer=(c,x,y,r)=>{const w=r*.72;c.beginPath();c.moveTo(x-w,y+r);c.lineTo(x-w,y-r*.2);c.arc(x,y-r*.2,w,Math.PI,0);c.lineTo(x+w,y+r);c.closePath()};
const yildiz=(c,x,y,r)=>{c.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2,q=i%2?r*.62:r*1.12;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
const kirik=(c,x,y,r)=>{const w=r*.72;c.beginPath();c.moveTo(x-w,y+r);c.lineTo(x-w,y-r*.2);c.arc(x,y-r*.2,w,Math.PI,Math.PI*1.55);c.lineTo(x-w*.15,y-r*.1);c.lineTo(x+w*.35,y+r*.15);c.lineTo(x+w,y+r*.45);c.lineTo(x+w,y+r);c.closePath()};
const simge=(c,x,y,r,p,sec)=>{const k=T[p.g].c,ç=p.tur==='sinagog'?yildiz:p.g==='y'?kirik:kemer;ç(c,x,y,r);if(p.g==='x'&&r>2.6){c.fillStyle='#14274d';c.fill();c.lineWidth=Math.max(1.2,r*.24);c.strokeStyle=k;c.stroke();return}
  c.fillStyle=k;c.fill();if(r>3.4||sec){c.lineWidth=1.1;c.strokeStyle='#0e1e3c';c.stroke()}
  if(r>9&&p.tur!=='sinagog'&&p.g!=='y'){c.beginPath();c.moveTo(x,y-r*.92);c.lineTo(x,y+r);c.moveTo(x-r*.72,y+r*.15);c.lineTo(x+r*.72,y+r*.15);c.stroke()}};
const boy=p=>p.metin?7.4:p.g==='yok'?3.8:p.g==='d'?4.4:5.4;
const say1=(L,f)=>{const o={};for(const p of L){const k=f(p);o[k]=(o[k]||0)+1}return o};
const durumlar=L=>{const o=say1(L,p=>p.g);return cubuklar(Object.keys(T).filter(g=>o[g]).map(g=>({a:T[g].a,v:o[g],c:T[g].c})))};
const ozet=(G,S)=>{const g=S.grup,il=Object.entries(S.SAY).map(([k,v])=>({id:k,a:S.H.il[k].n,v})).sort((a,b)=>b.v-a.v),M=G.filter(p=>p.metin).sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
  return`<p class="buyuk">${say(G.length)}</p><p>${top?D.top[top].toLocaleLowerCase('tr').replace(/^./,c=>c.toLocaleUpperCase('tr'))+' yapısı':'kilise, manastır, şapel ve sinagog'}${g?`, bugün: ${T[g].a.toLocaleLowerCase('tr')}`:''}. ${M.length?`${say(M.length)} yapının öyküsü yazılı; haritada onlar daha büyük.`:''}</p>${g?'':`<h3>Bugünkü durumları</h3>${durumlar(G)}`}${il.length?`<h3>En çok kayıt olan iller</h3>${cubuklar(il.slice(0,8),{tik:true})}`:''}${M.length?`<h3>Öyküsü yazılı yapılar</h3>${S.liste(M,10)}`:''}`};
const kart=p=>`${p.metin?`<p class="metin">${kacis(p.metin)}</p>`:''}${kv([['Tür',ilkH(p.tur)],['Topluluk',p.t?D.top[p.t]:'Yazılmamış'],['Yapım',p.yil],['Öteki adları',p.dg],['Durumun kaynağı',p.dd?DD[p.dd]:null]])}${p.oi?'<p class="alt1">OpenStreetMap’te ibadet yeri olarak işaretli; bugün ayin yapılıp yapılmadığını doğrulayamadık.</p>':''}${p.g==='d'?'<p class="alt1">Kayıt yapının kendisinin ya da kalıntısının yerinde olduğunu söylüyor; bugün ne işe yaradığını yazmıyor.</p>':p.g==='yok'?'<p class="alt1">Okuduğumuz kaynaklarda bugünkü durumu yazmıyor.</p>':''}`;
const E1=[1,10,25,50,80],R1=['#26437a','#2e4f8c','#385c9e','#4269af','#4e77bf'];
const S=await noktaHaritasi({D,noktalar:N,grup:T,simge,boy,yay:0,adEsik:7,adet:'yapı',yer:'Kilise, manastır, ilçe ya da il ara',ozet,kart,suz:p=>!top||p.t===top,
  ilKart:(k,L)=>L.length?`<p class="buyuk">${say(L.length)}</p><p>kayıtlı yapı.</p>${durumlar(L)}${saha(k)}`:saha(k),
  harita:{ad:'Kiliseler, manastırlar ve sinagoglar haritası. Yapı seçmek için soldaki aramayı kullanabilirsiniz.',ilCok:9,renk:{deniz:'#0e1e3c',komsu:'#16294e',kara:'#203b6d',sinir:'#8ea6d455',ilce:'#8ea6d422',kabartma:.4,yazi:'#f4f0e4',hale:'#0f2145e6',vurgu:'#ffffff'},ilRengi:(i,H,SAY)=>{const v=SAY[i.k];return v?R1[E1.filter(e=>v>=e).length-1]:null},etiketSira:i=>N.reduce((a,p)=>a+(p.il===i.k),0)},
  tablo:H=>({sutun:[{b:'Yapı',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'İl',v:p=>H.il[p.il].n},{b:'Topluluk',v:p=>p.t?D.top[p.t]:'',y:p=>p.t?D.top[p.t]:'–'},{b:'Yapım',v:p=>p.ys??null,y:p=>kacis(p.yil||'–')},{b:'Bugün',v:p=>p.g==='yok'?'':T[p.g].a,y:p=>p.g==='yok'?'–':T[p.g].a}],sira:3,yon:1,ilk:15})});
function saha(k){const s=D.saha.find(s=>s.il===+k);return s?`<h3>Sahada aranınca</h3><p>${kacis(s.metin)}</p>${kaynakBagi(s.u)}`:''}
const TS=Object.keys(D.top).map(t=>[t,N.filter(p=>p.t===t).length]).sort((a,b)=>b[1]-a[1]);
$('#top').innerHTML='<option value="">Bütün topluluklar</option>'+TS.map(([t,n])=>`<option value="${t}">${D.top[t]} (${say(n)})</option>`).join('');$('#top').onchange=e=>{top=e.target.value;S.ozet()};
$('#leg').innerHTML='<span>Büyük işaret: öyküsü yazılı</span><span>Kemer: kilise, manastır, şapel</span><span>Yıldız: sinagog</span><span>İl rengi: kayıtlı yapı sayısı</span>';
{const o=say1(N,p=>p.g),bil=N.length-(o.yok||0);$('#duAlt').textContent=`${say(N.length)} yapının ${say(o.a)} tanesi ibadete açık görünüyor, ${say(o.c)} tanesi cami. ${say(o.x)} yapı yıkılmış, ${say(o.y)} yapı yıkıntı. Her satır bir topluluk, her renk bir durum.`;
  const sat=(ad,L)=>{const s=say1(L,p=>p.g);return`<div><b>${ad}</b><p role="img" aria-label="${Object.keys(T).filter(g=>s[g]).map(g=>T[g].a+' '+s[g]).join(', ')}">${Object.keys(T).filter(g=>s[g]).map(g=>`<i style="flex:${s[g]};background:${T[g].c}" title="${T[g].a}: ${s[g]}"></i>`).join('')}</p><span>${say(L.length)}</span></div>`};
  $('#du').innerHTML=`<ul class="anah">${Object.values(T).map(t=>`<li><i style="background:${t.c}"></i>${t.a}</li>`).join('')}</ul><div class="yigin">${TS.map(([t])=>sat(D.top[t],N.filter(p=>p.t===t))).join('')}${sat('Topluluğu yazılmamış',N.filter(p=>!p.t))}</div>`}
$('#saAlt').textContent='Hrant Dink Vakfı eski kaynaklarda geçen Ermeni, Rum ve Yahudi yapılarını yerinde aradı. Kilise ve manastırların yanında okul ve mezarlıklar da sayıldı. Dolu pencere bulunan, boş pencere izi bulunamayan yapı.';
$('#sa').innerHTML=`<div class="saha">${D.saha.map(s=>`<div><h3>${s.ad}${s.yil?`, ${s.yil}`:''}</h3>${s.bulunan?`<p>${say(s.toplam)} yapının <b>${say(s.bulunan)}</b> tanesi bulundu</p><div class="kare" role="img" aria-label="${s.bulunan} bulunan, ${s.bulunmayan} bulunamayan yapı">${'<i></i>'.repeat(s.bulunan)}${'<i class="g"></i>'.repeat(s.gidilmeyen||0)}${'<i class="y"></i>'.repeat(s.bulunmayan)}</div>`:`<p><b>${say(s.toplam)}</b> yapı listelendi</p>`}<p>${kacis(s.metin)}</p>${s.gidilmeyen?`<p class="alt1">Soluk pencere: gidilemeyen ${s.gidilmeyen} yapı.</p>`:''}${s.not?`<p class="alt1">${kacis(s.not)}</p>`:''}${kaynakBagi(s.u)}</div>`).join('')}</div>`;
{const L=S.H.iller.map(i=>({id:i.k,a:i.n,v:N.filter(p=>p.il===i.k).length})).sort((a,b)=>b.v-a.v),b=L.filter(x=>!x.v);$('#ilAlt').textContent=`Sayılar gönüllülerin işlediği kayıtlar; gerçek yapı sayısı değil. ${b.length} ilde hiç kayıt yok: ${b.map(x=>x.a).join(', ')}.`;
  $('#il').innerHTML=`<div class="not"><div>${cubuklar(L.slice(0,14),{tik:true})}</div><div>${cubuklar(L.slice(14,28),{tik:true,en:L[0].v})}</div></div>`;$('#il').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.ilAc(+b.dataset.v,1);yukari()}}}
$('#tAlt').textContent=`${say(N.length)} yapı. Ada basınca haritada açılır.`;
