const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../taramani/explain.js');
const T = require('../taramani/calc.js');

test('one meaning per displayed number', () => {
  assert.equal(E.key('13/4'), 4);
  assert.equal(E.key('11/2'), 2);
  assert.equal(E.key('11'), 11); // master number only when shown bare
  assert.equal(E.key(22), 22);
  assert.equal(E.key('13'), 4); // Harani shows 13 as is
  assert.equal(E.key('0'), 0);
  assert.deepEqual(E.meaning('13/4'), E.meaning(4));
});

test('every number has every context', () => {
  for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22]) {
    for (const field of ['theme', 'strength', 'watch', 'en']) assert.ok(E.NUMBERS[n][field], `${n}.${field}`);
    for (const context of ['general', 'peak', 'challenge', 'love', 'work']) assert.ok(E.reading(n, context));
  }
});

test('explanations cover what the calculations return', () => {
  const person = { name: 'Budi Santoso', day: '17', month: '8', year: '1945' };
  assert.deepEqual(E.MAYOR_MINOR.map(([k]) => k), Object.keys(T.mayorMinor(person)));
  assert.deepEqual(Object.keys(E.PLANES), T.caturArgaksan(person).planes.map((p) => p.key));
  assert.equal(E.DIAGRAM.length, T.birthChart(person).diagram.length);
});

test('position-specific meanings cite their source', () => {
  assert.equal(E.explain('11/2', 'destiny').key, 11);
  assert.equal(E.explain('29/2', 'destiny').key, 2);
  assert.match(E.explain('3', 'heart').source, /hlm\. 34–36/);
  assert.match(E.explain('29/2', 'birthday').text, /ketegangan/);
  assert.match(E.explain('0', 'heart').source, /tanpa sumber/);
  assert.match(E.explain('4', 'position').source, /tambahan versi web/);
  assert.match(E.explain('0', 'challenge').source, /hlm\. 44–45/);
  for (const role of ['destiny', 'ultimate']) {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22]) assert.match(E.explain(n, role).text, /^Menurut buku/);
  }
});

test('Cheiro reads the compound total and its root', () => {
  const sixteen = E.explain('16/7', 'cheiro');
  assert.match(sixteen.text, /majemuk 16.*tunggal 7/);
  assert.equal(sixteen.source, 'Diringkas dari Cheiro, hlm. 81 dan 55.');
  for (let n = 10; n <= 52; n++) assert.match(E.explain(n, 'cheiro').text, /majemuk/, String(n));
  assert.doesNotMatch(E.explain(9, 'cheiro').text, /majemuk/);
  assert.match(E.explain('53/8', 'cheiro').text, /sampai 52/);
});
