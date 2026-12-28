'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),id=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2),round=(n,d=1)=>Number((+n||0).toFixed(d));
function day(d=new Date()){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const KEY='pfotenkueche-v3',BASE={version:3,settings:{name:'',kcal:1800,c:25,p:100,f:140,water:2000,points:30,gramsPerPoint:60,humor:true,twilight:true,goal:'',reward:'',targetDays:4,remind:false},foods:[],recipes:[],logs:[],waters:[],weights:[],plans:[],pantry:[],checks:{},goals:{},notes:{},photos:{}};
let S=structuredClone(BASE),storageOK=true;try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(S,JSON.parse(raw));S.settings=Object.assign({},BASE.settings,S.settings)}catch(e){storageOK=false}
if(!S.foods.length)S.foods=FOOD;
function seed(){const make=(n,device,meal,ings,text)=>({id:id(),n,device,meal,servings:2,yield:0,ingredients:ings.map(([i,g])=>({food:structuredClone(FOOD[i]),g})),text,liked:0,photo:'',minutes:20,sample:true});S.recipes=[
make('Zucchini-Käse-Gratin','Airfryer','Abend',[[5,400],[9,100],[10,80]],'Zucchini schneiden, mit Frischkäse und Käse in einer geeigneten Form garen. Zeit und Temperatur nach Gerätehandbuch und Gargrad wählen. Zutaten für 2 Portionen.'),
make('Brokkoli-Frischkäse-Suppe','Thermomix','Mittag',[[6,400],[10,100],[1,15]],'Brokkoli mit Wasser oder passender Brühe garen, Frischkäse zugeben, nach Gerätehandbuch sicher pürieren. Zusätzliche Brühe separat erfassen. Zutaten für 2 Portionen.'),
make('Hähnchen mit Zucchini','Airfryer','Abend',[[3,350],[5,400],[2,15]],'In geeigneten Stücken zubereiten. Rohes Geflügel getrennt verarbeiten; sichere Durchgarung mit Thermometer nach anwendbarer Anleitung prüfen. Keine validierte Zeit-/Temperaturvorgabe.'),
make('Gurken-Frischkäse-Snack','Ohne Gerät','Snack',[[14,300],[10,80]],'Gurke schneiden, Frischkäse als Dip servieren.'),
make('Joghurt mit Walnüssen','Ohne Gerät','Snack',[[15,200],[16,30]],'Joghurt und gehackte Nüsse mischen.'),
make('Pilz-Käse-Rührei','Pfanne','Frühstück',[[0,240],[17,150],[9,50],[1,10]],'Pilze in Butter garen, Eier zugeben und vollständig stocken lassen. Käse unterheben.')];}
function addSamples(silent){let nf=0,nr=0;for(const e of EXTRA)if(!S.foods.some(f=>f.n===e[0])){S.foods.push({id:id(),n:e[0],k:e[1],c:e[2],p:e[3],f:e[4],source:'Lokaler Richtwert – Packung prüfen',basis:'100 g'});nf++}
for(const s of SAMPLES){if(S.recipes.some(r=>r.n===s[0]))continue;const ing=s[5].map(([n,g])=>({food:structuredClone(S.foods.find(f=>f.n===n)),g}));if(ing.some(i=>!i.food))continue;S.recipes.push({id:id(),n:s[0],device:s[1],meal:s[2],minutes:s[3],servings:s[4],yield:0,ingredients:ing,text:s[6],liked:0,photo:'',sample:true});nr++}
save();if(!silent){toast(nr+' Rezepte und '+nf+' Lebensmittel ergänzt.');render()}}
if(!localStorageSafeHas()&&!S.recipes.length){seed();addSamples(true)}function localStorageSafeHas(){try{return !!localStorage.getItem(KEY)}catch{return false}}
function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',4500)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));storageOK=true;return true}catch(e){storageOK=false;toast('Speicher fehlgeschlagen. Bitte Sicherung exportieren; Fotos ggf. verkleinern.');return false}}
let tab='Heute',date=day(),query='',hits=[],edit=null,photoTemp='',quoteIndex=0,foodSelect=null;
const totals=arr=>arr.reduce((a,x)=>{for(const k of ['k','c','p','f'])a[k]+=(+x[k]||0);return a},{k:0,c:0,p:0,f:0});
function recipeTotal(r){return totals(r.ingredients.map(i=>Object.fromEntries(['k','c','p','f'].map(k=>[k,(+i.food[k]||0)*i.g/100]))))}
const scale=(v,f)=>Object.fromEntries(['k','c','p','f'].map(k=>[k,(+v[k]||0)*f]));
function portion(r){return scale(recipeTotal(r),1/r.servings)}
function logs(d=date){return S.logs.filter(x=>x.d===d)}function stats(d=date){return totals(logs(d))}function pts(v){return v.k/S.settings.gramsPerPoint}
function macros(v){return `${round(v.k,0)} kcal · KH ${round(v.c)} g · Eiweiß ${round(v.p)} g · Fett ${round(v.f)} g`}
function field(label,key,value,type='text',extra=''){return `<label>${label}<input id="${key}" type="${type}" value="${esc(value)}" ${extra}></label>`}
function select(label,key,values,value){return `<label>${label}<select id="${key}">${values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`}
const devices=['Thermomix','Airfryer','Pfanne','Ofen','Ohne Gerät'],meals=['Frühstück','Mittag','Abend','Snack'];
function pic(r){return r.photo?`<img class="food" src="${esc(r.photo)}" alt="Eigenes Foto: ${esc(r.n)}">`:'<div class="placeholder" aria-label="Platzhalter, kein Rezeptfoto">🍽️</div>'}
function nav(){const tabs=['Heute','Essen','Rezepte','Plan','Vorrat','Motivation','Daten'];$('#nav').innerHTML=tabs.map(t=>`<button class="${tab===t?'active':''}" onclick="go('${t}')">${t}</button>`).join('')}
function go(t){tab=t;edit=null;render();window.scrollTo(0,0)}
function render(){nav();$('#main').innerHTML=(!storageOK?'<section class="notice">Browserspeicher nicht verfügbar oder voll. Daten jetzt exportieren.</section>':'')+({Heute:home,Essen:foodPage,Rezepte:recipesPage,Plan:planPage,Vorrat:pantryPage,Motivation:motivation,Daten:dataPage}[tab])()}
