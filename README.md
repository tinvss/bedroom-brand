# Bedroom Brand

Ein Aufbauspiel fürs Handy. Vom Kinderzimmer zur Marke.

- Play in English: https://tinvss.github.io/bedroom-brand/
- Auf Deutsch spielen: https://tinvss.github.io/bedroom-brand/de.html

Hier liegt der fertige Stand zum Testen. Kein Build-Schritt, die Seiten laufen direkt.

- `index.html`, `de.html`: Gerüst pro Sprache, laden Texte und Code
- `text/en.js`, `text/de.js`: alle Texte, im Code als `TX.name`
- `js/`: der Code, für beide Sprachen gemeinsam, in Ladereihenfolge in den HTML-Dateien
- `css/spiel.css`: das Aussehen
- `app/`, `sw.js`: Symbol und Beschreibung für den Startbildschirm, Vorrat für das Spielen ohne Netz

Nach einer Änderung an `js/`, `text/` oder `css/` die Zahl hinter `?v=` in beiden HTML-Dateien hochzählen,
sonst zeigen Handys eine Weile noch die alte Fassung.

`js/marke.js` ist der Sneaker-Designer. Der Entwurf ersetzt den Runner in `js/sneaker.js`, und `{M}` in den Texten wird zum Namen der Marke.

`js/freischalten.js` legt fest, wann ein neuer Spieler welches Extra zum ersten Mal sieht: einzeln und mit zwei Minuten Abstand.

`js/entwurf.js` färbt Court und Hightop im Studio, freigeschaltet durch den zweiten und vierten eigenen Drop.

`js/sammlung.js` ist die Sammlung: 24 Paare in vier Serien aus Überraschungskartons. Sie liegt neben dem Spielstand und bleibt in einem neuen Spiel.

`js/teilen.js` malt das Bild zum Verschicken mit Schuh, Turm und Markenname. Es entsteht auf dem Gerät, hochgeladen wird nichts.

Die anonyme Statistik steckt in `js/zaehlen.js`. Die Zahlen stehen im Konto bei goatcounter.com, dessen Kürzel dort in `ZAEHL_KONTO` steht. Ohne Kürzel ist sie aus.

Zum Testen: `?test` in der Adresse zeigt Testknöpfe, `?test=k3` springt direkt zum Angebot für Kapitel 3,
`?test=finale` kurz vor das Finale.
Testspiele werden getrennt gespeichert und überschreiben den echten Spielstand nicht.
