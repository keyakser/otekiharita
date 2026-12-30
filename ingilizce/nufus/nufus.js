import{$,$$,al,say,yuz,kacis,cubuklar,cizgi,tablo,kisa,seritler}from'../ortak/harita.js';
import{ilHaritasi,nerede,yukari}from'./il.js';
const D=await al('veri.json'),Y=D.yil,SON=Y[Y.length-1],ix=y=>Y.indexOf(y);
const N=(k,y)=>D.n[k][ix(y)],bag=(k,S)=>S.kip==='koy'||S.kip==='zirve'?0:nerede(D,k,S.yil);
const TAH=y=>y>2000&&y<2007,yn=n=>n>=1e6?say(n/1e6,n>=1e7?1:2)+' million':n>=1e4?say(Math.round(n/1e3))+' thousand':say(n);
// iki sayım arası yıllık ortalama değişim (%); sınırı değişen ilde yok. 2001 için 2000'in düzeltilmiş tahmini kullanılır
const onceki=y=>Y[ix(y)-1];
function deg(k,y,x=onceki(y)){if(!x)return null;const a=x===2000&&y>2000?D.t2000[k]:k==='TR'?D.tr[ix(x)]:N(k,x),b=k==='TR'?D.tr[ix(y)]:N(k,y);if(!a||!b)return null;if(k!=='TR')for(const s in D.sinir)if(+s>x&&+s<=y&&D.sinir[s].includes(+k))return null;return((b/a)**(1/(y-x))-1)*100}
const RN=['#f3f5dc','#cfdfa6','#93bf7f','#4f9670','#1d6a62','#0d3b4c'],BN=[2e5,5e5,1e6,2e6,5e6],LN=['Under 200,000','200,000–500,000','500,000–1 million','1–2 million','2–5 million','Over 5 million'];
const RD=['#b8321a','#e0774a','#f3bd94','#d9e6c4','#7fbb93','#2c8574','#0b4a4c'],BD=[-2,-1,0,1,2,3.5],LD=['fell over 2% a year','fell 1–2%','fell up to 1%','rose up to 1%','rose 1–2%','rose 2–3.5%','rose over 3.5%'];
const RP=['#f3f5dc','#cfdfa6','#93bf7f','#4f9670','#1d6a62','#0d3b4c'],BP=[.5,1,1.5,2.5,5],LP=['Under 0.5%','0.5–1%','1–1.5%','1.5–2.5%','2.5–5%','Over 5%'];
const RZ=['#b8321a','#e0774a','#f3bd94','#bcd3a0','#1d6a62'],LZ=['1970s or earlier','1980s','1990–2000','2001–2024','2025: at its peak now'],zi=y=>y<1980?0:y<1990?1:y<=2000?2:y<SON?3:4;
const RK=['#f3f5dc','#e8dfae','#d9bd72','#b98a3f','#7d5620'],BK=[10,20,35,50],LK=['Under 10%','10–20%','20–35%','35–50%','Over 50%'];
const kat=(v,B)=>{let i=0;while(i<B.length&&v>=B[i])i++;return i},BOS='#c3c7b4';
const pay=(k,y)=>N(k,y)?N(k,y)/D.tr[ix(y)]*100:null,kv=(k,y)=>D.koy[k]?.[y]??null;
const renk=(k,S)=>{if(S.kip==='zirve')return RZ[zi(D.zirve[k])];if(S.kip==='koy'){const v=kv(k,S.yil);return v==null?BOS:RK[kat(v,BK)]}const n=N(k,S.yil);if(!n)return k===31?'#c5e04a':BOS;if(S.kip==='nufus')return RN[kat(n,BN)];if(S.kip==='pay')return RP[kat(pay(k,S.yil),BP)];const d=deg(k,S.yil);return d==null?BOS:RD[kat(d,BD)]};
const dy=d=>d==null?'':(d>=.05?'+':d<=-.05?'−':'')+say(Math.abs(d),1)+'%',py=p=>yuz(p,p<1?2:1);
const deger=(k,S)=>S.kip==='zirve'?String(D.zirve[k]):S.kip==='koy'?(kv(k,S.yil)==null?'':yuz(kv(k,S.yil),0)):!N(k,S.yil)?'':S.kip==='nufus'?yn(N(k,S.yil)):S.kip==='pay'?py(pay(k,S.yil)):dy(deg(k,S.yil));
const adi=(k,S)=>S.kip==='zirve'||S.kip==='koy'?'':D.eski[S.yil]?.[k];
const il=(k,S)=>S.H.il[k].n;
// --- metin
const sira=(f,ter)=>Object.keys(D.n).map(Number).map(k=>({k,v:f(k)})).filter(x=>x.v!=null).sort((a,b)=>ter?a.v-b.v:b.v-a.v);
const cb=(L,S,yaz,c)=>cubuklar(L.map(x=>({id:'i'+x.k,a:adi(x.k,S)||il(x.k,S),v:Math.abs(x.v),c:c?.(x)})),{tik:true,yaz:(v)=>yaz(v)});
function ozet(S){const y=S.yil,T=D.tr[ix(y)];
  if(S.kip==='zirve'){const G=sira(k=>D.zirve[k]===SON?null:D.zirve[k],1),e=G.filter(x=>x.v<=2000);return`<p class="buyuk">${e.length} provinces</p><p>had their most populous year in 2000 or earlier. ${81-G.length} provinces are at their highest in ${SON}.</p><h3>Earliest peaks</h3><ul class="liste">${e.map(x=>`<li><button type="button" data-v="i${x.k}"><b>${kacis(il(x.k,S))}</b><span>${x.v}</span><small>${say(x.v===2000?D.t2000[x.k]:N(x.k,x.v))} people then, ${say(N(x.k,SON))} now</small></button></li>`).join('')}</ul>`}
  if(S.kip==='koy'){const g=D.koy.TR[y],L=sira(k=>kv(k,y));return`<p class="buyuk">${yuz(g,1)}</p><p>${y>2012?`Share of people living in rural areas in ${y}.`:`Share of people living in towns and villages in ${y}.`}</p><h3>Share living in villages, 1927–2012</h3>${cizgi(D.kk,{ad:'People living in towns and villages',yaz:v=>yuz(v,0)})}<h3>Most rural provinces</h3>${cb(L.slice(0,12),S,v=>yuz(v,0))}<p class="kay">No figures for 2013–2021: villages in metropolitan municipalities began to be counted as neighborhoods, so the numbers can no longer be compared.</p>`}
  if(S.kip==='degisim'){const x=onceki(y);if(!x)return'<p>The first census was held in 1927, so there is nothing earlier to compare with. Move the year forward.</p>';const g=deg('TR',y),A=sira(k=>deg(k,y)),e=A.filter(q=>q.v<0),ar=y-x>1?`Between ${x} and ${y}`:`In ${y}`;
    return`<p class="buyuk">${e.length?say(e.length)+(e.length===1?' province':' provinces'):'No province'}</p><p>${ar}, ${e.length?'lost':'had a fall in'} population. Turkey’s population ${g<0?'fell':'grew'} by an average of ${yuz(Math.abs(g),1)} a year.${y===2000?' The 2000 census overcounted, so the real growth was lower than this.':''}</p><h3>Fastest growing</h3>${cb(A.slice(0,8),S,v=>'+'+yuz(v,1),q=>RD[kat(q.v,BD)])}${e.length?`<h3>Fastest shrinking</h3>${cb(e.slice(-8).reverse(),S,v=>'−'+yuz(v,1),q=>RD[kat(q.v,BD)])}`:''}<p class="kay">Annual average. Provinces left blank had major boundary changes in between.</p>`}
  const A=sira(k=>S.kip==='pay'?pay(k,y):N(k,y)),ist=pay(34,y),ilk=A.slice(0,12);
  return`<p class="buyuk">${say(T)}</p><p>Turkey’s population in ${y}${TAH(y)?' (TÜİK estimate)':''}. ${y>1998?'':`There were ${say(A.length)} provinces then; today there are 81. `}About ${say(ist,0)} in every 100 people live${y===SON?'':'d'} in İstanbul.</p>${cizgi(Y.map((q,i)=>[q,D.tr[i]]),{ad:'Population of Turkey',yaz:yn})}<h3>Most populous provinces</h3>${cb(ilk,S,v=>S.kip==='pay'?py(v):yn(v))}<h3>Least populous</h3>${cb(A.slice(-6).reverse(),S,v=>S.kip==='pay'?py(v):yn(v))}`}
const sirali=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
function kart(k,S){const y=S.kip==='zirve'?SON:S.yil,n=N(k,y),b=nerede(D,k,y),i=ix(y);let h='';
  if(!n){h+=k===31?`<p>In ${y} Hatay was not part of Turkey. It became a province in ${D.oldu[31]}.</p>`:`<p>In ${y} ${kacis(il(k,S))} was not a province; it was part of <b>${kacis(il(b,S))}</b>. It became a province in ${D.oldu[k]}. That year’s figure is included in ${kacis(il(b,S))}.</p>`}
  else{const s=sira(q=>N(q,y)).findIndex(x=>x.k===k)+1;h+=`<p class="buyuk">${say(n)}</p><p>${adi(k,S)?`In ${y} it was called ${adi(k,S)}. `:''}In ${y} it ranked ${sirali(s)} among provinces, with ${py(pay(k,y))} of the country’s population${TAH(y)?' (TÜİK estimate)':''}.</p>`;
    const d=deg(k,y),x=onceki(y);if(x)h+=d==null?`<p>Between ${x} and ${y} the province’s boundary ${N(k,x)?'changed substantially':'was redrawn'}, so no change was calculated.</p>`:`<p>${d<0?'Down':'Up'} compared with ${x>=2007||TAH(y)?'the previous year':x}: ${dy(d)} a year.</p>`}
  if(S.kip==='koy'){const v=kv(k,S.yil);h+=`<h3>Living in villages</h3><p>In ${S.yil}, <b>${yuz(v,1)}</b> of the population lived in ${S.yil>2012?'areas classed as rural':'towns and villages'}.</p>`}
  const T=Y.map((q,j)=>[q,D.n[k][j]]),j=T.findIndex(q=>q[1]);h+=`<h3>Since 1927</h3>${cizgi(T.slice(j),{ad:'Population of '+il(k,S),yaz:yn})}`;
  const z=D.zirve[k],zn=z===2000?D.t2000[k]:N(k,z),nn=N(k,SON);h+=z===SON?`<p>With today’s boundaries, its most populous year is ${SON}.</p>`:`<p>${D.bas[k]>1935?'With boundaries close to today’s, its most':'Its most'} populous year was <b>${z}</b>: ${say(zn)}. It has fallen ${yuz((1-nn/zn)*100,nn/zn>.99?1:0)} since then.</p>`;
  const Sı=Object.keys(D.sinir).filter(q=>D.sinir[q].includes(k));if(Sı.length){const c=Object.keys(D.bag).filter(q=>D.bag[q].some(r=>r[2]===k)&&D.oldu[q]).map(q=>`${il(q,S)} (${D.oldu[q]})`);if(c.length)h+=`<h3>Provinces split off from here</h3><p>${c.join(', ')}. This explains the sudden drops in the line.</p>`}
  if(D.disari[1927]&&k===28)h+=`<p>In 1927 Şebinkarahisar was a separate province (${say(D.disari[1927][1])} people). It was abolished in 1933 and joined to Giresun.</p>`;
  const g=y>2007&&deg(k,SON,2007);h+=`<h3>Since 2007</h3><p>From ${say(N(k,2007))} to ${say(nn)} people: ${nn>=N(k,2007)?'up':'down'} ${yuz(Math.abs(nn/N(k,2007)-1)*100,1)}.</p>`;return h}
const ank=(R,L)=>R.map((c,i)=>`<span><i style="background:${c}"></i>${L[i]}</span>`).join('');
const S=await ilHaritasi({D,ad:'Map of population by province. You can use the search box on the left to pick a province.',kip:'nufus',yil:SON,yillar:S=>S.kip==='zirve'?null:S.kip==='koy'?Object.keys(D.koy.TR).map(Number):Y,isaret:S=>S.kip==='koy'?[2007,2012,2022,2025]:[1927,1950,1970,1990,2007,2025],isaretDar:S=>S.kip==='koy'?[2007,2025]:[1927,1980,2025],hiz:700,bag,renk,adi,alt:deger,gizle:(k,S)=>!!bag(k,S)||(S.kip!=='zirve'&&S.kip!=='koy'&&!N(k,S.yil)),
  tema:{deniz:'#d7f25a',komsu:'#c5e04a',kara:'#eef0da',sinir:'#fdfff0',kabartma:.26,yazi:'#1d2600',hale:'#fdfff0e6',vurgu:'#1d2600'},
  altYazi:(k,S)=>S.kip==='zirve'?'':String(S.yil),ozet,kart,leg:S=>S.kip==='nufus'?ank(RN,LN):S.kip==='pay'?ank(RP,LP):S.kip==='degisim'?ank([...RD,BOS],[...LD,'boundary changed']):S.kip==='koy'?ank(RK,LK):ank(RZ,LZ),
  ipucu:(k,S)=>{const b=bag(k,S),v=deger(k,S);if(b)return`<b>${il(k,S)}</b>Not a province in ${S.yil}; part of ${il(b,S)}`;if(!v)return`<b>${il(k,S)}</b>${S.kip==='degisim'?'Boundary changed, not comparable':'No data for this year'}`;return`<b>${kacis(adi(k,S)||il(k,S))}</b>${({nufus:()=>say(N(k,S.yil))+' people',pay:()=>v+' of the country’s population',degisim:()=>`${onceki(S.yil)}–${S.yil}, ${v} a year`,zirve:()=>'Peak year: '+v,koy:()=>'Living in villages: '+v})[S.kip]()}`}});
// --- alt bölümler
const IK=Object.keys(D.n).map(Number),de=k=>(N(k,SON)/N(k,2007)-1)*100,ay=IK.slice().sort((a,b)=>de(b)-de(a)),yr=(L)=>cubuklar(L.map(k=>({id:'i'+k,a:S.H.il[k].n,v:Math.abs(de(k)),c:de(k)<0?'#b8321a':'#1d6a62'})),{tik:true,yaz:v=>yuz(v,v<1?1:0)});
$('#boAlt').textContent=`2007 to ${SON}. The boundaries of all 81 provinces and the counting method stayed the same over these years. ${IK.filter(k=>de(k)<0).length} provinces lost population.`;
$('#bo').innerHTML=`<div class="iki2"><div><h3>Grew the most</h3>${yr(ay.slice(0,12))}</div><div><h3>Emptied the most</h3>${yr(ay.slice(-12).reverse())}</div></div>`;
$$('#bo [data-v]').forEach(b=>b.onclick=()=>{S.ilAc(+b.dataset.v.slice(1),1);yukari()});
const ZL=IK.filter(k=>D.zirve[k]<=2000).sort((a,b)=>D.zirve[a]-D.zirve[b]||de(a)-de(b)),zn=k=>D.zirve[k]===2000?D.t2000[k]:N(k,D.zirve[k]);
$('#ziAlt').textContent=`${ZL.length} provinces had their most populous year in 2000 or earlier. Each strip shows the province’s population at every count; the dark mark is the peak year.`;
{const YS=Y.filter(y=>y<=2000||y===2010||y===2020||y===2025);seritler($('#zi'),{bas:1927,son:SON,isaret:[1927,1950,1970,1990,2010,2025],tikla:k=>{S.ilAc(+k,1);yukari()},satir:ZL.map(k=>({id:k,a:S.H.il[k].n,s:`${D.zirve[k]}: ${say(zn(k))}, now ${say(N(k,SON))}`,b:YS.filter(y=>N(k,y)&&y>=D.bas[k]).map(y=>({y0:Math.max(1927,y-1),y1:Math.min(SON,y+1),v:y===2000?D.t2000[k]:N(k,y),t:`${y}: ${say(y===2000?D.t2000[k]:N(k,y))}`,c:y===D.zirve[k]?'#b8321a':'#8fae52'}))}))})}
$('#tAlt').textContent='Tap a province name to open it on the map. Empty cell: not a province that year. Figures follow each year’s own province boundaries.';
const su=y=>({b:String(y),v:k=>N(k,y),y:k=>N(k,y)?say(N(k,y)):'–',sayi:1});
tablo($('#t'),{sutun:[{b:'Province',v:k=>S.H.il[k].n},su(1927),su(1950),su(1980),su(2000),su(2007),su(SON),{b:'Since 2007',v:de,y:k=>dy(de(k)),sayi:1},{b:'Peak year',v:k=>D.zirve[k],sayi:1}],veri:()=>IK,sira:6,yon:-1,ilk:15,tikla:k=>{S.ilAc(k,1);yukari()}});
S.basla();
