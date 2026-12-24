// Wiederkommen: Einnahmen von unterwegs, drei Aufgaben am Tag und Dächer als Andenken
/* ================= Willkommen zurück ================= */
/* Früher stand die Fabrik still, sobald man wegsah, und beim Öffnen passierte nichts. Jetzt läuft sie auf
   Sparflamme weiter. Verlieren kann man dabei nichts: Keine Bande greift an, nichts verfällt, es gibt keine Serie,
   die reißt. Man soll gern wiederkommen und nicht aus Angst. */
const WEG_AB=5, WEG_MAX=6, WEG_TEMPO=120;      // ab so vielen Minuten; höchstens so viele Minuten voller Umsatz; nach so vielen Minuten sind zwei Drittel davon da
const wegAnteil=min=>WEG_MAX*(1-Math.exp(-min/WEG_TEMPO));
const wegRate=()=>S.k3?k3ProMin():S.factory?umsatzJetzt():0;
function wegGeld(min){ const n=wegRate()*wegAnteil(min); return n>=100000?Math.round(n/1000)*1000:Math.round(n/10)*10; }
let wegSeit=null, wegWartet=null;
// Zählt nicht zum Umsatz, sonst würden davon auch die großen Preise steigen
function wiederDa(seit){ if(!S||!seit) return; const min=(Date.now()-seit)/60000; if(!(min>=WEG_AB)) return;
  const n=wegGeld(min); if(n>0) S.money+=n; wegWartet={min,geld:n+((wegWartet||{}).geld||0)}; }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) wegSeit=Date.now(); else if(wegSeit){ wiederDa(wegSeit); wegSeit=null; } });
function wegSheet(){ const w=wegWartet; wegWartet=null; if(!w) return; reopen=null; const z=S.k3?null:zDran(), e=S.k3?k3EtDran():null;
  const naechst=z?TX.x_z[z.id][0]:e?TX.k3_et[e.id][0]:"";
  openSheet(`<div class="wegk" data-still="1"><svg viewBox="0 0 64 64" width="72" height="72"><circle cx="32" cy="32" r="30" fill="#FFE9B8"/><circle cx="32" cy="32" r="20" fill="#E9B03A"/><circle cx="32" cy="32" r="14" fill="none" stroke="#C98A1B" stroke-width="3.500"/></svg><h3>${TX.x_weg_titel}</h3><p>${TX.x_weg_dauer(w.min)}</p>${w.geld?`<strong>+${zahl(w.geld)}</strong><p>${TX.x_weg_text}</p>`:""}</div>
    ${naechst?`<div class="opt haupt" data-weiter="1"><div><b>${naechst}</b><span>${TX.x_weg_weiter}</span></div><em>›</em></div>`:""}${heuteAn()?heuteOpt():""}`,()=>{
    const b=document.querySelector("[data-weiter]"); if(b) b.onclick=()=>{ if(z&&!zStand().da[z.id]) zielZeig(z); else { $("sheet").innerHTML=""; } };
    heuteKnopf(); });
  if(w.geld) KLANG.feier(); }

/* ================= Drei Aufgaben am Tag ================= */
// wert zählt etwas, das nur steigt. Die Aufgabe merkt sich den Stand am Anfang und will soundso viel mehr.
const TAGWERK={
 verkauf:{geht:()=>!S.k3, wert:()=>S.sold, menge:()=>Math.max(20,Math.min(300,Math.round(perMin("sold")*8/10)*10))},
 umsatz: {geht:()=>S.k3?k3ProMin()>0:true, wert:()=>S.earned, menge:()=>{ const n=wegRate()*8; return S.k3?Math.max(200000,Math.round(n/100000)*100000):Math.max(500,Math.round(n/100)*100); }},
 auftrag:{geht:()=>aufOffen(), wert:()=>S.ruf||0, menge:()=>2},
 diebe:  {geht:()=>!S.k3&&S.awake&&S.posts.length>0, wert:()=>S.gefasst||0, menge:()=>5},
 forschen:{geht:()=>!S.k3&&!S.uhr&&S.floors.length>=3&&!allResearched(), wert:()=>resFertig(), menge:()=>1},
 ziel:   {geht:()=>!S.k3&&ZIELE.some(z=>!zStand().da[z.id]), wert:()=>Object.keys(zStand().da).length, menge:()=>1},
 uhren:  {geht:()=>!S.k3&&!!S.uhr&&boutiquen().some(b=>b.verkauft>0), wert:()=>boutiquen().reduce((a,b)=>a+(b.verkauft||0),0), menge:()=>5},
 haus:   {geht:()=>!!S.k3&&!trFinale(), wert:()=>S.k3.kaeufe||0, menge:()=>2},
 umbau:  {geht:()=>!!S.k3&&k3Meine().some(b=>k3RenoPreis(b)!==null), wert:()=>S.k3.renoZahl||0, menge:()=>2},
 aktie:  {geht:()=>!!S.k3, wert:()=>S.k3.plusZahl||0, menge:()=>2}};
const tagHeute=()=>{ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
const ST_KEY="bb.stempel"+(testModus()?".test":"");
// Stempel liegen wie die Trophäen neben dem Spielstand und bleiben in einem neuen Spiel
let stempel={n:0,tag:"",dach:0}; try{ stempel=Object.assign(stempel,JSON.parse(localStorage.getItem(ST_KEY))||{}); }catch(e){}
const stempelSichern=()=>{ try{ localStorage.setItem(ST_KEY,JSON.stringify(stempel)); }catch(e){} };
const heuteAn=()=>!!S&&extraDa("heute")&&S.factory&&S.tutDone&&!!S.heute&&S.heute.a.length>0;
const tagNeu=id=>({id,k3:!!S.k3,von:TAGWERK[id].wert(),n:TAGWERK[id].menge()});
const tagStand=a=>Math.max(0,Math.min(a.n,TAGWERK[a.id].wert()-a.von));
const tagLohn=()=>{ const n=wegRate()*1.5; return S.k3?Math.max(50000,Math.round(n/10000)*10000):Math.max(100,Math.round(n/50)*50); };
function tagStep(){ if(!S.factory||!S.tutDone||!extraDa("heute")) return; const t=tagHeute();
  const frei=weg=>Object.keys(TAGWERK).filter(k=>TAGWERK[k].geht()&&!weg.includes(k)).sort(()=>Math.random()-.5);
  if(!S.heute||S.heute.tag!==t){ const erst=!S.heute&&!(S.extra||{}).heute, w=frei([]); if(w.includes("verkauf")) w.sort((a,b)=>(b==="verkauf")-(a==="verkauf"));
    S.heute={tag:t,a:w.slice(0,3).map(tagNeu)}; if(!erst||S.sold>100) meldung(TX.x_tag_neu,TX.x_tag_titel,true,heuteSheet); return; }
  const H=S.heute;
  // Was nicht mehr geht, etwa nach dem Umzug in ein neues Kapitel, wird getauscht. Die Einnahmen immer: Ein Ziel aus der
  // Werkstatt wäre in Nova Harbor nach einer Sekunde geschafft und brächte trotzdem den großen Lohn. Fehlt eine Aufgabe, kommt sie nach.
  H.a.forEach((a,i)=>{ if(!a.da&&(!TAGWERK[a.id].geht()&&tagStand(a)<a.n||a.id==="umsatz"&&!!a.k3!==!!S.k3)){ const k=frei(H.a.map(x=>x.id))[0]; H.a[i]=k?tagNeu(k):null; } });
  H.a=H.a.filter(Boolean); if(H.a.length<3){ const k=frei(H.a.map(x=>x.id))[0]; if(k&&!H.fertig) H.a.push(tagNeu(k)); }
  for(const a of H.a) if(!a.da&&tagStand(a)>=a.n){ a.da=true; const n=tagLohn(); S.money+=n; meldung(TX.x_tag_text(a.id,a.n),`${TX.x_tag_geschafft} +${zahl(n)}`,false,heuteSheet); }
  if(!H.fertig&&H.a.length&&H.a.every(a=>a.da)){ H.fertig=true;
    if(stempel.tag!==t){ stempel.tag=t; stempel.n++; stempelSichern(); const neu=DAECHER.some(d=>d.ab===stempel.n); meldung(neu?TX.x_tag_dach:TX.x_tag_stempel(stempel.n),TX.x_tag_alle,false,heuteSheet); } } }

// Für die Stempel gibt es Dächer. Die ändern nichts am Spiel, aber jeder sieht sofort, wessen Haus das ist.
const DAECHER=[{ab:0,f:"#B9503A",d:"#8C3827"},{ab:1,f:"#3F7FB5",d:"#2B5A84"},{ab:3,f:"#3F8F6A",d:"#2A664A"},{ab:6,f:"#1E7F86",d:"#1B5E66"},{ab:10,f:"#D9A02F",d:"#A5741A"},{ab:15,f:"#1E1D1B",d:"#131F2E",sterne:true}];
const dachFarbe=()=>{ const d=DAECHER[stempel.dach]; return d&&d.ab<=stempel.n?d:DAECHER[0]; };
function heuteOpt(){ const n=S.heute.a.filter(a=>a.da).length; return `<div class="opt" data-heute="1"><div><b>${TX.x_tag_titel}</b><span>${TX.x_tag_von(n,S.heute.a.length)}</span></div><em>›</em></div>`; }
function heuteKnopf(){ const b=document.querySelector("[data-heute]"); if(b) b.onclick=heuteSheet; }
function heuteSheet(){ if(!heuteAn()) return; reopen=null; const naechst=DAECHER.find(d=>d.ab>stempel.n);
  openSheet(`<h3 data-still="1">${TX.x_tag_titel}</h3><p>${S.heute.fertig?TX.x_tag_morgen:TX.x_tag_lohn(zahl(tagLohn()))}</p>`+S.heute.a.map(a=>{ const s=a.da?a.n:tagStand(a);
    return `<div class="tagz ${a.da?"an":""}"><i>${a.da?ZEICHEN.haken:""}</i><div><b>${TX.x_tag_text(a.id,a.n)}</b><u><s style="width:${s/a.n*100}%"></s></u></div><em>${zahl(s)}/${zahl(a.n)}</em></div>`; }).join("")+
    `<p class="trkap">${TX.x_dach_titel}</p><div class="daecher">${DAECHER.map((d,i)=>{ const auf=d.ab<=stempel.n; return `<button data-dach="${i}" ${auf?"":"disabled"} class="${d===dachFarbe()?"an":""}" aria-label="${TX.x_dach_titel} ${i+1}"><svg viewBox="0 0 48 30"><path d="M2 26L24 4l22 22z" fill="${d.f}"/><path d="M2 26h44v3H2z" fill="${d.d}"/>${d.sterne?`<path d="M20 16h2M28 20h2M23 22h2M24 10h2" stroke="#FFE79A" stroke-width="2"/>`:""}</svg><span>${auf?"":d.ab}</span></button>`; }).join("")}</div>
    <p>${S.k3?TX.x_dach_k3:naechst?TX.x_dach_noch(naechst.ab-stempel.n):TX.x_dach_alle}</p>${appMoeglich()?`<div class="opt" data-app="1"><div><b>${TX.x_app_titel}</b><span>${TX.x_app_s}</span></div><em>›</em></div>`:""}`,()=>{
    document.querySelectorAll("[data-dach]").forEach(b=>b.onclick=()=>{ stempel.dach=+b.dataset.dach; stempelSichern(); heuteSheet(); });
    const ap=document.querySelector("[data-app]"); if(ap) ap.onclick=appSheet; }); }

// Einmal pro Sekunde. Das Fenster wartet, bis nichts anderes offen ist und niemand mitten im Tutorial steckt.
let rkT=0;
function rueckkehrStep(dt){ rkT+=dt; if(rkT<1||!S) return; rkT=0; if($("overlay").innerHTML||$("k3intro")) return; tagStep();
  if(wegWartet&&!$("sheet").innerHTML&&!(tutOn&&(tutQ.length||tutI<TUT.length))){ if(wegWartet.geld||S.factory) wegSheet(); else wegWartet=null; } }
