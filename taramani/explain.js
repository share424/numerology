/*
 * Shared explanation model: one meaning per number, reused by every screen.
 *
 * These texts were written for the web version. The Android app shows numbers,
 * stars and verdicts without interpretations, so nothing here comes from the APK.
 * They are symbolic, reflective readings; they never feed into a calculation.
 */
(function (root) {
  'use strict';

  // theme: short label; strength: what the number can point to; watch: what to reflect on.
  const NUMBERS = {
    0: { theme: 'terbuka, tanpa satu tema', en: 'open, no single theme',
      strength: 'ruang yang terbuka tanpa satu tema yang menonjol',
      watch: 'tidak ada satu pelajaran khusus; perhatikan pilihan yang Anda buat sendiri' },
    1: { theme: 'kemandirian dan kepemimpinan', en: 'independence and leadership',
      strength: 'berinisiatif, mandiri, dan berani memulai',
      watch: 'memberi ruang bagi orang lain dan tidak memaksakan kehendak' },
    2: { theme: 'kerja sama dan kepekaan', en: 'cooperation and sensitivity',
      strength: 'peka, diplomatis, dan mampu bekerja bersama',
      watch: 'berani menyampaikan pendapat dan tidak terlalu bergantung pada penerimaan orang' },
    3: { theme: 'ekspresi dan kreativitas', en: 'expression and creativity',
      strength: 'komunikatif, kreatif, dan membawa suasana hangat',
      watch: 'menjaga fokus agar tenaga tidak tercecer' },
    4: { theme: 'keteraturan dan ketekunan', en: 'order and perseverance',
      strength: 'teliti, tekun, dan membangun dasar yang kuat',
      watch: 'tetap luwes saat rencana harus berubah' },
    5: { theme: 'kebebasan dan perubahan', en: 'freedom and change',
      strength: 'mudah menyesuaikan diri, ingin tahu, dan berani mencoba',
      watch: 'menuntaskan yang dimulai dan menimbang risiko' },
    6: { theme: 'tanggung jawab dan kepedulian', en: 'responsibility and care',
      strength: 'peduli, bertanggung jawab, dan menjaga keharmonisan',
      watch: 'tidak memikul semua hal sendiri atau terlalu mengatur' },
    7: { theme: 'perenungan dan pencarian makna', en: 'reflection and search for meaning',
      strength: 'analitis, mendalam, dan suka memahami sebab-akibat',
      watch: 'tidak menarik diri terlalu jauh dan mau berbagi pikiran' },
    8: { theme: 'pencapaian dan pengelolaan', en: 'achievement and management',
      strength: 'mampu mengatur, mengambil keputusan, dan mengejar hasil',
      watch: 'menyeimbangkan hasil materi dengan hubungan dan istirahat' },
    9: { theme: 'kepedulian luas dan penyelesaian', en: 'compassion and completion',
      strength: 'murah hati, berwawasan luas, dan memikirkan orang banyak',
      watch: 'belajar melepaskan dan tidak melupakan kebutuhan sendiri' },
    11: { theme: 'intuisi dan inspirasi (angka master)', en: 'intuition and inspiration (master number)',
      strength: 'intuitif dan mampu memberi inspirasi, dengan dasar kepekaan angka 2',
      watch: 'mengelola ketegangan dan harapan yang terlalu tinggi' },
    22: { theme: 'membangun hal besar (angka master)', en: 'building on a large scale (master number)',
      strength: 'mewujudkan gagasan besar secara nyata, dengan dasar ketekunan angka 4',
      watch: 'tidak keras kepala dan memecah tujuan besar menjadi langkah kecil' },
  };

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

  // Context sentences. "general" reads both sides of a number.
  const FRAMES = {
    general: (m) => `Secara simbolis: ${m.strength}. Untuk direnungkan: ${m.watch}.`,
    peak: (m) => `Peluang yang bisa dikembangkan: ${m.strength}.`,
    challenge: (m) => `Hal yang bisa dilatih: ${m.watch}.`,
    love: (m) => `Dalam hubungan, dapat tampak sebagai sikap ${m.strength}. Perlu dijaga: ${m.watch}.`,
    work: (m) => `Dalam kerja sama, dapat menyumbang sikap ${m.strength}. Perlu dijaga: ${m.watch}.`,
  };

  const reading = (value, context = 'general') => FRAMES[context](meaning(value));

  // Fields of the "Angka Mayor dan Minor" screen: [result key, label, source].
  const MAYOR_MINOR = [
    ['nama', 'Angka Nama', 'Dari nilai seluruh huruf nama. Menggambarkan corak yang dibawa nama.'],
    ['lahir', 'Angka Lahir', 'Dari tanggal, bulan, dan tahun lahir. Menggambarkan kecenderungan bawaan.'],
    ['pokok', 'Angka Pokok', 'Gabungan angka nama dan angka lahir. Dibaca sebagai gambaran menyeluruh.'],
    ['hati', 'Angka Hati', 'Dari huruf hidup (A, I, U, E, O). Dibaca sebagai keinginan batin.'],
    ['kepribadian', 'Angka Kepribadian', 'Angka nama dikurangi angka huruf hidup. Dibaca sebagai kesan yang terlihat dari luar.'],
    ['kebiasaan', 'Kebiasaan', 'Dari banyaknya karakter nama tanpa spasi. Dibaca sebagai pola sehari-hari.'],
    ['namaPertama', 'Nama Pertama', 'Dari kata pertama nama. Dibaca sebagai sisi yang akrab atau pribadi.'],
    ['tanggalLahir', 'Tanggal Lahir', 'Dari tanggal lahir saja. Dibaca sebagai bakat yang menonjol.'],
    ['hurufPertama', 'Huruf Pertama', 'Nilai huruf pertama nama. Dibaca sebagai cara memulai sesuatu.'],
    ['hurufHidupPertama', 'Huruf Hidup Pertama', 'Nilai huruf hidup pertama. Dibaca sebagai reaksi batin yang spontan.'],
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
    daya: 'Daya membandingkan akar angka nama dan angka lahir Ravindra, lalu melihat apakah angka nama termasuk daftar angka baik aplikasi.',
    potensi: 'Potensi membandingkan akar tanggal lahir dengan akar angka nama Cheiro, lalu melihat daftar angka baik Cheiro.',
  };

  const WARNINGS = {
    obs3: '“Obs 3” muncul bila selisih angka nama dan angka lahir tepat 3. Kepanjangan “Obs” dan alasan angka 3 tidak diketahui dari aplikasi asli; anggap sebagai penanda untuk ditinjau, bukan ramalan.',
    pairObs3: '“Obs 3”: pada salah satu orang, selisih angka nama dan angka lahir (sebelum diringkas) tepat 3. Aturan ini berbeda dari layar Angka Nama. Kepanjangan “Obs” tidak diketahui dari aplikasi asli.',
    pokok11: '“Pokok 11”: pada salah satu orang, angka nama ditambah angka lahir menghasilkan 11. Aplikasi asli menandainya tanpa menjelaskan alasannya; angka 11 sendiri dibaca sebagai intuisi dan ketegangan yang tinggi.',
  };

  const PAIR_SCORE = 'Bintang berasal dari tabel pasangan angka lahir pada aplikasi asli. Tabel itu tidak menyertakan alasan, dan kalimat hasilnya adalah kalimat asli aplikasi. Ini bacaan simbolis: hubungan nyata ditentukan oleh komunikasi, komitmen, dan tindakan, jadi jangan mengambil keputusan hanya dari hasil ini.';

  const api = {
    NUMBERS, MAYOR_MINOR, DIAGRAM, PLANES, SCORES, SCORE_BASIS, WARNINGS, PAIR_SCORE,
    key, meaning, reading, planeText,
    NOTE: 'Penjelasan ditambahkan pada versi web sebagai bahan refleksi simbolis. Numerologi bukan ilmu pasti dan hasil ini tidak menjamin apa pun.',
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Explain = api;
})(this);
