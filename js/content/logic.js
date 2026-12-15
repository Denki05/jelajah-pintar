(function (root) {
  'use strict';
  const JP = root.JP;
  const O = JP.O, choiceQ = JP.choiceQ, staticQ = JP.staticQ, pick = JP.pick, sample = JP.sample, randInt = JP.randInt, shuffle = JP.shuffle;

  function seed(prompt, correct, wrongs, explain, extra) {
    const s = { p: prompt, s: prompt, o: [correct].concat(wrongs), a: 0, ex: explain };
    if (extra) {
      if (extra.speak) s.s = extra.speak;
      if (extra.visual) s.v = extra.visual;
      if (extra.layout) s.layout = extra.layout;
    }
    return s;
  }
  function pickFrom(pool, rng) { return staticQ(pick(pool, rng), rng); }
  function ec(e, label) { return O.ec(e, label); }
  function t(text) { return O.t(text); }
  function wrongNums(correct, count, opts) {
    const suffix = (opts && opts.suffix) || '';
    const c = O.n(correct, suffix).label;
    return JP.numOptions(correct, opts.rng, Object.assign({ count: count + 1 }, opts || {})).filter(function (o) { return o.label !== c; });
  }
  function names(n, rng) { return sample(['Andi', 'Budi', 'Citra', 'Dedi', 'Eka', 'Fajar', 'Gita', 'Hana', 'Indra', 'Joko'], n, rng); }

  /* ================= BAND A ================= */

  const CAT_EMOJI = {
    buah: { label: 'buah', items: [['🍎', 'apel'], ['🍌', 'pisang'], ['🍇', 'anggur'], ['🍉', 'semangka'], ['🍊', 'jeruk'], ['🍓', 'stroberi'], ['🍍', 'nanas']] },
    hewan: { label: 'hewan', items: [['🐱', 'kucing'], ['🐶', 'anjing'], ['🐮', 'sapi'], ['🐰', 'kelinci'], ['🦁', 'singa'], ['🐔', 'ayam']] },
    kendaraan: { label: 'kendaraan', items: [['🚗', 'mobil'], ['🚌', 'bus'], ['🚲', 'sepeda'], ['✈️', 'pesawat'], ['🚂', 'kereta'], ['🚤', 'perahu']] },
    pakaian: { label: 'pakaian', items: [['👕', 'baju'], ['👖', 'celana'], ['👟', 'sepatu'], ['🧢', 'topi'], ['🧦', 'kaus kaki']] }
  };
  const CAT_KEYS = Object.keys(CAT_EMOJI);

  function oddCategoryA(rng) {
    const catKey = pick(CAT_KEYS, rng);
    const otherKey = pick(CAT_KEYS.filter(function (k) { return k !== catKey; }), rng);
    const members = sample(CAT_EMOJI[catKey].items, 3, rng);
    const intruder = pick(CAT_EMOJI[otherKey].items, rng);
    const baseLabel = CAT_EMOJI[catKey].label;
    const baseOpts = members.map(function (m, i) { return O.h(m[1], '<span class="opt-stack"><span class="opt-emoji">' + m[0] + '</span><span class="opt-cap">' + JP.esc(m[1]) + '</span></span>', m[1] + ' ' + (i + 1)); });
    return choiceQ({
      rng: rng, prompt: 'Mana yang BUKAN ' + baseLabel + '?', speak: 'Mana yang bukan ' + baseLabel + '?',
      correct: O.h(intruder[1], '<span class="opt-stack"><span class="opt-emoji">' + intruder[0] + '</span><span class="opt-cap">' + JP.esc(intruder[1]) + '</span></span>', intruder[1] + ' ' + (members.length + 1)),
      wrong: baseOpts, cols: 4,
      explain: intruder[1] + ' bukan ' + baseLabel + ', melainkan ' + CAT_EMOJI[otherKey].label + '.'
    });
  }

  function categoryMemberA(rng) {
    const catKey = pick(CAT_KEYS, rng);
    const correct = pick(CAT_EMOJI[catKey].items, rng);
    const wrongs = [];
    CAT_KEYS.filter(function (k) { return k !== catKey; }).forEach(function (k) {
      wrongs.push(pick(CAT_EMOJI[k].items, rng));
    });
    return choiceQ({
      rng: rng, prompt: 'Mana yang termasuk ' + CAT_EMOJI[catKey].label + '?', speak: 'Mana yang termasuk ' + CAT_EMOJI[catKey].label + '?',
      correct: ec(correct[0], correct[1]), wrong: sample(wrongs, 3, rng).map(function (m) { return ec(m[0], m[1]); }), cols: 4,
      explain: correct[1] + ' termasuk ' + CAT_EMOJI[catKey].label + '.'
    });
  }

  const USES_A = [
    { e: '✂️', n: 'gunting', fn: 'memotong kertas' }, { e: '✏️', n: 'pensil', fn: 'menulis dan menggambar' },
    { e: '🥄', n: 'sendok', fn: 'makan' }, { e: '🪥', n: 'sikat gigi', fn: 'menyikat gigi' },
    { e: '🛏️', n: 'tempat tidur', fn: 'tidur' }, { e: '🍳', n: 'wajan', fn: 'memasak' },
    { e: '☂️', n: 'payung', fn: 'melindungi diri dari hujan' }, { e: '📚', n: 'buku', fn: 'membaca' },
    { e: '🔑', n: 'kunci', fn: 'membuka pintu' }, { e: '🧹', n: 'sapu', fn: 'menyapu lantai' },
    { e: '🪑', n: 'kursi', fn: 'duduk' }, { e: '🥤', n: 'gelas', fn: 'minum' }
  ];

  function functionItemA(rng) {
    const target = pick(USES_A, rng);
    const wrongs = sample(USES_A.filter(function (u) { return u.fn !== target.fn; }), 3, rng);
    return choiceQ({
      rng: rng, prompt: 'Apa kegunaan ' + target.n + '?', speak: 'Apa kegunaan ' + target.n + '?',
      visual: '<div class="v-target-emoji" aria-hidden="true">' + target.e + '</div>',
      correct: t(target.fn), wrong: wrongs.map(function (u) { return t(u.fn); }), cols: 2,
      explain: target.n + ' digunakan untuk ' + target.fn + '.'
    });
  }

  const ASSOC_A = [
    ['Saat hujan turun, kita memakai ...', ['☂️', 'payung'], [['🕶️', 'kacamata hitam'], ['🧤', 'sarung tangan'], ['🩴', 'sandal jepit']], 'Saat hujan kita memakai payung.'],
    ['Saat lapar, kita ...', ['🍽️', 'makan'], [['😴', 'tidur'], ['🏃', 'berlari'], ['📖', 'membaca']], 'Saat lapar kita makan agar tubuh berenergi.'],
    ['Saat haus, kita ...', ['🥤', 'minum'], [['😴', 'tidur'], ['🎨', 'menggambar'], ['🏊', 'berenang']], 'Saat haus kita minum air.'],
    ['Saat mengantuk, kita ...', ['😴', 'tidur'], [['🍽️', 'makan'], ['🏀', 'bermain bola'], ['🎤', 'bernyanyi']], 'Saat mengantuk kita beristirahat dan tidur.'],
    ['Saat tubuh kotor, kita ...', ['🛁', 'mandi'], [['📚', 'belajar'], ['🍳', 'memasak'], ['🎮', 'bermain gim']], 'Saat kotor kita mandi agar tubuh bersih dan sehat.'],
    ['Saat kaki terluka, kita segera ...', ['🩹', 'membersihkan dan menutupnya dengan plester'], [['🍭', 'membeli permen'], ['🎈', 'meniup balon'], ['📺', 'menonton televisi']], 'Luka sebaiknya dibersihkan lalu ditutup plester agar tidak infeksi.']
  ];

  function associationA(rng) {
    const arr = pick(ASSOC_A, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0], story: true,
      correct: ec(arr[1][0], arr[1][1]), wrong: arr[2].map(function (p) { return ec(p[0], p[1]); }), cols: 2,
      explain: arr[3]
    });
  }

  const RIDDLE_A = [
    ['Aku berawal dari telur, menetas menjadi ulat, lalu menjadi kepompong, dan akhirnya menjadi ...', ['🦋', 'kupu-kupu'], [['🐝', 'lebah'], ['🐦', 'burung'], ['🐛', 'ulat']]],
    ['Aku sangat tinggi, berleher panjang, dan makan daun di pohon. Aku adalah ...', ['🦒', 'jerapah'], [['🐘', 'gajah'], ['🦁', 'singa'], ['🦓', 'zebra']]],
    ['Aku hidup di air dan bernapas dengan insang. Aku adalah ...', ['🐟', 'ikan'], [['🐸', 'katak'], ['🐢', 'penyu'], ['🦆', 'bebek']]],
    ['Aku berwarna hitam putih dan makan bambu. Aku adalah ...', ['🐼', 'panda'], [['🐨', 'koala'], ['🐻', 'beruang'], ['🦓', 'zebra']]],
    ['Aku punya belalai yang sangat panjang. Aku adalah ...', ['🐘', 'gajah'], [['🦏', 'badak'], ['🦛', 'kuda nil'], ['🦒', 'jerapah']]],
    ['Aku suka melompat dan makan wortel. Aku adalah ...', ['🐰', 'kelinci'], [['🐭', 'tikus'], ['🐹', 'hamster'], ['🐿️', 'tupai']]],
    ['Aku disebut raja hutan dan suaraku mengaum kuat. Aku adalah ...', ['🦁', 'singa'], [['🐯', 'harimau'], ['🐻', 'beruang'], ['🦊', 'rubah']]],
    ['Aku punya empat kaki, tempurung keras di punggung, dan berjalan sangat lambat. Aku adalah ...', ['🐢', 'kura-kura'], [['🐌', 'siput'], ['🐍', 'ular'], ['🦎', 'kadal']]]
  ];

  function riddleWhoA(rng) {
    const arr = pick(RIDDLE_A, rng);
    const wrongs = arr[2].filter(function (w) { return w[1].indexOf('?') === -1; });
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('Aku adalah ...', 'Aku adalah hewan apa?'),
      correct: ec(arr[1][0], arr[1][1]), wrong: wrongs.map(function (w) { return ec(w[0], w[1]); }), cols: 2,
      explain: 'Jawabannya ' + arr[1][1] + '.'
    });
  }

  const PAIRS_A = [
    [['🐜', 'semut'], ['🐱', 'kucing'], ['🐘', 'gajah']],
    [['🐤', 'anak ayam'], ['🐔', 'ayam'], ['🐮', 'sapi']],
    [['🐐', 'kambing'], ['🐮', 'sapi'], ['🐘', 'gajah']],
    [['🐱', 'kucing'], ['🐴', 'kuda'], ['🐘', 'gajah']],
    [['🐟', 'ikan'], ['🐢', 'penyu'], ['🐬', 'lumba-lumba']],
    [['🐜', 'semut'], ['🐝', 'lebah'], ['🦋', 'kupu-kupu']]
  ];

  function compareTwoAnimalsA(rng) {
    const pair = pick(PAIRS_A, rng);
    const askBig = rng() < 0.5;
    const big = pair[2], small = pair[0];
    return choiceQ({
      rng: rng, prompt: askBig ? 'Mana hewan yang lebih besar?' : 'Mana hewan yang lebih kecil?',
      speak: askBig ? 'Mana hewan yang lebih besar?' : 'Mana hewan yang lebih kecil?',
      correct: ec((askBig ? big : small)[0], (askBig ? big : small)[1]),
      wrong: [ec((askBig ? small : big)[0], (askBig ? small : big)[1])], cols: 2,
      explain: (askBig ? big[1] : small[1]) + ' lebih ' + (askBig ? 'besar' : 'kecil') + ' daripada ' + (askBig ? small[1] : big[1]) + '.'
    });
  }

  const COND_A = [
    ['Jika hujan turun, maka ...', ['🌧️', 'jalan menjadi basah'], [['☀️', 'jalan menjadi kering'], ['🏜️', 'gurun menjadi hijau'], ['🔥', 'api semakin besar']], 'Hujan membuat jalan dan tanah menjadi basah.'],
    ['Jika kita lapar, maka kita perlu ...', ['🍽️', 'makan'], [['😴', 'tidur'], ['🎨', 'menggambar'], ['🏊', 'berenang']], 'Rasa lapar adalah tanda tubuh membutuhkan makanan.'],
    ['Jika kita mengantuk, maka sebaiknya kita ...', ['😴', 'tidur'], [['🏀', 'bermain bola'], ['🍬', 'makan permen'], ['📺', 'menonton terus']], 'Tidur cukup membuat tubuh segar kembali.'],
    ['Jika kucing merasa terancam, maka ia ...', ['🐱', 'mengangkat bulu dan mendesis'], [['🎵', 'bernyanyi'], ['💃', 'menari'], ['📖', 'membaca buku']], 'Kucing mengangkat bulunya untuk terlihat lebih besar saat merasa terancam.'],
    ['Jika gelas kaca jatuh ke lantai, maka gelas akan ...', ['🥛', 'pecah'], [['🎈', 'mengembang'], ['❄️', 'membeku'], ['🌱', 'tumbuh']], 'Gelas kaca rapuh dan akan pecah jika terjatuh.']
  ];

  function conditionalA(rng) {
    const arr = pick(COND_A, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('maka ...', 'maka apa yang terjadi?'), story: true,
      correct: ec(arr[1][0], arr[1][1]), wrong: arr[2].map(function (p) { return ec(p[0], p[1]); }), cols: 2,
      explain: arr[3]
    });
  }

  function orderSizeA(rng) {
    const set = pick(PAIRS_A, rng);
    const askSmall = rng() < 0.5;
    const asc = [set[0], set[1], set[2]];
    const target = askSmall ? asc : asc.slice().reverse();
    const seen = {};
    const uniq = [];
    [target, [target[0], target[2], target[1]], [target[1], target[0], target[2]], [target[2], target[0], target[1]], [target[1], target[2], target[0]]].forEach(function (p) {
      const key = p.map(function (x) { return x[1]; }).join('|');
      if (!seen[key]) { seen[key] = true; uniq.push(p); }
    });
    const label = function (p) { return p.map(function (x) { return x[1]; }).join(' → '); };
    const opt = function (p) { return O.h(label(p), '<span class="opt-seq">' + p.map(function (x) { return '<span class="opt-emoji" aria-hidden="true">' + x[0] + '</span>'; }).join('<span aria-hidden="true">→</span>') + '</span>', label(p)); };
    const correctP = uniq.shift();
    return choiceQ({
      rng: rng, prompt: askSmall ? 'Urutkan dari yang paling kecil ke yang paling besar!' : 'Urutkan dari yang paling besar ke yang paling kecil!',
      speak: askSmall ? 'Urutkan hewan dari yang paling kecil ke yang paling besar.' : 'Urutkan hewan dari yang paling besar ke yang paling kecil.',
      correct: opt(correctP), wrong: shuffle(uniq, rng).slice(0, 3).map(opt), cols: 2, layout: 'rows',
      explain: 'Urutan yang benar: ' + label(correctP) + '.'
    });
  }

  const TRANS_A = [
    { adj: 'tinggi', high: 'tinggi', low: 'pendek', items: [['🦒', 'jerapah'], ['🐘', 'gajah'], ['🐱', 'kucing']] },
    { adj: 'cepat', high: 'cepat', low: 'lambat', items: [['🐆', 'cheetah'], ['🐴', 'kuda'], ['🐰', 'kelinci']] },
    { adj: 'lambat', high: 'lambat', low: 'cepat', items: [['🐌', 'siput'], ['🐢', 'penyu'], ['🐰', 'kelinci']] },
    { adj: 'besar', high: 'besar', low: 'kecil', items: [['🐳', 'paus'], ['🐬', 'lumba-lumba'], ['🐠', 'ikan']] }
  ];

  function transitiveA(rng) {
    const tr = pick(TRANS_A, rng);
    const a = tr.items[0], b = tr.items[1], c = tr.items[2];
    const askHigh = rng() < 0.5;
    const word = askHigh ? tr.high : tr.low;
    const correct = askHigh ? a : c;
    return choiceQ({
      rng: rng, prompt: a[1] + ' lebih ' + tr.adj + ' daripada ' + b[1] + '. ' + b[1] + ' lebih ' + tr.adj + ' daripada ' + c[1] + '. Siapa yang paling ' + word + '?',
      speak: a[1] + ' lebih ' + tr.adj + ' daripada ' + b[1] + '. ' + b[1] + ' lebih ' + tr.adj + ' daripada ' + c[1] + '. Siapa yang paling ' + word + '?',
      story: true,
      correct: ec(correct[0], correct[1]), wrong: [ec(b[0], b[1]), ec((askHigh ? c : a)[0], (askHigh ? c : a)[1])], cols: 3,
      explain: 'Urutan dari yang paling ' + tr.high + ' ke paling ' + tr.low + ': ' + a[1] + ', ' + b[1] + ', ' + c[1] + '. Jadi yang paling ' + word + ' adalah ' + correct[1] + '.'
    });
  }

  function genA(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.3) return oddCategoryA(rng);
      if (r < 0.55) return categoryMemberA(rng);
      if (r < 0.8) return functionItemA(rng);
      return associationA(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.34) return compareTwoAnimalsA(rng);
      if (r < 0.68) return conditionalA(rng);
      return associationA(rng);
    }
    const r = rng();
    if (r < 0.3) return orderSizeA(rng);
    if (r < 0.6) return riddleWhoA(rng);
    if (r < 0.8) return transitiveA(rng);
    return conditionalA(rng);
  }

  /* ================= BAND B ================= */

  const ANALOGY_B = [
    ['Kucing : meong = Anjing : ...', 'guk-guk', ['cuit-cuit', 'petok-petok', 'mbee'], 'Suara anjing adalah guk-guk, sama seperti kucing bersuara meong.'],
    ['Sapi : rumput = Kucing : ...', 'ikan', ['rumput', 'wortel', 'bambu'], 'Sapi makan rumput, kucing makan ikan.'],
    ['Mata : melihat = Telinga : ...', 'mendengar', ['mencium', 'makan', 'berjalan'], 'Mata untuk melihat, telinga untuk mendengar.'],
    ['Guru : sekolah = Dokter : ...', 'rumah sakit', ['perpustakaan', 'ladang', 'bengkel'], 'Guru bekerja di sekolah, dokter bekerja di rumah sakit.'],
    ['Pena : menulis = Gunting : ...', 'memotong', ['menggambar', 'membaca', 'memasak'], 'Pena digunakan untuk menulis, gunting untuk memotong.'],
    ['Kepala : topi = Kaki : ...', 'sepatu', ['sarung tangan', 'kacamata', 'gelang'], 'Topi dipakai di kepala, sepatu dipakai di kaki.'],
    ['Buku : membaca = Radio : ...', 'mendengarkan', ['menulis', 'memasak', 'melukis'], 'Buku dibaca, radio didengarkan.'],
    ['Es : dingin = Api : ...', 'panas', ['dingin', 'basah', 'kering'], 'Es terasa dingin, api terasa panas.'],
    ['Mobil : bensin = Manusia : ...', 'makanan', ['bensin', 'listrik', 'batu bara'], 'Mobil membutuhkan bensin sebagai sumber energi, manusia membutuhkan makanan.'],
    ['Cangkul : petani = Stetoskop : ...', 'dokter', ['petani', 'nelayan', 'guru'], 'Cangkul adalah alat petani, stetoskop adalah alat dokter.']
  ];

  function analogyQB(rng) {
    const arr = pick(ANALOGY_B, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace(':', ' sama dengan ').replace('=', ' maka '),
      correct: t(arr[1]), wrong: arr[2].map(t), cols: 2, explain: arr[3]
    });
  }

  const FAMILY_B = [
    ['Ayah dari ayahmu adalah ...', 'kakek', ['paman', 'kakak', 'sepupu'], 'Ayah dari ayah kita adalah kakek.'],
    ['Ibu dari ibumu adalah ...', 'nenek', ['bibi', 'adik', 'sepupu'], 'Ibu dari ibu kita adalah nenek.'],
    ['Saudara perempuan dari ayahmu adalah ...', 'bibi', ['nenek', 'keponakan', 'cucu'], 'Saudara perempuan dari ayah atau ibu disebut bibi.'],
    ['Saudara laki-laki dari ibumu adalah ...', 'paman', ['kakek', 'keponakan', 'cucu'], 'Saudara laki-laki dari ayah atau ibu disebut paman.'],
    ['Anak laki-laki dari kakak perempuanmu adalah ...', 'keponakan', ['sepupu', 'adik', 'paman'], 'Anak dari saudara kita disebut keponakan.'],
    ['Ayah dari ibumu adalah ...', 'kakek', ['paman', 'bibi', 'kakak'], 'Ayah dari ibu kita juga disebut kakek.'],
    ['Anak dari pamanmu disebut ...', 'sepupu', ['keponakan', 'adik', 'cucu'], 'Anak dari paman atau bibi disebut sepupu.']
  ];

  function familyQB(rng) {
    const arr = pick(FAMILY_B, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('...', 'siapa?'),
      correct: t(arr[1]), wrong: arr[2].map(t), cols: 2, explain: arr[3]
    });
  }

  const WORD_GROUPS = {
    buah: ['apel', 'jeruk', 'mangga', 'pisang', 'semangka'],
    hewan: ['sapi', 'kambing', 'ayam', 'kucing', 'kelinci'],
    'alat tulis': ['pensil', 'pulpen', 'penghapus', 'penggaris', 'buku tulis'],
    kendaraan: ['mobil', 'sepeda', 'motor', 'bus', 'kereta'],
    sayur: ['bayam', 'wortel', 'kangkung', 'brokoli', 'buncis']
  };

  function oddWordB(rng) {
    const keys = Object.keys(WORD_GROUPS);
    const k = pick(keys, rng), ok = pick(keys.filter(function (x) { return x !== k; }), rng);
    const members = sample(WORD_GROUPS[k], 3, rng), intruder = pick(WORD_GROUPS[ok], rng);
    return choiceQ({
      rng: rng, prompt: 'Mana kata yang tidak sekelompok?', speak: 'Mana kata yang tidak sekelompok dengan yang lain?',
      correct: t(intruder), wrong: members.map(t), cols: 2,
      explain: intruder + ' bukan ' + k + ', melainkan ' + ok + '. Tiga kata lainnya adalah ' + k + '.'
    });
  }

  const CODE_SYMBOLS = ['★', '●', '▲', '■'];

  function symbolCodeB(rng) {
    const digits = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3, rng);
    const map = CODE_SYMBOLS.slice(0, 3).map(function (s, i) { return { s: s, d: digits[i] }; });
    shuffle(map, rng);
    const keyText = map.map(function (m) { return m.s + ' = ' + m.d; }).join(', ');
    const seq = map.map(function (m) { return m.s; }).join(' ');
    const ans = map.map(function (m) { return m.d; }).join('');
    const wrongSet = [map[0].d + '' + map[2].d + map[1].d, map[1].d + '' + map[0].d + map[2].d, map[0].d + '' + map[1].d + map[2].d];
    const extra = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (d) { return digits.indexOf(d) === -1; });
    wrongSet[2] = map[0].d + '' + map[1].d + pick(extra, rng);
    const uniq = wrongSet.filter(function (w, i) { return wrongSet.indexOf(w) === i && w !== ans; });
    return choiceQ({
      rng: rng, prompt: 'Diketahui ' + keyText + '. Bilangan untuk ' + seq + ' adalah ...',
      speak: 'Diketahui ' + map.map(function (m) { return m.s + ' sama dengan ' + m.d; }).join(', ') + '. Bilangan berapa yang sesuai dengan urutan lambang ' + seq + '?',
      visual: '<div class="v-code" role="img" aria-label="Kode lambang">' + map.map(function (m) { return '<span class="code-chip">' + m.s + ' = ' + m.d + '</span>'; }).join('') + '</div>',
      correct: O.t(ans), wrong: uniq.map(function (x) { return O.t(x); }), cols: 4,
      explain: 'Ganti setiap lambang dengan bilangannya: ' + map.map(function (m) { return m.s + ' → ' + m.d; }).join(', ') + '. Hasilnya ' + ans + '.'
    });
  }

  function clockIntervalB(rng) {
    const h = randInt(6, 9, rng), mins = pick([10, 15, 20, 30], rng), total = mins;
    const fmt = function (m) { return (h < 10 ? '0' + h : h) + '.' + (m < 10 ? '0' + m : m); };
    const ans = fmt(total);
    const poolMin = [10, 15, 20, 30, 40, 45, 0].filter(function (m) { return m !== total; });
    const wrongs = sample(poolMin, 3, rng).map(function (m) { return O.t(fmt(m)); });
    const pad = function (m) { return m < 10 ? '0' + m : String(m); };
    return choiceQ({
      rng: rng, prompt: 'Pukul ' + fmt(0) + ' Rina berangkat ke sekolah. Ia tiba di sekolah ' + mins + ' menit kemudian. Pukul berapa Rina tiba di sekolah?',
      speak: 'Pukul ' + fmt(0) + ' Rina berangkat ke sekolah. Ia tiba di sekolah ' + mins + ' menit kemudian. Pukul berapa Rina tiba di sekolah?',
      story: true,
      correct: O.t(ans), wrong: wrongs, cols: 2,
      explain: fmt(0) + ' ditambah ' + mins + ' menit = pukul ' + ans + '.'
    });
  }

  function increasingPatternB(rng) {
    const a = randInt(1, 5, rng), d0 = randInt(1, 4, rng);
    const terms = [a];
    let d = d0;
    for (let i = 0; i < 4; i++) { terms.push(terms[terms.length - 1] + d); d += 1; }
    const ans = terms[terms.length - 1] + d;
    return choiceQ({
      rng: rng, prompt: 'Lengkapi pola bilangan: ' + terms.join(', ') + ', ...', speak: 'Lengkapi pola bilangan ini. Bilangan berapa yang datang berikutnya?',
      visual: JP.seq(terms.map(String).concat(['?'])),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: d, min: 0, max: ans + 2 * d + 6 }),
      explain: 'Selisihnya bertambah satu setiap langkah: ' + d0 + ', ' + (d0 + 1) + ', ' + (d0 + 2) + ', ' + (d0 + 3) + ', ' + (d0 + 4) + '. Jadi ' + terms[terms.length - 1] + ' + ' + d + ' = ' + ans + '.'
    });
  }

  function geometricB(rng) {
    const ratio = pick([2, 3], rng), start = ratio === 3 ? randInt(1, 3, rng) : randInt(2, 5, rng);
    const terms = [start, start * ratio, start * ratio * ratio, start * ratio * ratio * ratio];
    const ans = terms[3] * ratio;
    return choiceQ({
      rng: rng, prompt: 'Lengkapi pola bilangan: ' + terms.join(', ') + ', ...', speak: 'Lengkapi pola bilangan ini. Bilangan berapa yang datang berikutnya?',
      visual: JP.seq(terms.map(String).concat(['?'])),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, ans - terms[3]), min: 1, max: ans + terms[3] }),
      explain: 'Setiap bilangan dikali ' + ratio + ': ' + terms.join(', ') + ', maka berikutnya ' + ans + '.'
    });
  }

  function balanceB(rng) {
    const item = pick([['bola', 'kelereng', '⚽', '🔵'], ['buku', 'pensil', '📕', '✏️'], ['kotak', 'permen', '📦', '🍬']], rng);
    const a = randInt(2, 4, rng), b = randInt(2, 5, rng), ans = a * b;
    return choiceQ({
      rng: rng, prompt: 'Pada timbangan seimbang, 1 ' + item[0] + ' sama beratnya dengan ' + b + ' ' + item[1] + '. Berapa ' + item[1] + ' yang sama beratnya dengan ' + a + ' ' + item[0] + '?',
      speak: 'Pada timbangan seimbang, satu ' + item[0] + ' sama beratnya dengan ' + b + ' ' + item[1] + '. Berapa ' + item[1] + ' yang sama beratnya dengan ' + a + ' ' + item[0] + '?',
      story: true,
      visual: '<div class="v-balance" role="img" aria-label="Timbangan seimbang"><span class="opt-emoji">' + item[2] + '</span><span class="v-op">=</span>' + Array(b).fill('<span class="opt-emoji opt-emoji--sm">' + item[3] + '</span>').join('') + '</div>',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 3, min: 1, max: a + b + 8 }),
      explain: '1 ' + item[0] + ' = ' + b + ' ' + item[1] + '. Jadi ' + a + ' ' + item[0] + ' = ' + a + ' × ' + b + ' = ' + ans + ' ' + item[1] + '.'
    });
  }

  function orderLogicB(rng) {
    const nm = names(3, rng);
    const askTop = rng() < 0.5;
    const order = [nm[0], nm[1], nm[2]]; // nm[0] > nm[1] > nm[2]
    const correct = askTop ? order[0] : order[2];
    return choiceQ({
      rng: rng, prompt: nm[0] + ' lebih tinggi daripada ' + nm[1] + '. ' + nm[1] + ' lebih tinggi daripada ' + nm[2] + '. Siapa yang paling ' + (askTop ? 'tinggi' : 'pendek') + '?',
      speak: nm[0] + ' lebih tinggi daripada ' + nm[1] + '. ' + nm[1] + ' lebih tinggi daripada ' + nm[2] + '. Siapa yang paling ' + (askTop ? 'tinggi' : 'pendek') + '?',
      story: true,
      correct: O.t(correct), wrong: [O.t(nm[0]), O.t(nm[1]), O.t(nm[2])].filter(function (o) { return o.label !== correct; }), cols: 3,
      explain: 'Urutan dari yang paling tinggi: ' + nm[0] + ', ' + nm[1] + ', ' + nm[2] + '. Jadi yang paling ' + (askTop ? 'tinggi' : 'pendek') + ' adalah ' + correct + '.'
    });
  }

  const PATTERN_B3 = [
    ['Pola bilangan: 1, 3, 6, 10, 15, ... Bilangan berikutnya adalah ...', 21, 'Selisihnya bertambah satu: +2, +3, +4, +5, maka berikutnya +6: 15 + 6 = 21 (bilangan segitiga).'],
    ['Pola bilangan: 1, 4, 9, 16, ... Bilangan berikutnya adalah ...', 25, 'Bilangan tersebut adalah kuadrat: 1², 2², 3², 4², maka berikutnya 5² = 25.'],
    ['Pola bilangan: 1, 1, 2, 3, 5, 8, ... Bilangan berikutnya adalah ...', 13, 'Setiap suku adalah jumlah dua suku sebelumnya: 5 + 8 = 13 (deret Fibonacci).'],
    ['Pola bilangan: 1, 8, 27, 64, ... Bilangan berikutnya adalah ...', 125, 'Bilangan tersebut adalah kubus: 1³, 2³, 3³, 4³, maka berikutnya 5³ = 125.'],
    ['Pola bilangan: 2, 6, 12, 20, 30, ... Bilangan berikutnya adalah ...', 42, 'Polanya n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, maka berikutnya 6×7 = 42.']
  ];

  function patternRuleB(rng) {
    const arr = pick(PATTERN_B3, rng);
    const ans = arr[1];
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('... Bilangan berikutnya adalah ...', '. Bilangan berapa yang datang berikutnya?'),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(ans / 5)), min: 1, max: ans + 40 }),
      explain: arr[2]
    });
  }

  const THEMES_B = [
    { w: 'menyukai', items: ['apel', 'pisang', 'jeruk'], e: ['🍎', '🍌', '🍊'], label: 'buah' },
    { w: 'memakai topi warna', items: ['merah', 'biru', 'hijau'], e: ['🔴', '🔵', '🟢'], label: 'warna topi' },
    { w: 'memelihara', items: ['kucing', 'ikan', 'kelinci'], e: ['🐱', '🐟', '🐰'], label: 'hewan peliharaan' }
  ];

  function logicPuzzleB(rng) {
    const th = pick(THEMES_B, rng);
    const nm = names(3, rng);
    const its = sample(th.items, 3, rng);
    const a = its[0], b = its[1], c = its[2];
    const askA = rng() < 0.5;
    const target = askA ? a : b;
    const p1 = nm[0], p2 = nm[1], p3 = nm[2];
    const list = th.items.join(', ');
    const prompt = p1 + ', ' + p2 + ', dan ' + p3 + ' masing-masing ' + th.w + ' ' + list + ' tetapi berbeda satu sama lain. ' +
      p1 + ' tidak ' + th.w + ' ' + a + ' dan tidak ' + th.w + ' ' + b + '. ' + p2 + ' tidak ' + th.w + ' ' + a + '. Siapa yang ' + th.w + ' ' + target + '?';
    return choiceQ({
      rng: rng, prompt: prompt, speak: prompt, story: true,
      correct: O.t(askA ? p3 : p2), wrong: [O.t(p1), O.t(askA ? p2 : p3)], cols: 3,
      explain: p1 + ' pasti ' + th.w + ' ' + c + '. ' + p2 + ' tidak ' + th.w + ' ' + a + ' dan ' + c + ' sudah dipilih ' + p1 + ', jadi ' + p2 + ' ' + th.w + ' ' + b + '. Sisanya, ' + p3 + ' ' + th.w + ' ' + a + '. Jadi jawabannya ' + (askA ? p3 : p2) + '.'
    });
  }

  function genB(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.3) return analogyQB(rng);
      if (r < 0.5) return familyQB(rng);
      if (r < 0.7) return oddWordB(rng);
      if (r < 0.9) return symbolCodeB(rng);
      return clockIntervalB(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.28) return increasingPatternB(rng);
      if (r < 0.5) return geometricB(rng);
      if (r < 0.7) return balanceB(rng);
      if (r < 0.86) return orderLogicB(rng);
      return clockIntervalB(rng);
    }
    const r = rng();
    if (r < 0.34) return patternRuleB(rng);
    if (r < 0.64) return logicPuzzleB(rng);
    if (r < 0.82) return symbolCodeB(rng);
    return balanceB(rng);
  }

  /* ================= BAND C ================= */

  const ANALOGY_C = [
    ['Dokter : pasien = Guru : ...', 'murid', ['sekolah', 'buku', 'kelas'], 'Dokter melayani pasien, guru mengajar murid.'],
    ['Pena : menulis = Pisau : ...', 'memotong', ['mengasah', 'membaca', 'menggambar'], 'Pena digunakan untuk menulis, pisau untuk memotong.'],
    ['Air : cair = Besi : ...', 'padat', ['gas', 'cair', 'lembut'], 'Air berwujud cair pada suhu ruang, besi berwujud padat.'],
    ['Matahari : siang = Bulan : ...', 'malam', ['pagi', 'sore', 'panas'], 'Matahari bersinar pada siang hari, bulan tampak pada malam hari.'],
    ['Panas : api = Dingin : ...', 'es', ['air', 'asap', 'matahari'], 'Api menimbulkan panas, es menimbulkan dingin.'],
    ['Petani : sawah = Nelayan : ...', 'laut', ['gunung', 'hutan', 'kandang'], 'Petani bekerja di sawah, nelayan bekerja di laut.'],
    ['Sekolah : belajar = Rumah sakit : ...', 'berobat', ['bermain', 'memasak', 'berbelanja'], 'Di sekolah kita belajar, di rumah sakit kita berobat.'],
    ['Kecil : besar = Pendek : ...', 'panjang', ['tinggi', 'rendah', 'lebar'], 'Kecil lawan kata besar, pendek lawan kata panjang.'],
    ['Gelap : lampu = Haus : ...', 'minuman', ['makanan', 'tidur', 'meja'], 'Lampu mengatasi gelap, minuman mengatasi haus.'],
    ['Ternak : kandang = Ikan : ...', 'kolam', ['sarang', 'hutan', 'kandang'], 'Hewan ternak dipelihara di kandang, ikan dipelihara di kolam.']
  ];

  function analogyC(rng) {
    const arr = pick(ANALOGY_C, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace(':', ' sama dengan ').replace('=', ' maka '),
      correct: t(arr[1]), wrong: arr[2].map(t), cols: 2, explain: arr[3]
    });
  }

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function letterValueC(rng) {
    const mapping = 'A = 1, B = 2, C = 3, dan seterusnya sampai Z = 26';
    if (rng() < 0.5) {
      const n = randInt(1, 26, rng), letter = ALPHABET[n - 1];
      return choiceQ({
        rng: rng, prompt: 'Jika ' + mapping + ', maka nilai huruf ' + letter + ' adalah ...',
        speak: 'Jika A sama dengan 1, B sama dengan 2, C sama dengan 3, dan seterusnya, maka nilai huruf ' + letter + ' adalah berapa?',
        visual: '<div class="v-code"><span class="code-chip">A=1</span><span class="code-chip">B=2</span><span class="code-chip">C=3</span><span class="code-chip">…</span><span class="code-chip">Z=26</span></div>',
        correct: O.n(n), wrong: wrongNums(n, 3, { rng: rng, near: 3, min: 1, max: 26 }), cols: 4,
        explain: letter + ' adalah huruf ke-' + n + ' dalam abjad, jadi nilainya ' + n + '.'
      });
    }
    const n = randInt(1, 26, rng), letter = ALPHABET[n - 1];
    const pool = [];
    for (let d = -4; d <= 4; d++) {
      const i = n - 1 + d;
      if (d !== 0 && i >= 0 && i < 26) pool.push(ALPHABET[i]);
    }
    const wrongs = sample(pool, 3, rng);
    return choiceQ({
      rng: rng, prompt: 'Jika ' + mapping + ', maka huruf ke-' + n + ' adalah ...',
      speak: 'Jika A sama dengan 1, B sama dengan 2, dan seterusnya, maka huruf ke-' + n + ' adalah huruf apa?',
      visual: '<div class="v-code"><span class="code-chip">A=1</span><span class="code-chip">B=2</span><span class="code-chip">C=3</span><span class="code-chip">…</span><span class="code-chip">Z=26</span></div>',
      correct: O.t(letter), wrong: wrongs.map(function (l) { return O.t(l); }), cols: 4,
      explain: 'Huruf ke-' + n + ' dalam abjad adalah ' + letter + '.'
    });
  }

  function operationPatternC(rng) {
    const a = randInt(2, 9, rng), b = randInt(1, 9, rng), ans = 2 * a + b;
    return choiceQ({
      rng: rng, prompt: 'Diketahui aturan a ★ b = 2a + b. Berapa nilai dari ' + a + ' ★ ' + b + '?',
      speak: 'Diketahui aturan a bintang b sama dengan dua kali a ditambah b. Berapa nilai ' + a + ' bintang ' + b + '?',
      visual: '<div class="v-code"><span class="code-chip">a ★ b = 2a + b</span></div>',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 4, min: 1, max: ans + 12 }),
      explain: 'a ★ b = 2a + b = 2 × ' + a + ' + ' + b + ' = ' + (2 * a) + ' + ' + b + ' = ' + ans + '.'
    });
  }

  function clockAngleC(rng) {
    const h = randInt(1, 11, rng);
    const raw = 30 * h;
    const ans = Math.min(raw, 360 - raw);
    return choiceQ({
      rng: rng, prompt: 'Pada pukul ' + (h < 10 ? '0' + h : h) + '.00, besar sudut terkecil antara jarum jam dan jarum menit adalah ...',
      speak: 'Pada pukul ' + h + ' tepat, berapa besar sudut terkecil antara jarum jam dan jarum menit?',
      correct: O.n(ans, '°'), wrong: wrongNums(ans, 3, { rng: rng, near: 15, min: 5, max: 175, suffix: '°' }),
      explain: 'Setiap satu jam, jarum jam bergeser 30°. Sudut terkecil = ' + h + ' × 30° = ' + raw + '°' + (raw > 180 ? ', dan sudut terkecilnya 360° − ' + raw + '° = ' + ans + '°' : '') + '.'
    });
  }

  function letterSeqC(rng) {
    const skip = pick([1, 2, 3], rng), delta = skip + 1;
    const start = randInt(0, 25 - (4 * delta + 1), rng);
    const terms = [0, 1, 2, 3].map(function (k) { return ALPHABET[start + k * delta]; });
    const ansLetter = ALPHABET[start + 4 * delta];
    const pool = [];
    for (let d = -4; d <= 4; d++) {
      const i = start + 4 * delta + d;
      if (d !== 0 && i >= 0 && i < 26) pool.push(ALPHABET[i]);
    }
    const wrongs = sample(pool, 3, rng);
    return choiceQ({
      rng: rng, prompt: 'Lanjutkan pola huruf: ' + terms.join(', ') + ', ...', speak: 'Lanjutkan pola huruf ini. Huruf apa yang datang berikutnya?',
      visual: JP.seq(terms.concat(['?'])),
      correct: O.t(ansLetter), wrong: wrongs.map(function (l) { return O.t(l); }), cols: 4,
      explain: 'Setiap huruf maju ' + delta + ' langkah (melompati ' + skip + ' huruf): ' + terms.join(', ') + ', maka berikutnya ' + ansLetter + '.'
    });
  }

  function balanceC(rng) {
    const th = pick([['kotak', 'buku', 'pensil'], ['karung', 'gelas', 'kelereng'], ['keranjang', 'anggur', 'jeruk']], rng);
    const x = randInt(2, 4, rng), y = randInt(2, 4, rng), a = randInt(2, 4, rng), ans = a * x * y;
    return choiceQ({
      rng: rng, prompt: 'Jika 1 ' + th[0] + ' berisi ' + x + ' ' + th[1] + ', dan 1 ' + th[1] + ' berisi ' + y + ' ' + th[2] + ', berapa ' + th[2] + ' yang setara dengan ' + a + ' ' + th[0] + '?',
      speak: 'Jika satu ' + th[0] + ' berisi ' + x + ' ' + th[1] + ', dan satu ' + th[1] + ' berisi ' + y + ' ' + th[2] + ', berapa ' + th[2] + ' yang setara dengan ' + a + ' ' + th[0] + '?',
      story: true,
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(ans / 4)), min: 2, max: ans + 2 * x * y }),
      explain: '1 ' + th[0] + ' = ' + x + ' × ' + y + ' = ' + (x * y) + ' ' + th[2] + '. Jadi ' + a + ' ' + th[0] + ' = ' + a + ' × ' + (x * y) + ' = ' + ans + ' ' + th[2] + '.'
    });
  }

  const SEAT_C = [
    ['Ani, Budi, Citra, dan Dedi duduk berderet dari kiri ke kanan. Ani duduk paling kiri. Dedi duduk paling kanan. Budi duduk di sebelah kiri Citra. Bagaimana urutan dari kiri ke kanan?',
      ['Ani, Budi, Citra, Dedi', 'Ani, Citra, Budi, Dedi', 'Budi, Ani, Citra, Dedi', 'Ani, Budi, Dedi, Citra'], 'Ani paling kiri dan Dedi paling kanan. Budi di sebelah kiri Citra, jadi urutannya Ani, Budi, Citra, Dedi.'],
    ['Sari, Tono, Umar, dan Vina duduk berderet dari kiri ke kanan. Sari duduk paling kiri. Tono duduk paling kanan. Vina duduk di sebelah kanan Umar. Bagaimana urutan dari kiri ke kanan?',
      ['Sari, Umar, Vina, Tono', 'Sari, Vina, Umar, Tono', 'Umar, Sari, Vina, Tono', 'Sari, Umar, Tono, Vina'], 'Sari paling kiri dan Tono paling kanan. Vina di sebelah kanan Umar, jadi urutannya Sari, Umar, Vina, Tono.'],
    ['Bayu, Dila, Eka, dan Fajar duduk berderet dari kiri ke kanan. Eka duduk paling kiri. Bayu duduk paling kanan. Dila tidak duduk di sebelah Eka. Bagaimana urutan dari kiri ke kanan?',
      ['Eka, Fajar, Dila, Bayu', 'Eka, Dila, Fajar, Bayu', 'Bayu, Dila, Fajar, Eka', 'Dila, Eka, Fajar, Bayu'], 'Eka paling kiri dan Bayu paling kanan. Dila tidak di sebelah Eka, jadi Dila di posisi ketiga. Urutannya Eka, Fajar, Dila, Bayu.']
  ];

  function seatingC(rng) {
    const arr = pick(SEAT_C, rng);
    const correct = O.t(arr[1][0]);
    const wrongs = arr[1].slice(1).map(function (x) { return O.t(x); });
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0], story: true,
      correct: correct, wrong: wrongs, layout: 'rows',
      explain: arr[2]
    });
  }

  function numberPuzzleC(rng) {
    const n = randInt(4, 12, rng), m = randInt(2, 5, rng), k = randInt(2, 9, rng);
    const add = rng() < 0.5;
    const res = add ? n * m + k : n * m - k;
    return choiceQ({
      rng: rng, prompt: 'Aku sebuah bilangan. Jika aku dikali ' + m + ' lalu ' + (add ? 'ditambah' : 'dikurangi') + ' ' + k + ', hasilnya ' + res + '. Bilangan berapa aku?',
      speak: 'Aku sebuah bilangan. Jika aku dikali ' + m + ' lalu ' + (add ? 'ditambah' : 'dikurangi') + ' ' + k + ', hasilnya ' + res + '. Bilangan berapa aku?',
      story: true,
      correct: O.n(n), wrong: wrongNums(n, 3, { rng: rng, near: 3, min: 1, max: n + 12 }),
      explain: 'Kerjakan mundur: (' + res + ' ' + (add ? '−' : '+') + ' ' + k + ') ÷ ' + m + ' = ' + (n * m) + ' ÷ ' + m + ' = ' + n + '.'
    });
  }

  const SYLLOGISM_C = [
    ['Semua hewan berkaki empat dapat berjalan. Kucing adalah hewan berkaki empat. Maka kucing ...', 'dapat berjalan', ['tidak dapat berjalan', 'bertelur', 'hidup di dalam air'], 'Kucing termasuk hewan berkaki empat, maka kucing dapat berjalan.'],
    ['Semua siswa kelas 5 menyukai matematika. Rina adalah siswa kelas 5. Maka Rina ...', 'menyukai matematika', ['tidak menyukai matematika', 'duduk di kelas 6', 'tidak pernah belajar matematika'], 'Karena Rina siswa kelas 5 dan semua siswa kelas 5 menyukai matematika, Rina menyukai matematika.'],
    ['Jika hujan turun, jalan menjadi basah. Hari ini hujan turun. Maka ...', 'jalan menjadi basah', ['jalan tetap kering', 'matahari bersinar terang', 'tidak terjadi apa-apa'], 'Hujan turun berarti syarat terpenuhi, jadi jalan menjadi basah.'],
    ['Semua benda logam dapat menghantarkan listrik. Sendok adalah benda logam. Maka sendok ...', 'dapat menghantarkan listrik', ['tidak dapat menghantarkan listrik', 'terbuat dari plastik', 'mudah pecah'], 'Sendok terbuat dari logam, jadi dapat menghantarkan listrik.']
  ];

  function syllogismC(rng) {
    const arr = pick(SYLLOGISM_C, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('Maka ', 'Maka apa kesimpulannya? '), story: true,
      correct: t(arr[1]), wrong: arr[2].map(t), cols: 2, explain: arr[3]
    });
  }

  function ratioChainC(rng) {
    const nm = names(2, rng);
    let a = randInt(2, 5, rng), b = randInt(2, 7, rng);
    if (a === b) b = a + 1;
    if (JP.gcd(a, b) > 1) b = a + 1;
    const k = randInt(2, 6, rng);
    const other = b * k, ans = a * k;
    return choiceQ({
      rng: rng, prompt: 'Perbandingan kelereng ' + nm[0] + ' dan ' + nm[1] + ' adalah ' + a + ' : ' + b + '. Jika kelereng ' + nm[1] + ' sebanyak ' + other + ' butir, berapa kelereng ' + nm[0] + '?',
      speak: 'Perbandingan kelereng ' + nm[0] + ' dan ' + nm[1] + ' adalah ' + a + ' banding ' + b + '. Jika kelereng ' + nm[1] + ' sebanyak ' + other + ' butir, berapa kelereng ' + nm[0] + '?',
      story: true,
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(3, a), min: 1, max: other + a * 2 + 4 }),
      explain: 'Nilai satu bagian = ' + other + ' ÷ ' + b + ' = ' + k + '. Kelereng ' + nm[0] + ' = ' + a + ' × ' + k + ' = ' + ans + ' butir.'
    });
  }

  function genC(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.3) return analogyC(rng);
      if (r < 0.55) return letterValueC(rng);
      if (r < 0.8) return operationPatternC(rng);
      return clockAngleC(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.28) return clockAngleC(rng);
      if (r < 0.5) return letterSeqC(rng);
      if (r < 0.7) return balanceC(rng);
      if (r < 0.88) return seatingC(rng);
      return numberPuzzleC(rng);
    }
    const r = rng();
    if (r < 0.34) return numberPuzzleC(rng);
    if (r < 0.66) return syllogismC(rng);
    return ratioChainC(rng);
  }

  /* ================= BAND D ================= */

  function sequenceD(rng) {
    const kind = randInt(0, 4, rng);
    let terms, ans, explain;
    if (kind === 0) {
      const c = randInt(1, 6, rng);
      terms = [1, 4, 9, 16, 25].map(function (n) { return n * n + c; });
      ans = terms.pop() + 0;
      ans = 36 + c;
      explain = 'Polanya bilangan kuadrat ditambah ' + c + ': 1²+' + c + ', 2²+' + c + ', 3²+' + c + ', 4²+' + c + ', 5²+' + c + ', maka berikutnya 6² + ' + c + ' = ' + ans + '.';
      terms = [1, 4, 9, 16, 25].map(function (n) { return n * n + c; });
    } else if (kind === 1) {
      terms = [2, 6, 12, 20, 30];
      ans = 42;
      explain = 'Polanya n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, maka berikutnya 6×7 = 42.';
    } else if (kind === 2) {
      const c = randInt(1, 5, rng);
      terms = [1, 2, 3, 4, 5].map(function (n) { return n * n + n + c; });
      ans = 36 + 6 + c;
      explain = 'Polanya n² + n + ' + c + '. Untuk n = 6: 36 + 6 + ' + c + ' = ' + ans + '.';
    } else if (kind === 3) {
      const start = randInt(1, 5, rng);
      terms = [start];
      for (let i = 0; i < 4; i++) terms.push(2 * terms[terms.length - 1] + 3);
      ans = 2 * terms[terms.length - 1] + 3;
      explain = 'Aturannya dikali 2 lalu ditambah 3: ' + terms.join(', ') + ', maka ' + terms[terms.length - 1] + ' × 2 + 3 = ' + ans + '.';
    } else {
      const c = randInt(1, 4, rng);
      terms = [0, 1, 2, 3, 4].map(function (n) { return n * (n + 1) * (n + 2) / 6 + c * n; });
      ans = 5 * 6 * 7 / 6 + c * 5;
      explain = 'Selisih bertambah pola: lihat beda antar suku (' + terms.slice(1).map(function (v, i) { return v - terms[i]; }).join(', ') + '), maka suku berikutnya ' + ans + '.';
    }
    return choiceQ({
      rng: rng, prompt: 'Lengkapi pola bilangan: ' + terms.join(', ') + ', ...', speak: 'Lengkapi pola bilangan ini. Bilangan berapa yang datang berikutnya?',
      visual: JP.seq(terms.map(String).concat(['?'])),
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(5, Math.round(ans / 12)), min: 1, max: ans + 40 }),
      explain: explain
    });
  }

  const OPERATORS_D = [
    { sym: '♦', fn: function (a, b) { return 2 * a + b; }, text: 'a ♦ b = 2a + b', steps: function (a, b) { return '2 × ' + a + ' + ' + b; } },
    { sym: '♥', fn: function (a, b) { return a * a - b; }, text: 'a ♥ b = a² − b', steps: function (a, b) { return a + '² − ' + b; } },
    { sym: '♣', fn: function (a, b) { return a * b - a; }, text: 'a ♣ b = a × b − a', steps: function (a, b) { return a + ' × ' + b + ' − ' + a; } },
    { sym: '♠', fn: function (a, b) { return (a + b) * 2; }, text: 'a ♠ b = 2 × (a + b)', steps: function (a, b) { return '2 × (' + a + ' + ' + b + ')'; } }
  ];

  function operatorD(rng) {
    const op = pick(OPERATORS_D, rng);
    const a = randInt(3, 9, rng), b = randInt(2, 8, rng), ans = op.fn(a, b);
    return choiceQ({
      rng: rng, prompt: 'Diketahui aturan ' + op.text + '. Berapa nilai dari ' + a + ' ' + op.sym + ' ' + b + '?',
      speak: 'Diketahui aturan ' + op.text.replace('−', 'dikurangi').replace('×', 'dikali') + '. Berapa nilai ' + a + ' ' + op.sym + ' ' + b + '?',
      visual: '<div class="v-code"><span class="code-chip">' + op.text + '</span></div>',
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(4, Math.round(Math.abs(ans) / 5)), min: Math.min(-5, ans - 10), max: ans + 25 }),
      explain: op.text + ' = ' + op.steps(a, b) + ' = ' + ans + '.'
    });
  }

  function clockAngleD(rng) {
    const h = randInt(1, 11, rng), m = 30;
    let diff = Math.abs(30 * h - 5.5 * m);
    const ans = Math.min(diff, 360 - diff);
    return choiceQ({
      rng: rng, prompt: 'Pada pukul ' + (h < 10 ? '0' + h : h) + '.30, besar sudut terkecil antara jarum jam dan jarum menit adalah ...',
      speak: 'Pada pukul ' + h + ' lewat tiga puluh menit, berapa besar sudut terkecil antara jarum jam dan jarum menit?',
      correct: O.n(ans, '°'), wrong: wrongNums(ans, 3, { rng: rng, near: 15, min: 5, max: 175, suffix: '°' }),
      explain: 'Posisi jarum menit di angka 6 = 180°. Posisi jarum jam = ' + (30 * h) + '° + 15° = ' + (30 * h + 15) + '°. Selisihnya = |' + (30 * h + 15) + '° − 180°| = ' + ans + '°' + (Math.abs(30 * h + 15 - 180) > 180 ? ' (diambil sudut terkecilnya).' : '.')
    });
  }

  const SYLLOGISM_D = [
    ['Semua siswa yang rajin mendapat nilai bagus. Dedi tidak mendapat nilai bagus. Maka ...', 'Dedi bukan siswa yang rajin', ['Dedi siswa yang rajin', 'Dedi mendapat nilai bagus', 'Semua siswa mendapat nilai bagus'], 'Jika rajin pasti nilai bagus. Dedi tidak mendapat nilai bagus, berarti Dedi tidak rajin (kontraposisi).'],
    ['Jika hujan turun, jalan menjadi basah. Pagi ini jalan tidak basah. Maka ...', 'pagi ini tidak hujan', ['pagi ini pasti hujan', 'jalan pasti kering selamanya', 'tidak dapat disimpulkan'], 'Jika hujan maka jalan basah. Jalan tidak basah berarti hujan tidak turun.'],
    ['Jika mesin rusak, mobil tidak dapat berjalan. Hari ini mobil dapat berjalan. Maka ...', 'mesin mobil tidak rusak', ['mesin mobil pasti rusak', 'mobil pasti baru', 'bahan bakar mobil habis'], 'Mobil dapat berjalan berarti kondisi "mesin rusak" tidak terjadi.'],
    ['Semua bilangan prima lebih dari 1 hanya habis dibagi 1 dan dirinya sendiri. 7 adalah bilangan prima. Maka 7 ...', 'hanya habis dibagi 1 dan 7', ['habis dibagi 2', 'bukan bilangan prima', 'habis dibagi 3'], 'Karena 7 bilangan prima, 7 hanya habis dibagi 1 dan 7.']
  ];

  function syllogismD(rng) {
    const arr = pick(SYLLOGISM_D, rng);
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0].replace('Maka ', 'Maka apa kesimpulan yang tepat? '), story: true,
      correct: t(arr[1]), wrong: arr[2].map(t), cols: 2, explain: arr[3]
    });
  }

  function agePuzzleD(rng) {
    const nm = pick(['Ayah', 'Ibu', 'Paman', 'Kakak'], rng);
    const k = pick([3, 4, 5], rng), c = randInt(4, 12, rng), total = c * (k + 1);
    return choiceQ({
      rng: rng, prompt: 'Umur ' + nm + ' saat ini ' + k + ' kali umur anaknya. Jumlah umur mereka ' + total + ' tahun. Berapa umur anaknya?',
      speak: 'Umur ' + nm + ' saat ini ' + k + ' kali umur anaknya. Jumlah umur mereka ' + total + ' tahun. Berapa umur anaknya?',
      story: true,
      correct: O.n(c, ' tahun'), wrong: wrongNums(c, 3, { rng: rng, near: 3, min: 1, max: total, suffix: ' tahun' }),
      explain: 'Misalkan umur anak = x, maka umur ' + nm + ' = ' + k + 'x. Jumlahnya: ' + k + 'x + x = ' + total + ', jadi ' + (k + 1) + 'x = ' + total + ' dan x = ' + c + ' tahun.'
    });
  }

  function avgToSumD(rng) {
    const n = pick([4, 5, 6], rng), avg = pick([72, 75, 78, 80, 82, 84, 85, 88, 90], rng), ans = n * avg;
    return choiceQ({
      rng: rng, prompt: 'Rata-rata nilai ' + n + ' siswa adalah ' + avg + '. Berapa jumlah nilai seluruh siswa tersebut?',
      speak: 'Rata-rata nilai ' + n + ' siswa adalah ' + avg + '. Berapa jumlah nilai seluruh siswa tersebut?',
      story: true,
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(5, Math.round(avg / 2)), min: 1, max: ans + 60 }),
      explain: 'Jumlah nilai = rata-rata × banyak data = ' + avg + ' × ' + n + ' = ' + ans + '.'
    });
  }

  const DICE = [
    ['lebih dari 4', '1/3', 'Mata dadu lebih dari 4 ada 2 (yaitu 5 dan 6) dari 6 kemungkinan, jadi peluangnya 2/6 = 1/3.'],
    ['kurang dari 3', '1/3', 'Mata dadu kurang dari 3 ada 2 (yaitu 1 dan 2) dari 6 kemungkinan, jadi peluangnya 2/6 = 1/3.'],
    ['genap', '1/2', 'Mata dadu genap ada 3 (2, 4, 6) dari 6 kemungkinan, jadi peluangnya 3/6 = 1/2.'],
    ['ganjil', '1/2', 'Mata dadu ganjil ada 3 (1, 3, 5) dari 6 kemungkinan, jadi peluangnya 3/6 = 1/2.'],
    ['bilangan prima', '1/2', 'Mata dadu prima ada 3 (2, 3, 5) dari 6 kemungkinan, jadi peluangnya 3/6 = 1/2.'],
    ['mata dadu 6', '1/6', 'Hanya ada 1 sisi bermata 6 dari 6 sisi, jadi peluangnya 1/6.'],
    ['lebih dari 2', '2/3', 'Mata dadu lebih dari 2 ada 4 (3, 4, 5, 6) dari 6 kemungkinan, jadi peluangnya 4/6 = 2/3.'],
    ['kurang dari 5', '2/3', 'Mata dadu kurang dari 5 ada 4 (1, 2, 3, 4) dari 6 kemungkinan, jadi peluangnya 4/6 = 2/3.']
  ];
  const FRACS = ['1/6', '1/3', '1/2', '2/3', '5/6'];

  function diceProbabilityD(rng) {
    const arr = pick(DICE, rng);
    const wrongs = sample(FRACS.filter(function (f) { return f !== arr[1]; }), 3, rng);
    return choiceQ({
      rng: rng, prompt: 'Sebuah dadu dilempar satu kali. Peluang muncul mata dadu ' + arr[0] + ' adalah ...',
      speak: 'Sebuah dadu dilempar satu kali. Berapa peluang muncul mata dadu ' + arr[0] + '?',
      correct: O.t(arr[1], arr[1].replace('/', ' per ')), wrong: wrongs.map(function (f) { return O.t(f, f.replace('/', ' per ')); }), cols: 4,
      explain: arr[2]
    });
  }

  function inclusionSetsD(rng) {
    const a = randInt(8, 15, rng), b = randInt(8, 15, rng), both = randInt(2, 6, rng), ans = a + b - both;
    const total = ans + randInt(1, 4, rng);
    return choiceQ({
      rng: rng, prompt: 'Di sebuah kelas ada ' + total + ' siswa. ' + a + ' siswa menyukai sepak bola, ' + b + ' siswa menyukai bulu tangkis, dan ' + both + ' siswa menyukai keduanya. Berapa siswa yang menyukai sepak bola atau bulu tangkis?',
      speak: 'Di sebuah kelas ada ' + total + ' siswa. ' + a + ' siswa menyukai sepak bola, ' + b + ' siswa menyukai bulu tangkis, dan ' + both + ' siswa menyukai keduanya. Berapa siswa yang menyukai sepak bola atau bulu tangkis?',
      story: true,
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: 3, min: 1, max: total }),
      explain: 'Suka sepak bola atau bulu tangkis = ' + a + ' + ' + b + ' − ' + both + ' (yang suka keduanya dihitung sekali) = ' + ans + ' siswa.'
    });
  }

  function xPlusYProduct(rng) {
    const y = randInt(2, 8, rng), d = randInt(1, 6, rng), x = y + d;
    const sum = x + y, diff = d, ans = x * y;
    return choiceQ({
      rng: rng, prompt: 'Diketahui x + y = ' + sum + ' dan x − y = ' + diff + '. Berapa nilai x × y?',
      speak: 'Diketahui x ditambah y sama dengan ' + sum + ' dan x dikurangi y sama dengan ' + diff + '. Berapa nilai x dikali y?',
      story: true,
      correct: O.n(ans), wrong: wrongNums(ans, 3, { rng: rng, near: Math.max(5, d), min: 1, max: ans + 2 * d + 10 }),
      explain: 'Jumlahkan kedua persamaan: 2x = ' + (sum + diff) + ', jadi x = ' + x + '. Lalu y = ' + x + ' − ' + diff + ' = ' + y + '. Maka x × y = ' + x + ' × ' + y + ' = ' + ans + '.'
    });
  }

  function xTimesYDiff(rng) {
    const y = randInt(2, 8, rng), d = randInt(1, 6, rng), x = y + d;
    const sum = x + y, prod = x * y;
    return choiceQ({
      rng: rng, prompt: 'Diketahui x + y = ' + sum + ' dan x × y = ' + prod + ', dengan x > y. Berapa nilai x − y?',
      speak: 'Diketahui x ditambah y sama dengan ' + sum + ' dan x dikali y sama dengan ' + prod + ', dengan x lebih besar dari y. Berapa nilai x dikurangi y?',
      story: true,
      correct: O.n(d), wrong: wrongNums(d, 3, { rng: rng, near: 2, min: 1, max: x + 4 }),
      explain: 'Dua bilangan yang berjumlah ' + sum + ' dan hasil kalinya ' + prod + ' adalah ' + x + ' dan ' + y + '. Jadi x − y = ' + x + ' − ' + y + ' = ' + d + '.'
    });
  }

  const SEAT_D = [
    ['Andi, Budi, Citra, Dedi, dan Eka duduk berderet dari kiri ke kanan. Andi duduk di posisi ketiga. Eka duduk paling kiri. Dedi tidak duduk di ujung. Budi dan Citra duduk bersebelahan, dengan Citra di sebelah kanan Budi. Siapa yang duduk paling kanan?',
      'Citra', ['Budi', 'Dedi', 'Eka'],
      'Eka di posisi 1 dan Andi di posisi 3. Dedi tidak di ujung, jadi Dedi di posisi 2. Budi dan Citra harus menempati posisi 4 dan 5, dan Citra di kanan Budi, jadi Citra di posisi 5 (paling kanan).'],
    ['Empat sahabat—Asep, Bela, Candra, dan Dina—duduk berderet dari kiri ke kanan. Dina duduk paling kiri. Asep duduk paling kanan. Bela duduk tepat di sebelah kiri Candra. Bagaimana urutan dari kiri ke kanan?',
      'Dina, Bela, Candra, Asep', ['Dina, Candra, Bela, Asep', 'Bela, Dina, Candra, Asep', 'Dina, Bela, Asep, Candra'],
      'Dina paling kiri dan Asep paling kanan. Bela tepat di kiri Candra, jadi urutannya Dina, Bela, Candra, Asep.'],
    ['Lima anak—Fajar, Gita, Hana, Indra, dan Joko—berbaris dari depan ke belakang. Gita paling depan. Joko paling belakang. Indra tepat di belakang Fajar. Hana berada di depan Fajar. Siapa yang berada di urutan ketiga dari depan?',
      'Fajar', ['Hana', 'Indra', 'Joko'],
      'Gita di urutan 1 dan Joko di urutan 5. Sisa posisi 2, 3, 4 untuk Hana, Fajar, Indra. Karena Hana di depan Fajar dan Indra tepat di belakang Fajar, urutannya Hana (2), Fajar (3), Indra (4). Jadi urutan ketiga adalah Fajar.']
  ];

  function seatingD(rng) {
    const arr = pick(SEAT_D, rng);
    const correct = O.t(arr[1]);
    const wrongs = arr[2].map(function (x) { return O.t(x); });
    return choiceQ({
      rng: rng, prompt: arr[0], speak: arr[0], story: true,
      correct: correct, wrong: wrongs, layout: 'rows', explain: arr[3]
    });
  }

  function genD(tier, rng) {
    if (tier === 1) {
      const r = rng();
      if (r < 0.3) return sequenceD(rng);
      if (r < 0.52) return operatorD(rng);
      if (r < 0.74) return clockAngleD(rng);
      return syllogismD(rng);
    }
    if (tier === 2) {
      const r = rng();
      if (r < 0.22) return agePuzzleD(rng);
      if (r < 0.42) return avgToSumD(rng);
      if (r < 0.62) return inclusionSetsD(rng);
      if (r < 0.82) return xPlusYProduct(rng);
      return diceProbabilityD(rng);
    }
    const r = rng();
    if (r < 0.26) return seatingD(rng);
    if (r < 0.5) return xTimesYDiff(rng);
    if (r < 0.72) return operatorD(rng);
    if (r < 0.88) return sequenceD(rng);
    return syllogismD(rng);
  }

  JP.register('logic', 'A', genA);
  JP.register('logic', 'B', genB);
  JP.register('logic', 'C', genC);
  JP.register('logic', 'D', genD);
})(typeof window !== 'undefined' ? window : globalThis);
