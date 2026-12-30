// İngilizce sayfaları sınar: node en_sina.mjs <harita…>  (sunucu: http://localhost:8771/ = yayin/)
// Hata, taşma, bozuk yazı ve ekranda kalmış Türkçe satırları bildirir; ekran görüntüsü out/en_<ad>_*.jpg
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars']});
const TR=/(^|[^\p{L}])(ve|bir|ile|için|olan|olarak|daha|çok|yılında|yılı|yıl|ilin|ilçe|ilçesi|ili|kişi|kişiyi|köy|köyü|göre|bu|kaynak|var|yok|değil|sonra|önce|arasında|kadar|gibi|oldu|edildi|hepsi|göster|aç|kapat|nerede|hangi|kaç|bugün|bilinmiyor|yaklaşık|binden|milyon|bin|toplam|en az|il)(?=$|[^\p{L}])/iu;
let kotu=0;const hata=(...a)=>{kotu++;console.log('HATA',...a)};
const SIRA=process.argv.slice(2);await Promise.all([1,2,3,4,5].map(async()=>{for(let k;k=SIRA.shift();)await(async k=>{const kal=new Map();
 for(const w of[1440,390]){const c=await b.newContext({viewport:{width:w,height:w>700?900:844},isMobile:w<700,hasTouch:w<700}),s=await c.newPage();s.setDefaultTimeout(20000);const ad=k+' '+w;
  s.on('pageerror',e=>hata(ad,e.message));s.on('console',m=>m.type()==='error'&&hata(ad,m.text().slice(0,200)));s.on('response',r=>r.status()>399&&hata(r.status(),r.url()));
  const topla=async n=>{const t=await s.evaluate(()=>[...new Set([...document.querySelectorAll('main,.hs-alt')].flatMap(m=>[m.innerText,...[...m.querySelectorAll('[aria-label],[title],[placeholder]')].flatMap(e=>['aria-label','title','placeholder'].map(a=>e.getAttribute(a)||''))]).join('\n').split('\n').map(x=>x.trim()).filter(Boolean))]);
   for(const x of t){if(TR.test(x)&&!kal.has(x))kal.set(x,n);if(/undefined|\bNaN\b|\[object|Infinity/.test(x))hata(ad,n,'bozuk yazı',x.slice(0,120))}
   const f=await s.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(f>0)hata(ad,n,'taşma',f)};
  try{await s.goto('http://localhost:8771/en/'+k+'/');await s.waitForTimeout(2500);if(await s.evaluate(()=>document.documentElement.lang)!=='en')hata(ad,'html lang');await topla('açılış');
   await s.screenshot({path:`out/en_${k}_${w}.jpg`,type:'jpeg',quality:75});await s.screenshot({path:`out/en_${k}_${w}_tam.jpg`,type:'jpeg',quality:50,fullPage:true});
   const B=s.locator('.kimlik .sec button');for(let i=0;i<await B.count();i++){if(!await B.nth(i).isVisible())continue;await B.nth(i).click();await s.waitForTimeout(250);await topla('görünüm '+i)}
   await B.first().click().catch(()=>{});
   if(await s.locator('.ara input').count())for(const q of['Van','Muş','Sivas','İzmir']){await s.fill('.ara input',q);const r=s.locator('.sonuc button').first();if(await r.count()){await r.click();await s.waitForTimeout(300);await topla(q)}}
   const N=await s.evaluate(()=>window.NH?.P?.length||0);for(let i=0;i<Math.min(N,60);i++){await s.evaluate(i=>NH.ac(NH.P[Math.floor(i*NH.P.length/Math.min(NH.P.length,60))]),i);await topla('kart')}
   if(w>700){const T=s.locator('#t tbody .bag').first();if(await T.count()){await T.click();await s.waitForTimeout(300);await topla('tablo')}const y=s.locator('.oynat');if(await y.count()&&await y.isVisible()){await y.click();await s.waitForTimeout(900);await topla('oynatma')}}
  }catch(e){hata(ad,e.message.slice(0,200))}await c.close()}
 console.log(`${k}: ${kal.size} satırda Türkçe kalmış olabilir`);for(const[x,n]of[...kal].slice(0,40))console.log('   ['+n+']',x.slice(0,170))})(k)}));
await b.close();console.log(kotu?kotu+' sorun':'HATA YOK');
