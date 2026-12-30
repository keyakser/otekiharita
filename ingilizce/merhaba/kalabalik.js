// Selam veren insanlar: WebGL2. Harita düzlemi x -0,5..0,5; kuzey artı. İnsan biçimi insan.bin (Kalabalık haritasıyla aynı), hareket ve yüz burada.
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),kar=(a,b,u)=>a+(b-a)*u,pur=(a,b,v)=>{v=kis((v-a)/(b-a));return v*v*(3-2*v)};
const carp=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o};
const dg=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};export const rn=h=>[1,3,5].map(i=>dg(parseInt(h.slice(i,i+2),16)));
export const SURE=2.1; // bir selamın süresi (sn)
export function sahne(el,{IL,BI,az,ustCiz,kare}){
 const cv=document.createElement('canvas'),us=document.createElement('canvas'),c2=us.getContext('2d');el.prepend(cv,us);
 const g=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});if(!g)return null;
 const S={cv,c2,W:0,Y:0,d:1,kir:true,P:[],sec:0},kam=S.kam={x:0,y:0,d:2,yon:0,eg:0},FOV=Math.PI/6.4;let mv=new Float32Array(16),goz=[0,0,1],uc=null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(t);g.shaderSource(q,'#version 300 es\nprecision highp float;'+s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(p,q)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const U={};return{p,u:n=>U[n]??=g.getUniformLocation(p,n)}};
 // ---- kamera
 const pay=()=>S.W<600?{u:44,a:14}:{u:20,a:64};
 S.sigan=()=>{const as=S.W/S.Y||1,t=Math.tan(FOV/2);return Math.max(1.0/2/(t*as)*(S.W<600?.99:.98)+.13,.62/2/t*.98)};
 const egim=d=>kis(kar(1.12,S.W<600?.4:.6,pur(Math.log(.22),Math.log(1.9),Math.log(d)))+kam.eg,.05,1.3);
 const kur=()=>{const e=egim(kam.d),{x,y,d,yon}=kam,f=[Math.sin(yon)*Math.sin(e),Math.cos(yon)*Math.sin(e),-Math.cos(e)],r=[Math.cos(yon),-Math.sin(yon),0],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
  goz=[x-f[0]*d,y-f[1]*d,-f[2]*d];const n=d*.05,u2=d*9,t=1/Math.tan(FOV/2),as=S.W/S.Y,P=new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(u2+n)/(n-u2),-1,0,0,2*u2*n/(n-u2),0]),dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dt(r,goz),-dt(u,goz),dt(f,goz),1]);mv=carp(P,V);Object.assign(kam,{f,r,u,t,as})};
 S.izdus=(x,y,z)=>{const w=mv[3]*x+mv[7]*y+mv[11]*z+mv[15];if(w<=1e-4)return null;return[((mv[0]*x+mv[4]*y+mv[8]*z+mv[12])/w*.5+.5)*S.W,(.5-(mv[1]*x+mv[5]*y+mv[9]*z+mv[13])/w*.5)*S.Y,w]};
 S.yer=(px,py)=>{const a=(px/S.W*2-1)*kam.as/kam.t,b=(1-py/S.Y*2)/kam.t,d=[0,1,2].map(i=>kam.f[i]+kam.r[i]*a+kam.u[i]*b);if(d[2]>-.02)return null;const s=-goz[2]/d[2];return[goz[0]+d[0]*s,goz[1]+d[1]*s]};
 const sinirla=()=>{kam.d=kis(kam.d,.16,S.sigan()*1.15);kam.x=kis(kam.x,-.52,.52);kam.y=kis(kam.y,-.26,.26);kam.eg=kis(kam.eg,-.5,.4);kam.yon=kis(kam.yon,-.9,.9)};
 S.git=(h,sn=.9)=>{if(az||!sn){Object.assign(kam,h);uc=null}else uc={a:{...kam},b:{...kam,...h},t:performance.now()/1e3,sn};S.uyan()};
 S.tam=(sn)=>S.git({x:0,y:S.W<600?-.02:-.012,d:S.sigan(),yon:0,eg:0},sn);
 // ---- insanın ekrandaki boyu: uzakta da seçilsin, yaklaşınca büyüsün
 S.boyPx=()=>{const o=S.sigan()/kam.d;return(S.W<600?22:36)*Math.pow(Math.max(.8,o),.72)};S.boy=()=>S.boyPx()/1.1/(S.Y*kam.t/2/kam.d);
 // ---- zemin
 const PZ=prog(`out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`,`in vec2 uv;out vec4 o;uniform vec3 goz,f,r,u;uniform vec2 ac;uniform sampler2D M;uniform float kal;uniform vec3 den,kara,yan,vur;
  float q(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(q(i),q(i+vec2(1,0)),f.x),mix(q(i+vec2(0,1)),q(i+vec2(1,1)),f.x),f.y);}
  vec2 gx,gy;vec4 m(vec2 p){vec2 k=vec2(p.x,-p.y)/vec2(1.2,.6)+.5;if(k.x<0.||k.x>1.||k.y<0.||k.y>1.)return vec4(0);return textureGrad(M,k,gx,gy);}
  void main(){vec2 s=uv*2.-1.;vec3 d=normalize(f+r*s.x*ac.x+u*s.y*ac.y);vec3 c=den;vec2 p=goz.xy-d.xy*goz.z/min(d.z,-.01);gx=dFdx(p)/vec2(1.2,-.6);gy=dFdy(p)/vec2(1.2,-.6);if(d.z<-.02){vec2 y=normalize(d.xy);c=den*(.985+.03*ns(p*22.));
   vec4 a=m(p);float ks=smoothstep(.45,.55,a.r);
   float yn=0.;for(int i=1;i<14;i++)yn=max(yn,smoothstep(.45,.55,m(p+y*kal*float(i)/13.).r));
   float gl=0.;for(int i=0;i<5;i++)gl+=smoothstep(.2,.8,m(p+vec2(-.45,.55)*kal*(1.+float(i)*.55)).r)/5.;
   c*=1.-.17*gl;c=mix(c,yan*(.92+.1*ns(p*vec2(260.,20.))),yn);vec3 k=kara*(.965+.05*ns(p*16.)+.02*ns(p*160.));k=mix(k,vur,a.g*.42);c=mix(c,k,ks);}
   o=vec4(pow(c,vec3(1./2.2))+(q(gl_FragCoord.xy)-.5)*.006,1);}`);
 const PC=prog(`layout(location=0)in vec4 s;layout(location=1)in float il;uniform mat4 kam;uniform vec2 ek;uniform float en,sec;void main(){int i=gl_VertexID;vec2 k=vec2(i==1||i>3?1.:0.,i<2||i==4?-1.:1.);vec4 a=kam*vec4(s.xy,0.,1.),b=kam*vec4(s.zw,0.,1.);if(a.w<.01||b.w<.01||(sec>0.&&abs(il-sec)>.5)){gl_Position=vec4(2,2,2,1);return;}vec2 d=(b.xy/b.w-a.xy/a.w)*ek;d=d/max(length(d),1e-5);vec4 p=k.x<.5?a:b;p.xy+=(vec2(-d.y,d.x)*k.y+d*(k.x*2.-1.)*.5)*en/ek*p.w;gl_Position=p;}`,`uniform vec4 rk;out vec4 o;void main(){o=rk;}`);
 // a: x y dönüş boy | b: zıplama kol sallama canlılık | c: renk, biçim | d: ten saç eğim ağız
 const PI=prog(`layout(location=0)in vec3 po;layout(location=1)in vec3 no;layout(location=2)in vec3 pa;layout(location=3)in vec4 a;layout(location=4)in vec4 b;layout(location=5)in vec4 c0;layout(location=6)in vec4 d;
  uniform mat4 kam;uniform vec2 gunes;uniform float gol;out vec3 n,c,yz;out float agz,yk;
  void main(){float bo=a.w;vec3 v=po,m=no;int k=int(pa.x*16.+.5),bic=int(c0.w+.5);yz=vec3(0);agz=d.w;yk=k==2?po.z:0.;
  if(k>=4&&k<=7){float yn=(k==5||k==7)?1.:-1.;vec3 q=v-vec3(pa.y,0.,pa.z);q*=vec3(1.08,1.08,1.04);float ac=.06*yn;if(yn>0.)ac=.06+b.y*(2.55+b.z*.42);else ac=.06+b.y*.16;ac*=yn;float s=sin(ac),o=cos(ac);v=vec3(pa.y-yn*.026,0.,pa.z)+vec3(q.x*o-q.z*s,q.y,q.x*s+q.z*o);m=vec3(m.x*o-m.z*s,m.y,m.x*s+m.z*o);if(yn>0.)v.y-=b.y*.05*smoothstep(0.,.3,-q.z);}
  if(k==2&&bic==1){float e=smoothstep(.62,.36,v.z);v.xy*=1.+e*.42;m.z+=e*.2;}
  if(k==3||k==8){if(k==3)yz=vec3(v.xz,v.y<-.02?1.:0.);v=(v-vec3(0,0,.86))*1.24+vec3(0,0,.872);if(k==8&&bic==1&&po.z<1.&&po.y>-.02){v.z-=.15*smoothstep(1.,.93,po.z);v.xy*=1.06;}if(k==8&&po.y<.01)v.z+=max(0.,.992-po.z)*.8*1.24;float ya=.1+b.y*.34,sa=sin(ya),ca=cos(ya);vec3 w=v-vec3(0,.02,.87);v=vec3(w.x,w.y*ca+w.z*sa,w.z*ca-w.y*sa)+vec3(0,.02,.87);m=vec3(m.x,m.y*ca+m.z*sa,m.z*ca-m.y*sa);float s=sin(d.z),o=cos(d.z);vec3 q=v-vec3(0,0,.84);v=vec3(q.x*o-q.z*s,q.y,q.x*s+q.z*o+.84);m=vec3(m.x*o-m.z*s,m.y,m.x*s+m.z*o);}
  float ez=b.x<0.?b.x:0.;v.z*=1.+ez;v.xy*=1.-ez*.5;
  float cy=cos(a.z),sy=sin(a.z);v.xy=vec2(v.x*cy-v.y*sy,v.x*sy+v.y*cy);m.xy=vec2(m.x*cy-m.y*sy,m.x*sy+m.y*cy);vec3 W=vec3(a.xy,max(0.,b.x)*bo)+v*bo;n=m;
  c=c0.rgb;vec3 ten=d.x<.25?vec3(.80,.52,.37):d.x<.5?vec3(.68,.41,.27):d.x<.78?vec3(.53,.30,.18):vec3(.86,.60,.46);if(k<=1)c=mix(vec3(.045,.06,.09),vec3(.16,.13,.11),fract(d.y*7.));if(k==3||k==6||k==7)c=ten;if(bic==1&&k<=1&&po.z>.07)c=mix(ten,c,step(.5,fract(d.y*3.)));if(k==8)c=d.y>.93?vec3(.74,.74,.72):d.y>.74?vec3(.30,.13,.045):d.y>.5?vec3(.10,.05,.025):vec3(.018,.013,.012);
  c=mix(mix(vec3(dot(c,vec3(.3,.5,.2))),vec3(.55,.66,.62),.7),c,b.w);
  if(gol>.5){float h=W.z;W.xy+=h*gunes;W.z=.0004*bo;}gl_Position=kam*vec4(W,1.);}`,`in vec3 n,c,yz;in float agz,yk;uniform float gol;uniform vec2 gunes;out vec4 o;void main(){if(gol>.5){o=vec4(.16,.20,.17,.2);return;}vec3 m=normalize(n),l=normalize(vec3(-gunes,1.1));float d=max(0.,dot(m,l));vec3 b=mix(c,vec3(.93,.9,.84),smoothstep(.826,.834,yk));
  if(yz.z>.5){vec2 p=yz.xy;float px=fwidth(p.x)+1e-5;if(px<.02){vec2 e=vec2(abs(p.x)-.031,p.y-.938);float g=1.-smoothstep(-px,px,length(e*vec2(1.,.8))-.0098);b=mix(b,vec3(.02),g);vec2 q=p-vec2(0.,.893);float ac=agz;float u=length(q*vec2(1.,1./(.35+ac*.55)))-.03;float yr=1.-smoothstep(-px,px,u);yr*=smoothstep(-px,px,.004-q.y+ac*.004);if(ac>.05)b=mix(b,vec3(.22,.02,.02),yr);else{float g2=1.-smoothstep(0.,px*1.2,abs(length(q-vec2(0.,.028))-.036)-.0028);g2*=step(q.y,.008);b=mix(b,vec3(.22,.05,.04),g2*.8);}b=mix(b,vec3(.86,.28,.2),.32*(1.-smoothstep(.0,.02,length(vec2(abs(p.x)-.052,p.y-.908)))));}}
  vec3 q=b*(vec3(1.42,1.27,1.08)*d+mix(vec3(.34,.36,.33),vec3(.52,.60,.64),m.z*.5+.5));q=q/(1.+q*.16);o=vec4(pow(q,vec3(1./2.2)),1);}`);
 // insan biçimi (yalnız ince ayrıntı)
 const hd=new Uint16Array(BI,0,4),nv=hd[0],ni=hd[1],va=g.createVertexArray(),fl=Float32Array.from(new Int16Array(BI,8,nv*9),v=>v/16000);g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,fl,g.STATIC_DRAW);for(let l=0;l<3;l++){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,36,l*12)}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(BI,8+nv*18,ni),g.STATIC_DRAW);
 const COK=600,KD=new Float32Array(COK*16),KB=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,KB);g.bufferData(g.ARRAY_BUFFER,KD.byteLength,g.DYNAMIC_DRAW);for(let l=0;l<4;l++){g.enableVertexAttribArray(3+l);g.vertexAttribPointer(3+l,4,g.FLOAT,false,64,l*16);g.vertexAttribDivisor(3+l,1)}
 const SG=[];for(const f of IL)for(const h of f.h)for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];SG.push(p[0],p[1],q[0],q[1],f.k)}const cva=g.createVertexArray(),nS=SG.length/5;g.bindVertexArray(cva);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(SG),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,20,0);g.vertexAttribDivisor(0,1);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,1,g.FLOAT,false,20,16);g.vertexAttribDivisor(1,1);g.bindVertexArray(null);
 const mc=document.createElement('canvas');mc.width=2400;mc.height=1200;const mx=mc.getContext('2d'),MT=g.createTexture(),yolu=f=>{for(const h of f.h){h.forEach((p,i)=>mx[i?'lineTo':'moveTo'](1200+p[0]*2000,600-p[1]*2000));mx.closePath()}};let mSec=-1;
 const maske=()=>{if(S.sec===mSec)return;mSec=S.sec;mx.globalCompositeOperation='source-over';mx.fillStyle='#000';mx.fillRect(0,0,2400,1200);mx.fillStyle=mx.strokeStyle='#f00';mx.lineWidth=2;mx.lineJoin='round';mx.beginPath();for(const f of IL)yolu(f);mx.fill();mx.stroke();const f=IL.find(i=>i.k===mSec);if(f){mx.globalCompositeOperation='lighter';mx.fillStyle='#0f0';mx.beginPath();yolu(f);mx.fill()}g.bindTexture(g.TEXTURE_2D,MT);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,mc);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)};
 const RZ={den:rn('#bfe6dc'),kara:rn('#fff3d9'),yan:rn('#d9a86a'),vur:rn('#ffc04a')},GUN=[.44,.2];
 // ---- bir insanın o andaki duruşu
 const durus=(p,t)=>{const u=p.tut??t-p.t0;let z=0,kol=0,sal=0,ag=0,eg=p.eg0,don=p.sec?0:p.don;if(u>=0&&u<SURE){const gir=pur(0,.28,u),cik=1-pur(SURE-.42,SURE,u),e=gir*cik;kol=e*(1+.12*Math.sin(Math.min(1,u/.3)*Math.PI));sal=Math.sin((u-.25)*11.5)*e;don=p.sec?p.don*(1-gir):p.don*(1-e);const h=u/.42;if(h<1&&!az)z=h<.18?-h*.9:Math.sin((h-.18)/.82*Math.PI)*.2;else if(h<1.25&&!az)z=-.12*Math.sin((h-1)/.25*Math.PI);ag=u<.15?0:u<1.15?.5+.5*Math.abs(Math.sin(u*13)):0;ag*=cik;eg=p.eg0*(1-e)+e*.09*Math.sin(u*5.2)}return[z,kol,sal,ag,eg,don]};
 const ciz=(t,dt)=>{maske();kur();const bo=S.boy();S.bo=bo;const n=S.P.length;for(let i=0;i<n;i++){const p=S.P[i],[z,kol,sal,ag,eg,don]=durus(p,t),h=p.on?1:0;if(p.vv!==h){p.vv=az?h:p.vv+kis(h-p.vv,-dt*4,dt*4);S.kir=true}const o=i*16,b=bo*p.boy*kar(.62,p.one?1.16:1,p.vv);p.bo=b;p.z=z;KD.set([p.x,p.y,don,b,z,kol,sal,p.vv,p.rk[0],p.rk[1],p.rk[2],p.bic,p.ten,p.sac,eg,ag],o)}
  if(g.isContextLost())return;g.viewport(0,0,cv.width,cv.height);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.bindVertexArray(null);g.useProgram(PZ.p);g.uniform3fv(PZ.u('goz'),goz);g.uniform3fv(PZ.u('f'),kam.f);g.uniform3fv(PZ.u('r'),kam.r);g.uniform3fv(PZ.u('u'),kam.u);g.uniform2f(PZ.u('ac'),kam.as/kam.t,1/kam.t);g.uniform1f(PZ.u('kal'),.011);for(const k in RZ)g.uniform3fv(PZ.u(k),RZ[k]);g.bindTexture(g.TEXTURE_2D,MT);g.drawArrays(g.TRIANGLES,0,3);
  g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE);g.useProgram(PC.p);g.uniformMatrix4fv(PC.u('kam'),false,mv);g.uniform2f(PC.u('ek'),cv.width/2,cv.height/2);g.bindVertexArray(cva);g.uniform1f(PC.u('sec'),0);g.uniform1f(PC.u('en'),.6*S.d);g.uniform4f(PC.u('rk'),.62,.45,.25,.42);g.drawArraysInstanced(g.TRIANGLES,0,6,nS);if(S.sec){g.uniform1f(PC.u('sec'),S.sec);g.uniform1f(PC.u('en'),1.7*S.d);g.uniform4f(PC.u('rk'),.83,.21,.12,1);g.drawArraysInstanced(g.TRIANGLES,0,6,nS)}
  g.useProgram(PI.p);g.uniformMatrix4fv(PI.u('kam'),false,mv);g.uniform2fv(PI.u('gunes'),GUN);g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,KB);g.bufferSubData(g.ARRAY_BUFFER,0,KD,0,n*16);
  // gölgeler üst üste koyulaşmasın: kalıp tamponu
  g.enable(g.STENCIL_TEST);g.clearStencil(0);g.clear(g.STENCIL_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.stencilFunc(g.EQUAL,0,255);g.stencilOp(g.KEEP,g.KEEP,g.INCR);g.uniform1f(PI.u('gol'),1);g.drawElementsInstanced(g.TRIANGLES,ni,g.UNSIGNED_SHORT,0,n);g.disable(g.STENCIL_TEST);
  g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.uniform1f(PI.u('gol'),0);g.drawElementsInstanced(g.TRIANGLES,ni,g.UNSIGNED_SHORT,0,n);g.bindVertexArray(null);
  c2.setTransform(S.d,0,0,S.d,0,0);c2.clearRect(0,0,S.W,S.Y);ustCiz(S,t)};
 S.bas=p=>S.izdus(p.x,p.y,p.bo*(1.13+Math.max(0,p.z)));
 // ---- döngü: yalnız gerekince
 let onc=0,gor=true,cal=false;const don=ms=>{const t=ms/1e3,dt=Math.min(.05,t-onc);onc=t;if(!gor||document.hidden||!S.W){cal=false;return}
  if(uc){const u=kis((t-uc.t)/uc.sn),e=u*u*u*(u*(u*6-15)+10);for(const k of['x','y','yon','eg'])kam[k]=kar(uc.a[k],uc.b[k],e);kam.d=Math.exp(kar(Math.log(uc.a.d),Math.log(uc.b.d),e));if(u>=1)uc=null;S.kir=true}
  const canli=kare(t);if(S.P.some(p=>t>=p.t0-.02&&t<p.t0+SURE+.1))S.kir=true;if(S.kir){S.kir=false;ciz(t,dt)}if(S.kir||uc||canli||S.P.some(p=>p.t0>t&&p.t0<t+30))requestAnimationFrame(don);else cal=false};
 S.uyan=()=>{S.kir=true;if(!cal&&gor&&!document.hidden){cal=true;onc=performance.now()/1e3;requestAnimationFrame(don)}};
 new IntersectionObserver(L=>{gor=L.at(-1).isIntersecting;S.uyan()}).observe(el);document.addEventListener('visibilitychange',S.uyan);
 S.boyut=()=>{const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h||w===S.W&&h===S.Y&&d===S.d)return;const tam=!S.W||kam.d>=S.sigan()*.93;S.W=w;S.Y=h;S.d=d;for(const c of[cv,us]){c.width=w*d;c.height=h*d}if(tam)S.tam(0);S.uyan()};new ResizeObserver(S.boyut).observe(el);S.boyut();
 // ---- girdi
 S.yakinlas=(px,py,k)=>{uc=null;kur();const a=S.yer(px,py);kam.d/=k;sinirla();kur();const b=S.yer(px,py);if(a&&b){kam.x+=a[0]-b[0];kam.y+=a[1]-b[1]}sinirla();S.uyan()};
 S.kaydir=(o,p)=>{uc=null;kur();const a=S.yer(...o),b=S.yer(...p);if(a&&b){kam.x+=a[0]-b[0];kam.y+=a[1]-b[1]}sinirla();S.uyan()};
 S.kisiBul=(px,py,pay)=>{kur();let en=1e9,k=null;for(const p of S.P){if(!p.on)continue;const a=S.izdus(p.x,p.y,0),b=S.izdus(p.x,p.y,p.bo*1.12);if(!a||!b)continue;const x=(a[0]+b[0])/2,h=a[1]-b[1],dx=Math.max(0,Math.abs(px-x)-h*.17),dy=Math.max(0,b[1]-py,py-a[1]),m=Math.hypot(dx,dy);if(m>pay)continue;const s=m*8+Math.abs(px-x)*.5+a[2]*4;if(s<en){en=s;k=p}}return k};
 return S}
