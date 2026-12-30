import{$,$$,al,say,cubuklar,kacis,zaman}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),N=D.noktalar,C=Object.fromEntries(D.cag.map(c=>[c.k,c]));let uy='',yil=null;
const GR={s:{a:'2024’te kazıldı',c:'#2b120a'},e:{a:'Daha önce kazıldı',c:'#b23a12'},y:{a:'Kazı listesinde yok',c:'#fff6ec'}};
const U=a=>a<0?'MÖ '+(a<=-1e4?say(-a):-a):a<1000?'MS '+a:String(a),ilkH=s=>s[0].toLocaleUpperCase('tr')+s.slice(1);
// kaydırıcı basamakları: eski çağlarda 250, sonra 100, MÖ 1000'den sonra 50 yıl
const Y=[];for(let y=-10000;y<-3000;y+=250)Y.push(y);for(let y=-3000;y<-1000;y+=100)Y.push(y);for(let y=-1000;y<=1500;y+=50)Y.push(y||1);
const yer=y=>{y=Math.max(-10000,Math.min(1500,y));let i=0;while(i<Y.length-2&&Y[i+1]<=y)i++;return(i+(y-Y[i])/(Y[i+1]-Y[i]))/(Y.length-1)*100};
const canli=(p,y)=>(p.ar||[]).some(r=>r[0]<=y&&y<=r[1]),cagda=(k,y)=>(C[k].aralik||[]).some(r=>r[0]<=y&&y<=r[1]);
for(const p of N){p.u=[p.v&&'https://'+p.v,...(p.r||[]).map(i=>D.liste[i]),!p.v&&p.q&&'https://www.wikidata.org/wiki/'+p.q].filter(Boolean);p.uy||=[];p.alt2=ilkH(p.t)+(p.bas!=null?`, en eski iz ${U(p.bas)}`:p.ar?`, ${C[p.uy[0]]?.ad||''}`:'')}
const suz=p=>(!uy||p.uy.includes(uy))&&(yil==null||canli(p,yil));
// işaretler: höyük katmanlı tepe, antik kent sütun, kale burç, mağara kemer, ötekiler açma çukuru
const yol={
  'höyük':(c,x,y,r)=>{c.moveTo(x-r*1.25,y+r*.75);c.quadraticCurveTo(x-r*.75,y-r*.75,x-r*.3,y-r*.75);c.lineTo(x+r*.3,y-r*.75);c.quadraticCurveTo(x+r*.75,y-r*.75,x+r*1.25,y+r*.75)},
  'antik kent':(c,x,y,r)=>{const a=[[-.85,1],[-.85,.68],[-.5,.68],[-.42,-.6],[-.85,-.6],[-.85,-1],[.85,-1],[.85,-.6],[.42,-.6],[.5,.68],[.85,.68],[.85,1]];a.forEach((q,i)=>c[i?'lineTo':'moveTo'](x+q[0]*r,y+q[1]*r))},
  'kale':(c,x,y,r)=>{const a=[[-.95,.95],[-.95,-.95],[-.5,-.95],[-.5,-.45],[-.22,-.45],[-.22,-.95],[.22,-.95],[.22,-.45],[.5,-.45],[.5,-.95],[.95,-.95],[.95,.95]];a.forEach((q,i)=>c[i?'lineTo':'moveTo'](x+q[0]*r,y+q[1]*r))},
  'mağara':(c,x,y,r)=>{c.arc(x,y+r*.1,r,Math.PI,0);c.lineTo(x+r,y+r*.85);c.lineTo(x+r*.4,y+r*.85);c.arc(x,y+r*.4,r*.4,0,Math.PI,true);c.lineTo(x-r*.4,y+r*.85);c.lineTo(x-r,y+r*.85)},
  '':(c,x,y,r)=>{const a=[[-.95,-.95],[.95,-.95],[.95,.35],[.35,.35],[.35,.95],[-.95,.95]];a.forEach((q,i)=>c[i?'lineTo':'moveTo'](x+q[0]*r,y+q[1]*r))}};
const simge=(c,x,y,r,p,sec)=>{c.beginPath();(yol[p.t]||yol[''])(c,x,y,r);c.closePath();c.fillStyle=GR[p.g].c;c.fill();c.lineWidth=p.g==='y'?Math.max(1,r*.2):1.3;c.strokeStyle=p.g==='y'?'#7a3315':'#fff6ec';c.stroke();
  if(p.t==='höyük'&&r>6.5){c.beginPath();c.moveTo(x-r*.72,y-r*.12);c.lineTo(x+r*.72,y-r*.12);c.moveTo(x-r*.95,y+r*.32);c.lineTo(x+r*.95,y+r*.32);c.lineWidth=1;c.stroke()}};
const boy=p=>p.metin?p.g==='y'?6.2:7.6:p.g==='s'?6.4:p.g==='e'?5.4:3.7;
const say1=L=>{const o={};for(const p of L)for(const k of p.uy)o[k]=(o[k]||0)+1;return o};
const cagCubuk=L=>{const o=say1(L);return cubuklar(D.cag.filter(c=>o[c.k]&&(yil==null||cagda(c.k,yil))).map(c=>({id:c.k,a:c.ad,v:o[c.k]})),{tik:true})};
const uygarlik=(k,S)=>{uy=k;$('#uy').value=k;S.ozet()};
const yillar=L=>{if(!L?.length)return null;const R=[];for(const y of L){const s=R[R.length-1];if(s&&(y===s[1]+1||(s[1]===2014&&y===2017)))s[1]=y;else R.push([y,y])}return R.map(r=>r[0]===r[1]?r[0]:r[0]+'-'+r[1]).join(', ')};
const ozet=(G,S)=>{const g=S.grup,il=Object.entries(S.SAY).map(([k,v])=>({id:k,a:S.H.il[k].n,v})).sort((a,b)=>b.v-a.v),M=G.filter(p=>p.metin).sort((a,b)=>(a.bas??9e3)-(b.bas??9e3)||a.ad.localeCompare(b.ad,'tr'));
  const ne=(uy?`${C[uy].ad} izi bulunan yer`:'antik kent, höyük, kale ve kazı alanı')+(g==='s'?', 2024’te kazıldı':g==='e'?', 2024’ten önce kazıldı':g==='y'?', kazı listesinde yok':'');
  return`${yil!=null?`<h2>${U(yil)}</h2>`:''}<p class="buyuk">${say(G.length)}</p><p>${ne}${yil!=null?'. O yıl orada yaşayan bir uygarlığın izi var':''}.</p>${!uy&&G.length?`<h3>${yil==null?'Hangi uygarlıklar yaşamış?':'O yılın uygarlıkları'}</h3>${cagCubuk(G)}`:''}${il.length?`<h3>En çok yer olan iller</h3>${cubuklar(il.slice(0,8),{tik:true})}`:''}${M.length?`<h3>${uy||yil!=null?'Öyküsü yazılı yerler':'En eskiden başlayarak'}</h3>${S.liste(M,10)}`:''}`};
const serit=p=>p.ar?`<div class="cagk" role="img" aria-label="Yaşadığı dönemler: ${p.ar.map(r=>r[0]===r[1]?U(r[0]):U(r[0])+' ile '+U(r[1])+' arası').join(', ')}"><p>${p.ar.filter(r=>r[1]>=-10000).map(r=>{const a=yer(r[0]);return`<i style="left:${a}%;width:${Math.max(1.4,yer(r[1])-a)}%"></i>`}).join('')}</p><span>MÖ 10.000</span><span>MÖ 1000</span><span>1500</span></div>`:'';
const kart=p=>`${p.metin?`<p class="metin">${kacis(p.metin)}</p>`:''}${p.mi?`<p class="ne">Dünya Mirası, ${p.mi}’den beri listede</p>`:p.ge?`<p class="ne">Dünya Mirası geçici listesinde, ${p.ge}</p>`:''}${serit(p)}${kv([['Tür',ilkH(p.t)],['Uygarlıklar',p.uy.length?p.uy.map(k=>C[k].ad):'Yazılmamış'],['En eski iz',p.bas!=null?U(p.bas):null],['Son iz',p.son!=null?U(p.son):null],['Öteki adları',p.dg],['İlk kazı',[p.ilk,p.kim].filter(Boolean)],['Türk kazısı',p.ku],['Yabancı kazı',p.ul],['Kazı listesinde',yillar(p.yl)],['Müze kazısı',yillar(p.mz)],['Ziyaret',p.zi?'Bakanlık ören yeri':'Bilmiyoruz'],['Kapalı bölüm',p.kp]])}${p.g==='s'?'<p class="alt1">Okuyabildiğimiz son liste 2024’e ait; kazının bugün sürüp sürmediğini bilmiyoruz.</p>':''}`;
const E1=[1,8,20,40,80],R1=['#eec59c','#e8b688','#e0a472','#d6925e','#ca804c'];let Z=null;
const S=await noktaHaritasi({D,noktalar:N,grup:GR,simge,boy,yay:0,adEsik:6,adet:'yer',yer:'Antik kent, höyük, ilçe ya da il ara',ozet,kart,suz,
  acarken:p=>{if(!suz(p)){uy='';$('#uy').value='';hepsi()}},cubuk:(v,S)=>{if(!C[v])return false;uygarlik(v,S);return true},
  ilKart:(k,L)=>{const o=L.filter(p=>p.g==='s').length;return L.length?`<p class="buyuk">${say(L.length)}</p><p>${yil!=null?U(yil)+' yılında yaşayan yer':'yer'}${o?`, ${o} tanesi 2024’te kazıldı`:''}.</p>${uy?'':cagCubuk(L)}`:''},
  harita:{ad:'Kazılar ve ören yerleri haritası. Yer seçmek için soldaki aramayı kullanabilirsiniz.',ilCok:9,renk:{deniz:'#5c2a16',komsu:'#8a4526',kara:'#f3d3b0',sinir:'#9a562f88',ilce:'#9a562f2e',kabartma:.5,yazi:'#2b120a',hale:'#fbe6cfe6',vurgu:'#2b120a'},ilRengi:(i,H,SAY)=>{const v=SAY[i.k];return v?R1[E1.filter(e=>v>=e).length-1]:null},etiketSira:i=>N.reduce((a,p)=>a+(p.il===i.k),0)},
  tablo:H=>({sutun:[{b:'Yer',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'İl',v:p=>H.il[p.il].n},{b:'Uygarlıklar',v:p=>p.uy.map(k=>C[k].ad).join(', '),y:p=>p.uy.map(k=>C[k].ad).join(', ')||'–'},{b:'En eski iz',v:p=>p.bas??null,y:p=>p.bas!=null?U(p.bas):'–',sayi:true},{b:'İlk kazı',v:p=>p.ilk??null,y:p=>p.ilk??'–',sayi:true},{b:'Son liste',v:p=>p.yl?.[p.yl.length-1]??null,y:p=>p.yl?.[p.yl.length-1]??'–',sayi:true}],sira:3,yon:1,ilk:15})});
const tazele=()=>{if(S.sec)S.hazirla();else if(S.il)S.ilAc(S.il);else S.ozet()};
Z=zaman($('#z'),{bas:0,son:Y.length-1,hiz:260,yaz:i=>U(Y[i]),isaret:(innerWidth>700?[-10000,-3000,-1000,1,1000,1500]:[-10000,1500]).map(y=>Y.indexOf(y)),degis:i=>{yil=Y[i];$('#hepsi').hidden=false;tazele()}});
$('#z input').setAttribute('aria-label','Çağ');$('#z output').insertAdjacentHTML('afterend',`<button type="button" id="hepsi" aria-label="Bütün çağlar" hidden>${innerWidth>700?'Bütün çağlar':'Hepsi'}</button>`);
const yazHep=()=>{yil=null;$('#hepsi').hidden=true;$('#z output').textContent='Bütün çağlar'};
function hepsi(){if(!Z||yil==null)return;Z.kur(Y.length-1);yazHep()}
yazHep();$('#hepsi').onclick=()=>{hepsi();tazele()};
{const o=say1(N);$('#uy').innerHTML='<option value="">Bütün uygarlıklar</option>'+D.cag.filter(c=>o[c.k]).map(c=>`<option value="${c.k}">${c.ad} (${say(o[c.k])})</option>`).join('');$('#uy').onchange=e=>{uy=e.target.value;if(S.il)S.ilAc(S.il);else S.ozet()};
  const L=D.cag.filter(c=>o[c.k]),yok=N.filter(p=>!p.uy.length).length;$('#cgAlt').textContent=`Çubuğun yeri uygarlığın çağı, yanındaki sayı izinin bulunduğu yer sayısı. Bir yer birden çok satırda sayılabilir. ${say(yok)} yerin uygarlığı okuduğumuz sayfalarda yazmıyor.`;
  $('#cg').innerHTML=`<div class="cagt">${L.map(c=>`<button type="button" data-v="${c.k}"><b>${c.ad}</b><p>${(c.aralik||[]).map(r=>{const a=yer(r[0]);return`<i style="left:${a}%;width:${Math.max(1.4,yer(r[1])-a)}%"></i>`}).join('')}</p><span>${say(o[c.k])}</span></button>`).join('')}<div class="eks" aria-hidden="true"><b></b><p>${(innerWidth>700?[-10000,-6000,-3000,-1000,1,1500]:[-10000,-3000,1500]).map(y=>`<i style="left:${yer(y)}%">${U(y)}</i>`).join('')}</p><span></span></div></div>`;
  $('#cg').onclick=e=>{const b=e.target.closest('[data-v]');if(b){uygarlik(b.dataset.v,S);yukari()}}}
{const K=D.ulusal.kazi,en=Math.max(...K.map(k=>(k.T||0)+(k.Y||0))),a=K[0],b=K[K.length-1];
  $('#yiAlt').textContent=`Türk ekiplerinin kazısı ${a.T}’den ${b.T}’e çıktı, yabancı ekiplerinki ${a.Y}’dan ${b.Y}’a indi. 2015 ve 2016 listeleri açılmadı. ${b.yil}’te ayrıca ${b.M} müze kazısı ve ${b.K} kurtarma kazısı yapıldı.`;
  $('#yi').innerHTML=`<ul class="anah"><li><i style="background:#fff6ec"></i>Türk ekipleri</li><li><i style="background:#2b120a"></i>Yabancı ekipler</li></ul><div class="kol">${K.map(k=>k.T==null?`<div aria-label="${k.yil}: veri yok"><u>veri yok</u><em>${String(k.yil).slice(2)}</em></div>`:`<div role="img" aria-label="${k.yil}: ${k.T} Türk, ${k.Y} yabancı kazı" title="${k.yil}: ${k.T} Türk, ${k.Y} yabancı kazı"><b>${k.T+k.Y}</b><i class="t" style="height:${k.T/en*230}px"></i><i class="y" style="height:${k.Y/en*230}px"></i><em>${String(k.yil).slice(2)}</em></div>`).join('')}</div>`}
{const sat=(L,f)=>`<ul class="liste">${L.map(p=>`<li><button type="button" data-n="${p.id}"><b>${kacis(p.ad)}</b><span>${p[f]}</span><small>${kacis(p.alt)}</small></button></li>`).join('')}</ul>`,A=N.filter(p=>p.mi).sort((a,b)=>a.mi-b.mi||a.ad.localeCompare(b.ad,'tr')),B=N.filter(p=>p.ge).sort((a,b)=>a.ge-b.ge||a.ad.localeCompare(b.ad,'tr'));
  $('#miAlt').textContent=`Türkiye’nin Dünya Mirası Listesi’nde ${D.ulusal.miras} varlığı var, ${D.ulusal.mirasArkeoloji} tanesi arkeolojik alan. Bazıları iki noktadan oluşuyor. Sayılar listeye giriş yılı.`;
  $('#mi').innerHTML=`<div class="not mir"><div><h3>Listede</h3>${sat(A,'mi')}</div><div><h3>Geçici listede</h3>${sat(B,'ge')}</div></div>`;$('#mi').onclick=e=>{const b=e.target.closest('[data-n]');if(b)S.ac(S.ID[b.dataset.n],2)}}
$('#tAlt').textContent=`${say(N.length)} yer. Ada basınca haritada açılır.`;
const sk=(t,g)=>{const k=document.createElement('canvas');k.width=k.height=44;const c=k.getContext('2d');c.scale(2,2);simge(c,11,11,7.4,{t,g});return k};
for(const[t,a]of[['höyük','Höyük'],['antik kent','Antik kent'],['kale','Kale'],['mağara','Mağara'],['','Öteki alan']]){const s=document.createElement('span');s.append(sk(t,'e'),a);$('#leg').append(s)}
