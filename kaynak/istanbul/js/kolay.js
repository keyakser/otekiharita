/* İlk kullanım ve paylaşım kolaylıkları: karşılama, semt ve mercek araması, unvan ve madalyalar, bağlantı ve görsel paylaşımı. */
'use strict';
Object.assign(TX,{
 linkOk:['Bağlantı kopyalandı','Link copied','Lînk hat kopîkirin'],
 dahaf:['Daha fazla','More','Zêdetir'],yardimB:['Yardım','Help','Alîkarî'],paylasB:['Paylaş','Share','Parve bike'],gorselB:['Haritayı görsel olarak indir','Download map image','Wêneyê nexşeyê daxe'],
 hosB:['İstanbul’a hoş geldin','Welcome to Istanbul','Bi xêr hatî Stembolê'],
 hosM:['Bir ilçeye tıkla, verileri açılsın. Soldaki simgeler haritanın gösterdiği veriyi değiştirir.','Click a district to open its data. The icons on the left change what the map shows.','Li navçeyekê bitikîne, daneyên wê vedibin. Îkonên li milê çepê daneyên nexşeyê diguherînin.'],
 hosMm:['Bir ilçeye dokun, verileri açılsın. Alttaki Mercekler düğmesi haritanın gösterdiği veriyi değiştirir.','Tap a district to open its data. The Lenses button below changes what the map shows.','Li navçeyekê bitikîne, daneyên wê vedibin. Bişkoka jêrîn daneyên nexşeyê diguherîne.'],
 hosS:['Bir soruyla başla','Start with a question','Bi pirsekê dest pê bike'],
 hosK:['Sürükle: gezdir. Tekerlek: yakınlaş. Sağ tuşla sürükle: döndür. / : ara.','Drag to move. Scroll to zoom. Right-drag to rotate. / to search.','Bikişîne: bigere. Teker: nêzîk bibe. Bişkoka rastê: bizivirîne. / : lê bigere.'],
 hosX:['Haritayı gez','Explore the map','Li nexşeyê bigere'],
 sonucYok:['Sonuç yok. İlçe, mahalle, semt ya da gösterge adı dene.','No results. Try a district, neighbourhood or indicator.','Encam tune. Navê navçe, tax an nîşanderekê binivîse.'],
 semt:['semt','area','herêm'],gost:['gösterge','indicator','nîşander'],
 oneC:['Öne çıkanlar','Highlights','Yên sereke'],hepG:['Bütün göstergeler','All indicators','Hemû nîşander'],
 yirmi:['Burada 20 kişi yaşasaydı','If 20 people lived here','Heke li vir 20 kes bijiyana'],yapilar:['Yapılar','Buildings','Avahî'],madalya:['Madalyalar','Medals','Medalya'],
});

/* ---- semtler: resmî mahalle adı olmayan, halkın kullandığı adlar ---- */
const SEMT=[['Moda','Caferağa','Kadıköy'],['Yeldeğirmeni','Rasimpaşa','Kadıköy'],['Haydarpaşa','Rasimpaşa','Kadıköy'],['Bağdat Caddesi','Caddebostan','Kadıköy'],['Nişantaşı','Teşvikiye','Şişli'],['Osmanbey','Halaskargazi','Şişli'],['Bomonti','Cumhuriyet','Şişli'],['Zincirlikuyu','Esentepe','Şişli'],['Taksim','Kocatepe','Beyoğlu'],['Tarlabaşı','Bülbül','Beyoğlu'],['Galata','Bereketzade','Beyoğlu'],['Karaköy','Kemankeş Karamustafapaşa','Beyoğlu'],['Çukurcuma','Firuzağa','Beyoğlu'],['Tophane','Kılıçali Paşa','Beyoğlu'],['Eminönü','Rüstempaşa','Fatih'],['Sirkeci','Hocapaşa','Fatih'],['Sultanahmet','Sultan Ahmet','Fatih'],['Kapalıçarşı','Beyazıt','Fatih'],['Laleli','Kemalpaşa','Fatih'],['Kumkapı','Katip Kasım','Fatih'],['Samatya','Koca Mustafapaşa','Fatih'],['Fener','Balat','Fatih'],['Florya','Şenlikköy','Bakırköy']];
function aramaKur(){const eskiAra=D.ara,m=D.mahalle,S=SEMT.map(([a,b,c])=>({a,i:m.ad.findIndex((x,k)=>x===b&&D.ilce.ad[m.ilce[k]]===c)})).filter(s=>s.i>=0);
  D.ara=q=>{const k=duz(q);if(k.length<2)return[];const R=eskiAra(q),kel=k.split(/\s+/);
    const se=S.filter(s=>duz(s.a).includes(k)).map(s=>({t:'m',i:s.i,ad:s.a,alt:T('semt')+', '+m.ad[s.i]+', '+D.ilce.ad[m.ilce[s.i]]}));
    const go=Object.values(M).map(o=>{const a=duz(lAd(o.id)),c=duz(lAc(o.id)||'');const y=kel.every(w=>a.includes(w))?(new RegExp('(^|[^a-z])'+kel[0].replace(/[^a-z0-9]/g,'')).test(a)?0:2):kel.every(w=>w.length>3&&c.includes(w))?3:9;return{t:'g',id:o.id,ad:lAd(o.id),alt:T('gost')+', '+T('g_'+o.g),y}}).filter(x=>x.y<9).sort((a,b)=>a.y-b.y).slice(0,5);
    const il=R.filter(r=>r.t==='i'),ot=R.filter(r=>r.t!=='i'),tam=ot.filter(r=>duz(r.ad).startsWith(k)),kal=ot.filter(r=>!tam.includes(r));
    return[...il,...se,...(go.some(g=>g.y===0)?[...go,...tam]:[...tam,...go]),...kal].slice(0,14)}}

/* ---- karşılama ---- */
const SORU=[['kira_aylik',['Kira nerede yüksek?','Where is rent highest?','Kirê li ku derê bilind e?']],['deprem',['Deprem en çok nereye zarar verir?','Where would a quake hit hardest?','Erdhej dê li ku derê herî zêde zirarê bide?']],['kazanan',['2024’te nerede kim kazandı?','Who won where in 2024?','Di 2024an de li ku derê kê qezenc kir?']],['yardim',['Sosyal yardım nerede yoğun?','Where is social aid highest?','Alîkariya civakî li ku derê zêde ye?']]];
function karsilamaCiz(){const e=$('#karsila');e.innerHTML=`<h2>${T('hosB')}</h2><p>${T(innerWidth<=700?'hosMm':'hosM')}</p><h3>${T('hosS')}</h3><div class="soru">${SORU.filter(s=>M[s[0]]).map(s=>`<button class="dgm" data-soru="${s[0]}">${mad(M[s[0]].g)}<span>${esc(s[1][LI[DIL]])}</span></button>`).join('')}</div>${innerWidth>700?`<p class="not">${T('hosK')}</p>`:''}<button class="dgm ana" data-karsilakapat>${T('hosX')}</button><button class="kap" data-karsilakapat aria-label="${T('kapat')}">×</button>`}
function karsilamaAc(v){const e=$('#karsila');if(v){karsilamaCiz();e.hidden=false;e.querySelector('.soru button')?.focus({preventScroll:true})}else{e.hidden=true;try{localStorage.setItem('tanisti','1')}catch(x){}}}

/* ---- unvan ve madalya: yalnız resmî ya da türetilmiş sayılardan; dil, memleket, din, oy ve yoksulluk göstergesi girmez ---- */
const UNV=[['ibb_kultur_varlik','Tarih hazinesi','Treasury of history','Xezîneya dîrokê'],['ibb_sanayi','Sanayi ocağı','Industrial forge','Navenda pîşesaziyê'],['agac','Orman beyliği','Forest realm','Welatê daristanê'],['uni','Kalem ehli','Seat of learning','Navenda xwendinê'],['geo_airbnb','Misafirhane','House of guests','Mala mêvanan'],['ibb_ray_istasyon','Ray kavşağı','Rail hub','Navenda trênê'],['ibb_durak_km2','Yol kavşağı','Crossroads','Xaçerê'],['ibb_sut','Süt diyarı','Dairy country','Welatê şîr'],['ibb_bal','Bal diyarı','Honey country','Welatê hingiv'],['cocuk','Çocuk şehri','City of children','Bajarê zarokan'],['yasli','Ulu çınar','Old plane tree','Çinara kal'],['degisimU','Büyüyen şehir','Boom town','Bajarê ku mezin dibe'],['yogunluk','Arı kovanı','The beehive','Kewara hingiv'],['konut','Yeni yuvalar','New homes','Malên nû'],['hane','Büyük sofra','The long table','Sifreya mezin'],['ibb_pazar','Pazar yeri','Market town','Bajarê bazarê'],['ibb_ismek','Zanaat ocağı','Guild of crafts','Mala hunerê'],['ibb_kutuphane','Kitap evi','House of books','Mala pirtûkan'],['ibb_park','Bahçe şehri','Garden city','Bajarê baxçeyan'],['ibb_eczane','Şifahane','House of healing','Mala şîfayê'],['yukselti','Tepeler','The heights','Gir û bilindahî'],['dogum','Beşik','The cradle','Dergûş'],['ibb_itfaiye','Ateş bekçisi','Fire watch','Nobedarê agir']];
let _unv=null;
function unvanlar(){if(_unv)return _unv;const A=[],R={};for(const[id,...ad]of UNV){const o=M[id];if(!o?.i)continue;const z=o.y?o.y[o.y.length-1]:zaman(o),v=Array.from({length:39},(_,i)=>o.i(i,z)),q=v.filter(x=>x!=null&&isFinite(x));if(q.length<30)continue;const S=v.map((x,i)=>[i,x]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);S.forEach(([i,x],k)=>{if(!(x>0))return;const sira=1+S.findIndex(s=>s[1]===x);A.push({i,id,ad,sira,n:S.length,v:x,o})});}
  const U=Array(39).fill(null),say={};for(const a of A.slice().sort((a,b)=>a.sira-b.sira||UNV.findIndex(u=>u[0]===a.id)-UNV.findIndex(u=>u[0]===b.id))){if(U[a.i]||(say[a.id]||0)>=3)continue;U[a.i]=a;say[a.id]=(say[a.id]||0)+1}
  return _unv={U,md:i=>A.filter(a=>a.i===i&&a.sira<=3).sort((a,b)=>a.sira-b.sira).slice(0,6)}}
const unvanYaz=i=>{const u=unvanlar().U[i];return u?`<p class="unvan"><b>${esc(u.ad[LI[DIL]])}</b> <button data-m2="${u.id}">${esc(lAd(u.id))}: ${esc(siraY2(u.sira,u.n))}</button></p>`:''};
const siraY2=(k,n)=>({tr:`${n} ilçede ${k}.`,en:`no. ${k} of ${n}`,ku:`di ${n} navçeyan de ${k}.`})[DIL];
const madalyaYaz=i=>{const L=unvanlar().md(i);return L.length?`<h3>${T('madalya')}</h3><div class="mdl">${L.map(a=>`<button data-m2="${a.id}"><i class="m${a.sira}">${a.sira}</i><span>${esc(lAd(a.id))}<b>${esc(a.o.f(a.v))}</b></span></button>`).join('')}</div>`:''};

/* ---- 20 kişi ve yapılar ---- */
const kisiSvg=(r,b)=>`<svg viewBox="0 0 12 ${26}" style="--r:${r}" aria-hidden="true"><g transform="translate(6 26) scale(${b}) translate(-6 -26)"><circle cx="6" cy="5" r="4"/><path d="M1 25V15a5 5 0 0 1 10 0v10z"/></g></svg>`;
function yirmiKisi(i){const y=D.ilce.yc[i][yi(ST.yil)],a=y[0].map((v,k)=>v+y[1][k]),t=sum(a);if(!t)return'';const c=Math.round(20*sum(a.slice(0,3))/t),e=Math.round(20*sum(a.slice(13))/t),o=20-c-e,u=M.uni.i(i,Math.max(2018,ST.yil)),n=Math.round(20*u/100);const en=DIL==='en',ku=DIL==='ku';
  return`<h3>${T('yirmi')}</h3><div class="yirmi" role="img" aria-label="${c} / ${o} / ${e}">${kisiSvg('#e2bd74',.68).repeat(c)}${kisiSvg('#7fc4c9',1).repeat(o)}${kisiSvg('#c98fa6',.94).repeat(e)}</div><p class="not"><i style="background:#e2bd74"></i>${en?'under 15':ku?'zarok':'15 yaş altı'}: ${c} <i style="background:#7fc4c9"></i>${en?'aged 15–64':ku?'15–64 salî':'15–64 yaş'}: ${o} <i style="background:#c98fa6"></i>${en?'aged 65+':ku?'65 salî û mezintir':'65 yaş ve üstü'}: ${e}. ${en?`Of 20 people over 15, ${n} have a university degree.`:ku?`Ji 20 kesên ji 15 salî mezintir, ${n} zanîngeh qedandine.`:`15 yaş üstü 20 kişiden ${n} tanesi üniversite mezunu.`}</p>`}
let _yap=null;
function yapiSay(){if(_yap)return _yap;const h=D.hex,bul=(x,y)=>{const k=Harita.idAt(x,y);return k<0||h.ilce[k]===255?-1:h.ilce[k]};_yap={};for(const k of['universite','muze','hastane','okul','istasyon','iskele','avm']){const a=_yap[k]=Array(39).fill(0);const gor=new Set();for(const p of D.nokta[k]||[]){if(k==='istasyon'&&!/Mevcut/.test(p[3]||''))continue;const t=p.length>2,i=t?bul(p[1],p[2]):bul(p[0],p[1]),ad=i+'|'+duz(p[0]).replace(/\s+/g,' ').trim();if(i<0||k==='istasyon'&&gor.has(ad))continue;gor.add(ad);a[i]++}}return _yap}
const YAD={universite:['üniversite yerleşkesi','university campuses','kampusên zanîngehê'],muze:['müze','museums','muze'],hastane:['hastane','hospitals','nexweşxane'],okul:['okul','schools','dibistan'],istasyon:['raylı sistem istasyonu','rail stations','îstasyonên trênê'],iskele:['vapur iskelesi','ferry piers','îskele'],avm:['AVM','malls','navendên kirînê']};
const yapilarYaz=i=>{const y=yapiSay(),L=Object.keys(YAD).filter(k=>y[k][i]);return L.length?`<h3>${T('yapilar')}</h3><p class="yapi">${L.map(k=>`<span><b>${nf(y[k][i])}</b> ${YAD[k][LI[DIL]]}</span>`).join('')}</p>`:''};
const sehirYaz=i=>madalyaYaz(i)+yirmiKisi(i)+yapilarYaz(i);

/* ---- bağlantı: görünen yer olduğu gibi taşınır. hashEk adres çubuğunda hep durur; hashAn (harita konumu, sayfada kalınan yer) yalnız paylaşırken eklenir.
   j sekme, f eski ad, g katmanlar, u yükseklik, h parşömen, n hikâye, e ekran, l ilçeler, o sıralama, x z w ilişki, v siyaset ya da rapor ayarı, c harita konumu, r kalınan yer ---- */
const KAT0='etiket',katAcik=()=>KATS.filter(k=>ST.kat[k]).join(',');
const kod=encodeURIComponent;
function hashEk(){const r=[];if(ST.sec&&ST.sekme!=='ozet')r.push('j='+ST.sekme);if(ST.ad)r.push('f='+kod(ST.ad.yer+'|'+(ST.ad.eski||'')));if(ST.uc3)r.push('u=1');
  if(HK.i!=null)r.push('n='+HK.i+'.'+HK.a);else{if(katAcik()!==KAT0)r.push('g='+katAcik());
    const e=ST.ekran;if(e){r.push('e='+e);if(e==='karsi')r.push('l='+KS.L.join('.'));if(e==='divan'&&DV.i>=0)r.push('l='+DV.i);if(e==='sirala')r.push('o='+[KS.gr||'',KS.sira,KS.yon].join(','));if(e==='iliski')r.push('x='+KS.x,'z='+KS.y,'w='+KS.duz);
      if(e==='siyaset'){if(M[ST.mercek].sec!=='salinim')r.push('a='+ST.sa,'b='+ST.sb,'q='+kod(ST.sp));r.push('v='+kod(JSON.stringify({k:SY.kay,b:SY.bk,h:SY.hedef,j:SY.baraj?1:0,i:SY.ilce,g:SY.gec||0})))}
      if(e==='rapor')r.push('v='+kod(raporKod()))}}
  if(document.body.classList.contains('parsomen'))r.push('h=p');return r}
/* kalınan yer: en üstte görünen başlık ve sonrakine kadar olan yol. Ekran genişliği değişse de aynı bölüm açılır. */
const kaydirK=()=>HK.i!=null?$('#hikaye .ic'):ST.ekran?$('#ekranIc'):$('#detay').hidden?null:$('#detay .ic');
const basY=k=>{const t=k.getBoundingClientRect().top-k.scrollTop;return[0,...[...k.querySelectorAll('h2,h3,tr')].map(e=>e.getBoundingClientRect().top-t),k.scrollHeight]};
function yerOku(){const k=kaydirK();if(!k)return'';const t=k.querySelector('.tb.uzun'),y=k.scrollTop,r=[];if(y>4){const B=basY(k);let i=0;while(i<B.length-2&&B[i+1]<=y+6)i++;r.push(i+'.'+Math.round(100*Math.max(0,Math.min(1,(y-B[i])/(B[i+1]-B[i]||1)))))}else r.push('');if(t&&(t.scrollTop>4||t.scrollLeft>4))r.push(Math.round(t.scrollTop)+'.'+Math.round(t.scrollLeft));return r.join(',')}
function yerAc(v){const k=kaydirK();if(!k||!v)return;const[a,b]=v.split(','),S=x=>(x||'').split('.').map(Number);if(a){const[i,f]=S(a),B=basY(k);if(i>=0&&i<B.length-1)k.scrollTop=B[i]+(B[i+1]-B[i])*(f||0)/100}const t=k.querySelector('.tb.uzun');if(b&&t){const[y,x]=S(b);t.scrollTop=y||0;t.scrollLeft=x||0}}
function hashAn(){const r=[],q=Harita.kam;if(HK.i==null)r.push('c='+[q.x.toFixed(2),(-q.z).toFixed(2),q.d.toFixed(1),(q.yaw||0).toFixed(2),innerWidth<=700?'t':'m'].join(','));const y=yerOku();if(y)r.push('r='+y);return r}
const siniR=(v,a,b)=>Math.max(a,Math.min(b,+v||0));
function hashAc(o){const L=(o.l||'').split('.').filter(Boolean).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<39);
  if(o.n==null){const G=(o.g??KAT0).split(',');KATS.forEach(k=>{if(!!ST.kat[k]!==G.includes(k))katAc(k,G.includes(k))})}
  if(o.f){const[y,e]=o.f.split('|'),a=D.adlar.find(x=>x.yer===y&&(x.eski||'')===e&&x.x!=null);if(a)adGoster(a)}
  if(o.n){const[a,b]=o.n.split('.').map(Number);if(HIK[a]){hikayeAc(a);if(b>0&&b<HIK[a].ad_.length){HK.a=b;hikayeCiz(1)}}}
  else if(var_(ekranlar,o.e)){const e=o.e;if(e==='karsi'&&L.length===2)KS.L=L;if(e==='divan')DV.i=L.length?L[0]:-1;
    if(e==='sirala'&&o.o){const[g_,s,y]=o.o.split(',');KS.gr=GR.includes(g_)?g_:'';if(s==='ad'||s==='nufus'||var_(M,s))KS.sira=s;KS.yon=+y===1?1:-1}
    if(e==='iliski'){KS.duz=o.w==='m'?'m':'i';const u=k=>var_(M,k)&&M[k].i&&!M[k].ozel&&!M[k].parti&&!M[k].kat&&(KS.duz==='i'||M[k].m);if(u(o.x))KS.x=o.x;if(u(o.z))KS.y=o.z;if(KS.duz==='m'){if(!M[KS.x].m)KS.x='ses';if(!M[KS.y].m)KS.y='yardim'}}
    if(e==='siyaset'&&o.v)try{const v=JSON.parse(o.v),t=(k,s,a,b)=>Object.fromEntries(Object.entries(k||{}).filter(x=>D.S[s].p.includes(x[0])).map(x=>[x[0],siniR(x[1],a,b)]));SY.kay=t(v.k,'2023-mv',0,60);SY.bk=t(v.b,'2024-bld',-60,60);if(D.S[ST.secim].p.includes(v.h))SY.hedef=v.h;SY.baraj=!!v.j;SY.ilce=Math.round(siniR(v.i,-1,38));SY.gec=D.secim.gecis[v.g]?+v.g:0}catch(x){}
    if(e==='rapor'&&o.v)raporAyar(o.v);
    ekranAc(e)}
  /* konum: seçili yer varken telefon ve masaüstü arasında panel yeri değişir, o durumda ilçeye kendi ekranına göre gidilir */
  if(o.c&&HK.i==null){const[x,y,d,w,t]=o.c.split(','),N=[x,y,d,w].map(Number);if(N.every(Number.isFinite)&&!((ST.sec||ST.ad)&&t!==(innerWidth<=700?'t':'m'))){Harita.git(siniR(N[0],-110,110),siniR(N[1],-80,80),siniR(N[2],2.2,118),true);Harita.kam.yaw=N[3];Harita.kirlet()}}
  if(o.r){const f=()=>yerAc(o.r);f();document.fonts?.ready.then(()=>requestAnimationFrame(f))}}
/* paylaşılan yerin adı */
function paylasAd(){if(HK.i!=null)return HIK[HK.i].ad;if(ST.ekran){const e=T(BAS[ST.ekran]);return ST.ekran==='karsi'?KS.L.map(i=>D.ilce.ad[i]).join(', ')+': '+e:ST.ekran==='divan'&&DV.i>=0?D.ilce.ad[DV.i]+': '+e:e}if(ST.ad)return ST.ad.eski||ST.ad.yer;const o=M[ST.mercek],a=lAd(o.id);if(!ST.sec)return a;const m=ST.sec.t==='m',y=m?D.mahalle.ad[ST.sec.i]+', '+D.ilce.ad[D.mahalle.ilce[ST.sec.i]]:D.ilce.ad[ST.sec.i];return y+': '+(ST.sekme==='ozet'?a:T(ST.sekme))}
const paylasLink=()=>{hashYaz();return location.href+'_'+hashAn().join('_')};
async function paylas(){const u=paylasLink().replace(/_$/,''),ad=paylasAd();if(innerWidth<=700&&navigator.share){try{await navigator.share({title:ad+' | Altıgen İstanbul',text:ad,url:u})}catch(e){}return}await kopyala(u);bildir(T('linkOk')+': '+ad);clearTimeout(bildir.z);bildir.z=setTimeout(()=>$('#bildirim').classList.remove('on'),3200)}
const paylasDgm=(s='')=>`<button type="button" class="pyl ${s}" data-paylas><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${AI.paylas}"/></svg><span>${T('paylasB')}</span></button>`;

/* ---- haritayı görsel olarak indir: başlık, lejant ve kaynakla ---- */
async function gorselIndir(){await document.fonts?.ready;const c=$('#harita'),W=1600,H=Math.round(W*innerHeight/innerWidth),k=W/innerWidth,A=150,t=document.createElement('canvas');t.width=W;t.height=H+A;const x=t.getContext('2d');Harita.cizdir();x.drawImage(c,0,0,W,H);
  const par=document.body.classList.contains('parsomen');x.textBaseline='middle';
  for(const e of $$('#etiketler .et,#etiketler .at')){if(e.style.display==='none')continue;const r=e.getBoundingClientRect();if(r.right<0||r.left>innerWidth||r.bottom<0||r.top>innerHeight)continue;x.fillStyle=par?'#f1e3bf':'#142238';x.fillRect(r.left*k,r.top*k,r.width*k,r.height*k);for(const b of e.children.length?e.children:[e]){const q=b.getBoundingClientRect(),s=getComputedStyle(b);if(!q.width)continue;if(s.backgroundColor!=='rgba(0, 0, 0, 0)'){x.fillStyle=s.backgroundColor;x.fillRect(q.left*k,q.top*k,q.width*k,q.height*k)}x.fillStyle=s.color;x.font=`${s.fontWeight} ${parseFloat(s.fontSize)*k}px ${s.fontFamily}`;x.fillText(b.textContent,(q.left+parseFloat(s.paddingLeft))*k,(q.top+q.height/2)*k)}}
  const o=M[ST.mercek],z=o.s?'':o.y?' '+zaman(o):'';x.fillStyle='#101c2f';x.fillRect(0,H,W,A);x.fillStyle='#b98f48';x.fillRect(0,H,W,4);x.fillStyle='#f3e2b8';x.font="700 38px 'Alegreya SC',serif";const bas=lAd(o.id)+z+(o.s&&D.S[ST.secim]?', '+sAd(ST.secim):'');x.fillText(bas,36,H+44,W*.6);
  x.fillStyle='#c9d3e2';x.font="500 21px 'Alegreya Sans',sans-serif";x.fillText(`${T(o.tip)}. ${{tr:'Kaynak',en:'Source',ku:'Çavkanî'}[DIL]}: ${o.k[0]}`,36,H+86,W-72);x.fillText('© OpenStreetMap, ESA WorldCover, Copernicus DEM. Altıgen İstanbul, altigen-istanbul.pages.dev',36,H+119,W-72);
  const g=$('#lejant .rs');if(g){const R=x.createLinearGradient(W-436,0,W-36,0);[0,.2,.4,.6,.8,1].forEach(q=>R.addColorStop(q,css(o.tek?mix([242,238,228],hx(o.tek()),.06+.94*q):ramp(o.r,o.ters?1-q:q))));x.fillStyle=R;x.fillRect(W-436,H+24,400,16);x.fillStyle='#f3ead4';x.fillText(o.f(ALN[0]),W-436,H+58);x.textAlign='right';x.fillText(o.f(ALN[1]),W-36,H+58);x.textAlign='left'}
  t.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='altigen-'+duz(bas).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png')}

/* ---- üst araçlar ve olaylar ---- */
const AI={yardim:'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500h.1',paylas:'M12 15V4M8 7.500 12 3.500l4 4M5 12v8h14v-8',gorsel:'M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9h.1'};
function aracCiz(){$('#arac').innerHTML=[['yardim','yardimB'],['paylas','paylasB'],['gorsel','gorselB']].map(([k,t])=>`<button type="button" data-arac="${k}" title="${T(t)}" aria-label="${T(t)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${AI[k]}"/></svg></button>`).join('');$('#ekranPay').innerHTML=paylasDgm();if(!$('#karsila').hidden)karsilamaCiz()}
document.addEventListener('click',e=>{const b=e.target.closest('button');const d=b?.dataset;if(!d||d.daha==null)document.body.classList.remove('menuAcik');if(!d)return;
  if(d.daha!=null){const a=document.body.classList.toggle('menuAcik');b.setAttribute('aria-expanded',a)}
  else if(d.arac==='yardim'){if(ST.ekran)ekranKapa();if(HK.i!=null)hikayeKapa();karsilamaAc($('#karsila').hidden)}else if(d.arac==='paylas')paylas();else if(d.arac==='gorsel'){if(ST.ekran)ekranKapa();gorselIndir()}
  else if(d.soru){karsilamaAc(false);if(d.soru==='kazanan')ST.secim='2024-byk';acikGr=null;sec(null);mercekSec(d.soru);Harita.git(-6,-2,Harita.mobil?104:92)}else if('karsilakapat'in d)karsilamaAc(false)});
