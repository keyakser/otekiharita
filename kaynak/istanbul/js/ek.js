/* Ek veri dosyaları (data/ek/*.json): göstergeleri M'ye, noktaları ve zaman serilerini D'ye ekler. Biçim: scripts/EK_KURALLAR.md */
'use strict';
const EK={noktalar:[],seriler:[]};
/* gösterilmeyenler: ters yönlü sıra (res_sege_sira; skor zaten var), eski kopya seri (yabancı satış), tutmamış nüfus projeksiyonu; kaynak CSV'nin sayı biçimi bozuk (ağaç kaybı/kazanımı), kapsamı çok eksik (ünlü) ya da aynı ölçü uygulamada zaten var (geo_*) */
const EKDIS=['ibb_agac_kazanim','ibb_s_agac_kaybi','geo_unlu','geo_agac','geo_yapili','geo_rakim','geo_durak','geo_eczane','res_sege_sira','ibb_s_yabanci_konut','ibb_s_projeksiyon'];
const EKG=id=>/^ibb_(k_|ks_|evisi|tanisma)/.test(id)?'kadin':/^(kira|konut$|a_kiraci|a_komur|res_yab_|geo_airbnb|ibb_(kucuk_konut|buyuk_konut|konut_m2|isi_|asansor|balkon|kapali_otopark|gaz_mesken|su_abone))/.test(id)?'konutg':/^ibb_(sut|bal|kovan)$/.test(id)?'arazi':/^ibb_(wifi|muze|kultur_varlik|cozum|itfaiye|net_hiz)$/.test(id)?'ulasim':null;
async function ekYukle(){try{const L=await(await getir('data/ek/dizin.json')).json();await Promise.all(L.map(async f=>{try{EK[f]=await(await getir('data/ek/'+f)).json()}catch(e){EK.eksik=1;console.warn('ek veri atlandı',f,e)}}));EK.sira=L}catch(e){EK.sira=[];EK.eksik=1}}
const ekBirim=b=>v=>v==null||!isFinite(v)?'—':b.b==='pct'?pct(v,b.d??1):(b.on||'')+nf(v,b.d??0)+(b.son||(b.b==='tl'?' TL':''));
function ekKur(){for(const f of EK.sira||[]){const d=EK[f];if(!d)continue;
  for(const q of d.gostergeler||[]){if(M[q.id]||EKDIS.includes(q.id)||(!q.i&&!q.m))continue;const y=q.yil&&q.yil.length?q.yil.map(Number):null,n=z=>y?Math.max(0,y.indexOf(z)):0;
    LX[q.id]=[q.ad[0],q.ad[1],q.ad[2]||q.ad[0],q.ac?.[0]||'',q.ac?.[1]||q.ac?.[0]||''];
    const f_=ekBirim(q.birim||{b:'sayi'}),o={g:q.g,r:q.r||'su',tip:q.tip,k:[q.kaynak[0],q.kaynak[1]],lisans:q.kaynak[2]||'',f:q.r==='iki'?v=>(v>0?'+':'')+f_(v):f_,ek:1,hassas:!!q.hassas,log:q.log?1:0};
    if(y)o.y=y;if(q.r==='iki')o.orta=0;if(q.i)o.i=(i,z)=>q.i[n(z)]?.[i]??null;if(q.m)o.m=(i,z)=>q.m[n(z)]?.[i]??null;if(q.ga)o.ga=i=>q.ga[i]?[q.i?.[0]?.[i],...q.ga[i]]:null;if(q.ist)o.ist=z=>q.ist[n(z)]??null;g(q.id,o)}
  EK.noktalar.push(...(d.noktalar||[]).filter(k=>!EKDIS.includes(k.id)));EK.seriler.push(...(d.seriler||[]).filter(s=>!EKDIS.includes(s.id)))}
  for(const o of Object.values(M)){const y=EKG(o.id);if(y)o.g=y}EK.seriler.forEach(s=>{if(/^kira_|^ibb_s_konut|^res_s_yab/.test(s.id))s.g='konutg'});
  EK.noktalar.forEach(k=>{TX['k_'+k.id]=k.ad;KATS.push(k.id)})}
/* yeni başlıklar */
Object.assign(TX,{
g_konutg:['Konut ve kira','Housing and rent','Xanî û kirê'],g_kadin:['Kadın ve aile','Women and family','Jin û malbat'],d_konutg:['Kethüda','Steward of Homes','Kethuda'],d_kadin:['Bacılar Başı','Head of the Sisterhood','Serê xwişkan'],
g_saglik:['Sağlık','Health','Tenduristî'],g_ulasim:['Ulaşım ve hizmet','Transport and services','Hatûçûn û xizmet'],divan:['Divan','Council','Dîwan'],trend:['Eğilimler','Trends','Meyl'],tum:['Bütün veriler','All data','Hemû dane'],rapor:['Rapor','Report','Rapor'],
oyunKip:['Oyun haritası','Game map','Nexşeya lîstikê'],parsKip:['Parşömen','Parchment','Perşomen'],kuzey:['Kuzeye dön','Face north','Berê xwe bide bakur'],
d_arazi:['Haritacıbaşı','Cartographer','Serê nexşesazan'],d_nufus:['Nüfus Kâtibi','Keeper of the Census','Nivîskarê nifûsê'],d_koken:['Kervancıbaşı','Caravan Master','Serê karwanê'],d_egitim:['Müderris','Royal Scholar','Seyda'],d_ekonomi:['Hazinedar','Treasurer','Xezînedar'],d_siyaset:['Sandık Emini','Warden of the Ballot','Berpirsê sindoqê'],d_risk:['Mimarbaşı','Chief Architect','Serê mîmaran'],d_yasam:['Mahalle Muhtarı','Neighbourhood Warden','Muxtarê taxê'],d_saglik:['Hekimbaşı','Chief Physician','Serê hekîman'],d_ulasim:['Menzil Ağası','Master of Roads','Axayê rêyan']});
