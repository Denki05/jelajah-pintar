(function (root) {
  'use strict';

  const JP = root.JP = root.JP || {};

  const WORLDS = [
    { id: 'numbers', name: 'Negeri Angka', short: 'Angka', icon: '🔢', tagline: 'Berhitung, belanja, sampai aljabar', color: '#F26B4E', soft: '#FFE7DE', dark: '#A83A22' },
    { id: 'language', name: 'Hutan Kata', short: 'Kata', icon: '🔤', tagline: 'Huruf, membaca, cerita, dan bahasa Inggris', color: '#3F8CFF', soft: '#E3F0FF', dark: '#1E5FC4' },
    { id: 'patterns', name: 'Bukit Pola', short: 'Pola', icon: '🧩', tagline: 'Bentuk, warna, pola, dan geometri', color: '#8A63E8', soft: '#EEE7FF', dark: '#5B3AB5' },
    { id: 'science', name: 'Danau Alam', short: 'Alam', icon: '🌿', tagline: 'Hewan, tumbuhan, tubuh, dan bumi', color: '#1FA36B', soft: '#DDF5E8', dark: '#0F6B44' },
    { id: 'logic', name: 'Gua Logika', short: 'Logika', icon: '🧠', tagline: 'Teka-teki, urutan, dan cara berpikir', color: '#F2B01E', soft: '#FFF1CC', dark: '#8A5A00' }
  ];

  const BANDS = {
    A: { id: 'A', label: '5–6 tahun', name: 'Pemula' },
    B: { id: 'B', label: '7–8 tahun', name: 'Siaga' },
    C: { id: 'C', label: '9–11 tahun', name: 'Penjelajah' },
    D: { id: 'D', label: '12–15 tahun', name: 'Juara' }
  };

  const BAND_ORDER = ['A', 'B', 'C', 'D'];
  const MISSION_NAMES = { 1: 'Pemanasan', 2: 'Latihan', 3: 'Tantangan' };

  function bandForAge(age) {
    if (age <= 6) return 'A';
    if (age <= 8) return 'B';
    if (age <= 11) return 'C';
    return 'D';
  }

  function worldById(id) {
    return WORLDS.find(function (w) { return w.id === id; });
  }

  /* ---------- random helpers ---------- */

  function shuffle(arr, rng) {
    rng = rng || Math.random;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function pick(arr, rng) {
    rng = rng || Math.random;
    return arr[Math.floor(rng() * arr.length)];
  }

  function randInt(min, max, rng) {
    rng = rng || Math.random;
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function sample(arr, n, rng) {
    return shuffle(arr.slice(), rng).slice(0, n);
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- text & number helpers ---------- */

  const NUM_WORDS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];

  function numberSpell(n) {
    if (n < 0) return 'negatif ' + Math.abs(n);
    if (n <= 10) return NUM_WORDS[n];
    return String(n);
  }

  function rupiah(n) {
    return 'Rp' + Math.round(n).toLocaleString('id-ID');
  }

  function fmtDec(n) {
    return String(n).replace('.', ',');
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = a % b; a = b; b = t; }
    return a;
  }

  function frac(n, d) {
    const g = gcd(n, d) || 1;
    return (n / g) + '/' + (d / g);
  }

  function wordLetters(w) {
    return w.toUpperCase().split('');
  }

  function signed(n) {
    return n < 0 ? '−' + Math.abs(n) : String(n);
  }

  /* ---------- option builders ---------- */

  const O = {
    t: function (text, speak) {
      text = String(text);
      return { label: text, html: esc(text), speak: speak || text };
    },
    n: function (n, suffix) {
      const text = signed(n) + (suffix || '');
      return {
        label: text,
        html: esc(text),
        speak: numberSpell(n) + (suffix ? ' ' + suffix : ''),
        numeric: true
      };
    },
    e: function (emoji, label, speak) {
      return {
        label: label || emoji,
        html: '<span class="opt-emoji" role="img" aria-label="' + esc(label || 'gambar') + '">' + emoji + '</span>',
        speak: speak || label || ''
      };
    },
    ec: function (emoji, label) {
      return {
        label: label,
        html: '<span class="opt-stack"><span class="opt-emoji opt-emoji--sm" aria-hidden="true">' + emoji + '</span><span class="opt-cap">' + esc(label) + '</span></span>',
        speak: label
      };
    },
    h: function (label, html, speak) {
      return { label: label, html: html, speak: speak || label };
    }
  };

  function normOpt(o) {
    if (typeof o === 'number') return O.n(o);
    if (typeof o === 'string') return O.t(o);
    if (o && typeof o.html === 'string' && typeof o.label === 'string') return o;
    throw new Error('Invalid option: ' + JSON.stringify(o));
  }

  /* ---------- question builders ---------- */

  function Q(spec) {
    if (!spec || !spec.prompt) throw new Error('Question needs a prompt');
    if (!Array.isArray(spec.options) || spec.options.length < 2) throw new Error('Question needs at least 2 options: ' + spec.prompt);
    if (spec.answer == null || spec.answer < 0 || spec.answer >= spec.options.length) throw new Error('Bad answer index: ' + spec.prompt);
    const options = spec.options.map(normOpt);
    return {
      prompt: spec.prompt,
      speak: spec.speak || spec.prompt,
      visual: spec.visual || '',
      options: options,
      answer: spec.answer,
      explain: spec.explain || '',
      explainSpeak: spec.explainSpeak || spec.explain || '',
      layout: spec.layout || 'grid',
      cols: spec.cols || 0,
      story: !!spec.story
    };
  }

  function choiceQ(spec) {
    const correct = normOpt(spec.correct);
    const wrong = (spec.wrong || []).map(normOpt).filter(function (o) {
      return o.label !== correct.label && o.html !== correct.html;
    });
    const opts = [correct].concat(wrong);
    shuffle(opts, spec.rng);
    return Q({
      prompt: spec.prompt,
      speak: spec.speak,
      visual: spec.visual,
      options: opts,
      answer: opts.indexOf(correct),
      explain: spec.explain,
      explainSpeak: spec.explainSpeak,
      layout: spec.layout,
      cols: spec.cols,
      story: spec.story
    });
  }

  function staticQ(seed, rng) {
    const opts = seed.o.map(normOpt);
    const correct = opts[seed.a];
    if (!correct) throw new Error('Static question has bad answer index: ' + seed.p);
    const sh = shuffle(opts.slice(), rng);
    return Q({
      prompt: seed.p,
      speak: seed.s,
      visual: seed.v || '',
      options: sh,
      answer: sh.indexOf(correct),
      explain: seed.ex,
      explainSpeak: seed.es,
      layout: seed.layout,
      cols: seed.cols,
      story: seed.story
    });
  }

  function pickPool(pool, rng) {
    return staticQ(pick(pool, rng), rng);
  }

  function numOptions(correct, rng, opts) {
    opts = opts || {};
    const count = opts.count || 4;
    const near = opts.near || 4;
    const min = opts.min == null ? -Infinity : opts.min;
    const max = opts.max == null ? Infinity : opts.max;
    const suffix = opts.suffix || '';
    const vals = [correct];
    const offsets = [];
    for (let d = 1; d <= near + 3; d++) offsets.push(-d, d);
    shuffle(offsets, rng);
    for (let i = 0; i < offsets.length && vals.length < count; i++) {
      const v = correct + offsets[i];
      if (v >= min && v <= max && vals.indexOf(v) === -1) vals.push(v);
    }
    let guard = 0;
    while (vals.length < count && guard++ < 300) {
      let v;
      if (Number.isFinite(min) && Number.isFinite(max)) v = randInt(min, max, rng);
      else v = correct + (rng() < 0.5 ? -1 : 1) * randInt(1, Math.max(9, near * 3), rng);
      if (v >= min && v <= max && vals.indexOf(v) === -1) vals.push(v);
    }
    return vals.map(function (v) { return O.n(v, suffix); });
  }

  /* ---------- shape & visual builders ---------- */

  const COLORS = {
    red: { hex: '#EF5350', name: 'merah' },
    blue: { hex: '#42A5F5', name: 'biru' },
    yellow: { hex: '#FFCA28', name: 'kuning' },
    green: { hex: '#66BB6A', name: 'hijau' },
    purple: { hex: '#AB47BC', name: 'ungu' },
    orange: { hex: '#FF9800', name: 'oranye' },
    pink: { hex: '#EC407A', name: 'merah muda' }
  };
  const COLOR_KEYS = Object.keys(COLORS);

  const SHAPES = {
    circle: 'lingkaran',
    square: 'persegi',
    triangle: 'segitiga',
    rectangle: 'persegi panjang',
    star: 'bintang',
    diamond: 'belah ketupat',
    oval: 'oval',
    heart: 'hati',
    pentagon: 'segilima',
    hexagon: 'segienam',
    octagon: 'segidelapan'
  };
  const SHAPE_KEYS = Object.keys(SHAPES);

  const SHAPE_DEFS = {
    circle: '<circle cx="50" cy="50" r="40"/>',
    square: '<rect x="12" y="12" width="76" height="76" rx="10"/>',
    rectangle: '<rect x="5" y="23" width="90" height="54" rx="10"/>',
    triangle: '<polygon points="50,10 92,88 8,88"/>',
    star: '<polygon points="50,6 61.8,37.2 95,38.5 68.7,59.2 77.6,91.5 50,73 22.4,91.5 31.3,59.2 5,38.5 38.2,37.2"/>',
    diamond: '<polygon points="50,7 93,50 50,93 7,50"/>',
    oval: '<ellipse cx="50" cy="50" rx="43" ry="29"/>',
    heart: '<path d="M50 87 C20 66 8 48 8 33 C8 19 19 10 31 10 C40 10 47 15 50 23 C53 15 60 10 69 10 C81 10 92 19 92 33 C92 48 80 66 50 87 Z"/>',
    pentagon: '<polygon points="50,8 90,37 75,86 25,86 10,37"/>',
    hexagon: '<polygon points="26,12 74,12 94,50 74,88 26,88 6,50"/>',
    octagon: '<polygon points="31,8 69,8 92,31 92,69 69,92 31,92 8,69 8,31"/>'
  };

  function shape(type, color, size) {
    if (!SHAPE_DEFS[type]) throw new Error('Unknown shape ' + type);
    const fill = COLORS[color] ? COLORS[color].hex : color;
    size = size || 76;
    return '<svg class="shape-svg" viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' +
      '<g fill="' + fill + '" stroke="#173B2E" stroke-width="4.5" stroke-linejoin="round">' + SHAPE_DEFS[type] + '</g></svg>';
  }

  function shapeLabel(type, color) {
    return SHAPES[type] + ' ' + COLORS[color].name;
  }

  function group(emoji, n, crossed, rng) {
    let flags = [];
    for (let i = 0; i < n; i++) flags.push(i >= n - (crossed || 0));
    if (crossed) shuffle(flags, rng);
    let html = '<div class="v-group" role="img" aria-label="' + n + ' benda">';
    for (let i = 0; i < n; i++) {
      html += '<span class="v-emoji' + (flags[i] ? ' is-out' : '') + '" aria-hidden="true">' + emoji + '</span>';
    }
    return html + '</div>';
  }

  function sumVisual(parts, ops) {
    let html = '<div class="v-sum" role="img">';
    parts.forEach(function (p, i) {
      html += group(p.emoji, p.n, p.crossed, p.rng);
      if (i < ops.length) html += '<span class="v-op" aria-hidden="true">' + ops[i] + '</span>';
    });
    return html + '</div>';
  }

  function seq(items) {
    let html = '<div class="v-seq" role="img">';
    items.forEach(function (it, i) {
      const blank = it === '?';
      html += '<div class="seq-box' + (blank ? ' is-blank' : '') + '">' + (blank ? '?' : it) + '</div>';
      if (i < items.length - 1) html += '<span class="seq-arrow" aria-hidden="true">→</span>';
    });
    return html + '</div>';
  }

  function matrix(cells, cols) {
    let html = '<div class="v-matrix" style="--cols:' + cols + '" role="img">';
    cells.forEach(function (c) {
      const blank = c === '?';
      html += '<div class="seq-box' + (blank ? ' is-blank' : '') + '">' + (blank ? '?' : c) + '</div>';
    });
    return html + '</div>';
  }

  function unitGrid(rows, cols) {
    let html = '<div class="v-grid" style="--cols:' + cols + '" role="img" aria-label="Bangun dengan ' + rows + ' baris dan ' + cols + ' kolom satuan">';
    for (let i = 0; i < rows * cols; i++) html += '<span class="v-cell"></span>';
    return html + '</div>';
  }

  function fractionBar(parts, shaded, color) {
    const col = COLORS[color] ? COLORS[color].hex : (color || '#3F8CFF');
    const w = 240, h = 72, gap = 0;
    const pw = (w - 8) / parts;
    let html = '<svg class="frac-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + shaded + ' dari ' + parts + ' bagian diwarnai">';
    for (let i = 0; i < parts; i++) {
      const x = 4 + i * pw;
      html += '<rect x="' + (x + gap) + '" y="6" width="' + (pw - gap * 2) + '" height="' + (h - 12) + '" rx="3" fill="' + (i < shaded ? col : '#FFFFFF') + '" stroke="#173B2E" stroke-width="3"/>';
    }
    return html + '</svg>';
  }

  function seqShapes(pairs) {
    return seq(pairs.map(function (p) { return shape(p[0], p[1], 46); }));
  }

  /* ---------- content constants shared by generators ---------- */

  const LETTER_SPEAK = {
    A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'ef', G: 'ge', H: 'ha', I: 'i', J: 'je',
    K: 'ka', L: 'el', M: 'em', N: 'en', O: 'o', P: 'pe', Q: 'ki', R: 'er', S: 'es', T: 'te',
    U: 'u', V: 've', W: 'we', X: 'eks', Y: 'ye', Z: 'zet'
  };

  const LETTER_WORDS = [
    { L: 'A', word: 'apel', e: '🍎' }, { L: 'B', word: 'bola', e: '⚽' }, { L: 'C', word: 'cacing', e: '🪱' },
    { L: 'D', word: 'domba', e: '🐑' }, { L: 'E', word: 'ember', e: '🪣' }, { L: 'F', word: 'foto', e: '📷' },
    { L: 'G', word: 'gajah', e: '🐘' }, { L: 'H', word: 'harimau', e: '🐯' }, { L: 'I', word: 'ikan', e: '🐟' },
    { L: 'J', word: 'jeruk', e: '🍊' }, { L: 'K', word: 'kucing', e: '🐱' }, { L: 'L', word: 'lampu', e: '💡' },
    { L: 'M', word: 'mobil', e: '🚗' }, { L: 'N', word: 'nanas', e: '🍍' }, { L: 'O', word: 'obat', e: '💊' },
    { L: 'P', word: 'pisang', e: '🍌' }, { L: 'R', word: 'roti', e: '🍞' }, { L: 'S', word: 'sapi', e: '🐮' },
    { L: 'T', word: 'topi', e: '🧢' }, { L: 'U', word: 'ular', e: '🐍' }, { L: 'V', word: 'vas', e: '🏺' },
    { L: 'W', word: 'wortel', e: '🥕' }, { L: 'Y', word: 'yoyo', e: '🪀' }, { L: 'Z', word: 'zebra', e: '🦓' }
  ];

  const COUNT_ITEMS = [
    { e: '🍎', n: 'apel' }, { e: '🍌', n: 'pisang' }, { e: '⭐', n: 'bintang' }, { e: '🐟', n: 'ikan' },
    { e: '🌸', n: 'bunga' }, { e: '🚗', n: 'mobil' }, { e: '🐝', n: 'lebah' }, { e: '🍓', n: 'stroberi' },
    { e: '🎈', n: 'balon' }, { e: '🦋', n: 'kupu-kupu' }, { e: '🍪', n: 'kue' }, { e: '🐤', n: 'anak ayam' },
    { e: '🪁', n: 'layang-layang' }, { e: '🐞', n: 'kumbang' }
  ];

  /* ---------- registry ---------- */

  const REG = {};
  const EXTRA = {};
  const GAMES = {};

  JP.register = function (worldId, band, fn) {
    REG[worldId] = REG[worldId] || {};
    REG[worldId][band] = fn;
  };

  JP.registerExtra = function (worldId, band, fn) {
    EXTRA[worldId] = EXTRA[worldId] || {};
    EXTRA[worldId][band] = fn;
  };

  JP.hasExtra = function (worldId, band) {
    return !!(EXTRA[worldId] && EXTRA[worldId][band]);
  };

  JP.registerGame = function (worldId, band, fn) {
    GAMES[worldId] = GAMES[worldId] || {};
    GAMES[worldId][band] = fn;
  };

  JP.hasGame = function (worldId, band) {
    return !!(GAMES[worldId] && GAMES[worldId][band]);
  };

  JP.generateGame = function (worldId, band, mission, rng) {
    const gen = GAMES[worldId] && GAMES[worldId][band];
    if (!gen) throw new Error('No game generator for ' + worldId + '/' + band);
    return gen(mission, rng || Math.random);
  };

  JP.generateQuestion = function (worldId, band, mission, rng) {
    const gen = REG[worldId] && REG[worldId][band];
    if (!gen) throw new Error('No generator for ' + worldId + '/' + band);
    return gen(mission, rng || Math.random);
  };

  JP.generateExtra = function (worldId, band, mission, rng) {
    const gen = EXTRA[worldId] && EXTRA[worldId][band];
    if (!gen) throw new Error('No extra generator for ' + worldId + '/' + band);
    return gen(mission, rng || Math.random);
  };

  // Soal interaksi: kind 'game' (bukan pilihan ganda)
  JP.gameQ = function (spec) {
    if (!spec || !spec.prompt) throw new Error('Game question needs a prompt');
    const out = {
      kind: 'game',
      game: spec.game,
      prompt: spec.prompt,
      speak: spec.speak || spec.prompt,
      explain: spec.explain || '',
      explainSpeak: spec.explainSpeak || spec.explain || ''
    };
    if (spec.game === 'sort') {
      if (!Array.isArray(spec.tiles) || spec.tiles.length < 3) throw new Error('sort needs >= 3 tiles: ' + spec.prompt);
      out.tiles = spec.tiles.map(normOpt);
      out.hint = spec.hint || 'Seret kartu ke kotak urutan dari kiri ke kanan, atau ketuk kartu lalu ketuk kotaknya.';
    } else if (spec.game === 'match') {
      if (!Array.isArray(spec.pairs) || spec.pairs.length < 2) throw new Error('match needs >= 2 pairs: ' + spec.prompt);
      out.pairs = spec.pairs.map(function (p) {
        if (!p || !p.left || !p.right) throw new Error('match pair invalid: ' + spec.prompt);
        return { left: normOpt(p.left), right: normOpt(p.right) };
      });
      out.hint = spec.hint || 'Ketuk gambar di kiri, lalu ketuk pasangannya di kanan.';
    } else {
      throw new Error('Unknown game type: ' + spec.game);
    }
    return out;
  };

  function qKey(q) {
    if (q.kind === 'game') {
      return 'game|' + q.game + '|' + q.prompt + '|' + (q.tiles ? q.tiles.map(function (t) { return t.label; }).join('||') : q.pairs.map(function (p) { return p.left.label + '=' + p.right.label; }).join('||'));
    }
    return q.prompt + '|' + q.visual + '|' + q.options.map(function (o) { return o.label; }).sort().join('||');
  }

  JP.generateSession = function (worldId, band, mission, count, rng, opts) {
    count = count || 8;
    rng = rng || Math.random;
    const gen = REG[worldId] && REG[worldId][band];
    if (!gen) throw new Error('No generator for ' + worldId + '/' + band);
    const extraGen = (opts && opts.noExtra) ? null : (EXTRA[worldId] && EXTRA[worldId][band]) || null;
    const gameGen = (opts && opts.noGames) ? null : (GAMES[worldId] && GAMES[worldId][band]) || null;
    const extraSlot = count <= 2 ? 0 : 1;
    const gameSlot = count >= 4 ? 3 : -1;
    const out = [];
    const seen = new Set();
    let guard = 0;
    while (out.length < count && guard++ < 600) {
      const slot = out.length;
      let q = null;
      if (gameGen && slot === gameSlot) {
        try {
          const cand = gameGen(mission, rng);
          if (cand && !seen.has(qKey(cand))) q = cand;
        } catch (e) { q = null; }
      }
      if (!q && extraGen && slot % 4 === extraSlot) {
        for (let t = 0; t < 4 && !q; t++) {
          try {
            const cand = extraGen(mission, rng);
            if (cand && !seen.has(qKey(cand))) q = cand;
          } catch (e) { q = null; }
        }
      }
      if (!q) q = gen(mission, rng);
      const key = qKey(q);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(q);
      }
    }
    if (out.length < count) {
      throw new Error('Generator ' + worldId + '/' + band + '/' + mission + ' only produced ' + out.length + ' unique questions');
    }
    return out;
  };

  /* ---------- tantangan harian ---------- */

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function seededRng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Set soal khusus per tanggal (deterministik): campuran 5 dunia, 8 soal.
  JP.generateDaily = function (band, dateKey, count) {
    count = count || 8;
    const rng = seededRng(hashStr('jp-daily|' + dateKey + '|' + band));
    const wids = shuffle(WORLDS.map(function (w) { return w.id; }), rng);
    const out = [];
    wids.forEach(function (wid, i) {
      const n = Math.floor(count / WORLDS.length) + (i < count % WORLDS.length ? 1 : 0);
      if (n <= 0) return;
      const tier = 1 + Math.floor(rng() * 3);
      const qs = JP.generateSession(wid, band, tier, n, rng);
      qs.forEach(function (q) {
        q.worldId = wid;
        q.tier = tier;
        out.push(q);
      });
    });
    return out;
  };

  Object.assign(JP, {
    WORLDS: WORLDS,
    WORLD_MAP: WORLDS.reduce(function (acc, w) { acc[w.id] = w; return acc; }, {}),
    BANDS: BANDS,
    BAND_ORDER: BAND_ORDER,
    MISSION_NAMES: MISSION_NAMES,
    bandForAge: bandForAge,
    worldById: worldById,
    hashStr: hashStr,
    seededRng: seededRng,
    O: O,
    Q: Q,
    gameQ: JP.gameQ,
    choiceQ: choiceQ,
    staticQ: staticQ,
    pickPool: pickPool,
    numOptions: numOptions,
    shape: shape,
    shapeLabel: shapeLabel,
    group: group,
    sumVisual: sumVisual,
    seq: seq,
    matrix: matrix,
    unitGrid: unitGrid,
    fractionBar: fractionBar,
    seqShapes: seqShapes,
    COLORS: COLORS,
    COLOR_KEYS: COLOR_KEYS,
    SHAPES: SHAPES,
    SHAPE_KEYS: SHAPE_KEYS,
    LETTER_SPEAK: LETTER_SPEAK,
    LETTER_WORDS: LETTER_WORDS,
    COUNT_ITEMS: COUNT_ITEMS,
    NUM_WORDS: NUM_WORDS,
    numberSpell: numberSpell,
    rupiah: rupiah,
    fmtDec: fmtDec,
    frac: frac,
    gcd: gcd,
    signed: signed,
    wordLetters: wordLetters,
    shuffle: shuffle,
    pick: pick,
    randInt: randInt,
    sample: sample,
    esc: esc
  });
})(typeof window !== 'undefined' ? window : globalThis);
