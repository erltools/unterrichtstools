/* Gemeinsamer Teilen-Knopf (Link + QR-Code) für Spiele, die Schüler selbst ausprobieren können.
   Braucht ../gemeinsam/qrcode.js und ../gemeinsam/teilen.css. Jeder Knopf mit data-teilen="Titel"
   öffnet das Fenster. Geteilt wird die Seite ohne #-Teil und ohne ?-Teil, außer der Knopf hat
   data-teilen-link="…" (z. B. Link mit Einstellungen). Aus dem Code: teilenZeigen(titel, url, hinweis).
   Beim Schließen feuert document das Ereignis 'teilenzu' (z. B. um ein pausiertes Spiel fortzusetzen). */
(function () {
  var SYMBOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 11v8.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V11"/></svg>';
  var fenster, link = '', name = '';

  function baue() {
    fenster = document.createElement('div');
    fenster.className = 'teilen-fenster'; fenster.hidden = true;
    fenster.setAttribute('role', 'dialog'); fenster.setAttribute('aria-modal', 'true');
    fenster.innerHTML = '<div class="inhalt"><h2></h2><p class="hinweis">QR-Code scannen oder Link schicken</p>' +
      '<div class="qr"></div><div class="url"></div><div class="reihe">' +
      '<button type="button" class="primaer" data-t="kopieren">Link kopieren</button>' +
      '<button type="button" data-t="senden" hidden>Senden …</button>' +
      '<button type="button" data-t="zu">Schließen</button></div></div>';
    document.body.appendChild(fenster);
    fenster.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) { if (!e.target.closest('.qr, .url, h2, .hinweis')) zu(); return; }
      if (b.dataset.t === 'zu') zu();
      else if (b.dataset.t === 'kopieren') kopieren(b);
      else if (b.dataset.t === 'senden') navigator.share({ title: name, url: link }).catch(function () {});
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !fenster.hidden) zu(); });
  }
  function zu() {
    if (fenster.hidden) return;
    fenster.hidden = true;
    document.dispatchEvent(new CustomEvent('teilenzu'));
  }

  function zeige(titel, url, hinweis) {
    if (!fenster) baue();
    link = url || location.href.split('#')[0].split('?')[0]; name = titel || document.title;
    fenster.querySelector('.hinweis').textContent = hinweis || 'QR-Code scannen oder Link schicken';
    var svg = '';
    try { var qr = qrcode(0, 'M'); qr.addData(unescape(encodeURIComponent(link)), 'Byte'); qr.make(); svg = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
    catch (e) { svg = '<p style="color:#000">QR-Code konnte nicht erzeugt werden.</p>'; }
    fenster.querySelector('h2').textContent = name;
    fenster.querySelector('.qr').innerHTML = svg;
    fenster.querySelector('.url').textContent = link.replace(/^https?:\/\//, '');
    fenster.querySelector('[data-t="kopieren"]').textContent = 'Link kopieren';
    fenster.querySelector('[data-t="senden"]').hidden = !navigator.share;
    fenster.hidden = false;
  }

  function kopieren(b) {
    function fertig(ok) { b.textContent = ok ? 'Kopiert ✓' : 'Kopieren ging nicht'; }
    function rueckfall() {
      var t = document.createElement('textarea'); t.value = link; t.setAttribute('readonly', '');
      t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t);
      t.select(); t.setSelectionRange(0, link.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); fertig(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { fertig(true); }, rueckfall);
    else rueckfall();
  }

  function symbole() {
    var k = document.querySelectorAll('.teilen-knopf:not([data-symbol])');
    for (var i = 0; i < k.length; i++) { k[i].insertAdjacentHTML('afterbegin', SYMBOL); k[i].setAttribute('data-symbol', ''); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', symbole); else symbole();

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-teilen]');
    if (b) { e.preventDefault(); zeige(b.dataset.teilen, b.dataset.teilenLink ? new URL(b.dataset.teilenLink, location.href).href : ''); }
  });
  window.teilenZeigen = zeige;
})();
