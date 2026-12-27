/*
 * The app shell: routing for every screen, plus the TARAMANI screens.
 * TARAMANI calculations live in calc.js; the Numerology screen is ../script.js.
 */
(function () {
  'use strict';
  const T = window.Taramani;
  const E = window.Explain;
  const view = document.getElementById('view');
  const home = document.getElementById('home');
  const form = document.getElementById('person');
  const switcher = document.getElementById('switcher');
  const LEGACY = 'numerology';
  const FIELDS = ['name', 'day', 'month', 'year'];

  function h(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value !== null && value !== false) node.setAttribute(key, value);
    }
    node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
    return node;
  }

  const readPerson = (root) =>
    Object.fromEntries(FIELDS.map((f) => [f, root.querySelector(`[data-field="${f}"]`).value]));

  function showError(root, message) {
    const box = root.querySelector('[role="alert"]');
    box.textContent = message || '';
    box.hidden = !message;
  }

  const fieldOf = (root, field) => root.querySelector(`[data-field="${field}"]`);

  // Inline message under one field; an empty message clears it.
  function mark(input, message) {
    input.setAttribute('aria-invalid', String(Boolean(message)));
    const box = document.getElementById(input.id + '-error');
    box.textContent = message || '';
    box.hidden = !message;
  }

  function fieldProblem(field, value) {
    const text = value.trim();
    if (field === 'name') {
      if (!text) return 'Isi nama terlebih dahulu.';
      if (text.includes(';')) return 'Hapus titik koma (;).';
      return /[a-z]/i.test(text) ? '' : 'Gunakan huruf A-Z.';
    }
    if (!text) return 'Wajib diisi.';
    return /^\d{1,9}$/.test(text) ? '' : 'Angka saja (maks. 9 digit).';
  }

  // Marks the offending fields; returns the error message or null.
  function check(root) {
    const person = readPerson(root);
    const message = T.validate(person);
    for (const field of FIELDS) mark(fieldOf(root, field), message ? fieldProblem(field, person[field]) : '');
    return message;
  }

  // ---- shared pieces -------------------------------------------------------

  function stars(count, label, max = 5) {
    return h('span', { class: 'stars', role: 'img', 'aria-label': `${label}: ${count} dari ${max} bintang` },
      '★'.repeat(count), h('span', { class: 'off' }, '★'.repeat(max - count)));
  }

  const verdict = (good) => good === null ? null
    : h('span', { class: `badge ${good ? 'good' : 'bad'}` }, good ? '✓ Baik' : '✕ Buruk');

  function table(caption, head, rows, className) {
    return h('table', { class: className },
      h('caption', { class: 'sr-only' }, caption),
      head && h('thead', null, h('tr', null, head.map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', null, rows.map((row) => h('tr', null, row.map((c) => h('td', null, c))))));
  }

  const block = (title, ...children) => h('section', { class: 'block' }, title && h('h3', null, title), ...children);
  const card = (...children) => h('div', { class: 'card' }, ...children);
  const hint = (text) => h('p', { class: 'hint' }, text);

  // One calculated number with what it is and what it symbolises.
  function numberCard(label, value, note, role) {
    const e = E.explain(value, role);
    return card(
      h('h4', null, label),
      h('p', { class: 'value' }, value),
      e.theme && h('p', { class: 'theme' }, `Tema ${e.key}: ${e.theme}`),
      note && hint(note),
      h('p', null, e.text),
      hint(e.source));
  }

  function reading(heading, value, role) {
    const e = E.explain(value, role);
    return [h('p', null, h('strong', null, `${heading} · ${e.theme}. `), e.text), hint(e.source)];
  }

  function periodBlock(title, periods) {
    return block(title,
      table('Rentang, puncak dan tantangan', ['Rentang', 'Puncak', 'Tantangan'],
        periods.map((p) => [p.range, p.peak, p.challenge]), 'grid'),
      hint('Puncak dibaca sebagai peluang, tantangan sebagai hal yang dilatih. Dalam numerologi umum rentang seperti ini dibaca sebagai usia dalam tahun, tetapi aplikasi asli tidak menuliskan satuannya.'),
      h('div', { class: 'cards' }, periods.map((p, i) => card(
        h('h4', null, `Periode ${i + 1}: ${p.range}`),
        reading(`Puncak ${p.peak}`, p.peak, 'peak'),
        reading(`Tantangan ${p.challenge}`, p.challenge, 'challenge')))));
  }

  function scoreBlock(system, scoreLabel, data, obs3, detail) {
    const name = system === 'Rav' ? 'Ravindra' : 'Cheiro';
    return block(name,
      detail,
      card(
        h('h4', null, scoreLabel),
        h('p', { class: 'score' }, stars(data.score, scoreLabel), h('strong', null, `${data.score} / 5`),
          obs3 ? h('span', { class: 'badge bad' }, 'Obs 3') : null),
        h('p', null, E.SCORES[data.score]),
        hint(E.SCORE_BASIS[scoreLabel.toLowerCase()]),
        obs3 ? h('p', { class: 'notice' }, E.WARNINGS.obs3) : null),
      h('div', { class: 'cards' },
        numberCard(`Angka Nama ${system}`, data.nameText, `Nilai huruf nama menurut tabel ${name}.`,
          system === 'Rav' ? 'destiny' : 'cheiro'),
        numberCard(`Angka Lahir ${system}`, data.birthText, system === 'Rav'
          ? 'Tanggal, bulan, dan tahun masing-masing diringkas lalu dijumlahkan.'
          : 'Tanggal lahir saja.')));
  }

  function nameDetail(person, data) {
    const words = T.normalizeName(person.name).split(' ');
    return h('div', { class: 'card' },
      h('h4', null, 'Nilai huruf per kata'),
      table('Nilai huruf per kata', ['Kata', 'Kode', 'Jumlah'],
        words.map((w, i) => [w, data.codes[i], T.format(data.sums[i])]), 'grid words'),
      hint('Setiap angka pada kode mewakili satu huruf. Satu kata memakai jumlahnya langsung; beberapa kata diringkas per kata lalu dijumlahkan.'));
  }

  function intensity(counts) {
    const row = (values, cls, label) => h('tr', { class: cls }, h('th', { scope: 'row' }, label),
      values.map((v) => h('td', null, String(v))));
    return block('Intensity',
      h('p', null, 'Banyaknya huruf nama untuk tiap nilai 1–9. Angka yang sering muncul menandakan tema yang lebih ditonjolkan; 0 berarti tidak ada huruf bernilai itu.'),
      h('table', { class: 'grid intensity' },
        h('caption', { class: 'sr-only' }, 'Intensitas angka 1 sampai 9'),
        h('tbody', null,
          row([1, 2, 3, 4, 5, 6, 7, 8, 9], 'digits', 'Nilai'),
          row(counts, 'counts', 'Nama'),
          row(T.INTENSITY_REFERENCE, 'reference', 'Acuan'))),
      hint('Baris “Acuan” disalin apa adanya dari aplikasi asli. Artinya belum diketahui, sehingga tidak ditafsirkan. Tema di bawah ini tambahan versi web; bab buku tentang intensitas belum diverifikasi.'),
      h('ul', { class: 'legend' }, counts.map((n, i) =>
        h('li', null, h('strong', null, `${i + 1} (${n}×)`), ` ${E.NUMBERS[i + 1].theme}`))));
  }

  function planeCards(r) {
    return h('div', { class: 'cards' }, r.planes.map((plane) => card(
      h('h4', null, `${E.PLANES[plane.key][0]} (${plane.label})`),
      h('p', { class: 'value' }, String(plane.total), h('small', null, ' huruf')),
      h('ul', { class: 'chips', 'aria-label': 'Jumlah tiap huruf' }, [...plane.letters].map((c) =>
        h('li', { class: r.counts[c] ? null : 'empty' }, h('b', null, c), ' ', String(r.counts[c] || 0)))),
      h('p', null, E.planeText(plane.key, plane.total, r.total)),
      hint('Gambaran bidang ini tambahan versi web, belum diverifikasi dari buku.'))));
  }

  const caturStatus = (good) => card(
    h('h4', null, 'Status Catur Argaksan'),
    h('p', null, verdict(good)),
    h('p', null, good
      ? 'Tidak ada pola penumpukan huruf yang ditandai aplikasi.'
      : 'Aplikasi menandai penumpukan huruf yang sama besar di beberapa bidang. Baca sebagai ajakan menjaga keseimbangan.'),
    hint('Ditandai buruk bila tiga bidang berjumlah 6, tiga bidang berjumlah 5, atau dua bidang berjumlah 6 termasuk Emosi. Alasan aturan ini tidak diketahui.'));

  function haraniSummary(r) {
    return card(
      h('h4', null, 'Hasil Harani'),
      h('p', { class: 'value' }, r.text, ' ', verdict(r.good)),
      reading('Makna', r.text),
      hint(r.good === null
        ? 'Untuk jumlah 11, aplikasi asli tidak memberi tanda baik atau buruk.'
        : 'Tanda baik/buruk adalah penanda aplikasi (baik: 1, 2, 3, 4, 6; 13 selalu buruk) dan terpisah dari tema angka. Alasannya tidak diketahui.'));
  }

  // ---- timeline ------------------------------------------------------------

  function timeline(person) {
    const { words, columns } = T.eventTimeline(person);
    const detail = h('div', { class: 'card', 'aria-live': 'polite' });
    const picker = h('input', { id: 'column', type: 'number', min: '0', max: '100', value: '0', inputmode: 'numeric' });
    const scroller = h('div', { class: 'scroll', tabindex: '0', role: 'region', 'aria-label': 'Tabel angka peristiwa', 'aria-describedby': 'timeline-help' },
      h('table', { class: 'timeline' },
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Kolom'),
          columns.map((c) => h('th', { scope: 'col' }, String(c.year))))),
        h('tbody', null,
          words.map((word, j) => h('tr', null, h('th', { scope: 'row' }, word),
            columns.map((c) => h('td', { class: c.cells[j].alt ? 'alt' : null }, c.cells[j].letter)))),
          h('tr', { class: 'sums' }, h('th', { scope: 'row' }, 'Jumlah'),
            columns.map((c) => h('td', { class: c.sumAlt ? 'alt' : null }, c.sumText))))));
    let selected = 0;
    function select(year, scroll) {
      selected = Math.min(100, Math.max(0, Math.trunc(year) || 0));
      const c = columns[selected];
      detail.replaceChildren(
        h('h4', null, `Kolom ${c.year}`),
        h('p', null, c.cells.map((x, j) => `${words[j]}: ${x.letter} = ${T.ravindra(x.letter)}`).join(' · ')),
        h('p', { class: 'value' }, c.sumText),
        ...reading('Makna', c.sumText, 'position'));
      for (const row of scroller.querySelectorAll('tr')) {
        for (const [i, cell] of [...row.children].entries()) cell.classList.toggle('on', i === selected + 1);
      }
      if (scroll) {
        const cell = scroller.querySelector('thead th.on');
        const sticky = scroller.querySelector('thead th').offsetWidth;
        scroller.scrollLeft = cell.offsetLeft - sticky;
      }
    }
    const step = (label, delta) => {
      const button = h('button', { type: 'button', class: 'secondary' }, label);
      button.addEventListener('click', () => {
        picker.value = String(Math.min(100, Math.max(0, selected + delta)));
        select(Number(picker.value), true);
      });
      return button;
    };
    picker.addEventListener('input', () => select(Number(picker.value), true));
    scroller.addEventListener('click', (event) => {
      const cell = event.target.closest('td, thead th');
      if (!cell || cell.cellIndex === 0) return;
      picker.value = String(cell.cellIndex - 1);
      select(cell.cellIndex - 1, false);
    });
    select(0, false);
    return [
      h('p', { id: 'timeline-help' }, '↔ Geser tabel ke samping untuk melihat kolom 0 sampai 100. Ketuk sebuah kolom, atau pilih nomornya, untuk membaca penjelasannya.'),
      h('div', { class: 'stepper' }, step('← Mundur', -1),
        h('label', { for: 'column' }, 'Kolom', picker), step('Maju →', 1)),
      scroller,
      detail,
      hint('Setiap huruf bertahan sebanyak nilainya, lalu berganti ke huruf berikutnya. Warna latar berganti saat huruf berganti. Baris “Jumlah” adalah jumlah nilai huruf pada kolom itu. Aplikasi asli tidak menyebut apakah kolom berarti usia atau tahun, jadi ini tidak dianggap jadwal kejadian.'),
    ];
  }

  // ---- screens -------------------------------------------------------------

  const screens = {
    'angka-nama': ['Angka Nama', (person) => {
      const r = T.nameNumbers(person);
      return [
        scoreBlock('Rav', 'Daya', r.ravindra, r.ravindra.obs3, nameDetail(person, r.ravindra)),
        scoreBlock('Che', 'Potensi', r.cheiro, false, nameDetail(person, r.cheiro)),
      ];
    }],

    'angka-lahir': ['Angka Lahir', (person) => {
      const r = T.birthChart(person);
      return [
        block('Poin 1', h('div', { class: 'cards' },
          numberCard('Angka Lahir Ravindra', r.ravindraText, 'Jumlah tanggal, bulan, dan tahun yang sudah diringkas.'),
          numberCard('Angka Lahir Cheiro', r.cheiroText, 'Tanggal lahir saja.'))),
        block('Poin 2',
          h('div', { class: 'diagram', role: 'group', 'aria-label': 'Diagram angka lahir' },
            r.diagram.map((row) => h('div', null, row.map((v) => h('span', null, v))))),
          h('dl', null, E.DIAGRAM.flatMap(([row, text], i) =>
            [h('dt', null, `${row}: ${r.diagram[i].join('  ·  ')}`), h('dd', null, text)])),
          hint('Arti simbolis puncak dan tantangan dijelaskan di Poin 3.')),
        periodBlock('Poin 3', r.periods),
      ];
    }],

    'catur-argaksan': ['Catur Argaksan', (person) => {
      const r = T.caturArgaksan(person);
      return [
        block('Empat bidang',
          h('p', null, `Huruf nama dibagi ke empat bidang. Total seluruh huruf: ${r.total}. Angka di sini adalah banyaknya huruf, bukan angka numerologi.`),
          planeCards(r), caturStatus(r.good)),
        intensity(r.intensity),
      ];
    }],

    'mayor-minor': ['Angka Mayor dan Minor', (person) => {
      const r = T.mayorMinor(person);
      return [
        h('p', null, 'Sepuluh angka turunan nama dan tanggal lahir. Aplikasi asli tidak menandai mana yang “mayor” dan mana yang “minor”, jadi semuanya ditampilkan setara.'),
        h('div', { class: 'cards' }, E.MAYOR_MINOR.map(([field, label, source, role]) =>
          numberCard(label, r[field], source, role))),
      ];
    }],

    harani: ['Harani', (person) => {
      const r = T.harani(person);
      const rows = r.rows.concat([[r.text]]);
      return [
        h('p', null, 'Sembilan huruf pertama (nama diulang bila kurang) diubah menjadi nilai, lalu angka yang bersebelahan dijumlahkan dan diringkas sampai tersisa dua angka.'),
        card(
          h('p', { class: 'pyramid-letters' }, r.letters.map((c) => h('span', null, c))),
          h('div', { class: 'pyramid', role: 'group', 'aria-label': 'Piramida Harani' },
            rows.map((row) => h('div', null, row.map((v) => h('span', null, String(v))))))),
        haraniSummary(r),
      ];
    }],

    'angka-peristiwa': ['Angka Peristiwa', timeline],

    rangkuman: ['Rangkuman', (person) => {
      const r = T.summary(person);
      const c = r.catur;
      const m = r.mayorMinor;
      const field = (key) => {
        const [, label, source, role] = E.MAYOR_MINOR.find(([k]) => k === key);
        return numberCard(label, m[key], source, role);
      };
      return [
        scoreBlock('Rav', 'Daya', r.numbers.ravindra, r.numbers.ravindra.obs3),
        scoreBlock('Che', 'Potensi', r.numbers.cheiro, false),
        periodBlock('Lahir', r.periods),
        block('Harani', haraniSummary(r.harani)),
        block('Catur Argaksan',
          table('Ringkasan Catur Argaksan', ['Fs.', 'Mt.', 'Em.', 'Ht.', 'Total'],
            [c.planes.map((p) => String(p.total)).concat(String(c.total))], 'grid'),
          hint('Banyaknya huruf pada bidang Fisik, Mental, Emosi, dan Hati.'),
          caturStatus(c.good)),
        block('Angka inti', h('div', { class: 'cards' }, field('hati'), field('kepribadian'), field('pokok'))),
        intensity(c.intensity),
      ];
    }],
  };

  // Cinta and Usaha have their own two-person form, independent of the home form.
  const pairScreens = {
    cinta: ['Hubungan Cinta dan Perkawinan', ['Laki - Laki', 'Perempuan'], T.love, 4, 'love'],
    usaha: ['Hubungan Kerja dan Usaha', ['Orang Pertama', 'Orang Kedua'], T.business, 6, 'work'],
  };

  function personFieldset(legend, prefix) {
    const input = (field, label, extra) => {
      const id = `${prefix}-${field}`;
      return h('div', { class: 'field' },
        h('label', { for: id }, label),
        h('input', { id, 'data-field': field, type: 'text', autocomplete: 'off', 'aria-describedby': `${id}-error`, ...extra }),
        h('p', { class: 'field-error', id: `${id}-error`, hidden: '' }));
    };
    const number = (example) => ({ inputmode: 'numeric', maxlength: '9', placeholder: example });
    return h('fieldset', { class: 'person' }, h('legend', null, legend),
      input('name', 'Nama lengkap', { placeholder: 'Huruf A-Z' }),
      h('div', { class: 'date' }, input('day', 'Tanggal', number('17')), input('month', 'Bulan', number('8')),
        input('year', 'Tahun', number('1990'))));
  }

  function pairScreen([, legends, calculate, max, context]) {
    const people = legends.map((legend, i) => personFieldset(legend, 'p' + i));
    const output = h('div', { class: 'result' });
    const status = h('p', { class: 'sr-only', role: 'status' });
    const node = h('form', { novalidate: '' },
      hint('Isi nama dan tanggal lahir (angka) untuk kedua orang.'),
      people,
      h('p', { class: 'error', role: 'alert', hidden: '' }),
      h('button', { type: 'submit', class: 'primary' }, 'Cek kecocokan'), status, output);
    // A shown result must never belong to older input.
    node.addEventListener('input', (event) => {
      mark(event.target, '');
      showError(node, '');
      output.replaceChildren();
      status.textContent = '';
    });
    node.addEventListener('submit', (event) => {
      event.preventDefault();
      output.replaceChildren();
      status.textContent = '';
      const errors = people.map(check);
      const bad = errors.findIndex(Boolean);
      showError(node, bad < 0 ? '' : `${legends[bad]}: ${errors[bad]}`);
      if (bad >= 0) {
        people[bad].querySelector('[aria-invalid="true"]').focus();
        return;
      }
      const r = calculate(...people.map(readPerson));
      output.append(
        card(
          h('h3', null, 'Hasil'),
          h('p', { class: 'score' }, stars(r.score, 'Kecocokan', max), h('strong', null, `${r.score} / ${max}`)),
          h('p', { class: 'message' }, r.text),
          h('p', null, E.PAIR_SCORE)),
        r.warning ? h('div', { class: 'card notice' },
          h('h4', null, `Peringatan: ${r.warning}`),
          r.warning.includes('Obs') ? h('p', null, E.WARNINGS.pairObs3) : null,
          r.warning.includes('Pokok') ? h('p', null, E.WARNINGS.pokok11) : null) : '',
        h('div', { class: 'cards' }, r.numbers.map((n, i) =>
          numberCard(`Angka Lahir ${legends[i]}`, String(n), 'Angka lahir Ravindra yang diringkas; dipakai untuk mencari pasangan di tabel.', context))),
        hint(E.NOTE));
      status.textContent = `Kecocokan ${r.score} dari ${max} bintang. ${r.text} ${r.warning}`;
      output.scrollIntoView({ block: 'start' });
    });
    return node;
  }

  // ---- routing -------------------------------------------------------------

  // Checks the shared form for what a screen needs; returns a message or null.
  // The two-person screens have their own form and need nothing from it.
  function problem(id) {
    if (Object.hasOwn(screens, id)) return check(form);
    if (id !== LEGACY) return null;
    const message = window.Legacy.validate(readPerson(form).name);
    for (const field of FIELDS) mark(fieldOf(form, field), field === 'name' ? message : '');
    return message;
  }

  function render(moveFocus) {
    const id = location.hash.slice(1);
    const known = id === LEGACY || Object.hasOwn(screens, id) || Object.hasOwn(pairScreens, id);
    view.replaceChildren();
    home.hidden = known;
    view.hidden = !known;
    switcher.hidden = !known;
    switcher.open = false;
    for (const link of switcher.querySelectorAll('a')) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    document.title = 'Numerology';
    if (!known) return;

    const message = problem(id);
    if (message) {
      history.replaceState(null, '', location.pathname + location.search);
      render(false);
      showError(form, message);
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    showError(form, '');

    let title;
    let body;
    const person = readPerson(form);
    if (id === LEGACY) {
      title = 'Destiny, Soul & Personality';
      const name = T.normalizeName(person.name);
      body = [h('div', { lang: 'en' }, h('p', { class: 'who' }, `Name : ${name}`), window.Legacy.render(name))];
    } else if (Object.hasOwn(screens, id)) {
      title = screens[id][0];
      body = screens[id][1](person);
      if (id !== 'angka-peristiwa') {
        body.unshift(h('p', { class: 'who' }, h('strong', null, T.normalizeName(person.name)), h('br'),
          `Lahir ${Number(person.day)} - ${Number(person.month)} - ${Number(person.year)}`));
      }
      body.push(hint(E.NOTE));
    } else {
      title = pairScreens[id][0];
      body = [pairScreen(pairScreens[id])];
    }
    const heading = h('h2', { tabindex: '-1', lang: id === LEGACY ? 'en' : null }, title);
    view.classList.toggle('wide', id === 'angka-peristiwa');
    view.append(h('a', { class: 'back', href: '#' }, '← Kembali'), heading, ...body);
    document.title = `${title} - Numerology`;
    if (moveFocus) {
      window.scrollTo(0, 0);
      heading.focus();
    }
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', (event) => {
    mark(event.target, '');
    showError(form, '');
  });
  // The menu also closes with Escape or a tap outside it.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !switcher.open) return;
    switcher.open = false;
    switcher.querySelector('summary').focus();
  });
  document.addEventListener('click', (event) => {
    if (!switcher.contains(event.target)) switcher.open = false;
  });
  const links = switcher.querySelector('nav');
  links.append(h('a', { href: '#' }, 'Beranda'));
  for (const button of home.querySelectorAll('[data-screen]')) {
    const id = button.dataset.screen;
    links.append(h('a', { href: '#' + id, lang: button.lang || null }, button.querySelector('b').textContent));
    button.addEventListener('click', () => {
      const message = problem(id);
      showError(form, message);
      if (message) form.querySelector('[aria-invalid="true"]').focus();
      else location.hash = id;
    });
  }
  // Choosing the current screen again changes no hash, so close the menu here.
  links.addEventListener('click', () => { switcher.open = false; });
  window.addEventListener('hashchange', () => render(true));
  render(false);
})();
