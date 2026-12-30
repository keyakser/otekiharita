import{$,al,say,cubuklar,cizgi,zaman,kacis,kaynakBagi}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json'),BAS=1980,SON=2026,HEP=BAS-1;
const T={aihm:{a:'AİHM kararı',c:'#1f3d5c'},cinayet:{a:'Cinayet',c:'#9b1c1c'},dava:{a:'Kayıp ve dava',c:'#7a4b00'},kazi:{a:'Toplu mezar ve kazı',c:'#4a4540'},hafiza:{a:'Hafıza yeri',c:'#2f6b4a'}};
// renk ölçeği: ilk kutu "veri yok"
const RK=['#e6ddcf','#d6c3ad','#c1a184','#a47a5c','#7f553c'],YOK='#f6f4f0';
const DZ={tihv:{a:'Gözaltında kaybedilenler, TİHV',b:'kişi gözaltında kaybedildi',es:[0,5,20,50,100]},tbmm:{a:'Faili meçhul cinayetler, Meclis',b:'faili meçhul siyasi cinayet',es:[0,30,100,150,200]}};
let dz='tihv',yil=HEP,Z;
const deger=k=>D.il[dz][k]??null; // iller hep dönemin toplamıyla boyanır; yıl yalnız kayıtları süzer
const kademe=(v,E)=>E.filter(e=>v>=e).length-1;
// işaret: her tür ayrı biçim, renk tek başına bırakılmaz
const simge=(c,x,y,r,p)=>{const k=T[p.g].c;c.beginPath();if(p.g==='cinayet')c.arc(x,y,r*.86,0,7);else if(p.g==='aihm')c.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);else if(p.g==='dava'){c.moveTo(x,y-r*1.1);c.lineTo(x+r*1.1,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r*1.1,y);c.closePath()}else if(p.g==='kazi'){c.moveTo(x-r,y+r*.8);c.lineTo(x,y-r);c.lineTo(x+r,y+r*.8);c.closePath()}else{c.arc(x,y,r*.95,0,7)}
  c.lineJoin='round';if(p.g==='hafiza'){c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=k;c.stroke()}else{c.fillStyle=k;c.fill();c.lineWidth=1.4;c.strokeStyle='#fff';c.stroke()}};
const ilk=L=>L.slice().sort((a,b)=>a.yl-b.yl);
const ilCubuk=(Q)=>Object.keys(D.il[dz]).map(k=>({id:k,a:Q.H.il[k].n,v:deger(k)})).filter(x=>x.v).sort((a,b)=>b.v-a.v);
const ozet=(G,Q)=>{const q=D.dizi[dz];
  if(Q.grup)return`<p class="buyuk">${say(G.length)}</p><p>${{aihm:'AİHM kararı. Kayıplar ve öldürme olaylarıyla ilgili seçilmiş kararlar.',cinayet:'geniş yer bulmuş cinayet ve saldırı. Yanında bugünkü durumu yazıyor.',dava:'kayıp dosyası ve toplu dava.',kazi:'kazı ya da ihbar yeri. Yalnız basında ve raporlarda geçenler.',hafiza:'anma ve hafıza yeri.'}[Q.grup]}${yil===HEP?'':` ${yil} yılı.`}</p>${Q.liste(ilk(G),25)}`;
  if(yil===HEP)return`<p class="buyuk">${say(q.ulke)}</p><p>${DZ[dz].b}: ${kacis(q.ad)}, ${kacis(q.donem)}.${dz==='tbmm'?' Bunların 218’i aydınlatıldı diye yazılmış.':''} Kesin sayı bilinmiyor; kurumların sayıları farklı.</p><h3>${dz==='tihv'?'En çok kayıp olan iller':'İllere göre'}</h3>${cubuklar(ilCubuk(Q).slice(0,12),{tik:true})}<p class="kay">${kacis(q.tanim)}</p>${kaynakBagi(q.kaynak)}`;
  const u=D.ulusal.kayip.meclis[yil],c=D.ulusal.cinayet.meclis[yil];
  return`<p class="buyuk">${yil}</p>${u!=null||c!=null?`<p>Meclis’in 2013 raporuna göre bu yıl ${[c!=null&&`${say(c)} faili meçhul siyasi cinayet`,u!=null&&`${say(u)} zorla kaybetme`].filter(Boolean).join(' ve ')} sayıldı.</p>${kaynakBagi(D.ulusal.toplam[7][4])}`:`<p class="uyari">${yil} için ülke sayısı yok.</p>`}${G.length?`<h3>Haritadaki kayıtlar, ${yil}</h3>${Q.liste(G)}`:`<p style="margin-top:14px">Haritada bu yıla ait kayıt yok.</p>`}`};
const ilKart=(k)=>{const S3=['tihv','tbmm'].map(z=>[z,D.il[z][k]]),y=D.yerler[k];
  const L=S3.map(([z,n])=>[{tihv:'Gözaltında kaybedilen, 1980–2000',tbmm:'Faili meçhul cinayet, 1975–1994'}[z],n==null?'Veri yok':say(n)]);
  return`${kv(L)}<p class="kay">İlk sayı TİHV’in, ikincisi Meclis’in 1995 raporunun. Ayrı şeyleri sayıyorlar, toplanamaz.</p>${y&&y.length>1?`<h3>TİHV’e göre yerler</h3>${cubuklar(y.map(([a,n])=>({a,v:n})),{})}${kaynakBagi(D.dizi.tihv.kaynak)}`:''}`};
const S=await noktaHaritasi({D,noktalar:D.noktalar,grup:T,simge,boy:p=>p.g==='hafiza'?6.6:p.g==='kazi'?6.4:5.6,yay:30,adet:'kayıt',yer:'İl, ilçe, ad ya da dava ara',adEsik:5,ozet,ilKart,
  suz:p=>yil===HEP||p.yl===yil,acarken:p=>{if(yil!==HEP&&p.yl!==yil){yil=HEP;Z?.kur(HEP)}},
  kart:p=>`<p class="durum">${kacis(p.d)}</p><p class="metin">${kacis(p.metin)}</p>${kv([[p.g==='kazi'?'Kazı':p.g==='hafiza'?'Tarih':'Olay',p.gun],['Yer',p.yr!==p.alt?p.yr:null],['Karar',p.karar]])}${p.not?`<p class="uyari">${kacis(p.not)}</p>`:''}`,
  ipucu:(q,H)=>q.il?`<b>${H.il[q.il].n}</b><span>${(v=>v==null?'Veri yok':say(v)+(dz==='tbmm'?' cinayet':' kişi'))(deger(q.il))}, ${D.dizi[dz].donem}</span>`:'',
  harita:{ad:'Türkiye haritası: illere göre kayıp sayıları ve kayıt noktaları. Kayıt seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#cdd0cd',komsu:'#dddcd7',kara:YOK,sinir:'#5b524a80',ilce:'#5b524a22',kabartma:.3,yazi:'#1c1917',hale:'#fbf9f6e0',vurgu:'#1c1917'},
    ilRengi:i=>{const v=deger(i.k);return v==null?YOK:RK[kademe(v,DZ[dz].es)]},etiketSira:i=>D.il.tihv[i.k]||0},
  tablo:H=>({sutun:[{b:'Kayıt',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Tür',v:p=>T[p.g].a},{b:'Yıl',v:p=>p.yl,sayi:1},{b:'Yer',v:p=>p.yr,y:p=>kacis(p.yr)},{b:'Durum',v:p=>p.d,y:p=>kacis(p.d)}],sira:2,yon:1,ilk:15})});
function leg(){const E=DZ[dz].es,n=E.length;$('#leg').innerHTML=`<span>${dz==='tbmm'?'Cinayet':'Kişi'}, ${D.dizi[dz].donem}</span><span><i style="background:${YOK};border-radius:0;outline:1px solid #0005"></i>Veri yok</span>${E.map((e,i)=>`<span><i style="background:${RK[i]};border-radius:0;outline:1px solid #0003"></i>${i===n-1?e+' ve üstü':`${Math.max(1,e)}–${E[i+1]-1}`}</span>`).join('')}`}
function tazele(){leg();S.H.kirlet();if(S.sec)S.hazirla();else if(S.il)S.ilAc(S.il);else S.ozet()}
$('#dizi').innerHTML=Object.entries(DZ).map(([k,v])=>`<option value="${k}">${v.a}</option>`).join('');$('#dizi').onchange=e=>{dz=e.target.value;tazele()};
const dar=innerWidth<700;
Z=zaman($('#z'),{bas:HEP,son:SON,deger:HEP,hiz:900,yaz:v=>v===HEP?'Hepsi':v,isaret:dar?[1990,2000,2010,2020]:[1985,1990,1995,2000,2005,2010,2015,2020,2026],degis:v=>{yil=v;tazele()}});leg();
const say0=v=>say(v);
{const U=D.ulusal,dizi=(o,a,b)=>{const L=[];for(let y=a;y<=b;y++)L.push([y,o[y]??null]);return L},k2=U.toplam[7][4];
 $('#yyAlt').textContent='Kayıplar en çok 1994’te, faili meçhul cinayetler en çok 1993’te. Çizgiler farklı kurumların sayıları; birbirine eklenemez.';
 const b=(h,m,s,u,w)=>`<div><h3>${h}</h3><p>${m}</p>${cizgi(s,{w:560,h:210,ad:h,yaz:say0})}${kaynakBagi(u)}</div>`;
 $('#yy').innerHTML=`<div class="not iki">${b('Zorla kaybedilenler, Meclis raporu','İHD ve TİHV verisiyle. 1980–1993 arası için rapor tek sayı veriyor: 52.',dizi(U.kayip.meclis,1994,2003),k2)}${b('Faili meçhul cinayetler, TİHV','1990–2011 arasında toplam 1.901. 2007’nin sayısı kaynakta açık değil.',dizi(U.cinayet.tihv,1990,2011),U.toplam[6][4])}${b('Faili meçhul cinayetler, Meclis raporu','İHD ve TİHV verisiyle. Raporun yazdığı toplam 2.872; yılların toplamı 2.866 ediyor.',dizi(U.cinayet.meclis,1990,2011),k2)}</div>`;
 $('#saAlt').textContent='Sayılar farklı, çünkü her kurumun tanımı ve baktığı dönem farklı.';
 $('#sa').innerHTML=`<div class="tb"><table><thead><tr><th>Kurum</th><th>Neyi saydı?</th><th>Dönem</th><th class="n">Sayı</th></tr></thead><tbody>${U.toplam.map(([a,n,z,v,u])=>`<tr><td><a href="${kacis(u)}" target="_blank" rel="noopener">${kacis(a)}</a></td><td>${kacis(n)}</td><td>${kacis(z)}</td><td class="n">${say(v)}</td></tr>`).join('')}</tbody></table></div>`;
 $('#baAlt').textContent='Yakınını arayanlar, tanıklar ve hak ihlaline uğrayanlar için resmî sayfalar. Bu site başvuru almaz.';
 $('#ba').innerHTML=`<div class="not">${D.destek.map(([a,u,m])=>`<div><h3><a href="${kacis(u)}" target="_blank" rel="noopener">${kacis(a)}</a></h3><p>${kacis(m)}</p></div>`).join('')}</div>`;
 $('#tAlt').textContent=`${say(D.noktalar.length)} kayıt. Bu bir tam liste değil. Ada basınca haritada açılır.`}
