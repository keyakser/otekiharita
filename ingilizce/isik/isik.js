// Gece ışığı: uydu görüntüsü WebGL ile çizilir; her ilin ışığı ayrı bir anahtar, kaldıraç ışığı nüfusa böler.
import {$,$$,say,yuz,kacis,al,AZ,harita,arama,zaman,cizgi,tablo,notlar,secenek,siraIl} from '../ortak/harita.js';
// METİN (İngilizcesi ingilizce/isik/isik.js içinde yalnız bu bloktur)
const M={
 ara:'Type a province',araAd:'Search provinces',il:'province',ad:'Map of night lights in Türkiye',kapat:'Close',yil:'year',
 karar:(n,i,p)=>`<b>Lights off: ${yuz(i)}</b>${say(n)} ${n===1?'province':'provinces'} in the dark${p==null?'':`, home to ${yuz(p)} of the population`}`,
 kipucu:(ad,k,pay)=>k?`<b>${ad}</b><br>light per person ${say(k)}<br>Türkiye 100`:`<b>${ad}</b><br>${yuz(pay)} of Türkiye’s light`,
 girisB:'Brightest province, last per person',giris:'In 2024, 8.6% of Türkiye’s night light rose from İstanbul, home to 18.3% of the population. Divide the light by people, and İstanbul drops to last among 81 provinces.',
 giris2:y=>`Light in ${y}. Tap a province to switch it off, tap again to switch it on.`,
 kisiB:'Light divided by people',kisi:'Crowded provinces dimmed, sparsely populated ones brightened. Light per person is twice the national average in Burdur and less than half of it in İstanbul.',
 enParlak:'Provinces with the most light',enKisi:'Most light per person',sonKisi:'Least light per person',
 pay:'Share of Türkiye’s light',nufus:'Share of Türkiye’s population',sira:(s,k)=>`Light per person: ${say(k)}. The national average is 100. Rank ${say(s)} of 81 provinces.`,artis:k=>`From 2013 to 2024 its light grew ${say(k,1)} times. Türkiye’s grew 1.9 times.`,
 cYeni:'Its share, 2013–2024',
 yanik:'Light is on',sonuk:'Light is off',uyari:'Light is not wealth: greenhouses, factories, roads and mines shine too.',
 tb:['Province','Share of light','Share of population','Light per person','Times since 2013'],yari:n=>`The ${say(n)} brightest provinces`};
// METİN SONU
const D=await al('veri.json'),N0=D.yil[0],$h=$('#h');let y=2024,kisi=false,sec=null,acik=true;const sonuk=new Set();
const IK=Object.keys(D.il).map(Number),top=(d,i)=>IK.reduce((t,k)=>t+D.il[k][d][i],0),TOP={v:D.il[1].v.map((_,i)=>top('v',i)),n:D.il[1].n.map((_,i)=>top('n',i))};
const isik=(k,y)=>D.il[k].v[y-N0],pay=(k,y)=>100*isik(k,y)/TOP.v[y-N0],nufus=(k,y)=>100*D.il[k].n[y-N0]/TOP.n[y-N0],kb=(k,y)=>100*pay(k,y)/nufus(k,y),sirala=f=>[...IK].sort((a,b)=>f(b)-f(a));
// --- WebGL: ışık dokuları + il kimliği + il parlaklıkları
const gv=document.createElement('canvas'),gl=gv.getContext('webgl2',{premultipliedAlpha:false,alpha:false,preserveDrawingBuffer:true});
const VS=`#version 300 es
in vec2 p;out vec2 e;void main(){e=p*.5+.5;gl_Position=vec4(p,0,1);}`,FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 e;out vec4 o;uniform sampler2D A,B,I,L;uniform float t,yk;uniform vec4 g;uniform vec4 k;
float rad(float v){return sinh(v*5.8113)*1.5;}
float al(sampler2D s,vec2 u){return rad(texture(s,u).r);}
float ha(sampler2D s,vec2 u){return rad(textureLod(s,u,2.4).r)*.22+rad(textureLod(s,u,4.2).r)*.12;}
void main(){vec2 w=vec2(g.x+e.x*g.z,g.y+(1.-e.y)*g.w),u=(w-k.xy)/(k.zw-k.xy);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){o=vec4(.012,.016,.031,1);return;}
 float id=floor(texelFetch(I,ivec2(u*vec2(textureSize(I,0))),0).r*255.+.5);float b=id<.5?.1:texelFetch(L,ivec2(int(id),0),0).r*4.;
 float r=mix(al(A,u),al(B,u),t),h=mix(ha(A,u),ha(B,u),t);r=(r+h*yk)*b;
 float v=clamp(pow(asinh(max(r-.9,0.)*.52)/4.7,1.06),0.,1.);vec3 c=mix(vec3(.012,.016,.031),vec3(.62,.29,.05),smoothstep(0.,.34,v));c=mix(c,vec3(1.,.72,.24),smoothstep(.28,.62,v));c=mix(c,vec3(1.,.96,.82),smoothstep(.58,.95,v));
 if(id>.5)c+=vec3(.022,.024,.036);o=vec4(c,1);}`;
let pr,U={},tex={},ilTex,lutTex,lut=new Uint8Array(256),B=new Float32Array(82),A0='son',A1='son',gec=1;
if(gl){const s=(t,k)=>{const x=gl.createShader(t);gl.shaderSource(x,k);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};pr=gl.createProgram();gl.attachShader(pr,s(gl.VERTEX_SHADER,VS));gl.attachShader(pr,s(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);for(const n of['A','B','I','L','t','g','k','yk'])U[n]=gl.getUniformLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const p=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1i(U.I,2);gl.uniform1i(U.L,3);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);lutTex=gl.createTexture()}
const resim=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});
const doku=(im,mip)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);const P=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b);P(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);P(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(mip){gl.generateMipmap(gl.TEXTURE_2D);P(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);P(gl.TEXTURE_MAG_FILTER,gl.LINEAR)}else{P(gl.TEXTURE_MIN_FILTER,gl.NEAREST);P(gl.TEXTURE_MAG_FILTER,gl.NEAREST)}return t};
const yukle=y=>tex[y]||=resim(`isik/${y}.webp`).then(i=>tex[y]={t:gl?doku(i,true):null,i});
const bag=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
function altCiz(c,H){if(!gl||!tex[A1]?.t)return;const w=Math.round(H.W*H.d),h=Math.round(H.Y*H.d);if(gv.width!==w||gv.height!==h){gv.width=w;gv.height=h}gl.viewport(0,0,w,h);for(let i=1;i<82;i++)lut[i]=Math.min(255,B[i]*63.75);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,lutTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,1,0,gl.RED,gl.UNSIGNED_BYTE,lut);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 bag(0,(tex[A0]?.t?tex[A0]:tex[A1]).t);bag(1,tex[A1].t);bag(2,ilTex);gl.uniform1f(U.t,gec);gl.uniform1f(U.yk,1);gl.uniform4f(U.g,H.g.x,H.g.y,H.W/H.g.s,H.Y/H.g.s);gl.uniform4f(U.k,...D.kutu);gl.drawArrays(gl.TRIANGLES,0,3);H.ekranKur();c.drawImage(gv,0,0,H.W,H.Y);H.dunyaKur()}
// --- parlaklık canlandırması
const hedef=k=>sonuk.has(k)?0:kisi?Math.min(4,(kb(k,y)/100)**2.6):1;let can=null;
const canlandir=(ms=500,gecik)=>{const a=Float32Array.from(B),t0=performance.now();if(AZ){for(const k of IK)B[k]=hedef(k);H.kirlet();return}can=t=>{let bit=true;for(const k of IK){const u=Math.max(0,Math.min(1,(t-t0-(gecik?gecik(k):0))/ms));if(u<1)bit=false;B[k]=a[k]+(hedef(k)-a[k])*(u*u*(3-2*u))}if(bit)can=null}};
let gecT=null;const yilaGec=async v=>{const e=y;y=v;canlandir(350);say_();panel();adres();await yukle(v);if(y!==v)return;A0=tex[e]?.t&&gec>=1?A1:A1;A1=v;gec=AZ?1:0;gecT=performance.now();H.kirlet()};
// --- harita
const H=await harita({el:$h,ad:M.ad,kabartma:false,renk:{deniz:'#030408',komsu:'#030408',kara:'#07080c',sinir:'#ffffff2b',ilce:'#ffffff14',kabartma:0,yazi:'#fff6df',hale:'#030408cc',vurgu:'#ffd873'},altCiz,enCok:14,ilCok:4,etiketEsik:92,pay:()=>({s:18,g:18,u:70,a:92}),
 ipucu:q=>q.il?M.kipucu(H.il[q.il].n,kisi?kb(q.il,y):0,pay(q.il,y)):'',tikla:q=>{if(q?.il)anahtar(q.il)}});
H.surekli(t=>{let v=false;if(can){can(t);v=true}if(gec<1){gec=Math.min(1,(t-gecT)/260);v=true}return v});
const say_=()=>{const e=$('#say');if(!sonuk.size){e.hidden=true;return}const S=[...sonuk];e.hidden=false;e.innerHTML=M.karar(S.length,S.reduce((t,k)=>t+pay(k,y),0),S.reduce((t,k)=>t+nufus(k,y),0))};
const anahtar=k=>{sonuk.has(k)?sonuk.delete(k):sonuk.add(k);sec=k;H.secili=k;canlandir(260);say_();panel();adres()};
const kapaB=`<button type="button" class="kapa" aria-label="${M.kapat}">×</button>`;
const liste=(b,L,f)=>`<h3>${b}</h3><ul class="liste">${L.map(k=>`<li><button type="button" data-il="${k}"><b>${kacis(H.il[k].n)}</b><b>${f(k)}</b></button></li>`).join('')}</ul>`;
function panel(){const A=$('#a');if(sec){const k=sec,d=D.il[k],S=sirala(k=>kb(k,y)).indexOf(k)+1;
  A.innerHTML=`<div class="bas"><h2>${kacis(H.il[k].n)}</h2>${kapaB}</div><button type="button" class="anahtar" aria-pressed="${!sonuk.has(k)}"><i></i>${sonuk.has(k)?M.sonuk:M.yanik}</button><div class="ikili"><div><p class="buyuk">${yuz(pay(k,y))}</p><p class="alt1">${M.pay}, ${y}</p></div><div><p class="buyuk">${yuz(nufus(k,y))}</p><p class="alt1">${M.nufus}, ${y}</p></div></div><p class="cumle" style="margin-top:14px">${M.sira(S,kb(k,y))}</p><p>${M.artis(d.v.at(-1)/d.v[0])}</p><h3>${M.cYeni}</h3>${cizgi(d.v.map((_,i)=>[N0+i,pay(k,N0+i)]),{yaz:v=>yuz(v),ad:H.il[k].n})}<p class="uyari">${M.uyari}</p>`;$('.anahtar',A).onclick=()=>anahtar(k);$('.kapa',A).onclick=kapat;return}
 const Y=y;A.innerHTML=kisi?`<p class="buyuk" style="font-size:36px;letter-spacing:-.035em">${M.kisiB}</p><p class="cumle">${M.kisi}</p>${liste(M.enKisi,sirala(k=>kb(k,Y)).slice(0,6),k=>say(kb(k,Y)))}${liste(M.sonKisi,sirala(k=>-kb(k,Y)).slice(0,6),k=>say(kb(k,Y)))}<p class="uyari">${M.uyari}</p>`:`<p class="buyuk" style="font-size:36px;letter-spacing:-.035em">${M.girisB}</p><p class="cumle">${M.giris}</p><p>${M.giris2(y)}</p>${liste(M.enParlak,sirala(k=>pay(k,y)).slice(0,8),k=>yuz(pay(k,y)))}<p class="uyari">${M.uyari}</p>`;$$('[data-il]',A).forEach(b=>b.onclick=()=>ilAc(+b.dataset.il))}
const adres=()=>{const p=[];if(sec)p.push('il='+sec);if(y!==2024)p.push('y='+y);if(kisi)p.push('b=1');history.replaceState(null,'',p.length?'#'+p.join('&'):location.pathname+location.search)};
const dugme=()=>$$('#gor button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.v==='k')===kisi));
function ilAc(k){k=+k;if(!H.il[k])return;sec=k;H.secili=k;H.ilGit(k);panel();adres()}
function kapat(){sec=null;H.secili=null;H.basa();panel();adres()}
const kisiKur=v=>{kisi=v;dugme();canlandir(900);panel();adres()};
const topla=v=>{sonuk.clear();if(v==='son')IK.forEach(k=>sonuk.add(k));if(v==='yari'){let t=0;for(const k of sirala(k=>pay(k,y))){sonuk.add(k);t+=pay(k,y);if(t>=50)break}}const L=sirala(k=>pay(k,y));canlandir(260,AZ?null:k=>L.indexOf(k)*(v==='yari'?70:14));say_();panel()};
secenek($('#gor'),v=>kisiKur(v==='k'));$$('#is button').forEach(b=>b.onclick=()=>topla(b.dataset.v));dugme();
const Z=zaman($('#z'),{bas:N0,son:2024,deger:2024,hiz:420,degis:yilaGec,isaret:[N0,2016,2020,2024]});
arama($('#ara'),{yer:M.ara,ad:M.araAd,liste:()=>[...H.iller].sort(siraIl).map(i=>({a:i.n,b:M.il,v:i.k})),sec:ilAc});
tablo($('#t'),{veri:()=>IK.map(k=>({k,n:H.il[k].n,p:pay(k,2024),f:nufus(k,2024),b:kb(k,2024),g:D.il[k].v.at(-1)/D.il[k].v[0]})),sira:3,ilk:20,tikla:r=>{ilAc(r.k);$h.scrollIntoView({behavior:AZ?'auto':'smooth',block:'center'})},sutun:[{b:M.tb[0],v:r=>r.n},{b:M.tb[1],v:r=>r.p,y:r=>yuz(r.p),sayi:1},{b:M.tb[2],v:r=>r.f,y:r=>yuz(r.f),sayi:1},{b:M.tb[3],v:r=>r.b,y:r=>say(r.b),sayi:1},{b:M.tb[4],v:r=>r.g,y:r=>say(r.g,1),sayi:1}]});
$('#n').innerHTML=notlar(D.notlar);$('#k').innerHTML=D.kaynaklar.map(k=>`<li><a href="${kacis(k[1])}">${kacis(k[0])}</a>: ${kacis(k[2])}</li>`).join('');
const oku=()=>{const q=new URLSearchParams(location.hash.slice(1)),v=+q.get('y');if(v>=N0&&v<=2024&&v!==y)Z.kur(v);if(q.get('b')==='1'&&!kisi)kisiKur(true);if(H.il[+q.get('il')])ilAc(+q.get('il'))};
Object.assign(H,{ilAc,kapat,anahtar,topla,kisiKur,yil:v=>Z.kur(v),oyna:()=>Z.oyna(),D,pay,kb,sonuk});panel();
const[im]=await Promise.all([resim('isik/il.png'),yukle(2024)]);if(gl)ilTex=doku(im,false);A0=A1=2024;$('.yuk').remove();
// akşam doğudan başlar: iller doğudan batıya sırayla yanar
canlandir(420,AZ?null:k=>(4096-H.il[k].m[0])/4096*1500);H.kirlet();oku();addEventListener('hashchange',oku);
// öteki yıllar arkadan gelir
for(let v=2023;v>=N0;v--)await yukle(v).catch(()=>{});
