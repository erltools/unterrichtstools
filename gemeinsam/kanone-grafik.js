/* Gemeinsame Grafik für Rechenkanone und Vokabelkanone: Spielfeld-Hintergrund, glänzende Kugeln,
   Kanone mit Rückstoß und Mündungsfeuer, Geschoss mit Schweif.
   Sparsam für AirPlay/Beamer: Hintergrund und Kugeln werden einmal vorgezeichnet (Zwischenspeicher)
   und pro Bild nur noch kopiert. Neu gezeichnet wird nur bei neuer Größe oder Hell/Dunkel-Wechsel.
   Nutzung: KanoneGrafik.leeren() bei neuer Größe/Thema, dann pro Bild
   hintergrund(ctx, b, h, bodenY, dpr, hell), kugel(ctx, x, y, rx, ry, farbe, dpr),
   kanone(ctx, px, py, rad, winkel, {rueck, blitz, akzent, hell}), geschoss(ctx, x, y, r, vx, vy, hell). */
(function () {
  'use strict';
  var cache = {};

  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mische(hex, ziel, anteil) {
    var a = rgb(hex), b = ziel === 'w' ? [255, 255, 255] : [0, 0, 0];
    return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * anteil); }).join(',') + ')';
  }
  function leinwand(b, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(b)); c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  // ---------- Hintergrund (einmal vorgezeichnet) ----------
  function hintergrund(ctx, b, h, bodenY, dpr, hell) {
    var key = ['bg', b, h, Math.round(bodenY), dpr, hell].join('|'), c = cache[key];
    if (!c) {
      c = leinwand(b * dpr, h * dpr);
      var g = c.getContext('2d');
      g.scale(dpr, dpr);
      var lin = g.createLinearGradient(0, 0, 0, h);
      if (hell) { lin.addColorStop(0, '#dbeafe'); lin.addColorStop(0.6, '#f1f6fc'); lin.addColorStop(1, '#ffffff'); }
      else { lin.addColorStop(0, '#1b2740'); lin.addColorStop(0.6, '#131b29'); lin.addColorStop(1, '#0f151e'); }
      g.fillStyle = lin; g.fillRect(0, 0, b, h);
      // weicher Lichtfleck oben
      var rad = g.createRadialGradient(b / 2, -h * 0.1, 0, b / 2, -h * 0.1, Math.max(b, h) * 0.8);
      rad.addColorStop(0, hell ? 'rgba(255,255,255,.7)' : 'rgba(96,165,250,.16)');
      rad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rad; g.fillRect(0, 0, b, h);
      // feines Punktraster
      var abst = Math.max(18, Math.min(32, b / 22));
      g.fillStyle = hell ? 'rgba(30,64,175,.07)' : 'rgba(255,255,255,.05)';
      for (var y = abst / 2, z = 0; y < bodenY; y += abst, z++) {
        for (var x = (z % 2 ? abst : abst / 2); x < b; x += abst) { g.beginPath(); g.arc(x, y, 1.4, 0, Math.PI * 2); g.fill(); }
      }
      // Boden unter der Linie
      var boden = g.createLinearGradient(0, bodenY, 0, h);
      if (hell) { boden.addColorStop(0, '#e2e8f0'); boden.addColorStop(1, '#cbd5e1'); }
      else { boden.addColorStop(0, '#1e293b'); boden.addColorStop(1, '#0b1018'); }
      g.fillStyle = boden; g.fillRect(0, bodenY, b, h - bodenY);
      g.fillStyle = hell ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.08)';
      g.fillRect(0, bodenY, b, 2);
      cache[key] = c;
    }
    ctx.drawImage(c, 0, 0, b, h);
  }

  // ---------- Kugel (pro Farbe und Größe einmal vorgezeichnet) ----------
  function kugelBild(rx, ry, farbe, dpr) {
    var key = ['k', farbe, rx.toFixed(1), ry.toFixed(1), dpr].join('|'), c = cache[key];
    if (c) return c;
    var rand = Math.ceil(ry * 0.25) + 2, B = 2 * rx + 2 * rand, H = 2 * ry + 2 * rand;
    c = leinwand(B * dpr, H * dpr);
    var g = c.getContext('2d');
    g.scale(dpr, dpr); g.translate(B / 2, H / 2);
    // Schatten
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.beginPath(); g.ellipse(0, ry * 0.12, rx * 0.95, ry * 0.93, 0, 0, Math.PI * 2); g.fill();
    // Körper: Kreis-Verlauf, gestaucht zur Ellipse
    g.save(); g.scale(1, ry / rx);
    var kr = rx * 0.95, v = g.createRadialGradient(-kr * 0.35, -kr * 0.45, kr * 0.1, 0, 0, kr * 1.05);
    v.addColorStop(0, mische(farbe, 'w', 0.38));
    v.addColorStop(0.45, farbe);
    v.addColorStop(1, mische(farbe, 's', 0.32));
    g.fillStyle = v;
    g.beginPath(); g.arc(0, 0, kr, 0, Math.PI * 2); g.fill();
    g.restore();
    g.strokeStyle = mische(farbe, 's', 0.4); g.lineWidth = Math.max(1, ry * 0.06);
    g.beginPath(); g.ellipse(0, 0, rx * 0.94, ry * 0.92, 0, 0, Math.PI * 2); g.stroke();
    // Glanzlicht
    g.fillStyle = 'rgba(255,255,255,.32)';
    g.beginPath(); g.ellipse(-rx * 0.32, -ry * 0.52, rx * 0.4, ry * 0.2, -0.25, 0, Math.PI * 2); g.fill();
    c.rand = rand;
    cache[key] = c;
    return c;
  }
  function kugel(ctx, x, y, rx, ry, farbe, dpr) {
    var c = kugelBild(rx, ry, farbe, dpr), B = c.width / dpr, H = c.height / dpr;
    ctx.drawImage(c, x - B / 2, y - H / 2, B, H);
  }
  // Schrift auf der Kugel mit leichtem Schatten, damit sie auf jeder Farbe gut lesbar ist
  function kugelText(ctx, text, x, y, fs) {
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillText(text, x, y + Math.max(1, fs * 0.07));
    ctx.fillStyle = '#fff';
    ctx.fillText(text, x, y);
  }

  // ---------- Kanone ----------
  function rr(ctx, x, y, b, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + b - r, y); ctx.quadraticCurveTo(x + b, y, x + b, y + r);
    ctx.lineTo(x + b, y + h - r); ctx.quadraticCurveTo(x + b, y + h, x + b - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function metall(ctx, x0, x1, hell) {
    var g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, hell ? '#334155' : '#3b4656');
    g.addColorStop(0.3, hell ? '#94a3b8' : '#cbd5e1');
    g.addColorStop(0.45, hell ? '#e2e8f0' : '#f8fafc');
    g.addColorStop(0.75, hell ? '#64748b' : '#7c8798');
    g.addColorStop(1, hell ? '#1e293b' : '#2a3240');
    return g;
  }
  // Mündung der Kanone (für Geschoss-Start), Rohrlänge 2.9·rad ab Drehpunkt
  function muendung(px, py, rad, winkel) {
    var l = rad * 2.9;
    return { x: px + Math.sin(winkel) * l, y: py - Math.cos(winkel) * l };
  }
  function kanone(ctx, px, py, rad, winkel, o) {
    o = o || {};
    var hell = !!o.hell, rueck = o.rueck || 0, akzent = o.akzent || '#22c55e';
    var w = rad * 1.05, L = rad * 2.9;

    // Sockel (steht fest)
    var sb = rad * 4.6, sh = rad * 1.5, sy = py + rad * 0.15;
    var sg = ctx.createLinearGradient(0, sy, 0, sy + sh);
    sg.addColorStop(0, hell ? '#64748b' : '#5b6779'); sg.addColorStop(1, hell ? '#334155' : '#2a3240');
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    rr(ctx, px - sb / 2, sy + rad * 0.12, sb, sh, rad * 0.4); ctx.fill();
    ctx.fillStyle = sg;
    rr(ctx, px - sb / 2, sy, sb, sh, rad * 0.4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    rr(ctx, px - sb / 2 + rad * 0.2, sy + rad * 0.1, sb - rad * 0.4, rad * 0.14, rad * 0.07); ctx.fill();
    // Nieten
    ctx.fillStyle = hell ? '#cbd5e1' : '#94a3b8';
    [-1.8, -1.2, 1.2, 1.8].forEach(function (f) { ctx.beginPath(); ctx.arc(px + f * rad, sy + sh * 0.55, rad * 0.1, 0, Math.PI * 2); ctx.fill(); });

    // Rohr (dreht sich, Rückstoß beim Schuss)
    ctx.save();
    ctx.translate(px, py); ctx.rotate(winkel); ctx.translate(0, rueck * rad * 0.45);
    ctx.fillStyle = metall(ctx, -w / 2, w / 2, hell);
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0); ctx.lineTo(-w * 0.42, -L); ctx.lineTo(w * 0.42, -L); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fill();
    // Mündungsring und zwei Bänder
    ctx.fillStyle = metall(ctx, -w * 0.6, w * 0.6, hell);
    rr(ctx, -w * 0.56, -L - rad * 0.12, w * 1.12, rad * 0.42, rad * 0.12); ctx.fill();
    ctx.fillStyle = metall(ctx, -w * 0.52, w * 0.52, hell);
    rr(ctx, -w * 0.5, -L * 0.82, w * 1.0, rad * 0.22, rad * 0.08); ctx.fill();
    // Farbstreifen (Teamfarbe)
    ctx.fillStyle = akzent;
    rr(ctx, -w * 0.47, -L * 0.6, w * 0.94, rad * 0.3, rad * 0.06); ctx.fill();
    // Mündungsöffnung
    ctx.fillStyle = '#0b0f14';
    ctx.beginPath(); ctx.ellipse(0, -L - rad * 0.1, w * 0.3, rad * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    // Mündungsfeuer
    if (o.blitz > 0) {
      var f = o.blitz, s = rad * (0.7 + 0.8 * f), my = -L - rad * 0.2;
      ctx.globalAlpha = Math.min(1, f * 1.6);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + (i - 4.5) * 0.32, r = i % 2 ? s * 0.45 : s;
        ctx.lineTo(Math.cos(a) * r, my + Math.sin(a) * r);
      }
      ctx.lineTo(0, my); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath(); ctx.ellipse(0, my - s * 0.15, s * 0.22, s * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Kuppel über dem Drehpunkt
    var kg = ctx.createRadialGradient(px - rad * 0.45, py - rad * 0.55, rad * 0.1, px, py, rad * 1.45);
    kg.addColorStop(0, hell ? '#f1f5f9' : '#f8fafc'); kg.addColorStop(0.5, hell ? '#94a3b8' : '#a8b3c4'); kg.addColorStop(1, hell ? '#334155' : '#3b4656');
    ctx.fillStyle = kg;
    ctx.beginPath(); ctx.arc(px, py + rad * 0.2, rad * 1.35, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = akzent;
    ctx.beginPath(); ctx.arc(px, py + rad * 0.2, rad * 0.42, Math.PI, 0); ctx.closePath(); ctx.fill();
  }

  // ---------- Geschoss mit kurzem Schweif ----------
  function geschoss(ctx, x, y, r, dx, dy, hell) {
    var n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    for (var i = 3; i >= 1; i--) {
      ctx.globalAlpha = 0.14 * (4 - i);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(x - dx * r * 1.3 * i, y - dy * r * 1.3 * i, r * (1 - i * 0.18), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, hell ? '#475569' : '#cbd5e1'); g.addColorStop(1, hell ? '#0f172a' : '#475569');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  window.KanoneGrafik = {
    leeren: function () { cache = {}; },
    hintergrund: hintergrund, kugel: kugel, kugelText: kugelText,
    kanone: kanone, muendung: muendung, geschoss: geschoss
  };
})();
