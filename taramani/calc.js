/*
 * TARAMANI calculations, ported from the legacy Android app
 * (com.share424.ramalangka.ramalanangka 1.0). See docs/taramani.md.
 * Function comments name the decompiled Java source of each rule.
 */
(function (root) {
  'use strict';

  const RAVINDRA = ['AJS', 'BKT', 'CLU', 'DMV', 'ENW', 'FOX', 'GPY', 'HQZ', 'IR'];
  const CHEIRO = ['AJIYQ', 'BKR', 'CLGS', 'DMT', 'EHNX', 'UVW', 'ZO', 'PF'];
  const VOWELS = 'AIUEO';
  const CHEIRO_GOOD = [1, 2, 3, 5, 6, 7, 9, 10, 13, 15, 17, 19, 21, 23, 24, 27, 33, 34, 36, 37, 42, 45];
  const RAVINDRA_BAD = [11, 13, 14, 16, 19, 21, 22, 26, 29, 38];

  // Catur Argaksan planes: Fisik, Mental, Emosi, Hati.
  const PLANES = [
    { key: 'fisik', label: 'Fs.', letters: 'DMVENW' },
    { key: 'mental', label: 'Mt.', letters: 'AJSHQZ' },
    { key: 'emosi', label: 'Em.', letters: 'BKTCLUFOX' },
    { key: 'hati', label: 'Ht.', letters: 'GPYIR' },
  ];

  // Static reference rows printed above the name's intensity counts.
  const INTENSITY_REFERENCE = [3, 1, 1, 1, 3, 1, 0, 1, 3];

  const letterValue = (table, c) => table.findIndex((group) => group.includes(c)) + 1;
  const ravindra = (c) => letterValue(RAVINDRA, c); // Helper.RavindraNumber
  const cheiro = (c) => letterValue(CHEIRO, c); // Helper.CheiroNumber

  const digitSum = (n) => String(n).split('').reduce((sum, d) => sum + Number(d), 0);

  // Helper.GetTunggal
  function reduce(n) {
    while (n >= 10) n = digitSum(n);
    return n;
  }

  // Helper.Tunggal: "29/2" (intermediate sums are not shown).
  function format(n) {
    const r = reduce(n);
    return r === n ? String(n) : n + '/' + r;
  }

  // Helper.isContain1122: reduce, but stop at 11 or 22.
  function reduceKeepMaster(n) {
    while (n >= 10 && n !== 11 && n !== 22) n = digitSum(n);
    return n;
  }

  const keepMasterTotal = (n) => (n === 11 || n === 22 ? n : reduce(n));

  // Port-only normalisation; the app split on every single space.
  const normalizeName = (name) => String(name).toUpperCase().replace(/\s+/g, ' ').trim();

  // Returns an Indonesian error message, or null when the input is usable.
  function validate(input) {
    const fields = [input.name, input.day, input.month, input.year].map((v) => String(v).trim());
    if (fields.some((v) => v === '')) return 'Masukkan Nama, Tanggal Lahir, Bulan, dan Tahun';
    if (!/[A-Z]/.test(normalizeName(input.name))) return 'Nama harus mengandung huruf A-Z';
    if (fields[0].includes(';')) return 'Nama tidak boleh mengandung titik koma (;)';
    if (!fields.slice(1).every((v) => /^\d{1,9}$/.test(v))) {
      return 'Tanggal, Bulan, dan Tahun harus berupa angka (maksimal 9 digit)';
    }
    return null;
  }

  function person(input) {
    const error = validate(input);
    if (error) throw new Error(error);
    return {
      name: normalizeName(input.name),
      day: Number(input.day),
      month: Number(input.month),
      year: Number(input.year),
    };
  }

  // Helper.getRavindraNama and the matching inline loops: a single word keeps
  // its raw sum; multiple words are reduced one by one and then added.
  function nameBreakdown(name, value) {
    const words = normalizeName(name).split(' ');
    const sums = words.map((w) => [...w].reduce((sum, c) => sum + value(c), 0));
    return {
      codes: words.map((w) => [...w].map(value).join('')),
      sums,
      total: words.length === 1 ? sums[0] : sums.reduce((t, s) => t + reduce(s), 0),
    };
  }

  // Helper.getRavindraLahir
  const birthNumber = (p) => reduce(p.day) + reduce(p.month) + reduce(p.year);

  function isGoodRavindra(n) {
    if (RAVINDRA_BAD.includes(n)) return false;
    return n <= 42 || !RAVINDRA_BAD.some((bad) => n % bad === 0);
  }

  function isGoodCheiro(n) {
    return n > 52 ? isGoodCheiro(reduce(n)) : CHEIRO_GOOD.includes(n);
  }

  // "Daya" score 1..5 (FormAngkaNama / FormRangkuman).
  function powerScore(nameTotal, difference) {
    const good = isGoodRavindra(nameTotal);
    if (difference === 0 || difference === 4) return good ? 5 : 3;
    if (difference === 1) return good ? 4 : 3;
    if (difference === 2) return good ? 3 : 2;
    if (difference >= 5 && difference <= 8) return 2;
    return 1;
  }

  // "Potensi" score 1..5 (FormAngkaNama / FormRangkuman).
  function potentialScore(nameTotal, day) {
    const lh = reduce(day);
    const root = reduce(nameTotal);
    const good = isGoodCheiro(nameTotal);
    const same = lh === root;
    if (lh !== 4 && lh !== 8) {
      if (same && good) return 5;
      if (good) return 4;
      return same ? 3 : 2;
    }
    if (same && good) return 2;
    if (good && ((lh === 4 && root === 8) || (lh === 8 && root === 4))) return 2;
    if (same) return 1;
    return good ? 4 : 2;
  }

  function nameNumbers(input) {
    const p = person(input);
    const rav = nameBreakdown(p.name, ravindra);
    const che = nameBreakdown(p.name, cheiro);
    const birth = birthNumber(p);
    const difference = Math.abs(reduce(rav.total) - reduce(birth));
    return {
      ravindra: {
        ...rav,
        nameText: format(rav.total),
        birthText: format(birth),
        score: powerScore(rav.total, difference),
        obs3: difference === 3,
      },
      cheiro: {
        ...che,
        nameText: format(che.total),
        birthText: format(p.day),
        score: potentialScore(che.total, p.day),
      },
    };
  }

  // FormAngkaLahir: diagram (POIN 2) and period table (POIN 3).
  function birthChart(input) {
    const p = person(input);
    const d = reduce(p.day);
    const m = reduce(p.month);
    const y = reduce(p.year);
    const md = m + d;
    const dy = d + y;
    const gapMd = Math.abs(m - d);
    const gapDy = Math.abs(d - y);
    const top = reduce(md) + reduce(dy);
    const gap5 = Math.abs(reduce(gapMd) - reduce(gapDy));
    const gapMy = Math.abs(m - y);
    const start = 36 - reduce(d + m + y);
    const diagram = [
      [m + y],
      [top],
      [md, dy],
      [p.month, p.day, p.year],
      [gapMd, gapDy],
      [gap5],
      [gapMy],
    ].map((row) => row.map(format));
    const periods = [
      ['0 - ' + start, md, gapMd],
      [start + ' - ' + (start + 9), dy, gapDy],
      [start + 9 + ' - ' + (start + 18), top, gap5],
      [start + 18 + ' - dst.', m + y, gapMy],
    ].map(([range, peak, challenge]) => ({ range, peak: format(peak), challenge: format(challenge) }));
    return { ravindraText: format(d + m + y), cheiroText: format(p.day), diagram, periods };
  }

  // FormCaturArgaksan (and the same tallies in FormRangkuman).
  function caturArgaksan(input) {
    const letters = [...person(input).name].filter((c) => c >= 'A' && c <= 'Z');
    const counts = {};
    const intensity = new Array(9).fill(0);
    for (const c of letters) {
      counts[c] = (counts[c] || 0) + 1;
      intensity[ravindra(c) - 1] += 1;
    }
    const planes = PLANES.map((plane) => ({
      ...plane,
      total: letters.filter((c) => plane.letters.includes(c)).length,
    }));
    const sixes = planes.filter((x) => x.total === 6).length;
    const fives = planes.filter((x) => x.total === 5).length;
    // planes[2] is Emosi.
    const bad = sixes === 3 || fives === 3 || (sixes === 2 && planes[2].total === 6);
    return { counts, planes, intensity, total: letters.length, good: !bad };
  }

  // Harani / FormHarani: nine-letter pyramid.
  function harani(input) {
    let letters = person(input).name.replace(/ /g, '');
    while (letters.length < 9) letters += letters;
    letters = [...letters.slice(0, 9)];
    const rows = [letters.map(ravindra)];
    while (rows[rows.length - 1].length > 2) {
      const prev = rows[rows.length - 1];
      rows.push(prev.slice(1).map((v, i) => reduce(prev[i] + v)));
    }
    const [a, b] = rows[rows.length - 1];
    const sum = a + b;
    // 11 shows no verdict icon, 13 is always bad.
    let text = String(reduce(sum));
    let good = [1, 2, 3, 4, 6].includes(reduce(sum));
    if (sum === 11) [text, good] = ['11/2', null];
    if (sum === 13) [text, good] = ['13', false];
    return { letters, rows, sum, text, good };
  }

  // FormAngkaPeristiwa: each letter of each word lasts as many years as its
  // value. changeA/changeB alternate the two highlight colours.
  function eventTimeline(input, lastYear = 100) {
    const words = person(input).name.split(' ');
    const state = words.map(() => ({ left: 0, index: -1, alt: false }));
    const columns = [];
    let sumAlt = false;
    for (let year = 0; year <= lastYear; year++) {
      let changed = false;
      let sum = 0;
      const cells = words.map((word, j) => {
        const s = state[j];
        if (s.left <= 0) {
          s.index = (s.index + 1) % word.length;
          s.left = ravindra(word[s.index]);
          s.alt = !s.alt;
          changed = true;
        }
        s.left -= 1;
        const letter = word[s.index];
        sum += ravindra(letter);
        return { letter, alt: s.alt };
      });
      if (changed) sumAlt = !sumAlt;
      columns.push({ year, cells, sum, sumText: format(sum), sumAlt });
    }
    return { words, columns };
  }

  // FormMayorMinor
  function mayorMinor(input) {
    const p = person(input);
    const nameTotal = nameBreakdown(p.name, ravindra).total;
    const birth = birthNumber(p);
    const chars = [...p.name.replace(/ /g, '')];
    const vowels = chars.filter((c) => VOWELS.includes(c)).map(ravindra);
    const vowelTotal = vowels.reduce((a, b) => a + b, 0);
    const firstWord = [...p.name.split(' ')[0]].reduce((sum, c) => sum + ravindra(c), 0);
    let minuend = nameTotal;
    if (reduce(nameTotal) <= reduce(vowelTotal)) minuend = reduce(nameTotal) + 9;
    return {
      nama: format(nameTotal),
      lahir: format(birth),
      pokok: String(keepMasterTotal(reduceKeepMaster(nameTotal) + reduceKeepMaster(birth))),
      hati: String(keepMasterTotal(vowelTotal)),
      kepribadian: String(reduce(minuend - reduce(vowelTotal))),
      kebiasaan: format(chars.length),
      namaPertama: format(firstWord),
      tanggalLahir: format(p.day),
      hurufPertama: String(ravindra(p.name[0])),
      hurufHidupPertama: format(vowels[0] || 0),
    };
  }

  function summary(input) {
    return {
      numbers: nameNumbers(input),
      periods: birthChart(input).periods,
      harani: harani(input),
      catur: caturArgaksan(input),
      mayorMinor: mayorMinor(input),
    };
  }

  const LOVE_PAIRS = {
    4: '22 26 29 36 39 44 46 66 69 77 79 99',
    3: '12 13 16 17 19 24 27 35 47 48 49 76 86',
    2: '11 18 23 28 34 37 45 57 58 59 67 68 78 88 89',
  };
  const BUSINESS_PAIRS = {
    6: '11 32 53 64 83 84 85 92 44 88 99',
    5: '42 63 72 73 82',
    4: '22 43 61 62 86 91',
    3: '21 31 65 66 74 81 93 94 96',
    2: '41 51 52 54 71 77 87 95 98',
  };
  const LOVE_TEXT = {
    1: 'Buruk : Sebaiknya tidak diwujudkan!',
    2: 'Baik : Dapat diperjuangkan',
    3: 'Baik',
    4: 'Sangat Baik',
  };
  const BUSINESS_TEXT = {
    1: 'Sangat Buruk : Jangan pernah mencoba!',
    2: 'Buruk : Sebaiknya tidak diwujudkan!',
    3: 'Baik : Dapat diperjuangkan',
    4: 'Baik',
    5: 'Sangat Baik',
    6: 'Sangat Baik dan Menguntungkan',
  };

  // Unordered pair lookup; anything not listed scores 1.
  function pairScore(table, a, b) {
    // Highest score first, as in the app: 6-7 and 6-8 are listed under both
    // 3 and 2 in the love table, and 3 wins.
    const match = Object.keys(table).sort((x, y) => y - x).find((score) => {
      const pairs = table[score].split(' ');
      return pairs.includes('' + a + b) || pairs.includes('' + b + a);
    });
    return match ? Number(match) : 1;
  }

  // CintaDanPerkawinan / HubunganUsaha
  function compatibility(table, texts, first, second) {
    const people = [person(first), person(second)];
    const [a, b] = people.map((p) => reduce(birthNumber(p)));
    const score = pairScore(table, a, b);
    // Unlike the name screen, the raw (unreduced) totals are compared here.
    const checks = people.map((p) => {
      const name = nameBreakdown(p.name, ravindra).total;
      const birth = birthNumber(p);
      return {
        obs3: Math.abs(name - birth) === 3,
        pokok11: reduceKeepMaster(name) + reduceKeepMaster(birth) === 11,
      };
    });
    const obs3 = checks.some((c) => c.obs3);
    const pokok11 = checks.some((c) => c.pokok11);
    let warning = '';
    if (obs3 && pokok11) warning = 'Obs 3 dan Pokok 11!';
    else if (obs3) warning = 'Obs 3!';
    else if (pokok11) warning = 'Pokok 11!';
    return { numbers: [a, b], score, text: texts[score], warning };
  }

  const api = {
    INTENSITY_REFERENCE,
    reduce,
    format,
    ravindra,
    cheiro,
    isGoodRavindra,
    isGoodCheiro,
    potentialScore,
    normalizeName,
    validate,
    nameNumbers,
    birthChart,
    caturArgaksan,
    harani,
    eventTimeline,
    mayorMinor,
    summary,
    love: (a, b) => compatibility(LOVE_PAIRS, LOVE_TEXT, a, b),
    business: (a, b) => compatibility(BUSINESS_PAIRS, BUSINESS_TEXT, a, b),
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Taramani = api;
})(this);
