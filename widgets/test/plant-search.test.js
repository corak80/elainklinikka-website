'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { render, CLIENT_JS, UI, LEVELS } = require('../plant-search.js');
const fs = require('node:fs');
const path = require('node:path');
const { PLANTS } = require('../plant-data.js');
const PLATES = require('../plant-plates.json');
const SOURCES = require('../plant-plates-sources.json');
const DIR = path.join(__dirname, '../../images/kasvit');
const t = (key) => `«${key.split('.').slice(2).join('.')}»${/status|list\.title/.test(key) ? '{n}' : ''}${/cancause/.test(key) ? '{signs}' : ''}`;

test('a language without wording is left out, a half-written one stops the build', () => {
  assert.equal(render(() => '', 'fi'), '');
  assert.throws(() => render((k) => (k.endsWith('nf.text') ? '' : t(k)), 'fi'), /nf\.text/);
});
test('the readable list holds every plant once, in all three languages', () => {
  for (const lang of ['fi', 'sv', 'en']) {
    const list = render(t, lang).split('class="ps-list"')[1];
    assert.equal((list.match(/<li>/g) || []).length, PLANTS.length, lang);
    assert.equal((list.match(/class="ps-group"/g) || []).length, LEVELS.length, lang);
    assert.equal((list.match(/class="ps-tab" href="#ps-/g) || []).length, LEVELS.length, lang);
    assert.ok(!/class="ps-group"[^>]*hidden/.test(list), 'without JavaScript every group must be readable');
    assert.ok(!/undefined|\{n\}|\{signs\}/.test(list), lang);
  }
});
test('the page script never writes HTML and stores or sends nothing', () => {
  assert.ok(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write/.test(CLIENT_JS));
  assert.ok(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon|cookie/.test(CLIENT_JS));
  assert.ok(!/typeof module/.test(CLIENT_JS));
  new Function(CLIENT_JS); // parses
});
test('page data cannot close its own script tag', () => {
  const html = render((k) => `${t(k)}</script><b>`, 'en');
  const json = html.split('class="ps-data">')[1].split('</script>')[0];
  assert.equal(JSON.parse(json).plants.length, PLANTS.length);
  assert.equal(UI.length, Object.keys(JSON.parse(json).ui).length);
});

test('every plate belongs to a plant, exists, is light, and has its public-domain source written down', () => {
  const ids = new Set(PLANTS.map((p) => p.id));
  for (const [id, size] of Object.entries(PLATES)) {
    assert.ok(ids.has(id), id);
    const f = path.join(DIR, `${id}.webp`);
    assert.ok(fs.statSync(f).size < 90 * 1024, `${id} is too heavy`);
    assert.ok(size[0] >= 100 && size[1] >= 100, id);
    assert.match(SOURCES[id].licence, /^(Public domain|CC0)$/, id);
    assert.ok(SOURCES[id].file, id);
  }
  assert.deepEqual(fs.readdirSync(DIR).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort(), Object.keys(PLATES).sort());
});
test('four plants stand beside the empty search', () => {
  assert.equal((render(t, 'en').match(/class="ps-ex"/g) || []).length, 4);
});
