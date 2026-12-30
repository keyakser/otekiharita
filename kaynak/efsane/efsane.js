import{$,al,say,cubuklar,kacis}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json'),N=D.noktalar;let Sx=null,MO=null;
const T={taş:{a:'Taş kesilme',c:'#d9d2c3'},ermiş:{a:'Ermiş',c:'#ffd166'},su:{a:'Su',c:'#6fd3ff'},yapı:{a:'Kale, köprü, yapı',c:'#ff9d5c'},aşk:{a:'Aşk',c:'#ff7f9f'},mit:{a:'Eski çağ miti',c:'#cdb4ff'},kutsal:{a:'Peygamber, tufan',c:'#ffffff'},ad:{a:'Yer adı',c:'#ffe9b8'},dağ:{a:'Dağ',c:'#9be36b'},ejder:{a:'Ejderha, yılan, cin',c:'#ff6b57'}},EK={hazine:'Hazine'};
const TON=[[1,'#185f49'],[3,'#237a5e'],[6,'#349475'],[10,'#52b08f']];
const KANIT={ansiklopedi:'Bu kayıt Vikipedi maddesine dayanıyor, alan derlemesi değil.',popüler:'Bu kayıt popüler bir yeniden anlatıma dayanıyor, zayıf bir kaynaktır.',haber:'Bu kayıt bir gazete ya da haber yazısına dayanıyor.'};
const KENAR='#062a20';
// her türün kendi işareti: yontulmamış taş, damla, türbe kubbesi, kemer, iki halka, sütun, yıldız, tabela, tepe, kıvrılan yılan
const B={
  taş(c,r){c.moveTo(-r*.95,r*.75);c.lineTo(-r*.75,-r*.35);c.lineTo(-r*.1,-r);c.lineTo(r*.6,-r*.55);c.lineTo(r*.95,r*.75);c.closePath()},
  su(c,r){c.moveTo(0,-r*1.15);c.bezierCurveTo(r*.35,-r*.45,r*.85,-r*.05,r*.85,r*.35);c.arc(0,r*.35,r*.85,0,Math.PI);c.bezierCurveTo(-r*.85,-r*.05,-r*.35,-r*.45,0,-r*1.15)},
  ermiş(c,r){c.moveTo(-r*.9,r*.9);c.lineTo(-r*.9,r*.05);c.bezierCurveTo(-r*.9,-r*.6,-r*.25,-r*.65,0,-r*1.2);c.bezierCurveTo(r*.25,-r*.65,r*.9,-r*.6,r*.9,r*.05);c.lineTo(r*.9,r*.9);c.closePath()},
  yapı(c,r){c.moveTo(-r,r*.9);c.lineTo(-r,-r*.9);c.lineTo(-r*.5,-r*.9);c.lineTo(-r*.5,-r*.5);c.lineTo(-r*.22,-r*.5);c.lineTo(-r*.22,-r*.9);c.lineTo(r*.22,-r*.9);c.lineTo(r*.22,-r*.5);c.lineTo(r*.5,-r*.5);c.lineTo(r*.5,-r*.9);c.lineTo(r,-r*.9);c.lineTo(r,r*.9);c.lineTo(r*.4,r*.9);c.arc(0,r*.45,r*.4,0,Math.PI,true);c.lineTo(-r*.4,r*.9);c.closePath()},
  aşk(c,r){c.moveTo(0,r);c.bezierCurveTo(-r*1.7,-r*.1,-r*.85,-r*1.35,0,-r*.45);c.bezierCurveTo(r*.85,-r*1.35,r*1.7,-r*.1,0,r)},
  mit(c,r){c.moveTo(-r*.9,-r);c.lineTo(r*.9,-r);c.lineTo(r*.9,-r*.6);c.lineTo(r*.5,-r*.6);c.lineTo(r*.5,r*.6);c.lineTo(r*.9,r*.6);c.lineTo(r*.9,r);c.lineTo(-r*.9,r);c.lineTo(-r*.9,r*.6);c.lineTo(-r*.5,r*.6);c.lineTo(-r*.5,-r*.6);c.lineTo(-r*.9,-r*.6);c.closePath()},
  kutsal(c,r){for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,q=i%2?r*.55:r*1.15;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.closePath()},
  ad(c,r){c.moveTo(-r*1.1,-r*.65);c.lineTo(r*.55,-r*.65);c.lineTo(r*1.2,0);c.lineTo(r*.55,r*.65);c.lineTo(-r*1.1,r*.65);c.closePath()},
  dağ(c,r){c.moveTo(-r*1.2,r*.8);c.lineTo(-r*.3,-r);c.lineTo(r*.15,-r*.15);c.lineTo(r*.45,-r*.55);c.lineTo(r*1.2,r*.8);c.closePath()}};
const isaret=(c,x,y,r,p,sec)=>{const k=T[p.g].c;if(!sec&&Sx?.sec&&!(MO&&p.motif?.includes(MO)))c.globalAlpha*=.4;c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';c.beginPath();
  if(p.g==='ejder'){c.moveTo(-r,r*.75);c.bezierCurveTo(r*.9,r*1.1,r*1.1,r*.1,0,0);c.bezierCurveTo(-r*1.1,-r*.1,-r*.8,-r*1.05,r*.65,-r*.8);c.lineWidth=r*.62+3;c.strokeStyle=KENAR;c.stroke();c.lineWidth=r*.62;c.strokeStyle=k;c.stroke()}
  else{B[p.g](c,r);c.lineWidth=2.4;c.strokeStyle=KENAR;c.stroke();c.fillStyle=k;c.fill()}c.restore()};
const MA=Object.fromEntries(D.motifler),ayni=m=>N.filter(p=>p.motif?.includes(m));
const tarih='<p class="anl">Bu bir anlatıdır, tarih bilgisi değildir. Kaynaktan okunup kısaltıldı.</p>';
const ozet=(G,S)=>{Sx=S;MO=null;const s={};for(const p of N)for(const t of p.tur)s[t]=(s[t]||0)+1;const il=new Set(G.map(p=>p.il)).size;
  return`<p class="buyuk">${say(G.length)}</p><p>${S.grup?`“${T[S.grup].a}” türünde, ${il} ilden efsane.`:`efsane, ${il} ilden. Her biri belli bir yere bağlı: bir kayaya, göle, köprüye, türbeye.`}</p><p class="anl">Bunlar halkın anlattığı hikâyelerdir. Haritadaki hiçbir metin tarih bilgisi olarak okunmamalı.</p><h3>Hikâyeler neyi anlatıyor?</h3>${cubuklar(Object.entries(s).sort((a,b)=>b[1]-a[1]).map(([t,v])=>({a:(T[t]?.a)||EK[t],v,c:T[t]?.c||'#ffd166'})))}<p class="alt1" style="font-size:15px">Bir efsane birden çok türe girebilir.</p><h3>Buradan başlayın</h3>${S.liste(['sahmeran-ve-cemsab','akdamar-ve-tamara','munzur-baba','ferhat-ile-sirin','efteni-golu','andok-ile-maratug-un-kavgasi','agri-dagi-nin-iki-bacisi','mem-u-zin'].map(i=>S.ID[i]).filter(Boolean))}`};
const kart=(p,S)=>{Sx=S;const L=(p.motif||[]).filter(m=>m!=='gelin');MO=(p.motif||[]).find(m=>m!=='gelin')||null;const d=MO?ayni(MO).filter(q=>q!==p):[];
  return`<p class="metin">${kacis(p.metin)}</p>${p.not?`<p class="alt1">${kacis(p.not)}</p>`:''}${tarih}${kv([['Konusu',p.tur.map(t=>T[t]?.a||EK[t]).join(', ')],['Kimin anlatısı',p.halk||'kaynak yazmıyor']])}${d.length?`<h3>${kacis(MA[MO])}: aynı hikâyenin öteki yerleri</h3>${S.liste(d)}`:''}<h3>Nereden okuduk?</h3><ul class="kun">${p.ky.map(k=>`<li>${kacis(k)}</li>`).join('')}</ul>${p.kanit?`<p class="alt1" style="margin-top:8px">${KANIT[p.kanit]}</p>`:''}`};
const S=await noktaHaritasi({D,noktalar:N,grup:T,simge:isaret,boy:()=>7.8,yay:21,adet:'efsane',yer:'Efsane, köy, dağ ya da il ara',adEsik:3.8,ozet,kart,
  ilKart:(k,L,S)=>{Sx=S;MO=null;return''},
  harita:{ad:'Efsanelerin anlatıldığı yerler haritası. Efsane seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#062a20',komsu:'#0b3528',kara:'#124a39',sinir:'#062a20cc',ilce:'#062a2045',kabartma:.45,yazi:'#eafbf1',hale:'#062a20e6',vurgu:'#ffd166'},
    ilRengi:(i,H,SAY)=>{const n=SAY[i.k]||0;let r=null;for(const[a,c]of TON)if(n>=a)r=c;return r},
    ciz(c,H){const s=Sx?.sec;if(!s||!MO)return;H.ekranKur();const a=H.ekran(s.x0,s.y0);c.strokeStyle='#ffd166';c.lineWidth=2;c.setLineDash([2,7]);c.lineCap='round';
      for(const q of ayni(MO)){if(q===s)continue;const b=H.ekran(q.x0,q.y0);c.beginPath();c.moveTo(...a);c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-Math.hypot(a[0]-b[0],a[1]-b[1])*.18,...b);c.stroke()}c.setLineDash([])}},
  tablo:H=>({sutun:[{b:'Efsane',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Yer',v:p=>p.alt},{b:'Konusu',v:p=>p.tur.map(t=>T[t]?.a||EK[t]).join(', ')},{b:'Kimin anlatısı',v:p=>p.halk||'',y:p=>kacis(p.halk||'kaynak yazmıyor')},{b:'Kaynak türü',v:p=>({ansiklopedi:'Vikipedi',popüler:'popüler anlatım',haber:'haber'})[p.kanit]||'derleme, makale'}],sira:0,yon:1,ilk:25})});
$('#leg').innerHTML='<span>İldeki kayıt</span>'+TON.map(([a,c],i)=>`<span><i class="kr" style="background:${c}"></i>${i===3?a+' ve üstü':a+'–'+(TON[i+1][0]-1)}</span>`).join('');
// aynı hikâyenin yerlerini hep birlikte göster
{const g=S.H.noktaGit;S.H.noktaGit=(x,y,s)=>{const L=MO&&S.sec?ayni(MO):[];if(L.length<2)return g(x,y,Math.min(s,3));const X=L.map(p=>p.x0),Y=L.map(p=>p.y0),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);g((x0+x1)/2,(y0+y1)/2,Math.max(.2,Math.min(3,(S.H.W||innerWidth)/((x1-x0)*1.4+40),(S.H.Y||500)/((y1-y0)*1.9+40))))}}
const git=e=>{const b=e.target.closest('[data-n]');if(b)S.ac(S.ID[b.dataset.n],2)},cok=h=>h.replace('class="liste"','class="liste cok"');
const M={isik:'Genç, sevgilisinin yaktığı ışığa doğru yüzer. Bir gece su onu alır.',batan:'Yoksul bir yabancı kapıları çalar, kimse açmaz. Köy suyun altında kalır.',yilan:'Kızı yılanın sokacağı söylenir. Baba onu saklar, yılan yine bulur.',uyur:'Zulümden kaçan gençler bir mağarada uyur, yüzlerce yıl sonra uyanır. Üç ayrı yer bu mağaranın kendisinde olduğunu anlatır.',nuh:'Ağrı, Cudi ve Mereto. Her dağın kendi anlatısı var.',sahmaran:'Yarı insan yarı yılan, yılanların padişahı.',kirk:'Yolu kesilen kırk kız teslim olmamak için taş olmayı diler.',degnek:'Dağda suya düşen kaval ya da değnek uzaktaki bir pınardan çıkar. Suyun yolu böyle bulunur.',kaval:'Eşkıya sürüyü basar. Çoban olanı biteni kavalıyla köye duyurur.'};
$('#moAlt').textContent='Aynı olay başka bir kıyıda, başka bir dağda yeniden anlatılıyor. Bir ada basınca benzerleri haritada noktalı çizgiyle bağlanır.';
$('#mo').innerHTML=`<div class="dallar">${D.motifler.filter(([m])=>M[m]).map(([m,a])=>`<div class="dal"><h3>${kacis(a)}</h3><p>${M[m]}</p>${S.liste(ayni(m))}</div>`).join('')}</div>`;$('#mo').onclick=git;
{const L=N.filter(p=>p.tur.includes('taş')),g=ayni('gelin').length;$('#tsAlt').textContent=`${say(N.length)} efsanenin ${say(L.length)} tanesinde biri taş kesilir. ${g} tanesinde bu bir gelindir. Bu sayının büyüklüğünde, en büyük kaynağımızın yalnız taş kesilme efsanelerini derlemiş olmasının payı var.`;
  const n=[['Gelin',p=>p.motif?.includes('gelin')],['Çoban',p=>/\b[Çç]oban/.test(p.metin)||/çoban/i.test(p.metin)],['Ejderha, yılan',p=>p.sb&1],['Asker, nöbetçi',p=>p.sb&2],['Düşmandan ya da eşkıyadan kaçan',p=>p.sb&4]];
  $('#ts').innerHTML=`<div style="max-width:720px"><h3>Taş kesilme anlatılarında geçenler</h3>${cubuklar(n.map(([a,f])=>({a,v:L.filter(f).length,c:'#d9d2c3'})))}<p class="alt1">Metinlerimizde sözcük sayılarak bulundu. Bir efsane birden çok satırda sayılabilir.</p></div>`}
{const o={};for(const p of N)if(p.halk)(o[p.halk]||=[]).push(p);const v=Object.values(o).flat().length;$('#haAlt').textContent=`Kaynak, anlatının hangi halktan ya da inançtan geldiğini yalnız ${v} efsanede yazıyor. Gerisini tahmin etmedik.`;
  $('#ha').innerHTML=`<div class="dallar">${Object.entries(o).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'tr')).map(([h,L])=>`<div class="dal"><h3>${kacis(h)}</h3>${S.liste(L)}</div>`).join('')}</div>`;$('#ha').onclick=git}
{const s=k=>N.filter(p=>(p.kanit||'derleme')===k).length;$('#gvAlt').textContent='Her kartta metnin hangi kaynaktan okunduğu yazılı.';
  $('#gv').innerHTML=`<div style="max-width:720px">${cubuklar([{a:'Alan derlemesi, akademik makale',v:s('derleme'),c:'#9be36b'},{a:'Popüler yeniden anlatım',v:s('popüler'),c:'#ff9d5c'},{a:'Vikipedi',v:s('ansiklopedi'),c:'#cdb4ff'},{a:'Haber',v:s('haber'),c:'#6fd3ff'}])}</div>`}
$('#tAlt').textContent=`${N.length} kayıt. Ada basınca haritada açılır.`;
