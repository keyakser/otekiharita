// Yol kenarındaki tabela: WebGL2 ile arka plan katmanları, direkler, kazınan levha, dökülen boya.
export const TW=1152,TH=480,ORAN=TW/TH; // levha dokusu
const TOH=t=>()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const tuval=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const G=[72,30],HUC=26; // kazınma ızgarası, dökülme hücresi (piksel)

// ---- boya hücreleri: düzensiz pullar. r=rastgele sıra, kenar uzaklığı
function pullar(){const W=TW/3,H=TH/3,g=HUC/3,nx=Math.ceil(W/g),ny=Math.ceil(H/g),R=TOH(77),T=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)T.push([(i+.1+R()*.8)*g,(j+.1+R()*.8)*g,R()]);
  const v=new Uint8Array(W*H*4),h1=new Float32Array(W*H);const no=(x,y)=>{const a=Math.sin(x*12.9898+y*78.233)*43758.5453;return a-Math.floor(a)};
  const yum=(x,y,s)=>{x/=s;y/=s;const a=Math.floor(x),b=Math.floor(y),u=x-a,w=y-b,f=u*u*(3-2*u),q=w*w*(3-2*w);return(no(a,b)*(1-f)+no(a+1,b)*f)*(1-q)+(no(a,b+1)*(1-f)+no(a+1,b+1)*f)*q};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.floor(x/g),b=Math.floor(y/g);let d1=1e9,d2=1e9,k=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=a+i,q=b+j;if(p<0||q<0||p>=nx||q>=ny)continue;const t=T[q*nx+p],e=Math.hypot(t[0]-x,t[1]-y);if(e<d1){d2=d1;d1=e;k=q*nx+p}else if(e<d2)d2=e}
    const o=(y*W+x)*4,f=yum(x,y,2.2)*.5+yum(x+40,y,5)*.5;v[o]=no(x,y+.5)*255;v[o+1]=f*255;v[o+2]=T[k][2]*255;v[o+3]=Math.min(255,(d2-d1)*42)}
  return{v,W,H,T:T.map(t=>[t[0]*3,t[1]*3,t[2]])}}

// ---- levha yüzleri
const sigdirYazi=(c,ad,yaziTipi,kal,en,boy,ust)=>{let L=[ad];const olc=t=>{c.font=`${kal} ${t}px ${yaziTipi}`;return Math.max(...L.map(s=>c.measureText(s).width))};let t=ust;while(t>40&&olc(t)>en)t-=4;
  if(t<ust*.62&&/[ -]/.test(ad.trim())){const w=ad.split(' ');let iyi=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),f=Math.max(a.length,b.length);if(!iyi||f<iyi[2])iyi=[a,b,f]}if(iyi){L=[iyi[0],iyi[1]];t=Math.min(ust,boy/2.15);while(t>36&&olc(t)>en)t-=4}}olc(t);return{L,t}};
function onYuz(y){const c=tuval(TW,TH),g=c.getContext('2d');g.fillStyle='#1d5da8';g.fillRect(0,0,TW,TH);const R=TOH(y.no+9);
  g.strokeStyle='#f3f6f5';g.lineWidth=13;g.beginPath();g.roundRect(24,24,TW-48,TH-48,34);g.stroke();
  g.fillStyle='#f6f8f6';g.textAlign='center';g.textBaseline='alphabetic';const alt=!!y.nufus,B=alt?TH-215:TH-140,{L,t}=sigdirYazi(g,y.yeni,'Overpass','800',TW-150,B,216),s=t*1.02,orta=alt?TH/2-34:TH/2;L.forEach((x,i)=>g.fillText(x,TW/2,orta+t*.34+(i-(L.length-1)/2)*s));
  if(alt){g.font='700 60px Overpass';g.textAlign='center';g.fillText(y.nufus,TW/2,TH-64)}
  // güneşten solma ve kir
  const d=g.createLinearGradient(0,0,0,TH);d.addColorStop(0,'rgba(222,236,244,.17)');d.addColorStop(.5,'rgba(222,236,244,.03)');d.addColorStop(1,'rgba(116,92,58,.26)');g.fillStyle=d;g.fillRect(0,0,TW,TH);
  for(let i=0;i<150;i++){g.fillStyle=`rgba(98,78,50,${R()*.12})`;const x=R()*TW,yy=TH-Math.pow(R(),2)*TH*.6,r=2+R()*9;g.beginPath();g.ellipse(x,yy,r,r*.7,0,0,7);g.fill()}
  for(let i=0;i<34;i++){g.strokeStyle=`rgba(235,240,240,${.05+R()*.14})`;g.lineWidth=.7+R();const x=R()*TW,yy=R()*TH;g.beginPath();g.moveTo(x,yy);g.lineTo(x+(R()-.5)*190,yy+(R()-.5)*46);g.stroke()}
  for(const x of[TW*.2,TW*.8])for(const yy of[62,TH-62]){for(let k=0;k<3;k++){const w=2+R()*5,h=40+R()*80;const q=g.createLinearGradient(0,yy,0,yy+h);q.addColorStop(0,'rgba(120,64,26,.34)');q.addColorStop(1,'rgba(120,64,26,0)');g.fillStyle=q;g.fillRect(x-9+R()*16,yy,w,h)}}
  return c}
function altYuz(y){const c=tuval(TW,TH),g=c.getContext('2d'),R=TOH(y.no+3);g.fillStyle='#e9e0c4';g.fillRect(0,0,TW,TH);
  for(let i=0;i<260;i++){g.fillStyle=R()<.5?`rgba(255,250,232,${R()*.2})`:`rgba(150,122,74,${R()*.11})`;const r=8+R()*62;g.beginPath();g.ellipse(R()*TW,R()*TH,r,r*(.4+R()*.5),R()*3,0,7);g.fill()}
  g.strokeStyle='#23211d';g.lineWidth=11;g.beginPath();g.roundRect(30,30,TW-60,TH-60,22);g.stroke();
  g.fillStyle='#1d1b18';g.textAlign='center';g.textBaseline='alphabetic';const{L,t}=sigdirYazi(g,y.eski,'"Roboto Slab",Georgia,serif','800',TW-170,TH-120,222),s=t*1.04;let en=0;L.forEach((x,i)=>{en=Math.max(en,g.measureText(x).width);g.fillText(x,TW/2,TH/2+t*.35+(i-(L.length-1)/2)*s)});
  // pas ve atık
  for(const x of[TW*.2,TW*.8])for(const yy of[62,TH-62])for(let k=0;k<26;k++){g.fillStyle=`rgba(${128+R()*40|0},${58+R()*30|0},22,${R()*.24})`;const r=4+R()*17;g.beginPath();g.ellipse(x+(R()-.5)*46,yy+R()*R()*96,r*.6,r,0,0,7);g.fill()}
  for(let i=0;i<110;i++){const k=R()*4|0,a=R(),e=R()*R()*46;g.fillStyle=`rgba(118,58,24,${.1+R()*.35})`;const x=k===0?e:k===1?TW-e:a*TW,yy=k===2?e:k===3?TH-e:a*TH,r=3+R()*15;g.beginPath();g.ellipse(x,yy,r,r*.7,R()*3,0,7);g.fill()}
  return{c,alan:[Math.max(0,(TW-en)/2-24)/TW,Math.max(0,TH/2-L.length*s*.5-10)/TH,Math.min(TW,(TW+en)/2+24)/TW,Math.min(TH,TH/2+L.length*s*.5+10)/TH]}}

// ---- ufuk: gerçek yükseltiden ışın yürütme (dikey 1,7 kat abartılı)
let Yk=null;
export async function yukselti(u){const im=new Image();im.src=u;await im.decode();const c=tuval(im.naturalWidth,im.naturalHeight),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data,a=new Float32Array(c.width*c.height);for(let i=0;i<a.length;i++){const v=d[i*4];a[i]=v<3?-30:((v-1)/254)**2*5200}Yk={a,W:c.width,H:c.height}}
const yk=(x,y)=>{const{a,W,H}=Yk;if(x<0||y<0||x>=W-1||y>=H-1)return-30;const i=x|0,j=y|0,u=x-i,v=y-j,o=j*W+i;return(a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+W]*(1-u)+a[o+W+1]*u)*v};
const A=2,ABART=1.7,FOV=.92;
export function bakis(X,Y){const x0=(X+256)/A,y0=(Y+256)/A,km=A*.6115/Math.cosh(Math.PI*(1-2*(Y+24064)/65536)),h0=Math.max(0,yk(x0,y0)),goz=h0+70;let en=null;
  for(let k=0;k<32;k++){const a=k/32*2*Math.PI,S=[];let deniz=0;for(let j=-6;j<=6;j++){const b=a+j/6*FOV/2,dx=Math.sin(b)/km,dy=-Math.cos(b)/km;let m=-.05;for(let r=1.4;r<110;r*=1.12){const h=yk(x0+dx*r,y0+dy*r);if(h<0&&r<30)deniz++;const e=(Math.max(0,h)-goz-r*r/14.7*1)/(r*1000);if(e>m)m=e}S.push(m)}
    const o=S.reduce((p,c)=>p+c)/S.length,sp=Math.sqrt(S.reduce((p,c)=>p+(c-o)**2,0)/S.length),mx=Math.max(...S),p=sp*1.7+o*.5-Math.max(0,mx-.1)*3.5+Math.min(.03,deniz*.0007);if(!en||p>en.p)en={p,a}}
  return{a:en.a,h0}}
function manzara(X,Y,az,orman,W,H,birim,ufukY){const x0=(X+256)/A,y0=(Y+256)/A,km=A*.6115/Math.cosh(Math.PI*(1-2*(Y+24064)/65536)),goz=Math.max(0,yk(x0,y0))+70,im=new ImageData(W,H),d=im.data,odak=W/2/Math.tan(FOV/2);
  const gx=Math.sin(az-1.15),gy=-Math.cos(az-1.15),D=[];for(let r=.32;r<150;r*=1.024)D.push(r);
  const no=(x,y)=>{const a=Math.sin(x*127.1+y*311.7)*43758.5453;return a-Math.floor(a)},yum=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,w=y-b;return(no(a,b)*(1-u)+no(a+1,b)*u)*(1-w)+(no(a,b+1)*(1-u)+no(a+1,b+1)*u)*w};
  for(let c=0;c<W;c++){const b=az+Math.atan((c-W/2)/odak),dx=Math.sin(b)/km,dy=-Math.cos(b)/km;let alt=H;for(const r of D){const x=x0+dx*r,y=y0+dy*r,h=yk(x,y),H0=Math.max(0,h),e=(H0-goz-r*r/14.7)/(r*1000);let p=Math.round(ufukY-e*odak*ABART);if(p>=alt)continue;if(p<0)p=0;
      const pus=1-Math.exp(-r/46);let R,G,B;if(h<0){const t=.5+.5*yum(x*9,y*30);R=92+t*26;G=140+t*20;B=160+t*16}else{
        const s=1,ex=yk(x+s,y)-yk(x-s,y),ey=yk(x,y+s)-yk(x,y-s),e2=s*2*km*1000,nx=-ex/e2*2.6,ny=-ey/e2*2.6,nn=1/Math.hypot(nx,ny,1),isik=Math.max(0,(nx*gx+ny*gy)*.86*nn+.5*nn);
        const q=yum(x*2.3,y*2.3)*.4+yum(x*7,y*7)*.35+yum(x*23,y*23)*.25,ye=Math.min(1,orman*2.6),o=Math.max(0,Math.min(1,(orman*1.7+.24-q-(H0>1900?(H0-1900)/900:0))*5));R=190-62*ye;G=166-14*ye;B=112-28*ye;R+=(66-R)*o;G+=(92-G)*o;B+=(58-B)*o;const k=Math.max(0,Math.min(1,(H0-2100)/500));R+=(158-R)*k;G+=(146-G)*k;B+=(132-B)*k;if(H0>3150){const w=Math.min(1,(H0-3150)/250)*(isik>.3?1:.75);R+=(240-R)*w;G+=(241-G)*w;B+=(240-B)*w}
        const f=(.6+isik*.78)*(.78+q*.44);R*=f*1.05;G*=f*.99;B*=f*.93}
      R+=(206-R)*pus;G+=(214-G)*pus;B+=(214-B)*pus;for(let j=p;j<alt;j++){const o=(j*W+c)*4;d[o]=R;d[o+1]=G;d[o+2]=B;d[o+3]=255}alt=p}}
  const cv=tuval(W,H);cv.getContext('2d').putImageData(im,0,0);return cv}

// ---- WebGL
const VS2=`#version 300 es
in vec2 a;uniform vec4 k;out vec2 u;void main(){u=a;gl_Position=vec4(k.xy+a*k.zw,0,1);}`;
const FSB=`#version 300 es
precision mediump float;in vec2 u;uniform sampler2D t;out vec4 o;void main(){o=texture(t,vec2(u.x,1.-u.y));}`;
const VSL=`#version 300 es
in vec2 a;uniform vec4 k;uniform vec3 gor;uniform vec4 egim;uniform float z;out vec2 u;out vec3 w;
void main(){u=a;vec3 p=vec3(k.xy+(a-.5)*k.zw,z);float c=cos(egim.x),s=sin(egim.x),d=cos(egim.y),e=sin(egim.y);p.yz=vec2(p.y-egim.z,p.z);p.yz=mat2(d,e,-e,d)*p.yz;p.xz=mat2(c,-s,s,c)*p.xz;p.y+=egim.z;w=p;float q=gor.z/(gor.z-p.z);gl_Position=vec4((p.xy-vec2(0,gor.y*0.))*q*vec2(1./gor.x,1./gor.y),0,1);}`;
const FSL=`#version 300 es
precision highp float;in vec2 u;in vec3 w;uniform sampler2D on,alt,mask,pul;uniform vec4 egim;uniform float dok,tip,oran,sal;out vec4 o;
float kut(vec2 p,float r){vec2 q=abs(p-.5)*vec2(oran,1.)-vec2(oran,1.)*.5+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float kal(vec2 v){float m=texture(mask,vec2(v.x,1.-v.y)).a;vec4 n=texture(pul,v);float s=dok*1.25-.12;m=min(m,1.-smoothstep(n.b-.03,n.b+.03,s));return m+(n.g-.5)*.42*step(.02,m)*step(m,.985)+(n.a-.5)*.1*step(m,.97);}
void main(){float d=kut(u,.075);float a=1.-smoothstep(-.004,.002,d);if(a<.01)discard;
 if(tip>.5){o=vec4(vec3(.33,.35,.36)*(.8+.4*u.y),1)*a;return;}
 vec2 e=vec2(1.5/${TW}.,1.5/${TH}.);float h=kal(u),hx=kal(u+vec2(e.x,0))-kal(u-vec2(e.x,0)),hy=kal(u+vec2(0,e.y))-kal(u-vec2(0,e.y));
 float b=smoothstep(.44,.52,h),as=smoothstep(.2,.27,h);vec2 v=vec2(u.x,1.-u.y);vec3 on1=texture(on,v).rgb,al=texture(alt,v).rgb;
 float golge=smoothstep(.2,.5,kal(u+vec2(-e.x*4.,e.y*5.)))*(1.-as);al*=1.-golge*.4;
 vec3 r=mix(al,vec3(.66,.67,.63)+(texture(pul,u).r-.5)*.08,as);r=mix(r,on1,b);
 float kn=clamp(1.-abs(h-.4)*2.4,0.,1.);float isik=clamp((hx*.8-hy)*1.5,-1.,1.)*kn;r+=isik*vec3(.42,.4,.35);
 vec4 pn=texture(pul,u*1.0);vec3 N=normalize(vec3(sin(u.x*7.+1.)*.035+sin(egim.x),sin(u.y*5.)*.03+sin(egim.y),1.));vec3 L=normalize(vec3(-.55,.62,.62)),V=normalize(vec3(-w.xy,11.)-vec3(0));vec3 H=normalize(L+V);float sp=pow(max(0.,dot(N,H)),70.)*mix(.12,.5,b);float yay=smoothstep(.55,.0,abs(u.x*.8-u.y*.5-.05-egim.x*2.6))*.075;
 r*=.9+.13*dot(N,L);r+=vec3(1.,.95,.84)*(sp+yay*mix(.5,1.,b));
 float kn2=smoothstep(-.022,-.006,d);r=mix(r,vec3(.78,.8,.8)*(.75+.35*u.y),kn2);
 for(int i=0;i<4;i++){vec2 p=vec2(i<2?.2:.8,(i==0||i==2)?.87:.13);vec2 q=(u-p)*vec2(oran,1.);float l=length(q);float g=smoothstep(.052,.02,length(q-vec2(.01,-.014)));r*=1.-g*.42*step(.024,l);float c=1.-smoothstep(.0225,.0255,l);vec2 m=q/.025;float al2=dot(normalize(vec3(m,sqrt(max(.05,1.-dot(m,m))))),L);vec3 vd=mix(vec3(.4,.41,.42),vec3(.93,.93,.9),al2*.8+.1);vd*=1.-.45*smoothstep(.004,.002,abs(q.x*.8+q.y*.6))*step(l,.017);r=mix(r,vd,c);}
 o=vec4(r,1)*a;}`;
const FSD=`#version 300 es
precision mediump float;in vec2 u;uniform vec4 golge;uniform float boy;out vec4 o;float n(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){float x=u.x*2.-1.,k=sqrt(max(0.,1.-x*x));float l=max(0.,-x*.62+k*.7);vec3 c=vec3(.5,.52,.52)*(.42+l*.85)+pow(l,14.)*.25;c*=.95+.08*n(floor(vec2(u.x*9.,u.y*boy*26.)));float y=u.y*boy;c=mix(c,vec3(.36,.24,.14),.5*smoothstep(.5,.0,y));for(int i=0;i<1;i++)c*=1.-.45*step(golge.x,y)*step(y,golge.y);o=vec4(c,1);}`;
const VSK=`#version 300 es
in vec2 a;in vec4 p;in vec4 q;in vec4 c;uniform vec3 gor;out vec4 r;void main(){float s=sin(q.x),d=cos(q.x),e=sin(q.y),f=cos(q.y);vec3 v=vec3(a*vec2(p.w,p.w*q.z),0);v.yz=mat2(d,s,-s,d)*v.yz;v.xy=mat2(f,e,-e,f)*v.xy;float is=.62+.5*abs(d*.8+s*.3);r=vec4(mix(c.rgb,vec3(.82,.82,.78),step(d,0.)*.85)*is,c.a);v+=p.xyz;float k=gor.z/(gor.z-v.z);gl_Position=vec4(v.xy*k*vec2(1./gor.x,1./gor.y),0,1);}`;
const FSK=`#version 300 es
precision mediump float;in vec4 r;out vec4 o;void main(){o=vec4(r.rgb*r.a,r.a);}`;

export function sahne(cv,{az,bitti,ilerle}){
  const gl=cv.getContext('webgl2',{alpha:false,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));gl.attachShader(p,q)}gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'p');gl.bindAttribLocation(p,2,'q');gl.bindAttribLocation(p,3,'c');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
  const PB=prog(VS2,FSB),PL=prog(VSL,FSL),PD=prog(VSL,FSD),PK=prog(VSK,FSK);
  const kare=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,kare);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const vq=gl.createVertexArray();gl.bindVertexArray(vq);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const COK=900,KV=new Float32Array(COK*12),kb=gl.createBuffer(),vk=gl.createVertexArray();gl.bindVertexArray(vk);const kp=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,kp);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.35,.45,-.5,.55,.2,.05,.5,-.55,.3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,kb);gl.bufferData(gl.ARRAY_BUFFER,KV.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(1+i,1)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const doku=(src,t,mip)=>{t=t||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const PU=pullar(),pt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,pt);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,PU.W,PU.H,0,gl.RGBA,gl.UNSIGNED_BYTE,PU.v);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const S={L:[],W:0,H:0,yer:null,basili:false};let en=1,boy=3,kir=true,hedef=[0,0],eg=[0,0],sars=0,sarsT=0,K=[],kat=[null,null],son=0,onceki='',calisiyor=false,katKir=true;const UFUK=-1.18,D=12,M=1.05;
  // ---- arka plan katmanları
  const katCiz=()=>{katKir=false;if(!S.yer||!S.W)return;const{X,Y,orman,no}=S.yer,W=Math.min(1700,Math.round(S.W*S.d*M)),H=Math.round(W*(S.H/S.W)),br=H/M/6,uy=H/2-UFUK*br,R=TOH(no+5);
    const a=tuval(W,H),g=a.getContext('2d');let q=g.createLinearGradient(0,0,0,uy);q.addColorStop(0,'#6fa6cf');q.addColorStop(.55,'#a9cbdc');q.addColorStop(.86,'#dfe3d6');q.addColorStop(1,'#efe0c0');g.fillStyle=q;g.fillRect(0,0,W,H);
    // bulut: alçak, akşamüstü ışıklı kümeler
    const bl=tuval(W>>1,H>>1),b=bl.getContext('2d');for(let k=0;k<5;k++){const bx=(.03+k*.24+R()*.1)*W/2,by=(.16+R()*.42)*uy/2,bw=(.07+R()*.09)*W/2*(1-.45*by/uy);for(let i=0;i<190;i++){const t=R()+R()-1,h=(1-t*t)*bw*(.2+.12*Math.sin(t*9+k*4)),r=bw*(.05+R()*.13)*(1.1-Math.abs(t)*.75),x=bx+t*bw,y=by-R()*h;const z=b.createRadialGradient(x,y-r*.2,0,x,y,r);const c=y>by-h*.25?'214,214,216':'255,250,240';z.addColorStop(0,`rgba(${c},.17)`);z.addColorStop(1,`rgba(${c},0)`);b.fillStyle=z;b.beginPath();b.arc(x,y,r,0,7);b.fill()}}g.drawImage(bl,0,0,W,H);
    const mw=Math.min(1240,W),mo=mw/W,mh=Math.round(H*mo);g.imageSmoothingQuality='high';g.drawImage(manzara(X,Y,S.yer.az,orman,mw,mh,br*mo,uy*mo),0,0,W,H);
    // yakın tarla
    const yes=Math.max(0,Math.min(1,orman*2.2-.05)),kar=(p,r,t)=>`rgb(${p.map((v,i)=>v+(r[i]-v)*t|0)})`,T1=[196,170,104],T2=[116,140,74];const ty=uy+br*.2;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/60)g.lineTo(x,ty+Math.sin(x/W*7+no)*br*.045+Math.sin(x/W*19+no*2)*br*.018);g.lineTo(W,H);g.closePath();q=g.createLinearGradient(0,ty,0,H);q.addColorStop(0,kar([188,176,128],[136,152,104],yes));q.addColorStop(.35,kar(T1,T2,yes));q.addColorStop(1,kar([150,122,66],[78,100,46],yes));g.fillStyle=q;g.fill();g.save();g.clip();
    const vx=W*.36;for(let i=0;i<2600;i++){const t=Math.pow(R(),1.5),y=ty+t*(H-ty),x=R()*W,u=(6+R()*46)*(.12+t*1.5)*W/1100;g.strokeStyle=R()<.5?`rgba(${yes>.5?'46,66,22':'112,84,34'},${.05+.13*R()})`:`rgba(${yes>.5?'196,206,130':'240,218,150'},${.05+.12*R()})`;g.lineWidth=.8+t*3.4;const k=(x-vx)/Math.max(8,y-ty+br*.1)*.12;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+u*.5,y-.6-t*2,x+u,y+k*u*.12);g.stroke()}g.restore();
    // uzak ağaçlar
    const agac=Math.round(5+yes*46);for(let i=0;i<agac;i++){const x=R()*W,y=ty+R()*br*.12,h=br*(.05+R()*.09);if(Math.abs(x-W*.36)<br*.2)continue;g.fillStyle=kar([98,104,62],[56,82,44],yes*.7+R()*.3);for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+(R()-.5)*h*.5,y-h*.45+(R()-.5)*h*.4,h*.27,h*.33,0,0,7);g.fill()}g.fillStyle='rgba(60,50,30,.35)';g.fillRect(x-h*.1,y,h*1.3,h*.07)}
    // yol
    const kx=W*.36,ky=ty+br*.015,yol=(l,r,c)=>{g.beginPath();g.moveTo(kx-.4,ky);g.lineTo(kx+.4,ky);g.lineTo(W/2+r*br,H);g.lineTo(W/2+l*br,H);g.closePath();g.fillStyle=c;g.fill()};yol(-5.5,-.95,kar([176,158,118],[140,140,104],yes));yol(-5.2,-1.35,'#77787a');yol(-5.2,-1.35,'rgba(255,226,170,.12)');yol(-1.62,-1.52,'#e9e8e0');yol(-4.98,-4.86,'#e9e8e0');
    const P=t=>1-1/(1+t*5.2);for(let i=0;i<26;i++){const t0=i/26+.01,t1=t0+.018,f=t=>Math.pow(t,2.6);const y0=ky+(H-ky)*f(t0),y1=ky+(H-ky)*f(t1),x=(y,l)=>kx+(W/2+l*br-kx)*(y-ky)/(H-ky);g.fillStyle='#ece9dc';g.beginPath();g.moveTo(x(y0,-3.33),y0);g.lineTo(x(y0,-3.24),y0);g.lineTo(x(y1,-3.24),y1);g.lineTo(x(y1,-3.33),y1);g.fill()}
    for(let i=0;i<900;i++){const t=Math.pow(R(),.6),y=ky+(H-ky)*t,l=-5.1+R()*4;g.fillStyle=R()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.08)';g.fillRect(kx+(W/2+l*br-kx)*t,y,1+t*3,1+t)}
    // ön ot katmanı ve levha gölgesi
    const o=tuval(W,H),f=o.getContext('2d');const g0=H-br*.42;f.fillStyle='rgba(40,34,18,.3)';f.beginPath();const sx=W/2;f.moveTo(sx-en*.3*br*1.7,g0);f.lineTo(sx+en*.34*br*1.7,g0);f.lineTo(sx+en*.75*br*1.8,H);f.lineTo(sx+en*.02*br,H);f.closePath();f.filter='blur('+br*.03+'px)';f.fill();f.filter='none';
    const n=Math.round(W*1.15);for(let i=0;i<n;i++){const t=R(),x=R()*W,y=g0-br*.1+t*br*.62;const yola=kx+(W/2-1.05*br-kx)*Math.min(1,(y-ky)/(H-ky));if(x<yola+R()*br*.2)continue;const h=br*(.07+R()*.2)*(.6+t*.7),e=(R()-.42)*h*.75,c=R();f.strokeStyle=c<.12?`rgba(238,220,160,${.5+R()*.4})`:kar([112+R()*92,92+R()*74,44+R()*36],[52+R()*70,84+R()*64,30+R()*28],yes*.85+R()*.15);f.lineWidth=Math.max(1,br*.008*(1+R()));f.beginPath();f.moveTo(x,y+4);f.quadraticCurveTo(x+e*.2,y-h*.6,x+e,y-h);f.stroke()}
    for(let i=0;i<46;i++){const x=W*(.44+R()*.56),y=H-R()*br*.45,r=br*(.012+R()*.012);f.fillStyle=R()<.5?'#d9503a':'#f3efe2';for(let k=0;k<4;k++){f.beginPath();f.arc(x+Math.cos(k*1.57)*r*.7,y+Math.sin(k*1.57)*r*.6,r*.8,0,7);f.fill()}f.fillStyle='#3a2c12';f.beginPath();f.arc(x,y,r*.4,0,7);f.fill()}
    kat=[doku(a,kat[0]),doku(o,kat[1])]};
  // ---- yerleşim
  const diz=()=>{const n=S.L.length;if(!n||!S.W)return;boy=3;en=3*S.W/S.H;const top=n===1?1.02:0;const w=n===1?Math.min(en*2*.9,5.6,3.1*ORAN*.78):Math.min(en*2*.82,3.72),h=w/ORAN,ara=n===1?0:.1,yuk=n*h+(n-1)*ara,ust=n===1?top+h/2:2.86;S.L.forEach((l,i)=>{l.w=w;l.h=h;l.y=ust-h/2-i*(h+ara)});S.orta=ust-yuk/2;S.ust=ust;kir=true;S.yerlesti?.()};
  const bak=(x,y,z)=>{const c=Math.cos(eg[0]),s=Math.sin(eg[0]),d=Math.cos(eg[1]),e=Math.sin(eg[1]);y-=S.orta;let Y=d*y-e*z,Z=e*y+d*z;const X=c*x+s*Z;Z=-s*x+c*Z;Y+=S.orta;const q=D/(D-Z);return[X*q,Y*q,Z]};
  S.ekran=(l,u,v)=>{const p=bak((u-.5)*l.w,l.y+(.5-v)*l.h,0);return[(p[0]/en+1)/2*S.W,(1-p[1]/boy)/2*S.H]};
  S.uv=(l,px,py)=>{let u=.5,v=.5;for(let i=0;i<5;i++){const e=S.ekran(l,u,v);u+=(px-e[0])/(l.w/en/2*S.W);v+=(py-e[1])/(l.h/boy/2*S.H)}return[u,v]};
  // ---- levha nesnesi
  const maskeKur=l=>{const c=l.mc.getContext('2d');c.globalCompositeOperation='source-over';c.fillStyle='#fff';c.fillRect(0,0,TW,TH);l.kap=new Float32Array(G[0]*G[1]).fill(1);l.dok=0;l.dokT=0;l.bitti=false;l.cur=0;l.mk=true};
  S.kur=(Y,yer)=>{K=[];S.L.forEach(l=>[l.on,l.alt,l.mt].forEach(t=>gl.deleteTexture(t)));S.L=Y.map(y=>{const on=onYuz(y),al=altYuz(y),l={y0:y,no:y.no,mc:tuval(TW,TH)};const k=tuval(48,20),kc=k.getContext('2d',{willReadFrequently:true});kc.drawImage(on,0,0,48,20);l.renk=kc.getImageData(0,0,48,20).data;l.on=doku(on,null,true);l.alt=doku(al.c,null,true);l.alan=al.alan;maskeKur(l);l.mt=doku(l.mc);if(y.acik){l.dok=1;l.bitti=true;l.kap.fill(0)}return l});S.yer=yer;katKir=true;sars=az?0:.05;sarsT=performance.now();diz();S.uyan()};
  S.oranB=l=>{const[a,b,c,d]=l.alan;let t=0,n=0;for(let j=0;j<G[1];j++)for(let i=0;i<G[0];i++){const x=(i+.5)/G[0],y=(j+.5)/G[1];if(x<a||x>c||y<b||y>d)continue;n++;t+=1-l.kap[j*G[0]+i]}return n?t/n:0};
  // ---- kırıntı
  const kirinti=(l,u,v,boyu,hiz,n)=>{const i=(Math.min(47,Math.max(0,u*48|0))+Math.min(19,Math.max(0,v*20|0))*48)*4,p=bak((u-.5)*l.w,l.y+(.5-v)*l.h,.03);if(K.length>=COK)K.shift();K.push({x:p[0],y:p[1],z:p[2]+.03,vx:hiz[0]+(Math.random()-.5)*.9,vy:hiz[1]+(Math.random())*.7,vz:.5+Math.random()*1.1,a:Math.random()*6,b:Math.random()*6,va:(Math.random()-.5)*16,vb:(Math.random()-.5)*8,s:boyu,o:.45+Math.random()*.8,r:l.renk[i]/255,g:l.renk[i+1]/255,m:l.renk[i+2]/255,yer:-2.46-Math.random()*.42,t:0})};
  // ---- kazıma: para kenarı gibi, damarlı iz
  const tara=[];S.basla=(l,u,v)=>{tara.length=0;const n=22;for(let i=0;i<n;i++)tara.push({o:(i+.5)/n-.5+(Math.random()-.5)*.02,g:.8+Math.random()*1.15,a:Math.random()<.14?.1:.55+Math.random()*.6,f:Math.random()*9,k:(Math.random()-.5)*34});S.sonuv=[u,v];S.basili=true;S.ciz_=l;iz(l,u,v,u+.004,v+.002,.6)};
  const EN=74;function iz(l,u0,v0,u1,v1,guc=1){const c=l.mc.getContext('2d');c.globalCompositeOperation='destination-out';let x0=u0*TW,y0=v0*TH,x1=u1*TW,y1=v1*TH;const dx=x1-x0,dy=y1-y0,b=Math.hypot(dx,dy);if(b<.5)return;const n=Math.max(1,Math.ceil(b/20));const ac=Math.atan2(dy,dx);let da=ac-(l.aci??ac);while(da>1.57)da-=3.1416;while(da<-1.57)da+=3.1416;l.aci=(l.aci??ac)+da*.5;const nx=-Math.sin(l.aci),ny=Math.cos(l.aci);c.lineCap='butt';
    for(let k=0;k<n;k++){const a=k/n,e=(k+1)/n;for(const t of tara){t.f+=.22;const w=t.a*(.82+.42*Math.sin(t.f+t.o*30));if(w<.3)continue;c.globalAlpha=w*guc>.62?1:.5;c.lineWidth=EN/22*1.25*t.g*(.7+w*.4);const o=t.o*EN,q=t.k,ux=nx*o+dx/b*q,uy=ny*o+dy/b*q;c.beginPath();c.moveTo(x0+dx*a+ux,y0+dy*a+uy);c.lineTo(x0+dx*e+ux+dx/b*1.5,y0+dy*e+uy+dy/b*1.5);c.stroke()}
      if(Math.random()<.5){c.globalAlpha=1;const o=(Math.random()<.5?-1:1)*(EN*.42+Math.random()*13),px=x0+dx*a+nx*o,py=y0+dy*a+ny*o,r=4+Math.random()*13;c.beginPath();for(let q=0;q<6;q++){const t=q/6*6.28+Math.random()*.7,s=r*(.5+Math.random()*.7);c.lineTo(px+Math.cos(t)*s,py+Math.sin(t)*s*.8)}c.fill()}}
    c.globalAlpha=1;l.mk=true;
    // ızgara
    const g=G[0]/TW,adim=Math.max(1,Math.ceil(b/8));let cikan=0;const r=EN*.5;for(let s=0;s<=adim;s++){const x=x0+dx*s/adim,y=y0+dy*s/adim,i0=Math.max(0,(x-r)*g|0),i1=Math.min(G[0]-1,(x+r)*g|0),j0=Math.max(0,(y-r)*g|0),j1=Math.min(G[1]-1,(y+r)*g|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=Math.hypot((i+.5)/g-x,(j+.5)/g-y);if(q<r){const o=j*G[0]+i,e=l.kap[o];if(e>0){const y2=Math.max(0,e-.2*guc);cikan+=e-y2;l.kap[o]=y2}}}}
    const m=Math.min(9,cikan*.9);for(let i=0;i<m;i++)if(Math.random()<m-i)kirinti(l,u1+(Math.random()-.5)*.05,v1+(Math.random()-.5)*.1,l.w*(.006+Math.random()*Math.random()*.02),[dx*.01,-dy*.008]);
    S.uyan();return cikan}
  S.suru=(l,u,v)=>{const[a,b]=S.sonuv,m=Math.hypot((u-a)*TW,(v-b)*TH);if(m<2)return 0;const c=iz(l,a,b,u,v)||0;S.sonuv=[u,v];if(!l.bitti){const o=S.oranB(l);ilerle?.(l,o);if(o>.56)S.dok(l)}return m};
  S.birak=()=>{S.basili=false;S.L.forEach(l=>delete l.aci)};
  S.iz=(l,u0,v0,u1,v1,g)=>{if(!tara.length)S.basla(l,u0,v0);S.basili=false;iz(l,u0,v0,u1,v1,g)};
  S.dok=l=>{if(l.bitti)return;l.bitti=true;l.dokT=performance.now();l.ps=PU.T.map((t,i)=>[t[2],i]).sort((a,b)=>a[0]-b[0]);l.cur=0;sars=az?0:.035;sarsT=l.dokT;if(az){l.dok=1;l.dokT=0;kir=true;bitti?.(l)}S.uyan()};
  S.kirlet=()=>{kir=true;S.uyan()};S.egim=(x,y)=>{if(az)return;hedef=[x,y];S.uyan()};
  S.boyut=()=>{const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2),a=w+'x'+h+'x'+d;if(!w||!h||a===onceki)return;onceki=a;S.W=w;S.H=h;S.d=d;cv.width=w*d;cv.height=h*d;katKir=true;diz();S.uyan()};
  new ResizeObserver(S.boyut).observe(cv);
  // ---- döngü: yalnız gerekince
  const TA=[0,1,2,3];function ciz(){gl.viewport(0,0,cv.width,cv.height);gl.bindVertexArray(vq);gl.useProgram(PB.p);gl.uniform1i(PB.u.t,0);gl.activeTexture(gl.TEXTURE0);const B=(t,f)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(PB.u.k,-M-eg[0]*f,-M+eg[1]*f*.5,2*M,2*M);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};if(kat[0])B(kat[0],.12);
    // direkler
    const n=S.L.length,l0=S.L[0];if(!n||!l0.w)return;const lw=l0.w,EG=[eg[0],eg[1],S.orta,0],x=lw*.3,dw=lw*(n>1?.035:.026);gl.useProgram(PD.p);gl.uniform3f(PD.u.gor,en,boy,D);gl.uniform4f(PD.u.egim,...EG);gl.uniform1f(PD.u.z,-.09);const us=S.ust+.12,al=-2.72,by=us-al;gl.uniform1f(PD.u.boy,by);const ls=S.L[n-1];gl.uniform4f(PD.u.golge,ls.y-ls.h/2-al-.2,ls.y-ls.h/2-al+.03,0,0);for(const s of[-1,1]){gl.uniform4f(PD.u.k,s*x,(us+al)/2,dw,by);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.useProgram(PL.p);gl.uniform3f(PL.u.gor,en,boy,D);gl.uniform4f(PL.u.egim,...EG);gl.uniform1f(PL.u.oran,ORAN);['on','alt','mask','pul'].forEach((a,i)=>gl.uniform1i(PL.u[a],i));
    for(const l of S.L){if(l.mk){l.mk=false;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,l.mt);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,l.mc)}
      gl.uniform4f(PL.u.k,0,l.y,l.w,l.h);gl.uniform1f(PL.u.tip,1);gl.uniform1f(PL.u.z,-.055);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.uniform1f(PL.u.tip,0);gl.uniform1f(PL.u.z,0);gl.uniform1f(PL.u.dok,l.dok);[l.on,l.alt,l.mt,pt].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.activeTexture(gl.TEXTURE0);
    if(K.length){for(let i=0;i<K.length;i++){const k=K[i],o=i*12,s=k.t>2.4?Math.max(0,1-(k.t-2.4)/.8):1;KV[o]=k.x;KV[o+1]=k.y;KV[o+2]=k.z;KV[o+3]=k.s;KV[o+4]=k.a;KV[o+5]=k.b;KV[o+6]=k.o;KV[o+7]=0;KV[o+8]=k.r;KV[o+9]=k.g;KV[o+10]=k.m;KV[o+11]=s}gl.useProgram(PK.p);gl.uniform3f(PK.u.gor,en,boy,D);gl.bindVertexArray(vk);gl.bindBuffer(gl.ARRAY_BUFFER,kb);gl.bufferSubData(gl.ARRAY_BUFFER,0,KV,0,K.length*12);gl.drawArraysInstanced(gl.TRIANGLE_FAN,0,5,K.length)}
    gl.bindVertexArray(vq);gl.useProgram(PB.p);if(kat[1])B(kat[1],-.1)}
  function kare_(t){if(!S.acik||document.hidden){calisiyor=false;return}const dt=Math.min(.034,(t-son)/1000||.016);son=t;let canli=false;if(katKir&&S.W){katCiz();kir=true}
    const taban=[-.075+hedef[0]*.12,.012+hedef[1]*.05];if(!S.basili)for(let i=0;i<2;i++){const f=taban[i]-eg[i];if(Math.abs(f)>.0004){eg[i]+=f*(1-Math.exp(-dt*7));canli=true}}
    let sl=0;if(sars){const q=(t-sarsT)/1000;sl=sars*Math.exp(-q*3.4)*Math.sin(q*21);if(q>1.6)sars=0;canli=true}const g0=eg[0];eg[0]+=sl;
    for(const l of S.L)if(l.dokT){const q=(t-l.dokT)/1000/1.15;l.dok=Math.min(1,q*q*.75+q*.25);const e=l.dok*1.25-.12;while(l.cur<l.ps.length&&l.ps[l.cur][0]<e){const p=PU.T[l.ps[l.cur][1]],u=p[0]/TW,v=p[1]/TH,i=Math.min(G[0]-1,u*G[0]|0)+Math.min(G[1]-1,v*G[1]|0)*G[0];if(l.kap[i]>.3&&Math.random()<.92)kirinti(l,u,v,l.w*(.014+Math.random()*.02),[0,-.4]);l.kap[i]=0;l.cur++}canli=true;if(q>=1){l.dokT=0;l.kap.fill(0);bitti?.(l)}}
    if(K.length){canli=true;for(let i=K.length-1;i>=0;i--){const k=K[i];k.t+=dt;if(k.y>k.yer){k.vy-=9.2*dt;const s=Math.exp(-dt*1.5);k.vx=(k.vx+Math.sin(k.t*9+k.b)*.05)*s;k.vz*=s;k.vy*=Math.exp(-dt*.9);k.x+=k.vx*dt;k.y+=k.vy*dt;k.z=Math.min(1.6,k.z+k.vz*dt);k.a+=k.va*dt;k.b+=k.vb*dt;if(k.y<=k.yer){k.y=k.yer;k.a=1.25;k.t=0}}else if(k.t>3.2)K.splice(i,1)}}
    if(canli||kir){kir=false;ciz()}eg[0]=g0;if(canli||S.basili)requestAnimationFrame(kare_);else calisiyor=false}
  S.uyan=()=>{kir=true;if(!calisiyor&&S.acik&&!document.hidden){calisiyor=true;son=performance.now();requestAnimationFrame(kare_)}};
  document.addEventListener('visibilitychange',()=>S.uyan());S.acik=true;S.sayac=()=>K.length;return S}
