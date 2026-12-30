import{$,al,say,cubuklar,kacis,zaman}from'../ortak/harita.js';
import{noktaHaritasi,kv}from'../ortak/nokta.js';
const D=await al('veri.json');let YIL=2026,Sx=null,Z;
const T={film:{a:'Türkiye filmi',c:'#ff3b30'},yabanci:{a:'Yabancı yapım',c:'#ffd23f'},dizi:{a:'Dizi',c:'#5cc8f5'}};
const TON=[[1,'#33302c'],[3,'#464039'],[8,'#5e554a'],[16,'#7b6f5f'],[40,'#9a8b76']];
const N=D.noktalar,KANIT={vikiveri:'Çekim yeri Vikiveri kaydına dayanıyor.',derleme:'Çekim yeri okur ya da haber derlemesine dayanıyor, zayıf bir kaynaktır.'};
// klaket: altta tahta, üstte açılmış kol
const klaket=(c,x,y,r,p,sec)=>{if(!sec&&Sx?.sec)c.globalAlpha*=.45;const k=T[p.g].c,w=r*1.15,h=r*.85;c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#141414';
  c.beginPath();c.rect(x-w,y-h*.35,w*2,h*1.45);c.stroke();c.fillStyle=k;c.fill();
  c.save();c.translate(x-w,y-h*.45);c.rotate(sec?-.5:-.24);c.beginPath();c.rect(0,-h*.55,w*2,h*.5);c.stroke();c.fillStyle='#f5f1ea';c.fill();if(r>5.5){c.fillStyle='#141414';for(const a of[.22,.68,1.14,1.6]){c.beginPath();c.moveTo(w*a,-h*.05);c.lineTo(w*(a+.2),-h*.05);c.lineTo(w*(a+.34),-h*.55);c.lineTo(w*(a+.14),-h*.55);c.fill()}}c.restore()};
const il=p=>p.iller?.length?p.iller:[p.il];
const say10=G=>{const o={};for(const p of G)if(p.yil){const k=Math.floor(p.yil/10)*10;o[k]=(o[k]||0)+1}return Object.entries(o).map(([k,v])=>({a:k+'’'+({1930:'lar',1940:'lar',1960:'lar',1990:'lar',1950:'ler',1970:'ler',1980:'ler',2000:'ler',2010:'lar',2020:'ler'}[k]),v}))};
const ozet=(G,S)=>{Sx=S;const B={};for(const p of G)for(const k of il(p))B[k]=(B[k]||0)+1;const L=Object.entries(B).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>({id:k,a:S.H?.il[k]?.n||'',v}));
  return`<p class="buyuk">${say(G.length)}</p><p>${YIL<2026?`${YIL} sonuna kadar çekilen, `:''}çekim yeri bir kaynakta yazan film ve dizi. ${Object.keys(B).length} ile yayılıyorlar.</p><h3>En çok film çekilen iller</h3>${cubuklar(L,{tik:true})}<h3>Yıllara göre</h3>${cubuklar(say10(G))}<h3>Ödül alanlardan bazıları</h3>${S.liste(G.filter(p=>p.odul&&/Altın Palmiye|Altın Ayı|Gümüş Ayı|Cannes|Berlin|Venedik|Locarno/.test(p.odul)).sort((a,b)=>b.yil-a.yil))}`};
const kart=(p,S)=>{Sx=S;const odul=(p.odul||'').split(';').map(x=>x.trim()).filter(Boolean);
  return`<p class="metin">${kacis(p.metin)}</p>${p.gecen?.f?`<p class="metin"><b>Hikâyenin geçtiği yer: ${kacis(p.gecen.ad)}.</b> Çekildiği yer başka.</p>`:''}<h3>${p.yerler.length>1?'Çekildiği yerler':'Çekildiği yer'}</h3><ul class="yerl">${p.yerler.map(y=>`<li>${kacis(y.ad)}${y.liste&&!p.kanit?'<small>Vikipedi kategorisinde böyle geçiyor, ayrıntı verilmemiş.</small>':''}</li>`).join('')}</ul>${p.kanit?`<p class="alt1" style="margin-top:10px">${KANIT[p.kanit]}</p>`:''}${kv([['Yönetmen',p.yon],['Yıl',p.yil?String(p.yil):'veri yok'],['Dil',p.dil?p.dil.join(', '):'Türkçe'],['Hikâyenin geçtiği yer',p.gecen&&!p.gecen.f?p.gecen.ad:null]])}${odul.length?`<h3>Ödüller</h3><ul class="odul">${odul.map(o=>`<li>${kacis(o)}</li>`).join('')}</ul>`:''}${p.not?`<p class="alt1" style="margin-top:12px">${kacis(p.not)}</p>`:''}`};
const S=await noktaHaritasi({D,noktalar:N,grup:T,simge:klaket,boy:p=>p.g==='film'?5.6:6.4,yay:17,adet:'film',yer:'Film, yönetmen ya da il ara',adEsik:3.6,ozet,kart,suz:p=>YIL>=2026||(p.yil&&p.yil<=YIL),
  acarken:p=>{if(!p.yil||p.yil>YIL){YIL=p.yil||2026;Z?.kur(YIL)}},
  ilKart:(k,L,S)=>{const d=N.filter(p=>p.gecen?.il===+k&&p.gecen.f);return d.length?`<h3>Burada geçiyor, başka yerde çekildi</h3>${S.liste(d)}`:''},
  harita:{ad:'Filmlerin çekildiği yerler haritası. Film seçmek için soldaki aramayı kullanabilirsiniz.',renk:{deniz:'#0c0c0c',komsu:'#191817',kara:'#242220',sinir:'#0c0c0ccc',ilce:'#0c0c0c40',kabartma:.35,yazi:'#f5f1ea',hale:'#141414e6',vurgu:'#ffffff'},
    ilRengi:(i,H,SAY)=>{const n=SAY[i.k]||0;let r=null;for(const[a,c]of TON)if(n>=a)r=c;return r},
    ciz(c,H){const s=Sx?.sec;if(!s||s.yerler.length<2)return;H.ekranKur();const a=H.ekran(s.x0,s.y0);c.strokeStyle='#ffffff';c.lineWidth=1.8;c.setLineDash([5,5]);
      for(const y of s.yerler.slice(1)){const q=H.ekran(...dn(y));c.beginPath();c.moveTo(...a);c.quadraticCurveTo((a[0]+q[0])/2,(a[1]+q[1])/2-Math.hypot(a[0]-q[0],a[1]-q[1])*.16,...q);c.stroke()}
      c.setLineDash([]);for(const y of s.yerler.slice(1)){const q=H.ekran(...dn(y));c.beginPath();c.arc(...q,5.5,0,7);c.fillStyle=T[s.g].c;c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke()}}},
  tablo:H=>({sutun:[{b:'Film',v:p=>p.ad,y:p=>kacis(p.ad)},{b:'Yıl',v:p=>p.yil??null,y:p=>p.yil??'veri yok',sayi:1},{b:'Yönetmen',v:p=>p.yon||'',y:p=>kacis(p.yon||'veri yok')},{b:'Çekildiği yer',v:p=>p.yerler[0].ad,y:p=>kacis(p.yerler.map(y=>y.ad).join('; '))},{b:'Dil',v:p=>(p.dil||['Türkçe']).join(', ')}],sira:1,yon:-1,ilk:25})});
function dn(y){return[(y.lo+180)/360*65536-37120,(1-Math.asinh(Math.tan(y.la*Math.PI/180))/Math.PI)/2*65536-24064]}
{const g=S.H.noktaGit;S.H.noktaGit=(x,y,s)=>{const L=S.sec?.yerler;if(!L||L.length<2)return g(x,y,Math.min(s,2.6));const q=L.map(dn),X=q.map(a=>a[0]),Y=q.map(a=>a[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
  g((x0+x1)/2,(y0+y1)/2,Math.max(.2,Math.min(2.6,(S.H.W||innerWidth)/((x1-x0)*1.35+40),(S.H.Y||500)/((y1-y0)*1.9+40))))}}
$('#leg').innerHTML='<span>İlde çekilen film</span>'+TON.map(([a,c],i)=>`<span><i class="kr" style="background:${c}"></i>${i===4?a+' ve üstü':a+'–'+(TON[i+1][0]-1)}</span>`).join('');
Z=zaman($('#z'),{bas:1932,son:2026,deger:YIL,hiz:260,isaret:[1932,1950,1970,1990,2010,2026],degis:v=>{YIL=v;const s=S.sec;if(s&&(!s.yil||s.yil>v))S.ozet();else if(!s&&!S.il)S.ozet();else S.hazirla()}});
const bagla=e=>{const b=e.target.closest('[data-n]');if(b)S.ac(S.ID[b.dataset.n],2)};
{const L=N.filter(p=>p.gecen?.f).sort((a,b)=>(a.yil||0)-(b.yil||0));$('#byAlt').textContent='Perdede gördüğünüz yer her zaman çekildiği yer değil. Kaynağın ikisini de açıkça yazdığı filmler:';
  $('#by').innerHTML=`<ul class="kiya">${L.map(p=>`<li><button type="button" data-n="${p.id}"><b>${kacis(p.gecen.ad)} diye ${kacis(p.yerler[0].ad)}</b><span>${kacis(p.ad)}, ${p.yil}</span></button></li>`).join('')}</ul>`;$('#by').onclick=bagla}
{const B={};for(const p of N)for(const k of il(p))B[k]=(B[k]||0)+1;const L=Object.entries(B).sort((a,b)=>b[1]-a[1]),bos=S.H.iller.filter(i=>!B[i.k]).map(i=>i.n);
  $('#ikAlt').textContent=`Setler İstanbul’dan çıkınca en çok Ege’ye gidiyor. ${bos.join(', ')} için çekim yerini yazan bir kaynak bulamadık.`;
  $('#ik').innerHTML=cubuklar(L.slice(0,24).map(([k,v])=>({id:k,a:S.H.il[k].n,v})),{tik:true}).replace('class="cubuk"','class="cubuk" style="columns:2 380px;column-gap:56px"');$('#ik').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.ilAc(+b.dataset.v,1);scrollTo({top:0,behavior:'smooth'})}}}
{const B={};for(const p of N)if(p.g!=='yabanci')for(const d of p.dil||[])if(d!=='Türkçe')(B[d]||=[]).push(p);const Y=['Kürtçe','Zazaca','Ermenice','Rumca','Hemşince','Gürcüce','Arapça'].filter(d=>B[d]);
  $('#dlAlt').textContent='Türkiye yapımları arasında kaynağın dilini ayrıca yazdığı filmler. Bir film birden çok dilde olabilir.';
  $('#dl').innerHTML=Y.map((d,i)=>`<div class="${i?'dilb':''}"><h3>${d}</h3>${S.liste(B[d].sort((a,b)=>a.yil-b.yil).map(p=>({...p,sag:p.yil,alt2:p.yon}))).replace('class="liste"','class="liste cok"')}</div>`).join('');$('#dl').onclick=bagla}
{const L=N.filter(p=>p.yerler.length>3).sort((a,b)=>b.yerler.length-a.yerler.length).slice(0,14);$('#yfAlt').textContent='Dört ya da daha çok yerde çekilenler. Birine basınca duraklar haritada çizgiyle bağlanır.';
  $('#yf').innerHTML=`<ul class="kiya">${L.map(p=>`<li><button type="button" data-n="${p.id}"><b>${kacis(p.ad)}, ${p.yerler.length} yer</b><span>${kacis(p.yerler.map(y=>y.ad.split(',')[0]).join(', '))}</span></button></li>`).join('')}</ul>`;$('#yf').onclick=bagla}
$('#tAlt').textContent=`${N.length} kayıt. Ada basınca haritada açılır.`;
