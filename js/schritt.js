// Ein Rechenschritt des ganzen Spiels (alle 0,1 Sekunden)
/* ================= Hauptschritt ================= */
let towerTick=0;
// Wie weit der laufende Turmtakt schon ist, 0 bis 1. Damit zeichnen wir zwischen zwei Takten.
const taktPhase=()=>Math.max(0,Math.min(1,towerTick/TURM_TAKT));
// Netz gegen die Pleite: Wer kein Geld, keine Ware und seit einer Minute nichts verkauft hat, kommt aus eigener
// Kraft nicht zurück. Dann hilft die Nachbarschaft mit Material für zehn Paare und streicht die Schulden.
const HILFE_NACH=45, HILFE_STUECK=10;
function notHilfe(){
  const pleite=S.money<60&&(S.lager.leder<1||S.lager.gummi<1)&&!perMin("sold")&&!Object.values(S.fin).some(n=>n>0)&&!S.uhr&&S.sold>0;
  if(!pleite){ S.pleiteT=0; return; }
  S.pleiteT=(S.pleiteT||0)+DT; if(S.pleiteT<HILFE_NACH) return;
  S.pleiteT=0; S.money=Math.max(0,S.money);
  for(const k of ["leder","gummi"]) S.lager[k]=Math.max(S.lager[k],HILFE_STUECK);
  pop(HQ,TX.x_hilfe,"#1F7A55"); once("hilfe",TX.x_hilfe_titel,TX.x_hilfe_text); }
function step(){
  if(paused||!S) return;
  if(S.k3){ S.t+=DT; k3Step(); return; }   // Kapitel 3: Sohle und die Manufaktur sind verkauft, sie laufen nicht mehr
  S.t+=DT;
  towerTick+=DT; if(towerTick>=TURM_TAKT){ towerTick=0; towerStep(); if(S.uhr) werkStep(uhrWerk());   // Kapitel 2 läuft daneben
    // Lohn
    S.floors.forEach(F=>F.slots.forEach(m=>{ if(m&&m.t==="bench"&&(m.busy||m.out||m.cool>0)) S.money-=MACH.bench.wage*0.4/2; }));
  }
  // Umsatz pro Minute, langsam nachgezogen. Daran hängt, wie stark die Banden werden.
  // Ein einzelner guter Verkauf soll die Stadt nicht sofort aufschrecken, ein gutes Werk schon.
  S.uSchnitt=(S.uSchnitt||0)+(perMin('umsatz')-(S.uSchnitt||0))*DT/60;
  fwStep(); auftragStep(); dropStep(); cityStep(); lieferStep();   // die Modewoche zuerst: sonst schnappten die Läden ihr die Hightops weg
  boutiqueStep(); meisterStep();
  // Meilensteine
  if(!S.factory && S.sold>=FACTORY_AT){ S.factory=true; $("sheet").innerHTML=""; reopen=null;   // danach geht es im Turm weiter, nicht im offenen Fenster
    once("fac",TX.your_first_workshop,`<p style="font-size:15px;color:var(--ink)"><b>${FACTORY_AT}${TX.pairs_sold_your_bedroom}`); }
  if(S.factory && S.floors.length>=3 && !$("overlay").innerHTML) hint("resHint",[{id:21, el:()=>$("tForsch"), info:true, t:TX.three_floors_research_is}]);
  notHilfe();
  if(lagerSum()===0 && S.sold>3) once("empty",TX.your_storage_is_empty,`${TX.leather_and_rubber_are}`);
}
