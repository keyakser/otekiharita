// Ekranı kaplayan iki haritanın (Eski Adı, Altıgen İstanbul) lejantı: çerçevenin altındaki şerit, içerdeki haritanın durumunu izler.
(()=>{
const c=document.getElementById('hs-c'),L=document.querySelector('.lejant'),harita=L.dataset.k;let d=null,en='tr',son='';
const ks=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x])),$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)],T=(a,b)=>en==='en'?b:a;
const D=r=>`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="${ks(r)}" stroke="#fff" stroke-opacity=".35"/></svg>`;
const C=(r,k)=>`<svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><path d="M1 6H25" stroke="${r}" stroke-width="3"${k?' stroke-dasharray="5 3"':''}/></svg>`;
const E=ic=>`<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">${ic}</svg>`;
const KARE=r=>`<i style="background:${ks(r)};border-radius:2px;width:15px;height:12px"></i>`;
const rampa=(st,a,b)=>`<li class="lj-r"><u style="background:${ks(st)}"></u><span>${ks(a)}</span><span>${ks(b)}</span></li>`;
const G=(b,o,ek='')=>`<div class="lj-g">${b?`<b>${ks(b)}</b>`:''}<ul class="lj-o">${o.map(([s,t])=>`<li>${s}<span>${ks(t)}</span></li>`).join('')}${ek}</ul></div>`;
const ev=r=>E(`<path d="M4 9h10v7H4z" fill="#efe6d2"/><path d="M1.5 9.5L9 3l7.5 6.5z" fill="${r}"/>`);
const eski=()=>{const m=$('.mercek [aria-selected=true]')?.dataset.m,tk=$('[data-tk][aria-pressed=true]')?.dataset.tk||'0';
 if(m==='yog')return G(T('Eski adı kayıtlı yerlerin payı','Share of places with a recorded old name'),[],rampa('linear-gradient(90deg,#e9dfc2,#e7a35c 25%,#d8432f 60%,#6d1230)',T('%0','0%'),T('%100','100%')));
 if(m==='eyalet')return G('',[[KARE('linear-gradient(90deg,#d9562b 33%,#3f7fc4 33% 66%,#4f9a6a 66%)'),T('Her renk bir eyalet, vilayet ya da il; adları listede','Each colour is one eyalet, vilayet or province; names are in the list')]]);
 const diller=G(T('Eski adın dili','Language of the old name'),$$('#solIc .dil').map(b=>[D(b.querySelector('.renk').style.backgroundColor),b.querySelector('span').textContent.trim()]));
 if(m==='zaman')return G(T('İşaretin rengi','Colour of the mark'),[[ev('#f1ead8'),T('Beyaz: adı değişti','White: renamed')],[ev('#d9562b'),T('Renkli: hâlâ eski adını taşıyor','Coloured: still has its old name')],[ev('#8d8a80'),T('Gri: yılı bilinmiyor','Grey: year not known')]])+diller;
 const s=[];if(tk!=='2')s.push([ev('#c9a23a'),T('Yerleşim','Settlement')]);
 if(tk!=='1')s.push([E('<path d="M2 16L9 3l7 13z" fill="#c9a23a"/><path d="M9 3l2.4 4.4H6.6z" fill="#fff"/>'),T('Dağ, tepe, geçit','Mountain, hill, pass')],[E('<path d="M9 2C6 7 4 9 4 12a5 5 0 0 0 10 0c0-3-2-5-5-10z" fill="#c9a23a"/>'),T('Akarsu, göl, koy, pınar','River, lake, bay, spring')],[E('<path d="M6 16V3" stroke="#e8dcc0" stroke-width="1.6"/><path d="M6.5 3H15v5H6.5z" fill="#c9a23a"/>'),T('Ada, burun, ova, yayla','Island, cape, plain, plateau')]);
 return diller+G(T('İşaretler','Marks'),s)};
const KAT={
 yol:[[C('#f0dca4'),'Otoyol','Motorway'],[C('#cbb98f'),'Ana yol','Main road']],
 ray:[['<svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><path d="M1 6H9" stroke="#e0483e" stroke-width="3"/><path d="M9 6H17" stroke="#2f8f5b" stroke-width="3"/><path d="M17 6H25" stroke="#4c87c2" stroke-width="3"/></svg>','Hat','Line'],[C('#c9c4b4',1),'Yapım aşamasında','Under construction'],[D('#ffffff'),'İstasyon','Station']],
 vapur:[[C('#dff3ee',1),'Vapur hattı','Ferry line'],[D('#dff3ee'),'İskele','Pier']],
 ibadet:[[D('#3fa88f'),'Cami','Mosque'],[D('#e0483e'),'Cemevi','Cemevi'],[D('#e9c46a'),'Kilise','Church'],[D('#5c8fe0'),'Sinagog','Synagogue']],
 azinlik:[[D('#e9c46a'),'Kilise, manastır, şapel','Church, monastery, chapel'],[D('#5c8fe0'),'Sinagog','Synagogue'],[D('#7fd3e0'),'Ayazma','Holy spring'],[D('#2b1a1d'),'Yok olmuş','Lost']],
 miras:[[D('#d6b36a'),'Antik, Roma','Ancient, Roman'],[D('#c0607a'),'Bizans','Byzantine'],[D('#5fb3a6'),'Osmanlı ya da çağı yazılmamış','Ottoman, or period not given'],[D('#e8e2d0'),'Cumhuriyet','Republic'],[D('#2b1a1d'),'Yok olmuş','Lost']],
 okul:[[D('#f0b94a'),'Okul','School']],
 hastane:[[D('#f04f5f'),'Hastane','Hospital']]};
const ist=()=>{const e=$('#lejant');if(!e?.firstElementChild)return'';const ad=e.querySelector('h2')?.textContent||'',kt=[...e.querySelectorAll('.kt span')],rs=e.querySelector('.rs'),rt=[...e.querySelectorAll('.rt span')],ort=e.querySelector('.ortY');let s='';
 if(kt.length)s=G(ad,kt.map(x=>[KARE(x.querySelector('i').style.background),x.textContent.trim()]));
 else if(rs)s=G(ad,[],rampa(rs.style.background,rt[0]?.textContent||'',rt.at(-1)?.textContent||'')+(ort?`<li><span>${ks(ort.textContent)}</span></li>`:'')+(e.querySelector('#uc3')?.checked?`<li><span>${T('Yükseklik de aynı değer','Height shows the same value')}</span></li>`:''));
 return s+$$('#katmanlar [aria-pressed=true]').filter(b=>KAT[b.dataset.kat]).map(b=>G(b.textContent,KAT[b.dataset.kat].map(([i,a,z])=>[i,T(a,z)]))).join('')};
const acilista=()=>{const a=$('#acilis');if(!a||a.hidden)return false;const s=d.defaultView.getComputedStyle(a);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>.1&&s.pointerEvents!=='none'};
const ciz=()=>{en=d.documentElement.lang;const s=acilista()?'':harita==='eski-adi'?eski():ist();L.hidden=!s;if(!s||s+en===son)return;son=s+en;L.setAttribute('aria-label',T('Lejant','Legend'));L.innerHTML=`<h2>${T('Lejant','Legend')}</h2><div class="lj-ic">${s}</div>`};
c.addEventListener('load',()=>{try{d=/harita(\.html)?$/.test(c.contentWindow.location.pathname)?c.contentDocument:null}catch(x){d=null}if(!d)L.hidden=true});
setInterval(()=>{if(d&&!document.hidden)try{ciz()}catch(x){L.hidden=true}},400)})();
