// Köylerimiz listesinden eklenen köyler Eski Adı haritasında aranıyor, kartı açılıyor mu: node saha_bak.mjs [taban]
import {chromium} from 'playwright-core';
const T=process.argv[2]||'http://localhost:8771/',b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
await Promise.all([['',"Mardin'de Harmantepe",'Harapmemo'],['','Diyarbakır Göçertepe','Hilar'],['en/','en','Telfeyiz']].map(async([d,_,q],i)=>{
 const s=await b.newPage({viewport:i?{width:1440,height:860}:{width:390,height:800}}),h=[];s.on('pageerror',e=>h.push(e.message));
 await s.goto(T+d+'eski-adi/');await s.waitForTimeout(5000);const f=s.frames().find(f=>/\/harita(\.html)?([?#]|$)/.test(f.url()))||s;
 for(const t of ['Haritaya geç','Haritaya gir','Haritayı aç','Enter the map','Open the map'])await f.getByRole('button',{name:t}).first().click({timeout:600}).catch(()=>{});
 await s.waitForTimeout(1500);const a=f.locator('input:visible').first();await a.fill(q).catch(e=>h.push('arama kutusu: '+e.message.slice(0,80)));await s.waitForTimeout(900);await a.press('Enter').catch(()=>{});await s.waitForTimeout(3000);
 console.log(d||'tr',q,'|',(await f.locator('body').innerText()).replace(/\s+/g,' ').slice(0,700),'| hata',h);await s.screenshot({path:`out/saha_${i}.jpg`,type:'jpeg',quality:80})}));
await b.close();
