// Eski Adı ve Altıgen İstanbul: telefonda üst çubuk, harita ve paneller üst üste binmez; harita aradaki boşluğu doldurur.
(()=>{
const D=document,ist=!!D.getElementById('etiketler'),MQ=matchMedia(`(max-width:${ist?700:899}px)`),K=D.documentElement,y=D.createElement('div');y.id='mb-yer';K.classList.add(ist?'mb-ist':'mb-eski');
D.body.append(y);let son='',kare=0;
const olc=()=>{kare=0;const r=y.getBoundingClientRect(),v=MQ.matches&&r.height>40?Math.round(r.top)+','+Math.round(r.height):'';if(v===son)return;son=v;const[t,h]=v?v.split(',').map(Number):[0,0];
 window.mbT=t;window.mbY=h;K.style.setProperty('--mt',t+'px');K.style.setProperty('--mh',h+'px');K.classList.toggle('mb-var',!!v);dispatchEvent(new Event('resize'))};
const iste=()=>{kare||=requestAnimationFrame(olc)};new ResizeObserver(iste).observe(y);new ResizeObserver(iste).observe(D.body);MQ.addEventListener('change',iste);olc();
// Eski Adı: açık sekmeye yeniden basınca liste kapanır, harita büyür
if(!ist)D.querySelector('.mercek').addEventListener('click',e=>{const b=e.target.closest('button'),s=D.getElementById('sol');if(MQ.matches&&b?.getAttribute('aria-selected')==='true'&&b.dataset.m!=='zaman'){e.stopPropagation();s.classList.toggle('kucuk')}},true);
})();
