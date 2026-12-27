# TARAMANI port

## Source and method

- APK: `taramani full v2.apk`, 1,528,978 bytes,
  SHA-256 `a0df3be8cf95f1ebcd791208242574012ff39bea609aacc3cdcf2d6b3aef2c81`
- Package `com.share424.ramalangka.ramalanangka`, version 1.0 (code 1), min SDK 17, target 25, no permissions.
- Static analysis only (JADX decompilation of code, layouts and resources). The app was never
  installed or run, so nothing here is confirmed by observing it on a device. APK signatures were not verified.

## Files

- `index.html`: the shared app page (`taramani.html` only redirects to it, keeping the `#screen` part)
- `taramani/style.css`: styling for the whole app
- `taramani/calc.js`: all rules (pure functions, usable from Node)
- `taramani/app.js`: navigation for the whole app, TARAMANI screens, validation messages
- `taramani/explain.js`: shared symbolic explanations (web additions, not from the APK)
- `taramani/img/`: images copied from the APK (only the icon is still used, as the favicon)
- `tests/taramani.test.js`: tests with values worked by hand from the decompiled rules

## Screens

| Screen | Android class | Output |
| --- | --- | --- |
| Home | `MainActivity` | Name, day, month, year and nine menu buttons (shared with the web Numerology Calculator) |
| Angka Nama | `FormAngkaNama` | Ravindra and Cheiro letter codes, totals, Daya / Potensi stars, "Obs 3" |
| Angka Lahir | `FormAngkaLahir` | Birth numbers, diagram (POIN 2), period / peak / challenge table |
| Catur Argaksan | `FormCaturArgaksan` | Letter counts per plane, status icon, intensity table |
| Angka Minor dan Mayor | `FormMayorMinor` | Ten derived numbers |
| Harani | `FormHarani` | Nine-letter pyramid and verdict |
| Angka Peristiwa | `FormAngkaPeristiwa` | Timeline 0-100 with running sum |
| Rangkuman | `FormRangkuman` | Summary of the above |
| Cinta dan Perkawinan | `CintaDanPerkawinan` | Two people, 1-4 stars, warnings |
| Hubungan Kerja dan Usaha | `HubunganUsaha` | Two people, 1-6 stars, warnings |

## Rules

**Reduction.** Sum digits until one digit remains. `29` is shown as `29/2` (no intermediate steps).

**Letter values.**

| Value | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ravindra | AJS | BKT | CLU | DMV | ENW | FOX | GPY | HQZ | IR |
| Cheiro | AJIYQ | BKR | CLGS | DMT | EHNX | UVW | ZO | PF | |

Any other character counts 0. Vowels are A I U E O.

**Name number.** One word: the raw sum. Several words: reduce each word, then add.

**Birth number.** Ravindra: reduce(day) + reduce(month) + reduce(year). Cheiro: the day.

**Daya (1-5).** d = |reduce(name) - reduce(birth)|. d 0 or 4: 5 if lucky else 3. d 1: 4 else 3.
d 2: 3 else 2. d 5-8: 2. d 3: 1, with "Obs 3". *Lucky* excludes 11 13 14 16 19 21 22 26 29 38,
and above 42 also any multiple of those.

**Potensi (1-5).** Compares reduce(day) with reduce(Cheiro name). Lucky: 1 2 3 5 6 7 9 10 13 15 17
19 21 23 24 27 33 34 36 37 42 45 (above 52, reduce first). For days reducing to 4 or 8 the scale is
lower. Exact branches: `potentialScore` in `calc.js`.

**Angka Lahir.** With d, m, y reduced: diagram rows are `m+y`; `reduce(m+d)+reduce(d+y)`;
`m+d, d+y`; `month, day, year`; `|m-d|, |d-y|`; `|reduce|m-d| - reduce|d-y||`; `|m-y|`.
Periods start at 36 - reduce(d+m+y), then every 9 years.

**Catur Argaksan.** Planes Fs `DMVENW`, Mt `AJSHQZ`, Em `BKTCLUFOX`, Ht `GPYIR`. Status is bad when
three planes are 6, three are 5, or two are 6 and one of them is Em. Intensity counts letters by
Ravindra value under fixed reference rows (`2 4 1` and `3 1 1 1 3 1 0 1 3`).

**Mayor / Minor.** Hati: vowel sum (11 and 22 kept). Pokok: name and birth, each reduced but stopping
at 11/22, added, then 11/22 kept. Kepribadian: name minus reduced vowel sum; if reduce(name) <=
reduce(vowels), use reduce(name)+9 as the name. Kebiasaan: character count without spaces. Nama
Pertama: first word sum.

**Harani.** Remove spaces, repeat the name to at least 9 characters, take 9 Ravindra values, add
neighbours (reducing) until two remain, then add them. 11 shows `11/2` with no icon; 13 is bad;
otherwise reduce, and 1 2 3 4 6 are good.

**Angka Peristiwa.** Each letter of each word lasts as many columns as its Ravindra value, then the
next letter, wrapping around. The last row is the column sum. Colours alternate on letter changes.

**Compatibility.** Both birth numbers are fully reduced and looked up as an unordered pair
(`LOVE_PAIRS`, `BUSINESS_PAIRS` in `calc.js`; unlisted = 1). In the love table 6-7 and 6-8 appear
under both 3 and 2; 3 wins. Warnings if either person has |name - birth| = 3 (unreduced values,
unlike Angka Nama) or name + birth (stopping at 11/22) = 11.

## Validation and persistence

The app only checks that all four fields are filled (same message kept). Cinta and Usaha have their
own empty form, as in the app. The app has **no persistence**; neither does the port. Inputs stay
while you move between screens and are not put in the URL.

## Deliberate differences from the app

| App | Port | Reason |
| --- | --- | --- |
| Splits on every space; leading or double spaces add empty "words" that can change totals, and crash Angka Peristiwa | Spaces are trimmed and collapsed | Accidental behaviour and a crash |
| Accepts a name with no letters; `;` or very large numbers break it | Rejected with a message (name needs A-Z; numbers up to 9 digits) | Avoid crashes and meaningless output |
| Toast messages | Inline error, focus on the field | Accessibility |
| Separate Android screens, landscape for Peristiwa | Hash routes; horizontally scrolling table | Web |
| Its own home screen | One home shared with the Numerology Calculator, plus a header menu on each screen | One app |
| Coloured stars, verdict and warning images | Text stars, labelled badges and a warning box in one accent colour | Contrast, minimalist design |
| Numbers without interpretation | Symbolic explanations for every result, marked as web additions | Readability |
| Catur Argaksan as one wide grid | One card per plane with the same letters and counts | Phone screens |
| No row labels on Peristiwa | Word and "Jumlah" labels, column numbers as in the app | Readability, screen readers |
| Status and verdict shown by images only | Written labels (Baik / Buruk) | Accessibility |

Dates are not checked against a calendar (31 February or day 0 are accepted), as in the app.

## Explanations

`taramani/explain.js` holds one meaning per number (0-9, 11, 22); every screen reads from it. A
displayed `13/4` uses 4; a bare 11 or 22 is a master number; a bare compound (Harani 13) uses its
digit root for the theme only. These texts are ours, not the app's, and never affect a calculation.
They are framed as symbolic reflection. Where the APK gives no meaning (the intensity reference
rows, what "Obs" stands for, why verdicts and pair tables are as they are, the Peristiwa column
unit, which numbers are "mayor" or "minor") the screens say so.

## Confidence and open questions

- **High:** formulas, letter tables, score tables, thresholds, messages. Read directly from
  decompiled code with no decompiler warnings in the app classes. Both compatibility tables were also
  compared with the decompiled source for all 81 pairs.
- **Medium:** visual layout. Rebuilt from layout XML; spacing and fonts are approximate.
- **Unknown:** the meaning of the static `2 4 1` / `3 1 1 1 3 1 0 1 3` rows, and whether the 0-100
  columns on Angka Peristiwa mean age. Both are shown without interpretation.
- **Looks odd but preserved** (check whether intended):
  - Obs 3 uses reduced values on Angka Nama but raw values on the two-person screens.
  - "Pokok 11" warns on 11 only, not 22.
  - 6-7 and 6-8 are listed twice in the love table.
- **Not ported:** `Ravindra` and `Cheiro` classes are never used by any screen (the `Cheiro` class
  also omits 34 from its lucky list; the screens use `Helper`, which includes it). `heart.png`,
  `logo.png`, `good.png`, `bad.png` are not referenced by any layout.
