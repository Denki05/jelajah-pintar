(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, choiceQ = JP.choiceQ, staticQ = JP.staticQ, pick = JP.pick, shuffle = JP.shuffle,
    sample = JP.sample, randInt = JP.randInt, LETTER_SPEAK = JP.LETTER_SPEAK, LETTER_WORDS = JP.LETTER_WORDS;

  const LT = LETTER_WORDS;

  function letterOpt(L) { return O.t(L, LETTER_SPEAK[L]); }
  function lowerOpt(L) { return O.t(L.toLowerCase(), LETTER_SPEAK[L]); }
  function pic(e) { return '<div class="v-picture" role="img"><span class="v-picture-emoji" aria-hidden="true">' + e + '</span></div>'; }
  function pictureWord(item) {
    return '<div class="v-picture" role="img"><span class="v-picture-emoji" aria-hidden="true">' + item.e + '</span><span class="v-picture-word">' + item.word + '</span></div>';
  }
  function letterTiles(word, blankAt, upper) {
    const letters = word.split('');
    let html = '<div class="v-letters" role="img" aria-label="Kata dengan huruf yang hilang">';
    letters.forEach(function (ch, i) {
      const c = upper ? ch.toUpperCase() : ch;
      html += '<span class="letter-box' + (i === blankAt ? ' is-blank' : '') + '">' + (i === blankAt ? '_' : c) + '</span>';
    });
    return html + '</div>';
  }
  function scramble(word, rng) {
    const letters = word.split('');
    for (let i = 0; i < 25; i++) {
      shuffle(letters, rng);
      const s = letters.join('');
      if (s !== word) return s;
    }
    return word.split('').reverse().join('');
  }
  function seed(prompt, options, answer, explain, extra) {
    const s = { p: prompt, s: prompt, o: options, a: answer, ex: explain };
    if (extra) {
      if (extra.speak) s.s = extra.speak;
      if (extra.visual) s.v = extra.visual;
      if (extra.layout) s.layout = extra.layout;
      if (extra.story) s.story = true;
    }
    return s;
  }
  function optionsFromMeanings(rows, rng) {
    return rows.map(function (row) {
      const meanings = rows.map(function (r) { return r[1]; }).filter(function (m) { return m !== row[1]; });
      return [row[1]].concat(sample(meanings, 3, rng));
    });
  }
  function makeMeaningPool(rows) {
    const rng = function () { return 0.42; };
    return rows.map(function (row, idx) {
      const others = rows.filter(function (r) { return r[1] !== row[1]; }).map(function (r) { return r[1]; });
      const wrong = [others[idx % others.length], others[(idx + 3) % others.length], others[(idx + 6) % others.length]];
      return seed(row[2] || ("Arti ungkapan '" + row[0] + "' adalah ..."), [row[1]].concat(wrong), 0, row[3] || ("'" + row[0] + "' berarti " + row[1] + "."), { layout: 'rows' });
    });
  }

  /* ================= BAND A ================= */

  function findLetterA(rng) {
    const item = pick(LT, rng);
    const others = sample(LT.filter(function (x) { return x.L !== item.L; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Mana huruf ' + item.L + '?',
      speak: 'Mana huruf ' + LETTER_SPEAK[item.L] + '?',
      correct: letterOpt(item.L), wrong: others.map(function (x) { return letterOpt(x.L); }), cols: 3,
      explain: 'Ini huruf ' + item.L + '. ' + item.L + ' untuk ' + item.word + ' ' + item.e + '.'
    });
  }

  function firstSoundA(rng, optCount) {
    const item = pick(LT, rng);
    const others = sample(LT.filter(function (x) { return x.L !== item.L; }), optCount - 1, rng);
    return choiceQ({
      rng: rng,
      prompt: "Kata '" + item.word + "' diawali huruf apa?",
      speak: 'Kata ' + item.word + '. Huruf awalnya apa?',
      visual: pictureWord(item),
      correct: letterOpt(item.L), wrong: others.map(function (x) { return letterOpt(x.L); }),
      explain: "Kata '" + item.word + "' diawali huruf " + item.L + '. ' + item.L + ' untuk ' + item.word + '.'
    });
  }

  function pictureForLetter(rng) {
    const item = pick(LT, rng);
    const others = sample(LT.filter(function (x) { return x.L !== item.L; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Mana gambar yang namanya diawali huruf ' + item.L + '?',
      speak: 'Mana gambar yang namanya diawali huruf ' + LETTER_SPEAK[item.L] + '?',
      correct: O.e(item.e, item.word), wrong: others.map(function (x) { return O.e(x.e, x.word); }),
      explain: "Gambar " + item.word + " diawali huruf " + item.L + '. ' + item.L + ' untuk ' + item.word + '.'
    });
  }

  function caseMatchA(rng, toLower) {
    const item = pick(LT, rng);
    const others = sample(LT.filter(function (x) { return x.L !== item.L; }), 2, rng);
    const toOpt = function (L) { return toLower ? lowerOpt(L) : letterOpt(L); };
    return choiceQ({
      rng: rng,
      prompt: toLower ? 'Mana huruf kecil dari ' + item.L + '?' : "Mana huruf besar dari '" + item.L.toLowerCase() + "'?",
      speak: toLower ? 'Mana huruf kecil dari huruf ' + LETTER_SPEAK[item.L] + '?' : 'Mana huruf besar dari huruf ' + LETTER_SPEAK[item.L] + '?',
      correct: toOpt(item.L), wrong: others.map(function (x) { return toOpt(x.L); }), cols: 3,
      explain: 'Huruf besar ' + item.L + ' dan huruf kecil ' + item.L.toLowerCase() + ' adalah huruf yang sama.'
    });
  }

  function endingSoundA(rng, optCount) {
    const item = pick(LT, rng);
    const last = item.word[item.word.length - 1].toUpperCase();
    const others = sample(LT.filter(function (x) { return x.L !== last; }), optCount - 1, rng);
    return choiceQ({
      rng: rng,
      prompt: "Kata '" + item.word + "' diakhiri huruf apa?",
      speak: 'Kata ' + item.word + '. Huruf akhirnya apa?',
      visual: pictureWord(item),
      correct: letterOpt(last), wrong: others.map(function (x) { return letterOpt(x.L); }),
      explain: "Kata '" + item.word + "' diakhiri huruf " + last + '.'
    });
  }

  const SYLLABLES = [
    { w: 'bola', parts: 2, e: '⚽', split: 'bo-la' }, { w: 'pisang', parts: 2, e: '🍌', split: 'pi-sang' },
    { w: 'kucing', parts: 2, e: '🐱', split: 'ku-cing' }, { w: 'sepatu', parts: 3, e: '👟', split: 'se-pa-tu' },
    { w: 'sepeda', parts: 3, e: '🚲', split: 'se-pe-da' }, { w: 'mobil', parts: 2, e: '🚗', split: 'mo-bil' },
    { w: 'topi', parts: 2, e: '🧢', split: 'to-pi' }, { w: 'kelinci', parts: 3, e: '🐰', split: 'ke-lin-ci' },
    { w: 'semangka', parts: 3, e: '🍉', split: 'se-mang-ka' }, { w: 'jeruk', parts: 2, e: '🍊', split: 'je-ruk' },
    { w: 'apel', parts: 2, e: '🍎', split: 'a-pel' }, { w: 'roti', parts: 2, e: '🍞', split: 'ro-ti' },
    { w: 'bunga', parts: 2, e: '🌸', split: 'bu-nga' }, { w: 'kupu-kupu', parts: 4, e: '🦋', split: 'ku-pu-ku-pu' },
    { w: 'sekolah', parts: 3, e: '🏫', split: 'se-ko-lah' }, { w: 'gajah', parts: 2, e: '🐘', split: 'ga-jah' },
    { w: 'ikan', parts: 2, e: '🐟', split: 'i-kan' }, { w: 'buku', parts: 2, e: '📖', split: 'bu-ku' }
  ];

  function syllableCount(rng) {
    const item = pick(SYLLABLES, rng);
    const opts = item.parts === 2 ? [1, 2, 3] : (item.parts === 3 ? [2, 3, 4] : [3, 4, 5]);
    return choiceQ({
      rng: rng,
      prompt: "Berapa suku kata pada kata '" + item.w + "'?",
      speak: 'Berapa suku kata pada kata ' + item.w + '? ' + item.split + '.',
      visual: pic(item.e),
      correct: O.n(item.parts), wrong: opts.filter(function (x) { return x !== item.parts; }).map(function (x) { return O.n(x); }), cols: 3,
      explain: "Kata '" + item.w + "' dibaca " + item.split + ', yaitu ' + item.parts + ' suku kata.'
    });
  }

  function missingLetterA(rng) {
    const item = pick(LT, rng);
    const blankAt = randInt(1, item.word.length - 1, rng);
    const answer = item.word[blankAt].toUpperCase();
    const others = sample(LT.filter(function (x) { return x.L !== answer; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Huruf apa yang hilang pada kata ini?',
      speak: 'Huruf apa yang hilang? Lengkapi kata ' + item.word + '.',
      visual: pic(item.e) + letterTiles(item.word, blankAt, true),
      correct: letterOpt(answer), wrong: others.map(function (x) { return letterOpt(x.L); }), cols: 3,
      explain: "Kata '" + item.word + "'. Huruf yang hilang adalah " + answer + '.'
    });
  }

  function letterNeighbour(rng) {
    const idx = randInt(1, 24, rng);
    const L = String.fromCharCode(65 + idx);
    const after = rng() < 0.5;
    const answer = String.fromCharCode(65 + (after ? idx + 1 : idx - 1));
    const others = sample(LT.filter(function (x) { return x.L !== L && x.L !== answer; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Huruf apa yang datang ' + (after ? 'setelah' : 'sebelum') + ' huruf ' + L + '?',
      speak: 'Huruf apa yang datang ' + (after ? 'setelah' : 'sebelum') + ' huruf ' + LETTER_SPEAK[L] + '?',
      correct: letterOpt(answer), wrong: others.map(function (x) { return letterOpt(x.L); }), cols: 3,
      explain: 'Urutan alfabet: ' + String.fromCharCode(65 + idx - 1) + ', ' + L + ', ' + String.fromCharCode(65 + idx + 1) + '. Jadi jawabannya ' + answer + '.'
    });
  }

  function countLettersA(rng) {
    const words = LT.filter(function (x) { return x.word.length >= 4 && x.word.length <= 6; });
    const item = pick(words, rng);
    const n = item.word.length;
    const all = [3, 4, 5, 6].filter(function (x) { return x !== n; });
    return choiceQ({
      rng: rng,
      prompt: "Berapa banyak huruf pada kata '" + item.word + "'?",
      speak: 'Berapa banyak huruf pada kata ' + item.word + '?',
      visual: pic(item.e),
      correct: O.n(n), wrong: sample(all, 2, rng).map(function (x) { return O.n(x); }), cols: 3,
      explain: "Kata '" + item.word + "' terdiri dari " + n + ' huruf: ' + item.word.toUpperCase().split('').join(', ') + '.'
    });
  }

  function genA(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.34) return findLetterA(rng);
      if (r < 0.67) return firstSoundA(rng, 3);
      return pictureForLetter(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.22) return caseMatchA(rng, true);
      if (r < 0.4) return caseMatchA(rng, false);
      if (r < 0.62) return syllableCount(rng);
      if (r < 0.82) return endingSoundA(rng, 3);
      return firstSoundA(rng, 4);
    }
    const r = rng();
    if (r < 0.4) return missingLetterA(rng);
    if (r < 0.68) return letterNeighbour(rng);
    if (r < 0.86) return endingSoundA(rng, 4);
    return countLettersA(rng);
  }

  /* ================= BAND B ================= */

  const WORDS_PIC = [
    { w: 'kucing', e: '🐱' }, { w: 'pisang', e: '🍌' }, { w: 'sepatu', e: '👟' }, { w: 'sekolah', e: '🏫' },
    { w: 'bunga', e: '🌸' }, { w: 'gajah', e: '🐘' }, { w: 'buku', e: '📖' }, { w: 'apel', e: '🍎' },
    { w: 'topi', e: '🧢' }, { w: 'sapi', e: '🐮' }, { w: 'mobil', e: '🚗' }, { w: 'ikan', e: '🐟' },
    { w: 'bola', e: '⚽' }, { w: 'roti', e: '🍞' }, { w: 'pintu', e: '🚪' }, { w: 'kelinci', e: '🐰' },
    { w: 'jeruk', e: '🍊' }, { w: 'semangka', e: '🍉' }, { w: 'kupu-kupu', e: '🦋' }, { w: 'payung', e: '☂️' }
  ];

  function missingLetterLower(rng, optCount) {
    const item = pick(WORDS_PIC.filter(function (x) { return x.w.indexOf('-') === -1; }), rng);
    const blankAt = randInt(0, item.w.length - 1, rng);
    const answer = item.w[blankAt];
    const pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(function (c) { return c !== answer; });
    const wrongs = sample(pool, optCount - 1, rng).map(function (c) { return O.t(c, LETTER_SPEAK[c.toUpperCase()]); });
    return choiceQ({
      rng: rng,
      prompt: "Huruf apa yang hilang pada kata '" + item.w + "'?",
      speak: 'Huruf apa yang hilang pada kata ' + item.w + '?',
      visual: pic(item.e) + letterTiles(item.w, blankAt, false),
      correct: O.t(answer, LETTER_SPEAK[answer.toUpperCase()]), wrong: wrongs,
      explain: "Kata yang benar adalah '" + item.w + "'. Huruf yang hilang: " + answer + '.'
    });
  }

  function wordScramble(rng) {
    const item = pick(WORDS_PIC.filter(function (x) { return x.w.indexOf('-') === -1 && x.w.length <= 6; }), rng);
    const correct = item.w.toUpperCase();
    const wrongs = [];
    let guard = 0;
    while (wrongs.length < 2 && guard++ < 50) {
      const s = scramble(item.w, rng).toUpperCase();
      if (s !== correct && wrongs.indexOf(s) === -1) wrongs.push(s);
    }
    return choiceQ({
      rng: rng,
      prompt: 'Urutan huruf yang benar untuk gambar ini adalah ...',
      speak: 'Pilih susunan huruf yang benar untuk gambar ini.',
      visual: pic(item.e),
      correct: O.t(correct), wrong: wrongs.map(function (s) { return O.t(s); }), layout: 'grid',
      explain: "Susunan huruf yang benar adalah '" + item.w.toUpperCase() + "'."
    });
  }

  const ANTONYM_PAIRS = [
    ['besar', 'kecil'], ['panas', 'dingin'], ['cepat', 'lambat'], ['tinggi', 'rendah'], ['terang', 'gelap'],
    ['senang', 'sedih'], ['awal', 'akhir'], ['banyak', 'sedikit'], ['bersih', 'kotor'], ['keras', 'lunak'],
    ['jauh', 'dekat'], ['ringan', 'berat'], ['rajin', 'malas'], ['berani', 'takut'], ['muda', 'tua'],
    ['tebal', 'tipis'], ['lebar', 'sempit'], ['depan', 'belakang']
  ];
  const SYNONYM_PAIRS = [['senang', 'gembira'], ['pintar', 'cerdas'], ['rajin', 'tekun'], ['indah', 'elok'], ['bohong', 'dusta'], ['tugas', 'kewajiban'], ['contoh', 'teladan']];

  function pairQuestion(pairs, rng, mode) {
    const pair = pick(pairs, rng);
    const allWords = [];
    pairs.forEach(function (p) { allWords.push(p[0], p[1]); });
    const correct = pair[1];
    const wrongPool = allWords.filter(function (w) { return w !== pair[0] && w !== correct; });
    const wrongs = sample(wrongPool, 3, rng);
    return choiceQ({
      rng: rng,
      prompt: (mode === 'antonim' ? 'Lawan kata' : 'Kata yang artinya sama dengan') + " '" + pair[0] + "' adalah ...",
      speak: (mode === 'antonim' ? 'Apa lawan kata dari ' : 'Apa kata yang artinya sama dengan ') + pair[0] + '?',
      correct: O.t(correct), wrong: wrongs.map(function (w) { return O.t(w); }),
      explain: "'" + pair[0] + "' dan '" + correct + "' adalah " + (mode === 'antonim' ? 'lawan kata' : 'kata yang artinya sama') + '.'
    });
  }

  const EN_VOCAB_B = [
    ['kucing', 'cat'], ['anjing', 'dog'], ['burung', 'bird'], ['ikan', 'fish'], ['apel', 'apple'], ['buku', 'book'],
    ['merah', 'red'], ['biru', 'blue'], ['kuning', 'yellow'], ['hijau', 'green'], ['satu', 'one'], ['dua', 'two'],
    ['tiga', 'three'], ['air', 'water'], ['matahari', 'sun'], ['bulan', 'moon'], ['rumah', 'house'], ['sekolah', 'school'],
    ['ibu', 'mother'], ['ayah', 'father'], ['besar', 'big'], ['kecil', 'small'], ['panas', 'hot'], ['dingin', 'cold'],
    ['pintu', 'door'], ['jendela', 'window'], ['meja', 'table'], ['kursi', 'chair'], ['guru', 'teacher'], ['teman', 'friend'],
    ['pagi', 'morning'], ['malam', 'night'], ['bunga', 'flower'], ['pohon', 'tree'], ['hujan', 'rain']
  ];

  function englishVocab(pairs, rng, reverse) {
    const pair = pick(pairs, rng);
    const all = pairs.map(function (p) { return p[1]; });
    const wrongs = sample(all.filter(function (x) { return x !== pair[1]; }), 3, rng);
    return choiceQ({
      rng: rng,
      prompt: reverse ? "Bahasa Indonesia dari '" + pair[1] + "' adalah ..." : "Bahasa Inggris dari '" + pair[0] + "' adalah ...",
      speak: reverse ? 'Apa bahasa Indonesia dari kata ' + pair[1] + '?' : 'Apa bahasa Inggris dari ' + pair[0] + '?',
      correct: O.t(reverse ? pair[0] : pair[1]), wrong: reverse ? sample(pairs.filter(function (p) { return p[1] !== pair[1]; }), 3, rng).map(function (p) { return O.t(p[0]); }) : wrongs.map(function (w) { return O.t(w); }),
      explain: "'" + pair[0] + "' dalam bahasa Inggris adalah '" + pair[1] + "'."
    });
  }

  const PLURALS = [
    { s: 'book', p: 'books', r: 'Ditambah -s.' }, { s: 'cat', p: 'cats', r: 'Ditambah -s.' }, { s: 'apple', p: 'apples', r: 'Ditambah -s.' },
    { s: 'pen', p: 'pens', r: 'Ditambah -s.' }, { s: 'bag', p: 'bags', r: 'Ditambah -s.' }, { s: 'toy', p: 'toys', r: 'Ditambah -s.' },
    { s: 'box', p: 'boxes', r: 'Berakhiran -x, ditambah -es.' }, { s: 'bus', p: 'buses', r: 'Berakhiran -s, ditambah -es.' },
    { s: 'class', p: 'classes', r: 'Berakhiran -s, ditambah -es.' }, { s: 'dish', p: 'dishes', r: 'Berakhiran -sh, ditambah -es.' },
    { s: 'baby', p: 'babies', r: 'Berakhiran konsonan + y, y diubah menjadi -ies.' }, { s: 'city', p: 'cities', r: 'Berakhiran konsonan + y, y diubah menjadi -ies.' }
  ];

  function englishPlural(rng) {
    const it = pick(PLURALS, rng);
    const stem = it.p.slice(0, -1);
    const raw = [it.s + 's', it.s + 'es', it.p.slice(0, -2) + 'ys', it.s + 'ies', it.p.slice(0, -1) + 's'];
    const wrongs = [];
    raw.forEach(function (w) { if (w !== it.p && wrongs.length < 3 && wrongs.indexOf(w) === -1) wrongs.push(w); });
    return choiceQ({
      rng: rng, prompt: "Bentuk jamak dari '" + it.s + "' adalah ...", speak: 'Apa bentuk jamak dari kata ' + it.s + '?',
      correct: O.t(it.p), wrong: wrongs.map(function (w) { return O.t(w); }),
      explain: "Bentuk jamak dari '" + it.s + "' adalah '" + it.p + "'. " + it.r
    });
  }

  const SENTENCE_SEEDS = [
    { w: ['aku', 'suka', 'makan', 'apel'], a: 'Aku suka makan apel.', d: ['Apel makan suka aku.', 'Suka aku apel makan.', 'Makan apel aku suka.'] },
    { w: ['ibu', 'memasak', 'nasi', 'goreng'], a: 'Ibu memasak nasi goreng.', d: ['Memasak ibu nasi goreng.', 'Nasi goreng ibu memasak.', 'Ibu nasi goreng memasak.'] },
    { w: ['adik', 'sedang', 'tidur', 'siang'], a: 'Adik sedang tidur siang.', d: ['Sedang adik tidur siang.', 'Tidur siang adik sedang.', 'Adik tidur sedang siang.'] },
    { w: ['ayah', 'membaca', 'koran', 'di', 'teras'], a: 'Ayah membaca koran di teras.', d: ['Membaca ayah koran di teras.', 'Ayah koran membaca di teras.', 'Ayah membaca di koran teras.'] },
    { w: ['mereka', 'sedang', 'belajar', 'matematika'], a: 'Mereka sedang belajar matematika.', d: ['Sedang mereka belajar matematika.', 'Belajar matematika mereka sedang.', 'Mereka belajar sedang matematika.'] },
    { w: ['kakak', 'menyiram', 'bunga', 'di', 'halaman'], a: 'Kakak menyiram bunga di halaman.', d: ['Menyiram kakak bunga di halaman.', 'Kakak bunga menyiram di halaman.', 'Kakak menyiram di bunga halaman.'] },
    { w: ['kami', 'membeli', 'buah', 'di', 'pasar'], a: 'Kami membeli buah di pasar.', d: ['Membeli kami buah di pasar.', 'Kami buah membeli di pasar.', 'Kami membeli di buah pasar.'] },
    { w: ['paman', 'memperbaiki', 'sepeda', 'di', 'garasi'], a: 'Paman memperbaiki sepeda di garasi.', d: ['Memperbaiki paman sepeda di garasi.', 'Paman sepeda memperbaiki di garasi.', 'Paman memperbaiki di sepeda garasi.'] },
    { w: ['guru', 'menjelaskan', 'pelajaran', 'dengan', 'sabar'], a: 'Guru menjelaskan pelajaran dengan sabar.', d: ['Menjelaskan guru pelajaran dengan sabar.', 'Guru pelajaran menjelaskan dengan sabar.', 'Guru menjelaskan dengan pelajaran sabar.'] },
    { w: ['siti', 'menanam', 'bunga', 'di', 'pot'], a: 'Siti menanam bunga di pot.', d: ['Menanam Siti bunga di pot.', 'Siti bunga menanam di pot.', 'Siti menanam di bunga pot.'] }
  ];

  function sentenceOrder(rng) {
    const s = pick(SENTENCE_SEEDS, rng);
    const opts = [s.a].concat(s.d);
    const chips = s.w.map(function (w) { return '<span class="word-chip">' + w + '</span>'; }).join('');
    return choiceQ({
      rng: rng, prompt: 'Susun kata-kata ini menjadi kalimat yang benar.', speak: 'Susun kata-kata ini menjadi kalimat yang benar.',
      visual: '<div class="v-words">' + chips + '</div>',
      correct: O.t(s.a), wrong: s.d.map(function (d) { return O.t(d); }), layout: 'rows',
      explain: 'Kalimat yang benar: "' + s.a + '" Diawali huruf kapital dan diakhiri tanda titik.'
    });
  }

  const PUNCT_SEEDS = [
    { a: 'Nama saya Budi.', d: ['nama saya budi.', 'Nama saya budi.', 'Nama Saya Budi.'] },
    { a: 'Hari ini cuaca cerah.', d: ['hari ini cuaca cerah.', 'Hari ini cuaca cerah', 'Hari Ini cuaca cerah.'] },
    { a: 'Apakah kamu suka apel?', d: ['apakah kamu suka apel?', 'Apakah kamu suka apel.', 'Apakah Kamu suka apel?'] },
    { a: 'Ibu membeli sayur di pasar.', d: ['ibu membeli sayur di pasar.', 'Ibu membeli sayur di pasar', 'Ibu Membeli sayur di pasar.'] },
    { a: 'Siapa nama gurumu?', d: ['siapa nama gurumu?', 'Siapa nama gurumu.', 'Siapa Nama gurumu?'] },
    { a: 'Adik bermain di halaman.', d: ['adik bermain di halaman.', 'Adik bermain di halaman', 'Adik Bermain di halaman.'] },
    { a: 'Ayah pergi ke kantor pagi ini.', d: ['ayah pergi ke kantor pagi ini.', 'Ayah pergi ke kantor pagi ini', 'Ayah Pergi ke kantor pagi ini.'] },
    { a: 'Di mana rumahmu?', d: ['di mana rumahmu?', 'Di mana rumahmu.', 'Di Mana rumahmu?'] }
  ];

  function punctuationQ(rng) {
    const s = pick(PUNCT_SEEDS, rng);
    return choiceQ({
      rng: rng, prompt: 'Penulisan kalimat yang benar adalah ...', speak: 'Manakah penulisan kalimat yang benar?',
      correct: O.t(s.a), wrong: s.d.map(function (d) { return O.t(d); }), layout: 'rows',
      explain: 'Penulisan yang benar: "' + s.a + '" Kalimat diawali huruf kapital dan diakhiri tanda titik atau tanda tanya.'
    });
  }

  const BAKU_B = [['apotek', 'apotik'], ['izin', 'ijin'], ['praktik', 'praktek'], ['objek', 'obyek'], ['jadwal', 'jadual'], ['aktivitas', 'aktifitas'], ['nasihat', 'nasehat'], ['risiko', 'resiko'], ['kualitas', 'kwalitas'], ['teknologi', 'tehnologi']];

  function bakuQuestion(pairs, rng, optionCount) {
    const idx = randInt(0, pairs.length - 1, rng);
    const target = pairs[idx];
    const others = sample(pairs.filter(function (p, i) { return i !== idx; }), 2, rng);
    const wrong = [target[1], others[0][1], others[1][1]];
    const shown = optionCount >= 4 ? 3 : 1;
    return choiceQ({
      rng: rng, prompt: 'Penulisan kata yang baku adalah ...', speak: 'Manakah penulisan kata yang baku?',
      correct: O.t(target[0]), wrong: wrong.slice(0, shown).map(function (w) { return O.t(w); }), cols: 2,
      explain: "Penulisan baku menurut KBBI adalah '" + target[0] + "', bukan '" + target[1] + "'."
    });
  }

  const COMP_B = [
    ['Siti membawa payung karena langit mendung. Ia berjalan kaki ke sekolah. Apa yang dibawa Siti?', ['Payung', 'Topi', 'Tas', 'Buku'], 0],
    ['Budi memelihara tiga ekor kelinci di belakang rumah. Setiap sore ia memberi mereka wortel. Hewan apa yang dipelihara Budi?', ['Kelinci', 'Kucing', 'Ayam', 'Ikan'], 0],
    ['Setiap Minggu pagi, Rina membantu ibu menyiram bunga di halaman. Bunga kesukaannya adalah mawar. Bunga apa yang disukai Rina?', ['Mawar', 'Melati', 'Anggrek', 'Matahari'], 0],
    ['Ayah membeli lima buah jeruk. Dua buah diberikan kepada tetangga. Berapa buah jeruk yang tersisa?', ['3', '2', '4', '5'], 0],
    ['Hari ini hujan turun sejak pagi. Doni tidak bisa bermain bola di lapangan. Ia bermain balok di dalam rumah. Apa yang dilakukan Doni?', ['Bermain balok', 'Bermain bola', 'Membaca buku', 'Menyiram bunga'], 0],
    ['Kucingku bernama Milo. Bulunya putih dan matanya biru. Milo suka tidur di dekat jendela. Di mana Milo suka tidur?', ['Dekat jendela', 'Di dapur', 'Di halaman', 'Di atas pohon'], 0],
    ['Paman pergi ke pasar naik sepeda. Ia membeli ikan dan sayur untuk dimasak. Apa yang dibeli Paman?', ['Ikan dan sayur', 'Buah dan roti', 'Ikan dan telur', 'Sayur dan beras'], 0],
    ['Lina rajin menggosok gigi pagi dan malam. Giginya bersih dan sehat. Kapan Lina menggosok gigi?', ['Pagi dan malam', 'Siang saja', 'Setiap sore', 'Sebelum makan'], 0],
    ['Setiap sore Beni menyiram tanaman di pot depan rumah. Ia memakai air bekas cucian beras. Tanaman Beni tumbuh subur. Apa yang digunakan Beni untuk menyiram tanaman?', ['Air bekas cucian beras', 'Air minum kemasan', 'Air sabun', 'Air panas'], 0],
    ['Keluarga Dina berlibur ke pantai pada hari Minggu. Mereka membawa bekal dan tikar. Dina senang bermain pasir bersama adiknya. Kapan keluarga Dina berlibur?', ['Hari Minggu', 'Hari Sabtu', 'Setiap sore', 'Saat sekolah'], 0]
  ];

  function genB(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.26) return missingLetterLower(rng, 3);
      if (r < 0.5) return wordScramble(rng);
      if (r < 0.76) return pairQuestion(ANTONYM_PAIRS, rng, 'antonim');
      return pairQuestion(SYNONYM_PAIRS, rng, 'sinonim');
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.3) return englishVocab(EN_VOCAB_B, rng, false);
      if (r < 0.46) return englishPlural(rng);
      if (r < 0.62) return sentenceOrder(rng);
      if (r < 0.76) return punctuationQ(rng);
      if (r < 0.9) return missingLetterLower(rng, 4);
      return pairQuestion(SYNONYM_PAIRS, rng, 'sinonim');
    }
    const r = rng();
    if (r < 0.4) {
      const arr = pick(COMP_B, rng);
      return staticQ(seed(arr[0], arr[1], arr[2], 'Jawabannya terdapat pada teks bacaan: ' + arr[1][0] + '.', { story: true, layout: 'rows' }), rng);
    }
    if (r < 0.6) return bakuQuestion(BAKU_B, rng, 4);
    if (r < 0.82) return englishPlural(rng);
    return englishVocab(EN_VOCAB_B, rng, true);
  }

  /* ================= BAND C ================= */

  const AFFIX = [
    { b: 'baca', af: 'me-', a: 'membaca', w: ['mebaca', 'menbaca', 'mengbaca'], ex: 'me- + baca = membaca (huruf awal b luluh).' },
    { b: 'tulis', af: 'me-', a: 'menulis', w: ['metulis', 'mentulis', 'mengtulis'], ex: 'me- + tulis = menulis (huruf awal t luluh).' },
    { b: 'ambil', af: 'me-', a: 'mengambil', w: ['meambil', 'menambil', 'mengambilkan'], ex: 'me- + ambil = mengambil.' },
    { b: 'main', af: 'ber-', a: 'bermain', w: ['bermainan', 'bemain', 'menmain'], ex: 'ber- + main = bermain.' },
    { b: 'ajar', af: 'bel-', a: 'belajar', w: ['berajar', 'mengajar', 'pelajar'], ex: 'ber- + ajar = belajar (r luluh).' },
    { b: 'baca', af: 'di-', a: 'dibaca', w: ['dibacakan', 'membaca', 'terbaca'], ex: 'di- + baca = dibaca.' },
    { b: 'tidur', af: 'ter-', a: 'tertidur', w: ['menidur', 'bertidur', 'tertiduran'], ex: 'ter- + tidur = tertidur.' },
    { b: 'makan', af: '-an', a: 'makanan', w: ['memakan', 'dimakan', 'termakan'], ex: 'makan + -an = makanan.' },
    { b: 'tulis', af: '-an', a: 'tulisan', w: ['menulis', 'tertulis', 'ditulis'], ex: 'tulis + -an = tulisan.' },
    { b: 'main', af: '-an', a: 'mainan', w: ['bermain', 'memainkan', 'termain'], ex: 'main + -an = mainan.' },
    { b: 'bersih', af: 'pe-...-an', a: 'pembersihan', w: ['kebersihan', 'bersih-bersih', 'pembersih'], ex: 'pe- + bersih + -an = pembersihan.' }
  ];

  function affixQ(rng) {
    const it = pick(AFFIX, rng);
    return choiceQ({
      rng: rng, prompt: "Kata '" + it.b + "' jika diberi imbuhan '" + it.af + "' menjadi ...", speak: 'Kata ' + it.b + ' jika diberi imbuhan ' + it.af.replace(/\./g, ' ') + ' menjadi apa?',
      correct: O.t(it.a), wrong: it.w.map(function (w) { return O.t(w); }),
      explain: it.ex
    });
  }

  const EN_VOCAB_C = [
    ['perpustakaan', 'library'], ['dapur', 'kitchen'], ['kamar tidur', 'bedroom'], ['dokter', 'doctor'], ['petani', 'farmer'],
    ['sungai', 'river'], ['gunung', 'mountain'], ['pantai', 'beach'], ['awan', 'cloud'], ['angin', 'wind'], ['bintang', 'star'],
    ['kupu-kupu', 'butterfly'], ['semut', 'ant'], ['lebah', 'bee'], ['sehat', 'healthy'], ['lelah', 'tired'], ['berani', 'brave'],
    ['jujur', 'honest'], ['ramah', 'friendly'], ['malas', 'lazy'], ['mahal', 'expensive'], ['murah', 'cheap'], ['menang', 'win'],
    ['kalah', 'lose'], ['membaca', 'read'], ['menulis', 'write']
  ];

  const BAKU_C = [
    ['analisis', 'analisa'], ['diagnosis', 'diagnosa'], ['sintesis', 'sintesa'], ['hipotesis', 'hipotesa'], ['teknik', 'tehnik'],
    ['sistem', 'sistim'], ['kreatif', 'kreatip'], ['produktif', 'productip'], ['aktif', 'aktip'], ['jadwal', 'jadual'],
    ['praktik', 'praktek'], ['apotek', 'apotik'], ['izin', 'ijin'], ['risiko', 'resiko'], ['nasihat', 'nasehat'], ['kualitas', 'kwalitas']
  ];

  const SYN_C = [['cerdik', 'pandai'], ['hemat', 'irit'], ['gigih', 'tekun'], ['licik', 'curang'], ['indah', 'elok'], ['gembira', 'senang'], ['mulia', 'luhur'], ['cermat', 'teliti'], ['pesat', 'cepat'], ['kukuh', 'kokoh']];
  const ANT_C = [['hemat', 'boros'], ['cerdik', 'bodoh'], ['gigih', 'malas'], ['mulia', 'hina'], ['pesat', 'lambat'], ['kukuh', 'rapuh'], ['cermat', 'ceroboh'], ['berani', 'takut'], ['jujur', 'bohong'], ['ramah', 'kasar']];

  function synAntC(pairs, rng, mode) {
    const pair = pick(pairs, rng);
    const all = [];
    pairs.forEach(function (p) { all.push(p[0], p[1]); });
    const wrongs = sample(all.filter(function (w) { return w !== pair[0] && w !== pair[1]; }), 3, rng);
    return choiceQ({
      rng: rng,
      prompt: (mode === 'sinonim' ? "Kata lain dari '" : "Lawan kata '") + pair[0] + "' adalah ...",
      speak: mode === 'sinonim' ? 'Apa kata lain dari ' + pair[0] + '?' : 'Apa lawan kata dari ' + pair[0] + '?',
      correct: O.t(pair[1]), wrong: wrongs.map(function (w) { return O.t(w); }),
      explain: "'" + pair[0] + "' dan '" + pair[1] + "' adalah " + (mode === 'sinonim' ? 'sinonim (kata yang artinya mirip)' : 'antonim (lawan kata)') + '.'
    });
  }

  const COMP_C = [
    ['Rani selalu membawa botol minum sendiri ke sekolah. Ia juga membawa bekal dari rumah. Menurutnya, itu lebih sehat dan tidak boros. Apa yang dapat kita simpulkan tentang Rani?', ['Rani berusaha hidup hemat dan sehat.', 'Rani tidak punya uang jajan.', 'Rani tidak suka makanan kantin.', 'Rani sering lupa membawa tas.'], 0],
    ['Sungai di desa Adi dulu keruh karena sampah plastik. Warga kemudian bergotong royong membersihkannya dan memasang tempat sampah di pinggir sungai. Setahun kemudian, ikan-ikan kembali terlihat di sungai. Apa penyebab sungai menjadi bersih?', ['Warga bergotong royong membersihkan sungai.', 'Ikan-ikan memakan sampah plastik.', 'Hujan menghanyutkan semua sampah.', 'Tempat sampah dibuang ke sungai.'], 0],
    ['Pagi itu langit sangat cerah. Namun, menjelang siang awan gelap menggantung. Angin bertiup kencang dan tetes air mulai jatuh. Apa yang akan terjadi?', ['Hujan akan turun.', 'Cuaca akan semakin panas.', 'Malam akan segera tiba.', 'Matahari akan terbit.'], 0],
    ['Setiap pagi Pak Tono berangkat ke sawah sebelum matahari terbit. Ia membawa cangkul dan bekal. Ia pulang saat matahari mulai terbenam. Apa pekerjaan Pak Tono?', ['Petani', 'Nelayan', 'Guru', 'Dokter'], 0],
    ['Lampu di kamar Doni mati. Ia mencari senter di laci, lalu menyalakannya. Ia tidak jadi mengambil buku di rak karena sedang mengantuk. Apa yang dilakukan Doni setelah lampu mati?', ['Mencari senter dan menyalakannya.', 'Langsung tidur.', 'Membaca buku di rak.', 'Memanggil tukang listrik.'], 0],
    ['Sampah plastik di sekolah berserakan setelah kegiatan lomba. Beberapa siswa lalu membuat tempat sampah dari botol bekas dan menempelkan tulisan "Sampah Plastik". Mereka juga mengingatkan teman-temannya untuk membuang sampah pada tempatnya. Apa tujuan siswa membuat tempat sampah tersebut?', ['Agar sampah plastik tidak berserakan.', 'Agar sekolah terlihat sepi.', 'Untuk menjual botol bekas.', 'Untuk mengganti kegiatan lomba.'], 0],
    ['Nenek menanam jahe di pekarangan belakang. Setiap dua hari sekali ia menyiraminya. Saat panen, jahe dibagikan kepada tetangga. Sikap Nenek dapat dicontoh karena ...', ['suka berbagi kepada orang lain.', 'tidak mau merawat tanaman.', 'ingin dipuji tetangga.', 'malas bekerja di kebun.'], 0],
    ['Pagi itu Alya hampir terlambat ke sekolah. Ia lupa menyiapkan tas sejak malam. Sejak kejadian itu, Alya selalu menyiapkan buku dan seragam sebelum tidur. Pelajaran yang dapat diambil adalah ...', ['bersiap lebih awal mencegah keterlambatan.', 'terlambat tidak perlu dityesali.', 'sekolah sebaiknya dimulai lebih siang.', 'tas cukup disiapkan di sekolah.'], 0]
  ];

  function compQ(pool, rng) {
    const arr = pick(pool, rng);
    return staticQ(seed(arr[0], arr[1], arr[2], 'Jawabannya terdapat pada bacaan: "' + arr[1][0] + '"', { story: true, layout: 'rows' }), rng);
  }

  const GRAMMAR_C = [
    ['Kalimat berikut yang merupakan kalimat perintah adalah ...', ['Tolong tutup pintu itu!', 'Pintu itu sudah ditutup.', 'Siapa yang menutup pintu?', 'Pintu itu sangat besar.'], 0, 'Kalimat perintah berisi permintaan atau ajakan melakukan sesuatu dan sering diakhiri tanda seru.'],
    ["Kata 'cantik' dalam kalimat 'Bunga itu cantik sekali' termasuk kata ...", ['sifat', 'kerja', 'benda', 'bilangan'], 0, 'Kata sifat menerangkan keadaan atau sifat benda, misalnya cantik, besar, dan harum.'],
    ["Kalimat 'Adik membaca buku di kamar' memiliki pola ...", ['S–P–O–K', 'S–P–K–O', 'P–S–O–K', 'S–O–P–K'], 0, 'Adik (subjek), membaca (predikat), buku (objek), di kamar (keterangan tempat).'],
    ['Hubungan sebab-akibat ditunjukkan oleh kalimat ...', ['Karena hujan deras, jalanan menjadi banjir.', 'Dina belajar sambil mendengarkan musik.', 'Jika kamu rajin, kamu akan berhasil.', 'Adik bermain di halaman.'], 0, 'Kata "karena" menandai sebab, sedangkan akibatnya adalah jalanan menjadi banjir.'],
    ['Kalimat majemuk setara ditunjukkan oleh ...', ['Ayah membaca koran, sedangkan Ibu memasak.', 'Ayah membaca koran di teras rumah yang luas.', 'Karena lelah, ia beristirahat.', 'Ia berangkat setelah sarapan.'], 0, 'Kalimat majemuk setara menggabungkan dua klausa yang kedudukannya setara, misalnya dengan kata "sedangkan".'],
    ["Kata 'di' pada 'di sekolah' ditulis terpisah karena ...", ['merupakan kata depan yang menunjukkan tempat', 'merupakan awalan', 'menunjukkan kepunyaan', 'merupakan kata sambung'], 0, 'Sebagai kata depan yang menunjukkan tempat, "di" ditulis terpisah dari kata yang mengikutinya.'],
    ["Kata 'menyapu' berasal dari kata dasar ...", ['sapu', 'nyapu', 'penyapu', 'sapu-sapu'], 0, 'me- + sapu = menyapu. Huruf s luluh menjadi ny.'],
    ["Kalimat yang menggunakan kata depan 'dengan' untuk menyatakan alat adalah ...", ['Ibu memotong sayur dengan pisau.', 'Ayah pergi dengan senang hati.', 'Ia datang dengan temannya.', 'Tolong kerjakan dengan teliti.'], 0, 'Pada kalimat pertama, "dengan pisau" menunjukkan alat yang digunakan.']
  ];

  const EN_GRAMMAR_C = [
    ['She ___ a student.', ['is', 'am', 'are', 'be'], 0, 'Subjek "she" menggunakan to be "is".'],
    ['They ___ playing football now.', ['are', 'is', 'am', 'was'], 0, 'Subjek "they" menggunakan to be "are".'],
    ['I ___ a book every day.', ['read', 'reads', 'reading', 'is read'], 0, 'Subjek "I" tidak memakai -s pada kata kerja simple present.'],
    ["The plural of 'child' is ...", ['children', 'childs', 'childes', 'childrens'], 0, 'Bentuk jamak tidak beraturan dari "child" adalah "children".'],
    ["The opposite of 'expensive' is ...", ['cheap', 'rich', 'costly', 'high'], 0, '"Expensive" berarti mahal, lawannya "cheap" (murah).'],
    ['My mother ___ in the kitchen now.', ['is cooking', 'cook', 'cooks', 'are cooking'], 0, 'Subjek tunggal "my mother" memakai "is" + kata kerja -ing untuk kegiatan yang sedang berlangsung.'],
    ['There ___ two books on the table.', ['are', 'is', 'am', 'was'], 0, 'Karena benda lebih dari satu (two books), gunakan "are".'],
    ['I have ___ apple.', ['an', 'a', 'are', 'do'], 0, 'Kata "apple" diawali bunyi vokal, sehingga memakai "an".']
  ];

  const IDIOMS_C = [
    ['buah tangan', 'oleh-oleh'], ['kutu buku', 'orang yang suka membaca'], ['bintang lapangan', 'pemain terbaik'], ['tangan kanan', 'orang kepercayaan'],
    ['kepala dingin', 'tenang saat menghadapi masalah'], ['besar kepala', 'sombong'], ['panjang tangan', 'suka mencuri']
  ];
  const IDIOM_SEEDS_C = IDIOMS_C.map(function (row, i) {
    const meanings = IDIOMS_C.map(function (r) { return r[1]; });
    const wrongs = [1, 2, 4].map(function (off) { return meanings[(i + off) % meanings.length]; });
    return seed("Ungkapan '" + row[0] + "' berarti ...", [row[1]].concat(wrongs), 0, "Ungkapan '" + row[0] + "' berarti " + row[1] + ".", { layout: 'rows' });
  });

  const COMP_C3 = [
    ['Beberapa siswa berpendapat bahwa membawa botol minum sendiri ke sekolah lebih baik daripada membeli minuman kemasan setiap hari. Selain lebih hemat, kebiasaan itu mengurangi sampah plastik. Namun, mereka tetap harus memastikan botolnya dicuci bersih. Pendapat tersebut didukung oleh alasan ...', ['hemat dan mengurangi sampah plastik', 'minuman kemasan lebih sehat', 'botol tidak perlu dicuci', 'harga botol lebih mahal'], 0, 'Teks menyebutkan alasan "lebih hemat" dan "mengurangi sampah plastik".'],
    ['Pemerintah kota menambah jalur sepeda di beberapa jalan utama. Warga yang biasanya naik mobil beralih ke sepeda untuk jarak dekat. Akibatnya, kemacetan pada jam sibuk berkurang dan udara menjadi lebih segar. Simpulan yang tepat dari teks tersebut adalah ...', ['Jalur sepeda membantu mengurangi kemacetan dan polusi.', 'Semua warga berhenti memakai mobil.', 'Jalur sepeda membuat jalan lebih macet.', 'Udara menjadi lebih kotor karena sepeda.'], 0, 'Teks menyebut akibat positif: kemacetan berkurang dan udara lebih segar.'],
    ['Membaca buku digital memang praktis. Namun, membaca buku cetak memiliki kelebihan tersendiri, seperti mata yang tidak cepat lelah dan kemudahan memberi catatan. Oleh karena itu, keduanya dapat dipilih sesuai kebutuhan. Pandangan penulis dalam teks tersebut adalah ...', ['Keduanya memiliki kelebihan dan dapat dipilih sesuai kebutuhan.', 'Buku digital selalu lebih baik daripada buku cetak.', 'Buku cetak tidak memiliki kelebihan apa pun.', 'Membaca buku digital dilarang bagi pelajar.'], 0, 'Penulis menyebut kelebihan masing-masing dan menyimpulkan keduanya dapat dipilih sesuai kebutuhan.'],
    ['Sebuah penelitian menunjukkan siswa yang tidur cukup lebih mudah berkonsentrasi saat belajar dibandingkan siswa yang kurang tidur. Oleh sebab itu, waktu tidur perlu dijaga, terutama pada malam hari sebelum sekolah. Gagasan utama teks tersebut adalah ...', ['Tidur cukup membantu konsentrasi belajar.', 'Siswa tidak perlu tidur malam.', 'Penelitian selalu benar.', 'Belajar sebaiknya dilakukan pada malam hari.'], 0, 'Kalimat utama membahas hubungan tidur cukup dengan konsentrasi belajar.'],
    ['Sampah organik seperti sisa sayur dan kulit buah dapat diubah menjadi kompos. Kompos bermanfaat menyuburkan tanaman dan mengurangi sampah yang dibuang ke tempat pembuangan akhir. Pernyataan yang sesuai dengan teks adalah ...', ['Sampah organik dapat diolah menjadi kompos yang menyuburkan tanaman.', 'Kompos terbuat dari plastik dan kaca.', 'Sampah organik tidak dapat diolah.', 'Kompos membuat tanaman cepat layu.'], 0, 'Teks menjelaskan bahwa sampah organik dapat diubah menjadi kompos yang menyuburkan tanaman.'],
    ['Hanif selalu bangun lebih pagi pada hari Senin. Ia mandi, sarapan, lalu memeriksa jadwal pelajaran sebelum berangkat. Ia tidak pernah tergesa-gesa. Sikap Hanif menunjukkan bahwa ia ...', ['mempersiapkan diri dengan baik sebelum sekolah.', 'tidak suka belajar.', 'selalu terlambat ke sekolah.', 'malas sarapan.'], 0, 'Dari kebiasaannya, Hanif terlihat mempersiapkan diri dengan baik.'],
    ['Dina ingin membeli sepeda. Ia menabung sebagian uang jajannya setiap hari. Setelah lima bulan, uangnya cukup dan ia membeli sepeda tanpa meminta tambahan kepada orang tuanya. Nilai yang dapat diteladani dari Dina adalah ...', ['hemat dan mandiri', 'boros dan manja', 'cepat menyerah', 'suka berutang'], 0, 'Dina menabung dan membeli sepeda dengan uangnya sendiri, yaitu hemat dan mandiri.'],
    ['Udara di kota terasa panas pada siang hari. Banyak pohon ditebang untuk pembangunan. Warga kemudian menanam pohon baru di pinggir jalan. Langkah warga tersebut bermanfaat untuk ...', ['menambah daerah resapan dan meneduhkan lingkungan', 'membuat udara semakin panas', 'menghilangkan semua kendaraan', 'mempercepat penebangan pohon'], 0, 'Pohon membantu menyerap air, menghasilkan oksigen, dan memberi keteduhan.']
  ];

  const MAJAS = [
    ["'Angin berbisik di telingaku.' Majas dalam kalimat tersebut adalah ...", ['personifikasi', 'simile', 'metafora', 'hiperbola'], 0, 'Angin diberi sifat manusia (berbisik), sehingga termasuk personifikasi.'],
    ["'Wajahnya bersinar seperti bulan purnama.' Majas dalam kalimat tersebut adalah ...", ['simile', 'personifikasi', 'metafora', 'hiperbola'], 0, 'Ada kata pembanding "seperti", sehingga termasuk simile (perbandingan).'],
    ["'Dia adalah bintang kelas di sekolah kami.' Majas dalam kalimat tersebut adalah ...", ['metafora', 'simile', 'personifikasi', 'hiperbola'], 0, '"Bintang kelas" membandingkan secara langsung tanpa kata pembanding, sehingga termasuk metafora.'],
    ["'Aku sudah mengingatkanmu seribu kali!' Majas dalam kalimat tersebut adalah ...", ['hiperbola', 'simile', 'metafora', 'personifikasi'], 0, 'Ungkapan "seribu kali" melebih-lebihkan keadaan, sehingga termasuk hiperbola.'],
    ["'Matahari tersenyum pagi ini.' Majas dalam kalimat tersebut adalah ...", ['personifikasi', 'simile', 'metafora', 'hiperbola'], 0, 'Matahari diberi sifat manusia (tersenyum), sehingga termasuk personifikasi.'],
    ["'Suaranya menggelegar memecah keheningan.' Majas dalam kalimat tersebut adalah ...", ['hiperbola', 'simile', 'metafora', 'personifikasi'], 0, 'Suara yang "menggelegar" dan "memecah keheningan" adalah ungkapan berlebihan (hiperbola).'],
    ["'Kulitnya halus bagai sutra.' Majas dalam kalimat tersebut adalah ...", ['simile', 'personifikasi', 'metafora', 'hiperbola'], 0, 'Ada kata pembanding "bagai", sehingga termasuk simile.'],
    ["'Kata-katanya menusuk hati.' Majas dalam kalimat tersebut adalah ...", ['metafora', 'simile', 'personifikasi', 'hiperbola'], 0, '"Menusuk hati" adalah kiasan langsung tanpa kata pembanding, sehingga termasuk metafora.']
  ];

  const ANALOGI_C = [
    ['Pena : menulis = pisau : ...', ['memotong', 'menggambar', 'membaca', 'memasak'], 0, 'Pena digunakan untuk menulis, pisau digunakan untuk memotong.'],
    ['Guru : sekolah = dokter : ...', ['rumah sakit', 'perpustakaan', 'kantor polisi', 'pasar'], 0, 'Guru bekerja di sekolah, dokter bekerja di rumah sakit.'],
    ['Air : haus = makanan : ...', ['lapar', 'kenyang', 'lelah', 'segar'], 0, 'Air dibutuhkan saat haus, makanan dibutuhkan saat lapar.'],
    ['Sepatu : kaki = topi : ...', ['kepala', 'tangan', 'mata', 'leher'], 0, 'Sepatu dipakai di kaki, topi dipakai di kepala.'],
    ['Kucing : mengeong = sapi : ...', ['melenguh', 'berkokok', 'menggonggong', 'berkicau'], 0, 'Kucing bersuara mengeong, sapi bersuara melenguh.'],
    ['Burung : terbang = ikan : ...', ['berenang', 'berlari', 'memanjat', 'melompat'], 0, 'Burung bergerak dengan terbang, ikan bergerak dengan berenang.'],
    ['Petani : padi = nelayan : ...', ['ikan', 'sayur', 'kayu', 'beras'], 0, 'Petani menghasilkan padi, nelayan menangkap ikan.'],
    ['Buku : membaca = lagu : ...', ['menyanyi', 'menari', 'melukis', 'menulis'], 0, 'Buku dinikmati dengan membaca, lagu dinikmati dengan menyanyi.']
  ];

  const TRANSLATE_C = [
    ['I am studying English.', ['Saya sedang belajar bahasa Inggris.', 'Saya suka bahasa Inggris.', 'Saya sudah belajar bahasa Inggris.', 'Saya akan belajar bahasa Inggris.'], 0, '"I am studying" menunjukkan kegiatan yang sedang berlangsung: sedang belajar.'],
    ['My mother is cooking in the kitchen.', ['Ibuku sedang memasak di dapur.', 'Ibuku memasak di kamar.', 'Ayahku sedang memasak di dapur.', 'Ibuku akan memasak di dapur.'], 0, '"My mother" = ibuku, "is cooking" = sedang memasak, "in the kitchen" = di dapur.'],
    ['The students are reading books in the library.', ['Para siswa sedang membaca buku di perpustakaan.', 'Para siswa membaca buku di kelas.', 'Para guru sedang membaca buku di perpustakaan.', 'Para siswa menulis di perpustakaan.'], 0, '"The students" = para siswa, "are reading" = sedang membaca, "library" = perpustakaan.'],
    ['He goes to school by bicycle every morning.', ['Ia pergi ke sekolah naik sepeda setiap pagi.', 'Ia pergi ke sekolah naik bus setiap pagi.', 'Ia pergi ke sekolah berjalan kaki setiap pagi.', 'Ia pergi ke pasar naik sepeda setiap pagi.'], 0, '"By bicycle" = naik sepeda, "every morning" = setiap pagi.'],
    ['We will visit our grandparents next week.', ['Kami akan mengunjungi kakek dan nenek kami minggu depan.', 'Kami mengunjungi kakek dan nenek kami kemarin.', 'Kami akan mengunjungi teman kami minggu depan.', 'Mereka akan mengunjungi kakek dan nenek kami minggu depan.'], 0, '"We will visit" = kami akan mengunjungi, "next week" = minggu depan.'],
    ['Please close the window because it is raining.', ['Tolong tutup jendela karena sedang hujan.', 'Tolong buka jendela karena sedang hujan.', 'Tolong tutup pintu karena sedang hujan.', 'Tolong tutup jendela karena cuaca panas.'], 0, '"Close the window" = tutup jendela, "it is raining" = sedang hujan.'],
    ['She is the tallest student in her class.', ['Ia adalah siswa tertinggi di kelasnya.', 'Ia adalah siswa terpendek di kelasnya.', 'Ia adalah siswa terpintar di kelasnya.', 'Ia adalah guru tertinggi di kelasnya.'], 0, '"Tallest" = tertinggi, "in her class" = di kelasnya.'],
    ['I have finished my homework.', ['Saya sudah menyelesaikan pekerjaan rumah saya.', 'Saya sedang mengerjakan pekerjaan rumah saya.', 'Saya belum menyelesaikan pekerjaan rumah saya.', 'Saya akan mengerjakan pekerjaan rumah saya.'], 0, '"Have finished" menunjukkan pekerjaan yang sudah selesai.']
  ];

  function fixedPool(pool, rng) {
    const arr = pick(pool, rng);
    return staticQ(seed(arr[0], arr[1], arr[2], arr[3], { layout: arr[1].every(function (x) { return x.length > 22; }) ? 'rows' : 'grid' }), rng);
  }

  function genC(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.26) return affixQ(rng);
      if (r < 0.5) return englishVocab(EN_VOCAB_C, rng, false);
      if (r < 0.7) return bakuQuestion(BAKU_C, rng, 4);
      if (r < 0.86) return synAntC(SYN_C, rng, 'sinonim');
      return synAntC(ANT_C, rng, 'antonim');
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.5) return compQ(COMP_C, rng);
      if (r < 0.72) return fixedPool(GRAMMAR_C, rng);
      if (r < 0.88) return fixedPool(EN_GRAMMAR_C, rng);
      return staticQ(pick(IDIOM_SEEDS_C, rng), rng);
    }
    const r = rng();
    if (r < 0.3) return compQ(COMP_C3, rng);
    if (r < 0.5) return fixedPool(TRANSLATE_C, rng);
    if (r < 0.72) return fixedPool(MAJAS, rng);
    if (r < 0.9) return fixedPool(ANALOGI_C, rng);
    return affixQ(rng);
  }

  /* ================= BAND D ================= */

  const EN_VOCAB_D = [
    ['kesempatan', 'opportunity'], ['tantangan', 'challenge'], ['lingkungan', 'environment'], ['tanggung jawab', 'responsibility'],
    ['prestasi', 'achievement'], ['keberanian', 'courage'], ['kejujuran', 'honesty'], ['pengetahuan', 'knowledge'], ['tujuan', 'purpose'],
    ['kegagalan', 'failure'], ['peningkatan', 'improvement'], ['keputusan', 'decision'], ['perbedaan', 'difference'], ['kebebasan', 'freedom'],
    ['persahabatan', 'friendship'], ['percaya diri', 'confidence']
  ];

  const BAKU_D = [
    ['analisis', 'analisa'], ['diagnosis', 'diagnosa'], ['sintesis', 'sintesa'], ['hipotesis', 'hipotesa'], ['teknik', 'tehnik'],
    ['sistem', 'sistim'], ['kreatif', 'kreatip'], ['produktif', 'productip'], ['aktif', 'aktip'], ['jadwal', 'jadual'],
    ['praktik', 'praktek'], ['apotek', 'apotik'], ['izin', 'ijin'], ['risiko', 'resiko'], ['nasihat', 'nasehat'], ['kualitas', 'kwalitas']
  ];

  const VOCAB_D = [
    ['kontradiksi', 'pertentangan'], ['konklusi', 'kesimpulan'], ['referensi', 'rujukan'], ['preferensi', 'kecenderungan untuk lebih menyukai sesuatu'],
    ['kompeten', 'cakap dan mampu'], ['stagnan', 'tidak mengalami perkembangan'], ['fluktuatif', 'naik turun dan tidak tetap'], ['inovasi', 'pembaruan atau gagasan baru'],
    ['kolaborasi', 'kerja sama'], ['toleransi', 'sikap menghargai perbedaan'], ['kredibel', 'dapat dipercaya'], ['eksplisit', 'dinyatakan dengan jelas dan gamblang']
  ];
  const VOCAB_SEEDS_D = VOCAB_D.map(function (row, i) {
    const m = VOCAB_D.map(function (r) { return r[1]; });
    return seed("Arti kata '" + row[0] + "' adalah ...", [row[1], m[(i + 3) % m.length], m[(i + 6) % m.length], m[(i + 9) % m.length]], 0, "Kata '" + row[0] + "' berarti " + row[1] + ".", { layout: 'rows' });
  });

  const COMP_D = [
    ['Banyak orang membeli barang hanya karena sedang tren, bukan karena kebutuhan. Akibatnya, barang menumpuk dan uang terbuang. Sebelum membeli, sebaiknya kita bertanya: apakah barang ini benar-benar saya butuhkan? Kalimat tanya pada akhir paragraf berfungsi untuk ...', ['mengajak pembaca berpikir sebelum membeli', 'memberi contoh jenis barang', 'menceritakan pengalaman penulis', 'menolak pendapat orang lain'], 0, 'Kalimat tanya tersebut mengajak pembaca menilai kebutuhannya sebelum membeli.'],
    ['Sekolah kami mulai membiasakan siswa membawa tempat makan sendiri. Awalnya beberapa siswa merasa repot. Namun, setelah sebulan, sampah kemasan di kantin berkurang hampir setengahnya. Keberhasilan ini menunjukkan bahwa ...', ['kebiasaan sederhana dapat memberi dampak besar jika dilakukan bersama', 'siswa tidak suka makanan kantin', 'tempat makan lebih mahal daripada kemasan', 'sekolah melarang berjualan di kantin'], 0, 'Perubahan kecil yang dilakukan bersama terbukti mengurangi sampah hampir setengahnya.'],
    ['Media sosial dapat menjadi sarana belajar jika digunakan dengan bijak. Kita bisa mengikuti akun edukasi, berdiskusi, atau mencari referensi. Sebaliknya, penggunaan tanpa batas waktu dapat mengganggu istirahat dan konsentrasi. Simpulan yang paling tepat adalah ...', ['media sosial bermanfaat jika digunakan secara bijak dan terbatas', 'media sosial selalu merugikan pelajar', 'pelajar tidak boleh menggunakan media sosial', 'media sosial hanya untuk hiburan'], 0, 'Teks menekankan manfaat jika bijak dan risiko jika berlebihan.'],
    ['Pak Rahmat membuka bengkel kecil di depan rumahnya. Ia menerima sepeda motor yang rusak ringan maupun berat. Ia juga mengajari pemuda di kampungnya memperbaiki motor. Warga pun senang karena tidak perlu jauh-jauh ke kota. Sikap Pak Rahmat mencerminkan ...', ['berbagi ilmu dan membantu masyarakat sekitar', 'ingin mencari keuntungan sebanyak-banyaknya', 'tidak percaya kepada pemuda kampung', 'ingin pindah ke kota'], 0, 'Pak Rahmat mengajari pemuda kampung dan membantu warga, menunjukkan sikap berbagi ilmu.'],
    ['Sebuah berita menyebutkan bahwa konsumsi sayur dan buah dapat menurunkan risiko penyakit. Namun, berita itu tidak mencantumkan sumber penelitian yang jelas. Sebagai pembaca yang kritis, sebaiknya kita ...', ['memeriksa sumber dan mencari informasi pembanding', 'langsung percaya dan menyebarkannya', 'mengabaikan semua berita kesehatan', 'hanya membaca judulnya saja'], 0, 'Pembaca kritis memeriksa sumber dan mencari informasi pembanding sebelum percaya.'],
    ['Hujan deras mengguyur kota sejak sore. Beberapa jalan tergenang sehingga kendaraan melaju pelan. Petugas kebersihan pun turun membersihkan saluran air yang tersumbat. Hubungan sebab-akibat yang tepat berdasarkan teks adalah ...', ['Saluran air tersumbat menyebabkan jalan tergenang.', 'Kendaraan melaju pelan menyebabkan hujan deras.', 'Saluran air yang bersih menyebabkan jalan tergenang.', 'Petugas kebersihan menyebabkan saluran air tersumbat.'], 0, 'Saluran yang tersumbat membuat air tidak mengalir sehingga jalan tergenang.'],
    ['Siti rajin mencatat hal penting saat guru menjelaskan. Ia juga tidak malu bertanya jika ada yang belum dipahami. Menjelang ujian, catatannya membantu ia mengulang pelajaran dengan cepat. Kebiasaan Siti menunjukkan bahwa ...', ['mencatat dan bertanya membantu memahami pelajaran', 'belajar hanya perlu dilakukan menjelang ujian', 'siswa tidak perlu mendengarkan guru', 'catatan bagus menjamin nilai sempurna'], 0, 'Catatan dan kebiasaan bertanya membantu Siti memahami serta mengulang pelajaran.'],
    ['Kemasan plastik sekali pakai membutuhkan waktu sangat lama untuk terurai. Oleh karena itu, beberapa toko mulai menyediakan kantong kain dan sedotan kertas. Langkah tersebut bertujuan untuk ...', ['mengurangi timbunan sampah plastik', 'menaikkan harga barang di toko', 'mempercepat proses pembusukan plastik', 'membuat toko terlihat lebih modern'], 0, 'Mengganti plastik sekali pakai dengan kantong kain dan sedotan kertas mengurangi sampah plastik.']
  ];

  const GRAMMAR_D = [
    ["Kalimat 'Karena hujan deras, jalanan menjadi banjir' menyatakan hubungan ...", ['sebab-akibat', 'tujuan', 'syarat', 'pertentangan'], 0, 'Kata "karena" menandai sebab, banjir adalah akibatnya.'],
    ["Kalimat 'Jika kamu rajin belajar, kamu akan berhasil' menyatakan hubungan ...", ['syarat', 'sebab-akibat', 'tujuan', 'pertentangan'], 0, 'Kata "jika" menunjukkan syarat.'],
    ["Kalimat 'Ia berolahraga setiap pagi agar tubuhnya sehat' menyatakan hubungan ...", ['tujuan', 'syarat', 'sebab-akibat', 'perbandingan'], 0, 'Kata "agar" menunjukkan tujuan.'],
    ["Kalimat 'Dina belajar dengan tekun meskipun ia lelah' menyatakan hubungan ...", ['pertentangan', 'sebab-akibat', 'tujuan', 'syarat'], 0, 'Kata "meskipun" menunjukkan pertentangan (konsesif).'],
    ["Kata 'sangat' dalam 'Bunga itu sangat indah' berfungsi sebagai ...", ['kata keterangan penguat', 'kata benda', 'kata kerja', 'kata depan'], 0, '"Sangat" memperkuat kata sifat "indah", sehingga disebut keterangan penguat.'],
    ["Kalimat 'Rina membeli buku baru' memiliki predikat ...", ['membeli', 'Rina', 'buku', 'baru'], 0, 'Predikat adalah kata kerja yang menerangkan apa yang dilakukan subjek, yaitu "membeli".'],
    ['Kalimat berikut yang merupakan kalimat pasif adalah ...', ['Buku itu dibaca Rina.', 'Rina membaca buku itu.', 'Rina sedang membaca.', 'Buku itu sangat tebal.'], 0, 'Subjek "buku itu" dikenai tindakan "dibaca", sehingga kalimatnya pasif.'],
    ["Kata 'ketiga' ditulis serangkai karena ...", ['awalan ke- menyatakan urutan atau bilangan tingkat', 'merupakan kata depan tempat', 'merupakan kata sambung', 'merupakan kata ulang'], 0, 'Awalan ke- yang menyatakan urutan ditulis serangkai, seperti kedua, ketiga, keempat.']
  ];

  const EN_GRAMMAR_D = [
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ["She doesn't like coffee.", "She don't like coffee.", 'She not like coffee.', "She doesn't likes coffee."], 0, 'Subjek "she" memakai "doesn\'t" + kata kerja bentuk dasar.'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['He goes to school every day.', 'He go to school every day.', 'He going to school every day.', 'He goes school every day.'], 0, 'Subjek "he" memakai kata kerja + -s (goes) dan "to school".'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['They have finished their homework.', 'They has finished their homework.', 'They have finish their homework.', 'They is finished their homework.'], 0, 'Subjek "they" memakai "have" + past participle "finished".'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['I am interested in music.', 'I am interested on music.', 'I am interest in music.', 'I is interested in music.'], 0, 'Pasangan yang tepat adalah "interested in" dan to be "am" untuk subjek "I".'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['The book was written by a famous author.', 'The book was wrote by a famous author.', 'The book were written by a famous author.', 'The book is write by a famous author.'], 0, 'Kalimat pasif memakai "was" + past participle "written".'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['If I were you, I would apologize.', 'If I am you, I would apologize.', 'If I were you, I will apologize.', 'If I were you, I would apologies.'], 0, 'Pengandaian tidak nyata memakai "If I were..." dan "would" + kata kerja dasar.'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['She has lived here since 2020.', 'She has lived here for 2020.', 'She lives here since 2020.', 'She has live here since 2020.'], 0, '"Since" dipakai dengan titik waktu (2020) dan "has" diikuti past participle "lived".'],
    ['Kalimat bahasa Inggris berikut yang benar adalah ...', ['Each of the students has a new book.', 'Each of the students have a new book.', 'Each of the students having a new book.', 'Each of the student has a new book.'], 0, 'Subjek "each" bersifat tunggal, sehingga memakai "has"; setelah "of" gunakan bentuk jamak "students".']
  ];

  const TEXT_TYPES_D = [
    ['Teks yang berisi langkah-langkah membuat atau melakukan sesuatu disebut teks ...', ['prosedur', 'narasi', 'deskripsi', 'argumentasi'], 0, 'Teks prosedur berisi tujuan, alat dan bahan, serta langkah-langkah.'],
    ['Teks yang menggambarkan ciri-ciri atau keadaan suatu objek secara terperinci disebut teks ...', ['deskripsi', 'prosedur', 'narasi', 'argumentasi'], 0, 'Teks deskripsi menggambarkan objek melalui pancaindra.'],
    ['Teks yang menceritakan rangkaian peristiwa secara berurutan disebut teks ...', ['narasi', 'deskripsi', 'prosedur', 'argumentasi'], 0, 'Teks narasi berisi rangkaian peristiwa yang dialami tokoh.'],
    ['Teks yang berisi pendapat disertai data dan bukti untuk meyakinkan pembaca disebut teks ...', ['argumentasi', 'narasi', 'deskripsi', 'prosedur'], 0, 'Teks argumentasi berisi pendapat yang didukung data dan bukti.'],
    ['Struktur teks prosedur secara umum adalah ...', ['tujuan, alat dan bahan, langkah-langkah, penutup', 'orientasi, komplikasi, resolusi', 'tesis, argumen, penegasan ulang', 'identifikasi, deskripsi bagian, simpulan'], 0, 'Teks prosedur umumnya memuat tujuan, alat dan bahan, langkah-langkah, lalu penutup.'],
    ['Ciri kebahasaan teks deskripsi adalah banyak menggunakan ...', ['kata sifat dan kata yang berkaitan dengan pancaindra', 'kalimat perintah', 'kata penghubung sebab-akibat', 'bahasa asing tanpa penjelasan'], 0, 'Teks deskripsi banyak memakai kata sifat dan kata pancaindra agar pembaca seolah melihat, mendengar, atau merasakan objek.'],
    ['Teks berita yang baik harus memuat unsur ...', ['apa, siapa, kapan, di mana, mengapa, bagaimana', 'tokoh, konflik, penyelesaian', 'tujuan, langkah, penutup', 'tesis, argumen, kesimpulan'], 0, 'Berita memuat unsur ADIKSIMBA: apa, di mana, kapan, siapa, mengapa, bagaimana.'],
    ['Kalimat utama sebuah paragraf umumnya terletak pada ...', ['awal paragraf, akhir paragraf, atau keduanya', 'tengah paragraf saja', 'judul teks', 'kalimat terpanjang'], 0, 'Paragraf deduktif memiliki kalimat utama di awal, induktif di akhir, dan campuran di awal serta akhir.']
  ];

  const EN_IDIOMS_D = [
    ['break a leg', 'semoga berhasil'], ['piece of cake', 'sesuatu yang sangat mudah'], ['once in a blue moon', 'sangat jarang terjadi'],
    ['hit the books', 'belajar dengan tekun'], ['break the ice', 'mencairkan suasana'], ['cost an arm and a leg', 'sangat mahal'],
    ['on cloud nine', 'sangat bahagia'], ['under the weather', 'kurang sehat atau tidak enak badan']
  ];
  const EN_IDIOM_SEEDS_D = EN_IDIOMS_D.map(function (row, i) {
    const m = EN_IDIOMS_D.map(function (r) { return r[1]; });
    return seed("Ungkapan bahasa Inggris '" + row[0] + "' berarti ...", [row[1], m[(i + 3) % m.length], m[(i + 5) % m.length], m[(i + 6) % m.length]], 0, "'" + row[0] + "' berarti " + row[1] + ".", { layout: 'rows' });
  });

  const EN_SENT_D = [
    ["She doesn't like coffee.", "She don't like coffee.", 'She not like coffee.', "She doesn't likes coffee."],
    ['He goes to school every day.', 'He go to school every day.', 'He going to school every day.', 'He goes school every day.'],
    ['They have finished their homework.', 'They has finished their homework.', 'They have finish their homework.', 'They is finished their homework.'],
    ['I am interested in music.', 'I am interested on music.', 'I am interest in music.', 'I is interested in music.'],
    ['The book was written by a famous author.', 'The book was wrote by a famous author.', 'The book were written by a famous author.', 'The book is write by a famous author.'],
    ['If I were you, I would apologize.', 'If I am you, I would apologize.', 'If I were you, I will apologize.', 'If I were you, I would apologies.'],
    ['She has lived here since 2020.', 'She has lived here for 2020.', 'She lives here since 2020.', 'She has live here since 2020.'],
    ['Each of the students has a new book.', 'Each of the students have a new book.', 'Each of the students having a new book.', 'Each of the student has a new book.']
  ];
  const EN_ERROR_SEEDS_D = EN_SENT_D.map(function (arr) {
    return seed('Kalimat bahasa Inggris berikut yang benar adalah ...', [arr[0], arr[1], arr[2], arr[3]], 0, 'Kalimat yang benar: "' + arr[0] + '"', { layout: 'rows' });
  });

  const ANALOGI_D = [
    ['Dokter : pasien = guru : ...', ['murid', 'buku', 'sekolah', 'kelas'], 0, 'Dokter melayani pasien, guru mengajar murid.'],
    ['Panas : api = dingin : ...', ['es', 'air', 'angin', 'hujan'], 0, 'Api menimbulkan panas, es menimbulkan dingin.'],
    ['Buku : halaman = rumah : ...', ['kamar', 'atap', 'pintu', 'alamat'], 0, 'Buku terdiri atas halaman, rumah terdiri atas kamar.'],
    ['Menulis : pena = memotong : ...', ['pisau', 'piring', 'kertas', 'pensil'], 0, 'Pena adalah alat untuk menulis, pisau adalah alat untuk memotong.'],
    ['Air : cair = batu : ...', ['padat', 'gas', 'lunak', 'cair'], 0, 'Air berwujud cair, batu berwujud padat.'],
    ['Mata : melihat = telinga : ...', ['mendengar', 'mencium', 'meraba', 'merasakan'], 0, 'Mata berfungsi untuk melihat, telinga untuk mendengar.'],
    ['Padi : petani = ikan : ...', ['nelayan', 'pedagang', 'peternak', 'tukang kebun'], 0, 'Petani mengelola padi, nelayan menangkap ikan.'],
    ['Kain : penjahit = kayu : ...', ['tukang kayu', 'nelayan', 'petani', 'pelukis'], 0, 'Penjahit mengolah kain, tukang kayu mengolah kayu.']
  ];

  function genD(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.36) return staticQ(pick(VOCAB_SEEDS_D, rng), rng);
      if (r < 0.68) return englishVocab(EN_VOCAB_D, rng, false);
      return bakuQuestion(BAKU_D, rng, 2);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.28) return fixedPool(EN_GRAMMAR_D, rng);
      if (r < 0.5) return fixedPool(GRAMMAR_D, rng);
      if (r < 0.78) return compQ(COMP_D, rng);
      return fixedPool(MAJAS, rng);
    }
    const r = rng();
    if (r < 0.3) return staticQ(pick(EN_IDIOM_SEEDS_D, rng), rng);
    if (r < 0.56) return staticQ(pick(EN_ERROR_SEEDS_D, rng), rng);
    if (r < 0.8) return fixedPool(TEXT_TYPES_D, rng);
    return fixedPool(ANALOGI_D, rng);
  }

  JP.register('language', 'A', genA);
  JP.register('language', 'B', genB);
  JP.register('language', 'C', genC);
  JP.register('language', 'D', genD);
})(typeof window !== 'undefined' ? window : globalThis);
