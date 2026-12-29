// Schwache Handys: Auflösung der Leinwand senken, wenn das Bild ruckelt
/* ================= Bildrate ================= */
// Gemalt wird höchstens doppelt so fein wie die Seite. Kommt ein Handy damit unter rund 26 Bilder
// pro Sekunde, geht es eine Stufe gröber. Die Schwelle liegt bewusst über 33 ms: Im Stromsparmodus
// begrenzt das iPhone auf 30 Bilder, und daran ändert eine gröbere Leinwand nichts.
const DICHTE=[2,1.6,1.25], DICHTE_LAHM=0.038, DICHTE_ZEIT=3, DICHTE_GEWINN=0.88;
// Beim Laden ruckelt es überall. Deshalb zählen die ersten Sekunden nicht, und erst zwei lahme Messungen hintereinander gelten.
const DICHTE_ANLAUF=8;
let dichteStufe=0, dichteT=0, dichteN=0, dichteLauf=0, dichteLahm=0, dichteVorher=0, dichteFest=false;
const bildDichte=()=>Math.min(DICHTE[dichteStufe],window.devicePixelRatio||1);
function dichteSetze(i){ dichteStufe=i; if(S&&!S.k3&&(view==="stadt"||PC)) size(); }   // Turm und Skyline messen sich vor jedem Bild selbst
function dichteStep(dt){ if(dichteLauf<DICHTE_ANLAUF){ dichteLauf+=dt; return; }
  if(dichteFest||dt>=0.25){ dichteT=dichteN=0; return; }   // Lücken über 0,25 s sind Pausen des Browsers
  dichteT+=dt; dichteN++; if(dichteT<DICHTE_ZEIT) return;
  const schnitt=dichteT/dichteN; dichteT=dichteN=0;
  // Hat die letzte Stufe nichts gebracht, liegt es nicht am Malen: zurück zum scharfen Bild und dabei bleiben
  if(dichteVorher){ const lohnt=schnitt<dichteVorher*DICHTE_GEWINN; dichteVorher=0; if(!lohnt){ dichteSetze(dichteStufe-1); dichteFest=true; return; } }
  dichteLahm=schnitt<DICHTE_LAHM?0:dichteLahm+1; if(dichteLahm<2) return; dichteLahm=0;
  if(DICHTE[dichteStufe+1]===undefined||(window.devicePixelRatio||1)<=DICHTE[dichteStufe+1]){ dichteFest=true; return; }
  dichteVorher=schnitt; dichteSetze(dichteStufe+1); }
