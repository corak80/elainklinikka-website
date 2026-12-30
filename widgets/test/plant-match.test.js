'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { norm, build, find } = require('../plant-match.js');

const P = (id, level, ...names) => ({ id, level, names });
const index = build([
  P('lily', 'now', 'lilja', 'tiikerililja', 'lily', 'Easter lily', 'Lilium'),
  P('daylily', 'now', 'päivänlilja', 'daylily', 'Hemerocallis'),
  P('rhododendron', 'now', 'alppiruusu', 'Rhododendron'),
  P('christmasrose', 'call', 'jouluruusu', 'julros', 'Christmas rose', 'Helleborus'),
  P('daffodil', 'call', 'narsissi', 'pääsiäislilja', 'påsklilja', 'daffodil', 'Narcissus'),
  P('hyacinth', 'call', 'hyasintti', 'hyacint', 'hyacinth'),
  P('amaryllis', 'call', 'amaryllis', 'ritarinkukka', 'Hippeastrum'),
  P('poinsettia', 'mild', 'joulutähti', 'julstjärna', 'poinsettia'),
  P('peacelily', 'mild', 'viirivehka', 'fredskalla', 'peace lily', 'Spathiphyllum'),
  P('snakeplant', 'mild', 'anopinkieli', 'svärmorstunga', 'snake plant', 'mother-in-law’s tongue'),
  P('jade', 'mild', 'rahapuu', 'jade plant'),
  P('pachira', 'none', 'rahapuu', 'money tree', 'Pachira aquatica'),
  P('rose', 'none', 'ruusu', 'ros', 'rose', 'Rosa'),
  P('spiderplant', 'none', 'rönsylilja', 'ampellilja', 'spider plant'),
  P('orchid', 'none', 'perhosorkidea', 'orkidea', 'orkidé', 'orchid'),
  P('catgrass', 'none', 'kissanruoho', 'kattgräs', 'cat grass'),
]);
const ids = (r) => r.hits.map((h) => h.id);

test('norm: case, dots, accents, hyphens', () => {
  assert.equal(norm('  Mother-in-law’s TONGUE '), 'mother in law s tongue');
  assert.equal(norm('Päivänlilja'), 'paivanlilja');
  assert.equal(norm('Orkidé'), 'orkide');
});

test('"lilja" and "lily" list the deadly lilies first and open nothing', () => {
  for (const q of ['lilja', 'Lily', 'liljat', 'liljan']) {
    const r = find(index, q);
    assert.equal(r.open, null, q);
    assert.deepEqual(ids(r).slice(0, 2).sort(), ['daylily', 'lily'], q);
  }
  assert.ok(ids(find(index, 'lilja')).includes('spiderplant'));
});

test('a harmless exact name never opens when a dangerous plant also fits', () => {
  const r = find(index, 'ruusu');
  assert.equal(r.open, null);
  assert.deepEqual(ids(r), ['rhododendron', 'christmasrose', 'rose']);
});

test('an exact name of one plant opens, in any language, with or without dots', () => {
  for (const [q, id] of [['amaryllis', 'amaryllis'], ['RÖNSYLILJA', 'spiderplant'], ['ronsylilja', 'spiderplant'],
    ['pääsiäislilja', 'daffodil'], ['Easter lily', 'lily'], ['cat grass', 'catgrass'], ['snake plant', 'snakeplant'],
    ['joulu tähti', 'poinsettia'], ['mother in laws tongue', 'snakeplant']]) {
    assert.equal(find(index, q).open, id, q);
  }
});

test('a name shared by two plants opens neither', () => {
  const r = find(index, 'rahapuu');
  assert.equal(r.open, null);
  assert.deepEqual(ids(r), ['jade', 'pachira']);
});

test('inflected words and whole questions are found', () => {
  assert.equal(find(index, 'onko amaryllis myrkyllinen kissalle?').open, 'amaryllis');
  assert.equal(find(index, 'är julstjärna giftig för katter').open, 'poinsettia');
  assert.equal(find(index, 'is hyacinth toxic to dogs').open, 'hyacinth');
  assert.deepEqual(ids(find(index, 'orkideat')), ['orchid']);
  assert.equal(find(index, 'orkideat').open, null);
  for (const [q, id] of [['hyasintin', 'hyacinth'], ['joulutähden', 'poinsettia']]) {
    assert.deepEqual(find(index, q).hits, [], q);
    assert.ok(find(index, q).close.some((h) => h.id === id), q);
  }
  assert.ok(ids(find(index, 'rosor')).includes('rose'));
});

test('half-typed name: listed, not opened', () => {
  const r = find(index, 'amary');
  assert.equal(r.open, null);
  assert.deepEqual(ids(r), ['amaryllis']);
});

test('a misspelling is only suggested, never opened', () => {
  for (const [q, id] of [['amarylis', 'amaryllis'], ['anopinkeili', 'snakeplant'], ['viirivekha', 'peacelily'], ['narsisi', 'daffodil']]) {
    const r = find(index, q);
    assert.equal(r.open, null, q);
    assert.equal(r.hits.length, 0, q);
    assert.ok(r.close.some((h) => h.id === id), q);
  }
});

test('nothing sensible typed', () => {
  for (const q of ['', ' ', 'l', '?!', '<b>']) assert.deepEqual(find(index, q), { open: null, enter: null, hits: [], close: [], short: true }, JSON.stringify(q));
  const r = find(index, 'xyzxyz');
  assert.deepEqual(r, { open: null, enter: null, hits: [], close: [], short: false });
  assert.deepEqual(ids(find(index, 'kissa')).filter((x) => x !== 'catgrass'), []);
});

test('the hit says which name matched', () => {
  assert.equal(find(index, 'peace lily').hits.find((h) => h.id === 'peacelily').name, 'peace lily');
});

test('extra words around the name still find it, without opening', () => {
  for (const [q, id] of [['punainen amaryllis ruukussa', 'amaryllis'], ['hyasintti sipuli', 'hyacinth'], ['valkoinen lilja', 'lily']]) {
    const r = find(index, q);
    assert.equal(r.open, null, q);
    assert.ok(ids(r).includes(id), q);
  }
});

test('three letters match the start or the end of a word only', () => {
  const ix = build([P('cowbane', 'now', 'myrkkykeiso', 'Cicuta virosa'), P('rose', 'none', 'ruusu', 'ros'), P('christmasrose', 'call', 'julros')]);
  assert.deepEqual(ids(find(ix, 'ros')), ['christmasrose', 'rose']);
});

test('part of a name never opens a plant, not even with Enter ("saniainen" is not only the harmless fern)', () => {
  const ix = build([P('bostonfern', 'none', 'sulkasaniainen', 'Boston fern'), P('rose', 'none', 'ruusu', 'rose')]);
  for (const q of ['saniainen', 'fern', 'desert rose', 'sulkasania']) {
    const r = find(ix, q);
    assert.equal(r.hits.length, 1, q);
    assert.equal(r.open, null, q);
    assert.equal(r.enter, null, q);
  }
  assert.equal(find(index, 'orkideat').enter, 'orchid');
});

test('any word with "lilja" or "lily" in it lists the deadly lilies, even one we do not know', () => {
  for (const q of ['kultanauhalilja', 'liljakimppu', 'liljankukka', 'liljoja', 'liljebukett', 'pantterililja', 'stargazer lily', 'lilies', 'tiger lillies', 'punainen liljakimppu', 'ruusu ja liljakimppu']) {
    const r = find(index, q);
    assert.deepEqual(ids(r).slice(0, 2).sort(), ['daylily', 'lily'], q);
    assert.equal(r.open, null, q);
    assert.equal(r.enter, null, q);
  }
  // known names keep their own answer, and "lilac" is no lily
  assert.equal(find(index, 'rönsylilja').open, 'spiderplant');
  assert.equal(ids(find(index, 'lilac')).includes('lily'), false);
});
