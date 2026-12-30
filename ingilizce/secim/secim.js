import{$,$$,harita,al,say,yuz,kacis,arama,zaman,cubuklar,cizgi,tablo,notlar,secenek,kaynakBagi,icinde,siraIl}from'../ortak/harita.js';
import{yukari}from'../ortak/nokta.js';
const D=await al('veri.json');let IC=null;
const TUR={mv:'Parliament',cb:'President',ref:'Referendum',bb:'Mayor',igm:'Provincial council'};
const L=Object.fromEntries(Object.keys(TUR).map(t=>[t,D.secim.filter(s=>s.tur===t)])),BY=Object.fromEntries(D.secim.map(s=>[s.id,s]));
let tur='mv',s=L.mv[L.mv.length-1],kip='birinci',sec=null,il=null,ilce=null,duz='il',Z=null;
// --- renk
const on=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kar=(h,o)=>'rgb('+on(h).map(v=>Math.round(255-(255-v)*o)).join()+')';
const ton=(p,taban)=>Math.max(.3,Math.min(1,.3+(p-taban)/(taban>40?45:42)*.7));
const kIl=k=>s.il[k]?k:s.yok?.[k]?.[0],V=k=>s.il[kIl(k)],pay=(v,n)=>v?.[5].find(q=>q[0]===n)?.[2]??0;
const taban=()=>s.p.length===2?48:20;
const renkle=(v,P,y)=>{ // y(partiNo)=yüzde
  if(!v)return null;if(kip==='katilim'){const k=v.kat;return k==null?'#e3e8ee':kar('#1c5fae',Math.max(.08,Math.min(1,(k-55)/40)))}
  if(sec){const n=P.findIndex(p=>p[3]===sec);const o=n<0?0:y(n);return o?kar(P[n][2],.08+Math.min(1,o/(enc||1))*.92):'#eef1f4'}
  return v.w==null?'#e3e8ee':kar(P[v.w][2],ton(y(v.w)||0,taban()))};
let enc=1;const hesapla=()=>{if(sec){const n=s.p.findIndex(p=>p[3]===sec);enc=Math.max(1,...Object.values(s.il).map(v=>pay(v,n)))}};
const ilceler=()=>duz==='ilce'&&IC?.[s.id];
const H=await harita({el:$('#h'),ad:'Election map. Use the search box on the left to choose a province.',pay:()=>innerWidth>860?{s:30,g:60,u:40,a:130}:{s:8,g:8,u:14,a:170},ilceSinir:1.6,
  renk:{deniz:'#dfe8f0',komsu:'#e9eef3',kara:'#eef1f4',sinir:'#ffffffd0',ilce:'#ffffff80',kabartma:.18,yazi:'#101c2b',hale:'#ffffffd8',vurgu:'#101c2b'},
  ilRengi:i=>{const v=V(i.k);return v?renkle({w:v[4],kat:v[3]},s.p,n=>pay(v,n)):'#e3e8ee'},
  ilceRengi:i=>{const C=ilceler();if(!C)return null;const v=C.d[i.no??=H.ilceler.indexOf(i)];if(!v)return'#e3e8ee';return renkle({w:v[2],kat:v[0]},C.p,n=>(v[3].find(q=>q[0]===n)?.[1]||0)/v[1]*100)},
  ciz(c,H){if(ilce!=null&&H.ilceler){c.strokeStyle='#101c2b';c.lineWidth=2.4/H.g.s;c.stroke(H.ilceler[ilce].p)}},
  isabet:(x,y,H)=>{if(!ilceler()||!H.ilceler)return null;const n=H.ilceler.findIndex(i=>icinde(i,x,y));return n<0?null:{ic:n,il:H.ilceler[n].k,no:'c'+n}},
  ipucu:q=>{if(q.ic!=null){const C=ilceler(),v=C?.d[q.ic];return`<b>${kacis(ilceAd(q.ic))}</b>${v?`${kacis(C.p[v[2]][0])} ${yuz(v[3].find(z=>z[0]===v[2])?.[1]/v[1]*100)}`:'No record'}`}
    const v=V(q.il);return`<b>${H.il[q.il].n}</b>${!v||v[4]==null?'No record':kip==='katilim'?`Turnout ${yuz(v[3])}`:sec&&s.p.some(p=>p[3]===sec)?`${kacis(s.p.find(p=>p[3]===sec)[0])} ${yuz(pay(v,s.p.findIndex(p=>p[3]===sec)))}`:`${kacis(s.p[v[4]][0])} ${yuz(pay(v,v[4]))}`}`},
  tikla:q=>{if(q?.ic!=null)ilceAc(q.ic);else if(q?.il)ilAc(q.il);else ozet()}});
const ilceAd=n=>{const v=ilceler()?.d[n];return v?.[4]||H.ilceler[n].n};
// --- panel
const yaz=h=>{const A=$('#a');A.innerHTML=h;A.scrollTop=0;const x=$('.kapa',A);if(x)x.onclick=()=>ilce!=null&&il?ilAc(il):ozet();
  $$('.cubuk button',A).forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v[0]==='i')ilAc(+v.slice(1),1);else partiSec(v.slice(1))});
  $$('[data-s]',A).forEach(b=>b.onclick=()=>secimAc(BY[b.dataset.s]));const g=$('.geri',A);if(g)g.onclick=()=>partiSec(null)};
const tepe=(a,b)=>`<div class="bas"><div><h2>${kacis(a)}</h2>${b?`<p class="alt1">${kacis(b)}</p>`:''}</div><button class="kapa" aria-label="Close">×</button></div>`;
const sonuc=(q,P,tik,n=8)=>{const A=q.filter(x=>x[1]),B=A.slice(0,n),k=A.slice(n),t=k.reduce((a,x)=>a+(x[2]||0),0);return cubuklar([...B.map(x=>({id:'p'+P[x[0]][3],a:P[x[0]][0]+(x[3]?`, ${say(x[3])} ${x[3]===1?'seat':'seats'}`:''),v:x[2]??0,c:P[x[0]][2]})),...(k.length&&t>=.05?[{id:'p',a:`${k.length} others`,v:t,c:'#97a0aa'}]:[])],{tik,yaz:v=>yuz(v)})};
const katYaz=(k,o)=>k!=null?`<p style="margin-top:12px">Turnout ${yuz(k)}${o?`, ${say(o)} people voted`:''}.</p>`:'';
function ozet(){il=ilce=null;H.secili=null;H.kirlet();history.replaceState(null,'',location.pathname+location.search);const u=s.ulke,say1={};for(const k in s.il){const w=s.il[k][4];if(w!=null)say1[w]=(say1[w]||0)+1}
  const K=Object.entries(say1).map(([w,n])=>[+w,n]).sort((a,b)=>b[1]-a[1]);let h=`<h2>${kacis(s.ad)}</h2><p class="alt1">${s.gun}</p>`;
  if(sec){const n=s.p.findIndex(p=>p[3]===sec);if(n<0)h+=`<p class="uyari">The party you chose is not in this election.</p>`;else{const T=Object.keys(s.il).map(k=>({id:'i'+k,a:H.il[k].n,v:pay(s.il[k],n),c:s.p[n][2]})).filter(x=>x.v).sort((a,b)=>b.v-a.v),q=u.p.find(x=>x[0]===n);
    h+=`<p class="tur"><i style="background:${s.p[n][2]}"></i>${kacis(s.p[n][1])}</p>${q?.[2]?`<p class="buyuk">${yuz(q[2])}</p><p>${say(q[1])} votes${q[3]!=null?`, ${say(q[3])} ${q[3]===1?'seat':'seats'}`:''}</p>`:''}<h3>Provinces with its highest share</h3>${cubuklar(T.slice(0,12),{tik:true,yaz:v=>yuz(v)})}`}h+=`<button type="button" class="dugme geri">Back to all parties</button>`;return yaz(h)}
  if(s.soru)h+=`<p style="margin-top:10px"><b>Question:</b> ${kacis(s.soru)}</p>`;
  if(kip==='katilim'){const T=Object.keys(s.il).map(k=>({id:'i'+k,a:H.il[k].n,v:s.il[k][3]})).filter(x=>x.v!=null).sort((a,b)=>b.v-a.v);h+=u.katilim!=null?`<p class="buyuk">${yuz(u.katilim)}</p><p>turnout</p>`:'';return yaz(h+(T.length?`<h3>Highest</h3>${cubuklar(T.slice(0,7),{tik:true,en:100,yaz:v=>yuz(v)})}<h3>Lowest</h3>${cubuklar(T.slice(-7).reverse(),{tik:true,en:100,yaz:v=>yuz(v)})}`:'<p class="uyari">No turnout record for this election.</p>'))}
  if(u.p?.some(x=>x[2]))h+=`<h3>Turkey</h3>${sonuc(u.p,s.p,true)}`;
  h+=`<h3>${s.tur==='bb'?'How many provinces’ mayoralties did each win?':'First in how many provinces?'}</h3>${cubuklar(K.map(([w,n])=>({id:'p'+s.p[w][3],a:s.p[w][0],v:n,c:s.p[w][2]})),{tik:true})}${katYaz(u.katilim,u.oy)}${s.metin?`<p class="metin">${kacis(s.metin)}</p>`:''}${s.not?`<p class="uyari">${kacis(s.not)}</p>`:''}${kaynakBagi(s.u)}`;yaz(h)}
const gecmis=k=>{const G=L[tur].map(e=>{const v=e.il[k];if(!v||v[4]==null)return'';const p=e.p[v[4]];return`<li><button type="button" data-s="${e.id}"${e===s?' aria-current="true"':''}><b>${etk(e)}</b><span><i class="ren" style="background:${p[2]}"></i>${kacis(p[0])} ${yuz(pay(v,v[4]),0)}</span></button></li>`}).reverse().join('');return`<h3>Winners in this province</h3><ul class="liste gec">${G}</ul>`};
function ilAc(k,git){il=k;ilce=null;H.secili=k;H.kirlet();history.replaceState(null,'',`#il=${k}&s=${s.id}`);const v=V(k),K=D.kurulus[k],yok=!s.il[k]&&s.yok?.[k];
  let h=tepe(H.il[k].n,s.ad);if(yok)h+=`<p class="uyari">${kacis(K?.[2]||'This province did not exist that year.')} The result below is that of ${yok.map(q=>H.il[q].n).join(' and ')}${yok.length>1?'; only the first is shown':''}.</p>`;
  if(!v||v[4]==null)h+=`<p>This province’s result could not be read from the source.</p>${v?.[6]?`<p class="uyari">${kacis(v[6])}</p>`:''}`;
  else{const p=s.p[v[4]];h+=`<p class="tur"><i style="background:${p[2]}"></i>${kacis(p[1])}</p>${tur==='bb'?`<p class="alt1">Metropolitan or provincial center municipality</p>`:''}${sonuc(v[5],s.p,true,10)}${katYaz(v[3],v[1])}${v[6]?`<p class="uyari">${kacis(v[6])}</p>`:''}`;
    if(s.yenile?.il===k){const y=s.yenile;h+=`<h3>Election rerun on ${y.gun}</h3>${sonuc(y.d[5],y.p,false,4)}<p style="margin-top:10px">${kacis(y.metin)}</p>`}
    const C=ilceler();if(C&&H.ilceler){const T={};H.ilceler.forEach((i,n)=>{if(i.k===k&&C.d[n])T[C.d[n][2]]=(T[C.d[n][2]]||0)+1});h+=`<h3>${tur==='bb'?'District municipalities':'Winners in the districts'}</h3>${cubuklar(Object.entries(T).map(([w,n])=>({a:C.p[w][0],v:n,c:C.p[w][2]})).sort((a,b)=>b.v-a.v))}`}}
  yaz(h+gecmis(k)+kaynakBagi(s.u));if(git)H.ilGit(k)}
function ilceAc(n){const C=ilceler(),v=C?.d[n];il=H.ilceler[n].k;ilce=n;H.secili=il;H.kirlet();let h=tepe(ilceAd(n),H.il[il].n+', '+s.ad);
  h+=v?`<p class="tur"><i style="background:${C.p[v[2]][2]}"></i>${kacis(C.p[v[2]][1])}</p>${tur==='bb'?'<p class="alt1">District mayoralty</p>':''}${sonuc(v[3].map(q=>[q[0],q[1],q[1]/v[1]*100]),C.p,false,12)}${katYaz(v[0])}<p>${say(v[1])} valid votes.</p>`:'<p>This district’s result in that election is not listed separately.</p>';yaz(h)}
// --- seçimler
const etk=e=>e.id==='mv2015h'?'June 2015':e.id==='mv2015k'?'Nov. 2015':e.id==='cb2023t1'?'2023, 1st round':e.id==='cb2023t2'?'2023, 2nd round':String(e.yil);
const tazele=()=>{hesapla();leg();H.kirlet();if(ilce!=null&&ilceler())ilceAc(ilce);else if(il)ilAc(il);else ozet();tabloyu()};
function partiSec(p){sec=p||null;if(sec&&kip==='katilim')kipYaz('birinci');il=ilce=null;tazele()}
const VAR={ref2017:1,mv2018:1,cb2018:1,mv2023:1,cb2023t1:1,cb2023t2:1,yerel2019:1,yerel2024:1};
async function duzey(){if(duz==='ilce'&&!IC){IC=await al('ilce.json');if(!H.ilceler)await H.ilceYukle()}}
const kipYaz=k=>{kip=k;kipler()};
function kipler(){const v=VAR[s.id];if(!v)duz='il';$('#kip').innerHTML=[['birinci','Winner'],['katilim','Turnout']].map(([a,b])=>`<button type="button" data-v="${a}" aria-pressed="${kip===a}">${b}</button>`).join('')+(v?`<button type="button" data-d aria-pressed="${duz==='ilce'}">By district</button>`:'')}
$('#kip').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v){kip=b.dataset.v;if(kip==='katilim')sec=null}else{duz=duz==='ilce'?'il':'ilce';ilce=null;await duzey()}kipler();tazele()};
function secimAc(e){s=e;if(tur!==e.tur){tur=e.tur;turler();surgu()}Z.kur(L[tur].indexOf(e))}
const turler=()=>{$('#tur').innerHTML=Object.entries(TUR).map(([k,a])=>`<button type="button" data-v="${k}" aria-pressed="${k===tur}">${a}</button>`).join('')};
function surgu(){Z?.dur();const Q=L[tur],n=Q.length-1,dar=innerWidth<700,I=[0,Math.round(n/2),n];Z=zaman($('#z'),{bas:0,son:n,deger:Q.indexOf(s),hiz:1100,yaz:i=>etk(Q[i]),isaret:dar||n<6?[0,n]:I,degis:i=>{s=Q[i];kipler();if(duz==='ilce')duzey().then(tazele);else tazele()}})}
$('#tur').onclick=e=>{const b=e.target.closest('button');if(!b)return;tur=b.dataset.v;s=L[tur][L[tur].length-1];ilce=null;if(sec&&!s.p.some(p=>p[3]===sec))sec=null;turler();surgu();kipler();(duz==='ilce'?duzey():Promise.resolve()).then(tazele)};
function leg(){const G=$('#leg');if(kip==='katilim'){G.innerHTML=`<span class="gec1" style="--a:${kar('#1c5fae',.08)};--b:#1c5fae">55%<i></i>95%</span>`;return}
  if(sec){const p=s.p.find(q=>q[3]===sec);G.innerHTML=p?`<span class="gec1" style="--a:${kar(p[2],.08)};--b:${p[2]}">${kacis(p[0])} 0%<i></i>${yuz(enc,0)}</span>`:'<span>Not in this election</span>';return}
  const C=ilceler(),P=C?C.p:s.p,A={};for(const v of C?Object.values(C.d):Object.values(s.il)){const w=C?v[2]:v[4];if(w!=null)A[w]=(A[w]||0)+1}
  G.innerHTML=Object.entries(A).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([w,n])=>`<span><i style="background:${P[w][2]}"></i>${kacis(P[w][0])}</span>`).join('')+(Object.keys(A).length>8?'<span>and others</span>':'')}
let tabloyu=()=>{};{const ik=v=>v?.[5].find(q=>q[0]!==v[4]);
  tabloyu=()=>{$('#tAlt').textContent=`${s.ad}. Open another election above and the table changes too.`;tablo($('#t'),{sutun:[{b:'Province',v:k=>H.il[k].n},{b:'First',v:k=>s.il[k][4]!=null?s.p[s.il[k][4]][0]:'',y:k=>s.il[k][4]!=null?`<i class="ren" style="background:${s.p[s.il[k][4]][2]}"></i>${kacis(s.p[s.il[k][4]][0])}`:'–'},{b:'Votes',v:k=>s.il[k][4]!=null?pay(s.il[k],s.il[k][4]):null,y:k=>s.il[k][4]!=null?yuz(pay(s.il[k],s.il[k][4])):'–',sayi:1},{b:'Second',v:k=>{const q=ik(s.il[k]);return q?s.p[q[0]][0]:''},y:k=>{const q=ik(s.il[k]);return q?kacis(s.p[q[0]][0])+' '+yuz(q[2]):'–'}},{b:'Turnout',v:k=>s.il[k][3],y:k=>yuz(s.il[k][3]),sayi:1}],veri:()=>Object.keys(s.il),sira:0,yon:1,ilk:12,tikla:k=>{ilAc(+k,1);yukari()}})}}
// --- alt bölümler
{const M=L.mv;$('#oyAlt').textContent='Nationwide votes in general elections. Click a row to open that election on the map.';
  $('#oy').innerHTML=`<div class="yig">${M.map(e=>{const Q=e.ulke.p.filter(q=>q[2]),B=Q.filter(q=>q[2]>=4),o=Math.max(0,100-B.reduce((a,q)=>a+q[2],0));return`<button type="button" data-s="${e.id}"><b>${etk(e)}</b><span>${B.map(q=>{const p=e.p[q[0]],[r,g,b]=on(p[2]),k=(r*299+g*587+b*114)/1000>150;return`<i style="flex:${q[2]};background:${p[2]};color:${k?'#101c2b':'#fff'}" title="${kacis(p[1])} ${yuz(q[2])}">${q[2]>=9?`<em>${kacis(p[0])}</em> ${say(Math.round(q[2]))}`:''}</i>`}).join('')}${o>.3?`<i style="flex:${o};background:#c9d1d9" title="Others ${yuz(o)}"></i>`:''}</span></button>`}).join('')}</div>`;
  $('#oy').onclick=e=>{const b=e.target.closest('[data-s]');if(b){il=ilce=null;sec=null;secimAc(BY[b.dataset.s]);yukari()}};
  const K=M.filter(e=>e.ulke.katilim).map(e=>[e.id==='mv2015k'?2015.6:e.yil,e.ulke.katilim]),az=K.reduce((a,b)=>b[1]<a[1]?b:a),ck=K.reduce((a,b)=>b[1]>a[1]?b:a);
  $('#kaAlt').textContent=`In general elections, the lowest turnout was ${yuz(az[1])} in ${Math.floor(az[0])} and the highest ${yuz(ck[1])} in ${Math.floor(ck[0])}.`;
  $('#ka').innerHTML=cizgi(K,{w:900,h:260,alt:50,ad:'Turnout, percent',yaz:v=>yuz(v)})}
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>${k[2]?': '+kacis(k[2]):''}</li>`).join('')+'<li>Relief: Mapzen/AWS Terrain Tiles. Province and district boundaries: geoBoundaries (CC BY 4.0).</li>';
arama($('#ara'),{yer:'Search provinces',ad:'Search provinces',liste:()=>H.iller.slice().sort(siraIl).map(i=>({a:i.n,b:'province',v:i.k})),sec:k=>ilAc(k,1)});
$('.yuk')?.remove();{const m=/^#il=(\d+)(?:&s=(\w+))?/.exec(location.hash);if(m){if(BY[m[2]]){s=BY[m[2]];tur=s.tur}if(H.il[m[1]])il=+m[1]}}
turler();surgu();kipler();tazele();if(il)H.ilGit(il);H.ilceYukle();
window.SECIM={get s(){return s},ac:secimAc,ilAc,partiSec,H};
