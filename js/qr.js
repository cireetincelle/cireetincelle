/* Petit générateur de QR code fait maison (norme ISO 18004, mode octets, correction M).
   Rien ne passe par un autre site. Utilisation : QR.svg('texte') renvoie un dessin SVG, ou '' si le texte est trop long. */
(function () {
  'use strict';
  var ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  var BLOCS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  var NIVEAU_M = 0;

  function bit(x, i) { return ((x >>> i) & 1) !== 0; }
  function brut(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function utiles(v) { return Math.floor(brut(v) / 8) - ECC[v] * BLOCS[v]; }

  /* Calcul dans le corps à 256 éléments (Reed-Solomon) */
  function mul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
    return z & 0xFF;
  }
  function diviseur(deg) {
    var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
    var racine = 1;
    for (i = 0; i < deg; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], racine); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      racine = mul(racine, 0x02);
    }
    return r;
  }
  function reste(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= mul(c, f); });
    });
    return r;
  }

  function fabriquer(octets) {
    /* 1. Plus petite version qui contient le texte */
    var v, bits;
    for (v = 1; v <= 40; v++) {
      bits = 4 + (v <= 9 ? 8 : 16) + octets.length * 8;
      if (bits <= utiles(v) * 8) break;
    }
    if (v > 40) return null;

    /* 2. Suite de bits : mode octets, longueur, données, fin, remplissage */
    var b = [];
    function ajoute(val, n) { for (var i = n - 1; i >= 0; i--) b.push((val >>> i) & 1); }
    ajoute(4, 4); ajoute(octets.length, v <= 9 ? 8 : 16);
    octets.forEach(function (o) { ajoute(o, 8); });
    var cap = utiles(v) * 8;
    ajoute(0, Math.min(4, cap - b.length));
    ajoute(0, (8 - b.length % 8) % 8);
    for (var pad = 0xEC; b.length < cap; pad ^= 0xEC ^ 0x11) ajoute(pad, 8);
    var data = [];
    for (var i = 0; i < b.length; i += 8) { var x = 0; for (var k = 0; k < 8; k++) x = (x << 1) | b[i + k]; data.push(x); }

    /* 3. Correction d'erreurs par blocs, puis entrelacement */
    var nb = BLOCS[v], le = ECC[v], tot = Math.floor(brut(v) / 8);
    var courts = nb - tot % nb, lc = Math.floor(tot / nb), div = diviseur(le), blocs = [], p = 0;
    for (i = 0; i < nb; i++) {
      var d = data.slice(p, p + lc - le + (i < courts ? 0 : 1)); p += d.length;
      var e = reste(d, div);
      if (i < courts) d.push(0);
      blocs.push(d.concat(e));
    }
    var mots = [];
    for (i = 0; i < blocs[0].length; i++) {
      for (var j = 0; j < blocs.length; j++) if (i !== lc - le || j >= courts) mots.push(blocs[j][i]);
    }

    /* 4. Dessin */
    var t = v * 4 + 17, m = [], fn = [];
    for (i = 0; i < t; i++) { m.push(new Array(t).fill(false)); fn.push(new Array(t).fill(false)); }
    function pose(x, y, noir) { m[y][x] = noir; fn[y][x] = true; }
    for (i = 0; i < t; i++) { pose(6, i, i % 2 === 0); pose(i, 6, i % 2 === 0); }
    function repere(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < t && yy >= 0 && yy < t) pose(xx, yy, dist !== 2 && dist !== 4);
      }
    }
    repere(3, 3); repere(t - 4, 3); repere(3, t - 4);
    if (v > 1) {
      var na = Math.floor(v / 7) + 2, pas = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (var q = t - 7; pos.length < na; q -= pas) pos.splice(1, 0, q);
      for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
        for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) pose(pos[i] + ax, pos[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
      }
    }
    function format(masque) {
      var dat = (NIVEAU_M << 3) | masque, r = dat;
      for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var f = ((dat << 10) | r) ^ 0x5412;
      for (i = 0; i <= 5; i++) pose(8, i, bit(f, i));
      pose(8, 7, bit(f, 6)); pose(8, 8, bit(f, 7)); pose(7, 8, bit(f, 8));
      for (i = 9; i < 15; i++) pose(14 - i, 8, bit(f, i));
      for (i = 0; i < 8; i++) pose(t - 1 - i, 8, bit(f, i));
      for (i = 8; i < 15; i++) pose(8, t - 15 + i, bit(f, i));
      pose(8, t - 8, true);
    }
    format(0);
    if (v >= 7) {
      var r = v;
      for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var vb = (v << 12) | r;
      for (i = 0; i < 18; i++) { var bb = bit(vb, i), a1 = t - 11 + i % 3, b1 = Math.floor(i / 3); pose(a1, b1, bb); pose(b1, a1, bb); }
    }
    var n = 0;
    for (var droite = t - 1; droite >= 1; droite -= 2) {
      if (droite === 6) droite = 5;
      for (var vert = 0; vert < t; vert++) for (j = 0; j < 2; j++) {
        var cx = droite - j, monte = ((droite + 1) & 2) === 0, cy = monte ? t - 1 - vert : vert;
        if (!fn[cy][cx] && n < mots.length * 8) { m[cy][cx] = bit(mots[n >>> 3], 7 - (n & 7)); n++; }
      }
    }

    /* 5. Masque : on garde celui qui donne le dessin le plus facile à lire */
    function inverse(k, x, y) {
      switch (k) {
        case 0: return (x + y) % 2 === 0;
        case 1: return y % 2 === 0;
        case 2: return x % 3 === 0;
        case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
        case 5: return x * y % 2 + x * y % 3 === 0;
        case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
        default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
    }
    function masquer(k) {
      for (var y = 0; y < t; y++) for (var x = 0; x < t; x++) if (!fn[y][x] && inverse(k, x, y)) m[y][x] = !m[y][x];
    }
    function penalite() {
      var p = 0, noirs = 0, x, y, run;
      for (y = 0; y < t; y++) {
        run = 1;
        for (x = 1; x <= t; x++) {
          if (x < t && m[y][x] === m[y][x - 1]) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
      }
      for (x = 0; x < t; x++) {
        run = 1;
        for (y = 1; y <= t; y++) {
          if (y < t && m[y][x] === m[y - 1][x]) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
      }
      for (y = 0; y < t - 1; y++) for (x = 0; x < t - 1; x++) {
        var c = m[y][x];
        if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
      }
      for (y = 0; y < t; y++) for (x = 0; x < t; x++) if (m[y][x]) noirs++;
      p += Math.floor(Math.abs(noirs * 20 - t * t * 10) / (t * t)) * 10;
      return p;
    }
    var meilleur = 0, min = Infinity;
    for (k = 0; k < 8; k++) {
      masquer(k); format(k);
      var pe = penalite();
      if (pe < min) { min = pe; meilleur = k; }
      masquer(k);
    }
    masquer(meilleur); format(meilleur);
    return m;
  }

  /* max = taille au-delà de laquelle le code serait trop fin pour un appareil photo (en carrés) */
  function svg(texte, max) {
    var m = fabriquer(Array.from(new TextEncoder().encode(texte)));
    if (!m || (max && m.length > max)) return '';
    var t = m.length, bord = 4, d = '';
    for (var y = 0; y < t; y++) for (var x = 0; x < t; x++) if (m[y][x]) d += 'M' + (x + bord) + ' ' + (y + bord) + 'h1v1h-1z';
    var w = t + bord * 2;
    return '<svg viewBox="0 0 ' + w + ' ' + w + '" shape-rendering="crispEdges" role="img" aria-label="QR code du message"><rect width="' + w + '" height="' + w + '" fill="#fff"/><path fill="#1F1A17" d="' + d + '"/></svg>';
  }

  window.QR = { svg: svg, _matrice: fabriquer };
})();
