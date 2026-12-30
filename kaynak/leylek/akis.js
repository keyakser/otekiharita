// Suyun yolu: 1/360 derecelik akış yönleri (k/*.bin) ve akarsu ağı (ag.bin). Sayfa da denetim betiği de bunu kullanır.
export const K=360,W=9720,YB=5400,L0=24,B1=44,DX=[1,1,0,-1,-1,-1,0,1],DY=[0,1,1,1,0,-1,-1,-1];
export const ac=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
export const lon=c=>L0+(c%W+.5)/K,lat=c=>B1-((c/W|0)+.5)/K,hucre=(lo,la)=>{const c=Math.floor((lo-L0)*K),r=Math.floor((B1-la)*K);return c<0||r<0||c>=W||r>=YB?-1:r*W+c};
// yükseklik katmanı: öndeki üç komşudan tahmin + kalan
export function katman(u,adim){const h=new DataView(u.buffer,u.byteOffset),w=h.getUint32(0,true),y=h.getUint32(4,true),t=h.getUint32(8,true),n=w*y,H=new Float32Array(n),q=new Int32Array(n),S=new Uint8Array(n);let p=12+n,s=p+t*2,j=0;
 for(let r=0,i=0;r<y;r++)for(let c=0;c<w;c++,i++){let z=u[12+i];if(z===255){z=u[p]|u[p+1]<<8;p+=2}const d=z&1?-(z+1)/2:z/2;let a;if(r&&c){const A=q[i-1],B=q[i-w],C=q[i-w-1];a=C>=Math.max(A,B)?Math.min(A,B):C<=Math.min(A,B)?Math.max(A,B):A+B-C}else a=r?q[i-w]:c?q[i-1]:0;q[i]=a+d;H[i]=(a+d)*adim/1000}
 for(let i=0;i<n;i+=2){const v=u[s++];S[i]=(v&15)*17;S[i+1]=(v>>4)*17}return{w,h:y,H,S,ek:u.subarray(s)}}
export function agAc(u){const b=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength),[Z,T,NA,NU,KN]=new Uint32Array(b,0,5);let o=20;const al=(C,n)=>{const a=new C(b,o,n);o+=a.byteLength;return a};
 const ust=al(Uint32Array,Z),kokH=al(Uint32Array,KN),aZ=al(Uint32Array,NA),uZ=al(Uint32Array,NU),boy=al(Uint16Array,Z),kay=al(Uint16Array,Z),aB=al(Uint16Array,NA),aD=al(Uint16Array,NA),uB=al(Uint16Array,NU),sim=al(Uint16Array,KN),uD=al(Uint8Array,NU),ilk=al(Uint8Array,Z),alt=al(Uint8Array,Z),bas=al(Uint8Array,Z),tur=al(Uint8Array,T);
 const N=T+Z,zb=new Uint32Array(Z+1),H=new Int32Array(N),asg=new Int32Array(N),A=new Float32Array(N),ad=new Uint16Array(N),ul=new Uint8Array(N),us=v=>2**(v/12);for(let z=0;z<Z;z++)zb[z+1]=zb[z]+boy[z];
 let t=0;for(let z=0;z<Z;z++){let i=zb[z],h,d=ilk[z];if(z<KN){h=kokH[z];asg[i]=-1}else{const u=zb[ust[z]]+kay[z];h=H[u]-DX[d]-DY[d]*W;asg[i]=u}H[i]=h;if(d>7)d=7;for(let k=1;k<boy[z];k++){d=d+tur[t++]&7;h-=DX[d]+DY[d]*W;H[++i]=h;asg[i]=i-1}}
 const kol=new Float32Array(N);for(let z=KN;z<Z;z++)kol[asg[zb[z]]]+=us(alt[z]);
 for(let z=0;z<Z;z++){const a=zb[z],e=zb[z+1]-1;let k=0;for(let i=a;i<=e;i++)k+=kol[i];const art=Math.max(0,us(alt[z])-us(bas[z])-k)/Math.max(1,e-a);let v=us(bas[z]);for(let i=e;i>=a;i--){v+=kol[i]+(i<e?art:0);A[i]=v}}
 const say=(ZZ,BB,DD,C)=>{for(let j=0;j<ZZ.length;j++){const z=ZZ[j],son=j+1<ZZ.length&&ZZ[j+1]===z?zb[z]+BB[j+1]:zb[z+1];if(DD[j])C.fill(DD[j],zb[z]+BB[j],son)}};say(aZ,aB,aD,ad);say(uZ,uB,uD,ul);
 // ızgara basamaklarını yumuşat; kollar ana ırmağın yumuşamış yerine bağlanır
 let X=new Float32Array(N),Q=new Float32Array(N);for(let i=0;i<N;i++){X[i]=H[i]%W+.5;Q[i]=(H[i]/W|0)+.5}const son=new Uint8Array(N);for(let z=0;z<Z;z++)son[zb[z+1]-1]=1;
 for(let n=0;n<5;n++){const x=new Float32Array(N),q=new Float32Array(N);for(let i=0;i<N;i++){const d=asg[i];if(d<0||son[i]){x[i]=X[i];q[i]=Q[i]}else{x[i]=.25*X[d]+.5*X[i]+.25*X[i+1];q[i]=.25*Q[d]+.5*Q[i]+.25*Q[i+1]}}X=x;Q=q}
 for(let i=0;i<N;i++){X[i]=L0+X[i]/K;Q[i]=B1-Q[i]/K}
 const sr=new Float64Array(N);for(let i=0;i<N;i++)sr[i]=H[i]*1048576+i;sr.sort();const bul=h=>{let a=0,b=N-1;const q=h*1048576;while(a<b){const m=a+b>>1;sr[m]<q?a=m+1:b=m}const i=sr[a]-q;return i>=0&&i<1048576?i:-1};
 return{N,Z,KN,zb,H,asg,A,ad,ul,X,Y:Q,sim,bul,son}}
export const deniz=(lo,la)=>lo>46.5&&la>36?'hazar':lo>44&&la<36?'basra':la>41.21&&lo>27.5||lo>29.15&&la>40.95||lo>30.1&&la>40.3?'karadeniz':la>40.25&&la<41.25&&lo>26.68?'marmara':lo<28.27&&la>36.6?'ege':'akdeniz';
export const denizAd=(lo,la)=>la>40.985&&la<41.215&&lo>28.95&&lo<29.15?'İstanbul Boğazı':la>40&&la<40.42&&lo>26.15&&lo<26.75?'Çanakkale Boğazı':null;
// karo: async (tx,ty) => {ek} | null
export function akis(ag,karo){
 const yon=async h=>{const lo=lon(h),la=lat(h),x=Math.floor(lo),y=Math.floor(la),k=await karo(x,y);if(!k)return 9;const c=h%W-(x-L0)*K,r=(h/W|0)-(43-y)*K,v=k.ek[r*180+(c>>1)];return c&1?v>>4:v&15};
 return async(lo0,la0)=>{const h0=hucre(lo0,la0),C=[],I=[];let h=h0,i=ag.bul(h),d=0,n=0;
  while(i<0&&n++<9000){C.push(h);I.push(-1);d=await yon(h);if(d>7)break;h+=DX[d]+DY[d]*W;i=ag.bul(h)}
  const tepe=C.length;while(i>=0){C.push(ag.H[i]);I.push(i);const s=ag.asg[i];if(s<0)break;i=s}
  const son=I[I.length-1],m=C.length,X=new Float64Array(m),Y=new Float64Array(m),km=new Float64Array(m);for(let j=0;j<m;j++){const q=I[j];X[j]=q<0?lon(C[j]):ag.X[q];Y[j]=q<0?lat(C[j]):ag.Y[q];if(j){const a=(lat(C[j])+lat(C[j-1]))*Math.PI/360,x=(lon(C[j])-lon(C[j-1]))*Math.cos(a)*111.195,y=(lat(C[j])-lat(C[j-1]))*111.195;km[j]=km[j-1]+Math.hypot(x,y)}}
  X[0]=lo0;Y[0]=la0;const u=Math.min(m-1,tepe+2);for(let t=0;t<4;t++)for(let j=1;j<u;j++){X[j]=.25*X[j-1]+.5*X[j]+.25*X[j+1];Y[j]=.25*Y[j-1]+.5*Y[j]+.25*Y[j+1]}
  return{C,I,X,Y,km,top:km[m-1],tepe,sim:son>=0?ag.sim[son<ag.zb[ag.KN]?kokNo(ag,son):0]:0,kapali:son<0&&d===8,kod:d}}}
const kokNo=(ag,i)=>{let a=0,b=ag.KN-1;while(a<b){const m=a+b+1>>1;ag.zb[m]<=i?a=m:b=m-1}return a};
