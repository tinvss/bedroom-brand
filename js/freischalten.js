// Was wann dazukommt: Extras melden sich einzeln und mit Abstand
/* ================= Freischalten ================= */
// Gemessen kamen in den ersten drei Minuten der Werkstatt elf Neuheiten auf einmal: Maschinen, Designer, Fälscher, Kartons,
// Aufträge, Tagesaufgaben. Der Kern (Material, Maschinen, Läden, Diebe) hat jetzt Vorrang, alles andere kommt der Reihe nach.
const EXTRAS=[
 {id:"marke",   ok:()=>S.sold>=60},
 {id:"karton",  ok:()=>S.sold>=100},
 {id:"auftrag", ok:()=>S.sold>=150&&S.floors.length>=2},
 {id:"heute",   ok:()=>S.sold>=250&&S.floors.length>=2},
 {id:"drop",    ok:()=>S.sold>=350&&S.floors.length>=3}];
const EXTRA_ABSTAND=120;   // Sekunden Spielzeit zwischen zwei Neuheiten
// Wer das Spiel schon kennt oder im zweiten Kapitel ist, bekommt alles sofort
const extraKenner=()=>S.exited||!!S.uhr||!!S.k3||!!trHat.meister;
// Stände von früher hatten schon alles. Das erkennt man an den Tagesaufgaben, die es dort seit dem ersten Tag in der Werkstatt gab.
const extraStand=()=>S.extra=S.extra||(S.heute||S.ruf?Object.fromEntries(EXTRAS.map(e=>[e.id,0])):{});
// In Nova Harbor ist alles neu: Häuser, Parkett, Rivalen, Hype. Gemessen kamen dort in den ersten fünf Minuten bis zu 31 Ereignisse.
// Aufgaben und Kartons fangen deshalb erst wieder an, wenn man angekommen ist.
const K3_EXTRA={karton:180, heute:360};
const extraDa=id=>!!S&&(S.k3?S.t-S.k3.t0>=(K3_EXTRA[id]||0):extraKenner()||extraStand()[id]!==undefined);
// Die Alarmkarte wird nur versteckt, ihr Inhalt bleibt stehen
const alarmAn=()=>!!$("alarm").innerHTML&&$("alarm").style.display!=="none";
let extraT=0;
function extraStep(dt){ extraT+=dt; if(extraT<1||!S) return; extraT=0;
  if(!S.factory||!S.tutDone||paused||extraKenner()||$("overlay").innerHTML||$("sheet").innerHTML||alarmAn()||S.t-(S.lastExplain??-99)<45) return;   // nie gleich nach einer Erklärung
  const E=extraStand(), e=EXTRAS.find(e=>E[e.id]===undefined); if(!e||!e.ok()) return;
  if(S.t-Math.max(0,...Object.values(E))<(Object.keys(E).length?EXTRA_ABSTAND:0)) return;
  E[e.id]=S.t; if(e.id==="karton") paketT=0; if(e.id==="auftrag") S.aufT=S.t+5; if(e.id==="drop") meldung(TX.x_dr_neu,TX.x_dr_tippen,false,dropSheet,shoeIcon("runner",28),dropGeht); }
