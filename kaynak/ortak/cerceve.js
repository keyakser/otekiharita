// Çerçeveli iki harita (Eski Adı, Altıgen İstanbul): haritayı açar, menünün dilini haritanınkiyle eşler, adres çubuğunu izler, yazı panelini açıp kapar.
(()=>{const B=document.currentScript.dataset,c=document.getElementById('hs-c'),N=[...document.querySelectorAll('.hs-serit')],P=document.getElementById('hs-oku'),SD=document.documentElement.lang,q=new URLSearchParams(location.search),ac0=q.has('metin');q.delete('metin');
// adres dili belirler: Türkçe adreste, haritanın başka ziyaretten hatırladığı İngilizce açılmasın (Kürtçe seçimi kalır)
const ara=()=>{if(SD==='en')q.set('dil','en');else if(!q.has('dil'))try{if((localStorage.getItem('eskiad.dil')==='en'&&/eski-adi/.test(location.pathname))||(localStorage.getItem('dil')==='en'&&/istanbul/.test(location.pathname)))return'?'+new URLSearchParams([...q,['dil','tr']])}catch(e){}const s=q.toString();return s?'?'+s:''};
const kendi=()=>{const o=new URLSearchParams(q);if(SD==='en')o.delete('dil');const s=o.toString();return location.pathname+(s?'?'+s:'')};
const dil=d=>{d=d==='en'?'en':'tr';document.documentElement.lang=d;for(const n of N){n.hidden=n.lang!==d;if(!n.hidden){const a=n.querySelector('[aria-current]');if(a.offsetLeft+a.offsetWidth>n.clientWidth-40)n.scrollLeft=a.offsetLeft-(n.clientWidth+n.firstElementChild.offsetWidth-a.offsetWidth)/2}}};
c.addEventListener('load',()=>{try{const e=c.contentDocument.documentElement;dil(e.lang);new MutationObserver(()=>dil(e.lang)).observe(e,{attributes:true,attributeFilter:['lang']});if(!P.classList.contains('acik'))c.contentWindow.focus()}catch(x){}});
c.contentWindow.location.replace(new URL(B.harita+ara()+location.hash,location.href));
if(ac0)history.replaceState(null,'',kendi()+location.hash);
let son=location.hash;addEventListener('hashchange',()=>{if(location.hash!==son){son=location.hash;try{c.contentWindow.location.hash=son}catch(x){}}});
setInterval(()=>{try{const h=c.contentWindow.location.hash;if(h!==son&&/harita(\.html)?$/.test(c.contentWindow.location.pathname)){son=h;history.replaceState(null,'',kendi()+h)}}catch(x){}},700);
// İstanbul haritası dili adresin sonunda da taşır (#…_d=tr): dil değişince o da değişsin
const cevir=(h,d)=>h.replace(/([#_])d=(tr|en|ku)\b/,'$1d='+d);for(const a of document.querySelectorAll('.hs-dil'))a.addEventListener('click',()=>{const[u,h]=a.href.split('#');if(h)a.href=u+cevir('#'+h,a.hreflang)});
// yazı paneli
const K=P.querySelector('.kapa'),arka=()=>[...document.body.children].filter(e=>e!==P&&e.tagName!=='SCRIPT');let geri=null;
const ac=b=>{geri=b;P.classList.add('acik');P.lang=SD;P.scrollTop=0;for(const e of arka())e.inert=true;K.focus({preventScroll:true})},kapa=()=>{if(!P.classList.contains('acik'))return;P.classList.remove('acik');for(const e of arka())e.inert=false;(geri&&geri.offsetParent?geri:c).focus()};
for(const b of document.querySelectorAll('.hs-metin'))b.onclick=()=>{b.closest('.hs-serit').lang===SD?ac(b):location.assign(B.oteki+'?metin'+cevir(location.hash,SD==='en'?'tr':'en'))};
K.onclick=kapa;addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))kapa()});document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hs-oku,dialog'))kapa()});
// panel açıkken "bütün haritalar" listesi panelin üstünde açılır (dialog en üst katmandadır)
if(ac0)ac(N.find(n=>!n.hidden)?.querySelector('.hs-metin'))})();
