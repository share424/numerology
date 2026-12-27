/*
 * Shared explanation model, reused by every screen.
 *
 * The Android app shows numbers, stars and verdicts without interpretations, so
 * nothing here comes from the APK. Texts with a page number are short Indonesian
 * paraphrases of:
 *   - Ravindra Kumar, "Secrets of Numerology" (Sterling Publishers, 2007,
 *     ISBN 9781845570309), read in the Google Books preview.
 *   - Cheiro, "Cheiro's Book of Numbers" (Herbert Jenkins, seventh impression),
 *     Digital Library of India scan on archive.org. Used only for the Cheiro
 *     name number.
 * Everything else was written for the web version and says so. All of it is
 * symbolic reading and never feeds into a calculation. See docs/taramani.md.
 */
(function (root) {
  'use strict';

  // theme: short label. strength/watch: adjective phrases (positive and negative
  // side). page: Ravindra Kumar, chapter 1. 0 has no general meaning there.
  const NUMBERS = {
    0: { theme: 'terbuka, tanpa satu tema', en: 'open, no single theme',
      page: null,
      strength: 'terbuka terhadap pilihan',
      watch: 'terbawa keadaan tanpa memilih sendiri' },
    1: { theme: 'kemandirian dan kepemimpinan', en: 'independence and leadership',
      page: '5–6',
      strength: 'berani, mandiri, orisinal, dan berinisiatif',
      watch: 'keras kepala, mendominasi, impulsif, dan enggan mendengar' },
    2: { theme: 'kerja sama dan kepekaan', en: 'cooperation and sensitivity',
      page: '7–8',
      strength: 'suka damai, diplomatis, mudah bekerja sama, dan cermat pada rincian',
      watch: 'terlalu peka, pemalu, dan bergantung pada dorongan orang lain' },
    3: { theme: 'ekspresi dan kreativitas', en: 'expression and creativity',
      page: '8–9',
      strength: 'kreatif, imajinatif, pandai berkata-kata, dan optimistis',
      watch: 'mudah berubah suasana hati, boros, melebih-lebihkan, dan memencarkan tenaga' },
    4: { theme: 'keteraturan dan ketekunan', en: 'order and perseverance',
      page: '9–10',
      strength: 'teratur, praktis, jujur, dan tekun menuntaskan rencana',
      watch: 'kaku, lamban, terlalu serius, suka berdebat, dan terlalu banyak bekerja' },
    5: { theme: 'kebebasan dan perubahan', en: 'freedom and change',
      page: '10–11',
      strength: 'serbabisa, cepat berpikir, mudah bergaul, dan mencintai kebebasan',
      watch: 'gelisah, sulit berkonsentrasi, impulsif, dan suka menyindir' },
    6: { theme: 'tanggung jawab dan kepedulian', en: 'responsibility and care',
      page: '11–13',
      strength: 'bertanggung jawab, setia, adil, artistik, dan gemar melayani',
      watch: 'memikul tugas berlebihan, cerewet, cepat puas diri, dan arogan' },
    7: { theme: 'perenungan dan pencarian makna', en: 'reflection and search for meaning',
      page: '13–14',
      strength: 'analitis, tajam mengamati, gemar mendalami, dan nyaman menyendiri',
      watch: 'terlalu tertutup, curiga, angkuh, dan sulit menyesuaikan diri' },
    8: { theme: 'pencapaian dan pengelolaan', en: 'achievement and management',
      page: '15–16',
      strength: 'tangguh, pekerja keras, cakap mengatur, dan berambisi',
      watch: 'terlalu mengejar materi dan pengakuan, tidak sabar, dan kurang tenggang rasa' },
    9: { theme: 'kepedulian luas dan penyelesaian', en: 'compassion and completion',
      page: '16–18',
      strength: 'murah hati, pemaaf, berbelas kasih, dan berwawasan luas',
      watch: 'plin-plan, impulsif, boros, posesif, dan tidak toleran' },
    11: { theme: 'intuisi dan inspirasi (angka master)', en: 'intuition and inspiration (master number)',
      page: '18',
      strength: 'penuh inisiatif, berkepekaan spiritual, dan ingin mengabdi pada kemanusiaan',
      watch: 'terlalu peka, tegang, kurang praktis, dan memaksakan pandangan' },
    22: { theme: 'membangun hal besar (angka master)', en: 'building on a large scale (master number)',
      page: '18–19',
      strength: 'sangat cakap, bijak, kreatif, dan mampu mewujudkan proyek besar',
      watch: 'sulit mendamaikan batin dengan hal praktis hingga pekerjaan terbengkalai, serta iri hati' },
  };

  // Position-specific meanings from Ravindra Kumar, keyed by number.
  const ROLES = {
    // Destiny: the whole name. Pages 29–31.
    destiny: {
      pages: '29–31',
      texts: {
        1: 'diarahkan menjadi pemimpin di bidangnya; belajar mengandalkan diri dengan berani tanpa egois.',
        2: 'tujuan hidupnya kerja sama, diplomasi, dan kedamaian; berkembang lewat kemitraan.',
        3: 'membawa kegembiraan bagi orang lain lewat imajinasi, ketulusan, dan karya kreatif.',
        4: 'memikul tanggung jawab dan diandalkan orang; membangun rasa aman dengan sabar, tertib, dan jujur.',
        5: 'banyak berurusan dengan orang, perubahan, dan hal baru; membawa semangat kebebasan dan kemajuan.',
        6: 'melayani dengan kasih dan tanggung jawab serta dapat diandalkan; murah hati tanpa mengorbankan diri berlebihan.',
        7: 'mencari kebijaksanaan dan kebenaran tersembunyi lalu membagikannya; bisa merasa sendiri di tengah orang banyak.',
        8: 'jalur manajemen dan organisasi menuju wewenang; penilaian yang adil penting, dan hasilnya tidak selalu berupa uang.',
        9: 'dikenal lewat karya kemanusiaan; belas kasih meluaskan pengaruh, sikap mementingkan diri mendatangkan kecewa.',
        11: 'inspirasi dan intuisi menuju pencerahan; hal materi dipegang ringan, dan ketegangan serta kepekaan berlebih perlu diatasi.',
        22: 'mampu menangani proyek besar; jangan mengambil pekerjaan melebihi kemampuan.',
      },
    },
    // Heart: vowels, the inner desire. Pages 34–36.
    heart: {
      pages: '34–36',
      texts: {
        1: 'di dalam hati ingin mandiri dan memimpin; jujur, bertekad, dan tidak suka menjadi bawahan.',
        2: 'mendambakan keharmonisan dan kebersamaan; tulus, ramah, dan diplomatis.',
        3: 'penuh inspirasi dan suka mengungkapkan diri lewat seni; waspadai boros dan terlalu santai.',
        4: 'menginginkan hasil nyata, kestabilan, dan rasa aman; perlu memberi ruang untuk bersenang-senang.',
        5: 'mendambakan kebebasan dan petualangan; mudah berganti pekerjaan maupun minat.',
        6: 'mendambakan keindahan, kasih, dan rumah tangga; bisa terlalu emosional dan berkorban.',
        7: 'sangat pemilih, suka menyendiri untuk berpikir, dan perfeksionis.',
        8: 'menyukai kekuasaan, kedudukan, dan kekayaan; cakap mengatur, tetapi bisa menuntut dan mendominasi.',
        9: 'ingin menolong siapa saja; pemaaf dan intuitif, kadang berubah-ubah suasana hati.',
        11: 'intuitif dan ingin berkorban demi sesama; waspadai kepekaan berlebih dan ketegangan.',
        22: 'ingin mewujudkan karya bagi banyak orang secara praktis; jangan bekerja melebihi kemampuan.',
      },
    },
    // Personality: consonants, the outward impression. Pages 37–38.
    personality: {
      pages: '37–38',
      texts: {
        1: 'tampak berwibawa, rapi, dan menonjol.',
        2: 'tampak lembut, menyenangkan, dan sangat cermat, kadang cerewet.',
        3: 'tampak ramah, banyak bicara, dan artistik; bisa berpenampilan berlebihan.',
        4: 'tampak serius, praktis, dan rapi.',
        5: 'tampak modern; hindari bicara membanggakan diri.',
        6: 'tampak simpatik dan berbelas kasih, kurang memperhatikan penampilan.',
        7: 'tampak memikat dan sopan; pendiam sampai merasa akrab.',
        8: 'tampak seperti pemimpin, ramah, dan optimistis.',
        9: 'tampak hangat dan murah hati, berdaya tarik, tetapi bisa terasa jauh bila tidak berminat.',
      },
    },
    // Ultimate: name plus birth, the goal of later life. Pages 39–42.
    ultimate: {
      pages: '39–42',
      texts: {
        1: 'di usia matang, terbuka peluang untuk mandiri, orisinal, dan memimpin.',
        2: 'di usia matang, diplomasi dan kepekaan membuka jalan kerja sama dan kesadaran spiritual.',
        3: 'di usia matang, ada peluang mengekspresikan diri dan berkarya; jangan habis untuk memanjakan diri.',
        4: 'di usia matang, ada pekerjaan nyata di tengah keterbatasan; disiplin membuat hidup berguna.',
        5: 'di usia matang, datang kebebasan dan beragam pengalaman; jaga agar tidak terlalu banyak urusan.',
        6: 'di usia matang, tanggung jawab, kasih, dan pelayanan menjadi pusat.',
        7: 'di usia matang, muncul keinginan merenung, memperdalam kebijaksanaan, dan hal spiritual.',
        8: 'di usia matang, minat pada materi, wewenang, dan kepemimpinan menguat.',
        9: 'di usia matang, muncul dorongan memberi dan melayani tanpa pamrih.',
        11: 'di usia matang, kebutuhan spiritual mengemuka dan minat pada materi berkurang.',
        22: 'di usia matang, ada peluang proyek besar yang memadukan cita-cita tinggi dan hasil nyata.',
      },
    },
  };

  // Day of birth, page 48: by digit root, plus notes for particular days.
  const BIRTHDAY = {
    1: 'berkemauan, bertekad, dan berkepribadian khas.',
    2: 'peka, kooperatif, dan diplomatis.',
    3: 'kreatif, artistik, optimistis, dan berbakat.',
    4: 'praktis dan pekerja keras.',
    5: 'serbabisa, cekatan, suka bekerja bersama orang; menyukai kesenangan dan kadang mengelak dari tanggung jawab.',
    6: 'gemar melayani, artistik, murah hati, dan dekat dengan keluarga.',
    7: 'analitis, butuh waktu sendiri, dan mampu berprestasi di bidang teknis, filsafat, atau spiritual.',
    8: 'berorientasi materi, cakap berbisnis, ambisius, dan pandai mengelola.',
    9: 'toleran, pemaaf, berbelas kasih, kreatif, dan berjiwa kemanusiaan.',
  };
  const BIRTHDAY_EXTRA = {
    11: 'Tanggal ini juga dikaitkan dengan kepekaan batin dan ketegangan, kurang cocok untuk urusan bisnis.',
    29: 'Tanggal ini juga dikaitkan dengan kepekaan batin dan ketegangan, kurang cocok untuk urusan bisnis.',
    13: 'Tanggal 13 dikaitkan dengan rasa frustrasi yang muncul sesekali.',
    16: 'Tanggal 16 dikaitkan dengan sulitnya menjaga hubungan yang langgeng.',
    19: 'Tanggal 19 dikaitkan dengan rintangan sebelum hasil tercapai.',
    22: 'Tanggal 22 dikaitkan dengan kemampuan menangani proyek besar demi kebaikan orang lain.',
  };

  // Challenge numbers described on pages 44–45. 4–8 use the negative side from
  // chapter 1, following the definition on page 43.
  const CHALLENGE = {
    0: ['44–45', 'Pilihan antara hanyut oleh keadaan atau bangkit; bila dikembangkan, sifat baik angka 9 muncul dalam pelayanan.'],
    1: ['45', 'Rasa didominasi atau ditentang; hindari dendam dan sikap nekat, pakai tekad dan gagasan sendiri tanpa balik mendominasi.'],
    2: ['45', 'Rasa malu, takut, dan kurang percaya diri; latih kepercayaan diri, kerja sama, dan olah kepekaan menjadi kekuatan.'],
    3: ['45', 'Bakat berkarya dan berbicara yang tertahan rasa malu atau tekanan; latih mengungkapkan diri.'],
  };

  // Cheiro, chapters III–XI: [page, strength, watch]. Written about birth
  // numbers; page 71 applies them to name totals as well.
  const CHEIRO_SINGLE = {
    1: ['37', 'kreatif, inventif, berpendirian, dan ingin memimpin', 'keras kepala dan tidak suka dikekang'],
    2: ['40', 'lembut, imajinatif, artistik, dan romantis', 'kurang tegas mewujudkan gagasan'],
    3: ['43', 'ambisius, disiplin, dan teliti menjalankan tanggung jawab', 'memaksakan aturan sendiri'],
    4: ['46', 'berpandangan lain dari kebanyakan dan ingin membarui', 'suka menentang sehingga menimbulkan perlawanan'],
    5: ['49', 'lincah, cepat memutuskan, mudah berteman, dan cepat bangkit', 'tegang, impulsif, dan gemar mengambil risiko'],
    6: ['52', 'berdaya tarik, penuh kasih, dan mencintai keindahan', 'keras pendirian dan tidak tahan perselisihan'],
    7: ['55', 'mandiri, orisinal, suka perubahan, dan filosofis', 'gelisah dan kurang peduli pada hal materi'],
    8: ['58', 'berwatak dalam dan kuat, peduli pada yang tertindas', 'sering disalahpahami, tampak dingin, dan cenderung ekstrem'],
    9: ['64', 'pejuang yang berani, bertekad, dan cakap mengatur', 'mudah marah, impulsif, dan tidak tahan dikritik'],
  };

  // Cheiro, chapter XIII: compound numbers as [page, meaning].
  const CHEIRO_COMPOUND = {
    10: ['80', '“Roda Keberuntungan”: kehormatan dan percaya diri, naik-turun; rencana cenderung terlaksana.'],
    11: ['80', 'peringatan akan bahaya tersembunyi, ujian, pengkhianatan, dan kesulitan besar.'],
    12: ['80', '“Korban”: penderitaan dan kecemasan, dikorbankan demi rencana orang lain.'],
    13: ['80', 'perubahan rencana dan tempat, pergolakan; kekuasaan yang merusak bila disalahgunakan.'],
    14: ['80', 'pergerakan dan pergaulan, baik untuk uang dan perubahan usaha, dengan risiko dari kecerobohan orang lain.'],
    15: ['80–81', 'daya pikat, kefasihan, dan seni; baik untuk memperoleh bantuan, tetapi bisa dipakai tanpa segan.'],
    16: ['81', '“Menara Disambar Petir”: peringatan akan kecelakaan dan gagalnya rencana.'],
    17: ['81', '“Bintang Venus”: damai dan cinta, semangat yang mengatasi cobaan; nama yang dikenang.'],
    18: ['81–82', 'materi melawan sisi spiritual: pertengkaran, pergolakan, dan tipu daya.'],
    19: ['82', '“Matahari”: kebahagiaan, keberhasilan, dan kehormatan.'],
    20: ['82', '“Kebangkitan”: panggilan untuk tujuan atau tugas baru; kurang kuat untuk urusan duniawi.'],
    21: ['82', '“Mahkota”: kemajuan dan kemenangan setelah perjuangan panjang.'],
    22: ['82', 'peringatan akan ilusi: orang baik yang terbuai dan salah menilai karena pengaruh orang lain.'],
    23: ['82–83', 'keberhasilan serta bantuan dan perlindungan dari atasan.'],
    24: ['83', 'dukungan orang berkedudukan; keuntungan lewat cinta.'],
    25: ['83', 'kekuatan dari pengalaman dan pengamatan; berhasil setelah perjuangan.'],
    26: ['83', 'peringatan berat: kerugian akibat pergaulan, spekulasi, kemitraan, dan nasihat buruk.'],
    27: ['83', '“Tongkat Kekuasaan”: wewenang dan hasil dari kecerdasan; jalankan gagasan sendiri.'],
    28: ['83', 'berpotensi besar tetapi penuh pertentangan: rawan rugi karena terlalu percaya; siapkan masa depan.'],
    29: ['83', 'ketidakpastian, tipu daya, dan teman yang tidak dapat diandalkan.'],
    30: ['83–84', 'pertimbangan dan keunggulan pikiran; baik atau buruknya bergantung pada sikap sendiri.'],
    31: ['84', 'mirip 30, lebih menyendiri; kurang menguntungkan secara duniawi.'],
    32: ['84', 'daya tarik lewat pergaulan; baik bila memegang penilaian sendiri.'],
    37: ['84', 'persahabatan, cinta, dan kemitraan yang baik.'],
    43: ['84', 'pergolakan, perselisihan, dan kegagalan.'],
    51: ['85', 'watak pejuang: kemajuan mendadak, disertai musuh dan bahaya.'],
  };
  // Numbers the book defines as "same meaning as" another.
  for (const [n, as] of Object.entries({ 33: 24, 34: 25, 35: 26, 36: 27, 38: 29, 39: 30, 40: 31, 41: 32, 42: 24,
    44: 26, 45: 27, 46: 37, 47: 29, 48: 30, 49: 31, 50: 32, 52: 43 })) {
    CHEIRO_COMPOUND[n] = [n < 43 ? '84' : '85', CHEIRO_COMPOUND[as][1]];
  }

  const digitRoot = (n) => (n === 0 ? 0 : 1 + ((n - 1) % 9));

  /*
   * Which meaning a displayed value uses. "13/4" is read through 4; a bare
   * 11 or 22 is a master number; any other bare compound uses its digit root.
   */
  function key(value) {
    const text = String(value);
    const shown = Number(text.includes('/') ? text.split('/').pop() : text);
    return Object.hasOwn(NUMBERS, shown) ? shown : digitRoot(shown);
  }

  const meaning = (value) => {
    const k = key(value);
    return { key: k, ...NUMBERS[k] };
  };

  const sides = (strength, watch) => `Sisi positif: ${strength}. Perlu diwaspadai: kecenderungan ${watch}.`;

  const RAVINDRA = 'Ravindra Kumar';
  const cite = (page) => page ? `Diringkas dari ${RAVINDRA}, hlm. ${page}.` : 'Tambahan versi web, tanpa sumber buku.';
  // A chapter 1 meaning used in a position the book was not checked for.
  const borrowed = (m) => m.page
    ? `Makna umum angka dari ${RAVINDRA}, hlm. ${m.page}; penerapannya di posisi ini tambahan versi web.`
    : cite(null);

  const FRAMES = {
    general: (m) => [sides(m.strength, m.watch), cite(m.page)],
    position: (m) => [sides(m.strength, m.watch), borrowed(m)],
    peak: (m) => [`Peluang yang bisa dikembangkan: sikap ${m.strength}.`, borrowed(m)],
    love: (m) => [`Dalam hubungan, dapat tampak sebagai sikap ${m.strength}. Perlu dijaga: kecenderungan ${m.watch}.`, borrowed(m)],
    work: (m) => [`Dalam kerja sama, dapat menyumbang sikap ${m.strength}. Perlu dijaga: kecenderungan ${m.watch}.`, borrowed(m)],
    challenge: (m) => {
      const own = CHALLENGE[m.key];
      if (own) return [own[1], cite(own[0])];
      return [`Sisi yang diuji: kecenderungan ${m.watch}.`, m.page ? cite(`43 dan ${m.page}`) : cite(null)];
    },
  };

  // The compound number carries Cheiro's hidden influence, its root the outward side.
  function cheiro(value) {
    const total = Number(String(value).split('/')[0]);
    const root = digitRoot(total);
    const compound = CHEIRO_COMPOUND[total];
    const [page, strength, watch] = CHEIRO_SINGLE[root] || [];
    const parts = [];
    if (compound) parts.push(`Angka majemuk ${total}: ${compound[1]}`);
    if (page) parts.push(`Angka tunggal ${root}: ${sides(strength, watch).replace('Sisi', 'sisi')}`);
    if (total > 52) parts.push('Cheiro hanya menjabarkan angka majemuk sampai 52.');
    const pages = [compound && compound[0], page].filter(Boolean).join(' dan ');
    return {
      key: root,
      theme: null, // theme labels are not Cheiro's
      text: parts.join(' '),
      source: pages ? `Diringkas dari Cheiro, hlm. ${pages}.` : cite(null),
    };
  }

  /*
   * Explanation of a displayed value in one position: {key, theme, text, source}.
   * Roles: general, position, peak, challenge, love, work, destiny, heart,
   * personality, ultimate, birthday, cheiro.
   */
  function explain(value, role = 'general') {
    if (role === 'cheiro') return cheiro(value);
    let m = meaning(value);
    // Destiny keeps a master total: "11/2" is read as 11 (page 28).
    const total = Number(String(value).split('/')[0]);
    if (role === 'destiny' && (total === 11 || total === 22)) m = meaning(total);
    const result = (text, source) => ({ key: m.key, theme: m.theme, text, source });
    if (Object.hasOwn(ROLES, role) && ROLES[role].texts[m.key]) {
      return result(`Menurut buku: ${ROLES[role].texts[m.key]}`, cite(ROLES[role].pages));
    }
    if (role === 'birthday' && total >= 1 && total <= 31) {
      const extra = BIRTHDAY_EXTRA[total] ? ` ${BIRTHDAY_EXTRA[total]}` : '';
      return result(`Menurut buku: ${BIRTHDAY[digitRoot(total)]}${extra}`, cite('48'));
    }
    return result(...(FRAMES[role] || FRAMES.general)(m));
  }

  const reading = (value, role) => explain(value, role).text;

  // Fields of the "Angka Mayor dan Minor" screen: [result key, label, source, role].
  const MAYOR_MINOR = [
    ['nama', 'Angka Nama', 'Dari nilai seluruh huruf nama. Buku menyebutnya Destiny: tujuan dan peluang hidup.', 'destiny'],
    ['lahir', 'Angka Lahir', 'Dari tanggal, bulan, dan tahun lahir. Buku menyebutnya Talent: bakat bawaan.', 'general'],
    ['pokok', 'Angka Pokok', 'Gabungan angka nama dan angka lahir. Di buku: Ultimate, tujuan di usia matang.', 'ultimate'],
    ['hati', 'Angka Hati', 'Dari huruf hidup (A, I, U, E, O): keinginan batin.', 'heart'],
    ['kepribadian', 'Angka Kepribadian', 'Angka nama dikurangi angka huruf hidup: kesan yang terlihat dari luar.', 'personality'],
    ['kebiasaan', 'Kebiasaan', 'Dari banyaknya karakter nama tanpa spasi. Arti posisinya belum diverifikasi.', 'position'],
    ['namaPertama', 'Nama Pertama', 'Dari kata pertama nama. Arti khusus tiap angkanya belum diverifikasi.', 'position'],
    ['tanggalLahir', 'Tanggal Lahir', 'Dari tanggal lahir saja: kekuatan tambahan di samping angka lahir.', 'birthday'],
    ['hurufPertama', 'Huruf Pertama', 'Nilai huruf pertama nama. Arti posisinya belum diverifikasi.', 'position'],
    ['hurufHidupPertama', 'Huruf Hidup Pertama', 'Nilai huruf hidup pertama. Arti posisinya belum diverifikasi.', 'position'],
  ];

  // The nine rows of the birth-number diagram, in order.
  const DIAGRAM = [
    ['Baris 1', 'Bulan + tahun. Dipakai sebagai puncak periode ke-4.'],
    ['Baris 2', 'Jumlah dua angka di baris 3. Dipakai sebagai puncak periode ke-3.'],
    ['Baris 3', 'Bulan + tanggal (puncak periode ke-1) dan tanggal + tahun (puncak periode ke-2).'],
    ['Baris 4', 'Data lahir: bulan, tanggal, tahun.'],
    ['Baris 5', 'Selisih bulan–tanggal (tantangan ke-1) dan tanggal–tahun (tantangan ke-2).'],
    ['Baris 6', 'Selisih kedua angka di baris 5. Dipakai sebagai tantangan periode ke-3.'],
    ['Baris 7', 'Selisih bulan–tahun. Dipakai sebagai tantangan periode ke-4.'],
  ];

  const PLANES = {
    fisik: ['Fisik', 'tindakan, tenaga, dan hal yang praktis'],
    mental: ['Mental', 'pikiran, logika, dan pertimbangan'],
    emosi: ['Emosi', 'perasaan, imajinasi, dan ungkapan diri'],
    hati: ['Hati', 'intuisi dan nilai-nilai batin'],
  };

  // A plane total counts letters; it is not a numerology number.
  function planeText(planeKey, count, total) {
    const [, about] = PLANES[planeKey];
    const amount = count === 0
      ? 'Tidak ada huruf nama di bidang ini; bukan berarti kemampuan itu tidak ada.'
      : `${count} dari ${total} huruf nama ada di bidang ini.`;
    return `Melambangkan ${about}. ${amount}`;
  }

  // Daya and Potensi stars (1-5).
  const SCORES = {
    5: 'Sangat selaras menurut aturan bintang aplikasi.',
    4: 'Selaras menurut aturan bintang aplikasi.',
    3: 'Cukup selaras; ada ruang untuk diperhatikan.',
    2: 'Kurang selaras; baca sebagai ajakan untuk lebih sadar.',
    1: 'Paling rendah pada skala ini; bukan vonis tentang diri atau masa depan Anda.',
  };

  const SCORE_BASIS = {
    daya: 'Daya membandingkan akar angka nama dan angka lahir Ravindra, lalu melihat apakah angka nama termasuk daftar angka baik aplikasi. Ravindra Kumar (hlm. 31) juga menilai selisih 0 dan 4 paling selaras dan selisih 3 paling sulit; jumlah bintang dan daftar angka baik adalah aturan aplikasi.',
    potensi: 'Potensi membandingkan akar tanggal lahir dengan akar angka nama Cheiro, lalu melihat daftar angka baik Cheiro. Cheiro (hlm. 87–89) menganjurkan keduanya selaras dan memperlakukan 4 dan 8 secara khusus; jumlah bintang adalah aturan aplikasi.',
  };

  const WARNINGS = {
    obs3: '“Obs 3” muncul bila selisih angka nama dan angka lahir tepat 3. Ravindra Kumar (hlm. 31) menyebut selisih 3 sebagai pasangan paling sulit; kepanjangan “Obs” tidak diketahui dari aplikasi asli. Anggap sebagai penanda untuk ditinjau, bukan ramalan.',
    pairObs3: '“Obs 3”: pada salah satu orang, selisih angka nama dan angka lahir (sebelum diringkas) tepat 3. Aturan ini berbeda dari layar Angka Nama. Kepanjangan “Obs” tidak diketahui dari aplikasi asli.',
    pokok11: '“Pokok 11”: pada salah satu orang, angka nama ditambah angka lahir menghasilkan 11. Aplikasi asli menandainya tanpa menjelaskan alasannya; angka 11 sendiri dikaitkan dengan kepekaan spiritual dan ketegangan (Ravindra Kumar, hlm. 18).',
  };

  const PAIR_SCORE = 'Bintang berasal dari tabel pasangan angka lahir pada aplikasi asli. Tabel itu tidak menyertakan alasan, dan kalimat hasilnya adalah kalimat asli aplikasi. Ini bacaan simbolis: hubungan nyata ditentukan oleh komunikasi, komitmen, dan tindakan, jadi jangan mengambil keputusan hanya dari hasil ini.';

  const api = {
    NUMBERS, MAYOR_MINOR, DIAGRAM, PLANES, SCORES, SCORE_BASIS, WARNINGS, PAIR_SCORE,
    key, meaning, explain, reading, planeText,
    NOTE: 'Penjelasan ditambahkan pada versi web: yang bernomor halaman diringkas dari buku, selebihnya tulisan versi web. Semuanya bahan refleksi simbolis. Numerologi bukan ilmu pasti dan hasil ini tidak menjamin apa pun.',
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Explain = api;
})(this);
