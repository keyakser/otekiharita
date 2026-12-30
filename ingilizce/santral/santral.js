import{$,$$,al,say,cubuklar,kacis,kaynakBagi,zaman,tablo,secenek}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const[D,M]=await Promise.all([al('veri.json'),al('metin.json')]),SON=2026,BAS=1955;let yil=SON,kip='var',hazir=false;
const T={yerli:{a:'Domestic coal',c:'#c98a5b'},ithal:{a:'Imported coal',c:'#d5d9dd'},gaz:{a:'Natural gas',c:'#ff7a2f'},hes:{a:'Hydroelectric',c:'#3d9dff'},res:{a:'Wind',c:'#5fe3cd'},ges:{a:'Solar',c:'#ffe600'},jeo:{a:'Geothermal',c:'#ff5c86'},bio:{a:'Biomass, landfill gas',c:'#83d644'},nuk:{a:'Nuclear',c:'#c493ff'},diger:{a:'Fuel oil, waste heat',c:'#8b98a3'}};
const DR={durmus:'Stopped',yapim:'Under construction',plan:'Planned',aski:'Shelved',iptal:'Canceled',dava:'In court'},durum=p=>DR[p.d]||'Operating';
for(const p of D.noktalar){const[m,u,n]=M[p.id];p.metin=m;p.u=u.map(x=>typeof x==='number'?D.uz[x]:'https://www.gem.wiki/'+x.slice(1));
  p.not=n?.[0]==='#'?`The source gives no name for this plant; it appears as “${n.slice(1)}”. It is therefore listed under its district name.`:n;p.ara=[p.ic,p.s,p.l].filter(Boolean).join(' ')}
const mw=n=>n==null?'Capacity unknown':say(n,n<100&&n%1?1:0)+' MW',top=L=>L.reduce((a,p)=>a+(p.w||0),0);
const kipi=p=>!p.d||p.d==='durmus'?'var':p.d==='iptal'||p.d==='aski'?'iptal':'plan';
const gor=p=>kipi(p)===kip&&(kip!=='var'||(p.yl?p.yl<=yil:yil===SON));
// İşaretler: güneş kare, rüzgâr üç kanat, su damla, ötekiler daire. Kurulmamış olanın yalnız çizgisi var, vazgeçilenin üstü çizili.
const yol=(c,x,y,r,g)=>{c.beginPath();if(g==='ges'){const q=r*.88;c.rect(x-q,y-q,q*2,q*2)}else if(g==='hes'&&r>4){c.moveTo(x,y-r*1.35);c.bezierCurveTo(x+r*.55,y-r*.6,x+r,y-r*.1,x+r,y+r*.3);c.arc(x,y+r*.3,r,0,Math.PI);c.bezierCurveTo(x-r,y-r*.1,x-r*.55,y-r*.6,x,y-r*1.35)}else c.arc(x,y,r,0,7)};
const simge=(c,x,y,r,p)=>{const k=T[p.g].c,ici=!p.d;
  if(p.g==='res'&&ici&&r>3.2){c.lineCap='round';for(const[w,s]of[[r*.62+2,'#101820'],[r*.62,k]]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();for(let i=0;i<3;i++){const a=-Math.PI/2+i*2.0944+(p.no%6)*.18;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*1.25,y+Math.sin(a)*r*1.25)}c.stroke()}return}
  yol(c,x,y,r,p.g);if(ici){c.fillStyle=k;c.fill();c.lineWidth=r>4?1.6:.8;c.strokeStyle='#101820';c.stroke();return}
  c.fillStyle='#101820c0';c.fill();c.lineWidth=2.2;c.strokeStyle=k;if(p.d==='plan'||p.d==='dava')c.setLineDash([4,3]);c.stroke();c.setLineDash([]);
  if(p.d==='iptal'||p.d==='aski'){c.beginPath();c.moveTo(x-r*.7,y+r*.7);c.lineTo(x+r*.7,y-r*.7);c.stroke()}};
const boy=p=>(p.d?3.2:p.g==='ges'?1.45:1.8)+Math.sqrt(p.w||(p.d?20:1))*.33;
const turler=L=>Object.entries(T).map(([g,t])=>({id:g,a:t.a,c:t.c,v:top(L.filter(p=>p.g===g))})).filter(x=>x.v).sort((a,b)=>b.v-a.v);
const K=Object.fromEntries(D.ulusal.kurulu.map(q=>[q.y,q])),buyukler=L=>L.slice().sort((a,b)=>(b.w||0)-(a.w||0));
const BAS2={var:'plants',plan:'projects under construction, planned or in court',iptal:'canceled or shelved projects'};
const ozet=(L,S)=>{const g=S.grup,il={};for(const p of L)il[p.il]=(il[p.il]||0)+(p.w||0);const I=Object.entries(il).map(([k,v])=>({id:k,a:S.H.il[k].n,v})).sort((a,b)=>b.v-a.v);
  if(!L.length)return`<p>No ${g?T[g].a.toLocaleLowerCase('en')+' ':''}records ${kip==='var'?'in '+yil:'here'}.</p>`;
  const r=!g&&kip==='var'&&K[yil];
  return`<p class="buyuk">${say(top(L))}</p><p>megawatts (MW). The map shows ${say(L.length)} ${g?T[g].a.toLocaleLowerCase('en')+(L.length===1?' record':' records'):BAS2[kip]}${kip==='var'&&yil<SON?` opened by ${yil}`:''}.</p>${r?`<p>The TEİAŞ figure for the end of ${yil} is ${say(r.toplam)} MW.${yil<2000?' The total differs because capacity added to plants later is counted on the map from the start.':''}</p>`:!g&&kip==='var'?`<p>The official total at the end of November 2026 is ${say(D.ulusal.kasim2026.toplam)} MW. The gap is mostly small solar plants on rooftops and fields.</p>`:''}${g?'':`<h3>From what?</h3>${cubuklar(turler(L),{yaz:v=>say(v)+' MW'})}`}<h3>Largest</h3>${S.liste(buyukler(L),8)}<h3>Provinces with the most capacity</h3>${cubuklar(I.slice(0,8),{tik:true,yaz:v=>say(v)+' MW'})}`};
const kart=p=>`<p class="buyuk">${p.w!=null?say(p.w,p.w<100&&p.w%1?1:0):'?'}</p><p>${p.w!=null?'megawatts (MW)':'Capacity not given in the sources'}</p>${p.dv?`<p class="uyari">${kacis(p.dv)}</p>`:''}${kv([['Status',durum(p)],['Opened',p.yl],['Owner',p.s],['License',p.l],['Privatization',p.oz]])}<p class="metin">${kacis(p.metin)}</p>${p.not?`<p class="alt1" style="margin-top:12px">${kacis(p.not)}</p>`:''}`;
const ilNo=y=>Array.isArray(y[2])?y[2]:[y[2]];
const ilKart=(k,L,S)=>{const Q=D.yersiz.filter(y=>ilNo(y).includes(k)&&(!S.grup||y[3]===S.grup)&&y[5]<=yil);
  return`${L.length?`<p class="buyuk">${say(top(L))}</p><p>megawatts (MW)${kip==='var'?'':', '+BAS2[kip]}</p>${S.grup?'':cubuklar(turler(L),{yaz:v=>say(v)+' MW'})}`:''}${kip==='var'&&Q.length?`<p class="uyari">Another ${say(Q.length)} licensed ${Q.length===1?'plant is':'plants are'} not on the map because no location was found: ${say(Q.reduce((a,y)=>a+y[4],0))} MW. See the list below.</p>`:''}`};
for(const p of D.noktalar){p.alt=[p.ic,null].filter(Boolean).join('');p.sag=mw(p.w)}
let ILW={},EN=1;
const S=await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy,yay:0,adEsik:7,adet:'plants',yer:'Search plant, company or province',ozet,kart,ilKart,suz:gor,
  acarken:p=>{const k=kipi(p);if(k!==kip)kipSec(k,1);if(k==='var'&&!gor(p)){yil=p.yl?Math.max(p.yl,BAS):SON;Z?.kur(yil)}},
  hazir:G=>{ILW={};for(const p of G)ILW[p.il]=(ILW[p.il]||0)+(p.w||0);EN=Math.max(1,...Object.values(ILW))},
  ipucu:(q,H)=>q.il?`<b>${H.il[q.il].n}</b><span>${ILW[q.il]?say(ILW[q.il])+' MW':'No records'}</span>`:'',
  harita:{ad:'Map of power plants. Use the search on the left to select a plant.',renk:{deniz:'#0a1016',komsu:'#141d25',kara:'#1b2731',sinir:'#4f6474',ilce:'#ffffff14',kabartma:.35,yazi:'#f2f7fb',hale:'#101820e6',vurgu:'#ffffff'}},
  tablo:H=>({sutun:[{b:'Plant',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Province',v:p=>H.il[p.il].n},{b:'Type',v:p=>T[p.g].a},{b:'Status',v:p=>durum(p)},{b:'Opened',v:p=>p.yl??null,y:p=>p.yl??'–',sayi:1},{b:'MW',v:p=>p.w??null,y:p=>p.w==null?'–':say(p.w,p.w<100&&p.w%1?1:0),sayi:1}],sira:5,yon:-1,ilk:20})});
for(const p of D.noktalar)p.alt=[p.ic,S.H.il[p.il]?.n].filter((x,i,a)=>x&&a.indexOf(x)===i).join(', ');
const tazele=()=>{if(S.sec&&gor(S.sec))S.ac(S.sec);else if(S.il)S.ilAc(S.il);else S.ozet()};
var Z=zaman($('#z'),{bas:BAS,son:SON,deger:yil,hiz:320,isaret:[1960,1980,2000,2020],degis:y=>{yil=y;S.hazirla();tazele()}});
function kipSec(k,sus){if(k===kip)return;kip=k;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));$('#z').hidden=k!=='var';if(hazir)leg();if(!sus){S.hazirla();if(S.il)S.ilAc(S.il);else S.ozet()}}
secenek($('#kip'),k=>kipSec(k));
const orn=(g,d,r=7)=>{const e=document.createElement('canvas');e.width=e.height=44;e.style.cssText='width:22px;height:22px;flex:none';const c=e.getContext('2d');c.scale(2,2);simge(c,11,11.5,r,{g,d,no:0});return`<img alt="" width="22" height="22" src="${e.toDataURL()}">`};
const leg=()=>{$('#leg').innerHTML=(kip==='var'?[['ges',,'Solar'],['res',,'Wind'],['hes',,'Water'],['gaz',,'Other'],['gaz','durmus','Stopped']]:kip==='plan'?[['gaz','yapim','Under construction'],['gaz','plan','Planned or in court']]:[['gaz','iptal','Dropped']]).map(([g,d,a])=>`<span>${orn(g,d)}${a}</span>`).join('')+'<span>Larger symbol, more capacity</span>'};
hazir=true;leg();
// yıl yıl: üst üste alan grafiği
{const RK={komur:['Coal','#c98a5b'],gaz:['Natural gas','#ff7a2f'],cok:['Multi-fuel','#b5532a'],sivi:['Fuel oil','#8b98a3'],atik:['Biomass, waste','#83d644'],hidro:['Water','#3d9dff'],jeo:['Geothermal','#ff5c86'],ruzgar:['Wind','#5fe3cd'],jeoruzgar:['Geothermal and wind','#5fe3cd'],gunes:['Solar','#ffe600']},U=D.ulusal;let ne='uretim';
  const ciz=()=>{const L=U[ne],A=Object.keys(RK).filter(k=>L.some(q=>q[k])),dar=innerWidth<700,W=dar?350:1200,H=dar?290:430,SL=dar?36:58,en=ne==='uretim'?400000:140000,adim=ne==='uretim'?100000:35000,X=y=>SL+(y-1970)/55*(W-SL-12),Yk=v=>H-34-v/en*(H-54),al2=L.map(()=>0);let s='';
    for(let v=0;v<=en;v+=adim)s+=`<line x1="${SL}" x2="${W-12}" y1="${Yk(v)}" y2="${Yk(v)}" stroke="#364857"/><text x="${SL-7}" y="${Yk(v)+5}" text-anchor="end">${say(v/1000)}</text>`;
    for(const k of A){const u=L.map((q,i)=>al2[i]+(q[k]||0));s+=`<path fill="${RK[k][1]}" stroke="#101820" stroke-width="1" d="M${L.map((q,i)=>X(q.y)+' '+Yk(u[i])).join('L')}L${L.map((q,i)=>X(q.y)+' '+Yk(al2[i])).reverse().join('L')}Z"/>`;u.forEach((v,i)=>al2[i]=v)}
    for(const y of dar?[1970,1990,2010,2025]:[1970,1980,1990,2000,2010,2020,2025])s+=`<text x="${X(y)}" y="${H-10}" text-anchor="${y===2025?'end':'middle'}">${y}</text>`;
    $('#yi').innerHTML=`<div class="sec" id="ne" role="group" aria-label="Chart"><button data-v="uretim" aria-pressed="${ne==='uretim'}">Electricity generated</button><button data-v="kurulu" aria-pressed="${ne==='kurulu'}">Plant capacity</button></div><p class="oku"></p><svg class="yg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ne==='uretim'?'Electricity generation by source, billion kilowatt-hours':'Installed capacity by source, thousand megawatts'}, 1970–2025">${s}<line class="im" y1="16" y2="${H-34}" stroke="#fff" stroke-width="2"/></svg><p class="kay">${ne==='uretim'?'Billion kilowatt-hours.':'Thousand megawatts.'} Move over the chart to see a year.</p>${kaynakBagi(U.u)}`;
    const oku=y=>{const q=L[y-1970],t=q.toplam;$('.oku',$('#yi')).innerHTML=`<strong>${y}: ${ne==='uretim'?say(t/1000,t<1e5?1:0)+' billion kWh':say(t)+' MW'}</strong>`+A.filter(k=>q[k]).sort((a,b)=>q[b]-q[a]).map(k=>`<span><i style="background:${RK[k][1]}"></i>${RK[k][0]} <b>${say(q[k]/t*100,q[k]/t<.1?1:0)}%</b></span>`).join('');const l=$('.im',$('#yi'));l.setAttribute('x1',X(y));l.setAttribute('x2',X(y))};oku(2025);
    const v=$('.yg',$('#yi'));v.onpointermove=v.onpointerdown=e=>{const b=v.getBoundingClientRect();oku(Math.max(1970,Math.min(2025,Math.round(((e.clientX-b.left)/b.width*W-SL)/(W-SL-12)*55)+1970)))};
    secenek($('#ne'),k=>{ne=k;ciz()})};ciz();
  const u=U.uretim,a=u[0],z=u[u.length-1],f=z.komur+z.gaz+z.sivi;$('#yiAlt').textContent=`Electricity generation was ${say(a.toplam/1000,1)} billion kilowatt-hours in ${a.y} and ${say(z.toplam/1000)} billion in ${z.y}. In ${z.y}, ${say(f/z.toplam*100)}% came from coal, gas and fuel oil.`}
const satir=(L,f)=>`<ul class="dv">${L.map(p=>`<li><button type="button" data-n="${kacis(p.id)}"><b><i style="background:${T[p.g].c}"></i>${kacis(p.ad)}</b><span>${kacis(S.H.il[p.il].n)}. ${kacis(f(p))}</span></button></li>`).join('')}</ul>`,bas=k=>{k.onclick=e=>{const b=e.target.closest('[data-n]');if(b)S.ac(S.ID[b.dataset.n],2)}};
{const yl=p=>+(p.dv.match(/\d{4}/g)||[0]).pop(),L=S.P.filter(p=>p.dv).sort((a,b)=>yl(b)-yl(a));$('#daAlt').textContent=`${say(L.length)} plants and projects found in the news. Not all lawsuits are here. Tap one to open it on the map.`;$('#da').innerHTML=satir(L,p=>p.dv);bas($('#da'))}
{const yl=p=>+p.oz.match(/\d{4}/)[0],L=S.P.filter(p=>p.oz).sort((a,b)=>yl(b)-yl(a)||(b.w||0)-(a.w||0));$('#ozAlt').textContent=`The ${say(L.length)} plants on the map that the state sold or whose operating rights it transferred: date, price, buyer.`;$('#oz').innerHTML=satir(L,p=>p.oz);bas($('#oz'))}
$('#ysAlt').textContent=`${say(D.yersiz.length)} licensed plants that are on Energy Ministry lists but have no known coordinates, ${say(D.yersiz.reduce((a,y)=>a+y[4],0))} MW in total. Some may be on the map under another name or may have closed.`;
{const iad=y=>ilNo(y).map(k=>S.H.il[k].n).join(', ');tablo($('#ys'),{sutun:[{b:'Plant',v:y=>y[0],y:y=>kacis(y[0])},{b:'Company',v:y=>y[1]||'',y:y=>kacis(y[1]||'–')},{b:'Province',v:iad},{b:'Type',v:y=>T[y[3]].a},{b:'Opened',v:y=>y[5],y:y=>y[5],sayi:1},{b:'MW',v:y=>y[4],y:y=>say(y[4],y[4]%1?1:0),sayi:1}],veri:()=>D.yersiz,sira:5,yon:-1,ilk:12,tikla:y=>{S.ilAc(ilNo(y)[0],1);yukari()}})}
$('#tAlt').textContent=`${say(D.noktalar.length)} records, including unbuilt projects. Tap a name to open it on the map.`;
