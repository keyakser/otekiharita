import{$,$$,al,say,yuz,cubuklar,cizgi,kacis,zaman,tablo,secenek}from'../ortak/harita.js';
import{noktaHaritasi,yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),B=D.bas,SON=D.son,TAM=SON-1;let yil=TAM,kip='pm10',hazir=false;
// kip: ad, DSÖ yıllık önerisi, yasal yıllık sınır, günlük eşik, basamaklar
const K={pm10:{a:'PM10',d:15,s:40,g:50,b:[15,25,40,60,80]},pm25:{a:'PM2.5',d:5,s:null,g:15,b:[5,10,15,25,40]}};
const R=['#4fa3d1','#a9cbd0','#ecd9a0','#dd9a45','#a9501f','#4a1c12'],YZ=['#04202e','#1b2b2c','#33290c','#2b1500','#fff','#fff'];
const bas=(v,k=kip)=>{const b=K[k].b;let i=0;while(i<b.length&&v>b[i])i++;return i},renk=v=>R[bas(v)];
const AY=['J','F','M','A','M','J','J','A','S','O','N','D'],AYU=['January','February','March','April','May','June','July','August','September','October','November','December'];
const v=(p,y=yil,k=kip)=>p[k]?.[y-B]?.[0]??null,ort=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:null;
const N=D.noktalar,ILD={};for(const p of N)(ILD[p.il]||=[]).push(p);
const ilv=(k,y=yil,q=kip)=>ort((ILD[k]||[]).map(p=>v(p,y,q)).filter(x=>x!=null)),mg=x=>say(x,x<10?1:0);
const kat=x=>{const o=x/K[kip].d;return o<=1?'Below the upper value recommended by the World Health Organization.':`<b>${say(o,1)} times</b> the upper value recommended by the World Health Organization.`};
const simge=(c,x,y,r,p,sec)=>{const q=v(p);if(q==null)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=renk(q);c.fill();c.lineWidth=1.8;c.strokeStyle='#fff';c.stroke();if(r>9){c.fillStyle=YZ[bas(q)];c.font=`800 ${Math.min(13,r*1.02)}px Overpass,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(say(q,0),x,y+1)}};
const y4=()=>yil===SON?`${SON} (to December 23)`:yil;
const ozet=(G,S)=>{const L=G.map(p=>v(p)),o=ort(L),dso=L.filter(x=>x<=K[kip].d).length,yas=K[kip].s?L.filter(x=>x>K[kip].s).length:0,I=S.H.iller.map(i=>({id:i.k,a:i.n,v:ilv(i.k)})).filter(x=>x.v!=null).sort((a,b)=>b.v-a.v).map(x=>({...x,c:renk(x.v)}));
  if(!L.length)return`<p>Not enough ${K[kip].a} measurements in ${yil}.</p>`;
  return`<p class="buyuk">${dso?`${say(dso)} / ${say(L.length)}`:`0 / ${say(L.length)}`}</p><p>stations had air at the level recommended by the World Health Organization. ${y4()}, ${K[kip].a}.</p>${yas?`<p>${say(yas)} ${yas===1?'station':'stations'} also exceeded Turkey’s legal annual limit (${K[kip].s}).</p>`:''}<h3>Provinces with the dirtiest air</h3>${cubuklar(I.slice(0,10),{tik:true,yaz:mg})}<h3>Cleanest provinces</h3>${cubuklar(I.slice(-6).reverse(),{tik:true,yaz:mg,en:I[0].v})}<p class="kay">Micrograms per cubic meter, average of the stations in the province.</p>`};
const seri=(f)=>{const L=[];for(let y=B;y<=SON;y++)L.push([y,f(y)]);const i=L.findIndex(x=>x[1]!=null);return i<0?[]:L.slice(i)};
const aylar=L=>{const en=Math.max(...L),m=L.indexOf(en);return`<h3>Most polluted month: ${AYU[m]}</h3><div class="ay12" role="img" aria-label="${L.map((x,i)=>AYU[i]+' '+x).join(', ')}">${L.map((x,i)=>`<div><b>${x}</b><i style="height:${Math.max(3,x/en*74)}px;background:${renk(x)}"></i><span>${AY[i]}</span></div>`).join('')}</div><p class="kay">Average of 2023, 2024 and 2025.</p>`};
const deger=(q,alt)=>`<p class="olcum" style="background:${renk(q)};color:${YZ[bas(q)]}"><b>${mg(q)}</b><span>µg/m³ ${K[kip].a}<br>${alt}</span></p><p>${kat(q)}${K[kip].s&&q>K[kip].s?` The legal limit of ${K[kip].s} is also exceeded.`:''}</p>`;
const cz=S=>S.filter(x=>x[1]!=null).length>1?`<h3>Year by year</h3>${cizgi(S,{ad:K[kip].a,yaz:mg})}`:'';
const kart=p=>{const r=p[kip]?.[yil-B],o=kip==='pm10'?'pm25':'pm10',ot=p[o]?.[yil-B],a=p[kip==='pm10'?'ay10':'ay25'];
  return`${r?`${deger(r[0],'average, '+y4())}<p>The daily value was above ${K[kip].g} on ${say(r[1])} of ${r[2]} days with measurements${kip==='pm10'?' (the legal limit is 35 days a year)':''}.</p>`:`<p>Not enough measurements in ${yil}.</p>`}${ot?`<p>${K[o].a}: ${mg(ot[0])} µg/m³.</p>`:''}${cz(seri(y=>v(p,y)))}${a?aylar(a):''}`};
const S=await noktaHaritasi({D,noktalar:N,grup:{},simge,boy:()=>8.5,yay:0,adEsik:5,adet:'stations',yer:'Search city or station',bagla:()=>$$('#a h3').forEach(h=>{if(h.textContent==='1 stations')h.textContent='1 station'}),ozet,kart,suz:p=>{const q=v(p);p.sag=q==null?"":mg(q);return q!=null},
  acarken:p=>{if(v(p)!=null)return;const o=kip==='pm10'?'pm25':'pm10';if(!p[kip]?.some(Boolean)){kipSec(o,1)}if(v(p)==null){let y=SON;while(y>B&&v(p,y)==null)y--;yil=y;Z?.kur(y)}},
  ilKart:(k)=>{const q=ilv(k),n=(ILD[k]||[]).filter(p=>v(p)!=null).length;return(q!=null?deger(q,`${y4()}, ${n>1?`average of ${say(n)} stations`:`${say(n)} station`}`):`<p>Not enough ${K[kip].a} measurements in this province in ${yil}.</p>`)+cz(seri(y=>ilv(k,y)))},
  ipucu:q=>q.il?`<b>${S?.H.il[q.il].n||''}</b>${ilv(q.il)!=null?`${mg(ilv(q.il))} µg/m³ ${K[kip].a}`:'Not enough measurements'}`:'',
  harita:{ad:'Air pollution map. Use the search box to choose a city or station.',renk:{deniz:'#d3dde0',komsu:'#e4dfd4',kara:'#f7f4ec',sinir:'#fff',ilce:'#ffffff66',kabartma:.3,yazi:'#22190f',hale:'#fffdf6e6',vurgu:'#22190f'},
    ilRengi:i=>{const q=ilv(i.k);return q==null?'#f1ede2':renk(q)+'c4'}}});
var Z=zaman($('#z'),{bas:B,son:SON,deger:yil,hiz:750,isaret:[2010,2015,2020,2025],degis:y=>{yil=y;S.hazirla();tazele()}});
const tazele=()=>{leg();if(S.sec&&v(S.sec)!=null)S.ac(S.sec);else if(S.il)S.ilAc(S.il);else S.ozet()};
const leg=()=>{const b=K[kip].b;$('#leg').innerHTML=R.map((c,i)=>`<span><i style="background:${c}"></i>${i===0?`${b[0]} and below: recommended level`:i===b.length?`above ${b[i-1]}`:`${b[i-1]}–${b[i]}`}</span>`).join('')};
function kipSec(k,sus){if(k===kip)return;kip=k;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));if(hazir){leg();tb()}if(!sus){S.hazirla();tazele()}}
secenek($('#kip'),k=>kipSec(k));
// yıldan yıla
{const s=D.sabit,a=s[0],z=s[s.length-1],p=(a[1]-z[1])/a[1]*100;$('#yiAlt').textContent=`Across the ${D.sabitN} stations that measured every year from ${a[0]} to ${z[0]}, the average PM10 ${p>0?'fell':'rose'} from ${say(a[1],0)} to ${say(z[1],0)} micrograms. The recommended upper value is 15.`;$('#yi').innerHTML=cizgi(s,{w:900,h:250,ad:'Average PM10',yaz:mg})}
// tablo
const tb=()=>{$('#tAlt').textContent=`${K[kip].a}, micrograms per cubic meter. Select a station name to open it on the map.`;const y=TAM;tablo($('#t'),{sutun:[{b:'Station',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Province',v:p=>S.H.il[p.il].n},{b:'2015',v:p=>v(p,2015),y:p=>v(p,2015)==null?'–':mg(v(p,2015)),sayi:1},{b:'2020',v:p=>v(p,2020),y:p=>v(p,2020)==null?'–':mg(v(p,2020)),sayi:1},{b:String(y),v:p=>v(p,y),y:p=>v(p,y)==null?'–':mg(v(p,y)),sayi:1},{b:String(SON),v:p=>v(p,SON),y:p=>v(p,SON)==null?'–':mg(v(p,SON)),sayi:1}],veri:()=>N.filter(p=>p[kip]?.some(Boolean)),sira:4,yon:-1,ilk:15,tikla:p=>S.ac(p,2)})};
hazir=true;leg();tb();
