// Runs inside plant-search.js's wrapper, after plant-match.js. Everything the owner typed or that comes from the
// data is written with textContent, never as HTML. Nothing is stored or sent.
var root = document.querySelector('.plant-search');
if (!root) return;
var data = JSON.parse(root.querySelector('.ps-data').textContent);
var ui = data.ui;
var form = root.querySelector('form'), input = root.querySelector('#ps-q'), clear = root.querySelector('.ps-clear');
var out = root.querySelector('.ps-out'), call = root.querySelector('.ps-call'), status = root.querySelector('.ps-sr');
var icons = root.querySelector('.ps-icons').content;
var stage = root.querySelector('.ps-stage'), examples = root.querySelector('.ps-examples'), figure = root.querySelector('.ps-plate');
var byId = {}, timer = null, last = null;
data.plants.forEach(function (p) { byId[p.id] = p; });
var index = plantMatch.build(data.plants.map(function (p) { return { id: p.id, level: p.l, names: p.a }; }));

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function icon(level) { return icons.querySelector('[data-icon="' + level + '"] svg').cloneNode(true); }
// The plant's old plate, or its initial when there is none.
function plate(p) {
  if (!p.i) { var ini = el('span', 'ps-initial', p.n.charAt(0)); ini.setAttribute('aria-hidden', 'true'); return ini; }
  var img = el('img');
  img.width = p.i[0]; img.height = p.i[1]; img.alt = ''; img.decoding = 'async';
  img.src = '/images/kasvit/' + p.id + '.webp';
  return img;
}
var staged;
function setStage(p, caption) { // null = the four examples
  root.setAttribute('data-stage', p ? (caption ? 'plant' : 'peek') : 'examples');
  examples.hidden = !!p; figure.hidden = !p;
  if (p && staged !== p.id) { figure.textContent = ''; figure.appendChild(plate(p)); }
  staged = p && p.id;
  var old = figure.querySelector('figcaption');
  if (old) old.remove();
  if (p && p.i && caption) figure.appendChild(el('figcaption', '', ui.plate));
}
function say(text) {
  clearTimeout(timer);
  timer = setTimeout(function () { status.textContent = text; }, 700); // once typing pauses
}
function show(nodes, withCall) {
  out.textContent = '';
  nodes.forEach(function (n) { out.appendChild(n); });
  out.hidden = !nodes.length;
  call.hidden = !withCall;
}

function card(p, backTo) {
  var head = el('div', 'ps-head'), box = el('div', 'ps-verdicts');
  if (backTo) {
    var back = el('button', 'ps-back', ui.back);
    back.type = 'button';
    back.addEventListener('click', function () { list(backTo); out.querySelector('button').focus(); });
    head.appendChild(back);
  }
  var title = el('p', 'ps-name', p.n);
  title.tabIndex = -1;
  title.style.setProperty('--word', Math.max.apply(null, p.n.split(/[ -]/).map(function (w) { return w.length; }).concat(6)));
  head.appendChild(title);
  if (p.la.toLowerCase() !== p.n.toLowerCase()) {
    var la = el('p', 'ps-latin', p.la);
    la.lang = 'la';
    head.appendChild(la);
  }
  p.r.forEach(function (r) {
    var row = el('div', 'ps-verdict'), lead = el('p', 'ps-verdict-lead');
    row.setAttribute('data-level', r[1]);
    row.appendChild(el('p', 'ps-who', ui[r[0]]));
    lead.appendChild(icon(r[1]));
    lead.appendChild(el('span', '', ui[r[1] + '.lead']));
    row.appendChild(lead);
    row.appendChild(el('p', 'ps-do', ui[r[1] + '.text']));
    if (r[2]) row.appendChild(el('p', 'ps-signs', ui.cancause.replace('{signs}', r[2])));
    box.appendChild(row);
  });
  if (p.t) box.appendChild(el('p', 'ps-extra', p.t));
  show([head, box], p.l !== 'none');
  setStage(p, true);
  say([p.n].concat(p.r.map(function (r) { return ui[r[0]] + ': ' + ui[r[1] + '.lead']; })).join('. '));
  return title;
}

function rows(hits, from) {
  var ul = el('ul', 'ps-hits');
  hits.forEach(function (h) {
    var p = byId[h.id], li = el('li'), b = el('button', 'ps-hit'), names = el('span', 'ps-hit-names'), mini = el('span', 'ps-mini');
    b.type = 'button';
    b.setAttribute('data-level', p.l);
    mini.appendChild(plate(p));
    b.appendChild(mini);
    names.appendChild(el('span', 'ps-hit-name', p.n));
    // say which name fitted when it is not the one shown ("peace lily" on the Finnish page)
    var latin = p.la.split(',')[0];
    names.appendChild(el('span', 'ps-hit-sub', h.name.toLowerCase() !== p.n.toLowerCase() && p.la.indexOf(h.name) < 0 ? h.name + ' · ' + latin : latin));
    b.appendChild(names);
    // when cat and dog differ, say whose verdict this is
    var worst = p.r.filter(function (r) { return r[1] === p.l; });
    var short = ui[p.l + '.short'];
    if (p.r.length > 1 && worst.length === 1) short = ui[worst[0][0]] + ': ' + short.charAt(0).toLowerCase() + short.slice(1);
    var tag = el('span', 'ps-hit-level');
    tag.appendChild(icon(p.l));
    tag.appendChild(el('span', '', short));
    b.appendChild(tag);
    b.addEventListener('click', function () { card(p, from).focus({ preventScroll: true }); reveal(); });
    b.addEventListener('pointerenter', function () { setStage(p); });
    b.addEventListener('focus', function () { setStage(p); });
    li.appendChild(b);
    ul.appendChild(li);
  });
  return ul;
}
function list(r) {
  if (r.hits.length) {
    show([el('p', 'ps-lead', ui.many), rows(r.hits, r)], false);
    setStage(byId[r.hits[0].id]);
    say(ui.status.replace('{n}', r.hits.length) + '. ' + ui.many);
    return;
  }
  var box = el('div', 'ps-missing');
  box.appendChild(el('p', 'ps-missing-lead', ui['nf.lead']));
  box.appendChild(el('p', '', ui['nf.text']));
  show((r.close.length ? [el('p', 'ps-lead', ui.close), rows(r.close, r)] : []).concat(box), true);
  setStage(r.close.length ? byId[r.close[0].id] : null);
  if (!r.close.length) root.setAttribute('data-stage', 'missing'); // on a phone the answer comes before the four examples
  say(r.close.length ? ui.close : ui['nf.lead'] + '. ' + ui['nf.text']);
}
function reveal(force) {
  var seen = out.getBoundingClientRect();
  if (!force && seen.top >= 0 && seen.top < window.innerHeight * 0.6) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  (force ? form.querySelector('.ps-field') : out.firstElementChild || out).scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
}

function update() {
  clear.hidden = !input.value;
  var r = last = plantMatch.find(index, input.value);
  if (r.short) { show([], false); setStage(null); say(''); return; }
  if (r.open) card(byId[r.open]); else list(r);
}
input.addEventListener('input', update);
clear.addEventListener('click', function () { input.value = ''; update(); input.focus(); });
form.addEventListener('submit', function (e) {
  e.preventDefault();
  if (last && last.enter) card(byId[last.enter]);
  input.blur(); // closes the phone keyboard, which covers the answer
  if (!out.hidden) reveal();
});
// a plant picked from the pictures or the list: same answer as typing its name
root.addEventListener('click', function (e) {
  var b = e.target.closest('.ps-pick, .ps-ex');
  if (!b) return;
  var p = byId[b.getAttribute('data-id')];
  input.value = p.n; clear.hidden = false; last = null;
  card(p).focus({ preventScroll: true });
  reveal(b.className === 'ps-pick');
});
// The names are plain text in the page, so they still read without this script; here each becomes a button.
[].slice.call(root.querySelectorAll('.ps-pick')).forEach(function (s) {
  var b = el('button', 'ps-pick', s.textContent);
  b.type = 'button'; b.setAttribute('data-id', s.getAttribute('data-id'));
  s.replaceWith(b);
});
// the coloured tabs: one group at a time
var tabs = [].slice.call(root.querySelectorAll('.ps-tab')), groups = [].slice.call(root.querySelectorAll('.ps-group'));
function pickTab(level) {
  tabs.forEach(function (t) { t.setAttribute('aria-expanded', String(t.getAttribute('data-level') === level)); });
  groups.forEach(function (g) { g.hidden = g.getAttribute('data-level') !== level; });
}
tabs.forEach(function (t) {
  t.setAttribute('role', 'button');
  t.addEventListener('click', function (e) { e.preventDefault(); pickTab(t.getAttribute('data-level')); });
  t.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); t.click(); } });
});
pickTab('now');
root.classList.add('ps-js');
root.querySelector('.ps-field').hidden = false;
if (input.value) update(); // the browser kept the text after "back"
