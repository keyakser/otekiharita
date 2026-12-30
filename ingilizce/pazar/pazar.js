// Pazar yeri: kasalar haritanın üstüne boşalır, taneler yetiştikleri ile hoplayıp yığılır. Veri: araclar/pazar.py -> veri.json
import*as T from'./three.module.min.js';
import{$,$$,al,say,yuz,kacis,arama,cubuklar,tablo,notlar,kisa,AZ}from'../ortak/harita.js';
import{geo,maddesi,renk,kap,dolgu,cuvalMi}from'./bicim.js';
import{dunyaKur,YOK,EVDE,YOLDA}from'./fizik.js';
const[D,ham]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url))]);
const U=D.urun,UI=Object.fromEntries(U.map(u=>[u.id,u])),AD=D.il,M=innerWidth<861,kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),kar=(a,b,u)=>a+(b-a)*u;
for(const u of U){u.ton=Object.fromEntries(u.il);u.sayi={};u.N=0;for(const[k,v]of u.il){const n=Math.round(v/u.tane);if(n){u.sayi[k]=n;u.N+=n}}u.T=u.il.reduce((a,x)=>a+x[1],0)}
const pay=(u,k)=>(u.ton[k]||0)/u.T*100,sirasi=(u,k)=>{const i=u.il.findIndex(x=>x[0]===+k);return i<0?null:i+1};
const tonYaz=t=>t>=9500?kisa(t)+' metric tons':t>=1?say(t,t%1?1:0)+(t===1?' metric ton':' metric tons'):say(t*1000)+' kg';
const py=p=>p>=99.5?yuz(100,0):p>=10?yuz(p,0):p>=.1?yuz(p,1):'under 0.1%';
// il -> sıraları
const IS={};for(const k in AD){const L=U.filter(u=>u.ton[k]).map(u=>({u,s:sirasi(u,k),p:pay(u,k)})).sort((a,b)=>b.p-a.p);IS[k]={bir:L.filter(x=>x.s===1),iki:L.filter(x=>x.s===2),hep:L}}

// ---------- harita biçimi: eni 10 birim
const F=ham.map(f=>{const h=f.r.map(r=>{let x=r[0]/8,y=r[1]/8;const L=[[x,y]];for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;L.push([x,y])}return L});return{k:f.k,n:f.n,o:f.o,h}});
const tum=F.flatMap(f=>f.h.flat()),mn=[0,1].map(i=>Math.min(...tum.map(p=>p[i]))),mx=[0,1].map(i=>Math.max(...tum.map(p=>p[i]))),OL=10/(mx[0]-mn[0]),mer=[0,1].map(i=>(mn[i]+mx[i])/2),cev=p=>[(p[0]-mer[0])*OL,(p[1]-mer[1])*OL],YB=(mx[1]-mn[1])*OL/2;
for(const f of F){f.o=cev(f.o);f.h=f.h.map(h=>h.map(cev))}
const H0=.0125,EN=Math.ceil(10.2/H0),BOY=Math.ceil((YB*2+.2)/H0),X0=-5.1,Z0=-YB-.1,IZ=new Uint8Array(EN*BOY);
for(const f of F){let a=1e9,b=-1e9;for(const h of f.h)for(const p of h){a=Math.min(a,p[1]);b=Math.max(b,p[1])}for(let j=Math.max(0,(a-Z0)/H0|0);j<=Math.min(BOY-1,(b-Z0)/H0|0);j++){const y=Z0+(j+.5)*H0,K=[];for(const h of f.h)for(let i=0,l=h.length-1;i<h.length;l=i++){const p=h[i],q=h[l];if(p[1]>y!==q[1]>y)K.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))}K.sort((p,q)=>p-q);for(let i=0;i+1<K.length;i+=2)for(let c=Math.ceil((K[i]-X0)/H0-.5);c<=(K[i+1]-X0)/H0-.5;c++)IZ[j*EN+c]=f.k}}
// her ilde iniş noktaları: ortasına yakın olandan uzağa; sınıra yapışık hücreler dışarıda
const EV={};{const ic={};for(let j=3;j<BOY-3;j++)for(let i=3;i<EN-3;i++){const k=IZ[j*EN+i];if(!k||(i+j)%2)continue;let t=true;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]])if(IZ[(j+b)*EN+i+a]!==k){t=false;break}if(t)(ic[k]||=[]).push([X0+(i+.5)*H0,Z0+(j+.5)*H0])}
 for(const f of F){const L=ic[f.k],[x,z]=f.o;L.sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z));EV[f.k]={x,z,nokta:Float32Array.from(L.slice(0,Math.max(40,L.length*.7|0)).flat())}}}
const W=dunyaKur({il:IZ,en:EN,boy:BOY,x0:X0,z0:Z0,h:H0,evler:EV});

// ---------- sahne
const el=$('#h'),cv=document.createElement('canvas'),us=document.createElement('canvas'),c2=us.getContext('2d');el.prepend(cv,us);cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Map of Turkey. To pour a crop, use the crates below; to choose a province, use the search box. The arrow keys tilt the map.');
let R=null;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}
if(R){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap}
const sahne=new T.Scene,kamera=new T.PerspectiveCamera(28,1,.1,80),tepsi=new T.Group;sahne.add(tepsi);let DPR=Math.min(devicePixelRatio||1,M?1.75:2),yav=0; // yavaş makinede çözünürlük kendiliğinden iner
const gunes=new T.DirectionalLight('#fff0d2',1.75);gunes.position.set(-2.2,9,-4.8);gunes.castShadow=true;gunes.shadow.mapSize.setScalar(M?2048:4096);Object.assign(gunes.shadow.camera,{left:-7.6,right:7.6,top:M?16:9.5,bottom:-5,near:.5,far:26});gunes.shadow.bias=-.0004;gunes.shadow.normalBias=.012;gunes.shadow.radius=2;sahne.add(gunes,gunes.target,new T.HemisphereLight('#fdf3e6','#efb878',1.95));
const zemin=new T.Mesh(new T.PlaneGeometry(60,40),new T.MeshStandardMaterial({color:'#ffc475',roughness:1}));zemin.rotation.x=-Math.PI/2;zemin.position.y=-.5;zemin.receiveShadow=true;sahne.add(zemin);
{// branda: yalnız gölgesi görünür
 const m=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}),g=[];for(let i=-14;i<14;i++){if(i%2)continue;const s=new T.Shape;s.moveTo(i*.8,-6);s.lineTo(i*.8+.8,-6);s.lineTo(i*.8+.8,0);s.absarc(i*.8+.4,0,.4,0,Math.PI);g.push(s)}
 const b=new T.Mesh(new T.ShapeGeometry(g,10),m);b.rotation.x=Math.PI/2;b.position.set(-1,3.6,-4.3);b.castShadow=true;sahne.add(b)}
const RKARA=new T.Color('#f8ebcc'),RKENAR=new T.Color('#d9a45c'),RSEC=new T.Color('#9fd08a');let aralik={},rkAt=null;
{const pos=[],nor=[],idx=[];for(const f of F){const b0=pos.length/3;
   const h=f.h.filter(h=>h.length>3).map(h=>h.filter((p,i)=>!i||Math.hypot(p[0]-h[i-1][0],p[1]-h[i-1][1])>1e-6));for(const k of h){const V=k.map(p=>new T.Vector2(p[0],p[1]));if(T.ShapeUtils.area(V)<0)V.reverse();const b=pos.length/3;for(const p of V){pos.push(p.x,0,p.y);nor.push(0,1,0)}for(const t of T.ShapeUtils.triangulateShape(V,[]))idx.push(b+t[0],b+t[2],b+t[1])}
   aralik[f.k]=[b0,pos.length/3]}
 const ust=pos.length/3;const g=new T.BufferGeometry;const col=new Float32Array(pos.length);for(let i=0;i<ust;i++)RKARA.toArray(col,i*3);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));rkAt=new T.BufferAttribute(col,3);g.setAttribute('color',rkAt);g.setIndex(idx);
 const y=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));y.receiveShadow=true;tepsi.add(y);
 // kenar: her ilin yan duvarı (içtekiler görünmez)
 const kp=[],kn=[],ki=[],cz=[];for(const f of F)for(const h of f.h){for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<1e-6)continue;cz.push(p[0],.004,p[1],q[0],.004,q[1]);const a=(p[0]+q[0])/2,b=(p[1]+q[1])/2,n1=W.ilNe(a+dz/l*.03,b-dx/l*.03),n2=W.ilNe(a-dz/l*.03,b+dx/l*.03);if(n1&&n2)continue;const o=n1?-1:1,s=kp.length/3;for(const[u,v]of[[p,0],[q,0],[p,-.34],[q,-.34]]){kp.push(u[0],v,u[1]);kn.push(dz/l*o,0,-dx/l*o)}ki.push(s,s+1,s+2,s+1,s+3,s+2)}}
 const kg=new T.BufferGeometry;kg.setAttribute('position',new T.Float32BufferAttribute(kp,3));kg.setAttribute('normal',new T.Float32BufferAttribute(kn,3));kg.setIndex(ki);const kd=new T.Mesh(kg,new T.MeshStandardMaterial({color:RKENAR,roughness:.9,side:T.DoubleSide}));kd.castShadow=true;kd.receiveShadow=true;tepsi.add(kd);
 // gölge veren alt yüz
 const ay=new T.Mesh(g,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));ay.position.y=-.03;ay.castShadow=true;tepsi.add(ay);
 const lg=new T.BufferGeometry;lg.setAttribute('position',new T.Float32BufferAttribute(cz,3));tepsi.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:'#c08a45',transparent:true,opacity:.75})))}
let sec=null;const secCiz=(()=>{const m=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({color:'#1f7a3d'}));tepsi.add(m);return m})();
function boya(k){sec=k;const a=rkAt.array;for(const i in aralik){const c=+i===k?RSEC:RKARA;for(let j=aralik[i][0];j<aralik[i][1];j++)c.toArray(a,j*3)}rkAt.needsUpdate=true;secCiz.visible=!!k;
 if(k){const f=F.find(f=>f.k===k),p=[],ix=[];for(const h of f.h)for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,w=.016,s=p.length/3;p.push(a[0]-dz/l*w,.007,a[1]+dx/l*w,a[0]+dz/l*w,.007,a[1]-dx/l*w,b[0]-dz/l*w,.007,b[1]+dx/l*w,b[0]+dz/l*w,.007,b[1]-dx/l*w);ix.push(s,s+1,s+2,s+1,s+3,s+2,s,s+2,s+1,s+1,s+2,s+3)}secCiz.geometry.dispose();const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);secCiz.geometry=g}S.kir=true}

// ---------- kamera
const S={W:0,Y:0,kir:true,gorun:true},kam={x:0,z:0,d:20,e:.96},hed={...kam};let kamSer=false;
const alt=()=>M?0:$('#tezgah').offsetHeight||110;
const kameraKur=()=>{kamera.position.set(kam.x,Math.sin(kam.e)*kam.d,kam.z+Math.cos(kam.e)*kam.d);kamera.lookAt(kam.x,0,kam.z);kamera.updateMatrixWorld()};
const V3=new T.Vector3,ekran=(x,y,z,yerel=true)=>{V3.set(x,y,z);if(yerel)V3.applyMatrix4(tepsi.matrixWorld);V3.project(kamera);return[(V3.x*.5+.5)*S.W,(.5-V3.y*.5)*S.Y]};
function sigan(){ // haritanın tamamı ile üstündeki yığınlar, tezgâhın üstünde kalan alana sığsın
 const y={...kam},E=M?1.16:.94,pay=M?[8,10,8,14]:[26,70,26,alt()+22];let x=0,z=0,d=20;const N=[[-5,0,-YB],[5,0,-YB],[-5,0,YB],[5,0,YB],[-4.6,.6,-YB*.8],[4.6,.6,-YB*.8]],sg=kamera.position.clone();
 for(let t=0;t<14;t++){Object.assign(kam,{x,z,d,e:E});kameraKur();const L=N.map(p=>ekran(...p,false)),a=Math.min(...L.map(p=>p[0])),b=Math.max(...L.map(p=>p[0])),u=Math.min(...L.map(p=>p[1])),v=Math.max(...L.map(p=>p[1])),w=S.W-pay[0]-pay[2],h=S.Y-pay[1]-pay[3],o=Math.max((b-a)/w,(v-u)/h);const br=2*Math.tan(14*Math.PI/180)*d/S.Y;x+=((a+b)/2-(pay[0]+w/2))*br;z+=((u+v)/2-(pay[1]+h/2))*br/Math.sin(E);d*=kar(1,o,.9)}
 Object.assign(kam,y);kamera.position.copy(sg);return{x,z,d,e:E}}
const git=(h,an)=>{Object.assign(hed,h);if(an||AZ)Object.assign(kam,hed);kamSer=true;S.kir=true};
const ilGit=(k,an)=>{const f=F.find(f=>f.k===k),s=sigan(),d=s.d*(M?.52:.6);git({x:kar(s.x,f.o[0],.85),z:f.o[1]+(s.z)*(d/s.d)+.15,d,e:.84},an)};
const yakin=(k,px=S.W/2,py=S.Y*.42)=>{const s=sigan(),d=kis(hed.d*k,2.4,s.d*1.12),a=yer(px,py);Object.assign(hed,{d});if(a&&k<1){hed.x=kar(hed.x,a[0],1-k);hed.z=kar(hed.z,a[1]+.0*d,1-k)}else if(k>1){const u=kis((d-s.d*.6)/(s.d*.4));hed.x=kar(hed.x,s.x,u);hed.z=kar(hed.z,s.z,u)}hed.e=kar(.7,s.e,kis((d/s.d-.2)/.8));kamSer=true;S.kir=true};
const isin=new T.Raycaster,duz=new T.Plane(new T.Vector3(0,1,0),0),yer=(px,py,h=0)=>{isin.setFromCamera(new T.Vector2(px/S.W*2-1,1-py/S.Y*2),kamera);duz.constant=-h;const p=isin.ray.intersectPlane(duz,new T.Vector3);return p&&[p.x,p.z]};
const boyut=net=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h||(w===S.W&&h===S.Y&&!net))return;S.W=w;S.Y=h;R?.setPixelRatio(DPR);R?.setSize(w,h,false);us.width=w*DPR;us.height=h*DPR;kamera.aspect=w/h;kamera.updateProjectionMatrix();if(!net){if(sec)ilGit(sec,1);else git(sigan(),1)}kameraKur();S.kir=true};

// ---------- ürünler, kasalar
const YR=[.05,.06,.08],P=[],KOVA=[];let yazili=new Uint8Array(12000),aktif=null,tepe={},silke=null,oto=null;
const tane=[M?8:10,M?5:7],G={},gm=id=>G[id]||={g:geo(id,...tane),m:maddesi(id)};
const kdol=[dolgu(0),dolgu(1)],ince={};
function kasaYap(u,iri){const c=cuvalMi(u.id,u.t)?1:0,g=new T.Group,k=new T.Mesh(kap(u.id,u.t),KM);k.castShadow=k.receiveShadow=true;const L=kdol[c],t=new T.InstancedMesh(iri?geo(u.id,18,12):gm(u.id).g,gm(u.id).m,L.length),m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,o=u.b===2?1.5:u.b?1.22:1;t.castShadow=t.receiveShadow=true;
 let a=7;const r=()=>(a=a*16807%2147483647)/2147483647;let n=0;L.forEach(([x,y,z,s],i)=>{if(o>1.3&&i%5>2)return;if(o>1.1&&o<1.3&&i%4===3)return;q.setFromEuler(e.set(r()*6,r()*6,r()*6));m.compose(V3.set(x*(o>1.3?.86:1),y+(o-1)*.12,z*(o>1.3?.8:1)),q,new T.Vector3(s*o,s*o,s*o));t.setMatrixAt(n++,m)});t.count=n;g.add(k,t);g.userData={t,tam:n};return g}
const KM=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide});
// kasaların küçük resimleri: aynı çizici, bir kez
const RSM={};const kucuk=(()=>{const s=new T.Scene,k=new T.PerspectiveCamera(26,104/92,.1,30),g=new T.DirectionalLight('#fff3dc',3);g.position.set(-3,6,3);g.castShadow=true;g.shadow.mapSize.setScalar(512);Object.assign(g.shadow.camera,{left:-2,right:2,top:2,bottom:-2});g.shadow.bias=-.002;g.shadow.normalBias=.02;s.add(g,new T.HemisphereLight('#fff8ec','#e8b070',1.9));k.position.set(0,2.9,4.6);k.lookAt(0,.1,0);const c=document.createElement('canvas');c.width=208;c.height=184;const x=c.getContext('2d');
 return u=>{if(RSM[u.id])return RSM[u.id];if(!R)return'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';const o=kasaYap(u,1);s.add(o);const w=S.W||800,h=S.Y||500;R.setPixelRatio(1);R.setSize(208,184,false);R.setClearColor(0,0);R.render(s,k);x.clearRect(0,0,208,184);x.drawImage(cv,0,0);R.setPixelRatio(DPR);R.setSize(w,h,false);s.remove(o);o.children[1].geometry.dispose();S.kir=true;return RSM[u.id]=c.toDataURL('image/webp',.86)}})();
const bul=id=>P.find(p=>p.u.id===id&&!p.git);
function urunKoy(u){ // taneleri ayır (henüz görünmezler)
 for(const p of P.filter(p=>!p.git)){if(W.n+u.N<9200)break;kaldir(p,1)}
 const a=W.n,L=[];for(const k in u.sayi)for(let i=0;i<u.sayi[k];i++)L.push(+k);for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
 const r=YR[u.b]*(u.id==='findik'?.86:1);for(const k of L)W.ekle(k,r*(.93+Math.random()*.12));yazili.fill(0,a);
 const g=gm(u.id),m=new T.InstancedMesh(g.g,g.m,L.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceMatrix.array.fill(0);tepsi.add(m);const p={u,a,n:L.length,mesh:m,k:1,dok:0};P.push(p);tezgahTaze();return p}
function sil(p){const i=P.indexOf(p);if(i<0)return;W.sil(p.a,p.a+p.n);P.splice(i,1);for(const q of P)if(q.a>p.a)q.a-=p.n;yazili.fill(0);tepsi.remove(p.mesh);p.mesh.dispose();S.kir=true}
function kaldir(p,hemen){if(aktif===p)aktif=null;for(const k of[...KOVA])if(k.p===p){sahne.remove(k.g);KOVA.splice(KOVA.indexOf(k),1)}if(hemen||AZ)sil(p);else p.git=1;tezgahTaze()}
const temizle=()=>{for(const p of[...P])kaldir(p,1);for(const k of[...KOVA])sahne.remove(k.g);KOVA.length=0;aktif=null;oto=null;tezgahTaze()};
// kasayı kaldırıp boşalt: x,z nereye; tut: kullanıcı hâlâ elinde tutuyor
function kovaAc(u,x,z,tut,hemen){let p=bul(u.id);if(p&&!tut){aktif=p;if(!AZ)W.hopla(p.a,p.a+p.n);S.kir=true;return null}
 if(p)sil(p);p=urunKoy(u);aktif=p;durum();if(AZ||hemen){for(let i=p.a;i<p.a+p.n;i++)W.yerlestir(i);p.dok=p.n;for(let i=0;i<1300;i++){W.adim(1/120);if(!W.uyanik)break}S.kir=true;return null}
 const g=kasaYap(u),o=M?.5:.42;g.scale.setScalar(o);g.position.set(x,tut?1.5:2.2,tut?z:z+2.4);sahne.add(g);const k={p,u,g,x,z,tut:!!tut,eg:0,t:0,bek:tut?.12:.35,cik:0};KOVA.push(k);S.kir=true;return k}
const ustune=u=>{const k=u.il[0][0],e=EV[k];return[kis(e.x,-4,4),kis(e.z,-1.4,1.2)]};
function dok(id,{ses}={}){const u=UI[id];if(!u)return;const[x,z]=ustune(u);return kovaAc(u,x,z)}
function kovaAdim(k,dt){const{g,p}=k;k.t+=dt;const s=1-Math.exp(-dt*(k.tut?26:7));g.position.x+=(k.x-g.position.x)*s;g.position.z+=(k.z-g.position.z)*s;g.position.y+=((k.cik?3.4:1.5)-g.position.y)*(1-Math.exp(-dt*(k.cik?3:7)));
 const bos=p.dok>=p.n,ist=k.t<k.bek?0:bos?.5:kar(.9,1.9,p.dok/p.n);k.eg+=(ist-k.eg)*(1-Math.exp(-dt*9));g.rotation.set(k.eg,0,Math.sin(k.t*21)*.05*(k.eg>.6&&!bos?1:0));
 if(k.eg>.62&&!bos){const o=g.scale.x,n=Math.min(p.n-p.dok,Math.max(1,Math.round(p.n/(k.u.N>900?1.7:1.35)*dt)));for(let i=0;i<n;i++){const j=p.a+p.dok++,c=Math.cos(k.eg),s=Math.sin(k.eg),l=.95*o,a=(Math.random()-.5)*2*o*.9;W.birak(j,g.position.x+a,g.position.y-l*s*.7+Math.random()*.1+.1,g.position.z+l*c+.15+Math.random()*.12,(Math.random()-.5)*.8,-.6-Math.random()*1.2,.25+Math.random()*.8)}
  g.userData.t.count=Math.ceil(g.userData.tam*(1-p.dok/p.n))}
 if(bos&&!k.tut){k.cik+=dt;if(k.cik>.18){g.scale.multiplyScalar(Math.exp(-dt*7));if(g.scale.x<.03){sahne.remove(g);KOVA.splice(KOVA.indexOf(k),1)}}}}

// ---------- eğme, silkeleme
const eg={x:0,z:0,hx:0,hz:0,vx:0,vz:0,tut:false};
function egAdim(dt){if(silke){silke.t+=dt;const t=silke.t;eg.hx=t<1.5?1.15:0;eg.hz=t<1.5?Math.sin(t*16)*.14:0;if(t>1.6&&!silke.bit){silke.bit=1;temizle();panel()}if(t>2.4)silke=null}
 const K=eg.tut||silke?120:70,C=eg.tut||silke?19:9;for(const a of['x','z']){eg['v'+a]+=((eg['h'+a]-eg[a])*K-eg['v'+a]*C)*dt;eg[a]+=eg['v'+a]*dt}
 const b=Math.hypot(eg.x,eg.z);if(b<.0008&&Math.hypot(eg.vx,eg.vz)<.002&&!eg.tut&&!silke){eg.x=eg.z=eg.vx=eg.vz=0}
 W.egX=eg.x;W.egZ=-eg.z;tepsi.rotation.set(eg.x,0,eg.z);tepsi.position.y=Math.max(0,Math.abs(Math.sin(eg.z))*5+Math.abs(Math.sin(eg.x))*2.6-.25);
 if(b>.4&&!W.serbest){W.serbest=true;W.dusen=0;W.uyandir()}else if(b>.05&&!W.serbest&&W.n&&!egUy){W.uyandir();egUy=1}
 if(b<.05)egUy=0;
 if(W.serbest&&b<.2&&!eg.tut&&!silke){W.serbest=false;let top=0;for(const p of P)top+=p.dok;if(W.dusen>top*.55){temizle();panel()}else for(const p of P)for(let i=p.a;i<p.a+p.dok;i++)W.eve(i)}
 return b>0||eg.tut||silke}
let egUy=0;

// ---------- çizim döngüsü
const mat=new Float32Array(16);function matris(p){const A=p.mesh.instanceMatrix.array,q=W.q;let d=false;for(let i=p.a,o=0;i<p.a+p.n;i++,o+=16){if(yazili[i]&&W.uyku[i])continue;d=true;const h=W.hal[i];if(h===YOK){A.fill(0,o,o+16);yazili[i]=1;continue}yazili[i]=W.uyku[i];const s=W.r[i]*1.12*p.k,x=q[i*4],y=q[i*4+1],z=q[i*4+2],w=q[i*4+3];
  A[o]=(1-2*(y*y+z*z))*s;A[o+1]=2*(x*y+w*z)*s;A[o+2]=2*(x*z-w*y)*s;A[o+4]=2*(x*y-w*z)*s;A[o+5]=(1-2*(x*x+z*z))*s;A[o+6]=2*(y*z+w*x)*s;A[o+8]=2*(x*z+w*y)*s;A[o+9]=2*(y*z-w*x)*s;A[o+10]=(1-2*(x*x+y*y))*s;A[o+12]=W.x[i];A[o+13]=W.y[i];A[o+14]=W.z[i];A[o+15]=1}if(d)p.mesh.instanceMatrix.needsUpdate=true}
let son=0,bir=0,kare=0;const OLC={ms:0,fiz:0};
function dongu(t){requestAnimationFrame(dongu);boyut();if(!S.W||!S.gorun){son=t;return}const dt=Math.min(.05,(t-son)/1000||.016);son=t;const b0=performance.now();
 let can=false;for(const k of[...KOVA]){kovaAdim(k,dt);can=true}if(egAdim(dt))can=true;
 for(const p of[...P])if(p.git){p.k-=dt*4;if(p.k<=0)sil(p);else yazili.fill(0,p.a,p.a+p.n);can=true}
 if(W.n&&(W.uyanik||KOVA.length||eg.x||eg.z||uyan())){bir+=dt;let k=0;const ad=W.uyanik>1800?1/80:1/120;while(bir>=ad&&k<4){W.adim(ad);bir-=ad;k++}if(bir>.03)bir=0;can=true}else bir=0;
 OLC.fiz=kar(OLC.fiz,performance.now()-b0,.1);
 if(kamSer){const s=1-Math.exp(-dt*6);let f=0;for(const a of['x','z','d','e']){kam[a]+=(hed[a]-kam[a])*s;f+=Math.abs(hed[a]-kam[a])}if(f<.002){Object.assign(kam,hed);kamSer=false}can=true}
 if(!can&&!S.kir)return;S.kir=false;yav=kar(yav,dt,.04);if(yav>.026&&DPR>1&&performance.now()>4000){DPR=Math.max(1,DPR*.8);yav=.016;boyut(1)}kameraKur();for(const p of P)matris(p);tepsi.updateMatrixWorld();if(kare++%8===0||!W.uyanik)tepeBul();if(R){R.setClearColor('#ffcf8a',1);R.render(sahne,kamera)}yazilar();OLC.ms=kar(OLC.ms,performance.now()-b0,.1)}
const uyan=()=>{for(let i=0;i<W.n;i++)if(W.hal[i]!==YOK&&!W.uyku[i])return true;return false};
function tepeBul(){tepe={};for(let i=0;i<W.n;i++)if(W.hal[i]===EVDE){const k=W.ev[i];if(!(tepe[k]>W.y[i]))tepe[k]=W.y[i]}}
const dokulen=()=>{const o={};if(aktif)for(let i=aktif.a;i<aktif.a+aktif.n;i++)if(W.hal[i]===EVDE)o[W.ev[i]]=(o[W.ev[i]]||0)+1;return o};
function yazilar(){c2.setTransform(DPR,0,0,DPR,0,0);c2.clearRect(0,0,S.W,S.Y);if(Math.hypot(eg.x,eg.z)>.3)return;const L=[],v=dokulen();c2.textAlign='center';c2.textBaseline='middle';c2.lineJoin='round';
 const SL=kart.t==='sepet'?SEPET[kart.v][1].split(' ').map(i=>UI[i]):null,yz={};if(SL)for(const u of SL)(yz[u.il[0][0]]||=[]).push(kucukAd(u));
 const L1=SL?Object.keys(yz).map(Number).filter(k=>tepe[k]):(aktif?aktif.u.il.filter(x=>v[x[0]]).slice(0,M?9:16).map(x=>x[0]):[]).sort((a,b)=>(b===sec)-(a===sec));if(sec&&!L1.includes(sec))L1.unshift(sec);
 for(const k of L1){const e=EV[k],[x,y0]=ekran(e.x,(tepe[k]||0)+.05,e.z-.02),y=y0-13,n=v[k],b=k===sec,s=M?13:15,ad=AD[k],f1=`800 ${s}px Overpass,sans-serif`;c2.font=f1;const a=SL&&yz[k]?' '+yz[k].join(', '):n?' '+say(n):'',w=c2.measureText(ad+a).width,q=[x-w/2-4,y-s*.7,x+w/2+4,y+s*.7];if(!b&&(q[0]<2||q[2]>S.W-2||q[1]<2||q[3]>S.Y-alt()+30||L.some(r=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1])))continue;L.push(q);c2.lineWidth=4.5;c2.strokeStyle='#fffaf0ee';c2.fillStyle='#2a1a08';c2.strokeText(ad+a,x,y);c2.fillText(ad,x-(w-c2.measureText(ad).width)/2,y);if(a){c2.fillStyle='#1f6a35';c2.fillText(a,x+(w-c2.measureText(a).width)/2,y)}}}

// ---------- el: haritayı eğ, ile bas, yakınlaş
const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;el.append(ip);
{const pt=new Map;let b0=null,kaydi=false,ara=0;const nr=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 window.MB?.dok(cv,()=>kam.d<sigan().d*.93||P.length>0);cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const p=nr(e);pt.set(e.pointerId,p);if(pt.size===1){b0=p;kaydi=false}else{eg.tut=false;eg.hx=eg.hz=0;kaydi=true}ip.hidden=true});
 cv.addEventListener('pointermove',e=>{const p=nr(e);if(!pt.has(e.pointerId)){if(e.pointerType==='touch')return;const a=performance.now();if(a-ara<40)return;ara=a;if(e.buttons){ip.hidden=true;return}const y=yer(...p),k=y&&W.ilNe(...y);cv.style.cursor=k?'pointer':'grab';if(k){const L=P.filter(q=>!q.git&&q.dok&&q.u.sayi[k]).slice(-5).reverse();ip.innerHTML=`<b>${AD[k]}</b>${L.map(q=>`${kacis(q.u.ad)}: ${say(q.u.sayi[k])} ${q.u.sayi[k]===1?'piece':'pieces'}`).join('<br>')||(D.one[k]?`Known for: ${kacis(UI[D.one[k]].ad)}`:'')}`;ip.hidden=false;ip.style.transform=`translate(${Math.min(S.W-ip.offsetWidth-8,p[0]+16)}px,${Math.min(S.Y-ip.offsetHeight-8,p[1]+18)}px)`}else ip.hidden=true;return}
  const o=pt.get(e.pointerId);pt.set(e.pointerId,p);if(pt.size===2){const d=[...pt].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-d[0],o[1]-d[1]),b=Math.hypot(p[0]-d[0],p[1]-d[1]);if(a>8&&b>8)yakin(kis(a/b,.8,1.25),(p[0]+d[0])/2,(p[1]+d[1])/2);const br=2*Math.tan(14*Math.PI/180)*kam.d/S.Y;hed.x-=(p[0]-o[0])/2*br;hed.z-=(p[1]-o[1])/2*br/Math.sin(kam.e);kam.x=hed.x;kam.z=hed.z;kamSer=true;return}
  if(Math.hypot(p[0]-b0[0],p[1]-b0[1])>6)kaydi=true;if(!kaydi)return;
  if(e.shiftKey||e.buttons===2){const br=2*Math.tan(14*Math.PI/180)*kam.d/S.Y;hed.x-=(p[0]-o[0])*br;hed.z-=(p[1]-o[1])*br/Math.sin(kam.e);kamSer=true;return}
  eg.tut=true;const h=M?230:330,l=1.15,x=(p[1]-b0[1])/h,z=-(p[0]-b0[0])/h,u=Math.hypot(x,z)||1,k=Math.min(u,l)/u;eg.hx=x*k;eg.hz=z*k;S.kir=true});
 const bit=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);if(eg.tut){eg.tut=false;eg.hx=eg.hz=0}if(!kaydi&&e.type==='pointerup'&&!pt.size){const y=yer(...nr(e)),k=y&&W.ilNe(...y);if(k)ilSec(k);else if(sec)ilSec(null)}};
 cv.addEventListener('pointerup',bit);cv.addEventListener('pointercancel',bit);cv.addEventListener('pointerleave',()=>ip.hidden=true);cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();yakin(Math.exp(kis(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0022)),...nr(e))},{passive:false});
 let tz=0;cv.addEventListener('keydown',e=>{const a={ArrowLeft:[0,.35],ArrowRight:[0,-.35],ArrowUp:[-.35,0],ArrowDown:[.35,0]}[e.key];if(a){[eg.hx,eg.hz]=a;eg.tut=true;S.kir=true;clearTimeout(tz);tz=setTimeout(()=>{eg.tut=false;eg.hx=eg.hz=0},500)}else if(e.key==='+'||e.key==='=')yakin(.75);else if(e.key==='-')yakin(1.33);else if(e.key==='0')git(sigan());else if(e.key==='Delete'||e.key==='Backspace')silkele();else return;e.preventDefault()})}
const zk=document.createElement('div');zk.className='yakin';zk.innerHTML='<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="All of Turkey" title="All of Turkey"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';el.append(zk);zk.children[0].onclick=()=>yakin(.68);zk.children[1].onclick=()=>yakin(1.47);zk.children[2].onclick=()=>git(sigan());
function silkele(){if(!P.length||silke)return;clearTimeout(sepetZ);for(const k of[...KOVA]){sahne.remove(k.g)}KOVA.length=0;$$('#sepet button').forEach(b=>b.setAttribute('aria-pressed',false));kart={t:sec?'il':'ozet'};if(AZ){temizle();panel();return}W.dusen=0;silke={t:0};S.kir=true}
$('#bosalt').onclick=silkele;

// ---------- tezgâh
const TEZ='findik cay kayisi zeytin karpuz uzum pamuk bugday portakal biber muz kirmizi-mercimek incir antep-fistigi elma domates limon misir nar cilek kiraz patates kuru-sogan seftali-nektarin mandalina patlican ceviz sarimsak havuc kestane lahana aycicegi-cerezlik kuru-fasulye nohut celtik-pirinc badem yag-gulu lavanta kivi armut'.split(' ');
const SEPET={kahvalti:['Breakfast','cay zeytin domates hiyar bugday'],cerez:['Nuts','findik antep-fistigi ceviz badem aycicegi-cerezlik'],meyve:['Fruit','karpuz uzum kayisi portakal muz'],corba:['Soup','kirmizi-mercimek kuru-sogan havuc kuru-kirmizi-biber limon']};
function tezgahTaze(){const D2=new Set(P.filter(p=>!p.git).map(p=>p.u.id));$$('#tezgah .kasa').forEach(b=>b.classList.toggle('dolu',D2.has(b.dataset.u)));$('#bosalt').hidden=!D2.size}
$('#tezgah').innerHTML=TEZ.map(id=>`<button type="button" class="kasa" data-u="${id}" aria-label="Empty the crate of ${kacis(UI[id].ad.toLowerCase())} onto the map"><img alt="" width="104" height="92"><b>${kacis(kisaAd(UI[id].ad))}</b></button>`).join('');
const kucukAd=u=>/^(Jerusalem|Cornelian)/.test(u.ad)?u.ad:kisaAd(u.ad).toLowerCase();
function kisaAd(s){return s.replace(/ \(.*/,'').replace(/^Peaches.*/,'Peaches')}
{let g=null,im=null,k=null,b0=null,atla=false;const tz=$('#tezgah');
 const goster=e=>{const r=cv.getBoundingClientRect(),y=tz.getBoundingClientRect().top+20,ic=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<y;if(ic&&!AZ){const p=yer(e.clientX-r.left,e.clientY-r.top,1.1);if(!p)return;if(!k){k=kovaAc(UI[g.dataset.u],p[0],p[1],true);if(k){k.g.position.set(p[0],1.5,p[1]);aktif=k.p;sepetZil();urunKart(g.dataset.u,1)}}if(k){k.x=kis(p[0],-5.6,5.6);k.z=kis(p[1],-3,3.4)}}
  if(im){im.hidden=!!k;im.style.transform=`translate(${e.clientX-60}px,${e.clientY-60}px)`}};
 tz.addEventListener('pointerdown',e=>{const b=e.target.closest('.kasa');if(!b||e.button)return;g=b;b0=[e.clientX,e.clientY];atla=false});
 addEventListener('pointermove',e=>{if(!g)return;if(!im&&Math.hypot(e.clientX-b0[0],e.clientY-b0[1])<7)return;if(!im){if(e.pointerType==='touch'&&Math.abs(e.clientX-b0[0])>Math.abs(e.clientY-b0[1])){g=null;return}im=document.createElement('img');im.id='surukle';im.alt='';im.src=kucuk(UI[g.dataset.u]);document.body.append(im);atla=true}goster(e)});
 const bit=e=>{if(!g)return;if(im){im.remove();im=null;if(k){k.tut=false}else if(e.type==='pointerup'){const r=cv.getBoundingClientRect(),y=tz.getBoundingClientRect().top;if(AZ&&e.clientY<y&&e.clientY>r.top)urunBas(g.dataset.u)}}k=null;g=null};addEventListener('pointerup',bit);addEventListener('pointercancel',bit);
 tz.addEventListener('dragstart',e=>e.preventDefault());tz.addEventListener('click',e=>{const b=e.target.closest('.kasa');if(b&&!atla)urunBas(b.dataset.u);atla=false});
 tz.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){tz.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
let sepetZ=0;const sepetZil=()=>{clearTimeout(sepetZ);$$('#sepet button').forEach(b=>b.setAttribute('aria-pressed',false))};
$('#sepet').addEventListener('click',e=>{const b=e.target.closest('button');if(b)sepetAc(b.dataset.v)});
function sepetAc(v){sepetZil();$(`#sepet [data-v=${v}]`).setAttribute('aria-pressed',true);const L=SEPET[v][1].split(' ');boya(null);git(sigan());for(const p of[...P])if(!L.includes(p.u.id))kaldir(p);kart={t:'sepet',v};panel();const at=i=>{if(i>=L.length)return;dok(L[i]);sepetZ=setTimeout(()=>at(i+1),AZ?0:620)};at(0);adres()}
function urunBas(id){sepetZil();oto=null;if(sec){boya(null)}git(sigan());dok(id);urunKart(id)}

// ---------- yan bölüm
let kart={t:'ozet'};
const adres=()=>{const L=P.filter(p=>!p.git).map(p=>p.u.id),q=kart.t==='il'?'il='+sec:kart.t==='sepet'?'sepet='+kart.v:kart.t==='urun'?'urun='+[...L.filter(x=>x!==kart.id),kart.id].join(','):'';history.replaceState(null,'',q?'#'+q:location.pathname+location.search)};
function urunKart(id,sessiz){kart={t:'urun',id};panel();adres();if(M&&!sessiz)el.scrollIntoView({behavior:AZ?'auto':'smooth',block:'nearest'})}
function ilSec(k,an){if(!k){boya(null);kart={t:'ozet'};panel();adres();git(sigan());return}k=+k;boya(k);sepetZil();kart={t:'il'};ilGit(k,an);const u=D.one[k];if(oto&&bul(oto)&&oto!==u){kaldir(bul(oto));oto=null}if(u){const v=bul(u);if(v)aktif=v;else{if(P.filter(p=>!p.git).length===0||!P.some(p=>!p.git&&p.u.sayi[k])||1)oto=u;dok(u)}}panel();adres();if(M&&!an)el.scrollIntoView({behavior:AZ?'auto':'smooth',block:'nearest'})}
const kapa='<button type="button" class="kapa" aria-label="Close">×</button>',cum=(n,s)=>n?s:'';
const sergi=(L,k)=>`<ul class="sergi">${L.map(x=>`<li><button type="button" data-u="${x.u.id}"><img alt="" src="${kucuk(x.u)}"><b>${kacis(kisaAd(x.u.ad))}</b><small>${py(x.p)}</small></button></li>`).join('')}</ul>`;
function panel(){const a=$('#a');let h='';
 if(kart.t==='il'){const k=sec,q=IS[k],b=q.bir.length,o=q.hep.slice().sort((x,y)=>x.s-y.s||y.p-x.p)[0];
  h=`<div class="bas"><h2>${AD[k]}</h2>${kapa}</div>`;
  h+=b?`<p class="buyuk">First in ${b} ${b===1?'crop':'crops'}</p><p>Grows more ${kacis(q.bir.slice(0,3).map(x=>kucukAd(x.u)).join(', '))}${b>3?` and ${b-3} other ${b===4?'crop':'crops'}`:''} than any other province. Percentages show its share of national production.</p>`:q.iki.length?`<p class="buyuk">Second in ${q.iki.length} ${q.iki.length===1?'crop':'crops'}</p><p>Ranks second in Turkey for: ${kacis(q.iki.map(x=>kucukAd(x.u)).join(', '))}.</p>`:o?`<p class="buyuk">Rank ${o.s}</p><p>Its best crop is ${kacis(kucukAd(o.u))}, with ${py(o.p)} of national production. It is not in the top two for any crop.</p>`:'<p>No recorded crops.</p>';
  const V=b?q.bir:[],Z=q.iki,E=!b&&!Z.length?q.hep.slice().sort((x,y)=>x.s-y.s||y.p-x.p).slice(0,6):[];
  h+=`<div class="tent" aria-hidden="true"></div>`+(V.length?sergi(V.slice(0,12)):'')+(E.length?sergi(E):'')+(V.length?'':Z.length?sergi(Z.slice(0,9)):'');
  if(V.length)h+=`<button type="button" class="dugme" id="hepdok">${V.length>1?`Pour the first ${Math.min(4,V.length)} crates onto the map`:'Pour onto the map'}</button>`;
  if(V.length>12)h+=`<p class="kay">Also first in: ${kacis(V.slice(12).map(x=>kucukAd(x.u)).join(', '))}.</p>`;
  if(V.length&&Z.length)h+=`<h3>Second in</h3><div class="tent" aria-hidden="true"></div>${sergi(Z.slice(0,9))}`;
  h+=`<h3>Biggest crops, metric tons</h3>${cubuklar(q.hep.slice().sort((x,y)=>y.u.ton[k]-x.u.ton[k]).slice(0,8).map(x=>({id:x.u.id,a:x.u.ad,v:x.u.ton[k],c:renk(x.u.id)})),{tik:true,yaz:v=>say(v,v<10&&v%1?1:0)})}<p class="kay">Yearly production, 2021–2025 average. For districts, see the <a href="../tarim/#il=${k}">crops map</a>.</p>`}
 else if(kart.t==='urun'){const u=UI[kart.id],[k]=u.il[0],p=pay(u,k);
  h=`<div class="bas"><h2>${kacis(u.ad)}</h2>${kapa}</div><p class="buyuk">${AD[k]} ${py(p)}</p><p>Turkey grows ${tonYaz(u.T)} a year, the largest share in ${AD[k]}.${u.il.length>1?` Second is ${AD[u.il[1][0]]}, ${py(pay(u,u.il[1][0]))}.`:''}</p><p class="uyari"><b>Each piece is ${tonYaz(u.tane)}.</b> There are ${say(u.N)} on the map. ${u.il.length-Object.keys(u.sayi).length?`${u.il.length-Object.keys(u.sayi).length} ${u.il.length-Object.keys(u.sayi).length===1?'province grows':'provinces grow'} less than half a piece and got none.`:''}</p><h3>Pieces per province</h3>${cubuklar(u.il.filter(x=>u.sayi[x[0]]).slice(0,12).map(([k])=>({id:'i'+k,a:AD[k],v:u.sayi[k],c:renk(u.id)})),{tik:true})}<h3>Top districts</h3>${cubuklar(u.ic.map(([a,k,v])=>({a:`${a==='Merkez'?AD[k]+' (central district)':a+', '+AD[k]}`,v,c:renk(u.id)})),{yaz:v=>tonYaz(v)})}${u.s25<u.T*.7?`<p class="kay">Production in 2025 was ${tonYaz(u.s25)}, far below the five-year average.</p>`:''}`}
 else if(kart.t==='sepet'){const L=SEPET[kart.v][1].split(' ').map(i=>UI[i]),B=[...new Set(L.map(u=>u.il[0][0]))];h=`<div class="bas"><h2>${SEPET[kart.v][0]}</h2>${kapa}</div><p class="buyuk">From ${B.length} ${B.length===1?'province':'provinces'}</p><p>The top growers of the ${L.length} crops in this basket: ${B.map(k=>AD[k]).join(', ')}.</p><h3>Which crate comes from where?</h3><ul class="liste">${L.map(u=>`<li><button type="button" data-u="${u.id}"><b>${kacis(u.ad)}</b><span>${AD[u.il[0][0]]} ${py(pay(u,u.il[0][0]))}</span><small>Each piece ${tonYaz(u.tane)}, ${say(u.N)} pieces in all</small></button></li>`).join('')}</ul>`}
 else{const T1=Object.keys(AD).map(k=>({id:'i'+k,a:AD[k],v:IS[k].bir.length})).sort((a,b)=>b.v-a.v||a.a.localeCompare(b.a,'tr'));h=`<h2>What grows where?</h2><p style="margin-top:8px">Each of ${say(U.length)} crops has a leading province. Grab a crate and see where the pieces go; click a province to set up its stall.</p><h3>Provinces that lead in the most crops</h3>${cubuklar(T1.slice(0,8),{tik:true,yaz:v=>v+(v===1?' crop':' crops')})}<h3>Almost entirely from one province</h3>${cubuklar(U.filter(u=>u.T>=5000).map(u=>({id:u.id,a:`${u.ad}, ${AD[u.il[0][0]]}`,v:pay(u,u.il[0][0]),c:renk(u.id)})).sort((a,b)=>b.v-a.v).slice(0,8),{tik:true,en:100,yaz:py})}<p class="kay">Crops with more than 5,000 metric tons a year.</p>`}
 a.innerHTML=h;a.scrollTop=0;const kp=$('.kapa',a);if(kp)kp.onclick=()=>{boya(null);kart={t:'ozet'};sepetZil();panel();adres();git(sigan())};$$('[data-u]',a).forEach(b=>b.onclick=()=>urunIlde(b.dataset.u));$$('.cubuk button',a).forEach(b=>b.onclick=()=>{const v=b.dataset.v;v[0]==='i'&&+v.slice(1)?ilSec(v.slice(1)):urunIlde(v)});const hd=$('#hepdok',a);if(hd)hd.onclick=()=>{let i=0;const L=IS[sec].bir.slice(0,4),f=()=>{if(i<L.length&&kart.t==='il'){dok(L[i++].u.id);sepetZ=setTimeout(f,AZ?0:600)}};oto=null;f()};durum()}
const urunIlde=id=>{if(kart.t==='il'){oto=null;dok(id);durum()}else urunBas(id)};
function durum(){const d=$('#dur');const u=aktif?.u;d.textContent=kart.t==='ozet'||!P.some(p=>!p.git)?'Grab a crate and empty it over the map':kart.t==='sepet'?`${SEPET[kart.v][0]} basket`:u?`${kisaAd(u.ad)}: each piece is ${tonYaz(u.tane)}`:''; d.hidden=!d.textContent}

// ---------- arama, tablolar, notlar
arama($('#ara'),{yer:'Type a province or crop',ad:'Search for a province or crop',liste:()=>[...Object.keys(AD).map(k=>({a:AD[k],b:IS[k].bir.length?`first in ${IS[k].bir.length}`:'province',v:'i'+k})).sort((a,b)=>a.a.localeCompare(b.a,'tr')),...U.map(u=>({a:u.ad,b:'most in '+AD[u.il[0][0]],v:'u'+u.id}))],sec:v=>v[0]==='i'?ilSec(v.slice(1)):urunBas(v.slice(1))});
const adlar=L=>L.map(x=>kacis(x.u.ad.replace(', ',' and '))).join(', ')||'–',yukari=()=>$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'});
tablo($('#t'),{sutun:[{b:'Province',v:k=>AD[k]},{b:'First in',v:k=>IS[k].bir.length,y:k=>say(IS[k].bir.length),sayi:true},{b:'Crops it leads in',v:k=>adlar(IS[k].bir),y:k=>adlar(IS[k].bir)},{b:'Crops it is second in',v:k=>adlar(IS[k].iki),y:k=>adlar(IS[k].iki)}],veri:()=>Object.keys(AD),sira:1,ilk:12,tikla:k=>{ilSec(k);yukari()}});
tablo($('#tu'),{sutun:[{b:'Crop',v:u=>u.ad,y:u=>kacis(u.ad)},{b:'Top province',v:u=>AD[u.il[0][0]]},{b:'Share',v:u=>pay(u,u.il[0][0]),y:u=>py(pay(u,u.il[0][0])),sayi:true},{b:'Turkey, metric tons',v:u=>u.T,y:u=>say(u.T),sayi:true},{b:'One piece',v:u=>u.tane,y:u=>tonYaz(u.tane),sayi:true}],veri:()=>U,sira:3,ilk:12,tikla:u=>{urunBas(u.id);yukari()}});
$('#n').innerHTML=notlar([{b:'How much is one piece?',m:'Each crop has its own weight per piece: one hazelnut is 500 metric tons, one watermelon 15,000. The number of pieces in a province is its yearly production divided by that weight, rounded. Provinces with less than half a piece get none.'},{b:'Can piles of different crops be compared?',m:'No. The weight per piece changes with the crop, so a pile of hazelnuts cannot be measured against a pile of watermelons. Compare piles of the same crop across provinces.'},{b:'Why a five-year average?',m:'Frost and drought hit fruit in 2025. To avoid being misled by a single year, figures are 2021–2025 averages. Where 2025 was very different, the crop’s text says so.'},{b:'Which crops are missing?',m:'Fodder crops, livestock, honey, fish and ornamental plants are not included. Saffron and capers were left out because less than 50 metric tons a year are grown. Varieties are combined: apples, oranges and grapes are one crop each; table and oil olives are counted together.'},{b:'Are the size and position of the pieces real?',m:'No. The counts are real; the shapes, sizes and positions within a province are drawn. The pieces show where a crop grows at province level only.'}]);

// ---------- açılış
new IntersectionObserver(e=>{S.gorun=e[0].isIntersecting;S.kir=true}).observe(el);
$('.yuk').remove();if(!R){const p=document.createElement('p');p.className='kutu';p.style.cssText='position:absolute;inset:80px 14px auto';p.textContent='Your browser cannot draw this map. All the figures are in the tables below.';el.append(p)}
boyut();const resimler=$$('#tezgah .kasa');let ri=0;const resimKoy=()=>{for(let j=0;j<4&&ri<resimler.length;j++,ri++)resimler[ri].firstChild.src=kucuk(UI[resimler[ri].dataset.u]);if(ri<resimler.length)setTimeout(resimKoy,16)};resimKoy();resimKoy();resimKoy();
const adrestenAc=()=>{const q=new URLSearchParams(location.hash.slice(1)),i=+q.get('il'),u=(q.get('urun')||'').split(',').filter(x=>UI[x]);if(AD[i])ilSec(i,1);else if(SEPET[q.get('sepet')])sepetAc(q.get('sepet'));else if(u.length){u.slice(0,8).forEach((x,j)=>setTimeout(()=>dok(x),AZ?0:j*500));setTimeout(()=>{urunKart(u.at(-1),1)},AZ?0:(Math.min(8,u.length)-1)*500+20)}else return false;return true};
panel();requestAnimationFrame(dongu);document.fonts?.ready.then(()=>S.kir=true);
if(!adrestenAc()){setTimeout(()=>{if(kart.t==='ozet'&&!P.length){dok('findik');panel()}},350)}
addEventListener('hashchange',()=>{if(!adrestenAc()&&!location.hash)ilSec(null)});
// deneme ve görsel için
window.HARITA={yenidenSigdir(){S.W=0;boyut()},ilSec,dok:id=>urunBas(id),sepet:sepetAc,silkele,W,P,OLC,S,kam,hed,eg,UI,IS,EV,R,yakin,anlik:id=>{temizle();kovaAc(UI[id],0,0,0,1)},
 yerinde(){const o={};for(const p of P){const q=o[p.u.id]={};for(let i=p.a;i<p.a+p.n;i++){const k=W.hal[i]===EVDE&&W.uyku[i]?W.ilNe(W.x[i],W.z[i]):-1;q[k]=(q[k]||0)+1}}return o},bitti:()=>!W.uyanik&&!KOVA.length};
