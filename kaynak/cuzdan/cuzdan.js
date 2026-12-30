// Kadının cüzdanı. Veri: araclar/cuzdan.py -> veri.json (TÜİK gelir, işgücü, zaman kullanımı)
import{$,$$,al,say,yuz,arama,zaman,cizgi,cubuklar,tablo,notlar,secenek,AZ}from'../ortak/harita.js';
import{IL,ILLER,bolgeHarita,adlar,in_,karis}from'./bolge.js';
import{sahneKur}from'./sahne.js';
const D=await al('veri.json'),B=D.b,kis=(v,a,b)=>Math.max(a,Math.min(b,v)),M=()=>innerWidth<861,BO={};B.forEach(b=>b.i.forEach(k=>BO[k]=b));
const GR={hep:'Bütün çalışanlar',egt:'Eğitime göre',mes:'Mesleğe göre',dur:'İşteki duruma göre'},EV={hep:'Herkes (10 yaş ve üstü)',var:'İşi olanlar',yok:'İşi olmayanlar'};
const ADI=a=>a;// ekranda görünen grup adı (İngilizcesinde çevrilir)
let mod='ucret',il=0,gr='hep',ad='Bütün çalışanlar',ev='hep',yil=2026;
const seri=()=>D.gelir[gr][ad],kay=()=>il?BO[il]:D.tr,lira=v=>say(Math.round(v/100)*100),sd=d=>{d=Math.round(d);const s=d/60|0,m=d%60;return(s?s+' saat':'')+(s&&m?' ':'')+(m||!s?m+' dakika':'')};
const deg=()=>{// [kadın, erkek] : para sayısı, yazı
  if(mod==='ucret'){const s=seri().find(x=>x[0]===yil),o=s[1]/s[2]*100;return{n:[Math.min(100,Math.round(o)),100],y:[Math.round(o)+' lira','100 lira'],s:[o,100]}}
  if(mod==='ev'){const[k,e]=D.zaman[ev].ev;return{n:[Math.round(k/10),Math.round(e/10)],y:[sd(k),sd(e)],s:[k,e]}}
  const a=mod==='is'?'is':'a',t=yil-D.bas,s=[kay()[a][0][t],kay()[a][1][t]];return{n:s.map(Math.round),y:s.map(v=>yuz(v)),s}};
// --- sahne
const el=$('#sah'),cv=document.createElement('canvas');cv.setAttribute('role','img');el.prepend(cv);const S=sahneKur(cv),GZ=[0,1].map(()=>({dog:[],n:0})),ET=['Kadın','Erkek'].map(a=>{const d=document.createElement('div');d.className='goz';d.innerHTML=`<span>${a}</span><b></b>`;el.append(d);return d});
const cek=document.createElement('button');cek.type='button';cek.className='cek';cek.setAttribute('role','slider');cek.setAttribute('aria-label','Fermuar');cek.setAttribute('aria-valuemin',0);cek.setAttribute('aria-valuemax',100);el.append(cek);
let W=0,H=0,t=0,ht=0,v=0,surur=false,kir=true,gor=true,son=0,acik=false;new IntersectionObserver(e=>{gor=e[0].isIntersecting;kir=true}).observe(el);
const boy=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;W=w;H=h;const G=S.boy(w,h,Math.min(devicePixelRatio||1,2));ET.forEach((d,i)=>{d.style.width=G[i].w+'px';d.style.transform=`translate(${G[i].x}px,${G[i].ust}px)`});kir=true};new ResizeObserver(boy).observe(el);
const izgara=()=>mod==='ev'?{sut:6,sat:5}:{sut:10,sat:10};
let sonP=-1e9;const dongu=z=>{requestAnimationFrame(dongu);if(!W||!gor||document.hidden)return;const dt=Math.min(.033,(z-son)/1000);son=z;
  if(AZ)t=ht;else if(Math.abs(ht-t)>.0004||Math.abs(v)>.001){v+=((ht-t)*(surur?600:60)-v*(surur?46:12))*dt;t=kis(t+v*dt,0,1.004);kir=true}else t=ht;
  // paralar: iki göz birlikte, tek tek
  if(t>.86||!acik&&t>.7){const hd=deg().n,b=mod==='ev'?60:17;if(z-sonP>200)sonP=z-b;let k=0;while(z-sonP>=b&&k++<4){sonP+=b;GZ.forEach((q,i)=>{if(q.dog.length<hd[i])q.dog.push(AZ?z-999:sonP);else if(q.dog.length>hd[i])q.dog.length=Math.max(hd[i],q.dog.length-3)})}if(AZ)GZ.forEach((q,i)=>{while(q.dog.length<hd[i])q.dog.push(z-999);q.dog.length=hd[i]});if(GZ.some((q,i)=>q.dog.length!==hd[i]||q.dog.length&&z-q.dog.at(-1)<260))kir=true}
  if(!kir)return;kir=false;S.ciz(Math.min(1,t),GZ,izgara(),mod==='ev'?'saat':mod==='ucret'?'lira':'kisi',z);const[x,y]=S.pul(Math.min(1,t));cek.style.transform=`translate(${x}px,${y}px)`;ET.forEach(d=>d.style.opacity=kis((t-.75)*5,0,1))};
const ac=(b=true)=>{acik=b;ht=b?1:0;cek.setAttribute('aria-valuenow',ht*100);cek.setAttribute('aria-valuetext',b?'açık':'kapalı');$('#ses').hidden=true;if(!b)GZ.forEach(q=>q.dog.length=0);kir=true};
const sur=e=>{const r=cv.getBoundingClientRect(),{A}=S.kutu();ht=kis((e.clientX-r.left-A.x)/A.w,0,1);kir=true};
cek.addEventListener('pointerdown',e=>{e.preventDefault();cek.focus({preventScroll:true});cek.setPointerCapture(e.pointerId);surur=true;$('#ses').hidden=true;cek._x=e.clientX});cek.addEventListener('pointermove',e=>surur&&sur(e));for(const n of['pointerup','pointercancel'])cek.addEventListener(n,e=>{if(!surur)return;surur=false;if(Math.abs(e.clientX-cek._x)<5)ac(!acik);else ac(acik?ht>.75:ht>.3)});
cek.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,End:1,Enter:1,' ':1,ArrowLeft:0,ArrowDown:0,Home:0}[e.key];if(d==null)return;e.preventDefault();ac(!!d)});cv.addEventListener('click',()=>{if(!acik)ac()});
// --- harita
const HR={is:{b:'Kadınlarda işi olanların oranı',R:['#f4e3b0','#b7cf8b','#4f9b6d','#0d4a35'],a:18,u:42},aile:{b:'Çalışan kadınlarda ücretsiz aile işçisi',R:['#f7e6c0','#eab36a','#c5652b','#6d2408'],a:0,u:55}},hm=()=>mod==='aile'?'aile':'is',hy=()=>mod==='is'||mod==='aile'?yil:D.son,hv=b=>b[hm()==='is'?'is':'a'][0][hy()-D.bas];
const BH=bolgeHarita($('#bm'),{bolge:B,sec:k=>ilAc(k===il?0:k),secRenk:'#2c1a0f',ad:b=>b?`${adlar(b)}: ${yuz(hv(b))}`:'26 bölge haritası',yaz:b=>`<b>${adlar(b)}</b>${HR[hm()].b}: ${yuz(hv(b))}`});$('#bm').insertAdjacentHTML('beforeend','<div class="olc"><span></span><i></i><span></span></div>');
const boya=()=>{const h=HR[hm()];$('#bb').textContent=`${h.b}, ${hy()}`;BH.boya(b=>karis(h.R,(hv(b)-h.a)/(h.u-h.a)),il);const[a,b]=$$('.olc span');a.textContent=yuz(h.a,0);b.textContent=yuz(h.u,0);$('.olc i').style.background=`linear-gradient(90deg,${h.R.join()})`};
// --- metin
const yerS=()=>!il?'':BO[il].i.length>1?`<p class="alt1">${in_(IL[il].n)} içinde olduğu bölge: ${adlar(BO[il])}.</p>`:`<p class="alt1">Bu bölge yalnız ${IL[il].n} ilinden oluşuyor.</p>`;
function kart(){const d=deg(),[k,e]=d.s,b=(h,kp)=>`<div class="bas"><h2>${h}</h2>${kp?'<button class="kapa" aria-label="Kapat">×</button>':''}</div>`;let h='';
  if(mod==='ucret'){const s=seri(),q=s.find(x=>x[0]===yil),n=Math.round(k);h=`${b(gr==='hep'?`Türkiye, ${yil}`:`${ADI(ad)}, ${yil}`,gr!=='hep')}<p class="buyuk">${n} lira</p><p class="ne">Erkeğin 100 lira kazandığı yerde kadının kazancı.</p>
   <p>Esas işten yılda ortalama: kadınlar <b>${lira(q[1])}</b>, erkekler <b>${lira(q[2])}</b> lira (${yil-1} yılının parasıyla).</p><p>Tam ve yarı zamanlı çalışanlar birlikte. Çalışılan saat, kıdem ve iş farkı ayıklanmadı.</p>
   <h3>Yıllara göre</h3>${cizgi(s.map(x=>[x[0],x[1]/x[2]*100]),{yaz:v=>say(v)+' lira',alt:Math.max(0,Math.min(...s.map(x=>x[1]/x[2]*100))-15),ad:'Erkeğin 100 lirasına karşı kadının kazancı'})}
   <h3>Aynı eğitimle ücret</h3><p>Yalnız ücretlilere bakan Kazanç Yapısı İstatistikleri’nde (2023) kadının brüt ücreti erkeğinkinden ilkokul ve altında %13,2, yükseköğretimde %17,4 düşük.</p>`}
  else if(mod==='ev'){const[k2,e2]=D.zaman[ev].is;h=`${b(ev==='hep'?'Türkiye, 2025':EV[ev]+', 2025',ev!=='hep')}<p class="buyuk">${say(k/e,1)} kat</p><p class="ne">Kadınlar hane ve aile bakımına günde ${sd(k)}, erkekler ${sd(e)} ayırıyor.</p>
   <h3>Para getiren iş</h3><p>Aynı günün içinde kadınlar ${sd(k2)}, erkekler ${sd(e2)} para getiren işte çalışıyor.</p><p>İkisi toplanınca kadınların günü ${sd(k+k2)}, erkeklerin ${sd(e+e2)} iş ediyor.</p>
   ${ev==='hep'?`<h3>On yıl önce</h3><p>2015’te kadınlar ${sd(D.zaman[2015][0])}, erkekler ${sd(D.zaman[2015][1])} ayırıyordu.</p>`:''}<p class="kay">Haftanın yedi gününün ortalaması; o gün hiç ev işi yapmayanlar da hesapta. Bölge için sonuç yayımlanmıyor.</p>`}
  else{const a=mod==='is'?'is':'a',q=kay(),L=B.slice().sort((x,y)=>y[a][0][yil-D.bas]-x[a][0][yil-D.bas]),s=il?L.indexOf(BO[il])+1:0,U=[...L.slice(0,3),...L.slice(-3)];
   h=`${b(`${il?IL[il].n:'Türkiye'}, ${yil}`,il)}${yerS()}<p class="buyuk">${yuz(k)}</p><p class="ne">${mod==='is'?`Kadınların bu kadarının bir işi var. Erkeklerde ${yuz(e)}.`:`Çalışan kadınların bu kadarı aile işinde ücret almadan çalışıyor. Erkeklerde ${yuz(e)}.`}</p>
   ${s?`<p>26 bölge içinde yüksekten düşüğe ${s}. sırada.</p>`:''}<p>${mod==='is'?'15 yaş ve üstündeki nüfusun içinde.':'Ailenin tarlasında, dükkânında, atölyesinde çalışan ama ücret almayanlar.'}</p>
   <h3>Kadınlar, yıllara göre</h3>${cizgi(q[a][0].map((x,i)=>[D.bas+i,x]),{yaz:v=>yuz(v),alt:Math.max(0,Math.min(...q[a][0])-6),ad:'Kadınlarda oran'})}
   ${il?`<p>Aynı bölgede ${mod==='is'?'çalışan kadınların':'kadınların'} ${yuz(BO[il][mod==='is'?'a':'is'][0][yil-D.bas])}’lik bölümü ${mod==='is'?'ücretsiz aile işçisi':'bir işte çalışıyor'}.</p>`.replace(/(%[\d.,]+)’lik bölümü/,'$1 kadarı'):`<h3>En yüksek ve en düşük üçer bölge</h3>${cubuklar(U.map(x=>({a:adlar(x),v:x[a][0][yil-D.bas],id:x.i[0]})),{yaz:v=>yuz(v),tik:true})}`}`}
  $('#a').innerHTML=h;const u=`${mod==='ucret'?`Her para 1 lira. ${ADI(ad)}, ${yil} araştırması.`:mod==='ev'?'Her jeton 10 dakika, her sıra 1 saat. Günde hane ve aile bakımı, 2025.':mod==='is'?`Her para 100 kişiden biri. ${il?adlar(BO[il]):'Türkiye'}, ${yil}.`:`Her para, çalışan 100 kişiden biri. ${il?adlar(BO[il]):'Türkiye'}, ${yil}.`}`;$('#jet').textContent=u;
  ET.forEach((x,i)=>{$('b',x).textContent=d.y[i];$('b',x).style.fontSize=mod==='ev'?(M()?'19px':'34px'):''});cv.setAttribute('aria-label',`Cüzdan. Kadın gözünde ${d.y[0]}, erkek gözünde ${d.y[1]}. ${u}`);kir=true}
$('#a').addEventListener('click',e=>{if(e.target.closest('.kapa')){if(mod==='ucret')grSec('hep',GR.hep);else if(mod==='ev'){ev='hep';secYaz();kart();adres()}else ilAc(0);return}const b=e.target.closest('button[data-v]');if(b)ilAc(+b.dataset.v)});
// --- seçimler
const sel=$('#sel'),secYaz=()=>{$('#ss').hidden=mod==='is'||mod==='aile';if(mod==='ucret'){$('#sl').textContent='Kimlerin kazancı?';sel.innerHTML=`<option value="hep|${GR.hep}">${GR.hep}</option>`+['egt','mes','dur'].map(g=>`<optgroup label="${GR[g]}">${Object.keys(D.gelir[g]).map(a=>`<option value="${g}|${a}">${ADI(a)}</option>`).join('')}</optgroup>`).join('');sel.value=gr+'|'+ad}else if(mod==='ev'){$('#sl').textContent='Kimlerin günü?';sel.innerHTML=Object.entries(EV).map(([k,a])=>`<option value="${k}">${a}</option>`).join('');sel.value=ev}};
sel.onchange=()=>{if(mod==='ucret')grSec(...sel.value.split('|'));else{ev=sel.value;yeni()}};
let Z=null,zk='';const zamanKur=()=>{const z=$('#z');z.hidden=mod==='ev';if(mod==='ev'){Z?.dur();return}const[b,s]=mod==='ucret'?[seri()[0][0],2026]:[D.bas,D.son],k=b+'-'+s;if(k===zk){if(Z.deger!==yil){Z.dur();$('input',z).value=yil;Z.kur(yil)}return}Z?.dur();zk=k;yil=kis(yil,b,s);const L=[];for(let y=b;y<=s;y+=s-b>14?(M()?10:4):s-b>11&&!M()?2:M()?7:3)L.push(y);if(s-L.at(-1)<2&&L.at(-1)!==s)L.pop();if(L.at(-1)!==s)L.push(s);z.innerHTML='';Z=zaman(z,{bas:b,son:s,deger:yil,hiz:420,isaret:L,degis:v=>{yil=v;if(!acik)ac();boya();kart();adres()}})};
const yeni=(a=true)=>{if(a){GZ.forEach(q=>q.dog.length=0);ac()}secYaz();zamanKur();boya();kart();adres()};
const modYaz=m=>{mod=m;$$('#mod button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===m))};
function modSec(m){const x=mod;modYaz(m);if(m==='ucret'){il=0;if(x!=='ucret')yil=2026}else if(m==='ev')il=0;else if(x==='ucret'||x==='ev')yil=D.son;yeni()}
function grSec(g,a){gr=g;ad=a;if(mod!=='ucret'){modYaz('ucret');il=0;yil=2026}yeni()}
function ilAc(k){k=+k;if(k&&!IL[k])return;il=k;if(mod==='ucret'||mod==='ev'){modYaz('is');yil=D.son}yeni()}
secenek($('#mod'),modSec);
arama($('#ara'),{yer:'İlinizi yazın',ad:'İl ara',liste:()=>ILLER.map(i=>({a:i.n,b:BO[i.k].i.length>1?'bölgesiyle birlikte':'',ek:i.n==='Hakkâri'?'Hakkari':'',v:i.k})),sec:ilAc});
const adres=()=>{const h=[];if(il)h.push('il='+il);if(mod!=='ucret'&&(mod!=='is'||!il))h.push('mod='+mod);if(mod==='ev'&&ev!=='hep')h.push('kim='+ev);if(mod==='ucret'&&gr!=='hep')h.push('grup='+encodeURIComponent(gr+'|'+ad));if(mod!=='ev'&&yil!==(mod==='ucret'?2026:D.son))h.push('yil='+yil);history.replaceState(null,'',h.length?'#'+h.join('&'):location.pathname+location.search)};
// --- alt bölümler
const yukari=()=>$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth',block:'start'});
$('#gAlt').textContent='Kadının kazancı, lira. 2026 araştırması, esas işten yıllık ortalama gelir.';
$('#gr').innerHTML=['egt','mes','dur'].map(g=>`<div data-g="${g}"><h3>${GR[g]}</h3>${cubuklar(Object.entries(D.gelir[g]).map(([a,s])=>({a:ADI(a),v:s.at(-1)[1]/s.at(-1)[2]*100,id:a})),{en:100,yaz:v=>say(v),tik:true})}</div>`).join('');$('#gr').onclick=e=>{const b=e.target.closest('button[data-v]');if(b){yil=2026;grSec(b.closest('[data-g]').dataset.g,b.dataset.v);yukari()}};
const T1=D.son-D.bas;$('#tAlt').textContent=`${D.son}, 15 yaş ve üstü. Ücretsiz aile işçisi oranı çalışanların içinde.`;
tablo($('#t'),{sutun:[{b:'Bölge',v:x=>adlar(x)},{b:'İşi olan kadın',v:x=>x.is[0][T1],y:x=>yuz(x.is[0][T1]),sayi:1},{b:'İşi olan erkek',v:x=>x.is[1][T1],y:x=>yuz(x.is[1][T1]),sayi:1},{b:'Ücretsiz aile işçisi kadın',v:x=>x.a[0][T1],y:x=>yuz(x.a[0][T1]),sayi:1},{b:'Ücretsiz aile işçisi erkek',v:x=>x.a[1][T1],y:x=>yuz(x.a[1][T1]),sayi:1}],veri:()=>B,sira:1,yon:-1,ilk:26,tikla:x=>{ilAc(x.i[0]);yukari()}});
const TU='https://biruni.tuik.gov.tr/medas/?locale=tr',KI='https://www.tuik.gov.tr/media/announcements/ist_kadin2025.pdf';
$('#n').innerHTML=notlar([{b:'Kazanç',m:'Esas iş geliri: bir kişinin asıl işinden bir yılda kazandığı para. Ücretli, yevmiyeli, kendi hesabına çalışan ve işveren birlikte. Yarı zamanlı çalışanlar da hesapta, bu yüzden aradaki farkın bir bölümü çalışma süresinden gelebilir. Araştırma bir önceki yılın gelirini soruyor: 2026 araştırması 2025’in parasıyla.',u:[TU]},
{b:'Ücret farkı başka bir ölçü',m:'Kazanç Yapısı İstatistikleri yalnız ücretlilere bakıyor ve brüt ücreti karşılaştırıyor. Orada fark daha küçük, 2023’te eğitime göre %13,2 ile %17,4 arasında. İki ölçü de aynı işi yapan iki kişiyi karşılaştırmıyor.',u:[KI]},
{b:'İşi olan',m:'İstihdam oranı: 15 yaş ve üstündeki 100 kişiden kaçının bir işi var. Kalanların hepsi işsiz değil; öğrenciler, emekliler, ev işiyle uğraşanlar da kalanların içinde. Türkiye oranı 26 bölgenin sayılarından hesaplandı.'},
{b:'Ücretsiz aile işçisi',m:'Ailesinin tarlasında ya da işyerinde çalışan, karşılığında ücret almayan kişi. İstatistikte işi var sayılıyor. Oran, 15 yaş ve üstünde çalışanların içinde hesaplandı.'},
{b:'Ev işi',m:'Zaman Kullanım Araştırması, 2025. Hane ve aile bakımı: yemek, temizlik, çamaşır, alışveriş, çocuk bakımı ve benzerleri. Süreler günlük ortalama. “Herkes” 10 yaş ve üstünü, “işi olan” ile “işi olmayan” 15 yaş ve üstünü anlatıyor. Yalnız Türkiye geneli için var.'},
{b:'Bölge, il değil',m:'Bu sayılar yıllık olarak 26 bölge için yayımlanıyor. Bir ile basınca o ilin içinde olduğu bölgenin sayısı açılır. Kazancın kadın ve erkek ayrımı bölgeler için yayımlanmıyor.'}]);
$('#k').innerHTML=`<li><a href="${TU}" target="_blank" rel="noopener">TÜİK Merkezi Dağıtım Sistemi</a>: Gelir Dağılımı ve Yaşam Koşulları İstatistikleri (yıllık ortalama esas iş gelirleri, 2006–2026); İşgücü İstatistikleri Bölgesel Sonuçlar (istihdam oranı, işteki durum, 2014–2025).</li><li>TÜİK, Zaman Kullanım Araştırması, 2015 ve 2025.</li><li><a href="${KI}" target="_blank" rel="noopener">TÜİK, İstatistiklerle Kadın 2025</a>: Kazanç Yapısı İstatistikleri 2023.</li><li>İl sınırları: geoBoundaries (CC BY 4.0).</li>`;
// --- açılış
await Promise.all([document.fonts.load('700 40px "Brygada 1918"','ğşı%'),document.fonts.load('700 18px "Alegreya Sans"','ğş')]).catch(()=>{});
const h0=new URLSearchParams(location.hash.slice(1)),hi=+h0.get('il')||0,hm0=h0.get('mod'),hg=(h0.get('grup')||'').split('|'),hyl=+h0.get('yil')||0;let dogru=false;
if(['is','aile','ev'].includes(hm0)){modYaz(hm0);yil=D.son;dogru=true}if(IL[hi]){il=hi;if(mod!=='aile')modYaz('is');yil=D.son;dogru=true}if(D.gelir[hg[0]]?.[hg[1]]&&mod==='ucret'){[gr,ad]=hg;dogru=true}if(mod==='ev'&&EV[h0.get('kim')])ev=h0.get('kim');
if(hyl){const[b,s]=mod==='ucret'?[seri()[0][0],2026]:[D.bas,D.son];if(hyl>=b&&hyl<=s){yil=hyl;dogru=true}}
boy();yeni(false);$('.yuk')?.remove();if(dogru){ac();t=1}else{ht=.0;const s=$('#ses');s.textContent='Fermuarı sağa çekin';s.hidden=false;if(!AZ){ht=.3;setTimeout(()=>{if(!surur&&!acik)ht=.16},800)}else ht=.16}
requestAnimationFrame(dongu);
window.HARITA={yenidenSigdir:boy,ilAc,modSec,grSec,evSec:k=>{ev=k;if(mod!=='ev')modSec('ev');else yeni()},ac,yilKur:y=>Z.kur(y),deg,D};window.NH=window.HARITA;
