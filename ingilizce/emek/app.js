{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('en-US'),N=x=>nf.format(x),fold=s=>(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const css=v=>{const p=document.createElement('i');p.style.color=`var(${v})`;document.body.append(p);const c=getComputedStyle(p).color;p.remove();return c};
const SEC={10:'Food',11:'Beverages',12:'Tobacco products',13:'Textiles',14:'Clothing',15:'Leather and footwear',16:'Wood products',17:'Paper and cardboard',18:'Printing',19:'Petroleum products',20:'Chemicals',21:'Pharmaceuticals',22:'Plastics and rubber',23:'Glass, cement, ceramics',24:'Iron, steel, basic metals',25:'Metal products',26:'Electronics',27:'Electrical equipment',28:'Machinery',29:'Automotive',30:'Ships, aircraft, rail vehicles',31:'Furniture',32:'Other manufacturing',33:'Machine repair, installation'};
const LVT={tesis:'The facility itself',osb:'Approximate: center of its industrial zone',mah:'Approximate: center of the neighborhood in its address',ilce:'Approximate: district center',il:'Approximate: only the province is known, dot at the provincial center',merkez:'Approximate: only the province of the company head office is known, the factory may be elsewhere',oda:'Unknown: only the chamber of industry it is registered with is known, the factory may be in another province'};
const SZ=[['100–249',100,250],['250–499',250,500],['500–999',500,1000],['1,000+',1000,1e9]];
const ER=[['Before 1950',0,1950],['1950–79',1950,1980],['1980–99',1980,2000],['2000 onward',2000,3000],['Unknown',-1,-1]];
const OW=[['State',f=>f.c&&f.c[0]>=50],['Foreign majority',f=>f.c&&f.c[2]>=50],['Domestic private',f=>f.c&&f.c[1]>=50],['Has publicly traded shares',f=>f.c&&f.c[3]>0]];
const LAY={gdp:['GDP per person, 2025 (TL)',p=>p.gdp,x=>N(x)+' TL','TÜİK'],mis:['Manufacturing share of insured employment, 2025',p=>p.mis,x=>N(x)+'%','SGK'],earn:['Average daily earnings, 2025 (TL)',p=>p.earn,x=>N(x)+' TL','SGK'],fem:['Women’s share of insured employment, 2025',p=>p.fem,x=>N(x)+'%','SGK'],w100:['Workplaces with 100+ workers, all sectors, 2025',p=>p.w100,x=>N(x),'SGK'],none:['No color',()=>0,()=>'','']};
const bn=x=>x>=1000?N(+(x/1000).toFixed(x<1e4?1:0))+' bn':N(x)+' mn';
Object.assign(LAY,{sg:['Socio-economic development score, 2025',p=>p.sg,x=>N(x),'SEGE'],or:['Work accident deaths per 100,000 insured, 2025',p=>p.or,x=>N(x),'SGK'],
yk:['Public investment appropriation per person, 2026 (TL)',p=>p.yk,x=>N(x)+' TL','Public Investment Program'],hk:['Central government spending per person, 2025 (TL)',p=>p.hk,x=>N(x)+' TL','Public Accounts'],es:['Education and health spending per person, 2025 (TL)',p=>p.es,x=>N(x)+' TL','Public Accounts'],
sk:['Defense and security spending per person, 2025 (TL)',p=>p.sk,x=>N(x)+' TL','Public Accounts'],sp:['Defense and security share of government spending in the province, 2025',p=>p.sp,x=>N(x)+'%','Public Accounts']});
const LGR=[['Income and labor',['gdp','sg','earn','fem','or']],['Industry',['mis','w100']],['Government investment and spending',['yk','hk','es']],['Security',['sk','sp']],['',['none']]];
const LH={yk:'Only projects that name the province. Municipalities and “81 provinces” projects are not included.',hk:'Amount paid in that province. Central payments made from Ankara are not distributed among provinces.',es:'Staff and costs of schools, universities and hospitals in that province.',sk:'Amount paid in that province for the army, police, gendarmerie, courts and prisons.',sp:'How much of every 100 TL spent in the province went to defense, public order and security.',sg:'The ministry’s 2025 index. A higher score means more developed.',or:'In small provinces a few deaths change the rate a lot.'};
const SRC=['OpenStreetMap','Wikidata','WRI power plant database','Climate TRACE'];
// katmanlar: [ad, renk değişkeni, biçim, tek kayıt adı, adsız kayıt adı]
const KT={jeo:['Geothermal','--el','tri','Geothermal plant'],ges:['Solar','--el','sq','Solar plant'],ter:['Thermal','--el','hex','Thermal plant'],hes:['Hydroelectric','--wa','dia','Hydroelectric plant'],res:['Wind','--el','plus','Wind plant'],bio:['Biogas and landfill gas','--el','dn','Biogas or waste plant'],bar:['Dams','--wa','dn','Dam'],mad:['Mines','--mi','x','Mine site'],tas:['Stone, marble, sand quarries','--mut','x','Quarry']};
const GK={kal:['Fortified outposts (kalekol), per province (2012)','kl',p=>p.kal],us:['Major air and naval bases, per province','us',p=>p.us?.length],gy:['Security investment, per province (2026)','gy',p=>p.gm]};
const KG=[['Industry',['fab']],['Power plants',['jeo','ges','ter','hes','res','bio']],['Water and mining',['bar','mad','tas']],['Security, province level only',['kal','us','gy']]];
const shp=(t,x,y,r)=>({sq:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*.85,b*.85]),tri:[[0,-1.2],[1.1,.8],[-1.1,.8]],dn:[[0,1.2],[1.1,-.8],[-1.1,-.8]],dia:[[0,-1.25],[1.25,0],[0,1.25],[-1.25,0]],hex:[[-.55,-1],[.55,-1],[1.1,0],[.55,1],[-.55,1],[-1.1,0]],plus:[[-.4,-1.2],[.4,-1.2],[.4,-.4],[1.2,-.4],[1.2,.4],[.4,.4],[.4,1.2],[-.4,1.2],[-.4,.4],[-1.2,.4],[-1.2,-.4],[-.4,-.4]],x:[[0,.5],[.75,1.25],[1.25,.75],[.5,0],[1.25,-.75],[.75,-1.25],[0,-.5],[-.75,-1.25],[-1.25,-.75],[-.5,0],[-1.25,.75],[-.75,1.25]]}[t]).map(([a,b])=>[x+a*r,y+b*r]);
const ico=k=>{if(k=='fab')return'<svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="6" fill="var(--fab)"/></svg>';if(GK[k])return`<svg width="18" height="18" aria-hidden="true"><rect x="2" y="3" width="14" height="12" rx="${k=='us'?6:0}" fill="none" stroke="var(--ink)" stroke-width="1.5" ${k=='gy'?'stroke-dasharray="3 2"':''}/></svg>`;return`<svg width="18" height="18" aria-hidden="true"><polygon points="${shp(KT[k][2],9,9,5.6).map(q=>q.map(v=>v.toFixed(1)).join()).join(' ')}" fill="var(${KT[k][1]})"/></svg>`};
const Sekil=L.CircleMarker.extend({_updatePath(){const r=this._renderer;if(!r._drawing||this._empty())return;const c=r._ctx,p=this._point;c.beginPath();shp(this.options.sekil,p.x,p.y,this._radius).forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();r._fillStroke(c,this)}});
const S={sec:new Set(),sz:new Set(),er:new Set(),ow:new Set(),un:false,rc:false,lay:'gdp',on:new Set(['fab'])};
try{Object.assign(S,{lay:localStorage.getItem('fab-lay')||'gdp'})}catch{}
if(!LAY[S.lay])S.lay='gdp';
try{const o=JSON.parse(localStorage.getItem('fab-kat')||'null');if(Array.isArray(o))S.on=new Set(o.filter(k=>k=='fab'||KT[k]||GK[k]))}catch{}
let E=[],em={},bd=[];
let F=[],P={},M,cv,ilL,dots=[],sel=null,selG,pg=0,srt={k:'e',d:-1},ps={k:'n100',d:-1},allP=false,shown=[];
const map=L.map('map',{zoomControl:false,preferCanvas:true,minZoom:4.3,maxZoom:16,maxBounds:[[33,22],[45,49]],zoomSnap:.1,attributionControl:true}).fitBounds([[35.8,25.7],[42.1,44.8]]);
// telefonda bütün ülke görünürken tek parmak sayfayı kaydırır; yakınlaşınca haritayı
if(innerWidth<861){const z0=map.getZoom(),f=()=>map.dragging[map.getZoom()>z0+.3?'enable':'disable']();map.on('zoomend',f);f()}
L.control.zoom({position:'topright',zoomInTitle:'Zoom in',zoomOutTitle:'Zoom out'}).addTo(map);
map.attributionControl.setPrefix(false).addAttribution('Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors');
for(const [n,z] of [['il',350],['ilce',360],['su',370],['osb',380],['yol',385],['fab',450]]){map.createPane(n).style.zIndex=z}
const get=(u,j=true)=>fetch('data/'+u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
const size=f=>f.e||f.b?.[0]||0, emp=f=>f.e?N(f.e):f.b?(f.b[1]?N(f.b[0])+'–'+N(f.b[1]):N(f.b[0])+'+'):null;
const rad=f=>{const z=map.getZoom(),k=Math.max(.62,Math.min(2,.72+(z-6)*.17));return (f.un?2.6:Math.max(2.6,Math.sqrt(size(f))*.125))*k};
const okBut=(f,skip)=>(S.un||!f.un)&&(!S.rc||(f.ey&&+String(f.ey).slice(0,4)>=2020))&&(skip=='sec'||!S.sec.size||S.sec.has(f.s))&&(skip=='sz'||!S.sz.size||[...S.sz].some(i=>size(f)>=SZ[i][1]&&size(f)<SZ[i][2]))&&(skip=='er'||!S.er.size||[...S.er].some(i=>i==4?!f.y:f.y>=ER[i][1]&&f.y<ER[i][2]))&&(skip=='ow'||!S.ow.size||[...S.ow].some(i=>OW[i][1](f)));
let C={};
function colors(){C={co:css('--co'),fab:css('--fab'),k:Object.fromEntries(Object.entries(KT).map(([k,v])=>[k,css(v[1])])),bg:css('--bg'),hot:css('--hot'),g:[0,1,2,3,4].map(i=>css('--g'+i)),bd:css('--bd'),road:css('--road'),sea:css('--sea'),mut:css('--mut'),line:css('--line')}}
let brk=[];
function scale(){const v=Object.values(P).map(LAY[S.lay][1]).sort((a,b)=>a-b);brk=[.2,.4,.6,.8].map(q=>v[Math.floor(q*v.length)])}
const shade=k=>{if(S.lay=='none')return C.g[0];const v=LAY[S.lay][1](P[k]);return C.g[brk.filter(b=>v>=b).length]};
function paintIl(){scale();ilL.setStyle(f=>({fillColor:shade(f.properties.k),fillOpacity:1,color:C.bd,weight:1.2}));const l=LAY[S.lay],v=Object.values(P).map(l[1]);
$('leg').innerHTML=S.lay=='none'?'':`${esc(l[0])}<div>${C.g.map((c,i)=>`<i style="background:var(--g${i})"></i>`).join('')}</div><div class="e"><span>${l[2](Math.min(...v))}</span><span>${l[2](Math.max(...v))}</span></div>`;$('leg').style.display=S.lay=='none'?'none':'';$('layh').textContent=LH[S.lay]||''}
const st=f=>{const s=f===sel;return f.un?{radius:rad(f)+(s?3:0),color:s?C.hot:C.mut,weight:1.5,fill:true,fillColor:C.bg,fillOpacity:.55}:{radius:rad(f)+(s?3:0),color:C.bg,weight:s?2:.8,fillColor:s?C.hot:C.fab,fillOpacity:s?1:.82}};
function draw(){dots.forEach(d=>d.remove());dots=[];shown=F.filter(f=>okBut(f));
if(S.on.has('fab'))for(const f of [...shown].sort((a,b)=>(a.un||0)<(b.un||0)?1:(a.un||0)>(b.un||0)?-1:size(b)-size(a))){if(f.la==null)continue;const m=L.circleMarker([f.la,f.lo],{pane:'fab',renderer:cv,...st(f)}).bindTooltip(()=>`<b>${esc(f.n)}</b><br>${esc(SEC[f.s]||'Manufacturing')}${emp(f)&&!f.un?', '+emp(f)+' workers':''}`,{direction:'top'}).on('click',e=>{L.DomEvent.stop(e);S.sec1&&f.p?kset(f.p):pick(f)});m.f=f;f.m=m;m.addTo(map);dots.push(m)}
const real=shown.filter(f=>!f.un);$('cn').textContent=N(real.length);$('ct').textContent='factories and firms, 100+ workers'+(S.un?`, plus ${N(shown.length-real.length)} unverified`:'');say();side();list();if(sel?.m&&map.hasLayer(sel.m))sel.m.bringToFront()}
function say(){const f=S.on.has('fab'),g=Object.keys(GK).filter(k=>S.on.has(k)),l=Object.keys(KT).filter(k=>S.on.has(k)&&E.length);$('cn').style.display=$('ct').style.display=f?'':'none';$('cx').innerHTML=l.map(k=>`<span class="cx">${ico(k)}${N(E.filter(e=>e.l==k).length)} ${{jeo:'geothermal',ges:'solar',ter:'thermal',hes:'hydro',res:'wind',bio:'biogas and waste',bar:'dams',mad:'mines',tas:'quarries'}[k]}</span>`).join('')+g.map(k=>`<span class="cx">${ico(k)}${{kal:'fortified outposts, 2012',us:'major bases',gy:'security investment, TL'}[k]}</span>`).join('');document.querySelector('.cnt').style.display=f||l.length||g.length?'':'none'}
const er=e=>{const z=map.getZoom(),k=Math.max(.8,Math.min(1.9,.85+(z-6)*.16)),b=e.mw?Math.max(3.4,Math.min(12,Math.sqrt(e.mw)*.3+2.4)):e.l=='bar'?3.2:e.l=='mad'?4:e.l=='tas'?2.8:3;return b*k};
const est=e=>{const s=e===sel;return{sekil:KT[e.l][2],color:C.bg,weight:s?2:.8,fillColor:s?C.hot:C.k[e.l],fillOpacity:s?1:e.ins?.45:.88}};
const ead=e=>e.n||KT[e.l][3]+' (name not recorded)';
function edraw(){for(const k in KT){if(em[k]){if(S.on.has(k))em[k].addTo(map);else em[k].remove();continue}if(!S.on.has(k)||!E.length)continue;
em[k]=L.layerGroup(E.filter(e=>e.l==k).map(e=>{const m=e.m=new Sekil([e.la,e.lo],{pane:'fab',renderer:cv,radius:er(e),...est(e)});m.e=e;return m.bindTooltip(()=>`<b>${esc(ead(e))}</b><br>${esc([e.n?KT[e.l][3]:'',e.f,e.mw?N(e.mw)+' MW':''].filter(Boolean).join(', '))}`,{direction:'top'}).on('click',v=>{L.DomEvent.stop(v);S.sec1?kset(e.p):epick(e)})})).addTo(map)}
if(sel?.m&&map.hasLayer(sel.m))sel.m.bringToFront();say()}
function badge(){bd.forEach(b=>b.remove());bd=[];const ks=Object.keys(GK).filter(k=>S.on.has(k));if(!ks.length)return;for(const p of Object.values(P)){const h=ks.map(k=>{const v=GK[k][2](p);return v?`<b class="${GK[k][1]}" title="${esc(p.n+': '+GK[k][0]+', '+(k=='gy'?bn(v)+' TL':v))}">${k=='gy'?bn(v):v}</b>`:''}).join('');if(!h)continue;const m=L.marker([p.c[1],p.c[0]],{icon:L.divIcon({className:'',iconSize:[0,0],html:`<div class="bdg">${h}</div>`}),alt:p.n,title:'',keyboard:false}).on('click',e=>{L.DomEvent.stop(e);S.sec1?kset(p.k):il(p.k)});m.addTo(map);bd.push(m)}}
const cntk=k=>k=='fab'?F.filter(f=>!f.un).length:GK[k]?(k=='gy'?Object.values(P).filter(p=>p.gm).length+' prov.':Object.values(P).reduce((a,p)=>a+(GK[k][2](p)||0),0)):E.length?E.filter(e=>e.l==k).length:'…';
function lys(){const act=document.activeElement?.dataset?.ly;$('lys').innerHTML=KG.map(([t,a])=>`<h4>${t}</h4>`+a.map(k=>{const c=cntk(k);return`<label class="lyr"><input type="checkbox" data-ly="${k}" ${S.on.has(k)?'checked':''}>${ico(k)}<span>${k=='fab'?'Factories':(KT[k]||GK[k])[0]}</span><span>${typeof c=='number'?N(c):c}</span></label>`}).join('')).join('')+'<p class="hint">Fortified outposts, posts and bases are not marked on the map; click a province for details.</p>';if(act)document.querySelector(`[data-ly="${act}"]`)?.focus()}
function side(){const c={};let mx=0;for(const f of F)if(okBut(f,'sec')){c[f.s]=(c[f.s]||0)+1;mx=Math.max(mx,c[f.s])}
const act=document.activeElement?.dataset?.s;$('secs').className=S.sec.size?'any':'';$('secs').innerHTML=Object.keys(SEC).filter(s=>c[s]||S.sec.has(+s)).sort((a,b)=>(c[b]||0)-(c[a]||0)).map(s=>`<button class="sec" data-s="${s}" aria-pressed="${S.sec.has(+s)}"><span>${SEC[s]}</span><span>${N(c[s]||0)}</span><i style="width:${100*(c[s]||0)/mx}%"></i></button>`).join('');if(act)document.querySelector(`[data-s="${act}"]`)?.focus();
for(const [id,A,k] of [['sz',SZ,'sz'],['er',ER,'er'],['ow',OW,'ow']])$(id).innerHTML=A.map((a,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${S[k].has(i)}">${a[0]}</button>`).join('')}
const link=(u,t)=>/^https?:/.test(u||'')?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t);
const yer=f=>[f.d&&f.d!=P[f.p]?.n?f.d:'',P[f.p]?.n].filter(Boolean).join(', ');
function spark(h){if(!h||h.length<3)return'';const W=310,H=84,x0=h[0][0],x1=h.at(-1)[0],mx=Math.max(...h.map(a=>a[1])),X=y=>6+(W-12)*(y-x0)/(x1-x0||1),Y=v=>62-46*v/mx;return`<h3>Number of workers over time</h3><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:380px;display:block" role="img" aria-label="${esc(h.map(a=>a[0]+': '+a[1]).join(', '))}"><path d="M6 62H${W-6}" stroke="var(--line)"/><path d="M${h.map(a=>X(a[0]).toFixed(1)+' '+Y(a[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--co)" stroke-width="2"/>${h.map(a=>`<circle cx="${X(a[0])}" cy="${Y(a[1])}" r="4" fill="var(--co)" stroke="var(--bg)" stroke-width="2"><title>${a[0]}: ${N(a[1])}</title></circle>`).join('')}<g fill="var(--mut)" font-size="13"><text x="6" y="80">${x0}: ${N(h[0][1])}</text><text x="${W-6}" y="80" text-anchor="end">${x1}: ${N(h.at(-1)[1])}</text></g></svg>`}
const rest=o=>{if(o?.m&&map.hasLayer(o.m))o.l?o.m.setStyle(est(o)).setRadius(er(o)):o.m.setStyle(st(o)).setRadius(rad(o))};
function epick(e,fly){if(!S.on.has(e.l)){S.on.add(e.l);keep();lys();edraw()}const o=sel;sel=e;S.il=null;mark();rest(o);selG.clearLayers();if(e.m){e.m.setStyle(est(e)).setRadius(er(e)+3);e.m.bringToFront()}
if(fly)map.setView([e.la,e.lo],Math.max(map.getZoom(),11.5));const w=e.l=='bar',m=e.l=='mad'||e.l=='tas',big=(v,t)=>`<div><div class="big ${v?'':'no'}">${v||'Not recorded'}</div><small>${t}</small></div>`;
$('det').innerHTML=`<div class="det"><button id="x" aria-label="Close">×</button><h2>${esc(ead(e))}</h2><p class="s">${esc([KT[e.l][3],yer(e)].filter(Boolean).join(', '))}</p>
<div class="two">${m?big(e.f?esc(e.f[0].toLocaleUpperCase('en')+e.f.slice(1)):'','what is extracted')+big(e.a?N(e.a)+' km²':'','site area'):w?big(e.y,'year opened')+big(e.h?N(Math.round(e.h))+' m':'','dam height'):big(e.mw?N(e.mw)+' MW':'','installed capacity')+big(e.y,e.ins?'target or recorded year':'year opened')}</div>
${e.ins?'<p class="q" style="margin-top:14px">Recorded as under construction. Nuclear does not appear in the official installed capacity table of July 2026.</p>':''}
${e.f&&!m?`<h3>Fuel</h3><p>${esc(e.f[0].toLocaleUpperCase('en')+e.f.slice(1))}</p>`:''}${e.un?`<h3>Mining method</h3><p>${esc(e.un[0].toLocaleUpperCase('en')+e.un.slice(1))}</p>`:''}
<h3>Owner or operator</h3><p>${e.o?esc(e.o):'Not found in open sources.'}</p>
${e.hn?`<h3>Power plant on it</h3><p>${esc(e.hn)}${e.hm?', '+N(e.hm)+' MW':''}</p>`:''}${e.a&&e.l=='ges'?`<h3>Site area</h3><p>${N(e.a)} km²</p>`:''}
<h3>Location</h3><p>${link(`https://www.google.com/maps/@${e.la},${e.lo},1500m/data=!3m1!1e3`,'Open in satellite view')}</p>
<p><button class="btn" data-il="${e.p}">All data for ${esc(P[e.p]?.n)} province</button></p><p class="src">Source: ${e.s.map(i=>SRC[i]).join(', ')}. Ownership may have changed.</p></div>`;$('det').classList.add('on');$('det').scrollTop=0;$('x').onclick=close}
function keep(){try{localStorage.setItem('fab-kat',JSON.stringify([...S.on]))}catch{}}
function pick(f,fly){if(!S.on.has('fab')){S.on.add('fab');keep();lys();draw()}const o=sel;sel=f;S.il=null;mark();rest(o);if(f.m&&map.hasLayer(f.m)){f.m.setStyle(st(f)).setRadius(rad(f));f.m.bringToFront()}
selG.clearLayers();for(const s of f.st||[]){L.polyline([[f.la,f.lo],[s[1],s[0]]],{color:C.hot,weight:1.5,dashArray:'4 4',interactive:false,pane:'fab',renderer:cv}).addTo(selG);L.circleMarker([s[1],s[0]],{radius:5,color:C.bg,weight:1.5,fillColor:C.hot,fillOpacity:1,pane:'fab',renderer:cv}).bindTooltip(esc(s[2])).addTo(selG)}
if(fly&&f.la!=null)map.setView([f.la,f.lo],Math.max(map.getZoom(),['il','merkez','oda'].includes(f.lv)?8.5:12));
const c=f.c,ct=['state','domestic private','foreign','publicly traded'],e=emp(f);
$('det').innerHTML=`<div class="det"><button id="x" aria-label="Close">×</button><h2>${esc(f.n)}</h2><p class="s">${esc(SEC[f.s]||'Manufacturing')}${yer(f)?', '+esc(yer(f)):''}</p>
<div class="two"><div><div class="big ${e&&!f.un?'':'no'}">${e?e:'Not disclosed'}</div><small>${e?`workers${f.un?' (a range: 100+ is not certain)':''}. ${f.t?'This facility':'Whole firm'}${f.ey?', '+esc(f.ey):''}`:'number of workers'}</small></div><div><div class="big ${f.y?'':'no'}">${f.y||'Not found'}</div><small>year founded${f.ys?'. Source: '+esc(f.ys):''}</small></div></div>
<h3>Owner</h3><p>${f.o?esc(f.o):c?'Shareholder names not found in open sources.':'Not found in open sources.'}</p>${f.o?`<p class="src">Source: ${f.ou?link(f.ou,f.os):esc(f.os)}</p>`:''}${f.sup?`<p class="src">Company it is linked to in the supplier list: ${esc(f.sup)}</p>`:''}
${c&&c.some(x=>x)?`<div class="cap" role="img" aria-label="Capital distribution">${c.map(x=>`<i style="flex:${x} 0 0;${x?'':'display:none'}"></i>`).join('')}</div><p class="src">Ownership: ${c.map((x,i)=>x?`${N(Math.round(x*10)/10)}% ${ct[i]}`:'').filter(Boolean).join(', ')} (ISO)</p>`:''}
${f.q?`<h3>Where the founding year comes from</h3><p class="q">“…${esc(f.q)}…”</p><p class="src">${link(f.yu,'Page on the company website (quote is in Turkish)')}</p>`:''}
${spark(f.h)}
${f.x||f.sl||f.fem?`<h3>Other figures</h3><dl class="kv">${f.sl?`<dt>Sales from production, ${f.sy}</dt><dd>${N(Math.round(f.sl/1e6))} mn TL</dd>`:''}${f.x?`<dt>Exports, ${f.sy}</dt><dd>${N(Math.round(f.x/1000))} mn $</dd>`:''}${f.fem?`<dt>Share of women workers</dt><dd>${N(f.fem)}%</dd>`:''}</dl>`:''}
${f.br?.length?`<h3>Brands whose supplier lists include it</h3><p>${esc(f.br.join(', '))}</p>`:''}
${f.st?.length?`<h3>Its other facilities matched on the map</h3><p>${f.st.map(s=>esc(s[2])).join(', ')}</p>`:''}
${f.pl?`<h3>Production sites reported to KAP</h3><p>${esc(f.pl)}</p>`:''}
<h3>Location</h3><p>${LVT[f.lv]||'Unknown'}${f.ln&&['tesis','osb','mah'].includes(f.lv)?` (${esc(f.ln)})`:''}.</p>${f.la!=null&&['tesis','osb','mah'].includes(f.lv)?`<p>${link(`https://www.google.com/maps/@${f.la},${f.lo},900m/data=!3m1!1e3`,'Open in satellite view')}</p>`:''}
${P[f.p]?`<p><button class="btn" data-il="${f.p}">All data for ${esc(P[f.p].n)} province</button></p>`:''}<p class="src">Number of workers: ${f.eu?link(f.eu,f.es):esc(f.es||'not disclosed')}.${f.w?' Website: '+link('https://'+f.w,f.w):''}</p></div>`;
$('det').classList.add('on');$('det').scrollTop=0;$('x').onclick=close}
function close(){const o=sel;sel=null;S.il=null;mark();selG.clearLayers();rest(o);$('det').classList.remove('on');intro()}
// ---- şehir göstergeleri: panel, sıralama ve karşılaştırma aynı listeden beslenir
const SK=['Agriculture, forestry, fishing','Mining','Manufacturing','Electricity, water, waste','Construction','Trade','Transport and storage','Accommodation and food service','IT, finance, business services','Public administration, defense','Education','Health and social work','Other services'];
const BF=['General public services','Defense','Public order and safety','Economic affairs','Environmental protection','Housing and community','Health','Culture, sport and religion','Education','Social security and aid'];
const YS=['Agriculture','Mining','Manufacturing','Energy','Transport','Tourism','Housing','Education','Health','Other public services'];
const pct=x=>N(Math.round(x*10)/10)+'%',tl=x=>N(Math.round(x))+' TL',top=a=>a.reduce((x,y)=>x+y,0);
const cntE=(p,k)=>p.ec?.[k]?.[0]||0,mwE=(p,k)=>p.ec?.[k]?.[1]||0;
// [bölüm, ad, değer, biçim, seçenek] m: milyon TL tutar, d: fark listesine girer, r: küçük olan önde, z: çubuk yok
const IND=[
['Population and income','Population, 2025',p=>p.nuf,N],
['Population and income','GDP per person, 2025',p=>p.gdp,tl,{d:1}],
['Population and income','Development rank, 2025',p=>p.sr,x=>ord(x),{r:1,z:1}],
['Population and income','Average daily earnings',p=>p.earn,tl,{d:1}],
['Population and income','Women’s earnings relative to men’s',p=>100*p.ef/p.em,pct],
['Working life','Workers with social security',p=>p.ak,N],
['Working life','Insured workers as share of population',p=>100*p.ak/p.nuf,pct,{d:1}],
['Working life','Employees (4/a)',p=>p.i4,N],
['Working life','Civil servants (4/c)',p=>p.me,N],
['Working life','Civil servants’ share of insured workers',p=>100*p.me/p.ak,pct,{d:1}],
['Working life','Tradespeople and self-employed',p=>p.es2,N],
['Working life','Insured farmers and farm workers',p=>p.cf,N],
['Working life','Women’s share of insured employees',p=>p.fem,pct,{d:1}],
['Working life','Growth in employees, 2016–2025',p=>100*(p.ts[9]/p.ts[0]-1),pct,{d:1}],
['Working life','Retirees and beneficiaries',p=>p.em2,N],
['Working life','Workers per retiree',p=>p.ak/p.em2,x=>N(Math.round(x*100)/100),{d:1}],
['Working life','Work accident deaths, 2025',p=>p.ok,N],
['Working life','Work accident deaths per 100,000 workers',p=>p.or,N],
...SK.map((s,i)=>['Which sectors employees work in',s,p=>100*p.se[i]/top(p.se),pct,{s:1,i}]),
['Industry','Factories with 100+ workers on the map',p=>p.n100,N],
['Industry','Manufacturing workplaces',p=>p.mw,N],
['Industry','Insured workers in manufacturing',p=>p.mi,N],
['Industry','Workplaces with 100+ workers, all sectors',p=>p.w100,N],
['Industry','Organized industrial zones on the map',p=>p.osb,N],
...['jeo','ges','ter','hes','res','bio'].flatMap(k=>[['Energy',KT[k][0]+', number of plants',p=>cntE(p,k),N,{e:k}],['Energy',KT[k][0]+', recorded capacity',p=>mwE(p,k),x=>N(Math.round(x))+' MW',{e:k,w:1}]]),
...['bar','mad','tas'].map(k=>['Water and mining',KT[k][0],p=>cntE(p,k),N,{e:k}]),
['Government spending, 2025','Total',p=>p.bm,0,{m:1,d:1}],
...BF.map((s,i)=>['Government spending, 2025',s,p=>p.bf[i],0,{m:1,d:[1,2,6,8].includes(i)?1:0}]),
['Public investment appropriation, 2026','Total',p=>p.ym,0,{m:1,d:1}],
...YS.map((s,i)=>['Public investment appropriation, 2026',s,p=>p.ys[i],0,{m:1}]),
['Security','Defense and security share of spending',p=>p.sp,pct,{d:1}],
['Security','Defense and security spending, 2025',p=>p.svm+p.gvm,0,{m:1}],
['Security','Security investment appropriation, 2026',p=>p.gm||0,0,{m:1}],
['Security','Fortified outposts completed, October 2012',p=>p.kal||0,N],
['Security','Major air and naval bases',p=>p.us?.length||0,N]].map(([g,t,f,x,o])=>({g,t,f,x,o:o||{}}));
S.kb=true;S.il=null;S.kar=[];S.sec1=false;try{S.kar=JSON.parse(localStorage.getItem('fab-kar')||'[]').filter(k=>k>0&&k<82).slice(0,4)}catch{S.kar=[]}
const ord=n=>{const a=n%100;return n+(a>10&&a<14?'th':['th','st','nd','rd'][n%10]||'th')};
const val=(d,p)=>d.o.m&&S.kb?d.f(p)*1e6/p.nuf:d.f(p),fmt=(d,v)=>d.o.m?(S.kb?tl(v):v?bn(Math.round(v))+' TL':'0 TL'):d.x(v);
const sira=(d,p)=>{const v=val(d,p);if(!v&&!d.o.r)return'';return ord(1+Object.values(P).filter(q=>d.o.r?val(d,q)<v:val(d,q)>v).length)};
const orta=d=>Object.values(P).map(p=>val(d,p)).sort((a,b)=>a-b)[40];
const segm=()=>`<div class="seg" role="group" aria-label="Money amounts"><button data-kb="1" aria-pressed="${S.kb}">Per person</button><button data-kb="0" aria-pressed="${!S.kb}">Total amount</button></div>`;
function ecount(){for(const p of Object.values(P))p.ec={};for(const e of E){const c=P[e.p].ec[e.l]??=[0,0];c[0]++;if(!e.ins)c[1]+=e.mw||0}}
const JP=[['Population and income','Income'],['Working life','Work'],['Which sectors employees work in','Sectors'],['Industry','Industry'],['Energy','Energy'],['Water and mining','Water, mines'],['Government spending, 2025','Spending'],['Public investment appropriation, 2026','Investment'],['Security','Security']];
function il(k,fly,keepS){const p=P[k],o=sel,sc=$('det').scrollTop;sel=null;rest(o);selG.clearLayers();S.il=k;const l=F.filter(f=>f.p==k&&!f.un),un=F.filter(f=>f.p==k&&f.un).length;
const rw=d=>`<div class="rw"><span>${esc(d.t)}</span><b>${fmt(d,val(d,p))}</b><i>${sira(d,p)}</i></div>`,ds=g=>IND.filter(d=>d.g==g),ls=(id,t,n,x)=>n?`<details class="ls" data-ls="${id}"><summary>${t} <small>(${N(n)}${x?', '+x:''})</small></summary><ul></ul></details>`:'';
const EK=['jeo','ges','ter','hes','res','bio'],WK=['bar','mad','tas'],yok=a=>{const y=a.filter(x=>!cntE(p,x));return y.length?`<p class="src" style="margin-top:8px">No record on the map: ${y.map(x=>KT[x][0].replace(/ \(.*/,'').toLocaleLowerCase('en')).join(', ')}.</p>`:''},el=a=>a.map(x=>ls('e-'+x,KT[x][0],cntE(p,x),mwE(p,x)?N(Math.round(mwE(p,x)))+' MW recorded':'')).join('');
const secs={
'Which sectors employees work in':()=>{const t=top(p.se),mx=Math.max(...p.se);return SK.map((s,i)=>[s,p.se[i]]).sort((a,b)=>b[1]-a[1]).map(([s,v])=>`<div class="sb"><span>${s}</span><span>${N(v)}</span><span>${pct(100*v/t)}</span><u style="width:${100*v/mx}%"></u></div>`).join('')},
'Working life':()=>ds('Working life').map(rw).join('')+spark(p.ts.map((v,i)=>[2016+i,v])).replace('Number of workers over time','Number of employees over time'),
'Industry':()=>{const c={};for(const f of l)c[f.s]=(c[f.s]||0)+1;const s=Object.entries(c).sort((a,b)=>b[1]-a[1]);return ds('Industry').map(rw).join('')+`<p style="margin-top:8px">Largest employers within manufacturing: ${p.top.map(t=>`${SEC[t[1]]} (${N(t[0])})`).join(', ')}.</p>`+(s.length?`<p>Factories on the map: ${s.map(([x,n])=>`${SEC[x]||'Other'} ${n}`).join(', ')}.</p>`:'')+ls('f','Factories',l.length)+ls('u','Not verified as 100+',un)},
'Energy':()=>E.length?el(EK)+yok(EK):'<p>Loading…</p>','Water and mining':()=>E.length?el(WK)+yok(WK):'<p>Loading…</p>',
'Public investment appropriation, 2026':()=>ds('Public investment appropriation, 2026').filter(d=>d.f(p)).map(rw).join('')+`<details class="ls" data-ls="p"><summary>All projects naming this province</summary><ul></ul></details>`,
'Security':()=>ds('Security').map(rw).join('')+(p.us?`<p style="margin-top:8px">Major bases: ${esc(p.us.join(', '))}.</p>`:'')+ls('g','Security investment projects',p.gp?.length)};
$('det').innerHTML=`<div class="det"><button id="x" aria-label="Close">×</button><h2>${p.n}</h2><p class="s">Population ${N(p.nuf)}. Ranks ${ord(p.sr)} in development and ${ord(p.gr)} in GDP per person.</p><div class="act"><button class="btn ${S.kar.includes(k)?'on':''}" data-ck="${k}">${S.kar.includes(k)?'Remove from comparison':'Add to comparison'}</button>${S.kar.length>1||(S.kar.length&&!S.kar.includes(k))?`<button class="btn" data-go="1">View comparison (${S.kar.length})</button>`:''}</div>
<div class="jump">${JP.map(([g,t],i)=>`<button data-j="${i}">${t}</button>`).join('')}</div>
<p class="src">The rank on the right is among the 81 provinces; 1st is the highest value (in development, the most developed). Money amounts:</p>${segm()}
${JP.map(([g],i)=>`<h3 class="g" id="jg${i}">${g}</h3>`+(secs[g]?secs[g]():ds(g).filter(d=>!d.o.m||d.f(p)).map(rw).join(''))).join('')}
<p class="src" style="margin-top:16px">Sources: SGK 2025 yearbook, TÜİK, General Directorate of Public Accounts, 2026 Public Investment Program, SEGE 2025, OpenStreetMap, Wikidata. Limits are explained under “Reading the map” at the bottom of the page.</p></div>`;
$('det').classList.add('on');$('det').scrollTop=keepS?sc:0;$('x').onclick=close;for(const e of $('det').querySelectorAll('.ls'))e.addEventListener('toggle',()=>e.open&&fill(e,k));mark();
if(fly)ilL.eachLayer(x=>{if(x.feature.properties.k==k)map.fitBounds(x.getBounds(),{padding:[20,20]})})}
let PJ=null;const erow=e=>`<li><button class="lk" data-e="${e.i}"><span>${esc(e.n||'Name not recorded')}${e.d?`<small>${esc(e.d)}</small>`:''}</span><span>${e.mw?N(e.mw)+' MW':esc(e.l=='mad'||e.l=='tas'?e.f||'':e.l=='bar'&&e.y?e.y:'')}</span></button></li>`;
async function fill(d,k){const u=d.querySelector('ul'),t=d.dataset.ls;if(u.childElementCount)return;if(t=='f'||t=='u')u.innerHTML=F.filter(f=>f.p==k&&!!f.un==(t=='u')).sort((a,b)=>size(b)-size(a)).map(row).join('');
else if(t[1]=='-')u.innerHTML=E.filter(e=>e.p==k&&e.l==t.slice(2)).sort((a,b)=>(b.mw||0)-(a.mw||0)||(!a.n)-(!b.n)||a.n.localeCompare(b.n,'tr')).map(erow).join('');
else{const pr=(n,v,s,y,c)=>`<li class="lk" style="cursor:default;color:inherit"><span>${esc(n)}<small>${esc([s,y].filter(Boolean).join(', '))}${c}</small></span><span>${bn(v)} TL</span></li>`;
if(t=='g')u.innerHTML=P[k].gp.map(g=>pr(g[0],g[1],'',g[2],'')).join('');else{u.innerHTML='<li>Loading…</li>';try{PJ??=await get('projeler.json');u.innerHTML=(PJ[k]||[]).map(g=>pr(g[0],g[1],YS[g[2]],g[3],'')).join('')||'<li>No project of 1 million TL or more names this province.</li>'}catch{u.innerHTML='<li>Could not load the project list. Try opening it again.</li>';PJ=null}}}}
// ---- karşılaştırma
let mk;function mark(){mk?.remove();mk=null;const ks=[...S.kar];if(S.il&&!ks.includes(S.il))ks.push(S.il);if(!ks.length||!ilL)return;const fs=[];ilL.eachLayer(l=>{if(ks.includes(l.feature.properties.k))fs.push(l.feature)});mk=L.geoJSON(fs,{interactive:false,pane:'yol',renderer:mr,style:f=>({fill:false,color:f.properties.k==S.il?C.hot:C.co,weight:2.5})}).addTo(map)}
const mr=L.canvas({pane:'yol',padding:.3});
function kset(k,on){const h=S.kar.includes(k);if(on??!h){if(h)return;if(S.kar.length>3)S.kar.shift();S.kar.push(k)}else S.kar=S.kar.filter(x=>x!=k);try{localStorage.setItem('fab-kar',JSON.stringify(S.kar))}catch{}kar();mark();if(S.il)il(S.il,false,true)}
const chips=()=>S.kar.map(k=>`<button data-ck="${k}" aria-label="Remove ${P[k].n}">${P[k].n}<span>×</span></button>`).join('');
function mode(on){S.sec1=on;document.querySelector('.mapw').classList.toggle('picking',on);if(on&&map.getZoom()>7)map.fitBounds([[35.8,25.7],[42.1,44.8]]);if(on&&$('det').classList.contains('on')&&innerWidth<=1180)close();kar()}
function kar(){$('cmpb').textContent=S.kar.length?`Compare (${S.kar.length})`:'Compare cities';const m=$('cmpm');m.hidden=!S.sec1;
if(S.sec1)m.innerHTML=`${S.kar.length>3?'Four cities selected. If you click another, the first one you picked drops out.':S.kar.length?`${S.kar.length} ${S.kar.length>1?'cities':'city'} selected. You can keep adding from the map.`:'Click the cities you want to compare on the map (up to 4).'}<div class="cs">${chips()}</div><div class="act"><button class="btn on" data-go="1" ${S.kar.length<2?'disabled style="opacity:.5"':''}>Compare</button><button class="btn" data-mode="0">Close</button></div>`;
const ks=S.kar.map(k=>P[k]),opt=Object.values(P).filter(p=>!S.kar.includes(p.k)).sort((a,b)=>a.n.localeCompare(b.n,'tr'));
let H=`<h2>Compare cities</h2><p>Pick up to four cities; all indicators, from income to industry and from energy to security spending, appear side by side.</p><div class="ctl"><select id="ksel" aria-label="Add a city to the comparison" ${S.kar.length>3?'disabled':''}><option value="">${S.kar.length>3?'Four cities selected':'Add a city…'}</option>${opt.map(p=>`<option value="${p.k}">${p.n}</option>`).join('')}</select><button class="btn" data-mode="1">Pick on map</button>${ks.length>1?segm():''}${ks.length?'<button class="btn" data-kc="1">Clear</button>':''}</div>`;
if(!ks.length)H+=`<p>Quick start:</p><div class="cs">${[[34,6,35],[21,65,73],[1,27,33],[16,41,59],[30,62,53]].map(a=>`<button data-ks="${a}">${a.map(k=>P[k].n).join(', ')}</button>`).join('')}</div>`;
else{if(ks.length==1)H+=`<p>${ks[0].n} selected. Add one more city to compare.</p>`;
if(ks.length>1){const df=IND.filter(d=>d.o.d).map(d=>{const v=ks.map(p=>[d.o.m?d.f(p)*1e6/p.nuf:d.f(p),p]).sort((a,b)=>b[0]-a[0]),x=v[0],y=v.at(-1);return{d,x,y,r:y[0]>0?x[0]/y[0]:0}}).filter(o=>o.r>=1.3).sort((a,b)=>b.r-a.r).slice(0,6),fx=(d,v)=>d.o.m?tl(v)+' (per person)':d.x(v);
if(df.length)H+=`<h3>Biggest differences</h3><ul class="dif">${df.map(({d,x,y,r})=>`<li>${esc((d.o.m?(d.t=='Total'?d.g.replace(', ',' '):d.t+' spending, 2025'):d.t))}<b>${N(+r.toFixed(r<10?1:0))} times</b><small>Highest ${x[1].n}: ${fx(d,x[0])}<br>Lowest ${y[1].n}: ${fx(d,y[0])}</small></li>`).join('')}</ul>`}
let g='';H+=`<table class="ct" style="--n:${ks.length}"><thead><tr><th>Indicator</th>${ks.map(p=>`<th scope="col"><button data-il="${p.k}">${p.n}</button><button class="rm" data-ck="${p.k}">Remove</button></th>`).join('')}</tr></thead><tbody>${IND.map(d=>{const v=ks.map(p=>val(d,p));if((d.o.e||d.o.m||/outposts|bases/.test(d.t))&&!v.some(x=>x))return'';const mx=Math.max(...v),best=d.o.r?Math.min(...v):mx,s=d.g!=g?`<tr class="gr"><th colspan="${ks.length+1}">${d.g}${IND.find(q=>q.g==d.g&&q.o.m)&&d.g!='Security'?(S.kb?', per person':''):''}</th></tr>`:'';g=d.g;
return s+`<tr><th scope="row">${esc(d.t)}<small>median province: ${fmt(d,orta(d))}</small></th>${v.map((x,i)=>`<td class="${ks.length>1&&x==best&&v.filter(q=>q==best).length==1?'mx':''}">${d.o.w&&!x&&cntE(ks[i],d.o.e)?`<small>not recorded</small>`:fmt(d,x)}${!d.o.r&&sira(d,ks[i])?` <small>ranked ${sira(d,ks[i])}</small>`:''}${d.o.z||!x?'':`<u style="width:${mx>0?Math.max(0,100*x/mx):0}%"></u>`}</td>`).join('')}</tr>`}).join('')}</tbody></table>`+(E.length?'':'<p>Loading power plant and mine counts…</p>')+'<p class="src" style="color:var(--mut);font-size:14px;margin-top:14px">The value in bold is the highest (first in rank). The rank is the position among the 81 provinces. The median province is the value with half of the provinces below it and half above. Rows with no record in any of the selected cities are hidden.</p>'}
$('kar').innerHTML=H;$('ksel').onchange=e=>{if(e.target.value){kset(+e.target.value,true);$('ksel').focus()}}}
const row=f=>`<li><button class="lk" data-f="${f.i}"><span>${esc(f.n)}</span><span>${emp(f)||''}</span></button></li>`;
function intro(){const l=F.filter(f=>!f.un&&f.y&&f.e>=300).sort((a,b)=>a.y-b.y).slice(0,14);$('det').innerHTML=`<div class="det"><h2>Click a dot</h2><p class="s">The factory’s record opens here. Click an empty area of a province to see its income, jobs, industry, energy, government spending and security data. Turn on power plants, dams and mines in the layers on the left. The bigger the dot, the more workers.</p><h3>Oldest establishments</h3><ul>${l.map(f=>`<li><button class="lk" data-f="${f.i}"><span>${esc(f.n)}</span><span>${f.y}</span></button></li>`).join('')}</ul></div>`}
const COL=[['n','Factory',f=>f.n],['s','Sector',f=>SEC[f.s]||''],['p','Province',f=>P[f.p]?.n||''],['e','Workers',size],['ey','Data year',f=>String(f.ey||'').slice(0,4)],['y','Founded',f=>f.y||0],['o','Owner',f=>f.o||'']];
function list(){const g=COL.find(c=>c[0]==srt.k)[2],a=[...shown].sort((x,y)=>{const A=g(x),B=g(y);if(!A&&B)return 1;if(A&&!B)return -1;return srt.d*(typeof A=='number'?A-B:String(A).localeCompare(B,'tr'))}),n=25,mp=Math.max(1,Math.ceil(a.length/n));pg=Math.min(pg,mp-1);
$('lt').textContent=`${N(a.length)} records match the filters above.`;
$('ft2').innerHTML=`<thead><tr>${COL.map(c=>`<th class="${'e y ey'.split(' ').includes(c[0])?'n':''}" aria-sort="${srt.k==c[0]?(srt.d>0?'ascending':'descending'):'none'}"><button data-t="${c[0]}">${c[1]}${srt.k==c[0]?(srt.d>0?' ↑':' ↓'):''}</button></th>`).join('')}</tr></thead><tbody>${a.slice(pg*n,pg*n+n).map(f=>`<tr><td data-l="Factory"><button class="lk" data-f="${f.i}">${esc(f.n)}</button></td><td data-l="Sector">${esc(SEC[f.s]||'')}</td><td data-l="Province">${esc(P[f.p]?.n||'')}</td><td class="n" data-l="Workers">${emp(f)||'not disclosed'}</td><td class="n" data-l="Data year">${esc(String(f.ey||'').slice(0,4))}</td><td class="n" data-l="Founded">${f.y||''}</td><td data-l="Owner">${esc(f.o||'')}</td></tr>`).join('')}</tbody>`;$('pi').textContent=`${pg+1} / ${mp}`;$('pv').disabled=!pg;$('nx').disabled=pg>=mp-1}
const PC=[['n','Province'],['n100','Factories on map'],['w100','100+ workplaces, all sectors'],['mi','Manufacturing workers'],['mis','Manufacturing share'],['gdp','GDP per person (TL)'],['earn','Daily earnings (TL)'],['fem','Women’s share'],['yk','Public investment per person 2026 (TL)'],['sk','Defense and security per person 2025 (TL)'],['sp','Defense and security share']];
function ptab(){const a=Object.values(P).sort((x,y)=>ps.k=='n'?ps.d*x.n.localeCompare(y.n,'tr'):ps.d*(x[ps.k]-y[ps.k]));$('pt').innerHTML=`<thead><tr>${PC.map(c=>`<th class="${c[0]=='n'?'':'n'}"><button data-pt="${c[0]}">${c[1]}${ps.k==c[0]?(ps.d>0?' ↑':' ↓'):''}</button></th>`).join('')}</tr></thead><tbody>${a.slice(0,allP?81:15).map(p=>`<tr>${PC.map((c,i)=>i?`<td class="n" data-l="${c[1]}">${N(p[c[0]])}${['mis','fem','sp'].includes(c[0])?'%':''}</td>`:`<td data-l="Province"><button class="lk" data-il="${p.k}">${p.n}</button></td>`).join('')}</tr>`).join('')}</tbody>`;$('pm').textContent=allP?'Show first 15 provinces':'Show all 81 provinces'}
function decs(){const a=F.filter(f=>!f.un&&f.y),b={};for(const f of a){const d=f.y<1930?1920:Math.floor(f.y/10)*10;b[d]=(b[d]||0)+1}const k=[];for(let d=1920;d<=2020;d+=10)k.push(d);const mx=Math.max(...k.map(d=>b[d]||0)),t=k.reduce((m,d)=>(b[d]||0)>(b[m]||0)?d:m,1920);
$('dect').textContent=`Of the ${N(a.length)} factories and firms with a known founding year, ${N(b[t])} were founded in the ${t}s. No founding year was found for the other ${N(F.filter(f=>!f.un).length-a.length)} records on the map.`;
$('dec').innerHTML=k.map(d=>`<button data-d="${d}" title="${d<1930?'before 1930':d+'s'}: ${b[d]||0}"><b>${b[d]||0}</b><i style="height:${Math.max(1,76*(b[d]||0)/mx)}%"></i>${d<1930?'<30':String(d).slice(2)}</button>`).join('')}
async function boot(){colors();
const [fa,pr,ilg,meta]=await Promise.all([get('fabrikalar.json'),get('iller-veri.json'),get('iller.json'),get('ozet.json')]);
F=fa;F.forEach((f,i)=>{f.i=i;f.k=fold([f.n,f.o,SEC[f.s],f.d].join(' '))});for(const p of pr){P[p.k]=p}for(const p of pr)p.n100=0;for(const f of F)if(!f.un&&P[f.p])P[f.p].n100++;
cv=L.canvas({padding:.3,pane:'fab',tolerance:6});
ilL=L.geoJSON(ilg,{pane:'il',renderer:L.canvas({pane:'il',padding:.3}),onEachFeature:(f,l)=>{}}).addTo(map);
map.on('click',e=>{const x=e.latlng;let h=null;ilL.eachLayer(l=>{if(!h&&l.getBounds().contains(x)&&inside(l.feature.geometry,x.lng,x.lat))h=l.feature.properties.k});if(h)S.sec1?kset(h):il(h)});
selG=L.layerGroup().addTo(map);const labs=[];
const MID=[59,45,41,46,26],BIG=[34,6,35,1,16,27,42,41,59,38,21,55,61,25,7,65,46,58,26,20,45];
for(const f of ilg.features){const {k,n,c}=f.properties;P[k].c=c;labs.push([MID.includes(k)?6.1:BIG.includes(k)?0:7,L.marker([c[1],c[0]],{icon:L.divIcon({className:'',iconSize:[0,0]}),interactive:false,keyboard:false}).bindTooltip(n,{permanent:true,direction:'center',className:'lab',offset:[0,10],interactive:false})])}
const lab=()=>{const z=map.getZoom();for(const [m,l] of labs)z>=m&&z<11.5?l.addTo(map):l.remove()};
$('lay').innerHTML=LGR.map(([g,a])=>{const o=a.map(k=>`<option value="${k}">${LAY[k][0]}</option>`).join('');return g?`<optgroup label="${g}">${o}</optgroup>`:o}).join('');$('lay').value=S.lay;
paintIl();draw();lab();lys();badge();kar();mark();intro();$('load').remove();
get('tesisler.json').then(t=>{E=t;E.forEach((e,i)=>{e.i=i;e.k=fold([e.n,e.o,KT[e.l][3],KT[e.l][0],e.f,e.d].join(' '))});ecount();lys();edraw();kar();if(S.il)il(S.il,false,true)}).catch(()=>{$('lys').insertAdjacentHTML('beforeend','<p class="hint">Could not load power plant and mine data. Reload the page.</p>')});
let detl=false,iG,oG,rG,wG;const lines=()=>{rG?.setStyle(l=>({color:C.road}));};
const det=async()=>{if(detl)return;detl=true;const [ic,go,yo,os]=await Promise.all([get('ilceler.json'),get('goller.json'),get('yollar.json'),get('osb.json')]);
wG=L.geoJSON(go,{pane:'su',interactive:false,renderer:L.canvas({pane:'su',padding:.3}),style:()=>({stroke:false,fillColor:C.sea,fillOpacity:1})}).addTo(map);
rG=L.featureGroup(yo.map(r=>L.polyline(r[1].map(a=>[a[1],a[0]]),{pane:'yol',renderer:yc,interactive:false,weight:r[0]?1:2,color:C.road,opacity:.8}))).addTo(map);
iG=L.geoJSON(ic,{interactive:false,pane:'ilce',renderer:L.canvas({pane:'ilce',padding:.3}),style:()=>({fill:false,color:C.bd,weight:.6,opacity:.75})});oG=L.geoJSON(os,{interactive:false,pane:'osb',renderer:L.canvas({pane:'osb',padding:.3}),style:()=>({stroke:true,color:C.co,weight:1,fillColor:C.co,fillOpacity:.14})});
zl()};const yc=L.canvas({pane:'yol',padding:.3});
const zl=()=>{const z=map.getZoom();if(iG){z>=7.5?iG.addTo(map):iG.remove();z>=9?oG.addTo(map):oG.remove()}};
map.on('zoomend',()=>{lab();zl();for(const m of dots)m.setRadius(rad(m.f)+(m.f===sel?3:0));for(const k in em)em[k].eachLayer(m=>m.setRadius(er(m.e)+(m.e===sel?3:0)))});
setTimeout(()=>det().catch(()=>{}),300);
const re=()=>{colors();paintIl();mark();for(const m of dots)m.setStyle(st(m.f));for(const k in em)em[k].eachLayer(m=>m.setStyle(est(m.e)));wG?.setStyle({fillColor:C.sea});rG?.setStyle({color:C.road});iG?.setStyle({color:C.bd});oG?.setStyle({color:C.co,fillColor:C.co})};
new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',re);
const R=F.filter(f=>!f.un),n=R.length,uniq=R.filter(f=>!f.dup);
$('lede').textContent=`${N(n)} factories and industrial firms with 100 or more workers: what they make, how many people work there, when they were founded, who owns them. You can turn on power plants, dams, mines and security data in the layers.`;
$('covh').textContent=`The official number is ${N(meta.sgk100)}; the map has ${N(n)} records`;
const has=k=>R.filter(f=>f[k]).length,bar=(t,v,m)=>`<div><span>${t}</span><b>${N(v)}</b><i style="width:${100*v/m}%"></i></div>`;
$('cov').innerHTML=bar('Official number: manufacturing workplaces with 100+ insured workers (SGK, 2025)',meta.sgk100,meta.sgk100)+bar('On this map',n,meta.sgk100)+bar('Founding year known',has('y'),meta.sgk100)+bar('Owner or parent group known',has('o'),meta.sgk100)+bar('Exact facility location known',R.filter(f=>f.lv=='tesis').length,meta.sgk100);
$('covt').innerHTML=meta.cov.map(t=>`<p>${esc(t)}</p>`).join('');$('how').innerHTML=meta.how.map(t=>`<p>${esc(t)}</p>`).join('');$('how2').innerHTML=meta.how2.map(t=>`<p>${esc(t)}</p>`).join('');$('srcs').innerHTML=meta.src.concat(meta.src2).map(s=>`<li>${link(s[1],s[0])}: ${esc(s[2])}</li>`).join('');
$('top').innerHTML=uniq.sort((a,b)=>size(b)-size(a)).slice(0,12).map(row).join('');decs();ptab()}
function inside(g,x,y){const r=a=>{let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const[xi,yi]=a[i],[xj,yj]=a[j];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};return(g.type=='Polygon'?[g.coordinates]:g.coordinates).some(p=>r(p[0]))}
const tog=(s,v)=>{s.has(v)?s.delete(v):s.add(v);pg=0;draw()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.f!=null){pick(F[d.f],true);$('sug').innerHTML='';if(!b.closest('.app')&&!b.closest('header'))document.querySelector('.app').scrollIntoView()}
else if(d.e!=null){epick(E[d.e],true);$('sug').innerHTML='';if(!b.closest('.app')&&!b.closest('header'))document.querySelector('.app').scrollIntoView()}
else if(d.il){il(+d.il,true);$('sug').innerHTML='';document.querySelector('.app').scrollIntoView()}
else if(d.ck){kset(+d.ck)}
else if(d.go){if(S.kar.length<2&&S.sec1)return;mode(false);if(innerWidth<=1180)$('det').classList.remove('on');$('kar').scrollIntoView({block:'start'})}
else if(d.mode!=null){mode(d.mode=='1');if(S.sec1)document.querySelector('.app').scrollIntoView()}
else if(d.kc){S.kar=[];try{localStorage.removeItem('fab-kar')}catch{}kar();mark();if(S.il)il(S.il,false,true)}
else if(d.ks){S.kar=d.ks.split(',').map(Number);try{localStorage.setItem('fab-kar',JSON.stringify(S.kar))}catch{}kar();mark();if(S.il)il(S.il,false,true)}
else if(d.kb!=null){const t=b.closest('#kar')?'#kar':'#det';S.kb=d.kb=='1';const y=b.getBoundingClientRect().top;kar();if(S.il)il(S.il,false,true);const n=document.querySelector(`${t} [data-kb="${d.kb}"]`);if(n){if(t=='#kar')scrollBy(0,n.getBoundingClientRect().top-y);n.focus({preventScroll:true})}}
else if(d.j!=null){const h=$('jg'+d.j),D=$('det');D.scrollTop+=h.getBoundingClientRect().top-D.getBoundingClientRect().top-D.querySelector('.jump').offsetHeight-6}
else if(d.s)tog(S.sec,+d.s);else if(d.k)tog(S[d.k],+d.i);
else if(d.t){srt={k:d.t,d:srt.k==d.t?-srt.d:(['e','ey'].includes(d.t)?-1:1)};pg=0;list()}else if(d.pt){ps={k:d.pt,d:ps.k==d.pt?-ps.d:(d.pt=='n'?1:-1)};ptab()}});
$('pm').onclick=()=>{allP=!allP;ptab()};$('pv').onclick=()=>{pg--;list()};$('nx').onclick=()=>{pg++;list()};
$('lay').onchange=e=>{S.lay=e.target.value;try{localStorage.setItem('fab-lay',S.lay)}catch{}paintIl()};
$('lys').onchange=e=>{const k=e.target.dataset.ly;if(!k)return;e.target.checked?S.on.add(k):S.on.delete(k);keep();if(sel&&!e.target.checked&&(sel.l||'fab')==k)close();if(k=='fab')draw();else if(GK[k]){badge();say()}else edraw()};
$('un').onchange=e=>{S.un=e.target.checked;draw()};$('rc').onchange=e=>{S.rc=e.target.checked;draw()};
$('rs').onclick=()=>{for(const k of['sec','sz','er','ow'])S[k].clear();S.un=S.rc=$('un').checked=$('rc').checked=false;pg=0;draw()};
$('ft').onclick=()=>{const o=$('flt').classList.toggle('on');$('ft').textContent=o?'Hide factory filters':'Show factory filters';$('ft').setAttribute('aria-expanded',o);$('flt').style.order=''};
$('q').oninput=e=>{const w=fold(e.target.value).split(/\s+/).filter(Boolean);if(!w.length||w.join('').length<2){$('sug').innerHTML='';return}
const p=Object.values(P).filter(p=>fold(p.n).startsWith(w.join(' '))).slice(0,3),a=F.filter(f=>w.every(x=>f.k.includes(x)||fold(P[f.p]?.n).startsWith(x))).sort((x,y)=>(fold(y.n).startsWith(w[0])-fold(x.n).startsWith(w[0]))||size(y)-size(x)).slice(0,12);
const q2=E.filter(f=>f.n&&w.every(x=>f.k.includes(x)||fold(P[f.p]?.n).startsWith(x))).sort((x,y)=>(fold(y.n).startsWith(w[0])-fold(x.n).startsWith(w[0]))||(y.mw||0)-(x.mw||0)).slice(0,8);if(q2.length)a.length=Math.min(a.length,8);
$('sug').innerHTML=p.map(x=>`<button data-il="${x.k}">${x.n}<small>province profile</small></button>`).join('')+a.map(f=>`<button data-f="${f.i}">${esc(f.n)}<small>${esc(SEC[f.s]||'')}${yer(f)?', '+esc(yer(f)):''}${emp(f)?', '+emp(f)+' workers':''}</small></button>`).join('')+q2.map(e=>`<button data-e="${e.i}">${esc(e.n)}<small>${esc([KT[e.l][3],yer(e),e.mw?N(e.mw)+' MW':''].filter(Boolean).join(', '))}</small></button>`).join('')||'<button disabled>No results</button>'};
$('q').onkeydown=e=>{if(e.key=='Escape')$('sug').innerHTML='';if(e.key=='Enter')$('sug').querySelector('button:not(:disabled)')?.click()};
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(S.sec1)mode(false);else if(sel||S.il)close()}});$('cmpb').onclick=()=>mode(true);
boot().catch(e=>{console.error(e);const l=$('load');if(l)l.textContent='Could not load the data. Reload the page.'});
}
