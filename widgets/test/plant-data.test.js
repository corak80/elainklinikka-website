'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { PLANTS, SIGNS, NOTES, SHARED } = require('../plant-data.js');
const { build, find, norm, RANK } = require('../plant-match.js');
const worse = (p) => (RANK[p.cat.l] <= RANK[p.dog.l] ? p.cat.l : p.dog.l);
const index = build(PLANTS.map((p) => ({ id: p.id, level: worse(p), names: [...p.fi, ...p.sv, ...p.en, ...p.la.split(/\s*[,/]\s*/)] })));

test('every plant is complete', () => {
  assert.equal(new Set(PLANTS.map((p) => p.id)).size, PLANTS.length, 'ids are unique');
  for (const p of PLANTS) {
    for (const lang of ['fi', 'sv', 'en']) assert.ok(p[lang].length && p[lang].every((n) => n.trim() === n && n), `${p.id} ${lang}`);
    assert.ok(p.la, p.id);
    assert.ok(new Set(p.src).size >= 2, `${p.id}: two sources`);
    assert.ok(p.notes.every((n) => NOTES[n]), `${p.id} notes`);
    for (const e of [p.cat, p.dog]) {
      assert.ok(e.l in RANK, `${p.id} level`);
      assert.ok(e.s.every((s) => SIGNS[s]), `${p.id} signs`);
      assert.equal(e.l === 'none', e.s.length === 0, `${p.id}: signs exactly when not "none"`);
    }
  }
});

test('every sign and note is written in all three languages', () => {
  for (const [k, v] of [...Object.entries(SIGNS), ...Object.entries(NOTES)]) {
    for (const lang of ['fi', 'sv', 'en']) assert.ok(v[lang] && v[lang].trim() === v[lang], `${k} ${lang}`);
    assert.equal(new Set([v.fi, v.sv, v.en]).size, 3, `${k}: one language was copied into another`);
  }
});

test('a name stands for one plant, except the known shared ones', () => {
  const owner = {};
  for (const p of PLANTS) for (const n of new Set([...p.fi, ...p.sv, ...p.en].map((x) => norm(x).replace(/ /g, '')))) (owner[n] = owner[n] || []).push(p.id);
  const shared = Object.fromEntries(Object.entries(owner).filter(([, v]) => v.length > 1));
  assert.deepEqual(shared, SHARED);
});

test('true lilies are the top level for cats, and "lilja"/"lily" shows them first', () => {
  for (const id of ['lily', 'daylily']) assert.equal(PLANTS.find((p) => p.id === id).cat.l, 'now', id);
  for (const q of ['lilja', 'liljat', 'lily']) {
    const r = find(index, q);
    assert.equal(r.open, null, q);
    const ranks = r.hits.map((h) => h.rank);
    assert.deepEqual(ranks, [...ranks].sort(), q);
    assert.ok(r.hits.slice(0, 6).some((h) => h.id === 'lily'), q);
  }
});

test('every shown name finds its own plant', () => {
  for (const p of PLANTS) for (const lang of ['fi', 'sv', 'en']) assert.ok(find(index, p[lang][0]).hits.some((h) => h.id === p.id), `${p.id} ${p[lang][0]}`);
});
