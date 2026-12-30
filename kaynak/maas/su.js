// Su ve adalar: tek WebGL2 sahnesi. İl yükseklikleri CPU'da yaylanır, yükseklik haritası dokuya çizilir, su onu kırılarak görür.
export const GX=1536,GY=827,XM=.52,YM=.28,TABAN=-.085;
const VT=`#version 300 es
out vec2 t;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);t=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const GUR=`float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}
float gu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}`;
// 1: yükseklik. r yükseklik, g sınıra uzaklık (px), b seçili/üstünde, a ilin düzeyi
const YUK=`#version 300 es
precision highp float;precision highp int;uniform sampler2D il,ka,du;uniform ivec2 sec;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 q=texelFetch(il,p,0).rgb*255.;int a=int(q.r+.5),b=int(q.g+.5);float d=q.b*.25;
 float Ta=texelFetch(du,ivec2(a,0),0).r,Tb=texelFetch(du,ivec2(b,0),0).r,h;
 if(a==0){float J=max(${TABAN.toFixed(3)},min(-.009,Tb-.004));h=mix(J,${TABAN.toFixed(3)},smoothstep(0.,1.,sqrt(d/34.)));}
 else{float J=b==0?min(-.009,Ta-.004):min(Ta,Tb)-.0055;h=mix(J,Ta,smoothstep(0.,b==0?8.5:Tb<Ta?7.5:3.2,d));float e=texelFetch(ka,p,0).r;h+=e*e*.030*smoothstep(1.,15.,d)*smoothstep(.002,.018,Ta);}
 vec2 ke=min(vec2(p),vec2(1535.,826.)-vec2(p));h=mix(-.085,h,smoothstep(1.,16.,min(ke.x,ke.y)));
 float s=0.;if(a>0&&a==sec.y)s=.4;if(a>0&&a==sec.x)s=1.;o=vec4(h,a==0?-d:d,s,a==0?-1.:Ta);}`;
// 2: gölge ve köşe karanlığı
const GOL=`#version 300 es
precision highp float;uniform sampler2D yu;in vec2 t;out vec4 o;const vec3 L=vec3(-.52,.50,.62);
void main(){vec2 u=vec2(t.x,t.y);float h=max(texture(yu,u).r,-.012),s=1.;vec2 k=vec2(L.x,-L.y)/vec2(${2*XM},${2*YM});for(int i=1;i<34;i++){float l=float(i)*.0042;vec2 v=u+k*l;float g=h+L.z*l,H=texture(yu,v).r;s=min(s,1.-clamp((H-g)/(.0035+l*.06),0.,1.));}
 float a=0.;for(int i=0;i<12;i++){float w=float(i)*2.4,r=.003+float(i)*.0011;a+=clamp((texture(yu,u+vec2(cos(w),sin(w)*1.86)*r).r-h)/r,0.,1.4);}
 vec2 ke=min(t,1.-t);float kf=smoothstep(.0,.03,min(ke.x,ke.y));o=vec4(mix(1.,s,kf),mix(1.,1.-a/12.*.5,kf),0,1);}`;
const ORT=`uniform sampler2D yu,go,ka;uniform float za;${GUR}
vec2 uv(vec2 p){return vec2((p.x+${XM})/${2*XM},(${YM}-p.y)/${2*YM});}
const vec3 L=normalize(vec3(-.52,.50,.62));
vec3 nor(vec2 u){vec2 e=vec2(1./${GX}.,1./${GY}.);float s=${GX}./${2*XM};return normalize(vec3(-(texture(yu,u+vec2(e.x,0)).r-texture(yu,u-vec2(e.x,0)).r)*s*.5,(texture(yu,u+vec2(0,e.y)).r-texture(yu,u-vec2(0,e.y)).r)*s*.5,1.));}
vec3 toprak(vec2 p,out float isik){vec2 u=uv(p);vec4 y=texture(yu,u);vec3 k=texture(ka,u).rgb;vec3 n=nor(u);n=normalize(n+vec3(-(k.g-.5)*1.05,(k.b-.5)*1.05,0.)*smoothstep(0.,8.,abs(y.g))*step(0.,y.g));
 vec2 g=texture(go,u).rg;float df=max(dot(n,L),0.);isik=mix(.70,1.,g.r)*g.g*(.66+.52*df);
 float n1=gu(p*95.),n2=gu(p*330.),e=k.r;vec3 kum=vec3(.957,.862,.655),ot=vec3(.800,.790,.520),ka2=vec3(.835,.690,.480);
 vec3 c=mix(kum,ot,smoothstep(.004,.016,y.r)*(.35+.55*smoothstep(.35,.7,n1))*(1.-smoothstep(.45,.75,e)));c=mix(c,ka2,smoothstep(.45,.85,e)*.75);c*=.955+.09*n2;
 float egim=1.-n.z;c=mix(c,vec3(.90,.74,.52),smoothstep(.30,.62,egim)*.6);return c;}`;
const KVS=`#version 300 es
precision highp float;uniform sampler2D yu;uniform mat4 M;uniform ivec2 iz;out vec3 w;
void main(){vec2 t=vec2(float(gl_VertexID%iz.x)/float(iz.x-1),float(gl_VertexID/iz.x)/float(iz.y-1));float h=texture(yu,t).r;w=vec3(-${XM}+t.x*${2*XM},${YM}-t.y*${2*YM},h);gl_Position=M*vec4(w,1);}`;
const KFS=`#version 300 es
precision highp float;in vec3 w;out vec4 o;${ORT}
void main(){if(w.z<0.)discard;vec2 u=uv(w.xy);vec4 y=texture(yu,u);float i;vec3 c=toprak(w.xy,i);
 float isl=1.-smoothstep(0.,.0032+.0012*sin(za*1.3+w.x*60.),w.z);c=mix(c,c*vec3(.74,.70,.62),isl*.8);
 c*=i*vec3(1.12,1.07,.98);c=mix(c,c*vec3(.86,.95,1.02),.12);
 if(y.b>.2){float r=1.-smoothstep(2.2,3.4,abs(y.g-4.2));c=mix(c,vec3(.05,.20,.23),r*(y.b>.9?1.:.55));}
 o=vec4(pow(c,vec3(.92)),1);}`;
const SFS=`#version 300 es
precision highp float;in vec2 t;out vec4 o;uniform vec3 goz,s0,sx,sy;uniform vec4 hl[8];uniform float kap;${ORT}
vec2 dal(vec2 p,float T){vec2 g=vec2(0);p+=.010*vec2(gu(p*26.+T*.18),gu(p*26.+9.-T*.15));float f=85.,a=.052,w=.7;for(int i=0;i<6;i++){vec2 d=vec2(cos(w),sin(w));g+=d*cos(dot(d,p)*f+T*(1.1+f*.006))*a;f*=1.43;a*=.80;w+=2.13;}
 vec2 q=p*250.;float e=.35,n=gu(q+T*.6);g+=.16*(vec2(gu(q+vec2(e,0)+T*.6),gu(q+vec2(0,e)+T*.6))-n)/e;return g;}
void main(){vec3 V=normalize(s0+sx*(t.x*2.-1.)+sy*(t.y*2.-1.));float k=-goz.z/V.z;vec2 p=goz.xy+V.xy*k;vec2 g=dal(p,za);
 for(int i=0;i<8;i++){vec4 r=hl[i];if(r.z>0.&&r.z<3.){vec2 q=p-r.xy;float d=length(q),f=(d-r.z*.055)*260.;g+=q/max(d,.001)*sin(f)*exp(-f*f*.02)*exp(-r.z*1.6)*.42*r.w;}}
 float uz=clamp(1.-(k-1.)*.12,.35,1.);g*=uz;vec3 n=normalize(vec3(-g*.72,1.));
 vec2 u=uv(p);vec3 R=refract(V,n,.752);vec2 kay=R.xy/max(-R.z,.2);float d=max(-texture(yu,u).r,.001);for(int i=0;i<5;i++){float h=texture(yu,uv(p+kay*d)).r;d=mix(d,max(-h,.0012),.7);}
 vec2 q=p+kay*d;float i;vec3 zem=toprak(q,i);vec4 y=texture(yu,uv(q));
 float kos=pow(1.-abs(gu(q*70.+za*.35)*2.-1.),5.)+pow(1.-abs(gu(q*105.-za*.3+4.)*2.-1.),5.);zem*=i*(1.+.40*kos*exp(-d*26.));
 // batık il: sınırı suyun altında da okunur
 float ic=step(0.,y.g);zem=mix(zem,zem*vec3(.62,.70,.70),ic*(1.-smoothstep(1.2,3.2,y.g))*.75);zem=mix(zem,vec3(.40,.62,.62),(1.-ic)*smoothstep(3.,30.,-y.g)*.8);
 vec3 sig=vec3(.790,.935,.895),der=vec3(.555,.808,.793);vec3 su=mix(sig,der,smoothstep(.0,.085,d));su*=mix(.86,1.,texture(go,u).r);
 vec3 c=mix(zem,su,1.-exp(-d*vec3(46.,27.,25.)));c=mix(c,su,.18);
 float fr=.02+.98*pow(1.-max(dot(-V,n),0.),5.);c=mix(c,vec3(.93,.985,.98),clamp(fr*1.6,0.,.55));
 float e1=dot(g,normalize(vec2(-.52,.5)));c+=e1*.105;vec3 Hh=normalize(L-V);float sp=pow(max(dot(n,Hh),0.),420.)*1.7+pow(max(dot(n,Hh),0.),60.)*.10;c+=sp*vec3(1.,.98,.90)*texture(go,u).r;
 // köpük: kıyıya birinci dereceden uzaklık
 float h=-texture(yu,u).r;vec2 px=vec2(1./${GX}.,1./${GY}.)*1.5;float gr=length(vec2(texture(yu,u+vec2(px.x,0)).r-texture(yu,u-vec2(px.x,0)).r,texture(yu,u+vec2(0,px.y)).r-texture(yu,u-vec2(0,px.y)).r))*${GX}./${2*XM}/3.;
 float ky=max(h,0.)/max(gr,.05),yi=smoothstep(.030,.018,h),n1=gu(p*210.+za*.25),n2=gu(p*520.-za*.4);
 float kop=(1.-smoothstep(.0008,.0030+.0016*n1,ky))*(.72+.28*n2);float f2=ky/.0056-za*.26-n1*.9;float cz=smoothstep(.80,.97,fract(f2))*(1.-smoothstep(.004,.0135,ky))*(.35+.65*n2);
 kop=max(kop,cz*.75)*yi;c=mix(c,vec3(.985,1.,.985),clamp(kop,0.,1.));
 float sb=texture(yu,u).b;if(sb>.2){float r=1.-smoothstep(1.7,2.9,abs(texture(yu,u).g-3.4));c=mix(c,vec3(.05,.24,.28),r*(sb>.9?.95:.5));}
 o=vec4(c,1);}`;
export async function suKur(cv,kok){
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;gl.getExtension('OES_texture_float_linear');
  const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const U={};return{p,u:n=>U[n]??=gl.getUniformLocation(p,n)}};
  const im=async a=>{const b=await fetch(new URL(a,kok)).then(r=>{if(!r.ok)throw Error(a);return r.blob()});return createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})};
  const[bi,bk]=await Promise.all([im('iller.webp'),im('kabartma.webp')]);
  const dk=(n,ic,f,t,w,h,d,lin)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x);d&&d.close?gl.texImage2D(gl.TEXTURE_2D,0,ic,f,t,d):gl.texImage2D(gl.TEXTURE_2D,0,ic,w,h,0,f,t,d);const m=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x};
  const kn=document.createElement('canvas');kn.width=GX;kn.height=GY;const k2=kn.getContext('2d',{willReadFrequently:true});k2.drawImage(bi,0,0);const G=k2.getImageData(0,0,GX,GY).data,no=new Uint8Array(GX*GY);for(let i=0;i<no.length;i++)no[i]=G[i*4];
  dk(0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,0,0,bi,0);dk(1,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,0,0,bk,1);dk(2,gl.R32F,gl.RED,gl.FLOAT,82,1,null,0);
  const ty=dk(3,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,GX,GY,null,1),tg=dk(4,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,GX/2,Math.floor(GY/2),null,1);
  const fb=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f},fy=fb(ty),fg=fb(tg);
  const PY=pr(VT,YUK),PG=pr(VT,GOL),PS=pr(VT,SFS),PK=pr(KVS,KFS),bos=gl.createVertexArray(),va=gl.createVertexArray(),kucuk=innerWidth<861,NX=kucuk?640:1000,NY=kucuk?345:540;
  gl.bindVertexArray(va);const I=new Uint32Array((NX-1)*(NY-1)*6);let n=0;for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i;I[n++]=a;I[n++]=a+NX;I[n++]=a+1;I[n++]=a+1;I[n++]=a+NX;I[n++]=a+NX+1}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
  const ort=(P,za)=>{gl.useProgram(P.p);for(const[a,b]of[['il',0],['ka',1],['du',2],['yu',3],['go',4]])gl.uniform1i(P.u(a),b);gl.uniform1f(P.u('za'),za)};
  return{gl,no,
    yukselt(T,sec,ust){gl.bindVertexArray(bos);gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,82,1,gl.RED,gl.FLOAT,T);gl.bindFramebuffer(gl.FRAMEBUFFER,fy);gl.viewport(0,0,GX,GY);ort(PY,0);gl.uniform2i(PY.u('sec'),sec||-1,ust||-1);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,fg);gl.viewport(0,0,GX/2,Math.floor(GY/2));ort(PG,0);gl.drawArrays(gl.TRIANGLES,0,3)},
    ciz(k,za,hl){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.62,.83,.81,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(bos);ort(PS,za);gl.uniform3fv(PS.u('goz'),k.goz);gl.uniform3fv(PS.u('s0'),k.s0);gl.uniform3fv(PS.u('sx'),k.sx);gl.uniform3fv(PS.u('sy'),k.sy);gl.uniform4fv(PS.u('hl'),hl);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(va);ort(PK,za);gl.uniformMatrix4fv(PK.u('M'),false,k.M);gl.uniform2i(PK.u('iz'),NX,NY);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0)}}}
