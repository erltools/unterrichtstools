/* Hell/Dunkel für die ganze Seite. Standard ist hell (nur wer selbst auf dunkel stellt, bekommt dunkel); die Wahl bleibt nur auf diesem Gerät gespeichert.
   Früh im <head> einbinden (ohne defer), damit beim Laden nichts aufblitzt:
   <script src="../gemeinsam/thema.js"></script>  plus  <link rel="stylesheet" href="../gemeinsam/thema.css">
   Hellmodus: <html data-thema="hell">. Seiten färben sich über :root[data-thema="hell"] { ... } um. */
(function () {
  var KEY = 'klassenkit-thema', d = document.documentElement;
  function gespeichert() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  // Alles außer einer gespeicherten Wahl „dunkel“ zählt als hell (auch: noch nie umgeschaltet)
  function hellOderDunkel(t) { return t === 'dunkel' ? 'dunkel' : 'hell'; }
  function anwenden(t) {
    t = hellOderDunkel(t);
    if (t === 'hell') d.setAttribute('data-thema', 'hell'); else d.removeAttribute('data-thema');
    // Sitzplan-Würfel hat eigene Farben und hört auf data-theme (light/dark)
    d.setAttribute('data-theme', t === 'hell' ? 'light' : 'dark');
  }
  anwenden(gespeichert());
  window.Thema = {
    aktuell: function () { return hellOderDunkel(gespeichert()); },
    setzen: function (t) {
      try { localStorage.setItem(KEY, t); } catch (e) {}
      anwenden(t);
      document.dispatchEvent(new CustomEvent('themawechsel', { detail: t }));
    }
  };
  // Jeder Knopf mit class="thema" schaltet um (siehe thema.css)
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.thema')) window.Thema.setzen(window.Thema.aktuell() === 'hell' ? 'dunkel' : 'hell');
  });
})();
