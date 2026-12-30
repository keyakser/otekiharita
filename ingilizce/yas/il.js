// İl boyama haritalarının iskeleti (nufus, yas, evlilik, bebek aynı dosyanın kopyasını kullanır): panel, yıl, görünüm, arama, etiket, adres.
import{$,$$,harita,kacis,arama,notlar,secenek,zaman}from'../ortak/harita.js';
import{yukari}from'../ortak/nokta.js';
export{yukari};
/* o: D veri, ad erişim adı, tema, kip ilk görünüm, yillar(S) yıl listesi, isaret ölçekte yazan yıllar, renk(k,S), alt(k,S) etiketin ikinci satırı, gizle(k,S) etiketi yazma,
   ipucu(k,S), ozet(S) html, kart(k,S) html, altYazi(k,S), leg(S), ek arama kayıtları, ekSec(v,S), bag(k,S) o yıl bağlı olduğu il */
export async function ilHaritasi(o){const D=o.D,S={kip:o.kip,yil:o.yil,il:null,ek:null};let Z=null;
  const renk=k=>o.renk(k,S);
  const H=S.H=await harita({el:$('#h'),ad:o.ad,pay:()=>innerWidth>860?{s:26,g:26,u:26,a:128}:{s:6,g:6,u:52,a:o.dipPay||112},ilceSinir:99,etiket:false,ilCok:4,renk:o.tema,
    ilRengi:i=>renk(o.bag?.(i.k,S)||i.k),
    ciz(c,H){if(!o.bag)return;for(const i of H.iller){const b=o.bag(i.k,S);if(!b)continue;c.save();const p=new Path2D(i.p);p.addPath(H.il[b].p);c.clip(p);c.strokeStyle=renk(b);c.lineWidth=2.2/H.g.s;c.stroke(i.p);c.restore()}},
    ipucu:q=>q.il?o.ipucu(q.il,S):'',tikla:q=>q?.il?ilAc(q.il):kapa(),enUst:etiketle});
  function etiketle(c,H){H.ekranKur();const s=H.g.s,L=[],dar=innerWidth<861,t=dar&&s<.5?10.5:dar?11.5:13;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const F=(o.yazitipi||'Overpass')+',Overpass,sans-serif';
    const dene=(x,y,a,b,t,zor,ters)=>{c.font=`800 ${t}px ${F}`;let w=a?c.measureText(a).width:0;if(b){c.font=`600 ${t}px ${F}`;w=Math.max(w,c.measureText(b).width)}const h=a&&b?t*1.14:t*.62,k=[x-w/2-3,y-h,x+w/2+3,y+h];if(k[2]<0||k[0]>H.W||k[3]<0||k[1]>H.Y||(!zor&&L.some(q=>q[0]<k[2]&&q[2]>k[0]&&q[1]<k[3]&&q[3]>k[1])))return false;L.push(k);c.lineWidth=3.6;c.strokeStyle=ters?'#fff6faee':H.R.hale;c.fillStyle=ters||H.R.yazi;
      const ya=(f,yy,kal)=>{c.font=`${kal} ${t}px ${F}`;c.strokeText(f,x,yy);c.fillText(f,x,yy)};if(a)ya(a,b?y-t*.55:y,800);if(b)ya(b,a?y+t*.6:y,600);return true};
    const G=k=>(H.il[k].kutu[2]-H.il[k].kutu[0]),T=H.iller.filter(i=>!o.gizle?.(i.k,S)).sort((a,b)=>(b.k===S.il)-(a.k===S.il)||(o.sira?o.sira(b.k,S)-o.sira(a.k,S):G(b.k)-G(a.k)));
    for(const i of T){const e=H.ekran(...i.o),a=o.alt?.(i.k,S)||'',n=o.adi?.(i.k,S)||i.n,m=i.k===S.il,r=o.ters?.(i.k,S);if(o.once==='alt'){dene(e[0],e[1],s>(dar?.62:.8)||m?n:'',a,t,m,r)||dene(e[0],e[1],'',a,t,m,r);continue}dene(e[0],e[1],n,a,t,m,r)||dene(e[0],e[1],n,'',t,m,r)}}
  const adres=a=>history.replaceState(null,'',a||location.pathname+location.search);S.adres=adres;
  const yaz=S.yaz=(h,kal)=>{const A=$('#a'),y=A.scrollTop;A.innerHTML=h;A.scrollTop=kal?y:0;const x=$('.kapa',A);if(x)x.onclick=kapa;$$('[data-v]',A).forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v[0]==='i')ilAc(+v.slice(1),1);else o.ekSec?.(v,S)});
    $$('.hep',A).forEach(d=>d.onclick=()=>{d.previousElementSibling.classList.remove('kis');d.remove()});o.yazildi?.(A,S)};
  S.tepe=(a,b)=>`<div class="bas"><div><h2>${kacis(a)}</h2>${b?`<p class="alt1">${kacis(b)}</p>`:''}</div><button class="kapa" aria-label="Close">×</button></div>`;
  function ilAc(k,git,kal){if(!H.il[k])return;S.il=k;H.secili=k;H.kirlet();adres((S.ek!=null&&o.ekAdres?o.ekAdres(S)+'&':'#')+'il='+k);yaz(S.tepe(H.il[k].n,o.altYazi?.(k,S))+o.kart(k,S),kal);if(git)H.ilGit(k)}
  function ozet(kal){S.il=null;H.secili=null;H.kirlet();adres(S.ek!=null&&o.ekAdres?o.ekAdres(S):'');yaz(o.ozet(S),kal)}
  function kapa(){if(S.il)ozet();else if(S.ek!=null&&o.ekKapat)o.ekKapat(S);H.basa()}
  const tazele=S.tazele=kal=>{if($('#leg'))$('#leg').innerHTML=o.leg(S);H.kirlet();S.il?ilAc(S.il,0,kal):ozet(kal)};
  const yilKur=()=>{const Y=o.yillar(S),kok=$('#z');if(!kok)return;kok.hidden=!Y||Y.length<2;if(kok.hidden){Z?.dur();return}if(!Y.includes(S.yil))S.yil=Y[Y.length-1];const son=Y.length-1;Z?.dur();
    Z=S.Z=zaman(kok,{bas:0,son,deger:Y.indexOf(S.yil),hiz:o.hiz||650,yaz:i=>Y[i],isaret:(innerWidth<861&&o.isaretDar||o.isaret)(S).filter(y=>Y.includes(y)).map(y=>Y.indexOf(y)),degis:i=>{S.yil=Y[i];tazele(true)}})};S.yilKur=yilKur;
  S.yilSec=y=>{S.yil=y;yilKur();tazele(true)};
  S.kipSec=k=>{S.kip=k;$$('#kip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));yilKur();tazele(true)};
  if($('#kip'))secenek($('#kip'),S.kipSec);
  arama($('#ara'),{yer:o.yer||'Search provinces',ad:o.yer||'Search provinces',liste:()=>[...H.iller.map(i=>({a:i.n,b:'province',v:'i'+i.k})),...(o.arama?.()||[])],sec:v=>v[0]==='i'?ilAc(+v.slice(1),1):o.ekSec?.(v,S)});
  $('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}" target="_blank" rel="noopener">${kacis(k[0])}</a>${k[2]?': '+kacis(k[2]):''}</li>`).join('')+'<li>Relief: Mapzen/AWS Terrain Tiles. Province boundaries: geoBoundaries (CC BY 4.0).</li>';
  S.ilAc=ilAc;S.ozet=ozet;S.kapa=kapa;
  S.basla=()=>{const h=location.hash;yilKur();$('.yuk')?.remove();S.il=null;if($('#leg'))$('#leg').innerHTML=o.leg(S);yaz(o.ozet(S));o.adresten?.(h,S);const m=/il=(\d+)/.exec(h);if(m&&H.il[m[1]])ilAc(+m[1],1)};
  window.NH=S;return S}
export const nerede=(D,k,y)=>{for(const[a,b,p]of D.bag[k]||[])if(a<=y&&y<=b)return p};
