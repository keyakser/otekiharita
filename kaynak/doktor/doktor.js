import{$,$$,harita,al,say,kacis,arama,cubuklar,cizgi,tablo,notlar,secenek,zaman}from'../ortak/harita.js';
import{yukari}from'../ortak/nokta.js';
const D=await al('veri.json'),B=D.bas,SON=D.son;let kip='hekim',yil=SON,il=null,H=null,Z=null;
// t: 'kisi' = bir kişiye kaç nüfus düşüyor (az iyi), 'yatak' = 10 bin kişiye kaç yatak (çok iyi)
const K={hekim:{a:'Doktor',bir:'bir doktora',b:[300,400,500,700,1000]},uzman:{a:'Uzman doktor',bir:'bir uzman doktora',b:[600,900,1200,1800,2500]},dis:{a:'Diş hekimi',bir:'bir diş hekimine',b:[1500,2500,3500,5000,8000]},hemsire:{a:'Hemşire',bir:'bir hemşireye',b:[250,350,500,700,1000]},eczaci:{a:'Eczacı',bir:'bir eczacıya',b:[1800,2300,3000,4000,6000]},
  yatak:{a:'Hastane yatağı',y:1,o:0,b:[40,32,26,21,16]},ybu:{a:'Yoğun bakım yatağı',y:1,o:1,b:[8,6.5,5,3.5,2.5]}};
const R=['#0c6170','#58a9b4','#bfe0e2','#f7cdb8','#ea7f66','#a5161f'],YZ=['#fff','#06282d','#06282d','#3b0f0a','#2b0604','#fff'],BOS='#e6ecec';
const v=(k,y=yil,q=kip)=>{const d=D.il[k],s=d[q]?.[y-B],n=d.n[y-B];return s?K[q].y?s/n*1e4:n/s:null};
const bas=(x,q=kip)=>{const b=K[q].b;let i=0;while(i<b.length&&(K[q].y?x<b[i]:x>b[i]))i++;return i},renk=x=>x==null?BOS:R[bas(x)];
const yz=(x,q=kip)=>say(x,K[q].y?K[q].o||(x<10?1:0):0),yt=(x,q=kip)=>K[q].y?`${yz(x,q)} yatak`:`${yz(x,q)} kişi`;
const ILLER=Object.keys(D.il).filter(k=>k!=='0');
const sirali=(y=yil,q=kip)=>ILLER.map(k=>({k:+k,v:v(k,y,q)})).filter(x=>x.v!=null).sort((a,b)=>K[q].y?b.v-a.v:a.v-b.v); // iyiden kötüye
const seri=(k,q=kip)=>{const L=[];for(let y=B;y<=SON;y++)L.push([y,v(k,y,q)]);const i=L.findIndex(x=>x[1]!=null);return L.slice(i)};
H=await harita({el:$('#h'),ad:'Bir doktora düşen kişi haritası. İl seçmek için soldaki aramayı kullanabilirsiniz.',pay:()=>innerWidth>860?{s:30,g:60,u:30,a:120}:{s:8,g:8,u:14,a:150},etiket:false,
  renk:{deniz:'#cfe6ec',komsu:'#e3ebe6',kara:BOS,sinir:'#ffffff',kabartma:.2,yazi:'#0b2c35',hale:'#ffffffd9',vurgu:'#0b3440'},sinirEn:1.2,
  ilRengi:i=>renk(v(i.k)),ipucu:q=>{const x=v(q.il);return`<b>${H.il[q.il].n}</b>${x==null?'Veri yok':K[kip].y?`10 bin kişiye ${yt(x)}`:`${K[kip].bir} ${yt(x)}`}`},
  tikla:q=>q?.il?ilAc(q.il):ozet(),enUst:etiketle});
function etiketle(c,H){H.ekranKur();const s=H.g.s,L=[],m=innerWidth<861&&s<.5;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  for(const i of H.iller.slice().sort((a,b)=>(b.k===il)-(a.k===il)||(b.kutu[2]-b.kutu[0])-(a.kutu[2]-a.kutu[0]))){const x=v(i.k),e=H.ekran(...i.o),t=m?11.5:s>1.3?16:14;const dene=ad=>{const S=[];if(ad)S.push([i.n,`600 ${m?10:s>1.3?14:12.5}px Overpass,sans-serif`]);if(x!=null)S.push([yz(x),`900 ${t}px "Red Hat Display",sans-serif`]);if(!S.length)return true;let w=0;for(const q of S){c.font=q[1];w=Math.max(w,c.measureText(q[0]).width)}const h=S.length*t*.56,k=[e[0]-w/2-2,e[1]-h,e[0]+w/2+2,e[1]+h];if(L.some(q=>q[0]<k[2]&&q[2]>k[0]&&q[1]<k[3]&&q[3]>k[1]))return false;
      if(i.k!==il&&(i.kutu[2]-i.kutu[0])*s<w*.8)return false;L.push(k);const ky=x==null?0:bas(x),ac=x!=null&&(ky===0||ky===5);S.forEach((q,j)=>{c.font=q[1];const y=e[1]+(S.length>1?(j?t*.55:-t*.55):0);c.fillStyle=ac?'#fff':'#0b2c35';c.lineWidth=3;c.strokeStyle=ac?R[ky]:'#ffffff70';if(ac||x==null)c.strokeText(q[0],e[0],y);c.fillText(q[0],e[0],y)});return true};
    if(m){dene(i.k===il)||dene(false)}else dene(true)||dene(false)}}
// bir artı işareti (doktor) ve karşısındaki kalabalık
const sekil=x=>{if(x==null)return'';if(K[kip].y){const n=Math.max(1,Math.round(x));return`<div class="ytk" role="img" aria-label="${n} yatak">${'<i></i>'.repeat(n)}</div><p class="kay">Her işaret 10 bin kişiye düşen bir yatak.</p>`}
  const b=x>1300?100:10,n=Math.max(1,Math.round(x/b)),s=26,h=Math.ceil(n/s);return`<svg class="klb" viewBox="0 0 330 ${Math.max(56,h*11+4)}" role="img" aria-label="Bir kişiye karşı ${say(x)} kişi"><path d="M14 4h14v14h14v14H28v14H14V32H0V18h14z" fill="#e5383b"/>${Array.from({length:n},(_,i)=>`<circle cx="${57+(i%s)*10.7}" cy="${9+Math.floor(i/s)*11}" r="4" fill="${renk(x)}"/>`).join('')}</svg><p class="kay">Her nokta ${b} kişi.</p>`};
const buyuk=x=>x==null?`<p class="buyuk">Veri yok</p><p>${kip==='ybu'&&yil<2018?'İl il yoğun bakım yatağı 2018’den itibaren var.':yil===2020&&kip==='ybu'?'2020 için il il yoğun bakım tablosu bulunamadı.':'Bu yılın sayısı kaynakta hatalı ya da eksik.'}</p>`:`<p class="buyuk">${yt(x)}</p><p class="ne">${K[kip].y?`10 bin kişiye düşen ${K[kip].a.toLocaleLowerCase('tr')}`:`${K[kip].bir} düşüyor`}</p>${sekil(x)}`;
const cz=k=>{const S=seri(k);return S.filter(x=>x[1]!=null).length>1?`<h3>Yıldan yıla</h3>${cizgi(S,{yaz:x=>yz(x),ad:K[kip].a})}`:''};
const adres=a=>history.replaceState(null,'',a||location.pathname+location.search);
const yaz=h=>{const A=$('#a');A.innerHTML=h;A.scrollTop=0;const x=$('.kapa',A);if(x)x.onclick=()=>ozet();$$('[data-v]',A).forEach(b=>b.onclick=()=>ilAc(+b.dataset.v,1))};
const say0=(k,g)=>D.il[k][g][yil-B];
function ilAc(k,git){k=+k;if(!H.il[k])return;il=k;H.secili=k;H.kirlet();adres('#il='+k);const x=v(k),S=sirali(),n=S.findIndex(q=>q.k===k)+1,t=v(0),sh=D.sehir.filter(s=>s.il===k);
  yaz(`<div class="bas"><div><h2>${H.il[k].n}</h2><p class="alt1">${yil}, nüfus ${say(say0(k,'n'))}</p></div><button class="kapa" aria-label="Kapat">×</button></div>${buyuk(x)}${x!=null?`<p>Türkiye: ${yt(t)}. ${H.il[k].n}, 81 il içinde en iyi durumdakinden başlayınca ${n}. sırada.</p>`:''}${cz(k)}
  <h3>${yil} yılında ${H.il[k].n}</h3><table class="ozt"><tbody>${['hekim','uzman','dis','hemsire','eczaci','yatak','ybu'].map(g=>{const s=say0(k,g),w=v(k,yil,g);return s==null?'':`<tr><td>${K[g].a}</td><td class="n">${say(s)}</td><td class="n">${K[g].y?`10 bin kişiye ${yz(w,g)}`:`${yz(w,g)} kişiye bir`}</td></tr>`}).join('')}<tr><td>Hastane</td><td class="n">${say(say0(k,'hastane'))}</td><td></td></tr></tbody></table>
  ${sh.length?`<h3>Şehir hastanesi</h3>${sh.map(s=>`<p><b>${kacis(s.ad)}</b>, ${s.acilis.slice(0,4)}. ${say(s.yatak)} yatak${s.koi?', kamu-özel ortaklığı':''}.</p>`).join('')}`:''}`);if(git)H.ilGit(k)}
function ozet(){il=null;H.secili=null;H.kirlet();adres();const S=sirali(),x=v(0);if(!S.length)return yaz(`<h2>Türkiye, ${yil}</h2>${buyuk(x)}`);
  const c=q=>({id:q.k,a:H.il[q.k].n,v:q.v,c:renk(q.v)}),en=Math.max(...S.map(q=>q.v)),A=S[0],Zz=S[S.length-1];
  yaz(`<h2>Türkiye, ${yil}</h2>${buyuk(x)}<p>${H.il[A.k].n}: ${yt(A.v)}. ${H.il[Zz.k].n}: ${yt(Zz.v)}.</p><h3>${K[kip].y?'Yatağı en az iller':`${K[kip].a} en az olan iller`}</h3>${cubuklar(S.slice(-10).reverse().map(c),{tik:true,yaz:q=>yz(q),en})}<h3>${K[kip].y?'En çok':'En iyi durumda olanlar'}</h3>${cubuklar(S.slice(0,6).map(c),{tik:true,yaz:q=>yz(q),en})}${cz(0)}`)}
const leg=()=>{const k=K[kip],b=k.b,y=n=>say(n,n%1?1:0);$('#leg').innerHTML=`<b>${k.y?'10 bin kişiye yatak':`${k.bir[0].toLocaleUpperCase('tr')+k.bir.slice(1)} düşen kişi`}</b>`+R.map((c,i)=>`<span><i style="background:${c}"></i>${i===0?(k.y?`${y(b[0])} ve üstü`:`${y(b[0])} ve altı`):i===5?(k.y?`${y(b[4])} altı`:`${y(b[4])} üstü`):k.y?`${y(b[i])}–${y(b[i-1])}`:`${y(b[i-1])}–${y(b[i])}`}</span>`).join('')};
const tazele=()=>{leg();H.kirlet();il?ilAc(il):ozet()};
function kipSec(k){kip=k;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));if(k==='ybu'&&(yil<2018||yil===2020)){yil=SON;Z.kur(yil)}tazele();fark()}
secenek($('#kip'),kipSec);
Z=zaman($('#z'),{bas:B,son:SON,deger:yil,hiz:800,isaret:[2007,2012,2018,2024],degis:y=>{yil=y;tazele()}});
arama($('#ara'),{yer:'İl ara',ad:'İl ara',liste:()=>H.iller.map(i=>({a:i.n,b:v(i.k)==null?'':yt(v(i.k)),v:i.k})),sec:k=>ilAc(k,1)});
// Türkiye yıl yıl
{const u=D.u25,S=[...seri(0,'hekim'),[2025,u.nufus/u.hekim]],k=(a,x,y)=>`<div><h3>${a}</h3><p class="buyuk">${say(x)}</p><p>${y}</p></div>`,o=D.il[0],i=SON-B;
  $('#tuAlt').textContent=`2007’de bir doktora ${say(v(0,2007,'hekim'))} kişi düşüyordu, 2025’te ${say(u.nufus/u.hekim)}. Nüfus ${say((u.nufus/o.n[0]-1)*100)} yüzde artarken doktor sayısı ikiye katlandı.`.replace(/(\d+) yüzde artarken/,'yüzde $1 artarken');
  $('#tu').innerHTML=cizgi(S,{w:900,h:250,ad:'Bir doktora düşen kişi',yaz:x=>say(x)})+`<div class="dort">${k('Doktor, 2025',u.hekim,`2007’de ${say(o.hekim[0])}.`)}${k('Hemşire, 2025',u.hemsire,`2007’de ${say(o.hemsire[0])}.`)}${k('Hastane yatağı, 2025',u.yatak,`2007’de ${say(o.yatak[0])}.`)}${k('Hastane, 2025',u.hastane,`2007’de ${say(o.hastane[0])}.`)}</div>`}
// 17 yılda ne değişti: her il için iki nokta
function fark(){const y0=kip==='ybu'?2018:B,L=sirali(SON).reverse().map(x=>({...x,o:v(x.k,y0)})),en=Math.max(...L.flatMap(x=>[x.v,x.o||0]));
  $('#faAlt').textContent=`${K[kip].y?`10 bin kişiye düşen ${K[kip].a.toLocaleLowerCase('tr')}`:`${K[kip].bir[0].toLocaleUpperCase('tr')+K[kip].bir.slice(1)} düşen kişi`}. Boş halka ${y0}, dolu nokta ${SON}. Haritanın üstündeki düğmeler burayı da değiştirir.`;
  $('#fa').innerHTML=`<div class="fark">${L.map(x=>`<button type="button" data-v="${x.k}"><span>${H.il[x.k].n}</span><svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">${x.o?`<path d="M${6+x.o/en*288} 10H${6+x.v/en*288}" stroke="${renk(x.v)}" stroke-width="3" vector-effect="non-scaling-stroke"/>`:''}</svg>${x.o?`<i class="h" style="--p:${x.o/en}"></i>`:''}<i style="--p:${x.v/en};background:${renk(x.v)}"></i><b>${x.o?yz(x.o):'–'} → ${yz(x.v)}</b></button>`).join('')}</div>`;
  $$('#fa button').forEach(b=>b.onclick=()=>{ilAc(+b.dataset.v,1);yukari()})}
fark();
const tar=s=>{const[a,b,c]=s.split('-');return`${+c} ${['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'][b-1]} ${a}`};
$('#shAlt').textContent=`${D.sehir.length} şehir hastanesi. 18’i kamu-özel ortaklığıyla kuruldu: hastaneyi şirket yapıyor, devlet yıllarca kira ödüyor.`;
tablo($('#sh'),{sutun:[{b:'Hastane',v:s=>s.ad,y:s=>kacis(s.ad)},{b:'İl',v:s=>H.il[s.il].n},{b:'Açılış',v:s=>+s.acilis.replace(/-/g,''),y:s=>tar(s.acilis),sayi:1},{b:'Yatak',v:s=>s.yatak,y:s=>say(s.yatak)+(s.yatak_bakanlik&&s.yatak_bakanlik!==s.yatak?` ya da ${say(s.yatak_bakanlik)}`:''),sayi:1},{b:'Nasıl kuruldu?',v:s=>s.koi?'Kamu-özel ortaklığı':'Ortaklık listesinde yok'}],veri:()=>D.sehir,sira:3,yon:-1,ilk:12,tikla:s=>{ilAc(s.il,1);yukari()}});
$('#tAlt').textContent=`${SON}. İlk beş sütun bir sağlıkçıya düşen kişi, son ikisi 10 bin kişiye düşen yatak. İl adına basınca haritada açılır.`;
const st=q=>({b:K[q].a,v:k=>v(k,SON,q),y:k=>yz(v(k,SON,q),q),sayi:1});
tablo($('#t'),{sutun:[{b:'İl',v:k=>H.il[k].n},...Object.keys(K).map(st)],veri:()=>ILLER,sira:1,yon:-1,ilk:15,tikla:k=>{ilAc(+k,1);yukari()}});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>${k[2]?': '+kacis(k[2]):''}</li>`).join('')+'<li>Kabartma: Mapzen/AWS Terrain Tiles. İl sınırları: geoBoundaries (CC BY 4.0).</li>';
const h0=/il=(\d+)/.exec(location.hash);$('.yuk')?.remove();leg();ozet();if(h0&&H.il[h0[1]])ilAc(+h0[1],1);
window.NH={H,D,ilAc,kipSec,yil:y=>Z.kur(y)};
