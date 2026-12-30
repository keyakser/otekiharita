// Kalabalık haritası: 8.457 insan, her biri 10.000 yurttaş. Yaşadıkları yerden memleketlerine, yaş sıralarına, hekim halkasına yürürler.
// Veri: araclar/kalabalik.mjs -> veri.json (kütük × yaşanan il), dizilis.bin (dört dizilişte yerleri), insan.bin (iki ayrıntıda insan biçimi)
import{$,$$,al,say,yuz,kacis,arama,cubuklar,tablo,notlar,secenek,siraIl,AZ}from'../ortak/harita.js';
const bin=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()});
const[D,ham,BD,BI]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url)),bin('dizilis.bin'),bin('insan.bin')]);
const N=D.N,BOL={1:[34,59,22,39,17,10,16,41,77,54,11],2:[35,9,48,20,45,64,3,43],3:[7,15,32,33,1,31,80,46],4:[6,26,42,70,68,51,50,38,66,40,71,18,58],5:[14,81,67,74,78,37,57,19,5,55,52,60,28,61,53,8,29,69],6:[24,25,36,76,4,75,62,12,23,44,49,13,65,30],7:[27,79,63,2,21,47,72,56,73]};
const RNK=['#f2b632','#2b7fb8','#ef7d3b','#7a5aa8','#2f8f5b','#d8262c','#13303f'],BAD=['Marmara','Aegean','Mediterranean','Central Anatolia','Black Sea','Eastern Anatolia','Southeastern Anatolia'];
const bol={};for(const b in BOL)for(const i of BOL[b])bol[i]=b-1;
// iller: ortak harita birimi -> x -0,5..0,5, kuzey artı
const[W0,cx0,cy0]=D.cer,cevir=(x,y)=>[(x-cx0)/W0,(cy0-y)/W0];
const IL=ham.map(f=>{const h=f.r.map(r=>{let x=r[0]/8,y=r[1]/8;const L=[cevir(x,y)];for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;L.push(cevir(x,y))}return L}),X=h.flat();return{k:f.k,n:f.n,o:cevir(...f.o),h,kutu:[Math.min(...X.map(p=>p[0])),Math.min(...X.map(p=>p[1])),Math.max(...X.map(p=>p[0])),Math.max(...X.map(p=>p[1]))]}}).sort(siraIl),il=Object.fromEntries(IL.map(i=>[i.k,i]));
const ilBul=(x,y)=>{for(const f of IL){const[a,b,c,d]=f.kutu;if(x<a||x>c||y<b||y>d)continue;let v=false;for(const r of f.h)for(let i=0,j=r.length-1;i<r.length;j=i++){const p=r[i],q=r[j];if(p[1]>y!==q[1]>y&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])v=!v}if(v)return f}return null};
const m=(a,b)=>D.k25[(a-1)*81+b-1];
// kişiler
const A=new Uint8Array(N),B=new Uint8Array(N),yas=new Uint8Array(N),hek=new Uint8Array(N);{let i=0;for(const[a,b,n]of D.kisi)for(let j=0;j<n;j++){A[i]=a;B[i++]=b}const q=new Int16Array(BD);for(let i=0;i<N;i++){yas[i]=q[N*8+i]&3;hek[i]=q[N*8+i]>>2}}
const DZ=[0,1,2,3].map(d=>Float32Array.from(new Int16Array(BD,d*N*4,N*2),v=>v/30000)),AD=['yer','memleket','yas','hekim'];
const sB=Array(82).fill(0),sA=Array(82).fill(0),gB=Array(82).fill(0),gA=Array(82).fill(0);let disarda=0;for(let i=0;i<N;i++){sB[B[i]]++;sA[A[i]]++;if(A[i]!==B[i])disarda++}for(let a=1;a<82;a++)for(let b=1;b<82;b++){gA[a]+=m(a,b);gB[b]+=m(a,b)}
const de=n=>'in '+n;
// durum: dz diziliş (0 yer, 1 memleket, 2 yaş, 3 hekim), il seçili il, kim 'kayitli'|'yasayan', kisi seçili kişi, yol iki il arası
let dz=0,sec=null,kim='kayitli',kisi=-1,yol=false,sahneZ=0;const kaydet=()=>{const q=[];if(sec)q.push('il='+sec,...(kim==='yasayan'?['kim=yasayan']:[]));else if(dz)q.push('d='+AD[dz]);history.replaceState(null,'',q.length?'#'+q.join('&'):location.pathname+location.search)};
const vurguMu=i=>yol&&kisi>=0?A[i]===A[kisi]&&B[i]===B[kisi]:sec?(kim==='kayitli'?A[i]===sec:B[i]===sec):true;

// ---------- çizim
const el=$('#h'),cv=document.createElement('canvas'),us=document.createElement('canvas'),c2=us.getContext('2d');el.prepend(cv,us);cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','8,457 people on a map of Turkey. Use the search box to pick a province.');
const g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const S={W:0,Y:0,d:1,kir:true},kam={x:0,y:.02,d:2.2,yon:.08,eg:0},FOV=Math.PI/6;let mv=new Float32Array(16),ti=new Float32Array(16),goz=[0,0,1],uc=null;
const kar=(a,b,u)=>a+(b-a)*u,kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pur=(a,b,v)=>{v=kis((v-a)/(b-a));return v*v*(3-2*v)};
const carp=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o};
const sigan=()=>{const as=S.W/S.Y||1,t=Math.tan(FOV/2);return Math.max(1.03/2/(t*as)*.97+.10,.60/2/t*.9)};
const egim=d=>kis(kar(1.24,.52,pur(Math.log(.09),Math.log(1.7),Math.log(d)))+kam.eg,.02,1.36);
function kameraKur(){const e=egim(kam.d),{x,y,d,yon}=kam,f=[Math.sin(yon)*Math.sin(e),Math.cos(yon)*Math.sin(e),-Math.cos(e)],r=[Math.cos(yon),-Math.sin(yon),0],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 goz=[x-f[0]*d,y-f[1]*d,-f[2]*d+.004];const n=d*.03,u2=d*14,t=1/Math.tan(FOV/2),as=S.W/S.Y,P=new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(u2+n)/(n-u2),-1,0,0,2*u2*n/(n-u2),0]),dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dt(r,goz),-dt(u,goz),dt(f,goz),1]);mv=carp(P,V);kam.f=f;kam.r=r;kam.u=u;kam.t=t;kam.as=as}
const izdus=(x,y,z)=>{const w=mv[3]*x+mv[7]*y+mv[11]*z+mv[15];if(w<=1e-4)return null;return[((mv[0]*x+mv[4]*y+mv[8]*z+mv[12])/w*.5+.5)*S.W,(.5-(mv[1]*x+mv[5]*y+mv[9]*z+mv[13])/w*.5)*S.Y,w]};
const yer=(px,py)=>{const a=(px/S.W*2-1)*kam.as/kam.t,b=(1-py/S.Y*2)/kam.t,d=[0,1,2].map(i=>kam.f[i]+kam.r[i]*a+kam.u[i]*b);if(d[2]>-.02)return null;const s=-goz[2]/d[2];return[goz[0]+d[0]*s,goz[1]+d[1]*s]};
const sinirla=()=>{kam.d=kis(kam.d,.075,sigan()*1.2);kam.x=kis(kam.x,-.56,.56);kam.y=kis(kam.y,-.28,.28);kam.eg=kis(kam.eg,-1.2,.7)};
const BOY=.0098,GUN=[1.5,.75];
// her kişinin yolu: nereden, nereye, ne zaman
const fr=new Float32Array(N*2),to=new Float32Array(N*2),t0=new Float32Array(N).fill(-99),sr=new Float32Array(N).fill(1),R1=new Float32Array(N),R2=new Float32Array(N),vv=new Float32Array(N).fill(1),anlik=new Float32Array(N*6);{let t=7;const r=()=>{t=t*16807%2147483647;return t/2147483647};for(let i=0;i<N;i++){R1[i]=r();R2[i]=r()}}fr.set(DZ[0]);to.set(DZ[0]);
let simdi=performance.now()/1e3,sonBitis=0;
const durum=(i,t)=>{const ax=fr[i*2],ay=fr[i*2+1],dx=to[i*2]-ax,dy=to[i*2+1]-ay,l=Math.hypot(dx,dy),o=i*6;let su=Math.min(sr[i]-.8,.9+l*9);const u=kis((t-t0[i]-R1[i]*.8)/su),e=u*u*(3-2*u),y=Math.sin(Math.PI*e)*(R2[i]-.5)*.3;anlik[o]=ax+dx*e-dy*y;anlik[o+1]=ay+dy*e+dx*y;anlik[o+2]=l>1e-5?dx/l:0;anlik[o+3]=l>1e-5?dy/l:-1;anlik[o+4]=6*u*(1-u)*l/su;anlik[o+5]=e*l};
function yuru(X,sure,mi){const t=simdi=performance.now()/1e3;for(let i=0;i<N;i++){if(mi&&!mi(i))continue;durum(i,t);const x=X[i*2],y=X[i*2+1];if(to[i*2]===x&&to[i*2+1]===y)continue;if(AZ){fr[i*2]=x;fr[i*2+1]=y}else{fr[i*2]=anlik[i*6];fr[i*2+1]=anlik[i*6+1]}to[i*2]=x;to[i*2+1]=y;t0[i]=t;sr[i]=sure}sonBitis=Math.max(sonBitis,AZ?0:t+sure+.1);S.kir=true}
let ciz=()=>{};
if(g){
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(t);g.shaderSource(q,'#version 300 es\nprecision highp float;'+s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(p,q)}g.linkProgram(p);const U={};return{p,u:n=>U[n]??=g.getUniformLocation(p,n)}};
 const PI=prog(`layout(location=0)in vec3 po;layout(location=1)in vec3 no;layout(location=2)in vec3 pa;layout(location=3)in vec4 a;layout(location=4)in vec4 b;layout(location=5)in vec4 c0;layout(location=6)in vec4 d;
 uniform mat4 kam;uniform vec2 gunes;uniform float t,gol,dok,boy,buy;out vec3 n,c;
 void main(){vec2 p=a.xy,yo=a.zw;float yas=c0.w,ox=d.x,oy=d.y,vu=b.w;float bo=boy*(yas<.5?.60+.18*oy:yas>1.5?.92+.05*oy:.95+.12*oy)*mix(.5,buy,vu);if(gol>.5&&vu<.35)bo=0.;
 float yur=min(1.,b.x/(boy*1.1)),fz=b.y/(boy*.62*max(1.,buy*.8))*3.14159+oy*6.28,dur=t*1.6+ox*40.;vec2 on=normalize(vec2(sin(oy*50.)*.9,-1.));yo=normalize(mix(on,yo,smoothstep(.02,.25,yur))+vec2(1e-4,0));
 vec3 v=po,m=no;int k=int(pa.x*16.+.5);
 if(k<=1){float s=sin(fz+float(k)*3.14159)*.62*yur,z=v.z-pa.z;v=vec3(v.x,v.y+sin(s)*-z,pa.z+z*cos(s));}
 if(k>=4&&k<=7){bool sg=(k==5||k==7);float s=-sin(fz+(sg?3.14159:0.))*.55*yur+.03*sin(dur),z=v.z-pa.z,yy=v.y;v=vec3(v.x,yy*cos(s)+sin(s)*-z,pa.z+z*cos(s)+yy*sin(s));}
 v.z+=abs(cos(fz))*.028*yur;if(k>=2)v.y+=(v.z-.4)*.10*yur+(yas>1.5?(v.z-.4)*.16:0.);if(yas<.5&&(k==3||k==8)){v.xy*=1.35;v.z=(v.z-.90)*1.3+.93;}
 mat2 r=mat2(yo.y,-yo.x,yo.x,yo.y);v.xy=r*v.xy;m.xy=r*m.xy;vec3 W=vec3(p,0.)+v*bo;n=m;
 c=c0.rgb;if(k<=1)c=mix(vec3(.035,.045,.065),vec3(.12,.10,.09),oy);if(k==3||k==6||k==7)c=mix(vec3(.80,.52,.36),vec3(.56,.32,.20),ox);if(k==8)c=yas>1.5?vec3(.80,.80,.78):mix(vec3(.022,.014,.01),vec3(.17,.075,.03),oy*oy);
 if(d.z>.5&&(k==2||k==4||k==5))c=mix(c,vec3(.98),dok);c=mix(vec3(dot(c,vec3(.3,.5,.2)))*.30+vec3(.70,.65,.56),c,vu);
 if(gol>.5){W.xy+=W.z*gunes;W.z=.00004;}gl_Position=kam*vec4(W,1.);}`,`in vec3 n,c;uniform float gol;uniform vec2 gunes;uniform vec3 zem;out vec4 o;void main(){if(gol>.5){o=vec4(pow(zem*vec3(.58,.60,.68),vec3(1./2.2)),1);return;}vec3 m=normalize(n),l=normalize(vec3(-gunes,1.));float d=max(0.,dot(m,l));vec3 q=c*(vec3(1.45,1.28,1.05)*d*1.02+mix(vec3(.30,.27,.25),vec3(.46,.52,.62),m.z*.5+.5));q=q/(1.+q*.18);o=vec4(pow(q,vec3(1./2.2)),1);}`);
 const PZ=prog(`out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`,`in vec2 uv;out vec4 o;uniform vec3 goz,f,r,u,zem;uniform vec2 ac;uniform sampler2D M;uniform float hr;float q(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(q(i),q(i+vec2(1,0)),f.x),mix(q(i+vec2(0,1)),q(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 s=uv*2.-1.;vec3 d=normalize(f+r*s.x*ac.x+u*s.y*ac.y);vec3 c=zem*.90;if(d.z<-.001){vec2 p=goz.xy-d.xy*goz.z/d.z;c=zem*(.92+.04*ns(p*14.)+.05*ns(p*90.));vec2 k=vec2(p.x,-p.y)/vec2(1.2,.6)+.5;if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){vec4 m=texture(M,k);c=mix(c,zem*vec3(1.09,1.08,1.07)*(.97+.05*ns(p*90.)),m.r*hr);c=mix(c,vec3(.93,.60,.47),m.g*hr*.55);}}o=vec4(pow(c,vec3(1./2.2))+(q(gl_FragCoord.xy)-.5)*.008,1);}`);
 const PC=prog(`layout(location=0)in vec4 s;layout(location=1)in float il;uniform mat4 kam;uniform vec2 ek;uniform float en,sec;void main(){int i=gl_VertexID;vec2 k=vec2(i==1||i>3?1.:0.,i<2||i==4?-1.:1.);vec4 a=kam*vec4(s.xy,0.,1.),b=kam*vec4(s.zw,0.,1.);if(a.w<.01||b.w<.01||(sec>0.&&abs(il-sec)>.5)){gl_Position=vec4(2,2,2,1);return;}vec2 d=(b.xy/b.w-a.xy/a.w)*ek;d=d/max(length(d),1e-5);vec4 p=k.x<.5?a:b;p.xy+=(vec2(-d.y,d.x)*k.y+d*(k.x*2.-1.)*.5)*en/ek*p.w;gl_Position=p;}`,`uniform vec4 rk;out vec4 o;void main(){o=rk;}`);
 // insan biçimi
 const hd=new Uint16Array(BI,0,4),LOD=[];{let o=8;for(let i=0;i<2;i++){const nv=hd[i*2],ni=hd[i*2+1],vb=g.createBuffer(),ib=g.createBuffer(),va=g.createVertexArray();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,new Int16Array(BI,o,nv*9),g.STATIC_DRAW);o+=nv*18;
  const f=Float32Array;const src=new Int16Array(BI,o-nv*18,nv*9),fl=new f(nv*9);for(let j=0;j<nv*9;j++)fl[j]=src[j]/16000;g.bufferData(g.ARRAY_BUFFER,fl,g.STATIC_DRAW);for(let l=0;l<3;l++){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,36,l*12)}
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(BI,o,ni),g.STATIC_DRAW);o+=ni*2;LOD.push({va,ni})}}
 const KB=g.createBuffer(),KD=new Float32Array(N*16);g.bindBuffer(g.ARRAY_BUFFER,KB);g.bufferData(g.ARRAY_BUFFER,KD.byteLength,g.DYNAMIC_DRAW);
 const bagla=(L,bas)=>{g.bindVertexArray(L.va);g.bindBuffer(g.ARRAY_BUFFER,KB);for(let l=0;l<4;l++){g.enableVertexAttribArray(3+l);g.vertexAttribPointer(3+l,4,g.FLOAT,false,64,bas*64+l*16);g.vertexAttribDivisor(3+l,1)}};
 const dg=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},rn=h=>[1,3,5].map(i=>dg(parseInt(h.slice(i,i+2),16))),RL=RNK.map(rn),RK=new Float32Array(N*3);for(let i=0;i<N;i++){const c=RL[bol[A[i]]],v=.82+.36*R2[i];for(let j=0;j<3;j++)RK[i*3+j]=c[j]*v}
 // sınır çizgileri
 const SG=[];for(const f of IL)for(const h of f.h)for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];SG.push(p[0],p[1],q[0],q[1],f.k)}const cb=g.createBuffer(),cva=g.createVertexArray(),nS=SG.length/5;g.bindVertexArray(cva);g.bindBuffer(g.ARRAY_BUFFER,cb);g.bufferData(g.ARRAY_BUFFER,new Float32Array(SG),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,20,0);g.vertexAttribDivisor(0,1);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,1,g.FLOAT,false,20,16);g.vertexAttribDivisor(1,1);g.bindVertexArray(null);
 // zemin: kara ve seçili il
 const mc=document.createElement('canvas');mc.width=2048;mc.height=1024;const mx=mc.getContext('2d'),MT=g.createTexture(),MW=2048/1.2,yolu=f=>{for(const h of f.h){h.forEach((p,i)=>mx[i?'lineTo':'moveTo'](1024+p[0]*MW,512-p[1]*MW));mx.closePath()}};let mSec=-1;
 const maske=()=>{const k=sec||0;if(k===mSec)return;mSec=k;mx.globalCompositeOperation='source-over';mx.fillStyle='#000';mx.fillRect(0,0,2048,1024);mx.fillStyle=mx.strokeStyle='#f00';mx.lineWidth=1.5;mx.beginPath();for(const f of IL)yolu(f);mx.fill();mx.stroke();if(k){mx.globalCompositeOperation='lighter';mx.fillStyle='#0f0';mx.beginPath();yolu(il[k]);mx.fill()}g.bindTexture(g.TEXTURE_2D,MT);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,mc);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)};
 const zem=[.86,.79,.67];let hrt=1,dkt=0;
 ciz=(t,dt)=>{maske();kameraKur();const h=dz<2?1:0,k=dz===3?1:0;hrt=AZ?h:hrt+kis(h-hrt,-dt*2.5,dt*2.5);dkt=AZ?k:dkt+kis(k-dkt,-dt*1.5,dt*1.5);if(hrt!==h||dkt!==k)S.kir=true;
  // görünen kişileri topla: yakındakiler ince, uzaktakiler kaba biçimle
  const pxB=S.Y*kam.t/2*BOY*S.d,ob=(sec&&!(kim==='yasayan'&&dz===0))||yol?kis((S.W<600?13:21)/(pxB/S.d/kam.d),1,3):1;S.buy=AZ?ob:(S.buy||1)+(ob-(S.buy||1))*Math.min(1,dt*4);if(Math.abs(S.buy-ob)>.01)S.kir=true;else S.buy=ob;let ni=0,nk=0;const yaz=(o,i)=>{const q=i*6;o*=16;KD[o]=anlik[q];KD[o+1]=anlik[q+1];KD[o+2]=anlik[q+2];KD[o+3]=anlik[q+3];KD[o+4]=anlik[q+4];KD[o+5]=anlik[q+5];KD[o+7]=vv[i];KD[o+8]=RK[i*3];KD[o+9]=RK[i*3+1];KD[o+10]=RK[i*3+2];KD[o+11]=yas[i];KD[o+12]=R1[i];KD[o+13]=R2[i];KD[o+14]=hek[i]};
  for(let i=0;i<N;i++){durum(i,t);const hv=vurguMu(i)?1:0;if(vv[i]!==hv){vv[i]=AZ?hv:vv[i]+kis(hv-vv[i],-dt*3,dt*3);S.kir=true}
   const x=anlik[i*6],y=anlik[i*6+1],w=mv[3]*x+mv[7]*y+mv[15],m=w*1.03+BOY*4*kam.t;if(w<kam.d*.02||Math.abs(mv[0]*x+mv[4]*y+mv[12])>m||Math.abs(mv[1]*x+mv[5]*y+mv[13])>m)continue;if(pxB/w*(vv[i]>.5?S.buy:1)>30&&ni<2200)yaz(ni++,i);else yaz(N-++nk,i)}
  if(!g.isContextLost()){g.bindBuffer(g.ARRAY_BUFFER,KB);if(ni)g.bufferSubData(g.ARRAY_BUFFER,0,KD,0,ni*16);if(nk)g.bufferSubData(g.ARRAY_BUFFER,(N-nk)*64,KD,(N-nk)*16,nk*16);
  g.viewport(0,0,cv.width,cv.height);g.disable(g.DEPTH_TEST);g.bindVertexArray(null);g.useProgram(PZ.p);g.uniform3fv(PZ.u('goz'),goz);g.uniform3fv(PZ.u('f'),kam.f);g.uniform3fv(PZ.u('r'),kam.r);g.uniform3fv(PZ.u('u'),kam.u);g.uniform2f(PZ.u('ac'),kam.as/kam.t,1/kam.t);g.uniform3fv(PZ.u('zem'),zem);g.uniform1f(PZ.u('hr'),hrt);g.bindTexture(g.TEXTURE_2D,MT);g.drawArrays(g.TRIANGLES,0,3);
  if(hrt>.01){g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE);g.useProgram(PC.p);g.uniformMatrix4fv(PC.u('kam'),false,mv);g.uniform2f(PC.u('ek'),cv.width/2,cv.height/2);g.bindVertexArray(cva);g.uniform1f(PC.u('sec'),0);g.uniform1f(PC.u('en'),.55*S.d);g.uniform4f(PC.u('rk'),.42,.34,.22,.5*hrt);g.drawArraysInstanced(g.TRIANGLES,0,6,nS);if(sec){g.uniform1f(PC.u('sec'),sec);g.uniform1f(PC.u('en'),1.5*S.d);g.uniform4f(PC.u('rk'),.77,.14,.12,hrt);g.drawArraysInstanced(g.TRIANGLES,0,6,nS)}g.disable(g.BLEND)}
  g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(PI.p);g.uniformMatrix4fv(PI.u('kam'),false,mv);g.uniform2fv(PI.u('gunes'),GUN);g.uniform3fv(PI.u('zem'),zem);g.uniform1f(PI.u('t'),t%1e4);g.uniform1f(PI.u('dok'),dkt);g.uniform1f(PI.u('boy'),BOY);g.uniform1f(PI.u('buy'),S.buy);
  for(const gol of[1,0]){g.uniform1f(PI.u('gol'),gol);if(ni){const L=LOD[gol&&ni>700?1:0];bagla(L,0);g.drawElementsInstanced(g.TRIANGLES,L.ni,g.UNSIGNED_SHORT,0,ni)}if(nk){bagla(LOD[1],N-nk);g.drawElementsInstanced(g.TRIANGLES,LOD[1].ni,g.UNSIGNED_SHORT,0,nk)}}g.bindVertexArray(null)}
  S.yakin=pxB/S.d/kam.d;etiketle()};
}
// ---------- yazılar
const SIRA=[IL.slice().sort((a,b)=>sB[b.k]-sB[a.k]),IL.slice().sort((a,b)=>sA[b.k]-sA[a.k])];
function etiketle(){c2.setTransform(S.d,0,0,S.d,0,0);c2.clearRect(0,0,S.W,S.Y);const L=[],dar=S.W<600,bas=(p,a,b,boyut,hiza='center',iki)=>{c2.font=`800 ${boyut}px Overpass,sans-serif`;const w1=c2.measureText(a).width;c2.font=`600 ${boyut}px Overpass,sans-serif`;const w2=b&&!iki?c2.measureText(' '+b).width:0,w=Math.max(w1+w2,iki?c2.measureText(b).width:0),x0=hiza==='center'?p[0]-w/2:hiza==='right'?p[0]-w:p[0],k=[x0-5,p[1]-boyut*.75,x0+w+5,p[1]+boyut*(iki?1.8:.65)];if(k[0]<2||k[2]>S.W-2||k[1]<2||k[3]>S.Y-2||L.some(q=>q[0]<k[2]&&q[2]>k[0]&&q[1]<k[3]&&q[3]>k[1]))return false;L.push(k);c2.textAlign='left';c2.textBaseline='middle';c2.lineJoin='round';c2.lineWidth=4.5;c2.strokeStyle='#f6eddcee';c2.fillStyle='#13212c';for(const[f,m,x,y]of[[800,a,x0,p[1]],...(b?[[600,(iki?'':' ')+b,iki?x0:x0+w1,iki?p[1]+boyut*1.15:p[1]]]:[])]){c2.font=`${f} ${boyut}px Overpass,sans-serif`;c2.strokeText(m,x,y);c2.fillText(m,x,y)}return true};
 if(dz<2){const kac=(dar?6:13)*Math.max(1,(sigan()/kam.d)**1.6);let n=0;const top={};if(sec)for(let i=0;i<N;i++)if(vurguMu(i)){const k=dz?A[i]:B[i];top[k]=(top[k]||0)+1}
  const LS=yol?[il[A[kisi]],il[B[kisi]]].filter((x,i,q)=>q.indexOf(x)===i):sec?[il[sec],...IL.filter(i=>i.k!==sec&&top[i.k]>1).sort((a,b)=>top[b.k]-top[a.k])]:SIRA[dz];
  for(const i of LS){if(n>=kac)break;const p=izdus(i.o[0],i.o[1],BOY*(1.2+.8*S.buy));if(!p)continue;if(bas([p[0],p[1]-6],i.n,yol?'':say(sec?top[i.k]||0:(dz?sA:sB)[i.k]),i.k===sec?17:dar?12.5:14))n++}}
 else if(dz===2&&bitti())['children','adults','older people'].forEach((a,i)=>{const p=izdus(-.325,D.yasY[i],0);if(p)bas([Math.max(p[0],dar?58:92),p[1]-6],say(D.yas[i]),a,dar?14:18,'right',true)});
 else if(dz===3&&bitti()){const p=izdus(0,-.079,0);if(p)bas(p,say(Math.round(D.hekim/1e4)),'physicians',dar?15:20)}
 if(kisi>=0){const x=anlik[kisi*6],y=anlik[kisi*6+1],p=izdus(x,y,BOY*1.25*S.buy);if(p){c2.fillStyle='#c4231f';c2.strokeStyle='#fff';c2.lineWidth=2;c2.beginPath();c2.moveTo(p[0],p[1]-2);c2.lineTo(p[0]-9,p[1]-18);c2.lineTo(p[0]+9,p[1]-18);c2.closePath();c2.stroke();c2.fill()}}}
const bitti=()=>performance.now()/1e3>sonBitis-.9;
// ---------- döngü
let onc=0,gorunur=true,bekle=0;new IntersectionObserver(L=>{gorunur=L.at(-1).isIntersecting;S.kir=true}).observe(el);
const boyut=()=>{const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h||w===S.W&&h===S.Y&&d===S.d)return;const ilk=!S.W,tam=ilk||kam.d>=sigan()*.93;S.W=w;S.Y=h;S.d=d;for(const c of[cv,us]){c.width=w*d;c.height=h*d}if(tam&&!uc)Object.assign(kam,{x:0,y:.01,d:sigan()});S.kir=true};
const git=(h,sn=1.1)=>{if(AZ||!sn){Object.assign(kam,h);uc=null}else uc={a:{...kam},b:{...kam,...h},t:performance.now()/1e3,sn};S.kir=true};
const tamGoster=sn=>git({x:0,y:dz===3?0:.01,d:dz===3?Math.min(sigan(),sigan()*.62):sigan()*(dz===2?.93:1),yon:.08,eg:0},sn);
function dongu(ms){requestAnimationFrame(dongu);const t=ms/1e3,dt=Math.min(.06,t-onc);onc=t;boyut();if(!S.W||!gorunur||!g)return;
 if(uc){let u=kis((t-uc.t)/uc.sn);const e=u*u*u*(u*(u*6-15)+10);for(const k of['x','y','yon','eg'])kam[k]=kar(uc.a[k],uc.b[k],e);kam.d=Math.exp(kar(Math.log(uc.a.d),Math.log(uc.b.d),e));if(u>=1)uc=null;S.kir=true}
 const canli=!AZ&&(S.yakin||0)>13;if(!S.kir&&t>=sonBitis&&!canli)return;S.kir=false;ciz(t,dt)}
// ---------- girdi
const bulKisi=(px,py,az=13)=>{if((S.yakin||0)*S.buy<az)return-1;let en=1e9,k=-1;for(let i=0;i<N;i++){if(vv[i]<.5)continue;const x=anlik[i*6],y=anlik[i*6+1],p=izdus(x,y,0);if(!p||p[0]<px-60||p[0]>px+60||p[1]<py-4)continue;const q=izdus(x,y,BOY*S.buy*(yas[i]?1.05:.75)),h=p[1]-q[1];if(py>q[1]-3&&py<p[1]+3&&Math.abs(px-(p[0]+q[0])/2)<h*.24+3&&p[2]<en){en=p[2];k=i}}return k};
const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;el.append(ip);const pt=new Map();let bas0=null,kaydi=false,tus=0;const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const yakinlas=(px,py,k)=>{uc=null;kameraKur();const a=yer(px,py);kam.d/=k;sinirla();kameraKur();const b=yer(px,py);if(a&&b){kam.x+=a[0]-b[0];kam.y+=a[1]-b[1]}sinirla();S.kir=true};
const kaydir=(o,p)=>{uc=null;kameraKur();const a=yer(...o),b=yer(...p);if(a&&b){const l=Math.hypot(a[0]-b[0],a[1]-b[1]),s=Math.min(1,kam.d*.5/(l||1));kam.x+=(a[0]-b[0])*s;kam.y+=(a[1]-b[1])*s}sinirla();S.kir=true};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();yakinlas(...nerede(e),Math.exp(-kis(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0024)))},{passive:false});
window.MB?.dok(cv,()=>kam.d<sigan()*.93);cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,nerede(e));bas0=nerede(e);tus=e.button===2||e.shiftKey?2:0;if(pt.size===1)kaydi=false;ip.hidden=true});
cv.addEventListener('pointermove',e=>{const p=nerede(e);if(pt.has(e.pointerId)){const o=pt.get(e.pointerId);
  if(pt.size===1){if(Math.hypot(p[0]-bas0[0],p[1]-bas0[1])>5)kaydi=true;if(kaydi){if(tus){uc=null;kam.yon+=(p[0]-o[0])*.005;kam.eg-=(p[1]-o[1])*.004;sinirla();S.kir=true}else kaydir(o,p)}}
  else if(pt.size===2){kaydi=true;const d=[...pt].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-d[0],o[1]-d[1]),b=Math.hypot(p[0]-d[0],p[1]-d[1]),or=[(o[0]+d[0])/2,(o[1]+d[1])/2],yr=[(p[0]+d[0])/2,(p[1]+d[1])/2];let ac=Math.atan2(p[1]-d[1],p[0]-d[0])-Math.atan2(o[1]-d[1],o[0]-d[0]);if(ac>Math.PI)ac-=2*Math.PI;if(ac<-Math.PI)ac+=2*Math.PI;kam.yon-=ac;if(a>8)yakinlas(...yr,b/a);kaydir(or,yr)}
  pt.set(e.pointerId,p);return}
 if(e.pointerType==='touch')return;const k=bulKisi(...p);let h='';if(k>=0)h=dz===3&&hek[k]?'<b>Physician</b>10,000 physicians':`<b>From ${il[A[k]].n}</b>Lives ${de(il[B[k]].n)}`;else if(dz<2){const y=yer(...p),i=y&&ilBul(...y);if(i)h=`<b>${i.n}</b>${say(sB[i.k])} live here, ${say(sA[i.k])} are from here`}
 cv.style.cursor=h?'pointer':'grab';if(h){ip.innerHTML=h;ip.hidden=false;const w=ip.offsetWidth,y=ip.offsetHeight;ip.style.transform=`translate(${kis(p[0]+16,8,S.W-w-8)}px,${p[1]+20+y>S.Y?p[1]-y-12:p[1]+20}px)`}else ip.hidden=true});
const bitir=e=>{if(!pt.has(e.pointerId))return;const p=nerede(e);pt.delete(e.pointerId);if(kaydi||e.type!=='pointerup'||pt.size)return;const k=bulKisi(...p);if(k>=0&&!(dz===3&&hek[k]))return kisiSec(k);if(dz>1)return;const y=yer(...p),i=y&&ilBul(...y);i?ilSec(i.k):sec||kisi>=0?ilSec(null):0};
cv.addEventListener('pointerup',bitir);cv.addEventListener('pointercancel',bitir);cv.addEventListener('pointerleave',()=>ip.hidden=true);cv.addEventListener('dblclick',e=>yakinlas(...nerede(e),1.8));
cv.addEventListener('keydown',e=>{const s=70,o=[S.W/2,S.Y/2],a={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(a&&e.shiftKey){kam.yon-=a[0]*.002;kam.eg-=a[1]*.002;sinirla();S.kir=true}else if(a)kaydir(o,[o[0]+a[0],o[1]+a[1]]);else if(e.key==='+'||e.key==='=')yakinlas(...o,1.4);else if(e.key==='-')yakinlas(...o,1/1.4);else if(e.key==='0')tamGoster();else return;e.preventDefault()});
const z=document.createElement('div');z.className='yakin';z.innerHTML='<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="The whole crowd" title="The whole crowd"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';el.append(z);
{const orta=k=>{kameraKur();const p=yer(S.W/2,S.Y*.55)||[kam.x,kam.y];git({d:kis(kam.d/k,.075,sigan()*1.2),x:p[0],y:p[1]},.45)};z.children[0].onclick=()=>orta(1.9);z.children[1].onclick=()=>orta(1/1.9);z.children[2].onclick=()=>tamGoster()}

// ---------- yan yazı
const a=$('#a');$('#leg').innerHTML=BAD.map((b,i)=>`<span><i style="background:${RNK[i]}"></i>${b}</span>`).join('');
const durYaz=()=>{const d=$('#dur');d.hidden=!sec&&!yol;if(d.hidden)return;const ad=il[sec]?.n;d.textContent=yol?`From ${il[A[kisi]].n}, living ${de(il[B[kisi]].n)}`:kim==='kayitli'?(dz?`People from ${ad}, back home`:`People from ${ad}, where they live today`):(dz?`People living ${de(ad)}, back home`:`People living ${de(ad)} today`)};
const dugme=()=>{$$('#duzen button').forEach((b,i)=>b.setAttribute('aria-pressed',i===dz));durYaz()};
function panel(){
 if(yol){const p=A[kisi],q=B[kisi],n=D.kisi.find(x=>x[0]===p&&x[1]===q)[2];a.innerHTML=`<div class="bas"><h2>${p===q?`${il[p].n}`:`${il[p].n}, ${il[q].n}`}</h2><button class="kapa" aria-label="Close">×</button></div><p class="buyuk">${say(m(p,q))}</p><p>citizens are from ${il[p].n} and live ${de(il[q].n)}. In this crowd: ${say(n)}.</p><div class="sec" style="margin-top:14px"><button data-g="${p}">${il[p].n}</button>${p!==q?`<button data-g="${q}">${il[q].n}</button>`:''}</div>`}
 else if(sec){const k=sec,ad=il[k].n,ka=kim==='kayitli',top=ka?gA[k]:gB[k],kal=m(k,k),L=IL.filter(i=>i.k!==k).map(i=>({id:i.k,a:i.n,v:ka?m(k,i.k):m(i.k,k),c:RNK[bol[ka?k:i.k]]})).sort((x,y)=>y.v-x.v).slice(0,12);
  a.innerHTML=`<div class="bas"><h2>${ad}</h2><button class="kapa" aria-label="Close">×</button></div><div class="sec" id="kim" role="group" aria-label="Who"><button data-v="kayitli" aria-pressed="${ka}">From here <b>${say(sA[k])}</b></button><button data-v="yasayan" aria-pressed="${!ka}">Living here <b>${say(sB[k])}</b></button></div>
  <p class="buyuk">${yuz((ka?top-kal:kal)/top*100,0)}</p><p>${ka?`of the ${say(top)} citizens from ${ad} live in other provinces.`:`of the ${say(top)} citizens living ${de(ad)} are from ${ad}.`}</p>${AZ?'':'<button type="button" class="dugme" id="izle">Watch again</button>'}
  <h3>${ka?'Where most of them live':'Where most of them are from'}</h3>${cubuklar(L,{tik:true})}`}
 else if(dz===0)a.innerHTML=`<p class="buyuk">${say(N)} people</p><p>stand in for ${say(D.yurttas)} citizens. ${say(disarda)} of them live outside their home province.</p><h3>Most crowded provinces</h3>${cubuklar(SIRA[0].slice(0,12).map(i=>({id:i.k,a:i.n,v:sB[i.k]})),{tik:true})}`;
 else if(dz===1){const F=IL.map(i=>({id:i.k,a:i.n,v:sA[i.k]-sB[i.k]})).sort((x,y)=>y.v-x.v);a.innerHTML=`<p class="buyuk">${say(disarda)} people</p><p>set off and arrived home. İstanbul went from ${say(sB[34])} people to ${say(sA[34])}.</p><h3>Biggest gains</h3>${cubuklar(F.slice(0,8).map(x=>({...x,c:'#2f7d53'})),{tik:true,yaz:v=>'+'+say(v)})}<h3>Biggest losses</h3>${cubuklar(F.slice(-8).reverse().map(x=>({...x,v:-x.v})),{tik:true,yaz:v=>'−'+say(v)})}`}
 else if(dz===2)a.innerHTML=`<p class="buyuk">${D.yasPay.map(v=>say(v)).join(', ')}</p><p>Of every 100 people, ${say(D.yasPay[0])} are children (0–14), ${say(D.yasPay[1])} are aged 15–64 and ${say(D.yasPay[2])} are 65 or older.</p><h3>In this crowd</h3>${cubuklar([['Children',0],['Ages 15–64',1],['65 and older',2]].map(([x,i])=>({a:x,v:D.yas[i]})))}<p class="kay">For ages province by province, see the <a href="../yas/">age map</a>.</p>`;
 else a.innerHTML=`<p class="buyuk">${say(Math.round(D.hekim/1e4))} physicians</p><p>in a country of ${say(N)} people. The real number is ${say(D.hekim)} (2025), not counting dentists.</p><p>That is ${say(86092168/D.hekim)} people per physician.</p><p class="kay">For physicians province by province, see the <a href="../doktor/">doctors map</a>.</p>`;
 const kp=$('.kapa',a);if(kp)kp.onclick=()=>ilSec(null);$$('.cubuk button',a).forEach(b=>b.onclick=()=>ilSec(+b.dataset.v));$$('[data-g]',a).forEach(b=>b.onclick=()=>ilSec(+b.dataset.g));const kq=$('#kim',a);if(kq)secenek(kq,v=>{kim=v;panel();oynat();kaydet()});const iz=$('#izle',a);if(iz)iz.onclick=oynat;a.scrollTop=0;dugme()}
// seçilenler önce memleketine, sonra bugün yaşadığı yere yürür
function oynat(){clearTimeout(sahneZ);if(dz>1||AZ){dz=0;yuru(DZ[0],3);dugme();return}for(let i=0;i<N;i++)if(!vurguMu(i)&&to[i*2]!==DZ[0][i*2]){yuru(DZ[0],2.2,j=>!vurguMu(j));break}
 dz=1;dugme();yuru(DZ[1],2.4,vurguMu);sahneZ=setTimeout(()=>{if(!sec)return;dz=0;dugme();yuru(DZ[0],3.6,vurguMu)},3300)}
function ilSec(k,ses){clearTimeout(sahneZ);const vardi=dz>1;sec=k&&il[k]?k:null;kisi=-1;yol=false;ip.hidden=true;if(!sec){if(dz>1){panel();kaydet();return}yuru(DZ[dz],2.4);panel();kaydet();return}
 if(vardi){dz=0;yuru(DZ[0],2)}panel();if(!ses)tamGoster(1.2);oynat();kaydet();if(innerWidth<=860&&!ses)el.scrollIntoView({behavior:AZ?'auto':'smooth',block:'nearest'})}
function kisiSec(k){clearTimeout(sahneZ);kisi=k;yol=true;sec=null;panel();kaydet()}
function diz(d,sn){clearTimeout(sahneZ);const il0=sec;if(il0&&d<2){dz=d;dugme();yuru(DZ[d],3,vurguMu);S.kir=true;return}sec=null;kisi=-1;yol=false;dz=d;yuru(DZ[d],2.8);tamGoster(1.8);panel();kaydet()}
secenek($('#duzen'),v=>diz(AD.indexOf(v)));
arama($('#ara'),{yer:'Type a province',ad:'Search provinces',liste:()=>IL.map(i=>({a:i.n,b:`${say(sA[i.k])} people`,v:i.k})),sec:v=>ilSec(v)});
tablo($('#t'),{sutun:[{b:'Province',v:i=>i.n},{b:'Living there today',v:i=>sB[i.k],y:i=>say(sB[i.k]),sayi:true},{b:'From there',v:i=>sA[i.k],y:i=>say(sA[i.k]),sayi:true},{b:'Difference',v:i=>sA[i.k]-sB[i.k],y:i=>{const f=sA[i.k]-sB[i.k];return f>0?'+'+say(f):f<0?'−'+say(-f):'0'},sayi:true}],veri:()=>IL,sira:3,tikla:i=>{ilSec(i.k);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})}});
$('#n').innerHTML=notlar([{b:'What does “home” mean?',m:'Here home is the province where a person’s family is registered. It may differ from the place of birth. A married woman’s record moves to her husband’s family register, so these numbers are not an exact answer to “where are you from?”.'},{b:'Each figure is 10,000 citizens',m:'If far fewer than 10,000 people link two provinces, they may not appear in the crowd. The numbers in the side panel are the real ones, not rounded.'},{b:'Why are foreigners missing?',m:'Only citizens have a province of family registration. The age shares and the people-per-physician figure cover everyone living in Turkey.'},{b:'Why does İstanbul spill over its borders?',m:'Almost one in five figures lives in İstanbul. At equal spacing they do not fit inside the province.'},{b:'Are the people real?',m:'No. The province, home and age numbers are real; the faces, the routes and who is a child are illustrative. Ages were assigned using each province’s own age shares.'},{b:'Turning the map',m:'Zoom in and you drop down among the people. Turn the view with the right mouse button or two fingers, and tap a person to see where they are from.'}]);

// ---------- açılış
const cozAdres=()=>{const q=new URLSearchParams(location.hash.slice(1));return{il:+q.get('il')||null,kim:q.get('kim'),d:Math.max(0,AD.indexOf(q.get('d')))}};
const adrestenAc=()=>{const q=cozAdres();if(q.il&&il[q.il]){kim=q.kim==='yasayan'?'yasayan':'kayitli';ilSec(q.il,1)}else if(q.d)diz(q.d);else return false;return true};
$('.yuk').remove();if(!g){const p=document.createElement('p');p.className='kutu';p.style.cssText='position:absolute;inset:auto 14px 80px';p.textContent='Your browser cannot draw this map. All the numbers are in the table below.';el.append(p)}
boyut();Object.assign(kam,{x:0,y:.01,d:sigan()});requestAnimationFrame(dongu);document.fonts?.ready.then(()=>S.kir=true);
if(!adrestenAc()){panel();if(!AZ&&g){Object.assign(kam,{x:-.03,y:-.045,d:.115,yon:.5});const t=performance.now()/1e3;for(let i=0;i<N;i++){fr[i*2]=DZ[0][i*2]-.02-R1[i]*.02;fr[i*2+1]=DZ[0][i*2+1]-.012;t0[i]=t;sr[i]=3.2}sonBitis=t+3.4;setTimeout(()=>{if(!sec&&!yol&&!dz&&kam.d<.13)tamGoster(2.4)},900)}}
addEventListener('hashchange',()=>{if(!adrestenAc()&&!location.hash)ilSec(null)});
// görsel çeken araçlar için
window.HARITA={yenidenSigdir(){uc=null;S.W=0;boyut();Object.assign(kam,{x:0,y:.01,d:sigan(),yon:.08,eg:0});S.kir=true},git,kam,S,diz,ilSec};
