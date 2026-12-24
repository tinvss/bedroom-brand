// Die Sammlung: Ab und zu schwebt ein Karton vom Himmel. Darin liegt immer ein Paar, das noch fehlt.
/* ================= Sammlung ================= */
// Überraschung ohne Glücksspiel: Es kostet nichts, nichts kommt doppelt, und wer einen Karton verpasst, bekommt bald den nächsten.
// [Kennung, Modell, Schuh, Leder, Sohle, Schnürsenkel]
const SERIEN=[
 {id:"strasse", paare:[["asphalt","runner","#4A4843","#8C877C","#FBF8F1","#E9B03A"],["zebra","court","#FBF8F1","#2B2926","#2B2926","#2B2926"],["ampel","hightop","#1F6B4F","#E9B03A","#E0472B","#FBF8F1"],
   ["taxi","runner","#E9B03A","#2B2926","#FBF8F1","#2B2926"],["ziegel","hightop","#A8492F","#E8C9A6","#F1E6D2","#FBF8F1"],["baustelle","court","#E8772E","#FBF8F1","#4A4843","#FBF8F1"]]},
 {id:"kiosk", paare:[["kaugummi","runner","#E79AA6","#FBE3E4","#FBF8F1","#FBF8F1"],["pistazie","court","#A9C27A","#F4EDE0","#8A5A35","#FBF8F1"],["ketchup","hightop","#D2372A","#F3C24B","#FBF8F1","#F3C24B"],
   ["blaubeere","runner","#33509E","#A9C4E8","#DCE6F2","#FBF8F1"],["lakritz","hightop","#2B2926","#D2372A","#2B2926","#D2372A"],["vanille","court","#F3E2B3","#8A5A35","#FBF8F1","#8A5A35"]]},
 {id:"wetter", paare:[["schnee","hightop","#F6F8F8","#BFD9E6","#A9CFE2","#7FB4D0"],["gewitter","runner","#46586B","#F2CB3D","#26313D","#F2CB3D"],["morgenrot","court","#EE8F6B","#F9D58A","#FBF1DC","#FBF8F1"],
   ["nebel","runner","#B9C1C2","#E3E7E5","#F4F4F0","#7E8889"],["hitze","hightop","#E0472B","#F2A03A","#F6D25B","#F6D25B"],["pfuetze","court","#2E8FA3","#BFE3E6","#1D5E6E","#FBF8F1"]]},
 {id:"nova", kap3:true, paare:[["goldhorn","hightop","#D3A72C","#F6E3A1","#2B2926","#2B2926"],["neon","runner","#1E2A33","#2FD0C8","#F0587A","#2FD0C8"],["marmor","court","#F1F0EC","#B4B7B8","#D3A72C","#D3A72C"],
   ["container","runner","#C4502E","#2F7F93","#33424E","#FBF8F1"],["beton","hightop","#9A9C98","#D2D3CE","#6B6E6C","#E0472B"],["mitternacht","court","#16283F","#F2CB3D","#F6E3A1","#F2CB3D"]]}];
const SAM_ALLE=SERIEN.flatMap(s=>s.paare.map(p=>({s,p}))), SAM_PLUS=0.02, SAM_KEY="bb.sammlung"+(testModus()?".test":"");
const PAKET_ERST=25, PAKET_NACH=45, PAKET_FLUG=15, FUND_ZEIT=4500;   // Sekunden bis zum ersten Karton, nach einem verpassten (wer keine will, sieht sie seltener), und so lange schwebt er
// Liegt wie die Trophäen neben dem Spielstand und bleibt in einem neuen Spiel
let samHat={}; try{ samHat=JSON.parse(localStorage.getItem(SAM_KEY))||{}; }catch(e){}
const samDa=p=>!!samHat[p[0]], samZahl=()=>SAM_ALLE.filter(x=>samDa(x.p)).length;
const samIn=s=>s.paare.filter(samDa).length, samVoll=s=>samIn(s)===s.paare.length;
// Jede volle Serie bringt für immer etwas mehr, bei Schuhen, Uhren und Mieten
const samFaktor=()=>1+SAM_PLUS*SERIEN.filter(samVoll).length;
Object.assign(SCHUHE,{werk_runner:RUNNER_ROH, werk_court:ENTWURF_ROH.court, werk_hightop:ENTWURF_ROH.hightop});   // wie sie aus der Werkstatt kommen, auch wenn der Spieler eigene entworfen hat
function samSvg(p,w,da){ const k=p[1], T=da?{f:p[2],d:mischSchwarz(p[2],.76),h:p[3],w:p[4],s:schattiert(p[4],.84),k:"#23211E",l:p[5]}:{f:"#DDD3C1",d:"#D3C8B4",h:"#E4DBCB",w:"#D3C8B4",s:"#CABFAA",k:"#C2B69F",l:"#D3C8B4"};
  // Auch farbiges Leder braucht seine Schnürsenkel, die der Court sonst in der Hauptfarbe trägt
  return `<svg width="${w}" height="${Math.round(w*.655)}" viewBox="8 1 232 152" style="flex:none">${schuhG("werk_"+k,null,da&&w>=60,T)}</svg>`; }

// Meist etwas aus der Serie, die am weitesten ist: Fast volle Serien sollen voll werden, nicht ewig einen Platz frei haben
function samZiehen(){ const frei=SAM_ALLE.filter(x=>!samDa(x.p)&&(!x.s.kap3||S.k3)); if(!frei.length) return null;
  const vorn=Math.max(...frei.map(x=>samIn(x.s))), L=Math.random()<.6?frei.filter(x=>samIn(x.s)===vorn):frei; return L[Math.floor(Math.random()*L.length)]; }
// Zählt nicht zum Umsatz, sonst würden davon auch die großen Preise steigen
const paketGeld=leer=>{ const n=wegRate()/60*(leer?20:8); return S.k3?Math.max(k3Rund(S.k3.budget*.004),k3Rund(n)):Math.max(20,Math.round(n/10)*10); };

let paket=null, paketT=PAKET_ERST, paketWeg=0, fundBis=0;
const KARTON=(auf)=>`<path d="M22 66h52v30H22z" fill="#C99A62"/><path d="M60 66h14v30H60z" fill="#A97B48"/><path d="M34 76h16v9H34z" fill="#FBF8F1"/>${auf?"":'<path d="M18 57h60v11H18z" fill="#E0472B"/><path d="M61 57h17v11H61z" fill="#B63520"/>'}`;
const PAKET_BILD=`<svg viewBox="0 0 96 100" width="86" height="90"><path d="M8 33L24 60M88 33L72 60M34 35L38 58M62 35L58 58" stroke="#1E1D1B" stroke-width="1.500" fill="none"/>
  <path d="M6 34C6 14 25 3 48 3S90 14 90 34C84 29 74 29 69 34C64 29 54 28 48 34C42 28 32 29 27 34C22 29 12 29 6 34Z" fill="#FBF8F1"/><path d="M27 34C27 18 36 5 48 3C25 3 6 14 6 34C12 29 22 29 27 34ZM69 34C69 18 60 5 48 3C36 5 41 20 48 34C54 28 64 29 69 34Z" fill="#E0472B"/>${KARTON()}</svg>`;
// Eins nach dem anderen: kein Karton bei Alarm oder während ein Kunde auf Antwort wartet
const paketFrei=()=>S&&S.factory&&S.tutDone&&extraDa("karton")&&!paused&&!alarmAn()&&!$("overlay").innerHTML&&!$("sheet").innerHTML&&!$("k3intro")&&!(tutOn&&(tutQ.length||tutI<TUT.length))&&!(S.k3&&(S.k3.auktion||S.k3.angriff||S.k3.ansicht==="par"));
function sammlungStep(dt){ const el=$("paket"), ok=paketFrei(), jetzt=performance.now();
  if(fundBis&&(jetzt>fundBis||$("overlay").innerHTML||$("sheet").innerHTML)){ fundBis=0; $("fund").classList.remove("an"); }
  el.classList.toggle("an",!!paket&&ok); if(!ok) return;
  if(!paket){ paketT-=dt; if(paketT>0||fundBis||trZeigtBis>jetzt||S.auftrag&&S.auftrag.phase==="angebot") return;
    paket={t:0,x:.12+Math.random()*.5}; el.innerHTML=PAKET_BILD; el.setAttribute("aria-label",TX.x_sa_karton); el.classList.add("an"); KLANG.paar(); }
  paket.t+=dt; if(paket.t>=PAKET_FLUG){ paket=null; paketT=PAKET_NACH*Math.pow(2,Math.min(2,paketWeg++)); el.classList.remove("an"); return; }
  const oben=obenFrei()+4, unten=innerHeight-$("unten").offsetHeight-170, w=Math.min(innerWidth,520), q=paket.t/PAKET_FLUG;
  el.style.transform=`translate(${Math.round((innerWidth-w)/2+paket.x*w+Math.sin(paket.t*1.1)*18)}px,${Math.round(oben+(unten-oben)*q)}px) rotate(${(Math.cos(paket.t*1.1)*5).toFixed(1)}deg)`;
  el.style.opacity=Math.min(1,paket.t*3,(PAKET_FLUG-paket.t)); }
function paketAuf(){ if(!paket) return; paket=null; paketWeg=0; paketT=120+Math.random()*60; $("paket").classList.remove("an");
  const x=samZiehen(), geld=paketGeld(!x); S.money+=geld; let bild, kopf, name, text, reihe="";
  if(x){ samHat[x.p[0]]=Date.now(); try{ localStorage.setItem(SAM_KEY,JSON.stringify(samHat)); }catch(e){}
    const n=samIn(x.s), voll=samVoll(x.s); bild=samSvg(x.p,150,true); kopf=voll?TX.x_sa_voll(TX.x_sa_serie[x.s.id]):TX.x_sa_neu; name=TX.x_sa_paar[x.p[0]];
    text=voll?TX.x_sa_plus:TX.x_sa_noch(x.s.paare.length-n,TX.x_sa_serie[x.s.id]); reihe=`<u>${x.s.paare.map((_,i)=>`<i class="${i<n?"an":""}"></i>`).join("")}</u>`;
    if(voll) KLANG.feier(); else KLANG.paar(); brumm(voll?[20,40,20]:20); }
  else { bild=`<svg viewBox="0 0 20 20" width="80" height="80"><circle cx="10" cy="10" r="9" fill="#E9B03A"/><circle cx="10" cy="10" r="5.500" fill="none" stroke="#B9801C" stroke-width="1.500"/></svg>`; kopf=TX.x_sa_karton; name="+"+zahl(geld); text=samZahl()<SAM_ALLE.length?TX.x_sa_nova:TX.x_sa_alle; KLANG.kasse(); }
  const el=$("fund"); el.innerHTML=`<div class="fb"><svg class="kt" viewBox="14 52 68 46">${KARTON(true)}</svg><div class="sch">${bild}</div></div><span>${kopf}</span><b>${name}</b>${reihe}<p>${text}${x?` · +${zahl(geld)}`:""}</p>`;
  el.classList.remove("an"); void el.offsetWidth; el.classList.add("an"); fundBis=performance.now()+FUND_ZEIT; hud(); }

const samOpt=()=>{ const s=SERIEN.filter(s=>!samVoll(s)&&(!s.kap3||S.k3)).sort((a,b)=>samIn(b)-samIn(a))[0], p=SAM_ALLE.filter(x=>samDa(x.p)).sort((a,b)=>samHat[b.p[0]]-samHat[a.p[0]])[0];
  return `<div class="opt" data-sammlung="1">${samSvg((p||SAM_ALLE[0]).p,64,!!p)}<div><b>${TX.x_sa_titel} ${samZahl()}/${SAM_ALLE.length}</b><span>${s&&p?TX.x_sa_noch(s.paare.length-samIn(s),TX.x_sa_serie[s.id]):TX.x_sa_opt}</span></div><em>›</em></div>`; };
function samSheet(){ reopen=null; openSheet(`<h3 data-still="1">${TX.x_sa_titel} ${samZahl()}/${SAM_ALLE.length}</h3><p>${TX.x_sa_text}</p>`+SERIEN.map(s=>
  `<p class="trkap samk"><b>${TX.x_sa_serie[s.id]}</b><span class="${samVoll(s)?"an":""}">${samVoll(s)?TX.x_sa_plus:s.kap3&&!S.k3?TX.x_sa_nurnova:samIn(s)+"/"+s.paare.length}</span></p><div class="samg">${s.paare.map(p=>`<div class="${samDa(p)?"an":""}">${samSvg(p,84,samDa(p))}<span>${samDa(p)?TX.x_sa_paar[p[0]]:"?"}</span></div>`).join("")}</div>`).join("")); }
