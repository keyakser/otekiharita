// Eriyen maket: her ilin erime payı (0..1) -> yükseklik alanı (pişir) -> ışın yürütme (çiz). Yazı yok, yalnız çizim.
export const AZ=matchMedia('(prefers-reduced-motion:reduce)').matches;
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),VS=`in vec2 a;out vec2 t;void main(){t=a*.5+.5;gl_Position=vec4(a,0,1);}`;
const resim=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}));
export const KAL=.19; // katı maketin kalınlığı; dikey boy 1 birim
export async function maket(cv,mak){
 const[X0,Y0,GW,GH,W,H]=mak,A=W/H,g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!g||!g.getExtension('EXT_color_buffer_float')&&!g?.getExtension('EXT_color_buffer_half_float'))return null;
 const[ri,rk,ry]=await Promise.all(['il.webp','kiyi.webp','yuzey.webp'].map(resim));
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(t);g.shaderSource(q,'#version 300 es\nprecision highp float;precision highp sampler2D;'+s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(p,q)}g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const U={};return{p,u:n=>U[n]??=g.getUniformLocation(p,n)}};
 const doku=(f,s=g.CLAMP_TO_EDGE)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,f===g.NEAREST?f:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,s);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,s);return t};
 const oku=b=>{const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);return x.getImageData(0,0,b.width,b.height).data};
 g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
 const IL=oku(ri),tIl=doku(g.NEAREST);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8UI,W,H,0,g.RGBA_INTEGER,g.UNSIGNED_BYTE,new Uint8Array(IL.buffer));
 const k=oku(rk),kf=new Float32Array(rk.width*rk.height);for(let i=0;i<kf.length;i++)kf[i]=(k[i*4]*256+k[i*4+1]-32768)/64;
 const tKi=doku(g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.R16F,rk.width,rk.height,0,g.RED,g.FLOAT,kf);
 const tYu=doku(g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,ry);
 const va=g.createVertexArray();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const GUR=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float gu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
 // pişirme: rg = yükseklik, erime; b = ıslaklık; a = maske (1 maket, 0 birikinti)
 const PB=prog(VS,`uniform highp usampler2D il;uniform sampler2D ki,yu,me;uniform float kal,sec;in vec2 t;out vec4 o;${GUR}
 void main(){vec2 S=vec2(${W}.,${H}.),px=t*S;uvec4 q=texelFetch(il,ivec2(px),0);float b=float(q.b)*.5,sd=texture(ki,t).r;vec4 y=texture(yu,t);
 vec4 m1=texelFetch(me,ivec2(int(q.r),0),0),m2=q.g>0u?texelFetch(me,ivec2(int(q.g),0),0):m1;
 float mm=max(m1.r,m2.r),r=mix(2.2,15.,mm),w=.5*exp(-b*b/(2.*r*r));float m=mix(m1.r,m2.r,w),ya=mix(m1.g,m2.g,w);
 float n1=gu(px*.055),n2=gu(px*.021+7.),n3=gu(px*.16);
 float lv=1.-.90*m;float fr=y.g;
 // katıyken kabartma ve il derzleri keskin, eridikçe silinir
 float kat=pow(1.-m,1.35);lv+=(y.r-.5)*.62*kat*smoothstep(0.,9.,sd);
 lv-=(.16*exp(-b*b/2.6)+.05*exp(-b*b/22.))*pow(1.-m,1.1)*smoothstep(0.,4.,sd);
 lv+=(n2-.5)*.10*m*(1.-m)*2.+(n1-.5)*.014*m;
 float rr=mix(5.,26.,m),pr=clamp(sd/rr,0.,1.);pr=sqrt(1.-(1.-pr)*(1.-pr));
 float h=lv*pr;
 // kıyıdan aşağı akan damlalar ve masada biriken su
 float pa=sqrt(clamp((fr-.47)/.16,0.,1.)),ak=ya*ya*(10.+16.*n2+pa*(16.+(30.+74.*smoothstep(.25,.75,n2))*clamp((fr-.5)*4.,0.,1.))),d=-sd+1.5,u=clamp(1.-d/max(ak,.01),0.,1.);
 float bi=(.055+.060*pa)*smoothstep(0.,.25,ya)*sqrt(1.-(1.-u)*(1.-u)*.999)*smoothstep(0.,.12,u)*(.85+.3*n1);
 float et=lv*.80*ya*exp(-pow(max(d,0.)/(4.+13.*ya*(.35+pa)),1.35))*step(0.,ak-d);
 float dis=max(bi,et);h=sd>1.5?h:max(h,dis);h=max(h,sd>0.?dis:0.);
 vec2 ke=min(px,S-px);h*=smoothstep(2.,26.,min(ke.x,ke.y));
 bool se=float(q.r)==sec||float(q.g)==sec;float ci=sec>0.&&se?max((1.-smoothstep(1.3,3.,b))*step(4.,sd),float(q.r)==sec?1.-smoothstep(1.,2.6,abs(sd-6.)):0.):0.;
 o=vec4(max(h,0.)*kal,mix(m,max(m,.55*ya+.2),smoothstep(1.,-3.,sd)),ci,sec>0.&&float(q.r)==sec&&sd>4.?1.:0.);}`);
 // çizim
 const PC=prog(VS,`uniform sampler2D he;uniform vec3 goz,sag,ust,ileri;uniform vec2 alan;uniform float kal;uniform vec3 zem;in vec2 t;out vec4 o;const float A=${(A).toFixed(5)};${GUR}
 const vec3 L=normalize(vec3(-.42,.80,.40));
 vec2 uv(vec2 p){return vec2(p.x/A+.5,.5-p.y);}
 float H(vec2 p){return textureLod(he,uv(p),0.).r;}
 vec3 sig(float m){return mix(vec3(8.5,4.8,3.4),vec3(3.1,8.6,13.5),smoothstep(.12,.72,m));}
 vec3 ren(float m){vec3 a=vec3(.70,.835,.905),b=vec3(.83,.86,.875),c=vec3(.955,.765,.665),d=vec3(.945,.625,.515);return m<.38?mix(a,b,m/.38):m<.68?mix(b,c,(m-.38)/.30):mix(c,d,(m-.68)/.32);}
 // ışığa doğru cismin içinde alınan yol
 vec2 yol(vec3 p,float j){float s=.011,l=0.,mt=0.,k=0.;for(int i=0;i<22;i++){float q=s*(float(i)+j);vec3 x=p+L*q;if(x.z>kal*1.35)break;vec4 h=textureLod(he,uv(x.xy),0.);float ic=smoothstep(-.004,.006,h.r-x.z);l+=ic*s;mt+=ic*h.g;k+=ic;s*=1.055;}return vec2(l,k>0.?mt/k:0.);}
 float kutu(vec3 r,vec2 c,vec2 b,float y){vec2 q=r.xz/max(r.y,.05)-c;vec2 e=smoothstep(b+y,b-y,abs(q));return r.y>0.?e.x*e.y:0.;}
 float isik(vec3 r,float y){return kutu(r,vec2(-.75,1.25),vec2(.55,.62),y)+.7*kutu(r,vec2(.85,1.0),vec2(.28,.8),y)+.22*smoothstep(.2,1.,r.z);}
 void main(){vec2 e=t*2.-1.;vec3 v=normalize(ileri+sag*e.x*alan.x+ust*e.y*alan.y);float zu=kal*1.32;
 float j=hs(gl_FragCoord.xy*.731);float t0=(zu-goz.z)/v.z,t1=-goz.z/v.z;vec3 c=zem;bool vur=false;vec3 p=goz+v*t1;
 float ds=(t1-t0)/56.,s=t0;float on=0.;
 for(int i=0;i<=57;i++){vec3 x=goz+v*s;float h=H(x.xy);if(x.z<h&&h>.0006){float a=s-ds,b=s;for(int k=0;k<6;k++){float m=(a+b)*.5;vec3 y=goz+v*m;if(y.z<H(y.xy))b=m;else a=m;}p=goz+v*b;vur=true;break;}s+=ds;}
 if(!vur){vec2 y=yol(p+vec3(0,0,.001),j);vec3 T=exp(-y.x*sig(y.y));vec2 k=abs(uv(p.xy)-.5);float ao=(textureLod(he,uv(p.xy),4.5).r+textureLod(he,uv(p.xy),6.).r)*(1.-smoothstep(.40,.5,max(k.x,k.y)));
  vec3 g=mix(vec3(.60,.61,.66),vec3(1),T);c=zem*g*(1.-min(.22,ao*1.5));}
 else{vec2 u=uv(p.xy);vec4 h=textureLod(he,u,0.);float m=h.g;vec2 d=1.35/vec2(${W}.,${H}.);
  float hx=textureLod(he,u+vec2(d.x,0),0.).r-textureLod(he,u-vec2(d.x,0),0.).r,hy=textureLod(he,u+vec2(0,d.y),0.).r-textureLod(he,u-vec2(0,d.y),0.).r;
  float q=2.7/${H}.;vec3 n=vec3(-hx/q,hy/q,1.);float buz=1.-smoothstep(.1,.6,m);vec2 px=p.xy*704.;
  n.xy+=buz*.16*vec2(gu(px*.55)-.5,gu(px*.55+31.)-.5);n=normalize(n);
  vec3 al=ren(m);vec2 y=yol(p-n*.006,j);vec3 T=exp(-y.x*sig(m));
  float ao=clamp(1.-(textureLod(he,u,4.).r+textureLod(he,u,5.5).r-2.*p.z)*3.2,.35,1.05);
  float nl=max(dot(n,L),0.),wr=max(dot(n,L)*.55+.45,0.);
  c=al*(.47*(.5+.5*n.z)*ao+.25*wr*mix(vec3(1),T,.6)+.22*max(dot(n,normalize(vec3(.35,-.6,.7))),0.));
  c+=al*al*T*(.40+.30*nl)*mix(1.,1.1,m);
  c+=buz*vec3(.06,.07,.075)*smoothstep(.45,1.,p.z/kal)*n.z;
  vec3 r=reflect(v,n);float fr=.04+.96*pow(1.-max(dot(-v,n),0.),5.);float pz=mix(.6,.16,smoothstep(.12,.6,m));
  c+=isik(r,pz)*(fr*1.6+.10*m)*mix(.35,1.,smoothstep(.1,.5,m))*vec3(1.,.985,.96);
  c=mix(c,c*1.07+.015,h.a);c=mix(c,vec3(.17,.06,.04),h.b*.95);c=mix(c,.76+.24*(1.-exp(-(c-.76)/.24)),step(.76,c));
 }
 c+=(j-.5)/255.;o=vec4(c,1);}`);
 const yap=()=>{const he=doku(g.LINEAR_MIPMAP_LINEAR);g.texStorage2D(g.TEXTURE_2D,8,g.RGBA16F,W,H);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,he,0);const me=doku(g.NEAREST);g.texImage2D(g.TEXTURE_2D,0,g.RG32F,82,1,0,g.RG,g.FLOAT,null);return{he,fb,me,v:new Float32Array(164)}};
 const Q=[yap(),yap()],bag=(n,t)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)};
 const pisir=(i,sec)=>{const q=Q[i];bag(3,q.me);g.texSubImage2D(g.TEXTURE_2D,0,0,0,82,1,g.RG,g.FLOAT,q.v);g.bindFramebuffer(g.FRAMEBUFFER,q.fb);g.disable(g.SCISSOR_TEST);g.viewport(0,0,W,H);g.useProgram(PB.p);bag(0,tIl);bag(1,tKi);bag(2,tYu);g.uniform1i(PB.u('il'),0);g.uniform1i(PB.u('ki'),1);g.uniform1i(PB.u('yu'),2);g.uniform1i(PB.u('me'),3);g.uniform1f(PB.u('kal'),KAL);g.uniform1f(PB.u('sec'),sec||0);g.drawArrays(g.TRIANGLES,0,3);bag(4,q.he);g.generateMipmap(g.TEXTURE_2D);g.bindFramebuffer(g.FRAMEBUFFER,null)};
 // kamera: yön (sola/sağa), eğim, uzaklık; k = {x,y,w,h} css pikseli, d = piksel oranı
 const kamera=(K,k)=>{const f=[Math.sin(K.yon)*Math.cos(K.eg),Math.cos(K.yon)*Math.cos(K.eg),-Math.sin(K.eg)],r=[Math.cos(K.yon),-Math.sin(K.yon),0],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],a=Math.tan(.2),b=a*k.h/k.w;return{f,r,u:u,g:[0,1,2].map(i=>[K.x,K.y,.05][i]-f[i]*K.d),a,b,k}};
 const ciz=(i,K,k,d,yuk,zem)=>{const c=kamera(K,k);g.bindFramebuffer(g.FRAMEBUFFER,null);g.enable(g.SCISSOR_TEST);const x=Math.round(k.x*d),y=Math.round((yuk-k.y-k.h)*d),w=Math.round(k.w*d),h=Math.round(k.h*d);g.viewport(x,y,w,h);g.scissor(x,y,w,h);g.useProgram(PC.p);bag(0,Q[i].he);g.uniform1i(PC.u('he'),0);g.uniform3fv(PC.u('goz'),c.g);g.uniform3fv(PC.u('sag'),c.r);g.uniform3fv(PC.u('ust'),c.u);g.uniform3fv(PC.u('ileri'),c.f);g.uniform2f(PC.u('alan'),c.a,c.b);g.uniform1f(PC.u('kal'),KAL);g.uniform3fv(PC.u('zem'),zem);g.drawArrays(g.TRIANGLES,0,3)};
 const izdus=(K,k,p)=>{const c=kamera(K,k),q=p.map((v,i)=>v-c.g[i]),n=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=n(q,c.f);return[k.x+k.w*(.5+n(q,c.r)/z/c.a/2),k.y+k.h*(.5-n(q,c.u)/z/c.b/2)]};
 const kat=(i,id)=>KAL*(1-.90*Q[i].v[id*2]);
 const bul=(i,K,k,x,y)=>{const c=kamera(K,k),a=((x-k.x)/k.w*2-1)*c.a,b=(1-(y-k.y)/k.h*2)*c.b,v=[0,1,2].map(j=>c.f[j]+c.r[j]*a+c.u[j]*b);let z=KAL*.6,id=0;for(let n=0;n<4;n++){const s=(z-c.g[2])/v[2],X=Math.round(((c.g[0]+v[0]*s)/A+.5)*W),Y=Math.round((.5-c.g[1]-v[1]*s)*H);if(X<0||Y<0||X>=W||Y>=H)return 0;id=IL[(Y*W+X)*4];const kx=X*rk.width/W|0,ky=Y*rk.height/H|0;if(kf[ky*rk.width+kx]<-14)return 0;z=kat(i,id)}return id};
 const yer=(id,o)=>[(o[0]-.5)*A,.5-o[1]];
 return{g,Q,pisir,ciz,izdus,bul,yer,kat,A,son:()=>g.finish()}}
