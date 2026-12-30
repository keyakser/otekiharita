// Taneler: her biri bir küre gibi düşer, seker, evine (yetiştiği ile) hoplar, orada ötekilerin üstüne yığılır. Konum tabanlı çözüm, 3B ızgara.
// Birim: Türkiye'nin eni 10. y yukarı, haritanın yüzü y=0.
export const COK=11000,RB=.074; // en büyük yarıçap
export const YOK=0,EVDE=1,YOLDA=2,SERBEST=3; // tane hâli; uyuyan taneler EVDE ve uyku=1
export function dunyaKur({il,en,boy,x0,z0,h,evler}){ // il: ızgarada il no (0 deniz), evler: il -> {x,z,noktalar}
 const F=()=>new Float32Array(COK),x=F(),y=F(),z=F(),ox=F(),oy=F(),oz=F(),vx=F(),vy=F(),vz=F(),r=F(),hx=F(),hz=F(),sx=F(),sz=F(),q=new Float32Array(COK*4),ev=new Uint8Array(COK),hal=new Uint8Array(COK),uyku=new Uint8Array(COK),dur=new Uint16Array(COK),sek=new Uint8Array(COK),yas=F(),tem=new Uint8Array(COK);
 const HU=RB*2,GX=Math.ceil(12.4/HU),GZ=Math.ceil(7/HU),GY=26,bas=new Int32Array(GX*GZ*GY+1),sira=new Int32Array(COK),huc=new Int32Array(COK),X0=-6.2,Z0=-3.5;
 const D={n:0,x,y,z,r,q,ev,hal,uyku,uyanik:0,egX:0,egZ:0,serbest:false,dusen:0};
 const ilNe=(a,b)=>{const i=(a-x0)/h|0,j=(b-z0)/h|0;return a<x0||b<z0||i>=en||j>=boy?0:il[j*en+i]};D.ilNe=ilNe;
 const rs=Math.random;
 D.hedef=(i)=>{const e=evler[ev[i]];const p=e.nokta,k=(rs()*rs()*(p.length/2)|0)*2;hx[i]=p[k];hz[i]=p[k+1]}; // noktalar merkeze yakından uzağa sıralı
 D.ekle=(e,yr)=>{const i=D.n++;ev[i]=e;r[i]=yr;hal[i]=YOK;uyku[i]=1;const a=rs()*6.28,b=Math.acos(2*rs()-1)/2;q[i*4]=Math.sin(b)*Math.cos(a);q[i*4+1]=Math.sin(b)*Math.sin(a);q[i*4+2]=0;q[i*4+3]=Math.cos(b);D.hedef(i);return i};
 D.birak=(i,a,b,c,u,v,w)=>{x[i]=a;y[i]=b;z[i]=c;vx[i]=u;vy[i]=v;vz[i]=w;hal[i]=YOLDA;uyku[i]=0;sek[i]=0;dur[i]=0;yas[i]=0};
 D.yerlestir=i=>{x[i]=hx[i];z[i]=hz[i];y[i]=.2+rs()*1.1;vx[i]=vy[i]=vz[i]=0;hal[i]=EVDE;uyku[i]=0;dur[i]=0;yas[i]=0;sx[i]=x[i];sz[i]=z[i]};
 D.eve=i=>{D.hedef(i);if(hal[i]===YOK){D.yerlestir(i);y[i]=1.3+rs()*1.2}else{hal[i]=YOLDA;uyku[i]=0;sek[i]=1;vy[i]=Math.max(vy[i],1+rs());yas[i]=0}};
 D.hopla=(a,b)=>{for(let i=a;i<b;i++)if(hal[i]===EVDE){uyku[i]=0;dur[i]=0;yas[i]=0;vy[i]=1.6+rs()*1.6}};
 D.sil=(a,b)=>{const k=b-a;for(const A of[sx,sz,x,y,z,ox,oy,oz,vx,vy,vz,r,hx,hz,ev,hal,uyku,dur,sek,yas,tem])A.copyWithin(a,b,D.n);q.copyWithin(a*4,b*4,D.n*4);D.n-=k;for(let i=0;i<D.n;i++)if(hal[i]===EVDE)uyku[i]=0};
 D.uyandir=()=>{for(let i=0;i<D.n;i++)if(hal[i]!==YOK){uyku[i]=0;dur[i]=0}};
 const G=13;let n2=0;
 D.adim=dt=>{const n=D.n,gx=G*Math.sin(D.egZ)*Math.cos(D.egX),gz=G*Math.sin(D.egX)*Math.cos(D.egZ),gy=-G*Math.cos(D.egX)*Math.cos(D.egZ),serb=D.serbest,egik=Math.abs(D.egX)+Math.abs(D.egZ)>.05;let uy=0;
  for(let i=0;i<n;i++){if(hal[i]===YOK||uyku[i])continue;uy++;ox[i]=x[i];oy[i]=y[i];oz[i]=z[i];yas[i]+=dt;tem[i]=0;
   if(serb&&hal[i]===EVDE)hal[i]=SERBEST;
   const yol=hal[i]===YOLDA;vx[i]+=(yol?0:gx)*dt;vy[i]+=gy*dt;vz[i]+=(yol?0:gz)*dt;
   if(hal[i]===EVDE&&!egik){const e=evler[ev[i]];vx[i]+=(e.x-x[i])*2.2*dt;vz[i]+=(e.z-z[i])*2.2*dt}
   x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;z[i]+=vz[i]*dt}
  D.uyanik=uy;if(!uy)return;
  // ızgara
  bas.fill(0);for(let i=0;i<n;i++){if(hal[i]===YOK||hal[i]===YOLDA){huc[i]=-1;continue}let a=(x[i]-X0)/HU|0,b=(z[i]-Z0)/HU|0,c=(y[i]+.4)/HU|0;a=a<0?0:a>=GX?GX-1:a;b=b<0?0:b>=GZ?GZ-1:b;c=c<0?0:c>=GY?GY-1:c;const k=(b*GX+a)*GY+c;huc[i]=k;bas[k+1]++}
  for(let k=1;k<bas.length;k++)bas[k]+=bas[k-1];for(let i=n-1;i>=0;i--)if(huc[i]>=0){const k=huc[i];sira[--bas[k+1]]=i}n2=0;for(let i=0;i<n;i++)if(huc[i]>=0)n2++;
  // bas[k+1] artık hücrenin başı; sonu bir sonraki hücrenin başı
  for(let tur=0;tur<2;tur++){
   for(let i=0;i<n;i++){const k=huc[i];if(k<0||uyku[i])continue;const c=k%GY,ab=(k-c)/GY,a=ab%GX,b=(ab-a)/GX;
    for(let bb=b>0?b-1:0;bb<=b+1&&bb<GZ;bb++)for(let aa=a>0?a-1:0;aa<=a+1&&aa<GX;aa++){const k0=(bb*GX+aa)*GY,s=bas[k0+(c>0?c-1:0)+1],kk=k0+(c<GY-1?c+1:c)+1,e=kk+1<bas.length?bas[kk+1]:n2;
     for(let m=s;m<e;m++){const j=sira[m];if(j===i||(!uyku[j]&&j<i))continue;const dx=x[i]-x[j],dy=y[i]-y[j],dz=z[i]-z[j],R=(r[i]+r[j])*.96,d2=dx*dx+dy*dy+dz*dz;if(d2>=R*R)continue;
      const d=Math.sqrt(d2)||1e-4;let p=(R-d)/d;if(p>1)p=1;tem[i]=1;
      const uj=uyku[j];if(uj){const hiz=vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i];if(hiz>1.6&&yas[i]<3){uyku[j]=0;dur[j]=8;ox[j]=x[j];oy[j]=y[j];oz[j]=z[j]}}
      const wi=uj?.92:.5,wj=uj?0:.5;let nx=dx*p,ny=dy*p,nz=dz*p;x[i]+=nx*wi;y[i]+=ny*wi;z[i]+=nz*wi;x[j]-=nx*wj;y[j]-=ny*wj;z[j]-=nz*wj;if(!uj)tem[j]=1;
      // sürtünme: temas eden ikilinin teğet kaymasını azalt
      if(tur){let tx=(x[i]-ox[i])-(uj?0:x[j]-ox[j]),ty=(y[i]-oy[i])-(uj?0:y[j]-oy[j]),tz=(z[i]-oz[i])-(uj?0:z[j]-oz[j]);const o=(tx*dx+ty*dy+tz*dz)/(d*d);tx-=o*dx;ty-=o*dy;tz-=o*dz;const f=serb?.12:.42;x[i]-=tx*f*wi;y[i]-=ty*f*wi;z[i]-=tz*f*wi;x[j]+=tx*f*wj;y[j]+=ty*f*wj;z[j]+=tz*f*wj}}}}
   // yer ve il sınırı
   for(let i=0;i<n;i++){if(uyku[i]||hal[i]===YOK||hal[i]===YOLDA)continue;const kara=ilNe(x[i],z[i]);
    if(hal[i]===EVDE&&kara!==ev[i]){const e=evler[ev[i]];if(ilNe(ox[i],z[i])===ev[i])x[i]=ox[i];else if(ilNe(x[i],oz[i])===ev[i])z[i]=oz[i];else if(ilNe(ox[i],oz[i])===ev[i]){x[i]=ox[i];z[i]=oz[i]}else{x[i]+=(hx[i]-x[i])*.1;z[i]+=(hz[i]-z[i])*.1}}
    if(y[i]<r[i]&&(hal[i]===EVDE||(kara&&y[i]>-.12))){y[i]=r[i];tem[i]=1;const f=serb?.02:.3;x[i]-=(x[i]-ox[i])*f;z[i]-=(z[i]-oz[i])*f}}}
  const id=1/dt;
  for(let i=0;i<n;i++){if(uyku[i]||hal[i]===YOK)continue;if(hal[i]===EVDE){if(ilNe(x[i],z[i])===ev[i]){sx[i]=x[i];sz[i]=z[i]}else{x[i]=ox[i]=sx[i];z[i]=oz[i]=sz[i]}}let a=x[i]-ox[i],b=y[i]-oy[i],c=z[i]-oz[i];
   if(hal[i]===YOLDA){if(y[i]<r[i]&&vy[i]<0){y[i]=r[i];const dx=hx[i]-x[i],dz=hz[i]-z[i],d=Math.hypot(dx,dz);
      if(!sek[i]){sek[i]=1;vy[i]=-vy[i]*(.3+.2*rs());vx[i]=vx[i]*.4+(rs()-.5)*1.1;vz[i]=vz[i]*.4+(rs()-.5)*1.1}
      else{const l=Math.min(d,1.5+rs()*.9),t=.3+.13*l+rs()*.08;vy[i]=G*t/2;vx[i]=dx/(d||1)*l/t;vz[i]=dz/(d||1)*l/t;sek[i]=d<=l+.001?3:2}}
     else if(vy[i]<0&&sek[i]===3&&ilNe(x[i],z[i])===ev[i]){hal[i]=EVDE;dur[i]=0;yas[i]=0;sx[i]=x[i];sz[i]=z[i]}
     if(yas[i]>14){D.yerlestir(i)}}
   else{vx[i]=a*id;vy[i]=b*id;vz[i]=c*id;const s=tem[i]?(serb?.995:.93):.999;vx[i]*=s;vz[i]*=s;if(tem[i]&&!serb)vy[i]*=vy[i]>0?.45:.96;const u=Math.hypot(vx[i],vy[i],vz[i]);if(u>5){const k=5/u;vx[i]*=k;vy[i]*=k;vz[i]*=k}
     if(hal[i]===SERBEST&&y[i]<-2.6){hal[i]=YOK;uyku[i]=1;D.dusen++;continue}
     if(hal[i]===EVDE&&!egik){if(tem[i]&&u<.13+yas[i]*.07)dur[i]++;else if(dur[i])dur[i]--;if(dur[i]>18||yas[i]>6){uyku[i]=1;vx[i]=vy[i]=vz[i]=0}}}
   // yuvarlanma
   const l=Math.hypot(a,c);if(l>1e-5){const t=l/r[i]*.42,s=Math.sin(t)/l,qx=c*s,qz=-a*s,qw=Math.cos(t),o=i*4,ax=q[o],ay=q[o+1],az=q[o+2],aw=q[o+3];const X=qw*ax+qx*aw-qz*ay,Y=qw*ay+qz*ax-qx*az,Z=qw*az+qz*aw+qx*ay,W=qw*aw-qx*ax-qz*az,m=1/Math.hypot(X,Y,Z,W);q[o]=X*m;q[o+1]=Y*m;q[o+2]=Z*m;q[o+3]=W*m}}};
 return D}
