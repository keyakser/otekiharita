import{$,$$,al,say,yuz,kacis,cubuklar,cizgi,tablo,kisa,seritler}from'../ortak/harita.js';
import{ilHaritasi,nerede,yukari}from'./il.js';
const D=await al('veri.json'),Y=D.yil,SON=Y[Y.length-1],ix=y=>Y.indexOf(y);
const N=(k,y)=>D.n[k][ix(y)],bag=(k,S)=>S.kip==='koy'||S.kip==='zirve'?0:nerede(D,k,S.yil);
const TAH=y=>y>2000&&y<2007,yn=n=>n>=1e6?say(n/1e6,n>=1e7?1:2)+' milyon':n>=1e4?say(Math.round(n/1e3))+' bin':say(n);
// iki sayım arası yıllık ortalama değişim (%); sınırı değişen ilde yok. 2001 için 2000'in düzeltilmiş tahmini kullanılır
const onceki=y=>Y[ix(y)-1];
function deg(k,y,x=onceki(y)){if(!x)return null;const a=x===2000&&y>2000?D.t2000[k]:k==='TR'?D.tr[ix(x)]:N(k,x),b=k==='TR'?D.tr[ix(y)]:N(k,y);if(!a||!b)return null;if(k!=='TR')for(const s in D.sinir)if(+s>x&&+s<=y&&D.sinir[s].includes(+k))return null;return((b/a)**(1/(y-x))-1)*100}
const RN=['#f3f5dc','#cfdfa6','#93bf7f','#4f9670','#1d6a62','#0d3b4c'],BN=[2e5,5e5,1e6,2e6,5e6],LN=['200 binden az','200–500 bin','500 bin–1 milyon','1–2 milyon','2–5 milyon','5 milyondan çok'];
const RD=['#b8321a','#e0774a','#f3bd94','#d9e6c4','#7fbb93','#2c8574','#0b4a4c'],BD=[-2,-1,0,1,2,3.5],LD=['yılda %2’den çok azaldı','%1–2 azaldı','%1’e kadar azaldı','%1’e kadar arttı','%1–2 arttı','%2–3,5 arttı','%3,5’ten çok arttı'];
const RP=['#f3f5dc','#cfdfa6','#93bf7f','#4f9670','#1d6a62','#0d3b4c'],BP=[.5,1,1.5,2.5,5],LP=['%0,5’ten az','%0,5–1','%1–1,5','%1,5–2,5','%2,5–5','%5’ten çok'];
const RZ=['#b8321a','#e0774a','#f3bd94','#bcd3a0','#1d6a62'],LZ=['1970’ler ya da öncesi','1980’ler','1990–2000','2001–2024','2025: şimdi en kalabalık'],zi=y=>y<1980?0:y<1990?1:y<=2000?2:y<SON?3:4;
const RK=['#f3f5dc','#e8dfae','#d9bd72','#b98a3f','#7d5620'],BK=[10,20,35,50],LK=['%10’dan az','%10–20','%20–35','%35–50','%50’den çok'];
const kat=(v,B)=>{let i=0;while(i<B.length&&v>=B[i])i++;return i},BOS='#c3c7b4';
const pay=(k,y)=>N(k,y)?N(k,y)/D.tr[ix(y)]*100:null,kv=(k,y)=>D.koy[k]?.[y]??null;
const renk=(k,S)=>{if(S.kip==='zirve')return RZ[zi(D.zirve[k])];if(S.kip==='koy'){const v=kv(k,S.yil);return v==null?BOS:RK[kat(v,BK)]}const n=N(k,S.yil);if(!n)return k===31?'#c5e04a':BOS;if(S.kip==='nufus')return RN[kat(n,BN)];if(S.kip==='pay')return RP[kat(pay(k,S.yil),BP)];const d=deg(k,S.yil);return d==null?BOS:RD[kat(d,BD)]};
const dy=d=>d==null?'':(d>=.05?'+':d<=-.05?'−':'')+'%'+say(Math.abs(d),1),py=p=>yuz(p,p<1?2:1);
const deger=(k,S)=>S.kip==='zirve'?String(D.zirve[k]):S.kip==='koy'?(kv(k,S.yil)==null?'':yuz(kv(k,S.yil),0)):!N(k,S.yil)?'':S.kip==='nufus'?yn(N(k,S.yil)):S.kip==='pay'?py(pay(k,S.yil)):dy(deg(k,S.yil));
const adi=(k,S)=>S.kip==='zirve'||S.kip==='koy'?'':D.eski[S.yil]?.[k];
const il=(k,S)=>S.H.il[k].n;
// --- metin
const sira=(f,ter)=>Object.keys(D.n).map(Number).map(k=>({k,v:f(k)})).filter(x=>x.v!=null).sort((a,b)=>ter?a.v-b.v:b.v-a.v);
const cb=(L,S,yaz,c)=>cubuklar(L.map(x=>({id:'i'+x.k,a:adi(x.k,S)||il(x.k,S),v:Math.abs(x.v),c:c?.(x)})),{tik:true,yaz:(v)=>yaz(v)});
function ozet(S){const y=S.yil,T=D.tr[ix(y)];
  if(S.kip==='zirve'){const G=sira(k=>D.zirve[k]===SON?null:D.zirve[k],1),e=G.filter(x=>x.v<=2000);return`<p class="buyuk">${e.length} il</p><p>en kalabalık yılını 2000’de ya da daha önce yaşadı. ${81-G.length} ilin nüfusu ise ${SON}’te en yüksek düzeyinde.</p><h3>Zirvesi en eski olanlar</h3><ul class="liste">${e.map(x=>`<li><button type="button" data-v="i${x.k}"><b>${kacis(il(x.k,S))}</b><span>${x.v}</span><small>${say(x.v===2000?D.t2000[x.k]:N(x.k,x.v))} kişiydi, şimdi ${say(N(x.k,SON))}</small></button></li>`).join('')}</ul>`}
  if(S.kip==='koy'){const g=D.koy.TR[y],L=sira(k=>kv(k,y));return`<p class="buyuk">${yuz(g,1)}</p><p>${y>2012?`${y}’te kırda yaşayanların payı.`:`${y}’de belde ve köylerde yaşayanların payı.`}</p><h3>Köyde yaşayanların payı, 1927–2012</h3>${cizgi(D.kk,{ad:'Belde ve köylerde yaşayanlar',yaz:v=>yuz(v,0)})}<h3>Kır nüfusu en yüksek iller</h3>${cb(L.slice(0,12),S,v=>yuz(v,0))}<p class="kay">2013–2021 yok: büyükşehirlerde köyler mahalle sayılmaya başlandı, sayı karşılaştırılamaz oldu.</p>`}
  if(S.kip==='degisim'){const x=onceki(y);if(!x)return'<p>İlk sayım 1927’de yapıldı, öncesiyle karşılaştırılacak sayı yok. Yılı ilerletin.</p>';const g=deg('TR',y),A=sira(k=>deg(k,y)),e=A.filter(q=>q.v<0),ar=y-x>1?`${x} ile ${y} arasında`:`${y} yılında`;
    return`<p class="buyuk">${e.length?say(e.length)+' il':'Hiçbir il'}</p><p>${ar} nüfus kaybet${e.length?'ti':'medi'}. Türkiye’nin nüfusu yılda ortalama ${yuz(Math.abs(g),1)} ${g<0?'azaldı':'arttı'}.${y===2000?' 2000 sayımı fazla saydığı için gerçek artış bundan düşüktür.':''}</p><h3>En hızlı artanlar</h3>${cb(A.slice(0,8),S,v=>'+'+yuz(v,1),q=>RD[kat(q.v,BD)])}${e.length?`<h3>En hızlı azalanlar</h3>${cb(e.slice(-8).reverse(),S,v=>'−'+yuz(v,1),q=>RD[kat(q.v,BD)])}`:''}<p class="kay">Yıllık ortalama. Boş bırakılan illerin sınırı bu arada büyük ölçüde değişti.</p>`}
  const A=sira(k=>S.kip==='pay'?pay(k,y):N(k,y)),ist=pay(34,y),ilk=A.slice(0,12);
  return`<p class="buyuk">${say(T)}</p><p>${y}’${ek(y)} Türkiye’nin nüfusu${TAH(y)?' (TÜİK tahmini)':''}. ${y>1998?'':`${say(A.length)} il vardı, bugün 81. `} Her 100 kişiden ${say(ist,0)} kadarı İstanbul’da yaşı${y===SON?'yor':'yordu'}.</p>${cizgi(Y.map((q,i)=>[q,D.tr[i]]),{ad:'Türkiye nüfusu',yaz:yn})}<h3>En kalabalık iller</h3>${cb(ilk,S,v=>S.kip==='pay'?py(v):yn(v))}<h3>En az nüfuslular</h3>${cb(A.slice(-6).reverse(),S,v=>S.kip==='pay'?py(v):yn(v))}`}
const ek=y=>({0:'de',1:'de',2:'de',3:'te',4:'te',5:'te',6:'da',7:'de',8:'de',9:'da'})[y%10]==null?'de':y%100===0?'de':y%10===0?({10:'da',20:'de',30:'da',40:'ta',50:'de',60:'ta',70:'te',80:'de',90:'da'})[y%100]:({1:'de',2:'de',3:'te',4:'te',5:'te',6:'da',7:'de',8:'de',9:'da'})[y%10];
function kart(k,S){const y=S.kip==='zirve'?SON:S.yil,n=N(k,y),b=nerede(D,k,y),i=ix(y);let h='';
  if(!n){h+=k===31?`<p>${y}’${ek(y)} Hatay Türkiye’ye bağlı değildi. ${D.oldu[31]}’da il oldu.</p>`:`<p>${y}’${ek(y)} ${kacis(il(k,S))} il değildi, <b>${kacis(il(b,S))}</b> iline bağlıydı. ${D.oldu[k]}’${ek(D.oldu[k])} il oldu. O yılın sayısı ${kacis(il(b,S))} içindedir.</p>`}
  else{const s=sira(q=>N(q,y)).findIndex(x=>x.k===k)+1;h+=`<p class="buyuk">${say(n)}</p><p>${adi(k,S)?`${y}’${ek(y)} adı ${adi(k,S)}. `:''}${y}’${ek(y)} iller arasında ${s}. sırada, ülke nüfusunun ${py(pay(k,y))} kadarı burada${TAH(y)?' (TÜİK tahmini)':''}.</p>`;
    const d=deg(k,y),x=onceki(y);if(x)h+=d==null?`<p>${x} ile ${y} arasında ilin sınırı ${N(k,x)?'büyük ölçüde değişti':'yeniden çizildi'}, bu yüzden değişim hesaplanmadı.</p>`:`<p>${x>=2007||TAH(y)?'Bir önceki yıla':x+' yılına'} göre ${d<0?'azaldı':'arttı'}: yılda ${dy(d)}.</p>`}
  if(S.kip==='koy'){const v=kv(k,S.yil);h+=`<h3>Köyde yaşayanlar</h3><p>${S.yil}’${ek(S.yil)} nüfusun <b>${yuz(v,1)}</b> kadarı ${S.yil>2012?'kır sayılan yerlerde':'belde ve köylerde'} yaşıyordu.</p>`}
  const T=Y.map((q,j)=>[q,D.n[k][j]]),j=T.findIndex(q=>q[1]);h+=`<h3>1927’den bugüne</h3>${cizgi(T.slice(j),{ad:il(k,S)+' nüfusu',yaz:yn})}`;
  const z=D.zirve[k],zn=z===2000?D.t2000[k]:N(k,z),nn=N(k,SON);h+=z===SON?`<p>Bugünkü sınırlarıyla en kalabalık olduğu yıl ${SON}.</p>`:`<p>${D.bas[k]>1935?'Bugünkü sınırlarına yakın hâliyle en':'En'} kalabalık olduğu yıl <b>${z}</b>: ${say(zn)}. O günden bugüne ${yuz((1-nn/zn)*100,nn/zn>.99?1:0)} azaldı.</p>`;
  const Sı=Object.keys(D.sinir).filter(q=>D.sinir[q].includes(k));if(Sı.length){const c=Object.keys(D.bag).filter(q=>D.bag[q].some(r=>r[2]===k)&&D.oldu[q]).map(q=>`${il(q,S)} (${D.oldu[q]})`);if(c.length)h+=`<h3>Buradan ayrılan iller</h3><p>${c.join(', ')}. Çizgideki ani düşüşler bu yüzden.</p>`}
  if(D.disari[1927]&&k===28)h+=`<p>1927’de Şebinkarahisar ayrı bir ildi (${say(D.disari[1927][1])} kişi), 1933’te kaldırılıp Giresun’a bağlandı.</p>`;
  const g=y>2007&&deg(k,SON,2007);h+=`<h3>2007’den bu yana</h3><p>${say(N(k,2007))} kişiden ${say(nn)} kişiye: ${nn>=N(k,2007)?'arttı':'azaldı'}, ${yuz(Math.abs(nn/N(k,2007)-1)*100,1)}.</p>`;return h}
const ank=(R,L)=>R.map((c,i)=>`<span><i style="background:${c}"></i>${L[i]}</span>`).join('');
const S=await ilHaritasi({D,ad:'İl il nüfus haritası. İl seçmek için soldaki aramayı kullanabilirsiniz.',kip:'nufus',yil:SON,yillar:S=>S.kip==='zirve'?null:S.kip==='koy'?Object.keys(D.koy.TR).map(Number):Y,isaret:S=>S.kip==='koy'?[2007,2012,2022,2025]:[1927,1950,1970,1990,2007,2025],isaretDar:S=>S.kip==='koy'?[2007,2025]:[1927,1980,2025],hiz:700,bag,renk,adi,alt:deger,gizle:(k,S)=>!!bag(k,S)||(S.kip!=='zirve'&&S.kip!=='koy'&&!N(k,S.yil)),
  tema:{deniz:'#d7f25a',komsu:'#c5e04a',kara:'#eef0da',sinir:'#fdfff0',kabartma:.26,yazi:'#1d2600',hale:'#fdfff0e6',vurgu:'#1d2600'},
  altYazi:(k,S)=>S.kip==='zirve'?'':String(S.yil),ozet,kart,leg:S=>S.kip==='nufus'?ank(RN,LN):S.kip==='pay'?ank(RP,LP):S.kip==='degisim'?ank([...RD,BOS],[...LD,'sınırı değişti']):S.kip==='koy'?ank(RK,LK):ank(RZ,LZ),
  ipucu:(k,S)=>{const b=bag(k,S),v=deger(k,S);if(b)return`<b>${il(k,S)}</b>${S.yil}’${ek(S.yil)} il değildi, ${il(b,S)} iline bağlıydı`;if(!v)return`<b>${il(k,S)}</b>${S.kip==='degisim'?'Sınırı değişti, karşılaştırılamaz':'Bu yıl için veri yok'}`;return`<b>${kacis(adi(k,S)||il(k,S))}</b>${({nufus:()=>say(N(k,S.yil))+' kişi',pay:()=>'Ülke nüfusunun '+v+' kadarı',degisim:()=>`${onceki(S.yil)}–${S.yil}, yılda ${v}`,zirve:()=>'En kalabalık yılı '+v,koy:()=>'Köyde yaşayan '+v})[S.kip]()}`}});
// --- alt bölümler
const IK=Object.keys(D.n).map(Number),de=k=>(N(k,SON)/N(k,2007)-1)*100,ay=IK.slice().sort((a,b)=>de(b)-de(a)),yr=(L)=>cubuklar(L.map(k=>({id:'i'+k,a:S.H.il[k].n,v:Math.abs(de(k)),c:de(k)<0?'#b8321a':'#1d6a62'})),{tik:true,yaz:v=>yuz(v,v<1?1:0)});
$('#boAlt').textContent=`2007’den ${SON}’e. Bu yıllarda 81 ilin sınırı aynı kaldı, sayma yöntemi değişmedi. ${IK.filter(k=>de(k)<0).length} ilin nüfusu azaldı.`;
$('#bo').innerHTML=`<div class="iki2"><div><h3>En çok büyüyenler</h3>${yr(ay.slice(0,12))}</div><div><h3>En çok boşalanlar</h3>${yr(ay.slice(-12).reverse())}</div></div>`;
$$('#bo [data-v]').forEach(b=>b.onclick=()=>{S.ilAc(+b.dataset.v.slice(1),1);yukari()});
const ZL=IK.filter(k=>D.zirve[k]<=2000).sort((a,b)=>D.zirve[a]-D.zirve[b]||de(a)-de(b)),zn=k=>D.zirve[k]===2000?D.t2000[k]:N(k,D.zirve[k]);
$('#ziAlt').textContent=`${ZL.length} il en kalabalık yılını 2000’de ya da daha önce yaşadı. Şerit, ilin her sayımdaki nüfusunu gösterir; koyu olan zirve yılı.`;
{const YS=Y.filter(y=>y<=2000||y===2010||y===2020||y===2025);seritler($('#zi'),{bas:1927,son:SON,isaret:[1927,1950,1970,1990,2010,2025],tikla:k=>{S.ilAc(+k,1);yukari()},satir:ZL.map(k=>({id:k,a:S.H.il[k].n,s:`${D.zirve[k]}: ${say(zn(k))}, şimdi ${say(N(k,SON))}`,b:YS.filter(y=>N(k,y)&&y>=D.bas[k]).map(y=>({y0:Math.max(1927,y-1),y1:Math.min(SON,y+1),v:y===2000?D.t2000[k]:N(k,y),t:`${y}: ${say(y===2000?D.t2000[k]:N(k,y))}`,c:y===D.zirve[k]?'#b8321a':'#8fae52'}))}))})}
$('#tAlt').textContent='İl adına basınca haritada açılır. Boş hücre: o yıl il değildi. Sayılar her yılın kendi il sınırına göredir.';
const su=y=>({b:String(y),v:k=>N(k,y),y:k=>N(k,y)?say(N(k,y)):'–',sayi:1});
tablo($('#t'),{sutun:[{b:'İl',v:k=>S.H.il[k].n},su(1927),su(1950),su(1980),su(2000),su(2007),su(SON),{b:'2007’den beri',v:de,y:k=>dy(de(k)),sayi:1},{b:'En kalabalık yılı',v:k=>D.zirve[k],sayi:1}],veri:()=>IK,sira:6,yon:-1,ilk:15,tikla:k=>{S.ilAc(k,1);yukari()}});
S.basla();
