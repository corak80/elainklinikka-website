// Christmas section borders, look 1 "Metsäpolku": the paper-cut village of the hero continues down the page.
// Every border between homepage sections becomes a low snow drift, and on it, by turns on the left and the
// right, a small silhouette scene of a Nordic winter: a hare, a fox, a dog and a cat, a cat on a fence, an owl
// and a sleeping hedgehog, a reindeer, a tonttu at the mailbox; the last border is the village at night rising
// out of the dark footer. The drift is the colour of the section below, so it runs straight into it.
// Purely decorative: aria-hidden, no pointer events, nothing under Save-Data, still under reduced motion,
// hidden in print. The room for it (extra bottom padding on every section) is static CSS in index.html, rule
// "Christmas: room at the bottom of every section"; to switch off, remove that rule and this script's line,
// run `node build-homepages.js`, push, purge.
// Source of js/xmas-forest.js:  npx --yes esbuild js/xmas-forest.src.js --minify --target=es2017 --outfile=js/xmas-forest.js
(function () {
  if (navigator.connection && navigator.connection.saveData) return;
  var secs = [].slice.call(document.querySelectorAll('main section.section, footer.footer'));
  if (secs.length < 2) return;
  var INK = '#2a2d50', BACK = '#dde1ec', RED = '#c3333c';
  var layers = [], W = 0, seed = 5;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function f(v) { return v.toFixed(1); }
  // the colour along the top edge of a section: [colour at the left, colour at the right]
  function bg(el) {
    var c = getComputedStyle(el), b = c.backgroundColor, g = c.backgroundImage, m;
    if (g && (m = g.match(/linear-gradient\(135deg, rgba?\(([^)]*)\) 0%, rgba?\(([^)]*)\) 100%\)/))) {
      var a = m[1].split(',').map(Number), z = m[2].split(',').map(Number), t = el.offsetWidth / (el.offsetWidth + el.offsetHeight);
      return ['rgb(' + a.slice(0, 3).join(',') + ')', 'rgb(' + a.slice(0, 3).map(function (v, j) { return Math.round(v + (z[j] - v) * t); }).join(',') + ')'];
    }
    if (b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent') return [b, b];
    return ['#ffffff', '#ffffff'];
  }

  // ---------- silhouettes: local boxes w wide, standing on y = 100, facing right ----------
  function ring(x, y, r) { return 'M' + (x + r) + ' ' + y + 'A' + r + ' ' + r + ' 0 1 0 ' + (x - r) + ' ' + y + 'A' + r + ' ' + r + ' 0 1 0 ' + (x + r) + ' ' + y + 'Z'; }
  var S = {
    hare: { w: 72, top: 0.5, holes: 1, d: 'M17 100C9 100 5 95 5 88C4 85 2 83 2 80C1.5 77 3.5 74.5 6.5 75.5C8 67 13 59 21 55C29 51 37 49 42 45C45 42 46 38 46 34' +
      'C44 25 39 13 37 5C36.5 2 39.5 0.5 41.5 3.5C45.5 10 49.5 20 51.5 28C51.5 19 52.5 9 55 3C56.5 0.5 59.5 1.5 59.5 4.5C59.5 13 57.5 22 55.5 30' +
      'C60.5 30.5 65.5 33.5 68.5 37.5C70.5 40 70 42.5 67 43.5C64 44.5 62 46.5 61 49.5C59.5 53 57.5 55 56.5 58C55.5 63 56.5 69 57.5 75' +
      'L58 96C58 98.5 60.5 99.5 64 100L51 100L51.5 83C49 86 46.5 90 45.5 95L46.5 100Z' + ring(60, 36.5, 1.4) },
    fox: { w: 118, top: 39, holes: 1, d: 'M2 82C6 74 16 68 30 67C42 64 58 63 72 63C78 63 82 61 85 57C86 54 87 51 88 48L89 40L93 47L96 39L98 48' +
      'C102 50 107 53 113 55L117 57C116 59 114 60 111 60C106 61 101 62 98 63C96 66 94 70 93 74' +
      'L93 96L95.5 100L89.5 100L89 96L88.5 79L86.5 79.5L86.5 96L87.5 100L82 100L82 96L81.5 79.5' +
      'C76 80.5 66 80.5 58 79.5C56 83 55.5 87 55.5 90L56 97L58 100L52 100L51 96L49.5 89L48 88.5' +
      'L47.5 96L48 100L42.5 100L42.5 96L41.5 86C39 82 35.5 80 32 80C24 82 16 87 8 88C5 88 3 86 2 82Z' + ring(102.5, 52.5, 1.2) },
    cat: { w: 60, top: 15, d: 'M20 100C10 100 6 92 7 82C8 70 14 60 22 54C26 50 28 46 28 41C28 36 28 32 30 29L29 16L36 24C38 23 40 23 42 24L47 15L47.5 27' +
      'C49.5 30 50 34 48.5 37C47 40 44 42 41 43C42 50 44 58 44 66L45 97C45 99 46.5 100 49 100L38 100L38 80C36 86 33 92 30 96L30 100Z',
      stroke: [['M13 98C24 101.5 46 101.5 54 97.5C58 95.5 58.5 92 55.5 91.5', 4.2]] },
    dog: { w: 66, top: 17, d: 'M18 100C9 100 6 92 7 84C8 74 13 66 20 60C25 56 29 52 31 47C32 42 32 37 34 33L35 19L41 27L46 26L50 17L51 30' +
      'C54 32 58 34 62 36C64 37 65 39 63 41C60 43 56 43 52 44C51 48 53 51 51 54C53 57 51 60 52 63C52 68 51 72 51 76' +
      'L51 97C51 99 53 100 56 100L45 100L45 80C42 85 38 91 36 95L36 100Z',
      stroke: [['M22 60C11 59 8 46 16 40C22 36 29 41 26 46', 7]] },
    hog: { w: 66, top: 74, holes: 1, d: (function () {
      var d = 'M3 100', i, a, r;
      for (i = 0; i <= 20; i++) { a = Math.PI - i * (Math.PI - 0.5) / 20; r = i % 2 ? 1.17 : 1; d += 'L' + f(30 + 27 * r * Math.cos(a)) + ' ' + f(100 - 21 * r * Math.sin(a)); }
      return d + 'C57 91 61.5 94.5 63 97.5C62.5 99.5 59 100 55 100Z' + ring(56.5, 95, 0.9);
    })() },
    owl: { w: 42, top: 22, holes: 1, d: 'M8 66C5 54 6 42 11 34L9 22L16 29C19 28 23 28 26 29L33 22L31 34C36 42 37 54 34 66C32 72 27 74 21 74C15 74 10 72 8 66Z' +
      ring(15, 40, 3.6) + ring(27, 40, 3.6) + 'M19.5 43.5L22.5 43.5L21 47.5Z',
      d2: 'M10 71L32 71L33 94C34 97 37 99 40 100L2 100C5 99 8 97 9 94Z' },
    finch: { w: 37, top: 75, d: 'M2 88L8 90C10 96 18 99 24 97C30 95 33 90 32 85C33.5 84.5 35 84.5 36 85.5L33 81.5C31 77 26 75.5 22 77C17 79 13 83 8 86Z' +
      'M19 96L18.5 100L20 100L20.6 96Z', red: 'M31.6 87C30 93 24 97.5 17 97.2C22 95 27 92 29 87Z' },
    mailbox: { w: 32, top: 43, d: 'M14 100L14 65L18 65L18 100Z M2 66L2 52C2 46 6 43 13 43L21 43C27 43 30 46 30 52L30 66Z',
      red: 'M16 61C13.2 58.8 10.6 56.6 10.6 54C10.6 52 12.1 50.7 13.6 50.7C14.8 50.7 15.6 51.4 16 52.2C16.4 51.4 17.2 50.7 18.4 50.7C19.9 50.7 21.4 52 21.4 54C21.4 56.6 18.8 58.8 16 61Z' }
  };
  // reindeer from the hero village (feet on y = 100)
  S.deer = { w: 105, top: -19, d: 'M26 51C36 48 52 49 64 47C69 46 72 44 75 40C78 35 82 30 85 26L88 24C92 23 96 25 100 29C103 31 104 34 101 36C98 37 94 37 91 38' +
    'L90 42L92 45L88 46L90 49L86 50L87 53L83 54C82 56 81 58 80 60C79 64 78.5 68 78.5 72L78 84L78.5 96L79.5 100L75.8 100L75.5 96L75 85L75 72L74 70' +
    'L73 74L72.5 84L72.5 96L73 100L69.5 100L69.3 96L69.2 84C69 76 68.5 70 68 66C60 67.5 46 68 38 66' +
    'C38 68 37.5 70 37 71L31 81L32.5 96L33 100L29.5 100L29 96L26.5 79L29.5 72L23.5 81L25 96L25.5 100L22 100L21.5 96L18.5 79' +
    'C20 71 19.5 62 21.5 56C22 54 23 52.5 24 52L20.5 51.5C21.5 49.5 23.5 49.5 26 51ZM85 27C82 24 78 22 75 23C78 25 81 28 84 29Z',
    stroke: [['M86 25C83 16 79 10 80 1C80 -5 84 -10 91 -13', 3.2], ['M80 7L87 3M80 1L85 -5M91 -13L97 -12M89 -12L91 -19M84 -9L84 -16', 2.2],
      ['M88 22L92 15L96 16M92 15L93 11', 2.2], ['M89 25C89 15 92 7 99 2', 2.6], ['M94 9L101 8M98 3L104 -2M98 3L99 -5', 1.9]] };
  // tonttu with a red cap and a lit lantern (feet on y = 100)
  S.tonttu = { w: 46, top: 44, d: 'M11 80L6 100L38 100L33 80Z', d2: 'M9 99h10v4h-10Z M25 99h10v4h-10Z M33 87L47 77L48.4 78.4L34.4 88.4Z',
    beard: 'M8.5 71C6 82 13 91 22 93C31 91 38 82 35.5 71Z', nose: [22, 74, 3.4],
    red: 'M13 44C20 50 31 60 37 72.5L7 72.5C11 64 15 55 13 44Z', lamp: [48, 83] };

  // one silhouette, centred on x, standing on y, h px tall; colour c
  function sil(name, x, y, h, flip, c) {
    var s = S[name], k = h / (100 - s.top);
    var t = 'translate(' + f(x) + ' ' + f(y) + ') scale(' + (flip ? -k : k).toFixed(4) + ' ' + k.toFixed(4) + ') translate(' + (-s.w / 2) + ' -100)';
    var o = '<g transform="' + t + '"><path d="' + s.d + '" fill="' + c + '"' + (s.holes ? ' fill-rule="evenodd"' : '') + '/>' + (s.d2 ? '<path d="' + s.d2 + '" fill="' + c + '"/>' : '');
    (s.stroke || []).forEach(function (p) { o += '<path d="' + p[0] + '" fill="none" stroke="' + c + '" stroke-width="' + p[1] + '" stroke-linecap="round" stroke-linejoin="round"/>'; });
    if (s.beard) o += '<path d="' + s.beard + '" fill="#eceef5"/>';
    if (s.red) o += '<path d="' + s.red + '" fill="' + RED + '"/>';
    if (s.nose) o += '<circle cx="' + s.nose[0] + '" cy="' + s.nose[1] + '" r="' + s.nose[2] + '" fill="#e9a690"/>';
    if (s.lamp) o += '<rect x="' + (s.lamp[0] - 4) + '" y="' + (s.lamp[1] - 2) + '" width="9" height="10" rx="1" fill="url(#xfWin)"/><circle cx="' + (s.lamp[0] + 0.5) + '" cy="' + (s.lamp[1] + 3) + '" r="16" fill="url(#xfGl)"/>';
    return o + '</g>';
  }
  function spruce(x, y, h, c) {
    var n = h > 70 ? 5 : 4, top = y - h, tH = h * 0.88, R = [], i;
    for (i = 1; i <= n; i++) {
      var yy = top + tH * i / n, w = h * 0.34 * (0.3 + 0.7 * i / n) * (0.9 + rnd() * 0.2);
      R.push([x + w, yy + h * 0.02]);
      if (i < n) R.push([x + w * 0.38, yy - tH / n * 0.18]);
    }
    var tw = Math.max(1.4, h * 0.035), d = 'M' + f(x) + ' ' + f(top);
    R.forEach(function (p) { d += 'L' + f(p[0]) + ' ' + f(p[1]); });
    d += 'L' + f(x + tw) + ' ' + f(top + tH) + 'L' + f(x + tw) + ' ' + f(y + 4) + 'L' + f(x - tw) + ' ' + f(y + 4) + 'L' + f(x - tw) + ' ' + f(top + tH);
    for (i = R.length - 1; i >= 0; i--) d += 'L' + f(2 * x - R[i][0]) + ' ' + f(R[i][1]);
    return '<path d="' + d + 'Z" fill="' + c + '"/>';
  }
  function fence(x0, x1, y, h, c) {
    var d = '', x;
    for (x = x0; x <= x1; x += h * 0.42) d += 'M' + f(x - h * 0.07) + ' ' + f(y + 8) + 'V' + f(y - h * 0.86) + 'L' + f(x) + ' ' + f(y - h) + 'L' + f(x + h * 0.07) + ' ' + f(y - h * 0.86) + 'V' + f(y + 8) + 'Z';
    d += 'M' + f(x0 - h * 0.2) + ' ' + f(y - h * 0.7) + 'H' + f(x1 + h * 0.2) + 'v' + f(h * 0.1) + 'H' + f(x0 - h * 0.2) + 'Z';
    d += 'M' + f(x0 - h * 0.2) + ' ' + f(y - h * 0.32) + 'H' + f(x1 + h * 0.2) + 'v' + f(h * 0.1) + 'H' + f(x0 - h * 0.2) + 'Z';
    return '<path d="' + d + '" fill="' + c + '"/>';
  }
  function house(x, y, s, c, church) {
    var d, w = '';
    if (!church) {
      d = 'M' + f(x - 0.5 * s) + ' ' + f(y + 4) + 'V' + f(y - 0.58 * s) + 'L' + f(x - 0.64 * s) + ' ' + f(y - 0.56 * s) + 'L' + f(x) + ' ' + f(y - 1.02 * s) +
        'L' + f(x + 0.14 * s) + ' ' + f(y - 0.92 * s) + 'V' + f(y - 1.04 * s) + 'H' + f(x + 0.28 * s) + 'V' + f(y - 0.82 * s) +
        'L' + f(x + 0.64 * s) + ' ' + f(y - 0.56 * s) + 'L' + f(x + 0.5 * s) + ' ' + f(y - 0.58 * s) + 'V' + f(y + 4) + 'Z';
      w = [[-0.38, -0.44], [0.14, -0.44]].map(function (p) { return '<rect x="' + f(x + p[0] * s) + '" y="' + f(y + p[1] * s) + '" width="' + f(0.2 * s) + '" height="' + f(0.2 * s) + '" fill="url(#xfWin)"/>'; }).join('');
    } else {
      d = 'M' + f(x - 0.5 * s) + ' ' + f(y + 4) + 'V' + f(y - 0.48 * s) + 'L' + f(x - 0.56 * s) + ' ' + f(y - 0.46 * s) + 'L' + f(x - 0.16 * s) + ' ' + f(y - 0.8 * s) +
        'L' + f(x + 0.2 * s) + ' ' + f(y - 0.56 * s) + 'V' + f(y - 0.96 * s) + 'H' + f(x + 0.17 * s) + 'L' + f(x + 0.35 * s) + ' ' + f(y - 1.46 * s) +
        'L' + f(x + 0.53 * s) + ' ' + f(y - 0.96 * s) + 'H' + f(x + 0.5 * s) + 'V' + f(y + 4) + 'Z' +
        'M' + f(x + 0.34 * s) + ' ' + f(y - 1.44 * s) + 'v' + f(-0.2 * s) + 'h1.6v' + f(0.2 * s) + 'Z' + 'M' + f(x + 0.29 * s) + ' ' + f(y - 1.58 * s) + 'h' + f(0.12 * s) + 'v1.6h' + f(-0.12 * s) + 'Z';
      w = [[-0.4, -0.36, 0.2], [-0.17, -0.36, 0.2], [0.3, -0.78, 0.17]].map(function (p) {
        return '<path d="M' + f(x + p[0] * s) + ' ' + f(y + (p[1] + p[2]) * s) + 'V' + f(y + p[1] * s + 0.05 * s) + 'a' + f(0.05 * s) + ' ' + f(0.05 * s) + ' 0 0 1 ' + f(0.1 * s) + ' 0V' + f(y + (p[1] + p[2]) * s) + 'Z" fill="url(#xfWin)"/>';
      }).join('');
    }
    return '<path d="' + d + '" fill="' + c + '"/>' + w + '<circle cx="' + f(x) + '" cy="' + f(y - 0.4 * s) + '" r="' + f(0.9 * s) + '" fill="url(#xfGl)" opacity=".7"/>';
  }

  // ---------- the scenes: [kind, dx, size, flip]; dx and size in px at full size ----------
  var SCENES = [
    [['sp', -78, 66], ['sp', -46, 44], ['hare', 8, 48], ['sp', 58, 32], ['sp', 78, 22]],
    [['sp', -96, 30], ['sp', -66, 60, 0, 'finch'], ['fox', 14, 36], ['sp', 86, 46], ['sp', 110, 28]],
    [['sp', -92, 60], ['dog', -30, 54], ['cat', 18, 42, 1], ['sp', 66, 38], ['sp', 88, 24]],
    [['fence', -86, 36, 26], ['cat', -42, 34, 0, 'onfence'], ['sp', 62, 64], ['sp', 92, 40]],
    [['sp', -96, 58], ['owl', -46, 54], ['hog', 16, 25], ['sp', 66, 40], ['sp', 88, 26]],
    [['sp', -108, 74], ['sp', -78, 46], ['deer', 6, 68, 1], ['sp', 76, 50], ['sp', 100, 30]],
    [['mailbox', -44, 42, 0, 'finch'], ['tonttu', 8, 50], ['sp', 66, 56], ['sp', 92, 34]]
  ];

  function build() {
    var w = document.documentElement.clientWidth;
    if (w === W) return;
    W = w; seed = 5;
    var phone = W < 720, k = W < 481 ? 0.62 : W < 769 ? 0.72 : 1.2; // in step with the padding rule in index.html
    layers.forEach(function (L, i) {
      var bgs = bg(L.el), below = bgs[0], last = L.el.tagName === 'FOOTER', H = Math.round((last ? 92 : 88) * k), id = 'xf' + i;
      var cx = i % 2 ? W * (phone ? 0.68 : 0.8) : W * (phone ? 0.32 : 0.2);
      function hill(x) { var d = (x - cx) / (170 * k); return 13 * k * Math.exp(-d * d); }
      function snowY(x) { return H - (7 * k + 2.4 * Math.sin(x * 0.019 + i * 1.7) + 1.4 * Math.sin(x * 0.047 + i) + (last ? 7 * k + 5 * Math.sin(x * 0.011 + 1) : hill(x))); }
      function backY(x) { var d = (x - cx) / (250 * k), g = last ? 1 : Math.exp(-d * d); return H - (8 * k + (last ? 30 : 26) * k * g + 4 * Math.sin(x * 0.013 + i)); }
      var o = '<svg width="' + W + '" height="' + (H + 2) + '" aria-hidden="true" focusable="false"><defs>' +
        '<filter id="' + id + 's" x="-2%" y="-40%" width="104%" height="140%"><feDropShadow dx="0" dy="-1" stdDeviation="1.4" flood-color="' + INK + '" flood-opacity=".22"/></filter>' +
        '<linearGradient id="' + id + 'd" x1="0" y1="0" x2="' + W + '" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + bgs[0] + '"/><stop offset="1" stop-color="' + bgs[1] + '"/></linearGradient></defs>';
      // back: a pale hill with pale spruces, around the scene (along the whole border above the footer)
      var back = 'M0 ' + (H + 2), x;
      for (x = 0; x <= W + 8; x += 8) back += 'L' + x + ' ' + f(backY(x));
      back += 'L' + (W + 8) + ' ' + (H + 2) + 'Z';
      o += '<path d="' + back + '" fill="' + (last ? '#c9cddd' : BACK) + '"/>';
      for (x = 4; x < W; x += (last ? 18 : 22) * k + rnd() * 16 * k) {
        var d0 = (x - cx) / (230 * k), g = last ? 0.7 + 0.3 * Math.sin(x * 0.004 + 2) : Math.exp(-d0 * d0);
        if (g > 0.12) o += spruce(x, backY(x) + 3, (14 + rnd() * 26) * k * g + 6 * k, last ? '#c9cddd' : BACK);
      }
      // the scene, standing in the drift
      var c = last ? below : INK, at = function (dx) { return cx + dx * k; }, gy = function (dx) { return snowY(at(dx)) + 3 * k; };
      if (!last) {
        var fenceTop = 0;
        SCENES[i % SCENES.length].forEach(function (it) {
          var X = at(it[1]), Y = gy(it[1]), sz = it[2] * k;
          if (it[0] === 'sp') { o += spruce(X, Y, sz, c); if (it[4] === 'finch') o += sil('finch', X + 1 * k, Y - sz + 1, 13 * k, 0, c); }
          else if (it[0] === 'fence') { // level top: set on the lowest snow under it, the posts run down into the drift
            var fy = Math.max(Y, gy((it[1] + it[2]) / 2), gy(it[2])), fh = it[3] * k;
            o += fence(X, at(it[2]), fy, fh, c); fenceTop = fy - fh * 0.7 + 1;
          }
          else if (it[4] === 'onfence') { o += sil(it[0], X, fenceTop, sz, it[3], c); }
          else { o += sil(it[0], X, Y, sz, it[3], c); if (it[4] === 'finch') o += sil('finch', X + 4 * k, Y - sz * 0.98 - 0.5, 12 * k, 1, c); }
        });
        // a few small spruces out on the other side, so the drift is not empty there
        var ox = W - cx + (i % 2 ? 60 : -60) * k;
        [[-30, 26], [-8, 40], [16, 20]].forEach(function (p) { o += spruce(ox + p[0] * k, snowY(ox + p[0] * k) + 3 * k, p[1] * k, c); });
      } else {
        // the village at night, rising out of the footer
        var hx = [W * (phone ? 0.2 : 0.14), W * (phone ? 0.76 : 0.84)], sp = phone ? 26 : 30; // out at the sides, clear of the FAQ text
        for (x = 10; x < W; x += sp * k + rnd() * 18 * k) {
          var near = Math.min(Math.abs(x - hx[0]), Math.abs(x - hx[1]));
          if (near > 60 * k) o += spruce(x, snowY(x) + 3, (22 + rnd() * 30) * k, c);
        }
        o += house(hx[0], snowY(hx[0]) + 3, 56 * k, c) + house(hx[1], snowY(hx[1]) + 3, 52 * k, c, 1);
      }
      // the drift itself, in the colour of the section below
      var dr = 'M0 ' + (H + 2);
      for (x = 0; x <= W + 8; x += 6) dr += 'L' + x + ' ' + f(snowY(x));
      dr += 'L' + (W + 8) + ' ' + (H + 2) + 'Z';
      o += '<path d="' + dr + '" fill="url(#' + id + 'd)" filter="url(#' + id + 's)"/>';
      L.box.innerHTML = o + '</svg>';
    });
  }

  function setup() {
    var st = document.createElement('style');
    st.textContent =
      '.xf{position:relative;height:0;z-index:3;pointer-events:none;opacity:0;transition:opacity 1.6s ease}' +
      '.xf svg{position:absolute;left:0;bottom:-2px;display:block;overflow:visible}' +
      '@media (prefers-reduced-motion:reduce){.xf{transition:none}}' +
      '@media print{.xf{display:none}}';
    document.head.appendChild(st);
    // shared gradients for lit windows and the lantern
    var defs = document.createElement('div');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defs.setAttribute('aria-hidden', 'true');
    defs.innerHTML = '<svg width="0" height="0" focusable="false"><defs><radialGradient id="xfWin" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#fff1c2"/><stop offset=".6" stop-color="#ffcf72"/><stop offset="1" stop-color="#f0a443"/></radialGradient>' +
      '<radialGradient id="xfGl"><stop offset="0" stop-color="#ffbe62" stop-opacity=".55"/><stop offset=".4" stop-color="#ffaa48" stop-opacity=".18"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient></defs></svg>';
    document.body.appendChild(defs);
    for (var i = 1; i < secs.length; i++) {
      var d = document.createElement('div');
      d.className = 'xf';
      d.setAttribute('aria-hidden', 'true');
      secs[i].parentNode.insertBefore(d, secs[i]);
      layers.push({ box: d, el: secs[i] });
    }
    build();
    var to;
    addEventListener('resize', function () { clearTimeout(to); to = setTimeout(build, 150); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { layers.forEach(function (L) { L.box.style.opacity = '1'; }); }); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
