// Plant search (cat + dog) for the "plants poisonous to cats" article, FI/SV/EN.
// Design: docs/superpowers/specs/2026-12-30-plant-search-design.md
//
// build-articles.js calls render() for an article with `widget: { name: 'plantSearch', after: '<section>' }`.
// Plants, signs and notes: widgets/plant-data.js. Matching: widgets/plant-match.js (inlined into the page).
// Interface words: js/main.src.js keys `article.catplants.search.*`; call buttons reuse `article.dogchoc.calc.call.*`.

'use strict';
const fs = require('fs');
const path = require('path');
const { PLANTS, SIGNS, NOTES } = require('./plant-data.js');
const { RANK } = require('./plant-match.js');
const { PHONE } = require('./choc-calc.js');
// Old botanical plates, public domain, cut out by hand-checked script: id -> [width, height]. A plant without one shows its initial.
const PLATES = require('./plant-plates.json');

const LEVELS = ['now', 'call', 'mild', 'none'];
const EXAMPLES = ['monkshood', 'amaryllis', 'lily', 'rose']; // the four that stand beside an empty search
const SRC = (id) => `/images/kasvit/${id}.webp`;
const UI = ['title', 'lead', 'label', 'placeholder', 'clear', 'many', 'close', 'back', 'status', 'nf.lead', 'nf.text',
  'cat', 'dog', 'both', 'cancause', 'list.title', 'note', 'plate', 'button']
  .concat(...LEVELS.map((l) => [`${l}.lead`, `${l}.text`, `${l}.short`]));

const svg = (body) => `<svg class="ps-ico" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const ICON = {
  now: svg('<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/>'),
  call: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>'),
  mild: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  none: svg('<path d="M5 19c0-8 5-14 15-14 0 10-5 15-12 15-1.6 0-3-1-3-1Z"/><path d="M4 21c2-5 5-8 9-10"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>'),
  clear: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const worse = (p) => (RANK[p.cat.l] <= RANK[p.dog.l] ? p.cat.l : p.dog.l);
const same = (p) => p.cat.l === p.dog.l && p.cat.s.join() === p.dog.s.join();

// t(key) returns the translated string for the page language ('' when missing).
function render(t, lang) {
  const nbsp = (s) => s.replace(/\(06\) 321 7300|0600 399 299/g, (m) => m.replace(/ /g, '\u00a0'));
  const k = (s) => nbsp(t(`article.catplants.search.${s}`) || '');
  const call = (s) => nbsp(t(`article.dogchoc.calc.call.${s}`) || '');
  const missing = UI.filter((s) => !k(s));
  // A language whose wording is not written yet keeps the plain article; a half-written one is a mistake.
  if (missing.length === UI.length) { console.warn(`  plantSearch: no ${lang} wording yet, block left out`); return ''; }
  if (missing.length) throw new Error(`plantSearch: missing ${lang} keys: ${missing.join(', ')}`);

  const cap = (s) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1);
  const name = (p) => cap(p[lang][0]);
  const lower = (s) => s.charAt(0).toLocaleLowerCase(lang) + s.slice(1); // after "Dog: "
  const latin = (p) => (p.la.toLowerCase() === name(p).toLowerCase() ? '' : p.la); // "Lobelia Lobelia" helps nobody
  const signs = (e) => e.s.map((c) => SIGNS[c][lang]).join(', ');
  const plants = PLANTS.slice().sort((a, b) => name(a).localeCompare(name(b), lang));

  const data = {
    lang,
    plants: plants.map((p) => ({
      id: p.id, n: name(p), la: p.la, l: worse(p), t: p.notes.map((c) => NOTES[c][lang]).join(' ') || undefined,
      a: [...new Set([...p[lang], ...['fi', 'sv', 'en'].flatMap((x) => p[x]), ...p.la.split(/\s*[,/]\s*/)])],
      i: PLATES[p.id],
      r: same(p) ? [['both', p.cat.l, signs(p.cat)]] : [['cat', p.cat.l, signs(p.cat)], ['dog', p.dog.l, signs(p.dog)]],
    })),
    ui: Object.fromEntries(UI.map((s) => [s, k(s)])),
  };

  const plate = (p, attrs = '') => (PLATES[p.id]
    ? `<img src="${SRC(p.id)}" width="${PLATES[p.id][0]}" height="${PLATES[p.id][1]}" alt="" loading="lazy" decoding="async"${attrs}>`
    : `<span class="ps-initial" aria-hidden="true">${esc(name(p).charAt(0))}</span>`);

  // The readable list: grouped by what the plant means for a CAT (the article's subject); the dog is named where it differs.
  // Without JavaScript every group is open and the coloured tabs are plain links to them.
  const row = (p) => {
    const cat = signs(p.cat);
    const dog = same(p) ? '' : ` <span class="ps-li-dog">${esc(k('dog'))}: ${esc(lower(k(`${p.dog.l}.short`)))}${p.dog.s.length ? ` (${esc(signs(p.dog))})` : ''}.</span>`;
    return `<li><span class="ps-shelf">${plate(p)}</span><span class="ps-pick" data-id="${p.id}">${esc(name(p))}</span>${latin(p) ? ` <i lang="la">${esc(p.la)}</i>` : ''}<span class="ps-li-signs">${cat ? `${esc(cap(cat))}.` : ''}${dog}</span></li>`;
  };
  const inLevel = (l) => plants.filter((p) => p.cat.l === l);
  const used = LEVELS.filter((l) => inLevel(l).length);
  const tabs = used.map((l) => `<a class="ps-tab" href="#ps-${l}" data-level="${l}"><span class="ps-count">${inLevel(l).length}</span><span class="ps-tab-name">${ICON[l]}${esc(k(`${l}.lead`))}</span></a>`).join('');
  const groups = used.map((l) => `
              <div class="ps-group" id="ps-${l}" data-level="${l}">
                <h4>${esc(k(`${l}.lead`))}</h4>
                <ul>${inLevel(l).map(row).join('')}</ul>
              </div>`).join('');
  const examples = EXAMPLES.map((id) => plants.find((p) => p.id === id)).filter((p) => p && PLATES[p.id])
    .map((p) => `<button type="button" class="ps-ex" data-id="${p.id}">${plate(p).replace(' loading="lazy"', '')}<span>${esc(name(p))}</span></button>`).join('');

  return `
          <section class="plant-search" id="${{ fi: 'kasvihaku', sv: 'vaxtsok', en: 'plant-search' }[lang]}" aria-labelledby="ps-title" data-clarity-mask="true">
            <form class="ps-form" role="search" novalidate autocomplete="off">
              <div class="ps-ask">
                <h2 id="ps-title">${esc(k('title'))}</h2>
                <p>${esc(k('lead'))}</p>
                <div class="ps-field" hidden>
                  <label class="ps-label" for="ps-q">${esc(k('label'))}</label>
                  <span class="ps-input"><input id="ps-q" type="text" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80" placeholder="${esc(k('placeholder'))}"><button type="button" class="ps-clear" aria-label="${esc(k('clear'))}" hidden>${ICON.clear}</button><button type="submit" class="ps-go" aria-label="${esc(k('button'))}">${ICON.search}</button></span>
                </div>
              </div>
              <div class="ps-stage"><div class="ps-examples">${examples}</div><figure class="ps-plate" hidden></figure></div>
              <div class="ps-out" hidden></div>
              <div class="ps-call" hidden>
                <div class="ps-call-item"><a class="ps-btn ps-btn-action" href="tel:${PHONE.clinicTel}">${ICON.call}<span>${esc(call('clinic'))}</span></a><span class="ps-call-note">${esc(call('clinic.note'))}</span></div>
                <div class="ps-call-item"><a class="ps-btn ps-btn-line" href="tel:${PHONE.oncallTel}"><span>${esc(call('oncall'))}</span></a><span class="ps-call-note">${esc(call('oncall.note'))}</span></div>
              </div>
              <p class="ps-sr" role="status" aria-live="polite"></p>
              <template class="ps-icons">${LEVELS.map((l) => `<span data-icon="${l}">${ICON[l]}</span>`).join('')}</template>
              <script type="application/json" class="ps-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
            </form>
            <div class="ps-list">
              <h3>${esc(k('list.title').replace('{n}', plants.length))}</h3>
              <div class="ps-tabs">${tabs}</div>${groups}
            </div>
            <p class="ps-note">${esc(k('note'))}</p>
          </section>
`;
}

const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const CSS = read('plant-search.css');
const CLIENT_JS = `(function () {\n${read('plant-match.js').replace(/\nif \(typeof module[^\n]*/, '')}\n${read('plant-search.client.js')}\n})();`;

module.exports = { render, CSS, CLIENT_JS, UI, LEVELS };
