// Baraj maketi: arazi ızgarası + evler + gövde ve kapak + su yüzeyi + su altı. Ham WebGL2; yazı yok.
// Dünya birimi: 100 ızgara hücresi = 1. x doğu, y kuzey, z yukarı.
export const AZ=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),kar=(a,b,u)=>a+(b-a)*u;
const dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],bir=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cap=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const carp=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o};
const bak=(g,r,u,f)=>new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dt3(r,g),-dt3(u,g),dt3(f,g),1]);
export const GUN=bir([-.80,-.34,.36]);
const FOV=.68;
export function vadi(cv){
 const g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g||!g.getExtension('EXT_color_buffer_float')&&!g?.getExtension('EXT_color_buffer_half_float'))return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(t);g.shaderSource(q,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;'+s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q)+s.slice(0,60));g.attachShader(p,q)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const U={};return{p,u:n=>U[n]??=g.getUniformLocation(p,n)}};
 // ortak uniformlar + gürültü + gökyüzü + su altı sisi
 const ORT=`uniform mat4 kam,gkam;uniform vec3 goz,gunes;uniform vec2 boy;uniform float L,Lm,t,altta,kapak,akis;uniform vec4 govde;uniform sampler2D ye;uniform sampler2DShadow go;
 float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float gu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return gu(p)*.5+gu(p*2.03+7.)*.28+gu(p*4.1+3.)*.15+gu(p*8.3)*.07;}
 vec4 Y(vec2 p){return textureLod(ye,vec2(p.x/boy.x+.5,.5-p.y/boy.y),0.);}
 vec3 gok(vec3 d){float a=clamp(d.z,0.,1.);vec3 c=mix(vec3(.90,.80,.63),vec3(.52,.68,.64),smoothstep(0.,.34,a));c=mix(c,vec3(.25,.42,.44),smoothstep(.25,1.,a));float s=max(dot(d,gunes),0.);return c+vec3(1.,.62,.28)*(pow(s,7.)*.30+pow(s,60.)*.5);}
 float dalga(vec2 p){return gu(p+vec2(t*.35,t*.22))+gu(p*1.9-vec2(t*.4,-t*.27))*.6;}
 // su dibine düşen ışık ağı
 float ag(vec2 u){vec2 p=mod(u*62.,6.28318)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float s=t*.55*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x*.005/sin(i.x+s),p.y*.005/cos(i.y+s)));}c=1.17-pow(c*.25,1.4);return clamp(pow(abs(c),8.),0.,1.);}
 vec3 sis(vec3 d){return mix(vec3(.026,.135,.155),vec3(.21,.48,.48),smoothstep(-.45,.75,d.z));}
 vec3 dal(vec3 c,vec3 p){float u=length(p-goz);vec3 d=(p-goz)/u;vec3 k=exp(-u*vec3(4.6,2.0,2.1));return mix(sis(d),c*vec3(.66,.90,.95),k);}
 float golge(vec3 p,float e){vec4 q=gkam*vec4(p,1.);vec3 s=q.xyz*.5+.5;s.z-=e;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;float r=0.;const float d=1./2048.;for(int i=0;i<4;i++)r+=texture(go,s+vec3((float(i&1)-.5)*d*1.6,(float(i>>1)-.5)*d*1.6,0.));return r*.25;}
 vec3 ton(vec3 c){c=max(c,0.);return pow(c*(1.+c*.12)/(1.+c*.55)*1.28,vec3(1./1.08));}`;
 // ---- arazi
 const PA=prog(ORT+`uniform ivec2 iz;out vec3 P;void main(){ivec2 q=ivec2(gl_VertexID%iz.x,gl_VertexID/iz.x);vec2 u=(vec2(q)+.5)/vec2(iz);float h=texelFetch(ye,q,0).r;P=vec3((u.x-.5)*boy.x,(.5-u.y)*boy.y,h);gl_Position=kam*vec4(P,1.);}`,
 ORT+`uniform float sadece;in vec3 P;out vec4 o;
 void main(){vec4 y=Y(P.xy);float e=.011;float hx=Y(P.xy+vec2(e,0)).r-Y(P.xy-vec2(e,0)).r,hy=Y(P.xy+vec2(0,e)).r-Y(P.xy-vec2(0,e)).r;vec3 n=normalize(vec3(-hx,-hy,2.*e));float eg=1.-n.z;
 vec2 q=P.xy;float f1=fb(q*9.),f2=fb(q*42.),f3=gu(q*170.);float uz=length(P-goz);float ya=smoothstep(2.4,.25,uz),yy=smoothstep(.42,.08,uz);
 n=normalize(n+ya*.30*vec3(gu(q*230.)-.5,gu(q*230.+9.)-.5,0.)+yy*.42*vec3(gu(q*900.)-.5+(gu(q*2100.)-.5)*.6,gu(q*900.+9.)-.5+(gu(q*2100.+4.)-.5)*.6,0.));
 float yk=P.z-Lm;vec3 yes=mix(vec3(.30,.40,.185),vec3(.44,.47,.24),f1),kah=mix(vec3(.50,.41,.255),vec3(.62,.52,.345),f1),kay=mix(vec3(.43,.375,.315),vec3(.60,.54,.455),f2);
 vec3 c=mix(yes,kah,smoothstep(-.02,.30,yk+(f1-.5)*.30));c=mix(c,vec3(.66,.60,.49),smoothstep(.34,.75,yk+(f1-.5)*.2));c=mix(c,kay,smoothstep(.13,.42,eg+(f2-.5)*.16));c*=.86+.26*f2+.10*(f3-.5);c*=1.+yy*(.34*(gu(q*620.)-.5)+.26*(gu(q*1700.)-.5));
 // tarlalar: ırmak boyunda, düz yerde
 float ta=smoothstep(.10,.03,eg)*smoothstep(13.,5.,y.g+f1*4.)*smoothstep(.05,-.01,yk);if(ta>.01){vec2 w=q*mat2(.88,.47,-.47,.88)*vec2(26.,38.);vec2 i=floor(w+vec2(hs(floor(w.yy))*.6,0.)),r=fract(w+vec2(hs(floor(w.yy))*.6,0.));float a=hs(i),k=smoothstep(0.,.07,min(min(r.x,1.-r.x),min(r.y,1.-r.y)));vec3 tc=a<.3?vec3(.41,.52,.20):a<.55?vec3(.74,.65,.33):a<.8?vec3(.52,.42,.25):vec3(.34,.46,.20);tc*=.92+.14*sin((a>.5?r.x:r.y)*42.)*ya;c=mix(c,mix(vec3(.33,.36,.19),tc,k),ta*.88);}
 // baraj bir kez dolunca ağaç ve tarla kalmaz: solgun mil bandı
 float gm=step(.5,y.b),ku=gm*smoothstep(.004,-.004,P.z-Lm)*step(L,Lm);vec3 mil=mix(vec3(.61,.56,.44),vec3(.50,.45,.35),f2)*(.93+.10*sin(P.z*900.));c=mix(c,mil,ku*.80);
 // ırmak
 float asa=dot(q-(govde.xy+govde.zw)*.5,normalize(vec2(-(govde.w-govde.y),govde.z-govde.x)))*akis;float nk=smoothstep(1.2,.65,y.g)*(asa>.0?mix(1.,.25,kapak):1.);
 float s=golge(P+n*.004,.0012),nl=max(dot(n,gunes),0.)*s;vec3 is=vec3(1.62,1.18,.74)*nl+vec3(.36,.47,.52)*(.45+.55*n.z)*y.a+vec3(.20,.16,.11)*max(-n.x*.5+.2,0.);
 vec3 v=normalize(P-goz);
 bool ic=y.b>.5&&P.z<L;float de=L-P.z;
 c*=is;
 if(!ic){vec3 rn=normalize(vec3((gu(q*60.+t*.7)-.5)*.16,(gu(q*60.-t*.6)-.5)*.16,1.));vec3 r=reflect(v,rn);vec3 rc=mix(vec3(.10,.27,.27),gok(r),.12+.72*pow(1.-max(-v.z,0.),3.));c=mix(c,rc,nk);
  if(y.b>.5)c*=mix(1.,.72,smoothstep(.007,.0,P.z-L)*step(L,P.z)*step(.5,ku+1.-ku));}
 else{float a=ag(q)*exp(-de*7.);c=c*exp(-de*vec3(5.,1.9,1.9))*.95+vec3(.30,.41,.39)*a*.75*max(n.z,0.)*mix(1.,1.7,altta);}
 if(altta>.5)c=dal(c,P);else{float u=smoothstep(3.2,9.,uz);c=mix(c,vec3(.80,.77,.64),u*.35);}
 o=vec4(ton(c),1);}`);
 // kesit yüzleri ve su kesiti
 const PK=prog(`layout(location=0)in vec4 a;`+ORT+`uniform float su;out vec3 P;out vec3 N;out float U;void main(){float h=Y(a.xy).r;float z=su>.5?mix(min(h,L),L,a.z):mix(-.16,h,a.z);P=vec3(a.xy,z);U=h;N=abs(a.w)>1.5?vec3(0,sign(a.w),0):vec3(sign(a.w),0,0);gl_Position=kam*vec4(P,1.);}`,
 ORT+`uniform float su;in vec3 P;in vec3 N;in float U;out vec4 o;void main(){if(su>.5){if(Y(P.xy).b<.5||P.z<U-.0005)discard;vec3 c=mix(vec3(.07,.24,.25),vec3(.22,.46,.43),smoothstep(L-.16,L,P.z));o=vec4(ton(c*1.05),.90);return;}
 float u=dot(P.xy,vec2(1.,1.));float d=U-P.z;float k=d+(gu(vec2(u*5.,1.))-.5)*.05;vec3 c=mix(vec3(.36,.29,.19),vec3(.50,.42,.31),step(.5,fract(k*11.+gu(vec2(u*3.,P.z*22.))*.35)));c=mix(vec3(.24,.25,.14),c,smoothstep(.006,.016,d));c*=.82+.3*gu(vec2(u*60.,P.z*160.));c*=.50+.75*max(dot(N,gunes),0.);c=mix(c,vec3(.30,.36,.32),smoothstep(.0,-.16,P.z)*.6);if(altta>.5)c=dal(c,P);o=vec4(ton(c),1);}`);
 // ---- yapılar (örnekli)
 const PE=prog(`layout(location=0)in vec3 po;layout(location=1)in vec3 no;layout(location=2)in float pa;layout(location=3)in vec4 a;layout(location=4)in vec4 b;`+ORT+`uniform float golg;out vec3 P,N,O,M;out float K,S,R;
 void main(){float c=cos(a.w),s=sin(a.w);vec3 v=po*vec3(b.x,b.x,b.y);M=po;vec3 n=no;v.xy=mat2(c,s,-s,c)*v.xy;n.xy=mat2(c,s,-s,c)*n.xy;P=a.xyz+v;if(b.w<0.&&altta<.5&&P.z>-9.)P.x+=0.;N=n;O=no;K=pa;S=b.z;float m=Y(a.xy).b;R=1.-smoothstep(-.001,.007,L-a.z)*step(.5,m);if(b.w>5.5&&b.w<7.5&&m>.5&&a.z<Lm)P=a.xyz+v*vec3(.28,.28,.72);gl_Position=(golg>.5?gkam:kam)*vec4(P,1.);}`,
 ORT+`uniform float golg;in vec3 P,N,O,M;in float K,S,R;out vec4 o;
 void main(){if(golg>.5){o=vec4(1);return;}vec3 n=normalize(N);vec3 c;int k=int(K+.5);bool kuru=Y(P.xy).b>.5&&P.z<Lm;float em=0.;
 if(k==0)c=mix(vec3(.80,.74,.63),vec3(.66,.55,.42),S);else if(k==1)c=mix(vec3(.62,.27,.17),vec3(.52,.33,.22),S);else if(k==2)c=mix(vec3(.60,.52,.40),vec3(.50,.42,.31),S);else if(k==3)c=vec3(.74,.70,.62);else if(k==4)c=vec3(.42,.47,.47);else if(k==5)c=kuru?vec3(.38,.33,.26):mix(vec3(.24,.35,.13),vec3(.40,.44,.17),S);else if(k==6)c=vec3(.33,.26,.18);else if(k==7)c=vec3(.56,.46,.31);else if(k==8)c=vec3(.90,.90,.84);else c=vec3(.72,.24,.14);
 if(k==0&&abs(O.z)<.3){vec2 w=vec2(abs(O.x)>.5?M.y*2.2:M.x*2.2,M.z);vec2 q=abs(fract(w*vec2(1.5,1.)+vec2(.5,0.))-vec2(.5,.52));if(q.x<.17&&q.y<.20&&M.z>.0&&M.z<1.35&&(M.z<.8||abs(M.x)<.7)){em=1.;}}
 c*=.9+.2*gu(M.xy*7.+M.z*9.+S*30.);
 float s=golge(P+n*.003,.0010),nl=max(dot(n,gunes),0.)*s;vec3 is=vec3(1.62,1.18,.74)*nl+vec3(.36,.47,.52)*(.5+.5*n.z)+vec3(.10,.08,.05);if(kuru&&k<9&&k!=4&&k!=8)c=mix(c,vec3(.50,.46,.37),.45);
 c*=is;if(em>.5)c=mix(vec3(.05,.07,.08),vec3(1.9,1.25,.55),R*(.55+.45*step(.35,fract(S*7.+floor(M.x*3.)*.37))));
 bool ic=Y(P.xy).b>.5&&P.z<L;float de=L-P.z;if(ic){c=c*exp(-de*vec3(4.,1.6,1.6))+vec3(.30,.41,.39)*ag(P.xy+P.z*.3)*exp(-de*7.)*.6*max(n.z,.15);}
 if(altta>.5)c=dal(c,P);o=vec4(ton(c),1);}`);
 // ---- su yüzeyi
 const PS=prog(`layout(location=0)in vec2 a;`+ORT+`out vec3 P;void main(){P=vec3(a*boy*.5,L);gl_Position=kam*vec4(P,1.);}`,
 ORT+`in vec3 P;out vec4 o;void main(){vec4 y=Y(P.xy);float d=L-y.r;if(y.b<.5||d<0.)discard;vec3 v=normalize(P-goz);float uz=length(P-goz);float e=.012,am=mix(.060,.020,smoothstep(.3,3.,uz));vec2 q=P.xy*34.;float w0=dalga(q);vec3 n=normalize(vec3(-(dalga(q+vec2(e*34.,0))-w0),-(dalga(q+vec2(0,e*34.))-w0),1./am*.5));
 if(altta>.5){vec3 r=refract(v,-n,1.33);vec3 c;float cs=v.z;if(dot(r,r)<.01)c=sis(reflect(v,vec3(0,0,-1)))*1.05;else c=mix(gok(r)*1.25,sis(v),.18);float k=exp(-uz*1.5);c=mix(sis(v),c,k)+vec3(.5,.6,.5)*pow(ag(P.xy*.8),2.)*k*.35;o=vec4(ton(c),1);return;}
 vec3 r=reflect(v,n);r.z=abs(r.z);float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);float yo=d/max(.16,-v.z);float a=1.-exp(-yo*17.);vec3 su=mix(vec3(.155,.375,.355),vec3(.030,.150,.165),1.-exp(-d*22.));su*=.75+.5*golge(P,.002);
 vec3 c=mix(su,gok(r),clamp(f*1.05,0.,.85));float sp=pow(max(dot(r,gunes),0.),220.);c+=vec3(1.7,1.15,.6)*sp*golge(P,.002);float ky=smoothstep(.0045,.0,d);c=mix(c,vec3(.72,.80,.74),ky*.35);
 o=vec4(ton(c),clamp(max(a,f)+ky*.25,0.,.97));}`);
 // ---- gök, su altı ışık huzmeleri, taneler, ışık haleleri
 const PG=prog(`layout(location=0)in vec2 a;out vec2 u;void main(){u=a;gl_Position=vec4(a,.99999,1.);}`,ORT+`uniform vec3 sag,ust,ileri;uniform vec2 alan;uniform float huz;in vec2 u;out vec4 o;void main(){vec3 v=normalize(ileri+sag*u.x*alan.x+ust*u.y*alan.y);
 if(huz>.5){float s=0.,j=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));vec3 l=normalize(vec3(-.42,-.14,1.));float ds=.034;for(int i=0;i<14;i++){float q=ds*(float(i)+j);vec3 p=goz+v*q;if(p.z>L)break;vec4 y=Y(p.xy);if(y.r>p.z||y.b<.5)break;vec2 k=p.xy+l.xy/l.z*(L-p.z);s+=pow(gu(k*38.+vec2(t*.10,-t*.07)),4.)*exp(-q*3.4)*exp(-(L-p.z)*5.);}o=vec4(vec3(.50,.78,.74)*s*.16,1.);return;}
 if(altta>.5){o=vec4(ton(sis(v)),1);return;}vec3 c=mix(vec3(.88,.82,.68),vec3(.50,.655,.615),smoothstep(-.42,.10,v.z));c=mix(c,vec3(.36,.52,.50),smoothstep(-.35,-1.,v.z));if(v.z>0.)c=mix(c,gok(v),smoothstep(0.,.2,v.z));c+=(hs(gl_FragCoord.xy)-.5)/200.;o=vec4(ton(c)*.985,1);}`);
 const PT=prog(`layout(location=0)in vec4 a;`+ORT+`uniform float tane,pk;out float A;void main(){vec3 p;if(tane>.5){vec3 k=vec3(.34);p=mod(a.xyz*k+vec3(sin(t*.11+a.w*9.),cos(t*.09+a.w*7.),-t*.02)*.02-goz,k)-k*.5+goz;vec4 y=Y(p.xy);A=(p.z<L&&p.z>y.r&&y.b>.5)?.5*(1.-smoothstep(.06,.17,length(p-goz))):0.;}else{p=a.xyz;float m=Y(p.xy).b;A=(1.-smoothstep(-.004,.006,L-p.z+.004)*step(.5,m))*a.w;}gl_Position=kam*vec4(p,1.);float w=gl_Position.w;gl_PointSize=tane>.5?clamp(pk*.0011/w,1.,7.):clamp(pk*.030/w,2.,90.);if(A<.01)gl_Position=vec4(9,9,9,1);}`,
 `uniform float tane;in float A;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float k=tane>.5?smoothstep(1.,.2,r):pow(max(1.-r,0.),2.4);o=vec4(tane>.5?vec3(.55,.75,.66)*k*A:vec3(1.,.63,.25)*k*A*.95,1.);}`);
 // ---- geometri
 const kap=(v,ad)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,v,ad||g.STATIC_DRAW);return b};
 const tam=g.createVertexArray();g.bindVertexArray(tam);kap(new Float32Array([-1,-1,1,-1,-1,1,1,1]));g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const Ag=()=>{const v=[];const uc=(a,b,c,k,n)=>{n||=bir(cap([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));for(const p of[a,b,c])v.push(...p,...n,k)},dort=(a,b,c,d,k)=>{uc(a,b,c,k);uc(a,c,d,k)};
  const kutu=(x0,y0,z0,x1,y1,z1,k,ku=k)=>{dort([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],k);dort([x1,y1,z0],[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],k);dort([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],k);dort([x0,y1,z0],[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],k);dort([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],ku)};
  const sil=(x,y,z0,r0,z1,r1,k,n=9)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,A=[x+Math.cos(a)*r0,y+Math.sin(a)*r0,z0],B=[x+Math.cos(b)*r0,y+Math.sin(b)*r0,z0],C=[x+Math.cos(b)*r1,y+Math.sin(b)*r1,z1],D=[x+Math.cos(a)*r1,y+Math.sin(a)*r1,z1];if(r0>1e-4)uc(A,B,C,k);if(r1>1e-4)uc(A,C,D,k)}},
  kub=(x,y,z,r,k,n=10,b=1)=>{for(let j=0;j<4;j++){const a=j/4*1.5708,c=(j+1)/4*1.5708;sil(x,y,z+Math.sin(a)*r*b,Math.cos(a)*r,z+Math.sin(c)*r*b,Math.cos(c)*r,k,n)}},cati=(x0,y0,x1,y1,z,h,s,k)=>{const m=(y0+y1)/2;dort([x0-s,y0-s,z],[x1+s,y0-s,z],[x1+s,m,z+h],[x0-s,m,z+h],k);dort([x1+s,y1+s,z],[x0-s,y1+s,z],[x0-s,m,z+h],[x1+s,m,z+h],k);uc([x1,y0,z],[x1,y1,z],[x1,m,z+h],0);uc([x0,y1,z],[x0,y0,z],[x0,m,z+h],0)};
  return{v,uc,dort,kutu,sil,kub,cati}};
 const BIC=(()=>{const L=[];let a;
  a=Ag();a.kutu(-.62,-.45,-2.2,.62,.45,.72,0,1);a.cati(-.62,-.45,.62,.45,.72,.46,.10,1);L.push(a); // 0 ev, kiremit
  a=Ag();a.kutu(-.62,-.5,-2.2,.62,.5,.74,0,2);a.kutu(-.67,-.55,.74,.67,.55,.83,2);a.kutu(-.62,.1,.83,-.05,.5,1.32,0,2);L.push(a); // 1 ev, toprak dam
  a=Ag();a.kutu(-.8,-.8,-2.2,.8,.8,.95,3);a.kub(0,0,.95,.72,4,12,.85);a.sil(1.02,-.8,-.6,.17,2.9,.13,3,8);a.sil(1.02,-.8,2.45,.26,2.6,.26,3,8);a.sil(1.02,-.8,2.9,.17,3.7,0,4,8);L.push(a); // 2 cami
  a=Ag();a.kutu(-1.1,-.6,-2.2,1.1,.6,1.1,3);a.cati(-1.1,-.6,1.1,.6,1.1,.5,.06,7);a.kutu(-.45,-.95,-2.2,.45,.95,1.2,3);a.sil(0,0,1.2,.5,2.2,.48,3,10);a.sil(0,0,2.2,.58,3.1,0,7,10);L.push(a); // 3 kilise
  a=Ag();{const n=14,f=x=>.95*(1-x*x)+.35;for(let i=0;i<n;i++){const x0=-2.6+5.2*i/n,x1=-2.6+5.2*(i+1)/n,z0=f(x0/2.6)*1.15,z1=f(x1/2.6)*1.15,u=x=>{const q=Math.abs(x)<1.25?Math.sqrt(1-(x/1.25)**2)*1.15:(Math.abs(Math.abs(x)-1.95)<.45?Math.sqrt(1-((Math.abs(x)-1.95)/.45)**2)*.5:-.6);return Math.min(q,.95*(1-(x/2.6)**2)+.2)};const b0=u(x0),b1=u(x1);for(const s of[-.32,.32]){const A=[x0,s,b0],B=[x1,s,b1],C=[x1,s,z1],D=[x0,s,z0];s<0?a.dort(A,B,C,D,3):a.dort(B,A,D,C,3)}a.dort([x0,-.32,z0],[x1,-.32,z1],[x1,.32,z1],[x0,.32,z0],3);a.dort([x1,-.32,b1],[x0,-.32,b0],[x0,.32,b0],[x1,.32,b1],3)}}L.push(a); // 4 köprü
  a=Ag();for(const[x,y]of[[-1,-.8],[1,-.8],[1,.8],[-1,.8]]){a.sil(x,y,-.8,.36,1.7,.32,7,8);a.sil(x,y,1.7,.32,1.71,0,7,8)}for(const[x0,y0,x1,y1]of[[-1,-.9,1,-.72],[-1,.72,1,.9],[-1.1,-.8,-.92,.8],[.92,-.8,1.1,.8]])a.kutu(x0,y0,-.8,x1,y1,1.05,7);a.kutu(-.35,-.3,-.5,.4,.35,1.9,7);L.push(a); // 5 kale
  a=Ag();a.sil(0,0,-.2,.07,.35,.05,6,5);a.sil(0,0,.2,.16,.8,.24,5,7);a.sil(0,0,.8,.24,2.1,0,5,7);L.push(a); // 6 kavak
  a=Ag();a.sil(0,0,-.2,.07,.4,.05,6,5);a.sil(0,0,.32,.3,.62,.44,5,8);a.sil(0,0,.62,.44,1.15,.22,5,8);a.sil(0,0,1.15,.22,1.3,0,5,8);L.push(a); // 7 ağaç
  a=Ag();a.sil(0,0,-.5,2.1,.45,1.25,7,14);a.sil(0,0,.45,1.25,.62,.85,7,14);a.sil(0,0,.62,.85,.64,0,7,14);for(const[x,y]of[[-.42,-.28],[.12,-.28],[-.42,.26],[.12,.26]])a.kutu(x,y,.6,x+.42,y+.4,.72,6);L.push(a); // 8 höyük
  a=Ag();a.sil(0,0,-.6,.75,1.5,.7,3,10);a.kub(0,0,1.5,.74,4,10,1.15);L.push(a); // 9 türbe, yapı
  return L.map(a=>new Float32Array(a.v))})();
 const BM=BIC.map(v=>{const va=g.createVertexArray();g.bindVertexArray(va);kap(v);for(const[i,n,o]of[[0,3,0],[1,3,12],[2,1,24]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,28,o)}const ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,ib);for(const[i,o]of[[3,0],[4,16]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,32,o);g.vertexAttribDivisor(i,1)}return{va,ib,n:v.length/7,s:0}});
 const birim=(()=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,0,0,1,1,.4,-1]),g.STATIC_DRAW);return b})();
 const govVA=()=>{const va=g.createVertexArray();g.bindVertexArray(va);const vb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);for(const[i,n,o]of[[0,3,0],[1,3,12],[2,1,24]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,28,o)}g.bindBuffer(g.ARRAY_BUFFER,birim);for(const[i,o]of[[3,0],[4,16]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,32,o);g.vertexAttribDivisor(i,1)}return{va,vb,n:0}};
 const GV=govVA(),KP=govVA();
 const arVA=g.createVertexArray(),arI=g.createBuffer(),keVA=g.createVertexArray(),keB=g.createBuffer();g.bindVertexArray(keVA);g.bindBuffer(g.ARRAY_BUFFER,keB);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);
 const taVA=g.createVertexArray();g.bindVertexArray(taVA);{const v=new Float32Array(1400*4).map(()=>Math.random());kap(v);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0)}
 const isVA=g.createVertexArray(),isB=g.createBuffer();g.bindVertexArray(isVA);g.bindBuffer(g.ARRAY_BUFFER,isB);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);g.bindVertexArray(null);
 const tY=g.createTexture(),GB=2048,tG=g.createTexture(),fG=g.createFramebuffer();
 g.bindTexture(g.TEXTURE_2D,tG);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,GB,GB,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,k,v);
 g.bindFramebuffer(g.FRAMEBUFFER,fG);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tG,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);
 const V={W:0,H:0,bx:4,by:3,h:null,ud:null,mk:null,L:-1,Lm:9,kapak:0,t:0,govde:[0,0,1,0],akis:1,hazir:false,gkam:null};
 const orn=(a,x,y)=>{const i=kis((x/V.bx+.5)*V.W-.5,0,V.W-1.001),j=kis((.5-y/V.by)*V.H-.5,0,V.H-1.001),i0=i|0,j0=j|0,u=i-i0,v=j-j0,k=j0*V.W+i0;return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+V.W]*(1-u)+a[k+V.W+1]*u)*v};
 V.yuk=(x,y)=>orn(V.h,x,y);V.gol=(x,y)=>orn(V.mk,x,y)>.5;V.irmak=(x,y)=>orn(V.ud,x,y);V.yer=p=>[(p[0]/V.W-.5)*V.bx,(.5-p[1]/V.H)*V.by];
 // kur: m = maket kaydı, d = görüntü pikselleri; o = metre -> dünya
 V.kur=(m,d,ornek,isik)=>{const W=V.W=m.W,H=V.H=m.H,n=W*H;V.bx=W/100;V.by=H/100;V.o=.105/(m.L-m.dip);const LL=m.L-m.z0,DC=.075;V.z=z=>{const h=z-m.z0;return h<=LL?h*V.o:LL*V.o+DC*Math.log1p((h-LL)*V.o/DC)};V.h=new Float32Array(n);V.ud=new Float32Array(n);V.mk=new Float32Array(n);for(let i=0;i<n;i++){V.h[i]=V.z(d[i*4]*256+d[i*4+1]+m.z0);V.mk[i]=d[i*4+2]>>7;V.ud[i]=(d[i*4+2]&127)/10}
  // yerlerin altı: büyütülen eğim yumuşatılır, evler duvara yapışmasın
  for(const e of m.yer){if(!e.p)continue;const px=e.p[0]-.5,py=e.p[1]-.5,h0=V.h[Math.round(py)*W+Math.round(px)],R=e.b?8:5.5;for(let j=Math.max(0,Math.ceil(py-R));j<=Math.min(H-1,py+R);j++)for(let i=Math.max(0,Math.ceil(px-R));i<=Math.min(W-1,px+R);i++){const u=Math.hypot(i-px,j-py)/R,k=j*W+i;if(u>1||V.ud[k]<.9)continue;const w=(1-u*u)*(1-u*u)*Math.min(1,(V.ud[k]-.9)/1.5);V.h[k]=kar(V.h[k],h0+(V.h[k]-h0)*.22,Math.min(1,w*1.6))}}
  // çevreye göre çukurda kalan yer biraz karanlık
  const bl=new Float32Array(n),tm=new Float32Array(n),R=7;for(let j=0;j<H;j++){let s=0;for(let i=-R;i<=R;i++)s+=V.h[j*W+kis(i,0,W-1)];for(let i=0;i<W;i++){tm[j*W+i]=s/(2*R+1);s+=V.h[j*W+Math.min(W-1,i+R+1)]-V.h[j*W+Math.max(0,i-R)]}}for(let i=0;i<W;i++){let s=0;for(let j=-R;j<=R;j++)s+=tm[kis(j,0,H-1)*W+i];for(let j=0;j<H;j++){bl[j*W+i]=s/(2*R+1);s+=tm[Math.min(H-1,j+R+1)*W+i]-tm[Math.max(0,j-R)*W+i]}}
  const T=new Float32Array(n*4);for(let i=0;i<n;i++){T[i*4]=V.h[i];T[i*4+1]=V.ud[i];T[i*4+2]=V.mk[i];T[i*4+3]=kis(1-(bl[i]-V.h[i])*7,.42,1.12)}
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tY);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,W,H,0,g.RGBA,g.FLOAT,T);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
  const I=new Uint32Array((W-1)*(H-1)*6);let k=0;for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i;I[k++]=a;I[k++]=a+W;I[k++]=a+1;I[k++]=a+1;I[k++]=a+W;I[k++]=a+W+1}V.nI=k;g.bindVertexArray(arVA);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,arI);g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);g.bindVertexArray(null);
  // kesit
  const S=[],x1=V.bx/2-.005,y1=V.by/2-.005,ky=(a,b,n,s)=>{for(let i=0;i<n;i++){const p=[kar(a[0],b[0],i/n),kar(a[1],b[1],i/n)],q=[kar(a[0],b[0],(i+1)/n),kar(a[1],b[1],(i+1)/n)];S.push(...p,0,s,...q,0,s,...q,1,s,...p,0,s,...q,1,s,...p,1,s)}};ky([-x1,-y1],[x1,-y1],W,-2);ky([x1,-y1],[x1,y1],H,1);ky([x1,y1],[-x1,y1],W,2);ky([-x1,y1],[-x1,-y1],H,-1);g.bindBuffer(g.ARRAY_BUFFER,keB);g.bufferData(g.ARRAY_BUFFER,new Float32Array(S),g.STATIC_DRAW);V.nK=S.length/4;
  // gövde ve kapak
  V.tam=V.z(m.L);V.dip=V.z(m.dip);const A=V.yer(m.A),B=V.yer(m.B),uz=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/uz,(B[1]-A[1])/uz],nr=[-u[1],u[0]],ust=V.tam+.012,ka=Math.max(.010,Math.min(.022,uz*.12));V.govde=[...A,...B];V.akis=Math.sign(nr[0]*m.ak[0]-nr[1]*m.ak[1])||1;V.ga=[(A[0]+B[0])/2,(A[1]+B[1])/2];V.uz=uz;
  // kapağın yeri: ırmağın gövdeyi kestiği nokta
  let en=9,s0=uz/2;for(let i=8;i<=32;i++){const s=uz*i/40,z=V.yuk(A[0]+u[0]*s,A[1]+u[1]*s);if(z<en){en=z;s0=s}}V.kapYer=[A[0]+u[0]*s0,A[1]+u[1]*s0,en];const gw=kis(uz*.11,.009,.026),kz0=en-.01,kz1=en+(ust-en)*.60;
  const P=(s,w,z)=>[A[0]+u[0]*s+nr[0]*w,A[1]+u[1]*s+nr[1]*w,z],blok=(a,s0,s1,w0,w1,z0,z1,k,wt0=w0,wt1=w1)=>{const q=[P(s0,w0,z0),P(s1,w0,z0),P(s1,w1,z0),P(s0,w1,z0),P(s0,wt0,z1),P(s1,wt0,z1),P(s1,wt1,z1),P(s0,wt1,z1)];a.dort(q[0],q[1],q[5],q[4],k);a.dort(q[2],q[3],q[7],q[6],k);a.dort(q[1],q[2],q[6],q[5],k);a.dort(q[3],q[0],q[4],q[7],k);a.dort(q[4],q[5],q[6],q[7],k)};
  let a=Ag();const N=28;for(let i=0;i<N;i++){const s1=uz*i/N,s2=uz*(i+1)/N,za=Math.min(V.yuk(...P(s1,0,0)),V.yuk(...P(s2,0,0)))-.02;if(za>ust)continue;const p=(x,y,z0,z1)=>{if(y-x>1e-5&&z1>z0)blok(a,x,y,-ka*1.5,ka*1.5,z0,z1,8,-ka*(z1>=ust?.5:1),ka*(z1>=ust?.5:1))};const k0=s0-gw,k1=s0+gw;p(s1,Math.min(s2,k0),za,ust);p(Math.max(s1,k1),s2,za,ust);p(Math.max(s1,k0),Math.min(s2,k1),kz1,ust)}
  for(const s of[s0-gw*1.35,s0+gw*1.35])blok(a,s-gw*.28,s+gw*.28,-ka*1.1,ka*1.1,ust-.004,ust+(kz1-kz0)+.012,8);blok(a,s0-gw*1.65,s0+gw*1.65,-ka*1.1,ka*1.1,ust+(kz1-kz0)+.006,ust+(kz1-kz0)+.016,8);
  const yz=(o,a)=>{const v=new Float32Array(a.v);g.bindBuffer(g.ARRAY_BUFFER,o.vb);g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);o.n=v.length/7};yz(GV,a);a=Ag();blok(a,s0-gw*1.05,s0+gw*1.05,-ka*.35,ka*.35,kz0,kz1+.003,9);yz(KP,a);V.kapBoy=ust-kz0+.002;
  // yapılar
  for(let i=0;i<BM.length;i++){const v=new Float32Array(ornek[i]||[]);BM[i].s=v.length/8;g.bindBuffer(g.ARRAY_BUFFER,BM[i].ib);g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW)}V.nIs=isik.length/4;g.bindBuffer(g.ARRAY_BUFFER,isB);g.bufferData(g.ARRAY_BUFFER,new Float32Array(isik),g.STATIC_DRAW);
  V.L=V.dip-.01;V.Lm=V.dip-.01;V.golgeKur();V.hazir=true};
 const ort=(p,K)=>{g.useProgram(p.p);g.uniformMatrix4fv(p.u('kam'),false,K.vp);g.uniformMatrix4fv(p.u('gkam'),false,V.gkam);g.uniform3fv(p.u('goz'),K.goz);g.uniform3fv(p.u('gunes'),GUN);g.uniform2f(p.u('boy'),V.bx,V.by);g.uniform1f(p.u('L'),V.L);g.uniform1f(p.u('Lm'),V.Lm);g.uniform1f(p.u('t'),V.t);g.uniform1f(p.u('altta'),K.altta?1:0);g.uniform1f(p.u('kapak'),V.kapak);g.uniform1f(p.u('akis'),V.akis);g.uniform4fv(p.u('govde'),V.govde);g.uniform1i(p.u('ye'),0);g.uniform1i(p.u('go'),1)};
 const yapilar=(K,gol)=>{ort(PE,K);g.uniform1f(PE.u('golg'),gol?1:0);for(const b of BM)if(b.s){g.bindVertexArray(b.va);g.drawArraysInstanced(g.TRIANGLES,0,b.n,b.s)}g.bindVertexArray(GV.va);g.drawArraysInstanced(g.TRIANGLES,0,GV.n,1)};
 V.golgeKur=()=>{const f=GUN.map(v=>-v),r=bir(cap(f,[0,0,1])),u=cap(r,f),X=V.bx/2,Yy=V.by/2;let a=9,b=-9,c=9,d=-9,e=9,h=-9;for(const x of[-X,X])for(const y of[-Yy,Yy])for(const z of[-.02,.45]){const p=[x,y,z],q=dt3(p,r),w=dt3(p,u),k=dt3(p,f);a=Math.min(a,q);b=Math.max(b,q);c=Math.min(c,w);d=Math.max(d,w);e=Math.min(e,k);h=Math.max(h,k)}
  const O=new Float32Array([2/(b-a),0,0,0,0,2/(d-c),0,0,0,0,-2/(h-e+.2),0,-(a+b)/(b-a),-(c+d)/(d-c),(e+h)/(h-e+.2),1]),G=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,0,0,0,1]);O[14]=(e+h)/(h-e+.2)*1;V.gkam=carp(O,G);
  const K={vp:V.gkam,goz:[0,0,9],altta:false};g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,fG);g.viewport(0,0,GB,GB);g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);
  ort(PA,K);g.uniform2i(PA.u('iz'),V.W,V.H);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tY);g.bindVertexArray(arVA);g.drawElements(g.TRIANGLES,V.nI,g.UNSIGNED_INT,0);yapilar(K,true);g.disable(g.POLYGON_OFFSET_FILL);g.bindFramebuffer(g.FRAMEBUFFER,null);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tG)};
 // kamera: k={h:[x,y,z],yon,eg,d}; hedefe bakar. yon: kuzeyden saat yönünde
 V.kamera=(k,as)=>{const f=[Math.sin(k.yon)*Math.cos(k.eg),Math.cos(k.yon)*Math.cos(k.eg),-Math.sin(k.eg)];let goz=k.h.map((v,i)=>v-f[i]*k.d),ff=f;const ye=(Math.abs(goz[0])<V.bx/2&&Math.abs(goz[1])<V.by/2)?V.yuk(goz[0],goz[1])+.0075:-9;if(goz[2]<ye){goz[2]=ye;ff=bir(k.h.map((v,i)=>v-goz[i]+(i==2?Math.min(0,k.eg)*-k.d*.6:0)))}
  const r=bir(cap(ff,[0,0,1])),u=cap(r,ff),n=kis(k.d*.04,.0025,.06),uz=26,tt=1/Math.tan(FOV/2),P=new Float32Array([tt/as,0,0,0,0,tt,0,0,0,0,(uz+n)/(n-uz),-1,0,0,2*uz*n/(n-uz),0]);const ic=Math.abs(goz[0])<V.bx/2&&Math.abs(goz[1])<V.by/2&&V.gol(goz[0],goz[1]);return{vp:carp(P,bak(goz,r,u,ff)),goz,f:ff,r,u,as,t:tt,altta:ic&&goz[2]<V.L-.0004}};
 V.izdus=(K,p,w,h)=>{const m=K.vp,q=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(q<=.002)return null;return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/q*.5+.5)*w,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/q*.5)*h,q]};
 V.isin=(K,x,y,w,h)=>{const a=(x/w*2-1)*K.as/K.t,b=(1-y/h*2)/K.t,v=bir([0,1,2].map(i=>K.f[i]+K.r[i]*a+K.u[i]*b));let s=0,ds=.02;for(let i=0;i<900;i++){s+=ds;const p=K.goz.map((q,j)=>q+v[j]*s);if(p[2]<-.2||s>16)return null;if(Math.abs(p[0])<V.bx/2&&Math.abs(p[1])<V.by/2){const z=V.yuk(p[0],p[1]);if(p[2]<z)return p;ds=kis((p[2]-z)*.4,.004,.06)}else ds=.03}return null};
 V.ciz=(K,w,h,dpr)=>{g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tY);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tG);
  const gk=(huz)=>{ort(PG,K);g.uniform3fv(PG.u('sag'),K.r);g.uniform3fv(PG.u('ust'),K.u);g.uniform3fv(PG.u('ileri'),K.f);g.uniform2f(PG.u('alan'),K.as/K.t,1/K.t);g.uniform1f(PG.u('huz'),huz);g.bindVertexArray(tam);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
  g.depthMask(false);gk(0);g.depthMask(true);
  yapilar(K,false);g.bindVertexArray(KP.va);{const M=K.vp,z=(1-V.kapak)*V.kapBoy,q=new Float32Array(M);for(let i=0;i<4;i++)q[12+i]+=M[8+i]*z;g.uniformMatrix4fv(PE.u('kam'),false,q)}g.drawArraysInstanced(g.TRIANGLES,0,KP.n,1);
  ort(PA,K);g.uniform2i(PA.u('iz'),V.W,V.H);g.bindVertexArray(arVA);g.drawElements(g.TRIANGLES,V.nI,g.UNSIGNED_INT,0);
  ort(PK,K);g.uniform1f(PK.u('su'),0);g.bindVertexArray(keVA);g.drawArrays(g.TRIANGLES,0,V.nK);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  if(V.L>V.dip){ort(PS,K);g.bindVertexArray(tam);g.drawArrays(g.TRIANGLE_STRIP,0,4);if(!K.altta){ort(PK,K);g.uniform1f(PK.u('su'),1);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-1,-1);g.bindVertexArray(keVA);g.drawArrays(g.TRIANGLES,0,V.nK);g.disable(g.POLYGON_OFFSET_FILL)}}
  g.depthMask(false);g.blendFunc(g.ONE,g.ONE);if(!K.altta){ort(PT,K);g.uniform1f(PT.u('tane'),0);g.uniform1f(PT.u('pk'),h*K.t);g.bindVertexArray(isVA);g.drawArrays(g.POINTS,0,V.nIs)}
  else{g.disable(g.DEPTH_TEST);gk(1);g.enable(g.DEPTH_TEST);ort(PT,K);g.uniform1f(PT.u('tane'),1);g.uniform1f(PT.u('pk'),h*K.t);g.bindVertexArray(taVA);g.drawArrays(g.POINTS,0,AZ?500:1400)}
  g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null)};
 V.g=g;return V}
