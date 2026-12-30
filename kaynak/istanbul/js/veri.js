/* Veri yükleme ve göstergeler. Her gösterge kaynağını, güvenilirlik türünü ve yıllarını kendisi taşır. */
'use strict';
const D={};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loc=()=>({tr:'tr-TR',en:'en-GB',ku:'tr-TR'}[DIL]);
const nf=(v,d=0)=>v==null||!isFinite(v)?'—':v.toLocaleString(loc(),{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(v,d=1)=>v==null||!isFinite(v)?'—':DIL==='en'?nf(v,d)+'%':'%'+nf(v,d);
const kisa=v=>v==null?'—':v>=1e6?nf(v/1e6,2)+(DIL==='en'?'M':' mn'):v>=1e4?nf(v/1e3)+(DIL==='en'?'k':' b'):nf(v);
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const sum=a=>{let s=0;for(const v of a)s+=v||0;return s};
const isr=(v,d=0)=>v==null||!isFinite(v)?'—':(v>0?'+':v<0?'−':'')+pct(Math.abs(v),d);
const oran=(a,b)=>a==null||!b?null:100*a/b;

/* veri sürümü: yeni yayında tarayıcı eski dosyayı kullanmasın */
const SURUM='?v=1223b';
const getir=async(u,n=3)=>{for(let k=1;;k++){let r;try{r=await fetch(u+SURUM);if(r.ok)return r;throw new Error(u.split('/').pop()+' '+r.status)}catch(e){if(k>=n||r&&r.status>=400&&r.status<500)throw e;await new Promise(c=>setTimeout(c,600*k*k))}}};
async function yukle(ilerle){
  const F=['hex','mahalle','ilce','koken','anket','secim','nokta','adlar'];let al=0,n=0;
  await Promise.all(F.map(async f=>{
    const r=await getir('data/'+f+'.json');
    let t='';
    if(r.body&&r.body.getReader){const rd=r.body.getReader(),de=new TextDecoder();for(;;){const{done,value}=await rd.read();if(done)break;al+=value.length;t+=de.decode(value,{stream:true});ilerle(al,n,F.length)}t+=de.decode()}
    else t=await r.text();
    D[f]=JSON.parse(t);n++;ilerle(al,n,F.length);
  }));
  const h=D.hex;h.id=b64(h.id,Uint32Array);h.mah=b64(h.mah,Uint16Array);h.el=b64(h.el,Uint16Array);
  for(const k of['ilce','tur','pur','yapi','agac','oto','nehir'])h[k]=b64(h[k],Uint8Array);
  for(const k in h.y34)h.y34[k]=b64(h.y34[k],Uint8Array);
  hazirla();
}
const I0=2007;
/* sosyal yardım oranının paydası: yalnız yardım verisi olan mahallelerin nüfusu */
const yarP=(i,y)=>sum(D.mi[i].map(k=>D.mahalle.yardim[y]?.[k]==null?0:D.mahalle.nufus[k][yi(y)]||0));
function hazirla(){
  const il=D.ilce,m=D.mahalle;D.N=39;D.NM=m.ad.length;
  D.mi=Array.from({length:39},()=>[]);m.ilce.forEach((d,i)=>D.mi[d].push(i));
  // ilçe nüfusu yıllara göre
  D.pop=il.yc.map(y=>y.map(s=>sum(s[0])+sum(s[1])||null)); // 8 ilçe 2008'de kuruldu: 2007 boş
  D.popT=il.yil.map((_,y)=>sum(D.pop.map(p=>p[y])));
  // hex → mahalle listeleri
  D.hexM=Array.from({length:D.NM},()=>[]);D.hexI=Array.from({length:39},()=>[]);
  const h=D.hex;for(let i=0;i<h.n;i++){if(h.mah[i]<65535)D.hexM[h.mah[i]].push(i);if(h.ilce[i]<255)D.hexI[h.ilce[i]].push(i)}
  // seçim dizini
  D.S={};D.secim.secim.forEach(s=>D.S[s.id]=s);D.sl=D.secim.secim.map(s=>s.id);
  // mahalle göstergeleri ilçeye toplansın
  D.bina=m.bina.o.map((_,i)=>{const b=m.bina;return b.o[i]==null?null:b.e80[i]+b.o[i]+b.y[i]});
  D.iSum=a=>D.mi.map(L=>{let s=0,n=0;for(const i of L)if(a[i]!=null){s+=a[i];n++}return n?s:null});
  D.binaI=D.iSum(D.bina);
  D.ara=(q)=>{q=duz(q);if(q.length<2)return[];const r=[];il.ad.forEach((a,i)=>{const k=duz(a).indexOf(q);if(k>=0)r.push({t:'i',i,ad:a,alt:T('ilce').toLocaleLowerCase('tr'),s:k})});m.ad.forEach((a,i)=>{const k=duz(a).indexOf(q);if(k>=0)r.push({t:'m',i,ad:a,alt:il.ad[m.ilce[i]],s:k+1})});
    D.adlar.forEach((o,i)=>{if((o.x!=null)&&[o.yer,o.eski,o.el,o.hy,o.ku].some(z=>z&&duz(z).includes(q)))r.push({t:'a',i,ad:(o.eski||o.el||o.hy||o.ku)+' → '+o.yer,alt:T('eskiad'),s:3})});
    return r.sort((a,b)=>a.s-b.s||a.ad.length-b.ad.length).slice(0,14)};
}
const duz=s=>String(s).toLocaleLowerCase('tr').replace(/[çğıöşüâîûêx]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i',û:'u',ê:'e',x:'x'}[c]));

/* ---- türetilen ilçe serileri ---- */
const yi=y=>y-I0;
const yasPay=(i,y,a,b)=>{const s=D.ilce.yc[i][yi(y)];let t=0,p=0;for(let k=0;k<19;k++){const v=s[0][k]+s[1][k];t+=v;if(k>=a&&k<=b)p+=v}return oran(p,t)};
function medyan(i,y){if(!D.pop[i][yi(y)])return null;const s=D.ilce.yc[i][yi(y)],v=s[0].map((x,k)=>x+s[1][k]),t=sum(v);let c=0;for(let k=0;k<19;k++){if(c+v[k]>=t/2)return k*5+5*(t/2-c)/v[k];c+=v[k]}}
const egPay=(i,y,L)=>{const e=D.ilce.eg[i][y-2018],t=sum(e)-e[0];return oran(sum(L.map(k=>e[k])),t)};
const ilK=(i,y,p)=>D.koken.kayit[i][y-2007][p];
const kayT=(i,y)=>sum(D.koken.kayit[i][y-2007]);
const DOGU=['Diyarbakır','Mardin','Van','Hakkari','Şırnak','Siirt','Batman','Bitlis','Muş','Ağrı','Bingöl','Tunceli','Şanlıurfa'];
let _dg;const dogu=()=>_dg||(_dg=DOGU.map(a=>D.koken.iller.indexOf(a)));
/* ---- seçim yardımcıları: r=[seçmen,katılan,geçerli,...parti] ---- */
const sRow=(s,t,i)=>t==='m'?s.m[i]:t==='i'?s.d[i]:s._t||(s._t=s.d.reduce((a,r)=>r?a.map((v,k)=>v+r[k]):a,Array(s.p.length+3).fill(0)));
const sPay=(s,t,i,p)=>{const r=sRow(s,t,i),k=s.p.indexOf(p);return !r||k<0||!r[2]?null:100*r[3+k]/r[2]};
const sKat=(s,t,i)=>{const r=sRow(s,t,i);return r&&r[0]?100*r[1]/r[0]:null};
function sSira(s,t,i){const r=sRow(s,t,i);if(!r||!r[2])return null;return s.p.map((p,k)=>[p,100*r[3+k]/r[2],r[3+k]]).sort((a,b)=>b[1]-a[1])}
const sFark=(s,t,i)=>{const L=sSira(s,t,i);return L?L[0][1]-(L[1]?.[1]||0):null};
/* Aday ve partiyi, yalnızca açıkça adını koyduğumuz "blok" kıyasında eşliyoruz */
const BLOK={AKP:['AKP','ERD','EVET'],CHP:['CHP','KK','İNCE','İHS']};
const pAd=p=>PARTI[p]?.ad||p;
const PARTI={AKP:{ad:'AK Parti',r:'#e8952b'},CHP:{ad:'CHP',r:'#cf2f3f'},MHP:{ad:'MHP',r:'#7d2b4f'},'İYİ':{ad:'İYİ Parti',r:'#3f9fd0'},DEM:{ad:'HDP · Yeşil Sol · DEM çizgisi',k:'DEM çizgisi',r:'#8557b5'},YRP:{ad:'Yeniden Refah',r:'#2c9a72'},ZP:{ad:'Zafer Partisi',r:'#4c5f9b'},'TİP':{ad:'TİP',r:'#a3354b'},SP:{ad:'Saadet',r:'#c65f7f'},DSP:{ad:'DSP',r:'#6aa5b8'},BBP:{ad:'BBP',r:'#9a5a3a'},DP:{ad:'DP',r:'#b0893f'},VP:{ad:'Vatan Partisi',r:'#8a3b3b'},'HÜDAPAR':{ad:'HÜDA PAR',r:'#5f8a4a'},HAS:{ad:'HAS Parti',r:'#7c8f5c'},DEVA:{ad:'DEVA',r:'#4d9e9a'},GP:{ad:'Gelecek',r:'#5fa06c'},MP:{ad:'Memleket',r:'#50749a'},
 ERD:{ad:'Recep Tayyip Erdoğan',k:'Erdoğan',r:'#e8952b'},KK:{ad:'Kemal Kılıçdaroğlu',k:'Kılıçdaroğlu',r:'#cf2f3f'},'İNCE':{ad:'Muharrem İnce',k:'İnce',r:'#cf2f3f'},'AKŞ':{ad:'Meral Akşener',k:'Akşener',r:'#3f9fd0'},'DEMİRTAŞ':{ad:'Selahattin Demirtaş',k:'Demirtaş',r:'#8557b5'},KARA:{ad:'Temel Karamollaoğlu',k:'Karamollaoğlu',r:'#c65f7f'},'OĞAN':{ad:'Sinan Oğan',k:'Oğan',r:'#4c5f9b'},'İHS':{ad:'Ekmeleddin İhsanoğlu',k:'İhsanoğlu',r:'#b0504a'},EVET:{ad:'Evet',r:'#e8952b'},HAYIR:{ad:'Hayır',r:'#4a86a8'}};
const pK=p=>PARTI[p]?.k||PARTI[p]?.ad||p, pR=p=>PARTI[p]?.r||'#8c9794';

/* ---- renk ---- */
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const RAMP={
 su:['#e9f3ea','#a9d9cf','#55b3b0','#1f7f8c','#12496a'],mercan:['#fbeadb','#f6bf98','#e98263','#c4433f','#7a1b34'],mor:['#f1e8f2','#cfb3dc','#a27fc4','#7250a3','#432a70'],
 cini:['#eaf2f7','#aecfe6','#6aa2d1','#3470b3','#173f7d'],zey:['#f3f3d9','#cfdc97','#96b85a','#5a8c3a','#2b5a2b'],amber:['#fdf3d3','#f8d47c','#eba73a','#c46f1d','#7d3b14'],
 iki:['#8c2434','#d77a63','#efe9dd','#5fa9a6','#0f5a6b']};
Object.values(RAMP).forEach(r=>r.forEach((c,i)=>r[i]=hx(c)));
const ramp=(n,t)=>{const r=RAMP[n];t=Math.max(0,Math.min(.9999,t))*(r.length-1);const k=t|0;return mix(r[k],r[k+1],t-k)};
const css=c=>`rgb(${c.map(Math.round)})`;

/* ---- göstergeler ---- */
const K={tuik:['TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi','https://veriportali.tuik.gov.tr'],tuikd:['TÜİK, Hayati İstatistikler','https://veriportali.tuik.gov.tr'],
 ysk:['YSK Açık Veri Portalı, sandık sonuçları','https://acikveri.ysk.gov.tr'],vdym:['İBB, Veriye Dayalı Yönetim Modeli saha araştırması (50.390 hane, Kasım 2021–Mart 2022)','https://data.ibb.gov.tr'],
 ses:['İBB, Mahallem İstanbul 2016 SES skorları','https://data.ibb.gov.tr'],yar:['İBB, mahallelere göre sosyal yardım alan haneler','https://data.ibb.gov.tr'],dep:['İBB–Kandilli, 7,5 büyüklüğünde gece depremi senaryosu (2019)','https://data.ibb.gov.tr'],
 bina:['İBB, mahalle bazlı bina sayıları (2017)','https://data.ibb.gov.tr'],i34:['İBB İPA, 34 Dakika İstanbul','https://data.ibb.gov.tr'],su:['İSKİ, ilçe bazında su tüketimi (2015–2023)','https://data.ibb.gov.tr'],konut:['TÜİK konut satışları, İBB Açık Veri üzerinden','https://data.ibb.gov.tr'],hane:['TÜİK hanehalkı büyüklüğü, İBB Açık Veri üzerinden','https://data.ibb.gov.tr'],
 arazi:['ESA WorldCover 2021, Copernicus DEM, OpenStreetMap','https://www.openstreetmap.org/copyright'],envanter:['İBB, İstanbul Kültür Varlıkları Envanteri','https://data.ibb.gov.tr']};
const yr=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const M={};
const g=(id,o)=>{o.id=id;M[id]=o};
const P1=v=>pct(v,1),N0=v=>nf(v),N1=v=>nf(v,1);
function gostergeler(){
 const m=D.mahalle,il=D.ilce,A=D.anket,h=D.hex;
 g('arazi',{g:'arazi',r:null,tip:'resmi',k:K.arazi,ozel:1});
 g('yukselti',{g:'arazi',r:'amber',h:i=>h.el[i],f:v=>nf(v)+' m',tip:'resmi',k:K.arazi,i:i=>{const L=D.hexI[i];return sum(L.map(k=>h.el[k]))/L.length},m:i=>{const L=D.hexM[i];return L.length?sum(L.map(k=>h.el[k]))/L.length:null}});
 g('yapi',{g:'arazi',r:'mercan',h:i=>h.yapi[i]/2.55,f:P1,tip:'turetilmis',k:K.arazi,i:i=>{const L=D.hexI[i];return sum(L.map(k=>h.yapi[k]))/L.length/2.55},m:i=>{const L=D.hexM[i];return L.length?sum(L.map(k=>h.yapi[k]))/L.length/2.55:null}});
 g('agac',{g:'arazi',r:'zey',h:i=>h.agac[i]/2.55,f:P1,tip:'turetilmis',k:K.arazi,i:i=>{const L=D.hexI[i];return sum(L.map(k=>h.agac[k]))/L.length/2.55},m:i=>{const L=D.hexM[i];return L.length?sum(L.map(k=>h.agac[k]))/L.length/2.55:null}});
 g('yogunluk',{g:'nufus',r:'mercan',log:1,y:yr(2008,2025),m:(i,y)=>m.nufus[i][yi(y)]==null?null:m.nufus[i][yi(y)]/m.alan[i],i:(i,y)=>D.pop[i][yi(y)]?D.pop[i][yi(y)]/il.alan[i]:null,f:v=>nf(v)+T('kmk'),tip:'turetilmis',k:K.tuik});
 g('degisim',{g:'nufus',r:'iki',orta:0,y:yr(2009,2025),m:(i,y)=>{const a=m.nufus[i][yi(y)-1],b=m.nufus[i][yi(y)];return a>200&&b!=null&&Math.abs(b/a-1)<.5?100*(b/a-1):null},i:(i,y)=>100*(D.pop[i][yi(y)]/D.pop[i][yi(y)-1]-1),dom:[-6,6],f:v=>isr(v,1),tip:'turetilmis',k:K.tuik});
 g('degisimU',{g:'nufus',r:'iki',orta:0,y:yr(2009,2025),i:(i,y)=>100*(D.pop[i][yi(y)]/D.pop[i][1]-1),dom:[-60,60],f:v=>isr(v,0),tip:'turetilmis',k:K.tuik});
 g('medyan',{g:'nufus',r:'cini',y:yr(2008,2025),i:medyan,f:N1,tip:'turetilmis',k:K.tuik});
 g('yasli',{g:'nufus',r:'mor',y:yr(2008,2025),i:(i,y)=>yasPay(i,y,13,18),f:P1,tip:'turetilmis',k:K.tuik});
 g('cocuk',{g:'nufus',r:'amber',y:yr(2008,2025),i:(i,y)=>yasPay(i,y,0,2),f:P1,tip:'turetilmis',k:K.tuik});
 g('hane',{g:'nufus',r:'amber',y:yr(2008,2024),i:(i,y)=>il.hane[i][y-2008],f:v=>nf(v,2),tip:'resmi',k:K.hane});
 g('dogum',{g:'nufus',r:'zey',y:yr(2009,2025).filter(y=>il.dogum.some(a=>a[y-2009]!=null)),i:(i,y)=>il.dogum[i][y-2009]==null?null:1000*il.dogum[i][y-2009]/D.pop[i][yi(y)],f:v=>'‰'+nf(v,1),tip:'turetilmis',k:K.tuikd});
 g('istdogum',{g:'koken',r:'cini',y:yr(2014,2025),i:(i,y)=>{const a=D.koken.dogum[i][y-2014];return oran(a[D.koken.dogumYer.indexOf('İstanbul')],sum(a))},f:P1,tip:'turetilmis',k:K.tuik});
 g('memleket',{g:'koken',y:yr(2008,2025),kat:1,i:(i,y)=>{const a=D.koken.kayit[i][y-2007],s=D.koken.iller.indexOf('İstanbul');let b=-1;a.forEach((v,k)=>{if(k!==s&&(b<0||v>a[b]))b=k});return sum(a)?b:null},f:v=>v==null?'—':D.koken.iller[v],tip:'turetilmis',k:K.tuik});
 g('ilpay',{g:'koken',r:'su',y:yr(2008,2025),sec:'il',i:(i,y)=>oran(ilK(i,y,ST.il),kayT(i,y)),f:v=>pct(v,2),tip:'turetilmis',k:K.tuik});
 g('dogu13',{g:'koken',r:'mor',y:yr(2008,2025),i:(i,y)=>oran(sum(dogu().map(p=>ilK(i,y,p))),kayT(i,y)),f:P1,tip:'turetilmis',k:K.tuik});
 const an=(id,gr,r)=>g('a_'+id,{g:gr,r,i:i=>A.v[id].ilce[i][0],ga:i=>A.v[id].ilce[i],gaT:A.ist[id],f:P1,tip:'tahmin',k:K.vdym,ank:1,adTr:A.v[id].ad});
 an('ku','koken','mor');an('ar','koken','amber');
 g('uni',{g:'egitim',r:'cini',y:yr(2018,2025),i:(i,y)=>egPay(i,y,[1,6,7]),f:P1,tip:'turetilmis',k:K.tuik});
 g('okumaz',{g:'egitim',r:'mercan',y:yr(2018,2025),i:(i,y)=>egPay(i,y,[4]),f:v=>pct(v,2),tip:'turetilmis',k:K.tuik});
 g('ilkokul',{g:'egitim',r:'amber',y:yr(2018,2025),i:(i,y)=>egPay(i,y,[3,4,8]),f:P1,tip:'turetilmis',k:K.tuik});
 g('ses',{g:'ekonomi',r:'su',m:i=>m.ses[i],i:i=>{let s=0,n=0;for(const k of D.mi[i])if(m.ses[k]!=null&&m.nufus[k][9]){s+=m.ses[k]*m.nufus[k][9];n+=m.nufus[k][9]}return n?s/n:null},f:N1,tip:'resmi',k:K.ses});
 g('kira',{g:'ekonomi',r:'amber',i:i=>A.kira[i],ist:()=>A.kiraIst??null,f:v=>nf(v)+' TL',tip:'tahmin',k:K.vdym,ank:1});
 g('yardim',{g:'ekonomi',r:'mercan',y:Object.keys(m.yardim).map(Number),m:(i,y)=>{const a=m.yardim[y][i],n=m.nufus[i][yi(y)];return a==null||!(n>300)?null:1000*a/n},i:(i,y)=>1000*sum(D.mi[i].map(k=>m.yardim[y][k]))/yarP(i,y),f:v=>nf(v,1)+T('bk'),tip:'turetilmis',k:K.yar});
 g('konut',{g:'ekonomi',r:'su',y:il.konutYil,i:(i,y)=>{const v=il.konut[i][il.konutYil.indexOf(y)];return v==null?null:1000*v/D.pop[i][yi(y)]},f:v=>nf(v,1)+T('bk'),tip:'turetilmis',k:K.konut});
 an('ihtiyac','ekonomi','mercan');an('kiraci','ekonomi','amber');an('laptop','egitim','su');an('arac','ekonomi','su');an('komur','ekonomi','amber');
 const el=D.sl;
 g('kazanan',{g:'siyaset',s:el,parti:1,m:(i,s)=>sSira(D.S[s],'m',i),i:(i,s)=>sSira(D.S[s],'i',i),tip:'resmi',k:K.ysk});
 g('oy',{g:'siyaset',s:el,sec:'parti',m:(i,s)=>sPay(D.S[s],'m',i,ST.parti),i:(i,s)=>sPay(D.S[s],'i',i,ST.parti),f:P1,tip:'resmi',k:K.ysk,tek:()=>pR(ST.parti)});
 g('salinim',{g:'siyaset',s:el,sec:'salinim',r:'iki',orta:0,m:(i,s)=>salinim('m',i),i:(i,s)=>salinim('i',i),f:v=>(v>0?'+':'')+nf(v,1)+T('puan'),tip:'turetilmis',k:K.ysk});
 g('katilim',{g:'siyaset',s:el,r:'su',m:(i,s)=>sKat(D.S[s],'m',i),i:(i,s)=>sKat(D.S[s],'i',i),f:P1,tip:'resmi',k:K.ysk});
 g('fark',{g:'siyaset',s:el,r:'mor',ters:1,m:(i,s)=>sFark(D.S[s],'m',i),i:(i,s)=>sFark(D.S[s],'i',i),f:v=>nf(v,1)+T('puan'),tip:'turetilmis',k:K.ysk});
 const dp=m.dep,hb=i=>dp.cokagir[i]==null?null:dp.cokagir[i]+dp.agir[i],hI=D.iSum(m.kod.map((_,i)=>hb(i)));
 g('deprem',{g:'risk',r:'mercan',m:i=>D.bina[i]>50?Math.min(100,oran(hb(i),D.bina[i])):null,i:i=>oran(hI[i],D.binaI[i]),f:P1,tip:'tahmin',k:K.dep});
 const can=D.iSum(dp.can);g('can',{g:'risk',r:'mercan',m:i=>m.nufus[i][12]>500&&dp.can[i]!=null?1e4*dp.can[i]/m.nufus[i][12]:null,i:i=>1e4*can[i]/D.pop[i][12],f:v=>nf(v,1)+T('onbin'),tip:'tahmin',k:K.dep});
 const e8=D.iSum(m.bina.e80);g('eski',{g:'risk',r:'amber',m:i=>D.bina[i]>50?oran(m.bina.e80[i],D.bina[i]):null,i:i=>oran(e8[i],D.binaI[i]),f:P1,tip:'turetilmis',k:K.bina});
 g('i34',{g:'risk',r:'zey',sec:'i34',h:i=>{const v=h.y34[ST.i34][i];return v===255?null:v},i:i=>{let s=0,n=0;for(const k of D.hexI[i]){const v=h.y34[ST.i34][k];if(v<255){const w=1+h.yapi[k];s+=v*w;n+=w}}return n?s/n:null},f:N0,tip:'resmi',k:K.i34});
 g('su',{g:'risk',r:'cini',y:yr(2015,2023),i:(i,y)=>{const v=il.su.v[i][y-il.su.y0];return v==null?null:1000*v/D.pop[i][yi(y)]/365},f:v=>nf(v)+T('litre'),tip:'turetilmis',k:K.su});
 an('risk','risk','mercan');an('deprem','risk','amber');
 an('dis','yasam','mercan');an('gece','yasam','su');an('mutlu','yasam','zey');an('din','yasam','mor');an('siyaset','yasam','cini');an('gocmen','yasam','amber');an('ayr','yasam','mercan');an('eko','yasam','amber');an('ulasim','yasam','cini');an('stk','yasam','zey');
}
/* iki seçim arası puan farkı: a → b, aynı parti ya da adlandırılmış blok. İlçede oyu hiç olmayan parti o seçimde pusulada yok sayılır (boş kalır, 0 değil) */
const pusulada=(s,t,i,p)=>{if(t!=='t'&&!sPay(s,'i',t==='m'?D.mahalle.ilce[i]:i,p))return null;return sPay(s,t,i,p)};
function salinim(t,i){const a=D.S[ST.sa],b=D.S[ST.sb],q=s=>{if(ST.sp==='KATILIM')return sKat(s,t,i);if(BLOK[ST.sp]){const p=BLOK[ST.sp].find(x=>s.p.includes(x));return p?pusulada(s,t,i,p):null}return pusulada(s,t,i,ST.sp)};const x=q(a),y=q(b);return x==null||y==null?null:y-x}
/* seçili göstergenin geçerli zamanı */
const zaman=M_=>M_.s?ST.secim:M_.y?M_.y.reduce((a,b)=>Math.abs(b-ST.yil)<Math.abs(a-ST.yil)?b:a):null;
const deg=(id,t,i)=>{const o=M[id];if(t==='m'&&!o.m)return null;const f=t==='m'?o.m:o.i;return f?f(i,zaman(o)):null};
/* 0–1 ölçeği için alan: uçları %2'lik dilimle kırp */
function alan(o){if(o.dom)return o.dom;const v=[],z=zaman(o);if(o.h){for(let i=0;i<D.hex.n;i+=3)if(D.hex.mah[i]<65535)v.push(o.h(i))}else if(o.m)for(let i=0;i<D.NM;i++)v.push(o.m(i,z));else for(let i=0;i<39;i++)v.push(o.i(i,z));
 const s=v.filter(x=>x!=null&&isFinite(x)).sort((a,b)=>a-b);if(!s.length)return[0,1];const u=o.m||o.h?.03:0;let a=s[Math.floor(u*(s.length-1))],b=s[Math.ceil((1-u)*(s.length-1))];if(o.orta!=null){const w=Math.max(Math.abs(a),Math.abs(b))||1;return[-w,w]}if(b<=a)b=a+1;if(o.tek)a=0;return[a,b]}
const olcek=(o,d,v)=>{if(v==null)return null;let t=o.log?(Math.log(v+1)-Math.log(d[0]+1))/(Math.log(d[1]+1)-Math.log(d[0]+1)):(v-d[0])/(d[1]-d[0]);t=Math.max(0,Math.min(1,t));return o.ters?1-t:t};
const KATR=['#2f8f8a','#d9694f','#7a63b8','#e0a53a','#4c87c2','#7ba04a','#b34e7c','#5b6f8f','#c28a5a','#3fa877','#a4503e','#8c8f3b','#5fb0c9','#96699b','#d18b9c','#6e7f5e'];
const katMap={};const katRenk=v=>katMap[v]||(katMap[v]=KATR[Object.keys(katMap).length%KATR.length]);
function renk(o,d,v){if(v==null)return null;if(o.parti){const a=v[0],f=v[0][1]-(v[1]?.[1]||0);return mix([238,234,224],hx(pR(a[0])),.38+.62*Math.min(1,f/35))}if(o.kat)return hx(katRenk(v));const t=olcek(o,d,v);if(o.tek)return mix([242,238,228],hx(o.tek()),.06+.94*t);return ramp(o.r,t)}
const yaz=(o,v)=>v==null?T('veriyok'):o.parti?pK(v[0][0])+' '+pct(v[0][1]):o.f(v);
function pearson(P){const n=P.length,a=sum(P.map(p=>p[0]))/n,b=sum(P.map(p=>p[1]))/n;let x=0,y=0,z=0;P.forEach(p=>{x+=(p[0]-a)**2;y+=(p[1]-b)**2;z+=(p[0]-a)*(p[1]-b)});return{r:z/Math.sqrt(x*y),e:z/x,k:b-z/x*a}}
