// Run: node --test tests/*.test.js
// Expected values were worked by hand from the decompiled Android rules.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../taramani/calc.js');

const budi = { name: 'Budi Santoso', day: '17', month: '8', year: '1945' };
const siti = { name: 'Siti', day: '1', month: '1', year: '2000' };
const of = (name, day = '1', month = '1', year = '1') => ({ name, day, month, year });

test('reduction and formatting', () => {
  assert.equal(T.reduce(1945), 1);
  assert.equal(T.format(29), '29/2'); // 29 -> 11 -> 2, only the end is shown
  assert.equal(T.format(7), '7');
});

test('letter tables', () => {
  assert.deepEqual([...'AIRZ0'].map(T.ravindra), [1, 9, 9, 8, 0]);
  assert.deepEqual([...'AYRZF0'].map(T.cheiro), [1, 1, 2, 7, 8, 0]);
});

test('lucky number rules', () => {
  assert.equal(T.isGoodRavindra(13), false);
  assert.equal(T.isGoodRavindra(42), true);
  assert.equal(T.isGoodRavindra(44), false); // multiple of 11 above 42
  assert.equal(T.isGoodCheiro(34), true);
  assert.equal(T.isGoodCheiro(8), false);
  assert.equal(T.isGoodCheiro(55), true); // above 52 is reduced first (-> 1)
});

test('validation', () => {
  assert.equal(T.validate(budi), null);
  assert.equal(T.validate(of('')), 'Masukkan Nama, Tanggal Lahir, Bulan, dan Tahun');
  assert.equal(T.validate(of('A', '')), 'Masukkan Nama, Tanggal Lahir, Bulan, dan Tahun');
  assert.ok(T.validate(of('123')));
  assert.ok(T.validate(of('A;B')));
  assert.ok(T.validate(of('A', '-1')));
  assert.ok(T.validate(of('A', '1.5')));
  assert.ok(T.validate(of('A', '1234567890')));
  assert.equal(T.validate(of('A', '31', '2')), null); // no calendar check, as in the app
});

test('angka nama', () => {
  const { ravindra, cheiro } = T.nameNumbers(budi);
  assert.deepEqual(ravindra.codes, ['2349', '1152616']);
  assert.deepEqual(ravindra.sums, [18, 22]);
  assert.equal(ravindra.nameText, '13/4');
  assert.equal(ravindra.birthText, '17/8');
  assert.equal(ravindra.score, 3);
  assert.equal(ravindra.obs3, false);
  assert.equal(cheiro.nameText, '7');
  assert.equal(cheiro.birthText, '17/8');
  assert.equal(cheiro.score, 4);
});

test('a single word keeps its raw sum; extra spaces are ignored', () => {
  assert.equal(T.nameNumbers(of('SANTOSO')).ravindra.nameText, '22/4');
  assert.deepEqual(T.nameNumbers(of('  budi   santoso ', '17', '8', '1945')), T.nameNumbers(budi));
});

test('potensi score branches', () => {
  assert.equal(T.potentialScore(1, 1), 5);
  assert.equal(T.potentialScore(2, 1), 4);
  assert.equal(T.potentialScore(8, 17), 1); // day 8, same root, not lucky
  assert.equal(T.potentialScore(13, 4), 2); // day 4, same root, lucky
  assert.equal(T.potentialScore(1, 4), 4);
  assert.equal(T.potentialScore(4, 1), 2);
});

test('angka lahir', () => {
  const r = T.birthChart(budi);
  assert.equal(r.ravindraText, '17/8');
  assert.equal(r.cheiroText, '17/8');
  assert.deepEqual(r.diagram, [['9'], ['16/7'], ['16/7', '9'], ['8', '17/8', '1945/1'], ['0', '7'], ['7'], ['7']]);
  assert.deepEqual(r.periods.map((p) => [p.range, p.peak, p.challenge]), [
    ['0 - 28', '16/7', '0'], ['28 - 37', '9', '7'], ['37 - 46', '16/7', '7'], ['46 - dst.', '9', '7'],
  ]);
});

test('catur argaksan and intensity', () => {
  const r = T.caturArgaksan(budi);
  assert.deepEqual(r.planes.map((p) => p.total), [2, 3, 5, 1]);
  assert.equal(r.total, 11);
  assert.deepEqual(r.intensity, [3, 2, 1, 1, 1, 2, 0, 0, 1]);
  assert.equal(r.good, true);
});

test('catur argaksan bad-status rule', () => {
  const six = (a, b) => T.caturArgaksan(of(a.repeat(6) + b.repeat(6))).good;
  assert.equal(six('D', 'B'), false); // two sixes including Emosi
  assert.equal(six('D', 'A'), true); // two sixes without Emosi
  assert.equal(T.caturArgaksan(of('DDDDDDAAAAAAGGGGGG')).good, false); // three sixes
  assert.equal(T.caturArgaksan(of('DDDDDAAAAAGGGGG')).good, false); // three fives
});

test('harani pyramid', () => {
  const r = T.harani(budi);
  assert.equal(r.letters.join(''), 'BUDISANTO');
  assert.deepEqual(r.rows, [
    [2, 3, 4, 9, 1, 1, 5, 2, 6], [5, 7, 4, 1, 2, 6, 7, 8], [3, 2, 5, 3, 8, 4, 6],
    [5, 7, 8, 2, 3, 1], [3, 6, 1, 5, 4], [9, 7, 6, 9], [7, 4, 6], [2, 1],
  ]);
  assert.equal(r.text, '3');
  assert.equal(r.good, true);
  assert.equal(T.harani(of('AB')).letters.join(''), 'ABABABABA');
});

test('harani special sums 11 and 13', () => {
  const seen = {};
  for (let i = 0; i < 26 ** 3 && !(seen[11] && seen[13]); i++) {
    const name = [i / 676, i / 26, i].map((n) => String.fromCharCode(65 + (Math.floor(n) % 26))).join('');
    const r = T.harani(of(name));
    seen[r.sum] = r;
  }
  assert.deepEqual([seen[11].text, seen[11].good], ['11/2', null]);
  assert.deepEqual([seen[13].text, seen[13].good], ['13', false]);
});

test('angka mayor dan minor', () => {
  assert.deepEqual(T.mayorMinor(budi), {
    nama: '13/4', lahir: '17/8', pokok: '3', hati: '7', kepribadian: '6', kebiasaan: '11/2',
    namaPertama: '18/9', tanggalLahir: '17/8', hurufPertama: '2', hurufHidupPertama: '3',
  });
});

test('angka peristiwa timeline', () => {
  const { columns } = T.eventTimeline(of('AB C'));
  assert.equal(columns.length, 101);
  assert.deepEqual(columns.slice(0, 4).map((c) => c.cells.map((x) => x.letter).join('')), ['AC', 'BC', 'BC', 'AC']);
  assert.deepEqual(columns.slice(0, 4).map((c) => c.sum), [4, 5, 5, 4]);
  assert.deepEqual(columns.slice(0, 4).map((c) => c.cells.map((x) => x.alt)),
    [[true, true], [false, true], [false, true], [true, false]]);
  assert.deepEqual(columns.slice(0, 4).map((c) => c.sumAlt), [true, false, false, true]);
});

test('cinta and usaha', () => {
  const love = T.love(budi, siti);
  assert.deepEqual([love.numbers, love.score, love.text, love.warning], [[8, 4], 3, 'Baik', '']);
  assert.equal(T.business(budi, siti).score, 6);
  assert.equal(T.business(siti, budi).score, 6); // order does not matter
  assert.equal(T.love(of('X', '0', '0', '0'), siti).score, 1); // unlisted pair
});

test('love pairs listed twice take the higher score', () => {
  const born = (day) => of('A', day, '9', '9'); // birth root equals day
  assert.equal(T.love(born('6'), born('7')).score, 3);
  assert.equal(T.love(born('8'), born('6')).score, 3);
});

test('compatibility warnings', () => {
  const obs = of('A', '1', '1', '2'); // |1 - 4| = 3
  const pokok = of('B', '3', '3', '3'); // 2 + 9 = 11
  assert.equal(T.love(obs, siti).warning, 'Obs 3!');
  assert.equal(T.love(siti, pokok).warning, 'Pokok 11!');
  assert.equal(T.business(obs, pokok).warning, 'Obs 3 dan Pokok 11!');
});

test('rangkuman combines the individual screens', () => {
  const r = T.summary(budi);
  assert.equal(r.harani.text, '3');
  assert.equal(r.mayorMinor.kepribadian, '6');
  assert.equal(r.periods.length, 4);
});
