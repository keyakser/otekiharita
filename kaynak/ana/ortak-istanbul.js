// Altıgen İstanbul'un menüsüne "Bütün haritalar" düğmesini ekler; menü dil değişince yeniden çizildiği için izlenir.
(()=>{const m=document.querySelector('#menu'),ad={tr:'Bütün haritalar',ku:'Hemû nexşe',en:'All maps'};
const ekle=()=>{if(m.querySelector('.hs-m')||!m.children.length)return;const b=document.createElement('button');b.type='button';b.className='ikinci hs-m';b.textContent=ad[document.documentElement.lang]||ad.tr;b.onclick=()=>location.href=document.documentElement.lang==='en'?'../en/':'../';m.prepend(b)};
new MutationObserver(ekle).observe(m,{childList:true});ekle()})();
