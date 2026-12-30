// Finding a plant by the name an owner types (FI/SV/EN/Latin on every page language).
// Shared by the page (inlined by plant-search.js) and the tests. No DOM in here.
// Rules that matter (docs/superpowers/specs/2026-12-30-plant-search-design.md): several matches are listed
// most dangerous first; a plant opens by itself only when the exact name fits that one plant and no other;
// a misspelling is only suggested.
var plantMatch = (function () {
  var RANK = { now: 0, call: 1, mild: 2, none: 3 };
  // words around the plant name in a typed question
  var FILLER = (' onko ovatko myrkyllinen myrkyllisia myrkyllista myrkyllisyys myrkytys vaarallinen vaarallisia kasvi kasvit kasvin kukka kukat marjat lehdet kissa kissan kissalle kissoille koira koiran koiralle koirille soi syonyt ja tai' +
    ' ar giftig giftigt giftiga giftighet vaxt vaxten vaxter blomma blommor farlig farligt farliga for katt katten katter hund hunden hundar at och eller' +
    ' is are a an the plant plants flower flowers poisonous toxic toxicity dangerous safe harmful to cat cats dog dogs my ate and or ').split(' ');

  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function squash(s) { return s.replace(/ /g, ''); }

  // plants: [{ id, level, names[] }], level = the worse of cat and dog
  function build(plants) {
    return plants.map(function (p) {
      return { id: p.id, rank: RANK[p.level], names: p.names.map(function (n) { return { text: n, key: squash(norm(n)), words: norm(n).split(' ') }; }) };
    });
  }

  function byDanger(a, b) { return a.rank - b.rank || (b.exact - a.exact) || (a.id < b.id ? -1 : 1); }

  // "lilja" inside "päivänlilja". Three letters must start or end a word: "ros" fits "julros", not "virosa".
  function inside(n, key) {
    if (key.length > 3) return n.key.indexOf(key) > 0;
    return key.length === 3 && n.words.some(function (w) { return w.indexOf(key) === 0 || w.slice(-3) === key; });
  }

  function lookup(index, key) {
    var out = [];
    index.forEach(function (p) {
      var best = null, score = 0;
      p.names.forEach(function (n) {
        var s = n.key === key ? 3 : n.key.indexOf(key) === 0 ? 2 : inside(n, key) ? 1 : 0;
        if (s > score) { score = s; best = n; }
      });
      if (best) out.push({ id: p.id, name: best.text, rank: p.rank, exact: score === 3 ? 1 : 0, start: score > 1 });
    });
    return out.sort(byDanger);
  }

  // edits needed to turn a into b, a swap of two neighbours counts as one
  function distance(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  function suggest(index, key) {
    var max = key.length > 7 ? 2 : key.length > 3 ? 1 : 0, out = [], more = [], cut;
    index.forEach(function (p) {
      var best = null, dist = max + 1;
      p.names.forEach(function (n) {
        if (Math.abs(n.key.length - key.length) >= dist) return;
        var x = distance(key, n.key);
        if (x < dist) { dist = x; best = n; }
      });
      if (best) out.push({ id: p.id, name: best.text, rank: p.rank, exact: 0, dist: dist });
    });
    out.sort(function (a, b) { return a.dist - b.dist || byDanger(a, b); });
    // same beginning, other ending: "hyasintin", "joulutähden"
    for (cut = 1; cut < 4 && !more.length && key.length - cut > 4; cut++) {
      more = lookup(index, key.slice(0, -cut)).filter(function (h) { return h.start && !out.some(function (o) { return o.id === h.id; }); });
    }
    return out.concat(more).slice(0, 6);
  }

  // Lilies kill cats, so a lily word we do not know ("kultanauhalilja", "liljakimppu", "tiger lillies") lists them too.
  function lilies(index, word) {
    var m = /lil+(j|y|ie)/.exec(word);
    return m ? lookup(index, m[1] === 'j' ? 'lilja' : 'lily') : [];
  }

  function find(index, query) {
    var words = norm(query).split(' ').filter(Boolean);
    var core = words.filter(function (w) { return FILLER.indexOf(w) < 0; });
    var keys = [words.join(''), core.join('')].filter(function (k, i, all) { return k.length > 1 && all.indexOf(k) === i; });
    var none = { open: null, enter: null, hits: [], close: [], short: !keys.length };
    var hits = [];
    keys.some(function (k) { hits = lookup(index, k); return hits.length; });
    // Endings ("liljat", "orkideat", "tulpaner"): one or two letters off must leave a whole plant name.
    // Listed, never opened. Anything looser ("joulutähden") is only a suggestion below.
    var ending = false, byWord = false;
    if (!hits.length) {
      keys.some(function (k) {
        for (var cut = 1; cut < 3 && k.length - cut > 2; cut++) {
          var found = lookup(index, k.slice(0, -cut));
          if (found.some(function (h) { return h.exact; })) { hits = found; ending = true; return true; }
        }
        return false;
      });
    }
    // "tulppaanin sipuli", "punainen joulutähti": try the words one by one. Listed, never opened.
    if (!hits.length && core.length > 1) {
      core.forEach(function (w) {
        if (w.length < 4) return;
        var found = lookup(index, w);
        for (var cut = 1; cut < 3 && !found.length && w.length - cut > 3; cut++) {
          found = lookup(index, w.slice(0, -cut)).filter(function (h) { return h.exact; });
        }
        if (!found.length) found = lilies(index, w);
        found.forEach(function (h) { if (!hits.some(function (o) { return o.id === h.id; })) hits.push(h); });
      });
      hits.sort(byDanger);
      byWord = true;
    }
    if (!hits.length && keys.length) { hits = lilies(index, keys[0]); byWord = byWord || hits.length > 0; }
    if (!hits.length) {
      none.close = keys.length ? suggest(index, keys[keys.length - 1]) : [];
      return none;
    }
    return {
      open: !ending && !byWord && hits.length === 1 && hits[0].exact ? hits[0].id : null,
      // what Enter may open: one plant whose whole name was typed, an ending allowed ("tulppaanit"), never part of a name ("saniainen")
      // or one word of another plant's name ("desert rose")
      enter: !byWord && hits.length === 1 && hits[0].exact ? hits[0].id : null,
      hits: hits, close: [], short: false,
    };
  }

  return { norm: norm, build: build, find: find, RANK: RANK };
})();
if (typeof module !== 'undefined') module.exports = plantMatch;
