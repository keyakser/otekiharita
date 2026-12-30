// 26 bölgeli küçük harita (İBBS 2). İller tek tek seçilir ama değer ve sınır bölgenindir.
import{al,kacis}from'../ortak/harita.js';
const F=(await al(new URL('../ortak/geo/iller.json',import.meta.url))).map(f=>{let d='',a=1e9,b=1e9,c=-1e9,e=-1e9;for(const r of f.r){let x=r[0]/8,y=r[1]/8;d+=`M${x.toFixed(1)} ${y.toFixed(1)}`;let sx=x,sy=y;for(let i=2;i<r.length;i+=2){x+=r[i]/8;y+=r[i+1]/8;a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);e=Math.max(e,y);if(Math.hypot(x-sx,y-sy)>5){d+=`L${x.toFixed(1)} ${y.toFixed(1)}`;sx=x;sy=y}}d+='Z'}return{k:f.k,n:f.n==='Hakkari'?'Hakkâri':f.n,o:f.o,d,q:[a,b,c,e]}});
export const IL=Object.fromEntries(F.map(f=>[f.k,f])),ILLER=F.slice().sort((a,b)=>a.n.localeCompare(b.n,'tr'));
const X0=Math.min(...F.map(f=>f.q[0]))-14,Y0=Math.min(...F.map(f=>f.q[1]))-14,X1=Math.max(...F.map(f=>f.q[2]))+14,Y1=Math.max(...F.map(f=>f.q[3]))+14;
export const KUTU=[X0,Y0,X1-X0,Y1-Y0];
export const sirala=(L,ve=' and ')=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+(L.length>2?',':'')+ve+L.at(-1);
export const adlar=(b,ve)=>sirala(b.i.map(k=>IL[k].n),ve);
// bulunma ve ilgi ekleri: Van’da, Muş’ta, Hakkâri’de
const SES=a=>[...a.toLocaleLowerCase('tr').replace(/â/g,'a').replace(/î/g,'i')].filter(x=>'aıoueiöü'.includes(x)).at(-1);
export const de=a=>a+'’'+('fstkçşhp'.includes(a.at(-1))?'t':'d')+('aıou'.includes(SES(a))?'a':'e');
export const in_=a=>{const u=SES(a),i={a:'ı',ı:'ı',o:'u',u:'u',e:'i',i:'i',ö:'ü',ü:'ü'}[u];return a+'’'+('aıoueiöü'.includes(a.at(-1).toLocaleLowerCase('tr'))?'n':'')+i+'n'};
/** kok içine haritayı kurar. bolge:[{i:[plaka]}], sec(plaka), yaz(b)->ipucu html, ad(b)->okunacak ad */
export function bolgeHarita(kok,{bolge,sec,yaz,ad,sinir='#fff',secRenk='#000'}){
  const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',KUTU.map(v=>v.toFixed(0)).join(' '));s.setAttribute('class','bhs');s.setAttribute('role','group');s.setAttribute('aria-label',ad?ad(null):'');
  s.innerHTML=bolge.map((b,j)=>`<g data-j="${j}" tabindex="0" role="button">${b.i.map(k=>`<path data-k="${k}" d="${IL[k].d}"/>`).join('')}</g>`).join('')+`<g class="ust" pointer-events="none"></g>`;
  kok.append(s);const G=[...s.querySelectorAll('g[data-j]')],ust=s.querySelector('.ust'),ip=document.createElement('div');ip.className='ipucu';ip.hidden=true;kok.append(ip);
  const de_=e=>{const p=e.target.closest('path[data-k]');return p&&[+p.dataset.k,+p.parentNode.dataset.j]};
  s.addEventListener('click',e=>{const q=de_(e);if(q)sec(q[0])});
  s.addEventListener('keydown',e=>{const g=e.target.closest('g[data-j]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sec(bolge[+g.dataset.j].i[0])}});
  s.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const q=de_(e);if(!q||!yaz){ip.hidden=true;return}ip.innerHTML=yaz(bolge[q[1]]);ip.hidden=false;const r=kok.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,w=ip.offsetWidth,h=ip.offsetHeight;ip.style.transform=`translate(${Math.max(4-r.left+0,Math.min(innerWidth-r.left-w-10,x-w/2))}px,${y-h-14}px)`});
  s.addEventListener('pointerleave',()=>{ip.hidden=true});
  return{svg:s,boya(f,k=0){bolge.forEach((b,j)=>{const c=f(b,j);G[j].style.fill=c||'';G[j].classList.toggle('yok',!c);G[j].setAttribute('aria-label',ad?ad(b):'')});const b=k&&bolge.find(b=>b.i.includes(k));G.forEach((g,j)=>g.setAttribute('aria-pressed',bolge[j]===b));ust.innerHTML=b?b.i.map(i=>`<path d="${IL[i].d}" style="fill:none;stroke:${secRenk};stroke-width:44;stroke-linejoin:round"/>`).join('')+b.i.map(i=>`<path d="${IL[i].d}" style="fill:${G[bolge.indexOf(b)].style.fill||'#0000'}" class="${G[bolge.indexOf(b)].classList.contains('yok')?'yok':''}"/>`).join('')+(b.i.length>1?`<path d="${IL[k].d}" style="fill:none;stroke:${secRenk};stroke-width:15;stroke-dasharray:36 22"/>`:''):''}}}
export const karis=(R,u)=>{u=Math.max(0,Math.min(1,u))*(R.length-1);const i=Math.min(R.length-2,u|0),f=u-i,a=R[i],b=R[i+1],q=(h,j)=>parseInt(h.slice(1+j*2,3+j*2),16);return'#'+[0,1,2].map(j=>Math.round(q(a,j)+(q(b,j)-q(a,j))*f).toString(16).padStart(2,'0')).join('')};
