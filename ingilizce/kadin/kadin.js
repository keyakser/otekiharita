import{$,$$,harita,al,say,cubuklar,cizgi,kacis,zaman,secenek,arama,tablo,notlar,kaynakBagi}from'../ortak/harita.js';
const yukari=()=>scrollTo({top:0,behavior:'smooth'});
const D=await al('veri.json'),Y=D.yillar,ILK=Y[0],SON=Y[Y.length-1];let yil=SON,hep=true,kip='sayi',sec=null,H,hazir=false;
// D.il[k]: {yıl: öldürülen kadın}; D.aile[k]: aile üyeleri dahil 2023–2025; D.nuf[k]: {yıl: kadın nüfusu}; D.tam: eksiksiz yıllar (oran bunlardan)
const R=['#4a3560','#6d4a8f','#9468c0','#bd93e6','#e3cbff'],BS={sayi:[0,2,5,12],hepsi:[5,10,20,50]};
const v=(k,y=yil)=>D.il[k]?.[y]??(D.tam.includes(y)?0:null),top=k=>Y.reduce((a,y)=>a+(D.il[k]?.[y]||0),0);
const oran=k=>D.tam.reduce((a,y)=>a+v(k,y),0)/D.tam.reduce((a,y)=>a+D.nuf[k][y],0)*1e6,oy=k=>v(k)/D.nuf[k][yil]*1e6,TAM=D.tam[0]+'–'+D.tam.at(-1);
const deg=k=>hep?(kip==='sayi'?top(k):oran(k)):(kip==='sayi'?v(k):oy(k));
const bas=()=>kip==='oran'?(hep?[2.5,3.5,4.5,5.5]:[0,3,6,12]):hep?D.bas||BS.hepsi:BS.sayi,renk=q=>q==null?null:R[bas().filter(b=>q>b).length];
const sira_=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),bic=q=>q==null?'no data':kip==='oran'?`${say(q,1)} per million women`:say(q),ne=()=>hep?(kip==='oran'?TAM:`${ILK}–${SON}`):String(yil);
const ulus=y=>D.ulusal.find(u=>u[0]===y);
const yard=`<div class="yardim">${D.yardim.map(q=>`<p><a href="${q[2]}">${kacis(q[0])}</a> ${kacis(q[1])}</p>`).join('')}</div>`;
H=await harita({el:$('#h'),ad:'Femicide map. Use the search box on the left to choose a province.',pay:()=>innerWidth>860?{s:30,g:60,u:40,a:110}:{s:8,g:8,u:14,a:120},
  renk:{deniz:'#1a0e25',komsu:'#352546',kara:'#33224a',sinir:'#1a0e25aa',ilce:'#1a0e2555',kabartma:.25,yazi:'#fff',hale:'#21102fd0',vurgu:'#fff'},ilRengi:i=>renk(deg(i.k)),
  ipucu:q=>q.il?`<b>${H.il[q.il].n}</b><span>${ne()}: ${bic(deg(q.il))}</span>`:null,tikla:q=>q?.il?ilAc(q.il):ozet()});
$('.yuk')?.remove();H.ilceYukle();
const bagla=()=>{const x=$('#a .kapa');if(x)x.onclick=ozet;$$('#a .cubuk button').forEach(b=>b.onclick=()=>ilAc(+b.dataset.v,1))};
const L_=()=>H.iller.map(i=>({id:i.k,a:i.n,v:deg(i.k)})).filter(x=>x.v).sort((a,b)=>b.v-a.v);
function ozet(){sec=null;H.secili=null;history.replaceState(null,'',location.pathname+location.search);const u=ulus(yil),t=hep?D.ulusal.reduce((a,u)=>a+u[1],0):u?.[1];
  $('#a').innerHTML=`<p class="buyuk">${t!=null?say(t):'–'}</p><p>${t===1?'woman was':'women were'} killed by a husband, ex-husband, boyfriend or fiancé ${hep?`from ${ILK} to ${SON}`:`in ${yil}`}. The real number is higher.</p><p>Women killed by a relative, acquaintance or stranger are not in this number.</p><h3>${kip==='oran'?'Highest provinces per population':'Which provinces have the most?'}</h3>${cubuklar(L_().slice(0,10),{tik:true,yaz:q=>kip==='oran'?say(q,1):say(q)})}${kip==='oran'?`<p class="kay">Per million women${hep?', per year. '+TAM+' average':''}.</p>`:''}${yard}`;bagla();H.kirlet()}
function ilAc(k,git){sec=k;H.secili=k;history.replaceState(null,'','#il='+k);const S=Y.map(y=>[y,v(k,y)]),t=top(k),o=oran(k),r=H.iller.map(i=>oran(i.k)).filter(x=>x!=null).sort((a,b)=>b-a).indexOf(o)+1,ai=D.aile[k];
  $('#a').innerHTML=`<div class="bas"><div><h2>${H.il[k].n}</h2></div><button class="kapa" aria-label="Close">×</button></div><p class="buyuk">${say(t)}</p><p>${t===1?'woman was':'women were'} killed by a husband, ex-husband, boyfriend or fiancé from ${ILK} to ${SON}.${hep?'':` In ${yil}: ${v(k)?say(v(k)):'no record'}.`}</p>${o!=null?`<p>${say(o,1)} per million women per year (${TAM}). Ranks ${sira_(r)} of 81 provinces.</p>`:''}<p>Counting killings by family members too, 2023–2025: ${ai?say(ai)+(ai===1?' case':' cases'):'no recorded case'}.</p><h3>Year by year</h3>${cizgi(S,{ad:'Femicides',renk:'#c9a2ff'})}${yard}`;bagla();if(git)H.ilGit(k);H.kirlet()}
const leg=()=>{const b=bas();$('#leg').innerHTML=`<b>${kip==='oran'?'Per million women, per year':'Women killed'}, ${ne()}</b>`+R.map((c,i)=>`<span><i style="background:${c}"></i>${i===0?(b[0]===0?'0':`${b[0]} or fewer`):i===4?`over ${b[3]}`:kip==='oran'?`${b[i-1]}–${b[i]}`:`${b[i-1]+1}–${b[i]}`}</span>`).join('')};
const taze=()=>{if(!hazir)return;leg();sec?ilAc(sec):ozet()};
// kaydırıcının ilk basamağı bütün yılların toplamıdır
zaman($('#z'),{bas:ILK-1,son:SON,deger:ILK-1,hiz:1100,yaz:y=>y===ILK-1?'All':y,isaret:[ILK-1,...Y.filter(y=>innerWidth>700?y%2===1:y===2020||y===2025)],degis:y=>{hep=y===ILK-1;yil=hep?SON:y;taze()}});
secenek($('#kip'),k=>{kip=k;taze()});
arama($('#ara'),{yer:'Search provinces',ad:'Search provinces',liste:()=>H.iller.map(i=>({a:i.n,b:'',v:i.k})),sec:k=>ilAc(k,1)});
hazir=true;leg();const m=/^#il=(\d+)/.exec(location.hash);m&&H.il[m[1]]?ilAc(+m[1],1):ozet();window.NH={H,ilAc,ozet};
$('#yiAlt').textContent=D.metin.yil;$('#yi').innerHTML=`<div class="uc">${D.seriler.map(s=>`<div><h3>${kacis(s.a)}</h3>${cizgi(s.s,{ad:s.a,renk:'#c9a2ff',w:420,h:170})}<p class="kay">${kacis(s.n||'')}</p>${kaynakBagi(s.u)}</div>`).join('')}</div>`;
$('#kmAlt').textContent=D.metin.kim;$('#km').innerHTML=`<div class="uc">${D.dagilim.map(g=>`<div><h3>${kacis(g.a)}</h3>${cubuklar(g.L.map(([a,v])=>({a,v})),{yaz:g.y?q=>say(q,q%1?1:0)+'%':say})}${g.n?`<p class="kay">${kacis(g.n)}</p>`:''}${kaynakBagi(g.u)}</div>`).join('')}</div>`;
$('#olAlt').textContent='Laws, court cases, campaigns.';const OG={kampanya:'Campaign',karar:'Decision',yasa:'Law',dava:'Court case'};$('#ol').innerHTML=`<ul class="ol">${D.olay.map(o=>`<li><span>${kacis(o.t)}, ${OG[o.g].toLowerCase()}</span><b>${kacis(o.a)}</b><p>${kacis(o.m)}</p>${o.n?`<p class="kay">${kacis(o.n)}</p>`:''}${kaynakBagi(o.u)}</li>`).join('')}</ul>`;
$('#tAlt').textContent=D.metin.tablo;
tablo($('#t'),{sutun:[{b:'Province',v:i=>i.n,y:i=>i.n},{b:`Total`,v:i=>top(i.k),y:i=>say(top(i.k)),sayi:1},{b:'Per million women, per year',v:i=>oran(i.k),y:i=>say(oran(i.k),1),sayi:1},...Y.slice(-4).map(y=>({b:String(y),v:i=>v(i.k,y),y:i=>v(i.k,y)==null?'–':say(v(i.k,y)),sayi:1}))],veri:()=>H.iller,sira:1,yon:-1,ilk:15,tikla:i=>{ilAc(i.k,1);yukari()}});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>${k[2]?': '+kacis(k[2]):''}</li>`).join('')+'<li>Relief: Mapzen/AWS Terrain Tiles. Province and district boundaries: geoBoundaries (CC BY 4.0).</li>';
