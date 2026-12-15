(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, choiceQ = JP.choiceQ, staticQ = JP.staticQ, pick = JP.pick, sample = JP.sample, randInt = JP.randInt, shuffle = JP.shuffle;

  function seed(prompt, correct, wrongs, explain, extra) {
    const o = [correct].concat(wrongs);
    const s = { p: prompt, s: prompt, o: o, a: 0, ex: explain };
    if (extra) {
      if (extra.speak) s.s = extra.speak;
      if (extra.visual) s.v = extra.visual;
      if (extra.layout) s.layout = extra.layout;
    }
    return s;
  }
  function longOpts(opts) {
    return opts.every(function (o) { return String(o).length > 22; });
  }
  function poolSeed(prompt, options, answer, explain, extra) {
    const s = seed(prompt, options[answer], options.filter(function (_, i) { return i !== answer; }), explain, extra);
    if (longOpts(options)) s.layout = 'rows';
    return s;
  }
  function pickFrom(pool, rng) { return staticQ(pick(pool, rng), rng); }
  function ec(e, label) { return O.ec(e, label); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function t(text) { return O.t(text); }

  /* ================= BAND A ================= */

  const ANIMALS = [
    { n: 'kucing', e: '🐱', sound: 'meong', hab: 'darat', move: 'berjalan', food: 'daging', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'anjing', e: '🐶', sound: 'guk-guk', hab: 'darat', move: 'berjalan', food: 'daging', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'sapi', e: '🐮', sound: 'mooo', hab: 'darat', move: 'berjalan', food: 'rumput', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'kambing', e: '🐐', sound: 'mbee', hab: 'darat', move: 'berjalan', food: 'rumput', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'kuda', e: '🐴', sound: 'hiii', hab: 'darat', move: 'berlari', food: 'rumput', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'singa', e: '🦁', sound: 'roarr', hab: 'darat', move: 'berjalan', food: 'daging', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'kelinci', e: '🐰', sound: null, hab: 'darat', move: 'melompat', food: 'wortel', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'monyet', e: '🐵', sound: null, hab: 'darat', move: 'berjalan', food: 'pisang', born: 'lahir', cover: 'rambut', cls: 'mamalia', ambig: true },
    { n: 'panda', e: '🐼', sound: null, hab: 'darat', move: 'berjalan', food: 'bambu', born: 'lahir', cover: 'rambut', cls: 'mamalia' },
    { n: 'gajah', e: '🐘', sound: 'toet', hab: 'darat', move: 'berjalan', food: 'rumput', born: 'lahir', cover: null, cls: 'mamalia' },
    { n: 'ayam', e: '🐔', sound: 'petok-petok', hab: 'darat', move: 'berjalan', food: 'biji-bijian', born: 'telur', cover: 'bulu', cls: 'burung' },
    { n: 'bebek', e: '🦆', sound: 'kwek-kwek', hab: 'air', move: 'berenang', food: 'biji-bijian', born: 'telur', cover: 'bulu', cls: 'burung', ambig: true },
    { n: 'burung', e: '🐦', sound: 'cuit-cuit', hab: 'langit', move: 'terbang', food: 'biji-bijian', born: 'telur', cover: 'bulu', cls: 'burung' },
    { n: 'kupu-kupu', e: '🦋', sound: null, hab: 'langit', move: 'terbang', food: 'nektar bunga', born: 'telur', cover: null, cls: 'serangga' },
    { n: 'lebah', e: '🐝', sound: 'bzzz', hab: 'langit', move: 'terbang', food: 'nektar bunga', born: 'telur', cover: null, cls: 'serangga' },
    { n: 'semut', e: '🐜', sound: null, hab: 'darat', move: 'berjalan', food: 'gula', born: 'telur', cover: null, cls: 'serangga' },
    { n: 'ikan', e: '🐟', sound: null, hab: 'air', move: 'berenang', food: 'cacing', born: 'telur', cover: 'sisik', cls: 'ikan' },
    { n: 'penyu', e: '🐢', sound: null, hab: 'air', move: 'berenang', food: null, born: 'telur', cover: 'cangkang', cls: 'reptil' },
    { n: 'katak', e: '🐸', sound: 'koak', hab: 'dua', move: 'melompat', food: null, born: 'telur', cover: null, cls: 'amfibi', ambig: true },
    { n: 'ular', e: '🐍', sound: 'ssss', hab: 'darat', move: 'merayap', food: null, born: 'telur', cover: 'sisik', cls: 'reptil' }
  ];

  const HABITATS = {
    air: { e: '🌊', label: 'di air' }, darat: { e: '🌳', label: 'di darat' },
    langit: { e: '☁️', label: 'di langit' }, dua: { e: '🏞️', label: 'di air dan di darat' }
  };
  const MOVES = {
    'berjalan': '🚶', 'berlari': '🏃', 'terbang': '🕊️', 'berenang': '🏊', 'merayap': '🐛', 'melompat': '🦘'
  };
  const FOODS = {
    'daging': '🥩', 'rumput': '🌿', 'wortel': '🥕', 'nektar bunga': '🌸', 'pisang': '🍌',
    'bambu': '🎋', 'cacing': '🪱', 'biji-bijian': '🌾', 'gula': '🍬'
  };
  const COVERS = ['bulu', 'rambut', 'sisik', 'cangkang'];

  function animalByName(n) { return ANIMALS.find(function (a) { return a.n === n; }); }

  function animalSoundQ(rng) {
    const withSound = ANIMALS.filter(function (a) { return a.sound; });
    const target = pick(withSound, rng);
    const wrongs = sample(withSound.filter(function (a) { return a.sound !== target.sound; }), 2, rng);
    return choiceQ({
      rng: rng, prompt: 'Hewan mana yang bersuara "' + target.sound + '"?',
      speak: 'Hewan mana yang bersuara ' + target.sound + '?',
      correct: ec(target.e, target.n), wrong: wrongs.map(function (a) { return ec(a.e, a.n); }), cols: 3,
      explain: target.n + ' bersuara "' + target.sound + '".'
    });
  }

  function habitatQ(rng) {
    const target = pick(ANIMALS.filter(function (a) { return a.hab; }), rng);
    const keys = ['air', 'darat', 'langit'].concat(target.hab === 'dua' ? ['dua'] : []);
    const wrongKeys = sample(keys.filter(function (k) { return k !== target.hab; }), 3, rng);
    return choiceQ({
      rng: rng, prompt: 'Di mana ' + target.n + ' hidup?', speak: 'Di mana ' + target.n + ' hidup?',
      correct: ec(HABITATS[target.hab].e, HABITATS[target.hab].label),
      wrong: wrongKeys.map(function (k) { return ec(HABITATS[k].e, HABITATS[k].label); }), cols: 2,
      explain: cap(target.n) + ' hidup ' + HABITATS[target.hab].label + '.'
    });
  }

  function moveQ(rng) {
    const cands = ANIMALS.filter(function (a) { return !a.ambig && a.move; });
    const target = pick(cands, rng);
    const wrongMoves = sample(Object.keys(MOVES).filter(function (m) { return m !== target.move; }), 2, rng);
    return choiceQ({
      rng: rng, prompt: 'Bagaimana ' + target.n + ' bergerak?', speak: 'Bagaimana cara ' + target.n + ' bergerak?',
      correct: ec(MOVES[target.move], target.move), wrong: wrongMoves.map(function (m) { return ec(MOVES[m], m); }), cols: 3,
      explain: target.n + ' bergerak dengan cara ' + target.move + '.'
    });
  }

  function babyQ(rng) {
    const egg = ANIMALS.filter(function (a) { return a.born === 'telur'; });
    const live = ANIMALS.filter(function (a) { return a.born === 'lahir'; });
    const askEgg = rng() < 0.55;
    const src = askEgg ? egg : live, other = askEgg ? live : egg;
    const target = pick(src, rng), wrongs = sample(other, 3, rng);
    const label = askEgg ? 'menetas dari telur' : 'dilahirkan oleh induknya';
    return choiceQ({
      rng: rng, prompt: 'Hewan mana yang ' + label + '?', speak: 'Hewan mana yang ' + label + '?',
      correct: ec(target.e, target.n), wrong: wrongs.map(function (a) { return ec(a.e, a.n); }), cols: 2,
      explain: target.n + (askEgg ? ' berkembang biak dengan bertelur.' : ' adalah mamalia yang melahirkan anaknya.')
    });
  }

  function coveringQ(rng) {
    const cands = ANIMALS.filter(function (a) { return a.cover; });
    const target = pick(cands, rng);
    return choiceQ({
      rng: rng, prompt: 'Tubuh ' + target.n + ' ditutupi oleh ...', speak: 'Tubuh ' + target.n + ' ditutupi oleh apa?',
      correct: t(target.cover), wrong: COVERS.filter(function (c) { return c !== target.cover; }).map(t), cols: 2,
      explain: 'Tubuh ' + target.n + ' ditutupi oleh ' + target.cover + '.'
    });
  }

  function foodQ(rng) {
    const cands = ANIMALS.filter(function (a) { return a.food; });
    const target = pick(cands, rng);
    const wrongFoods = sample(Object.keys(FOODS).filter(function (f) { return f !== target.food; }), 2, rng);
    const opt = function (f) { return ec(FOODS[f], f); };
    return choiceQ({
      rng: rng, prompt: 'Makanan ' + target.n + ' adalah ...', speak: 'Apa makanan ' + target.n + '?',
      correct: opt(target.food), wrong: wrongFoods.map(opt), cols: 3,
      explain: cap(target.n) + ' suka makan ' + target.food + '.'
    });
  }

  const SENSES_A = [
    ['Kita menggunakan ... untuk melihat.', ['👀', 'mata'], [['👂', 'telinga'], ['👃', 'hidung'], ['✋', 'tangan']], 'Mata berfungsi untuk melihat.'],
    ['Kita menggunakan ... untuk mendengar.', ['👂', 'telinga'], [['👀', 'mata'], ['👄', 'mulut'], ['✋', 'tangan']], 'Telinga berfungsi untuk mendengar.'],
    ['Kita menggunakan ... untuk mencium bau.', ['👃', 'hidung'], [['👂', 'telinga'], ['👀', 'mata'], ['🦶', 'kaki']], 'Hidung berfungsi untuk mencium bau.'],
    ['Kita menggunakan ... untuk mengunyah makanan.', ['🦷', 'gigi'], [['👂', 'telinga'], ['👃', 'hidung'], ['👀', 'mata']], 'Gigi berfungsi untuk mengunyah makanan.'],
    ['Kita menggunakan ... untuk memegang benda.', ['✋', 'tangan'], [['🦶', 'kaki'], ['👂', 'telinga'], ['👃', 'hidung']], 'Tangan berfungsi untuk memegang benda.'],
    ['Kita menggunakan ... untuk menulis dan menggambar.', ['✋', 'tangan'], [['🦶', 'kaki'], ['👀', 'mata'], ['👄', 'mulut']], 'Tangan berfungsi untuk menulis dan menggambar.'],
    ['Kita menggunakan ... untuk berjalan.', ['🦶', 'kaki'], [['✋', 'tangan'], ['👂', 'telinga'], ['🦷', 'gigi']], 'Kaki berfungsi untuk berjalan.'],
    ['Kita menggunakan ... untuk berpikir.', ['🧠', 'otak'], [['🦶', 'kaki'], ['🦷', 'gigi'], ['👃', 'hidung']], 'Otak berfungsi untuk berpikir.']
  ];

  function sensesQ(rng) {
    const arr = pick(SENSES_A, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('...', 'apa?'),
      correct: ec(arr[1][0], arr[1][1]), wrong: arr[2].map(function (p) { return ec(p[0], p[1]); }), cols: 4,
      explain: arr[3]
    });
  }

  const LIVING = [
    { e: '🐱', n: 'kucing' }, { e: '🌳', n: 'pohon' }, { e: '🦋', n: 'kupu-kupu' }, { e: '🌻', n: 'bunga' }, { e: '🐟', n: 'ikan' }
  ];
  const NONLIVING = [
    { e: '🪨', n: 'batu' }, { e: '🪑', n: 'kursi' }, { e: '🚗', n: 'mobil' }, { e: '👟', n: 'sepatu' }, { e: '🎈', n: 'balon' }, { e: '📚', n: 'buku' }
  ];

  function livingQ(rng) {
    const askLiving = rng() < 0.55;
    const src = askLiving ? LIVING : NONLIVING, other = askLiving ? NONLIVING : LIVING;
    const target = pick(src, rng), wrongs = sample(other, 3, rng);
    return choiceQ({
      rng: rng, prompt: askLiving ? 'Mana yang termasuk makhluk hidup?' : 'Mana yang BUKAN makhluk hidup?',
      speak: askLiving ? 'Mana yang termasuk makhluk hidup?' : 'Mana yang bukan makhluk hidup?',
      correct: ec(target.e, target.n), wrong: wrongs.map(function (a) { return ec(a.e, a.n); }), cols: 4,
      explain: askLiving ? target.n + ' adalah makhluk hidup karena dapat tumbuh dan berkembang.' : target.n + ' bukan makhluk hidup karena tidak dapat tumbuh dan bernapas.'
    });
  }

  const FLOATERS = [{ e: '🪵', n: 'kayu' }, { e: '🍃', n: 'daun' }, { e: '⚽', n: 'bola' }, { e: '🧽', n: 'spons' }, { e: '🥤', n: 'gelas plastik kosong' }];
  const SINKERS = [{ e: '🪨', n: 'batu' }, { e: '🔩', n: 'paku' }, { e: '🥄', n: 'sendok logam' }, { e: '🔑', n: 'kunci' }, { e: '🧲', n: 'magnet' }];

  function floatSinkQ(rng) {
    const askFloat = rng() < 0.5;
    const src = askFloat ? FLOATERS : SINKERS, other = askFloat ? SINKERS : FLOATERS;
    const target = pick(src, rng), wrongs = sample(other, 2, rng);
    return choiceQ({
      rng: rng, prompt: askFloat ? 'Benda mana yang terapung di air?' : 'Benda mana yang tenggelam di air?',
      speak: askFloat ? 'Benda mana yang terapung di air?' : 'Benda mana yang tenggelam di air?',
      correct: ec(target.e, target.n), wrong: wrongs.map(function (a) { return ec(a.e, a.n); }), cols: 3,
      explain: target.n + (askFloat ? ' terapung karena lebih ringan daripada air.' : ' tenggelam karena lebih berat daripada air.')
    });
  }

  const WEATHER_A = [
    ['Hari sedang hujan. Benda apa yang tepat kita bawa?', ['☂️', 'payung'], [['🧢', 'topi'], ['🕶️', 'kacamata hitam'], ['🩴', 'sandal']], 'Saat hujan kita membawa payung agar tidak basah.'],
    ['Hari sedang dingin. Pakaian apa yang tepat kita pakai?', ['🧥', 'jaket'], [['🩳', 'celana pendek'], ['🩱', 'baju renang'], ['🩴', 'sandal']], 'Saat dingin kita memakai jaket agar tubuh tetap hangat.'],
    ['Hari sedang panas terik. Benda apa yang melindungi kepala kita dari matahari?', ['🧢', 'topi'], [['🧤', 'sarung tangan'], ['🧣', 'syal'], ['🧦', 'kaus kaki']], 'Saat panas kita memakai topi untuk melindungi kepala dari sinar matahari.'],
    ['Langit gelap, angin kencang, dan terdengar suara gemuruh. Cuaca saat itu adalah ...', ['⛈️', 'hujan badai'], [['☀️', 'cerah'], ['🌤️', 'berawan'], ['❄️', 'bersalju']], 'Langit gelap dan suara gemuruh menandakan hujan badai.']
  ];

  function weatherQ(rng) {
    const arr = pick(WEATHER_A, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0],
      correct: ec(arr[1][0], arr[1][1]), wrong: arr[2].map(function (p) { return ec(p[0], p[1]); }), cols: 2,
      explain: arr[3]
    });
  }

  const HEALTHY_A = [
    ['Sebelum makan, sebaiknya kita ...', ['🧼', 'mencuci tangan'], [['📺', 'menonton televisi'], ['🏃', 'berlari kencang'], ['🎮', 'bermain gim']], 'Mencuci tangan dengan sabun mencegah kuman masuk ke tubuh.'],
    ['Agar gigi sehat, kita rajin ...', ['🪥', 'menyikat gigi'], [['🍭', 'makan permen'], ['🥤', 'minum soda'], ['🍫', 'makan cokelat']], 'Menyikat gigi dua kali sehari membuat gigi bersih dan sehat.'],
    ['Makanan yang menyehatkan tubuh adalah ...', ['🥦', 'sayur dan buah'], [['🍟', 'kentang goreng'], ['🍬', 'permen'], ['🥤', 'minuman soda']], 'Sayur dan buah mengandung vitamin yang baik untuk tubuh.'],
    ['Agar badan bugar, kita perlu ...', ['🏃', 'berolahraga'], [['🛋️', 'duduk terus'], ['📱', 'bermain ponsel terus'], ['😴', 'begadang']], 'Olahraga membuat tubuh bugar dan sehat.'],
    ['Saat bersin atau batuk, sebaiknya kita ...', ['🤧', 'menutup mulut dengan lengan'], [['🗣️', 'bersin ke arah teman'], ['👋', 'melambaikan tangan'], ['🎤', 'bernyanyi keras']], 'Menutup mulut saat bersin mencegah kuman menyebar ke orang lain.']
  ];

  function healthyQ(rng) {
    const arr = pick(HEALTHY_A, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0], story: true,
      correct: ec(arr[1][0], arr[1][1]), wrong: arr[2].map(function (p) { return ec(p[0], p[1]); }), cols: 2,
      explain: arr[3]
    });
  }

  const PLANT_A = [
    poolSeed('Tumbuhan membutuhkan ... agar tumbuh subur.', ['💧 air', '🔥 api', '🍬 permen'], 0, 'Tumbuhan membutuhkan air, cahaya matahari, dan udara untuk tumbuh.'),
    poolSeed('Agar dapat membuat makanan, tumbuhan membutuhkan cahaya ...', ['☀️ matahari', '🌙 bulan', '💡 lampu tidur'], 0, 'Tumbuhan berfotosintesis dengan bantuan cahaya matahari.'),
    poolSeed('Bagian tumbuhan yang menyerap air dari tanah adalah ...', ['🌱 akar', '🍃 daun', '🌸 bunga'], 0, 'Akar menyerap air dan zat hara dari dalam tanah.'),
    poolSeed('Bagian tumbuhan yang biasanya berwarna hijau dan tempat membuat makanan adalah ...', ['🍃 daun', '🌱 akar', '🪵 batang'], 0, 'Daun berwarna hijau dan menjadi tempat fotosintesis.')
  ].map(function (s) { s.layout = 'rows'; return s; });

  const DAYNIGHT_A = [
    poolSeed('Saat malam hari, langit terlihat gelap dan dihiasi oleh ...', ['🌙 bulan dan bintang', '☀️ matahari', '🌈 pelangi'], 0, 'Saat malam, bulan dan bintang tampak di langit.'),
    poolSeed('Benda langit yang bersinar terang pada siang hari adalah ...', ['☀️ matahari', '🌙 bulan', '⭐ bintang'], 0, 'Matahari bersinar terang pada siang hari.'),
    poolSeed('Saat pagi hari, matahari terbit dari arah ...', ['timur', 'barat', 'utara', 'selatan'], 0, 'Matahari terbit di sebelah timur dan terbenam di sebelah barat.'),
    poolSeed('Kegiatan yang biasanya dilakukan pada malam hari adalah ...', ['😴 tidur', '🏫 pergi ke sekolah', '☀️ berjemur'], 0, 'Pada malam hari kita beristirahat dan tidur.')
  ].map(function (s) { s.layout = 'rows'; return s; });

  const GROW_A = [
    poolSeed('Urutan pertumbuhan tanaman dari biji yang benar adalah ...', [
      'biji → kecambah → tanaman muda → tanaman berbuah',
      'kecambah → biji → tanaman berbuah → tanaman muda',
      'tanaman berbuah → tanaman muda → kecambah → biji'
    ], 0, 'Biji berkecambah, tumbuh menjadi tanaman muda, lalu berkembang menjadi tanaman yang berbuah.', { layout: 'rows' }),
    poolSeed('Urutan pertumbuhan ayam yang benar adalah ...', [
      'telur → anak ayam → ayam dewasa',
      'anak ayam → telur → ayam dewasa',
      'ayam dewasa → anak ayam → telur'
    ], 0, 'Ayam menetas dari telur, menjadi anak ayam, lalu tumbuh menjadi ayam dewasa.', { layout: 'rows' })
  ];

  function genA(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.2) return animalSoundQ(rng);
      if (r < 0.4) return habitatQ(rng);
      if (r < 0.58) return moveQ(rng);
      if (r < 0.72) return babyQ(rng);
      if (r < 0.86) return coveringQ(rng);
      return foodQ(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.2) return sensesQ(rng);
      if (r < 0.4) return livingQ(rng);
      if (r < 0.58) return floatSinkQ(rng);
      if (r < 0.72) return weatherQ(rng);
      if (r < 0.86) return healthyQ(rng);
      return foodQ(rng);
    }
    const r = rng();
    if (r < 0.28) return pickFrom(PLANT_A, rng);
    if (r < 0.52) return pickFrom(DAYNIGHT_A, rng);
    if (r < 0.68) return pickFrom(GROW_A, rng);
    if (r < 0.84) return floatSinkQ(rng);
    return babyQ(rng);
  }

  /* ================= BAND B ================= */

  const CLASS_ANIMALS = [
    { n: 'kucing', e: '🐱', cls: 'mamalia' }, { n: 'sapi', e: '🐮', cls: 'mamalia' }, { n: 'kuda', e: '🐴', cls: 'mamalia' },
    { n: 'kelelawar', e: '🦇', cls: 'mamalia' }, { n: 'paus', e: '🐳', cls: 'mamalia' }, { n: 'lumba-lumba', e: '🐬', cls: 'mamalia' },
    { n: 'ayam', e: '🐔', cls: 'burung' }, { n: 'elang', e: '🦅', cls: 'burung' }, { n: 'bebek', e: '🦆', cls: 'burung' },
    { n: 'ular', e: '🐍', cls: 'reptil' }, { n: 'kadal', e: '🦎', cls: 'reptil' }, { n: 'penyu', e: '🐢', cls: 'reptil' },
    { n: 'katak', e: '🐸', cls: 'amfibi' }, { n: 'salamander', e: '🦎', cls: 'amfibi' },
    { n: 'ikan mas', e: '🐠', cls: 'ikan' }, { n: 'hiu', e: '🦈', cls: 'ikan' },
    { n: 'kupu-kupu', e: '🦋', cls: 'serangga' }, { n: 'lebah', e: '🐝', cls: 'serangga' }, { n: 'semut', e: '🐜', cls: 'serangga' }, { n: 'belalang', e: '🦗', cls: 'serangga' }
  ].filter(function (a) { return a.cls; });
  const CLASSES = ['mamalia', 'burung', 'reptil', 'amfibi', 'ikan', 'serangga'];

  function animalClassQ(rng) {
    const a = pick(CLASS_ANIMALS, rng);
    const wrongs = sample(CLASSES.filter(function (c) { return c !== a.cls; }), 3, rng);
    return choiceQ({
      rng: rng, prompt: a.n.charAt(0).toUpperCase() + a.n.slice(1) + ' termasuk kelompok hewan ...',
      speak: a.n + ' termasuk kelompok hewan apa?',
      visual: '<div class="v-target-emoji" aria-hidden="true">' + a.e + '</div>',
      correct: t(a.cls), wrong: wrongs.map(t), cols: 2,
      explain: cap(a.n) + ' termasuk kelompok ' + a.cls + '.'
    });
  }

  const PLANT_B = [
    poolSeed('Bagian tumbuhan yang menyerap air dan zat hara dari tanah adalah ...', ['akar', 'daun', 'bunga', 'buah'], 0, 'Akar menyerap air dan zat hara dari tanah.'),
    poolSeed('Bagian tumbuhan yang mengangkut air dari akar ke seluruh tubuh adalah ...', ['batang', 'daun', 'bunga', 'biji'], 0, 'Batang mengangkut air dan zat hara dari akar ke daun.'),
    poolSeed('Tempat tumbuhan membuat makanan melalui fotosintesis adalah ...', ['daun', 'akar', 'biji', 'buah'], 0, 'Fotosintesis terjadi di daun karena daun memiliki klorofil.'),
    poolSeed('Bagian tumbuhan yang biasanya bekerja sama dengan serangga untuk penyerbukan adalah ...', ['bunga', 'akar', 'batang', 'biji'], 0, 'Serangga membantu penyerbukan saat hinggap di bunga.'),
    poolSeed('Biji yang tumbuh menjadi tanaman baru akan terbentuk setelah terjadi ...', ['penyerbukan', 'penguapan', 'pembekuan', 'pembusukan'], 0, 'Setelah penyerbukan dan pembuahan, terbentuklah biji.'),
    poolSeed('Bagian bunga yang berfungsi sebagai alat kelamin jantan adalah ...', ['benang sari', 'putik', 'mahkota', 'kelopak'], 0, 'Benang sari adalah alat kelamin jantan pada bunga; putik adalah alat kelamin betina.')
  ];

  const PHOTO_B = [
    poolSeed('Tumbuhan membuat makanan melalui proses ...', ['fotosintesis', 'pernapasan', 'penguapan', 'pembusukan'], 0, 'Fotosintesis adalah proses tumbuhan membuat makanan dengan bantuan cahaya matahari.'),
    poolSeed('Gas yang diserap tumbuhan saat fotosintesis adalah ...', ['karbon dioksida', 'oksigen', 'nitrogen', 'hidrogen'], 0, 'Tumbuhan menyerap karbon dioksida dan melepaskan oksigen saat fotosintesis.'),
    poolSeed('Gas yang dihasilkan tumbuhan saat fotosintesis adalah ...', ['oksigen', 'karbon dioksida', 'asap', 'uap air'], 0, 'Oksigen hasil fotosintesis bermanfaat bagi makhluk hidup untuk bernapas.'),
    poolSeed('Zat hijau daun yang menangkap cahaya matahari disebut ...', ['klorofil', 'klorin', 'karbohidrat', 'stomata'], 0, 'Klorofil memberi warna hijau pada daun dan menangkap cahaya matahari.'),
    poolSeed('Energi yang diperlukan tumbuhan untuk berfotosintesis berasal dari ...', ['cahaya matahari', 'listrik', 'bunyi', 'angin'], 0, 'Cahaya matahari menjadi sumber energi fotosintesis.'),
    poolSeed('Makanan yang dihasilkan tumbuhan dari fotosintesis berupa ...', ['karbohidrat (glukosa)', 'garam dapur', 'besi', 'kapur'], 0, 'Fotosintesis menghasilkan karbohidrat atau glukosa sebagai cadangan makanan.')
  ];

  const MATTER_B = [
    poolSeed('Es krim yang dibiarkan di bawah sinar matahari akan ...', ['mencair', 'membeku', 'menguap', 'menyublim'], 0, 'Es krim mencair karena menerima panas dari lingkungannya.'),
    poolSeed('Air yang dimasukkan ke freezer akan ...', ['membeku', 'mencair', 'menguap', 'mengembun'], 0, 'Air membeku menjadi es ketika didinginkan sampai di bawah 0°C.'),
    poolSeed('Air yang terus dipanaskan akan mendidih dan ...', ['menguap', 'membeku', 'mencair', 'mengendap'], 0, 'Saat mendidih, air berubah menjadi uap air (menguap).'),
    poolSeed('Benda padat memiliki bentuk dan volume yang ...', ['tetap', 'berubah sesuai wadah', 'tidak menentu', 'selalu membesar'], 0, 'Benda padat memiliki bentuk dan volume yang tetap.'),
    poolSeed('Benda gas di dalam balon akan ...', ['mengisi seluruh ruang balon', 'mempertahankan bentuk balon', 'turun ke bawah', 'berubah menjadi padat'], 0, 'Gas mengisi seluruh ruang yang ditempatinya.'),
    poolSeed('Titik didih air pada tekanan udara normal adalah ...', ['100°C', '0°C', '50°C', '212°C'], 0, 'Air mendidih pada suhu 100°C pada tekanan udara normal.')
  ];

  const SOLAR_B = [
    poolSeed('Planet yang paling dekat dengan Matahari adalah ...', ['Merkurius', 'Venus', 'Bumi', 'Mars'], 0, 'Merkurius adalah planet terdekat dengan Matahari.'),
    poolSeed('Planet terbesar di tata surya kita adalah ...', ['Jupiter', 'Saturnus', 'Bumi', 'Neptunus'], 0, 'Jupiter adalah planet terbesar di tata surya.'),
    poolSeed('Planet yang dikenal sebagai "planet merah" adalah ...', ['Mars', 'Venus', 'Jupiter', 'Merkurius'], 0, 'Mars tampak kemerahan karena banyak mengandung besi oksida.'),
    poolSeed('Bintang yang paling dekat dengan Bumi adalah ...', ['Matahari', 'Sirius', 'Polaris', 'Bulan'], 0, 'Matahari adalah bintang yang paling dekat dengan Bumi.'),
    poolSeed('Satelit alami yang mengelilingi Bumi adalah ...', ['Bulan', 'Matahari', 'Mars', 'Saturnus'], 0, 'Bulan adalah satelit alami Bumi.'),
    poolSeed('Planet yang memiliki cincin paling indah dan mudah terlihat adalah ...', ['Saturnus', 'Mars', 'Venus', 'Merkurius'], 0, 'Saturnus terkenal dengan cincinnya yang lebar dan indah.')
  ];

  const MAGNET_B = [
    poolSeed('Benda yang dapat ditarik oleh magnet adalah ...', ['paku besi', 'karet', 'kertas', 'plastik'], 0, 'Magnet dapat menarik benda-benda yang terbuat dari besi atau baja.'),
    poolSeed('Dua kutub magnet yang sejenis jika didekatkan akan ...', ['tolak-menolak', 'tarik-menarik', 'menempel erat', 'menjadi netral'], 0, 'Kutub sejenis tolak-menolak, kutub tidak sejenis tarik-menarik.'),
    poolSeed('Kutub utara magnet yang didekatkan dengan kutub selatan magnet lain akan ...', ['tarik-menarik', 'tolak-menolak', 'tidak terjadi apa-apa', 'meleleh'], 0, 'Kutub yang tidak sejenis akan tarik-menarik.'),
    poolSeed('Benda berikut yang TIDAK dapat ditarik magnet adalah ...', ['kayu', 'paku', 'jarum', 'gunting besi'], 0, 'Magnet hanya menarik benda magnetis seperti besi dan baja, bukan kayu.'),
    poolSeed('Bagian magnet yang memiliki gaya tarik paling kuat adalah ...', ['kedua kutubnya', 'tengah-tengahnya', 'sisi sampingnya', 'seluruh permukaannya sama kuat'], 0, 'Gaya tarik magnet paling kuat berada di kedua kutubnya.')
  ];

  const FRICTION_B = [
    poolSeed('Permukaan yang paling licin di bawah ini adalah ...', ['lantai yang basah', 'jalan berbatu', 'karpet', 'hamparan pasir'], 0, 'Lantai basah licin karena gaya geseknya sangat kecil.'),
    poolSeed('Permukaan yang memiliki gaya gesek paling besar adalah ...', ['karpet', 'lantai keramik', 'es', 'kaca'], 0, 'Karpet kasar sehingga gaya geseknya besar.'),
    poolSeed('Sepatu sepak bola dibuat bergerigi di bagian bawah agar ...', ['tidak mudah terpeleset', 'terlihat bagus', 'lebih ringan', 'cepat rusak'], 0, 'Pul bergerigi memperbesar gaya gesek sehingga pemain tidak mudah terpeleset.'),
    poolSeed('Minyak pelumas diberikan pada rantai sepeda untuk ...', ['mengurangi gesekan', 'memperbesar gesekan', 'menambah berat', 'membuat rantai berkarat'], 0, 'Pelumas mengurangi gesekan antara bagian-bagian rantai yang bergerak.')
  ];

  const CONDUCTOR_B = [
    poolSeed('Benda yang paling baik menghantarkan listrik adalah ...', ['tembaga', 'karet', 'kayu kering', 'plastik'], 0, 'Tembaga adalah konduktor listrik yang sangat baik.'),
    poolSeed('Benda berikut yang merupakan isolator listrik adalah ...', ['karet', 'besi', 'tembaga', 'aluminium'], 0, 'Karet tidak dapat menghantarkan listrik sehingga disebut isolator.'),
    poolSeed('Benda yang paling baik menghantarkan panas adalah ...', ['besi', 'kayu', 'plastik', 'kain'], 0, 'Besi adalah konduktor panas yang baik.'),
    poolSeed('Gagang panci terbuat dari plastik atau kayu agar ...', ['tangan tidak panas saat mengangkat panci', 'panci lebih cepat panas', 'panci lebih berat', 'warna panci bagus'], 0, 'Plastik dan kayu adalah isolator, sehingga menghambat panas mencapai tangan.')
  ];

  const ADAPT_B = [
    poolSeed('Unta memiliki punuk untuk menyimpan ...', ['cadangan makanan (lemak)', 'air minum', 'pasir', 'udara'], 0, 'Punuk unta menyimpan cadangan makanan berupa lemak.'),
    poolSeed('Cicak memutuskan ekornya ketika dikejar pemangsa untuk ...', ['mengelabui pemangsa', 'menakut-nakuti pemangsa', 'menyimpan makanan', 'bernapas'], 0, 'Cicak memutuskan ekornya agar pemangsa perhatian pada ekor yang bergerak, lalu cicak kabur.'),
    poolSeed('Kaki bebek yang berselaput berguna untuk ...', ['berenang di air', 'memanjat pohon', 'menggali tanah', 'terbang tinggi'], 0, 'Kaki berselaput membantu bebek mendayung saat berenang.'),
    poolSeed('Kaktus memiliki daun berbentuk duri untuk ...', ['mengurangi penguapan air', 'menarik serangga', 'menyimpan air', 'menahan angin'], 0, 'Duri kaktus mengurangi penguapan air di daerah panas dan kering.'),
    poolSeed('Trenggiling melindungi diri dengan cara ...', ['menggulung tubuhnya hingga menyerupai bola', 'menyemprotkan tinta', 'berpura-pura mati', 'mengubah warna kulit'], 0, 'Trenggiling menggulung tubuhnya sehingga kulit bersisik kerasnya melindungi bagian tubuh yang lembut.')
  ];

  const WATER_B = [
    poolSeed('Peristiwa berubahnya air menjadi uap karena panas disebut ...', ['penguapan', 'pengembunan', 'pembekuan', 'penyerapan'], 0, 'Penguapan adalah perubahan air menjadi uap air karena pemanasan.'),
    poolSeed('Peristiwa berubahnya uap air menjadi titik-titik air disebut ...', ['pengembunan', 'penguapan', 'pembekuan', 'pencairan'], 0, 'Pengembunan (kondensasi) terjadi ketika uap air mendingin menjadi air.'),
    poolSeed('Dalam siklus air, air di permukaan bumi menguap terutama karena ...', ['panas matahari', 'angin', 'bulan', 'gempa'], 0, 'Panas matahari menyebabkan air laut, sungai, dan danau menguap.'),
    poolSeed('Air hujan yang meresap ke dalam tanah dan tersimpan di bawah permukaan disebut ...', ['air tanah', 'air laut', 'air hujan', 'air awan'], 0, 'Air yang meresap ke tanah menjadi air tanah.'),
    poolSeed('Tetesan air yang menempel di luar gelas minuman dingin terjadi karena proses ...', ['pengembunan', 'penguapan', 'pembekuan', 'pembakaran'], 0, 'Uap air di udara yang mengenai gelas dingin mengembun menjadi tetesan air.')
  ];

  const CYCLE_B = [
    poolSeed('Urutan daur hidup kupu-kupu yang benar adalah ...', ['telur → ulat → kepompong → kupu-kupu', 'telur → kepompong → ulat → kupu-kupu', 'ulat → telur → kupu-kupu → kepompong'], 0, 'Kupu-kupu mengalami metamorfosis sempurna: telur, ulat, kepompong, lalu kupu-kupu.', { layout: 'rows' }),
    poolSeed('Tahap daur hidup kupu-kupu yang aktif makan dan bertumbuh besar adalah ...', ['ulat', 'telur', 'kepompong', 'kupu-kupu dewasa'], 0, 'Ulat banyak makan sehingga tubuhnya cepat tumbuh besar.'),
    poolSeed('Daur hidup katak yang benar adalah ...', ['telur → kecebong → katak berekor → katak dewasa', 'telur → katak dewasa → kecebong → katak berekor', 'kecebong → telur → katak dewasa → katak berekor'], 0, 'Katak menetas sebagai kecebong, tumbuh kaki, ekornya menyusut, lalu menjadi katak dewasa.', { layout: 'rows' }),
    poolSeed('Hewan yang mengalami metamorfosis sempurna adalah ...', ['kupu-kupu', 'kecoa', 'belalang', 'ayam'], 0, 'Kupu-kupu mengalami metamorfosis sempurna karena melalui tahap kepompong.')
  ];

  const CHAIN_B = [
    poolSeed('Perhatikan rantai makanan: padi → belalang → katak → ular. Yang berperan sebagai produsen adalah ...', ['padi', 'belalang', 'katak', 'ular'], 0, 'Produsen adalah tumbuhan hijau yang dapat membuat makanan sendiri, yaitu padi.'),
    poolSeed('Perhatikan rantai makanan: padi → belalang → katak → ular. Yang berperan sebagai konsumen pertama adalah ...', ['belalang', 'padi', 'katak', 'ular'], 0, 'Konsumen pertama adalah hewan pemakan produsen, yaitu belalang.'),
    poolSeed('Perhatikan rantai makanan: padi → belalang → katak → ular. Jika ular banyak diburu, hewan yang jumlahnya paling cepat bertambah adalah ...', ['katak', 'padi', 'belalang', 'elang'], 0, 'Tanpa pemangsa, jumlah katak akan meningkat lebih cepat.'),
    poolSeed('Dalam ekosistem sawah, yang berperan sebagai pengurai adalah ...', ['jamur dan bakteri', 'padi', 'belalang', 'ular'], 0, 'Jamur dan bakteri menguraikan sisa makhluk hidup menjadi zat hara.')
  ];

  const AIR_B = [
    poolSeed('Selembar kertas jatuh lebih lambat daripada batu karena ...', ['kertas mengalami hambatan (gesekan) udara yang lebih besar', 'kertas lebih berat', 'gravitasi tidak bekerja pada kertas', 'batu ditiup angin'], 0, 'Permukaan kertas yang lebar membuat hambatan udara lebih besar sehingga jatuhnya lebih lambat.', { layout: 'rows' }),
    poolSeed('Parasut bekerja dengan cara ...', ['memperbesar hambatan udara sehingga jatuh lebih lambat', 'menambah berat penerjun', 'menghilangkan gravitasi', 'mendorong tubuh ke atas'], 0, 'Parasut yang lebar memperbesar hambatan udara sehingga penerjun turun perlahan.', { layout: 'rows' }),
    poolSeed('Benda yang dijatuhkan dari ketinggian yang sama di ruang hampa udara akan ...', ['jatuh bersamaan', 'batu selalu lebih dulu', 'kertas selalu lebih lambat', 'melayang selamanya'], 0, 'Tanpa hambatan udara, semua benda mengalami percepatan gravitasi yang sama.')
  ];

  function genB(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.24) return animalClassQ(rng);
      if (r < 0.44) return pickFrom(PLANT_B, rng);
      if (r < 0.64) return pickFrom(PHOTO_B, rng);
      if (r < 0.82) return pickFrom(MATTER_B, rng);
      return pickFrom(SOLAR_B, rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.2) return pickFrom(MAGNET_B, rng);
      if (r < 0.36) return pickFrom(FRICTION_B, rng);
      if (r < 0.52) return pickFrom(CONDUCTOR_B, rng);
      if (r < 0.70) return pickFrom(ADAPT_B, rng);
      if (r < 0.86) return pickFrom(WATER_B, rng);
      return pickFrom(CYCLE_B, rng);
    }
    const r = rng();
    if (r < 0.28) return pickFrom(CHAIN_B, rng);
    if (r < 0.48) return pickFrom(AIR_B, rng);
    if (r < 0.66) return pickFrom(CYCLE_B, rng);
    if (r < 0.82) return pickFrom(ADAPT_B, rng);
    return animalClassQ(rng);
  }

  /* ================= BAND C (static pools) ================= */

  const BIO_C = [
    poolSeed('Hewan yang menyusui anaknya disebut ...', ['mamalia', 'reptil', 'amfibi', 'burung'], 0, 'Mamalia adalah hewan bertulang belakang yang menyusui anaknya.'),
    poolSeed('Katak termasuk kelompok hewan ...', ['amfibi', 'reptil', 'mamalia', 'ikan'], 0, 'Katak hidup di dua alam (air dan darat) dan termasuk amfibi.'),
    poolSeed('Hewan yang berkembang biak dengan cara bertelur disebut ...', ['ovipar', 'vivipar', 'ovovivipar', 'herbivor'], 0, 'Ovipar adalah cara berkembang biak dengan bertelur.'),
    poolSeed('Organ tubuh yang berfungsi memompa darah ke seluruh tubuh adalah ...', ['jantung', 'paru-paru', 'ginjal', 'lambung'], 0, 'Jantung memompa darah agar beredar ke seluruh tubuh.'),
    poolSeed('Organ pernapasan utama pada manusia adalah ...', ['paru-paru', 'jantung', 'hati', 'ginjal'], 0, 'Manusia bernapas dengan paru-paru.'),
    poolSeed('Bagian tumbuhan yang mengangkut air dan mineral dari akar ke daun adalah ...', ['xilem', 'floem', 'stomata', 'kambium'], 0, 'Xilem mengangkut air dan mineral dari akar ke atas; floem mengangkut hasil fotosintesis.'),
    poolSeed('Lubang kecil pada daun sebagai tempat keluar masuknya gas disebut ...', ['stomata', 'xilem', 'klorofil', 'kambium'], 0, 'Stomata adalah pori-pori kecil pada epidermis daun.'),
    poolSeed('Karbohidrat hasil fotosintesis diangkut ke seluruh tubuh tumbuhan melalui ...', ['floem', 'xilem', 'stomata', 'mahkota'], 0, 'Floem mengangkut hasil fotosintesis dari daun ke bagian tumbuhan lainnya.'),
    poolSeed('Perkembangbiakan tumbuhan dengan menggunakan biji disebut ...', ['generatif', 'vegetatif', 'fotosintesis', 'penyerbukan'], 0, 'Perkembangbiakan generatif melibatkan peleburan sel kelamin jantan dan betina, menghasilkan biji.'),
    poolSeed('Bagian bunga yang berfungsi sebagai alat kelamin jantan adalah ...', ['benang sari', 'putik', 'mahkota', 'kelopak'], 0, 'Benang sari adalah alat kelamin jantan pada bunga.'),
    poolSeed('Serangga bernapas dengan menggunakan ...', ['trakea', 'insang', 'paru-paru', 'kulit'], 0, 'Serangga bernapas melalui saluran udara bercabang yang disebut trakea.'),
    poolSeed('Ikan bergerak di air dengan bantuan ...', ['sirip dan ekor', 'kaki berselaput', 'sayap', 'tentakel'], 0, 'Sirip dan ekor membantu ikan berenang dan mengatur arah gerak.')
  ];

  const EARTH_C = [
    poolSeed('Planet terbesar di tata surya adalah ...', ['Jupiter', 'Saturnus', 'Bumi', 'Neptunus'], 0, 'Jupiter adalah planet terbesar di tata surya.'),
    poolSeed('Planet yang paling dekat dengan Matahari adalah ...', ['Merkurius', 'Venus', 'Bumi', 'Mars'], 0, 'Merkurius adalah planet terdekat dengan Matahari.'),
    poolSeed('Rotasi Bumi (Bumi berputar pada porosnya) menyebabkan terjadinya ...', ['pergantian siang dan malam', 'pergantian musim', 'gerhana bulan', 'pasang surut air laut'], 0, 'Rotasi Bumi menyebabkan belahan Bumi bergantian menghadap Matahari sehingga terjadi siang dan malam.'),
    poolSeed('Bumi mengelilingi Matahari satu kali selama sekitar ...', ['365¼ hari', '24 jam', '30 hari', '10 tahun'], 0, 'Satu kali revolusi Bumi membutuhkan waktu sekitar 365¼ hari (satu tahun).'),
    poolSeed('Lapisan Bumi yang paling luar dan tipis disebut ...', ['kerak bumi', 'mantel', 'inti luar', 'inti dalam'], 0, 'Kerak bumi adalah lapisan paling luar dan paling tipis dari Bumi.'),
    poolSeed('Lapisan atmosfer yang paling dekat dengan permukaan Bumi dan tempat terjadinya cuaca adalah ...', ['troposfer', 'stratosfer', 'mesosfer', 'termosfer'], 0, 'Troposfer adalah lapisan atmosfer paling bawah tempat terjadinya sebagai besar cuaca.'),
    poolSeed('Perubahan wujud air menjadi uap air disebut ...', ['penguapan', 'pengembunan', 'pembekuan', 'pengendapan'], 0, 'Penguapan adalah perubahan air menjadi uap.'),
    poolSeed('Batuan yang terbentuk dari pendinginan dan pembekuan magma disebut batuan ...', ['beku', 'sedimen', 'metamorf', 'kapur'], 0, 'Batuan beku terbentuk dari magma yang mendingin dan membeku.'),
    poolSeed('Pengikisan permukaan Bumi oleh air, angin, atau es disebut ...', ['erosi', 'sedimentasi', 'pelapukan', 'pembekuan'], 0, 'Erosi adalah pengikisan batuan atau tanah oleh air, angin, gletser, atau gelombang laut.'),
    poolSeed('Gas rumah kaca utama yang menyebabkan pemanasan global adalah ...', ['karbon dioksida', 'oksigen', 'nitrogen', 'helium'], 0, 'Karbon dioksida (CO₂) menahan panas di atmosfer sehingga memicu pemanasan global.'),
    poolSeed('Kegiatan 3R untuk menjaga lingkungan berarti ...', ['reduce, reuse, recycle', 'read, run, rest', 'repair, remove, replace', 'refuse, repeat, reject'], 0, '3R adalah reduce (mengurangi), reuse (menggunakan kembali), dan recycle (mendaur ulang).'),
    poolSeed('Energi yang berasal dari sinar Matahari disebut energi ...', ['surya', 'angin', 'air', 'biomassa'], 0, 'Energi surya adalah energi yang berasal dari Matahari.')
  ];

  const PHYS_C = [
    poolSeed('Ketika kita mendorong meja dan meja bergerak, gaya dapat ...', ['mengubah posisi benda', 'mengubah warna benda', 'menambah massa benda', 'mengubah bentuk meja'], 0, 'Gaya dapat mengubah posisi atau arah gerak benda.'),
    poolSeed('Buah kelapa yang jatuh ke bawah dipengaruhi oleh gaya ...', ['gravitasi', 'magnet', 'listrik', 'pegas'], 0, 'Gaya gravitasi Bumi menarik benda menuju pusat Bumi.'),
    poolSeed('Satuan gaya dalam Sistem Internasional (SI) adalah ...', ['newton', 'joule', 'watt', 'meter'], 0, 'Satuan gaya dalam SI adalah newton (N).'),
    poolSeed('Energi yang dimiliki benda karena gerakannya disebut energi ...', ['kinetik', 'potensial', 'kimia', 'listrik'], 0, 'Energi kinetik adalah energi yang dimiliki benda yang sedang bergerak.'),
    poolSeed('Energi yang dimiliki benda karena kedudukan atau ketinggiannya disebut energi ...', ['potensial', 'kinetik', 'kalor', 'bunyi'], 0, 'Energi potensial gravitasi bergantung pada massa, gravitasi, dan ketinggian benda.'),
    poolSeed('Perubahan energi pada setrika listrik adalah ...', ['listrik menjadi kalor', 'kalor menjadi listrik', 'listrik menjadi gerak', 'gerak menjadi cahaya'], 0, 'Setrika listrik mengubah energi listrik menjadi energi kalor (panas).'),
    poolSeed('Perubahan energi pada kipas angin adalah ...', ['listrik menjadi gerak', 'gerak menjadi listrik', 'listrik menjadi cahaya', 'kalor menjadi bunyi'], 0, 'Kipas angin mengubah energi listrik menjadi energi gerak.'),
    poolSeed('Benda yang dapat menghantarkan panas dengan baik disebut ...', ['konduktor', 'isolator', 'semikonduktor', 'isolator termal'], 0, 'Konduktor adalah benda yang mudah menghantarkan panas.'),
    poolSeed('Peristiwa berikut yang merupakan perubahan kimia adalah ...', ['besi berkarat', 'es mencair', 'air mendidih', 'kertas sobek'], 0, 'Besi berkarat menghasilkan zat baru sehingga termasuk perubahan kimia.'),
    poolSeed('Peristiwa berikut yang merupakan perubahan fisika adalah ...', ['es mencair', 'kertas terbakar', 'besi berkarat', 'nasi menjadi basi'], 0, 'Es mencair hanya mengubah wujud tanpa membentuk zat baru.'),
    poolSeed('Sifat bayangan pada cermin datar adalah ...', ['semu, tegak, dan sama besar', 'nyata, terbalik, dan diperbesar', 'semu, terbalik, dan diperkecil', 'nyata, tegak, dan diperkecil'], 0, 'Cermin datar menghasilkan bayangan semu, tegak, dan sama besar dengan bendanya.'),
    poolSeed('Zat tunggal murni yang tidak dapat diuraikan lagi menjadi zat lain yang lebih sederhana disebut ...', ['unsur', 'senyawa', 'campuran', 'koloid'], 0, 'Unsur adalah zat tunggal yang tidak dapat diuraikan secara kimia menjadi zat yang lebih sederhana.')
  ];

  /* ================= BAND D (static pools) ================= */

  const BIO_D = [
    poolSeed('Unit terkecil penyusun semua makhluk hidup adalah ...', ['sel', 'jaringan', 'organ', 'atom'], 0, 'Sel adalah unit struktural dan fungsional terkecil kehidupan.'),
    poolSeed('Organel sel yang berfungsi sebagai tempat respirasi sel penghasil energi (ATP) adalah ...', ['mitokondria', 'ribosom', 'lisosom', 'badan Golgi'], 0, 'Mitokondria disebut "pusat tenaga sel" karena menghasilkan ATP melalui respirasi sel.'),
    poolSeed('Pembelahan sel yang menghasilkan empat sel anak dengan jumlah kromosom setengah dari sel induk disebut ...', ['meiosis', 'mitosis', 'amitosis', 'fragmentasi'], 0, 'Meiosis terjadi pada pembentukan sel kelamin dan menghasilkan 4 sel dengan kromosom haploid.'),
    poolSeed('Materi genetik berupa untaian DNA di dalam inti sel terkemas dalam struktur yang disebut ...', ['kromosom', 'ribosom', 'membran', 'vakuola'], 0, 'DNA terkemas bersama protein histon membentuk kromosom.'),
    poolSeed('Bagian sel yang mengatur keluar masuknya zat adalah ...', ['membran sel', 'dinding sel', 'inti sel', 'sitoplasma'], 0, 'Membran sel bersifat semipermeabel sehingga mengatur keluar masuknya zat.'),
    poolSeed('Pembelahan sel untuk pertumbuhan dan perbaikan jaringan tubuh disebut ...', ['mitosis', 'meiosis', 'fertilisasi', 'fragmentasi'], 0, 'Mitosis menghasilkan dua sel anak yang identik dengan sel induk dan berperan dalam pertumbuhan serta perbaikan jaringan.'),
    poolSeed('Organel tempat berlangsungnya fotosintesis pada sel tumbuhan adalah ...', ['kloroplas', 'mitokondria', 'ribosom', 'lisosom'], 0, 'Kloroplas mengandung klorofil dan merupakan tempat fotosintesis.'),
    poolSeed('Organel tempat sintesis protein adalah ...', ['ribosom', 'lisosom', 'mitokondria', 'vakuola'], 0, 'Ribosom adalah tempat sintesis protein.'),
    poolSeed('Bagian paru-paru tempat pertukaran oksigen dan karbon dioksida adalah ...', ['alveolus', 'bronkus', 'trakea', 'laring'], 0, 'Alveolus adalah gelembung halus di paru-paru tempat pertukaran gas.'),
    poolSeed('Hormon yang berperan menurunkan kadar gula darah adalah ...', ['insulin', 'adrenalin', 'tiroksin', 'testosteron'], 0, 'Insulin diproduksi pankreas untuk menurunkan kadar glukosa darah.'),
    poolSeed('Organel sel yang berfungsi mencerna zat sisa atau organel yang sudah rusak adalah ...', ['lisosom', 'ribosom', 'kloroplas', 'membran sel'], 0, 'Lisosom mengandung enzim pencerna untuk mendaur ulang komponen sel yang rusak.'),
    poolSeed('Persilangan monohibrid antara dua individu heterozigot (Mm × Mm) menghasilkan perbandingan fenotipe ...', ['3 : 1', '1 : 1', '9 : 3 : 3 : 1', '1 : 2 : 1'], 0, 'Mm × Mm menghasilkan keturunan MM, Mm, Mm, mm dengan perbandingan fenotipe dominan : resesif = 3 : 1.')
  ];

  const PHYS_D = [
    poolSeed('Besaran yang memiliki nilai dan arah disebut besaran ...', ['vektor', 'skalar', 'pokok', 'turunan'], 0, 'Besaran vektor memiliki nilai dan arah, misalnya perpindahan dan gaya.'),
    poolSeed('Satuan energi dalam Sistem Internasional (SI) adalah ...', ['joule', 'newton', 'watt', 'pascal'], 0, 'Satuan energi dalam SI adalah joule (J).'),
    poolSeed('Hukum I Newton dikenal juga sebagai hukum ...', ['kelembaman (inersia)', 'aksi-reaksi', 'kekekalan energi', 'gravitasi universal'], 0, 'Hukum I Newton menjelaskan sifat kelembaman benda.'),
    poolSeed('Kelajuan sebuah benda dirumuskan sebagai ...', ['jarak dibagi waktu', 'waktu dibagi jarak', 'gaya dikali jarak', 'massa dikali percepatan'], 0, 'Kelajuan = jarak ÷ waktu (v = s/t).'),
    poolSeed('Besarnya percepatan gravitasi di permukaan Bumi kira-kira ...', ['9,8 m/s²', '3,4 m/s²', '98 m/s²', '1,6 m/s²'], 0, 'Percepatan gravitasi di permukaan Bumi kira-kira 9,8 m/s².'),
    poolSeed('Usaha dihitung dengan rumus ...', ['W = F × s', 'W = F ÷ s', 'W = m × v', 'W = F ÷ t'], 0, 'Usaha sama dengan gaya dikali perpindahan searah gaya: W = F × s.'),
    poolSeed('Energi potensial gravitasi suatu benda dirumuskan sebagai ...', ['Ep = m × g × h', 'Ep = ½ m v²', 'Ep = F × s', 'Ep = m ÷ (g × h)'], 0, 'Energi potensial gravitasi: Ep = m × g × h.'),
    poolSeed('Tekanan didefinisikan sebagai ...', ['gaya per satuan luas', 'massa per satuan volume', 'usaha per satuan waktu', 'jarak per satuan waktu'], 0, 'Tekanan (P) = gaya (F) ÷ luas bidang tekan (A).'),
    poolSeed('Massa jenis suatu zat dirumuskan sebagai ...', ['massa dibagi volume', 'volume dibagi massa', 'massa dikali volume', 'gaya dibagi luas'], 0, 'Massa jenis ρ = m ÷ V.'),
    poolSeed('Hukum Ohm menyatakan hubungan ...', ['V = I × R', 'V = I ÷ R', 'I = V × R', 'R = V × I'], 0, 'Hukum Ohm: tegangan V = kuat arus I × hambatan R.'),
    poolSeed('Frekuensi gelombang diukur dalam satuan ...', ['hertz (Hz)', 'meter (m)', 'joule (J)', 'newton (N)'], 0, 'Frekuensi adalah jumlah getaran per detik dengan satuan hertz (Hz).'),
    poolSeed('Cermin yang dapat menghasilkan bayangan diperbesar ketika benda berada dekat cermin adalah cermin ...', ['cekung', 'cembung', 'datar', 'silindris'], 0, 'Cermin cekung bersifat mengumpulkan cahaya dan dapat memperbesar bayangan.')
  ];

  const EARTH_D = [
    poolSeed('Partikel penyusun atom yang bermuatan negatif adalah ...', ['elektron', 'proton', 'neutron', 'inti atom'], 0, 'Elektron bermuatan negatif dan mengelilingi inti atom.'),
    poolSeed('Jumlah proton dalam inti atom disebut ...', ['nomor atom', 'nomor massa', 'massa atom', 'valensi'], 0, 'Nomor atom adalah jumlah proton dalam inti atom.'),
    poolSeed('Ikatan kimia yang terjadi karena pemakaian bersama pasangan elektron disebut ikatan ...', ['kovalen', 'ion', 'logam', 'hidrogen'], 0, 'Ikatan kovalen terbentuk ketika atom-atom berbagi pasangan elektron.'),
    poolSeed('Larutan yang bersifat asam memiliki pH ...', ['kurang dari 7', 'lebih dari 7', 'sama dengan 7', 'selalu 14'], 0, 'Larutan asam memiliki pH < 7, netral pH = 7, dan basa pH > 7.'),
    poolSeed('Reaksi antara asam dan basa akan menghasilkan ...', ['garam dan air', 'gas oksigen dan logam', 'asam yang lebih kuat', 'endapan karbon'], 0, 'Reaksi netralisasi asam + basa menghasilkan garam dan air.'),
    poolSeed('Perubahan wujud zat dari padat menjadi gas disebut ...', ['menyublim', 'mengembun', 'membeku', 'mencair'], 0, 'Menyublim adalah perubahan wujud dari padat langsung menjadi gas.'),
    poolSeed('Gelombang bunyi termasuk jenis gelombang ...', ['longitudinal', 'transversal', 'elektromagnetik', 'stasioner'], 0, 'Gelombang bunyi adalah gelombang longitudinal yang arah getarnya sejajar arah rambat.'),
    poolSeed('Teori pewarisan sifat melalui faktor pembawa sifat dirumuskan oleh ...', ['Gregor Mendel', 'Charles Darwin', 'Louis Pasteur', 'Robert Hooke'], 0, 'Gregor Mendel dikenal sebagai bapak genetika.'),
    poolSeed('Individu dengan genotipe Mm (dua alel berbeda) disebut ...', ['heterozigot', 'homozigot dominan', 'homozigot resesif', 'haploid'], 0, 'Heterozigot berarti pasangan alelnya berbeda.'),
    poolSeed('Lapisan atmosfer yang melindungi Bumi dari sinar ultraviolet berlebih adalah ...', ['lapisan ozon', 'troposfer', 'ionosfer', 'eksosfer'], 0, 'Lapisan ozon di stratosfer menyerap sebagian besar sinar ultraviolet.'),
    poolSeed('Alat yang digunakan untuk mencatat kekuatan gempa bumi adalah ...', ['seismograf', 'barometer', 'termometer', 'anemometer'], 0, 'Seismograf mencatat getaran gempa bumi.'),
    poolSeed('Langkah pertama dalam melakukan metode ilmiah adalah ...', ['merumuskan masalah', 'menulis kesimpulan', 'melakukan percobaan', 'mengolah data'], 0, 'Metode ilmiah diawali dengan merumuskan masalah lalu menyusun hipotesis.'),
    poolSeed('Variabel yang sengaja diubah oleh peneliti dalam suatu percobaan disebut variabel ...', ['bebas (independen)', 'terikat (dependen)', 'kontrol', 'tergantung'], 0, 'Variabel bebas adalah variabel yang diubah untuk melihat pengaruhnya.'),
    poolSeed('Variabel yang diukur atau diamati sebagai hasil percobaan disebut variabel ...', ['terikat (dependen)', 'bebas (independen)', 'kontrol', 'perantara'], 0, 'Variabel terikat adalah variabel yang dipengaruhi variabel bebas.'),
    poolSeed('Perkiraan sementara terhadap jawaban suatu masalah yang akan diuji melalui percobaan disebut ...', ['hipotesis', 'kesimpulan', 'teori', 'data'], 0, 'Hipotesis adalah jawaban sementara yang harus diuji kebenarannya.'),
    poolSeed('Variabel yang dijaga tetap agar tidak memengaruhi hasil percobaan disebut variabel ...', ['kontrol', 'bebas', 'terikat', 'acak'], 0, 'Variabel kontrol dijaga konstan agar hasil percobaan hanya dipengaruhi variabel bebas.')
  ];

  function genC(tier, rng) {
    if (tier === 1) return pickFrom(BIO_C, rng);
    if (tier === 2) return pickFrom(EARTH_C, rng);
    return pickFrom(PHYS_C, rng);
  }

  function genD(tier, rng) {
    if (tier === 1) return pickFrom(BIO_D, rng);
    if (tier === 2) return pickFrom(PHYS_D, rng);
    return pickFrom(EARTH_D, rng);
  }

  JP.register('science', 'A', genA);
  JP.register('science', 'B', genB);
  JP.register('science', 'C', genC);
  JP.register('science', 'D', genD);
})(typeof window !== 'undefined' ? window : globalThis);
