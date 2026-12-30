// Deprem kaç saniyede gelir: seçilen noktadan P ve S dalgaları gerçek hızla yayılır (katmanlı kabuk, araclar/dalga.py ile aynı hesap).
// Sarsıntı şiddeti hesaplanmaz; yüzeydeki dalgalanmanın yüksekliği yalnız görünsün diyedir ve her depremde aynıdır.
import{$,$$,al,say,kacis,arama,tablo,notlar,secenek,siraIl,AZ,icinde}from'../ortak/harita.js';
const resim=async()=>{const b=await createImageBitmap(await fetch('yukselti.png').then(r=>r.blob()),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);const D=x.getImageData(0,0,b.width,b.height).data,H=new Float32Array(b.width*b.height);for(let i=0;i<H.length;i++)H[i]=(D[i*4]*256+D[i*4+1])*4-1000;return{H,w:b.width,h:b.height}};
const[V,ham,Y0]=await Promise.all([al('veri.json'),al(new URL('../ortak/geo/iller.json',import.meta.url)),resim()]);
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),kar=(a,b,u)=>a+(b-a)*u,yum=u=>u*u*(3-2*u),el=$('#h'),a=$('#a'),RAD=Math.PI/180;

// ---------- konum: ülke eni yaklaşık 1 birim
const W0=3486.125,CX=2063.3125,CY=976.3125,YY=.26,EX=1.05e-5;
const boy=x=>((x*W0+CX)+37120)/65536*360-180,en=y=>Math.atan(Math.sinh(Math.PI*(1-2*((CY-y*W0)+24064)/65536)))/RAD,dunya=(lo,la)=>[((lo+180)/360*65536-37120-CX)/W0,(CY-((1-Math.asinh(Math.tan(la*RAD))/Math.PI)/2*65536-24064))/W0];
const km=(a,b)=>{const p=Math.sin((b.la-a.la)*RAD/2),q=Math.sin((b.lo-a.lo)*RAD/2);return 12742*Math.asin(Math.sqrt(p*p+Math.cos(a.la*RAD)*Math.cos(b.la*RAD)*q*q))},yerdenKm=(x,y)=>({lo:boy(x),la:en(y),x,y});
const cev=(x,y)=>[(x-CX)/W0,(CY-y)/W0],IL=ham.map(f=>{const h=f.r.map(r=>{let x=r[0]/8,y=r[1]/8;const L=[cev(x,y)];for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;L.push(cev(x,y))}return L}),X=h.flat(),m=cev(...f.m);return{k:f.k,n:f.n,...yerdenKm(...m),h,kutu:[Math.min(...X.map(p=>p[0])),Math.min(...X.map(p=>p[1])),Math.max(...X.map(p=>p[0])),Math.max(...X.map(p=>p[1]))]}}).sort(siraIl),il=Object.fromEntries(IL.map(i=>[i.k,i]));
const ilBul=(x,y)=>{for(const f of IL){const[a,b,c,d]=f.kutu;if(x<a||x>c||y<b||y>d)continue;let v=false;for(const r of f.h)for(let i=0,j=r.length-1;i<r.length;j=i++){const p=r[i],q=r[j];if(p[1]>y!==q[1]>y&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])v=!v}if(v)return f}return null};
const Q=V.q.map((q,i)=>{const[x,y]=dunya(q[1],q[2]);return{i,t:q[0],lo:q[1],la:q[2],x,y,m:q[3],d:q[4],yer:q[6]?.[0]||q[5],o:q[6]?.[1],kay:q[6]?.[2],not:q[6]?.[3],h:!!q[6]}}),FAY=V.fay.map(([c,t])=>{const L=[];for(let i=0;i<c.length;i+=2)L.push(cev(c[i],c[i+1]));return{L,t}});
const AYL='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' '),tarih=s=>{const[y,m,g]=s.split('-');return`${+g} ${AYL[m-1]} ${y}`};

// ---------- süre: katmanlı kabukta ilk varış
const UST=[0,5.4,31.6,89.2],HIZ={P:[4.5,5.91,7.8,8.3],S:[2.6,3.42,4.51,4.8]};
function sure(d,h,w){const V=HIZ[w];let k=0;for(let i=1;i<4;i++)if(h>UST[i])k=i;const L=[];for(let i=0;i<=k;i++)L.push([(i<k?UST[i+1]:h)-UST[i],V[i]]);let e;
 if(h<=0)e=d/V[0];else{let vm=0;for(const[z,v]of L)if(z>0)vm=Math.max(vm,v);let a=0,b=1/vm;for(let n=0;n<60;n++){const p=(a+b)/2;let x=0;for(const[z,v]of L)x+=z*p*v/Math.sqrt(Math.max(1e-15,1-(p*v)**2));if(x<d)a=p;else b=p}const p=(a+b)/2;e=p*d;for(const[z,v]of L)e+=z*Math.sqrt(Math.max(0,1-(p*v)**2))/v}
 for(let j=k+1;j<4;j++){const v=V[j];let t=0,x=0;for(let i=0;i<j;i++){const z=UST[i+1]-UST[i]+Math.max(0,UST[i+1]-Math.max(h,UST[i]));t+=z*Math.sqrt(1/V[i]**2-1/v**2);x+=z*V[i]/Math.sqrt(v*v-V[i]**2)}if(d>=x)e=Math.min(e,d/v+t)}return e}
const TN=1024,TD=1900,TAB=new Float32Array(TN*2);const tabKur=h=>{for(let i=0;i<TN;i++){const d=i/(TN-1)*TD;TAB[i*2]=sure(d,h,'P');TAB[i*2+1]=sure(d,h,'S')}};

// ---------- durum
const D={k:null,kay:null,s:null,il:null,h:10,t:0,oyna:false,hiz:1,son:300,dok:null};// k: kaynak nokta, kay: geçmiş deprem, s: şehir
const mesafe=()=>D.s?km(D.k,D.s):0,odak=()=>D.kay&&D.kayD?D.kayD:D.h;let TS=null;
const hesapla=()=>{tabKur(odak());let u=0;for(const[x,y]of[[-.56,-.3],[.56,-.3],[-.56,.3],[.56,.3]])u=Math.max(u,km(D.k,yerdenKm(x,y)));D.son=sure(u,odak(),'S')+12;TS=D.s?{d:mesafe(),p:sure(mesafe(),odak(),'P'),s:sure(mesafe(),odak(),'S')}:null;S.tab=true;S.kir=true;kesitKur()};
const enFay=p=>{let e=1e9,t='',nk=null;for(const f of FAY)for(let i=1;i<f.L.length;i++){const[x1,y1]=f.L[i-1],[x2,y2]=f.L[i],dx=x2-x1,dy=y2-y1,u=kis(((p.x-x1)*dx+(p.y-y1)*dy)/(dx*dx+dy*dy||1)),x=x1+dx*u,y=y1+dy*u,d=Math.hypot(x-p.x,y-p.y);if(d<e){e=d;t=f.t;nk=[x,y]}}const n=yerdenKm(...nk);return{km:km(p,n),t,n}};
const ILK=()=>enFay(yerdenKm(...dunya(31.6,40.75))).n;D.k=ILK();
const kaydet=()=>{const q=[];if(D.il)q.push('il='+D.il);if(D.kay)q.push('q='+D.kay.i);else if(!D.ilk)q.push(`n=${D.k.lo.toFixed(3)},${D.k.la.toFixed(3)}`);if(!(D.kay&&D.kayD)&&D.h!==10)q.push('d='+D.h);history.replaceState(null,'',q.length?'#'+q.join('&'):location.pathname+location.search)};

// ---------- sahne (WebGL2)
const cv=document.createElement('canvas');el.prepend(cv);cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Türkiye’nin kabartma haritası, diri faylar ve hasar yapmış depremler. Dokunduğunuz noktadan P ve S dalgaları yayılır. Ok tuşları deprem noktasını kaydırır, Enter dalgayı başlatır, boşluk durdurur. Varış süreleri yanda ve aşağıdaki tabloda yazılı.');
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:false}),S={W:0,H:0,kir:true,tab:true},DAR=innerWidth<700,NX=DAR?440:720,NY=Math.round(NX*.52);
const BK0={x:0,y:0,o:1},bak={x:0,y:0,o:1};let uc=null;const EG=innerWidth<700?.46:.72,FOV=24*RAD;
const kenar=()=>S.W<700?{ust:22,alt:44}:{ust:84,alt:206};
function uzak(){const k=kenar(),t=Math.tan(FOV/2),as=S.W/S.H;S.kay=(k.ust-k.alt)/2/S.H;return Math.max((S.W<700?1.05:1.1)/(2*t*as),.42/(1-(k.ust+k.alt)/S.H)/(2*t))}
let MVP=new Float32Array(16),GOZ=[0,0,1];const carp=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
function kamKur(){const d=uzak()/bak.o,k=S.kay*2*Math.tan(FOV/2)*d,s=Math.sin(EG),c=Math.cos(EG),bx=bak.x,by=bak.y+k/c,f=1/Math.tan(FOV/2),n=d*.2,u=d*4,g=[bx,by-s*d,c*d];GOZ=g;
 // görünüm: sağ=(1,0,0), yukarı=(0,c,s), geri=(0,-s,c)
 const G=new Float32Array([1,0,0,0, 0,c,-s,0, 0,s,c,0, -g[0],-(c*g[1]+s*g[2]),-(-s*g[1]+c*g[2]),1]),Pj=new Float32Array([f*S.H/S.W,0,0,0, 0,f,0,0, 0,0,(u+n)/(n-u),-1, 0,0,2*u*n/(n-u),0]);MVP=carp(Pj,G)}
const izd=(x,y,z)=>{const m=MVP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w+1)/2*S.W,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)/2*S.H]};
const yuk=(x,y)=>{const i=kis((x+.5)*Y0.w-.5,0,Y0.w-1.001),j=kis((YY-y)/(2*YY)*Y0.h-.5,0,Y0.h-1.001),p=i|0,q=j|0,u=i-p,v=j-q,o=q*Y0.w+p,H=Y0.H;return Math.max(0,kar(kar(H[o],H[o+1],u),kar(H[o+Y0.w],H[o+Y0.w+1],u),v))*EX},iz=p=>izd(p.x,p.y,yuk(p.x,p.y));
const yere=(px,py,duz)=>{const t=Math.tan(FOV/2),X=(px/S.W*2-1)*t*S.W/S.H,Y=(1-py/S.H*2)*t,s=Math.sin(EG),c=Math.cos(EG),v=[X,Y*c+s,Y*s-c];let z=0,x,y;for(let i=0;i<(duz?1:5);i++){const u=(z-GOZ[2])/v[2];x=GOZ[0]+v[0]*u;y=GOZ[1]+v[1]*u;z=duz?0:yuk(x,y)}return v[2]<0?{x,y}:null};
let prg,U={},dokM;if(gl){
 const lin=gl.getExtension('OES_texture_float_linear');gl.getExtension('EXT_color_buffer_float');
 const VS=`#version 300 es
 precision highp float;uniform mat4 M;uniform sampler2D H,T;uniform vec4 K;uniform vec2 G;uniform float t,yk,az;out vec3 p;out vec4 w;out vec2 e;out vec2 uv;
 float yuk(vec2 u){return max(0.,texture(H,u).r);}
 void main(){ivec2 n=ivec2(G);int ix=gl_VertexID%n.x,iy=gl_VertexID/n.x;vec2 u=vec2(float(ix)/(G.x-1.),float(iy)/(G.y-1.));
  // kenarlar ülkenin dışına taşar
  vec2 q=(u-.5)*vec2(1.44,1.36);vec2 P=vec2(q.x,-q.y*${(2*YY).toFixed(3)});uv=vec2(P.x+.5,(${YY.toFixed(3)}-P.y)/${(2*YY).toFixed(3)});float ic=smoothstep(0.,.03,uv.x)*smoothstep(1.,.97,uv.x)*smoothstep(0.,.05,uv.y)*smoothstep(1.,.95,uv.y);float z=uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.?yuk(uv)*ic*${EX.toExponential(2)}:0.;
  float lo=((P.x*${W0.toFixed(3)}+${CX.toFixed(4)})+37120.)/65536.*6.28318531-3.14159265,yy=3.14159265*(1.-2.*((${CY.toFixed(4)}-P.y*${W0.toFixed(3)})+24064.)/65536.),la=atan(sinh(yy));
  vec2 d=sin(vec2(la-K.y,lo-K.x)*.5);float D=12742.*asin(sqrt(clamp(d.x*d.x+cos(la)*cos(K.y)*d.y*d.y,0.,1.)));
  float f=min(D/${TD.toFixed(1)},.999)*${(TN-1).toFixed(1)};int i=int(f);vec2 A=mix(texelFetch(T,ivec2(i,0),0).rg,texelFetch(T,ivec2(i+1,0),0).rg,fract(f));
  vec2 a=vec2(t)-A;float wp=smoothstep(-.1,.5,a.x)*exp(-max(a.x,0.)/3.2),ws=smoothstep(-.1,.8,a.y)*exp(-max(a.y,0.)/8.);if(t<=0.){wp=0.;ws=0.;}
  e=vec2(wp,ws);z+=yk*(.38*wp*sin(a.x*2.3)+ws*sin(a.y*1.15));p=vec3(P,z);w=vec4(A,atan(P.y-K.w,P.x-K.z),D);gl_Position=M*vec4(p,1.);}`;
 const FS=`#version 300 es
 precision highp float;in vec3 p;in vec4 w;in vec2 e;in vec2 uv;uniform sampler2D H,N;uniform float t,dp,es,ar;uniform vec2 Hb;out vec4 o;
 float cz(float x,float k){float f=fwidth(x);return 1.-smoothstep(k-.6,k+.6,abs(x)/max(f,1e-7));}
 void main(){vec2 b=1./Hb;bool ic=uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.;float h=ic?texture(H,uv).r:-1.;float gx=ic?texture(H,uv+vec2(b.x,0.)).r-texture(H,uv-vec2(b.x,0.)).r:0.,gy=ic?texture(H,uv+vec2(0.,b.y)).r-texture(H,uv-vec2(0.,b.y)).r:0.;
  vec4 m=texture(N,clamp(uv,0.,1.));if(!ic)m=vec4(0.);float isik=clamp(.5+(gx*.6+gy*.8)*-.0011,0.,1.),tr=m.r>.3?1.:0.,sc=smoothstep(.75,.95,m.r),kr=h>1.?1.:0.;
  float dis=smoothstep(.72,.5,abs(p.x))*smoothstep(.36,.24,abs(p.y)),ks=smoothstep(0.,.05,uv.x)*smoothstep(1.,.955,uv.x)*smoothstep(0.,.09,uv.y)*smoothstep(1.,.91,uv.y);if(tr<.5)kr*=ks;
  vec3 tas=mix(vec3(.112,.124,.148),mix(vec3(.135,.148,.175),vec3(.235,.255,.295),isik),tr);tas=mix(vec3(.098,.110,.132),tas,kr);tas+=sc*vec3(.055,.045,.02);
  float c=p.y/ar,f=fwidth(c),l=1.-smoothstep(.42*dp,.42*dp+1.1,abs(fract(c)-.5)/f);l*=smoothstep(.75,.35,f);
  float hh=clamp(h/3200.,0.,1.);vec3 cz1=mix(vec3(.27,.29,.33),mix(vec3(.42,.45,.50),vec3(.93,.92,.89),sqrt(hh)*(.55+.45*isik)),tr);cz1=mix(vec3(.19,.21,.245),cz1,kr);
  float ep=e.x,ez=e.y;vec3 am=vec3(1.,.69,.22),ac=vec3(1.,.89,.68);vec3 r=tas;r=mix(r,r+am*.17,ez);r=mix(r,r+ac*.05,ep);
  vec3 lc=mix(cz1,ac,ep*.85);lc=mix(lc,am,min(1.,ez*1.25));r=mix(r,lc,l*(mix(.62,1.,max(ep,ez))));
  r=mix(r,vec3(.45,.47,.52),m.g*.7*tr);r=mix(r,vec3(.87,.46,.34),m.b*mix(.45*ks,1.,tr));
  // 30 saniyede bir S dalgasının yeri
  float q=w.y/30.,k=floor(q+.5);if(k>0.)r=mix(r,vec3(.95,.72,.36),cz((q-k),.5*dp)*es*step(.45,fract(w.z*40.)));
  if(t>0.){float s1=cz(w.y-t,1.5*dp);r=mix(r,am,s1);float s0=cz(w.x-t,.95*dp)*step(.4,fract(w.z*22.));r=mix(r,ac,s0);}
  r=mix(vec3(.114,.125,.149),r,dis);o=vec4(r,1.);}`;
 prg=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(prg,h)}gl.linkProgram(prg);gl.useProgram(prg);
 for(const n of['M','H','T','N','K','G','t','yk','dp','es','ar','Hb'])U[n]=gl.getUniformLocation(prg,n);
 const I=new Uint32Array((NX-1)*(NY-1)*6);let k=0;for(let y=0;y<NY-1;y++)for(let x=0;x<NX-1;x++){const i=y*NX+x;I.set([i,i+NX,i+1,i+1,i+NX,i+NX+1],k);k+=6}S.n=k;gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
 const dok=(b,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+b);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,f);return t};
 dok(0,gl.LINEAR);{// hafif yumuşatma: çizgiler titremesin
  const{H,w,h}=Y0,B=new Float32Array(H.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let t=0,n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)continue;const k=(2-Math.abs(i))*(2-Math.abs(j));t+=H[Y*w+X]*k;n+=k}B[y*w+x]=t/n}gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,w,h,0,gl.RED,gl.FLOAT,B)}
 dok(1,gl.NEAREST);dokM=dok(2,gl.LINEAR);gl.uniform1i(U.H,0);gl.uniform1i(U.T,1);gl.uniform1i(U.N,2);gl.uniform2f(U.G,NX,NY);gl.uniform2f(U.Hb,Y0.w,Y0.h);gl.enable(gl.DEPTH_TEST)}
// maske: kırmızı ülke (seçili il parlak), yeşil il sınırı, mavi fay
const mk=document.createElement('canvas'),MW=DAR?2048:4096;mk.width=MW;mk.height=MW*.52;const mx=mk.getContext('2d');
function maske(){if(!gl)return;const yol=f=>{for(const h of f.h){h.forEach((p,i)=>mx[i?'lineTo':'moveTo']((p[0]+.5)*MW,(YY-p[1])*MW));mx.closePath()}};mx.globalCompositeOperation='source-over';mx.fillStyle='#000';mx.fillRect(0,0,MW,mk.height);mx.globalCompositeOperation='lighter';mx.fillStyle='#900000';mx.strokeStyle='#900000';mx.lineWidth=2;mx.beginPath();IL.forEach(yol);mx.fill();if(D.il){mx.fillStyle='#6f0000';mx.beginPath();yol(il[D.il]);mx.fill()}
 mx.strokeStyle='#00a000';mx.lineWidth=MW/2400;mx.beginPath();IL.forEach(yol);mx.stroke();mx.strokeStyle='#0000ff';mx.lineWidth=MW/1300;mx.lineJoin='round';mx.beginPath();for(const f of FAY)f.L.forEach((p,i)=>mx[i?'lineTo':'moveTo']((p[0]+.5)*MW,(YY-p[1])*MW));mx.stroke();
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,dokM);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mk);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);S.kir=true}

// ---------- üst çizim: deprem halkaları, deprem noktası, şehir
const uv=$('#ust'),ux=uv.getContext('2d'),BUY=Q.filter(q=>q.h),dpr=()=>Math.min(2,devicePixelRatio||1);
function ustCiz(){const d=dpr();ux.setTransform(d,0,0,d,0,0);ux.clearRect(0,0,S.W,S.H);ux.lineWidth=1.3;for(const q of BUY){const[x,y]=iz(q);q.px=x;q.py=y;const r=(2.4+Math.max(0,q.m-5.5)*1.7)*(S.W<700?.72:1);ux.strokeStyle=D.kay===q?'#fff':'#f1ede5b0';ux.beginPath();ux.arc(x,y,r,0,7);ux.stroke()}
 if(D.s){const[x,y]=iz(D.k),[X,Y]=iz(D.s);ux.setLineDash([3,5]);ux.strokeStyle='#f1ede590';ux.lineWidth=1.4;ux.beginPath();for(let i=0;i<=40;i++){const u=i/40,p=iz({x:kar(D.k.x,D.s.x,u),y:kar(D.k.y,D.s.y,u)});ux[i?'lineTo':'moveTo'](...p)}ux.stroke();ux.setLineDash([]);ux.fillStyle='#1d2026';ux.strokeStyle='#f1ede5';ux.lineWidth=2.5;ux.beginPath();ux.rect(X-6,Y-6,12,12);ux.fill();ux.stroke();if(TS&&D.t>=TS.s){ux.fillStyle='#f2a93b';ux.fillRect(X-3,Y-3,6,6)}}
 const[x,y]=iz(D.k);ux.strokeStyle='#1d2026';for(const[g,c]of[[6,'#1d2026'],[3,'#f1ede5']]){ux.lineWidth=g;ux.strokeStyle=c;ux.beginPath();ux.moveTo(x-8,y-8);ux.lineTo(x+8,y+8);ux.moveTo(x+8,y-8);ux.lineTo(x-8,y+8);ux.stroke()}}
const yaz=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},ol=$('#ol'),ks=$('#ks'),sh=$('#sh'),dpE=$('#dp'),dsE=$('#dss'),sn=v=>say(Math.max(0,Math.ceil(v)));
// dalganın önü: verilen yönde t anındaki uzaklık
const onu=(t,j)=>{let a=0,b=TN-1;if(TAB[j]>=t)return 0;while(b-a>1){const m=(a+b)>>1;TAB[m*2+j]<t?a=m:b=m}return(a+kis((t-TAB[a*2+j])/(TAB[b*2+j]-TAB[a*2+j]||1)))/(TN-1)*TD};
function etiket(){const t=D.t,yer=(e,x,y,dx,dy)=>{const w=e.offsetWidth,h=e.offsetHeight;e.style.transform=`translate(${kis(x+dx*(w/2+14)-w/2,4,S.W-w-4)}px,${kis(y+dy*(h/2+14)-h/2,4,S.H-h-4)}px)`};
 const[x,y]=iz(D.k),sag=D.s&&D.s.x>D.k.x,al=!D.s||D.s.y>D.k.y||Math.abs(D.s.x-D.k.x)>.09;yaz(ks,`<b>${D.kay?tarih(D.kay.t).split(' ').slice(-1)[0]:'Deprem noktası'}</b><br>${say(odak())} km derinde`);yer(ks,x,y,0,al?1:-1);
 sh.hidden=!D.s;if(D.s){const[X,Y]=iz(D.s);yaz(sh,`<b>${kacis(D.s.ad)}</b><br>${say(Math.round(TS.d))} km`);const g=sh.offsetWidth+22;yer(sh,X,Y,X+g>S.W?-1:X<g?1:sag?1:-1,0)}
 if(D.s){const f=(v,ad,c)=>t<v?`<b class="${c}">${sn(v-t)} sn</b><span>${ad}</span>`:`<b class="${c}">0 sn</b><span>${ad} ulaştı</span>`;yaz(ol,`<em>${kacis(D.s.ad)}${t>0?' için kalan':''}</em>`+f(TS.s,'S dalgası','s')+f(TS.p,'P dalgası','p'))}
 else yaz(ol,`<b class="s">${say(Math.round(onu(t,1)))} km</b><span>S dalgasının yolu</span><b class="p">${say(Math.round(onu(t,0)))} km</b><span>P dalgasının yolu</span>`);
 // P ve S harfleri: şehre doğru, şehir yoksa doğuya
 const yon=D.s?Math.atan2(D.s.y-D.k.y,D.s.x-D.k.x):D.k.x>.15?Math.PI:0;for(const[e,j]of[[dpE,0],[dsE,1]]){const d=onu(t,j);let u=null;if(t>0&&d>14){let a=0,b=1.4;for(let i=0;i<22;i++){const m=(a+b)/2;km(D.k,yerdenKm(D.k.x+Math.cos(yon)*m,D.k.y+Math.sin(yon)*m))<d?a=m:b=m}const X=D.k.x+Math.cos(yon)*a,Yk=D.k.y+Math.sin(yon)*a;if(Math.abs(X)<.6&&Math.abs(Yk)<.3)u=iz({x:X,y:Yk})}e.hidden=!u;if(u){const[px,py]=u;e.style.transform=`translate(${px-5}px,${py-26}px)`}}
 $('.zaman output').textContent=say(Math.floor(t))+' sn'}

// ---------- kesit: kaynaktan şehre yer kabuğu (eikonal denklem, hızlı süpürme)
const kc=$('#kesit canvas'),kx=kc.getContext('2d'),kk=$('#kesit'),NZ=50,NK=300,ZM=49;let KT=null,kim=null;
function eik(V,L,h){const dx=L/(NK-1),dz=ZM/(NZ-1),T=new Float32Array(NK*NZ).fill(1e6),sl=new Float32Array(NZ);for(let j=0;j<NZ;j++){const z=j*dz;sl[j]=1/V[z<UST[1]?0:z<UST[2]?1:2]}
 const i0=Math.round(NK*.12),j0=h/dz;for(let j=0;j<NZ;j++)for(let i=0;i<NK;i++){const d=Math.hypot((i-i0)*dx,(j-j0)*dz);if(d<Math.max(4*dz,2*dx)&&(j-j0)*dz<4)T[j*NK+i]=d*sl[kis(Math.round(j0),0,NZ-1)]}
 const a2=1/dx/dx,b2=1/dz/dz;for(let n=0;n<8;n++){const iy=n&1,jy=n&2;for(let jj=0;jj<NZ;jj++){const j=jy?NZ-1-jj:jj;for(let ii=0;ii<NK;ii++){const i=iy?NK-1-ii:ii,o=j*NK+i,A=Math.min(i?T[o-1]:1e6,i<NK-1?T[o+1]:1e6),B=Math.min(j?T[o-NK]:1e6,j<NZ-1?T[o+NK]:1e6),s=Math.min(sl[j],j?sl[j-1]*1:9,9);let t=Math.min(A+dx*sl[j],B+dz*sl[j]);const p=a2+b2,q=A*a2+B*b2,dl=q*q-p*(A*A*a2+B*B*b2-sl[j]*sl[j]);if(dl>=0){const r=(q+Math.sqrt(dl))/p;if(r>=Math.max(A,B))t=Math.min(t,r)}if(t<T[o])T[o]=t}}}return T}
function kesitKur(){const L=Math.max(60,(D.s?TS.d:300)*1.5),h=kis(odak(),.5,ZM-1);KT={L,P:eik(HIZ.P,L,h),S:eik(HIZ.S,L,h),h};KT.ad=[...kk.querySelectorAll('span')].forEach(e=>e.remove());const s=(x,y,t,sag)=>{const e=document.createElement('span');e.innerHTML=t;e.style.cssText=`${sag?'right':'left'}:${x};top:${y}`;kk.append(e)};
 s('10px','calc(100% - 22px)','<b>Yer kabuğunun kesiti</b>');s('10px',`calc(${UST[2]/ZM*100}% + 5px)`,'manto',1);s('10px',`calc(${UST[2]/ZM*100}% - 18px)`,`${say(31.6,1)} km`,1);if(D.s)s(`calc(${100-(.12+TS.d/L)*100}% + 12px)`,'5px',`<b>${kacis(D.s.ad)}</b>`,1)}
function kesitCiz(){if(!KT)return;const w=kk.clientWidth,h=kk.clientHeight,d=dpr();if(kc.width!==Math.round(w*d)||kc.height!==Math.round(h*d)){kc.width=Math.round(w*d);kc.height=Math.round(h*d)}const iw=Math.min(520,w>>1<<0),ih=h>>1;if(!kim||kim.w!==iw||kim.h!==ih){const c=document.createElement('canvas');c.width=iw;c.height=ih;const x=c.getContext('2d');kim={w:iw,h:ih,c,x,I:x.createImageData(iw,ih)}}
 const O=kim.I.data,t=D.t;let o=0;for(let y=0;y<ih;y++){const z=y/(ih-1)*(NZ-1),j=Math.min(NZ-2,z|0),v=z-j,zk=z*ZM/(NZ-1),kt=zk<UST[1]?[70,75,85]:zk<UST[2]?[56,61,70]:[42,46,54];for(let x=0;x<iw;x++,o+=4){const f=x/(iw-1)*(NK-1),i=Math.min(NK-2,f|0),u=f-i,q=j*NK+i;let r=kt[0],g=kt[1],b=kt[2];if(t>0){const al=T=>(T[q]*(1-u)+T[q+1]*u)*(1-v)+(T[q+NK]*(1-u)+T[q+NK+1]*u)*v,p=t-al(KT.P),s=t-al(KT.S);if(p>0){const e=Math.exp(-p/2.4)*(.45+.35*Math.cos(p*2.3));r+=(255-r)*e;g+=(226-g)*e;b+=(173-b)*e}if(s>0){const e=Math.min(1,Math.exp(-s/5)*(.72+.4*Math.cos(s*1.15)));r+=(242-r)*e;g+=(169-g)*e;b+=(59-b)*e}}O[o]=r;O[o+1]=g;O[o+2]=b;O[o+3]=255}}
 kim.x.putImageData(kim.I,0,0);kx.setTransform(d,0,0,d,0,0);kx.imageSmoothingEnabled=true;kx.drawImage(kim.c,0,0,w,h);kx.strokeStyle='#8a8f98';kx.lineWidth=1;kx.setLineDash([4,4]);kx.beginPath();const ym=UST[2]/ZM*h;kx.moveTo(0,ym);kx.lineTo(w,ym);kx.stroke();kx.setLineDash([]);
 const X=.12*w,Y=KT.h/ZM*h;for(const[g,c]of[[6,'#1d2026'],[3,'#f1ede5']]){kx.lineWidth=g;kx.strokeStyle=c;kx.beginPath();kx.moveTo(X-6,Y-6);kx.lineTo(X+6,Y+6);kx.moveTo(X+6,Y-6);kx.lineTo(X-6,Y+6);kx.stroke()}if(D.s){const u=(.12*(NK-1)|0)/(NK-1)*w,sx=u+TS.d/KT.L*w;kx.fillStyle='#1d2026';kx.strokeStyle='#f1ede5';kx.lineWidth=2.5;kx.fillRect(sx-5,3,10,10);kx.strokeRect(sx-5,3,10,10)}}

// ---------- döngü
let onc=0,gorunur=true;new IntersectionObserver(e=>{gorunur=e[0].isIntersecting;S.kir=true}).observe(el);
function boyut(){const w=el.clientWidth,h=el.clientHeight;if(w===S.W&&h===S.H)return;S.W=w;S.H=h;const d=dpr();for(const c of[cv,uv]){c.width=Math.round(w*d);c.height=Math.round(h*d)}S.kir=true}
function kare(ms){requestAnimationFrame(kare);const t=ms/1e3,dt=Math.min(.1,t-onc);onc=t;boyut();if(!gorunur||!S.W)return;S.an=t;
 if(uc){const u=kis((t-uc.t)/uc.sn),e=yum(u);bak.x=kar(uc.a.x,uc.b.x,e);bak.y=kar(uc.a.y,uc.b.y,e);bak.o=Math.exp(kar(Math.log(uc.a.o),Math.log(uc.b.o),e));if(u>=1)uc=null;S.kir=true}
 if(D.oyna&&!tut){D.t+=dt*(D.demo?20:D.hiz);S.kir=true;if(D.demo&&D.t>58){D.demo=false;dur();ipDok()}else if(D.t>=D.son){D.t=D.son;dur()}}
 if(!S.kir)return;S.kir=false;kamKur();
 if(gl){const d=dpr();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.114,.125,.149,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(S.tab){S.tab=false;gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,TN,1,0,gl.RG,gl.FLOAT,TAB)}gl.uniformMatrix4fv(U.M,false,MVP);gl.uniform4f(U.K,D.k.lo*RAD,D.k.la*RAD,D.k.x,D.k.y);gl.uniform1f(U.t,D.t);gl.uniform1f(U.yk,AZ?0:.0115);gl.uniform1f(U.dp,d);gl.uniform1f(U.ar,(S.W<700?.0125:.0068)/2**Math.floor(Math.log2(bak.o)+.3));gl.uniform1f(U.es,tut==='k'||!D.t?.85:.4);gl.drawElements(gl.TRIANGLES,S.n,gl.UNSIGNED_INT,0)}
 ustCiz();etiket();kesitCiz()}

// ---------- oynatma
const oy=$('.oynat'),oyYaz=()=>{oy.innerHTML=D.oyna?'<svg width="16" height="16" aria-hidden="true"><path d="M2 1h4v14H2zM10 1h4v14h-4z" fill="currentColor"/></svg>':'<svg width="16" height="16" aria-hidden="true"><path d="M3 1l12 7-12 7z" fill="currentColor"/></svg>';oy.setAttribute('aria-label',D.oyna?'Durdur':'Oynat')};
const dur=()=>{D.oyna=false;oyYaz();S.kir=true},oynat=()=>{if(D.t>=D.son)D.t=0;D.oyna=true;oyYaz();$('#dok').hidden=true;S.kir=true},bastan=()=>{D.t=0;D.demo=false;oynat()};
oy.onclick=()=>{if(D.demo){D.demo=false;dur()}else D.oyna?dur():oynat()};$$('.hiz button').forEach(b=>b.onclick=()=>{D.hiz=+b.dataset.v;D.demo=false;$$('.hiz button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(!D.oyna)oynat()});
function ipDok(){if(D.kay||!D.ilk||!S.W)return;kamKur();const d=$('#dok');d.textContent=D.s?'Haritada bir yere dokunun; deprem oradan başlasın.':'İlinizi yazın, sonra haritada bir yere dokunun.';d.hidden=false;d.style.top=izd(0,-.25,0)[1]-8+'px'}

// ---------- seçimler
function kaynak(p,kay,ses){D.kay=kay||null;D.kayD=kay&&kay.d>0?kay.d:0;D.k={...yerdenKm(p.x,p.y)};if(kay){D.k.lo=kay.lo;D.k.la=kay.la}D.ilk=false;hesapla();dugme();panel();tabloCiz();if(!ses){kaydet();bastan()}}
function sehirSec(k,s){const f=k&&il[k];D.il=f?+k:null;D.s=f?{...f,ad:f.n}:s||null;hesapla();maske();panel();kaydet();if(D.ilk&&!D.demo)ipDok();S.kir=true}
const dugme=()=>{$$('#olay button').forEach(b=>b.setAttribute('aria-pressed',!!D.kay&&+b.dataset.v===D.kay.i));$$('#der button').forEach(b=>b.setAttribute('aria-pressed',!D.kayD&&+b.dataset.v===D.h))};
$('#olay').insertAdjacentHTML('beforeend',V.sec.map(([i,t])=>`<button type="button" data-v="${i}" aria-pressed="false">${t}</button>`).join(''));$$('#olay button').forEach(b=>b.onclick=()=>{const q=Q[+b.dataset.v];kaynak(q,q)});$$('#der button').forEach(b=>b.onclick=()=>{D.h=+b.dataset.v;D.kayD=0;const p=D.k,k=D.kay;D.kay=null;D.ilk=false;hesapla();dugme();panel();tabloCiz();kaydet();bastan()});

// ---------- girdi
const ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;el.append(ip);const pt=new Map;let bas0=null,kaydi=false,tut=null;const nerede=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},uz=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const sinir=()=>{bak.o=kis(bak.o,1,9);const s=1-1/bak.o;bak.x=kis(bak.x,-.5*s,.5*s);bak.y=kis(bak.y,-.27*s,.27*s)},yakinlas=(px,py,k)=>{uc=null;kamKur();const a=yere(px,py,1);bak.o*=k;sinir();kamKur();const b=yere(px,py,1);if(a&&b&&bak.o>1){bak.x+=a.x-b.x;bak.y+=a.y-b.y}sinir();S.kir=true},kaydir=(o,p)=>{uc=null;const a=yere(...o,1),b=yere(...p,1);if(a&&b){bak.x+=a.x-b.x;bak.y+=a.y-b.y}sinir();S.kir=true};
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&bak.o<=1.001&&e.deltaY>0)return;e.preventDefault();yakinlas(...nerede(e),Math.exp(-kis(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0024)))},{passive:false});
const alan=p=>({x:kis(p.x,-.56,.56),y:kis(p.y,-.29,.29)});
cv.addEventListener('pointerdown',e=>{const p=nerede(e);cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,p);bas0=p;ip.hidden=true;if(pt.size===1){kaydi=false;kamKur();const r=e.pointerType==='touch'?26:16;tut=uz(p,iz(D.k))<r?'k':D.s&&uz(p,iz(D.s))<r?'s':null}else tut=null});
cv.addEventListener('pointermove',e=>{const p=nerede(e);if(pt.has(e.pointerId)){const o=pt.get(e.pointerId);if(pt.size===1){if(uz(p,bas0)>6)kaydi=true;if(kaydi){if(tut){const q=yere(...p);if(q){const y=alan(q);D.demo=false;$('#dok').hidden=true;if(tut==='k'){D.kay=null;D.kayD=0;D.k=yerdenKm(y.x,y.y);D.t=0;D.ilk=false}else{D.il=null;D.s={...yerdenKm(y.x,y.y),ad:'Seçtiğiniz yer'}}hesapla()}}else if(bak.o>1.02)kaydir(o,p);else if(e.pointerType==='touch'&&Math.abs(p[1]-bas0[1])>4)scrollBy(0,o[1]-p[1])}}
  else if(pt.size===2){kaydi=true;const d=[...pt].find(([k])=>k!==e.pointerId)[1],x=uz(o,d),y=uz(p,d);if(x>8)yakinlas((p[0]+d[0])/2,(p[1]+d[1])/2,y/x)}pt.set(e.pointerId,p);return}
 if(e.pointerType==='touch')return;kamKur();const ns=D.s&&uz(p,iz(D.s))<16,nk=uz(p,iz(D.k))<16,q=yakinQ(p,9),y=yere(...p);let h='';if(nk)h='<b>Deprem noktası</b>Tutup sürükleyebilirsiniz';else if(ns)h=`<b>${kacis(D.s.ad)}</b>Tutup sürükleyebilirsiniz`;else if(q)h=`<b>${kacis(q.yer)}</b>${tarih(q.t)}, büyüklük ${say(q.m,1)}`;else if(y&&Math.abs(y.x)<.6&&Math.abs(y.y)<.3){const i=ilBul(y.x,y.y),n=yerdenKm(y.x,y.y),d=km(D.k,n);h=`<b>${i?i.n:'Buraya'}</b>P ${say(Math.round(sure(d,odak(),'P')))} sn, S ${say(Math.round(sure(d,odak(),'S')))} sn`}
 cv.style.cursor=nk||ns?'grab':q?'pointer':'crosshair';if(h){ip.innerHTML=h;ip.hidden=false;const w=ip.offsetWidth,z=ip.offsetHeight;ip.style.transform=`translate(${kis(p[0]+16,8,S.W-w-8)}px,${p[1]+20+z>S.H?p[1]-z-12:p[1]+20}px)`}else ip.hidden=true});
const yakinQ=(p,r)=>{let e=r,k=null;for(const q of BUY){const d=Math.hypot(q.px-p[0],q.py-p[1]);if(d<e){e=d;k=q}}return k};
const birak=e=>{if(!pt.has(e.pointerId))return;const p=nerede(e);pt.delete(e.pointerId);const t=tut;tut=null;if(kaydi&&t){dugme();panel();tabloCiz();if(t==='s'){maske();kaydet()}else{const f=enFay(D.k);if(f.km<4)D.k=f.n;hesapla();panel();tabloCiz();kaydet();bastan()}return}if(kaydi||e.type!=='pointerup'||pt.size)return;if(t)return;kamKur();const q=yakinQ(p,e.pointerType==='touch'?13:9);if(q)return kaynak(q,q);const y=yere(...p);if(!y)return;let n=yerdenKm(...Object.values(alan(y)));const f=enFay(n);if(uz(iz(f.n),p)<8)n=f.n;kaynak(n)};
cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',birak);cv.addEventListener('pointerleave',()=>ip.hidden=true);
let kz=0;cv.addEventListener('keydown',e=>{const s=.012,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(k){D.kay=null;D.kayD=0;D.ilk=false;D.demo=false;D.oyna=false;oyYaz();D.t=0;const y=alan({x:D.k.x+k[0],y:D.k.y+k[1]});D.k=yerdenKm(y.x,y.y);hesapla();dugme();clearTimeout(kz);kz=setTimeout(()=>{panel();tabloCiz();kaydet()},350)}else if(e.key==='Enter')bastan();else if(e.key===' ')oy.click();else if(e.key==='+'||e.key==='=')yakinlas(S.W/2,S.H/2,1.4);else if(e.key==='-')yakinlas(S.W/2,S.H/2,1/1.4);else if(e.key==='0')tam();else return;e.preventDefault()});
const ucus=(b,sn=.9)=>{if(AZ){Object.assign(bak,b);S.kir=true;return}uc={a:{...bak},b,t:S.an||0,sn};S.kir=true},tam=()=>ucus({...BK0});
{const z=document.createElement('div');z.className='yakin';z.innerHTML='<button type="button" aria-label="Yakınlaş">+</button><button type="button" aria-label="Uzaklaş">−</button><button type="button" aria-label="Bütün Türkiye" title="Bütün Türkiye"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';el.append(z);const o=k=>yakinlas(S.W/2,S.H/2,k);z.children[0].onclick=()=>o(1.6);z.children[1].onclick=()=>o(1/1.6);z.children[2].onclick=tam}

// ---------- kart
const TUR={'normal':'eğim atımlı normal fay','ters':'ters fay','sağ yanal':'sağ yanal fay','sol yanal':'sol yanal fay','sağ yanal normal':'normal bileşenli sağ yanal fay','sağ yanal ters':'ters bileşenli sağ yanal fay','sol yanal normal':'normal bileşenli sol yanal fay','sol yanal ters':'ters bileşenli sol yanal fay'};
const yakin=()=>Q.filter(q=>km(D.k,q)<=100),nokta=()=>{const i=ilBul(D.k.x,D.k.y);if(i)return`${i.n} il sınırları içinde`;let e=1e9,n;for(const f of IL){const d=km(D.k,f);if(d<e){e=d;n=f}}return`${n.n} il merkezine ${say(Math.round(e))} km, Türkiye’nin karası dışında`};
function panel(){const f=enFay(D.k),L=yakin(),G=[...L].sort((x,y)=>y.m-x.m||(x.t<y.t?-1:1)).filter(q=>q!==D.kay).slice(0,5),k=D.kay;
 const nk=`<h3>${k?'Bu deprem':'Deprem noktası'}</h3><p>${k?`${tarih(k.t)}, ${kacis(k.yer)}. Büyüklük ${say(k.m,1)}, ${D.kayD?`odak derinliği ${say(k.d)} km`:`odak derinliği bilinmiyor, ${D.h} km alındı`}.${k.o?` ${say(k.o)} kişi hayatını kaybetti.`:''}${k.not?' '+kacis(k.not):''}`:`${kacis(nokta())}. Odak ${D.h} km derinde kabul edildi.`}</p><p>${f.km<1.5?`Bilinen bir diri fayın üstünde: ${TUR[f.t]||f.t}.`:`En yakın bilinen diri fay ${say(Math.round(f.km))} km uzakta: ${TUR[f.t]||f.t}.`}</p>
 <h3>100 km içinde geçmiş depremler</h3><p>${L.length?`1903’ten bu yana 4,5 ve üzeri ${say(L.length)} deprem kayıtlı.${G.length?' En büyükleri:':''}`:'1903’ten bu yana 4,5 ve üzeri deprem kaydı yok. Eski kayıtlar eksiktir.'}</p>${G.length?`<ul class="gd">${G.map(q=>`<li><button type="button" data-q="${q.i}"><b>${say(q.m,1)}</b><span>${kacis(q.yer)}<small>${tarih(q.t)}${q.o?`, ${say(q.o)} can kaybı`:''}</small></span></button></li>`).join('')}</ul>`:''}`;
 const ck=`<div class="cok"><b>Sarsıntı başlayınca: çök, kapan, tutun.</b>Sarsıntı bitene kadar yerinizde kalın. <a href="https://www.afad.gov.tr/deprem-aninda-neler-yapmalisiniz">AFAD’ın deprem anı bilgisi</a></div><p class="uyari">Bu bir deprem tahmini değildir. Dalgaların hızını ve geçmiş kayıtları gösterir; bir yerde deprem olacağını ya da ne kadar sarsılacağını söylemez.</p>`;
 if(D.s){const s=TS;a.innerHTML=`<div class="bas"><h2>${kacis(D.s.ad)}</h2><button class="kapa" aria-label="Kapat">×</button></div><p class="alt1">Depreme ${say(Math.round(s.d))} km</p><p class="buyuk">${say(Math.round(s.s))} <small>saniye</small></p><p>sonra S dalgası ${D.il?kacis(D.s.ad)+' il merkezine':'buraya'} ulaşır; asıl sarsıntıyı çoğunlukla o getirir. Daha hafif olan P dalgası ${say(Math.round(s.p))}. saniyede gelir. İkisinin arası ${say(Math.round(s.s)-Math.round(s.p))} saniye.</p><p class="kay">Süreler yaklaşıktır, deprem anından sayılır.</p>${ck}${nk}`}
 else{const n=IL.filter(i=>sure(km(D.k,i),odak(),'S')<=60).length;a.innerHTML=`<p class="alt1">${k?`${tarih(k.t)}, ${kacis(k.yer)}`:kacis(nokta())}</p><p class="buyuk">${say(n)} <small>il merkezi</small></p><p>${n?'S dalgası ilk bir dakikada bu kadar il merkezine ulaşır.':'S dalgası ilk bir dakikada hiçbir il merkezine ulaşmaz.'} İlinizi yazarsanız oraya kaç saniyede geleceği burada görünür.</p>${ck}${nk}`}
 const x=$('.kapa',a);if(x)x.onclick=()=>sehirSec(null);$$('[data-q]',a).forEach(b=>b.onclick=()=>{const q=Q[+b.dataset.q];kaynak(q,q);if(innerWidth<=860)el.scrollIntoView({behavior:AZ?'auto':'smooth',block:'nearest'})});a.scrollTop=0}
arama($('#ara'),{yer:'İlinizi yazın',ad:'İl ara',liste:()=>IL.map(i=>({a:i.n,b:say(Math.round(km(D.k,i)))+' km',v:i.k})),sec:v=>{sehirSec(v);if(D.demo||D.t>0&&!D.oyna)bastan();if(innerWidth<=860)el.scrollIntoView({behavior:AZ?'auto':'smooth',block:'nearest'})}});
let tabloCiz=()=>{};

$('#n').innerHTML=notlar([
 {b:'Süreler nasıl hesaplandı?',m:'Yer kabuğu üç katman sayıldı. P dalgasının hızı ilk 5,4 km’de saniyede 4,5 km, onun altında 5,91 km, 31,6 km’den derinde 7,8 km. S dalgası bundan 1,73 kat yavaş. Uzak yerlere ilk ulaşan dalga, mantonun üstünden hızlıca geçip yukarı kırılandır; hesap onu da içerir.'},
 {b:'Ne kadar yaklaşık?',m:'Hesabı 2020–2025 arasında altı büyük depremde istasyonların okuduğu 159 P dalgası varışıyla karşılaştırdık. Gerçek varışlar hesaptan ortalama 2 saniye farklı, çoğu biraz daha erkendi. S dalgası için yalnız beş okuma vardı; fark 1 ile 5 saniye arasındaydı.'},
 {b:'Erken uyarı nasıl çalışır?',m:'Depremi önceden bilmez. Depreme yakın istasyonlar P dalgasını algılar, uyarı elektronik olarak S dalgasından hızlı gider. Kandilli Rasathanesi, 27 Ekim 2025 Sındırgı depreminde deneme sisteminin yaklaşık 210 km uzaktaki İstanbul’a sarsıntıdan 37 saniye önce sinyal gönderdiğini açıkladı. Depremin hemen çevresinde ise uyarı sarsıntıdan önce yetişmez.',u:['https://www.haberturk.com/son-dakika-deprem-kandilli-61-lik-sindirgi-yi-kac-saniye-once-bildi-son-dakika-haber-3835851','https://www.usgs.gov/programs/earthquake-hazards/science/blind-zone-earthquake-early-warning']},
 {b:'Sayfadaki sayaç bir uyarı süresi değildir',m:'Sayaç depremin başladığı andan sayar. Gerçek bir uyarıda istasyonun dalgayı alması, hesabın yapılması ve iletinin ulaşması için geçen süre bundan düşer.'},
 {b:'Yüzeydeki dalgalanma',m:'Dalgaların yeri ve hızı hesaptan gelir. Yüksekliği yalnız görünsün diye çizildi, her depremde aynıdır; sarsıntının gücünü göstermez. Dağların yüksekliği de abartılıdır.'},
 {b:'Büyük depremler tek noktadan ibaret değildir',m:'Büyük depremde fay onlarca, bazen yüzlerce kilometre boyunca kırılır ve kırılma sürerken dalga yaymaya devam eder. Burada yalnız kırılmanın başladığı noktadan çıkan ilk dalgalar gösteriliyor. Gerçek sarsıntı daha uzun sürer.'},
 {b:'Geçmiş kayıtlar',m:'Katalog 1903’ten bu yana 4,5 ve üzeri 2.154 depremi içeriyor. 1960’lardan önce az istasyon vardı, küçük ve orta büyüklükteki depremlerin çoğu kayda girmedi. Hasar yapan depremlerin tarihi yerel, ötekilerin evrensel saate göredir. Büyüklükler USGS’den alındı, Türkiye’deki kaynaklarda biraz farklı olabilir. Can kaybı sayıları da kaynağa göre değişir.'},
 {b:'Fay çizgileri yaklaşıktır',m:'Bölgesel bir derlemeden alındı ve sadeleştirildi. Bir binanın fay üstünde olup olmadığı buradan anlaşılmaz; bunun için MTA’nın diri fay haritası ve yerinde inceleme gerekir.',u:'https://www.mta.gov.tr/'}]);
{const veri=()=>IL.map(i=>{const d=km(D.k,i);return{...i,d,p:sure(d,odak(),'P'),s:sure(d,odak(),'S')}}),f=()=>{$('#ta').textContent=`${D.kay?`${tarih(D.kay.t)} depreminin yerinden`:'Haritadaki deprem noktasından'} il merkezlerine yaklaşık varış süresi. Başka bir nokta seçince tablo yeniden hesaplanır.`},c=tablo($('#t'),{sutun:[{b:'İl',v:i=>i.n},{b:'Uzaklık',v:i=>i.d,y:i=>say(Math.round(i.d))+' km',sayi:true},{b:'P dalgası',v:i=>i.p,y:i=>say(Math.round(i.p))+' sn',sayi:true},{b:'S dalgası',v:i=>i.s,y:i=>say(Math.round(i.s))+' sn',sayi:true}],veri,sira:3,yon:1,tikla:i=>{sehirSec(i.k);$('.sahne').scrollIntoView({behavior:AZ?'auto':'smooth'})}});tabloCiz=()=>{c();f()}}

// ---------- açılış
const adres=()=>{const q=new URLSearchParams(location.hash.slice(1)),i=q.has('q')?Q[+q.get('q')]:null,n=(q.get('n')||'').split(',').map(Number),d=+q.get('d');if(d>0&&d<=60)D.h=d;if(i)kaynak(i,i,1);else if(n.length===2&&n.every(Number.isFinite)&&n[0]>24&&n[0]<47&&n[1]>34.5&&n[1]<43.5)kaynak(yerdenKm(...dunya(...n)),null,1);else{kaynak(ILK(),null,1);D.ilk=true}sehirSec(+q.get('il')||null)};
boyut();adres();tabloCiz();dugme();oyYaz();kamKur();$('.yuk').remove();
if(!gl){const p=document.createElement('p');p.className='kutu';p.style.cssText='position:absolute;left:14px;top:120px';p.textContent='Tarayıcınız haritayı çizemiyor. Süreler yanda ve aşağıdaki tabloda.';el.append(p)}
requestAnimationFrame(kare);if(!AZ&&D.ilk&&!D.il){D.demo=true;D.oyna=true;oyYaz()}else if(AZ)ipDok();else bastan();
addEventListener('hashchange',adres);
window.HARITA={yenidenSigdir(){uc=null;S.W=0;boyut();Object.assign(bak,BK0);S.kir=true},sure,sehirSec,kaynak:(lo,la)=>kaynak(yerdenKm(...dunya(lo,la))),deprem:i=>kaynak(Q[i],Q[i]),an:t=>{D.demo=false;$('#dok').hidden=true;D.t=t;dur()},durum:()=>({t:D.t,oyna:D.oyna,s:D.s?.ad,TS,k:[D.k.lo,D.k.la],h:odak()}),yer:()=>[iz(D.k),D.s?iz(D.s):null],bak};
