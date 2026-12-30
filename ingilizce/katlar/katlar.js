// 973 katlı asansör: ilçeler seçilen ölçüye göre kat kat; kabin iner çıkar, kapı ilçede açılır.
import {$,$$,say,yuz,kacis,al,AZ,arama,tablo,notlar,secenek,siraIl} from '../ortak/harita.js';
// METİN (İngilizcesi ingilizce/katlar/katlar.js içinde yalnız bu bloktur)
const M={
 olcu:{sege:'Development rank, 2022',uni:'Share with a university degree, 2025',yas:'Median age, 2025'},
 ust:{sege:'the top-ranked district',uni:'the district with the highest share',yas:'the oldest district'},
 ara:'Type a province or district',araAd:'Search provinces and districts',il:'province',kat:n=>'Floor '+say(n),pano:n=>n,
 yer:(il,k)=>`${il}, floor ${say(k)} of 973`,
 dort:['people','with a degree, aged 25 and over','cannot read or write, aged 25 and over','median age'],
 dortKisa:['people','with a degree','cannot read or write','median age'],
 ozetB:'907 floors in one province',ozet:'In Erzurum, Tekman is on floor 5 and Yakutiye on floor 912. Almost every district in Türkiye fits between two districts of the same province.',
 ozet2:'Even İstanbul’s lowest floor is 791: Sultanbeyli stands above 790 districts in Türkiye.',
 uzun:'Longest elevator rides',kisa:'Shortest elevator rides',arasi:n=>say(n)+' floors',
 ilC:(f,a,b)=>f?`Lowest district ${a}, highest district ${b}.`:'',fark:'floors apart',tek:n=>`${say(n)} districts`,
 enAlt:'Lowest floor',enUst:'Highest floor',sirasi:(s,n)=>`Number ${say(s)} of 81 provinces by length of the ride.`,
 ilceC:(ad,s)=>`${ad} ranks ${say(s)} of 973 districts in the 2022 development index.`,
 kv:['Population, 2025','Development rank, 2022','University degree, aged 25 and over','Cannot read or write, aged 25 and over','Share aged 0–14','Share aged 65 and over','Median age (approximate)'],
 ucKat:'Which floor in each of the three elevators?',uc:{sege:'Development',uni:'University',yas:'Median age'},ilinH:il=>`${il}: all floors`,kapat:'Close',
 tb:['Province','Lowest district','Floor','Highest district','Floor','Floors apart'],saft:'Building',saftAd:'Section of the building: floors of the province’s districts',gosAd:'Floor indicator',uyari:'A floor is a rank. The real gap between two floors can be large or very small.'};
// METİN SONU
const D=await al('veri.json'),L=D.ilce.map((r,i)=>({i,ad:r[0],il:r[1],s:r[2],k:r[3],n:r[4],uni:r[5],okz:r[6],c:r[7],y:r[8],o:r[9]}));
const[iller,ilceler]=await Promise.all(['iller','ilceler'].map(f=>al(new URL(`../ortak/geo/${f}.json`,import.meta.url))));
const IL=Object.fromEntries(iller.map(i=>[i.k,i])),N=973,ILCE={};for(const r of L)(ILCE[r.il]||=[]).push(r);
const F={sege:r=>-r.s,uni:r=>r.uni*1e4-r.s/10,yas:r=>r.o*1e4-r.s/10};
const SIRA={};for(const m in F){const o=[...L].sort((a,b)=>F[m](a)-F[m](b));SIRA[m]=o;o.forEach((r,j)=>(r.kat||={})[m]=j+1)}
const OZ=m=>Object.keys(IL).map(k=>{const I=[...ILCE[k]].sort((a,b)=>a.kat[m]-b.kat[m]);return{k:+k,n:IL[k].n,a:I[0],b:I.at(-1),f:I.at(-1).kat[m]-I[0].kat[m]}}).sort((a,b)=>b.f-a.f);
let m='sege',il=25,sec=null,acikIl=null,kat=5,hedef=null,ozet=OZ(m);
// --- il haritası (kapı açılınca)
const yol=g=>g.r.map(r=>{let x=r[0]/8,y=r[1]/8,p=`M${x.toFixed(1)} ${y.toFixed(1)}`;for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;p+=`L${x.toFixed(1)} ${y.toFixed(1)}`}return p+'Z'}).join('');
const kutu=k=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const r of IL[k].r){let x=r[0]/8,y=r[1]/8;for(let i=0;i<r.length;i+=2){if(i){x+=r[i]/8;y+=r[i+1]/8}a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}}return[a,b,c-a,d-b]};
const yolOn={},ufak=(r,e)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of ilceler[r.i].r){let x=q[0]/8,y=q[1]/8;for(let i=0;i<q.length;i+=2){if(i){x+=q[i]/8;y+=q[i+1]/8}a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}}return Math.max(c-a,d-b)<e*2.6?`<circle cx="${(a+c)/2}" cy="${(b+d)/2}" r="${e*2.2}" fill="none" stroke="#8c1626" stroke-width="${e*.3}"/>`:''};const harita=r=>{const y=yolOn[r.il]||=ILCE[r.il].map(q=>[q.i,yol(ilceler[q.i])]),k=kutu(r.il),e=Math.max(k[2],k[3])*.03;return`<svg viewBox="${k[0]-e} ${k[1]-e} ${k[2]+2*e} ${k[3]+2*e}" role="img" aria-label="${kacis(IL[r.il].n+', '+r.ad)}">${y.map(([i,d])=>`<path d="${d}" fill="${i===r.i?'#8c1626':'#ecdcba'}" stroke="#fbf1da" stroke-width="${e*.22}"/>`).join('')}${ufak(r,e)}</svg>`};
const katYaz=r=>{const v=[say(r.n),yuz(r.uni),yuz(r.okz),say(r.o,1)],A=innerWidth<861?M.dortKisa:M.dort;$('#kat').innerHTML=`${harita(r)}<div><h3>${kacis(r.ad)}</h3><p class="y">${M.yer(IL[r.il].n,r.kat[m])}</p><div class="dort">${v.map((x,i)=>`<div><b>${x}</b>${A[i]}</div>`).join('')}</div></div>`};
// --- gösterge: 180 derecelik ibre
const aci=k=>-90+(k-1)/(N-1)*180;
$('#gos').innerHTML=`<svg viewBox="0 0 430 226" role="img" aria-label="${M.gosAd}"><path d="M15 215A200 200 0 0 1 415 215Z" fill="#1d070b" stroke="#d8a84a" stroke-width="7"/>${[...Array(41)].map((_,i)=>{const a=(180-i*4.5)*Math.PI/180,u=i%8===0;return`<path d="M${215+186*Math.cos(a)} ${215-186*Math.sin(a)}L${215+(u?166:176)*Math.cos(a)} ${215-(u?166:176)*Math.sin(a)}" stroke="#f3d58c" stroke-width="${u?4:1.6}"/>`}).join('')}${[1,200,400,600,800,973].map(k=>{const a=(90-aci(k))*Math.PI/180;return`<text x="${215+143*Math.cos(a)}" y="${220-143*Math.sin(a)-(k===1||k===973?7:0)}">${k}</text>`}).join('')}<g id="ibre"><path d="M209 215L215 44L221 215Z" fill="#e8404f"/></g><circle cx="215" cy="215" r="70" fill="#1d070b" stroke="#d8a84a" stroke-width="4"/></svg><div class="no" id="no"></div>`;
$$('.kapi').forEach((k,i)=>k.innerHTML=`<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#7c5417" stroke-width=".8" vector-effect="non-scaling-stroke">${[...Array(9)].map((_,j)=>{const a=(j*11.25)*Math.PI/180,s=i?1:-1,x=i?0:100;return`<path d="M${x} 200L${x+s*Math.cos(a)*260} ${200-Math.sin(a)*260}"/>`}).join('')}<path d="M6 6H94V194H6Z"/></g></svg>`);
const kapi=o=>{const[a,b]=$$('.kapi');a.style.transform=`translateX(${-o*97}%)`;b.style.transform=`translateX(${o*97}%)`;$('#cam').style.opacity=o>.02?0:1};
const camYaz=v=>{const r=SIRA[m][Math.max(0,Math.min(N-1,Math.round(v)-1))],f=v-Math.floor(v);$('#cam').innerHTML=`<i style="top:${(f*100+50)%100}%"></i><span>${kacis(r.ad)}<small>${IL[r.il].n}</small></span>`};
const goster=v=>{kat=v;$('#no').textContent=say(Math.round(v));$('#ibre').setAttribute('transform',`rotate(${aci(v)} 215 215)`);const c=$('#kab');if(c)c.setAttribute('transform',`translate(0 ${sy(v)})`);camYaz(v)};
// --- bina kesiti
let sy=()=>0;const saft=()=>{const e=$('#saft'),w=e.clientWidth,h=e.clientHeight;if(!w)return;const u=46,a=26;sy=k=>h-a-(k-1)/(N-1)*(h-a-u);const I=[...ILCE[il]].sort((a,b)=>a.kat[m]-b.kat[m]),uc=[I.at(-1),I[0]];
 e.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${M.saftAd}"><text x="10" y="24">${M.saft}</text>${[...Array(98)].map((_,i)=>`<path d="M14 ${sy(i*10+1)}H52" stroke="#4d2028" stroke-width="1"/>`).join('')}<path d="M14 ${u-4}V${h-a+4}M52 ${u-4}V${h-a+4}" stroke="#d8a84a" stroke-width="2"/>${I.map(r=>`<path d="M16 ${sy(r.kat[m])}H50" stroke="#ffd97a" stroke-width="3" class="b" data-i="${r.i}"><title>${kacis(r.ad)}: ${M.kat(r.kat[m])}</title></path>`).join('')}${uc.map((r,j)=>`<text x="58" y="${sy(r.kat[m])+5+(j&&sy(uc[1].kat[m])-sy(uc[0].kat[m])<20?14:0)}">${say(r.kat[m])}</text>`).join('')}<g id="kab" transform="translate(0 ${sy(kat)})"><path d="M20 -9H46V9H20Z" fill="#e8404f" stroke="#ffe9b0" stroke-width="2"/></g></svg>`;$$('.b',e).forEach(b=>b.onclick=()=>ilceAc(+b.dataset.i))};
const pano=()=>{const I=[...ILCE[il]].sort((a,b)=>b.kat[m]-a.kat[m]),iki=I.length>17,s=Math.ceil(I.length/2);$('#pano').innerHTML=`<p>${kacis(IL[il].n)}</p><div class="dgm${iki?' iki':''}"${iki?` style="grid-template-rows:repeat(${s},auto)"`:''}>${I.map(r=>`<button type="button" data-i="${r.i}" aria-pressed="${sec===r}"><i>${say(r.kat[m])}</i><span>${kacis(r.ad)}</span></button>`).join('')}</div>`;$$('button',$('#pano')).forEach(b=>b.onclick=()=>ilceAc(+b.dataset.i))};
// --- yolculuk: kapı kapanır, kabin gider, kapı açılır
let is=0;const yum=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,bekle=(ms,f)=>new Promise(r=>{const no=is,t0=performance.now(),a=t=>{if(no!==is)return r(false);const u=Math.min(1,Math.max(0,(t-t0)/ms));f(u);u<1?requestAnimationFrame(a):r(true)};requestAnimationFrame(a)});
let acik=0;const git=async(r,bas)=>{is++;hedef=r;const h=r.kat[m];if(AZ){goster(h);katYaz(r);acik=1;kapi(1);return}
 if(acik>0){const a=acik;if(!await bekle(330*a,u=>kapi(acik=a*(1-u))))return}if(bas!=null)goster(bas);const k0=kat,d=Math.abs(h-k0);if(d>.5&&!await bekle(500+Math.sqrt(d)*62,u=>goster(k0+(h-k0)*yum(u))))return;goster(h);katYaz(r);if(!await bekle(140,()=>{}))return;await bekle(620,u=>kapi(acik=yum(u)))};
// --- bilgi
const satir=(o,i)=>`<li><button type="button" data-il="${o.k}"><b>${kacis(o.n)}</b><b>${M.arasi(o.f)}</b><span>${kacis(o.a.ad)} ${say(o.a.kat[m])} → ${kacis(o.b.ad)} ${say(o.b.kat[m])}</span></button></li>`;
const bagla=()=>{$$('#a [data-il]').forEach(b=>b.onclick=()=>ilAc(+b.dataset.il));$$('#a [data-n]').forEach(b=>b.onclick=()=>ilceAc(+b.dataset.n));const k=$('#a .kapa');if(k)k.onclick=kapat};
const kapaB=`<button type="button" class="kapa" aria-label="${M.kapat}">×</button>`;
const ilceSat=k=>`<ul class="liste">${[...ILCE[k]].sort((a,b)=>b.kat[m]-a.kat[m]).map(r=>`<li><button type="button" data-n="${r.i}"><b>${kacis(r.ad)}</b><span>${M.kat(r.kat[m])}</span></button></li>`).join('')}</ul>`;
const ozetYaz=()=>{$('#a').innerHTML=(m==='sege'?`<p class="buyuk" style="font-size:40px">${M.ozetB}</p><p class="cumle">${M.ozet}</p><p>${M.ozet2}</p>`:`<p class="cumle">${M.olcu[m]}. ${M.kat(N)}: ${kacis(SIRA[m][N-1].ad)}, ${IL[SIRA[m][N-1].il].n} (${M.ust[m]}).</p>`)+`<h3>${M.uzun}</h3><ul class="liste">${ozet.slice(0,5).map(satir).join('')}</ul><h3>${M.kisa}</h3><ul class="liste">${ozet.slice(-3).reverse().map(satir).join('')}</ul><p class="uyari">${M.uyari}</p>`;bagla()};
const ilYaz=()=>{const o=ozet.find(o=>o.k===il),s=ozet.indexOf(o)+1;$('#a').innerHTML=`<div class="bas"><h2>${kacis(o.n)}</h2>${kapaB}</div><p class="buyuk">${M.arasi(o.f)}</p><p class="cumle">${M.ilC(o.f,`${kacis(o.a.ad)} (${say(o.a.kat[m])})`,`${kacis(o.b.ad)} (${say(o.b.kat[m])})`)}</p><p class="alt1">${M.olcu[m]}. ${M.tek(ILCE[il].length)}. ${M.sirasi(s)}</p><h3>${M.ilinH(o.n)}</h3>${ilceSat(il)}`;bagla()};
const ilceYaz=r=>{const v=[say(r.n),say(r.s),yuz(r.uni),yuz(r.okz),yuz(r.c),yuz(r.y),say(r.o,1)];$('#a').innerHTML=`<div class="bas"><h2>${kacis(r.ad)}, ${kacis(IL[r.il].n)}</h2>${kapaB}</div><p class="buyuk">${M.kat(r.kat[m])}</p><p class="alt1">${M.olcu[m]}</p><h3>${M.ucKat}</h3><dl class="kv">${Object.keys(F).map(q=>`<dt>${M.uc[q]}</dt><dd>${M.kat(r.kat[q])}</dd>`).join('')}</dl><dl class="kv">${v.map((x,i)=>`<dt>${M.kv[i]}</dt><dd>${x}</dd>`).join('')}</dl><button type="button" class="dugme" data-il="${r.il}">${M.ilinH(IL[r.il].n)}</button>`;bagla()};
const adres=()=>{const p=[];if(sec)p.push('n='+sec.i);else if(acikIl)p.push('il='+acikIl);if(m!=='sege')p.push('d='+m);history.replaceState(null,'',p.length?'#'+p.join('&'):location.pathname+location.search)};
function ilAc(k,ad){if(!IL[k])return;il=+k;acikIl=il;sec=null;const o=ozet.find(o=>o.k===il);pano();saft();ilYaz();adres();if(ad!==0)git(o.b,o.a.kat[m])}
function ilceAc(i,t){const r=L[i];if(!r)return;if(il!==r.il){il=r.il;saft()}acikIl=il;sec=r;pano();ilceYaz(r);adres();git(r)}
function kapat(){sec=null;acikIl=null;pano();ozetYaz();adres()}
let tb;const dizi=(v,y)=>{if(!F[v])return;m=v;ozet=OZ(m);$$('#duzen button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));pano();saft();sec?ilceYaz(sec):acikIl?ilYaz():ozetYaz();tb?.();if(!y){adres();git(sec||ozet.find(o=>o.k===il).b)}};
secenek($('#duzen'),v=>dizi(v));
arama($('#ara'),{yer:M.ara,ad:M.araAd,liste:()=>[...iller].sort(siraIl).map(i=>({a:i.n,b:M.il,v:{k:i.k}})).concat(L.map(r=>({a:r.ad,b:IL[r.il].n,ek:IL[r.il].n,v:{i:r.i}}))),sec:v=>v.k?ilAc(v.k):ilceAc(v.i)});
tb=tablo($('#t'),{veri:()=>ozet,sira:5,ilk:20,tikla:o=>{ilAc(o.k);$('#h').scrollIntoView({behavior:AZ?'auto':'smooth',block:'center'})},sutun:[{b:M.tb[0],v:o=>o.n},{b:M.tb[1],v:o=>o.a.ad,y:o=>kacis(o.a.ad)},{b:M.tb[2],v:o=>o.a.kat[m],y:o=>say(o.a.kat[m]),sayi:1},{b:M.tb[3],v:o=>o.b.ad,y:o=>kacis(o.b.ad)},{b:M.tb[4],v:o=>o.b.kat[m],y:o=>say(o.b.kat[m]),sayi:1},{b:M.tb[5],v:o=>o.f,y:o=>say(o.f),sayi:1}]});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}">${kacis(k[0])}</a>: ${kacis(k[2])}</li>`).join('');
const oku=()=>{const q=new URLSearchParams(location.hash.slice(1)),d=q.get('d');if(d&&F[d]&&d!==m)dizi(d,1);if(q.has('n')&&L[+q.get('n')])ilceAc(+q.get('n'));else if(IL[+q.get('il')])ilAc(+q.get('il'));else return false;return true};
$('.yuk').remove();kapi(0);pano();saft();ozetYaz();goster(5);if(!oku())git(ozet.find(o=>o.k===25).b,5);
addEventListener('hashchange',oku);let g0=innerWidth;new ResizeObserver(()=>{saft();if(hedef&&innerWidth!==g0){g0=innerWidth;katYaz(hedef)}}).observe($('#h'));
window.HARITA={yenidenSigdir(){saft()},ilAc,ilceAc,dizi,kapat,git:(a,b)=>git(L.find(r=>r.ad===a),b),L,ozet:()=>ozet,ac:(ad,k)=>ilceAc(L.find(r=>r.ad===ad&&(!k||r.il===k)).i)};
