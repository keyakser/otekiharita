import{$,$$,al,say,cubuklar,cizgi,kacis}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const D=await al('veri.json');
const T={et:{a:'Meat, kebab, köfte',c:'#b3261e'},corba:{a:'Soup',c:'#e58a00'},hamur:{a:'Börek, pide, mantı',c:'#c98b4a'},pilav:{a:'Pilaf, keşkek',c:'#8a7a12'},sebze:{a:'Vegetables, dolma, meze',c:'#3f8a2c'},balik:{a:'Fish',c:'#1f6fb0'},ekmek:{a:'Bread, simit',c:'#7a4a1c'},tatli:{a:'Dessert',c:'#d6477f'},kahvalti:{a:'Honey, butter, yogurt, jam',c:'#c9a400'},icecek:{a:'Drink',c:'#0c8f8c'},cesni:{a:'Pickles, spices',c:'#7b4bb3'}};
const CI='https://ci.turkpatent.gov.tr/',N=D.noktalar;let mal='';
for(const p of N){p.u=[CI+'cografi-isaretler/'+p.ci,...(p.pdf?[CI.slice(0,-1)+p.pdf]:[])];p.ara=[p.diger,p.ic,...(p.m||[])].filter(Boolean).join(' ')}
// tabak: tescilliler dolu, başvurular halka
const tabak=(c,x,y,r,p)=>{const k=T[p.g].c;c.beginPath();c.arc(x,y,r+1.6,0,7);c.fillStyle='#fff';c.fill();c.beginPath();if(p.tes){c.arc(x,y,r,0,7);c.fillStyle=k;c.fill()}else{c.arc(x,y,r-1,0,7);c.lineWidth=2;c.strokeStyle=k;c.stroke()}};
const say1=(L,f)=>{const o={};for(const p of L)for(const k of[].concat(f(p)||[]))o[k]=(o[k]||0)+1;return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const cip=L=>L.length?`<div class="mlz">${L.map(m=>`<button type="button" data-m="${kacis(m)}">${kacis(m)}</button>`).join('')}</div>`:'';
const abc=L=>L.slice().sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
const ozet=(G,S)=>{const t=G.filter(p=>p.tes).length,il=Object.entries(S.SAY).map(([k,v])=>({id:k,a:S.H.il[k].n,v})).sort((a,b)=>b.v-a.v),g=S.grup?T[S.grup].a.toLowerCase():'dishes and foods';
  return`<p class="buyuk">${say(G.length)}</p><p>${mal?`${G.length===1?'entry mentions':'entries mention'} <b>${kacis(mal.toLowerCase())}</b>${S.grup?` (${g})`:''}.`:`${S.grup?'entries: '+g:g}.`} ${say(t)} registered (solid dots). Rings are applications.</p><h3>${mal?'In which provinces most?':'Provinces with the most entries'}</h3>${cubuklar(il.slice(0,12),{tik:true})}${mal||S.grup?`<h3>All</h3>${S.liste(abc(G),60)}`:`<p style="margin-top:16px">Many entries do not mean a richer cuisine; they show the number of applications.</p>`}`};
const kart=p=>`${kv([['Other names',p.diger],['Type in the document',p.bt],['Geographical boundary',p.sin],['Cooking',p.p?.join(', ').toLowerCase().replace(/^./,c=>c.toUpperCase())]])}${p.m?.length?`<h3>Ingredients</h3>${cip(p.m)}`:''}<p class="uyari">${p.tes?`<b>Registered.</b> ${p.ta?'Registered on '+p.ta:'Registered'}${p.no?`, registration no. ${p.no}`:''}.`:`<b>Under application.</b> ${p.ta?'Applied on '+p.ta+'. ':''}Its document has not been published, so its ingredients are not listed here.`}${p.yap?` Applicant: ${kacis(p.yap)}.`:''}</p>${p.pdf?'<p style="margin-top:10px">The recipe and method are in the registration document.</p>':''}`;
const S=await noktaHaritasi({D,noktalar:N,grup:T,simge:tabak,boy:()=>4.6,yay:27,adet:'entries',yer:'Search a dish or place',adEsik:5,ozet,kart,suz:p=>!mal||p.m?.includes(mal),acarken:p=>{if(mal&&!p.m?.includes(mal))malSec('',1)},
 bagla:()=>$$('#a [data-m]').forEach(b=>b.onclick=()=>malSec(b.dataset.m)),
 ilKart:(k,L)=>{const g=say1(L,p=>p.g),m=say1(L,p=>p.m).slice(0,8);return L.length?`<h3>What is here?</h3>${cubuklar(g.map(([a,v])=>({a:T[a].a,v,c:T[a].c})))}${m.length&&!mal?`<h3>Most frequent ingredients</h3>${cip(m.map(x=>x[0]))}`:''}`:''},
 harita:{ad:'Food map. Use the search on the left to choose a dish.',renk:{deniz:'#cfe3e4',komsu:'#f3e6d6',kara:'#fffaf3',sinir:'#a8714a66',ilce:'#a8714a2a',kabartma:.38,yazi:'#33150a',hale:'#fffaf3f0',vurgu:'#33150a'}},
 tablo:H=>({sutun:[{b:'Name',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Province',v:p=>H.il[p.il]?.n||''},{b:'District',v:p=>p.ic||'',y:p=>kacis(p.ic||'–')},{b:'Type',v:p=>T[p.g].a},{b:'Status',v:p=>p.tes?'Registered':'Application'}],sira:0,yon:1,ilk:15})});
const sel=$('#mal');sel.innerHTML='<option value="">All ingredients</option>'+D.mal.slice().sort((a,b)=>a[0].localeCompare(b[0],'tr')).map(([a,n])=>`<option value="${kacis(a)}">${kacis(a)} (${say(n)})</option>`).join('');
function malSec(m,sus){mal=m;sel.value=m;if(!sus)S.ozet()}
sel.onchange=()=>{malSec(sel.value);NH.H.basa()};
// malzeme malzeme: en çok hangi illerde
$('#maAlt').textContent=`We scanned the definitions and ingredient lists of ${say(N.filter(p=>p.pdf&&p.m?.length).length)} dishes with published documents. Tap an ingredient to see it on the map.`;
$('#ma').innerHTML=D.mal.slice(0,24).map(([m,n])=>{const il=say1(N.filter(p=>p.m?.includes(m)),p=>p.il).slice(0,3);return`<div><h3><button type="button" data-m="${kacis(m)}">${kacis(m)}</button></h3><p>In ${say(n)} entries. Most in ${il.map(([k,v])=>`${S.H.il[k].n} (${v})`).join(', ')}.</p></div>`}).join('');
$$('#ma [data-m]').forEach(b=>b.onclick=()=>{malSec(b.dataset.m);yukari()});
{const Y=D.yil,b=Y.reduce((a,x)=>x[1]>a[1]?x:a);$('#yiAlt').textContent=`The first dishes were registered in ${Y[0][0]}. The most registrations were in ${b[0]}: ${say(b[1])}. ${Y[Y.length-1][0]} runs through December.`;$('#yi').innerHTML=cizgi(Y,{w:900,h:230,ad:'Dishes and foods registered per year',yaz:v=>say(v)+' registrations'})}
$('#tAlt').textContent=`${say(N.length)} entries. Tap a name to open it on the map.`;
