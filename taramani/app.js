/*
 * The app shell: routing for every screen, plus the TARAMANI screens.
 * TARAMANI calculations live in calc.js; the Numerology screen is ../script.js.
 */
(function () {
  'use strict';
  const T = window.Taramani;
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
    node.append(...children.flat().filter((c) => c !== null && c !== false));
    return node;
  }

  const readPerson = (root) =>
    Object.fromEntries(FIELDS.map((f) => [f, root.querySelector(`[data-field="${f}"]`).value]));

  function showError(root, message) {
    const box = root.querySelector('[role="alert"]');
    box.textContent = message || '';
    box.hidden = !message;
  }

  // Marks the offending fields; returns the error message or null.
  function check(root) {
    const person = readPerson(root);
    const message = T.validate(person);
    for (const field of FIELDS) {
      const value = person[field].trim();
      const invalid = Boolean(message) && (value === '' || (field === 'name'
        ? !/[a-z]/i.test(value) || value.includes(';')
        : !/^\d{1,9}$/.test(value)));
      root.querySelector(`[data-field="${field}"]`).setAttribute('aria-invalid', String(invalid));
    }
    return message;
  }

  // ---- shared pieces -------------------------------------------------------

  const star = ['red', 'orange', 'yellow', 'green', 'green'];
  const businessStar = ['red', 'red', 'orange', 'yellow', 'green', 'green'];

  function stars(count, label, colours = star) {
    return h('span', { class: 'stars', role: 'img', 'aria-label': `${label}: ${count} dari ${colours.length} bintang` },
      colours.slice(0, count).map((c) => h('img', { src: `taramani/img/${c}_star.png`, alt: '' })));
  }

  const verdict = (good) => good === null ? null : h('img', {
    class: 'verdict',
    src: `taramani/img/${good ? 'good' : 'bad'}_small.png`,
    alt: good ? 'Baik' : 'Buruk',
  });

  function table(caption, head, rows, className) {
    return h('table', { class: className },
      h('caption', { class: 'sr-only' }, caption),
      head && h('thead', null, h('tr', null, head.map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', null, rows.map((row) => h('tr', null, row.map((c) => h('td', null, c))))));
  }

  const periodTable = (periods) => table('Rentang, puncak dan tantangan', ['Rentang', 'Puncak', 'Tantangan'],
    periods.map((p) => [p.range, p.peak, p.challenge]), 'grid');

  function scoreBlock(title, scoreLabel, data, system, obs3) {
    return h('section', { class: `system ${system.toLowerCase()}` },
      h('h3', null, title),
      h('p', null, `Angka Nama ${system} : ${data.nameText}`, h('br'), `Angka Lahir ${system} : ${data.birthText}`),
      h('p', { class: 'score' }, h('strong', null, scoreLabel + ' '), stars(data.score, scoreLabel),
        ` = ${data.score}`, obs3 ? h('strong', { class: 'obs' }, ' Obs 3') : null));
  }

  function intensity(counts) {
    const row = (values, cls) => h('tr', { class: cls }, values.map((v) => h('td', null, String(v))));
    return h('section', { class: 'intensity' },
      h('h3', null, 'INTENSITY'),
      h('div', { class: 'reference-top', 'aria-label': 'Angka acuan 2, 4, 1', role: 'img' },
        h('span', null, '2'), h('span'), h('span', null, '4'), h('span', null, '1')),
      h('table', { class: 'grid' },
        h('caption', { class: 'sr-only' }, 'Intensitas angka 1 sampai 9: baris acuan, angka, dan jumlah pada nama'),
        h('tbody', null,
          row(T.INTENSITY_REFERENCE, 'reference'),
          row([1, 2, 3, 4, 5, 6, 7, 8, 9], 'digits'),
          row(counts, 'counts'))));
  }

  // ---- screens -------------------------------------------------------------

  const screens = {
    'angka-nama': ['ANGKA NAMA', (person) => {
      const r = T.nameNumbers(person);
      const block = (system, label, scoreLabel, data) => {
        const node = scoreBlock(label, scoreLabel, data, system, data.obs3);
        node.querySelector('h3').after(
          h('p', { class: 'mono' }, T.normalizeName(person.name)),
          h('p', { class: 'mono codes' }, data.codes.join(' ')),
          h('p', { class: 'mono' }, data.sums.map(T.format).join('   ')));
        return node;
      };
      return [block('Rav', 'RAVINDRA', 'DAYA', r.ravindra), block('Che', 'CHEIRO', 'POTENSI', r.cheiro)];
    }],

    'angka-lahir': ['ANGKA LAHIR', (person) => {
      const r = T.birthChart(person);
      return [
        h('section', null, h('h3', null, 'POIN 1'),
          h('p', null, `Angka Lahir Ravindra : ${r.ravindraText}`),
          h('p', null, `Angka Lahir Cheiro : ${r.cheiroText}`)),
        h('section', null, h('h3', null, 'POIN 2'),
          h('div', { class: 'diagram' }, r.diagram.map((row) => h('div', null, row.map((v) => h('span', null, v)))))),
        h('section', null, h('h3', null, 'POIN 3'), periodTable(r.periods)),
      ];
    }],

    'catur-argaksan': ['CATUR ARGAKSAN', (person) => {
      const r = T.caturArgaksan(person);
      const width = 9;
      const pad = (cells) => cells.concat(new Array(width - cells.length).fill(''));
      const rows = r.planes.flatMap((plane) => [
        h('tr', { class: 'letters' }, h('td'), pad([...plane.letters]).map((c) => h('td', null, c)), h('td')),
        h('tr', null, h('th', { scope: 'row' }, plane.label),
          pad([...plane.letters].map((c) => String(r.counts[c] || 0))).map((v) => h('td', null, v)),
          h('td', null, '=>' + plane.total)),
      ]);
      return [
        h('div', { class: 'scroll' }, h('table', { class: 'grid catur' },
          h('caption', { class: 'sr-only' }, 'Jumlah huruf per bidang'),
          h('tbody', null, rows),
          h('tfoot', null, h('tr', null, h('td', null, verdict(r.good)),
            h('th', { scope: 'row', colspan: String(width) }, 'H A S I L ='),
            h('td', null, String(r.total)))))),
        intensity(r.intensity),
      ];
    }],

    'mayor-minor': ['ANGKA MAYOR DAN MINOR', (person) => {
      const r = T.mayorMinor(person);
      const rows = [
        ['Angka Nama', r.nama], ['Angka Lahir', r.lahir], ['Angka Pokok', r.pokok], ['Angka Hati', r.hati],
        ['Angka Kepribadian', r.kepribadian], ['Kebiasaan', r.kebiasaan], ['Nama Pertama', r.namaPertama],
        ['Tanggal Lahir', r.tanggalLahir], ['Huruf Pertama', r.hurufPertama],
        ['Huruf Hidup Pertama', r.hurufHidupPertama],
      ];
      return [h('table', { class: 'pairs' }, h('tbody', null, rows.map(([label, value]) =>
        h('tr', null, h('th', { scope: 'row' }, label), h('td', null, value)))))];
    }],

    harani: ['HARANI', (person) => {
      const r = T.harani(person);
      const rows = r.rows.concat([[r.text]]);
      return [
        h('p', { class: 'pyramid-letters' }, r.letters.map((c) => h('span', null, c))),
        h('div', { class: 'pyramid', role: 'group', 'aria-label': 'Piramida Harani' },
          rows.map((row) => h('div', null, row.map((v) => h('span', null, String(v)))))),
        h('p', { class: 'center' }, verdict(r.good)),
      ];
    }],

    'angka-peristiwa': ['ANGKA PERISTIWA', (person) => {
      const { words, columns } = T.eventTimeline(person);
      return [
        h('p', { id: 'timeline-help' }, 'Kolom 0 sampai 100. Geser ke samping untuk melihat semuanya.'),
        h('div', { class: 'scroll', tabindex: '0', role: 'region', 'aria-label': 'Tabel angka peristiwa', 'aria-describedby': 'timeline-help' },
          h('table', { class: 'timeline' },
            h('thead', null, h('tr', null, h('th', { scope: 'col' }, h('span', { class: 'sr-only' }, 'Nama')),
              columns.map((c) => h('th', { scope: 'col' }, String(c.year))))),
            h('tbody', null,
              words.map((word, j) => h('tr', null, h('th', { scope: 'row' }, word),
                columns.map((c) => h('td', { class: c.cells[j].alt ? 'yellow' : 'lime' }, c.cells[j].letter)))),
              h('tr', { class: 'sums' }, h('th', { scope: 'row' }, 'Jumlah'),
                columns.map((c) => h('td', { class: c.sumAlt ? 'green' : 'pink' }, c.sumText)))))),
      ];
    }],

    rangkuman: ['RANGKUMAN', (person) => {
      const r = T.summary(person);
      const c = r.catur;
      const m = r.mayorMinor;
      return [
        scoreBlock('RAV', 'DAYA', r.numbers.ravindra, 'Rav', r.numbers.ravindra.obs3),
        scoreBlock('CHE', 'POTENSI', r.numbers.cheiro, 'Che', false),
        h('section', null, h('h3', null, 'LAHIR'), periodTable(r.periods)),
        h('section', null, h('h3', null, 'HARANI'),
          h('p', { class: 'score' }, h('strong', null, r.harani.text), ' ', verdict(r.harani.good))),
        h('section', null,
          table('Ringkasan Catur Argaksan', ['Fs.', 'Mt.', 'Em.', 'Ht.', 'Total', 'Status'],
            [c.planes.map((p) => String(p.total)).concat(String(c.total), verdict(c.good))], 'grid'),
          h('p', { class: 'trio' }, h('span', { class: 'blue' }, 'Ht : ' + m.hati),
            h('span', { class: 'red' }, 'Kep : ' + m.kepribadian),
            h('span', { class: 'green-text' }, 'Pk : ' + m.pokok))),
        intensity(c.intensity),
      ];
    }],
  };

  // Cinta and Usaha have their own two-person form, independent of the home form.
  const pairScreens = {
    cinta: ['Hubungan Cinta Dan Perkawinan', ['Laki - Laki', 'Perempuan'], T.love, star.slice(0, 4)],
    usaha: ['Hubungan Kerja Dan Usaha', ['Orang Pertama', 'Orang Kedua'], T.business, businessStar],
  };

  function personFieldset(legend, prefix) {
    const input = (field, label, extra) => h('label', { for: `${prefix}-${field}` }, label,
      h('input', { id: `${prefix}-${field}`, 'data-field': field, type: 'text', autocomplete: 'off', ...extra }));
    const number = { inputmode: 'numeric', maxlength: '9' };
    return h('fieldset', { class: 'person' }, h('legend', null, legend),
      input('name', 'Nama'),
      h('div', { class: 'date' }, input('day', 'Tanggal', number), input('month', 'Bulan', number), input('year', 'Tahun', number)));
  }

  function pairScreen([, legends, calculate, colours]) {
    const people = legends.map((legend, i) => personFieldset(legend, 'p' + i));
    const output = h('div', { class: 'result', 'aria-live': 'polite' });
    const node = h('form', { novalidate: '' }, people,
      h('p', { class: 'error', role: 'alert', hidden: '' }),
      h('button', { type: 'submit', class: 'pill' }, 'CEK'), output);
    node.addEventListener('submit', (event) => {
      event.preventDefault();
      output.replaceChildren();
      const errors = people.map(check);
      const bad = errors.findIndex(Boolean);
      showError(node, bad < 0 ? '' : `${legends[bad]}: ${errors[bad]}`);
      if (bad >= 0) {
        people[bad].querySelector('[aria-invalid="true"]').focus();
        return;
      }
      const r = calculate(...people.map(readPerson));
      output.append(
        h('p', { class: 'center' }, stars(r.score, 'Kecocokan', colours)),
        h('p', { class: `message level-${calculate === T.love ? r.score + 1 : r.score}` }, r.text));
      if (r.warning) {
        output.append(h('p', { class: 'center warning' },
          h('img', { src: 'taramani/img/warning.png', alt: 'Peringatan' }), h('br'), r.warning));
      }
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
    for (const field of FIELDS) {
      form.querySelector(`[data-field="${field}"]`)
        .setAttribute('aria-invalid', String(field === 'name' && Boolean(message)));
    }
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
        body.unshift(h('p', { class: 'who' }, `Nama : ${T.normalizeName(person.name)}`, h('br'),
          `Tanggal Lahir : ${Number(person.day)} - ${Number(person.month)} - ${Number(person.year)}`));
      }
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
  form.addEventListener('input', () => showError(form, ''));
  const links = switcher.querySelector('nav');
  links.append(h('a', { href: '#' }, 'Beranda'));
  for (const button of home.querySelectorAll('[data-screen]')) {
    const id = button.dataset.screen;
    links.append(h('a', { href: '#' + id, lang: button.lang || null }, button.textContent));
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
