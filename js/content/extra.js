(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, Q = JP.Q, choiceQ = JP.choiceQ, randInt = JP.randInt, pick = JP.pick,
    shuffle = JP.shuffle, sample = JP.sample, esc = JP.esc, rupiah = JP.rupiah, SHAPES = JP.SHAPES;

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- helpers ---------- */

  function numOpt(v, suffix) {
    const text = v + (suffix ? ' ' + suffix : '');
    return { label: text, html: esc(text), speak: JP.numberSpell(v) + (suffix ? ' ' + suffix : ''), numeric: true };
  }

  function numQ(spec) {
    const rng = spec.rng;
    const correct = spec.correct;
    const count = spec.count || 3;
    const fmt = spec.fmt || function (v) { return numOpt(v, spec.suffix || ''); };
    const min = spec.min == null ? -Infinity : spec.min;
    const max = spec.max == null ? Infinity : spec.max;
    const vals = [correct];
    if (spec.wrongVals) {
      shuffle(spec.wrongVals.slice(), rng).forEach(function (v) {
        if (vals.length < count && v !== correct && vals.indexOf(v) === -1 && v >= min && v <= max) vals.push(v);
      });
    }
    let guard = 0;
    while (vals.length < count && guard++ < 400) {
      const step = spec.step || 1;
      const d = randInt(1, spec.near || 4, rng) * step * (rng() < 0.5 ? -1 : 1);
      const v = correct + d;
      if (v < min || v > max || vals.indexOf(v) !== -1) continue;
      vals.push(v);
    }
    const opts = shuffle(vals, rng).map(function (v) { return { v: v, o: fmt(v) }; });
    return Q({
      prompt: spec.prompt,
      speak: spec.speak || spec.prompt,
      visual: spec.visual || '',
      options: opts.map(function (x) { return x.o; }),
      answer: opts.findIndex(function (x) { return x.v === correct; }),
      explain: spec.explain,
      explainSpeak: spec.explainSpeak || spec.explain,
      layout: spec.layout,
      cols: spec.cols,
      story: !!spec.story
    });
  }

  // rows: [prompt, correctText, [wrongText...], explain, speak?]
  function pickStatic(rows, rng, layout) {
    const row = pick(rows, rng);
    const correct = row[1];
    const labels = shuffle([correct].concat(row[2]), rng);
    const opts = labels.map(function (s) { return O.t(s); });
    return Q({
      prompt: row[0],
      speak: row[4] || row[0],
      options: opts,
      answer: labels.indexOf(correct),
      explain: row[3],
      layout: layout || 'rows',
      cols: layout === 'rows' ? 1 : 0
    });
  }

  // pool items: { e, n, tip }
  function riddlePool(pool, rng, askText, lead) {
    const item = pick(pool, rng);
    const wrongs = sample(pool.filter(function (x) { return x.n !== item.n; }), 2, rng);
    const prompt = item.tip + ' ' + askText;
    return choiceQ({
      rng: rng,
      prompt: prompt,
      speak: prompt,
      correct: O.ec(item.e, item.n),
      wrong: wrongs.map(function (x) { return O.ec(x.e, x.n); }),
      explain: lead + ' ' + item.n + '. ' + item.tip
    });
  }

  /* ================= NEGERI ANGKA ================= */

  function nRiddle(rng) {
    const after = rng() < 0.5;
    const base = after ? randInt(2, 9, rng) : randInt(2, 10, rng);
    const ans = after ? base + 1 : base - 1;
    const pos = after ? 'setelah' : 'sebelum';
    return numQ({
      rng: rng, correct: ans, near: 3, min: 0, max: 12, count: 3,
      prompt: 'Aku adalah angka ' + pos + ' ' + base + '. Angka berapa aku?',
      speak: 'Aku adalah angka ' + pos + ' ' + base + '. Angka berapa aku?',
      explain: 'Angka ' + pos + ' ' + base + ' adalah ' + ans + '.'
    });
  }

  function nChange(rng) {
    const price = randInt(2, 9, rng) * 1000;
    const pays = [5000, 10000, 20000].filter(function (p) { return p > price; });
    const pay = pick(pays, rng);
    const ans = pay - price;
    return numQ({
      rng: rng, correct: ans, count: 4, step: 1000, near: 3, min: 500, max: pay + 5000,
      wrongVals: [ans + 1000, ans - 1000, ans + 2000, ans - 2000, price],
      fmt: function (v) { return O.t(rupiah(v)); },
      prompt: 'Adik membeli roti seharga ' + rupiah(price) + ' dan membayar dengan uang ' + rupiah(pay) + '. Berapa kembaliannya?',
      speak: 'Roti harganya ' + price.toLocaleString('id-ID') + ' rupiah. Adik membayar dengan uang ' + pay.toLocaleString('id-ID') + ' rupiah. Berapa rupiah kembaliannya?',
      explain: 'Kembalian = uang dibayar − harga = ' + rupiah(pay) + ' − ' + rupiah(price) + ' = ' + rupiah(ans) + '.'
    });
  }

  function nDiscount(rng) {
    const price = pick([20000, 40000, 50000, 60000, 80000, 100000], rng);
    const disc = pick([10, 20, 25, 50], rng);
    const cut = price * disc / 100;
    const ans = price - cut;
    return numQ({
      rng: rng, correct: ans, count: 4, step: 1000, near: 6, min: 1000,
      wrongVals: [price, price - disc * 100, ans - cut, ans + 5000, ans - 5000],
      fmt: function (v) { return O.t(rupiah(v)); },
      prompt: 'Harga sebuah tas ' + rupiah(price) + '. Toko memberi diskon ' + disc + '%. Berapa harga yang harus dibayar?',
      speak: 'Harga tas ' + price.toLocaleString('id-ID') + ' rupiah. Toko memberi diskon ' + disc + ' persen. Berapa harga yang harus dibayar?',
      explain: 'Diskon = ' + disc + '% × ' + rupiah(price) + ' = ' + rupiah(cut) + '. Harga bayar = ' + rupiah(price) + ' − ' + rupiah(cut) + ' = ' + rupiah(ans) + '.'
    });
  }

  function nProportion(rng) {
    const unit = randInt(2, 9, rng) * 1000;
    const a = randInt(2, 5, rng);
    const b = a + randInt(1, 4, rng);
    const priceA = unit * a;
    const ans = unit * b;
    return numQ({
      rng: rng, correct: ans, count: 4, step: 1000, near: 5, min: 1000,
      wrongVals: [priceA + unit, ans - unit, ans + unit, ans - 2 * unit, ans + 2 * unit, priceA * 2],
      fmt: function (v) { return O.t(rupiah(v)); },
      prompt: a + ' buku tulis harganya ' + rupiah(priceA) + '. Berapa harga ' + b + ' buku tulis yang sama?',
      speak: a + ' buku tulis harganya ' + priceA.toLocaleString('id-ID') + ' rupiah. Berapa harga ' + b + ' buku tulis yang sama?',
      explain: 'Harga 1 buku = ' + rupiah(priceA) + ' ÷ ' + a + ' = ' + rupiah(unit) + '. Harga ' + b + ' buku = ' + rupiah(unit) + ' × ' + b + ' = ' + rupiah(ans) + '.'
    });
  }

  JP.registerExtra('numbers', 'A', function (tier, rng) { return nRiddle(rng); });
  JP.registerExtra('numbers', 'B', function (tier, rng) { return nChange(rng); });
  JP.registerExtra('numbers', 'C', function (tier, rng) { return nDiscount(rng); });
  JP.registerExtra('numbers', 'D', function (tier, rng) { return nProportion(rng); });

  /* ================= HUTAN KATA ================= */

  const GREET = [
    ['Kamu bertemu guru di pagi hari. Apa yang sebaiknya kamu ucapkan?', 'Selamat pagi, Bu!', ['Selamat tidur.', 'Selamat makan.'], 'Di pagi hari kita menyapa dengan ucapan "Selamat pagi".'],
    ['Kamu minta bantuan teman. Apa kalimat yang sopan?', 'Tolong bantu aku, ya.', ['Ambil sendiri!', 'Pergi sana!'], 'Saat meminta bantuan, kita memakai kata "tolong".'],
    ['Temanmu sudah membantumu. Apa yang kamu ucapkan?', 'Terima kasih, ya.', ['Jangan ganggu!', 'Cepat pergi!'], 'Saat dibantu, kita mengucapkan terima kasih.'],
    ['Kamu tidak sengaja menjatuhkan pensil teman. Apa yang kamu ucapkan?', 'Maaf, aku tidak sengaja.', ['Biarkan saja.', 'Itu bukan salahku.'], 'Kalau berbuat salah, kita meminta maaf.'],
    ['Kamu akan tidur malam. Apa yang kamu ucapkan kepada Ayah dan Ibu?', 'Selamat malam, Ayah dan Ibu.', ['Selamat pagi.', 'Selamat jalan.'], 'Sebelum tidur, kita mengucapkan selamat malam.'],
    ['Kamu akan makan bersama keluarga. Apa yang kamu ucapkan?', 'Selamat makan.', ['Selamat tidur.', 'Selamat pagi.'], 'Saat mulai makan bersama, kita mengucapkan selamat makan.'],
    ['Temanmu sedang sakit. Apa yang kamu ucapkan?', 'Semoga lekas sembuh.', ['Semoga lekas marah.', 'Cepat pergi sana.'], 'Kita mendoakan teman yang sakit agar lekas sembuh.'],
    ['Kamu berangkat sekolah. Apa yang kamu ucapkan kepada orang tua?', 'Ayah, Ibu, aku berangkat dulu.', ['Tinggal saja di sini.', 'Aku tidak mau sekolah.'], 'Kita berpamitan kepada orang tua sebelum pergi.']
  ];

  const OBJECT_RIDDLES = [
    { e: '✏️', n: 'pensil', tip: 'Aku dipakai untuk menulis di buku.' },
    { e: '☂️', n: 'payung', tip: 'Aku dipakai untuk melindungi kepala saat hujan.' },
    { e: '⏰', n: 'jam', tip: 'Aku dipakai untuk melihat waktu.' },
    { e: '🔑', n: 'kunci', tip: 'Aku dipakai untuk membuka pintu.' },
    { e: '✂️', n: 'gunting', tip: 'Aku dipakai untuk memotong kertas.' },
    { e: '💡', n: 'lampu', tip: 'Aku dipakai untuk menerangi ruangan.' },
    { e: '🎒', n: 'tas', tip: 'Aku dipakai untuk membawa buku ke sekolah.' },
    { e: '🪥', n: 'sikat gigi', tip: 'Aku dipakai untuk membersihkan gigi.' },
    { e: '🧹', n: 'sapu', tip: 'Aku dipakai untuk membersihkan lantai.' },
    { e: '🥄', n: 'sendok', tip: 'Aku dipakai untuk menyendok makanan.' },
    { e: '📏', n: 'penggaris', tip: 'Aku dipakai untuk mengukur dan menggambar garis lurus.' },
    { e: '🧽', n: 'spons', tip: 'Aku dipakai bersama sabun untuk mencuci piring.' }
  ];

  const CLOZE_C = [
    ['Rina ... pekerjaan rumahnya sebelum bermain.', 'mengerjakan', ['memainkan', 'menyiram', 'menonton'], 'Kata yang tepat untuk pekerjaan rumah adalah "mengerjakan".'],
    ['Petani itu ... padi di sawah.', 'menanam', ['meniup', 'menendang', 'menulis'], 'Padi ditanam di sawah, jadi kata yang tepat adalah "menanam".'],
    ['Ibu ... sayur di dapur.', 'memasak', ['membaca', 'menjahit', 'menyapu'], 'Sayur diolah dengan cara dimasak, jadi kata yang tepat adalah "memasak".'],
    ['Kakak ... sepeda ke sekolah setiap hari.', 'mengayuh', ['melipat', 'menyiram', 'menghapus'], 'Sepeda dijalankan dengan dikayuh, jadi kata yang tepat adalah "mengayuh".'],
    ['Angin ... dedaunan di halaman.', 'menerbangkan', ['memasak', 'membasuh', 'menanam'], 'Angin membuat daun beterbangan, jadi kata yang tepat adalah "menerbangkan".'],
    ['Ayu ... lagu "Indonesia Raya" dengan khidmat.', 'menyanyikan', ['memakan', 'memotong', 'melipat'], 'Lagu dinyanyikan, jadi kata yang tepat adalah "menyanyikan".'],
    ['Dokter ... pasien di rumah sakit.', 'memeriksa', ['menyiangi', 'menjual', 'menabur'], 'Dokter memeriksa kesehatan pasien di rumah sakit.'],
    ['Hari sudah terang. Ibu ... lampu teras agar hemat listrik.', 'mematikan', ['menjual', 'menanam', 'mendaki'], 'Saat hari sudah terang, lampu dimatikan agar hemat listrik.']
  ];

  const FACT_OPINION = [
    ['Indonesia memiliki lebih dari 17.000 pulau.', 'Fakta', 'Jumlah pulau di Indonesia dapat diperiksa dan dibuktikan kebenarannya, jadi ini fakta.'],
    ['Rendang adalah makanan terenak di dunia.', 'Opini', 'Kata "terenak" adalah penilaian seseorang yang belum tentu sama dengan orang lain, jadi ini opini.'],
    ['Air membeku pada suhu 0 derajat Celsius.', 'Fakta', 'Suhu membeku air dapat diuji dan dibuktikan, jadi ini fakta.'],
    ['Menurut saya, hari ini paling menyenangkan.', 'Opini', 'Kalimat itu berisi perasaan atau pendapat pribadi, jadi ini opini.'],
    ['Satu minggu terdiri dari tujuh hari.', 'Fakta', 'Jumlah hari dalam satu minggu sudah pasti dan berlaku umum, jadi ini fakta.'],
    ['Film itu sangat membosankan.', 'Opini', 'Bosannya seseorang belum tentu dirasakan orang lain, jadi ini opini.'],
    ['Setiap pagi Bu Rina berjualan di pasar.', 'Fakta', 'Kejadian itu terjadi sungguhan dan bisa dicek, jadi ini fakta.'],
    ['Seragam merah lebih bagus daripada seragam biru.', 'Opini', 'Kata "lebih bagus" adalah penilaian pribadi, jadi ini opini.'],
    ['Planet Mars dikenal sebagai planet merah.', 'Fakta', 'Warna Mars yang kemerahan adalah kenyataan yang bisa diamati, jadi ini fakta.'],
    ['Saya rasa hujan akan turun nanti sore.', 'Opini', 'Itu adalah perkiraan atau pendapat yang belum pasti terjadi, jadi ini opini.']
  ];

  function lGreeting(rng) { return pickStatic(GREET, rng, 'rows'); }

  function lObjectRiddle(rng) { return riddlePool(OBJECT_RIDDLES, rng, 'Benda apa aku?', 'Aku adalah'); }

  function lCloze(rng) { return pickStatic(CLOZE_C, rng, 'rows'); }

  function lFactOpinion(rng) {
    const row = pick(FACT_OPINION, rng);
    const labels = shuffle(['Fakta', 'Opini'], rng);
    const opts = labels.map(function (s) { return O.t(s); });
    const prompt = 'Apakah kalimat berikut termasuk fakta atau opini? "' + row[0] + '"';
    return Q({
      prompt: prompt,
      speak: prompt,
      options: opts,
      answer: labels.indexOf(row[1]),
      explain: row[2],
      layout: 'rows',
      cols: 1,
      story: true
    });
  }

  JP.registerExtra('language', 'A', function (tier, rng) { return lGreeting(rng); });
  JP.registerExtra('language', 'B', function (tier, rng) { return lObjectRiddle(rng); });
  JP.registerExtra('language', 'C', function (tier, rng) { return lCloze(rng); });
  JP.registerExtra('language', 'D', function (tier, rng) { return lFactOpinion(rng); });

  /* ================= BUKIT POLA ================= */

  const OBJ_SHAPES = [
    { e: '🚪', n: 'pintu', s: 'rectangle' },
    { e: '🛞', n: 'roda', s: 'circle' },
    { e: '🪙', n: 'koin', s: 'circle' },
    { e: '⛺', n: 'tenda', s: 'triangle' },
    { e: '📕', n: 'buku', s: 'rectangle' },
    { e: '🎲', n: 'dadu', s: 'square' },
    { e: '🪁', n: 'layang-layang', s: 'diamond' }
  ];

  function pObjectShape(rng) {
    const item = pick(OBJ_SHAPES, rng);
    const correct = SHAPES[item.s];
    const otherNames = Object.keys(SHAPES).map(function (k) { return SHAPES[k]; }).filter(function (n) { return n !== correct; });
    const wrongs = sample(otherNames, 2, rng);
    const labels = shuffle([correct].concat(wrongs), rng);
    return Q({
      prompt: 'Benda di sekitar kita: ' + item.n + ' berbentuk apa?',
      speak: cap(item.n) + ' berbentuk apa?',
      visual: '<div class="v-target-emoji" role="img" aria-label="' + esc(item.n) + '">' + item.e + '</div>',
      options: labels.map(function (s) { return O.t(s); }),
      answer: labels.indexOf(correct),
      explain: cap(item.n) + ' berbentuk ' + correct + '.'
    });
  }

  const SOLIDS = [
    ['kubus', '🎲', 'sisi', 6], ['kubus', '🎲', 'rusuk', 12], ['kubus', '🎲', 'titik sudut', 8],
    ['balok', '📦', 'sisi', 6], ['balok', '📦', 'rusuk', 12], ['balok', '📦', 'titik sudut', 8]
  ];

  function pSolid(rng) {
    const row = pick(SOLIDS, rng);
    const solid = row[0], emoji = row[1], part = row[2], ans = row[3];
    return numQ({
      rng: rng, correct: ans, near: 3, min: 3, max: 16, count: 3,
      visual: '<div class="v-target-emoji" role="img" aria-label="' + solid + '">' + emoji + '</div>',
      prompt: 'Berapa banyak ' + part + ' pada ' + solid + '?',
      speak: 'Berapa banyak ' + part + ' pada ' + solid + '?',
      explain: cap(solid) + ' memiliki ' + ans + ' ' + part + '.'
    });
  }

  function pSquare(rng) {
    const s = randInt(4, 15, rng);
    return numQ({
      rng: rng, correct: 4 * s, suffix: 'cm', step: s, near: 4, min: 4, count: 3,
      prompt: 'Sebuah persegi memiliki panjang sisi ' + s + ' cm. Berapa kelilingnya?',
      speak: 'Sebuah persegi memiliki panjang sisi ' + s + ' sentimeter. Berapa kelilingnya?',
      explain: 'Keliling persegi = 4 × sisi = 4 × ' + s + ' = ' + (4 * s) + ' cm.'
    });
  }

  function pSideFromArea(rng) {
    const s = randInt(4, 12, rng);
    return numQ({
      rng: rng, correct: s, suffix: 'cm', near: 3, min: 1, max: 16, count: 3,
      prompt: 'Luas sebuah persegi adalah ' + (s * s) + ' cm². Berapa panjang sisinya?',
      speak: 'Luas sebuah persegi adalah ' + (s * s) + ' sentimeter persegi. Berapa panjang sisinya?',
      explain: 'Sisi persegi = akar dari luas. Karena ' + s + ' × ' + s + ' = ' + (s * s) + ', panjang sisinya ' + s + ' cm.'
    });
  }

  function pDiameter(rng) {
    const r = randInt(3, 15, rng);
    return numQ({
      rng: rng, correct: 2 * r, suffix: 'cm', near: 3, min: 1, max: 40, count: 3,
      wrongVals: [r, 2 * r + 2, 2 * r - 2, 2 * r + 4],
      prompt: 'Sebuah lingkaran memiliki jari-jari ' + r + ' cm. Berapa panjang diameternya?',
      speak: 'Sebuah lingkaran memiliki jari-jari ' + r + ' sentimeter. Berapa panjang diameternya?',
      explain: 'Diameter = 2 × jari-jari = 2 × ' + r + ' = ' + (2 * r) + ' cm.'
    });
  }

  function pLimas(rng) {
    const a = randInt(5, 10, rng);
    const t = pick([6, 9, 12], rng);
    const base = a * a;
    const ans = base * t / 3;
    return numQ({
      rng: rng, correct: ans, suffix: 'cm³', step: 12, near: 8, min: 1, count: 4,
      wrongVals: [base * t, ans + base, ans - base, ans + base / 2, ans * 2],
      prompt: 'Sebuah limas memiliki alas persegi dengan luas ' + base + ' cm² dan tinggi ' + t + ' cm. Berapa volumenya?',
      speak: 'Sebuah limas memiliki alas persegi dengan luas ' + base + ' sentimeter persegi dan tinggi ' + t + ' sentimeter. Berapa volumenya?',
      explain: 'Volume limas = 1/3 × luas alas × tinggi = 1/3 × ' + base + ' × ' + t + ' = ' + ans + ' cm³.'
    });
  }

  function pPrisma(rng) {
    const base = pick([12, 15, 18, 20, 24, 30, 36], rng);
    const t = randInt(5, 12, rng);
    const ans = base * t;
    return numQ({
      rng: rng, correct: ans, suffix: 'cm³', step: 10, near: 8, min: 1, count: 4,
      wrongVals: [base * t * 3, ans + base, ans - base, ans + t, ans - t],
      prompt: 'Sebuah prisma segitiga memiliki luas alas ' + base + ' cm² dan tinggi ' + t + ' cm. Berapa volumenya?',
      speak: 'Sebuah prisma segitiga memiliki luas alas ' + base + ' sentimeter persegi dan tinggi ' + t + ' sentimeter. Berapa volumenya?',
      explain: 'Volume prisma = luas alas × tinggi = ' + base + ' × ' + t + ' = ' + ans + ' cm³.'
    });
  }

  function pGeomC(rng) {
    const r = rng();
    if (r < 0.34) return pSquare(rng);
    if (r < 0.67) return pSideFromArea(rng);
    return pDiameter(rng);
  }

  function pGeomD(rng) {
    return rng() < 0.5 ? pLimas(rng) : pPrisma(rng);
  }

  JP.registerExtra('patterns', 'A', function (tier, rng) { return pObjectShape(rng); });
  JP.registerExtra('patterns', 'B', function (tier, rng) { return pSolid(rng); });
  JP.registerExtra('patterns', 'C', function (tier, rng) { return pGeomC(rng); });
  JP.registerExtra('patterns', 'D', function (tier, rng) { return pGeomD(rng); });

  /* ================= DANAU ALAM ================= */

  const ANIMAL_RIDDLES = [
    { e: '🐘', n: 'gajah', tip: 'Aku punya belalai panjang dan telinga yang lebar.' },
    { e: '🦒', n: 'jerapah', tip: 'Leherku sangat panjang dan aku suka makan daun di pohon tinggi.' },
    { e: '🐢', n: 'kura-kura', tip: 'Aku punya tempurung keras di punggung dan berjalan lambat.' },
    { e: '🦇', n: 'kelelawar', tip: 'Aku bisa terbang dan tidur terbalik pada malam hari.' },
    { e: '🐊', n: 'buaya', tip: 'Aku hidup di air dan di darat, kulitku bersisik dan gigiku tajam.' },
    { e: '🐧', n: 'penguin', tip: 'Aku burung yang tidak bisa terbang, tetapi pandai berenang di air dingin.' },
    { e: '🦔', n: 'landak', tip: 'Tubuhku berduri dan aku menggulung saat merasa terancam.' },
    { e: '🐝', n: 'lebah', tip: 'Aku terbang dari bunga ke bunga dan membuat madu.' },
    { e: '🐫', n: 'unta', tip: 'Punggungku berpunuk dan aku bisa hidup lama di gurun.' },
    { e: '🦉', n: 'burung hantu', tip: 'Aku berburu pada malam hari dan mataku besar.' }
  ];

  const MATTER = {
    padat: ['batu', 'kayu', 'buku', 'es batu', 'meja'],
    cair: ['air minum', 'minyak goreng', 'susu', 'jus jeruk', 'kecap'],
    gas: ['udara', 'uap air', 'asap', 'gas balon', 'angin']
  };
  const MATTER_KEYS = ['padat', 'cair', 'gas'];

  function sMatter(rng) {
    const state = pick(MATTER_KEYS, rng);
    const correct = pick(MATTER[state], rng);
    const others = [];
    MATTER_KEYS.forEach(function (k) { if (k !== state) others.push.apply(others, MATTER[k]); });
    const wrongs = sample(others, 3, rng);
    const labels = shuffle([correct].concat(wrongs), rng);
    return Q({
      prompt: 'Mana yang berwujud ' + state + '?',
      speak: 'Mana benda yang berwujud ' + state + '?',
      options: labels.map(function (s) { return O.t(s); }),
      answer: labels.indexOf(correct),
      explain: cap(correct) + ' berwujud ' + state + '.'
    });
  }

  const SCI_C = [
    ['Rani menaruh pot A di dekat jendela dan pot B di dalam lemari gelap. Setelah seminggu, tanaman di pot A tumbuh lebih hijau. Mengapa demikian?', 'Pot A mendapat cahaya matahari untuk fotosintesis', ['Pot B kekurangan air', 'Pot A lebih sering dipupuk', 'Pot B tidak punya akar'], 'Tanaman di pot A mendapat cahaya matahari sehingga dapat berfotosintesis dengan baik.'],
    ['Dua gelas diisi air sama banyak. Gelas A diletakkan di bawah sinar matahari, gelas B di tempat teduh. Air di gelas mana yang lebih cepat berkurang?', 'Gelas A', ['Gelas B', 'Keduanya sama cepat', 'Tidak ada yang berkurang'], 'Air di gelas A lebih cepat menguap karena mendapat panas dari sinar matahari.'],
    ['Andi menutup gelas berisi air panas dengan piring kaca. Setelah beberapa saat muncul titik-titik air di bawah piring. Peristiwa ini disebut ...', 'mengembun', ['menguap', 'mencair', 'membeku'], 'Uap air mengenai piring yang lebih dingin, lalu berubah menjadi titik-titik air (mengembun).'],
    ['Sebuah magnet didekatkan ke paku, peniti, dan penghapus karet. Benda yang akan menempel pada magnet adalah ...', 'paku dan peniti', ['penghapus karet saja', 'paku dan penghapus karet', 'tidak ada yang menempel'], 'Paku dan peniti terbuat dari logam sehingga ditarik magnet. Penghapus karet tidak ditarik magnet.'],
    ['Kecambah di pot X diletakkan di lantai, sedangkan pot Y di depan jendela. Keduanya disiram setiap hari. Setelah 5 hari, kecambah di pot X berwarna pucat dan kurus. Penyebabnya adalah pot X ...', 'kekurangan cahaya matahari', ['kelebihan air', 'kekurangan tanah', 'terlalu banyak udara'], 'Tanpa cahaya yang cukup, tumbuhan tidak dapat berfotosintesis dengan baik sehingga pucat dan kurus.'],
    ['Potongan tembaga dan potongan plastik diletakkan di dekat lampu meja. Setelah beberapa menit, benda yang lebih cepat panas adalah ...', 'tembaga', ['plastik', 'keduanya sama cepat', 'keduanya tidak panas'], 'Tembaga adalah konduktor (penghantar panas yang baik), sedangkan plastik adalah isolator.']
  ];

  const SCI_D = [
    ['Petani A membakar jerami di sawah, sedangkan Petani B mengolah jerami menjadi kompos. Tindakan yang lebih ramah lingkungan adalah ...', 'Petani B, karena kompos menyuburkan tanah dan tidak mencemari udara', ['Petani A, karena asapnya menyuburkan tanah', 'Petani A, karena tanahnya menjadi lebih cepat kering', 'Keduanya sama-sama merusak lingkungan'], 'Mengolah jerami menjadi kompos tidak menimbulkan asap pencemar dan menyuburkan tanah.'],
    ['Sebuah rumah memasang panel surya di atap. Keuntungan utamanya adalah ...', 'menghemat listrik dengan memanfaatkan energi terbarukan', ['membuat rumah selalu dingin', 'menambah konsumsi bensin', 'membuat air hujan cepat menguap'], 'Panel surya mengubah energi cahaya matahari menjadi listrik sehingga tagihan listrik berkurang.'],
    ['Bagian dalam kulkas terasa dingin, tetapi bagian luarnya terasa hangat. Hal ini menunjukkan bahwa ...', 'kulkas memindahkan panas dari dalam ke luar dengan bantuan energi listrik', ['kulkas membutuhkan energi cahaya matahari', 'kulkas menghasilkan udara dingin dari luar', 'kulkas tidak memakai energi listrik'], 'Kulkas memindahkan kalor (panas) dari dalam ke luar, sehingga luar kulkas terasa hangat.'],
    ['Sebuah kota menebang hutan untuk dijadikan perumahan. Akibat yang paling mungkin terjadi adalah ...', 'banjir dan erosi karena air hujan tidak tertahan oleh akar pohon', ['curah hujan berhenti selamanya', 'udara menjadi lebih sejuk', 'tanah menjadi lebih subur'], 'Tanpa pohon, air hujan langsung mengalir dan mengikis tanah sehingga banjir dan erosi mudah terjadi.'],
    ['Saat berada di gunung yang tinggi, udara terasa lebih dingin walaupun posisinya lebih dekat ke matahari. Penjelasan yang tepat adalah ...', 'udara di pegunungan lebih tipis sehingga sulit menahan panas', ['matahari tidak bersinar di pegunungan', 'di pegunungan tidak ada angin', 'awan di pegunungan mengandung panas'], 'Udara yang lebih tipis menahan panas lebih sedikit, sehingga suhu di pegunungan lebih dingin.']
  ];

  JP.registerExtra('science', 'A', function (tier, rng) { return riddlePool(ANIMAL_RIDDLES, rng, 'Hewan apa aku?', 'Aku adalah'); });
  JP.registerExtra('science', 'B', function (tier, rng) { return sMatter(rng); });
  JP.registerExtra('science', 'C', function (tier, rng) { return pickStatic(SCI_C, rng, 'rows'); });
  JP.registerExtra('science', 'D', function (tier, rng) { return pickStatic(SCI_D, rng, 'rows'); });

  /* ================= GUA LOGIKA ================= */

  const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const DAY_WORDS = ['nol', 'satu', 'dua', 'tiga'];
  const NAMES = ['Andi', 'Bima', 'Citra', 'Dewi', 'Eka', 'Fajar', 'Gita', 'Hana'];

  function lDaySimple(rng) {
    const idx = randInt(0, 6, rng);
    const dir = pick([1, -1], rng);
    const target = (idx + dir + 7) % 7;
    const cand = shuffle([target, (target + 1) % 7, (target + 6) % 7], rng);
    const labels = cand.map(function (i) { return DAYS[i]; });
    const when = dir === 1 ? 'Besok' : 'Kemarin';
    return Q({
      prompt: 'Hari ini hari ' + DAYS[idx] + '. ' + when + ' hari apa?',
      speak: 'Hari ini hari ' + DAYS[idx] + '. ' + when + ' hari apa?',
      options: labels.map(function (s) { return O.t(s); }),
      answer: labels.indexOf(DAYS[target]),
      explain: (dir === 1 ? 'Sesudah ' : 'Sebelum ') + DAYS[idx] + ' adalah ' + DAYS[target] + '.'
    });
  }

  function lDayStep(rng) {
    const idx = randInt(0, 6, rng);
    const dir = pick([1, -1], rng);
    const delta = pick([2, 3], rng);
    const target = (idx + dir * delta + 70) % 7;
    const cand = shuffle([target, (target + 1) % 7, (target + 6) % 7], rng);
    const labels = cand.map(function (i) { return DAYS[i]; });
    const dirWord = dir === 1 ? 'setelah' : 'sebelum';
    const when = dir === 1 ? 'setelah' : 'sebelum';
    return Q({
      prompt: cap(DAY_WORDS[delta]) + ' hari ' + dirWord + ' ' + DAYS[idx] + ' adalah hari ...',
      speak: cap(DAY_WORDS[delta]) + ' hari ' + dirWord + ' ' + DAYS[idx] + ' adalah hari apa?',
      options: labels.map(function (s) { return O.t(s); }),
      answer: labels.indexOf(DAYS[target]),
      explain: 'Mulai dari ' + DAYS[idx] + ', dihitung ' + delta + ' hari ke ' + (dir === 1 ? 'depan' : 'belakang') + ', hasilnya hari ' + DAYS[target] + '.'
    });
  }

  function lTwoConditions(rng) {
    const all = [];
    for (let i = 1; i <= 48; i++) all.push(i);
    let par = pick(['genap', 'ganjil'], rng);
    let matches, condText;
    if (rng() < 0.5) {
      const gt = rng() < 0.5;
      const n = gt ? randInt(5, 25, rng) : randInt(14, 30, rng);
      matches = all.filter(function (v) { return (v % 2 === 0) === (par === 'genap') && (gt ? v > n : v < n); });
      condText = 'bilangan ' + par + ' dan lebih ' + (gt ? 'besar' : 'kecil') + ' dari ' + n;
    } else {
      let mul = pick([3, 5, 6], rng);
      if (mul === 6) par = 'genap';
      matches = all.filter(function (v) { return (v % 2 === 0) === (par === 'genap') && v % mul === 0; });
      condText = 'bilangan ' + par + ' dan kelipatan ' + mul;
    }
    const others = all.filter(function (v) { return matches.indexOf(v) === -1; });
    const correct = pick(matches, rng);
    const wrongs = sample(others, 3, rng);
    const labels = shuffle([correct].concat(wrongs), rng);
    return Q({
      prompt: 'Bilangan mana yang ' + condText + '?',
      speak: 'Bilangan mana yang ' + condText + '?',
      options: labels.map(function (v) { return numOpt(v); }),
      answer: labels.indexOf(correct),
      explain: 'Syaratnya ' + condText + '. Bilangan ' + correct + ' memenuhi kedua syarat tersebut.'
    });
  }

  function lRanking(rng) {
    const rel = pick([
      { cmp: 'lebih tinggi daripada', q: 'paling tinggi', ord: 'dari yang paling tinggi ke paling rendah' },
      { cmp: 'lebih berat daripada', q: 'paling berat', ord: 'dari yang paling berat ke paling ringan' },
      { cmp: 'berlari lebih cepat daripada', q: 'paling cepat', ord: 'dari yang paling cepat ke paling lambat' }
    ], rng);
    const names = sample(NAMES, 4, rng);
    const stmts = [];
    for (let i = 0; i < 3; i++) stmts.push(names[i] + ' ' + rel.cmp + ' ' + names[i + 1] + '.');
    const correct = names.join(' → ');
    const wrongs = [];
    for (let i = 0; i < 3; i++) {
      const w = names.slice();
      const t = w[i]; w[i] = w[i + 1]; w[i + 1] = t;
      wrongs.push(w.join(' → '));
    }
    const labels = shuffle([correct].concat(wrongs), rng);
    return Q({
      prompt: stmts.join(' ') + ' Urutan ' + rel.ord + ' adalah ...',
      speak: stmts.join(' ') + ' Bagaimana urutan ' + rel.ord + '?',
      options: labels.map(function (s) { return O.t(s); }),
      answer: labels.indexOf(correct),
      explain: 'Dari pernyataan tersebut, urutannya: ' + correct + '. Jadi yang ' + rel.q + ' adalah ' + names[0] + '.',
      layout: 'rows',
      cols: 1,
      story: true
    });
  }

  JP.registerExtra('logic', 'A', function (tier, rng) { return lDaySimple(rng); });
  JP.registerExtra('logic', 'B', function (tier, rng) { return lDayStep(rng); });
  JP.registerExtra('logic', 'C', function (tier, rng) { return lTwoConditions(rng); });
  JP.registerExtra('logic', 'D', function (tier, rng) { return lRanking(rng); });
})(typeof window !== 'undefined' ? window : globalThis);
