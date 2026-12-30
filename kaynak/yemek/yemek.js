import{$,$$,al,say,cubuklar,cizgi,kacis}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const D=await al('veri.json');
const T={et:{a:'Et, kebap, köfte',c:'#b3261e'},corba:{a:'Çorba',c:'#e58a00'},hamur:{a:'Börek, pide, mantı',c:'#c98b4a'},pilav:{a:'Pilav, keşkek',c:'#8a7a12'},sebze:{a:'Sebze, dolma, meze',c:'#3f8a2c'},balik:{a:'Balık',c:'#1f6fb0'},ekmek:{a:'Ekmek, simit',c:'#7a4a1c'},tatli:{a:'Tatlı',c:'#d6477f'},kahvalti:{a:'Bal, yağ, yoğurt, reçel',c:'#c9a400'},icecek:{a:'İçecek',c:'#0c8f8c'},cesni:{a:'Turşu, baharat',c:'#7b4bb3'}};
const CI='https://ci.turkpatent.gov.tr/',N=D.noktalar;let mal='';
for(const p of N){p.u=[CI+'cografi-isaretler/'+p.ci,...(p.pdf?[CI.slice(0,-1)+p.pdf]:[])];p.ara=[p.diger,p.ic,...(p.m||[])].filter(Boolean).join(' ')}
// tabak: tescilliler dolu, başvurular halka
const tabak=(c,x,y,r,p)=>{const k=T[p.g].c;c.beginPath();c.arc(x,y,r+1.6,0,7);c.fillStyle='#fff';c.fill();c.beginPath();if(p.tes){c.arc(x,y,r,0,7);c.fillStyle=k;c.fill()}else{c.arc(x,y,r-1,0,7);c.lineWidth=2;c.strokeStyle=k;c.stroke()}};
const say1=(L,f)=>{const o={};for(const p of L)for(const k of[].concat(f(p)||[]))o[k]=(o[k]||0)+1;return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const cip=L=>L.length?`<div class="mlz">${L.map(m=>`<button type="button" data-m="${kacis(m)}">${kacis(m)}</button>`).join('')}</div>`:'';
const abc=L=>L.slice().sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
const ozet=(G,S)=>{const t=G.filter(p=>p.tes).length,il=Object.entries(S.SAY).map(([k,v])=>({id:k,a:S.H.il[k].n,v})).sort((a,b)=>b.v-a.v),g=S.grup?T[S.grup].a.toLocaleLowerCase('tr'):'yemek ve yiyecek';
  return`<p class="buyuk">${say(G.length)}</p><p>${mal?`kayıtta <b>${kacis(mal.toLocaleLowerCase('tr'))}</b> geçiyor${S.grup?` (${g})`:''}.`:`${S.grup?'kayıt: '+g:g}.`} ${say(t)} tanesi tescilli, dolu noktalar. Halkalar başvuru aşamasında.</p><h3>${mal?'En çok hangi illerde?':'En çok kayıt olan iller'}</h3>${cubuklar(il.slice(0,12),{tik:true})}${mal||S.grup?`<h3>Hepsi</h3>${S.liste(abc(G),60)}`:`<p style="margin-top:16px">Çok kayıt, zengin mutfak demek değil; başvuru sayısını gösterir.</p>`}`};
const kart=p=>`${kv([['Öteki adları',p.diger],['Belgede geçen türü',p.bt],['Coğrafi sınırı',p.sin],['Pişirme',p.p?.join(', ').toLocaleLowerCase('tr').replace(/^./,c=>c.toLocaleUpperCase('tr'))]])}${p.m?.length?`<h3>Malzemeleri</h3>${cip(p.m)}`:''}<p class="uyari">${p.tes?`<b>Tescilli.</b> ${p.ta?p.ta+' tarihinde tescil edildi':'Tescil edildi'}${p.no?`, tescil no ${p.no}`:''}.`:`<b>Başvuru aşamasında.</b> ${p.ta?p.ta+' tarihinde başvuruldu. ':''}Belgesi yayımlanmadığı için malzemesi burada yazmıyor.`}${p.yap?` Başvuran: ${kacis(p.yap)}.`:''}</p>${p.pdf?'<p style="margin-top:10px">Tarifi ve yapılışı tescil belgesinde.</p>':''}`;
const S=await noktaHaritasi({D,noktalar:N,grup:T,simge:tabak,boy:()=>4.6,yay:27,adet:'kayıt',yer:'Yemek ya da yer ara',adEsik:5,ozet,kart,suz:p=>!mal||p.m?.includes(mal),acarken:p=>{if(mal&&!p.m?.includes(mal))malSec('',1)},
 bagla:()=>$$('#a [data-m]').forEach(b=>b.onclick=()=>malSec(b.dataset.m)),
 ilKart:(k,L)=>{const g=say1(L,p=>p.g),m=say1(L,p=>p.m).slice(0,8);return L.length?`<h3>Neler var?</h3>${cubuklar(g.map(([a,v])=>({a:T[a].a,v,c:T[a].c})))}${m.length&&!mal?`<h3>En sık geçen malzemeler</h3>${cip(m.map(x=>x[0]))}`:''}`:''},
 harita:{ad:'Yemek haritası. Yemek seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#cfe3e4',komsu:'#f3e6d6',kara:'#fffaf3',sinir:'#a8714a66',ilce:'#a8714a2a',kabartma:.38,yazi:'#33150a',hale:'#fffaf3f0',vurgu:'#33150a'}},
 tablo:H=>({sutun:[{b:'Ad',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'İl',v:p=>H.il[p.il]?.n||''},{b:'İlçe',v:p=>p.ic||'',y:p=>kacis(p.ic||'–')},{b:'Türü',v:p=>T[p.g].a},{b:'Durumu',v:p=>p.tes?'Tescilli':'Başvuru'}],sira:0,yon:1,ilk:15})});
const sel=$('#mal');sel.innerHTML='<option value="">Bütün malzemeler</option>'+D.mal.slice().sort((a,b)=>a[0].localeCompare(b[0],'tr')).map(([a,n])=>`<option value="${kacis(a)}">${kacis(a)} (${say(n)})</option>`).join('');
function malSec(m,sus){mal=m;sel.value=m;if(!sus)S.ozet()}
sel.onchange=()=>{malSec(sel.value);NH.H.basa()};
// malzeme malzeme: en çok hangi illerde
$('#maAlt').textContent=`Belgesi yayımlanan ${say(N.filter(p=>p.pdf&&p.m?.length).length)} yemeğin tanımı ve malzeme listesi tarandı. Bir malzemeye basın, haritada görün.`;
$('#ma').innerHTML=D.mal.slice(0,24).map(([m,n])=>{const il=say1(N.filter(p=>p.m?.includes(m)),p=>p.il).slice(0,3);return`<div><h3><button type="button" data-m="${kacis(m)}">${kacis(m)}</button></h3><p>${say(n)} kayıtta. En çok ${il.map(([k,v])=>`${S.H.il[k].n} (${v})`).join(', ')}.</p></div>`}).join('');
$$('#ma [data-m]').forEach(b=>b.onclick=()=>{malSec(b.dataset.m);yukari()});
{const Y=D.yil,b=Y.reduce((a,x)=>x[1]>a[1]?x:a);$('#yiAlt').textContent=`İlk yemekler ${Y[0][0]} yılında tescil edildi. En çok tescil ${b[0]} yılında: ${say(b[1])}. ${Y[Y.length-1][0]} yılı Aralık’a kadar.`;$('#yi').innerHTML=cizgi(Y,{w:900,h:230,ad:'Yılda tescil edilen yemek ve yiyecek',yaz:v=>say(v)+' tescil'})}
$('#tAlt').textContent=`${say(N.length)} kayıt. Ada basınca haritada açılır.`;
