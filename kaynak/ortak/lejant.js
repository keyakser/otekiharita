// Haritanın altındaki lejant. Üç kaynaktan kurulur: sayfanın kendi canlı göstergesi (#leg) şeride taşınır,
// renkli süzgeç düğmeleri (cip) yansıtılır, kalanı sayfadaki #hs-lj JSON'undan gelir (lejant/<harita>.json).
(()=>{
const V=JSON.parse(document.getElementById('hs-lj')?.textContent||'{}'),en=document.documentElement.lang==='en',D=x=>Array.isArray(x)?x[en?1:0]??x[0]:x??'';
const ks=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=(w,h,ic)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${ic}</svg>`,ince='stroke="currentColor" stroke-opacity=".32"';
// şekiller: [şekil, renk, [tr,en], kenar rengi]
const S={
 daire:(c,k)=>svg(16,16,`<circle cx="8" cy="8" r="6" fill="${c}" ${k?`stroke="${k}" stroke-width="2"`:ince}/>`),
 nokta:c=>svg(12,16,`<circle cx="6" cy="8" r="3" fill="${c}" ${ince}/>`),
 halka:c=>svg(18,18,`<circle cx="9" cy="9" r="6.5" fill="none" stroke="${c}" stroke-width="2.4"/>`),
 kare:(c,k)=>svg(20,15,`<rect x="1" y="1" width="18" height="13" rx="2" fill="${c}" ${k?`stroke="${k}" stroke-width="2"`:ince}/>`),
 kutu:(c,k)=>svg(16,16,`<rect x="2" y="2" width="12" height="12" fill="${c}" ${k?`stroke="${k}" stroke-width="2"`:ince}/>`),
 cizgi:c=>svg(28,14,`<path d="M2 7H26" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`),
 ince:c=>svg(28,14,`<path d="M2 7H26" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`),
 kesik:c=>svg(30,14,`<path d="M2 7H28" stroke="${c}" stroke-width="2.8" stroke-dasharray="6 4"/>`),
 ok:c=>svg(32,14,`<path d="M1 11Q12 1 23 6" fill="none" stroke="${c}" stroke-width="2.6"/><path d="M31 9L20 10L24 2Z" fill="${c}"/>`),
 kalin:c=>svg(40,16,`<path d="M1 7.2L39 1V15L1 8.8Z" fill="${c}"/>`),
 ucgen:c=>svg(16,16,`<path d="M8 2L14.5 14H1.5Z" fill="${c}" ${ince}/>`),
 carpi:c=>svg(16,16,`<path d="M3 3L13 13M13 3L3 13" stroke="${c}" stroke-width="3"/>`),
 boy:c=>svg(50,24,`<circle cx="5" cy="19" r="3" fill="${c}" ${ince}/><circle cx="17" cy="16" r="6" fill="${c}" ${ince}/><circle cx="37" cy="12" r="11" fill="${c}" ${ince}/>`),
 rampa:0,yok:()=>''};
const oge=o=>{const[s,c,t,k]=o;if(s==='rampa'){const[a,b]=D(t).split('|');return`<li class="lj-r"><u>${c.map(r=>`<i style="background:${r}"></i>`).join('')}</u><span>${ks(a)}</span><span>${ks(b||'')}</span></li>`}
 return`<li>${s[0]==='<'?s:S[s](c,k)}<span>${ks(D(t))}</span></li>`};
const kur=()=>{
 const h=document.querySelector(V.alti||'.harita');if(!h||document.querySelector('.lejant'))return;
 const L=document.createElement('section');L.className='lejant';L.setAttribute('aria-label',en?'Legend':'Lejant');L.innerHTML=`<h2>${en?'Legend':'Lejant'}</h2><div class="lj-ic"><div class="lj-g" data-canli hidden></div><div class="lj-g" data-cip hidden></div><div class="lj-sab" style="display:contents"></div></div>`;h.after(L);h.parentElement.classList.add('ljli');
 const[canli,cip,sab]=L.lastElementChild.children;let leg=null,bek=0,en0=innerWidth,boy=0;
 const yaz=(e,s)=>{if(e._s!==s){e._s=s;e.innerHTML=s}};
 const ciz=()=>{bek=0;
  if(V.leg!==0&&!leg?.isConnected){leg=[...document.querySelectorAll(typeof V.canli==='string'?V.canli:'.altlik #leg,.altlik .kutu.ank')].find(e=>!L.contains(e))||null;if(leg){canli.replaceChildren(leg);bak.observe(leg,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class','style']})}}
  if(leg){const var_=V.legSec?document.querySelector(V.legSec)?.textContent.trim():V.leg&&!leg.querySelector('b:first-child')?D(V.leg):'';let b=canli.querySelector(':scope>b');if(var_&&!b){b=document.createElement('b');canli.prepend(b)}if(var_&&b.textContent!==var_)b.textContent=var_;if(!var_&&b)b.remove();canli.hidden=leg.hidden||!leg.innerHTML.trim()||getComputedStyle(leg).display==='none'}
  const B=V.cip===0?[]:[...document.querySelectorAll(V.oge||(V.cipler||'#grup')+' button')].filter(b=>b.querySelector('i,svg'));
  cip.hidden=!B.length||!!B[0].closest('[hidden]')||(V.cipNe&&!document.querySelector(V.cipNe));
  if(!cip.hidden)yaz(cip,`<b>${ks(D(V.cip)||(en?'Colors':'Renkler'))}</b><ul class="lj-o">${B.map(b=>{const i=b.querySelector('i,svg');let r=i.outerHTML;if(i.tagName==='I'){const c=getComputedStyle(i);r=`<i style="width:${c.width};height:${c.height};background:${c.background.replace(/"/g,"'")};border-radius:${c.borderRadius};border:${c.border}"></i>`}return`<li>${r}<span>${ks((V.oge?b.querySelector('span'):b).textContent.trim())}</span></li>`}).join('')}</ul>`);
  yaz(sab,(V.grup||[]).filter(g=>!g.ne||document.querySelector(g.ne)).map(g=>`<div class="lj-g">${g.b?`<b>${ks(D(g.b))}</b>`:''}<ul class="lj-o">${g.o.map(oge).join('')}</ul></div>`).join(''));
  L.style.order=getComputedStyle(h).order;
  // yıllar oynarken lejantın boyu değişip haritayı zıplatmasın: aynı görünümde en uzun hâlinde kalır
  if(innerWidth!==en0){en0=innerWidth;boy=0}L.style.minHeight='';const y=L.offsetHeight;if(y>boy)boy=y;else if(y<boy)L.style.minHeight=boy+'px';
  if(V.boyut&&L.offsetHeight!==V._y){V._y=L.offsetHeight;dispatchEvent(new Event('resize'))}};
 const iste=()=>{bek||=requestAnimationFrame(ciz)},bak=new MutationObserver(iste);
 for(const e of document.querySelectorAll('.kimlik,.altlik'+(V.izle?','+V.izle:'')))bak.observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden','class']});
 for(const e of[h,h.parentElement,document.body])bak.observe(e,{childList:e===h,attributes:true,attributeFilter:['class']});
 h.parentElement.addEventListener('click',e=>{if(e.target.closest('.sec button')){boy=0;iste()}},true);h.parentElement.addEventListener('change',()=>{boy=0;iste()},true);if(V.izle)document.addEventListener('click',()=>{boy=0;iste()});
 new ResizeObserver(()=>h.parentElement.style.setProperty('--ljh',L.offsetHeight+'px')).observe(L);
 addEventListener('resize',iste);document.fonts?.ready.then(()=>{boy=0;iste()});ciz()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',kur):kur();kur();
})();
