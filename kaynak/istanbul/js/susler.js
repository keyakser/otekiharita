/* Denize kazınmış adlar, gemi ve deniz yılanı, dağ işaretleri, doku üretimi. Bütün çizimler bu dosyadaki kodla yapılır. */
'use strict';
const Susler=(()=>{
let S,sc,U,L=[],dagM=null,dilS='tr',ps=0,mob=0,mzl,kamD=60,kirlet=()=>{};
const AD={
 kara:{tr:'Karadeniz',en:'Black Sea',ku:'Deryaya Reş',eski:'Pontos Euksinos'},
 marmara:{tr:'Marmara Denizi',en:'Sea of Marmara',ku:'Deryaya Marmarayê',eski:'Propontis'},
 bogaz:{tr:'Boğaziçi',en:'Bosphorus',ku:'Bosfor',eski:'Bosporos'},
 halic:{tr:'Haliç',en:'Golden Horn',ku:'Kendava Zêrîn',eski:'Keras'}};
const GOL=[['Terkos',28.57,41.325],['Büyükçekmece',28.56,41.06],['Küçükçekmece',28.76,41.02],['Ömerli',29.37,41.04]];

/* döşenebilir gürültü: R bulut, G küme (ağaç tacı), B ince tane, A ikinci bulut */
function gurultu(N=256){const px=new Uint8Array(N*N*4);let t=7;const r=()=>{t=(t*16807)%2147483647;return t/2147483647};
 const deger=P=>{const g=new Float32Array(P*P).map(r);return(x,y)=>{const fx=x*P,fy=y*P,i=fx|0,j=fy|0;let u=fx-i,v=fy-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i%P,b=(i+1)%P,c=(j%P)*P,d=((j+1)%P)*P;return(g[c+a]*(1-u)+g[c+b]*u)*(1-v)+(g[d+a]*(1-u)+g[d+b]*u)*v}};
 const bulut=Ps=>{const F=Ps.map(deger),o=new Float32Array(N*N);let a=9,b=-9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,w=1;for(const f of F){s+=f(x/N,y/N)*w;w*=.55}o[y*N+x]=s;a=Math.min(a,s);b=Math.max(b,s)}return o.map(v=>(v-a)/(b-a))};
 const A=bulut([4,8,16,32,64]),B=bulut([5,10,20,40]),C=16,kx=new Float32Array(C*C).map(r),ky=new Float32Array(C*C).map(r),kr=new Float32Array(C*C).map(r),tane=deger(128);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*C,fy=y/N*C,i=fx|0,j=fy|0;let en=0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const k=((j+q+C)%C)*C+(i+p+C)%C,dx=i+p+kx[k]-fx,dy=j+q+ky[k]-fy,h=1-(dx*dx+dy*dy)/(.45+.5*kr[k]);if(h>en)en=h}
  const o=(y*N+x)*4;px[o]=A[y*N+x]*255;px[o+1]=Math.sqrt(en)*255;px[o+2]=(tane(x/N,y/N)*.6+r()*.4)*255;px[o+3]=B[y*N+x]*255}
 const T=new THREE.DataTexture(px,N,N,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=4;T.needsUpdate=true;return T}

/* tuval kodu: kırmızı = mürekkep, yeşil = dolgu */
const vsY='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fsY=`precision highp float;varying vec2 u;uniform sampler2D m;uniform float o,ps,koyu;uniform vec2 k;
 void main(){vec2 t=texture2D(m,u).rg;if(ps>.5){float a=max(t.r,t.g*.6);gl_FragColor=vec4(mix(vec3(.90,.83,.66),vec3(.27,.17,.10),t.r),a*o*.86);}
 else{float g=texture2D(m,u+k).r,q=texture2D(m,u-k).r,ic=t.r*(1.-g),dis=q*(1.-t.r);vec3 c=mix(vec3(.72,.87,.90),vec3(.02,.07,.13),ic*.8);c=mix(c,vec3(.02,.06,.11),dis*.9);if(koyu>.5){c=mix(vec3(.02,.13,.20),vec3(.80,.97,.95),dis);gl_FragColor=vec4(c,max(t.r*.80,dis*.55)*o);return;}gl_FragColor=vec4(c,max(t.r*.62,dis*.35)*o);}}`;
const mat=(tx,k)=>new THREE.ShaderMaterial({vertexShader:vsY,fragmentShader:fsY,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{m:{value:tx},o:{value:1},ps:U.ps,koyu:{value:0},k:{value:new THREE.Vector2(...k)}}});
const doku=c=>{const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;return t};

/* harf harf yazı: P eğri noktaları (doğu, kuzey), boy = harf yüksekliği (km), doluluk = eğrinin kullanılacak payı */
function yazi(metin,P,boy,o={}){const px=o.px||(mob?90:150),yt=o.italik?`italic 400 ${px}px Almendra, 'Alegreya SC', serif`:`700 ${px}px Almendra, 'Alegreya SC', serif`;
 const c=document.createElement('canvas'),x=c.getContext('2d');x.font=yt;const H=[...metin],pay=px*.22,g=H.map(h=>x.measureText(h).width);const top=g.reduce((a,b)=>a+b,0);
 c.width=Math.ceil(top+pay*2*H.length);c.height=Math.ceil(px*1.55);x.font=yt;x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#f00';x.textBaseline='alphabetic';const yer=[];let X=0;H.forEach((h,i)=>{x.fillText(h,X+pay,px*1.08);yer.push(X);X+=g[i]+pay*2});
 const eg=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],0,-p[1]))),uz=eg.getLength(),ol=boy/px;const kull=uz*(o.dolu||.92);let ar=H.length>1?(kull-top*ol)/(H.length-1):0;let olc=ol;if(ar<0){olc=ol*kull/top;ar=0}ar=Math.min(ar,boy*(o.enAra||9));
 let s=(uz-(top*olc+ar*(H.length-1)))/2;const v=[],uv=[];
 H.forEach((h,i)=>{const w=g[i]*olc,m=s+w/2;s+=w+ar;if(h===' ')return;const t=Math.max(0,Math.min(1,m/uz)),p=eg.getPointAt(t),d=eg.getTangentAt(t),nx=-d.z,nz=d.x; // yazının altı: teğetin sağı
  const a=-(w/2+pay*olc),b=-a,ust=-px*.70*olc-(o.kay||0),alt=ust+c.height*olc,q=(e,f)=>[p.x+d.x*e+nx*f,o.y||.05,p.z+d.z*e+nz*f],u0=yer[i]/c.width,u1=(yer[i]+g[i]+pay*2)/c.width;
  v.push(...q(a,ust),...q(a,alt),...q(b,ust),...q(b,ust),...q(a,alt),...q(b,alt));uv.push(u0,1,u0,0,u1,1,u1,1,u0,0,u1,0)});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const ms=new THREE.Mesh(G,mat(doku(c),[px*.018/c.width,-px*.018/c.height]));ms.renderOrder=3;ms.material.uniforms.koyu.value=o.b?1:0;ms.frustumCulled=false;ms.userData={a:o.a||0,b:o.b||999,eski:o.eski,tur:'yazi'};sc.add(ms);L.push(ms);return ms}

/* gölde en geniş yatay-eğik yeri bul */
function golYer(lon,lat,oran){const[gx,gy]=S.xy(lon,lat);let en=null;for(let r=0;r<150;r++){const x=gx+((r*7)%15-7)*.5,y=gy+((r/15|0)-5)*.8;const m=S.uzak(x,y);if(m<.2)continue;for(let a=-6;a<=6;a++){const t=a*.2,cx=Math.cos(t),sy=Math.sin(t);let l=0;for(const yon of[1,-1]){let q=0;while(q<6&&S.uzak(x+cx*q*yon,y+sy*q*yon)>.17+q*.012)q+=.15;l+=q;if(yon>0)l=q;else l=2*Math.min(l-q,q)}
  const h=Math.min(l*.94/oran,m*1.3,1.3),p=h*(1-.12*Math.abs(t));if(!en||p>en.p)en={p,h,x,y,cx,sy,l}}}return en}

/* boğaz ekseni: her noktayı iki kıyının ortasına çek, sonra yumuşat */
function ortala(P){let Q=P.map(p=>[...p]);for(let n=0;n<2;n++){Q=Q.map((p,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;let en=0,m=-1;for(let q=-1.5;q<=1.5;q+=.1){const u=S.uzak(p[0]+nx*q,p[1]+ny*q)-Math.abs(q)*.05;if(u>m){m=u;en=q}}if(m<=0)return p;const git=y=>{let q=0;while(q<2.4&&S.uzak(p[0]+nx*(en+q*y),p[1]+ny*(en+q*y))>.02)q+=.08;return en+q*y},o=(git(1)+git(-1))/2;return[p[0]+nx*o,p[1]+ny*o]});
 Q=Q.map((p,i)=>!i||i===Q.length-1?p:[(Q[i-1][0]+2*p[0]+Q[i+1][0])/4,(Q[i-1][1]+2*p[1]+Q[i+1][1])/4])}return Q}
function adlar(){L.filter(m=>m.userData.tur==='yazi').forEach(m=>{sc.remove(m);m.geometry.dispose();m.material.uniforms.m.value.dispose();m.material.dispose()});L=L.filter(m=>m.userData.tur!=='yazi');
 const y=(k)=>AD[k][dilS]||AD[k].tr;const K=S.egri;if(!K.tamam){K.tamam=1;K.bogaz=ortala(K.bogaz)}
 yazi(y('kara'),K.kara,4.3,{a:15,px:mob?100:180});yazi(AD.kara.eski,K.kara,1.7,{a:15,kay:-3.1,eski:1,italik:1,dolu:.5,enAra:.5});
 yazi(y('marmara'),K.marmara,3.5,{a:15,px:mob?90:160});yazi(AD.marmara.eski,K.marmara,1.6,{a:15,kay:-2.7,eski:1,italik:1,dolu:.4,enAra:.5});
 yazi(y('bogaz'),K.bogaz,.92,{b:46,px:mob?70:110});yazi(AD.bogaz.eski,K.bogazAlt,.50,{b:28,eski:1,italik:1,px:80,dolu:.86,enAra:.7});
 yazi(y('halic'),K.halic,.36,{b:30,px:mob?60:90,enAra:1,dolu:.9,y:.11});yazi(AD.halic.eski,K.keras,.36,{b:18,eski:1,italik:1,px:70,enAra:.3,dolu:.8});
 const x=document.createElement('canvas').getContext('2d');x.font="700 100px Almendra, 'Alegreya SC', serif";
 for(const[a,lon,lat]of GOL){const or=x.measureText(a).width/100*1.08,e=golYer(lon,lat,or);if(!e)continue;const r=e.h*or/2;yazi(a,[[e.x-e.cx*r,e.y-e.sy*r],[e.x,e.y],[e.x+e.cx*r,e.y+e.sy*r]],e.h,{b:Math.max(16,e.h*62),y:Math.max(...[-.8,-.4,0,.4,.8].map(q=>S.zemin(e.x+e.cx*r*q,e.y+e.sy*r*q)))+.03,px:mob?60:90,dolu:.98})}
 guncelle(kamD);kirlet()}

/* ---- mürekkep çizimleri ---- */
function tuval(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap=x.lineJoin='round';f(x);return c}
const dolgu='#0f0',murek='#f00';
function yol(x,d,k=3,ic=dolgu){const p=new Path2D(d);if(ic){x.fillStyle=ic;x.fill(p)}if(k){x.strokeStyle=murek;x.lineWidth=k*1.45;x.stroke(p)}}
function dalga(x,X,Y,n,g=26){let d=`M${X} ${Y}`;for(let i=0;i<n;i++)d+=`q${g/4} ${-g*.32} ${g/2} 0t${g/2} 0`;yol(x,d,2.6,null)}
function gemi(){return tuval(512,512,x=>{
 // direkler ve ipler
 yol(x,'M196 372V104M318 366V70M410 356V150M92 330 60 262M92 330 196 118M318 82 430 330M410 160 452 326M196 112 318 210M60 262 196 210',3,null);
 // yelkenler: rüzgâr soldan dolduruyor
 yol(x,'M142 134Q196 122 250 134 286 176 262 226 200 206 138 226 168 178 142 134Z',4.5);yol(x,'M134 240Q198 222 268 240 304 292 276 340 204 320 128 340 164 290 134 240Z',4.5);
 yol(x,'M262 100Q318 88 374 100 408 140 386 184 322 168 258 184 288 140 262 100Z',4.5);yol(x,'M254 198Q320 180 392 198 430 254 400 312 324 292 246 312 284 254 254 198Z',4.5);
 yol(x,'M410 160Q470 226 466 306L412 318Q430 240 410 160Z',4.5);
 // yelken dikişleri
 yol(x,'M172 132Q200 176 170 222M218 130Q246 176 226 218M170 238Q204 288 166 334M226 236Q262 288 238 330M292 98Q318 138 290 178M344 98Q374 138 352 178M290 192Q326 250 288 306M346 192Q386 250 358 304',1.8,null);
 // sancaklar
 yol(x,'M196 104q-26 -16 -44 -4q-14 8 -30 0q12 14 30 14q22 0 44 6Z',3,murek);yol(x,'M318 70q-28 -18 -48 -4q-16 8 -32 0q12 16 32 16q24 0 48 6Z',3,murek);
 // gövde
 yol(x,'M74 332Q90 356 128 362L388 362Q420 350 428 322L470 316Q472 372 438 420 420 440 388 442L160 442Q104 430 74 332Z',5.5);
 yol(x,'M84 356Q104 382 140 386L446 384M98 384Q118 408 150 410L444 406',2.6,null);for(let i=0;i<6;i++)yol(x,`M${176+i*42} 393h12v11h-12Z`,2,murek);
 for(let i=0;i<13;i++)yol(x,`M${326+i*9} ${414}l-12 24`,1.7,null);yol(x,'M428 322V304H470V316M442 304V318M456 304V317',2.6,null);
 dalga(x,40,452,16,27);dalga(x,84,474,11,27);dalga(x,176,494,6,27);})}
function yilan(){return tuval(1024,440,x=>{
 // gövde halkaları (arkadan öne)
 const kemer=(a,b,t,k)=>{const o=(a+b)/2;yol(x,`M${a} 338C${a+4} ${t+20} ${o-34} ${t} ${o} ${t}S${b-4} ${t+20} ${b} 338L${b-k} 338C${b-k-4} ${t+k+24} ${o+24} ${t+k} ${o} ${t+k}S${a+k+4} ${t+k+24} ${a+k} 338Z`,5);
  for(let i=1;i<13;i++){const q=Math.PI*(i/13),r=(b-a)/2,X=o-Math.cos(q)*r*.97,Y=338-Math.sin(q)**.8*(338-t);yol(x,`M${X} ${Y+3}q${(o-X)*.10+4} ${k*.32} ${(o-X)*.2} ${k*.62}`,2,null);yol(x,`M${X-6} ${Y}q${(X-o)*.06} -22 ${(X-o)*.05+9} -20q2 10 5 19`,2.6)}};
 // kuyruk
 yol(x,'M878 338C884 262 912 214 950 176C936 160 934 138 946 112C958 134 970 140 996 138C988 164 976 180 960 190C930 232 918 280 916 338Z',5);yol(x,'M950 124Q952 156 954 178M984 146Q968 158 956 180M896 300l18 6M904 268l18 8M920 236l16 9',2.2,null);
 kemer(664,850,216,40);kemer(430,640,176,50);
 // boyun ve baş
 yol(x,'M236 338C250 262 300 236 290 178C284 142 248 132 214 146C188 158 150 160 112 158C96 158 88 146 98 136C122 124 146 112 164 92C186 64 240 56 282 74C346 102 372 164 352 232C340 274 332 300 334 338Z',5.5);
 yol(x,'M98 138Q150 146 206 128M104 158q16 -8 26 -2q14 -8 26 0q12 -8 24 -4',3,null); // ağız ve dişler
 yol(x,'M188 92q14 -10 26 2q-12 10 -26 -2Z',3.2,murek);yol(x,'M176 78Q200 62 226 76',4,null);yol(x,'M118 128q6 -6 11 -2',3,null);
 yol(x,'M96 148C66 146 58 164 34 156M66 151C54 146 44 138 30 140',3.2,null); // dil
 yol(x,'M236 66Q232 28 204 12Q246 16 262 52Q268 24 250 2Q290 22 292 70Q316 50 310 28Q342 62 326 96Q352 92 356 76Q370 116 350 138Q372 144 380 134Q384 172 358 186L300 96Z',4.2);yol(x,'M246 24Q264 48 266 70M276 28Q288 54 292 84M322 58Q316 82 312 96M352 106Q342 122 334 128',2.2,null);
 for(let i=0;i<9;i++)yol(x,`M${300-i*5.5+Math.max(0,3-i)*3} ${186+i*17}q20 10 ${40+i*3} -2`,2.1,null);
 for(let i=0;i<7;i++)yol(x,`M${322-i*.5} ${212+i*18}q8 7 15 -1`,1.8,null);
 dalga(x,196,346,6,30);dalga(x,404,346,9,30);dalga(x,640,346,8,30);dalga(x,856,346,4,30);dalga(x,250,372,5,30);dalga(x,470,374,7,30);dalga(x,720,372,6,30);dalga(x,540,398,4,30)})}
function suslemeler(){const koy=(c,x,y,w)=>{const h=w*c.height/c.width,g=new THREE.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat(doku(c),[0,0]));m.position.set(x,.05,-y);m.renderOrder=2;m.userData={a:0,b:999,eski:1,tur:'cizim'};sc.add(m);L.push(m)};
 const g=gemi(),e=S.egri;koy(g,...e.gemi);koy(g,...e.gemi2);koy(g,...e.gemi3);koy(yilan(),...e.yilan)}

/* gerçek doruklarda elle çizilmiş tepeler: bir yüzü kâğıt, bir yüzü mürekkep */
function daglar(D_){const g=new THREE.InstancedBufferGeometry(),v=[],tepe=(X,Z,r,h,n,t0)=>{const R=[];for(let i=0;i<n;i++){const a=t0+i/n*6.2832,q=r*(.82+.3*Math.abs(Math.sin(i*2.7+t0*3)));R.push([X+Math.cos(a)*q,0,Z+Math.sin(a)*q*.8])}for(let i=0;i<n;i++){const a=R[i],b=R[(i+1)%n];v.push(X+r*.06,h,Z,...b,...a)}};
 tepe(-.52,.10,.48,.58,6,.4);tepe(.55,.16,.42,.46,6,1.1);tepe(0,0,.72,1,7,.2);
 const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute(v,3));p.computeVertexNormals();g.setAttribute('position',p.attributes.position);g.setAttribute('normal',p.attributes.normal);
 const ip=new Float32Array(D_.length*4),b=new Float32Array(D_.length*2);D_.forEach((d,i)=>{ip.set([d.x,d.y,-d.k,i],i*4);b.set([d.r,d.h],i*2)});g.setAttribute('ip',new THREE.InstancedBufferAttribute(ip,4));g.setAttribute('bo',new THREE.InstancedBufferAttribute(b,2));g.instanceCount=D_.length;
 const vs=`attribute vec4 ip;attribute vec2 bo;uniform float hat,gz;varying vec3 vN,vP;varying float vH;void main(){vec3 p=position;p.x+=p.y*(fract(ip.w*.618)-.5)*.45;p.xz*=1.+.25*(fract(ip.w*.377)-.5);vN=normal;vP=p;p.xz*=bo.x*gz;p.y*=bo.y*gz;p.xz+=normalize(p.xz+.0001)*hat*bo.x*gz;p.y+=hat*bo.x*gz*1.1;vH=bo.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p+ip.xyz,1.);}`;
 const fs=`precision highp float;varying vec3 vN,vP;varying float vH;uniform float hat;void main(){if(hat>0.){gl_FragColor=vec4(.25,.16,.09,1.);return;}
  vec3 k=mix(vec3(.86,.80,.60),vec3(.90,.83,.68),smoothstep(.5,1.6,vH));k=mix(k,vec3(.70,.70,.46),(1.-smoothstep(0.,.75,vP.y))*.45);float g=smoothstep(-.02,.10,vN.x);
  float t=smoothstep(.35,.6,abs(fract((vP.x*1.1+vP.y*.55+vP.z*.4)*9.)-.5)*2.);vec3 c=mix(k,mix(vec3(.52,.40,.26),vec3(.30,.20,.12),t),g);gl_FragColor=vec4(c,1.);}`;
 const gz={value:1};dagM=[[0,THREE.FrontSide],[.06,THREE.BackSide]].map(([h,s],i)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:s,uniforms:{hat:{value:h},gz}}));m.frustumCulled=false;m.visible=false;sc.add(m);return m});dagM.gz=gz}

const yum=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function guncelle(d,arazi=1){kamD=d;for(const m of L){const u=m.userData;const o=(u.a?yum(u.a*.65,u.a,d):1)*(u.b<999?1-yum(u.b*.78,u.b,d):1);m.material.uniforms.o.value=o;m.visible=o>.01&&(!u.eski||!!ps)}
 if(dagM){dagM.forEach(m=>m.visible=!!(ps&&arazi));dagM.gz.value=.55+.45*yum(5,16,d)+yum(12,80,d)*.9;dagM[1].material.uniforms.hat.value=Math.min(.06,.0019*d)}}
return{gurultu,
 kur(o){S=o;sc=o.sc;U=o.U;mob=o.mobil;kirlet=o.kirlet;suslemeler();daglar(o.doruk);const f=()=>adlar();
  Promise.all(['700 100px Almendra','italic 400 60px Almendra'].map(t=>document.fonts.load(t,'Karadeniz ğışçöüÊêŞ').catch(()=>0))).then(f,f)},
 dil(d){if(d===dilS)return;dilS=d;if(S)adlar()},parsomen(v){ps=v?1:0;guncelle(kamD)},guncelle,adlar};
})();
