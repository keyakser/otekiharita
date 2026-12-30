// 3B altıgen harita: arazi, evler, sınırlar, su, etiketler, seçim
import * as T from './lib/three.module.min.js';
import {MapControls} from './lib/MapControls.js';
const S3=Math.sqrt(3),az=matchMedia('(prefers-reduced-motion:reduce)').matches,mobil=matchMedia('(max-width:900px),(pointer:coarse)').matches;
const kr=(a,b)=>a+','+b,C=h=>new T.Color(h),sinir=(v,a,b)=>Math.max(a,Math.min(b,v));
let tohum=7;const rs=()=>(tohum=(tohum*16807)%2147483647)/2147483647;
export function hexBul(x,z){ // tek satır kaydırmalı (odd-r) düzende en yakın altıgen
  const r0=Math.round(z/1.5);let en=null,m=1e9;
  for(let r=r0-1;r<=r0+1;r++){const q0=Math.round(x/S3-.5*(r&1));for(let q=q0-1;q<=q0+1;q++){const dx=S3*(q+.5*(r&1))-x,dz=1.5*r-z,d=dx*dx+dz*dz;if(d<m){m=d;en=[q,r]}}}
  return en}
const komsu=(q,r)=>r&1?[[q+1,r-1],[q+1,r],[q+1,r+1],[q,r+1],[q-1,r],[q,r-1]]:[[q,r-1],[q+1,r],[q,r+1],[q-1,r+1],[q-1,r],[q-1,r-1]]; // KD,D,GD,GB,B,KB
export async function kur({tuval,etiket,H,Y,modeller}){
  const R=new T.WebGLRenderer({canvas:tuval,antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,mobil?1.5:2));R.shadowMap.enabled=!mobil;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
  const sahne=new T.Scene();const DZ='#0b3338';sahne.background=C(DZ);sahne.fog=new T.Fog(DZ,220,520);
  const kam=new T.PerspectiveCamera(36,1,1,1100);
  const gunes=new T.DirectionalLight('#ffe9c4',3.1);gunes.castShadow=true;gunes.shadow.mapSize.set(2048,2048);gunes.shadow.bias=-.0006;gunes.shadow.normalBias=.03;
  sahne.add(gunes,gunes.target,new T.HemisphereLight('#cfe9f2','#6e5a3c',1.25));
  // ---- modeller
  const M={};for(const m of modeller){const g=new T.BufferGeometry();for(const [k,v] of [['position',m.p],['normal',m.n],['color',m.c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(m.i);M[m.ad]=g}
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0});
  // ---- altıgenler
  const hex=H.hex.map(([q,r,t,e,o,i],k)=>({k,q,r,t,e,o,i,x:S3*(q+.5*(r&1)),z:1.5*r,ev:0,ir:0,ha:0}));const HM=new Map(hex.map(h=>[kr(h.q,h.r),h]));
  const yuks=h=>h.t===9?.12+Math.min(h.e,1600)/1000*.3:Math.round((.2+h.e/1000*.72)/.09)*.09;
  hex.forEach(h=>h.y=yuks(h));
  hex.filter(h=>h.t===1).forEach(h=>{const k=komsu(h.q,h.r).map(a=>HM.get(kr(...a))).filter(a=>a&&a.t!==1);if(k.length)h.y=Math.min(h.y,...k.map(a=>a.y))-.07});
  for(const y of Y.y){const a=hexBul(y[0],y[1]);let h=HM.get(kr(...a));if(!h||h.t===9||h.t===1){let m=9;for(const b of komsu(...a)){const g=HM.get(kr(...b));if(g&&g.t!==9&&g.t!==1){const d=Math.hypot(g.x-y[0],g.z-y[1]);if(d<m){m=d;h=g}}}}y.h=h||null;if(y[8]>5){const o=HM.get(kr(...a));if(o&&(o.t===9||o.t===1))y.h=o}else if(h&&h.t!==9)h.ev++}
  for(const [,,l] of H.nehir)for(let i=0;i<l.length-2;i+=2){const n=Math.ceil(Math.hypot(l[i+2]-l[i],l[i+3]-l[i+1])/.4);for(let j=0;j<=n;j++){const h=HM.get(kr(...hexBul(l[i]+(l[i+2]-l[i])*j/n,l[i+1]+(l[i+3]-l[i+1])*j/n)));if(h)h.ir=1}}
  for(const a of Y.harika){const h=HM.get(kr(...hexBul(a[3],a[4])));if(h){h.ha=1;a.h=h}}
  // doğal renk: enlem-boylam, yükselti ve ormana göre
  const RK={yes:C('#7fa04c'),yemy:C('#5f9147'),bozkir:C('#cdbd80'),kuru:C('#d2ab6a'),yayla:C('#a9b06a'),yuksek:C('#a59d80'),orman:C('#5c8446'),sis:C('#d9ccaa'),gol:C('#2f86a0')};
  const taban=new T.Color();
  function dogal(h,c=new T.Color()){
    if(h.t===9)return c.copy(RK.sis).multiplyScalar(.93+.1*((h.q*7+h.r*13)%5)/5);if(h.t===1)return c.copy(RK.gol);
    const lo=H.LO+h.x*H.R/H.KX,la=H.LA-h.z*H.R/H.KY,kd=sinir((la-40.55-(lo<31?.3:0))/.7,0,1),ak=sinir((37.35-la)/.8,0,1)*sinir((37-lo)/2,0,1),eg=sinir((29.4-lo)/2.2,0,1),gd=sinir((38.1-la)/1,0,1)*sinir((lo-37.2)/1.6,0,1),dg=sinir((lo-39)/3,0,1);
    c.copy(RK.bozkir).lerp(RK.yayla,dg*.7).lerp(RK.kuru,gd*.85).lerp(RK.yes,Math.max(ak,eg)*.8).lerp(RK.yemy,kd*.85).lerp(RK.orman,Math.min(.75,h.o*1.1));
    c.lerp(RK.yuksek,sinir((h.e-1700)/1300,0,.7));return c.multiplyScalar(.95+.1*(((h.q*31+h.r*17)%7+7)%7)/7)}
  hex.forEach(h=>h.c=dogal(h));
  // ---- parçalı örnekler (görüş dışı parçalar çizilmesin)
  const PX=26,parca=(x,z)=>Math.floor((x+130)/PX)+'_'+Math.floor((z+64)/PX),m4=new T.Matrix4(),qq=new T.Quaternion(),ek=new T.Vector3(0,1,0),v3=(x,y,z)=>new T.Vector3(x,y,z);
  function dok(geo,L,{golge=true,mt=mat,renkli=false}={}){const g={};L.forEach(l=>(g[parca(l.x,l.z)]??=[]).push(l));const out=[];
    for(const a of Object.values(g)){const m=new T.InstancedMesh(geo,mt,a.length);a.forEach((l,i)=>{m4.compose(v3(l.x,l.y,l.z),qq.setFromAxisAngle(ek,l.a||0),v3(l.s||1,l.sy||l.s||1,l.s||1));m.setMatrixAt(i,m4);if(renkli)m.setColorAt(i,l.c);l.m=m;l.i=i});m.castShadow=golge;m.receiveShadow=true;m.computeBoundingSphere();sahne.add(m);out.push(m)}return out}
  const zemin=hex.map(h=>({x:h.x,z:h.z,y:h.y,s:1,sy:h.y+.7,c:h.c,h}));zemin.forEach(l=>l.h.zm=l);dok(M.altigen,zemin,{renkli:true,golge:false});
  // ---- dağ, tepe, orman, çalı + yükseklik haritaları (evler yamaca otursun)
  const N=40,YH={};
  for(const a of ['dag1','dag2','dag3','tepe1','tepe2']){const g=M[a],p=g.attributes.position,ix=g.index,h=new Float32Array(N*N),n=ix?ix.count:p.count,G=i=>ix?ix.getX(i):i;
    for(let i=0;i<n;i+=3){const A=G(i),B=G(i+1),D=G(i+2),ax=p.getX(A),az_=p.getZ(A),bx=p.getX(B),bz=p.getZ(B),dx=p.getX(D),dz=p.getZ(D),det=(bz-dz)*(ax-dx)+(dx-bx)*(az_-dz);if(Math.abs(det)<1e-9)continue;
      const f=v=>Math.floor((v+1)/2*N),x0=f(Math.min(ax,bx,dx)),x1=f(Math.max(ax,bx,dx)),z0=f(Math.min(az_,bz,dz)),z1=f(Math.max(az_,bz,dz));
      for(let u=x0;u<=x1;u++)for(let w=z0;w<=z1;w++){const X=(u+.5)/N*2-1,Z=(w+.5)/N*2-1,l1=((bz-dz)*(X-dx)+(dx-bx)*(Z-dz))/det,l2=((dz-az_)*(X-dx)+(ax-dx)*(Z-dz))/det,l3=1-l1-l2;if(l1<-.05||l2<-.05||l3<-.05)continue;const y=l1*p.getY(A)+l2*p.getY(B)+l3*p.getY(D);if(y>h[w*N+u])h[w*N+u]=y}}
    YH[a]=h}
  const top={};
  for(const h of hex){if(h.t===9||h.t===1||h.ha)continue;const kos=h.ev>5?.72:1;let ad=null,s=1,sy=1;
    if(h.t===5&&!h.ir){ad=h.e>2150?(rs()<.5?'dag1':'dag2'):h.e>1500&&rs()<.35?'dag2':'dag3';s=1.06;sy=.85+rs()*.45}
    else if(h.t===4&&!h.ir){ad=rs()<.45?'dag3':rs()<.5?'tepe1':'tepe2';s=1;sy=ad==='dag3'?.55+rs()*.2:1.25}
    else if(h.t===3&&!h.ir&&(!mobil||rs()<.5)){ad=rs()<.5?'tepe1':'tepe2';s=.98;sy=.6+rs()*.5}
    if(ad){const a=Math.floor(rs()*6)*Math.PI/3;h.p={ad,a,s,sy:sy*kos};const l={x:h.x,z:h.z,y:h.y-.004,a,s,sy:sy*kos,c:h.c};if(ad[0]==='t')h.tp=l;(top[ad]??=[]).push(l)}
    if(h.o>.3&&h.t<4&&h.ev<4||h.o>.55&&h.t<5){const la=H.LA-h.z*H.R/H.KY,k=rs()<(la>40.4||h.e>900?.68:.35)?'cam':'yaprak';(top[k]??=[]).push({x:h.x,z:h.z,y:h.y+(h.p&&h.t>3?.05:.02),a:rs()*6.3,s:.8+h.o*.35,sy:.85+rs()*.4})}
    else if(!mobil&&h.t===2&&rs()<.4)(top.cali??=[]).push({x:h.x,z:h.z,y:h.y,a:rs()*6.3,s:1})}
  for(const a in top)dok(M[a],top[a],{renkli:a[0]==='t'});
  function zeminY(x,z,h){if(!h)return .2;if(!h.p)return h.y;const {ad,a,s,sy}=h.p,dx=x-h.x,dz=z-h.z,c=Math.cos(-a),n=Math.sin(-a),X=(c*dx+n*dz)/s,Z=(-n*dx+c*dz)/s,u=Math.floor((X+1)/2*N),w=Math.floor((Z+1)/2*N);return h.y+(u<0||w<0||u>=N||w>=N?0:YH[ad][w*N+u]*sy)}
  // ---- evler: çatı rengi = eski adın dili
  const uS={value:1};
  const evMat=(cati)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,emissive:'#fff',emissiveIntensity:0});m.onBeforeCompile=s=>{s.uniforms.uS=uS;s.vertexShader='uniform float uS;attribute float aS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed*=aS*uS;')};return m};
  const matG=evMat(),matC=evMat(),yer=Y.y.map((y,i)=>({i,x:y[0],z:y[1],h:y.h,tur:y[8],dil:y[4],a:rs()*6.3,gor:1}));
  for(const y of yer){y.y=zeminY(y.x,y.z,y.h);const h=y.h;if(h&&h.t!==9&&h.t!==1&&Math.hypot(h.x-y.x,h.z-y.z)>1.3){y.x=h.x+(y.x-h.x)*.4;y.z=h.z+(y.z-h.z)*.4;y.y=zeminY(y.x,y.z,h)}}
  // doğal yerler: dağ/tepe için karlı zirve, su için damla, ada/burun/ova için taç yapraklı işaret; renkli parça eski adın dili
  {const kat=(P)=>{const p=[],n=[],c=[],r=new T.Color();for(const [g,renk,x=0,y=0,z=0] of P){const q=g.index?g.toNonIndexed():g;q.translate(x,y,z);q.computeVertexNormals();p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);r.set(renk);for(let i=0;i<q.attributes.position.count;i++)c.push(r.r,r.g,r.b)}const G=new T.BufferGeometry();[['position',p],['normal',n],['color',c]].forEach(([k,v])=>G.setAttribute(k,new T.Float32BufferAttribute(v,3)));return G};
    const kn=(a,b,h,k)=>new T.CylinderGeometry(a,b,h,k),lat=(L,k)=>new T.LatheGeometry(L.map(([x,y])=>new T.Vector2(x,y)),k);
    M.zirve_t=kat([[kn(.74,.86,.16,6),'#6f6656',0,.08],[kn(0,.24,.42,6),'#ffffff',0,1.36]]);M.zirve_r=kat([[kn(.24,.72,1.0,6),'#ffffff',0,.66]]);
    M.su_t=kat([[kn(.62,.72,.14,14),'#eaf6f6',0,.07]]);M.su_r=kat([[lat([[0,.16],[.36,.26],[.5,.5],[.44,.76],[.24,1.08],[0,1.5]],10),'#ffffff']]);
    M.kara_t=kat([[kn(.78,.9,.12,8),'#efe0b0',0,.06],[kn(.045,.045,1.25,5),'#4a3a28',0,.75]]);M.kara_r=kat([[lat([[.6,.12],[.52,.3],[.3,.44],[0,.5]],8),'#ffffff'],[new T.BoxGeometry(.52,.34,.05),'#ffffff',.28,1.2]])}
  const EV=[],DG=t=>[6,7,13,17].includes(t)?1:[8,9,12,16].includes(t)?2:3;
  for(const [g,c,f,s] of [['ev_govde','ev_cati',t=>t>1&&t<6,.17],['zirve_t','zirve_r',t=>t>5&&DG(t)===1,.2],['su_t','su_r',t=>t>5&&DG(t)===2,.17],['kara_t','kara_r',t=>t>5&&DG(t)===3,.18],['kasaba_govde','kasaba_cati',t=>t===1,.4],['kale_govde','kale_cati',t=>t===0,.46]]){
    const gr={};yer.filter(y=>f(y.tur)).forEach(y=>(gr[parca(y.x,y.z)]??=[]).push(y));
    for(const L of Object.values(gr)){const aS=new T.InstancedBufferAttribute(new Float32Array(L.length).fill(1),1),ms=[[M[g],matG],[M[c],matC]].map(([ge,mt])=>{const G=ge.clone();G.setAttribute('aS',aS);const m=new T.InstancedMesh(G,mt,L.length);L.forEach((y,i)=>{m4.compose(v3(y.x,y.y-.01,y.z),qq.setFromAxisAngle(ek,y.a),v3(s,s,s));m.setMatrixAt(i,m4);m.setColorAt(i,C('#fff'))});m.computeBoundingSphere();m.boundingSphere.radius+=1;sahne.add(m);return m});L.forEach((y,i)=>{y.m=ms[1];y.k=i;y.aS=aS});EV.push(...ms)}}
  function evBoya(renkF,gorF){const kir=new Set();for(const y of yer){y.gor=gorF(y);y.aS.array[y.k]=y.gor;y.aS.needsUpdate=true;y.m.setColorAt(y.k,renkF(y));kir.add(y.m)}kir.forEach(m=>m.instanceColor.needsUpdate=true)}
  // ---- harikalar
  const harika=Y.harika.map((a,i)=>{const h=a.h,m=new T.Mesh(M[a[0]],mat);m.position.set(h?h.x:a[3],(h?h.y:.2),h?h.z:a[4]);m.scale.setScalar(.92);m.rotation.y=a[0]==='h_malabadi'?.4:a[0]==='h_sumela'?.25:.15;m.castShadow=m.receiveShadow=true;sahne.add(m);return{i,ad:a[1],eski:a[2],x:m.position.x,y:m.position.y,z:m.position.z,harika:true}});
  // ---- nehirler
  {const p=[],n=[];for(const [,w,l] of H.nehir){const P=[];for(let i=0;i<l.length-2;i+=2){const d=Math.hypot(l[i+2]-l[i],l[i+3]-l[i+1]),k=Math.max(1,Math.ceil(d/.22));for(let j=0;j<k;j++)P.push([l[i]+(l[i+2]-l[i])*j/k,l[i+1]+(l[i+3]-l[i+1])*j/k])}P.push(l.slice(-2));
      const G=w*.032;let o=null;P.forEach(([x,z],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*G,nz=(b[0]-a[0])/L*G,h=HM.get(kr(...hexBul(x,z)));if(!h||h.t===9){o=null;return}const y=h.y+.028,c=[x+nx,y,z+nz,x-nx,y,z-nz];if(o){p.push(...o,...c)}o=c})}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const ix=[];for(let i=0;i<p.length/3;i+=4)ix.push(i,i+2,i+1,i+1,i+2,i+3);g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#2f8fae',roughness:.35,side:T.DoubleSide}));m.receiveShadow=true;sahne.add(m)}
  // ---- deniz: kıyıya göre açılan su
  const MW=1024,MH=512,X0=-180,X1=182,Z0=-95,Z1=95;const mc=document.createElement('canvas');mc.width=MW;mc.height=MH;{const c=mc.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,MW,MH);const px=x=>(x-X0)/(X1-X0)*MW,pz=z=>(z-Z0)/(Z1-Z0)*MH;const k=document.createElement('canvas');k.width=MW;k.height=MH;const kc=k.getContext('2d');kc.fillStyle='#fff';kc.beginPath();hex.forEach(h=>{const x=px(h.x),y=pz(h.z),a=1.1*MW/(X1-X0);kc.moveTo(x+a,y);kc.arc(x,y,a,0,7)});kc.fill();
    for(const [b,o] of [[20,.9],[9,.8],[3,1]]){c.filter=`blur(${b}px)`;c.globalAlpha=o;c.globalCompositeOperation='lighten';c.drawImage(k,0,0)}}
  const mt=new T.CanvasTexture(mc);mt.flipY=false;mt.generateMipmaps=false;mt.minFilter=T.LinearFilter;
  const su=new T.Mesh(new T.PlaneGeometry(1500,1100).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{t:{value:0},m:{value:mt},g:{value:new T.Vector4(X0,Z0,X1-X0,Z1-Z0)},zem:{value:C(DZ)},kp:{value:new T.Vector3()}},vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 p;uniform float t;uniform sampler2D m;uniform vec4 g;uniform vec3 zem,kp;
float h(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5);}float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=(p.xz-g.xy)/g.zw;float k=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?0.:texture2D(m,u).r;
vec3 c=mix(vec3(.012,.13,.17),vec3(.03,.30,.34),smoothstep(0.,.55,k));c=mix(c,vec3(.16,.55,.52),smoothstep(.5,1.,k));
float w=n(p.xz*.55+vec2(t*.12,t*.08))*.65+n(p.xz*1.7-vec2(t*.2,-t*.14))*.35;c+=smoothstep(.45,.85,w)*.02*(1.+k*3.);
float ky=smoothstep(.80,.86,k+.05*sin(t*.7+w*6.))*(1.-smoothstep(.9,.97,k));c+=ky*.22;
float d=distance(p,kp);c=mix(c,zem,smoothstep(230.,520.,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sahne.add(su);
  // gemiler
  const gemi=[[-108,-28],[-70,-38],[-20,-42],[30,-38],[-116,14],[-96,38],[-40,41],[-8,34]].map(([x,z],i)=>{const m=new T.Mesh(M.gemi,mat);m.position.set(x,.02,z);m.scale.setScalar(1.7);m.castShadow=true;sahne.add(m);return{m,x,z,f:i*1.7}});
  // ---- sınır şeritleri
  function serit(grupF,renkF,gen,ust,op=1){const p=[],c=[],ix=[];const kose=i=>{const a=Math.PI/3*i;return[Math.sin(a),-Math.cos(a)]};
    for(const h of hex){if(h.t===9)continue;const g=grupF(h);if(g==null)continue;const rk=renkF(g,h);komsu(h.q,h.r).forEach((a,i)=>{const n=HM.get(kr(...a));if(n&&n.t!==9&&grupF(n)===g)return;const [ax,az_]=kose(i),[bx,bz]=kose(i+1),d=.955,e=d-gen,y=h.y+ust,o=p.length/3;for(const [x,z,s] of [[ax,az_,d],[bx,bz,d],[ax,az_,e],[bx,bz,e]]){p.push(h.x+x*s,y,h.z+z*s);c.push(rk.r,rk.g,rk.b)}ix.push(o,o+2,o+1,o+1,o+2,o+3)})}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setIndex(ix);
    const m=new T.Mesh(G,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:op<1,opacity:op,polygonOffset:true,polygonOffsetFactor:-2}));sahne.add(m);return m}
  const ilNo=new Map(Y.il.map((a,i)=>[a,i]));const ilOf=h=>h.i<0?null:ilNo.get(H.ilce[h.i][1]);
  const ilSerit=serit(ilOf,()=>C('#fff6dc'),.07,.03,.75);let birimSerit=null,secSerit=null;
  // ---- seçim işareti
  const isik=new T.Mesh(new T.CylinderGeometry(.34,.13,7,20,1,true).translate(0,3.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{r:{value:C('#fff')}},vertexShader:'varying float y;void main(){y=position.y/7.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 r;void main(){gl_FragColor=vec4(mix(vec3(1.),r,.55),pow(1.-y,1.6)*.6);\n#include <colorspace_fragment>\n}'}));isik.visible=false;
  const halka=new T.Mesh(new T.RingGeometry(.3,.4,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthTest:false}));halka.visible=false;halka.renderOrder=5;sahne.add(isik,halka);
  // ---- kumanda
  const ku=new MapControls(kam,tuval);ku.enableDamping=!az;ku.dampingFactor=.09;ku.minDistance=5;ku.maxDistance=330;ku.maxPolarAngle=1.12;ku.minPolarAngle=.12;ku.zoomToCursor=true;ku.zoomSpeed=1.6;ku.screenSpacePanning=false;
  let kirli=true,ucus=null;ku.addEventListener('change',()=>kirli=true);ku.addEventListener('start',()=>ucus=null);
  const uz=()=>kam.position.distanceTo(ku.target);
  const film=/[?&]film/.test(location.search); // çekim kipi: panelsiz tam kadraj
  const bos=()=>{if(film)return[0,0];const w=innerWidth,sol=mobil||w<900?0:320,sag=document.body.classList.contains('kartli')&&w>=900?408:0;return[sol,sag]};
  function boy(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);kam.aspect=w/h;kay();etiket.width=w*D;etiket.height=h*D;kirli=true}
  function kay(){const [a,b]=bos(),w=innerWidth,h=innerHeight,alt=w<900?h*.18:0;kam.setViewOffset(w,h,(b-a)/2,alt,w,h);kam.updateProjectionMatrix();kirli=true}
  const D=Math.min(devicePixelRatio,2);
  function tamUz(){const [a,b]=bos(),g=(innerWidth-a-b)/innerHeight;return sinir(262/(2*Math.tan(kam.fov*Math.PI/360)*g),120,320)}
  function git(x,z,d,{sure=1300,egim}={}){const h=HM.get(kr(...hexBul(x,z))),t1=v3(x,h?h.y*.6:0,z),e=egim??sinir(.5+(60-d)/90,.42,.98),p1=v3(x,t1.y+Math.cos(e)*d,z+Math.sin(e)*d);
    if(az||!sure){ku.target.copy(t1);kam.position.copy(p1);ku.update();kirli=true;return}ucus={t0:performance.now(),sure,a:ku.target.clone(),b:t1,c:kam.position.clone(),d:p1,yay:Math.min(28,ku.target.distanceTo(t1)*.3)}}
  boy();ku.target.set(1,0,4);git(1,4,tamUz(),{sure:0,egim:.5});addEventListener('resize',boy);
  // ---- etiketler
  const ec=etiket.getContext('2d'),vek=v3(0,0,0);let kutular=[],etF=()=>[];
  const izd=(x,y,z)=>{vek.set(x,y,z).project(kam);return vek.z>1?null:[(vek.x+1)/2*innerWidth,(1-vek.y)/2*innerHeight]};
  function etiketle(){const w=innerWidth,h=innerHeight,d=uz();ec.setTransform(D,0,0,D,0,0);ec.clearRect(0,0,w,h);kutular=[];ec.textBaseline='alphabetic';const [sol,sag]=bos();
    const L=etF(d,(x,y,z,pay=30)=>{const a=izd(x,y,z);return a&&a[0]>-pay&&a[0]<w+pay&&a[1]>-pay&&a[1]<h+pay?a:null});let n=0;
    for(const e of L){if(n>(mobil?40:130))break;const [x,y]=e.p;if(w>=900&&(x<sol-6||x>w-sag+6))continue;ec.font=e.f;const g=e.olc?e.olc(ec):ec.measureText(e.t).width+20,b=e.b||26,k=[x-g/2,y-b-(e.yk??12),g,b];
      if(!e.zor&&kutular.some(q=>k[0]<q[0]+q[2]+4&&k[0]+k[2]+4>q[0]&&k[1]<q[1]+q[3]+3&&k[1]+k[3]+3>q[1]))continue;e.ciz(ec,k,x,y);k.e=e;kutular.push(k);n++}}
  // ---- seçme
  let bas=null;tuval.addEventListener('pointerdown',e=>bas=[e.clientX,e.clientY,performance.now()]);
  const isin=new T.Raycaster(),fare=new T.Vector2();
  function hexAl(cx,cy){fare.set(cx/innerWidth*2-1,1-cy/innerHeight*2);isin.setFromCamera(fare,kam);const o=isin.ray.origin,d=isin.ray.direction;for(let y=3.2;y>=0;y-=.05){const t=(y-o.y)/d.y,x=o.x+d.x*t,z=o.z+d.z*t,h=HM.get(kr(...hexBul(x,z)));if(h&&h.y>=y-.05)return h}return null}
  function bul(cx,cy){for(let i=kutular.length-1;i>=0;i--){const k=kutular[i];if(k.e.sec&&cx>=k[0]&&cx<=k[0]+k[2]&&cy>=k[1]&&cy<=k[1]+k[3])return k.e.sec}
    if(uz()<46){let m=18,en=null;for(const y of yer){if(!y.gor)continue;const a=izd(y.x,y.y+.08*uS.value,y.z);if(!a)continue;const d=Math.hypot(a[0]-cx,a[1]-cy);if(d<m){m=d;en=y}}if(en)return{yer:en.i}}
    const h=hexAl(cx,cy);return h&&h.t!==9?{hex:h}:null}
  let secF=()=>{};tuval.addEventListener('pointerup',e=>{if(bas&&Math.hypot(e.clientX-bas[0],e.clientY-bas[1])<6&&performance.now()-bas[2]<500){const s=bul(e.clientX,e.clientY);if(s)secF(s,uz())}bas=null});
  tuval.addEventListener('pointermove',e=>{if(e.buttons)return;const s=bul.son&&performance.now()-bul.son<60?null:(bul.son=performance.now(),bul(e.clientX,e.clientY));if(s!==null)tuval.style.cursor=s&&(s.yer!=null||s.il!=null||s.ilce!=null||s.harika!=null)?'pointer':'grab'});
  // ---- döngü
  const saat=new T.Clock();let son=0,degF=()=>{};
  let fN=0,fT=0,kad=0; // yavaş ekran kartında önce çözünürlük, sonra gölge kısılır
  function kare(t){requestAnimationFrame(kare);if(document.hidden){fN=0;return}ciz();
    if(!fN){fT=t;fN=1}else if(++fN>45){const o=(t-fT)/(fN-1);fN=0;if(o>42&&kad<2){kad++;if(kad===1)R.setPixelRatio(1);else{R.shadowMap.enabled=false;sahne.traverse(m=>{if(m.material)m.material.needsUpdate=true})}boy()}}}
  function ciz(){const t=saat.getElapsedTime();
    if(ucus){const u=Math.min(1,(performance.now()-ucus.t0)/ucus.sure),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;ku.target.lerpVectors(ucus.a,ucus.b,e);kam.position.lerpVectors(ucus.c,ucus.d,e);kam.position.y+=Math.sin(e*Math.PI)*ucus.yay;if(u>=1)ucus=null;kirli=true;ku.update()}else ku.update();
    ku.target.x=sinir(ku.target.x,-122,124);ku.target.z=sinir(ku.target.z,-50,52);
    if(!az){su.material.uniforms.t.value=t;for(const g of gemi){const f=t*.05+g.f;g.m.position.set(g.x+Math.cos(f)*4,.03+.02*Math.sin(t*1.4+g.f),g.z+Math.sin(f)*2);g.m.rotation.y=Math.atan2(-Math.cos(f)*2,-Math.sin(f)*4)}if(halka.visible){const k=1+.18*Math.sin(t*4);halka.scale.setScalar(halka.s*k)}}
    if(kirli){kirli=false;const d=uz();su.material.uniforms.kp.value.copy(kam.position);sahne.fog.near=Math.max(70,d*1.12);sahne.fog.far=d*1.3+230;uS.value=sinir(d/15,.95,4.2)*(d>70?sinir(1-(d-70)/90,.35,1):1);halka.s=sinir(d/16,.8,6);isik.scale.set(sinir(d/18,.7,5),sinir(d/18,.7,4),sinir(d/18,.7,5));halka.scale.setScalar(halka.s);
      if(R.shadowMap.enabled){const a=sinir(d*.62,9,150),s=gunes.shadow.camera;gunes.target.position.copy(ku.target);gunes.position.set(ku.target.x-120,170,ku.target.z-92);if(Math.abs(s.right-a)>a*.05||1){s.left=-a;s.right=a;s.top=a;s.bottom=-a;s.near=20;s.far=460;s.updateProjectionMatrix()}gunes.target.updateMatrixWorld();R.shadowMap.needsUpdate=true}
      kam.updateMatrixWorld();etiketle();degF()}
    R.render(sahne,kam)}
  requestAnimationFrame(kare);
  const gec=new T.Color();
  return{hex,HM,yer,harika,git,gorunsun(y){kam.updateMatrixWorld();const p=izd(y.x,y.y,y.z),[a,b]=bos();if(!p||p[0]<a+70||p[0]>innerWidth-b-70||p[1]<150||p[1]>(innerWidth<900?innerHeight*.4:innerHeight-60))git(y.x,y.z,uz(),{sure:700})},uz,tamUz,kay,ku,C,ilOf,
    set etiketF(f){etF=f;kirli=true},set secF(f){secF=f},set degF(f){degF=f},
    tazele(){kirli=true},ciz,evBoya,
    zeminBoya(f){const s=new Set();for(const l of zemin){const h=l.h,r=h.t===9||h.t===1||h.i<0?null:f(h);gec.copy(h.c);if(r)gec.lerp(r[0],r[1]);l.m.setColorAt(l.i,gec);s.add(l.m);if(h.tp){h.tp.m.setColorAt(h.tp.i,gec);s.add(h.tp.m)}}s.forEach(m=>m.instanceColor.needsUpdate=true);kirli=true},
    birim(f,r,gen=.2){if(birimSerit){sahne.remove(birimSerit);birimSerit.geometry.dispose()}birimSerit=f?serit(h=>h.i<0?null:f(h),r,gen,.05):null;ilSerit.visible=!f||gen<.2;kirli=true},
    secili(y,renk){isik.visible=halka.visible=!!y;if(y){isik.position.set(y.x,y.y,y.z);halka.position.set(y.x,y.y+.06,y.z);isik.material.uniforms.r.value.set(renk)}kirli=true},
    secAlan(f){if(secSerit){sahne.remove(secSerit);secSerit.geometry.dispose()}secSerit=f?serit(h=>h.i>=0&&f(h)?1:null,()=>C('#ffffff'),.17,.075):null;kirli=true},
    gorus(){const L=[];for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){isin.setFromCamera(fare.set(a,b),kam);const o=isin.ray.origin,d=isin.ray.direction,t=d.y<-.02?-o.y/d.y:400;L.push([o.x+d.x*Math.min(t,400),o.z+d.z*Math.min(t,400)])}return L},R,kam,sahne}
}
