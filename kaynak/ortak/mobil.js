// Telefon düzeni: menü paneli, haritanın üstündeki parçaları altına taşıma, tam ekran, seçilen yerin bilgisine geçiş.
// Bütün sayfalara gövde sonunda eklenir (kur.py). Geniş ekranda hiçbir şeyin yerini değiştirmez.
(()=>{
// kendi çizimini yapan haritalar için: yakınlaşmamışken parmak sayfayı kaydırır, iki parmak hep haritanındır
window.MB={dok(cv,tut){const f=e=>{if(e.touches.length>1)e.preventDefault()};cv.addEventListener('touchstart',f,{passive:false});cv.addEventListener('touchmove',f,{passive:false});const g=()=>{const v=tut()||cv.closest('.mb-tam')?'none':'pan-y';if(cv.style.touchAction!==v)cv.style.touchAction=v};g();setInterval(g,250)}};
const D=document,$=(s,k=D)=>k.querySelector(s),$$=(s,k=D)=>[...k.querySelectorAll(s)],MQ=matchMedia('(max-width:860px)'),AZ=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=(a,b)=>D.documentElement.lang==='en'?b:a,sade=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
// --- harita listesi: üst şeritteki bağlantılardan kurulur; telefonda menü, bilgisayarda arama kutusunun altındaki panel
let ek=null;const ekAl=f=>{if(ek)return;ek={};fetch('/ortak/ara.json').then(r=>r.json()).then(j=>{ek=j[D.documentElement.lang==='en'?'en':'tr']||{};f()}).catch(()=>{})};
const liste=(s,k,g)=>{k.innerHTML=`<p role="status" hidden>${T('Bu adla bir harita yok.','No map with this name.')}</p>`;{const b=D.createElement('section'),d=D.createElement('div');b.append(d);k.append(b);for(const a of $$(':scope>a:not(.hs-dil)',s))d.append(a.cloneNode(true))}
 // önce adında geçenler; adında hiç yoksa açıklamasında geçenler
 const L=$$('div a',k),yol=a=>a.pathname.replace(/\/$/,'').split('/').pop();
 const suz=()=>{const q=sade(g.value.trim()),ad=L.filter(a=>sade(a.textContent+' '+(a.dataset.t||'')).split(/[ ,?]+/).some((w,i,W)=>W.slice(i).join(' ').startsWith(q))),M=!q?L:ad.length?ad:L.filter(a=>sade((a.textContent+' '+(a.dataset.t||'')+' '+(ek?.[yol(a)]||''))).includes(q));
  for(const a of L)a.hidden=!M.includes(a);for(const b of $$('section',k))b.hidden=!$('a:not([hidden])',b);$('p',k).hidden=!!M.length;k.classList.toggle('suzuk',!!q)};
 g.oninput=()=>{suz();ekAl(suz)};g.addEventListener('focus',()=>ekAl(suz),{once:true});
 const git=n=>{const V=L.filter(a=>!a.hidden),i=V.indexOf(D.activeElement);if(!V.length)return;(i+n<0?g:V[Math.min(V.length-1,i+n)]).focus()};
 const tus=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();git(e.key==='ArrowDown'?1:-1)}else if(e.key==='Enter'&&e.target===g&&g.value.trim()){e.preventDefault();L.find(a=>!a.hidden)?.click()}};
 g.onkeydown=tus;k.onkeydown=tus;suz()};
let pan=null;
const menu=()=>{const s=$$('.hs-serit').find(n=>!n.hidden);if(!s)return;pan?.remove();
 pan=D.createElement('dialog');pan.className='hs-menu';pan.setAttribute('aria-label',T('Haritalar','Maps'));
 pan.innerHTML=`<div class="hs-mb"><input type="search" autocomplete="off" aria-label="${T('Harita ara','Search maps')}" placeholder="${T('Harita ara','Search maps')}"><button type="button" aria-label="${T('Kapat','Close')}">×</button></div><div class="hs-ml"></div>`;
 liste(s,$('.hs-ml',pan),$('input',pan));
 $('button',pan).onclick=()=>pan.close();pan.onclose=()=>D.body.classList.remove('hs-acik');D.body.append(pan);pan.showModal();D.body.classList.add('hs-acik');$('button',pan).focus({preventScroll:true});$('[aria-current]',pan)?.scrollIntoView({block:'center'})};
// bilgisayar: üst menüdeki arama kutusu
for(const s of $$('.hs-serit')){const g=$('.hs-ara',s);if(!g)continue;let k=null;
 const kapat=()=>{if(k)k.hidden=true;g.setAttribute('aria-expanded','false')},acil=()=>{if(!k){k=D.createElement('div');k.className='hs-ml hs-pan';k.id='hs-pan-'+(s.lang||'a');k.lang=D.documentElement.lang;g.setAttribute('aria-controls',k.id);liste(s,k,g);D.body.append(k);const c=e=>{setTimeout(()=>{if(!k.contains(D.activeElement)&&D.activeElement!==g)kapat()},0)};g.addEventListener('blur',c);k.addEventListener('focusout',c);k.addEventListener('pointerdown',e=>{if(!e.target.closest('a'))e.preventDefault()});
   const x=e=>{if(e.key==='Escape'&&!k.hidden){e.stopPropagation();g.value='';g.oninput();g.focus();kapat()}};g.addEventListener('keydown',x);k.addEventListener('keydown',x)}
  const r=s.getBoundingClientRect(),q=g.getBoundingClientRect();k.style.top=Math.max(0,r.bottom)+'px';k.style.left=Math.max(12,Math.min(q.left,innerWidth-k.dataset.w-12||q.left))+'px';k.hidden=false;g.setAttribute('aria-expanded','true')};
 g.addEventListener('focus',acil);g.addEventListener('click',acil);g.addEventListener('input',()=>{if(k?.hidden)acil()});addEventListener('scroll',()=>{if(k&&!k.hidden&&D.activeElement===g)acil()},{passive:true})}
D.addEventListener('click',e=>{if(e.target.closest('.hs-ac,[data-menu]')){e.preventDefault();menu()}});
// --- sayfa sonu: sıradaki harita
const ser=$('.hs-serit'),alt=$('.hs-alt');
if(ser&&alt){const B=$$(':scope>a:not(.hs-dil)',ser),i=B.findIndex(a=>a.hasAttribute('aria-current')),s=B[(i+1)%B.length];
 if(i>=0){const n=D.createElement('nav');n.className='mb-son';n.setAttribute('aria-label',T('Başka haritalar','More maps'));n.innerHTML=`<a><span><small>${T('Sıradaki harita','Next map')}</small></span><span aria-hidden="true">→</span></a><button type="button" data-menu>${T('Bütün haritalar','All maps')}</button>`;const a=$('a',n);a.href=s.getAttribute('href');a.firstChild.append(s.dataset.t||s.textContent);alt.prepend(n)}}
// --- "Detaylı bilgi aşağıda": bilgi sütununun dibindeki düğme; harita ekranı doldurduğu için alttaki bölümler görünmüyor
const inis=(git)=>{const b=D.createElement('button');b.type='button';b.className='mb-in';b.innerHTML=`<span>${T('Detaylı bilgi aşağıda','More details below')}</span><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3.5v16M5 13l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>`;
 b.onclick=()=>{const e=git();if(!e)return;const u=$$('.hs-serit').find(n=>!n.hidden),p=u&&/sticky|fixed/.test(getComputedStyle(u).position)?u.offsetHeight:0;scrollTo({top:e.getBoundingClientRect().top+scrollY-p,behavior:AZ?'auto':'smooth'});const h=e.matches('.ayrinti')?e:$('h2,h3',e)||e;h.tabIndex=-1;h.focus({preventScroll:true});h.style.outline='none'};return b};
const sonraki=e=>{while((e=e.nextElementSibling))if(e.offsetHeight>20&&!e.matches("script,style,.hs-benzer"))return e;return null};
// --- harita sahnesi
// emek ve borç haritalarının düzeni ayrı: aynı kural onlara da uygulanır
const ustte=e=>{const r=e.getBoundingClientRect();if(r.top<-4||r.top>60)scrollTo({top:r.top+scrollY,behavior:AZ?'auto':'smooth'})};
{const m=$('.mapw'),d=$('#det');if(m&&d){const b=D.createElement('div'),yr=[];b.className='mb-em';let acik=false;
 const f=()=>{const g=MQ.matches,z=$('.leaflet-control-zoom');if(g&&z&&!b.contains(z)){for(const e of[z,...$$('.cmpb,.cnt,.cmpm',m)]){const c=D.createComment('');e.before(c);yr.push([e,c]);b.append(e)}m.after(b)}else if(!g&&yr.length){for(const[e,c]of yr.splice(0))c.replaceWith(e);b.remove()}};
 f();addEventListener('load',f);MQ.addEventListener('change',f);new MutationObserver(f).observe(m,{childList:true,subtree:true});
 new MutationObserver(()=>{const v=d.classList.contains('on');if(v&&!acik&&MQ.matches)requestAnimationFrame(()=>ustte(m));acik=v}).observe(d,{attributes:true,attributeFilter:['class']})}
 const q=$('.sky .rakam'),har=$('#harita');if(q&&har){const c=D.createComment('');q.before(c);const f=()=>{if(MQ.matches)har.after(q);else if(c.isConnected)c.after(q)};f();MQ.addEventListener('change',f);
  $('.har')?.addEventListener('click',e=>{if(MQ.matches&&e.target.closest('path,circle'))setTimeout(()=>ustte($('.har')),60)})}}
{const A=$('.app');if(A&&$('.mapw',A)){const b=inis(()=>sonraki(A));b.classList.add('mb-in-em');const r=$(':scope>.side.r',A);r?r.before(b):A.append(b)}
 const r=$('#harita.band');if(r&&$('.duz',r)){const b=inis(()=>sonraki(r));b.classList.add('mb-in-bo');$('.band.sky p')?.after(b)}}
const S=$('.sahne'),h=S&&$(':scope>.harita',S);if(!h)return;
const TAM=`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const c=D.createElement('div');c.className='mb-cubuk';c.innerHTML=`<button type="button" class="mb-tame" aria-pressed="false">${TAM}<span></span></button>`;h.after(c);const t=$('.mb-tame',c),ty=()=>{const a=S.classList.contains('mb-tam');t.setAttribute('aria-pressed',a);t.lastElementChild.textContent=a?T('Küçült','Exit'):T('Tam ekran','Full screen')};ty();
// haritanın üstünden altına inecek öteki parçalar (o) ve başlıktan denetim çubuğunun altına inecek satırlar (s), sayfa sayfa
const OZ={tabela:{o:'#ipu'},merhaba:{o:'#seslen'},kurek:{o:'#ust,#kesit,#alt2'},karatren:{o:'#yolda,#ses'},yol:{o:'#saat'},kapak:{o:'#dur,#kol,#gez,#kolY',s:'#grup'},dalga:{o:'#ol',s:'#olay,#der'},damla:{o:'#cumle,#dur',s:'.sirt'},
 leylek:{o:'#kucuk,#dur,#cumle'},pazar:{o:'#ust'},apartman:{o:'#geri,#ipu'},maas:{o:'.gel,.kimlik>.ray,#ipu',s:'.sat2'},dogum:{o:'#oy'},sandik:{u:'#yil',o:'#ses',s:'#liste,#itt,#cb'},kalabalik:{o:'#dur'},goc:{s:'#kay'},deprem:{},ilce:{o:'#duz'}}[S.dataset.k]||{};
const yer=new Map(),koy=(e,f)=>{if(!yer.has(e)){const m=D.createComment('');e.before(m);yer.set(e,m)}f(e)},hep=q=>q?$$(q,S):[];
const oz=D.createElement('div');oz.className='mb-oz';
const ayr=$(':scope>.ayrinti',S),inb=ayr&&sonraki(S)?inis(()=>MQ.matches?ayr:sonraki(S)):null;
if(inb){ayr.after(inb);const y=()=>{S.classList.toggle('mb-tasan',ayr.scrollHeight-ayr.clientHeight-ayr.scrollTop>24)};ayr.addEventListener('scroll',y,{passive:true});new ResizeObserver(y).observe(ayr);new MutationObserver(y).observe(ayr,{childList:true,subtree:true});y()}
const kur=()=>{if(MQ.matches){const H=$$(':scope>.harita',S),alt=[];
  for(const x of H){for(const y of $$('.yakin',x))koy(y,e=>{e.dataset.h=x.id;c.insertBefore(e,t);const b=e.children[2];if(b)b.dataset.mb=T('Tümü','Whole map')});const a=$(':scope>.altlik',x);if(a)koy(a,e=>{e.dataset.h=x.id;h.after(e)})}
  for(const e of(OZ.o||'').split(',').flatMap(hep))if(e.parentElement!==oz)koy(e,e=>oz.append(e));
  for(const e of hep(OZ.u))if(!e.closest('.kimlik'))koy(e,e=>$('.kimlik',S).append(e));
  for(const e of hep(OZ.s))if(e.parentElement!==S)koy(e,e=>S.append(e));
  // haritanın hemen altındaki sıra
  if(inb&&inb.parentElement!==$('.kimlik',S))koy(inb,e=>$('.kimlik',S).append(e));
  const P=[...(oz.firstChild?[oz]:[]),...$$(':scope>.altlik',S),c,...hep(OZ.s).filter(e=>e.parentElement===S),...$$(':scope>.lejant',S)];let son=H.at(-1);for(const e of P){if(son.nextElementSibling!==e)son.after(e);son=e}
 }else{tamKur(false);for(const[e,m]of[...yer].reverse())m.replaceWith(e);yer.clear();oz.remove();for(const b of $$('[data-mb]',h))b.removeAttribute('data-mb')}};
const tamKur=v=>{if(S.classList.contains('mb-tam')===v)return;S.classList.toggle('mb-tam',v);D.body.classList.toggle('mb-kilit',v);ty();requestAnimationFrame(()=>{dispatchEvent(new Event('resize'));if(v)$('.ayrinti',S)?.scrollTo(0,0);else hizala(true)})};
t.onclick=()=>tamKur(!S.classList.contains('mb-tam'));D.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pan?.open)tamKur(false)});
const g=new MutationObserver(()=>kur());for(const x of[S,...$$(':scope>.harita',S)])g.observe(x,{childList:true});if(S.dataset.k==='tabela')g.observe($('#mi',h),{childList:true});MQ.addEventListener('change',kur);kur();
// --- seçim: bilgi haritanın hemen altına gelir, sayfa haritayı üste alır; yalnız kişinin kendi dokunuşunda kayar
const a=$('.ayrinti',S);let son=-1e9,nere=null,ad='';
D.addEventListener('pointerdown',e=>{son=performance.now();nere=e.target},true);D.addEventListener('click',e=>{son=performance.now();nere=e.target},true);
D.addEventListener('keydown',e=>{if(e.key==='Enter'){son=performance.now();nere=e.target}},true);
const hizala=z=>{const r=h.getBoundingClientRect(),q=a.getBoundingClientRect();if(!z&&r.top>=-4&&q.top<innerHeight-190)return;scrollTo({top:r.top+scrollY,behavior:AZ?'auto':'smooth'})};
const bak=()=>{const v=!!$('.kapa',a);S.classList.toggle('mb-secili',v);const y=v?$('h2',a)?.textContent||'':'';if(y===ad)return;ad=y;if(S.classList.contains('mb-tam')){a.scrollTop=0;return}
 if(v&&MQ.matches&&performance.now()-son<1500&&!nere?.closest?.('.zaman,.kapa'))setTimeout(()=>hizala(),nere?.closest?.('canvas')?340:40)}; // haritaya basınca kısa bekler: çift dokunuşun ikincisi yerinde kalsın
if(a){new MutationObserver(bak).observe(a,{childList:true,subtree:true});bak()}
// basılan seçenek satırın ortasına kaysın
S.addEventListener('click',e=>{const b=e.target.closest('.kimlik>.sec>button');if(b&&MQ.matches){const k=b.parentElement;k.scrollTo({left:b.offsetLeft-k.offsetLeft-(k.clientWidth-b.offsetWidth)/2,behavior:AZ?'auto':'smooth'})}});
})();
