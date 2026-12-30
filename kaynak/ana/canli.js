// Ana sayfanın tepesindeki canlı harita. Veriyi araclar/ana_harita.py yazar (canli.json).
(()=>{const C=document.getElementById('canli');if(!C)return;const $=(s,k=C)=>k.querySelector(s),$$=(s,k=C)=>[...k.querySelectorAll(s)],en=document.documentElement.lang==='en',T=(a,b)=>en?b:a;
const P=$$('path[data-i]'),S=$('.cn-sec'),KU=$('.cn-konu'),IL=$('.cn-il'),IP=$('.cn-ip'),LJ=$('.cn-lej'),SE=$('select'),B=$$('[data-k]'),DU=$('.cn-dur'),kac=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const AZ=matchMedia('(prefers-reduced-motion:reduce)').matches;let D=null,t=0,il=-1,zam=0,dur=AZ,gor=true;
const lej=x=>{const kut=x.r.slice(0,5).map(c=>`<i style="background:${c}"></i>`).join('');LJ.innerHTML=`<b>${kac(x.o)}</b>`+(x.g?`<ul>${x.g.map(([a,n],i)=>`<li><i style="background:${x.r[i]}"></i>${kac(a)}</li>`).join('')}<li><i style="background:${x.r[5]}"></i>${T('Başka ad','Another name')}</li></ul>`:`<div class="cn-ren"><span>${kac(x.u[0][0])}<b>${kac(x.u[0][1])}</b></span><u>${kut}</u><span>${kac(x.u[1][0])}<b>${kac(x.u[1][1])}</b></span></div>${x.yok?`<ul><li><i class="yok"></i>${T('Veri yok','No data')}</li></ul>`:''}`)};
const boya=()=>{const x=D.k[t];for(const[a,b]of Object.entries(x.z))C.style.setProperty('--'+a,b);P.forEach((p,i)=>p.setAttribute('fill',x.s[i]<0?'var(--yok)':x.r[x.s[i]]))};
const konu=(i,el)=>{t=i;const x=D.k[t];boya();lej(x);$('h2',KU).textContent=x.b;$('p',KU).textContent=x.m;$('.ac',KU).href=x.k+'/';for(const b of B)b.setAttribute('aria-pressed',b.dataset.k===x.k);
 const b=B[t],k=b.parentElement;if(k.scrollWidth>k.clientWidth)k.scrollTo({left:b.offsetLeft-(k.clientWidth-b.offsetWidth)/2,behavior:AZ?'auto':'smooth'});if(il>=0)$$('li',IL).forEach(l=>l.classList.toggle('on',l.dataset.t==t))};
const sira=x=>x.n&&x.n[il]?T(`81 ilde ${x.n[il]}.`,`#${x.n[il]} of 81`):'';
const adres=x=>x.k==='eski-adi'&&D.sl?`eski-adi/${D.sl[il]}/`:x.k+'/'+(x.l?x.l+(il+1):'');
const ilAc=(i,odak)=>{durdur();il=i;SE.value=i<0?'':i;C.classList.toggle('ilde',i>=0);IL.hidden=i<0;KU.hidden=i>=0;S.setAttribute('d',i<0?'':P[i].getAttribute('d'));if(i<0)return;
 IL.innerHTML=`<div class="cn-bas"><h2 tabindex="-1">${kac(D.il[i])}</h2><button type="button" aria-label="${T('Kapat','Close')}">×</button></div><ul>${D.k.map((x,j)=>`<li data-t="${j}"${j===t?' class="on"':''}><a href="${adres(x)}"><span>${kac(x.o)}</span><b>${kac(x.y[i])}</b><small>${sira(x)}</small></a></li>`).join('')}</ul>`;
 $('button',IL).onclick=()=>{ilAc(-1);SE.focus({preventScroll:true})};if(odak)$('h2',IL).focus({preventScroll:true})};
const ip=(i,e)=>{if(i<0){IP.hidden=true;return}IP.innerHTML=`<b>${kac(D.il[i])}</b> ${kac(D.k[t].y[i])}`;IP.hidden=false;const r=$('.cn-harita').getBoundingClientRect(),w=IP.offsetWidth;IP.style.transform=`translate(${Math.max(4,Math.min(r.width-w-4,e.clientX-r.left-w/2))}px,${Math.max(0,e.clientY-r.top-54)}px)`};
const durdur=()=>{dur=true;clearTimeout(zam);DU.hidden=true};
const ilerle=()=>{clearTimeout(zam);if(!dur)zam=setTimeout(()=>{if(gor&&!document.hidden)konu((t+1)%D.k.length);ilerle()},6500)};
fetch(C.dataset.v).then(r=>r.json()).then(j=>{D=j;lej(D.k[0]);if(AZ)DU.hidden=true;
 const g=$('svg[role=img]');g.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')ip(+(e.target.dataset?.i??-1),e)});g.addEventListener('pointerleave',()=>ip(-1));
 g.addEventListener('click',e=>{const i=e.target.dataset?.i;if(i!=null){ip(-1);ilAc(+i)}});
 B.forEach((b,i)=>{b.onclick=()=>{durdur();konu(D.k.findIndex(x=>x.k===b.dataset.k))}});DU.onclick=durdur;SE.onchange=()=>ilAc(SE.value===''?-1:+SE.value,matchMedia('(min-width:821px)').matches);
 new IntersectionObserver(q=>{gor=q[0].isIntersecting}).observe(C);C.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))durdur()});ilerle()}).catch(()=>{DU.hidden=true})})()
