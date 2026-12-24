/* Kleine Animationen im Merkwissen der Lerneinheiten (Stil in merkfilm.css).
   merkfilm(element, 'trapez-falten');  Namen: siehe FILME unten.
   Ein Tipp auf den Knopf zeigt einen Schritt, am Ende geht es zurück zum Anfang. Gerechnet und gezeichnet wird nur
   während der Bewegung. Bei „Bewegung reduzieren“ springt das Bild direkt zum nächsten Schritt.
   Modell: Punkte [x, y, z] mit y nach oben, z zum Betrachter (Teile, die gefaltet oder umgedreht werden). */
(function () {
  const PI = Math.PI, RAD = PI / 180, n1 = (x) => Math.round(x * 10) / 10;
  const mix = (a, b, z) => a + (b - a) * z;
  const spaet = (z) => Math.max(0, 4 * z - 3), frueh = (z) => Math.max(0, 1 - 4 * z); // ein- und ausblenden

  // ---------- Zeichnen ----------
  // F = Pixel pro Einheit, x0 / oben = Pixel für den Modellpunkt (0 | hoch), mitte = Blickpunkt
  function blatt({ F, x0, oben = 40, hoch, mitte = [0, 0], auge = 15 }) {
    const T = ([x, y, z = 0]) => { const k = auge / (auge - z); return [x0 + (mitte[0] + (x - mitte[0]) * k) * F, oben + (hoch - mitte[1] - (y - mitte[1]) * k) * F]; };
    const weg = (P) => 'M' + P.map((p) => T(p).map(n1).join(' ')).join('L');
    const b = {
      flaeche: (P, farbe, rand = true) => `<path class="mf-${farbe}" d="${weg(P)}Z"/>` + (rand ? `<path class="mf-linie" d="${weg(P)}Z"/>` : ''),
      zug: (P, cls = 'linie', deck = 1) => (deck > 0.01 ? `<path class="mf-${cls}" opacity="${n1(deck)}" d="${weg(P)}"/>` : ''),
      schatten: (P, w) => `<path class="mf-schatten" opacity="${(0.22 * Math.abs(Math.sin(w))).toFixed(3)}" d="${weg(P)}Z"/>`,
      // dx, dy in Pixeln
      text: (p, t, cls = '', deck = 1, dx = 0, dy = 0) => { if (!t || deck <= 0.01) return ''; const q = T(p); return `<text x="${n1(q[0] + dx)}" y="${n1(q[1] + dy)}" class="${cls}" opacity="${n1(deck)}">${t}</text>`; },
      // Winkelfeld bei p zwischen den Richtungen w1 und w2 (Grad)
      winkel: (p, w1, w2, r, farbe, name) => { const B = [p]; for (let i = 0; i <= 20; i++) { const w = mix(w1, w2, i / 20) * RAD; B.push([p[0] + r * Math.cos(w), p[1] + r * Math.sin(w)]); } const m = (w1 + w2) / 2 * RAD; return b.flaeche(B, farbe) + b.text([p[0] + 0.64 * r * Math.cos(m), p[1] + 0.64 * r * Math.sin(m)], name, 'mf-innen'); },
      rechterWinkel: (p, deck = 1) => b.zug([[p[0] + 14 / F, p[1]], [p[0] + 14 / F, p[1] + 14 / F], [p[0], p[1] + 14 / F]], 'mass', deck),
      hoehenmass: (x, y1, y2, t) => { const [X, U] = T([x, y1]), O = T([x, y2])[1]; return `<path class="mf-mass" d="M${n1(X)} ${n1(O + 2)}V${n1(U - 2)}"/><path class="mf-spitze" d="M${n1(X)} ${n1(O)}l-4.5 11h9zM${n1(X)} ${n1(U)}l-4.5 -11h9z"/>` + b.text([x, (y1 + y2) / 2], t, 'mf-t-hoehe', 1, 17); }
    };
    return b;
  }
  const schiebe = (P, dx, dy) => P.map(([x, y, z = 0]) => [x + dx, y + dy, z]);
  const drehe = (P, [mx, my], grad) => { const c = Math.cos(grad * RAD), s = Math.sin(grad * RAD); return P.map(([x, y]) => [mx + (x - mx) * c - (y - my) * s, my + (x - mx) * s + (y - my) * c]); };
  // Teil um die Achse durch a mit Richtung grad umdrehen (w = 0 bis π)
  const wende = (P, [ax, ay], grad, w) => { const c = Math.cos(grad * RAD), s = Math.sin(grad * RAD); return P.map(([x, y]) => { const u = (x - ax) * c + (y - ay) * s, v = -(x - ax) * s + (y - ay) * c, v2 = v * Math.cos(w); return [ax + u * c - v2 * s, ay + u * s + v2 * c, Math.abs(v) * Math.sin(w)]; }); };

  // ---------- Falten: Seiten a (unten) und c (oben, beim Dreieck 0) sind parallel, c beginnt bei x ----------
  function falten({ a, c, x, h, namen, schritte }) {
    const y2 = h / 2, l = x / 2, re = (a + x + c) / 2, m = (l + re) / 2;
    const B = blatt({ F: 36, x0: 40, oben: 34, hoch: h, mitte: [m, y2] });
    const klappe = (P, w) => B.flaeche(P, w > PI / 2 ? 'gelb' : 'blau', false) + B.schatten(P, w) + B.zug(P);
    const obere = (w) => [[l, y2], [x, h], ...(c ? [[x + c, h]] : []), [re, y2]].map(([px, py]) => [px, y2 + (py - y2) * Math.cos(w), (py - y2) * Math.sin(w)]);
    const ecke = (kante, aussen, w) => [[kante, 0], [kante + (aussen - kante) * Math.cos(w), 0, Math.abs(aussen - kante) * Math.sin(w)], [kante, y2]];
    const umriss = [[0, 0], [a, 0], [x + c, h], ...(c ? [[x, h]] : []), [0, 0]];
    return { hoehe: h * 36 + 74, schritte, bild: (p, q) => {
      const w1 = p * PI, w2 = q * PI;
      return B.zug(umriss, 'duenn') + B.flaeche([[l, 0], [re, 0], [re, y2], [l, y2]], 'blau', false) + B.zug([[l, 0], [re, 0]])
        + klappe(obere(w1), w1) + klappe(ecke(l, 0, w2), w2) + klappe(ecke(re, a, w2), w2)
        + B.zug([[l, y2], [re, y2]], namen.m || q === 1 ? (p ? 'grund' : 'grund mf-gestrichelt') : p ? 'linie' : 'duenn')
        + B.zug([[l, 0], [l, y2]], q ? 'linie' : 'duenn') + B.zug([[re, 0], [re, y2]], q ? 'linie' : 'duenn')
        + B.hoehenmass(a + 35 / 36, 0, h, 'h') + B.text([a / 2, 0], namen.a, '', frueh(q), 0, 22) + B.text([x + c / 2, h], namen.c, '', frueh(p), 0, -17)
        + B.text([m, y2], namen.m, 'mf-t-grund', 1, 0, -18) + B.text([m, y2], namen.breite, 'mf-t-grund', spaet(q), 0, -18) + B.text([re, y2 / 2], '½ h', 'mf-t-hoehe', spaet(q), 33);
    } };
  }

  const FILME = {
    'trapez-falten': () => falten({ a: 9, c: 5, x: 2, h: 5, namen: { a: 'a', c: 'c', m: 'm' }, schritte: [
      ['An den gestrichelten Linien wird gefaltet.', 'Seite c nach unten falten'],
      ['Die Seite c liegt jetzt genau auf der Seite a.', 'Ecken nach innen klappen'],
      ['Ein Rechteck! Es ist m breit und halb so hoch wie das Trapez.', 'Wieder auffalten']] }),
    'dreieck-falten': () => falten({ a: 9, c: 0, x: 4, h: 5, namen: { a: 'g', breite: '½ g' }, schritte: [
      ['An den gestrichelten Linien wird gefaltet.', 'Spitze nach unten falten'],
      ['Die Spitze liegt jetzt genau auf der Grundseite g.', 'Ecken nach innen klappen'],
      ['Ein Rechteck! Es ist halb so breit und halb so hoch wie das Dreieck.', 'Wieder auffalten']] }),

    'parallelogramm': () => {
      const B = blatt({ F: 42, x0: 60, oben: 30, hoch: 4 });
      return { hoehe: 246, schritte: [
        ['Die Höhe h teilt links ein Dreieck ab.', 'Dreieck abschneiden'],
        ['Das gelbe Dreieck passt genau an die rechte Seite.', 'Rechts ansetzen'],
        ['Ein Rechteck mit den Seiten g und h! Die Fläche ist gleich.', 'Noch einmal von vorn']],
      bild: (p, q) => {
        const dx = mix(-0.5 * p, 6, q), D = schiebe([[0, 0], [2, 0], [2, 4]], dx, 0);
        return B.zug([[0, 0], [2, 4]], 'duenn', q) + B.zug([[0, 0], [2, 0]], 'duenn', q) + B.flaeche([[2, 0], [6, 0], [8, 4], [2, 4]], 'blau') + B.zug([[2, 0], [6, 0]], 'grund') + B.flaeche(D, 'gelb', p > 0) + (p ? '' : B.zug([[2, 0], [0, 0], [2, 4]])) + B.zug([D[0], D[1]], 'grund')
          + B.zug([[2, 0], [2, 4]], 'hoehe') + B.rechterWinkel([2, 0]) + B.text([2, 2.2], 'h', 'mf-t-hoehe', 1, 18) + B.text([mix(3, 5, q), 0], 'g', 'mf-t-grund', 1, 0, 24);
      } };
    },

    'drachen': () => {
      const B = blatt({ F: 42, x0: 40, oben: 30, hoch: 3, mitte: [4, 0] });
      return { hoehe: 312, schritte: [
        ['Die Diagonalen e und f teilen den Drachen.', 'Untere Hälfte abschneiden'],
        ['Aus der unteren Hälfte werden zwei Dreiecke.', 'Umdrehen und anlegen'],
        ['Ein Rechteck! Es ist e lang und halb so hoch wie f.', 'Noch einmal von vorn']],
      bild: (p, q) => {
        const teil = (P, x, vx, farbe) => { const Q = schiebe(wende(P, [x, 0], 90, q * PI), mix(vx * p, 0, q), mix(-0.35 * p, 3, q)); return B.flaeche(Q, farbe, false) + B.schatten(Q, q * PI) + B.zug([...Q, Q[0]]); };
        return B.zug([[0, 0], [3, -3], [8, 0]], 'duenn', q) + B.flaeche([[0, 0], [8, 0], [3, 3]], 'blau') + teil([[0, 0], [3, -3], [3, 0]], 1.5, -0.2, 'gelb') + teil([[3, -3], [8, 0], [3, 0]], 5.5, 0.2, 'gruen')
          + B.zug([[0, 0], [8, 0]], 'grund') + B.zug([[3, 0], [3, 3]], 'hoehe') + B.zug([[3, -3], [3, 0]], 'hoehe', frueh(p)) + B.rechterWinkel([3, 0]) + B.zug([[8, 0], [8, 3]], 'hoehe', spaet(q))
          + B.text([5.2, 0], 'e', 'mf-t-grund', 1, 0, -18) + B.text([3, 1.5], 'f', 'mf-t-hoehe', frueh(p), -14) + B.text([8, 1.5], '½ f', 'mf-t-hoehe', spaet(q), 30);
      } };
    },

    'trapez-doppelt': () => {
      const B = blatt({ F: 32, x0: 18, oben: 78, hoch: 4 }), P = [[0, 0], [6, 0], [4.5, 4], [1.5, 4]];
      return { hoehe: 262, schritte: [
        ['Das ist ein Trapez mit den Seiten a und c.', 'Zweites Trapez dazulegen'],
        ['Das gelbe Trapez ist genauso groß.', 'Drehen und anlegen'],
        ['Ein Parallelogramm! Seine Grundseite ist a + c.', 'Noch einmal von vorn']],
      bild: (p, q) => {
        // Kopie: erst nach rechts, dann um die eigene Mitte drehen und dabei anlegen
        const lage = (Q) => schiebe(drehe(Q, [3, 2], 180 * q), mix(6.4 * p, 4.5, q), 0);
        const K = lage(P), t = ([x, y], s, n) => B.text(lage([[x, y]])[0], s, 'mf-t-grund', n);
        return (p ? B.flaeche(K, 'gelb') + B.zug([K[0], K[1]], 'grund') + B.zug([K[2], K[3]], 'grund') : '') + B.flaeche(P, 'blau') + B.zug([[0, 0], [6, 0]], 'grund') + B.zug([[4.5, 4], [1.5, 4]], 'grund')
          + B.zug([[1.5, 0], [1.5, 4]], 'hoehe') + B.rechterWinkel([1.5, 0]) + B.text([1.5, 2], 'h', 'mf-t-hoehe', 1, 17) + B.text([3, -0.7], 'a', 'mf-t-grund') + B.text([3, 4.65], 'c', 'mf-t-grund')
          + t([3, -0.7], 'a', spaet(p)) + t([3, 4.65], 'c', spaet(p));
      } };
    },

    'binom3': () => {
      const a = 6, b = 2.3, d = a - b, B = blatt({ F: 37, x0: 62, oben: 46, hoch: a, mitte: [4, 3], auge: 18 }), ACHSE = [(a + b) / 2, d / 2];
      return { hoehe: 306, schritte: [
        ['Das ganze Quadrat hat die Fläche a².', 'Ecke b² wegnehmen'],
        ['Übrig bleibt die Fläche a² − b².', 'Schräg durchschneiden'],
        ['Jetzt sind es zwei gleich große Teile.', 'Umdrehen und anlegen'],
        ['Ein Rechteck! Es ist a + b lang und a − b hoch.', 'Noch einmal von vorn']],
      bild: (p, q, r) => {
        const w = r * PI, G = wende([[b, d], [a, 0], [a, a], [b, a]], ACHSE, 45, w), rest = frueh(r), neu = spaet(r);
        return (p < 1 ? `<g opacity="${n1(1 - p)}">` + B.flaeche([[0, d], [b, d], [b, a], [0, a]], 'rot') + '</g>' : '') + B.zug([[0, d], [0, a], [b, a]], 'duenn', p)
          + B.flaeche([[0, 0], [a, 0], [b, d], [0, d]], 'blau', false) + B.flaeche(G, q ? 'gelb' : 'blau', false) + B.schatten(G, w)
          + B.zug([[b, d], [0, d], [0, 0], [a, 0]]) + B.zug([G[1], G[2], G[3], G[0]]) + (q ? B.zug([[b, d], [mix(b, a, q), mix(d, 0, q)]]) : '') + (r ? B.zug([G[0], G[1]]) : '')
          + B.text([b / 2, d + b / 2], 'b²', p ? '' : 'mf-innen', 1 - p) + B.text([b / 2, a], 'b', '', rest, 0, -18) + B.text([0, d + b / 2], 'b', '', rest, -18) + B.text([a / 2, 0], 'a', '', 1, 0, 22) + B.text([a, a / 2], 'a', '', rest, 18)
          + B.text([a + b / 2, 0], 'b', '', neu, 0, 22) + B.text([0, d / 2], 'a − b', '', neu, -32) + B.text([(a + b) / 2, d], 'a + b', 'mf-t-grund', neu, 0, -20) + B.zug([[0, d], [a + b, d]], 'grund', neu);
      } };
    },

    'winkelsumme-dreieck': () => {
      const h = 4.6, al = 65, be = 45, c = h / Math.tan(al * RAD), W = c + h / Math.tan(be * RAD), C = [c, h], r = 1.35;
      const B = blatt({ F: 46, x0: 72, oben: 62, hoch: h });
      return { hoehe: 310, schritte: [
        ['Wie groß sind α, β und γ zusammen?', 'Parallele durch C zeichnen'],
        ['Die Parallele zu AB geht genau durch C.', 'α nach oben drehen'],
        ['α passt genau links neben γ. Das sind Wechselwinkel.', 'β nach oben drehen'],
        ['Zusammen bilden α, γ und β eine gerade Linie: 180°.', 'Noch einmal von vorn']],
      bild: (p, q, s) => {
        // Halbe Drehung um die Mitte der Seite bringt den Winkel an den Punkt C
        const wd = (A, w1, w2, z, vz, f, n) => { const M = [(A[0] + C[0]) / 2, h / 2], Q = drehe([A], M, vz * 180 * z)[0]; return B.winkel(Q, w1 + vz * 180 * z, w2 + vz * 180 * z, r, f, n); };
        return B.flaeche([[0, 0], [W, 0], C], 'blau') + B.winkel([0, 0], 0, al, r, 'rot', '') + B.winkel([W, 0], 180 - be, 180, r, 'gruen', '') + B.winkel(C, 180 + al, 360 - be, r, 'lila', 'γ')
          + (p ? B.zug([[mix(c, -0.9, p), h], [mix(c, W + 0.4, p), h]], 'hoehe') : '') + wd([0, 0], 0, al, q, -1, 'rot', 'α') + wd([W, 0], 180 - be, 180, s, 1, 'gruen', 'β')
          + B.text([0, 0], 'A', '', 1, -14, 18) + B.text([W, 0], 'B', '', 1, 14, 18) + B.text(C, 'C', '', frueh(s), 0, -22) + B.text(C, 'α + γ + β = 180°', 'mf-t-hoehe', spaet(s), 78, -22);
      } };
    },

    'winkelsumme-viereck': () => {
      const E = [[0, 0], [5, 0], [4.3, 3.2], [0.9, 4.3]], NAME = ['α', 'β', 'γ', 'δ'], FARBE = ['rot', 'gruen', 'lila', 'gelb'], r = 1.1, Z = [7.5, 2.1];
      const ri = (P, Q) => { const w = Math.atan2(Q[1] - P[1], Q[0] - P[0]) / RAD; return w < 0 ? w + 360 : w; };
      const W = E.map((P, i) => { const w1 = ri(P, E[(i + 1) % 4]); let g = ri(P, E[(i + 3) % 4]) - w1; if (g < 0) g += 360; return [w1, g]; });
      const B = blatt({ F: 44, x0: 34, oben: 40, hoch: 4.3 });
      let summe = 0; const ZIEL = W.map(([w1, g]) => { const z = summe; summe += g; let d = z - w1; if (d > 180) d -= 360; if (d < -180) d += 360; return d; });
      return { hoehe: 270, schritte: [
        ['Wie groß sind α, β, γ und δ zusammen?', 'Ecken zusammenlegen'],
        ['Die vier Winkel ergeben genau eine ganze Drehung: 360°.', 'Noch einmal von vorn']], dauer: [3600],
      bild: (p) => B.flaeche(E, 'blau') + E.map((P, i) => B.winkel(P, W[i][0], W[i][0] + W[i][1], r, 'blau', '')).join('')
          + E.map((P, i) => { const t = Math.min(1, Math.max(0, p * 2.2 - i * 0.4)), z = t * t * (3 - 2 * t); return B.winkel([mix(P[0], Z[0], z), mix(P[1], Z[1], z)], W[i][0] + ZIEL[i] * z, W[i][0] + ZIEL[i] * z + W[i][1], r, FARBE[i], NAME[i]); }).join('')
          + [['A', -14, 18], ['B', 14, 18], ['C', 14, -14], ['D', -8, -20]].map(([n, dx, dy], i) => B.text(E[i], n, '', 1, dx, dy)).join('') + B.text([Z[0], Z[1] + r], '360°', 'mf-t-hoehe', spaet(p), 0, -20) };
    }
  };

  // ---------- Abspielen ----------
  window.merkfilm = function (el, name) {
    const film = FILME[name](), N = film.schritte.length - 1;
    el.classList.add('merkfilm');
    el.innerHTML = `<div class="geo"><svg viewBox="0 0 440 ${Math.round(film.hoehe)}" role="img"></svg></div><p aria-live="polite"></p><button class="btn primaer" type="button"></button>`;
    const svg = el.querySelector('svg'), text = el.querySelector('p'), knopf = el.querySelector('button');
    const ruhig = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let stand = 0, laeuft = false;
    // s läuft von 0 bis N, jeder Schritt bekommt daraus seinen Anteil 0 bis 1
    const zeig = (s) => { svg.innerHTML = film.bild(...Array.from({ length: N }, (_, i) => Math.min(1, Math.max(0, s - i)))); };
    const fertig = () => { laeuft = false; zeig(stand); text.innerHTML = `<span>${film.schritte[stand][0]}</span>`; knopf.textContent = film.schritte[stand][1]; svg.setAttribute('aria-label', film.schritte[stand][0]); };
    knopf.addEventListener('click', () => {
      if (laeuft) return;
      const von = stand, nach = stand < N ? stand + 1 : 0, dauer = nach ? (film.dauer && film.dauer[von]) || 1400 : 700 * N;
      stand = nach;
      if (ruhig.matches) { fertig(); return; }
      laeuft = true; let start = null;
      const takt = (t) => {
        if (!svg.isConnected) return;
        if (start === null) start = t;
        const z = Math.min(1, (t - start) / dauer);
        if (z >= 1) { fertig(); return; }
        zeig(von + (nach - von) * z * z * (3 - 2 * z));
        requestAnimationFrame(takt);
      };
      requestAnimationFrame(takt);
    });
    fertig();
  };
  window.merkfilm.namen = Object.keys(FILME);
})();
