// Leylek: kodla örülmüş gövde, tek tek tüyler, kemikle bükülen kanat. Model birimi: gövde + gaga yaklaşık 1,2; kanat açıklığı 2,1. y ileri, x sağ, z yukarı.
const top=(a,b)=>a.map((v,i)=>v+b[i]),kat=(a,k)=>a.map(v=>v*k),cap=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],bir=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},ar=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),kis=(v,a=0,b=1)=>v<a?a:v>b?b:v,yum=(a,b,v)=>{v=kis((v-a)/(b-a));return v*v*(3-2*v)};
const AK=[.80,.765,.71],KARA=[.020,.021,.027],KIR=[.66,.075,.022];
// kemik sırası: 0 gövde 1 boyun 2 kafa 3 kuyruk 4 bacak | sağ 5 üst kol 6 ön kol 7 el | sol 8 9 10
const S=[.055,.085,.045],E=[.275,.035,.052],B=[.555,.105,.052],H=[.735,.080,.048];
export function orgu(){const V=[],I=[];
 const v=(p,n,c,b1,b2=b1,w=0,fl=0,par=0)=>{V.push(...p,...n,...c,b1,b2,w,fl,par);return V.length/14-1};
 const boru=(L,n=14,yas=1)=>{let o=null;L.forEach((r,j)=>{const[p,ax,az,c,b1,b2=b1,w=0]=r,q=L[Math.min(L.length-1,j+1)][0],m=L[Math.max(0,j-1)][0],f=bir(top(q,kat(m,-1))),s=bir(cap(f,[0,0,1])),u=cap(s,f),R=[];const eg=j&&j<L.length-1?(L[j+1][1]-L[j-1][1])/(Math.hypot(...top(q,kat(m,-1)))||1):0;for(let i=0;i<n;i++){const a=i/n*2*Math.PI,x=Math.cos(a),y=Math.sin(a);R.push(v(top(p,top(kat(s,x*ax),kat(u,y*az))),bir(top(top(kat(s,x/ax),kat(u,y/az)),kat(f,-eg/Math.max(ax,az)))),c,b1,b2,w,0,.2*yas))}if(o)for(let i=0;i<n;i++){const k=(i+1)%n;I.push(o[i],R[i],o[k],o[k],R[i],R[k])}o=R})};
 // tüy: kök, yön, boy, en, renk, kemikler, esneme
 const tuy=(r,d,L,w,c,b1,b2,bw,es,z=0,uc=.80,dar=1)=>{d=bir(d);const s=bir(cap(d,[0,0,1])),u=cap(s,d),N=7;let o=null;for(let j=0;j<=N;j++){const q=j/N,k=q<.12?.55+.45*q/.12:q>uc?Math.sqrt(Math.max(.0,1-((q-uc)/(1-uc))**2)):1,ge=w*k*(1-(1-dar)*yum(.35,.62,q))+.0006,m=top(top(r,kat(d,q*L)),[0,0,z-.035*L*q*q]),fl=q*q*L*es,cc=c.map(x=>x*(1-.10*q));
   const a=v(top(m,kat(s,-ge)),bir(top(u,kat(s,-.42))),cc,b1,b2,bw,fl,1),b=v(top(m,kat(u,ge*.10)),u,cc.map(x=>x*1.06),b1,b2,bw,fl,1),e=v(top(m,kat(s,ge)),bir(top(u,kat(s,.42))),cc,b1,b2,bw,fl,1);if(o)I.push(o[0],a,o[1],o[1],a,b,o[1],b,o[2],o[2],b,e);o=[a,b,e]}};
 // gövde, boyun, baş, gaga
 boru([[[0,-.31,.004],.010,.008,AK,0],[[0,-.25,-.002],.046,.036,AK,0],[[0,-.15,-.010],.080,.070,AK,0],[[0,-.02,-.014],.096,.092,AK,0],[[0,.10,-.008],.088,.086,AK,0],[[0,.18,.004],.066,.066,AK,0,1,.15],[[0,.245,.016],.046,.050,AK,0,1,.5],[[0,.32,.026],.034,.038,AK,1],[[0,.42,.031],.0265,.030,AK,1],[[0,.49,.034],.0265,.030,AK,1,2,.6],[[0,.535,.038],.0325,.035,AK,2],[[0,.572,.040],.0335,.034,AK,2],[[0,.602,.037],.024,.0235,AK,2],[[0,.612,.036],.0175,.018,KIR,2]],18);
 boru([[[0,.606,.036],.0175,.0185,KIR,2],[[0,.68,.032],.0125,.0140,KIR,2],[[0,.76,.028],.0075,.0090,KIR,2],[[0,.835,.0245],.0014,.0018,KIR,2]],10,2.2);
 for(const s of[-1,1]){boru([[[s*.0260,.560,.0455],.001,.001,KARA,2],[[s*.0285,.567,.0465],.0085,.0070,KARA,2],[[s*.0280,.578,.0455],.0085,.0060,KARA,2],[[s*.0235,.594,.0420],.001,.001,KARA,2]],8,3)}
 // kuyruk
 for(let i=0;i<13;i++){const a=(i-6)/6*.40;tuy([Math.sin(a)*.045,-.235,.012+.0009*(6-Math.abs(i-6))],[Math.sin(a),-Math.cos(a),-.03],.195,.022,AK,3,3,0,.25,0,.86)}
 for(const s of[-1,1])for(let i=0;i<4;i++)tuy([s*.018*(i%2),-.16-.025*i,.040-.004*i],[s*.10*(i%2),-1,-.16],.13,.034,AK,0,3,.5,0);
 // bacaklar
 for(const s of[-1,1]){boru([[[s*.030,-.14,-.046],.030,.030,AK,0,4,.5],[[s*.026,-.215,-.044],.0165,.0165,AK,4],[[s*.024,-.265,-.042],.0078,.0078,KIR,4],[[s*.022,-.47,-.037],.0062,.0062,KIR,4],[[s*.022,-.495,-.0365],.0098,.0098,KIR,4],[[s*.022,-.52,-.036],.0062,.0062,KIR,4],[[s*.020,-.775,-.030],.0058,.0058,KIR,4],[[s*.020,-.79,-.030],.0085,.0085,KIR,4]],8,1.6);for(const q of[-.34,0,.34])boru([[[s*.020,-.785,-.030],.0062,.0048,KIR,4],[[s*.020+Math.sin(q)*.05,-.785-Math.cos(q)*.05,-.026],.0040,.0032,KIR,4],[[s*.020+Math.sin(q)*.085,-.785-Math.cos(q)*.085,-.024],.0012,.0012,KIR,4]],6,1.6)}
 // sağ kanat; sol kanat ayna
 const b0=V.length/14,i0=I.length;
 boru([[[.02,.085,.030],.052,.034,AK,0,5,.2],[S,.047,.031,AK,0,5,.6],[ar(S,E,.45),.040,.026,AK,5],[ar(S,E,.85),.031,.021,AK,5,6,.3],[E,.028,.019,AK,5,6,.55],[ar(E,B,.2),.027,.018,AK,6],[ar(E,B,.6),.022,.015,AK,6],[ar(E,B,.93),.017,.012,AK,6,7,.35],[B,.016,.011,AK,6,7,.6],[ar(B,H,.5),.012,.008,AK,7],[top(H,[.03,-.006,0]),.002,.002,KARA,7]],12);
 const kol=u=>u<.34?[ar(S,E,u/.34),5,u>.27?6:5,u>.27?(u-.27)/.07*.5:0]:u<.80?[ar(E,B,(u-.34)/.46),u<.40?5:6,u<.40?6:7,u<.40?.5+(u-.34)/.06*.5:u>.74?(u-.74)/.06*.5:0]:[ar(B,H,(u-.80)/.20),u<.85?6:7,7,u<.85?.5+(u-.80)/.05*.5:0];
 // ince örtü tüyleri ve ikinciller: kökten bileğe
 const n2=23;for(let i=0;i<n2;i++){const u=.10+(i/(n2-1))*.70,[p,a,b,w]=kol(u),f=i/(n2-1);tuy(top(p,[0,-.030,-.004]),[-.06+.20*f,-1,-.015],.255+.035*Math.sin(f*3.1)+(i<4?-.02*(4-i):0),.0235,KARA,a,b,w,.30,.0010*(n2-i)*.6,.84)}
 // el uçuş tüyleri: dıştakiler parmak gibi açık
 for(let i=0;i<11;i++){const q=i/10,p=ar(B,H,q*1.02),a=.24+1.16*q**.92,L=[.300,.315,.335,.355,.372,.386,.395,.398,.392,.372,.330][i];tuy(top(p,[0,-.012*(1-q),-.002]),[Math.sin(a),-Math.cos(a),0],L,.0245-.004*q,KARA,7,7,0,.9+.8*q,.0007*(11-i),.86,i>3?.62:.9)}
 for(const[n,u0,u1,L,w,dy,z,cc]of[[21,.05,.80,.135,.0225,-.018,.0135,AK],[19,.03,.80,.098,.0215,.002,.0185,AK],[17,.03,.79,.070,.020,.018,.0215,AK],[9,.80,.985,.150,.0170,-.006,.0100,KARA],[7,.80,.96,.080,.0150,.008,.0130,AK]])for(let i=0;i<n;i++){const u=u0+(u1-u0)*i/(n-1),[p,a,b,k]=kol(u),e=yum(.80,1,u);tuy(top(p,[0,dy,z-.0004*i]),[-.05+.24*u+e*.85,-1,-.085],L,w,cc,a,b,k,.05,0,.74)}
 // alt yüz örtüleri
 for(const[n,u0,u1,L,w,dy,z,cc]of[[19,.05,.80,.135,.0235,-.012,-.0170,AK],[17,.05,.80,.090,.0220,.010,-.0190,AK],[8,.80,.98,.110,.0170,-.004,-.0085,KARA]])for(let i=0;i<n;i++){const u=u0+(u1-u0)*i/(n-1),[p,a,b,k]=kol(u),e=yum(.80,1,u);tuy(top(p,[0,dy,z+.0004*i]),[-.05+.24*u+e*.85,-1,.05],L,w,cc,a,b,k,.05,0,.74)}
 // omuz tüyleri: gövde ile kanat arasını örter
 for(let i=0;i<9;i++)tuy([.030+.006*(i%3),.10-.030*i,.066-.0055*i],[.30-.02*i,-1,-.18],.120,.026,AK,0,5,.35,0,0,.7);
 const b1=V.length/14,i1=I.length;for(let k=b0;k<b1;k++){const o=k*14,q=V.slice(o,o+14);q[0]*=-1;q[3]*=-1;for(const j of[9,10])if(q[j]>=5)q[j]+=3;V.push(...q)}for(let k=i0;k<i1;k+=3)I.push(I[k]+b1-b0,I[k+2]+b1-b0,I[k+1]+b1-b0);
 return{V:new Float32Array(V),I:new Uint32Array(I),n:V.length/14}}
// ---------- matris (sütun öncelikli)
const car=(a,b)=>{const m=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)m[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return m},BM=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const don=(e,a,p)=>{const[x,y,z]=e,c=Math.cos(a),s=Math.sin(a),t=1-c,m=[t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1];for(let i=0;i<3;i++)m[12+i]=p[i]-(m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]);return m};
const X=[1,0,0],Yy=[0,1,0],Z=[0,0,1];
// d: {faz, cirp (0-1), yat (yatış), kat (0 açık-1 toplanmış), bacak (0 arkada-1 yere basar), boyun, sol/sag fark}
export function kemik(d){const f=d.faz,A=d.cirp,K=d.kat||0,B_=d.bacak||0,M=[BM()];
 M[1]=car(don(X,(d.boyun||0)*1.15,[0,.21,.01]),BM());M[2]=car(M[1],don(X,-(d.boyun||0)*1.30,[0,.50,.035]));M[3]=don(X,-.05*A*Math.sin(f)+(d.kuyruk||0),[0,-.23,0]);M[4]=don(X,B_*1.13,[0,-.20,-.04]);
 for(const s of[1,-1]){const m=p=>[p[0]*s,p[1],p[2]],vur=Math.sin(f),geri=Math.max(0,Math.cos(f)),yat=(d.yat||0)*s*.10,
  ac=.13+A*(.10+.70*vur)-yat,dir=-.10*(1-A)+A*(.32*Math.sin(f-.85)-.10),bil=-.05*(1-A)+A*(.42*Math.sin(f-1.35)),top_=A*geri*.34+(d.supur||0)*.4;
  const o1=car(don(Yy,-s*ac*(1-K)-s*K*.05,m(S)),don(Z,-s*(top_*.35+K*1.34),m(S))),o1b=car(o1,don(X,-.05-.10*A*Math.cos(f),m(S)));
  const o2=car(o1b,car(don(Yy,-s*dir*(1-K),m(E)),don(Z,s*(top_*.75+K*2.42),m(E)))),o3=car(o2,car(don(Yy,-s*bil*(1-K),m(B)),don(Z,-s*(top_*1.15+K*2.55),m(B))));const k=s>0?5:8;M[k]=o1b;M[k+1]=o2;M[k+2]=o3}
 return new Float32Array(M.flat())}
export const GVS=`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec3 b;layout(location=4)in vec2 e;uniform mat4 K[11],kam;uniform vec3 yer,sg,il,yk;uniform float boy,buk;out vec3 N,C,P;out float par;
void main(){vec3 q=p;q.z+=e.x*buk;mat4 m=K[int(b.x+.5)]*(1.-b.z)+K[int(b.y+.5)]*b.z;vec3 o=(m*vec4(q,1.)).xyz,k=mat3(m)*n;P=yer+(sg*o.x+il*o.y+yk*o.z)*boy;N=sg*k.x+il*k.y+yk*k.z;C=c;par=e.y;gl_Position=kam*vec4(P,1.);}`;
export const GFS=`in vec3 N,C,P;in float par;out vec4 cik;uniform vec3 goz,gun,gunR,ust,alt;${'${SON}'}
void main(){vec3 n=normalize(N),v=normalize(goz-P);if(!gl_FrontFacing)n=-n;if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);float d=dot(n,gun),ak=smoothstep(.1,.5,C.r)*step(.35,C.g);
 vec3 R=C*(gunR*max(d,0.)+mix(alt,ust,n.z*.5+.5));float tuy=smoothstep(.6,1.,par)*(1.-smoothstep(1.05,1.2,par));R+=C*gunR*max(-d,0.)*.42*tuy*ak;
 vec3 h=normalize(gun+v);float pr=max(dot(n,h),0.);R+=gunR*(pow(pr,28.)*mix(.10,.05,ak)+pow(pr,90.)*.5*smoothstep(1.3,2.,par));R+=ust*pow(1.-max(dot(n,v),0.),3.5)*(.10+.16*ak);cik=vec4(son(R),1.);}`;
// uzaktaki kuşlar için sade gövde: x,y,z, nx,ny,nz, kanat (0-1), renk türü (0 gövde 1 uçuş tüyü 2 gaga-bacak)
export function kucuk(){const V=[],T=(a,b,c)=>{const n=bir(cap(top(b,kat(a,-1)),top(c,kat(a,-1))));for(const p of[a,b,c])V.push(p[0],p[1],p[2],...n,p[3]||0,p[4]||0)};const al=(p,k,r)=>[p[0],p[1],p[2],k,r];
 const G=[[0,-.36,0,.01],[0,-.20,0,.06],[0,.05,-.01,.088],[0,.20,.01,.05],[0,.36,.03,.026],[0,.52,.035,.032],[0,.60,.03,.016]];for(let j=0;j<G.length-1;j++)for(let i=0;i<6;i++){const q=(g,k)=>[Math.cos(k/3*Math.PI)*g[3],g[1],g[2]+Math.sin(k/3*Math.PI)*g[3]],a=q(G[j],i),b=q(G[j],i+1),c=q(G[j+1],i),d=q(G[j+1],i+1);T(a,b,c);T(b,d,c)}
 for(let i=0;i<3;i++){const k=i/1.5*Math.PI,l=(i+1)/1.5*Math.PI;T(al([Math.cos(k)*.014,.60,.03+Math.sin(k)*.014],0,2),al([Math.cos(l)*.014,.60,.03+Math.sin(l)*.014],0,2),al([0,.82,.024],0,2));T(al([Math.cos(k)*.022,-.25,-.02+Math.sin(k)*.018],0,2),al([Math.cos(l)*.022,-.25,-.02+Math.sin(l)*.018],0,2),al([0,-.78,-.02],0,2))}
 for(const s of[1,-1]){const O=[[.05,.12,.03],[.28,.06,.05],[.56,.12,.05],[.74,.08,.05]],A=[[.05,-.02,.03],[.28,-.06,.05],[.56,-.02,.05],[.76,-.01,.05]],Ar=[[.07,-.17,.02],[.28,-.22,.04],[.60,-.20,.04],[1.0,-.06,.05]],m=(p,r)=>[p[0]*s,p[1],p[2],kis((Math.abs(p[0])-.05)/.95),r];for(let i=0;i<3;i++){const L=[[m(O[i],0),m(O[i+1],0),m(A[i],0),m(A[i+1],0)],[m(A[i],1),m(A[i+1],1),m(Ar[i],1),m(Ar[i+1],1)]];for(const[a,b,c,d]of L){T(a,b,c);T(b,d,c)}}}
 return new Float32Array(V)}
export const KVS=`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 k;layout(location=3)in vec4 yer;layout(location=4)in vec4 h;layout(location=5)in vec3 r1;layout(location=6)in vec3 r2;layout(location=7)in vec3 r3;uniform mat4 kam;uniform vec3 goz;uniform float egr;out vec3 N,C,P;
void main(){vec3 q=p;float a=abs(q.x);float s=sin(h.z-a*1.6)*h.w*(.25+.9*a)+.10*a;q.z+=s*a*1.05;q.x*=1.-abs(s)*.12;float cy=cos(h.y),sy=sin(h.y);q=vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy);vec3 m=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);float c=cos(h.x),z=sin(h.x);P=yer.xyz+vec3(q.x*c+q.y*z,-q.x*z+q.y*c,q.z)*yer.w;N=vec3(m.x*c+m.y*z,-m.x*z+m.y*c,m.z);C=k.y<.5?r1:k.y<1.5?r2:r3;vec3 w=P;vec2 d=w.xy-goz.xy;w.z-=dot(d,d)*egr;gl_Position=kam*vec4(w,1.);}`;
export const KFS=`in vec3 N,C,P;out vec4 cik;uniform vec3 goz,gun,gunR,ust,alt;uniform float sis;SONGOK
void main(){vec3 n=normalize(N),v=normalize(goz-P);if(dot(n,v)<0.)n=-n;vec3 R=C*(gunR*max(dot(n,gun),0.)*.9+mix(alt,ust,n.z*.5+.5));float d=length(goz-P);R=mix(R,gok(normalize(vec3(-v.xy,max(-v.z,.012)))),1.-exp(-pow(d/sis,1.55)));cik=vec4(son(R),1.);}`;
