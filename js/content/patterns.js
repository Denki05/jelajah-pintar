(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, choiceQ = JP.choiceQ, staticQ = JP.staticQ, pick = JP.pick, shuffle = JP.shuffle,
    sample = JP.sample, randInt = JP.randInt, shape = JP.shape, shapeLabel = JP.shapeLabel,
    COLORS = JP.COLORS, COLOR_KEYS = JP.COLOR_KEYS, SHAPES = JP.SHAPES, gcd = JP.gcd, frac = JP.frac;

  const BASIC_SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle'];
  const PATTERN_TOKENS = [
    ['circle', 'red'], ['circle', 'blue'], ['square', 'yellow'], ['triangle', 'green'], ['star', 'orange'],
    ['heart', 'pink'], ['diamond', 'purple'], ['square', 'red'], ['triangle', 'blue'], ['star', 'purple']
  ];

  function tok(s, c) { return { s: s, c: c, label: shapeLabel(s, c) }; }
  function tokAt(i) { return tok(PATTERN_TOKENS[i][0], PATTERN_TOKENS[i][1]); }

  function randomToken(rng, exclude) {
    const ex = (exclude || []).map(function (t) { return t.label; });
    for (let i = 0; i < 60; i++) {
      const s = pick(BASIC_SHAPES.concat(['diamond', 'oval']), rng), c = pick(COLOR_KEYS, rng);
      const t = tok(s, c);
      if (ex.indexOf(t.label) === -1) return t;
    }
    return tok('circle', 'red');
  }

  function tokHtml(t, size) { return '<span class="seq-shape">' + shape(t.s, t.c, size || 50) + '</span>'; }
  function tokOpt(t, size) { return O.h(t.label, shape(t.s, t.c, size || 60), t.label); }
  function seqTokens(list) {
    return JP.seq(list.map(function (t) { return t === '?' ? '?' : tokHtml(t, 46); }));
  }
  function wrongNums(correct, count, opts) {
    const suffix = (opts && opts.suffix) || '';
    const c = O.n(correct, suffix).label;
    return JP.numOptions(correct, opts.rng, Object.assign({ count: count + 1 }, opts || {})).filter(function (o) { return o.label !== c; });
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
  function longLayout(opts) {
    return opts.every(function (o) { return String(o).length > 22; }) ? 'rows' : 'grid';
  }

  /* ================= BAND A ================= */

  function shapeFind(rng) {
    const s = pick(BASIC_SHAPES, rng), c = pick(COLOR_KEYS, rng);
    const wrongShapes = sample(BASIC_SHAPES.filter(function (x) { return x !== s; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Mana yang berbentuk ' + SHAPES[s] + '?',
      speak: 'Mana gambar yang berbentuk ' + SHAPES[s] + '?',
      correct: O.h(shapeLabel(s, c), shape(s, c, 72), shapeLabel(s, c)),
      wrong: wrongShapes.map(function (x) { return O.h(shapeLabel(x, c), shape(x, c, 72), shapeLabel(x, c)); }),
      explain: 'Bangun yang berbentuk ' + SHAPES[s] + ' adalah ' + shapeLabel(s, c) + '.'
    });
  }

  function colorFind(rng) {
    const c = pick(COLOR_KEYS, rng), s = pick(['circle', 'square', 'triangle', 'star'], rng);
    const wrongColors = sample(COLOR_KEYS.filter(function (x) { return x !== c; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Mana yang berwarna ' + COLORS[c].name + '?',
      speak: 'Mana gambar yang berwarna ' + COLORS[c].name + '?',
      correct: O.h(shapeLabel(s, c), shape(s, c, 72), shapeLabel(s, c)),
      wrong: wrongColors.map(function (x) { return O.h(shapeLabel(s, x), shape(s, x, 72), shapeLabel(s, x)); }),
      explain: 'Warna ' + COLORS[c].name + ' ada pada ' + shapeLabel(s, c) + '.'
    });
  }

  function sameShapeFind(rng) {
    const target = tok(pick(BASIC_SHAPES, rng), pick(COLOR_KEYS, rng));
    const otherColors = COLOR_KEYS.filter(function (c) { return c !== target.c; });
    const correct = tok(target.s, pick(otherColors, rng));
    const wrongShapes = sample(BASIC_SHAPES.filter(function (x) { return x !== target.s; }), 2, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Mana bentuk yang sama dengan gambar ini?',
      speak: 'Mana bentuk yang sama dengan gambar ini?',
      visual: '<div class="v-target-shape">' + shape(target.s, target.c, 104) + '</div>',
      correct: tokOpt(correct, 72),
      wrong: wrongShapes.map(function (x) { return tokOpt(tok(x, pick(COLOR_KEYS, rng)), 72); }),
      explain: 'Bentuknya sama, yaitu ' + SHAPES[target.s] + ', walaupun warnanya berbeda.'
    });
  }

  function sizeCompareA(rng, three) {
    const s = pick(BASIC_SHAPES, rng), c = pick(COLOR_KEYS, rng);
    if (!three) {
      const askBig = rng() < 0.5;
      const big = O.h('bangun besar', shape(s, c, 92), 'bangun besar'), small = O.h('bangun kecil', shape(s, c, 46), 'bangun kecil');
      return choiceQ({
        rng: rng,
        prompt: askBig ? 'Mana yang lebih besar?' : 'Mana yang lebih kecil?',
        speak: askBig ? 'Mana bangun yang lebih besar?' : 'Mana bangun yang lebih kecil?',
        correct: askBig ? big : small, wrong: [askBig ? small : big],
        explain: 'Bangun yang ' + (askBig ? 'lebih besar' : 'lebih kecil') + ' ukurannya tampak ' + (askBig ? 'paling lebar' : 'paling mungil') + '.'
      });
    }
    const sizes = [92, 68, 44];
    const askBig = rng() < 0.5;
    const labels = ['paling besar', 'sedang', 'paling kecil'];
    const opts = sizes.map(function (size, i) { return O.h(labels[i], shape(s, c, size), labels[i]); });
    const correct = askBig ? opts[0] : opts[2];
    return choiceQ({
      rng: rng,
      prompt: askBig ? 'Mana yang paling besar?' : 'Mana yang paling kecil?',
      speak: askBig ? 'Mana bangun yang paling besar?' : 'Mana bangun yang paling kecil?',
      correct: correct, wrong: askBig ? [opts[1], opts[2]] : [opts[0], opts[1]],
      explain: 'Urutan dari yang terbesar: ' + labels.join(', ') + '.'
    });
  }

  function patternAB(rng) {
    const a = tokAt(randInt(0, 9, rng));
    let b = randomToken(rng, [a]);
    const third = randomToken(rng, [a, b]);
    return choiceQ({
      rng: rng,
      prompt: 'Pola bentuk dan warna. Apa yang datang berikutnya?',
      speak: 'Perhatikan polanya. Bentuk dan warna apa yang datang berikutnya?',
      visual: seqTokens([a, b, a, b, '?']),
      correct: tokOpt(a, 60), wrong: [tokOpt(b, 60), tokOpt(third, 60)],
      explain: 'Polanya bergantian: ' + a.label + ', ' + b.label + ', ' + a.label + ', ' + b.label + '. Jadi berikutnya ' + a.label + '.'
    });
  }

  function oddOneOutA(rng) {
    const s = pick(BASIC_SHAPES, rng), c = pick(COLOR_KEYS, rng);
    const byColor = rng() < 0.55;
    let odd;
    if (byColor) {
      odd = tok(s, pick(COLOR_KEYS.filter(function (x) { return x !== c; }), rng));
    } else {
      odd = tok(pick(BASIC_SHAPES.filter(function (x) { return x !== s; }), rng), c);
    }
    const baseLabel = shapeLabel(s, c);
    const baseOpts = [1, 2, 3].map(function (i) { return O.h(baseLabel + ' ' + i, shape(s, c, 64), baseLabel + ' nomor ' + i); });
    return choiceQ({
      rng: rng,
      prompt: 'Mana yang berbeda dari yang lain?',
      speak: 'Mana gambar yang berbeda dari yang lain?',
      correct: O.h(odd.label, shape(odd.s, odd.c, 64), odd.label),
      wrong: baseOpts,
      explain: 'Tiga gambar lainnya sama, yaitu ' + baseLabel + '. Yang berbeda adalah ' + odd.label + '.'
    });
  }

  function patternABC(rng) {
    const a = tokAt(randInt(0, 9, rng));
    const b = randomToken(rng, [a]);
    const c = randomToken(rng, [a, b]);
    const variant = rng() < 0.5;
    const items = variant ? [a, b, c, a, b, c, '?'] : [a, b, c, a, b, '?'];
    const correct = variant ? a : c;
    return choiceQ({
      rng: rng,
      prompt: 'Pola berulang. Apa yang datang berikutnya?',
      speak: 'Perhatikan pola berulang ini. Bentuk dan warna apa yang datang berikutnya?',
      visual: seqTokens(items),
      correct: tokOpt(correct, 60), wrong: [a, b, c].filter(function (t) { return t.label !== correct.label; }).map(function (t) { return tokOpt(t, 60); }),
      explain: 'Polanya berulang setiap tiga gambar: ' + a.label + ', ' + b.label + ', ' + c.label + '. Jadi gambar berikutnya ' + correct.label + '.'
    });
  }

  function patternAAB(rng) {
    const a = tokAt(randInt(0, 9, rng));
    const b = randomToken(rng, [a]);
    const c = randomToken(rng, [a, b]);
    const variant = rng() < 0.5;
    const items = variant ? [a, a, b, a, a, b, a, '?'] : [a, a, b, a, a, '?'];
    const correct = variant ? a : b;
    return choiceQ({
      rng: rng,
      prompt: 'Pola berulang. Apa yang datang berikutnya?',
      speak: 'Perhatikan pola berulang ini. Bentuk dan warna apa yang datang berikutnya?',
      visual: seqTokens(items),
      correct: tokOpt(correct, 60), wrong: [a, b, c].filter(function (t) { return t.label !== correct.label; }).map(function (t) { return tokOpt(t, 60); }),
      explain: 'Polanya berulang: ' + a.label + ', ' + a.label + ', ' + b.label + '. Jadi gambar berikutnya ' + correct.label + '.'
    });
  }

  function growingStars(rng) {
    const star = '<span class="v-star">⭐</span>';
    const groups = [1, 2, 3, 4];
    const seqHtml = JP.seq(groups.slice(0, 3).map(function (n) { return Array(n).fill(star).join(''); }).concat(['?']));
    const opts = [3, 4, 5].map(function (n) { return O.h(n + ' bintang', '<span class="opt-stars">' + Array(n).fill('⭐').join('') + '</span>', n + ' bintang'); });
    return choiceQ({
      rng: rng,
      prompt: 'Pola bertambah. Berapa bintang yang datang berikutnya?',
      speak: 'Perhatikan polanya. Berapa banyak bintang yang datang berikutnya?',
      visual: seqHtml,
      correct: opts[1], wrong: [opts[0], opts[2]],
      explain: 'Banyak bintang bertambah satu: 1, 2, 3, maka berikutnya 4 bintang.'
    });
  }

  function matrixA(rng) {
    const a = tokAt(randInt(0, 9, rng));
    const b = randomToken(rng, [a]);
    const c = randomToken(rng, [a, b]);
    return choiceQ({
      rng: rng,
      prompt: 'Apa yang hilang di kotak?',
      speak: 'Perhatikan kotak-kotak ini. Gambar apa yang hilang?',
      visual: '<div class="v-matrix" style="--cols:2">' +
        '<div class="seq-box">' + tokHtml(a, 48) + '</div><div class="seq-box">' + tokHtml(b, 48) + '</div>' +
        '<div class="seq-box">' + tokHtml(a, 48) + '</div><div class="seq-box is-blank">?</div></div>',
      correct: tokOpt(b, 60), wrong: [tokOpt(a, 60), tokOpt(c, 60)],
      explain: 'Baris bawah sama dengan baris atas. Jadi kotak yang kosong berisi ' + b.label + '.'
    });
  }

  function genA(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.3) return shapeFind(rng);
      if (r < 0.55) return colorFind(rng);
      if (r < 0.8) return sameShapeFind(rng);
      return sizeCompareA(rng, false);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.4) return patternAB(rng);
      if (r < 0.7) return oddOneOutA(rng);
      return sizeCompareA(rng, true);
    }
    const r = rng();
    if (r < 0.3) return patternABC(rng);
    if (r < 0.55) return patternAAB(rng);
    if (r < 0.8) return growingStars(rng);
    return matrixA(rng);
  }

  /* ================= BAND B ================= */

  const SIDE_SHAPES = [['triangle', 3], ['square', 4], ['rectangle', 4], ['pentagon', 5], ['hexagon', 6], ['octagon', 8]];

  function sideCount(rng) {
    const it = pick(SIDE_SHAPES, rng), n = it[1], c = pick(COLOR_KEYS, rng);
    return choiceQ({
      rng: rng,
      prompt: 'Berapa banyak sisi pada bangun ' + SHAPES[it[0]] + '?',
      speak: 'Berapa banyak sisi pada bangun ' + SHAPES[it[0]] + '?',
      visual: '<div class="v-target-shape">' + shape(it[0], c, 104) + '</div>',
      correct: O.n(n), wrong: wrongNums(n, 3, { rng: rng, near: 2, min: 3, max: 9 }),
      explain: 'Bangun ' + SHAPES[it[0]] + ' memiliki ' + n + ' sisi.'
    });
  }

  const RIDDLES = [
    ['Aku memiliki 3 sisi. Aku adalah ...', 'segitiga'], ['Aku memiliki 4 sisi yang sama panjang. Aku adalah ...', 'persegi'],
    ['Aku memiliki 4 sisi; dua pasang sisi berhadapan sama panjang. Aku adalah ...', 'persegi panjang'],
    ['Aku tidak memiliki sudut dan semua titikku sama jauh dari pusat. Aku adalah ...', 'lingkaran'],
    ['Aku memiliki 5 sisi. Aku adalah ...', 'segilima'], ['Aku memiliki 6 sisi. Aku adalah ...', 'segienam'],
    ['Aku memiliki 8 sisi. Aku adalah ...', 'segidelapan'], ['Aku memiliki 4 sisi sama panjang, tetapi posisiku miring seperti berlian. Aku adalah ...', 'belah ketupat']
  ];
  const SHAPE_WORDS = ['segitiga', 'persegi', 'persegi panjang', 'lingkaran', 'segilima', 'segienam', 'segidelapan', 'belah ketupat', 'trapesium', 'oval'];

  function riddleQ(rng) {
    const r = pick(RIDDLES, rng);
    const wrongs = sample(SHAPE_WORDS.filter(function (w) { return w !== r[1]; }), 3, rng);
    return choiceQ({
      rng: rng, prompt: r[0], speak: r[0].replace('Aku adalah ...', 'Aku adalah bangun apa?'),
      correct: O.t(r[1]), wrong: wrongs.map(function (w) { return O.t(w); }), cols: 2,
      explain: 'Bangun yang dimaksud adalah ' + r[1] + '.'
    });
  }

  function numberPatternNext(a, d, rng, ratio) {
    const terms = [a, a + d, a + 2 * d, a + 3 * d];
    const ans = a + 4 * d;
    return choiceQ({
      rng: rng,
      prompt: 'Lengkapi pola bilangan: ' + terms.join(', ') + ', ...',
      speak: 'Lengkapi pola bilangan ini. Bilangan berapa yang datang berikutnya?',
      visual: JP.seq(terms.map(String).concat(['?'])),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(2, Math.abs(d)), min: 0, max: ans + 4 * Math.abs(d) + 10 }),
      explain: 'Setiap bilangan ' + (d >= 0 ? 'bertambah ' + d : 'berkurang ' + Math.abs(d)) + ': ' + terms.join(', ') + ', maka berikutnya ' + ans + '.'
    });
  }

  function genB(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.34) return sideCount(rng);
      if (r < 0.66) return riddleQ(rng);
      const step = pick([2, 3, 4, 5, 10], rng), start = step * randInt(1, 3, rng);
      return numberPatternNext(start, step, rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.38) return fractionVisual(rng);
      if (r < 0.62) return compareUnitFractionB(rng);
      if (r < 0.86) return solidObject(rng);
      return riddleQ(rng);
    }
    const r = rng();
    if (r < 0.32) return unitGridArea(rng);
    if (r < 0.56) return rectanglePerimeter(rng);
    if (r < 0.76) return rectangleArea(rng);
    const start = pick([2, 3], rng), ratio = pick([2, 3], rng);
    return multPattern(start, ratio, rng);
  }

  function fractionVisual(rng) {
    const target = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]], rng);
    const pool = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [4, 5], [2, 4], [1, 6], [5, 6]];
    const wrongs = [];
    shuffle(pool, rng);
    for (let i = 0; i < pool.length && wrongs.length < 3; i++) {
      const p = pool[i];
      if (p[0] * target[1] === target[0] * p[1]) continue;
      if (wrongs.some(function (w) { return w[0] * p[1] === p[0] * w[1]; })) continue;
      wrongs.push(p);
    }
    const col = pick(['blue', 'green', 'purple', 'orange', 'pink'], rng);
    const opt = function (p) {
      const label = p[0] + '/' + p[1];
      return O.h(label, JP.fractionBar(p[1], p[0], col), 'gambar ' + p[0] + ' per ' + p[1]);
    };
    return choiceQ({
      rng: rng,
      prompt: 'Mana gambar yang menunjukkan pecahan ' + target[0] + '/' + target[1] + '?',
      speak: 'Mana gambar yang menunjukkan pecahan ' + target[0] + ' per ' + target[1] + '?',
      correct: opt(target), wrong: wrongs.map(opt), cols: 2,
      explain: 'Pecahan ' + target[0] + '/' + target[1] + ' berarti ' + target[0] + ' bagian diwarnai dari ' + target[1] + ' bagian yang sama besar.'
    });
  }

  function compareUnitFractionB(rng) {
    const dens = sample([2, 3, 4, 5, 6, 8, 10, 12], 2, rng).sort(function (a, b) { return a - b; });
    return choiceQ({
      rng: rng, prompt: 'Mana pecahan yang lebih besar?', speak: 'Mana pecahan yang lebih besar?',
      correct: O.t('1/' + dens[0], 'satu per ' + dens[0]), wrong: [O.t('1/' + dens[1], 'satu per ' + dens[1])],
      explain: 'Jika pembilangnya sama, pecahan dengan penyebut lebih kecil nilainya lebih besar. Jadi 1/' + dens[0] + ' > 1/' + dens[1] + '.'
    });
  }

  const SOLIDS = [
    { name: 'kubus', e: '🎲', thing: 'dadu' }, { name: 'balok', e: '📦', thing: 'kotak kardus' },
    { name: 'tabung', e: '🥫', thing: 'kaleng' }, { name: 'bola', e: '⚽', thing: 'bola sepak' }
  ];

  function solidObject(rng) {
    const target = pick(SOLIDS, rng), wrongs = SOLIDS.filter(function (s) { return s.name !== target.name; });
    return choiceQ({
      rng: rng, prompt: 'Benda mana yang berbentuk ' + target.name + '?', speak: 'Benda mana yang berbentuk ' + target.name + '?',
      correct: O.ec(target.e, target.thing), wrong: wrongs.map(function (s) { return O.ec(s.e, s.thing); }), cols: 4,
      explain: 'Benda berbentuk ' + target.name + ' contohnya ' + target.thing + '.'
    });
  }

  function unitGridArea(rng) {
    const r = randInt(2, 5, rng), c = randInt(3, 6, rng), ans = r * c;
    return choiceQ({
      rng: rng, prompt: 'Berapa luas bangun ini dalam satuan persegi?', speak: 'Berapa luas bangun ini dalam satuan persegi?',
      visual: JP.unitGrid(r, c),
      correct: O.n(ans, ' satuan'), wrong: wrongNums(ans, 3, { rng: rng, near: 3, min: 2, max: 40, suffix: ' satuan' }),
      explain: 'Bangun terdiri dari ' + r + ' baris dan ' + c + ' kolom. Luasnya = ' + r + ' × ' + c + ' = ' + ans + ' satuan persegi.'
    });
  }

  function rectanglePerimeter(rng) {
    const p = randInt(4, 12, rng), l = randInt(2, Math.max(2, p - 1), rng), ans = 2 * (p + l);
    return choiceQ({
      rng: rng, prompt: 'Sebuah persegi panjang memiliki panjang ' + p + ' cm dan lebar ' + l + ' cm. Berapa kelilingnya?',
      speak: 'Sebuah persegi panjang memiliki panjang ' + p + ' sentimeter dan lebar ' + l + ' sentimeter. Berapa kelilingnya?',
      correct: O.n(ans, ' cm'), wrong: wrongNums(ans, 3, { rng: rng, near: 4, min: 4, max: 60, suffix: ' cm' }),
      explain: 'Keliling persegi panjang = 2 × (panjang + lebar) = 2 × (' + p + ' + ' + l + ') = ' + ans + ' cm.'
    });
  }

  function rectangleArea(rng) {
    const p = randInt(4, 12, rng), l = randInt(2, Math.max(2, p - 1), rng), ans = p * l;
    return choiceQ({
      rng: rng, prompt: 'Sebuah persegi panjang memiliki panjang ' + p + ' cm dan lebar ' + l + ' cm. Berapa luasnya?',
      speak: 'Sebuah persegi panjang memiliki panjang ' + p + ' sentimeter dan lebar ' + l + ' sentimeter. Berapa luasnya?',
      correct: O.n(ans, ' cm²'), wrong: wrongNums(ans, 3, { rng: rng, near: 5, min: 2, max: 180, suffix: ' cm²' }),
      explain: 'Luas persegi panjang = panjang × lebar = ' + p + ' × ' + l + ' = ' + ans + ' cm².'
    });
  }

  function multPattern(start, ratio, rng) {
    const terms = [start, start * ratio, start * ratio * ratio, start * ratio * ratio * ratio];
    const ans = terms[3] * ratio;
    return choiceQ({
      rng: rng,
      prompt: 'Lengkapi pola bilangan: ' + terms.join(', ') + ', ...',
      speak: 'Lengkapi pola bilangan ini. Bilangan berapa yang datang berikutnya?',
      visual: JP.seq(terms.map(String).concat(['?'])),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, ans - terms[3]), min: 1, max: ans + terms[3] }),
      explain: 'Setiap bilangan dikali ' + ratio + ': ' + terms.join(', ') + ', maka berikutnya ' + ans + '.'
    });
  }

  /* ================= BAND C ================= */

  function angleType(rng) {
    const kind = pick(['lancip', 'tumpul', 'siku-siku', 'lurus'], rng);
    let deg;
    if (kind === 'lancip') deg = randInt(15, 85, rng);
    else if (kind === 'tumpul') deg = randInt(95, 165, rng);
    else if (kind === 'siku-siku') deg = 90;
    else deg = 180;
    const names = ['lancip', 'siku-siku', 'tumpul', 'lurus'];
    return choiceQ({
      rng: rng, prompt: 'Sudut yang besarnya ' + deg + '° disebut sudut ...', speak: 'Sudut yang besarnya ' + deg + ' derajat disebut sudut apa?',
      correct: O.t(kind), wrong: names.filter(function (x) { return x !== kind; }).map(function (x) { return O.t(x); }), cols: 2,
      explain: 'Sudut lancip kurang dari 90°, sudut siku-siku 90°, sudut tumpul antara 90° dan 180°, sudut lurus 180°. Jadi ' + deg + '° adalah sudut ' + kind + '.'
    });
  }

  const POLYGONS = [[5, 'segilima'], [6, 'segienam'], [7, 'segitujuh'], [8, 'segidelapan'], [9, 'segisembilan'], [10, 'segisepuluh']];

  function polygonName(rng) {
    const target = pick(POLYGONS, rng), others = sample(POLYGONS.filter(function (p) { return p[0] !== target[0]; }), 3, rng);
    return choiceQ({
      rng: rng, prompt: 'Bangun datar yang memiliki ' + target[0] + ' sisi disebut ...', speak: 'Bangun datar yang memiliki ' + target[0] + ' sisi disebut apa?',
      correct: O.t(target[1]), wrong: others.map(function (p) { return O.t(p[1]); }), cols: 2,
      explain: 'Bangun datar dengan ' + target[0] + ' sisi disebut ' + target[1] + '.'
    });
  }

  function arithNext(rng) {
    const a = randInt(2, 9, rng), d = randInt(2, 9, rng);
    return numberPatternNext(a, d, rng);
  }

  function arithNthC(rng) {
    const a = randInt(2, 8, rng), d = randInt(2, 7, rng), n = randInt(6, 15, rng), ans = a + (n - 1) * d;
    const first = [a, a + d, a + 2 * d, a + 3 * d];
    return choiceQ({
      rng: rng, prompt: 'Suku ke-' + n + ' dari barisan ' + first.join(', ') + ', ... adalah ...',
      speak: 'Suku ke-' + n + ' dari barisan ' + first.join(', ') + ', dan seterusnya adalah berapa?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: d + 2, min: a, max: ans + 25 }),
      explain: 'Suku ke-n = a + (n − 1)d = ' + a + ' + ' + (n - 1) + ' × ' + d + ' = ' + ans + '.'
    });
  }

  function triangleAreaC(rng) {
    const a = randInt(2, 10, rng) * 2, t = randInt(3, 16, rng), ans = a * t / 2;
    return choiceQ({
      rng: rng, prompt: 'Sebuah segitiga memiliki alas ' + a + ' cm dan tinggi ' + t + ' cm. Berapa luasnya?',
      speak: 'Sebuah segitiga memiliki alas ' + a + ' sentimeter dan tinggi ' + t + ' sentimeter. Berapa luasnya?',
      correct: O.n(ans, ' cm²'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(ans / 4)), min: 2, max: a * t + 30, suffix: ' cm²' }),
      explain: 'Luas segitiga = ½ × alas × tinggi = ½ × ' + a + ' × ' + t + ' = ' + ans + ' cm².'
    });
  }

  function parallelogramArea(rng) {
    const a = randInt(4, 18, rng), t = randInt(3, 12, rng), ans = a * t;
    return choiceQ({
      rng: rng, prompt: 'Sebuah jajargenjang memiliki alas ' + a + ' cm dan tinggi ' + t + ' cm. Berapa luasnya?',
      speak: 'Sebuah jajargenjang memiliki alas ' + a + ' sentimeter dan tinggi ' + t + ' sentimeter. Berapa luasnya?',
      correct: O.n(ans, ' cm²'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(ans / 5)), min: 2, max: ans + 40, suffix: ' cm²' }),
      explain: 'Luas jajargenjang = alas × tinggi = ' + a + ' × ' + t + ' = ' + ans + ' cm².'
    });
  }

  function circleC(rng, area) {
    const r = pick([7, 14, 21], rng);
    const ans = area ? 22 / 7 * r * r : 2 * 22 / 7 * r;
    return choiceQ({
      rng: rng,
      prompt: 'Sebuah lingkaran memiliki jari-jari ' + r + ' cm. Berapa ' + (area ? 'luasnya' : 'kelilingnya') + '? (π = 22/7)',
      speak: 'Sebuah lingkaran memiliki jari-jari ' + r + ' sentimeter. Berapa ' + (area ? 'luasnya' : 'kelilingnya') + '? Gunakan pi sama dengan dua puluh dua per tujuh.',
      correct: O.n(ans, ' cm' + (area ? '²' : '')), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(8, Math.round(ans / 5)), min: 10, max: ans + 60, suffix: ' cm' + (area ? '²' : '') }),
      explain: (area ? 'Luas = π × r² = 22/7 × ' + r + ' × ' + r : 'Keliling = 2 × π × r = 2 × 22/7 × ' + r) + ' = ' + ans + ' cm' + (area ? '²' : '') + '.'
    });
  }

  const CONVERSIONS = [
    ['Bentuk persen dari 0,75 adalah ...', '75%', ['7,5%', '0,75%', '57%'], '0,75 = 75/100 = 75%.'],
    ['Bentuk persen dari 0,5 adalah ...', '50%', ['5%', '0,5%', '25%'], '0,5 = 50/100 = 50%.'],
    ['Bentuk persen dari 1/4 adalah ...', '25%', ['14%', '40%', '75%'], '1/4 = 25/100 = 25%.'],
    ['Bentuk pecahan paling sederhana dari 0,5 adalah ...', '1/2', ['5/10', '1/5', '2/5'], '0,5 = 5/10 = 1/2.'],
    ['Bentuk pecahan paling sederhana dari 0,25 adalah ...', '1/4', ['25/100', '1/2', '2/5'], '0,25 = 25/100 = 1/4.'],
    ['Bentuk desimal dari 3/4 adalah ...', '0,75', ['0,34', '0,43', '7,5'], '3/4 = 75/100 = 0,75.'],
    ['Bentuk desimal dari 1/2 adalah ...', '0,5', ['0,2', '1,2', '0,25'], '1/2 = 5/10 = 0,5.'],
    ['Bentuk persen dari 0,2 adalah ...', '20%', ['2%', '0,2%', '12%'], '0,2 = 20/100 = 20%.']
  ];

  function conversionQ(rng) {
    const arr = pick(CONVERSIONS, rng);
    return staticQ(seed(arr[0], [arr[1]].concat(arr[2]), 0, arr[3]), rng);
  }

  function cubeVolume(rng) {
    const s = randInt(2, 9, rng), ans = s * s * s;
    return choiceQ({
      rng: rng, prompt: 'Sebuah kubus memiliki panjang rusuk ' + s + ' cm. Berapa volumenya?',
      speak: 'Sebuah kubus memiliki panjang rusuk ' + s + ' sentimeter. Berapa volumenya?',
      correct: O.n(ans, ' cm³'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(5, Math.round(ans / 6)), min: 2, max: ans + 100, suffix: ' cm³' }),
      explain: 'Volume kubus = s × s × s = ' + s + ' × ' + s + ' × ' + s + ' = ' + ans + ' cm³.'
    });
  }

  function cuboidVolume(rng) {
    const p = randInt(3, 10, rng), l = randInt(2, 8, rng), t = randInt(2, 8, rng), ans = p * l * t;
    return choiceQ({
      rng: rng, prompt: 'Sebuah balok berukuran panjang ' + p + ' cm, lebar ' + l + ' cm, dan tinggi ' + t + ' cm. Berapa volumenya?',
      speak: 'Sebuah balok berukuran panjang ' + p + ' sentimeter, lebar ' + l + ' sentimeter, dan tinggi ' + t + ' sentimeter. Berapa volumenya?',
      correct: O.n(ans, ' cm³'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(6, Math.round(ans / 5)), min: 2, max: ans + p * l * 2 + 30, suffix: ' cm³' }),
      explain: 'Volume balok = panjang × lebar × tinggi = ' + p + ' × ' + l + ' × ' + t + ' = ' + ans + ' cm³.'
    });
  }

  function cubeSurface(rng) {
    const s = randInt(2, 9, rng), ans = 6 * s * s;
    return choiceQ({
      rng: rng, prompt: 'Sebuah kubus memiliki panjang rusuk ' + s + ' cm. Berapa luas permukaannya?',
      speak: 'Sebuah kubus memiliki panjang rusuk ' + s + ' sentimeter. Berapa luas permukaannya?',
      correct: O.n(ans, ' cm²'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(ans / 6)), min: 6, max: ans + 80, suffix: ' cm²' }),
      explain: 'Kubus memiliki 6 sisi berbentuk persegi. Luas permukaan = 6 × s² = 6 × ' + (s * s) + ' = ' + ans + ' cm².'
    });
  }

  function triangleAngle(rng) {
    const a = randInt(30, 80, rng), b = randInt(30, 80, rng), c = 180 - a - b;
    if (c < 20 || c > 120) return triangleAngle(rng);
    return choiceQ({
      rng: rng, prompt: 'Dua sudut sebuah segitiga besarnya ' + a + '° dan ' + b + '°. Berapa besar sudut ketiganya?',
      speak: 'Dua sudut sebuah segitiga besarnya ' + a + ' derajat dan ' + b + ' derajat. Berapa besar sudut yang ketiga?',
      correct: O.n(c, '°'), wrong: wrongNums(c, 3, { rng: rng, near: 8, min: 5, max: 175, suffix: '°' }),
      explain: 'Jumlah sudut segitiga = 180°. Sudut ketiga = 180° − ' + a + '° − ' + b + '° = ' + c + '°.'
    });
  }

  function genC(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.35) return angleType(rng);
      if (r < 0.65) return polygonName(rng);
      return arithNext(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.22) return arithNthC(rng);
      if (r < 0.42) return triangleAreaC(rng);
      if (r < 0.58) return parallelogramArea(rng);
      if (r < 0.74) return circleC(rng, false);
      if (r < 0.9) return circleC(rng, true);
      return conversionQ(rng);
    }
    const r = rng();
    if (r < 0.24) return cubeVolume(rng);
    if (r < 0.46) return cuboidVolume(rng);
    if (r < 0.66) return cubeSurface(rng);
    return triangleAngle(rng);
  }

  /* ================= BAND D ================= */

  function angleRelation(rng) {
    const comp = rng() < 0.5;
    let a, ans, label;
    if (comp) {
      a = randInt(15, 75, rng); ans = 90 - a; label = 'Penyiku';
    } else {
      a = randInt(100, 165, rng); ans = 180 - a; label = 'Pelurus';
    }
    return choiceQ({
      rng: rng, prompt: label + ' dari sudut ' + a + '° adalah ...', speak: label + ' dari sudut ' + a + ' derajat adalah berapa derajat?',
      correct: O.n(ans, '°'), wrong: wrongNums(ans, 3, { rng: rng, near: 8, min: 5, max: 175, suffix: '°' }),
      explain: (comp ? 'Dua sudut saling berpenyiku jika jumlahnya 90°. ' : 'Dua sudut saling berpelurus jika jumlahnya 180°. ') + ans + '° + ' + a + '° = ' + (comp ? 90 : 180) + '°.'
    });
  }

  function circleD(rng, area) {
    const r = pick([10, 20, 30], rng);
    const ans = area ? Math.round(3.14 * r * r) : Math.round(2 * 3.14 * r);
    return choiceQ({
      rng: rng,
      prompt: 'Sebuah lingkaran memiliki jari-jari ' + r + ' cm. Berapa ' + (area ? 'luasnya' : 'kelilingnya') + '? (π = 3,14)',
      speak: 'Sebuah lingkaran memiliki jari-jari ' + r + ' sentimeter. Berapa ' + (area ? 'luasnya' : 'kelilingnya') + '? Gunakan pi sama dengan tiga koma empat belas.',
      correct: O.n(ans, ' cm' + (area ? '²' : '')), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(10, Math.round(ans / 6)), min: 10, max: ans + 500, suffix: ' cm' + (area ? '²' : '') }),
      explain: (area ? 'Luas = π × r² = 3,14 × ' + r + ' × ' + r : 'Keliling = 2 × π × r = 2 × 3,14 × ' + r) + ' = ' + ans + ' cm' + (area ? '²' : '') + '.'
    });
  }

  function geometricNth(rng) {
    const ratio = pick([2, 3], rng);
    const a = ratio === 3 ? randInt(2, 4, rng) : randInt(2, 5, rng);
    const n = ratio === 3 ? randInt(4, 5, rng) : randInt(5, 6, rng);
    const ans = a * Math.pow(ratio, n - 1);
    const first = [a, a * ratio, a * ratio * ratio];
    return choiceQ({
      rng: rng, prompt: 'Suku ke-' + n + ' dari barisan ' + first.join(', ') + ', ... adalah ...',
      speak: 'Suku ke-' + n + ' dari barisan ' + first.join(', ') + ', dan seterusnya adalah berapa?',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(6, Math.round(ans / 8)), min: 1, max: ans + Math.round(ans / 2) + 20 }),
      explain: 'Barisan geometri dengan suku pertama ' + a + ' dan rasio ' + ratio + '. Suku ke-n = a × r pangkat (n − 1) = ' + a + ' × ' + ratio + ' pangkat ' + (n - 1) + ' = ' + ans + '.'
    });
  }

  function pythagorasD(rng) {
    const tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]], rng);
    const a = tr[0], b = tr[1], c = tr[2];
    const askLeg = rng() < 0.4;
    if (askLeg) {
      return choiceQ({
        rng: rng, prompt: 'Sebuah segitiga siku-siku memiliki sisi miring ' + c + ' cm dan salah satu sisi tegaknya ' + a + ' cm. Berapa panjang sisi tegak yang lain?',
        speak: 'Sebuah segitiga siku-siku memiliki sisi miring ' + c + ' sentimeter dan salah satu sisi tegaknya ' + a + ' sentimeter. Berapa panjang sisi tegak yang lain?',
        correct: O.n(b, ' cm'), wrong: wrongNums(b, 3, { rng: rng, near: 3, min: 2, max: c + 10, suffix: ' cm' }),
        explain: 'b² = c² − a² = ' + (c * c) + ' − ' + (a * a) + ' = ' + (b * b) + '. Jadi b = ' + b + ' cm.'
      });
    }
    return choiceQ({
      rng: rng, prompt: 'Sebuah segitiga siku-siku memiliki panjang sisi tegak ' + a + ' cm dan ' + b + ' cm. Berapa panjang sisi miringnya?',
      speak: 'Sebuah segitiga siku-siku memiliki panjang sisi tegak ' + a + ' sentimeter dan ' + b + ' sentimeter. Berapa panjang sisi miringnya?',
      correct: O.n(c, ' cm'), wrong: wrongNums(c, 3, { rng: rng, near: 3, min: 3, max: c + 12, suffix: ' cm' }),
      explain: 'c² = a² + b² = ' + (a * a) + ' + ' + (b * b) + ' = ' + (c * c) + '. Jadi c = ' + c + ' cm.'
    });
  }

  function similarTriangle(rng) {
    const tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]], rng);
    const a = tr[0], b = tr[1], c = tr[2], k = randInt(2, 4, rng);
    const swap = rng() < 0.5;
    const base = swap ? b : a, other = swap ? a : b;
    return choiceQ({
      rng: rng,
      prompt: 'Dua segitiga sebangun. Segitiga pertama memiliki sisi miring ' + c + ' cm dan sisi tegak ' + base + ' cm. Segitiga kedua memiliki sisi miring ' + (c * k) + ' cm. Berapa panjang sisi tegak yang bersesuaian?',
      speak: 'Dua segitiga sebangun. Segitiga pertama memiliki sisi miring ' + c + ' sentimeter dan sisi tegak ' + base + ' sentimeter. Segitiga kedua memiliki sisi miring ' + (c * k) + ' sentimeter. Berapa panjang sisi tegak yang bersesuaian?',
      story: true,
      correct: O.n(other * k, ' cm'), wrong: wrongNums(other * k, 3, { rng: rng, near: 4, min: 2, max: other * k + 20, suffix: ' cm' }),
      explain: 'Faktor skala = ' + (c * k) + ' ÷ ' + c + ' = ' + k + '. Sisi tegak yang bersesuaian = ' + other + ' × ' + k + ' = ' + (other * k) + ' cm.'
    });
  }

  function midpointQ(rng) {
    const x1 = randInt(1, 12, rng), y1 = randInt(1, 12, rng), dx = randInt(1, 7, rng) * 2, dy = randInt(1, 7, rng) * 2;
    const x2 = x1 + dx, y2 = y1 + dy, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const lbl = function (x, y) { return '(' + x + ', ' + y + ')'; };
    const opts = [];
    const raw = [[mx, my], [mx + 1, my], [mx, my + 1], [x2 - mx + x1, y2 - my + y1], [mx - 1, my - 1]];
    const seen = new Set();
    raw.forEach(function (p) { const l = lbl(p[0], p[1]); if (!seen.has(l)) { seen.add(l); opts.push(O.t(l)); } });
    return choiceQ({
      rng: rng,
      prompt: 'Titik tengah ruas garis yang menghubungkan A' + lbl(x1, y1) + ' dan B' + lbl(x2, y2) + ' adalah ...',
      speak: 'Titik tengah ruas garis yang menghubungkan titik A ' + x1 + ' koma ' + y1 + ' dan titik B ' + x2 + ' koma ' + y2 + ' adalah?',
      correct: opts[0], wrong: opts.slice(1, 4), cols: 2,
      explain: 'Titik tengah = ((x₁ + x₂)/2, (y₁ + y₂)/2) = ((' + x1 + ' + ' + x2 + ')/2, (' + y1 + ' + ' + y2 + ')/2) = ' + lbl(mx, my) + '.'
    });
  }

  function cubeFromVolume(rng) {
    const s = randInt(2, 9, rng), v = s * s * s;
    return choiceQ({
      rng: rng, prompt: 'Sebuah kubus memiliki volume ' + v + ' cm³. Berapa panjang rusuknya?',
      speak: 'Sebuah kubus memiliki volume ' + v + ' sentimeter kubik. Berapa panjang rusuknya?',
      correct: O.n(s, ' cm'), wrong: wrongNums(s, 3, { rng: rng, near: 2, min: 1, max: 15, suffix: ' cm' }),
      explain: 'Rusuk = akar pangkat tiga dari volume. ' + s + ' × ' + s + ' × ' + s + ' = ' + v + ', jadi rusuknya ' + s + ' cm.'
    });
  }

  function cylinderVolume(rng) {
    const r = pick([7, 14], rng), t = randInt(5, 15, rng), ans = 22 / 7 * r * r * t;
    return choiceQ({
      rng: rng, prompt: 'Sebuah tabung memiliki jari-jari ' + r + ' cm dan tinggi ' + t + ' cm. Berapa volumenya? (π = 22/7)',
      speak: 'Sebuah tabung memiliki jari-jari ' + r + ' sentimeter dan tinggi ' + t + ' sentimeter. Berapa volumenya? Gunakan pi sama dengan dua puluh dua per tujuh.',
      correct: O.n(ans, ' cm³'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(10, Math.round(ans / 7)), min: 10, max: ans + 600, suffix: ' cm³' }),
      explain: 'Volume tabung = π × r² × t = 22/7 × ' + r + ' × ' + r + ' × ' + t + ' = ' + ans + ' cm³.'
    });
  }

  function coneVolume(rng) {
    const r = pick([7, 14], rng), t = pick([6, 9, 12, 15], rng), ans = 22 / 7 * r * r * t / 3;
    return choiceQ({
      rng: rng, prompt: 'Sebuah kerucut memiliki jari-jari ' + r + ' cm dan tinggi ' + t + ' cm. Berapa volumenya? (π = 22/7)',
      speak: 'Sebuah kerucut memiliki jari-jari ' + r + ' sentimeter dan tinggi ' + t + ' sentimeter. Berapa volumenya? Gunakan pi sama dengan dua puluh dua per tujuh.',
      correct: O.n(ans, ' cm³'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(10, Math.round(ans / 6)), min: 10, max: ans * 3 + 100, suffix: ' cm³' }),
      explain: 'Volume kerucut = ⅓ × π × r² × t = ⅓ × 22/7 × ' + r + ' × ' + r + ' × ' + t + ' = ' + ans + ' cm³.'
    });
  }

  function cubeSurfaceReverse(rng) {
    const s = randInt(2, 9, rng), lp = 6 * s * s;
    return choiceQ({
      rng: rng, prompt: 'Luas permukaan sebuah kubus adalah ' + lp + ' cm². Berapa panjang rusuknya?',
      speak: 'Luas permukaan sebuah kubus adalah ' + lp + ' sentimeter persegi. Berapa panjang rusuknya?',
      correct: O.n(s, ' cm'), wrong: wrongNums(s, 3, { rng: rng, near: 2, min: 1, max: 15, suffix: ' cm' }),
      explain: 'Luas satu sisi = ' + lp + ' ÷ 6 = ' + (s * s) + '. Rusuk = akar kuadrat dari ' + (s * s) + ' = ' + s + ' cm.'
    });
  }

  function scaleArea(rng) {
    const p = randInt(3, 9, rng), l = randInt(2, 7, rng), k = randInt(2, 4, rng), ans = p * l * k * k;
    return choiceQ({
      rng: rng, prompt: 'Sebuah persegi panjang berukuran ' + p + ' cm × ' + l + ' cm diperbesar dengan faktor skala ' + k + '. Berapa luas bangun yang baru?',
      speak: 'Sebuah persegi panjang berukuran ' + p + ' kali ' + l + ' sentimeter diperbesar dengan faktor skala ' + k + '. Berapa luas bangun yang baru?',
      story: true,
      correct: O.n(ans, ' cm²'), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(6, p * l), min: 4, max: ans + 60, suffix: ' cm²' }),
      explain: 'Luas awal = ' + p + ' × ' + l + ' = ' + (p * l) + ' cm². Dengan faktor skala ' + k + ', luas menjadi ' + k + '² = ' + (k * k) + ' kali lipat: ' + (p * l) + ' × ' + (k * k) + ' = ' + ans + ' cm².'
    });
  }

  const TRIG = [
    ['Nilai dari sin 30° adalah ...', '1/2', ['1', '1/3', '√3/2'], 'sin 30° = 1/2.'],
    ['Nilai dari cos 60° adalah ...', '1/2', ['1', '√3/2', '1/3'], 'cos 60° = 1/2.'],
    ['Nilai dari tan 45° adalah ...', '1', ['0', '1/2', '√3'], 'tan 45° = 1.'],
    ['Nilai dari sin 90° adalah ...', '1', ['0', '1/2', '−1'], 'sin 90° = 1.'],
    ['Nilai dari cos 0° adalah ...', '1', ['0', '1/2', '−1'], 'cos 0° = 1.'],
    ['Nilai dari sin 0° adalah ...', '0', ['1', '1/2', '−1'], 'sin 0° = 0.']
  ];

  function trigQ(rng) {
    const arr = pick(TRIG, rng);
    return staticQ(seed(arr[0], [arr[1]].concat(arr[2]), 0, arr[3]), rng);
  }

  function genD(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.32) return angleRelation(rng);
      if (r < 0.62) return circleD(rng, rng() < 0.5);
      return geometricNth(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.3) return pythagorasD(rng);
      if (r < 0.52) return similarTriangle(rng);
      if (r < 0.74) return midpointQ(rng);
      return cubeFromVolume(rng);
    }
    const r = rng();
    if (r < 0.24) return cylinderVolume(rng);
    if (r < 0.46) return coneVolume(rng);
    if (r < 0.64) return cubeSurfaceReverse(rng);
    if (r < 0.82) return scaleArea(rng);
    return trigQ(rng);
  }

  JP.register('patterns', 'A', genA);
  JP.register('patterns', 'B', genB);
  JP.register('patterns', 'C', genC);
  JP.register('patterns', 'D', genD);
})(typeof window !== 'undefined' ? window : globalThis);
