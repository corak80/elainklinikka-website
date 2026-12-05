// Scandinavian Christmas look C "Paper-cut village": a white paper-cut horizon along the bottom of the hero:
// snowy hills, spruces, cottages and a church with warm lit windows, a reindeer and a tonttu / tomte with a
// lantern, like the window silhouettes of a Nordic December. Its white runs straight into the white page below.
// Homepage FI/SV/EN, purely decorative, next to js/snow.js.
// On in index.html = this script line + the CSS rule "Christmas: room below the badges" in <style id="cine-hero">;
// to switch off, remove both, run `node build-homepages.js`, push, purge.
// Source of js/xmas-papercut.js:  npx --yes esbuild js/xmas-papercut.src.js --minify --target=es2017 --outfile=js/xmas-papercut.js
(function () {
  if (navigator.connection && navigator.connection.saveData) return;
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var layer, W = 0;

  function textBox() {
    var box = null, els = hero.querySelectorAll('h1, .h1-tagline, .subtitle, .hero-actions > *, .hero-badges > *');
    for (var i = 0; i < els.length; i++) {
      var e = els[i], x = 0, y = 0, n = e;
      if (!e.offsetWidth) continue;
      while (n && n !== hero) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      if (n !== hero) continue;
      var b = { l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight };
      box = box ? { l: Math.min(box.l, b.l), t: Math.min(box.t, b.t), r: Math.max(box.r, b.r), b: Math.max(box.b, b.b) } : b;
    }
    return box;
  }

  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function f(v) { return v.toFixed(1); }

  // ---------- the shapes (x = centre, y = ground, size in px); each returns a path, lights go to `lit` ----------
  var lit, smoke;
  function spruce(x, y, h) {
    var n = h > 120 ? 6 : h > 70 ? 5 : 4, top = y - h, tH = h * 0.88, R = [], i;
    for (i = 1; i <= n; i++) {
      var yy = top + tH * i / n, w = h * 0.34 * (0.3 + 0.7 * i / n) * (0.9 + rnd() * 0.2);
      R.push([x + w, yy + h * 0.02]);
      if (i < n) R.push([x + w * 0.38, yy - tH / n * 0.18]);
    }
    var tw = Math.max(1.6, h * 0.035), d = 'M' + f(x) + ' ' + f(top);
    R.forEach(function (p) { d += 'L' + f(p[0]) + ' ' + f(p[1]); });
    d += 'L' + f(x + tw) + ' ' + f(top + tH) + 'L' + f(x + tw) + ' ' + f(y + 2) + 'L' + f(x - tw) + ' ' + f(y + 2) + 'L' + f(x - tw) + ' ' + f(top + tH);
    for (i = R.length - 1; i >= 0; i--) d += 'L' + f(2 * x - R[i][0]) + ' ' + f(R[i][1]);
    return d + 'Z';
  }
  function win(x, y, w, h, arch) {
    lit.push([x + w / 2, y + h / 2, Math.max(w, h)]);
    var d = arch ? 'M' + f(x) + ' ' + f(y + h) + 'V' + f(y + w / 2) + 'A' + f(w / 2) + ' ' + f(w / 2) + ' 0 0 1 ' + f(x + w) + ' ' + f(y + w / 2) + 'V' + f(y + h) + 'Z'
      : 'M' + f(x) + ' ' + f(y) + 'h' + f(w) + 'v' + f(h) + 'h' + f(-w) + 'Z';
    return '<path d="' + d + '" fill="url(#xpWin)"/>' +
      (arch ? '' : '<path d="M' + f(x + w / 2) + ' ' + f(y) + 'v' + f(h) + 'M' + f(x) + ' ' + f(y + h / 2) + 'h' + f(w) + '" stroke="#fffdf8" stroke-width="' + f(Math.max(1, w * 0.12)) + '"/>');
  }
  var lights = '';
  function cottage(x, y, s) {
    var d = 'M' + f(x - 0.5 * s) + ' ' + f(y + 40) + 'V' + f(y - 0.58 * s) + 'L' + f(x - 0.64 * s) + ' ' + f(y - 0.56 * s) + 'L' + f(x) + ' ' + f(y - 1.02 * s) +
      'L' + f(x + 0.14 * s) + ' ' + f(y - 0.92 * s) + 'V' + f(y - 1.04 * s) + 'H' + f(x + 0.28 * s) + 'V' + f(y - 0.82 * s) +
      'L' + f(x + 0.64 * s) + ' ' + f(y - 0.56 * s) + 'L' + f(x + 0.5 * s) + ' ' + f(y - 0.58 * s) + 'V' + f(y + 40) + 'Z';
    lights += win(x - 0.38 * s, y - 0.44 * s, 0.2 * s, 0.2 * s) + win(x + 0.14 * s, y - 0.44 * s, 0.2 * s, 0.2 * s);
    lights += '<path d="M' + f(x - 0.07 * s) + ' ' + f(y) + 'v' + f(-0.3 * s) + 'h' + f(0.15 * s) + 'v' + f(0.3 * s) + 'Z" fill="#241d3a" opacity=".9"/>';
    smoke.push([x + 0.21 * s, y - 1.06 * s, s]);
    return d;
  }
  function church(x, y, s) {
    var d = 'M' + f(x - 0.5 * s) + ' ' + f(y + 40) + 'V' + f(y - 0.48 * s) + 'L' + f(x - 0.56 * s) + ' ' + f(y - 0.46 * s) + 'L' + f(x - 0.16 * s) + ' ' + f(y - 0.8 * s) +
      'L' + f(x + 0.2 * s) + ' ' + f(y - 0.56 * s) + 'V' + f(y - 0.96 * s) + 'H' + f(x + 0.17 * s) + 'L' + f(x + 0.35 * s) + ' ' + f(y - 1.46 * s) +
      'L' + f(x + 0.53 * s) + ' ' + f(y - 0.96 * s) + 'H' + f(x + 0.5 * s) + 'V' + f(y + 40) + 'Z' +
      'M' + f(x + 0.345 * s) + ' ' + f(y - 1.44 * s) + 'v' + f(-0.2 * s) + 'h' + f(0.012 * s + 1.4) + 'v' + f(0.2 * s) + 'Z' +
      'M' + f(x + 0.3 * s) + ' ' + f(y - 1.58 * s) + 'h' + f(0.11 * s) + 'v1.6h' + f(-0.11 * s) + 'Z';
    lights += win(x - 0.4 * s, y - 0.36 * s, 0.1 * s, 0.2 * s, 1) + win(x - 0.17 * s, y - 0.36 * s, 0.1 * s, 0.2 * s, 1) +
      win(x + 0.3 * s, y - 0.78 * s, 0.1 * s, 0.17 * s, 1);
    lights += '<path d="M' + f(x + 0.28 * s) + ' ' + f(y) + 'v' + f(-0.22 * s) + 'a' + f(0.07 * s) + ' ' + f(0.07 * s) + ' 0 0 1 ' + f(0.14 * s) + ' 0v' + f(0.22 * s) + 'Z" fill="#241d3a" opacity=".9"/>';
    return d;
  }
  // reindeer, drawn facing right in a 0..105 x -20..100 box with its feet on y = 100; s = 100 units in px
  var DEER = 'M26 51C36 48 52 49 64 47C69 46 72 44 75 40C78 35 82 30 85 26L88 24C92 23 96 25 100 29C103 31 104 34 101 36C98 37 94 37 91 38' +
  'L90 42L92 45L88 46L90 49L86 50L87 53L83 54C82 56 81 58 80 60' +
  'C79 64 78.5 68 78.5 72L78 84L78.5 96L79.5 100L75.8 100L75.5 96L75 85L75 72L74 70' +
  'L73 74L72.5 84L72.5 96L73 100L69.5 100L69.3 96L69.2 84C69 76 68.5 70 68 66' +
  'C60 67.5 46 68 38 66' +
  'C38 68 37.5 70 37 71L31 81L32.5 96L33 100L29.5 100L29 96L26.5 79L29.5 72' +
  'L23.5 81L25 96L25.5 100L22 100L21.5 96L18.5 79C20 71 19.5 62 21.5 56C22 54 23 52.5 24 52L20.5 51.5C21.5 49.5 23.5 49.5 26 51Z' +
  'M85 27C82 24 78 22 75 23C78 25 81 28 84 29Z';
  var ANTLERS = [
  ['M86 25C83 16 79 10 80 1C80 -5 84 -10 91 -13', 3.2],
  ['M80 7L87 3M80 1L85 -5M91 -13L97 -12M89 -12L91 -19M84 -9L84 -16', 2.2],
  ['M88 22L92 15L96 16M92 15L93 11', 2.2],
  ['M89 25C89 15 92 7 99 2', 2.6],
  ['M94 9L101 8M98 3L104 -2M98 3L99 -5', 1.9]
];
  // x = left edge of its box; ground(x) = the snow line's y at x. Both pairs of hooves are set on the snow
  // (a little into it) and the reindeer leans with the slope between them, so no foot ever floats.
  function deer(x, ground, s, flip) {
    var k = s / 100, fx = function (px) { return flip ? x + k * (105 - px) : x + k * px; };
    var xa = fx(76), xb = fx(28);                                 // front hooves, hind hooves
    var ga = ground(xa) + 1.5, gb = ground(xb) + 1.5;
    // lean with the slope, but only a little; then sit low enough that every hoof is in the snow
    var ang = Math.max(-5, Math.min(5, Math.atan2(gb - ga, xb - xa) * 180 / Math.PI)), mx = (xa + xb) / 2;
    var sn = Math.sin(ang * Math.PI / 180), my = Math.max(ga - (xa - mx) * sn, gb - (xb - mx) * sn);
    var t = 'rotate(' + ang.toFixed(2) + ' ' + f(mx) + ' ' + f(my) + ') translate(' + f(x) + ' ' + f(my - 100 * k) + ') scale(' +
      (flip ? -k : k).toFixed(4) + ' ' + k.toFixed(4) + ')' + (flip ? ' translate(-105 0)' : '');
    var a = ANTLERS.map(function (p) { return '<path d="' + p[0] + '" fill="none" stroke="#fffdf8" stroke-width="' + p[1] + '" stroke-linecap="round" stroke-linejoin="round"/>'; }).join('');
    return '<g transform="' + t + '"><path d="' + DEER + '"/>' + a + '</g>';
  }
  // tonttu / tomte with a lantern, about 0.9 s wide, s tall; x = centre of the body
  function tonttu(x, y, s) {
    var k = s / 56, t = 'translate(' + f(x) + ' ' + f(y) + ') scale(' + k.toFixed(4) + ')';
    var body = 'M-9 -56C-2 -50 9 -40 14 -28L-14 -28C-10 -36 -7 -45 -9 -56Z' +             // hat, tip leaning back
      'M-14 -29C-17 -16 -9 -8 0 -6C9 -8 17 -16 14 -29Z' +                                    // beard
      'M-12 -15L-16 0L16 0L12 -15Z M-13 -1h10v4h-10Z M3 -1h10v4h-10Z' +                     // coat, boots
      'M12 -14L25 -24L26.4 -22.6L13.4 -12.6Z';                                               // the stick
    lit.push([x + 26 * k, y - 17 * k, 9 * k]);
    lights += '<g transform="' + t + '"><path d="M21 -22h10v11h-10Z" fill="url(#xpWin)"/><path d="M21 -22h10M21 -11h10M26 -24v2" stroke="#fffdf8" stroke-width="1.6"/></g>';
    return '<g transform="' + t + '"><path d="' + body + '"/><circle cx="0" cy="-26" r="4"/></g>';
  }

  function build() {
    var w = hero.clientWidth;
    if (w === W) return;
    W = w; seed = 11; lit = []; smoke = []; lights = '';
    var tb = textBox() || { l: W * 0.25, t: 160, r: W * 0.75, b: 600 };
    // Wide screens: the village sits beside the text. Narrower ones: under it, in the room that index.html's
    // matching CSS rule (max-width: 1499px) adds below the badges. Keep the two numbers in step.
    var narrow = window.matchMedia ? matchMedia('(max-width: 1499px)').matches : W < 1485, phone = W < 720;
    var BH = narrow ? 150 : 230, L = narrow ? W / 2 : tb.l - 8, R = narrow ? W / 2 : tb.r + 8;
    // how far into the open sides a point is: 0 under the text, 1 well out to the side
    function side(x) { var d = x < L ? (L - x) / 260 : x > R ? (x - R) / 260 : 0; d = Math.min(1, d); return d * d * (3 - 2 * d); }
    function frontH(x) { return (narrow ? 22 : 20) + (narrow ? 6 : 28) * side(x) + 5 * Math.sin(x * 0.013 + 1) + 3 * Math.sin(x * 0.037); }
    function backH(x) { return (narrow ? 38 : 44) + (narrow ? 10 : 52) * side(x) + 10 * Math.sin(x * 0.009 + 2) + 5 * Math.sin(x * 0.023); }
    function snow(x) { return BH - frontH(x) + 1; }                // the front snow line's y
    function hill(h) { var d = 'M0 ' + (BH + 2), x; for (x = 0; x <= W + 8; x += 8) d += 'L' + x + ' ' + f(BH - h(x)); return d + 'L' + (W + 8) + ' ' + (BH + 2) + 'Z'; }

    var back = hill(backH), front = [hill(frontH)], extra = '', x, y;
    // far spruces on the back hill
    for (x = 6; x < W; x += (narrow ? 20 : 26) + rnd() * 18) {
      var sd = side(x), h = narrow ? 20 + rnd() * 26 : (sd ? 40 + sd * 70 : 18 + rnd() * 18) * (0.75 + rnd() * 0.5);
      back += spruce(x, BH - backH(x) + 3, h);
    }
    function put(list, x0, x1) { // spread items over [x0, x1] by their footprint
      var sum = 0; list.forEach(function (it) { sum += it[1]; });
      var k = Math.min(1.15, (x1 - x0) / sum), at = x0 + Math.max(0, (x1 - x0 - sum * k) / 2);
      list.forEach(function (it) {
        var cx = at + it[1] * k / 2, gy = BH - frontH(cx) + 2;
        var r = it[0](cx, gy, k);
        if (r.charAt(0) === '<') extra += r; else front.push(r);
        at += it[1] * k;
      });
    }
    var sp = function (h) { return function (cx, gy, k) { return spruce(cx, gy, h * Math.min(1, k)); }; };
    if (!narrow) {
      put([[sp(200), 66], [sp(150), 50], [function (cx, gy, k) { return cottage(cx, gy, 92 * Math.min(1, k)); }, 120],
        [function (cx, gy, k) { return tonttu(cx - 6 * k, Math.max(snow(cx - 18 * k), snow(cx + 6 * k)), 74 * Math.min(1, k)); }, 84], [sp(118), 42], [sp(82), 30], [sp(52), 22]], 0, L);
      put([[sp(58), 24], [function (cx, gy, k) { return deer(cx - 56 * k, snow, 100 * Math.min(1, k), true); }, 112], [sp(128), 44],
        [function (cx, gy, k) { return church(cx, gy, 110 * Math.min(1, k)); }, 120], [sp(170), 58], [sp(210), 66]], R, W);
      // a few small spruces under the text, low enough to stay under the badges
      for (x = L + 40; x < R - 30; x += 140 + rnd() * 90) front.push(spruce(x, BH - frontH(x) + 2, 22 + rnd() * 16));
    } else if (!phone) { // tablets and small laptops: a group on each half
      put([[sp(96), 36], [function (cx, gy, k) { return cottage(cx, gy, 70 * Math.min(1, k)); }, 88],
        [function (cx, gy, k) { return tonttu(cx - 4 * k, Math.max(snow(cx - 14 * k), snow(cx + 6 * k)), 56 * Math.min(1, k)); }, 60], [sp(70), 28], [sp(112), 38]], 0, W / 2 - 30);
      put([[sp(84), 32], [function (cx, gy, k) { return deer(cx - 40 * k, snow, 72 * Math.min(1, k), true); }, 80], [sp(100), 36],
        [function (cx, gy, k) { return church(cx, gy, 84 * Math.min(1, k)); }, 92], [sp(120), 40]], W / 2 + 30, W);
    } else {
      put([[sp(96), 36], [function (cx, gy, k) { return cottage(cx, gy, 66 * Math.min(1, k)); }, 84],
        [function (cx, gy, k) { return tonttu(cx - 4 * k, Math.max(snow(cx - 14 * k), snow(cx + 6 * k)), 54 * Math.min(1, k)); }, 58], [sp(60), 26],
        [function (cx, gy, k) { return deer(cx - 38 * k, snow, 68 * Math.min(1, k), true); }, 76], [sp(84), 32], [sp(112), 38]], 0, W);
    }

    var s = '<svg width="' + W + '" height="' + BH + '" viewBox="0 0 ' + W + ' ' + BH + '" aria-hidden="true" focusable="false">' +
      '<defs><filter id="xpSh" x="-5%" y="-30%" width="110%" height="160%"><feDropShadow dx="0" dy="-1" stdDeviation="3.2" flood-color="#0b0820" flood-opacity=".45"/></filter>' +
      '<radialGradient id="xpWin" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#fff1c2"/><stop offset=".6" stop-color="#ffcf72"/><stop offset="1" stop-color="#f0a443"/></radialGradient>' +
      '<filter id="xpBl" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.5"/></filter><radialGradient id="xpGl"><stop offset="0" stop-color="#ffbe62" stop-opacity=".75"/><stop offset=".4" stop-color="#ffaa48" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="' + back + '" fill="#b4b6cb" filter="url(#xpSh)"/>' + // back layer opaque, so the video never shows through it
      '<g fill="#fffdf8" filter="url(#xpSh)"><path d="' + front.join('') + '"/>' + extra + '</g>' + lights;
    lit.forEach(function (p, i) {
      s += '<circle class="xp-gl" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(p[2] * 2.6) + '" fill="url(#xpGl)" style="animation-delay:-' + (i * 0.9).toFixed(1) + 's"/>';
    });
    smoke.forEach(function (p, i) {
      for (var j = 0; j < 3; j++) s += '<circle class="xp-sm" filter="url(#xpBl)" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(p[2] * 0.06) + '" style="animation-delay:-' + (j * 2 + i).toFixed(1) + 's"/>';
    });
    layer.innerHTML = s + '</svg>';
  }

  function setup() {
    var st = document.createElement('style');
    st.textContent =
      '.xp{position:absolute;left:0;right:0;bottom:-1px;z-index:2;pointer-events:none;opacity:0;transition:opacity 1.8s ease}' +
      '.xp svg{display:block;overflow:visible}' +
      '.xp-gl{mix-blend-mode:screen;animation:xpFl 4s ease-in-out infinite alternate}' +
      '.xp-sm{fill:#fffdf8;opacity:0;animation:xpSm 6s linear infinite;transform-box:fill-box;transform-origin:center}' +
      '@keyframes xpFl{0%{opacity:.85}50%{opacity:1}100%{opacity:.9}}' +
      '@keyframes xpSm{0%{opacity:0;transform:translate(0,0) scale(.6)}15%{opacity:.32}100%{opacity:0;transform:translate(14px,-46px) scale(2.4)}}' +
      '@media (prefers-reduced-motion:reduce){.xp-gl,.xp-sm{animation:none!important}.xp-sm{display:none}}' +
      '@media print{.xp{display:none}}';
    document.head.appendChild(st);
    layer = document.createElement('div');
    layer.className = 'xp';
    layer.setAttribute('aria-hidden', 'true');
    hero.appendChild(layer);
    build();
    var to;
    addEventListener('resize', function () { clearTimeout(to); to = setTimeout(build, 150); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { layer.style.opacity = '1'; }); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
