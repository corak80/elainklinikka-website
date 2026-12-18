(function () {
  var root = document.querySelector('.choc-calc[data-cc]');
  if (!root) return;
  var cfg = JSON.parse(root.getAttribute('data-cc'));
  var lang = root.getAttribute('data-lang') || 'fi';
  var form = root.querySelector('form');
  var weightIn = root.querySelector('#cc-weight');
  var amountIn = root.querySelector('#cc-amount');
  var pctIn = root.querySelector('#cc-pct');
  var pctField = root.querySelector('.cc-pct');
  var scale = root.querySelector('.cc-scale');
  var squares = root.querySelector('.cc-bar-squares');
  var fill = root.querySelector('.cc-bar-fill');
  var ticks = root.querySelector('.cc-bar-ticks');
  var call = root.querySelector('.cc-call');
  var results = root.querySelectorAll('.cc-result');
  var status = root.querySelector('.cc-sr');
  var out = root.querySelector('.cc-out');
  var announceTimer = null, current = null;
  // The bar has 15 squares: the 1st, 2nd and 3rd level start exactly at squares 4, 8 and 12,
  // the last 3 squares show amounts beyond the seizure level. Each stretch fills linearly.
  var SQUARES = 15, STOPS = [4, 8, 12];
  var touched = { weight: false, amount: false, pct: false };

  for (var i = 0; i < SQUARES; i++) {
    squares.appendChild(document.createElement('span'));
    fill.appendChild(document.createElement('span'));
  }
  for (var j = 0; j < 3; j++) {
    var tk = document.createElement('span');
    tk.style.setProperty('--n', STOPS[j]);
    ticks.appendChild(tk);
  }

  function num(v) {
    // tolerate a typed unit: "5 kg", "50g", "70 %"
    v = String(v || '').replace(/\s/g, '').replace(/(kg|g|%)$/i, '');
    // "1,000" on the English page is a thousand, never 1 g; elsewhere the comma is a decimal comma
    if (lang === 'en' && /^\d{1,3}(,\d{3})+$/.test(v)) v = v.replace(/,/g, '');
    v = v.replace(',', '.');
    if (!/^\d*\.?\d+$/.test(v)) return NaN;
    return parseFloat(v);
  }
  function fmt(n) {
    var s = String(n);
    return lang === 'en' ? s : s.replace('.', ',');
  }
  // Thresholds are shown rounded DOWN and the level is judged against the shown figure,
  // so the page never calls an amount "below" a number it printed as dangerous.
  function roundDown(g) {
    var e = 1e-9; // 99.99999999 from floating point must still floor to 100
    // 0.1 g steps under 2 g, so two levels never show the same figure for tiny dogs
    if (g < 2) return Math.max(0.1, Math.floor(g * 10 + e) / 10);
    if (g < 20) return Math.floor(g + e);
    if (g < 100) return Math.floor(g / 5 + e) * 5;
    return Math.floor(g / 10 + e) * 10;
  }
  function mix(a, b, f) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), out = '#';
    for (var sh = 16; sh >= 0; sh -= 8) {
      var c = Math.round(((x >> sh) & 255) + (((y >> sh) & 255) - ((x >> sh) & 255)) * f);
      out += (c < 16 ? '0' : '') + c.toString(16);
    }
    return out;
  }
  function typeOf(id) {
    for (var i = 0; i < cfg.types.length; i++) if (cfg.types[i].id === id) return cfg.types[i];
    return null;
  }
  function setSlot(name, text) {
    var els = root.querySelectorAll('[data-slot="' + name + '"]');
    for (var i = 0; i < els.length; i++) els[i].textContent = text;
  }
  function showResult(id) {
    for (var i = 0; i < results.length; i++) results[i].hidden = results[i].getAttribute('data-result') !== id;
    call.hidden = !id;
    // screen readers hear the result once typing pauses, not on every keystroke
    if (id === current) return;
    current = id;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () {
      var r = id && root.querySelector('[data-result="' + id + '"]');
      status.textContent = r ? r.textContent.replace(/\s+/g, ' ').trim() : '';
    }, 700);
  }
  function err(name, on) {
    var el = root.querySelector('#cc-' + name + '-err');
    var input = name === 'weight' ? weightIn : name === 'pct' ? pctIn : amountIn;
    el.hidden = !on;
    if (on) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  function update() {
    var checked = form.querySelector('input[name="cc-type"]:checked');
    var type = checked ? typeOf(checked.value) : null;
    var w = num(weightIn.value);
    var g = num(amountIn.value);
    var wOk = w >= 0.5 && w <= 90;
    var gOk = g > 0 && g <= 10000;
    var isDark = !!(type && type.perPct);
    var pctRaw = pctIn.value.trim();
    var pct = pctRaw === '' ? 100 : num(pctRaw);
    var pctOk = pct >= 30 && pct <= 100;
    pctField.hidden = !isDark;
    err('weight', touched.weight && weightIn.value.trim() !== '' && !wOk);
    err('amount', touched.amount && amountIn.value.trim() !== '' && !gOk);
    err('pct', isDark && touched.pct && !pctOk);

    if (type && type.mg === 0) { // white chocolate: no levels
      scale.hidden = true;
      showResult('rw');
      return;
    }
    if (!type || !wOk || (isDark && !pctOk)) { scale.hidden = true; showResult(null); return; }

    var mg = isDark ? pct * type.perPct : type.mg;
    root.style.setProperty('--cc-choc', isDark ? mix('#7a4a30', '#2a160d', (pct - 30) / 70) : type.swatch);
    // th[0] = "close to", th[1..3] = mild signs, heart problems, seizures (grams, rounded down)
    var th = cfg.levels.map(function (mgPerKg) { return roundDown(mgPerKg * w / mg); });
    setSlot('w', fmt(w));
    setSlot('a', fmt(th[1]));
    setSlot('b', fmt(th[2]));
    setSlot('c', fmt(th[3]));
    scale.hidden = false;

    var tickEls = ticks.children;
    for (var t = 0; t < 3; t++) tickEls[t].textContent = fmt(th[t + 1]) + ' g';

    var level = 0;
    if (gOk) for (var l = 0; l < 4; l++) if (g >= th[l]) level = l + 1;
    // piecewise: [0,mild]→[0,4], [mild,heart]→[4,8], [heart,seizure]→[8,12], [seizure,1.25·seizure]→[12,15] squares
    var pts = [[0, 0], [th[1], 4], [th[2], 8], [th[3], 12], [th[3] * 1.25, 15]];
    var sq = 0;
    if (gOk) {
      sq = 15;
      for (var p = 1; p < pts.length; p++) {
        if (g <= pts[p][0]) {
          var a = pts[p - 1], b = pts[p];
          sq = a[1] + (b[1] - a[1]) * (g - a[0]) / (b[0] - a[0]);
          break;
        }
      }
    }
    fill.style.clipPath = 'inset(0 ' + (100 - sq / SQUARES * 100) + '% 0 0)';
    var items = scale.querySelectorAll('.cc-thresholds li');
    for (var i2 = 0; i2 < items.length; i2++) items[i2].classList.toggle('is-reached', gOk && level >= i2 + 2);
    showResult(gOk ? ['r0', 'rc', 'r1', 'r2', 'r3'][level] : null);
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  // Enter / the phone keyboard's Next-Done key: go to the next empty field, or to the result.
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fields = [weightIn, pctField.hidden ? null : pctIn, amountIn];
    var active = document.activeElement;
    for (var i = fields.indexOf(active) + 1; i < fields.length; i++) {
      if (fields[i] && fields[i].value.trim() === '' && fields[i] !== pctIn) { fields[i].focus(); return; }
    }
    if (current) {
      if (active && active.blur) active.blur();
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }
  });
  weightIn.addEventListener('blur', function () { touched.weight = true; update(); });
  amountIn.addEventListener('blur', function () { touched.amount = true; update(); });
  pctIn.addEventListener('blur', function () { touched.pct = true; update(); });
  root.hidden = false;
  update();
})();
