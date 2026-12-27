/*
 * Destiny, Soul and Personality screen (English). Calculations live in
 * destiny.js, soul.js and personality.js; routing lives in taramani/app.js.
 */
window.Legacy = (function () {
  'use strict';
  const CALCULATORS = [
    ['Destiny', Destiny, 'What is destiny? ', 'Calculated from all letters of the name.'],
    ['Soul', Soul, 'What is Soul? ', 'Calculated from the vowels A, E, I, O and U.'],
    ['Personality', Personality, 'What is Personality? ', 'Calculated from the consonants, including Y.'],
  ];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  async function fill(card, name, [title, Calculator, question, source]) {
    const number = element('h4');
    const body = element('div', null, 'Loading…');
    card.append(number, element('p', 'hint', source), body);
    let calculator;
    try {
      calculator = new Calculator(name);
    } catch {
      body.textContent = `${title} can only be calculated for names made of the letters A-Z and spaces.`;
      return;
    }
    number.textContent = `Your ${title} Number: ${calculator.digit.simplified} (${calculator.digit.string})`;
    number.after(element('p', 'theme', `Theme: ${Explain.meaning(calculator.digit.simplified).en}`));
    try {
      const [results, description] = await Promise.all([calculator.getResults(), calculator.getDescription()]);
      // A number without a text (for example 0) yields an empty entry.
      body.replaceChildren(...results.filter(Boolean).map((text) => element('p', null, text)));
      if (!body.childElementCount) body.append(element('p', null, 'There is no reading for this number.'));
      const about = element('div', 'about');
      about.innerHTML = question + description; // trusted local JSON
      body.append(about);
    } catch {
      body.textContent = 'The description could not be loaded. Open this app through a web server, not as a file.';
    }
  }

  return {
    validate: (name) => (/[a-z]/i.test(name) ? null : 'Enter a name containing the letters A-Z'),
    render(name) {
      const note = element('p', 'hint', 'These readings are symbolic material for reflection, not scientific fact or a prediction. '
        + 'TARAMANI uses different rules, so its numbers can differ.');
      return [note, ...CALCULATORS.map((calculator) => {
        const card = element('section', 'card');
        card.id = calculator[0].toLowerCase();
        card.append(element('h3', null, calculator[0]));
        fill(card, name, calculator);
        return card;
      })];
    },
  };
})();
