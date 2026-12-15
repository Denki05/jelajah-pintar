(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, gameQ = JP.gameQ, randInt = JP.randInt, pick = JP.pick, shuffle = JP.shuffle, esc = JP.esc;

  function numTile(v) { return O.n(v); }

  function letterTile(ch, big) {
    return O.h(ch, '<span class="tile-letter' + (big ? ' tile-letter--big' : '') + '">' + esc(ch) + '</span>', (big ? 'huruf ' + ch + ' besar' : 'huruf ' + ch + ' kecil'));
  }

  function listJoin(arr) {
    if (arr.length <= 1) return arr.join('');
    return arr.slice(0, -1).join(', ') + ', ' + arr[arr.length - 1];
  }

  function sortNumQ(spec) {
    const rng = spec.rng;
    const arr = spec.nums.slice().sort(function (a, b) { return spec.desc ? b - a : a - b; });
    const dirText = spec.desc ? 'dari yang terbesar ke yang terkecil' : 'dari yang terkecil ke yang terbesar';
    const prompt = spec.prompt || ('Urutkan angka ' + dirText + '!');
    return gameQ({
      game: 'sort',
      prompt: prompt,
      speak: spec.speak || prompt,
      tiles: arr.map(numTile),
      explain: spec.explain || ('Urutan ' + (spec.desc ? 'dari terbesar' : 'dari terkecil') + ': ' + arr.join(', ') + '.'),
      explainSpeak: spec.explainSpeak,
      hint: 'Seret kartu angka ke kotak urutan, atau ketuk angka lalu ketuk kotaknya.'
    });
  }

  /* ---------- NUMBER WORLD ---------- */
  JP.registerGame('numbers', 'A', function (tier, rng) {
    const vals = [];
    let guard = 0;
    while (vals.length < 3 && guard++ < 80) {
      const v = randInt(1, 10, rng);
      if (vals.indexOf(v) === -1) vals.push(v);
    }
    vals.sort(function (a, b) { return a - b; });
    if (vals[2] - vals[0] < 3) return sortNumQ({ rng: rng, nums: [randInt(1, 4, rng), randInt(5, 7, rng), randInt(8, 10, rng)] });
    return sortNumQ({ rng: rng, nums: vals });
  });

  JP.registerGame('numbers', 'B', function (tier, rng) {
    const count = tier === 1 ? 3 : 4;
    const vals = [];
    let guard = 0;
    while (vals.length < count && guard++ < 200) {
      const v = randInt(11, 99, rng);
      if (vals.indexOf(v) === -1) vals.push(v);
    }
    const prompt = pick(['Urutkan angka dari yang terkecil ke terbesar!', 'Susun angka mulai dari yang paling kecil!'], rng);
    return sortNumQ({ rng: rng, nums: vals, prompt: prompt });
  });

  /* ---------- LANGUAGE WORLD ---------- */
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U'];
  JP.registerGame('language', 'A', function (tier, rng) {
    const ls = shuffle(LETTERS.slice(), rng).slice(0, 3);
    return gameQ({
      game: 'match',
      prompt: 'Cocokkan huruf besar dengan huruf kecilnya!',
      speak: 'Cocokkan huruf besar dengan huruf kecilnya.',
      pairs: ls.map(function (ch) { return { left: letterTile(ch, true), right: letterTile(ch.toLowerCase(), false) }; }),
      explain: 'Huruf besar ' + ls.join(', ') + ' berpasangan dengan huruf kecil ' + ls.map(function (c) { return c.toLowerCase(); }).join(', ') + '.',
      explainSpeak: ls.map(function (c) { return 'Huruf ' + c + ' besar dengan huruf ' + c.toLowerCase() + ' kecil.'; }).join(' '),
      hint: 'Ketuk huruf besar di kiri, lalu ketuk huruf kecil pasangannya di kanan.'
    });
  });

  const WORDS = [
    { e: '🍎', w: 'apel' }, { e: '🐱', w: 'kucing' }, { e: '🐘', w: 'gajah' }, { e: '🍌', w: 'pisang' },
    { e: '🚗', w: 'mobil' }, { e: '🐟', w: 'ikan' }, { e: '🌸', w: 'bunga' }, { e: '🐝', w: 'lebah' }
  ];
  JP.registerGame('language', 'B', function (tier, rng) {
    const ws = shuffle(WORDS.slice(), rng).slice(0, 3);
    return gameQ({
      game: 'match',
      prompt: 'Cocokkan gambar dengan namanya!',
      speak: 'Cocokkan gambar dengan namanya: ' + listJoin(ws.map(function (x) { return x.w; })) + '.',
      pairs: ws.map(function (x) { return { left: O.e(x.e, x.w), right: O.t(x.w) }; }),
      explain: ws.map(function (x) { return x.e + ' = ' + x.w; }).join(', ') + '.',
      explainSpeak: ws.map(function (x) { return 'Gambar ' + x.w + ' dengan kata ' + x.w + '.'; }).join(' '),
      hint: 'Ketuk gambar di kiri, lalu ketuk namanya di kanan.'
    });
  });

  /* ---------- PATTERN WORLD ---------- */
  JP.registerGame('patterns', 'A', function (tier, rng) {
    const steps = tier === 1 ? [2, 5] : tier === 2 ? [5, 10] : [10, 4];
    const step = pick(steps, rng);
    const start = step === 2 ? randInt(1, 4, rng) : step === 10 ? 10 * randInt(1, 2, rng) : step * randInt(1, 3, rng);
    const arr = [start, start + step, start + step * 2, start + step * 3];
    return sortNumQ({
      rng: rng,
      nums: arr,
      prompt: 'Urutkan angka pola lompat +' + step + ' dari yang terkecil!',
      speak: 'Urutkan angka pola lompat tambah ' + step + ' dari yang terkecil.',
      explain: 'Setiap angka bertambah ' + step + ': ' + arr.join(', ') + '.'
    });
  });

  JP.registerGame('patterns', 'B', function (tier, rng) {
    const step = pick([3, 4, 5, 6, 7], rng);
    const start = randInt(2, 12, rng);
    const arr = [start, start + step, start + step * 2, start + step * 3];
    return sortNumQ({
      rng: rng,
      nums: arr,
      prompt: 'Urutkan angka pola lompat ini dari yang terkecil!',
      speak: 'Urutkan angka pola lompat ini dari yang terkecil.',
      explain: 'Polanya bertambah ' + step + ': ' + arr.join(', ') + '.'
    });
  });

  /* ---------- SCIENCE WORLD ---------- */
  const ANIMALS = [
    { a: '🐰', an: 'kelinci', f: '🥕', fn: 'wortel' }, { a: '🐵', an: 'monyet', f: '🍌', fn: 'pisang' },
    { a: '🐭', an: 'tikus', f: '🧀', fn: 'keju' }, { a: '🐶', an: 'anjing', f: '🦴', fn: 'tulang' },
    { a: '🐼', an: 'panda', f: '🎋', fn: 'bambu' }, { a: '🐿️', an: 'tupai', f: '🌰', fn: 'kenari' }
  ];
  function animalFoodQ(rng, count) {
    const xs = shuffle(ANIMALS.slice(), rng).slice(0, count);
    return gameQ({
      game: 'match',
      prompt: 'Cocokkan hewan dengan makanannya!',
      speak: 'Cocokkan hewan dengan makanannya: ' + listJoin(xs.map(function (x) { return x.an; })) + '.',
      pairs: xs.map(function (x) { return { left: O.e(x.a, x.an), right: O.e(x.f, x.fn) }; }),
      explain: xs.map(function (x) { return x.an + ' makan ' + x.fn; }).join(', ') + '.',
      explainSpeak: xs.map(function (x) { return 'Hewan ' + x.an + ' makan ' + x.fn + '.'; }).join(' '),
      hint: 'Ketuk hewan di kiri, lalu ketuk makanannya di kanan.'
    });
  }
  JP.registerGame('science', 'A', function (tier, rng) { return animalFoodQ(rng, 3); });
  JP.registerGame('science', 'B', function (tier, rng) { return animalFoodQ(rng, 3); });

  /* ---------- LOGIC WORLD ---------- */
  const PAIRS = [
    { l: '🌧️', ln: 'hujan', r: '☂️', rn: 'payung' }, { l: '🍽️', ln: 'piring', r: '🥄', rn: 'sendok' },
    { l: '📝', ln: 'kertas', r: '✏️', rn: 'pensil' }, { l: '🕯️', ln: 'gelap', r: '🔦', rn: 'senter' },
    { l: '🧦', ln: 'kaki', r: '👟', rn: 'sepatu' }
  ];
  JP.registerGame('logic', 'A', function (tier, rng) {
    const xs = shuffle(PAIRS.slice(), rng).slice(0, 3);
    return gameQ({
      game: 'match',
      prompt: 'Cocokkan benda yang sering dipakai bersama!',
      speak: 'Cocokkan benda yang sering dipakai bersama.',
      pairs: xs.map(function (x) { return { left: O.e(x.l, x.ln), right: O.e(x.r, x.rn) }; }),
      explain: xs.map(function (x) { return x.ln + ' dengan ' + x.rn; }).join(', ') + '.',
      explainSpeak: xs.map(function (x) { return 'Saat ' + x.ln + ', kita memakai ' + x.rn + '.'; }).join(' '),
      hint: 'Ketuk benda di kiri, lalu ketuk pasangannya di kanan.'
    });
  });

  JP.registerGame('logic', 'B', function (tier, rng) {
    const count = tier === 1 ? 3 : 4;
    const vals = [];
    let guard = 0;
    while (vals.length < count && guard++ < 200) {
      const v = randInt(2, 50, rng);
      if (vals.indexOf(v) === -1) vals.push(v);
    }
    return sortNumQ({ rng: rng, nums: vals, desc: true, prompt: 'Urutkan angka dari yang terbesar ke yang terkecil!' });
  });
})(typeof window !== 'undefined' ? window : globalThis);
