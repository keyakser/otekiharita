import{$,$$,al,say,yuz,cubuklar,cizgi,kacis,zaman,tablo,secenek}from'../ortak/harita.js';
import{noktaHaritasi,yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),B=D.bas,SON=D.son,TAM=SON-1;let yil=TAM,kip='pm10',hazir=false;
// kip: ad, DSÖ yıllık önerisi, yasal yıllık sınır, günlük eşik, basamaklar
const K={pm10:{a:'PM10',d:15,s:40,g:50,b:[15,25,40,60,80]},pm25:{a:'PM2.5',d:5,s:null,g:15,b:[5,10,15,25,40]}};
const R=['#4fa3d1','#a9cbd0','#ecd9a0','#dd9a45','#a9501f','#4a1c12'],YZ=['#04202e','#1b2b2c','#33290c','#2b1500','#fff','#fff'];
const bas=(v,k=kip)=>{const b=K[k].b;let i=0;while(i<b.length&&v>b[i])i++;return i},renk=v=>R[bas(v)];
const AY=['O','Ş','M','N','M','H','T','A','E','E','K','A'],AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const v=(p,y=yil,k=kip)=>p[k]?.[y-B]?.[0]??null,ort=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:null;
const N=D.noktalar,ILD={};for(const p of N)(ILD[p.il]||=[]).push(p);
const ilv=(k,y=yil,q=kip)=>ort((ILD[k]||[]).map(p=>v(p,y,q)).filter(x=>x!=null)),mg=x=>say(x,x<10?1:0);
const kat=x=>{const o=x/K[kip].d;return o<=1?'Dünya Sağlık Örgütünün önerdiği üst değerin altında.':`Dünya Sağlık Örgütünün önerdiği üst değerin <b>${say(o,1)} katı</b>.`};
const simge=(c,x,y,r,p,sec)=>{const q=v(p);if(q==null)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=renk(q);c.fill();c.lineWidth=1.8;c.strokeStyle='#fff';c.stroke();if(r>9){c.fillStyle=YZ[bas(q)];c.font=`800 ${Math.min(13,r*1.02)}px Overpass,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(say(q,0),x,y+1)}};
const y4=()=>yil===SON?`${SON} (23 Aralık’a kadar)`:yil;
const ozet=(G,S)=>{const L=G.map(p=>v(p)),o=ort(L),dso=L.filter(x=>x<=K[kip].d).length,yas=K[kip].s?L.filter(x=>x>K[kip].s).length:0,I=S.H.iller.map(i=>({id:i.k,a:i.n,v:ilv(i.k)})).filter(x=>x.v!=null).sort((a,b)=>b.v-a.v).map(x=>({...x,c:renk(x.v)}));
  if(!L.length)return`<p>${yil} yılında yeterince ${K[kip].a} ölçümü yok.</p>`;
  return`<p class="buyuk">${dso?`${say(dso)} / ${say(L.length)}`:`0 / ${say(L.length)}`}</p><p>istasyonda hava, Dünya Sağlık Örgütünün önerdiği düzeydeydi. ${y4()}, ${K[kip].a}.</p>${yas?`<p>${say(yas)} istasyon, Türkiye’deki yasal yıllık sınırı da aştı (${K[kip].s}).</p>`:''}<h3>Havası en kirli iller</h3>${cubuklar(I.slice(0,10),{tik:true,yaz:mg})}<h3>En temiz iller</h3>${cubuklar(I.slice(-6).reverse(),{tik:true,yaz:mg,en:I[0].v})}<p class="kay">Metreküpte mikrogram, ildeki istasyonların ortalaması.</p>`};
const seri=(f)=>{const L=[];for(let y=B;y<=SON;y++)L.push([y,f(y)]);const i=L.findIndex(x=>x[1]!=null);return i<0?[]:L.slice(i)};
const aylar=L=>{const en=Math.max(...L),m=L.indexOf(en);return`<h3>En kirli ay: ${AYU[m]}</h3><div class="ay12" role="img" aria-label="${L.map((x,i)=>AYU[i]+' '+x).join(', ')}">${L.map((x,i)=>`<div><b>${x}</b><i style="height:${Math.max(3,x/en*74)}px;background:${renk(x)}"></i><span>${AY[i]}</span></div>`).join('')}</div><p class="kay">2023, 2024 ve 2025 ortalaması.</p>`};
const deger=(q,alt)=>`<p class="olcum" style="background:${renk(q)};color:${YZ[bas(q)]}"><b>${mg(q)}</b><span>µg/m³ ${K[kip].a}<br>${alt}</span></p><p>${kat(q)}${K[kip].s&&q>K[kip].s?` Yasal sınır olan ${K[kip].s} de aşılmış.`:''}</p>`;
const cz=S=>S.filter(x=>x[1]!=null).length>1?`<h3>Yıldan yıla</h3>${cizgi(S,{ad:K[kip].a,yaz:mg})}`:'';
const kart=p=>{const r=p[kip]?.[yil-B],o=kip==='pm10'?'pm25':'pm10',ot=p[o]?.[yil-B],a=p[kip==='pm10'?'ay10':'ay25'];
  return`${r?`${deger(r[0],y4()+' ortalaması')}<p>${r[2]} günlük ölçümün ${say(r[1])} tanesinde günlük değer ${K[kip].g}’${kip==='pm10'?'nin':'in'} üstündeydi${kip==='pm10'?' (yasal sınır yılda 35 gün)':''}.</p>`:`<p>${yil} yılında yeterli ölçüm yok.</p>`}${ot?`<p>${K[o].a}: ${mg(ot[0])} µg/m³.</p>`:''}${cz(seri(y=>v(p,y)))}${a?aylar(a):''}`};
const S=await noktaHaritasi({D,noktalar:N,grup:{},simge,boy:()=>8.5,yay:0,adEsik:5,adet:'istasyon',yer:'Şehir ya da istasyon ara',ozet,kart,suz:p=>{const q=v(p);p.sag=q==null?"":mg(q);return q!=null},
  acarken:p=>{if(v(p)!=null)return;const o=kip==='pm10'?'pm25':'pm10';if(!p[kip]?.some(Boolean)){kipSec(o,1)}if(v(p)==null){let y=SON;while(y>B&&v(p,y)==null)y--;yil=y;Z?.kur(y)}},
  ilKart:(k)=>{const q=ilv(k),n=(ILD[k]||[]).filter(p=>v(p)!=null).length;return(q!=null?deger(q,`${y4()}, ${say(n)} istasyon${n>1?'un ortalaması':''}`):`<p>${yil} yılında bu ilde yeterli ${K[kip].a} ölçümü yok.</p>`)+cz(seri(y=>ilv(k,y)))},
  ipucu:q=>q.il?`<b>${S?.H.il[q.il].n||''}</b>${ilv(q.il)!=null?`${mg(ilv(q.il))} µg/m³ ${K[kip].a}`:'Yeterli ölçüm yok'}`:'',
  harita:{ad:'Hava kirliliği haritası. Şehir ya da istasyon seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#d3dde0',komsu:'#e4dfd4',kara:'#f7f4ec',sinir:'#fff',ilce:'#ffffff66',kabartma:.3,yazi:'#22190f',hale:'#fffdf6e6',vurgu:'#22190f'},
    ilRengi:i=>{const q=ilv(i.k);return q==null?'#f1ede2':renk(q)+'c4'}}});
var Z=zaman($('#z'),{bas:B,son:SON,deger:yil,hiz:750,isaret:[2010,2015,2020,2025],degis:y=>{yil=y;S.hazirla();tazele()}});
const tazele=()=>{leg();if(S.sec&&v(S.sec)!=null)S.ac(S.sec);else if(S.il)S.ilAc(S.il);else S.ozet()};
const leg=()=>{const b=K[kip].b;$('#leg').innerHTML=R.map((c,i)=>`<span><i style="background:${c}"></i>${i===0?`${b[0]} ve altı: önerilen düzey`:i===b.length?`${b[i-1]} üstü`:`${b[i-1]}–${b[i]}`}</span>`).join('')};
function kipSec(k,sus){if(k===kip)return;kip=k;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));if(hazir){leg();tb()}if(!sus){S.hazirla();tazele()}}
secenek($('#kip'),k=>kipSec(k));
// yıldan yıla
{const s=D.sabit,a=s[0],z=s[s.length-1],p=(a[1]-z[1])/a[1]*100;$('#yiAlt').textContent=`${a[0]}’dan ${z[0]}’e her yıl ölçüm yapan ${D.sabitN} istasyonun PM10 ortalaması ${say(a[1],0)} mikrogramdan ${say(z[1],0)} mikrograma ${p>0?'indi':'çıktı'}. Önerilen üst değer 15.`;$('#yi').innerHTML=cizgi(s,{w:900,h:250,ad:'PM10 ortalaması',yaz:mg})}
// tablo
const tb=()=>{$('#tAlt').textContent=`${K[kip].a}, metreküpte mikrogram. İstasyon adına basınca haritada açılır.`;const y=TAM;tablo($('#t'),{sutun:[{b:'İstasyon',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'İl',v:p=>S.H.il[p.il].n},{b:'2015',v:p=>v(p,2015),y:p=>v(p,2015)==null?'–':mg(v(p,2015)),sayi:1},{b:'2020',v:p=>v(p,2020),y:p=>v(p,2020)==null?'–':mg(v(p,2020)),sayi:1},{b:String(y),v:p=>v(p,y),y:p=>v(p,y)==null?'–':mg(v(p,y)),sayi:1},{b:String(SON),v:p=>v(p,SON),y:p=>v(p,SON)==null?'–':mg(v(p,SON)),sayi:1}],veri:()=>N.filter(p=>p[kip]?.some(Boolean)),sira:4,yon:-1,ilk:15,tikla:p=>S.ac(p,2)})};
hazir=true;leg();tb();
