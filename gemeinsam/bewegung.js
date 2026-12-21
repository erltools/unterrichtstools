/* Kleine, sparsame Animationen für alle Seiten (Stil in bewegung.css).
   1) Gedrückt halten statt „Bist du sicher?“:  Bewegung.halten(knopf, function () { ...löschen... });
      Kurzes Tippen löst nichts aus, der Knopf sagt dann kurz „Gedrückt halten …“. Tastatur: Leertaste/Enter gedrückt halten.
   2) Gleitende Markierung für Fach-Knöpfe: am Container data-gleiter setzen. Die Markierung folgt dem Knopf mit aria-pressed="true"
      (die Seite schaltet aria-pressed wie bisher selbst um). Ist keiner gedrückt (z. B. beim Suchen), verschwindet sie.
   3) Bewegung.einblenden(element): kurzes Einblenden, z. B. für Kacheln, die durch einen Filter wieder sichtbar werden. */
(function () {
  var ruhig = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var HALTEZEIT = 1200;

  function halten(b, aktion, hinweis) {
    if (!b || b.dataset.haltenAn) return;
    b.dataset.haltenAn = '1';
    b.classList.add('halten');
    b.style.setProperty('--haltezeit', HALTEZEIT + 'ms');
    var text = b.textContent.trim();
    var label = document.createElement('span'); label.textContent = text;
    var fuell = document.createElement('span'); fuell.className = 'halten-fuellung'; fuell.setAttribute('aria-hidden', 'true');
    b.textContent = ''; b.appendChild(fuell); b.appendChild(label);
    b.setAttribute('aria-label', text + ' (gedrückt halten)');
    b.title = 'Gedrückt halten';
    var uhr = null, hinweisUhr = null, start = 0;
    function los(e) {
      if (uhr) return;
      if (e && e.pointerId != null && b.setPointerCapture) { try { b.setPointerCapture(e.pointerId); } catch (x) {} }
      clearTimeout(hinweisUhr); label.textContent = text;
      b.classList.remove('zurueck', 'fertig');
      void b.offsetWidth;
      b.classList.add('laeuft');
      start = Date.now();
      uhr = setTimeout(fertig, HALTEZEIT);
    }
    function abbrechen() {
      if (!uhr) return;
      clearTimeout(uhr); uhr = null;
      b.classList.remove('laeuft'); b.classList.add('zurueck');
      if (Date.now() - start < HALTEZEIT) {
        b.style.minWidth = b.offsetWidth + 'px'; // Knopf soll beim Hinweis nicht schmaler werden
        label.textContent = hinweis || 'Gedrückt halten …';
        hinweisUhr = setTimeout(function () { label.textContent = text; b.style.minWidth = ''; }, 1800);
      }
    }
    function fertig() {
      uhr = null;
      b.classList.remove('laeuft'); b.classList.add('zurueck', 'fertig');
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (x) {} }
      aktion();
    }
    b.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button === 0) los(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { b.addEventListener(t, abbrechen); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); los(); } });
    b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') abbrechen(); });
    b.addEventListener('blur', abbrechen);
  }

  function gleiter(box) {
    if (box.querySelector(':scope > .gleiter')) return;
    var g = document.createElement('span'); g.className = 'gleiter'; g.setAttribute('aria-hidden', 'true');
    box.insertBefore(g, box.firstChild);
    var erstes = true;
    function setzen(sofort) {
      var b = box.querySelector(':scope > button[aria-pressed="true"]');
      if (!b) { g.style.opacity = '0'; return; }
      var springen = sofort || erstes || ruhig.matches || g.style.opacity !== '1';
      if (springen) box.classList.add('sofort');
      g.style.width = b.offsetWidth + 'px';
      g.style.height = b.offsetHeight + 'px';
      g.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
      g.style.opacity = '1';
      if (springen) { void g.offsetWidth; box.classList.remove('sofort'); }
      erstes = false;
    }
    new MutationObserver(function () { setzen(false); }).observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    window.addEventListener('resize', function () { setzen(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setzen(true); });
    setzen(true);
  }

  function einblenden(el) {
    if (ruhig.matches || !el) return;
    el.classList.remove('einblenden'); void el.offsetWidth; el.classList.add('einblenden');
  }

  window.Bewegung = { halten: halten, einblenden: einblenden, gleiter: gleiter };
  function start() { document.querySelectorAll('[data-gleiter]').forEach(gleiter); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
