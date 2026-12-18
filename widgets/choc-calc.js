// Chocolate calculator for the "dog ate chocolate" article (FI/SV/EN).
// Design: docs/superpowers/specs/2026-12-18-chocolate-calculator-design.md
//
// build-articles.js calls render() for an article with `widget: { name: 'chocCalc', after: '<section>' }`,
// puts CSS in the page head and the client script (minified) right after the widget.
// All visible words come from js/main.src.js keys `article.dogchoc.calc.*`, so the FI/SV/EN
// wording goes through the same article tools as the rest of the page.
// The numbers live ONLY here (TYPES, LEVELS_MG_PER_KG); the page receives them as data attributes.

'use strict';
const fs = require('fs');
const path = require('path');

// Methylxanthines (theobromine + caffeine), mg per gram of product. Fact rounds 18-12-2026:
// Merck Veterinary Manual (Chocolate Toxicosis) gives milk 2.3, unsweetened 15.5, cocoa powder 28.5 and the rule
// "dark chocolate = cocoa % × 0.155 mg/g" (70 % → 10.85). These reproduce the article's own amounts exactly.
// `perPct`: content comes from the cocoa % the owner types; empty counts as 100 %.
const TYPES = [
  { id: 'milk', mg: 2.3, swatch: '#9a6744' },
  { id: 'dark', perPct: 0.155, swatch: '#4e2d1d' },
  { id: 'cocoa', mg: 28.5, swatch: '#7a4b33', dusty: true },
  { id: 'white', mg: 0, swatch: '#f1e6d2', white: true },
  { id: 'unsure', mg: 15.5, swatch: '#4e2d1d', mixed: true },
];
// mg/kg: "close to" (half the mild level: a precautionary margin the clinic chose, not a published threshold),
// mild signs, heart problems, seizures (Merck; Today's Veterinary Practice 2026, Table 1).
const LEVELS_MG_PER_KG = [10, 20, 40, 60];

const PHONE = { clinic: '(06) 321 7300', clinicTel: '+35863217300', oncall: '0600 399 299', oncallTel: '+358600399299' };

const ICON = {
  warn: '<svg class="cc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>',
  clock: '<svg class="cc-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  eye: '<svg class="cc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  phone: '<svg class="cc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// t(key) returns the translated string for the page language ('' when missing).
function render(t, lang) {
  // a space before % never breaks ("70–84 %" on a narrow chip)
  // No line break before % or inside a phone number.
  const k = (s) => t(`article.dogchoc.calc.${s}`).replace(/ %/g, '\u00a0%')
    .replace(/\(06\) 321 7300|0600 399 299/g, (m) => m.replace(/ /g, '\u00a0'));
  const HINTS = ['type.hint.home', 'type.hint.shop', 'type.hint.darkmilk', 'type.hint.unsure'];
  const need = ['title', 'lead', 'weight.label', 'type.label', 'amount.label', 'amount.hint', 'scale.title',
    'scale.mild', 'scale.heart', 'scale.seizure', 'r0.lead', 'r0.text', 'rc.lead', 'rc.text', 'r1.lead', 'r1.text',
    'r2.lead', 'r2.text', 'r3.lead', 'r3.text', 'rw.lead', 'rw.text', 'call.clinic', 'call.clinic.note', 'call.oncall',
    'call.oncall.note', 'note', 'err.weight', 'err.amount', 'err.pct', 'pct.label', 'pct.hint']
    .concat(TYPES.map((x) => `type.${x.id}`), HINTS);
  const missing = need.filter((s) => !k(s));
  if (missing.length) throw new Error(`chocCalc: missing ${lang} keys: ${missing.join(', ')}`);

  // Scale lines carry {w}/{a}/{b}/{c} placeholders; the script fills the <span data-slot> elements.
  // A number glued to a word ("{w}-kiloiselle", "{a} g") stays on one line with it.
  const slot = (s) => esc(s).replace(/\{([wabc])\}([^\s<]*(?: g\b)?)/g,
    '<span class="cc-nw"><span class="cc-num" data-slot="$1">–</span>$2</span>');
  const types = TYPES.map((x, i) => `
              <label class="cc-chip">
                <input type="radio" name="cc-type" value="${x.id}"${i === 0 ? ' required' : ''}>
                <span class="cc-chip-face"><span class="cc-swatch${x.dusty ? ' is-dusty' : ''}${x.white ? ' is-white' : ''}${x.mixed ? ' is-mixed' : ''}" style="--sw:${x.swatch}" aria-hidden="true"></span>${esc(k(`type.${x.id}`))}</span>
              </label>`).join('');
  const result = (id, lane, icon) => `
            <div class="cc-result" data-result="${id}" data-lane="${lane}" hidden>
              <span class="cc-lane-chip">${ICON[icon]}</span>
              <div class="cc-result-body">
                <p class="cc-result-lead">${esc(k(`${id}.lead`))}</p>
                <p>${esc(k(`${id}.text`))}</p>
              </div>
            </div>`;
  const data = esc(JSON.stringify({ types: TYPES.map(({ id, mg, perPct, swatch }) => ({ id, mg, perPct, swatch })), levels: LEVELS_MG_PER_KG }));

  return `
          <section class="choc-calc" id="${lang === 'fi' ? 'laskuri' : lang === 'sv' ? 'kalkylator' : 'calculator'}" aria-labelledby="cc-title" data-clarity-mask="true" data-cc="${data}" data-lang="${lang}" hidden>
            <div class="cc-head">
              <h2 id="cc-title">${esc(k('title'))}</h2>
              <p>${esc(k('lead'))}</p>
            </div>
            <form class="cc-form" novalidate>
            <div class="cc-body">
              <div class="cc-field">
                <label class="cc-label" for="cc-weight">${esc(k('weight.label'))}</label>
                <span class="cc-input"><input id="cc-weight" name="weight" type="text" inputmode="decimal" enterkeyhint="next" autocomplete="off" aria-describedby="cc-weight-err"><span class="cc-unit" aria-hidden="true">kg</span></span>
                <p class="cc-err" id="cc-weight-err" hidden>${esc(k('err.weight'))}</p>
              </div>
              <fieldset class="cc-field">
                <legend class="cc-label">${esc(k('type.label'))}</legend>
                <div class="cc-chips">${types}
                </div>
                <ul class="cc-hints">${HINTS.map((h) => `<li>${esc(k(h))}</li>`).join('')}</ul>
              </fieldset>
              <div class="cc-field cc-pct" hidden>
                <label class="cc-label" for="cc-pct">${esc(k('pct.label'))}</label>
                <span class="cc-input"><input id="cc-pct" name="pct" type="text" inputmode="decimal" enterkeyhint="next" autocomplete="off" aria-describedby="cc-pct-hint cc-pct-err"><span class="cc-unit" aria-hidden="true">%</span></span>
                <p class="cc-hint" id="cc-pct-hint">${esc(k('pct.hint'))}</p>
                <p class="cc-err" id="cc-pct-err" hidden>${esc(k('err.pct'))}</p>
              </div>
              <div class="cc-field">
                <label class="cc-label" for="cc-amount">${esc(k('amount.label'))}</label>
                <span class="cc-input"><input id="cc-amount" name="amount" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-describedby="cc-amount-hint cc-amount-err"><span class="cc-unit" aria-hidden="true">g</span></span>
                <p class="cc-hint" id="cc-amount-hint">${esc(k('amount.hint'))}</p>
                <p class="cc-err" id="cc-amount-err" hidden>${esc(k('err.amount'))}</p>
              </div>
            </div>
            <div class="cc-out">
              <div class="cc-scale" hidden>
                <p class="cc-scale-title">${slot(k('scale.title'))}</p>
                <div class="cc-bar" aria-hidden="true"><div class="cc-bar-squares"></div><div class="cc-bar-fill"></div><div class="cc-bar-ticks"></div></div>
                <ul class="cc-thresholds">
                  <li data-level="1">${slot(k('scale.mild'))}</li>
                  <li data-level="2">${slot(k('scale.heart'))}</li>
                  <li data-level="3">${slot(k('scale.seizure'))}</li>
                </ul>
              </div>${result('r0', 'rest', 'eye')}${result('rc', 'today', 'clock')}${result('r1', 'now', 'warn')}${result('r2', 'now', 'warn')}${result('r3', 'now', 'warn')}${result('rw', 'rest', 'eye')}
              <div class="cc-call" hidden>
                <div class="cc-call-item"><a class="cc-btn cc-btn-action" href="tel:${PHONE.clinicTel}">${ICON.phone}<span>${esc(k('call.clinic'))}</span></a><span class="cc-call-note">${esc(k('call.clinic.note'))}</span></div>
                <div class="cc-call-item"><a class="cc-btn cc-btn-line" href="tel:${PHONE.oncallTel}"><span>${esc(k('call.oncall'))}</span></a><span class="cc-call-note">${esc(k('call.oncall.note'))}</span></div>
              </div>
            </div>
            </form>
            <p class="cc-sr" role="status" aria-live="polite"></p>
            <p class="cc-note">${esc(k('note'))}</p>
          </section>
`;
}

const CSS = fs.readFileSync(path.join(__dirname, 'choc-calc.css'), 'utf8');
const CLIENT_JS = fs.readFileSync(path.join(__dirname, 'choc-calc.client.js'), 'utf8');

module.exports = { render, CSS, CLIENT_JS, TYPES, LEVELS_MG_PER_KG, PHONE };
