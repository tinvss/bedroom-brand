// Das Spiel als App: auf den Startbildschirm legen und ohne Netz spielen
/* ================= App ================= */
let appFrage=null;
const alsApp=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
// Android und Chrome geben eine Frage frei, die wir bei Bedarf zeigen. Safari kennt nur den Weg über "Teilen".
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); appFrage=e; });
addEventListener("appinstalled",()=>appFrage=null);
const istApple=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const appMoeglich=()=>!alsApp()&&(!!appFrage||istApple());
function appSheet(){ if(appFrage){ const f=appFrage; appFrage=null; f.prompt(); $("sheet").innerHTML=""; reopen=null; return; }
  reopen=null; openSheet(`<h3 data-still="1">${TX.x_app_titel}</h3><p>${TX.x_app_apple}</p><p>${TX.x_app_stand}</p>`); }
// Nach dem Laden bekommt der Helfer im Hintergrund die Liste aller Dateien dieser Seite und legt sie für unterwegs ab
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)) addEventListener("load",()=>{
  navigator.serviceWorker.register("sw.js").then(()=>navigator.serviceWorker.ready).then(r=>{
    const da=performance.getEntriesByType("resource").map(e=>e.name).filter(u=>u.startsWith(location.origin)||u.includes("fonts.g"));
    r.active.postMessage({art:"merken", seite:location.origin+location.pathname, dateien:da}); }).catch(()=>{}); });
