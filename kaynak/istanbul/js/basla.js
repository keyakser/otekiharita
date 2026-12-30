/* Olaylar ve açılış. */
'use strict';
(async()=>{
 let hata=0;const ilkAdres=location.hash.length>1;
 try{await yukle((b,n,t)=>{if(hata)return;$('#cubuk i').style.width=Math.min(96,4+b/52000)+'%';$('#durum').textContent=`${nf(b/1e6,1)} MB, ${n}/${t}`})}catch(e){hata=1;$('#durum').innerHTML='Veriler yüklenemedi ('+esc(e.message)+'). <button class="dgm" onclick="location.reload()">Yeniden dene</button>';return}
 if(!window.THREE){$('#durum').textContent='3B kitaplığı yüklenemedi. Sayfayı yenile.';return}
 await ekYukle();ST.il=D.koken.iller.indexOf('Diyarbakır');gostergeler();ekKur();EK.anaKira=['kira_aylik','kira_m2'].find(k=>M[k])||Object.keys(M).find(k=>k.startsWith('kira_')&&M[k].i);try{const d=localStorage.getItem('dil');if(LI[d]!=null)DIL=d}catch(e){}aramaKur();const adres=hashOku();
 $('#durum').textContent='Harita kuruluyor';await new Promise(r=>setTimeout(r,30));
 try{Harita.kur($('#harita'))}catch(e){console.error(e);$('#durum').textContent='Tarayıcın 3B çizimi (WebGL) açamadı.';return}
 etiketKur();pusulaKur();let kp='o';try{kp=localStorage.getItem('kip')}catch(e){}if(/_h=p/.test(location.hash))kp='p';EK.noktalar.forEach(k=>Harita.noktaKatman?.(k.id,k.p,k.renk));dilUygula();kipSec(kp==='p');if(ST.sec){const s=ST.sec;sec(s,true)}else Harita.git(-6,-2,Harita.mobil?104:92,true);
 const yb=()=>{[...ET,...AT].forEach(t=>t.w=0);etiketYer()};document.fonts?.ready.then(()=>setTimeout(yb,60));setTimeout(yb,1500);
 $('#acilis').style.opacity=0;setTimeout(()=>$('#acilis').remove(),500);
 let sonK=0;Harita.dinle((t,i,e)=>{
  if(t==='kare'){etiketYer();pusulaDon();const n=performance.now();if(n-sonK>90){sonK=n;miniGor()}return}
  const h=D.hex,ip=$('#ipucu');if(t==='tik'){ip.hidden=true;if(!$('#karsila').hidden)karsilamaAc(false);if(i<0||h.ilce[i]===255){sec(null);return}const m=h.mah[i],d=h.ilce[i];if(m<65535&&(Harita.kam.d<22||ST.sec&&(ST.sec.t==='m'||ST.sec.i===d)))sec({t:'m',i:m},Harita.kam.d>30);else sec({t:'i',i:d},Harita.kam.d>30);return}
  if(i<0||h.ilce[i]===255||HK.i!=null&&Harita.mobil){ip.hidden=true;Harita.vurgu('ust',-1,-1);return}
  const m=h.mah[i],d=h.ilce[i],o=M[ST.mercek],z=zaman(o);Harita.vurgu('ust',d,o.m&&m<65535?m:-1);const v=o.ozel?null:o.h?o.h(i):o.m?(m<65535?o.m(m,z):null):o.i(d,z);const an=o.ga?.(d);
  ip.innerHTML=`<b>${esc(m<65535?D.mahalle.ad[m]:D.ilce.ad[d])}</b>${m<65535?esc(D.ilce.ad[d]):''}<br>${o.ozel?`${nf(h.el[i])} m${m<65535?', '+nf(D.mahalle.nufus[m][18])+' kişi':''}`:`${esc(lAd(o.id))}${o.y?' '+z:''}: <strong>${esc(yaz(o,v))}</strong>${!o.m&&!o.h?' ('+T('ilce').toLowerCase()+')':''}${an&&an[0]!=null?`<br>${T('ga')}: ${nf(an[1],1)}–${nf(an[2],1)}, n = ${nf(an[3])}`:''}`}`;ip.hidden=false;
  const w=ip.offsetWidth,y=ip.offsetHeight;ip.style.left=Math.min(innerWidth-w-8,e.clientX+16)+'px';ip.style.top=Math.min(innerHeight-y-8,e.clientY+16)+'px'});
 addEventListener('resize',()=>{Harita.boyut();ET.forEach(t=>t.w=0);etiketYer()});
 const git=k=>{ekranKapa();sec({t:k[0],i:+k.slice(1)})};
 document.addEventListener('click',e=>{const b=e.target.closest('button,a,[data-git]');if(!b){if(!e.target.closest('#araKutu'))$('#araSonuc').hidden=true;return}const d=b.dataset;
  if(d.kip)kipSec(d.kip==='p');else if(b.id==='pusula')Harita.kuzey?Harita.kuzey():(Harita.kam.yaw=0,Harita.kirlet());else if(d.gitM){ekranKapa();acikGr=null;mercekSec(d.gitM)}else if(d.m2)mercekSec(d.m2);else if(d.rapor!=null){if(typeof raporIlce==='function')raporIlce(+d.rapor);ekranAc('rapor')}
  else if(d.gr){acikGr=acikGr===d.gr?null:d.gr;mercekCiz()}else if(d.m&&b.closest('#mercek'))mercekSec(d.m)
  else if(d.dil){DIL=d.dil;try{localStorage.setItem('dil',DIL)}catch(x){}dilUygula()}
  else if(d.ek){if(d.ek==='mercek'){ekranKapa();sec(null);document.body.classList.toggle('mercekAcik')}else if(ST.ekran===d.ek)ekranKapa();else ekranAc(d.ek)}
  else if(b.id==='ekranKapat')ekranKapa();else if(b.id==='marka'){ekranKapa();if(HK.i!=null)hikayeKapa();sec(null);mercekSec('arazi');Harita.git(-6,-2,92)}
  else if(b.id==='oyn')oynat();else if('kapat'in d)sec(null);else if(d.sek){ST.sekme=d.sek;detayCiz();hashYaz()}
  else if(d.ilce!=null){e.preventDefault();sec({t:'i',i:+d.ilce})}else if(d.mah!=null)sec({t:'m',i:+d.mah});else if(d.git)git(d.git)
  else if(d.kat){katAc(d.kat,!ST.kat[d.kat]);hashYaz()}else if(d.karsi!=null){const i=+d.karsi;KS.L=[i,...KS.L.filter(x=>x!==i)].slice(0,2);if(KS.L.length<2)KS.L.push(benzer(i)[0][0]);ekranAc('karsi')}
  else if('paylas'in d)paylas();else if(d.secim){ST.secim=d.secim;M[ST.mercek].s?boyaHepsi():mercekSec('kazanan')}
  else if(d.harita){ekranKapa();sec(null);mercekSec(d.harita)}else if(d.tkopya)kopyala([...$('#'+d.tkopya).rows].map(r=>[...r.cells].map(c=>c.textContent.trim()).join('\t')).join('\n'))
  else if(d.sir){}else if(d.sifir){if(d.sifir==='sk')SY.kay={};else SY.bk={};ekranAc('siyaset')}
  else if(d.hik!=null)hikayeAc(+d.hik);else if(d.hg){const n=HK.a+ +d.hg;if(n>=HIK[HK.i].ad_.length)hikayeKapa();else if(n>=0){HK.a=n;hikayeCiz(1)}}else if('hkapat'in d)hikayeKapa();
  else if(d.sonuc!=null)sonucAc(+d.sonuc)});
 document.addEventListener('click',e=>{const t=e.target.closest('th[data-sir]');if(t){const k=t.dataset.sir;if(KS.sira===k)KS.yon*=-1;else{KS.sira=k;KS.yon=k==='ad'?1:-1}ekranAc('sirala')}});
 document.addEventListener('change',e=>{const t=e.target,v=t.value,ek=()=>ekranAc(ST.ekran);switch(t.id){
  case'sIl':ST.il=+v;boyaHepsi();break;case'sParti':ST.parti=v;boyaHepsi();break;case's34':ST.i34=v;boyaHepsi();break;case'sA':ST.sa=v;boyaHepsi();break;case'sB':ST.sb=v;boyaHepsi();break;case'sP':ST.sp=v;boyaHepsi();break;
  case'sSec':case'dSec':dur();ST.secim=v;boyaHepsi();break;case'uc3':ST.uc3=t.checked;boyaHepsi();hashYaz();break;
  case'eSec':ST.secim=v;if(!D.S[v].p.includes(ST.parti))ST.parti=D.S[v].p[0];ek();boyaHepsi();break;case'eA':ST.sa=v;ek();break;case'eB':ST.sb=v;ek();break;case'eP':ST.sp=v;salCiz();break;case'hP':SY.hedef=v;cekCiz();break;case'hI':SY.ilce=+v;cekCiz();break;case'gecS':SY.gec=+v;ek();break;
  case'kS0':KS.L[0]=+v;ek();break;case'kS1':KS.L[1]=+v;ek();break;case'iX':KS.x=v;sacCiz();break;case'iY':KS.y=v;sacCiz();break;case'srG':KS.gr=v;ek();break;case'dvS':DV.i=+v;ek();break;case'iD':KS.duz=v;if(v==='m'){if(!M[KS.x].m)KS.x='ses';if(!M[KS.y].m)KS.y='yardim'}ek();break}});
 document.addEventListener('input',e=>{const t=e.target;if(t.id==='yil'){dur();const o=M[ST.mercek];ST.yil=o.y[+t.value];boyaHepsi()}else if(t.dataset.sk!=null){SY.kay[D.S['2023-mv'].p[+t.dataset.sk]]=+t.value;sandCiz()}else if(t.dataset.bk){SY.bk[t.dataset.bk]=+t.value;belCiz()}else if(t.id==='brj'){SY.baraj=t.checked;sandCiz()}else if(t.id==='ara')araYap()});
 let SON=[],ai=0;function araYap(){SON=D.ara($('#ara').value.trim());ai=0;const s=$('#araSonuc');s.hidden=$('#ara').value.trim().length<2;s.innerHTML=!SON.length?`<p class="bos">${T('sonucYok')}</p>`:SON.map((r,i)=>`<button data-sonuc="${i}" class="${i===ai?'on':''}"><span>${esc(r.ad)}</span><small>${esc(r.alt)}</small></button>`).join('')}
 function sonucAc(i){const r=SON[i];if(!r)return;$('#araSonuc').hidden=true;$('#ara').value='';$('#ara').blur();ekranKapa();if(HK.i!=null)hikayeKapa();document.body.classList.remove('mercekAcik');if(r.t==='a'){if(!ST.kat.adlar)katAc('adlar',true);adGoster(D.adlar[r.i])}else if(r.t==='g'){acikGr=null;mercekSec(r.id)}else sec({t:r.t,i:r.i})}
 $('#ara').addEventListener('focus',araYap);$('#ara').addEventListener('keydown',e=>{if(e.key==='Enter')sonucAc(ai);else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ai=Math.max(0,Math.min(SON.length-1,ai+(e.key==='ArrowDown'?1:-1)));$$('#araSonuc button').forEach((b,i)=>b.classList.toggle('on',i===ai))}else if(e.key==='Escape'){e.preventDefault();e.target.value='';$('#araSonuc').hidden=true;e.target.blur()}});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#karsila').hidden){karsilamaAc(false);return}if(e.key==='Escape'&&ST.ekran&&e.target.id!=='ara'){ekranKapa();return}if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('th[data-sir]')){e.preventDefault();e.target.click();return}if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='Escape'){if(ST.ekran)ekranKapa();else if(HK.i!=null)hikayeKapa();else sec(null)}else if(k==='/'){e.preventDefault();$('#ara').focus()}else if(k===' '&&!ST.ekran&&!e.target.closest?.('button,a,summary')){e.preventDefault();oynat()}else if(k.toLowerCase()==='h'){if(!M[ST.mercek].ozel&&!M[ST.mercek].kat){ST.uc3=!ST.uc3;boyaHepsi()}}else if(!ST.ekran&&(k.startsWith('Arrow')||'qQeE+-'.includes(k)||k==='=')){e.preventDefault();Harita.tus[k==='='?'+':k.length===1?k.toLowerCase():k]=1}});
 addEventListener('keyup',e=>{const k=e.key;delete Harita.tus[k==='='?'+':k.length===1?k.toLowerCase():k]});addEventListener('blur',()=>{for(const k in Harita.tus)delete Harita.tus[k]});
 const mc=$('#miniC');let mb=0;const mg=e=>{const r=mc.getBoundingClientRect(),h=D.hex;Harita.git(h.x0+(e.clientX-r.left)/r.width*h.nc*h.w,h.y0+(1-(e.clientY-r.top)/r.height)*h.nr*1.5*h.r,Math.min(Harita.kam.d,45),true)};mc.addEventListener('pointerdown',e=>{mb=1;mc.setPointerCapture(e.pointerId);mg(e)});mc.addEventListener('pointermove',e=>mb&&mg(e));mc.addEventListener('pointerup',()=>mb=0);
 hashAc(adres);
 if(EK.eksik){bildir('Bazı veriler yüklenemedi. Sayfayı yenile.');clearTimeout(bildir.z);bildir.z=setTimeout(()=>$('#bildirim').classList.remove('on'),9000)}
 let tn=0;try{tn=localStorage.getItem('tanisti')}catch(e){}if(!tn&&!ilkAdres)karsilamaAc(true);
 /* geri tuşu ve aynı sekmeye yapıştırılan bağlantı */
 addEventListener('popstate',()=>{hashSus=1;try{if(ST.ekran)ekranKapa();if(HK.i!=null)hikayeKapa();ST.sec=null;const o=hashOku();dilUygula();sec(ST.sec);hashAc(o)}finally{hashSus=0}hashYaz()});
 window.hazir=true;
})();
