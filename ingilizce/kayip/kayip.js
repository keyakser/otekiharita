import{$,al,say,cubuklar,cizgi,zaman,kacis,kaynakBagi}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json'),BAS=1980,SON=2026,HEP=BAS-1;
const T={aihm:{a:'European Court ruling',c:'#1f3d5c'},cinayet:{a:'Killing',c:'#9b1c1c'},dava:{a:'Disappearance and trial',c:'#7a4b00'},kazi:{a:'Mass grave and excavation',c:'#4a4540'},hafiza:{a:'Memorial site',c:'#2f6b4a'}};
// renk ölçeği: ilk kutu "veri yok"
const RK=['#e6ddcf','#d6c3ad','#c1a184','#a47a5c','#7f553c'],YOK='#f6f4f0';
const DZ={tihv:{a:'Disappeared in custody, TİHV',b:'people disappeared in custody',es:[0,5,20,50,100]},tbmm:{a:'Unsolved killings, Parliament',b:'unsolved political killings',es:[0,30,100,150,200]}};
let dz='tihv',yil=HEP,Z;
const deger=k=>D.il[dz][k]??null; // iller hep dönemin toplamıyla boyanır; yıl yalnız kayıtları süzer
const kademe=(v,E)=>E.filter(e=>v>=e).length-1;
// işaret: her tür ayrı biçim, renk tek başına bırakılmaz
const simge=(c,x,y,r,p)=>{const k=T[p.g].c;c.beginPath();if(p.g==='cinayet')c.arc(x,y,r*.86,0,7);else if(p.g==='aihm')c.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);else if(p.g==='dava'){c.moveTo(x,y-r*1.1);c.lineTo(x+r*1.1,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r*1.1,y);c.closePath()}else if(p.g==='kazi'){c.moveTo(x-r,y+r*.8);c.lineTo(x,y-r);c.lineTo(x+r,y+r*.8);c.closePath()}else{c.arc(x,y,r*.95,0,7)}
  c.lineJoin='round';if(p.g==='hafiza'){c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=k;c.stroke()}else{c.fillStyle=k;c.fill();c.lineWidth=1.4;c.strokeStyle='#fff';c.stroke()}};
const ilk=L=>L.slice().sort((a,b)=>a.yl-b.yl);
const ilCubuk=(Q)=>Object.keys(D.il[dz]).map(k=>({id:k,a:Q.H.il[k].n,v:deger(k)})).filter(x=>x.v).sort((a,b)=>b.v-a.v);
const ozet=(G,Q)=>{const q=D.dizi[dz];
  if(Q.grup)return`<p class="buyuk">${say(G.length)}</p><p>${{aihm:G.length===1?'European Court ruling. Selected rulings on disappearances and killings.':'European Court rulings. Selected rulings on disappearances and killings.',cinayet:'widely reported killings and attacks. Each shows where it stands today.',dava:'disappearance cases and group trials.',kazi:'excavation or tip-off sites. Only those mentioned in the press and in reports.',hafiza:'commemoration and memorial sites.'}[Q.grup]}${yil===HEP?'':` Year: ${yil}.`}</p>${Q.liste(ilk(G),25)}`;
  if(yil===HEP)return`<p class="buyuk">${say(q.ulke)}</p><p>${DZ[dz].b}: ${kacis(q.ad)}, ${kacis(q.donem)}.${dz==='tbmm'?' Of these, 218 are recorded as solved.':''} The exact number is not known; different bodies give different figures.</p><h3>${dz==='tihv'?'Provinces with the most disappearances':'By province'}</h3>${cubuklar(ilCubuk(Q).slice(0,12),{tik:true})}<p class="kay">${kacis(q.tanim)}</p>${kaynakBagi(q.kaynak)}`;
  const u=D.ulusal.kayip.meclis[yil],c=D.ulusal.cinayet.meclis[yil];
  return`<p class="buyuk">${yil}</p>${u!=null||c!=null?`<p>According to Parliament’s 2013 report, the count for this year was ${[c!=null&&`${say(c)} unsolved political ${c===1?'killing':'killings'}`,u!=null&&`${say(u)} enforced ${u===1?'disappearance':'disappearances'}`].filter(Boolean).join(' and ')}.</p>${kaynakBagi(D.ulusal.toplam[7][4])}`:`<p class="uyari">No national figure for ${yil}.</p>`}${G.length?`<h3>Records on the map, ${yil}</h3>${Q.liste(G)}`:`<p style="margin-top:14px">No records on the map for this year.</p>`}`};
const ilKart=(k)=>{const S3=['tihv','tbmm'].map(z=>[z,D.il[z][k]]),y=D.yerler[k];
  const L=S3.map(([z,n])=>[{tihv:'Disappeared in custody, 1980–2000',tbmm:'Unsolved killings, 1975–1994'}[z],n==null?'No data':say(n)]);
  return`${kv(L)}<p class="kay">The first figure is from TİHV, the second from Parliament’s 1995 report. They count different things and cannot be added together.</p>${y&&y.length>1?`<h3>Places, according to TİHV</h3>${cubuklar(y.map(([a,n])=>({a,v:n})),{})}${kaynakBagi(D.dizi.tihv.kaynak)}`:''}`};
const S=await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy:p=>p.g==='hafiza'?6.6:p.g==='kazi'?6.4:5.6,yay:30,adet:'records',yer:'Search province, district, name or case',adEsik:5,ozet,ilKart,
  suz:p=>yil===HEP||p.yl===yil,acarken:p=>{if(yil!==HEP&&p.yl!==yil){yil=HEP;Z?.kur(HEP)}},
  kart:p=>`<p class="durum">${kacis(p.d)}</p><p class="metin">${kacis(p.metin)}</p>${kv([[p.g==='kazi'?'Excavation':p.g==='hafiza'?'Date':'Incident',p.gun],['Place',p.yr!==p.alt?p.yr:null],['Ruling',p.karar]])}${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}`,
  ipucu:(q,H)=>q.il?`<b>${H.il[q.il].n}</b><span>${(v=>v==null?'No data':say(v)+(dz==='tbmm'?(v===1?' killing':' killings'):(v===1?' person':' people')))(deger(q.il))}, ${D.dizi[dz].donem}</span>`:'',
  harita:{ad:'Map of Turkey: disappearance figures by province and record points. Use the search on the left to choose a record.',renk:{deniz:'#cdd0cd',komsu:'#dddcd7',kara:YOK,sinir:'#5b524a80',ilce:'#5b524a22',kabartma:.3,yazi:'#1c1917',hale:'#fbf9f6e0',vurgu:'#1c1917'},
    ilRengi:i=>{const v=deger(i.k);return v==null?YOK:RK[kademe(v,DZ[dz].es)]},etiketSira:i=>D.il.tihv[i.k]||0},
  tablo:H=>({sutun:[{b:'Record',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Type',v:p=>T[p.g].a},{b:'Year',v:p=>p.yl,sayi:1},{b:'Place',v:p=>p.yr,y:p=>kacis(p.yr)},{b:'Status',v:p=>p.d,y:p=>kacis(p.d)}],sira:2,yon:1,ilk:15})});
function leg(){const E=DZ[dz].es,n=E.length;$('#leg').innerHTML=`<span>${dz==='tbmm'?'Killings':'People'}, ${D.dizi[dz].donem}</span><span><i style="background:${YOK};border-radius:0;outline:1px solid #0005"></i>No data</span>${E.map((e,i)=>`<span><i style="background:${RK[i]};border-radius:0;outline:1px solid #0003"></i>${i===n-1?e+' and above':`${Math.max(1,e)}–${E[i+1]-1}`}</span>`).join('')}`}
function tazele(){leg();S.H.kirlet();if(S.sec)S.hazirla();else if(S.il)S.ilAc(S.il);else S.ozet()}
$('#dizi').innerHTML=Object.entries(DZ).map(([k,v])=>`<option value="${k}">${v.a}</option>`).join('');$('#dizi').onchange=e=>{dz=e.target.value;tazele()};
const dar=innerWidth<700;
Z=zaman($('#z'),{bas:HEP,son:SON,deger:HEP,hiz:900,yaz:v=>v===HEP?'All':v,isaret:dar?[1990,2000,2010,2020]:[1985,1990,1995,2000,2005,2010,2015,2020,2026],degis:v=>{yil=v;tazele()}});leg();
const say0=v=>say(v);
{const U=D.ulusal,dizi=(o,a,b)=>{const L=[];for(let y=a;y<=b;y++)L.push([y,o[y]??null]);return L},k2=U.toplam[7][4];
 $('#yyAlt').textContent='Disappearances peak in 1994, unsolved killings in 1993. The lines are figures from different bodies; they cannot be added together.';
 const b=(h,m,s,u,w)=>`<div><h3>${h}</h3><p>${m}</p>${cizgi(s,{w:560,h:210,ad:h,yaz:say0})}${kaynakBagi(u)}</div>`;
 $('#yy').innerHTML=`<div class="not iki">${b('Forcibly disappeared, parliamentary report','Using İHD and TİHV data. For 1980–1993 the report gives a single figure: 52.',dizi(U.kayip.meclis,1994,2003),k2)}${b('Unsolved killings, TİHV','1,901 in total for 1990–2011. The figure for 2007 is not clear in the source.',dizi(U.cinayet.tihv,1990,2011),U.toplam[6][4])}${b('Unsolved killings, parliamentary report','Using İHD and TİHV data. The total written in the report is 2,872; the years add up to 2,866.',dizi(U.cinayet.meclis,1990,2011),k2)}</div>`;
 $('#saAlt').textContent='The figures differ because each body uses its own definition and covers its own period.';
 $('#sa').innerHTML=`<div class="tb"><table><thead><tr><th>Body</th><th>What did it count?</th><th>Period</th><th class="n">Number</th></tr></thead><tbody>${U.toplam.map(([a,n,z,v,u])=>`<tr><td><a href="${kacis(u)}" target="_blank" rel="noopener">${kacis(a)}</a></td><td>${kacis(n)}</td><td>${kacis(z)}</td><td class="n">${say(v)}</td></tr>`).join('')}</tbody></table></div>`;
 $('#baAlt').textContent='Official pages for people looking for relatives, witnesses and those whose rights have been violated. This site does not take applications.';
 $('#ba').innerHTML=`<div class="not">${D.destek.map(([a,u,m])=>`<div><h3><a href="${kacis(u)}" target="_blank" rel="noopener">${kacis(a)}</a></h3><p>${kacis(m)}</p></div>`).join('')}</div>`;
 $('#tAlt').textContent=`${say(D.noktalar.length)} records. This is not a complete list. Select a name to open it on the map.`}
