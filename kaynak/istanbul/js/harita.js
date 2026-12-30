/* 3B altıgen harita: arazi, su, ağaç/yapı örnekleri, hatlar, kamera ve seçim. x = doğu (km), z = −kuzey (km). */
'use strict';
/* süsler dosyası sayfaya eklenmemişse burada çağrılır (etiket varsa bu satır bir şey yapmaz) */
if(typeof Susler==='undefined'&&document.currentScript?.src)document.write(`<script src="${new URL('susler.js',document.currentScript.src)}"><\/script>`);
if(document.currentScript?.src&&!document.querySelector('link[href*="harita-susler"]')){const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('../css/harita-susler.css',document.currentScript.src);document.head.append(l)}
const Harita=(()=>{
const YK=3.2,TB=.1;const LACI='#0c1626',KAGIT='#dccb9f';let donus=null,araziMi=1,dilS=null;let R,sc,cam,cv,hexG,hexMat,su,agac,yapi,gr={},H,W,rr,NC,NR,X0,Y0,at,ref,ort,boy;
const kam={x:4,z:0,d:62,yaw:0,p:.98};let hed=null,kirli=1,oncekiT=0;const dinle=[];
const mobil=matchMedia('(pointer:coarse)').matches||innerWidth<760;const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hexXY=id=>{const c=id%NC,r=(id/NC)|0;return[X0+c*W+(r&1)*W/2,Y0+r*1.5*rr]};
const yuk=el=>TB+el/1000*YK;
function idAt(x,y){ // dünya → hex dizini
  let r=Math.round((y-Y0)/(1.5*rr)),b=-1,bd=9;
  for(let q=r-1;q<=r+1;q++){if(q<0||q>=NR)continue;const o=(q&1)*W/2;const c=Math.round((x-X0-o)/W);if(c<0||c>=NC)continue;const dx=X0+c*W+o-x,dy=Y0+q*1.5*rr-y,d=dx*dx+dy*dy;if(d<bd){bd=d;b=q*NC+c}}
  return b<0?-1:ref[b];
}
const komsu=id=>{const c=id%NC,r=(id/NC)|0,o=r&1;return[[c+1,r],[c+o,r+1],[c-1+o,r+1],[c-1,r],[c-1+o,r-1],[c+o,r-1]].map(([a,b])=>a<0||b<0||a>=NC||b>=NR?-1:ref[b*NC+a])};
const ara=(i,s)=>{let x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
const RT={1:[52,138,146],2:[48,97,58],3:[98,134,70],4:[136,166,78],5:[200,178,96],6:[190,166,138],7:[150,143,138],8:[216,196,150],9:[142,144,146],10:[96,150,92]};
function araziRenk(i){const h=H,t=h.tur[i],e=h.el[i];let c=RT[t]||RT[4];const n=ara(i,1);
  if(t===6)c=mix([196,180,150],[166,143,128],h.yapi[i]/255);
  c=mix(c,[70,82,58],Math.min(.35,e/900));c=c.map(v=>v*(.92+.16*n));if(h.nehir[i])c=mix(c,[70,140,160],.55);return c}

/* ortak değişkenler: bütün gereçler aynı nesneleri kullanır, kip değişimi tek atamadır */
const U={sis:{value:null},ps:{value:0},dk:{value:1},alan:{value:null},tip:{value:null},gur:{value:null},al:{value:null},zaman:{value:0},pxk:{value:.001}};
const GL=`uniform sampler2D alan,gur;uniform vec4 al;uniform float ps,zaman,pxk;uniform vec3 sis;
float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float sol(float olcek,float px){return 1.-smoothstep(.22,.62,px/olcek);}
vec3 kagit(vec2 p,float px){float a=texture2D(gur,p*.011).r,b=texture2D(gur,p*.047+.3).a,f=texture2D(gur,vec2(p.x*.9,p.y*.21)).b;float t=.90+.12*a+.07*b+(f-.5)*.10;vec3 k=vec3(.915,.835,.665)*t;return mix(k,k*vec3(.86,.74,.56),smoothstep(.66,.95,a*.6+b*.5)*.55);}
vec3 deniz(vec2 p,float d,float F,float px){
 vec4 n=texture2D(gur,p*.043+zaman*vec2(.0016,.0009)),m=texture2D(gur,p*.171-zaman*vec2(.003,.0042));float ac=1.-smoothstep(.12,.75,F);vec3 c;
 if(ps>.5){vec3 k=kagit(p,px);c=k*mix(vec3(.80,.905,.90),vec3(.90,.95,.92),smoothstep(0.,9.,d));c*=1.-.17*exp(-d*1.5)*ac;
  float e=d+(n.r-.5)*.16,s=0.;for(int i=0;i<5;i++){float q=float(i),r=.30+q*.46+q*q*.055,g=.017+px*.62;s=max(s,(1.-smoothstep(g*.55,g*1.25,abs(e-r)))*(.62-.115*q));}
  c=mix(c,vec3(.24,.24,.20),s*ac*(.70+.5*m.b));
  vec2 h=vec2(3.4,2.3),y=p/h;y.x+=.5*mod(floor(y.y),2.);vec2 id=floor(y);y=(fract(y)-.5)*h;float z=ha(id+7.);y-=vec2(z-.5,ha(id+3.)-.5)*vec2(1.6,1.);
  float w=abs(y.y-abs(sin(y.x*4.2))*.17),dl=(1.-smoothstep(.02+px*.5,.035+px*1.1,w))*step(abs(y.x),.74)*step(z,.42)*smoothstep(3.2,4.6,d);c=mix(c,vec3(.30,.33,.27),dl*.42*sol(1.1,px));
  return mix(c,sis,.35*smoothstep(8.,12.,d));}
 c=mix(vec3(.24,.68,.67),vec3(.085,.43,.52),smoothstep(0.,.85,d));c=mix(c,vec3(.052,.27,.385),smoothstep(.6,3.2,d));c=mix(c,vec3(.046,.15,.245),smoothstep(2.4,7.5,d));c=mix(c,vec3(.047,.086,.149),smoothstep(6.,12.,d));
 c*=.90+.22*n.r;c+=vec3(.05,.10,.11)*smoothstep(.60,.82,m.r*.6+n.a*.45)*exp(-d*.16);
 float g=.007+px*.62,e=d+(m.r-.5)*.10,f=fract(e*2.3-zaman*.10),w=abs(f-.5)/2.3;
 c+=vec3(.34,.44,.42)*(1.-smoothstep(g*.6,g*1.6,w))*exp(-d*1.25)*smoothstep(.10,.3,d)*smoothstep(.32,.58,n.a+m.b*.25)*ac;
 c+=vec3(.17,.33,.31)*exp(-d*3.8)*ac*(.45+.55*smoothstep(.006,.05,px));c=mix(c,vec3(.93,.99,.95),(1.-smoothstep(.012+px*.4,.045+px*.95,e+.02))*.86*ac);
 return mix(c,sis,smoothstep(.25,1.,F)*.92);}`;
const vs=`attribute vec3 ip;attribute vec4 c0;attribute vec4 c1;attribute vec4 ek;attribute vec2 kim;attribute float yk;uniform float t,ut;
varying vec3 vC;varying vec2 vL;varying vec2 vW;varying float vY;varying vec4 vE;varying vec2 vK;varying float vF;varying float vS;varying float vTop;
void main(){float h=mix(ip.y,yk,ut);vec3 p=position;vTop=step(.5,p.y);p.y=p.y>.5?h:-.05;p.x+=ip.x;p.z+=ip.z;vL=position.xz;vW=vec2(p.x,-p.z);vY=p.y;vC=mix(c0.rgb,c1.rgb,t);vS=mix(c0.a,c1.a,t);vE=ek;vK=kim;vec4 m=modelViewMatrix*vec4(p,1.);vF=-m.z;gl_Position=projectionMatrix*m;}`;
const fs=`precision highp float;varying vec3 vC;varying vec2 vL;varying vec2 vW;varying float vY;varying vec4 vE;varying vec2 vK;varying float vF;varying float vS;varying float vTop;
uniform float R,uz,dk;uniform vec2 sec,ust;uniform sampler2D tip;uniform vec4 hx;
${GL}
float kenar(float bit,float k){return mod(floor(bit/pow(2.,k)+.001),2.);}
vec2 petek(vec2 p){float r=floor((p.y-hx.y)/hx.w);vec2 a,b;a.y=hx.y+r*hx.w;b.y=a.y+hx.w;float o=hx.x+mod(r,2.)*hx.z*.5,q=hx.x+mod(r+1.,2.)*hx.z*.5;a.x=o+floor((p.x-o)/hx.z+.5)*hx.z;b.x=q+floor((p.x-q)/hx.z+.5)*hx.z;return distance(p,a)<distance(p,b)?a:b;}
mat2 don(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 arazi(vec2 p,float own,float px){
 vec4 g=texture2D(gur,p*.21),b=texture2D(gur,p*.033);vec2 wr=(vec2(g.r,g.a)-.5)*.28,ww=(texture2D(gur,p*1.05).ra-.5)*.075*sol(.10,px);vec4 T=texture2D(tip,(petek(p+wr+ww)-al.xy)/al.zw);float t=floor(T.r*25.5+.5),yg=T.g;if(t<1.5)t=max(own,2.);
 float br=g.r*.6+b.a*.4,i;vec3 c;
 if(t<2.5){ // orman: öbek öbek taç, kuzeybatıdan ışık
  c=mix(vec3(.125,.285,.165),vec3(.255,.43,.20),smoothstep(.25,.8,br));vec2 q=p*.50;float k=texture2D(gur,q).g,l=k-texture2D(gur,q+vec2(-.008,.008)).g;c*=mix(1.,.58+.62*k,sol(.10,px));c+=vec3(.42,.46,.22)*l*sol(.09,px)*.8;}
 else if(t<3.5){c=mix(vec3(.36,.47,.23),vec3(.53,.58,.31),br);float k=texture2D(gur,p*.62+.37).g;c=mix(c,vec3(.19,.34,.17),smoothstep(.45,.75,k)*.62*sol(.10,px));}
 else if(t<4.5){c=mix(vec3(.43,.59,.24),vec3(.66,.72,.37),smoothstep(.2,.8,br));float f=texture2D(gur,vec2(p.x*.35+p.y*.2,p.y*1.5-p.x*.5)).r;c*=1.+(f-.5)*.26*sol(.16,px);}
 else if(t<5.5){ // tarla yamaları
  vec2 q=p+wr*.7,rg=floor(q/1.75+b.ra*.8);float h=ha(rg);q=don(h*3.1416)*q;float en=.24+.10*ha(rg+9.),bo=.40+.22*ha(rg+4.),sr=floor(q.y/en);q.x+=ha(vec2(sr,h*50.))*bo;vec2 id=vec2(floor(q.x/bo),sr);i=ha(id+h*91.);
  c=i<.22?vec3(.86,.74,.39):i<.42?vec3(.77,.63,.31):i<.58?vec3(.56,.65,.28):i<.70?vec3(.40,.55,.25):i<.85?vec3(.68,.51,.32):vec3(.89,.83,.57);c*=.93+.14*fract(i*37.);
  float yn=ha(id+3.)<.62?q.y:q.x;c*=1.+.13*sin(yn*122.)*sol(.052,px);vec2 e=abs(fract(vec2(q.x/bo,q.y/en))-.5);float ed=min((.5-e.x)*bo,(.5-e.y)*en);c=mix(c,vec3(.29,.36,.17),(1.-smoothstep(.006,.016+px,ed))*.72*sol(.24,px));c=mix(c,vec3(.78,.67,.38),.45*smoothstep(.10,.32,px));}
 else if(t<7.5){ // kent ve sanayi: ada ada çatı
  bool sn=t>6.5;vec3 yer=sn?vec3(.60,.565,.53):mix(vec3(.80,.735,.60),vec3(.735,.65,.54),yg);yer*=.93+.14*br;vec2 rg=floor(p/1.25+b.ar*.9);float h=ha(rg+2.);vec2 q=don(h*1.57)*p,o=sn?vec2(.20,.13):vec2(.098,.070);float sr=floor(q.y/o.y);q.x+=ha(vec2(sr,h*31.))*o.x*.5;vec2 id=vec2(floor(q.x/o.x),sr),e=fract(q/o)-.5;i=ha(id+h*57.);
  float dl=step(ha(id+11.),sn?.8:.22+yg*.85);vec3 ct=sn?mix(vec3(.62,.65,.67),vec3(.50,.52,.55),i):(i<.40?vec3(.735,.475,.36):i<.66?vec3(.80,.60,.47):i<.86?vec3(.86,.79,.67):vec3(.63,.60,.575));ct*=e.y>0.?1.06:.91;
  float kt=step(abs(e.x),.36)*step(abs(e.y),.33),gl=step(abs(e.x-.05),.38)*step(abs(e.y+.08),.36);vec3 bah=mix(yer,vec3(.45,.55,.28),sn?.1:.62*(1.-yg)*step(.4,i));vec3 k=dl>.5?mix(mix(yer*.97,yer*.60,gl),ct,kt):bah;
  vec3 ort=mix(yer,sn?vec3(.55,.555,.56):vec3(.74,.585,.47),.42);ort=mix(ort,vec3(.50,.57,.33),sn?0.:.5*(1.-smoothstep(.12,.42,yg)));c=mix(ort*(.95+.10*ha(floor(p/.21))),k,sol(.045,px)*(.66+.34*sol(.022,px)));}
 else if(t<8.5){float f=sin((p.x*.6+p.y+g.r*.7)*34.);c=vec3(.87,.79,.58)*(.94+.12*br)*(1.+.06*f*sol(.18,px));}
 else if(t<9.5){float k=texture2D(gur,p*.4).g;c=mix(vec3(.42,.42,.43),vec3(.68,.67,.64),br*.6+k*.4);}
 else{c=mix(vec3(.30,.52,.33),vec3(.50,.62,.33),br);c=mix(c,vec3(.20,.50,.52),smoothstep(.60,.70,g.a)*.75);}
 return c;}
void main(){vec3 c=vC;float w=R*.8660254,ks=max(w-max(max(abs(vL.x),abs(dot(vL,vec2(.5,.8660254)))),abs(dot(vL,vec2(.5,-.8660254)))),0.),px=vF*pxk*1.25,own=floor(vE.w+.5),lw=mix(.014,.055,uz)*(ps>.5?1.15:1.),tepe=step(.99,vTop),yan=1.-smoothstep(.35,.95,vTop);
 vec4 A=texture2D(alan,(vW-al.xy)/al.zw);float F=A.a;bool disi=vK.x>254.,gol=own<1.5;
 if(gol)c=deniz(vW,A.r*A.r*12.,F,px);
 else{float sh=(A.b-.5)*2.;
  if(dk>.5){vec3 a=arazi(vW,own,px);float rv=smoothstep(.40,.52,A.g)*tepe;
   if(ps>.5){vec3 k=kagit(vW,px);a=mix(a,vec3(dot(a,vec3(.3,.55,.15))),.22)*1.28+.13;c=k*mix(vec3(1.),a,.55);c=mix(c,k*vec3(.60,.74,.76),rv*.85);c*=1.+min(sh,0.)*.42+max(sh,0.)*.10;
    float hy=abs(fract((vW.x*.8+vW.y*.6)*5.5+A.a)-.5);c=mix(c,vec3(.33,.22,.13),(1.-smoothstep(.06,.17,hy))*smoothstep(.22,.75,-sh)*.42*sol(.17,px)*(.25+.75*smoothstep(.005,.014,px)));}
   else{a=mix(a,vec3(.16,.50,.58),rv*.9);c=a*(1.+max(sh,0.)*.24+min(sh,0.)*.60);c=mix(c,c*vec3(.80,.92,1.12),clamp(-sh,0.,1.)*.6);c+=vec3(.05,.04,.01)*max(sh,0.);}
  }else if(ps>.5){vec3 k=kagit(vW,px);c=c*mix(vec3(1.05),k/vec3(.90,.84,.72),.62);}
  c*=mix(1.,ps>.5?.70:.58,yan*(1.-uz*.7));
  if(disi){float s=mix(.34,1.,smoothstep(0.,.80,F));if(dk<.5&&ps<.5)s=max(s,.55);c=mix(c,sis,s);}
 }
 c*=1.+(ps>.5?.05:.11)*(1.-uz)*(smoothstep(0.,.045,ks)-.5)*tepe*(gol?.3:1.);
 if(vS>.2){float s=step(.5,fract((vL.x+vL.y)*9.));c=mix(c,c*.86+.05,s*.75*vS);}
 bool ic=sec.x>=0.&&abs(vK.x-sec.x)<.5&&(sec.y<0.||abs(vK.y-sec.y)<.5);
 if(ks<lw*2.2){float dI=9.,dM=9.,dK=9.;for(int j=0;j<6;j++){float k=float(j),a=k*1.0471976,d=w-dot(vL,vec2(cos(a),-sin(a)));if(kenar(vE.x,k)>.5)dI=min(dI,d);if(kenar(vE.y,k)>.5)dM=min(dM,d);if(kenar(vE.z,k)>.5)dK=min(dK,d);}
  float el=ps>.5?.62+.75*texture2D(gur,vW*.6).r:1.,yz=disi?1.-smoothstep(.1,.6,F):1.;
  if(dM<lw*.7*el)c=mix(c,ps>.5?vec3(.36,.24,.14):vec3(.05,.09,.13),.45*(1.-uz));
  if(dK<lw*(ps>.5?1.25*el:1.))c=mix(c,ps>.5?vec3(.20,.13,.08):vec3(.98,.96,.86),(ps>.5?.92:.72)*yz*(.25+.75*tepe));
  if(dI<lw*el&&(vTop>.9||vY<1.8))c=mix(c,ps>.5?vec3(.27,.15,.08):vec3(.03,.06,.10),(ps>.5?.85:.86)*yz*(.45+.55*tepe));
  if(ic&&(sec.y<0.?dI:min(dI,dM))<lw*1.9){c=ps>.5?vec3(.66,.13,.08):vec3(1.,.96,.82);ic=false;}
  else if(ic)c=c*1.12+.03;
 }else if(ic)c=c*1.12+.03;
 if(sec.x>=0.&&!(abs(vK.x-sec.x)<.5&&(sec.y<0.||abs(vK.y-sec.y)<.5)))c=ps>.5?mix(c,sis,.38):c*.74;
 if(ust.x>=0.&&abs(vK.x-ust.x)<.5&&(ust.y<0.||abs(vK.y-ust.y)<.5))c=c*1.1+.04;
 c=mix(c,sis,smoothstep(150.,330.,vF)*.8);gl_FragColor=vec4(c,1.);}`;

function hexKur(){
  const h=H,n=h.n,g=new THREE.InstancedBufferGeometry(),v=[],ix=[];
  for(const[y,s]of[[1,.975],[0,1.0]])for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;v.push(Math.cos(a)*rr*s,y,-Math.sin(a)*rr*s)}
  for(let k=1;k<5;k++)ix.push(0,k,k+1);for(let k=0;k<6;k++){const b=(k+1)%6;ix.push(k,k+6,b,b,k+6,b+6)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);
  const ip=new Float32Array(n*3),c0=new Uint8Array(n*4),c1=new Uint8Array(n*4),ek=new Float32Array(n*4),kim=new Float32Array(n*2),yk=new Float32Array(n);at={ip,c0,c1,ek,kim,yk};
  boy=new Float32Array(n);
  for(let i=0;i<n;i++){const[x,y]=hexXY(h.id[i]);const e=h.tur[i]===1?.06+h.el[i]/1000*YK:yuk(h.el[i])+(h.tur[i]===2?.015:0);boy[i]=e;ip.set([x,e,-y],i*3);yk[i]=e;kim[i*2]=h.ilce[i];kim[i*2+1]=h.mah[i];
    let a=0,b=0,k=0;komsu(h.id[i]).forEach((j,q)=>{if(j<0)k|=1<<q;else{if(h.ilce[j]!==h.ilce[i])a|=1<<q;else if(h.mah[j]!==h.mah[i])b|=1<<q}});if(h.ilce[i]===255)k=0;ek.set([a,b,k,h.tur[i]],i*4)}
  const A=(k,a,s,nrm)=>{const q=new THREE.InstancedBufferAttribute(a,s,nrm);g.setAttribute(k,q);return q};
  A('ip',ip,3);at.a0=A('c0',c0,4,true);at.a1=A('c1',c1,4,true);A('ek',ek,4);A('kim',kim,2);at.ay=A('yk',yk,1);g.instanceCount=n;
  hexMat=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,uniforms:{...U,hx:{value:new THREE.Vector4(X0,Y0,W,1.5*rr)},t:{value:1},ut:{value:0},R:{value:rr},uz:{value:1},sec:{value:new THREE.Vector2(-1,-1)},ust:{value:new THREE.Vector2(-1,-1)}}});
  hexG=new THREE.Mesh(g,hexMat);hexG.frustumCulled=false;sc.add(hexG);
}
/* düzgün ızgarada alan dokusu: R kıyıya uzaklık (karekök, 12 km), G dere, B yamaç ışığı, A il sınırına uzaklık (16 km) */
let uzakF,GX,GY,GN,GM,GS,elG;
function uzaklik(m,N,M){ // kesin öklit uzaklığı (Felzenszwalb), ızgara adımı cinsinden
  const B=1e9,f=new Float32Array(N*M),n=Math.max(N,M),g=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1);for(let i=0;i<N*M;i++)f[i]=m[i]?0:B;
  const bir=(o,ad,L)=>{for(let q=0;q<L;q++)g[q]=f[o+q*ad];let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=1;q<L;q++){let s=((g[q]+q*q)-(g[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((g[q]+q*q)-(g[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=1e20}k=0;for(let q=0;q<L;q++){while(z[k+1]<q)k++;const a=q-v[k];f[o+q*ad]=a*a+g[v[k]]}};
  for(let x=0;x<N;x++)bir(x,N,M);for(let y=0;y<M;y++)bir(y*N,1,N);for(let i=0;i<f.length;i++)f[i]=Math.sqrt(f[i]);return f}
function bula(f,N,M,r){const t=new Float32Array(Math.max(N,M));const gec=(o,ad,L)=>{let s=0;for(let q=-r;q<=r;q++)s+=f[o+Math.max(0,Math.min(L-1,q))*ad];for(let q=0;q<L;q++){t[q]=s/(2*r+1);s+=f[o+Math.min(L-1,q+r+1)*ad]-f[o+Math.max(0,q-r)*ad]}for(let q=0;q<L;q++)f[o+q*ad]=t[q]};for(let y=0;y<M;y++)gec(y*N,1,N);for(let x=0;x<N;x++)gec(x,N,M);return f}
function alanKur(){const s=GS=mobil?.2:.13;GX=X0-W;GY=Y0-rr;const N=GN=Math.ceil(W*(NC+2)/s),M=GM=Math.ceil(1.5*rr*(NR+1)/s),kara=new Uint8Array(N*M),il=new Uint8Array(N*M),e=new Float32Array(N*M),dr=new Float32Array(N*M),tp=new Uint8Array(N*M*4),h=H;
  for(let j=0;j<M;j++){const y=GY+(j+.5)*s,r0=Math.floor((y-Y0)/(1.5*rr));for(let i=0;i<N;i++){const x=GX+(i+.5)*s;let k=-1,bd=9;for(let q=r0;q<=r0+1;q++){if(q<0||q>=NR)continue;const o=X0+(q&1)*W/2,c=Math.round((x-o)/W);if(c<0||c>=NC)continue;const dx=o+c*W-x,dy=Y0+q*1.5*rr-y,d=dx*dx+dy*dy;if(d<bd){bd=d;k=q*NC+c}}
    const a=k<0||bd>rr*rr?-1:ref[k];if(a<0)continue;const g=j*N+i,t=h.tur[a];if(t!==1)kara[g]=1;if(h.ilce[a]!==255)il[g]=1;e[g]=h.el[a];dr[g]=h.nehir[a]?1:0;tp[g*4]=t*10;tp[g*4+1]=h.yapi[a];tp[g*4+3]=255}}
  uzakF=uzaklik(kara,N,M);const u2=uzaklik(il,N,M),r=mobil?1:2;bula(bula(e,N,M,r),N,M,r);bula(dr,N,M,1);elG=e;
  const px=new Uint8Array(N*M*4);for(let j=0;j<M;j++)for(let i=0;i<N;i++){const g=j*N+i,o=g*4,d=Math.max(0,uzakF[g]-.5)*s;uzakF[g]=d;const gx=(e[j*N+Math.min(N-1,i+1)]-e[j*N+Math.max(0,i-1)])/(2*s),gy=(e[Math.min(M-1,j+1)*N+i]-e[Math.max(0,j-1)*N+i])/(2*s);
    const a=gx/105,b=gy/105,l=(.62*a-.62*b)/Math.sqrt(1+a*a+b*b);px[o]=255*Math.sqrt(Math.min(1,d/12));px[o+1]=dr[g]*255;px[o+2]=127.5+127.5*Math.max(-1,Math.min(1,l*1.35));px[o+3]=255*Math.min(1,u2[g]*s/16)}
  const T=(p,f)=>{const t=new THREE.DataTexture(p,N,M,THREE.RGBAFormat);t.magFilter=t.minFilter=f;t.needsUpdate=true;return t};U.alan.value=T(px,THREE.LinearFilter);U.tip.value=T(tp,THREE.NearestFilter);U.al.value=new THREE.Vector4(GX,GY,N*s,M*s);U.gur.value=Susler.gurultu()}
const uzak=(x,y)=>{const i=Math.floor((x-GX)/GS),j=Math.floor((y-GY)/GS);return i<0||j<0||i>=GN||j>=GM?12:uzakF[j*GN+i]};
function suKur(){
  const m=new THREE.ShaderMaterial({uniforms:{...U},
   vertexShader:`varying vec2 p;varying float f;void main(){p=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);f=-m.z;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`precision highp float;varying vec2 p;varying float f;
${GL}
    void main(){vec2 u=(p-al.xy)/al.zw;vec4 A=texture2D(alan,clamp(u,0.,1.));vec2 t=max(vec2(0.),max(al.xy-p,p-al.xy-al.zw));float o=length(t),d=min(12.,A.r*A.r*12.+o),F=A.a;if(o>0.)F=max(F,smoothstep(0.,14.,o));
    vec3 c=deniz(p,d,min(F,1.-.9*smoothstep(6.,11.,d)*(1.-step(.001,o))),f*pxk*1.25);gl_FragColor=vec4(mix(c,sis,smoothstep(130.,330.,f)),1.);}`});
  su=new THREE.Mesh(new THREE.PlaneGeometry(900,900),m);su.rotation.x=-Math.PI/2;su.position.y=.03;su.renderOrder=1;sc.add(su);
}
/* gerçek yükseltinin yerel dorukları: en az 2,3 km arayla */
function doruklar(){const h=H,L=[];for(let i=0;i<h.n;i++){const e=h.el[i];if(e<125||h.ilce[i]===255)continue;const c=h.id[i]%NC,r=(h.id[i]/NC)|0;let ok=1;for(let q=-4;q<=4&&ok;q++)for(let p=-4;p<=4;p++){const a=c+p,b=r+q;if(a<0||b<0||a>=NC||b>=NR)continue;const j=ref[b*NC+a];if(j>=0&&(h.el[j]>e||h.el[j]===e&&j<i)){ok=0;break}}if(ok)L.push(i)}
  L.sort((a,b)=>h.el[b]-h.el[a]);const O=[];for(const i of L){const[x,y]=hexXY(h.id[i]),e=h.el[i];if(O.some(o=>(o.x-x)**2+(o.k-y)**2<7.5))continue;const b=e*YK/1000;O.push({x,k:y,y:Math.max(TB,boy[i]-.06),h:.18+b*.78,r:.30+b*.42})}return O}
/* ağaç ve yapılar: tek geometri, çok örnek; renkleri altıgenin renginden türer */
const vsO=`attribute vec3 ip;attribute vec2 bo;attribute vec4 c0;varying vec3 vC;varying float vF;varying float vA;uniform float gz;varying float vI;
 void main(){vec3 p=position;p.xz*=bo.x;p.y*=bo.y*gz;p+=ip;vec3 n=normalize(normal);float l=.66+.36*max(0.,dot(n,normalize(vec3(-.55,.75,.35))))+.12*n.y;vC=c0.rgb*l;vA=c0.a;vI=n.x*.8+n.z*.45-n.y*.5;vec4 m=modelViewMatrix*vec4(p,1.);vF=-m.z;gl_Position=projectionMatrix*m;}`;
const fsO=`precision highp float;varying vec3 vC;varying float vF;varying float vA;varying float vI;uniform vec3 sis;uniform float ps,bit;void main(){vec3 c=vC*(.8+.2*vA);if(ps>.5){if(bit>.5){float l=dot(c,vec3(.3,.55,.15));c=mix(mix(vec3(.86,.77,.58),c,.42),vec3(.36,.25,.16),smoothstep(-.05,.35,vI)*.72);}else c=mix(c,c*vec3(.92,.82,.66),.6);}gl_FragColor=vec4(mix(c,sis,smoothstep(150.,330.,vF)*.8),1.);}`;
function ornek(geo,L){const g=new THREE.InstancedBufferGeometry();geo=geo.index?geo.toNonIndexed():geo;geo.computeVertexNormals();g.setAttribute('position',geo.attributes.position);g.setAttribute('normal',geo.attributes.normal);const n=L.length,ip=new Float32Array(n*3),bo=new Float32Array(n*2),c0=new Uint8Array(n*4),hx_=new Uint32Array(n);
  L.forEach((o,i)=>{ip.set(o.p,i*3);bo.set(o.b,i*2);hx_[i]=o.h});g.setAttribute('ip',new THREE.InstancedBufferAttribute(ip,3));g.setAttribute('bo',new THREE.InstancedBufferAttribute(bo,2));const a=new THREE.InstancedBufferAttribute(c0,4,true);g.setAttribute('c0',a);g.instanceCount=n;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vsO,fragmentShader:fsO,uniforms:{gz:{value:1},sis:U.sis,ps:U.ps,bit:{value:0}}}));m.frustumCulled=false;m.userData={hx:hx_,a,c:c0,n};sc.add(m);return m}
function bitkiKur(){
  const A=[],Y=[],h=H,k=mobil?.4:1;
  for(let i=0;i<h.n;i++){if(h.ilce[i]===255)continue;const id=h.id[i],[x,y]=hexXY(id),t=h.tur[i];
    let na=t===2?3:t===3?2:t===10?1:(t===4||t===5)&&ara(i,5)<.12?1:0;if(na&&k<1)na=ara(i,6)<k?Math.max(1,na-1):0;
    for(let q=0;q<na;q++){const a=ara(i,q+7)*6.28,r=.03+.11*ara(i,q+17),s=.055+.035*ara(i,q+27);A.push({p:[x+Math.cos(a)*r,boy[i],-y+Math.sin(a)*r],b:[s,s*2.3],h:i})}
    let ny=t===6?1+Math.round(h.yapi[i]/255*4):t===7?2:0;if(k<1)ny=Math.ceil(ny*k);
    if(h.oto[i])ny=Math.min(ny,2);if(h.nehir[i])ny=Math.min(ny,1);
    for(let q=0;q<ny;q++){const a=ara(i,q+37)*6.28,r=.02+.12*ara(i,q+47),s=t===7?.09:.035+.03*ara(i,q+57),b=t===7?.05:.05+.10*ara(i,q+67)*(h.yapi[i]/255);Y.push({p:[x+Math.cos(a)*r,boy[i],-y+Math.sin(a)*r],b:[s,b],h:i})}}
  const ko=new THREE.ConeGeometry(.75,1,mobil?4:5,1,true);ko.translate(0,.5,0);agac=ornek(ko,A);
  const ku=new THREE.BoxGeometry(1,1,1);ku.translate(0,.5,0);const p=ku.toNonIndexed(),ps=p.attributes.position.array,out=[];for(let f=0;f<6;f++)if(f!==3)for(let q=0;q<18;q++)out.push(ps[f*18+q]);const kb=new THREE.BufferGeometry();kb.setAttribute('position',new THREE.Float32BufferAttribute(out,3));yapi=ornek(kb,Y);agac.material.uniforms.bit.value=yapi.material.uniforms.bit.value=1;
}
function bitkiRenk(arazi){
  for(const[m,tip]of[[agac,0],[yapi,1]]){const u=m.userData,c=u.c,s=at.c1;for(let i=0;i<u.n;i++){const j=u.hx[i]*4,r=ara(i,3);let R_;
    if(arazi)R_=tip?mix([228,215,192],[196,134,102],r<.34?.8:r*.3):mix([38,86,52],[74,116,58],r);else R_=mix([s[j],s[j+1],s[j+2]],tip?[255,250,238]:[20,50,48],tip?.42:.24);
    c[i*4]=R_[0];c[i*4+1]=R_[1];c[i*4+2]=R_[2];c[i*4+3]=255}u.a.needsUpdate=true}
}
/* hatlar: arazi üstünde şerit */
const zemin=(x,y)=>{const i=idAt(x,y);return i<0?.05:boy[i]};
function serit(L,w,renkF,kes){const v=[],c=[];
  L.forEach((o,oi)=>{const p=o.c||o,col=renkF(o,oi);for(let i=0;i+3<p.length;i+=2){const[x1,y1,x2,y2]=[p[i],p[i+1],p[i+2],p[i+3]],l=Math.hypot(x2-x1,y2-y1);if(!l)continue;const n=Math.max(1,Math.ceil(l/.25)),nx=-(y2-y1)/l*w,ny=(x2-x1)/l*w;
    for(let k=0;k<n;k++){if(kes&&k%2)continue;const a=k/n,b=(k+1)/n,ax=x1+(x2-x1)*a,ay=y1+(y2-y1)*a,bx=x1+(x2-x1)*b,by=y1+(y2-y1)*b,h1=Math.max(zemin(ax,ay),.05)+.02,h2=Math.max(zemin(bx,by),.05)+.02;
      v.push(ax+nx,h1,-ay-ny,ax-nx,h1,-ay+ny,bx+nx,h2,-by-ny,bx+nx,h2,-by-ny,ax-nx,h1,-ay+ny,bx-nx,h2,-by+ny);for(let q=0;q<6;q++)c.push(...col)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));sc.add(m);return m}
const f3=c=>hx(c).map(v=>v/255);
const RAY=['#e0483e','#2f8f5b','#4c87c2','#d9468f','#7a63b8','#c9a227','#e88a3a','#3fa7a3','#9a5a3a','#6d8f2f'];
function noktalar(L,renkF,s){const g=new THREE.CylinderGeometry(.5,.5,1,6);g.translate(0,.5,0);const o=L.map((p,i)=>{const j=idAt(p[0],p[1]);return{p:[p[0],Math.max(j<0?.05:boy[j],.05),-p[1]],b:[s,s*1.6],h:i}});const m=ornek(g,o),u=m.userData;for(let i=0;i<u.n;i++){const c=hx(renkF(L[i],i));u.c.set([...c,255],i*4)}u.a.needsUpdate=true;return m}
function katmanKur(){const N=D.nokta;
  gr.yol=[serit(N.anayol,.022,()=>f3('#cbb98f')),serit(N.otoyol,.045,()=>f3('#f0dca4'))];
  gr.ray=[serit(N.ray.filter(r=>!/nşaat/.test(r.asama)),.055,(o,i)=>f3(RAY[i%10])),serit(N.ray.filter(r=>/nşaat/.test(r.asama)),.035,()=>f3('#c9c4b4'),1),noktalar(N.istasyon.filter(s=>!/nşaat/.test(s[3])),()=>'#ffffff',.13)];
  gr.vapur=[serit(N.vapur,.03,()=>f3('#dff3ee'),1),noktalar(N.iskele,()=>'#dff3ee',.12)];
  gr.ibadet=[noktalar(N.cami,()=>'#3fa88f',.1),noktalar(N.cemevi,()=>'#e0483e',.24),noktalar(N.kilise,()=>'#e9c46a',.2),noktalar(N.sinagog,()=>'#5c8fe0',.2)];
  const MR=['#d6b36a','#c0607a','#5fb3a6','#e8e2d0'];gr.miras=[noktalar(N.mirasNokta.filter((_,i)=>!mobil||i%3===0),p=>p[3]?'#2b1a1d':MR[p[2]],.055)];
  gr.azinlik=[noktalar(N.azinlik,p=>p[4]?'#2b1a1d':/SİNAGOG/.test(p[3])?'#5c8fe0':/AYAZMA/.test(p[3])?'#7fd3e0':'#e9c46a',.2)];
  gr.okul=[noktalar(N.okul,()=>'#f0b94a',.09)];gr.hastane=[noktalar(N.hastane,()=>'#f04f5f',.17)];
  for(const k in gr)gr[k].forEach(m=>m.visible=false);
}
const simgeM=[];
/* simge yapılar: kendi çizimlerimiz, büyütülmüş ölçekte */
function simgeKur(){
  const B=new THREE.Group(),mt=c=>{const m=new THREE.MeshLambertMaterial({color:c,flatShading:true});simgeM.push([m,m.color.clone()]);return m};const tas=mt('#d8cbb0'),kur=mt('#6f8f93'),ko=mt('#a5705e'),gri=mt('#aab3b5'),cam_=mt('#7fb4c4'),kirmizi=mt('#c8443c');
  const ek=(g,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o};
  const kutu=new THREE.BoxGeometry(1,1,1),sil=new THREE.CylinderGeometry(.5,.5,1,10),kon=new THREE.ConeGeometry(.5,1,10),kub=new THREE.SphereGeometry(.5,12,6,0,6.3,0,1.6);
  const [ux,uy]=(()=>{const c=[28.9800,41.0086];return c})();
  const w=(lon,lat)=>{const p=SIMGE_XY(lon,lat);return[p[0],zemin(p[0],p[1]),-p[1]]};
  const koy=(lon,lat,s,P)=>{const q=new THREE.Group();P.forEach(o=>q.add(o));q.position.set(...w(lon,lat));q.scale.setScalar(s);B.add(q);return q};
  const cami=(m)=>[ek(kutu,tas,0,.18,0,.8,.36,.8),ek(kub,m,0,.36,0,.75,.75,.75),ek(kub,m,.42,.25,0,.4,.5,.5),ek(kub,m,-.42,.25,0,.4,.5,.5),...[[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]].flatMap(([x,z])=>[ek(sil,tas,x,.5,z,.09,1,.09),ek(kon,kur,x,1.1,z,.12,.25,.12)])];
  koy(28.9800,41.0086,.42,cami(ko));koy(28.9639,41.0162,.42,cami(kur));koy(29.0703,41.0345,.42,cami(kur));
  koy(28.9742,41.0256,.4,[ek(sil,tas,0,.5,0,.5,1,.5),ek(sil,tas,0,1.05,0,.62,.12,.62),ek(kon,kur,0,1.35,0,.55,.55,.55)]);
  koy(29.0041,41.0211,.26,[ek(sil,tas,0,.1,0,1.2,.2,1.2),ek(kutu,tas,0,.5,0,.4,.8,.4),ek(kon,kur,0,1.1,0,.5,.45,.5)]);
  koy(29.0686,41.0133,.42,[ek(sil,gri,0,.9,0,.12,1.8,.12),ek(kub,cam_,0,1.15,0,.5,.9,.5),ek(sil,gri,0,2.1,0,.04,.8,.04)]);
  koy(29.0110,41.0820,.36,[ek(kutu,cam_,0,.8,0,.32,1.6,.32),ek(kutu,gri,.4,.55,.2,.26,1.1,.26),ek(kutu,cam_,-.4,.6,.1,.26,1.2,.26),ek(kutu,gri,.1,.45,-.45,.26,.9,.26)]);
  koy(29.1040,40.9950,.34,[ek(kutu,cam_,0,.7,0,.3,1.4,.3),ek(kutu,gri,.4,.5,.1,.26,1,.26),ek(kutu,cam_,-.35,.55,-.1,.26,1.1,.26)]);
  koy(28.7420,41.2620,.6,[ek(kutu,gri,0,.06,0,2.2,.12,.6),ek(sil,tas,.9,.35,.6,.12,.7,.12),ek(kub,cam_,.9,.68,.6,.3,.3,.3)]);
  koy(29.0561,41.0846,.34,[ek(sil,tas,0,.4,0,.4,.8,.4),ek(sil,tas,.6,.3,.35,.36,.6,.36),ek(sil,tas,-.6,.3,.25,.36,.6,.36),ek(kutu,tas,0,.15,.3,1.3,.3,.08)]);
  const kopru=(a,b,rn)=>{const p=SIMGE_XY(...a),q=SIMGE_XY(...b),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),G=new THREE.Group();const m=mt(rn);G.add(ek(kutu,m,0,.30,0,l*1.35,.03,.07));for(const s of[-.5,.5])for(const z of[-.05,.05])G.add(ek(kutu,m,s*l*.82,.36,z,.035,.72,.02));
    const pt=[];for(let i=0;i<=20;i++){const t=i/20*2-1;pt.push([t*l*.41,.33+.38*t*t])}for(const z of[-.05,.05])for(let i=0;i<20;i++){const[a1,b1]=pt[i],[a2,b2]=pt[i+1],o=ek(kutu,m,(a1+a2)/2,(b1+b2)/2,z,Math.hypot(a2-a1,b2-b1),.014,.014);o.rotation.z=Math.atan2(b2-b1,a2-a1);G.add(o)}
    G.position.set((p[0]+q[0])/2,.02,-(p[1]+q[1])/2);G.rotation.y=Math.atan2(dy,dx);B.add(G)};
  kopru([29.0270,41.0480],[29.0410,41.0430],'#d5dadb');kopru([29.0540,41.0930],[29.0690,41.0895],'#d5dadb');kopru([29.1010,41.2050],[29.1220,41.2005],'#e8eceb');
  sc.add(B);gr.simge=[B];sc.add(new THREE.HemisphereLight('#fff6e0','#3a5a5c',.85));const g=new THREE.DirectionalLight('#fff2d8',.75);g.position.set(-40,60,30);sc.add(g);
}
let cizildi=0,yavas=0;let SIMGE_XY=(lon,lat)=>[0,0];

/* parşömen kipi */
const HATP={yol:'#8a6a44',vapur:'#6a4a30',ray:'#c9b190'};
function parsomen(v){v=v?1:0;if(!sc){parsomen.ilk=v;return}U.ps.value=v;U.sis.value.set(v?KAGIT:LACI);sc.background=U.sis.value;document.body.classList.toggle('parsomen',!!v);
  for(const k in HATP)(gr[k]||[]).forEach(m=>m.material.color&&m.material.color.set(v?HATP[k]:'#ffffff'));
  simgeM.forEach(([m,c])=>{m.color.copy(c);if(v){const l=c.r*.3+c.g*.55+c.b*.15;m.color.setRGB(.34+.44*l,.23+.42*l,.13+.32*l)}});
  Susler.parsomen(v);kirli=1}
/* yazı eğrileri (doğu, kuzey km) */
const EGRI={kara:[[-31,28.5],[-18,23.5],[-3,18.3],[12,14.6],[27,12.2],[37,11]],marmara:[[-45,-25],[-31,-29.5],[-17,-30.6],[-5,-29.5],[4.5,-28]],
  bogaz:[[9.3,-7.9],[9.6,-7],[9.4,-6],[8.6,-5],[8,-4],[7.9,-3],[8.8,-2],[9.8,-1],[10.6,0],[11.2,1],[12,2],[13,3],[13.9,4]],
  bogazAlt:[[3,-19.6],[3.1,-18.4],[3.9,-17],[5.2,-16],[6.5,-15],[7.1,-14]],halic:[[-1.6,-16.05],[-.8,-16.95],[.1,-17.9],[.6,-18.4]],keras:[[1.9,-18.3],[2.8,-17.6],[3.7,-17]],gemi:[-13,31,13],gemi2:[-40,-36,10],gemi3:[46,9.5,8.5],yilan:[31,22.5,17]};

/* ---- kamera ---- */
function kamYaz(){const p=kam.p,cx=kam.x+Math.sin(kam.yaw)*Math.cos(p)*kam.d,cz=kam.z+Math.cos(kam.yaw)*Math.cos(p)*kam.d;cam.position.set(cx,Math.sin(p)*kam.d,cz);cam.lookAt(kam.x,.3,kam.z);cam.near=Math.max(.05,kam.d*.05);cam.far=kam.d*6+300;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const egim=d=>Math.max(.72,Math.min(1.12,.70+Math.log(d/4)/Math.log(20)*.36));
function git(x,y,d,an){const h={x,z:-y,d:Math.max(2.2,Math.min(118,d||kam.d))};if(an||az){Object.assign(kam,h);kam.p=egim(kam.d);hed=null}else hed={...h,a:{x:kam.x,z:kam.z,d:kam.d,yaw:kam.yaw},t:0};kirli=1}
function isin(cx,cy){const r=cv.getBoundingClientRect(),v=new THREE.Vector3((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height*2-1),.5).unproject(cam).sub(cam.position).normalize();return v}
function yerde(cx,cy,h=0){const v=isin(cx,cy);if(v.y>-.01)return null;const t=(h-cam.position.y)/v.y;return[cam.position.x+v.x*t,cam.position.z+v.z*t]}
function sec(cx,cy){let h=.4,i=-1;const ut=hexMat.uniforms.ut.value;for(let k=0;k<6;k++){const p=yerde(cx,cy,h);if(!p)return-1;i=idAt(p[0],-p[1]);h=i<0?.05:boy[i]+(at.yk[i]-boy[i])*ut}return i}
function kisit(){kam.x=Math.max(-75,Math.min(75,kam.x));kam.z=Math.max(-48,Math.min(48,kam.z))}
function kumanda(){
  const P=new Map();let bas=null,tik=false,iki=null;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);hed=null;donus=null;tik=P.size===1;bas={x:e.clientX,y:e.clientY,yer:yerde(e.clientX,e.clientY),b:e.button,yaw:kam.yaw};
    if(P.size===2){const[a,b]=[...P.values()];iki={l:Math.hypot(a[0]-b[0],a[1]-b[1]),d:kam.d,a:Math.atan2(b[1]-a[1],b[0]-a[0]),yaw:kam.yaw};bas=null}});
  cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)){if(e.pointerType==='mouse')dinle.forEach(f=>f('ust',sec(e.clientX,e.clientY),e));return}
    P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===2&&iki){const[a,b]=[...P.values()];kam.d=Math.max(2.2,Math.min(118,iki.d*iki.l/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))));kam.yaw=iki.yaw+(Math.atan2(b[1]-a[1],b[0]-a[0])-iki.a);kam.p=egim(kam.d);kirli=1;tik=false;return}
    if(!bas)return;if(Math.hypot(e.clientX-bas.x,e.clientY-bas.y)>6)tik=false;if(tik)return;
    if(bas.b===2||e.shiftKey){kam.yaw=bas.yaw-(e.clientX-bas.x)*.006;kirli=1;return}
    const y=yerde(e.clientX,e.clientY);if(y&&bas.yer){kam.x+=bas.yer[0]-y[0];kam.z+=bas.yer[1]-y[1];kisit();kamYaz();kirli=1}});
  const bit=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(e.type==='pointerup'&&tik&&e.button===0)dinle.forEach(f=>f('tik',sec(e.clientX,e.clientY),e));tik=false;bas=null;iki=null;const k=[...P.values()][0];if(k)bas={x:k[0],y:k[1],yer:yerde(k[0],k[1]),b:0,yaw:kam.yaw}};
  cv.addEventListener('pointerup',bit);cv.addEventListener('pointercancel',bit);cv.addEventListener('pointerleave',()=>dinle.forEach(f=>f('ust',-1)));
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{e.preventDefault();hed=null;const a=yerde(e.clientX,e.clientY);kam.d=Math.max(2.2,Math.min(118,kam.d*Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0028)));kam.p=egim(kam.d);kamYaz();const b=yerde(e.clientX,e.clientY);if(a&&b){kam.x+=a[0]-b[0];kam.z+=a[1]-b[1];kisit()}kirli=1},{passive:false});
}
const tus={};
function dongu(ts){requestAnimationFrame(dongu);const dg=Math.min(.5,(ts-oncekiT)/1000||0),dt=Math.min(.05,dg);oncekiT=ts;const u=hexMat.uniforms;
  let k=0;for(const[t,dx,dz]of[['ArrowLeft',-1,0],['ArrowRight',1,0],['ArrowUp',0,-1],['ArrowDown',0,1]])if(tus[t]){const s=kam.d*.9*dt;kam.x+=(dx*Math.cos(kam.yaw)+dz*Math.sin(kam.yaw))*s;kam.z+=(dz*Math.cos(kam.yaw)-dx*Math.sin(kam.yaw))*s;k=1}
  if(tus.q){kam.yaw+=dt*1.2;k=1}if(tus.e){kam.yaw-=dt*1.2;k=1}if(tus.q||tus.e)donus=null;if(tus['+']){kam.d=Math.max(2.2,kam.d*(1-dt*1.5));kam.p=egim(kam.d);k=1}if(tus['-']){kam.d=Math.min(118,kam.d*(1+dt*1.5));kam.p=egim(kam.d);k=1}if(k){hed=null;kisit();kirli=1}
  if(hed){hed.t=Math.min(1,hed.t+dg/1.1);const e=hed.t<.5?4*hed.t**3:1-((-2*hed.t+2)**3)/2,a=hed.a;kam.x=a.x+(hed.x-a.x)*e;kam.z=a.z+(hed.z-a.z)*e;kam.d=Math.exp(Math.log(a.d)+(Math.log(hed.d)-Math.log(a.d))*e);kam.p=egim(kam.d);kirli=1;if(hed.t>=1)hed=null}
  if(donus){donus.t=Math.min(1,donus.t+dg/.6);const e=1-(1-donus.t)**3;kam.yaw=donus.a*(1-e);if(donus.t>=1){kam.yaw=0;donus=null}kirli=1}
  if(u.t.value<1){u.t.value=Math.min(1,u.t.value+dg*3.2);kirli=1}
  if(u.ut.value!==ort){const s=ort-u.ut.value;u.ut.value=Math.abs(s)<.004?ort:u.ut.value+s*Math.min(1,dg*6);kirli=1}
  // ağır ekran kartı: art arda yavaş kare görülürse çözünürlüğü bir kademe düşür
  if(cizildi&&!document.hidden&&dg<.25){yavas=Math.max(0,yavas+(dg>.036?1:-1));if(yavas>24&&R.getPixelRatio()>1){yavas=0;R.setPixelRatio(Math.max(1,R.getPixelRatio()*.75));Harita.boyut()}}cizildi=0;
  const canli=!az&&!mobil&&kam.d<90&&!U.ps.value&&!document.hidden;if(canli)U.zaman.value+=dt;
  if(kirli||(canli&&(dongu.n=(dongu.n||0)+1)%2)){const kr=kirli;kirli=0;ciz();cizildi=1;if(kr)dinle.forEach(f=>f('kare'))}
}
function ciz(){const u=hexMat.uniforms;kamYaz();u.uz.value=Math.max(0,Math.min(1,(kam.d-9)/38));U.pxk.value=2*Math.tan(cam.fov*Math.PI/360)/cv.height;
  const g=(ST.uc3?0:1);agac.visible=g&&kam.d<(mobil?26:75);yapi.visible=g&&kam.d<(mobil?30:75);if(gr.simge)gr.simge[0].visible=g&&kam.d<60;const gz=1+Math.max(0,Math.min(1,(kam.d-10)/40))*.6;agac.material.uniforms.gz.value=yapi.material.uniforms.gz.value=gz;
  Susler.guncelle(kam.d,araziMi&&g);R.render(sc,cam)}
/* renkleri ver: rf(i) → [r,g,b] | null, tarama: tahmin katmanı */
function boya(rf,o){const{c0,c1}=at,u=hexMat.uniforms;araziMi=o.arazi?1:0;U.dk.value=araziMi;c0.set(c1);const h=H;for(let i=0,j=0;i<h.n;i++,j+=4){let c=h.ilce[i]===255?mix(araziRenk(i),[34,50,66],.62):o.arazi?araziRenk(i):rf(i)||[104,116,114],a=0;if(h.ilce[i]!==255&&!o.arazi){if(h.tur[i]===1)c=RT[1];else{const n=.96+.08*ara(i,2);c=[c[0]*n,c[1]*n,c[2]*n];a=o.tara?255:0}}c1[j]=Math.min(255,c[0]);c1[j+1]=Math.min(255,c[1]);c1[j+2]=Math.min(255,c[2]);c1[j+3]=a}
  at.a0.needsUpdate=at.a1.needsUpdate=true;u.t.value=az?1:0;bitkiRenk(o.arazi);
  ort=o.uc3?1:0;if(o.uc3){for(let i=0;i<h.n;i++){const v=o.uc3(i);at.yk[i]=v==null?.06:.06+v*7}at.ay.needsUpdate=true}kirli=1}
return{
 kur(canvas){cv=canvas;H=D.hex;W=H.w;rr=H.r;NC=H.nc;NR=H.nr;X0=H.x0;Y0=H.y0;ref=new Int32Array(NC*NR).fill(-1);H.id.forEach((id,i)=>ref[id]=i);
  if(H.geo){const G=H.geo;SIMGE_XY=(lon,lat)=>{const a=lon-G.lon0,b=lat-G.lat0;return[G.a[0]+G.a[1]*a+G.a[2]*b+G.a[3]*a*b+G.a[4]*a*a,G.b[0]+G.b[1]*a+G.b[2]*b+G.b[3]*a*b+G.b[4]*a*a]}}
  R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,mobil?1.5:2));sc=new THREE.Scene();U.sis.value=new THREE.Color(LACI);sc.background=U.sis.value;cam=new THREE.PerspectiveCamera(36,1,.1,600);
  R.outputEncoding=THREE.LinearEncoding;if(THREE.ColorManagement)THREE.ColorManagement.enabled=false;
  alanKur();hexKur();suKur();bitkiKur();katmanKur();simgeKur();
  if(!document.getElementById('kagit')){const k=document.createElement('div');k.id='kagit';cv.after(k)}
  if(dilS)Susler.dil(dilS);Susler.kur({sc,U,mobil,egri:EGRI,uzak,doruk:doruklar(),xy:(a,b)=>SIMGE_XY(a,b),zemin,kirlet:()=>{kirli=1}});if(parsomen.ilk)parsomen(1);kumanda();this.boyut();requestAnimationFrame(dongu)},
 boyut(){const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;kirli=1;kamYaz()},
 boya,git,kam,tus,dinle:f=>dinle.push(f),sec,hexXY,idAt,
 vurgu(t,i,k){const u=hexMat.uniforms[t==='sec'?'sec':'ust'].value;u.set(i??-1,k??-1);kirli=1},
 katman(k,v){(gr[k]||[]).forEach(m=>m.visible=v);kirli=1},
 ekran(x,y,h=0){const i=idAt(x,y),v=new THREE.Vector3(x,(i<0?.05:ST.uc3?at.yk[i]:boy[i])+h,-y).project(cam);return[(v.x+1)/2*cv.clientWidth,(1-v.y)/2*cv.clientHeight,v.z<1]},
 gorus(){const r=cv.getBoundingClientRect();return[[r.left,r.top+r.height*.06],[r.right,r.top+r.height*.06],[r.right,r.bottom],[r.left,r.bottom]].map(p=>yerde(...p))},
 renkler:()=>at.c1,mobil,kirlet(){kirli=1},cizdir:ciz,
 parsomen,parsomenMi:()=>!!(sc?U.ps.value:parsomen.ilk),yon:()=>kam.yaw,
 kuzey(){hed=null;const a=Math.atan2(Math.sin(kam.yaw),Math.cos(kam.yaw));if(az){kam.yaw=0;kirli=1}else if(a)donus={a,t:0}},
 dil(d){dilS=d;if(sc){Susler.dil(d);kirli=1}},
 /* [[x,y,ad],...] → gizli nokta katmanı; Harita.katman(id,true) ile açılır */
 noktaKatman(id,liste,renk,s=.12){(gr[id]||[]).forEach(m=>{sc.remove(m);m.geometry.dispose();m.material.dispose()});const m=noktalar(liste,typeof renk==='function'?renk:()=>renk,s);m.visible=false;gr[id]=[m];return m}};
})();
