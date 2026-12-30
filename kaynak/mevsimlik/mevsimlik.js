import{$,$$,al,say,yuz,cubuklar,cizgi,kacis,zaman,kaynakBagi,tablo}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json'),AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' '),YZ=i=>i?AY[i-1]:'Bütün yıl';
const T={pancar:{a:'Pancar ve ayçiçeği',c:'#9b2c5e'},sogan:{a:'Soğan ve patates',c:'#c08a1e'},sebze:{a:'Sebze',c:'#d2401c'},bakla:{a:'Bakliyat',c:'#77822a'},findik:{a:'Fındık',c:'#7d4a1c'},meyve:{a:'Kayısı ve kiraz',c:'#ee7f1a'},pamuk:{a:'Pamuk',c:'#5b7f9e'},uzum:{a:'Üzüm, incir, zeytin',c:'#6a3f93'},narenciye:{a:'Narenciye',c:'#f2a900'},cay:{a:'Çay',c:'#2d7f3e'},tarla:{a:'Ürünü yazılmamış',c:'#8b7f6c'}};
let ay=6,S=null;const AG=[];for(let i=0;i<D.ag.length;i+=2)AG.push([D.ag[i],D.ag[i+1]]);
const GID={},GEL={},ek=(o,a,b)=>(o[a]||=new Set()).add(b);for(const[a,b]of AG){ek(GID,a,b);ek(GEL,b,a)}for(const p of D.noktalar)for(const a of p.fr||[]){ek(GID,a,p.il);ek(GEL,p.il,a)}for(const b in D.ogr){ek(GID,63,+b);ek(GEL,+b,63)}
const TUM=new Set();for(const a in GID)for(const b of GID[a])TUM.add(a+'-'+b);
const uygun=p=>!ay||p.ay?.includes(ay);
const acik=()=>new Set((S?.G||[]).map(p=>p.il));
// Her ürünün kendi küçük resmi
const yaprak=(c,x,y,a,u,g)=>{c.beginPath();c.moveTo(x,y);const X=x+Math.cos(a)*u,Y=y+Math.sin(a)*u,n=[-Math.sin(a)*g,Math.cos(a)*g];c.quadraticCurveTo((x+X)/2+n[0],(y+Y)/2+n[1],X,Y);c.quadraticCurveTo((x+X)/2-n[0],(y+Y)/2-n[1],x,y);c.fill()};
const RES={
  pancar(c,r){c.fillStyle='#4f7d2c';for(const a of[-2.1,-1.57,-1.04])yaprak(c,0,-r*.3,a,r*1.05,r*.3);c.beginPath();c.moveTo(-r*.8,-r*.1);c.bezierCurveTo(-r*.8,r*.7,-r*.15,r*.7,0,r*1.2);c.bezierCurveTo(r*.15,r*.7,r*.8,r*.7,r*.8,-r*.1);c.bezierCurveTo(r*.6,-r*.55,-r*.6,-r*.55,-r*.8,-r*.1);return 1},
  sogan(c,r){c.beginPath();c.moveTo(0,-r*1.2);c.bezierCurveTo(r*.1,-r*.4,r,-r*.4,r*.95,r*.3);c.bezierCurveTo(r*.9,r*1.1,-r*.9,r*1.1,-r*.95,r*.3);c.bezierCurveTo(-r,-r*.4,-r*.1,-r*.4,0,-r*1.2);return c=>{c.beginPath();c.moveTo(0,-r*.8);c.quadraticCurveTo(r*.45,r*.2,0,r*.85);c.moveTo(0,-r*.8);c.quadraticCurveTo(-r*.45,r*.2,0,r*.85)}},
  sebze(c,r){c.beginPath();c.ellipse(0,r*.12,r,r*.86,0,0,7);return(c,k)=>{c.fillStyle='#3f7a2a';for(const a of[-2.6,-1.57,-.55])yaprak(c,0,-r*.62,a,r*.62,r*.2);c.beginPath()}},
  bakla(c,r){c.beginPath();c.moveTo(-r*1.1,r*.55);c.quadraticCurveTo(-r*.1,r*1.05,r*1.1,-r*.65);c.quadraticCurveTo(r*.1,-r*.85,-r*1.1,r*.55);return c=>{c.beginPath();for(const[x,y]of[[-.45,.32],[.02,.1],[.45,-.22]]){c.moveTo(r*x+r*.17,r*y);c.arc(r*x,r*y,r*.17,0,7)}}},
  findik(c,r){c.beginPath();c.moveTo(0,r*1.1);c.bezierCurveTo(-r*1.05,r*.6,-r*.95,-r*.3,-r*.72,-r*.35);c.lineTo(r*.72,-r*.35);c.bezierCurveTo(r*.95,-r*.3,r*1.05,r*.6,0,r*1.1);return c=>{c.fillStyle='#d9b37d';c.beginPath();c.ellipse(0,-r*.45,r*.85,r*.42,0,0,7);c.fill()}},
  meyve(c,r){c.beginPath();c.arc(0,r*.15,r*.95,0,7);return c=>{c.fillStyle='#4f7d2c';yaprak(c,0,-r*.75,-.5,r*.85,r*.25);c.beginPath();c.moveTo(0,-r*.75);c.quadraticCurveTo(-r*.5,r*.1,0,r*1.05)}},
  pamuk(c,r){c.beginPath();for(const[x,y]of[[-.45,-.1],[.45,-.1],[0,-.55],[0,.25]]){c.moveTo(r*x+r*.55,r*y);c.arc(r*x,r*y,r*.55,0,7)}return'pamuk'},
  uzum(c,r){c.beginPath();for(const[x,y]of[[-.6,-.35],[0,-.4],[.6,-.35],[-.3,.15],[.3,.15],[0,.68]]){c.moveTo(r*x+r*.36,r*y);c.arc(r*x,r*y,r*.36,0,7)}return c=>{c.beginPath();c.moveTo(0,-r*.7);c.lineTo(r*.15,-r*1.25)}},
  narenciye(c,r){c.beginPath();c.arc(0,0,r,0,7);return c=>{c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;c.moveTo(0,0);c.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72)}}},
  cay(c,r){c.fillStyle=T.cay.c;for(const a of[-2.35,-1.57,-.8])yaprak(c,0,r*.8,a,r*1.8,r*.55);c.beginPath();c.moveTo(0,r*.6);c.lineTo(0,r*1.2);return 1},
  tarla(c,r){c.beginPath();c.moveTo(-r*.95,-r*.2);c.lineTo(-r*.1,-r*.75);c.lineTo(r*.12,-r*.35);c.lineTo(-r*.6,r*.35);c.closePath();return c=>{c.beginPath();c.moveTo(-r*.05,-r*.55);c.lineTo(r*.9,r*1.05)}}};
const simge=(c,x,y,r,p)=>{c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';
  c.beginPath();c.arc(0,0,r*1.42,0,7);c.fillStyle='#fffaf1e6';c.fill();
  const f=RES[p.g](c,r);if(f==='pamuk'){c.fillStyle='#fff';c.fill();c.lineWidth=1.1;c.strokeStyle='#4b6c88';c.stroke();c.beginPath();c.moveTo(-r*.7,r*.45);c.quadraticCurveTo(0,r*1.3,r*.7,r*.45);c.strokeStyle='#6b4a22';c.lineWidth=1.6;c.stroke()}
  else{if(p.g!=='cay'){c.fillStyle=T[p.g].c;c.fill()}c.lineWidth=1;c.strokeStyle='#3a220899';c.stroke();if(typeof f==='function'){f(c);c.lineWidth=p.g==='tarla'?1.8:1;c.strokeStyle=p.g==='tarla'?'#5d3a17':'#fffaf1cc';c.stroke()}}
  c.restore()};
const G1='#7a3b10',G2='#17707a';
const ok=(c,a,b,renk,kal,sol,bas)=>{const u=Math.hypot(b[0]-a[0],b[1]-a[1]);if(u<10)return;const n=[-(b[1]-a[1])/u,(b[0]-a[0])/u],g=-Math.min(90,u*.2),k=[(a[0]+b[0])/2+n[0]*g,(a[1]+b[1])/2+n[1]*g];
  c.globalAlpha=sol;c.strokeStyle=renk;c.lineWidth=kal;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...k,...b);c.stroke();if(!bas)return;const r=Math.atan2(b[1]-k[1],b[0]-k[0]),h=bas;c.globalAlpha=Math.min(1,sol*1.5);c.fillStyle=renk;c.beginPath();c.moveTo(...b);c.lineTo(b[0]-Math.cos(r-.4)*h,b[1]-Math.sin(r-.4)*h);c.lineTo(b[0]-Math.cos(r+.4)*h,b[1]-Math.sin(r+.4)*h);c.fill()};
const oklar=(c,H)=>{if(!S)return;H.ekranKur();const E=k=>H.ekran(...H.il[k].o),V=acik(),il=S.il,sec=S.sec;c.lineCap='round';
  if(sec){const L=sec.fr||[],b=H.ekran(sec.x0,sec.y0);for(const k of L)ok(c,E(k),b,T[sec.g].c,2.6,.85,12);c.globalAlpha=1;return}
  const uy=b=>!ay&&!S.grup||V.has(b);
  for(const[a,b]of AG){if(!uy(b)||il&&a!==il&&b!==il)continue;const gi=a===il;il?ok(c,E(a),E(b),gi?G1:G2,1.5,.62,8):ok(c,E(a),E(b),G1,.9,ay?.3:.17,ay?5:0)}
  const P={};for(const p of S.G)for(const a of p.fr||[]){if(il&&a!==il&&p.il!==il)continue;const q=P[a+'-'+p.il]||=({a,b:p.il,n:0,r:{}});q.n++;q.r[p.g]=(q.r[p.g]||0)+1}
  for(const q of Object.values(P)){const g=Object.entries(q.r).sort((x,y)=>(x[0]==='tarla')-(y[0]==='tarla')||y[1]-x[1])[0][0];ok(c,E(q.a),E(q.b),il?q.a===il?G1:G2:T[g].c,1.7+Math.min(2.2,q.n*.3),il?.9:.72,10)}
  c.globalAlpha=1};
const chip=(L,H,r)=>`<p class="iller">${[...L].sort((a,b)=>H.il[a].n.localeCompare(H.il[b].n,'tr')).map(k=>`<button type="button" data-k="${k}" style="--r:${r}">${H.il[k].n}</button>`).join('')}</p>`;
const aylar=k=>{const M=AY.map(()=>new Set());for(const p of D.noktalar)if(p.il===k&&p.g!=='tarla')for(const m of p.ay||[])M[m-1].add(p.g);return M};
const kutu=s=>`<i>${[...s].map(g=>`<u style="background:${T[g].c}" title="${T[g].a}"></u>`).join('')}</i>`;
const seri=k=>{const M=aylar(k);return M.some(s=>s.size)?`<h3>İş olan aylar</h3><div class="ayser">${M.map(kutu).join('')}${AY.map(a=>`<span>${a[0]}</span>`).join('')}</div>`:''};
const ozet=(L,Q)=>{S=Q;const H=Q.H;if(ay||Q.grup){const V=new Set(L.map(p=>p.il)),n=ay||Q.grup?AG.filter(([,b])=>V.has(b)).length:457,s={};for(const p of L)s[p.g]=(s[p.g]||0)+1;
    return`<p class="buyuk">${Q.grup&&!ay?T[Q.grup].a:YZ(ay)}</p>${L.length?`<p>${Q.grup&&ay?T[Q.grup].a+' için ':''}${say(V.size)} ilde iş var.</p>${Q.grup?'':`<h3>Kaç yerde, hangi iş?</h3>${cubuklar(Object.entries(s).filter(([g])=>g!=='tarla').sort((a,b)=>b[1]-a[1]).map(([g,v])=>({a:T[g].a,v,c:T[g].c})))}`}<h3>Yerler</h3>${Q.liste(L.filter(p=>p.fr?.length).concat(L.filter(p=>!p.fr?.length)),12)}`:'<p>Kaynaklarda bu ay için iş yazmıyor.</p>'}`}
  const sir=o=>Object.entries(o).map(([k,v])=>({id:k,a:H.il[k].n,v:v.size})).sort((a,b)=>b.v-a.v).slice(0,8);
  return`<p class="buyuk">${say(TUM.size)}</p><p>yol. Her biri işçilerin bir ilden öbürüne gittiğini gösteriyor.</p><h3>En çok ile işçi gönderenler</h3>${cubuklar(sir(GID),{tik:true})}<h3>En çok ilden işçi alanlar</h3>${cubuklar(sir(GEL),{tik:true})}`};
const ilKart=(k,L,Q)=>{const H=Q.H,g=GID[k],e=GEL[k],w=D.ucretIl[k]?.['2025'],o=D.ogr[k];
  return`${kv([['Gelen işçi, 2010',D.isci[k]&&say(D.isci[k])],['Şanlıurfa’dan gelen öğrenci, 2020',o&&say(o)],['Günlük ücret, 2025',w&&[w.k&&`kadın ${say(w.k)} TL`,w.e&&`erkek ${say(w.e)} TL`].filter(Boolean).join(', ')]])}${seri(k)}${g?`<h3 style="color:${G1}">Buradan ${say(g.size)} ile gidiliyor</h3>${chip(g,H,G1)}`:''}${e?`<h3 style="color:${G2}">Buraya ${say(e.size)} ilden geliniyor</h3>${chip(e,H,G2)}`:''}${g||e?'':'<p>Kaynaklarda bu ile giden ya da bu ilden çıkan bir yol yok.</p>'}${ay&&(g||e)?`<p class="alt1" style="font-size:15px">Haritada yalnız ${YZ(ay).toLocaleLowerCase('tr')} ayında işi olan yollar yanıyor.</p>`:''}${kaynakBagi([...D.agU,...(o?D.ogrU:[]),...(D.isci[k]?D.isciU:[])])}`};
const kart=(p,Q)=>`${kv([['Ay',p.ays||'Kaynakta yazmıyor'],['Ürün',p.ur],['Nereden',p.ner],['Kaç kişi',p.kisi],['Bilginin yılı',p.yil]])}<p class="metin">${kacis(p.metin)}</p>${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}`;
const K1='#fcedd3',K2='#f3c67c';
S=await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy:()=>innerWidth<700?5:6.2,yay:19,adEsik:4.6,adet:'kayıt',yer:'İl, ilçe ya da ürün ara',ozet,kart,ilKart,suz:uygun,
  acarken:p=>{if(ay&&!p.ay?.includes(ay)){ay=p.ay?p.ay[0]:0;Z?.kur(ay)}},
  bagla:()=>$$('#a [data-k]').forEach(b=>b.onclick=()=>S.ilAc(+b.dataset.k,0)),
  ipucu:(q,H)=>q.il?`<b>${H.il[q.il].n}</b><span>${GID[q.il]?`${GID[q.il].size} ile gidiyor`:''}${GID[q.il]&&GEL[q.il]?', ':''}${GEL[q.il]?`${GEL[q.il].size} ilden geliyor`:''}${GID[q.il]||GEL[q.il]?'':'Kayıt yok'}</span>`:'',
  harita:{ad:'Mevsimlik tarım işçilerinin illerden illere yolu. İl seçmek için soldaki aramayı kullanabilirsiniz.',ciz:oklar,renk:{deniz:'#dbe6e4',komsu:'#efe6d6',kara:K1,sinir:'#7a3b1059',ilce:'#7a3b1018',kabartma:.35,yazi:'#3a2208',hale:'#fffaf1e6',vurgu:'#3a2208'},
    ilRengi:i=>{if(!S)return K1;if(S.il){if(+i.k===S.il)return'#f0b45e';const V=acik(),uy=b=>!ay&&!S.grup||V.has(b);return GID[S.il]?.has(+i.k)&&uy(+i.k)?K2:GEL[S.il]?.has(+i.k)&&uy(S.il)?'#bfdcd9':K1}return acik().has(+i.k)?K2:K1}},
  tablo:()=>({sutun:[{b:'Kayıt',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Yer',v:p=>p.alt,y:p=>kacis(p.alt)},{b:'Ay',v:p=>p.ay?.[0]??null,y:p=>p.ays||'–'},{b:'Ürün',v:p=>p.ur,y:p=>kacis(p.ur)},{b:'Nereden',v:p=>p.ner||'',y:p=>{const L=(p.ner||'–').replace(/ %[\d,]+(?=,|$)/g,'').split(', ');return kacis(L.length>4?L.slice(0,3).join(', ')+` ve ${L.length-3} il daha`:L.join(', '))}},{b:'Yıl',v:p=>p.yil,y:p=>p.yil}],sira:4,yon:1,ilk:14})});
var Z=zaman($('#z'),{bas:0,son:12,deger:ay,hiz:1400,yaz:YZ,isaret:innerWidth>700?[0,3,6,9,12]:[0,6,12],degis:m=>{ay=m;yenile()}});
$('#z input').setAttribute('aria-label','Ay');$('#z .isr i').textContent='Yıl';
// Yolu olan kayda gidince geldiği iller de ekranda kalsın
{const H=S.H,eski=H.noktaGit;H.noktaGit=(x,y,s)=>{const p=S.sec;if(!p?.fr?.length)return eski(x,y,s);const X=[p.x0],Y=[p.y0];for(const k of p.fr){X.push(H.il[k].o[0]);Y.push(H.il[k].o[1])}const e=(Math.max(...X)-Math.min(...X))*.12+40;H.git([Math.min(...X)-e,Math.min(...Y)-e,Math.max(...X)+e,Math.max(...Y)+e],3.6)};if(S.sec)H.noktaGit(S.sec.x0,S.sec.y0,3.6)}
function yenile(){if(!S)return;if(S.sec&&uygun(S.sec)){S.hazirla();S.H.kirlet()}else if(S.il)S.ilAc(S.il);else S.ozet()}
$('#leg').innerHTML=`<span><svg width="34" height="12" aria-hidden="true"><path d="M1 9Q15 0 27 6" fill="none" stroke="${T.sebze.c}" stroke-width="3"/><path d="M34 9L24 10L27 2Z" fill="${T.sebze.c}"/></svg>Araştırma ve haberlerdeki yol</span><span><svg width="34" height="12" aria-hidden="true"><path d="M1 9Q16 0 33 7" fill="none" stroke="${G1}" stroke-width="1.2" opacity=".6"/></svg>2012–2013 bağlantısı</span>`;
// Takvim
{const L=[...new Set(D.noktalar.map(p=>p.il))].map(k=>({k,n:S.H.il[k].n,M:aylar(k)})).filter(x=>x.M.some(s=>s.size)).map(x=>({...x,b:x.M.findIndex(s=>s.size),t:x.M.filter(s=>s.size).length})).sort((a,b)=>a.b-b.b||b.t-a.t||a.n.localeCompare(b.n,'tr'));
  $('#tkAlt').textContent=`İşçi alan ${L.length} il. İl adına basınca haritada açılır. Kaynak çoğu il için tek bir dönem veriyor; renk o ilin başlıca ürününü gösterir. Boş kutu, o ay için iş yazmadığı anlamına gelir.`;
  $('#tk').innerHTML=`<p class="renkler">${Object.entries(T).filter(([g])=>g!=='tarla'&&D.noktalar.some(p=>p.g===g&&p.ay)).map(([,t])=>`<span><i style="background:${t.c}"></i>${t.a}</span>`).join('')}</p><div class="tak"><b></b><p class="bs" aria-hidden="true">${AY.map(a=>`<span>${innerWidth<700?a[0]:a}</span>`).join('')}</p>${L.map(x=>`<button type="button" data-k="${x.k}">${x.n}</button><p role="img" aria-label="${x.n}: ${x.M.map((s,i)=>s.size?AY[i]:0).filter(Boolean).join(', ')}">${x.M.map(kutu).join('')}</p>`).join('')}</div>`;
  $('#tk').onclick=e=>{const b=e.target.closest('[data-k]');if(b){Z.kur(0);S.ilAc(+b.dataset.k,1);scrollTo({top:0,behavior:'smooth'})}}}
// Yevmiye
{const W=Object.fromEntries(D.ucret.map(w=>[w[0],w])),s=W[2025],il=Object.entries(D.ucretIl).map(([k,v])=>({k,n:S.H.il[k].n,...v['2025']}));
  $('#ucAlt').textContent=`Mevsimlik tarım işçisinin günlük ücreti 2025’te ortalama ${say(Math.round(s[3]))} liraydı. Erkek ${say(Math.round(s[2]))}, kadın ${say(Math.round(s[1]))} lira aldı.`;
  $('#uc').innerHTML=`<div class="uc"><div><h3>Yıllar</h3><div id="uy"></div><p class="alt1" style="font-size:15px">2004–2012, 2014 ve 2015 için kaynakta sayı bulamadık. Fiyat artışı düşülmedi.</p>${kaynakBagi(D.ucretU)}</div><div><h3>İller, 2025</h3><div id="ui"></div><p class="alt1" style="font-size:15px">TÜİK yalnız bu 35 il için sayı veriyor.</p></div></div>`;
  tablo($('#uy'),{sutun:[{b:'Yıl',v:w=>w[0],sayi:1},{b:'Kadın',v:w=>w[1],y:w=>say(Math.round(w[1]))+' TL',sayi:1},{b:'Erkek',v:w=>w[2],y:w=>say(Math.round(w[2]))+' TL',sayi:1},{b:'Erkek 100 alırken kadın',v:w=>w[1]/w[2],y:w=>say(Math.round(w[1]/w[2]*100)),sayi:1}],veri:()=>D.ucret,sira:0,yon:-1,ilk:12});
  tablo($('#ui'),{sutun:[{b:'İl',v:w=>w.n},{b:'Kadın',v:w=>w.k??null,y:w=>w.k?say(w.k)+' TL':'–',sayi:1},{b:'Erkek',v:w=>w.e??null,y:w=>w.e?say(w.e)+' TL':'–',sayi:1}],veri:()=>il,sira:2,yon:-1,ilk:12})}
// Ölümler
{const O=D.olum,t=O.reduce((a,o)=>a+o[1],0);$('#olAlt').textContent=`İSİG Meclisi 2011’den Kasım 2026’ya kadar tarım ve orman işlerinde en az ${say(t)} ölüm saydı. Bu sayıda çiftçiler, orman işçileri ve yerleşik işçiler de var; mevsimlik işçiler ayrı sayılmıyor.`;
  $('#ol').innerHTML=`<div class="uc"><div><h3>Tarım ve ormanda bir yılda ölenler</h3>${cizgi(O.map(o=>[o[0],o[1]]),{w:560,h:250,ad:'Tarım ve orman işlerinde ölümler'})}<p class="alt1" style="font-size:15px">2026 sayısı ilk 11 ay. 2011 sayısı sonraki yıllarla karşılaştırılamaz.</p>${kaynakBagi(D.olumU)}</div><div><h3>Yolda ölenler, dört kaza</h3><ul class="kaza">${D.kaza.map(k=>`<li><b>${kacis(k[1])}, ${k[0]}: ${k[3]} ölü</b>${kacis(k[2])}${kaynakBagi(k[4])}</li>`).join('')}</ul></div></div>`}
$('#tAlt').textContent=`${say(D.noktalar.length)} kayıt. Ada basınca haritada açılır.`;
