// Hält das Spiel für unterwegs bereit. Seiten kommen immer zuerst aus dem Netz, damit niemand auf einer alten Fassung hängt.
// Dateien mit ?v= ändern sich nie, ohne dass die Zahl steigt, deshalb dürfen sie aus dem Vorrat kommen.
const VORRAT="bedroom-brand";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("message",e=>{ const d=e.data; if(!d||d.art!=="merken") return;
  e.waitUntil(caches.open(VORRAT).then(async c=>{
    const seiten=d.seite.endsWith("/")?[d.seite,d.seite+"index.html"]:[d.seite];   // die App startet mit index.html, im Browser steht nur der Ordner
    await Promise.all([...seiten,...d.dateien].map(async u=>{ if(!seiten.includes(u)&&await c.match(u)) return; try{ const r=await fetch(u); if(r.ok||r.type==="opaque") await c.put(u,r); }catch(x){} }));
    const v=(d.dateien.find(u=>/[?]v=\d+/.test(u))||"").match(/v=(\d+)/); if(!v) return;
    // Die andere Sprache liegt vielleicht noch in der alten Fassung im Vorrat. Ohne ihre Dateien bliebe sie offline leer, also erst auffrischen.
    let alles=true;
    for(const k of await c.keys()){ const u=new URL(k.url); if(u.origin!==self.location.origin||u.search||seiten.includes(k.url)||!/(\/|\.html)$/.test(u.pathname)) continue;
      try{ const r=await fetch(k.url); if(!r.ok){ await c.delete(k); continue; } const h=await r.clone().text();
        for(const x of h.matchAll(/(?:src|href)="([^"]+[?]v=\d+)"/g)){ const d=new URL(x[1],k.url).href; if(!await c.match(d)){ const q=await fetch(d); if(q.ok) await c.put(d,q); else alles=false; } }
        await c.put(k.url,r); }catch(x){ alles=false; } }
    if(!alles) return;   // Netz weg: lieber nächstes Mal aufräumen
    for(const k of await c.keys()){ const m=k.url.startsWith(self.location.origin)&&k.url.match(/[?]v=(\d+)/); if(m&&+m[1]<+v[1]) await c.delete(k); } })); });
self.addEventListener("fetch",e=>{ const q=e.request; if(q.method!=="GET") return; const u=new URL(q.url);
  const fest=(u.origin===self.location.origin&&u.searchParams.has("v"));
  if(fest) e.respondWith(caches.match(q).then(t=>t||fetch(q)));
  else if(u.origin===self.location.origin&&u.pathname.startsWith(new URL(self.registration.scope).pathname)) e.respondWith(fetch(q).catch(()=>caches.match(q.mode==="navigate"?u.origin+u.pathname:q).then(async t=>t||(q.mode==="navigate"&&await caches.match(self.registration.scope+"index.html"))||Response.error()))); });
