import{$,al,say,cubuklar,cizgi,kacis,zaman,tablo}from'../ortak/harita.js';
import{noktaHaritasi,kv,yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),B=1984,SON=2026;let yil=SON;
const T={kurudu:{a:'Kurudu ya da yazın kuruyor',c:'#b23a1e'},kuculen:{a:'Çok küçüldü',c:'#e08a2e'},azalan:{a:'Küçülüyor',c:'#c9a227'},duran:{a:'Alanı pek değişmedi',c:'#2b7fa8'},artan:{a:'Sonradan doldu',c:'#1b9a80'},eski:{a:'Kurutulan, yok edilen',c:'#8b7d74'}};
const N=D.noktalar,GOL=N.filter(p=>p.km),SU='#1f86b0',KURU='#e9a79b';
for(const p of GOL){p.yl={};for(const r of p.km)p.yl[r[0]]=r}
const oku=p=>{for(let d=0;d<4;d++){const r=p.yl[yil-d];if(r)return r}return p.km[0]},km=x=>say(x,x<1&&x>0?2:x<100?1:0)+' km²';
// sınırlar arka planda yüklenir: [[x0,y0,dx,dy…]…] 1/64 birim
const SEK={};let H0=null;const yol=L=>{const p=new Path2D;for(const h of L){let x=h[0]/64,y=h[1]/64;p.moveTo(x,y);for(let i=2;i<h.length;i+=2){x+=h[i]/64;y+=h[i+1]/64;p.lineTo(x,y)}p.closePath()}return p};
const yukle=async p=>{if(SEK[p.id])return;SEK[p.id]={};const g=await al(`gol/${p.id}.json`);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const h of g.en){let x=h[0]/64,y=h[1]/64;for(let i=2;i<=h.length;i+=2){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y);if(i<h.length){x+=h[i]/64;y+=h[i+1]/64}}}
  SEK[p.id]={en:yol(g.en),ham:g,yol:{},kutu:[a,b,c,d]};H0?.kirlet()};
const buyuk=(p,H)=>{const s=SEK[p.id];return s?.kutu&&Math.max(s.kutu[2]-s.kutu[0],s.kutu[3]-s.kutu[1])*H.g.s>58};
const ciz=(c,H)=>{H0=H;H.dunyaKur();for(const p of GOL){const s=SEK[p.id];if(!s?.en||!buyuk(p,H))continue;c.fillStyle=KURU;c.fill(s.en,'evenodd');const r=oku(p),i=s.ham.y.indexOf(r[0]),w=s.yol[i]||=yol(s.ham.S[i]);c.fillStyle=SU;c.fill(w,'evenodd');c.lineWidth=1.1/H.g.s;c.strokeStyle='#7a3a2f88';c.stroke(s.en)}};
const boy=p=>p.km&&H0&&buyuk(p,H0)?1:p.km?5+Math.sqrt(Math.max(p.ilk,p.son))*.62:5;
const simge=(c,x,y,r,p,sec)=>{if(p.km&&buyuk(p,H0)&&!sec)return;if(!p.km){c.beginPath();c.moveTo(x-r*.8,y-r*.8);c.lineTo(x+r*.8,y+r*.8);c.moveTo(x+r*.8,y-r*.8);c.lineTo(x-r*.8,y+r*.8);c.lineCap='round';c.lineWidth=5;c.strokeStyle='#fff';c.stroke();c.lineWidth=2.6;c.strokeStyle=T.eski.c;c.stroke();return}
  if(p.km&&buyuk(p,H0))return;const o=Math.min(1,Math.sqrt(oku(p)[1]/Math.max(p.ilk,p.son,.01)));c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#f7dcd5';c.fill();c.lineWidth=1.8;c.strokeStyle=T[p.g].c;c.stroke();if(o>.04){c.beginPath();c.arc(x,y,Math.max(1.4,(r-1.6)*o),0,7);c.fillStyle=SU;c.fill()}};
const degis=p=>p.deg==null?'':p.deg<=-99?(p.km.slice(-5).some(r=>r[1]>p.ilk*.05)?'yaz sonunda çoğu yıl bütünüyle kuruyor':'kurudu'):p.deg<0?`%${say(-p.deg)} küçüldü`:p.deg>0?`%${say(p.deg)} büyüdü`:'değişmedi';
const sira=()=>GOL.slice().sort((a,b)=>(b.ilk-b.son)-(a.ilk-a.son));
const ozet=(G,S)=>{const L=G.filter(p=>p.km),t=L.reduce((a,p)=>a+p.ilk,0),z=L.reduce((a,p)=>a+p.son,0),ku=L.filter(p=>p.g==='kurudu').length,e=G.length-L.length;
  if(!L.length)return`<p class="buyuk">${say(e)}</p><p>göl ve sulak alan, uydu ölçümü başlamadan önce kurutuldu. Haritada çarpı ile gösteriliyor.</p>${S.liste(G)}`;
  const f=t-z;return`<p class="buyuk">${say(Math.abs(f))} km²</p><p>${f>0?'su yüzeyi kayboldu':'su yüzeyi arttı'}: ölçülen ${say(L.length)} gölün ilk beş yılı ile son beş yılının farkı.${ku?` ${say(ku)} göl neredeyse bütünüyle kurudu.`:''}</p><h3>En çok su yüzeyi kaybedenler</h3>${cubuklar(sira().filter(p=>L.includes(p)&&p.ilk>p.son).slice(0,10).map(p=>({id:p.id,a:p.ad,v:p.ilk-p.son,c:T[p.g].c})),{tik:true,yaz:v=>'−'+km(v)})}${S.grup?`<h3>Hepsi</h3>${S.liste(G)}`:''}`};
const kart=p=>{if(!p.km)return`${kv([['Ne zaman',p.zam],['Kim',p.kim],['Alanı',p.alan?km(p.alan):null]])}<p class="metin">${kacis(p.metin||'')}</p>${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}`;
  const r=oku(p);return`<div class="oncesi"><div><span>Önce</span><b>${km(p.ilk)}</b><small>${p.km[0][0]}–${p.km[4][0]}</small></div><div><span>Şimdi</span><b>${km(p.son)}</b><small>${p.km[p.km.length-5][0]}–${SON}</small></div></div>${p.deg!=null?`<p><b>${degis(p)[0].toLocaleUpperCase('tr')+degis(p).slice(1)}.</b> Haritada: ${r[2]} ${r[0]}, ${km(r[1])}.</p>`:`<p>Haritada: ${r[2]} ${r[0]}, ${km(r[1])}.</p>`}<h3>Su yüzeyi, yıl yıl</h3>${cizgi(Array.from({length:SON-B+1},(_,i)=>[B+i,p.yl[B+i]?.[1]??null]),{ad:'Su yüzeyi',yaz:km,renk:SU,h:150})}${p.metin?`<p class="metin">${kacis(p.metin)}</p>`:''}${kv([['Nedenler',p.ned],['Suyu',p.tur],['En derin yeri',p.der?say(p.der,p.der%1?1:0)+' m':null],['Koruma',p.kor]])}${p.canli?`<p>${kacis(p.canli)}</p>`:''}${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}<p class="kay">Alan: Landsat uydu görüntülerinden bu harita için hesaplandı.</p>`};
const S=await noktaHaritasi({D,noktalar:N,grup:T,simge,boy,yay:0,adEsik:1.5,adet:'göl',yer:'Göl ya da il ara',ozet,kart,cubuk:(v,S)=>{const p=S.ID[v];if(p&&p.km){S.ac(p,1);return true}},
  isabet:(x,y,H)=>{const p=GOL.find(p=>{const k=SEK[p.id]?.kutu;return k&&buyuk(p,H)&&x>k[0]&&x<k[2]&&y>k[1]&&y<k[3]});return p?{p,no:'n'+p.no}:null},
  acarken:p=>{if(p.km)yukle(p)},
  harita:{ad:'Kuruyan göller haritası. Göl seçmek için soldaki aramayı kullanabilirsiniz.',ciz,ilCok:14,renk:{deniz:'#c3dfe6',komsu:'#efe4da',kara:'#fdf6ef',sinir:'#b8968466',ilce:'#b8968426',kabartma:.42,yazi:'#2b1512',hale:'#fffaf5f0',vurgu:'#2b1512'}},
  tablo:H=>({sutun:[{b:'Göl',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'İl',v:p=>H.il[p.il]?.n||''},{b:'Önce',v:p=>p.ilk??null,y:p=>p.km?km(p.ilk):p.alan?km(p.alan):'–',sayi:1},{b:'Şimdi',v:p=>p.son??null,y:p=>p.km?km(p.son):'–',sayi:1},{b:'Değişim',v:p=>p.deg??null,y:p=>p.deg==null?'–':(p.deg>0?'+':p.deg<0?'−':'')+'%'+say(Math.abs(p.deg)),sayi:1}],sira:4,yon:1,ilk:15})});
H0=S.H;zaman($('#z'),{bas:B,son:SON,hiz:420,isaret:[1984,1995,2005,2015,2026],degis:y=>{yil=y;S.H.kirlet();if(S.sec?.km)S.ac(S.sec)}});
$('#leg').innerHTML=`<span><i style="background:${SU}"></i>Su</span><span><i style="background:${KURU}"></i>Eskiden sudu</span>`;
(async()=>{for(const p of sira()){await yukle(p);await new Promise(r=>setTimeout(r,15))}})();
$('#siAlt').textContent='Her satır bir göl. Boyu, o yılın yaz sonunda ölçülen su yüzeyi; her göl kendi en geniş hâline göre. Ada basınca haritada açılır.';
{const L=GOL.filter(p=>p.g!=='duran'&&p.g!=='artan').sort((a,b)=>a.deg-b.deg),{seritler}=await import('../ortak/harita.js');seritler($('#si'),{bas:B,son:SON,isaret:[1984,1995,2005,2015,2026],satir:L.map(p=>({id:p.id,a:p.ad,s:p.deg<=-99?'kurudu':'−%'+say(-p.deg),b:p.km.map(r=>({y0:r[0],y1:r[0],v:Math.max(r[1],.001),t:r[0]+': '+km(r[1]),c:SU}))}))});$('#si').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b){S.ac(S.ID[b.dataset.v],1);yukari()}})}
$('#tAlt').textContent=`Uydudan ölçülen ${say(GOL.length)} göl ve daha önce yok edilen ${say(N.length-GOL.length)} sulak alan.`;
