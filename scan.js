'use strict';
const OFFF='code,product_name,brands,nutriments';
const validOFF=p=>{const n=p&&p.nutriments||{};return !!(p&&p.product_name)&&['energy-kcal_100g','carbohydrates_100g','proteins_100g','fat_100g'].every(k=>n[k]!==undefined&&n[k]!==null&&n[k]!==''&&Number.isFinite(+n[k]))};
const offMap=p=>({id:id(),n:p.product_name+(p.brands?' ('+p.brands.split(',')[0]+')':''),k:+p.nutriments['energy-kcal_100g'],c:+p.nutriments.carbohydrates_100g,p:+p.nutriments.proteins_100g,f:+p.nutriments.fat_100g,basis:'100 g oder 100 ml – Packung prüfen',source:'Open Food Facts · ODbL · '+(p.code||'')});
async function offSearch(q){const r=await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=25&fields='+OFFF+'&search_terms='+encodeURIComponent(q),{signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error('http');return ((await r.json()).products||[]).filter(validOFF).map(offMap)}
async function offEan(code){const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields='+OFFF,{signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error('http');const j=await r.json();return j.status===1&&validOFF(j.product)?offMap(j.product):null}
async function bcScan(cb){let st,box,alive=true;const stop=()=>{alive=false;if(st)st.getTracks().forEach(t=>t.stop());if(box)box.remove()};
try{let Det=window.BarcodeDetector;try{await Det.getSupportedFormats()}catch{toast('Scanner wird einmalig nachgeladen (jsDelivr) …');Det=(await import('https://cdn.jsdelivr.net/npm/@undecaf/barcode-detector-polyfill@0.9.23/dist/main.js')).BarcodeDetectorPolyfill}
const d=new Det({formats:['ean_13','ean_8','upc_a','upc_e']});st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
box=document.createElement('div');box.style.cssText='position:fixed;inset:0;background:#000;z-index:30;display:flex;flex-direction:column';const v=document.createElement('video');v.setAttribute('playsinline','');v.muted=true;v.srcObject=st;v.style.cssText='flex:1;width:100%;object-fit:cover';const b=document.createElement('button');b.textContent='Abbrechen';b.className='danger';b.style.cssText='margin:16px;padding:14px';b.onclick=stop;box.append(v,b);document.body.appendChild(box);await v.play();
const cv=document.createElement('canvas');const loop=async()=>{if(!alive)return;try{if(v.videoWidth){cv.width=v.videoWidth;cv.height=v.videoHeight;cv.getContext('2d').drawImage(v,0,0);const codes=await d.detect(cv);if(codes.length){const c=codes[0].rawValue;stop();cb(c);return}}}catch{}setTimeout(loop,350)};loop()}
catch(e){stop();toast('Scan nicht möglich ('+(e.name||'Fehler')+'). Kamera erlauben oder EAN-Nummer eintippen.')}}

/* Auch zwischengespeicherte Startseiten laden die neue Suche vor der Anzeige. */
(function(){
  const previousRender=render;
  let loading=false;
  render=function(...args){
    if(typeof sqLocal==='function')return previousRender.apply(this,args);
    if(loading)return;
    loading=true;
    const script=document.createElement('script');
    const version=window.APP_VERSION||'2026.12.28-5';
    script.src='search.js?v='+encodeURIComponent(version);
    script.onload=()=>{loading=false;render.apply(this,args)};
    script.onerror=()=>{loading=false;script.remove();previousRender.apply(this,args);toast('Neue Suche konnte nicht geladen werden. Die bisherige Suche bleibt verfügbar. Bitte mit Internet erneut öffnen.')};
    document.body.appendChild(script);
  };
})();

