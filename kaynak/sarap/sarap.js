import{$,al,say,cubuklar,cizgi,kacis,kaynakBagi}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json');
const T={eski:{a:'Eski çağ',c:'#f0c56b'},osmanli:{a:'Osmanlı dönemi',c:'#7fd0c4'},tekel:{a:'Cumhuriyet ve Tekel',c:'#ff97a8'}};
// eski çağ küp biçimi, Osmanlı kare, Cumhuriyet daire
const simge=(c,x,y,r,p)=>{c.beginPath();if(p.g==='tekel')c.arc(x,y,r,0,7);else if(p.g==='eski'){const q=r*1.25;c.moveTo(x-q*.45,y-q);c.lineTo(x+q*.45,y-q);c.lineTo(x+q*.35,y-q*.6);c.quadraticCurveTo(x+q*1.15,y,x,y+q*1.2);c.quadraticCurveTo(x-q*1.15,y,x-q*.35,y-q*.6);c.closePath()}else c.rect(x-r*.9,y-r*.9,r*1.8,r*1.8);
  const a=c.globalAlpha;if(p.belirsiz)c.globalAlpha=a*.6;c.fillStyle=T[p.g].c;c.fill();c.globalAlpha=a;c.lineWidth=1.3;c.strokeStyle='#1f0a13';c.stroke()};
const RES=Object.fromEntries(D.il),top=D.il.reduce((a,q)=>a+q[1],0);
const ozet=(G,S)=>`<p class="buyuk">${say(G.length)}</p><p>${S.grup?'yer: '+T[S.grup].a+'.':`yer: kazılardan çıkan işlikler, Osmanlı bağları, Tekel fabrikaları. İllerin rengi, 2022’de belgeli işletme sayısını gösteriyor (${say(top)}).`}</p>${S.grup?S.liste(G):Object.entries(T).map(([g,t])=>`<h3>${t.a}</h3>${S.liste(G.filter(p=>p.g===g))}`).join('')}`;
const kart=p=>`${kv([['Yıl',p.yil],['Dönem',p.donem&&p.donem!=='Bilinmiyor'?p.donem:null],['Tarih',p.zaman]])}<p class="metin">${kacis(p.metin||'')}</p>${p.not?`<p class="alt1" style="margin-top:12px">${kacis(p.not)}</p>`:''}`;
await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy:p=>p.g==='tekel'?6.4:7,yay:32,kenar:'#1f0a13',adet:'kayıt',yer:'Yer ya da il ara',ozet,kart,
  ilKart:k=>RES[k]?`<p>2022’de belgeli ${say(RES[k])} şarap üreticisi vardı.</p>`:'',
  harita:{ad:'Şarap haritası. Kayıt seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#14060c',komsu:'#260d18',kara:'#4a1c2c',sinir:'#1f0a13aa',ilce:'#1f0a1355',kabartma:.5,yazi:'#fbeef0',hale:'#2a0e1acc',vurgu:'#fff'},ilRengi:i=>{const n=RES[i.k]||0;return n?['#592236','#692940','#7c314c','#93395a'][n>20?3:n>8?2:n>3?1:0]:null},etiketSira:i=>(RES[i.k]||0)*10+(i.k===34?5:0)},
  tablo:H=>({sutun:[{b:'Ad',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'İl',v:p=>H.il[p.il].n},{b:'Tür',v:p=>T[p.g].a},{b:'Yıl',v:p=>p.yil??null,y:p=>p.yil??kacis(p.zaman||'–'),sayi:1}],sira:0,yon:1,ilk:15})});
$('#roAlt').textContent=`2022’de belgeli ${say(top)} üretici vardı, ${say(D.il.length)} ilde. Her satır bir il.`;
{const IL=NH.H.il,L=D.il.slice().sort((a,b)=>b[1]-a[1]);$('#ro').innerHTML=`<div style="max-width:760px">${cubuklar(L.slice(0,14).map(([k,v])=>({a:IL[k].n,v})))}</div><p class="kay">Öteki iller: ${L.slice(14).map(([k,v])=>`${IL[k].n} ${v}`).join(', ')}.</p>`}
const l=D.litre,l0=l[0],l1=l[l.length-1],t=D.ton,t1=t[t.length-1];
$('#urAlt').textContent=`${l0[0]} yılında ${say(l0[1]/1e6,1)} milyon litre şarap üretildi, ${l1[0]} yılında ${say(l1[1]/1e6,1)} milyon. 1930’da ${D.sayi[0][1]} üretici vardı, 1991’de ${D.sayi[1][1]}, 2022’de ${D.sayi[2][1]}.`;
$('#ur').innerHTML=`<h3>Üretim, milyon litre</h3>${cizgi(l.map(q=>[q[0],q[1]/1e6]),{w:900,h:230,ad:'Üretim, milyon litre',yaz:v=>say(v,1)})}${kaynakBagi(D.uL)}<h3>Birleşmiş Milletler tahmini, bin ton</h3>${cizgi(t.map(q=>[q[0],q[1]/1e3]),{w:900,h:230,ad:'FAO tahmini, bin ton',yaz:v=>say(v,1),renk:'#f0c56b'})}${kaynakBagi(D.uT)}<p class="kay">İki kaynak birbirini tutmuyor, bu yüzden ayrı çizildi. İlk çizgide yalnız ${l.length} yılın sayısı var.</p>`;
$('#tAlt').textContent=`${say(D.noktalar.length)} kayıt. Ada basınca haritada açılır.`;
