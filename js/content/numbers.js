(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, choiceQ = JP.choiceQ, numOptions = JP.numOptions, randInt = JP.randInt, pick = JP.pick,
    shuffle = JP.shuffle, sample = JP.sample, COUNT = JP.COUNT_ITEMS, gcd = JP.gcd, frac = JP.frac,
    rupiah = JP.rupiah, signed = JP.signed, NUM_WORDS = JP.NUM_WORDS, fmtDec = JP.fmtDec;

  function sp(n) { return n < 0 ? 'negatif ' + Math.abs(n) : String(n); }
  function wrongNums(correct, count, opts) {
    const c = O.n(correct, (opts && opts.suffix) || '').label;
    return numOptions(correct, opts.rng, Object.assign({ count: count + 1 }, opts || {})).filter(function (o) { return o.label !== c; });
  }
  function seq(arr) { return arr.map(function (x) { return String(x); }); }
  function countWords(n) { return NUM_WORDS.slice(1, n + 1).join(', '); }
  function decLabel(tenths) {
    const whole = Math.floor(tenths / 10);
    return whole + ',' + (tenths % 10);
  }
  function decSpeak(tenths) {
    return Math.floor(tenths / 10) + ' koma ' + (tenths % 10);
  }
  function timeLabel(h, m) { return h + '.' + String(m).padStart(2, '0'); }
  function fracSpeak(n, d) { return n + ' per ' + d; }
  function fracValueEq(n1, d1, n2, d2) { return n1 * d2 === n2 * d1; }
  function fracWrongs(n, d, rng, count) {
    const pool = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 3], [2, 5], [3, 4], [3, 5], [5, 6], [1, 8], [2, 4]];
    shuffle(pool, rng);
    const out = [], seen = new Set([frac(n, d)]);
    for (let i = 0; i < pool.length && out.length < count; i++) {
      const a = pool[i][0], b = pool[i][1];
      if (fracValueEq(a, b, n, d)) continue;
      const label = frac(a, b);
      if (seen.has(label)) continue;
      seen.add(label);
      out.push(O.t(label, fracSpeak(a, b)));
    }
    return out;
  }

  /* ================= BAND A ================= */

  function countBasic(maxN, optCount, rng) {
    const item = pick(COUNT, rng);
    const n = randInt(1, maxN, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Ada berapa ' + item.n + '?',
      speak: 'Ada berapa ' + item.n + '? Ketuk angka yang benar.',
      visual: JP.group(item.e, n, 0, rng),
      correct: O.n(n),
      wrong: wrongNums(n, optCount - 1, { rng: rng, near: 2, min: 1, max: maxN + 3 }),
      explain: 'Ayo hitung: ' + countWords(n) + '. Ada ' + n + ' ' + item.n + '.',
      explainSpeak: 'Ayo hitung: ' + countWords(n) + '. Ada ' + n + ' ' + item.n + '.'
    });
  }

  function numeralToGroup(rng) {
    const n = randInt(1, 5, rng);
    const item = pick(COUNT, rng);
    const others = sample([1, 2, 3, 4, 5, 6].filter(function (x) { return x !== n; }), 2, rng);
    const correct = O.h(n + ' ' + item.n, JP.group(item.e, n, 0, rng), n + ' ' + item.n);
    const wrong = others.map(function (c) {
      return O.h(c + ' ' + item.n, JP.group(item.e, c, 0, rng), c + ' ' + item.n);
    });
    return choiceQ({
      rng: rng,
      prompt: 'Mana yang jumlahnya ' + n + '?',
      speak: 'Mana kelompok ' + item.n + ' yang jumlahnya ' + NUM_WORDS[n] + '?',
      visual: '<div class="v-big-num" aria-hidden="true">' + n + '</div>',
      correct: correct, wrong: wrong,
      explain: 'Kelompok yang berisi ' + n + ' ' + item.n + ' sama dengan angka ' + n + '.'
    });
  }

  function moreGroup(rng) {
    const item = pick(COUNT, rng);
    let a = randInt(1, 5, rng), b = randInt(1, 5, rng);
    let guard = 0;
    while (Math.abs(a - b) < 2 && guard++ < 50) { a = randInt(1, 5, rng); b = randInt(1, 5, rng); }
    const big = Math.max(a, b), small = Math.min(a, b);
    const askMore = rng() < 0.7;
    const target = askMore ? big : small;
    const correct = O.h(target + ' ' + item.n, JP.group(item.e, target, 0, rng), target + ' ' + item.n);
    const wrongVal = askMore ? small : big;
    const wrong = [O.h(wrongVal + ' ' + item.n, JP.group(item.e, wrongVal, 0, rng), wrongVal + ' ' + item.n)];
    return choiceQ({
      rng: rng,
      prompt: askMore ? 'Mana yang lebih banyak?' : 'Mana yang lebih sedikit?',
      speak: askMore ? 'Mana kelompok yang lebih banyak?' : 'Mana kelompok yang lebih sedikit?',
      correct: correct, wrong: wrong,
      explain: big + ' lebih banyak daripada ' + small + '. Jadi yang ' + (askMore ? 'lebih banyak' : 'lebih sedikit') + ' adalah kelompok berisi ' + target + ' ' + item.n + '.'
    });
  }

  function missingSeq(start, step, blankAt, rng, label, opts) {
    opts = opts || {};
    const terms = [start, start + step, start + 2 * step, start + 3 * step];
    const missing = terms[blankAt];
    const vis = JP.seq(terms.map(function (t, i) { return i === blankAt ? '?' : String(t); }));
    return choiceQ({
      rng: rng,
      prompt: label || 'Lengkapi urutan angkanya.',
      speak: opts.speak || 'Lengkapi urutan angka. Angka berapa yang hilang?',
      visual: vis,
      correct: O.n(missing),
      wrong: wrongNums(missing, 3, { rng: rng, near: step + 2, min: opts.min == null ? 1 : opts.min, max: opts.max || 20 }),
      explain: 'Urutannya ' + (opts.explainStart || 'bertambah ' + step) + ': ' + terms.join(', ') + '. Angka yang hilang adalah ' + missing + '.'
    });
  }

  function genA(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.4) return countBasic(5, 3, rng);
      if (r < 0.7) return numeralToGroup(rng);
      return moreGroup(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.4) return countBasic2(rng);
      if (r < 0.7) return missingSeq(randInt(1, 6, rng), 1, randInt(1, 3, rng), rng, 'Lengkapi urutan angkanya.', { min: 1, max: 16, explainStart: 'bertambah 1' });
      return compareDigits(rng);
    }
    const r = rng();
    if (r < 0.35) return addVisual(rng);
    if (r < 0.7) return subVisual(rng);
    return missingSeq(randInt(1, 5, rng), 2, randInt(1, 3, rng), rng, 'Lengkapi urutan lompat dua.', { min: 1, max: 18, explainStart: 'bertambah 2' });
  }

  function countBasic2(rng) {
    const item = pick(COUNT, rng);
    const n = randInt(6, 10, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Ada berapa ' + item.n + '?',
      speak: 'Ada berapa ' + item.n + '? Hitung dengan teliti, lalu ketuk angka yang benar.',
      visual: JP.group(item.e, n, 0, rng),
      correct: O.n(n),
      wrong: wrongNums(n, 3, { rng: rng, near: 2, min: 3, max: 13 }),
      explain: 'Ayo hitung: ' + countWords(n) + '. Ada ' + n + ' ' + item.n + '.',
      explainSpeak: 'Ayo hitung: ' + countWords(n) + '. Ada ' + n + ' ' + item.n + '.'
    });
  }

  function compareDigits(rng) {
    let a = randInt(2, 12, rng), b = randInt(2, 12, rng), guard = 0;
    while (a === b && guard++ < 30) b = randInt(2, 12, rng);
    const askBig = rng() < 0.6;
    const correct = askBig ? Math.max(a, b) : Math.min(a, b);
    const wrong = askBig ? Math.min(a, b) : Math.max(a, b);
    return choiceQ({
      rng: rng,
      prompt: askBig ? 'Mana angka yang lebih besar?' : 'Mana angka yang lebih kecil?',
      speak: askBig ? 'Mana angka yang lebih besar?' : 'Mana angka yang lebih kecil?',
      correct: O.n(correct), wrong: [O.n(wrong)],
      explain: correct + ' ' + (askBig ? 'lebih besar' : 'lebih kecil') + ' daripada ' + wrong + '.'
    });
  }

  function addVisual(rng) {
    const item = pick(COUNT, rng);
    const a = randInt(1, 8, rng), b = randInt(1, 9 - a, rng);
    const sum = a + b;
    return choiceQ({
      rng: rng,
      prompt: a + ' ' + item.n + ' ditambah ' + b + ' ' + item.n + '. Berapa jumlahnya?',
      speak: a + ' ' + item.n + ' ditambah ' + b + ' ' + item.n + '. Berapa jumlah semuanya?',
      visual: JP.sumVisual([{ emoji: item.e, n: a, rng: rng }, { emoji: item.e, n: b, rng: rng }], ['+']),
      correct: O.n(sum),
      wrong: wrongNums(sum, 3, { rng: rng, near: 2, min: 1, max: 12 }),
      explain: a + ' + ' + b + ' = ' + sum + '. Ayo hitung semua ' + item.n + ': ' + countWords(sum) + '.',
      explainSpeak: a + ' ditambah ' + b + ' sama dengan ' + sum + '. Ayo hitung semua ' + item.n + ': ' + countWords(sum) + '.'
    });
  }

  function subVisual(rng) {
    const item = pick(COUNT, rng);
    const total = randInt(4, 10, rng);
    const taken = randInt(1, total - 2, rng);
    const left = total - taken;
    return choiceQ({
      rng: rng,
      prompt: 'Ada ' + total + ' ' + item.n + '. Sebanyak ' + taken + ' ' + item.n + ' diambil. Sisa berapa?',
      speak: 'Ada ' + total + ' ' + item.n + '. Sebanyak ' + taken + ' ' + item.n + ' diambil. Sisa berapa?',
      visual: JP.group(item.e, total, taken, rng),
      correct: O.n(left),
      wrong: wrongNums(left, 3, { rng: rng, near: 2, min: 1, max: 10 }),
      explain: total + ' − ' + taken + ' = ' + left + '. Yang bergaris dicoret sudah diambil, tinggal ' + left + ' ' + item.n + '.',
      explainSpeak: total + ' dikurangi ' + taken + ' sama dengan ' + left + '. Tinggal ' + left + ' ' + item.n + '.'
    });
  }

  /* ================= BAND B ================= */

  function addWordB(rng) {
    const kind = randInt(0, 2, rng);
    if (kind === 0) {
      const a = randInt(5, 12, rng), b = randInt(2, Math.min(8, 20 - a), rng);
      return choiceQ({
        rng: rng,
        prompt: 'Di pohon ada ' + a + ' burung. Datang ' + b + ' burung lagi. Berapa burung sekarang?',
        speak: 'Di pohon ada ' + a + ' burung. Datang ' + b + ' burung lagi. Berapa burung sekarang?',
        visual: JP.sumVisual([{ emoji: '🐦', n: a, rng: rng }, { emoji: '🐦', n: b, rng: rng }], ['+']),
        correct: O.n(a + b), wrong: wrongNums(a + b, 3, { rng: rng, near: 3, min: 1, max: 25 }),
        explain: a + ' + ' + b + ' = ' + (a + b) + '. Sekarang ada ' + (a + b) + ' burung.'
      });
    }
    if (kind === 1) {
      const a = randInt(6, 13, rng), b = randInt(2, Math.min(7, 20 - a), rng);
      return choiceQ({
        rng: rng,
        prompt: 'Ibu punya ' + a + ' kue. Ia membuat ' + b + ' kue lagi. Berapa kue Ibu sekarang?',
        speak: 'Ibu punya ' + a + ' kue. Ia membuat ' + b + ' kue lagi. Berapa kue Ibu sekarang?',
        visual: JP.sumVisual([{ emoji: '🍪', n: a, rng: rng }, { emoji: '🍪', n: b, rng: rng }], ['+']),
        correct: O.n(a + b), wrong: wrongNums(a + b, 3, { rng: rng, near: 3, min: 1, max: 25 }),
        explain: a + ' + ' + b + ' = ' + (a + b) + '. Jumlah kue Ibu sekarang ' + (a + b) + '.'
      });
    }
    const a = randInt(6, 14, rng), b = randInt(2, 20 - a, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Andi membaca ' + a + ' halaman kemarin dan ' + b + ' halaman hari ini. Berapa halaman yang ia baca?',
      speak: 'Andi membaca ' + a + ' halaman kemarin dan ' + b + ' halaman hari ini. Berapa halaman yang ia baca seluruhnya?',
      correct: O.n(a + b), wrong: wrongNums(a + b, 3, { rng: rng, near: 3, min: 1, max: 25 }),
      explain: a + ' + ' + b + ' = ' + (a + b) + ' halaman.'
    });
  }

  function subWordB(rng) {
    const a = randInt(11, 20, rng), b = randInt(2, 9, rng), res = a - b;
    const emoji = pick(['🍪', '🍎', '🍬', '🧁'], rng);
    const noun = emoji === '🍪' || emoji === '🧁' ? 'kue' : (emoji === '🍎' ? 'apel' : 'permen');
    return choiceQ({
      rng: rng,
      prompt: 'Ibu punya ' + a + ' ' + noun + '. Sebanyak ' + b + ' ' + noun + ' dimakan adik. Sisa berapa?',
      speak: 'Ibu punya ' + a + ' ' + noun + '. Sebanyak ' + b + ' ' + noun + ' dimakan adik. Sisa berapa?',
      visual: JP.group(emoji, a, b, rng),
      correct: O.n(res), wrong: wrongNums(res, 3, { rng: rng, near: 3, min: 1, max: 20 }),
      explain: a + ' − ' + b + ' = ' + res + '. Sisa ' + res + ' ' + noun + '.'
    });
  }

  function numberBond(rng) {
    const a = randInt(3, 9, rng), b = randInt(2, 9, rng), total = a + b;
    return choiceQ({
      rng: rng,
      prompt: a + ' + ... = ' + total + '. Berapa bilangan yang hilang?',
      speak: a + ' ditambah berapa sama dengan ' + total + '?',
      visual: '<div class="v-equation" aria-hidden="true">' + a + ' + <span class="eq-blank">?</span> = ' + total + '</div>',
      correct: O.n(b), wrong: wrongNums(b, 3, { rng: rng, near: 3, min: 0, max: 18 }),
      explain: total + ' − ' + a + ' = ' + b + '. Jadi ' + a + ' + ' + b + ' = ' + total + '.'
    });
  }

  function skipCount(rng, tier) {
    const step = pick(tier === 1 ? [2, 5, 10] : [3, 4, 6, 7], rng);
    const start = step * randInt(tier === 1 ? 1 : 2, tier === 1 ? 2 : 5, rng);
    const blankAt = randInt(1, 3, rng);
    const terms = [0, 1, 2, 3].map(function (i) { return start + i * step; });
    const missing = terms[blankAt];
    return choiceQ({
      rng: rng,
      prompt: 'Lengkapi urutan lompat: ' + terms.map(function (t, i) { return i === blankAt ? '...' : t; }).join(', ') + '.',
      speak: 'Lengkapi urutan angka ini. Angka berapa yang hilang?',
      visual: JP.seq(seq(terms).map(function (t, i) { return i === blankAt ? '?' : t; })),
      correct: O.n(missing), wrong: wrongNums(missing, 3, { rng: rng, near: step, min: 1, max: start + step * 5 + 10 }),
      explain: 'Urutannya bertambah ' + step + ': ' + terms.join(', ') + '. Angka yang hilang ' + missing + '.'
    });
  }

  function multGroups(rng, big) {
    const a = big ? randInt(6, 9, rng) : randInt(2, 5, rng);
    const b = big ? randInt(3, 5, rng) : randInt(2, 5, rng);
    const item = pick(COUNT, rng);
    const parts = [], ops = [];
    for (let i = 0; i < a; i++) { parts.push({ emoji: item.e, n: b }); if (i < a - 1) ops.push('+'); }
    const ans = a * b;
    return choiceQ({
      rng: rng,
      prompt: 'Ada ' + a + ' kelompok. Setiap kelompok berisi ' + b + ' ' + item.n + '. Berapa jumlah semuanya?',
      speak: 'Ada ' + a + ' kelompok. Setiap kelompok berisi ' + b + ' ' + item.n + '. Berapa jumlah semuanya?',
      visual: JP.sumVisual(parts, ops),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 4, min: 1, max: a * b + 12 }),
      explain: a + ' × ' + b + ' = ' + ans + '. Itu sama dengan ' + Array(a).fill(b).join(' + ') + ' = ' + ans + '.'
    });
  }

  function divShare(rng) {
    const groups = randInt(2, 5, rng), per = randInt(2, 5, rng), total = groups * per;
    const item = pick(COUNT, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Sebanyak ' + total + ' ' + item.n + ' dibagi rata kepada ' + groups + ' anak. Setiap anak mendapat berapa ' + item.n + '?',
      speak: 'Sebanyak ' + total + ' ' + item.n + ' dibagi rata kepada ' + groups + ' anak. Setiap anak mendapat berapa?',
      correct: O.n(per), wrong: wrongNums(per, 3, { rng: rng, near: 2, min: 1, max: total }),
      explain: total + ' ÷ ' + groups + ' = ' + per + '. Setiap anak mendapat ' + per + ' ' + item.n + '.'
    });
  }

  function evenOdd(rng) {
    const want = pick(['ganjil', 'genap'], rng);
    let correct;
    if (want === 'ganjil') correct = randInt(6, 49, rng) * 2 + 1; else correct = randInt(6, 49, rng) * 2;
    const wrong = [];
    const guardMax = 100;
    let guard = 0;
    while (wrong.length < 3 && guard++ < guardMax) {
      const v = want === 'ganjil' ? randInt(6, 49, rng) * 2 : randInt(6, 49, rng) * 2 + 1;
      if (v !== correct && wrong.indexOf(v) === -1) wrong.push(v);
    }
    return choiceQ({
      rng: rng,
      prompt: 'Mana bilangan ' + want + '?',
      speak: 'Mana bilangan ' + want + '?',
      correct: O.n(correct), wrong: wrong.map(function (v) { return O.n(v); }),
      explain: correct + ' adalah bilangan ' + want + '. ' + (want === 'genap' ? 'Bilangan genap habis dibagi 2.' : 'Bilangan ganjil bersisa 1 jika dibagi 2.') + ' Contoh lain: ' + wrong.join(', ') + ' bukan ' + want + '.'
    });
  }

  function fractionCut(rng) {
    const d = pick([2, 3, 4, 5, 6, 8], rng);
    const denoms = [];
    [d + 1, d + 2, d + 3, d > 2 ? d - 1 : 0].forEach(function (x) {
      if (denoms.length < 3 && x >= 2 && denoms.indexOf(x) === -1) denoms.push(x);
    });
    const opts = [O.t('1/' + d, 'satu per ' + d)].concat(denoms.map(function (x) { return O.t('1/' + x, 'satu per ' + x); }));
    return choiceQ({
      rng: rng,
      prompt: 'Sebuah kue dipotong menjadi ' + d + ' bagian sama besar. Satu bagian bernilai pecahan ...',
      speak: 'Sebuah kue dipotong menjadi ' + d + ' bagian yang sama besar. Satu bagian bernilai pecahan berapa?',
      correct: opts[0], wrong: opts.slice(1), cols: 4,
      explain: 'Satu bagian dari ' + d + ' bagian sama besar ditulis 1/' + d + '.'
    });
  }

  function compareUnitFraction(rng) {
    const dens = sample([2, 3, 4, 5, 6, 8, 10], 2, rng).sort(function (a, b) { return a - b; });
    const big = dens[0], small = dens[1];
    return choiceQ({
      rng: rng,
      prompt: 'Mana pecahan yang lebih besar?',
      speak: 'Mana pecahan yang lebih besar?',
      correct: O.t('1/' + big, 'satu per ' + big), wrong: [O.t('1/' + small, 'satu per ' + small)],
      explain: 'Semakin banyak potongannya, semakin kecil satu potongnya. Jadi 1/' + big + ' lebih besar daripada 1/' + small + '.'
    });
  }

  function timeConvert(rng) {
    const kind = randInt(0, 2, rng);
    if (kind === 0) {
      const h = randInt(2, 5, rng), ans = h * 60;
      return choiceQ({
        rng: rng, prompt: h + ' jam = ... menit', speak: h + ' jam sama dengan berapa menit?',
        correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 15, min: 30, max: 400 }),
        explain: '1 jam = 60 menit. Jadi ' + h + ' × 60 = ' + ans + ' menit.'
      });
    }
    if (kind === 1) {
      const m = randInt(2, 4, rng), h = Math.floor(m / 2), ans = h * 60 + 30;
      return choiceQ({
        rng: rng, prompt: h + ' jam 30 menit = ... menit', speak: h + ' jam tiga puluh menit sama dengan berapa menit?',
        correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 15, min: 30, max: 300 }),
        explain: h + ' jam = ' + (h * 60) + ' menit. Ditambah 30 menit menjadi ' + ans + ' menit.'
      });
    }
    const d = randInt(2, 5, rng), ans = d * 24;
    return choiceQ({
      rng: rng, prompt: d + ' hari = ... jam', speak: d + ' hari sama dengan berapa jam?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 6, min: 12, max: 160 }),
      explain: '1 hari = 24 jam. Jadi ' + d + ' × 24 = ' + ans + ' jam.'
    });
  }

  function twoStep(rng) {
    const groups = randInt(2, 4, rng), per = randInt(2, 6, rng), eaten = randInt(3, 9, rng);
    const total = groups * per + eaten;
    const left = total - eaten;
    return choiceQ({
      rng: rng,
      prompt: 'Ibu punya ' + total + ' kue. Sebanyak ' + eaten + ' kue dimakan. Sisanya dibagi rata kepada ' + groups + ' anak. Berapa kue untuk setiap anak?',
      speak: 'Ibu punya ' + total + ' kue. Sebanyak ' + eaten + ' kue dimakan. Sisanya dibagi rata kepada ' + groups + ' anak. Berapa kue untuk setiap anak?',
      correct: O.n(per), wrong: wrongNums(per, 3, { rng: rng, near: 2, min: 1, max: left }),
      explain: 'Langkah 1: ' + total + ' − ' + eaten + ' = ' + left + '. Langkah 2: ' + left + ' ÷ ' + groups + ' = ' + per + '. Setiap anak mendapat ' + per + ' kue.'
    });
  }

  function moneyB(rng) {
    const price = pick([2000, 3000, 4000, 5000], rng), n = randInt(2, 5, rng), total = price * n;
    const wrongVals = [];
    [total + price, total - price, total + 1000, total - 1000, total + 2000].forEach(function (v) {
      if (wrongVals.length < 3 && v > 0 && v !== total && wrongVals.indexOf(v) === -1) wrongVals.push(v);
    });
    const rp = function (v) { return O.t(rupiah(v), v.toLocaleString('id-ID') + ' rupiah'); };
    return choiceQ({
      rng: rng,
      prompt: 'Harga satu pensil ' + rupiah(price) + '. Berapa harga ' + n + ' pensil?',
      speak: 'Harga satu pensil ' + price.toLocaleString('id-ID') + ' rupiah. Berapa harga ' + n + ' pensil?',
      correct: rp(total), wrong: wrongVals.map(rp), cols: 2,
      explain: n + ' × ' + rupiah(price) + ' = ' + rupiah(total) + '.'
    });
  }

  function clock24(rng) {
    const h = randInt(13, 21, rng), m = pick([0, 15, 30, 45], rng), h12 = h - 12;
    const cands = [h12 + 1, h12 - 1, h12 + 2].filter(function (x) { return x >= 1 && x <= 12 && x !== h12; });
    const wrong = [];
    for (let i = 0; i < cands.length && wrong.length < 3; i++) {
      if (wrong.indexOf(cands[i]) === -1) wrong.push(cands[i]);
    }
    let extra = 3;
    while (wrong.length < 3) { if (wrong.indexOf(extra) === -1 && extra !== h12) wrong.push(extra); extra++; }
    const lbl = function (x) { return x + '.' + String(m).padStart(2, '0'); };
    return choiceQ({
      rng: rng,
      prompt: 'Pukul ' + timeLabel(h, m) + ' sama dengan pukul ...',
      speak: m === 0 ? 'Pukul ' + h + ' tepat. Sama dengan pukul berapa?' : 'Pukul ' + h + ' lewat ' + m + ' menit. Sama dengan pukul berapa?',
      correct: O.t(lbl(h12)), wrong: wrong.map(function (x) { return O.t(lbl(x)); }),
      explain: 'Pukul ' + timeLabel(h, m) + ' dikurangi 12 jam menjadi pukul ' + lbl(h12) + ' sore.'
    });
  }

  function genB(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.3) return addWordB(rng);
      if (r < 0.55) return subWordB(rng);
      if (r < 0.8) return numberBond(rng);
      return skipCount(rng, 1);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.25) return multGroups(rng, false);
      if (r < 0.45) return divShare(rng);
      if (r < 0.62) return evenOdd(rng);
      if (r < 0.78) return fractionCut(rng);
      if (r < 0.9) return compareUnitFraction(rng);
      return timeConvert(rng);
    }
    const r = rng();
    if (r < 0.3) return twoStep(rng);
    if (r < 0.5) return multGroups(rng, true);
    if (r < 0.7) return moneyB(rng);
    if (r < 0.86) return clock24(rng);
    return skipCount(rng, 2);
  }

  /* ================= BAND C ================= */

  function addBig(rng) {
    const a = randInt(120, 680, rng), b = randInt(45, 299, rng), ans = a + b;
    return choiceQ({
      rng: rng, prompt: a + ' + ' + b + ' = ...', speak: 'Berapa hasil dari ' + a + ' ditambah ' + b + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 12, min: 100, max: 1100 }),
      explain: a + ' + ' + b + ' = ' + ans + '. Periksa satuan, puluhan, lalu ratusan.'
    });
  }

  function subBig(rng) {
    const a = randInt(320, 950, rng), b = randInt(45, 299, rng), ans = a - b;
    if (ans < 20) return subBig(rng);
    return choiceQ({
      rng: rng, prompt: a + ' − ' + b + ' = ...', speak: 'Berapa hasil dari ' + a + ' dikurangi ' + b + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 12, min: 10, max: 980 }),
      explain: a + ' − ' + b + ' = ' + ans + '. Kamu bisa meminjam pada puluhan atau ratusan.'
    });
  }

  function mul2x1(rng) {
    const a = randInt(12, 49, rng), b = randInt(3, 9, rng), ans = a * b;
    const tens = Math.floor(a / 10) * 10, ones = a % 10;
    return choiceQ({
      rng: rng, prompt: a + ' × ' + b + ' = ...', speak: 'Berapa hasil dari ' + a + ' dikali ' + b + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 9, min: 20, max: 520 }),
      explain: a + ' × ' + b + ' = (' + tens + ' × ' + b + ') + (' + ones + ' × ' + b + ') = ' + (tens * b) + ' + ' + (ones * b) + ' = ' + ans + '.'
    });
  }

  function divExact(rng) {
    const d = randInt(3, 9, rng), q = randInt(3, 12, rng), n = d * q;
    return choiceQ({
      rng: rng, prompt: n + ' ÷ ' + d + ' = ...', speak: 'Berapa hasil dari ' + n + ' dibagi ' + d + '?',
      correct: O.n(q), wrong: wrongNums(q, 3, { rng: rng, near: 3, min: 1, max: 22 }),
      explain: 'Karena ' + d + ' × ' + q + ' = ' + n + ', maka ' + n + ' ÷ ' + d + ' = ' + q + '.'
    });
  }

  function fracAdd(rng) {
    const dens = [5, 7, 8, 9, 11, 13];
    for (let attempt = 0; attempt < 30; attempt++) {
      const c = pick(dens, rng), a = randInt(1, c - 2, rng), b = randInt(1, c - a, rng), num = a + b;
      if (gcd(num, c) !== 1) continue;
      const fr = function (x, y) { return O.t(x + '/' + y, x + ' per ' + y); };
      const wrong = [[num, c * 2], [num + 1, c], [num === 2 ? num + 2 : num - 1, c], [a + b + 2, c]];
      const seen = new Set([num + '/' + c]);
      const w = [];
      for (let i = 0; i < wrong.length && w.length < 3; i++) {
        const key = wrong[i][0] + '/' + wrong[i][1];
        if (seen.has(key)) continue;
        seen.add(key); w.push(fr(wrong[i][0], wrong[i][1]));
      }
      return choiceQ({
        rng: rng,
        prompt: a + '/' + c + ' + ' + b + '/' + c + ' = ...',
        speak: 'Berapa ' + a + ' per ' + c + ' ditambah ' + b + ' per ' + c + '?',
        correct: fr(num, c), wrong: w, cols: 2,
        explain: 'Penyebutnya sama, jadi jumlahkan pembilangnya: ' + a + ' + ' + b + ' = ' + num + '. Hasilnya ' + num + '/' + c + '.'
      });
    }
    return fracAdd(rng);
  }

  function decAddSub(rng) {
    const isAdd = rng() < 0.5;
    let a, b, ans;
    if (isAdd) {
      a = randInt(12, 85, rng); b = randInt(11, 49, rng); ans = a + b;
    } else {
      a = randInt(45, 95, rng); b = randInt(11, a - 10, rng); ans = a - b;
    }
    const opt = function (v) { return O.t(decLabel(v), decSpeak(v)); };
    const cands = [ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2].filter(function (v) { return v > 0 && v !== ans; });
    const wrong = [];
    for (let i = 0; i < cands.length && wrong.length < 3; i++) {
      if (!wrong.some(function (w) { return w.label === decLabel(cands[i]); })) wrong.push(opt(cands[i]));
    }
    return choiceQ({
      rng: rng,
      prompt: decLabel(a) + (isAdd ? ' + ' : ' − ') + decLabel(b) + ' = ...',
      speak: decSpeak(a) + (isAdd ? ' ditambah ' : ' dikurangi ') + decSpeak(b) + '. Berapa hasilnya?',
      correct: opt(ans), wrong: wrong, cols: 2,
      explain: 'Sejajarkan komanya, lalu ' + (isAdd ? 'jumlahkan' : 'kurangkan') + ': ' + decLabel(a) + (isAdd ? ' + ' : ' − ') + decLabel(b) + ' = ' + decLabel(ans) + '.'
    });
  }

  function percentOf(rng) {
    const p = pick([50, 25, 20, 10], rng);
    const base = pick([40, 60, 80, 100, 120, 160, 200, 240, 300, 400], rng);
    const ans = base * p / 100;
    return choiceQ({
      rng: rng, prompt: 'Berapa ' + p + '% dari ' + base + '?', speak: 'Berapa ' + p + ' persen dari ' + base + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(3, Math.round(ans * 0.2)), min: 1, max: base + 30 }),
      explain: p + '% = ' + p + '/100. Jadi ' + p + '/100 × ' + base + ' = ' + ans + '.'
    });
  }

  function averageOf(rng) {
    const n = pick([3, 4], rng), mean = randInt(12, 45, rng);
    const vals = [], devs = [];
    let sumDev = 0;
    for (let i = 0; i < n - 1; i++) {
      let dev = randInt(-5, 5, rng);
      if (sumDev + dev > 8 || sumDev + dev < -8) dev = -Math.sign(sumDev || 1) * randInt(1, 3, rng);
      devs.push(dev); sumDev += dev;
    }
    const lastDev = -sumDev;
    if (mean + lastDev < 3) return averageOf(rng);
    devs.push(lastDev);
    devs.forEach(function (d) { vals.push(mean + d); });
    const sorted = vals.slice();
    return choiceQ({
      rng: rng, prompt: 'Rata-rata dari ' + sorted.join(', ') + ' adalah ...', speak: 'Berapa rata-rata dari bilangan ' + sorted.join(', ') + '?',
      correct: O.n(mean), wrong: wrongNums(mean, 3, { rng: rng, near: 4, min: 1, max: 90 }),
      explain: 'Jumlah semua bilangan = ' + (mean * n) + '. Banyak data = ' + n + '. Rata-rata = ' + (mean * n) + ' ÷ ' + n + ' = ' + mean + '.'
    });
  }

  function fpbOf(rng) {
    const pair = pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7]], rng);
    const k = randInt(3, 9, rng), a = pair[0] * k, b = pair[1] * k;
    return choiceQ({
      rng: rng, prompt: 'Faktor persekutuan terbesar (FPB) dari ' + a + ' dan ' + b + ' adalah ...',
      speak: 'Berapa faktor persekutuan terbesar dari ' + a + ' dan ' + b + '?',
      correct: O.n(k), wrong: wrongNums(k, 3, { rng: rng, near: Math.max(2, Math.floor(k / 2)), min: 1, max: Math.max(a, b) }),
      explanation: '', explain: a + ' = ' + pair[0] + ' × ' + k + ' dan ' + b + ' = ' + pair[1] + ' × ' + k + '. Karena ' + pair[0] + ' dan ' + pair[1] + ' tidak punya faktor persekutuan selain 1, FPB-nya adalah ' + k + '.'
    });
  }

  function ratioOf(rng) {
    const pair = pick([[2, 3], [3, 4], [2, 5], [3, 5], [1, 3], [4, 5]], rng);
    const k = randInt(3, 8, rng), total = (pair[0] + pair[1]) * k, ans = pair[0] * k;
    return choiceQ({
      rng: rng,
      prompt: 'Perbandingan kelereng Andi dan Budi adalah ' + pair[0] + ' : ' + pair[1] + '. Jika jumlah kelereng mereka ' + total + ', berapa kelereng Andi?',
      speak: 'Perbandingan kelereng Andi dan Budi adalah ' + pair[0] + ' banding ' + pair[1] + '. Jika jumlah kelereng mereka ' + total + ', berapa kelereng Andi?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 4, min: 1, max: total }),
      explain: 'Jumlah perbandingan = ' + (pair[0] + pair[1]) + '. Satu bagian = ' + total + ' ÷ ' + (pair[0] + pair[1]) + ' = ' + k + '. Kelereng Andi = ' + pair[0] + ' × ' + k + ' = ' + ans + '.'
    });
  }

  function speedC(rng) {
    const v = randInt(3, 9, rng) * 10, t = randInt(2, 5, rng), d = v * t;
    return choiceQ({
      rng: rng, prompt: 'Sebuah mobil menempuh jarak ' + d + ' km dalam ' + t + ' jam. Berapa kecepatan rata-ratanya?',
      speak: 'Sebuah mobil menempuh jarak ' + d + ' kilometer dalam ' + t + ' jam. Berapa kecepatan rata-ratanya dalam kilometer per jam?',
      correct: O.n(v, ' km/jam'), wrong: wrongNums(v, 3, { rng: rng, near: 15, min: 10, max: 150, suffix: ' km/jam' }),
      explain: 'Kecepatan = jarak ÷ waktu = ' + d + ' ÷ ' + t + ' = ' + v + ' km/jam.'
    });
  }

  function linearEq(rng, useSub) {
    const a = randInt(2, 6, rng), x = randInt(2, 9, rng);
    let b, c;
    if (useSub) {
      b = randInt(1, Math.max(1, a * x - 2), rng); c = a * x - b;
      return choiceQ({
        rng: rng, prompt: 'Jika ' + a + 'x − ' + b + ' = ' + c + ', maka x = ...',
        speak: 'Jika ' + a + ' x dikurangi ' + b + ' sama dengan ' + c + ', maka x sama dengan berapa?',
        correct: O.n(x), wrong: wrongNums(x, 3, { rng: rng, near: 2, min: 0, max: 20 }),
        explain: a + 'x = ' + c + ' + ' + b + ' = ' + (c + b) + '. Jadi x = ' + (c + b) + ' ÷ ' + a + ' = ' + x + '.'
      });
    }
    b = randInt(1, 12, rng); c = a * x + b;
    return choiceQ({
      rng: rng, prompt: 'Jika ' + a + 'x + ' + b + ' = ' + c + ', maka x = ...',
      speak: 'Jika ' + a + ' x ditambah ' + b + ' sama dengan ' + c + ', maka x sama dengan berapa?',
      correct: O.n(x), wrong: wrongNums(x, 3, { rng: rng, near: 2, min: 0, max: 20 }),
      explain: a + 'x = ' + c + ' − ' + b + ' = ' + (c - b) + '. Jadi x = ' + (c - b) + ' ÷ ' + a + ' = ' + x + '.'
    });
  }

  function triangleArea(rng) {
    const a = randInt(2, 8, rng) * 2, t = randInt(3, 12, rng), ans = a * t / 2;
    return choiceQ({
      rng: rng, prompt: 'Sebuah segitiga memiliki alas ' + a + ' cm dan tinggi ' + t + ' cm. Berapa luasnya?',
      speak: 'Sebuah segitiga memiliki alas ' + a + ' sentimeter dan tinggi ' + t + ' sentimeter. Berapa luasnya?',
      correct: O.n(ans, ' cm²'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(3, Math.round(ans / 3)), min: 2, max: a * t + 20, suffix: ' cm²' }),
      explain: 'Luas = ½ × alas × tinggi = ½ × ' + a + ' × ' + t + ' = ' + ans + ' cm².'
    });
  }

  function kpkOf(rng) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const a = randInt(4, 12, rng), b = randInt(6, 15, rng);
      if (a === b) continue;
      const g = gcd(a, b), lcm = a / g * b;
      if (lcm <= 120 && lcm !== a && lcm !== b) {
        return choiceQ({
          rng: rng, prompt: 'Kelipatan persekutuan terkecil (KPK) dari ' + a + ' dan ' + b + ' adalah ...',
          speak: 'Berapa kelipatan persekutuan terkecil dari ' + a + ' dan ' + b + '?',
          correct: O.n(lcm), wrong: wrongNums(lcm, 3, { rng: rng, near: Math.max(4, Math.round(lcm / 5)), min: 2, max: lcm + 30 }),
          explain: 'KPK = (' + a + ' × ' + b + ') ÷ FPB = ' + (a * b) + ' ÷ ' + g + ' = ' + lcm + '.'
        });
      }
    }
    return kpkOf(rng);
  }

  function diceProb(rng) {
    const cases = [
      { name: 'angka genap', n: 3 }, { name: 'angka ganjil', n: 3 }, { name: 'angka lebih dari 4', n: 2 },
      { name: 'angka kurang dari 3', n: 2 }, { name: 'angka kelipatan 3', n: 2 }, { name: 'angka prima', n: 3 },
      { name: 'angka 6', n: 1 }, { name: 'angka lebih dari 2', n: 4 }
    ];
    const cs = pick(cases, rng);
    const n = cs.n, d = 6, f = frac(n, d);
    const cands = [[1, 6], [1, 3], [1, 2], [2, 3], [3, 4], [1, 4], [5, 6], [2, 5]];
    const seen = new Set([f]);
    const wrong = [];
    shuffle(cands, rng);
    for (let i = 0; i < cands.length && wrong.length < 3; i++) {
      const x = cands[i][0], y = cands[i][1];
      if (frac(x, y) === f || fracValueEq(x, y, n, d)) continue;
      const label = frac(x, y);
      if (seen.has(label)) continue;
      seen.add(label); wrong.push(O.t(label, fracSpeak(x, y)));
    }
    return choiceQ({
      rng: rng, prompt: 'Sebuah dadu dilempar satu kali. Peluang muncul ' + cs.name + ' adalah ...',
      speak: 'Sebuah dadu dilempar satu kali. Berapa peluang muncul ' + cs.name + '?',
      correct: O.t(f, fracSpeak(parseInt(f.split('/')[0], 10), parseInt(f.split('/')[1], 10))),
      wrong: wrong, cols: 2,
      explain: 'Ada ' + n + ' hasil yang diinginkan dari 6 kemungkinan. Peluangnya = ' + n + '/6 = ' + f + '.'
    });
  }

  function speedTwoStep(rng) {
    const t = randInt(2, 4, rng), speed = randInt(4, 8, rng) * 10, d = speed * t, start = randInt(6, 9, rng), end = start + t;
    return choiceQ({
      rng: rng,
      prompt: 'Sebuah bus berangkat pukul ' + start + '.00 dan tiba pukul ' + end + '.00. Jika jarak yang ditempuh ' + d + ' km, berapa kecepatan rata-ratanya?',
      speak: 'Sebuah bus berangkat pukul ' + start + ' tepat dan tiba pukul ' + end + ' tepat. Jika jarak yang ditempuh ' + d + ' kilometer, berapa kecepatan rata-ratanya?',
      correct: O.n(speed, ' km/jam'), wrong: wrongNums(speed, 3, { rng: rng, near: 15, min: 10, max: 160, suffix: ' km/jam' }),
      explain: 'Lama perjalanan = ' + end + ' − ' + start + ' = ' + t + ' jam. Kecepatan = ' + d + ' ÷ ' + t + ' = ' + speed + ' km/jam.'
    });
  }

  function genC(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.18) return addBig(rng);
      if (r < 0.36) return subBig(rng);
      if (r < 0.54) return mul2x1(rng);
      if (r < 0.7) return divExact(rng);
      if (r < 0.86) return fracAdd(rng);
      return decAddSub(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.22) return percentOf(rng);
      if (r < 0.42) return averageOf(rng);
      if (r < 0.6) return fpbOf(rng);
      if (r < 0.78) return ratioOf(rng);
      return speedC(rng);
    }
    const r = rng();
    if (r < 0.2) return linearEq(rng, false);
    if (r < 0.38) return linearEq(rng, true);
    if (r < 0.56) return triangleArea(rng);
    if (r < 0.72) return kpkOf(rng);
    if (r < 0.87) return diceProb(rng);
    return speedTwoStep(rng);
  }

  /* ================= BAND D ================= */

  function intArith(rng) {
    const kind = pick(['add', 'sub', 'mul', 'div'], rng);
    const wrongOf = function (ans) {
      const c = O.n(ans).label;
      return numOptions(ans, rng, { count: 4, near: 5 }).filter(function (o) { return o.label !== c; });
    };
    if (kind === 'add') {
      let a, b;
      if (rng() < 0.5) { a = -randInt(3, 15, rng); b = randInt(3, 18, rng); } else { a = randInt(3, 18, rng); b = -randInt(3, 15, rng); }
      const ans = a + b;
      return choiceQ({
        rng: rng, prompt: signed(a) + ' + ' + signed(b) + ' = ...', speak: 'Berapa hasil dari ' + sp(a) + ' ditambah ' + sp(b) + '?',
        correct: O.n(ans), wrong: wrongOf(ans), explain: signed(a) + ' + ' + signed(b) + ' = ' + signed(ans) + '. Perhatikan tanda positif dan negatif.'
      });
    }
    if (kind === 'sub') {
      const a = randInt(-12, 12, rng), b = rng() < 0.5 ? -randInt(2, 15, rng) : randInt(2, 15, rng), ans = a - b;
      return choiceQ({
        rng: rng, prompt: signed(a) + ' − ' + (b < 0 ? '(' + signed(b) + ')' : b) + ' = ...',
        speak: 'Berapa hasil dari ' + sp(a) + ' dikurangi ' + sp(b) + '?',
        correct: O.n(ans), wrong: wrongOf(ans), explain: 'Mengurangi bilangan negatif sama dengan menambah: ' + signed(a) + ' − (' + signed(b) + ') = ' + signed(a) + ' + ' + Math.abs(b) + ' = ' + signed(ans) + '.'
      });
    }
    if (kind === 'mul') {
      const a = (rng() < 0.5 ? -1 : 1) * randInt(2, 9, rng), b = (rng() < 0.75 ? -1 : 1) * randInt(2, 9, rng);
      const ans = a * b;
      return choiceQ({
        rng: rng, prompt: '(' + signed(a) + ') × ' + (b < 0 ? '(' + signed(b) + ')' : b) + ' = ...',
        speak: 'Berapa hasil dari ' + sp(a) + ' dikali ' + sp(b) + '?',
        correct: O.n(ans), wrong: wrongOf(ans),
        explain: 'Tanda berbeda menghasilkan negatif, tanda sama menghasilkan positif. ' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(ans) + ', jadi hasilnya ' + signed(ans) + '.'
      });
    }
    const b = randInt(2, 9, rng), q = (rng() < 0.5 ? -1 : 1) * randInt(2, 10, rng), a = b * q, ans = q;
    return choiceQ({
      rng: rng, prompt: signed(a) + ' ÷ ' + b + ' = ...', speak: 'Berapa hasil dari ' + sp(a) + ' dibagi ' + b + '?',
      correct: O.n(ans), wrong: wrongOf(ans), explain: 'Karena ' + b + ' × ' + signed(ans) + ' = ' + signed(a) + ', maka ' + signed(a) + ' ÷ ' + b + ' = ' + signed(ans) + '.'
    });
  }

  function linearBothSides(rng) {
    const x = randInt(2, 9, rng), a = randInt(3, 7, rng), d = randInt(1, a - 1, rng), b = randInt(1, 12, rng);
    const c = (a - d) * x + b;
    return choiceQ({
      rng: rng,
      prompt: 'Jika ' + a + 'x + ' + b + ' = ' + d + 'x + ' + c + ', maka x = ...',
      speak: 'Jika ' + a + ' x ditambah ' + b + ' sama dengan ' + d + ' x ditambah ' + c + ', maka x sama dengan berapa?',
      correct: O.n(x), wrong: wrongNums(x, 3, { rng: rng, near: 2, min: 0, max: 20 }),
      explain: 'Kumpulkan x di satu ruas: ' + a + 'x − ' + d + 'x = ' + c + ' − ' + b + ', sehingga ' + (a - d) + 'x = ' + ((a - d) * x) + '. Jadi x = ' + x + '.'
    });
  }

  function discountD(rng) {
    const price = pick([40000, 60000, 80000, 100000, 120000, 150000, 200000], rng);
    const disc = pick([10, 20, 25, 50], rng);
    const amount = price * disc / 100, pay = price - amount;
    const otherDisc = [10, 20, 25, 50].filter(function (d) { return d !== disc; });
    const wrong = otherDisc.map(function (d) { return O.t(rupiah(price - price * d / 100), (price - price * d / 100).toLocaleString('id-ID') + ' rupiah'); });
    return choiceQ({
      rng: rng,
      prompt: 'Harga sebuah buku ' + rupiah(price) + '. Toko memberi diskon ' + disc + '%. Berapa harga yang harus dibayar?',
      speak: 'Harga sebuah buku ' + price.toLocaleString('id-ID') + ' rupiah. Toko memberi diskon ' + disc + ' persen. Berapa harga yang harus dibayar?',
      correct: O.t(rupiah(pay), pay.toLocaleString('id-ID') + ' rupiah'), wrong: wrong, cols: 2,
      explain: 'Diskon = ' + disc + '% × ' + rupiah(price) + ' = ' + rupiah(amount) + '. Harga bayar = ' + rupiah(price) + ' − ' + rupiah(amount) + ' = ' + rupiah(pay) + '.'
    });
  }

  function exponentD(rng) {
    const base = randInt(2, 5, rng), e = randInt(2, 5, rng), ans = Math.pow(base, e);
    const sup = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷'][e] || ('^' + e);
    return choiceQ({
      rng: rng, prompt: 'Berapa nilai dari ' + base + sup + '?', speak: 'Berapa nilai dari ' + base + ' pangkat ' + e + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(ans / 3)), min: 1, max: ans + 30 }),
      explain: base + sup + ' = ' + Array(e).fill(base).join(' × ') + ' = ' + ans + '.'
    });
  }

  function functionValue(rng) {
    const a = randInt(2, 6, rng), b = randInt(1, 12, rng), x = randInt(2, 9, rng), ans = a * x + b;
    return choiceQ({
      rng: rng, prompt: 'Diketahui fungsi f(x) = ' + a + 'x + ' + b + '. Berapa nilai f(' + x + ')?',
      speak: 'Diketahui fungsi f x sama dengan ' + a + ' x ditambah ' + b + '. Berapa nilai f x untuk x sama dengan ' + x + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 4, min: 1, max: ans + 20 }),
      explain: 'Substitusi x = ' + x + ': f(' + x + ') = ' + a + ' × ' + x + ' + ' + b + ' = ' + (a * x) + ' + ' + b + ' = ' + ans + '.'
    });
  }

  function linearSystem(rng, askProduct) {
    let x = randInt(5, 14, rng), y = randInt(2, x - 2, rng);
    if (x <= y) y = 2;
    const s = x + y, d = x - y;
    if (askProduct) {
      return choiceQ({
        rng: rng, prompt: 'Diketahui x + y = ' + s + ' dan x − y = ' + d + '. Berapa nilai x × y?',
        speak: 'Diketahui x ditambah y sama dengan ' + s + ' dan x dikurangi y sama dengan ' + d + '. Berapa nilai x dikali y?',
        correct: O.n(x * y), wrong: wrongNums(x * y, 3, { rng: rng, near: 6, min: 1, max: x * y + 30 }),
        explain: 'Tambahkan kedua persamaan: 2x = ' + (s + d) + ', jadi x = ' + x + '. Lalu y = ' + s + ' − ' + x + ' = ' + y + '. Jadi x × y = ' + x + ' × ' + y + ' = ' + (x * y) + '.'
      });
    }
    return choiceQ({
      rng: rng, prompt: 'Diketahui x + y = ' + s + ' dan x − y = ' + d + '. Berapa nilai x?',
      speak: 'Diketahui x ditambah y sama dengan ' + s + ' dan x dikurangi y sama dengan ' + d + '. Berapa nilai x?',
      correct: O.n(x), wrong: wrongNums(x, 3, { rng: rng, near: 2, min: 1, max: s + 5 }),
      explain: 'Tambahkan kedua persamaan: (x + y) + (x − y) = ' + s + ' + ' + d + ', jadi 2x = ' + (s + d) + ' dan x = ' + x + '.'
    });
  }

  function quadraticRoots(rng) {
    const p = randInt(1, 6, rng);
    let q = randInt(2, 8, rng);
    if (q === p) q = p + 1;
    const lo = Math.min(p, q), hi = Math.max(p, q);
    const sum = p + q, prod = p * q;
    const seen = new Set([lo + ',' + hi]), wrong = [];
    let guard = 0;
    while (wrong.length < 3 && guard++ < 80) {
      const a = randInt(1, 9, rng), b = randInt(1, 9, rng);
      if (a === b) continue;
      const l = Math.min(a, b), h = Math.max(a, b), key = l + ',' + h;
      if (seen.has(key)) continue;
      seen.add(key); wrong.push(l + ' dan ' + h);
    }
    return choiceQ({
      rng: rng, prompt: 'Akar-akar persamaan x² − ' + sum + 'x + ' + prod + ' = 0 adalah ...',
      speak: 'Akar-akar persamaan x kuadrat dikurangi ' + sum + ' x ditambah ' + prod + ' sama dengan nol adalah?',
      correct: O.t(lo + ' dan ' + hi), wrong: wrong.map(function (s) { return O.t(s); }), cols: 2,
      explain: 'Faktorkan: (x − ' + p + ')(x − ' + q + ') = 0. Jadi x = ' + p + ' atau x = ' + q + '.'
    });
  }

  function pythagoras(rng) {
    const tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]], rng);
    const a = tr[0], b = tr[1], c = tr[2];
    const swap = rng() < 0.5;
    const s1 = swap ? b : a, s2 = swap ? a : b;
    return choiceQ({
      rng: rng, prompt: 'Sebuah segitiga siku-siku memiliki panjang sisi tegak ' + s1 + ' cm dan ' + s2 + ' cm. Berapa panjang sisi miringnya?',
      speak: 'Sebuah segitiga siku-siku memiliki panjang sisi tegak ' + s1 + ' sentimeter dan ' + s2 + ' sentimeter. Berapa panjang sisi miringnya?',
      correct: O.n(c, ' cm'), wrong: wrongNums(c, 3, { rng: rng, near: 3, min: 3, max: c + 15, suffix: ' cm' }),
      explain: 'Teorema Pythagoras: c² = ' + s1 + '² + ' + s2 + '² = ' + (s1 * s1) + ' + ' + (s2 * s2) + ' = ' + (c * c) + '. Jadi c = ' + c + ' cm.'
    });
  }

  function medianOf(rng) {
    const n = 5, ans = randInt(10, 30, rng);
    const lows = sample([2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (x) { return x < ans; }), 2, rng);
    const highs = sample([12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50].filter(function (x) { return x > ans; }), 2, rng);
    if (lows.length < 2 || highs.length < 2) return medianOf(rng);
    const data = lows.concat([ans], highs);
    return choiceQ({
      rng: rng, prompt: 'Median dari data ' + data.join(', ') + ' adalah ...',
      speak: 'Berapa median dari data ' + data.join(', ') + '?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 4, min: 1, max: 55 }),
      explain: 'Data sudah terurut: ' + data.join(', ') + '. Karena ada 5 data, median adalah data ke-3, yaitu ' + ans + '.'
    });
  }

  function marbleProb(rng) {
    const r = randInt(2, 7, rng), b = randInt(2, 8, rng), total = r + b;
    const f = frac(r, total);
    const parts = f.split('/');
    const cands = [[b, total], [r, total + 1], [r, total - 1], [r + 1, total], [1, total]];
    const seen = new Set([f]), wrong = [];
    for (let i = 0; i < cands.length && wrong.length < 3; i++) {
      const n = cands[i][0], d = cands[i][1];
      if (n <= 0 || d <= 0 || fracValueEq(n, d, r, total)) continue;
      const label = frac(n, d);
      if (seen.has(label)) continue;
      seen.add(label); wrong.push(O.t(label, fracSpeak(parseInt(label.split('/')[0], 10), parseInt(label.split('/')[1], 10))));
    }
    return choiceQ({
      rng: rng,
      prompt: 'Dalam sebuah kantong terdapat ' + r + ' kelereng merah dan ' + b + ' kelereng biru. Satu kelereng diambil secara acak. Peluang terambil kelereng merah adalah ...',
      speak: 'Dalam sebuah kantong terdapat ' + r + ' kelereng merah dan ' + b + ' kelereng biru. Satu kelereng diambil secara acak. Berapa peluang terambil kelereng merah?',
      story: true,
      correct: O.t(f, fracSpeak(parseInt(parts[0], 10), parseInt(parts[1], 10))), wrong: wrong, cols: 2,
      explain: 'Jumlah kelereng = ' + r + ' + ' + b + ' = ' + total + '. Peluang merah = ' + r + '/' + total + ' = ' + f + '.'
    });
  }

  function exponentRules(rng) {
    const kind = randInt(0, 2, rng);
    let a, b, ans, prompt, speak, explain;
    if (kind === 0) {
      a = randInt(2, 6, rng); b = randInt(2, 6, rng); ans = a + b;
      prompt = 'Hasil dari x' + '^' + a + ' × x^' + b + ' adalah x pangkat ...';
      speak = 'Hasil dari x pangkat ' + a + ' dikali x pangkat ' + b + ' adalah x pangkat berapa?';
      explain = 'Saat mengalikan pangkat dengan basis sama, jumlahkan pangkatnya: ' + a + ' + ' + b + ' = ' + ans + '.';
    } else if (kind === 1) {
      a = randInt(2, 5, rng); b = randInt(2, 4, rng); ans = a * b;
      prompt = 'Hasil dari (x^' + a + ')^' + b + ' adalah x pangkat ...';
      speak = 'Hasil dari x pangkat ' + a + ' dipangkatkan ' + b + ' adalah x pangkat berapa?';
      explain = 'Pangkat dari pangkat dikalikan: ' + a + ' × ' + b + ' = ' + ans + '.';
    } else {
      a = randInt(5, 10, rng); b = randInt(2, a - 2, rng); ans = a - b;
      prompt = 'Hasil dari x^' + a + ' ÷ x^' + b + ' adalah x pangkat ...';
      speak = 'Hasil dari x pangkat ' + a + ' dibagi x pangkat ' + b + ' adalah x pangkat berapa?';
      explain = 'Saat membagi pangkat dengan basis sama, kurangkan pangkatnya: ' + a + ' − ' + b + ' = ' + ans + '.';
    }
    return choiceQ({
      rng: rng, prompt: prompt, speak: speak,
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 3, min: 0, max: 30 }),
      explain: explain
    });
  }

  function arithNth(rng) {
    const a = randInt(2, 9, rng), d = randInt(2, 7, rng), n = randInt(8, 14, rng), ans = a + (n - 1) * d;
    const first = [a, a + d, a + 2 * d, a + 3 * d];
    return choiceQ({
      rng: rng, prompt: 'Suku ke-' + n + ' dari barisan ' + first.join(', ') + ', ... adalah ...',
      speak: 'Suku ke-' + n + ' dari barisan ' + first.join(', ') + ', dan seterusnya adalah berapa?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: d + 2, min: a, max: ans + 20 }),
      explain: 'Barisan aritmetika dengan suku pertama a = ' + a + ' dan beda d = ' + d + '. Suku ke-n = a + (n − 1)d = ' + a + ' + ' + (n - 1) + ' × ' + d + ' = ' + ans + '.'
    });
  }

  function genD(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.34) return intArith(rng);
      if (r < 0.58) return linearBothSides(rng);
      if (r < 0.82) return discountD(rng);
      return exponentD(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.22) return functionValue(rng);
      if (r < 0.44) return linearSystem(rng, false);
      if (r < 0.64) return quadraticRoots(rng);
      if (r < 0.84) return pythagoras(rng);
      return exponentRules(rng);
    }
    const r = rng();
    if (r < 0.25) return medianOf(rng);
    if (r < 0.5) return marbleProb(rng);
    if (r < 0.72) return arithNth(rng);
    return linearSystem(rng, true);
  }

  JP.register('numbers', 'A', genA);
  JP.register('numbers', 'B', genB);
  JP.register('numbers', 'C', genC);
  JP.register('numbers', 'D', genD);
})(typeof window !== 'undefined' ? window : globalThis);
