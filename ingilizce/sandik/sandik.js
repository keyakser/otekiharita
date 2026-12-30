// Sandığı salla: saydam sandıktan dökülen bilyeler (her biri bir milletvekili) illerdeki yuvalarına girer; kural değişince yer değiştirir.
// Hesap (D'Hondt, baraj, ittifak, çevre barajı, kontenjan) araclar/sandik.py ile birebir aynıdır; veri: veri.json
import*as T from'./three.module.min.js';
import{$,$$,al,say,yuz,kacis,arama,tablo,notlar,secenek,siraIl,rasgele,AZ}from'../ortak/harita.js';
const[V,ham]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url))]);
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),kar=(a,b,u)=>a+(b-a)*u,yum=u=>u*u*(3-2*u);
const el=$('#h'),a=$('#a');

// ---------- iller (kalabalık haritasındaki birim: ülke eni yaklaşık 1)
const W0=3486.125,CX=2063.3125,CY=976.3125,cev=(x,y)=>[(x-CX)/W0,(CY-y)/W0];
const IL=ham.map(f=>{const h=f.r.map(r=>{let x=r[0]/8,y=r[1]/8;const L=[cev(x,y)];for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;L.push(cev(x,y))}return L}),X=h.flat();return{k:f.k,n:f.n,o:cev(...f.o),h,kutu:[Math.min(...X.map(p=>p[0])),Math.min(...X.map(p=>p[1])),Math.max(...X.map(p=>p[0])),Math.max(...X.map(p=>p[1]))]}}).sort(siraIl),il=Object.fromEntries(IL.map(i=>[i.k,i]));
const ilBul=(x,y)=>{for(const f of IL){const[a,b,c,d]=f.kutu;if(x<a||x>c||y<b||y>d)continue;let v=false;for(const r of f.h)for(let i=0,j=r.length-1;i<r.length;j=i++){const p=r[i],q=r[j];if(p[1]>y!==q[1]>y&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])v=!v}if(v)return f}return null};

// ---------- hesap
function dhondt(L,n){const q=[];for(const o of L)if(o.v>0)for(let d=1;d<=(o.tek?1:n);d++)q.push([o.v/d,o.v,o.s,o]);q.sort((x,y)=>y[0]-x[0]||y[1]-x[1]||x[2]-y[2]);const R=new Map;for(const k of q.slice(0,n))R.set(k[3],(R.get(k[3])||0)+1);return R}
function hesap(Y,{baraj,itt='yok',liste='il',ek=true}){
 const N=Y.p.length,U=Array(N).fill(0);for(const c of Y.c)c[3].forEach((v,i)=>U[i]+=v);const G=U.reduce((x,y)=>x+y,0),gr=Array(N).fill(-1);
 if(itt!=='yok')Y.g.forEach((g,i)=>g.slice(1).forEach(p=>gr[p]=i));const gt=Y.g.map((_,i)=>U.reduce((t,v,p)=>t+(gr[p]===i?v:0),0));
 let gec=U.map((v,p)=>p!==Y.b&&(gr[p]>=0?gt[gr[p]]:v)*100>baraj*G);if(!gec.some(x=>x))gec=U.map((_,p)=>p!==Y.b);
 const ver=(oy,n,b,cb)=>{let L=[];oy.forEach((v,p)=>{if(gec[p])L.push({v,s:p,p})});b.forEach((v,i)=>L.push({v,s:2000+i,p:Y.b,tek:1}));if(cb){const M=L.filter(o=>o.v>=cb);if(M.length)L=M}
  const w=Array(N).fill(0);if(itt==='2018'){const g=new Map,Q=[];for(const o of L){const i=o.tek?-1:gr[o.p];if(i<0)Q.push({v:o.v,s:o.s,tek:o.tek,ic:[o]});else{if(!g.has(i)){const z={v:0,s:1000+i,ic:[]};g.set(i,z);Q.push(z)}const z=g.get(i);z.v+=o.v;z.ic.push(o)}}for(const[z,m]of dhondt(Q,n))for(const[o,k]of dhondt(z.ic,m))w[o.p]+=k}
  else for(const[o,k]of dhondt(L,n))w[o.p]+=k;return w};
 const top=Y.c.reduce((t,c)=>t+c[2],0);if(liste==='ulke')return{S:ver(U,top,[],0),C:null,gec,U,G};
 const S=Array(N).fill(0),C=Y.c.map(([,,n,oy,b,kon])=>{let cb=0,m=n,w0=-1;if(ek&&Y.ek){const g=oy.reduce((x,y)=>x+y,0);cb=Y.y==='1983'?g/n:Y.y==='1987'?g/(n===6?5:n):g*(n<5?.25:.2);if(kon){let e=-1;oy.forEach((v,p)=>{if(gec[p]&&(e<0||v>oy[e]))e=p});w0=e;m=n-1}}const w=ver(oy,m,b,cb);if(w0>=0)w[w0]++;w.forEach((k,p)=>S[p]+=k);return w});
 return{S,C,gec,U,G}}

// ---------- durum
const YL=V.s,yil=Object.fromEntries(YL.map(y=>[y.y,y]));let Y=yil['2023'],kur={baraj:7,itt:'2023',liste:'il',ek:true},sec=null,R,R0,G0,bitti=false;
const asil=y=>({baraj:y.baraj,itt:y.itt,liste:'il',ek:true}),asilMi=()=>kur.baraj===Y.baraj&&kur.itt===Y.itt&&kur.liste==='il'&&(kur.ek||!Y.ek);
const topv=y=>y.c.reduce((t,c)=>t+c[2],0),hesapla=()=>{R=hesap(Y,kur);R0=hesap(Y,asil(Y));G0=hesap(Y,{...kur,baraj:0})};hesapla();
const evi=k=>{if(Y.c.some(c=>c[0]===k))return k;const y=Y.yok[k];return y?+(Array.isArray(y)?y[0]:y):null};
const kaydet=()=>{const q=[];if(sec)q.push('il='+sec);if(Y.y!=='2023')q.push('y='+Y.y);if(kur.baraj!==Y.baraj)q.push('b='+kur.baraj);if(kur.itt!==Y.itt)q.push('itt='+kur.itt);if(kur.liste!=='il')q.push('l=ulke');if(Y.ek&&!kur.ek)q.push('ek=0');history.replaceState(null,'',q.length?'#'+q.join('&'):location.pathname+location.search)};

// ---------- sahne
const r=.0056,ARA=.0125,HZ=.052,gl=(()=>{try{return new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return null}})();
const cv=gl?gl.domElement:document.createElement('canvas');el.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Map of Turkey with a clear ballot box above it and a half-circle parliament below. The space bar shakes the box and the arrow keys move the map. Use the search box to pick a province.');
const sah=new T.Scene,kam=new T.PerspectiveCamera(24,1,.05,20);sah.background=new T.Color('#e9dfc5');if(gl){gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.NoToneMapping}
const ISIK=new T.Vector3(-.42,.5,.95).normalize(),S={W:0,H:0,kir:true},bak={x:0,y:0,o:1},BK0={x:0,y:-.045,o:1};let uc=null;
let EG=.74;// kameranın dikeyden sapması
const KR=[.94,.5,-.5,.5,-.5];
function uzak(){const as=S.W/S.H,dar=S.W<700;EG=dar?.46:.74;const en=dar?1.03:1.12,ust=dar?14:52,alt=dar?40:78,boy=(dar?1.12:.875)/(1-(ust+alt)/S.H),t=Math.tan(12*Math.PI/180);S.kay=(ust-alt)/2/S.H;return Math.max(en/(2*t*as),boy/(2*t))}
function kamKur(){const d=uzak()/bak.o,k=S.kay*2*Math.tan(12*Math.PI/180)*d;kam.aspect=S.W/S.H;kam.up.set(0,1,0);const bx=bak.x,by=bak.y+k/Math.cos(EG)*(1);kam.position.set(bx,by-Math.sin(EG)*d,Math.cos(EG)*d);kam.lookAt(bx,by,0);kam.updateProjectionMatrix();kam.updateMatrixWorld()}
const v3=new T.Vector3,izd=(x,y,z)=>{v3.set(x,y,z).project(kam);return[(v3.x+1)/2*S.W,(1-v3.y)/2*S.H]},isin=new T.Raycaster,fare=new T.Vector2,duz=(px,py,n,k)=>{fare.set(px/S.W*2-1,1-py/S.H*2);isin.setFromCamera(fare,kam);const p=new T.Vector3;return isin.ray.intersectPlane(new T.Plane(n,k),p)?p:null},yere=(px,py)=>duz(px,py,new T.Vector3(0,0,1),0);

// harita dokusu: kâğıt kesme ülke, il çizgileri, seçili il
const dk=document.createElement('canvas'),DW=innerWidth<700?2048:4096;dk.width=DW;dk.height=DW/2;const dx=dk.getContext('2d'),DM=DW/1.2,dok=new T.CanvasTexture(dk);dok.colorSpace=T.SRGBColorSpace;dok.anisotropy=8;
const yolu=f=>{for(const h of f.h){h.forEach((p,i)=>dx[i?'lineTo':'moveTo'](DW/2+p[0]*DM,DW/4-p[1]*DM));dx.closePath()}};
function haritaCiz(){const o=DW/4096;dx.fillStyle='#e9dfc5';dx.fillRect(0,0,DW,DW/2);dx.save();dx.shadowColor='#6b572a88';dx.shadowBlur=34*o;dx.shadowOffsetX=10*o;dx.shadowOffsetY=20*o;dx.fillStyle='#fbf6e8';dx.beginPath();IL.forEach(yolu);dx.fill();dx.restore();dx.lineJoin='round';dx.fillStyle='#fbf6e8';dx.strokeStyle='#fbf6e8';dx.lineWidth=3*o;dx.beginPath();IL.forEach(yolu);dx.fill();dx.stroke();
 const e=sec&&evi(sec);if(e){dx.fillStyle='#f0d9a0';dx.beginPath();yolu(il[sec]);dx.fill()}
 dx.strokeStyle='#cbbd98';dx.lineWidth=3*o;dx.beginPath();IL.forEach(yolu);dx.stroke();if(sec){dx.strokeStyle='#37414a';dx.lineWidth=8*o;dx.beginPath();yolu(il[sec]);dx.stroke()}dok.needsUpdate=true;S.kir=true}
{const p=new T.Mesh(new T.PlaneGeometry(1.2,.6),new T.MeshBasicMaterial({map:dok}));p.renderOrder=-10;sah.add(p)}

// örneklenmiş düz lekeler: tabla, yuva, gölge
const leke=(n,frag,z,sira)=>{const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=new T.InstancedBufferAttribute(new Float32Array(n*4),4),B=new T.InstancedBufferAttribute(new Float32Array(n*4),4);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);g.setAttribute('q',A);g.setAttribute('c',B);g.instanceCount=0;
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 q,c;varying vec2 u;varying vec4 k;varying float R;void main(){u=position.xy;k=c;R=q.z;gl_Position=projectionMatrix*viewMatrix*vec4(q.xy+position.xy*q.z,${z.toFixed(5)}+q.w,1.);}`,fragmentShader:`varying vec2 u;varying vec4 k;varying float R;void main(){float d=length(u);${frag}\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;m.renderOrder=sira;sah.add(m);return{g,A,B,n:0,koy(i,x,y,w,z,r,g,b,a){A.array.set([x,y,w,z],i*4);B.array.set([r,g,b,a],i*4)},bit(n){g.instanceCount=n;A.needsUpdate=B.needsUpdate=true}}};
const TAB=leke(90,`float e=.0016/R,s=1.-smoothstep(.80,1.,length(u-vec2(.05,-.07)));float ic=1.-smoothstep(.86-e,.86,d);vec3 r=mix(vec3(.985,.965,.905),vec3(.93,.885,.78),smoothstep(.82,.86,d)*step(d,.87));r+=.03*smoothstep(.3,-.9,dot(u,normalize(vec2(.4,-.6))));gl_FragColor=vec4(mix(vec3(.36,.28,.12),r,ic),max(ic,s*.30));`,.0004,-6);
const YUV=leke(1300,`if(d>1.)discard;float g=dot(u,normalize(vec2(-.42,.5)));vec3 r=mix(vec3(.70,.63,.48),vec3(.90,.85,.72),smoothstep(.7,-.7,g));gl_FragColor=vec4(r,k.a*smoothstep(1.,.86,d));`,.0008,-5);
const GOL=leke(2200,`float s=1.-smoothstep(.15,1.,d);vec3 r=mix(vec3(.17,.13,.07),k.rgb,smoothstep(.55,0.,length(u-vec2(.12,-.16)))*.85);gl_FragColor=vec4(r,s*k.a);`,.0012,-4);

// bilyeler
const bilye=n=>{const s=new T.SphereGeometry(1,innerWidth<700?14:20,innerWidth<700?10:14),g=new T.InstancedBufferGeometry;g.index=s.index;g.attributes.position=s.attributes.position;const A=new T.InstancedBufferAttribute(new Float32Array(n*4),4),B=new T.InstancedBufferAttribute(new Float32Array(n*4),4);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);g.setAttribute('q',A);g.setAttribute('c',B);g.instanceCount=0;
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{L:{value:ISIK}},vertexShader:`attribute vec4 q,c;varying vec3 n,w;varying vec4 k;void main(){n=position;k=c;vec4 p=vec4(q.xyz+position*q.w,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 n,w;varying vec4 k;uniform vec3 L;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),l=normalize(L);float nv=max(dot(N,V),0.);vec3 c=k.rgb,rd=refract(-V,N,.66),rf=reflect(-V,N);
 float ic=pow(max(dot(rd,-l),0.),5.),df=max(dot(N,l),0.);vec3 koyu=c*c*.6+c*.22;vec3 o=mix(koyu,c*1.08,smoothstep(.05,.8,nv)*.85+.12)*(.78+.34*df);o+=(c*1.05+.10)*ic*.6;
 float ku=length(rd.xy*vec2(1.,1.)-vec2(.05,.02));o=mix(o,c*1.12+.05,.30*(1.-smoothstep(.0,.35,ku)));
 float f=.04+.96*pow(1.-nv,4.);vec3 cev=mix(vec3(.62,.56,.42),vec3(1.),smoothstep(-.3,.6,rf.z));o=mix(o,cev,f*.55);float s=smoothstep(.955,.985,dot(rf,l));o=mix(o,vec3(1.),s*.92);
 o=mix(o,vec3(dot(o,vec3(.3,.59,.11)))*.35+.55,k.a);gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;sah.add(m);return{g,A,B}};
const NM=1400,BIL=bilye(NM),MEC=bilye(700),renk=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};let RK=[];

const IPG=new T.BufferGeometry,IPA=new T.BufferAttribute(new Float32Array(500*6),3);IPA.setUsage(T.DynamicDrawUsage);IPG.setAttribute('position',IPA);{const m=new T.LineSegments(IPG,new T.LineBasicMaterial({color:'#6b5a34',transparent:true,opacity:.42}));m.frustumCulled=false;m.renderOrder=1;sah.add(m)}
// ---------- sandık
const K={x:0,y:.33,z:.12,vx:0,vy:0,vz:0,yat:0,vyat:0,ot:0,vot:0,hx:.098,hy:.056,hz:.062},KR0={x:0,y:.33,z:.12},kut=new T.Group,Q=new T.Matrix3;sah.add(kut);
{const pl=(o,r=[.78,.90,.94],y=.16)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{al:{value:o},rn:{value:r},yan:{value:y}},vertexShader:'varying vec3 n,w,o;void main(){o=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz*0.+(modelMatrix*vec4(position,0.)).xyz;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 n,w,o;uniform float al,yan;uniform vec3 rn;void main(){vec3 V=normalize(cameraPosition-w);float f=pow(1.-abs(dot(normalize(n),V)),2.5),q=o.x*7.+o.z*9.;float s=smoothstep(.10,.14,q)*(1.-smoothstep(.30,.34,q))+.5*smoothstep(.40,.43,q)*(1.-smoothstep(.46,.49,q));gl_FragColor=vec4(mix(rn,vec3(1.),max(f,s)),al+f*.4+s*yan);\n#include <colorspace_fragment>\n}'});
 const{hx,hy,hz}=K,e=.0032,ek=(w,h,d,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.renderOrder=5;kut.add(b);return b},A=pl(.09),B=pl(.22),D=pl(.62,[.50,.64,.71],0.),F=pl(.40,[.70,.83,.88],0.);
 ek(2*hx,2*hy,e,0,0,-hz-e/2,B);ek(2*hx+2*e,e,2*hz,0,-hy-e/2,0,A);ek(2*hx+2*e,e,2*hz,0,hy+e/2,0,A);ek(e,2*hy,2*hz,-hx-e/2,0,0,A);ek(e,2*hy,2*hz,hx+e/2,0,0,A);
 for(const sx of[-1,1])for(const sy of[-1,1])ek(e*1.7,e*1.7,2*hz,sx*(hx+e/2),sy*(hy+e/2),0,D);
 // kapak: ortası yarık
 const kx=hx+.008,ky=hy+.008,ya=.052,yb=.0125,kz=hz+.005;ek(2*kx,ky-yb,.008,0,(ky+yb)/2,kz,F);ek(2*kx,ky-yb,.008,0,-(ky+yb)/2,kz,F);ek(kx-ya,2*yb,.008,(kx+ya)/2,0,kz,F);ek(kx-ya,2*yb,.008,-(kx+ya)/2,0,kz,F);
 for(const s of[-1,1]){ek(2*kx+.002,.0026,.0095,0,s*ky,kz,D);ek(.0026,2*ky+.002,.0095,s*kx,0,kz,D);ek(2*hx+2*e,e*1.4,e*1.4,0,s*(hy+e/2),-hz,D);ek(e*1.4,2*hy+2*e,e*1.4,s*(hx+e/2),0,-hz,D)}
 const kr=new T.Mesh(new T.BoxGeometry(2*ya+.004,.0018,.0105),new T.MeshBasicMaterial({color:'#37414a'}));for(const s of[-1,1]){const m=kr.clone();m.position.set(0,s*yb,kz);m.renderOrder=6;kut.add(m)}
 for(const s of[-1,1]){const m=new T.Mesh(new T.BoxGeometry(.006,.02,.026),new T.MeshBasicMaterial({color:'#37414a'}));m.position.set(s*(kx+.001),0,kz-.012);m.renderOrder=6;kut.add(m)}
 K.dop=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=length(max(abs(u)-vec2(.45,.3),0.)/vec2(.55,.7));gl_FragColor=vec4(.32,.25,.12,.26*pow(max(0.,1.-d),1.6));\n#include <colorspace_fragment>\n}'}));K.dop.renderOrder=-3;sah.add(K.dop)}
const donus=()=>{kut.position.set(K.x,K.y,K.z);kut.rotation.set(K.ot,K.yat,.30,'YXZ');kut.updateMatrixWorld();Q.setFromMatrix4(kut.matrixWorld);const h=K.z;K.dop.position.set(K.x+h*.35,K.y-h*.42,.0014);K.dop.scale.set(.30+h*.3,.2+h*.3,1)};

// ---------- bilye durumları: 0 boş, 1 sandıkta, 2 yolda, 3 yuvada, 4 havada
const P=Array.from({length:NM},()=>({d:0,p:0,x:0,y:0,z:0,ox:0,oy:0,oz:0,h:null,ax:0,ay:0,az:0,t0:0,sn:1,tip:0,yay:0,il:0,hav:0,f:0,son:1}));let kutuN=0,simdi=0,yolda=0,dokuluyor=0,ilkDokum=true,elde=false;
const RS=rasgele(5),slot=()=>{v3.set((RS()-.5)*.09,(RS()-.5)*.012,K.hz+.004).applyMatrix4(kut.matrixWorld);return[v3.x,v3.y,v3.z]};
const kutuya=(b,ust)=>{b.d=1;b.h=null;const u=ust?[(RS()-.5)*.09,(RS()-.5)*.02,K.hz*.8]:[(RS()*2-1)*(K.hx-r),(RS()*2-1)*(K.hy-r),kar(-K.hz+r,K.hz-r,RS()*.75)];v3.set(...u).applyMatrix4(kut.matrixWorld);b.x=b.ox=v3.x;b.y=b.oy=v3.y;b.z=b.oz=v3.z;S.uyan=simdi+1.2};
const git=(b,X,Yy,Z,sn,tip,yay=0,gec=0)=>{b.ax=b.x;b.ay=b.y;b.az=b.z;b.bx=X;b.by=Yy;b.bz=Z;b.t0=simdi+gec;b.sn=sn;b.tip=tip;b.yay=yay;b.d=2};

// il tablaları: yuva sayısına göre daireler birbirini iter
let TB=[];
function tablalar(){const m={};for(const c of Y.c)(m[c[0]]??={k:c[0],n:0}).n+=c[2];if(kur.liste==='ulke'){const n=topv(Y);TB=[{k:0,n,x:-.02,y:.005}];TB[0].R=ARA*Math.sqrt(n/Math.PI)*1.02+r*1.3}
 else{TB=Object.values(m);for(const t of TB){[t.x,t.y]=il[t.k].o;t.hx=t.x;t.hy=t.y;t.R=ARA*Math.sqrt(t.n/Math.PI)*1.02+r*1.15}
  for(let i=0;i<260;i++){const g=1-i/260;for(const t of TB){t.x+=(t.hx-t.x)*.05*g;t.y+=(t.hy-t.y)*.05*g}for(let i=0;i<TB.length;i++)for(let j=i+1;j<TB.length;j++){const p=TB[i],q=TB[j],dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1e-6,m=p.R+q.R+.0012;if(l<m){const s=(m-l)/l*.5,wp=q.R*q.R/(p.R*p.R+q.R*q.R),wq=1-wp;p.x-=dx*s*2*wp;p.y-=dy*s*2*wp;q.x+=dx*s*2*wq;q.y+=dy*s*2*wq}}}}
 for(const t of TB){t.s=[];for(let i=0;i<t.n;i++){const q=t.n===1?0:ARA*Math.sqrt((i+(t.n<4?.55:.5))/Math.PI)*1.0,f=i*2.399963;t.s.push([t.x+Math.cos(f)*q,t.y+Math.sin(f)*q,f])}t.s=t.s.map(s=>({x:s[0],y:s[1],a:Math.atan2(s[0]-t.x,s[1]-t.y)})).sort((p,q)=>p.a-q.a)}
 let i=0;const Z=tabS=>tabS;TB.forEach((t,j)=>{TAB.koy(j,t.x,t.y,t.R/.86,0,0,0,0,1);for(const s of t.s)YUV.koy(i++,s.x,s.y,r*1.12,0,0,0,0,1)});TAB.bit(TB.length);S.yuv=i}
// kural sonucuna göre her bilyenin yeri
function hedefler(){const H=[],N=Y.p.length;for(const t of TB){const w=Array(N).fill(0),b=Array(N).fill(0);if(kur.liste==='ulke')R.S.forEach((k,p)=>{w[p]=k;if(!R.gec[p]&&p!==Y.b)b[p]=G0.S[p]});else Y.c.forEach((c,i)=>{if(c[0]!==t.k)return;for(let p=0;p<N;p++){w[p]+=R.C[i][p];if(!R.gec[p]&&p!==Y.b)b[p]+=G0.C[i][p]}});
  let j=0;for(let p=0;p<N;p++)for(let i=0;i<w[p];i++){const s=t.s[j++];if(s)H.push({il:t.k,p,x:s.x,y:s.y,z:r*.72,hav:0})}
  const nb=b.reduce((x,y)=>x+y,0);let q=0;for(let p=0;p<N;p++)for(let i=0;i<b[p];i++){const l=ARA*1.12*Math.sqrt((q+.5)/Math.PI),f=q*2.4;q++;H.push({il:t.k,p,x:t.x+Math.cos(f)*l*(nb>1?1:0),y:t.y+Math.sin(f)*l*(nb>1?1:0),z:HZ+(q%3)*.006,hav:1})}
  if(!t.k&&nb){const B=H.filter(h=>h.hav),s=ARA*1.25,Y0=[];let R=t.R+ARA*1.2;while(Y0.length<nb){const m=Math.floor(2*Math.PI*R/s);for(let i=0;i<m;i++)Y0.push([R,i/m*2*Math.PI]);R+=s}Y0.length=nb;Y0.sort((a,b)=>a[1]-b[1]);B.forEach((h,i)=>{h.x=t.x-Math.sin(Y0[i][1])*Y0[i][0]*1.12;h.y=t.y+Math.cos(Y0[i][1])*Y0[i][0]*.92;h.z=HZ*.7})}}
 return H}
const dolu=()=>P.filter(b=>b.d===1&&b.h).length;
// bilyeleri yeni yerlerine eşle
function esle(ani){clearTimeout(S.dz);S.dol=false;const H=hedefler(),bos=[...H];const al1=(f,g)=>{const m=new Map;for(const b of P)if(b.d&&!b._&&g(b)){const k=f(b);(m.get(k)||m.set(k,[]).get(k)).push(b)}for(let i=bos.length-1;i>=0;i--){const h=bos[i],L=m.get(f(h));if(L&&L.length){const b=L.pop();b._=h;bos.splice(i,1)}}};
 const dis=b=>b.d>1;al1(o=>o.il+'|'+o.p+'|'+o.hav,dis);al1(o=>o.il+'|'+o.p,dis);al1(o=>o.p,dis);al1(o=>o.p,b=>b.d===1);
 for(const h of bos){const b=P.find(b=>!b.d);if(!b)break;b.p=h.p;kutuya(b);b._=h}
 let gn=0;for(const b of P){if(!b.d)continue;const h=b._;b._=null;if(!h){if(b.d===1){b.h=null}else{const s=slot();git(b,...s,.7,3,.12,RS()*.25)}b.don=b.d!==1;continue}b.don=false;const ayni=b.d>1&&b.h&&b.h.x===h.x&&b.h.y===h.y&&b.h.hav===h.hav;b.h=h;b.il=h.il;b.hav=h.hav;if(b.d===1||ayni)continue;
  const l=Math.hypot(h.x-b.x,h.y-b.y);git(b,h.x,h.y,h.z,h.hav?.8:.55+l*.7,1,h.hav?0:Math.min(.07,.012+l*.25),h.hav?RS()*.12:.12+RS()*.2)}
 for(const b of P)if(b.d===1&&!b.h&&ani==='yil'){b.d=0}
 if(ani===true){for(const b of P)if(b.d&&b.h){b.d=b.h.hav?4:3;b.x=b.h.x;b.y=b.h.y;b.z=b.h.z}else b.d=0}
 meclis(ani===true);S.kir=true}

// ---------- yarım daire Meclis
const MX=0;let MY=-.49,MI=.088,MD=.218;let MG=[],MR=r*.93;
function meclisKur(){const n=topv(Y);MG=[];const dar=S.W<700;[MY,MI,MD]=dar?[-.59,.125,.315]:[-.49,.088,.218];const ic=MI,dis=MD,ne=n>500?12:n>420?11:10,adim=(dis-ic)/(ne-1);let L=[],t=0;for(let i=0;i<ne;i++)t+=ic+i*adim;let k=0;for(let i=0;i<ne;i++){const R=ic+i*adim,m=i===ne-1?n-k:Math.round(n*R/t);k+=m;for(let j=0;j<m;j++){const f=Math.PI-(m===1?.5:j/(m-1))*Math.PI;L.push({x:MX+Math.cos(f)*R,y:MY+Math.sin(f)*R,f,R})}}L.sort((p,q)=>q.f-p.f||p.R-q.R);MG=L;MR=Math.min(dar?r*1.5:r*.98,adim*.46)}
let ML=[];
function meclis(ani){const w=R.S,eski=ML;ML=[];const sirali=siraP(w);let j=0;for(const p of sirali)for(let i=0;i<w[p];i++){const g=MG[j++];if(g)ML.push({p,no:i,x:g.x,y:g.y,f:g.f})}
 const m=new Map(eski.map(o=>[o.p+'|'+o.no,o]));for(const o of ML){const e=m.get(o.p+'|'+o.no);o.ax=e?e.gx??e.x:o.x;o.ay=e?e.gy??e.y:o.y;o.gx=o.ax;o.gy=o.ay;o.s=e?e.s:0;o.t0=simdi+(ani?-9:.05+(1-o.f/Math.PI)*.35)}S.mec=simdi+1.4;etiketler()}
const siraP=w=>w.map((_,p)=>p).filter(p=>w[p]).sort((x,y)=>(x===Y.b)-(y===Y.b)||R0.U[y]-R0.U[x]);
const hk=$('#hk');let HE=[];
function etiketler(){const n=topv(Y),L=siraP(R.S);let j=0;HE=[];const E=[];for(const p of L){const m=R.S[p],f=(MG[j]?.f+MG[Math.min(n-1,j+m-1)]?.f)/2;j+=m;if(m/n>=(S.W<700?.066:.05))HE.push({x:MX+Math.cos(f)*(MD+MR*2.2),y:MY+Math.sin(f)*(MD+MR*2.2),f});else continue;E.push(`<span><b>${say(m)}</b>${kacis(Y.p[p][0])}</span>`)}HE.push({x:MX,y:MY+.004,f:-1});E.push(`<span class="orta"><b>${say(n)}</b>seats</span>`);hk.innerHTML=E.join('');yerlestir()}
function yerlestir(){let on=null;[...hk.children].forEach((s,i)=>{const h=HE[i];if(!h)return;const[x,y]=izd(h.x,h.y,0),w=s.offsetWidth,hh=s.offsetHeight,c=h.f<0?0:Math.cos(h.f),dx=h.f<0?-w/2:c>0?kar(-w/2,4,Math.min(1,c*1.6)):kar(-w/2,-w-4,Math.min(1,-c*1.6)),dy=h.f<0?-hh:-hh*kis(.35+Math.sin(h.f)*.75,0,1);let X=kis(x+dx,4,S.W-w-4),Yy=y+dy;if(h.f>=0){if(on&&c>0&&Yy<on[1]+hh-2&&X<on[0]+on[2]+2){Yy=on[1]+hh-2;X=kis(Math.max(X,x+6),4,S.W-w-4)}on=[X,Yy,w]}s.style.transform=`translate(${X}px,${Yy}px)`;s.style.opacity=h.f>=0&&!inen(i)?0:1})}
let IN=[];const inen=i=>bitti||AZ||IN[i]!==false;

// ---------- fizik: sandığın içindeki bilyeler
const HC=2*r*1.02,GX=Math.ceil(2*K.hx/HC)+2,GY=Math.ceil(2*K.hy/HC)+2,GZ=Math.ceil(2*K.hz/HC)+2,BAS=new Int32Array(GX*GY*GZ),SON=new Int32Array(NM);
function fizik(dt){const L=[];for(const b of P)if(b.d===1)L.push(b);kutuN=L.length;if(!kutuN)return;const g=-1.9*dt*dt,e=Q.elements,n=L.length;
 for(const b of L){const vx=(b.x-b.ox)*.992,vy=(b.y-b.oy)*.992,vz=(b.z-b.oz)*.992;b.ox=b.x;b.oy=b.y;b.oz=b.z;const m=.02,k=Math.min(1,m/(Math.hypot(vx,vy,vz)+1e-9));b.x+=vx*k;b.y+=vy*k;b.z+=vz*k+g;
  const X=b.x-K.x,Y=b.y-K.y,Z=b.z-K.z;b.u=e[0]*X+e[1]*Y+e[2]*Z;b.v=e[3]*X+e[4]*Y+e[5]*Z;b.w=e[6]*X+e[7]*Y+e[8]*Z}
 const A=K.hx-r,B=K.hy-r,C=K.hz-r;for(let t=0;t<3;t++){BAS.fill(-1);for(let i=0;i<n;i++){const b=L[i];b.u=kis(b.u,-A,A);b.v=kis(b.v,-B,B);b.w=kis(b.w,-C,C);const c=((b.u+K.hx)/HC|0)+1+GX*(((b.v+K.hy)/HC|0)+1+GY*(((b.w+K.hz)/HC|0)+1));b.hc=c;SON[i]=BAS[c];BAS[c]=i}
  for(let i=0;i<n;i++){const b=L[i];for(let z=-1;z<=1;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){let j=BAS[b.hc+x+GX*(y+GY*z)];while(j>=0){if(j>i){const q=L[j],dx=q.u-b.u,dy=q.v-b.v,dz=q.w-b.w,d2=dx*dx+dy*dy+dz*dz;if(d2<4*r*r&&d2>1e-12){const d=Math.sqrt(d2),s=(2*r-d)/d*.5;b.u-=dx*s;b.v-=dy*s;b.w-=dz*s;q.u+=dx*s;q.v+=dy*s;q.w+=dz*s}}j=SON[j]}}}}
 for(const b of L){b.u=kis(b.u,-A,A);b.v=kis(b.v,-B,B);b.w=kis(b.w,-C,C);b.x=K.x+e[0]*b.u+e[3]*b.v+e[6]*b.w;b.y=K.y+e[1]*b.u+e[4]*b.v+e[7]*b.w;b.z=K.z+e[2]*b.u+e[5]*b.v+e[8]*b.w}}
// sandığın hareketi: parmağı izler, yana çekilince devrilir
const HD={x:KR0.x,y:KR0.y,z:KR0.z,yat:0,ot:0};let enerji=0,oto=null,borc=0;
function sandik(dt){let yk=260,yc=24;if(oto){const u=(simdi-oto.t)/oto.sn;if(u>=1&&(!oto.dok||!dolu())){oto=null}else{const s=simdi-oto.t,z=oto.dok?Math.min(1,s*3):Math.sin(Math.PI*kis(u));HD.x=KR0.x+Math.sin(s*17)*.045*z;HD.z=KR0.z+Math.abs(Math.sin(s*13))*.022*z;HD.y=KR0.y;HD.yat=oto.dok?kis((s-.35)*2.6,0,2.75)*(oto.yon):Math.sin(s*17)*.35*z}}else if(!elde){HD.x=KR0.x;HD.y=KR0.y;HD.z=KR0.z;HD.yat=0;HD.ot=0;yk=90;yc=9}
 const ox=K.vx,oz=K.vz;for(const[p,v,h]of[['x','vx',HD.x],['y','vy',HD.y],['z','vz',HD.z]]){K[v]+=((h-K[p])*yk*(elde?4:1)-K[v]*yc*(elde?1.7:1))*dt;K[p]+=K[v]*dt}
 K.vyat+=((HD.yat-K.vx*.35-K.yat)*(elde||oto?150:60)-K.vyat*(elde||oto?18:6))*dt;K.yat+=K.vyat*dt;K.vot+=((HD.ot+K.vz*.25-K.ot)*90-K.vot*10)*dt;K.ot+=K.vot*dt;
 enerji=enerji*Math.exp(-dt*5)+Math.min(.9,Math.hypot(K.vx-ox,K.vz-oz))*(elde||oto?1:0);donus();
 const ust=Math.cos(K.yat),akis=(ust<.25?(.25-ust)*620:0)+Math.max(0,enerji-.5)*95*(oto&&!oto.dok?.7:1);if(akis>0&&dolu()){borc+=Math.min(900,akis)*dt;let n=Math.floor(borc);borc-=n;if(n){dok1(Math.min(n,30))}}}
function dok1(n){const e=Q.elements,L=P.filter(b=>b.d===1&&b.h).sort((a,b)=>(b.w-Math.abs(b.u)*.4)-(a.w-Math.abs(a.u)*.4));for(const b of L.slice(0,n)){const s=slot();b.x=s[0];b.y=s[1];b.z=s[2];const h=b.h,l=Math.hypot(h.x-b.x,h.y-b.y);b.ax=b.x;b.ay=b.y;b.az=b.z;b.bx=h.x;b.by=h.y;b.bz=h.z;b.t0=simdi;b.sn=.62+l*.75+RS()*.22;b.tip=2;b.vz=Math.max(.05,e[8]*.35+RS()*.25)+.12;b.d=2}if(n&&dolu()===0)$('#dok').style.opacity=0;S.kir=true}
const sallaOto=dok=>{if(oto?.dok)return;if(AZ){for(const b of P)if(b.d===1&&b.h){b.d=b.h.hav?4:3;b.x=b.h.x;b.y=b.h.y;b.z=b.h.z}bitir();S.kir=true;return}if(dok)$('#dok').style.opacity=0;oto={t:simdi,sn:dok?1.6:1.15,dok,yon:RS()<.5?-1:1};S.uyan=simdi+3;S.kir=true};

// ---------- ses (kapalı başlar): cam bilye tıkırtısı
let ses=null,sonTik=0;const tik=(b,g=1)=>{if(!ses||simdi-sonTik<.018)return;sonTik=simdi;const c=ses.c,o=c.createOscillator(),k=c.createGain(),t=c.currentTime,f=2300+RS()*2600;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.8,t+.05);k.gain.setValueAtTime(.05*g,t);k.gain.exponentialRampToValueAtTime(.0005,t+.07);o.connect(k).connect(ses.k);o.start(t);o.stop(t+.08)};
{const b=document.createElement('button');b.id='ses';b.type='button';const yaz=()=>{b.setAttribute('aria-label',ses?'Turn sound off':'Turn sound on');b.title=ses?'Turn sound off':'Turn sound on';b.innerHTML=`<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5v5h3.5L11 17V5L6.5 8.5z"/>${ses?'<path d="M14.5 8a4 4 0 010 6M17 5.5a8 8 0 010 11"/>':'<path d="M15 8.5l4.5 5M19.5 8.5l-4.5 5"/>'}</svg>`};yaz();b.onclick=()=>{if(ses){ses.c.close();ses=null}else{const c=new AudioContext,k=c.createGain();k.connect(c.destination);ses={c,k}}yaz()};el.append(b)}

// ---------- çizim döngüsü
let onc=0,gorunur=true,birik=0;new IntersectionObserver(e=>{gorunur=e[0].isIntersecting;S.kir=true}).observe(el);
function boyut(){const w=el.clientWidth,h=el.clientHeight;if(w===S.W&&h===S.H)return;S.W=w;S.H=h;if(gl){gl.setPixelRatio(Math.min(2,devicePixelRatio||1));gl.setSize(w,h,false)}S.kir=true;BK0.y=w<700?-.10:-.045;if(ML.length){const e=MD;meclisKur();if(e!==MD){S.kir=true;ML=[];meclis(true)}else etiketler()}}
function ilerlet(b){const t=(simdi-b.t0)/b.sn;if(t<0)return;if(b.tip===2){if(t<1){const s=t*b.sn,g=2*(b.vz*b.sn+b.az-b.bz)/(b.sn*b.sn);b.x=kar(b.ax,b.bx,t);b.y=kar(b.ay,b.by,t);b.z=b.az+b.vz*s-g*s*s/2;return}
  if(!b.vur){b.vur=1;indi(b);tik(b)}const s=simdi-b.t0-b.sn;b.x=b.bx;b.y=b.by;if(b.h?.hav){b.d=4;b.z=b.bz;b.vur=0;return}const u=s<.17?s/.17:s<.27?(s-.17)/.10:1,h=s<.17?.017:.005;b.z=b.bz+4*h*u*(1-u);if(s>=.27){b.z=b.bz;b.d=3;b.vur=0}return}
 const u=kis(t),e=yum(u);b.x=kar(b.ax,b.bx,e);b.y=kar(b.ay,b.by,e);b.z=kar(b.az,b.bz,b.tip===1&&!b.hav?u*u:e)+4*b.yay*u*(1-u);if(u>=1){if(b.don){kutuya(b,1);b.don=false}else{b.d=b.h?.hav?4:3;if(b.d===3)tik(b,.6);indi(b)}}}
function indi(){}
function bitir(){if(bitti)return;bitti=true;ilkDokum=false;$('#bastan').hidden=false;$('#dok').hidden=true;panel();yerlestir()}
const LK=[];function kare(ms){requestAnimationFrame(kare);const t=ms/1e3,dt=Math.min(.034,t-onc);onc=t;simdi=t;boyut();if(!S.W||!gorunur)return;
 if(uc){const u=kis((t-uc.t)/uc.sn),e=yum(u);for(const k of['x','y'])bak[k]=kar(uc.a[k],uc.b[k],e);bak.o=Math.exp(kar(Math.log(uc.a.o),Math.log(uc.b.o),e));if(u>=1)uc=null;S.kir=true}
 const kh=elde||oto||Math.abs(K.vx)+Math.abs(K.vz)+Math.abs(K.vyat)+Math.abs(K.vy)>.002;if(kh)S.uyan=t+.9;const can=t<(S.uyan||0);
 if(can){birik+=dt;const h=1/120;while(birik>=h){sandik(h);fizik(h);birik-=h}}
 yolda=0;let hava=0,icer=0;for(const b of P){if(b.d===2){ilerlet(b);if(b.d===2)yolda++}if(b.d===4)hava++;if(b.d===1&&b.h)icer++}
 if(!yolda&&!icer&&!bitti&&!S.dol)bitir();
 const canli=can||yolda||t<(S.mec||0)||hava&&!AZ;if(!canli&&!S.kir)return;S.kir=false;if(!gl)return;
 kamKur();let n=0,g=0,ip2=0;const A=BIL.A.array,B=BIL.B.array;
 for(const b of P){if(!b.d)continue;const c=RK[b.p]||RK[0];let z=b.z;if(b.d===4&&!AZ)z+=Math.sin(t*1.7+b.x*40+b.y*23)*.0032;const i=n*4;A[i]=b.x;A[i+1]=b.y;A[i+2]=z;A[i+3]=r;B[i]=c[0];B[i+1]=c[1];B[i+2]=c[2];if(b.d===4&&ip2<500){IPA.array.set([b.x,b.y,.001,b.x,b.y,z],ip2*6);ip2++}B[i+3]=sec&&b.d>2&&b.il!==evi(sec)&&kur.liste==='il'?.82:0;n++;
  if(b.d!==1&&z<.12){const a=.62/(1+z*16);GOL.koy(g++,b.x+z*.42+r*.25,b.y-z*.5-r*.3,r*1.35*(1+z*7),0,c[0],c[1],c[2],a)}}
 IPG.setDrawRange(0,ip2*2);IPA.needsUpdate=true;BIL.g.instanceCount=n;BIL.A.needsUpdate=BIL.B.needsUpdate=true;
 // Meclis: inen bilye sayısı kadar sandalye dolar
 const ind=Array(Y.p.length).fill(0);if(!bitti)for(const b of P)if(b.h&&!b.hav&&(b.d===3||b.d===2&&b.vur))ind[b.p]++;const MA=MEC.A.array,MB=MEC.B.array;let m=0,yi=S.yuv;for(const s of MG)YUV.koy(yi++,s.x,s.y,MR*1.06,0,0,0,0,.75);YUV.bit(yi);
 for(const o of ML){const u=kis((t-o.t0)/.75),e=yum(u);o.gx=kar(o.ax,o.x,e);o.gy=kar(o.ay,o.y,e);const v=bitti||o.no<ind[o.p]?1:0;o.s=AZ?v:o.s+(v-o.s)*Math.min(1,dt*14);if(Math.abs(v-o.s)>.01)S.kir=true;if(o.s<.02)continue;const c=RK[o.p],l=Math.hypot(o.x-o.ax,o.y-o.ay),z=MR*.75+4*u*(1-u)*Math.min(.05,l*.35);MA.set([o.gx,o.gy,z,MR*o.s],m*4);MB.set([c[0],c[1],c[2],0],m*4);m++;GOL.koy(g++,o.gx+z*.42+MR*.2,o.gy-z*.5-MR*.3,MR*1.35*(1+z*5),0,c[0],c[1],c[2],.6*o.s/(1+z*16))}
 MEC.g.instanceCount=m;MEC.A.needsUpdate=MEC.B.needsUpdate=true;GOL.bit(g);
 if(!bitti){let j=0;IN=siraP(R.S).filter(p=>R.S[p]/topv(Y)>=(S.W<700?.066:.05)).map(p=>ind[p]>R.S[p]*.5)}yerlestir();
 gl.render(sah,kam)}

// ---------- girdi
const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;el.append(ip);const pt=new Map;let bas0=null,kaydi=false,kap=null;const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const sinir=()=>{bak.o=kis(bak.o,1,7);const s=1-1/bak.o;bak.x=kis(bak.x,-.5*s,.5*s);bak.y=kis(bak.y,-.5*s+BK0.y,.4*s+BK0.y)};
const yakinlas=(px,py,k)=>{uc=null;kamKur();const a=yere(px,py);bak.o*=k;sinir();kamKur();const b=yere(px,py);if(a&&b&&bak.o>1){bak.x+=a.x-b.x;bak.y+=a.y-b.y}sinir();S.kir=true};
const kaydir=(o,p)=>{uc=null;const a=yere(...o),b=yere(...p);if(a&&b){bak.x+=a.x-b.x;bak.y+=a.y-b.y}sinir();S.kir=true};
const sandikta=(px,py)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const s of[-1,1])for(const u of[-1,1])for(const w of[-1,1]){v3.set(s*K.hx*1.1,u*K.hy*1.1,w*K.hz*1.1).applyMatrix4(kut.matrixWorld);const p=izd(v3.x,v3.y,v3.z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const e=8;return px>x0-e&&px<x1+e&&py>y0-e&&py<y1+e};
// sandık, kameraya bakan düzlemde taşınır
const tasi=(px,py)=>{const n=new T.Vector3(0,-Math.sin(EG),Math.cos(EG));return duz(px,py,n,-(n.y*KR0.y+n.z*KR0.z))};
const tut=p=>{const q=tasi(...p);if(!q)return;$('#dok').style.opacity=0;kap={x:q.x-K.x,q};oto=null;elde=true;HD.x=K.x;HD.y=K.y;HD.z=K.z;HD.yat=K.yat;kap.y0=q.y;kap.z0=q.z;kap.ky=K.y;kap.kz=K.z;S.uyan=simdi+2;cv.style.cursor='grabbing'};
const surukle=p=>{const q=tasi(...p);if(!q)return;HD.x=kis(q.x-kap.x,-.46,.46);HD.y=kis(kap.ky+q.y-kap.y0,-.1,.42);HD.z=kis(kap.kz+q.z-kap.z0,.07,.3);const u=(HD.x-KR0.x)/.24;HD.yat=kis(Math.sign(u)*Math.max(0,Math.abs(u)-.18)*2.4,-2.8,2.8);S.uyan=simdi+2};
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&bak.o<=1.001&&e.deltaY>0)return;e.preventDefault();yakinlas(...nerede(e),Math.exp(-kis(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0024)))},{passive:false});
cv.addEventListener('pointerdown',e=>{const p=nerede(e);cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,p);bas0=p;ip.hidden=true;if(pt.size===1){kaydi=false;kamKur();if(sandikta(...p))tut(p)}else if(elde){elde=false;kap=null}});
cv.addEventListener('pointermove',e=>{const p=nerede(e);if(pt.has(e.pointerId)){const o=pt.get(e.pointerId);if(pt.size===1){if(Math.hypot(p[0]-bas0[0],p[1]-bas0[1])>6)kaydi=true;if(kap)surukle(p);else if(kaydi){if(bak.o>1.02)kaydir(o,p);else if(e.pointerType==='touch'&&Math.abs(p[1]-bas0[1])>4)scrollBy(0,o[1]-p[1])}}
  else if(pt.size===2){kaydi=true;const d=[...pt].find(([k])=>k!==e.pointerId)[1],x=Math.hypot(o[0]-d[0],o[1]-d[1]),y=Math.hypot(p[0]-d[0],p[1]-d[1]);if(x>8)yakinlas((p[0]+d[0])/2,(p[1]+d[1])/2,y/x)}pt.set(e.pointerId,p);return}
 if(e.pointerType==='touch')return;kamKur();const s=sandikta(...p);let h='';if(s)h=dolu()?'':'<b>Empty box</b>Press to fill it again';else{const b=bilyeBul(...p);if(b)h=`<b>${kacis(Y.p[b.p][1])}</b>${b.il?kacis(il[b.il].n)+(b.hav?', below the threshold':''):b.hav?'below the threshold':b.m?say(R.S[b.p])+(R.S[b.p]===1?' seat':' seats')+' in parliament':'national list'}`;else{const q=yere(...p),i=q&&ilBul(q.x,q.y),v=i&&evi(i.k);if(v&&kur.liste==='il')h=`<b>${i.n}</b>${v!==i.k?`part of ${il[v].n} province in ${Y.ad.slice(-4)}`:say(Y.c.reduce((t,c)=>t+(c[0]===v?c[2]:0),0))+' seat'+(Y.c.reduce((t,c)=>t+(c[0]===v?c[2]:0),0)===1?'':'s')}`}}
 cv.style.cursor=s?'grab':h?'pointer':'default';if(h){ip.innerHTML=h;ip.hidden=false;const w=ip.offsetWidth,y=ip.offsetHeight;ip.style.transform=`translate(${kis(p[0]+16,8,S.W-w-8)}px,${p[1]+20+y>S.H?p[1]-y-12:p[1]+20}px)`}else ip.hidden=true});
const bilyeBul=(px,py)=>{let en=11,k=null;for(const b of P)if(b.d>2){const q=izd(b.x,b.y,b.z),d=Math.hypot(q[0]-px,q[1]-py)-(b.hav?2:0);if(d<en){en=d;k=b}}for(const o of ML){const q=izd(o.x,o.y,MR),d=Math.hypot(q[0]-px,q[1]-py);if(d<en&&o.s>.5){en=d;k={p:o.p,m:1}}}return k};
const birak=e=>{if(!pt.has(e.pointerId))return;const p=nerede(e);pt.delete(e.pointerId);if(kap){elde=false;kap=null;cv.style.cursor='grab';if(!kaydi&&e.type==='pointerup'){dolu()?sallaOto(true):doldur()}else hatirlat();return}if(kaydi||e.type!=='pointerup'||pt.size)return;kamKur();const q=yere(...p);if(!q)return;let k=null;if(kur.liste==='il')for(const t of TB)if(Math.hypot(t.x-q.x,t.y-q.y)<t.R)k=t.k;const i=ilBul(q.x,q.y);if(!k||i&&Y.yok[i.k])k=i?.k;ilSec(k&&k!==sec?k:null)};
cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',birak);cv.addEventListener('pointerleave',()=>ip.hidden=true);
cv.addEventListener('keydown',e=>{const s=70,o=[S.W/2,S.H/2],a={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(a&&bak.o>1.02)kaydir(o,[o[0]+a[0],o[1]+a[1]]);else if(e.key===' '||e.key==='Enter'){dolu()?sallaOto(true):doldur()}else if(e.key==='+'||e.key==='=')yakinlas(...o,1.4);else if(e.key==='-')yakinlas(...o,1/1.4);else if(e.key==='0')tam();else return;e.preventDefault()});
const ucus=(b,sn=.9)=>{if(AZ){Object.assign(bak,b);S.kir=true;return}uc={a:{...bak},b,t:simdi,sn};S.kir=true},tam=()=>ucus({...BK0});
{const z=document.createElement('div');z.className='yakin';z.innerHTML='<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Whole scene" title="Whole scene"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';el.append(z);const o=k=>yakinlas(S.W/2,S.H/2,k);z.children[0].onclick=()=>o(1.6);z.children[1].onclick=()=>o(1/1.6);z.children[2].onclick=tam}
const ipDok=t=>{const d=$('#dok');d.textContent=t;d.hidden=false;d.style.opacity=1;kamKur();d.style.top=(S.W<700?izd(0,MY+MD*1.13,0)[1]:izd(0,.262,0)[1]-d.offsetHeight)+'px'},hatirlat=()=>{const n=dolu();if(n)ipDok(n<topv(Y)*.9?`${say(n)} ${n===1?'marble':'marbles'} left in the box.`:'Shake harder or tip it over.')};
function doldur(){oto=null;bitti=false;$('#bastan').hidden=true;esleKutu();panel();ipDok('Grab the box and shake it, or tip it over.')}
function esleKutu(){for(const b of P)if(b.d>1){const h=b.h,s=slot();b._h=h;git(b,...s,.6+RS()*.3,3,.1,RS()*.35);b.don=true}const eski=kutuya;clearTimeout(S.dz);S.dol=true;S.dz=setTimeout(()=>{S.dol=false;const H=hedefler();const m={};for(const b of P)if(b.d)(m[b.p]??=[]).push(b);for(const h of H){const b=m[h.p]?.pop();if(b){b.h=h;b.il=h.il;b.hav=h.hav;b.don=false;if(b.d!==1)kutuya(b,1)}}S.kir=true},AZ?0:1300);S.uyan=simdi+2.6;S.kir=true}

// ---------- yazılar
const pay=(x,y)=>yuz(x/y*100,1),fark=n=>n>0?'+'+say(n):n<0?'−'+say(-n):'0',brj=b=>say(b,b%1?1:0)+'%';
const kuralAd=()=>{const L=[kur.baraj?`${brj(kur.baraj)} threshold`:'no threshold'];if(Y.g.length)L.push(kur.itt==='yok'?'no alliances':kur.itt==='2018'?'2018 alliance rule':'2022 change');if(kur.liste==='ulke')L.push('one national list');else if(Y.ek)L.push(Y.y==='1983'?kur.ek?'with district threshold':'without district threshold':kur.ek?'with district threshold and reserved seat':'without district threshold and reserved seat');return L.join(', ')};
const partiTablo=(L,bas)=>`<table class="pt"><thead><tr><th>${bas}</th><th class="n">Votes</th><th class="n">Seats</th><th class="n">Change</th></tr></thead><tbody>${L}</tbody></table>`;
const satir=(p,oy,v,v0,g)=>`<tr${g?' class="gec"':''}><td><i style="background:${Y.p[p][2]}"></i>${kacis(Y.p[p][0])}</td><td class="n">${oy}</td><td class="n"><b>${say(v)}</b></td><td class="n">${fark(v-v0)}</td></tr>`;
const uy='<p class="uyari">This shows what would happen if the votes stayed the same. Under other rules, parties and voters would both behave differently.</p>';
function panel(){
 const n=topv(Y),deg=R.S.reduce((t,v,p)=>t+Math.max(0,v-R0.S[p]),0),dis=R.U.reduce((t,v,p)=>t+(!R.gec[p]&&p!==Y.b?v:0),0),hv=R.gec.reduce((t,g,p)=>t+(!g&&p!==Y.b?G0.S[p]:0),0);
 if(sec){const e=evi(sec),i=il[sec],C=Y.c.map((c,j)=>[c,j]).filter(([c])=>c[0]===e),nv=C.reduce((t,[c])=>t+c[2],0),gec=C.reduce((t,[c])=>t+c[3].reduce((x,y)=>x+y,0),0),oy=Y.p.map((_,p)=>C.reduce((t,[c])=>t+c[3][p],0)),d=oy.reduce((t,v,p)=>t+(!R.gec[p]&&p!==Y.b?v:0),0);
  const w=Y.p.map((_,p)=>R.C?C.reduce((t,[,j])=>t+R.C[j][p],0):0),w0=Y.p.map((_,p)=>C.reduce((t,[,j])=>t+R0.C[j][p],0)),L=oy.map((v,p)=>p).filter(p=>w[p]||w0[p]||oy[p]/gec>.03).sort((x,y)=>oy[y]-oy[x]);
  a.innerHTML=`<div class="bas"><h2>${kacis(i.n)}</h2><button class="kapa" aria-label="Close">×</button></div><p class="alt1">${Y.tarih}, ${kuralAd()}</p>${e!==i.k?`<p class="uyari">${kacis(i.n)} was not a province in the ${Y.ad.slice(-4)} election. ${[].concat(Y.yok[i.k]).length>1?`Its present districts were split between ${[].concat(Y.yok[i.k]).map(k=>kacis(il[k].n)).join(' and ')}. The figures below are for ${kacis(il[e].n)}.`:`The figures below are for ${kacis(il[e].n)}, the province it belonged to.`}</p>`:''}
  ${kur.liste==='ulke'?`<p class="buyuk">No provincial seats</p><p>With one national list, members are not elected by province. ${kacis(il[e].n)} really elected ${say(nv)}.</p>`:`<p class="buyuk">${say(nv)} ${nv===1?'seat':'seats'}</p><p>There were ${say(Math.round(gec/nv))} valid votes per seat here. The average for Turkey is ${say(Math.round(R.G/n))}.</p>`}
  <p>${d?`${pay(d,gec)} of the valid votes went to parties that fall below the threshold under this rule.`:'Under this rule, no party that won votes here falls below the threshold.'}</p>${partiTablo(L.map(p=>satir(p,pay(oy[p],gec),w[p],w0[p],!R.gec[p]&&p!==Y.b)).join(''),C.length>1?`${C.length} electoral districts`:'Party')}${sonSandalye(C)}${asilMi()?'':uy}`}
 else if(asilMi()){a.innerHTML=`<p class="alt1">${Y.tarih}, ${kuralAd()}</p>${dis?`<p class="buyuk">${pay(dis,R.G)}</p><p>of the valid votes went to parties below the threshold. `:`<p class="buyuk">All passed</p><p>Every party in the election passed the national threshold.`}${hv?`With no threshold, those parties would have won ${say(hv)} ${hv===1?'seat':'seats'}; their marbles hang above the map.`:dis?'Even with no threshold, those votes would not have won a seat.':''}</p>${partiler()}${Y.y==='1983'?'<p class="uyari">One of the three seats in Bingöl stayed empty, so parliament opened with 399 members. The rule shares out 400 seats.</p>':''}`}
 else a.innerHTML=`<p class="alt1">Votes of ${Y.tarih}, ${kuralAd()}</p><p class="buyuk">${say(deg)} ${deg===1?'seat':'seats'}</p><p>${deg?'would change hands compared with the real result.':'would change hands; parliament stays the same under this rule.'} ${dis?`${pay(dis,R.G)} of the valid votes would be below the threshold.`:'No party would be below the threshold.'}</p>${partiler()}${uy}`;
 const k=$('.kapa',a);if(k)k.onclick=()=>ilSec(null);a.scrollTop=0;$('#gercek').hidden=asilMi()}
// yüzdeye iyelik eki: %8,5'i, %10'u, %6'sı
const ek=v=>{const s=say(v,1),d=+s.at(-1);return d===0&&s.includes(',')||d===0?'ı':['','i','si','ü','ü','i','sı','si','i','u'][d]};
function partiler(){const L=R.U.map((v,p)=>p).filter(p=>R.S[p]||R0.S[p]||R.U[p]/R.G>=.01).sort((x,y)=>(x===Y.b)-(y===Y.b)||R.U[y]-R.U[x]);return partiTablo(L.map(p=>satir(p,pay(R.U[p],R.G),R.S[p],R0.S[p],!R.gec[p]&&p!==Y.b)).join(''),'Party')+`<p class="kay">Parties crossed out are below the threshold. Change is measured against the real result of that election. Parties are listed by votes won.</p>`}
// son sandalye kaç oyla el değiştirirdi (yalnız tek çevreli ilde, tek aşamalı dağıtımda)
function sonSandalye(C){if(C.length!==1||!R.C||kur.itt==='2018'&&Y.g.length||Y.ek&&kur.ek)return'';const[c,j]=C[0],w=R.C[j];let a=null,b=null;c[3].forEach((v,p)=>{if(!R.gec[p])return;if(w[p]&&(!a||v/w[p]<a.q))a={p,q:v/w[p]};const q=v/(w[p]+1);if(!b||q>b.q)b={p,q,n:w[p]+1,v}});if(!a||!b||b.q>=a.q||a.p===b.p)return'';const f=Math.floor(a.q*b.n-b.v)+1;return`<h3>The last seat</h3><p>It went to ${kacis(Y.p[a.p][0])}. With ${say(f)} more ${f===1?'vote':'votes'}, ${kacis(Y.p[b.p][0])} would have taken it.</p>`}

// ---------- denetim
const yilK=$('#yil');yilK.innerHTML=YL.map(y=>`<button type="button" data-v="${y.y}" aria-pressed="false">${y.ad}</button>`).join('');
const br=$('#baraj'),bo=$('#kural output');$('.isr',$('#kural')).innerHTML=[0,5,10,15].map(v=>`<i style="left:${v/15*100}%">${v?v+'%':'None'}</i>`).join('');
const dugme=()=>{$$('button',yilK).forEach(b=>{const s=b.dataset.v===Y.y;b.setAttribute('aria-pressed',s);if(s&&yilK.scrollWidth>yilK.clientWidth)yilK.scrollLeft=b.offsetLeft-yilK.clientWidth/2+b.offsetWidth/2});br.value=kur.baraj;br.style.setProperty('--o',kur.baraj/15*100+'%');bo.textContent=kur.baraj?brj(kur.baraj):'None';br.setAttribute('aria-valuetext',bo.textContent);$('#itt').hidden=!Y.g.length;$('#cb').hidden=!Y.ek||kur.liste==='ulke';{const t=Y.y==='1983'?'District threshold':'District threshold and reserved seat';$('#cb span').textContent=t;$('#cb').setAttribute('aria-label',t)}for(const[i,v]of[['#liste',kur.liste],['#itt',kur.itt],['#cb',kur.ek?'1':'0']])$$(i+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))};
let tabloCiz=()=>{};
function kural(){hesapla();dugme();tablalar();esle();if(dolu()&&!elde)sallaOto(true);panel();kaydet();tabloCiz();S.kir=true}
function yilSec(y,ani){if(!yil[y])return;const ayni=Y===yil[y];Y=yil[y];kur=asil(Y);RK=Y.p.map(p=>renk(p[2]));hesapla();dugme();tablalar();ML=[];meclisKur();haritaCiz();for(const b of P){b.d=0;b.h=null;b.vur=0;b.don=false}bitti=ani===true;$('#bastan').hidden=!bitti;if(bitti)$('#dok').hidden=true;K.yat=ani?0:K.yat;esle(ani===true);if(ani!==true){oto=null;if(ani!=='ilk')setTimeout(()=>dolu()&&!elde&&Y===yil[y]&&sallaOto(true),AZ?0:550)}panel();tabloCiz();kaydet()}
yilK.addEventListener('click',e=>{const b=e.target.closest('button');if(b)yilSec(b.dataset.v)});
secenek($('#liste'),v=>{kur.liste=v;kural()});secenek($('#itt'),v=>{kur.itt=v;kural()});secenek($('#cb'),v=>{kur.ek=v==='1';kural()});
br.addEventListener('input',()=>{kur.baraj=+br.value;kural()});$('#bastan').onclick=()=>doldur();$('#gercek').onclick=()=>{kur=asil(Y);kural();br.focus({preventScroll:true})};
function ilSec(k,ses){sec=k&&il[k]?+k:null;ip.hidden=true;haritaCiz();panel();kaydet();const t=sec&&TB.find(t=>t.k===evi(sec));if(t&&S.W>=700)ucus({x:kis(t.x*.75,-.3,.3),y:t.y*.6,o:1.75});else if(t)ucus({x:kis(t.x*.85,-.38,.38),y:t.y*.7,o:2.1});else tam();if(sec&&!ses&&innerWidth<=860)el.scrollIntoView({behavior:AZ?'auto':'smooth',block:'nearest'})}
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>IL.map(i=>({a:i.n,b:evi(i.k)===i.k?say(Y.c.reduce((t,c)=>t+(c[0]===i.k?c[2]:0),0))+(Y.c.reduce((t,c)=>t+(c[0]===i.k?c[2]:0),0)===1?' seat':' seats'):'',v:i.k})),sec:v=>ilSec(v)});
{const T0=k=>{const L=Y.c.filter(c=>c[0]===k);return{v:L.reduce((t,c)=>t+c[2],0),g:L.reduce((t,c)=>t+c[3].reduce((x,y)=>x+y,0),0),d:L.reduce((t,c)=>t+c[3].reduce((x,y,p)=>x+(!R0.gec[p]&&p!==Y.b?y:0),0),0),c:L.length}};
 const f=()=>{$('#ta').textContent=`Election of ${Y.tarih}. Seats follow population, but every province first gets one seat, so a seat takes fewer votes in small provinces. The last column shows votes for parties below the threshold in force that day.`};
 const veri=()=>IL.filter(i=>evi(i.k)===i.k).map(i=>({...i,...T0(i.k)}));const c=tablo($('#t'),{sutun:[{b:'Province',v:i=>i.n},{b:'Seats',v:i=>i.v,y:i=>say(i.v),sayi:true},{b:'Votes per seat',v:i=>i.g/i.v,y:i=>say(Math.round(i.g/i.v)),sayi:true},{b:'Votes below the threshold',v:i=>i.d/i.g,y:i=>pay(i.d,i.g),sayi:true}],veri,sira:2,tikla:i=>{ilSec(i.k,1);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})}});tabloCiz=()=>{c();f()};f()}
$('#n').innerHTML=notlar([
 {b:'Does the calculation match the real result?',m:'Yes. For each of the twelve elections, applying the rule in force that day gives the official seat count in every province. The only difference is in 1983: one seat won in Bingöl stayed empty.'},
 {b:'How does D’Hondt work?',m:'Each party’s votes are divided by one, then two, then three, up to the number of seats in the province. The results are sorted and the seats go to the largest numbers. A small province has few seats, so only the big parties win any.'},
 {b:'Marbles in the air',m:'These are the seats a party below the threshold would have won in the same province with no threshold at all. When you lower the threshold they drop into place, and some of the marbles sitting there move or go back into the box.'},
 {b:'What does the alliance rule change?',m:'In 2018 an alliance passed the threshold together, and seats went first to the alliance’s total votes and then to the parties inside it. Since the 2022 change an alliance only passes the threshold together; seats are shared out by each party’s own votes. The same change lowered the threshold from 10 to 7 percent.'},
 {b:'One national list',m:'All seats are shared out at once by national votes. Vote share and seat share come very close, but members no longer represent a province. Independent candidates are not part of this calculation.'},
 {b:'1983, 1987 and 1991',m:'Besides the national threshold there was a district threshold: a party also had to pass a set share in that district. In 1987 and 1991, in the 4-, 5- and 6-seat districts of divided provinces, one reserved seat went to the party with the most votes.'},
 {b:'Independent candidates',m:'They are exempt from the threshold and each one runs alone. For 2007 and 2011 we have the votes of each candidate. For the other years only the winning candidates are counted, and all independent votes in that district are treated as theirs; under other rules a few seats could shift because of this.'},
 {b:'Votes from abroad and customs gates',m:'Province totals include the share of votes from abroad and customs gates, as the rules of that year required. For 1991–2011, this share was split between the districts of divided provinces in proportion to their votes.'},
 {b:'Why these years?',m:'The elections of 1961–1977 used other rules. The period closest to today’s method began in 1983. The map shows the borders of today’s 81 provinces; places that were not provinces then are counted in the province they belonged to.'}]);

// ---------- açılış
const adres=()=>{const q=new URLSearchParams(location.hash.slice(1)),y=yil[q.get('y')]||yil['2023'],k=asil(y),b=parseFloat(q.get('b'));if(b>=0&&b<=15)k.baraj=Math.round(b*2)/2;if(y.g.length&&['yok','2018','2023'].includes(q.get('itt')))k.itt=q.get('itt');if(q.get('l')==='ulke')k.liste='ulke';if(q.get('ek')==='0')k.ek=false;return{y,k,il:+q.get('il')||null}};
donus();boyut();kamKur();dugme();
{const q=adres(),ozel=location.hash.length>1;S.adr=1;simdi=performance.now()/1e3;if(ozel||AZ||!gl){const k=q.k;yilSec(q.y.y,true);kur=k;hesapla();dugme();tablalar();esle(true);panel();if(q.il&&il[q.il])ilSec(q.il,1);kaydet()}else{yilSec('2023','ilk');for(let i=0;i<90;i++)fizik(1/120);ipDok('Grab the box and shake it, or tip it over.');setTimeout(()=>{if(!elde&&!oto&&!bitti&&dolu()>topv(Y)*.8)sallaOto(false)},900)}}
Object.assign(bak,BK0);$('.yuk').remove();if(!gl){const p=document.createElement('p');p.className='kutu';p.style.cssText='position:absolute;inset:auto 14px 120px';p.textContent='Your browser cannot draw this scene. All the figures are beside it and in the table below.';el.append(p)}
requestAnimationFrame(kare);document.fonts?.ready.then(()=>{etiketler();S.kir=true});
addEventListener('hashchange',()=>{const q=adres();if(q.y!==Y)yilSec(q.y.y,true);kur=q.k;kural();ilSec(q.il,1)});
window.HARITA={yenidenSigdir(){uc=null;S.W=0;boyut();Object.assign(bak,BK0);S.kir=true},hesap:(y,k)=>{const q=hesap(yil[y],k);return[q.S,q.C]},yilSec,ilSec,salla:()=>sallaOto(true),kural:k=>{Object.assign(kur,k);kural()},doldur,durum:()=>({y:Y.y,kur,bitti,kutu:kutuN,dolu:dolu(),S:R.S}),K,bak,S};
