// Nokta haritaları için ortak iskelet: süzgeç, arama, tıklanınca açılan bilgi kartı, il kartı, tablo, paylaşılabilir adres (#n=…, #il=…).
import{$,$$,harita,say,kacis,arama,tablo,notlar,secenek,kaynakBagi,dunya,icinde,rasgele,AZ}from'./harita.js';
// Aynı yere düşen, yeri yalnız il/ilçe düzeyinde bilinen noktaları ilin içinde birbirinden ayırır
export function yay(P,H,ara=30){
  const R=rasgele(7);for(const p of P)if(!p.kesin&&H.il[p.il]){p.x+=(R()-.5)*4;p.y+=(R()-.5)*4}
  const G={};for(const p of P)(G[p.il]||=[]).push(p);
  for(let t=0;t<90;t++)for(const k in G){const L=G[k],i=H.il[k];
    for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const p=L[a],q=L[b];let dx=q.x-p.x,dy=q.y-p.y;const d=Math.hypot(dx,dy)||.01;if(d>=ara)continue;const f=(ara-d)/d*.3;dx*=f;dy*=f;if(!p.kesin){p.x-=dx;p.y-=dy}if(!q.kesin){q.x+=dx;q.y+=dy}}
    if(i)for(const p of L)if(!p.kesin&&!icinde(i,p.x,p.y)){p.x+=(i.o[0]-p.x)*.12;p.y+=(i.o[1]-p.y)*.12}}
}
export const daire=(c,x,y,r,renk,kenar='#fff')=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=renk;c.fill();c.lineWidth=1.4;c.strokeStyle=kenar;c.stroke()};
export const kv=L=>{const D=L.filter(x=>x&&x[1]!=null&&x[1]!==''&&!(Array.isArray(x[1])&&!x[1].length));return D.length?`<dl class="kv">${D.map(([b,v])=>`<dt>${b}</dt><dd>${kacis(Array.isArray(v)?v.join(', '):v)}</dd>`).join('')}</dl>`:''};
export const yukari=()=>scrollTo({top:0,behavior:AZ?'auto':'smooth'});
/* o: {noktalar:[{id,ad,il,iller,la,lo,kesin,g,ara,alt,sag,alt2,u}], grup:{v:{a,c}}, boy(p), simge(c,x,y,r,p,secili), kart(p,S), ozet(L,S), ilKart(k,L,S),
   suz(p), harita:{…harita() seçenekleri; ilRengi üçüncü olarak il sayılarını alır}, yer, adet:'peynir', tablo, D:{notlar,kaynaklar}} */
export async function noktaHaritasi(o){
  let grup='',il=null,sec=null,G=[],SAY={};
  const P=o.noktalar.filter(p=>p.la!=null&&p.lo!=null).map((p,no)=>{const[x,y]=dunya(p.lo,p.la);return Object.assign(p,{no,x,y,x0:x,y0:y})}),ID=Object.fromEntries(P.map(p=>[p.id,p]));
  const boy=p=>o.boy?.(p)??7,illeri=p=>p.iller?.length?p.iller:[p.il];let H;
  const olc=()=>Math.max(.68,Math.min(1.8,.6+H.g.s*.28)),esik=o.adEsik||3.4;
  // yayılma ekran ölçeğinde kalır: yakınlaştıkça noktalar asıl yerlerine toplanır
  const yer=p=>{const f=Math.min(1,(.34/H.g.s)**.8);return[p.x0+(p.x-p.x0)*f,p.y0+(p.y-p.y0)*f]};
  const simge=o.simge||((c,x,y,r,p)=>daire(c,x,y,r,o.grup[p.g]?.c||'#888',o.kenar));
  H=await harita({el:$('#h'),pay:()=>{const z=$('.altlik .zaman');return innerWidth>860?{s:30,g:60,u:34,a:z?90:30}:{s:8,g:8,u:z?14:56,a:z?84:14}},ilceSinir:1.4,...o.harita,
    ilRengi:(i,H)=>o.harita?.ilRengi?.(i,H,SAY)||null,
    ciz(c,H,t){o.harita?.ciz?.(c,H,t);H.ekranKur();const k=olc();
      for(const p of G){if(p===sec)continue;const[X,Y]=H.ekran(...yer(p));if(X<-30||Y<-30||X>H.W+30||Y>H.Y+30)continue;c.globalAlpha=il&&!illeri(p).includes(il)?.35:1;simge(c,X,Y,boy(p)*k,p,false)}
      c.globalAlpha=1;if(sec){const[X,Y]=H.ekran(...yer(sec)),r=boy(sec)*k*1.25;simge(c,X,Y,r,sec,true);c.beginPath();c.arc(X,Y,r+4.5,0,7);c.lineWidth=2.6;c.strokeStyle=H.R.vurgu;c.stroke()}},
    enUst(c,H){const yakin=H.g.s>=esik;if(!yakin&&!sec)return;H.ekranKur();c.textAlign='left';c.textBaseline='middle';c.font='700 13px Overpass,sans-serif';const Q=[],k=olc();
      for(const p of[...(sec?[sec]:[]),...(yakin?G:[])]){const[X,Y]=H.ekran(...yer(p));if(X<0||Y<0||X>H.W||Y>H.Y)continue;const w=c.measureText(p.ad).width,a=boy(p)*k+7,q=[X+a-3,Y-9,X+a+w+3,Y+9];if(Q.some(e=>e[0]<q[2]&&e[2]>q[0]&&e[1]<q[3]&&e[3]>q[1]))continue;Q.push(q);c.lineWidth=4;c.strokeStyle=H.R.hale;c.lineJoin='round';c.strokeText(p.ad,X+a,Y+1);c.fillStyle=H.R.yazi;c.fillText(p.ad,X+a,Y+1)}},
    isabet(x,y,H){let e=null,u=1e9;for(const p of G){const k=yer(p),d=Math.hypot(k[0]-x,k[1]-y)*H.g.s,r=Math.max(13,boy(p)*olc()+4);if(d<r&&d<u){u=d;e=p}}return e?{p:e,no:'n'+e.no}:o.isabet?.(x,y,H)||null},
    ipucu:q=>q.p?`<b>${kacis(q.p.ad)}</b><span>${kacis(q.p.alt||H.il[q.p.il]?.n||'')}</span>`:o.ipucu?.(q,H,SAY)||(q.il?`<b>${H.il[q.il].n}</b>${SAY[q.il]?`${say(SAY[q.il])} ${o.adet}`:'Kayıt yok'}`:''),
    tikla:q=>{if(q?.p)ac(q.p);else if(q&&o.tikla?.(q,S))return;else if(q?.il)ilAc(q.il);else ozet()}});
  if(o.yay!==0)yay(P,H,o.yay||30);
  const adres=a=>history.replaceState(null,'',a||location.pathname+location.search);
  const hazirla=()=>{G=P.filter(p=>(!grup||p.g===grup)&&(!o.suz||o.suz(p)));G.sort((a,b)=>boy(b)-boy(a));SAY={};for(const p of G)for(const k of illeri(p))SAY[k]=(SAY[k]||0)+1;H.kirlet();o.hazir?.(G,SAY,H)};
  const satir=p=>`<li><button type="button" data-n="${kacis(p.id)}"><b>${kacis(p.ad)}</b><span>${kacis(p.sag??H.il[p.il]?.n??'')}</span>${p.alt2?`<small>${kacis(p.alt2)}</small>`:''}</button></li>`;
  const liste=(L,n=1e9)=>L.length?`<ul class="liste">${L.slice(0,n).map(satir).join('')}</ul>${L.length>n?`<button type="button" class="dugme hep">${say(L.length)} kaydın hepsini göster</button>`:''}`:'';
  const yaz=(h,L)=>{const A=$('#a');A.innerHTML=h;A.scrollTop=0;const b=()=>$$('[data-n]',A).forEach(e=>e.onclick=()=>ac(ID[e.dataset.n],1));b();
    const x=$('.kapa',A);if(x)x.onclick=()=>il&&sec?ilAc(il):ozet();
    $$('.cubuk button',A).forEach(e=>e.onclick=()=>{if(!o.cubuk?.(e.dataset.v,S)&&H.il[e.dataset.v])ilAc(+e.dataset.v)});
    const d=$('.hep',A);if(d)d.onclick=()=>{const u=d.previousElementSibling;u.innerHTML=L.map(satir).join('');d.hidden=true;b()};o.bagla?.(S)};
  const tepe=(ad,alt)=>`<div class="bas"><div><h2>${kacis(ad)}</h2>${alt?`<p class="alt1">${kacis(alt)}</p>`:''}</div><button class="kapa" aria-label="Kapat">×</button></div>`;
  function ozet(){il=sec=null;H.secili=null;hazirla();adres();yaz(o.ozet(G,S),G)}
  function ilAc(k,git){il=k;sec=null;H.secili=k;hazirla();adres('#il='+k);const L=G.filter(p=>illeri(p).includes(k));yaz(tepe(H.il[k].n)+(o.ilKart?.(k,L,S)||'')+(o.gizli?.()?'':L.length?`<h3>${say(L.length)} ${o.adet}</h3>`+liste(L):`<p>Bu ilde ${grup||o.suz?'seçime uyan ':''}kayıt yok.</p>`),L);if(git)H.ilGit(k)}
  function ac(p,git){if(!p)return;if(grup&&p.g!==grup){grup='';$$('#grup button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===''))}
    o.acarken?.(p);sec=p;if(il&&!illeri(p).includes(il))il=null;H.secili=null;hazirla();adres('#n='+encodeURIComponent(p.id));const g=o.grup[p.g];
    yaz(tepe(p.ad,p.alt)+(g?`<p class="tur"><i style="background:${g.c}"></i>${g.a}</p>`:'')+o.kart(p,S)+(p.kesin?'':'<p class="alt1" style="margin-top:12px;font-size:15px">Haritadaki yeri yaklaşıktır.</p>')+kaynakBagi(p.u));
    if(git){H.noktaGit(p.x0,p.y0,Math.max(3.6,H.g.s));if(git===2||innerWidth<861)yukari()}}
  const S={H,P,ID,ozet,ilAc,ac,liste,tepe,yaz,hazirla,get grup(){return grup},get G(){return G},get SAY(){return SAY},get il(){return il},get sec(){return sec}};
  const V=Object.entries(o.grup).filter(([v])=>P.some(p=>p.g===v));
  if($('#grup')){$('#grup').innerHTML=`<button type="button" data-v="" aria-pressed="true">Hepsi</button>`+V.map(([v,g])=>`<button type="button" data-v="${v}" aria-pressed="false"><i style="background:${g.c}"></i>${g.a}</button>`).join('');secenek($('#grup'),v=>{grup=v;ozet()})}
  arama($('#ara'),{yer:o.yer,ad:o.yer,liste:()=>[...P.map(p=>({a:p.ad,ek:p.ara||'',b:p.sag||H.il[p.il]?.n||'',v:{p}})),...(o.araEk?.()||[]).map(x=>({...x,v:{f:x.f}})),...H.iller.map(i=>({a:i.n,b:'il',v:{k:i.k}}))],sec:v=>v.f?v.f():v.p?ac(v.p,1):ilAc(v.k,1)});
  if(o.tablo&&$('#t'))tablo($('#t'),{...o.tablo(H),veri:()=>P,tikla:p=>ac(p,2)});
  if(o.D){$('#n').innerHTML=notlar(o.D.notlar);$('#k').innerHTML=o.D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>${k[2]?': '+kacis(k[2]):''}</li>`).join('')+'<li>Kabartma: Mapzen/AWS Terrain Tiles (Türkiye’de çoğunlukla EU-DEM; Avrupa Birliği’nin finanse ettiği Copernicus verisiyle üretilmiştir). İl ve ilçe sınırları: geoBoundaries (CC BY 4.0). Yerleşim noktaları: OpenStreetMap (ODbL), GeoNames (CC BY 4.0).</li>'}
  $('.yuk')?.remove();const m=/^#(n|il)=(.+)/.exec(location.hash);ozet();H.ilceYukle();window.NH=S;
  if(m){if(m[1]==='il'){if(H.il[m[2]])ilAc(+m[2],1)}else{const p=ID[decodeURIComponent(m[2])];if(p)ac(p,1)}}
  return S}
