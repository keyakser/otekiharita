// Pasta sahnesi (three.js): beş dilim, dört kesik, bıçak. Açılar tepeden başlar, saat yönünde artar.
import*as T from'./three.module.min.js';
const P2=Math.PI*2,H=.46,R=1,kis=(v,a,b)=>Math.max(a,Math.min(b,v));
const yer=(t,r,y)=>new T.Vector3(Math.sin(t)*r,y,-Math.cos(t)*r);
const tuval=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const rs=t=>()=>{t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
export function sahneKur(cv,tel){
 const g=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});g.shadowMap.enabled=true;g.shadowMap.type=T.PCFSoftShadowMap;g.toneMapping=T.ACESFilmicToneMapping;g.toneMappingExposure=1.2;
 const s=new T.Scene,k=new T.PerspectiveCamera(27,1,.1,60);s.background=new T.Color('#8fb8e6');
 {const e=new T.Scene;e.background=new T.Color('#b9c8da');const m=(c,i)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}),b=(x,y,z,w,h,d,q)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),q);o.position.set(x,y,z);e.add(o)};b(-3,5,-2,3,.1,4,m('#ffffff',9));b(4,3,2,.1,3,3,m('#ffe9c8',4));b(0,-3,0,12,.1,12,m('#8fb0d8',.8));s.environment=new T.PMREMGenerator(g).fromScene(e,.04).texture;s.environmentIntensity=.55}
 const gun=new T.DirectionalLight('#fff1dc',2.7);gun.position.set(-2.6,4.6,-1.9);gun.castShadow=true;gun.shadow.mapSize.setScalar(2048);Object.assign(gun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:1,far:12});gun.shadow.bias=-.0006;gun.shadow.normalBias=.012;gun.shadow.radius=5;s.add(gun,new T.HemisphereLight('#eef5ff','#ffc48f',1.25));
 // örtü: mavi beyaz kareli
 const ort=tuval(256,256,(c,w)=>{c.fillStyle='#f7fafe';c.fillRect(0,0,w,w);c.fillStyle='rgba(47,108,184,.5)';c.fillRect(0,0,w/2,w);c.fillRect(0,0,w,w/2);c.globalAlpha=.09;const r=rs(4);for(let i=0;i<w;i+=2){c.fillStyle=r()>.5?'#fff':'#0b2c5c';c.fillRect(i,0,1,w);c.fillRect(0,i,w,1)}});ort.wrapS=ort.wrapT=T.RepeatWrapping;ort.repeat.set(34,34);
 const masa=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({map:ort,roughness:.95,envMapIntensity:.4}));masa.rotation.x=-Math.PI/2;masa.position.y=-.085;masa.receiveShadow=true;s.add(masa);
 const tab=new T.Mesh(new T.LatheGeometry([[0,-.03],[1.16,-.03],[1.26,-.012],[1.46,.035],[1.475,.025],[1.3,-.06],[1.05,-.083],[0,-.083]].map(p=>new T.Vector2(...p)),128),new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.18,clearcoat:.8,side:T.DoubleSide}));tab.castShadow=tab.receiveShadow=true;s.add(tab);
 for(const[r,e]of[[1.41,.011],[1.36,.004]]){const h=new T.Mesh(new T.RingGeometry(r-e,r+e,128),new T.MeshStandardMaterial({color:'#2358a5',roughness:.4}));h.rotation.x=-Math.PI/2;h.position.y=(r-1.26)/.2*.047-.012+.004;h.rotation.x=-Math.PI/2;s.add(h);}
 // gövde
 const krema=new T.MeshPhysicalMaterial({color:'#ffe3b8',roughness:.5,sheen:.4,sheenColor:new T.Color('#fff')}),kr2=krema;
 const ic=tuval(1024,512,(c,w,h)=>{const r=rs(9),y=v=>h-v*h;const kat=(a,b,f)=>{c.fillStyle=f;c.fillRect(0,y(b),w,(b-a)*h)};
  kat(0,1,'#fff0da');for(const[a,b]of[[.03,.29],[.37,.60],[.68,.90]]){const q=c.createLinearGradient(0,y(b),0,y(a));q.addColorStop(0,'#f0ac3d');q.addColorStop(.12,'#ffd36a');q.addColorStop(.9,'#ffc957');q.addColorStop(1,'#dc8b2a');c.fillStyle=q;c.fillRect(0,y(b),w,(b-a)*h);for(let i=0;i<900;i++){c.fillStyle=r()>.45?'rgba(176,112,40,.30)':'rgba(255,244,205,.5)';c.beginPath();c.ellipse(r()*w,y(a+.015+r()*(b-a-.03)),1+r()*4,1+r()*2.6,r()*3,0,7);c.fill()}}
  for(const a of[.29,.60]){kat(a,a+.08,'#fff6e6');c.fillStyle='#b3122f';c.beginPath();c.moveTo(0,y(a+.02));for(let x=0;x<=w;x+=16)c.lineTo(x,y(a+.066+r()*.012));for(let x=w;x>=0;x-=16)c.lineTo(x,y(a+.004+r()*.01));c.fill();for(let i=0;i<26;i++){c.fillStyle=r()>.5?'#8d0a22':'#d5304b';c.beginPath();c.ellipse(r()*w,y(a+.028),7+r()*13,6+r()*5,0,0,7);c.fill()}}
  c.fillStyle='#fff0da';c.fillRect(w*.955,0,w*.045,h)});
 const icM=new T.MeshStandardMaterial({map:ic,roughness:.85,emissive:'#ffffff',emissiveMap:ic,emissiveIntensity:.16,side:T.DoubleSide});
 const pr=[[0,H],[.5,H],[R-.08,H],[R-.045,H-.006],[R-.015,H-.025],[R-.002,H-.06],[R,H-.1],[R,0]].map(p=>new T.Vector2(...p)),prT=pr.slice().reverse(),sek=new T.Shape(pr.slice().concat(new T.Vector2(0,0))),SG=new T.ShapeGeometry(sek),sp=SG.attributes.position,si=[...SG.index.array];
 const D=[0,1,2,3,4].map(()=>{const o=new T.Group,d=new T.Mesh(new T.BufferGeometry,krema),a=new T.Mesh(new T.BufferGeometry,icM),b=new T.Mesh(new T.BufferGeometry,icM);for(const m of[d,a,b]){m.castShadow=m.receiveShadow=true;o.add(m)}s.add(o);return{o,d,a,b,y:0,yv:0}});
 const yuzey=(m,t,yon)=>{const n=sp.count,p=new Float32Array(n*3),nr=new Float32Array(n*3),u=new Float32Array(n*2),S=Math.sin(t),C=Math.cos(t);for(let i=0;i<n;i++){const r=sp.getX(i),y=sp.getY(i);p.set([S*r,y,-C*r],i*3);nr.set([C*yon,0,S*yon],i*3);u.set([r/R,y/H],i*2)}const g=m.geometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('uv',new T.BufferAttribute(u,2));
  if(!g.index){const A=new T.Vector3().fromArray(p,si[0]*3),B=new T.Vector3().fromArray(p,si[1]*3),E=new T.Vector3().fromArray(p,si[2]*3),q=B.sub(A).cross(E.sub(A)),ters=q.x*C*yon+q.z*S*yon<0;g.setIndex(ters?si.map((_,i)=>si[i-i%3+[0,2,1][i%3]]):si)}g.computeBoundingSphere()};
 // süsler
 const gul=(()=>{const N=16,M=48,p=[],x=[];for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){const t=j/N,f=i/M*P2,r=.1*Math.pow(1-t,.72)*(1+.17*Math.cos(8*f+t*7.5))+(j===N?0:.002);p.push(Math.cos(f)*r,t*.125,Math.sin(f)*r)}for(let j=0;j<N;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i,b=a+M+1;x.push(a,b,a+1,b,b+1,a+1)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(x);q.computeVertexNormals();return q})();
 const NG=16,NB=60,NC=420,ornek=(geo,m,n)=>{const o=new T.InstancedMesh(geo,m,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;s.add(o);return o};
 const Gul=ornek(gul,krema,NG),Vis=ornek(new T.SphereGeometry(.074,32,24),new T.MeshPhysicalMaterial({color:'#b00a26',roughness:.22,clearcoat:1,clearcoatRoughness:.08}),NG),Sap=ornek(new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,0],[.012,.07,.004],[.05,.14,.012],[.105,.185,.02]].map(p=>new T.Vector3(...p))),14,.0055,6),new T.MeshStandardMaterial({color:'#5b7a2c',roughness:.7}),NG),Bon=ornek(new T.SphereGeometry(.052,20,14),krema,NB),Cik=ornek(new T.BoxGeometry(.045,.007,.011),new T.MeshStandardMaterial({color:'#5a2a14',roughness:.55}),NC);
 const r1=rs(21),cik=Array.from({length:NC},()=>({t:r1()*P2,r:.02+Math.pow(r1(),.7)*.2,a:r1()*P2,e:(r1()-.5)*.9,y:r1()*.03})),M4=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,SC=new T.Vector3(1,1,1);
 // bıçak
 const bic=new T.Group;{const b=new T.Shape;b.moveTo(.06,.05);b.quadraticCurveTo(.12,-.03,.3,-.035);b.lineTo(1.12,-.035);b.lineTo(1.12,.085);b.lineTo(.2,.085);b.quadraticCurveTo(.09,.085,.06,.05);const m=new T.Mesh(new T.ExtrudeGeometry(b,{depth:.006,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2}),new T.MeshPhysicalMaterial({color:'#dfe6ee',metalness:1,roughness:.2}));m.position.z=-.003;const h=new T.Mesh(new T.CapsuleGeometry(.05,.5,8,20),new T.MeshPhysicalMaterial({color:'#6d3517',roughness:.45,clearcoat:.5}));h.rotation.z=Math.PI/2;h.scale.set(1,1,.62);h.position.set(1.43,.03,0);const y=new T.Mesh(new T.CylinderGeometry(.055,.055,.04,20),new T.MeshPhysicalMaterial({color:'#d9b35a',metalness:1,roughness:.3}));y.rotation.z=Math.PI/2;y.scale.set(1,1,.66);y.position.set(1.14,.025,0);bic.add(m,h,y);bic.traverse(o=>{o.castShadow=true});s.add(bic)}
 const merkez=[0,0,0,0,0].map(()=>new T.Vector3);
 let W=0,Y=0,kay=[0,0],ac=0;
 const S={merkez,H,
  /** K: 6 açı (0 … 2π), ac: dilimlerin açılması 0-1, ust: öne çıkan dilim */
  dilim(K,a,ust=-1){ac=a;for(let i=0;i<5;i++){const A=K[i],B=K[i+1],n=Math.max(2,Math.ceil((B-A)/P2*120)),d=D[i];d.d.geometry.dispose();d.d.geometry=new T.LatheGeometry(prT,n,Math.PI-B,B-A);yuzey(d.a,A,-1);yuzey(d.b,B,1);const m=(A+B)/2,u=.012+a*.13;d.y+=((i===ust?.09:0)-d.y)*.25;merkez[i].copy(yer(m,u,d.y));d.o.position.copy(merkez[i])}
   const bul=t=>{for(let i=0;i<5;i++)if(t<=K[i+1])return i;return 4},ko=(t,p)=>{const i=bul(t),a=K[i],b=K[i+1],q=Math.min(p,(b-a)/2);return[kis(t,a+q,b-q),i,kis((b-a)/(p*2),.35,1)]};
   for(let i=0;i<NG;i++){const[t,d,o]=ko((i+.5)/NG*P2,.125);V.copy(yer(t,.81,H-.004)).add(merkez[d]);E.set(0,-t,0);Q.setFromEuler(E);SC.setScalar(o);Gul.setMatrixAt(i,M4.compose(V,Q,SC));V.y+=.135*o;Vis.setMatrixAt(i,M4.compose(V,Q,SC));V.y+=.062*o;E.set(0,i*2.4,0);Q.setFromEuler(E);Sap.setMatrixAt(i,M4.compose(V,Q,SC))}
   for(let i=0;i<NB;i++){const[t,d]=ko((i+.5)/NB*P2,.045);V.copy(yer(t,1.012,.022)).add(merkez[d]);E.set(0,-t,0);Q.setFromEuler(E);SC.set(1,.92,1);Bon.setMatrixAt(i,M4.compose(V,Q,SC))}
   cik.forEach((c,i)=>{const d=bul(c.t);V.copy(yer(c.t,c.r,H+.006+c.y)).add(merkez[d]);E.set(c.e,c.a,c.e*.5);Q.setFromEuler(E);SC.set(1,1,1);Cik.setMatrixAt(i,M4.compose(V,Q,SC))});
   for(const o of[Gul,Vis,Sap,Bon,Cik])o.instanceMatrix.needsUpdate=true},
  bicak(t,y,gor=true){bic.visible=gor;bic.rotation.set(0,Math.PI/2-t,0);bic.position.y=y},
  boy(w,h,d,ka){W=w;Y=h;kay=ka;g.setPixelRatio(d);g.setSize(w,h,false);k.aspect=w/h;const cap=Math.min((w-ka[2])/3.18,(h-ka[3])/2.62),e=1.02,m=h/(2*Math.tan(k.fov*Math.PI/360)*cap);k.position.set(0,Math.sin(e)*m,Math.cos(e)*m);k.lookAt(0,.12,0);k.setViewOffset(w,h,-ka[0],-ka[1],w,h);k.updateProjectionMatrix();k.updateMatrixWorld()},
  iz(t,r,y,i=-1){const v=yer(t,r,y);if(i>=0)v.add(merkez[i]);v.project(k);return[(v.x*.5+.5)*W,(.5-v.y*.5)*Y]},
  aci(x,y){const v=new T.Vector3(x/W*2-1,1-y/Y*2,.5).unproject(k).sub(k.position),u=(H-k.position.y)/v.y,a=k.position.x+v.x*u,b=k.position.z+v.z*u;return[(Math.atan2(a,-b)+P2)%P2,Math.hypot(a,b)]},
  ciz(){g.render(s,k)}};
 return S}
