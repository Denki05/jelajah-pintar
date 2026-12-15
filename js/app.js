(function () {
  'use strict';

  var JP = window.JP;
  var app = document.getElementById('app');
  var KEY = 'jp.v1';
  var QUESTIONS_PER_SESSION = 8;
  var AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐨', '🐸', '🦄', '🐙', '🐝', '🦉', '🐬', '🦖'];
  var HERO_AVATARS = ['hero:hikari', 'hero:robot', 'hero:petir', 'hero:api', 'hero:bintang', 'hero:daun'];
  var ALL_AVATARS = AVATARS.concat(HERO_AVATARS);
  var HEROES = {
    'hero:hikari': { name: 'Ksatria Cahaya', bg1: '#9BD8FF', bg2: '#2F6FE0', helmet: '#EEF4FF', shade: '#B7CCEA', eye: '#FFD23F', crest: '#F26B4E', crestShape: 'tri' },
    'hero:robot': { name: 'Robot Baja', bg1: '#B8F2E6', bg2: '#14808A', helmet: '#DCE8F2', shade: '#A9BFD2', eye: '#2BE1FF', crest: '#14808A', crestShape: 'antenna' },
    'hero:petir': { name: 'Ksatria Petir', bg1: '#FFE58A', bg2: '#D99A00', helmet: '#FFE066', shade: '#E8B93A', eye: '#173B2E', crest: '#173B2E', crestShape: 'bolt' },
    'hero:api': { name: 'Ksatria Api', bg1: '#FFC1A8', bg2: '#D84B2A', helmet: '#FF8A5C', shade: '#E2633C', eye: '#FFF3B0', crest: '#FFD23F', crestShape: 'tri' },
    'hero:bintang': { name: 'Putri Bintang', bg1: '#E4D4FF', bg2: '#7B4FD6', helmet: '#F3E8FF', shade: '#CDB6F0', eye: '#FF8FC7', crest: '#FFC93C', crestShape: 'star' },
    'hero:daun': { name: 'Penjaga Rimba', bg1: '#C9F2D8', bg2: '#1E8F5E', helmet: '#E8F8EE', shade: '#B4DCC4', eye: '#FFD23F', crest: '#2FA96B', crestShape: 'leaf' }
  };
  var LIMIT_OPTIONS = [10, 15, 20, 30, 45];
  var DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  var XP_PER_LEVEL = 100;
  var HERO_TITLES = ['Penjelajah Baru', 'Pemberani', 'Petarung Tangguh', 'Ksatria Cahaya', 'Penjaga Dunia', 'Master Jelajah'];
  var HIT_BASE = 15, ULT_BONUS = 25, ULT_COMBO = 3, ENEMY_HP = 100;

  var ENEMIES = {
    numbers: [
      { e: '👾', n: 'Si Acak', taunt: 'Suka mengacak angka!' },
      { e: '🦥', n: 'Raksasa Malas', taunt: 'Membuat hitungan jadi lambat!' },
      { e: '🐲', n: 'Naga Angka', taunt: 'Penjaga terakhir Negeri Angka!' }
    ],
    language: [
      { e: '👻', n: 'Hantu Huruf', taunt: 'Suka menukar huruf!' },
      { e: '🐙', n: 'Gurita Kata', taunt: 'Menyembunyikan kata-kata!' },
      { e: '🦑', n: 'Cumi Cerita', taunt: 'Penjaga terakhir Hutan Kata!' }
    ],
    patterns: [
      { e: '🤖', n: 'Robot Pola', taunt: 'Mengacaukan urutan warna!' },
      { e: '🌀', n: 'Pusaran Warna', taunt: 'Memutar-mutar bentuk!' },
      { e: '🐉', n: 'Naga Pola', taunt: 'Penjaga terakhir Bukit Pola!' }
    ],
    science: [
      { e: '🪴', n: 'Monster Layu', taunt: 'Membuat tanaman kering!' },
      { e: '🌪️', n: 'Angin Rusuh', taunt: 'Menerbangkan semua daun!' },
      { e: '🦖', n: 'Dino Berisik', taunt: 'Penjaga terakhir Danau Alam!' }
    ],
    logic: [
      { e: '🧩', n: 'Si Pengacau', taunt: 'Suka mengaduk teka-teki!' },
      { e: '🎲', n: 'Dadu Licik', taunt: 'Membuat urutan sulit ditebak!' },
      { e: '👹', n: 'Raksasa Teka-teki', taunt: 'Penjaga terakhir Gua Logika!' }
    ]
  };
  var DAILY_ENEMIES = [
    { e: '👑', n: 'Raja Harian' }, { e: '🐲', n: 'Naga Harian' }, { e: '👹', n: 'Raksasa Harian' },
    { e: '🦖', n: 'Dino Harian' }, { e: '🤖', n: 'Robot Harian' }, { e: '🦑', n: 'Cumi Harian' }
  ];

  var TAG_NAMES = { cahaya: 'Cahaya', petualang: 'Petualang', logika: 'Logika', angka: 'Ahli Angka', alam: 'Alam', kata: 'Kata', pola: 'Pola', bintang: 'Bintang' };
  var SQUAD_SIZE = 3;
  var CARDS = [
    { id: 'kiko', e: '🦊', name: 'Kiko si Rubah', role: 'Penjelajah', tags: ['cahaya', 'petualang'], req: 0 },
    { id: 'hikari', hero: 'hero:hikari', name: 'Ksatria Cahaya', role: 'Pejuang Cahaya', tags: ['cahaya', 'petualang'], req: 3 },
    { id: 'robot', e: '🤖', name: 'Robot Baja', role: 'Penjaga Teknologi', tags: ['cahaya', 'logika'], req: 6 },
    { id: 'naga', e: '🐉', name: 'Naga Angka', role: 'Ahli Hitung', tags: ['angka', 'petualang'], req: 9 },
    { id: 'rusa', e: '🦌', name: 'Rusa Alam', role: 'Penjaga Rimba', tags: ['alam', 'angka'], req: 12 },
    { id: 'elang', e: '🦅', name: 'Elang Kata', role: 'Penguasa Kata', tags: ['kata', 'petualang'], req: 15 },
    { id: 'kucing', e: '🐱', name: 'Kucing Pola', role: 'Ahli Pola', tags: ['pola', 'petualang'], req: 18 },
    { id: 'owly', e: '🦉', name: 'Burung Hantu Logika', role: 'Ahli Teka-teki', tags: ['logika', 'petualang'], req: 22 },
    { id: 'ratu', e: '👑', name: 'Ratu Bintang', role: 'Ratu Pasukan', tags: ['bintang', 'cahaya'], req: 27 }
  ];

  var MISSIONS = {
    1: { icon: '🚀', name: 'Pemanasan', desc: 'Mulai pelan-pelan dan kenali soalnya.' },
    2: { icon: '🏋️', name: 'Latihan', desc: 'Latihan supaya makin lancar.' },
    3: { icon: '🏆', name: 'Tantangan', desc: 'Uji kemampuanmu di level lebih tinggi.' }
  };

  var CHALLENGES = {
    numbers: 'Ayo hitung 10 sendok di dapur bersama Ayah atau Ibu. Kira-kira berapa yang ada di meja?',
    language: 'Cari 3 benda di rumah yang namanya diawali huruf B. Sebutkan kepada Ayah atau Ibu!',
    patterns: 'Cari 5 benda di rumah yang berbentuk lingkaran atau persegi panjang.',
    science: 'Tunjuk 3 hewan atau tumbuhan di sekitar rumah dan sebutkan namanya.',
    logic: 'Susun 5 mainan atau benda dari yang paling kecil ke yang paling besar.'
  };

  var BREAK_IDEAS = [
    'Minum segelas air putih dan regangkan tanganmu.',
    'Ajak Ayah atau Ibu jalan-jalan sebentar di halaman.',
    'Bantu rapikan mainan atau meja belajarmu.',
    'Gambar satu benda yang paling kamu suka hari ini.',
    'Tarik napas dalam 3 kali, lalu tersenyum lebar.',
    'Bacakan satu halaman buku cerita kesayanganmu.'
  ];

  var PRAISE_OK = ['Hebat, benar!', 'Keren, tepat sekali!', 'Wah, pintar!', 'Mantap, benar!', 'Yeay, benar!', 'Bagus banget!'];
  var PRAISE_WRONG = ['Belum tepat.', 'Hampir! Ayo ingat lagi.', 'Belum pas, tapi jangan menyerah.', 'Sedikit lagi!'];

  var STICKER_INFO = {
    numbers: [{ e: '🔢', n: 'Jurus Angka Pertama' }, { e: '🧮', n: 'Ahli Hitung Cepat' }, { e: '🏆', n: 'Juara Angka' }],
    language: [{ e: '🔤', n: 'Sahabat Huruf' }, { e: '📚', n: 'Pembaca Hebat' }, { e: '✍️', n: 'Jagoan Kata' }],
    patterns: [{ e: '🧩', n: 'Pencari Pola' }, { e: '🔷', n: 'Penakluk Bentuk' }, { e: '📐', n: 'Master Pola' }],
    science: [{ e: '🌿', n: 'Sahabat Alam' }, { e: '🦋', n: 'Penjelajah Alam' }, { e: '🔬', n: 'Ilmuwan Cilik' }],
    logic: [{ e: '🧠', n: 'Pemikir Cerdas' }, { e: '🕵️', n: 'Detektif Kilat' }, { e: '💡', n: 'Ahli Logika' }]
  };
  var STICKERS = [];
  JP.WORLDS.forEach(function (w) {
    [1, 2, 3].forEach(function (t) {
      var info = STICKER_INFO[w.id][t - 1];
      STICKERS.push({ id: w.id + '-' + t, worldId: w.id, tier: t, e: info.e, name: info.n });
    });
  });

  var ACCESSORIES = [
    { lv: 2, e: '🎩', name: 'Topi Petualang' },
    { lv: 3, e: '🧣', name: 'Syal Hangat' },
    { lv: 4, e: '🧥', name: 'Jubah Petualang' },
    { lv: 5, e: '👑', name: 'Mahkota Kilau' },
    { lv: 6, e: '✨', name: 'Aura Bintang' }
  ];

  var MISSION_STORIES = {
    numbers: [
      '{e} mencuri angka-angka di gerbang Negeri Angka. Kalahkan dia dengan jawaban benar!',
      '{e} mengacak hitungan di jembatan angka. Bantu Kiko merapikannya!',
      '{e} menantangmu berduel di puncak Negeri Angka. Tunjukkan kamu jago berhitung!'
    ],
    language: [
      '{e} menyembunyikan huruf di Hutan Kata. Bantu Kiko menemukannya!',
      '{e} menukar-nukar kata di jalan hutan. Perbaiki bersama Kiko, yuk!',
      '{e} menantangmu membaca di jantung Hutan Kata. Tunjukkan kamu jagoan kata!'
    ],
    patterns: [
      '{e} mengacaukan pola batu di Bukit Pola. Susun lagi bersama Kiko!',
      '{e} memutar-mutar bentuk di tangga bukit. Tunjukkan matamu teliti!',
      '{e} menantangmu di puncak Bukit Pola. Pecahkan polanya dan kalahkan dia!'
    ],
    science: [
      '{e} membuat daun-daun kering di Danau Alam. Bantu Kiko menyegarkannya!',
      '{e} menerbangkan semua sarang di tepi danau. Kembalikan dengan jawaban benar!',
      '{e} menantangmu di tengah Danau Alam. Tunjukkan kamu sahabat alam!'
    ],
    logic: [
      '{e} mengaduk teka-teki di mulut Gua Logika. Kalahkan dia bersama Kiko!',
      '{e} membuat urutan sulit ditebak di lorong gua. Gunakan akal cerdikmu!',
      '{e} menantangmu di ruang terdalam Gua Logika. Pecahkan teka-tekinya!'
    ]
  };
  var DAILY_STORY = '{e} membawa 8 soal campuran dari lima dunia. Kalahkan dia hari ini!';

  /* ---------- state ---------- */

  function defaultState() {
    return {
      v: 1,
      activeChildId: null,
      children: [],
      progress: {},
      play: {},
      stats: {},
      hero: {},
      squad: {},
      daily: {},
      settings: { limitMin: 20, voice: true, sound: true, bonus: { date: '', minutes: 0 } },
      last: {}
    };
  }

  function normalize(raw) {
    var d = defaultState();
    if (!raw || typeof raw !== 'object') return d;
    d.activeChildId = typeof raw.activeChildId === 'string' ? raw.activeChildId : null;
    if (Array.isArray(raw.children)) {
      d.children = raw.children.filter(function (c) {
        return c && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.age === 'number';
      }).map(function (c) {
        return { id: c.id, name: c.name, age: Math.min(15, Math.max(5, Math.round(c.age))), avatar: ALL_AVATARS.indexOf(c.avatar) >= 0 ? c.avatar : AVATARS[0], createdAt: c.createdAt || Date.now() };
      });
    }
    ['progress', 'play', 'stats', 'last', 'hero', 'squad', 'daily'].forEach(function (k) {
      d[k] = (raw[k] && typeof raw[k] === 'object') ? raw[k] : {};
    });
    var s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    d.settings.limitMin = LIMIT_OPTIONS.indexOf(Number(s.limitMin)) >= 0 ? Number(s.limitMin) : 20;
    d.settings.voice = s.voice !== false;
    d.settings.sound = s.sound !== false;
    var b = s.bonus && typeof s.bonus === 'object' ? s.bonus : {};
    d.settings.bonus = { date: typeof b.date === 'string' ? b.date : '', minutes: Number(b.minutes) > 0 ? Number(b.minutes) : 0 };
    if (!d.children.some(function (c) { return c.id === d.activeChildId; })) {
      d.activeChildId = d.children.length ? d.children[0].id : null;
    }
    return d;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      return normalize(JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage penuh / diblokir */ }
  }

  /* ---------- helpers ---------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayKey() { return dateKey(new Date()); }
  function newId() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function activeChild() {
    if (!state.children.length) return null;
    var c = state.children.find(function (x) { return x.id === state.activeChildId; });
    if (!c) { c = state.children[0]; state.activeChildId = c.id; }
    return c;
  }

  function bandOf(child) { return JP.bandForAge(child.age); }

  function childById(id) {
    return state.children.find(function (x) { return x.id === id; }) || null;
  }

  /* ---------- hero avatars (gambar orisinal) ---------- */

  function heroSvg(id) {
    var c = HEROES[id];
    if (!c) return '';
    var crest = '';
    if (c.crestShape === 'antenna') {
      crest = '<rect x="30" y="2" width="4" height="12" rx="2" fill="' + c.crest + '" stroke="#173B2E" stroke-width="1.8"/><circle cx="32" cy="4" r="3.4" fill="' + c.eye + '" stroke="#173B2E" stroke-width="1.8"/>';
    } else if (c.crestShape === 'bolt') {
      crest = '<polygon points="34,1 26,13 32,13 29,22 40,10 33,10 37,1" fill="' + c.crest + '" stroke="#173B2E" stroke-width="1.6" stroke-linejoin="round"/>';
    } else if (c.crestShape === 'star') {
      crest = '<polygon points="32,1 35.2,8.4 43,9 37,14.2 38.9,22 32,17.8 25.1,22 27,14.2 21,9 28.8,8.4" fill="' + c.crest + '" stroke="#173B2E" stroke-width="1.8" stroke-linejoin="round"/>';
    } else if (c.crestShape === 'leaf') {
      crest = '<path d="M32 1 C40 6 40 13 32 18 C24 13 24 6 32 1 Z" fill="' + c.crest + '" stroke="#173B2E" stroke-width="1.8"/><path d="M32 5 L32 16" stroke="#173B2E" stroke-width="1.4"/>';
    } else {
      crest = '<path d="M32 3 L38 14 L32 18 L26 14 Z" fill="' + c.crest + '" stroke="#173B2E" stroke-width="2" stroke-linejoin="round"/>';
    }
    return '<svg class="hero-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<circle cx="32" cy="32" r="31" fill="' + c.bg1 + '"/>' +
      '<path d="M5 48 C12 58 22 63 32 63 C42 63 52 58 59 48 L59 36 L5 36 Z" fill="' + c.bg2 + '"/>' +
      '<path d="M13 64 C14 52 22 46 32 46 C42 46 50 52 51 64 Z" fill="' + c.bg2 + '" stroke="#173B2E" stroke-width="2.2"/>' +
      '<path d="M18 31 C18 19 24 12 32 12 C40 12 46 19 46 31 C46 42 40 49 32 49 C24 49 18 42 18 31 Z" fill="' + c.helmet + '" stroke="#173B2E" stroke-width="2.5"/>' +
      crest +
      '<path d="M21.5 30.5 L30 27 L30 34 L21.5 34 Z" fill="' + c.eye + '" stroke="#173B2E" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M42.5 30.5 L34 27 L34 34 L42.5 34 Z" fill="' + c.eye + '" stroke="#173B2E" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="27" y="39.5" width="10" height="4" rx="2" fill="' + c.shade + '" stroke="#173B2E" stroke-width="1.6"/>' +
      '</svg>';
  }

  function avatarHtml(a, extraClass) {
    var cls = 'avatar' + (extraClass ? ' ' + extraClass : '');
    if (HEROES[a]) {
      return '<span class="' + cls + ' avatar--hero" role="img" aria-label="' + esc(HEROES[a].name) + '">' + heroSvg(a) + '</span>';
    }
    return '<span class="' + cls + '" aria-hidden="true">' + esc(a) + '</span>';
  }

  function avatarBtnInner(a) {
    return HEROES[a] ? '<span class="avatar-btn__art">' + heroSvg(a) + '</span>' : a;
  }

  function avatarLabel(a) {
    return HEROES[a] ? HEROES[a].name : a;
  }

  /* ---------- Kiko: level & XP ---------- */

  function heroProg(childId) {
    var h = state.hero[childId];
    if (!h || typeof h.xp !== 'number' || !isFinite(h.xp) || h.xp < 0) {
      h = { xp: Math.max(0, Math.floor(Number(h && h.xp) || 0)) };
      state.hero[childId] = h;
    }
    return h;
  }

  function heroLevelInfo(childId) {
    var xp = Math.floor(heroProg(childId).xp);
    var level = 1 + Math.floor(xp / XP_PER_LEVEL);
    var gear = ACCESSORIES.filter(function (a) { return level >= a.lv; });
    var nextGear = null;
    for (var i = 0; i < ACCESSORIES.length; i++) {
      if (level < ACCESSORIES[i].lv) { nextGear = ACCESSORIES[i]; break; }
    }
    return {
      xp: xp,
      level: level,
      title: HERO_TITLES[Math.min(level - 1, HERO_TITLES.length - 1)],
      into: xp % XP_PER_LEVEL,
      need: XP_PER_LEVEL,
      gear: gear,
      nextGear: nextGear
    };
  }

  /* ---------- Album Stiker ---------- */

  function stickerState(childId, band) {
    var list = STICKERS.map(function (st) {
      var p = missionProg(childId, band, st.worldId, st.tier);
      return { id: st.id, worldId: st.worldId, tier: st.tier, e: st.e, name: st.name, owned: !!(p && p.stars >= 1) };
    });
    var owned = list.filter(function (x) { return x.owned; }).length;
    return { list: list, owned: owned, total: list.length };
  }

  function storyFor(s) {
    var e = s.enemy ? s.enemy.n : 'Musuh';
    var raw;
    if (s.daily) raw = DAILY_STORY;
    else {
      var list = MISSION_STORIES[s.worldId] || MISSION_STORIES.numbers;
      raw = list[Math.min(list.length - 1, Math.max(0, (s.tier || 1) - 1))];
    }
    return raw.replace(/\{e\}/g, e);
  }

  /* ---------- Kartu Jagoan ---------- */

  function cardById(id) {
    return CARDS.find(function (c) { return c.id === id; }) || null;
  }

  function squadState(childId, band) {
    var stars = totalStars(childId, band);
    var owned = CARDS.filter(function (c) { return stars >= c.req; }).map(function (c) { return c.id; });
    var raw = Array.isArray(state.squad[childId]) ? state.squad[childId] : [];
    var squad = [];
    raw.forEach(function (id) {
      if (owned.indexOf(id) >= 0 && squad.indexOf(id) < 0 && squad.length < SQUAD_SIZE) squad.push(id);
    });
    var counts = {};
    squad.forEach(function (id) {
      cardById(id).tags.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });
    var synergies = [];
    Object.keys(counts).forEach(function (t) {
      if (counts[t] >= 2) synergies.push({ tag: t, count: counts[t], bonus: counts[t] >= 3 ? 10 : 5 });
    });
    var bonus = synergies.reduce(function (acc, s) { return acc + s.bonus; }, 0);
    return { stars: stars, owned: owned, squad: squad, synergies: synergies, bonus: bonus, ready: squad.length === SQUAD_SIZE };
  }

  function squadBonusFor(child, band) {
    if (band === 'A') return 0;
    var sq = squadState(child.id, band);
    return sq.ready ? sq.bonus : 0;
  }

  function cardArt(card) {
    if (card.hero) return heroSvg(card.hero);
    return '<span class="card-emoji" aria-hidden="true">' + card.e + '</span>';
  }

  /* ---------- pertarungan ---------- */

  function enemyFor(worldId, tier) {
    var list = ENEMIES[worldId] || ENEMIES.numbers;
    return list[Math.min(list.length - 1, Math.max(0, (tier || 1) - 1))];
  }

  function dailyEnemy(dateKeyStr) {
    var idx = JP.hashStr('jp-enemy|' + dateKeyStr) % DAILY_ENEMIES.length;
    return DAILY_ENEMIES[idx];
  }

  function dailyRec(childId) {
    var r = state.daily[childId];
    if (!r || typeof r !== 'object') return null;
    if (r.date !== todayKey()) return null;
    return { date: r.date, best: Math.max(0, Math.min(QUESTIONS_PER_SESSION, Math.floor(Number(r.best) || 0))), stars: Math.max(0, Math.min(3, Math.floor(Number(r.stars) || 0))), plays: Math.max(0, Math.floor(Number(r.plays) || 0)) };
  }

  function bonusToday() {
    var b = state.settings.bonus;
    return b && b.date === todayKey() ? b.minutes : 0;
  }
  function limitSeconds() { return (state.settings.limitMin + bonusToday()) * 60; }
  function playToday(childId) {
    var p = state.play[childId];
    return p && p[todayKey()] ? p[todayKey()] : 0;
  }
  function remainingSec(childId) { return Math.max(0, limitSeconds() - playToday(childId)); }
  function addPlay(childId, sec) {
    if (!state.play[childId]) state.play[childId] = {};
    var k = todayKey();
    state.play[childId][k] = (state.play[childId][k] || 0) + sec;
  }
  function fmtTime(sec) {
    if (sec <= 0) return 'habis';
    var m = Math.floor(sec / 60);
    return m >= 1 ? m + ' mnt' : '<1 mnt';
  }
  function getStats(childId, key) {
    var s = state.stats[childId];
    var d = s && s[key || todayKey()];
    return d ? { answered: d.answered || 0, correct: d.correct || 0 } : { answered: 0, correct: 0 };
  }
  function bumpStats(childId, ok) {
    if (!state.stats[childId]) state.stats[childId] = {};
    var k = todayKey();
    var d = state.stats[childId][k] || { answered: 0, correct: 0 };
    d.answered++; if (ok) d.correct++;
    state.stats[childId][k] = d;
  }

  /* ---------- progress ---------- */

  function missionProg(childId, band, worldId, tier) {
    var p = state.progress[childId] && state.progress[childId][band] && state.progress[childId][band][worldId] && state.progress[childId][band][worldId][tier];
    return p || { stars: 0, best: 0, done: false, plays: 0, lastPlayed: 0 };
  }
  function ensureMissionProg(childId, band, worldId, tier) {
    var p = state.progress;
    p[childId] = p[childId] || {};
    p[childId][band] = p[childId][band] || {};
    p[childId][band][worldId] = p[childId][band][worldId] || {};
    p[childId][band][worldId][tier] = p[childId][band][worldId][tier] || { stars: 0, best: 0, done: false, plays: 0, lastPlayed: 0 };
    return p[childId][band][worldId][tier];
  }
  function missionUnlocked(childId, band, worldId, tier) {
    if (tier <= 1) return true;
    return !!missionProg(childId, band, worldId, tier - 1).done;
  }
  function worldStars(childId, band, worldId) {
    var t = 0;
    for (var i = 1; i <= 3; i++) t += missionProg(childId, band, worldId, i).stars || 0;
    return t;
  }
  function worldDone(childId, band, worldId) {
    for (var i = 1; i <= 3; i++) if (!missionProg(childId, band, worldId, i).done) return false;
    return true;
  }
  function totalStars(childId, band) {
    return JP.WORLDS.reduce(function (acc, w) { return acc + worldStars(childId, band, w.id); }, 0);
  }
  function badgeCount(childId, band) {
    return JP.WORLDS.filter(function (w) { return worldDone(childId, band, w.id); }).length;
  }
  function nextMission(child) {
    var band = bandOf(child);
    var open = [], all = [];
    JP.WORLDS.forEach(function (w) {
      for (var tier = 1; tier <= 3; tier++) {
        var p = missionProg(child.id, band, w.id, tier);
        all.push({ worldId: w.id, tier: tier, lastPlayed: p.lastPlayed || 0 });
        if (p.done) continue;
        if (!missionUnlocked(child.id, band, w.id, tier)) continue;
        open.push({ worldId: w.id, tier: tier, lastPlayed: p.lastPlayed || 0 });
      }
    });
    var pickBest = function (list) {
      var best = list[0];
      list.forEach(function (m) { if (m.lastPlayed > best.lastPlayed) best = m; });
      return best;
    };
    if (open.length) return pickBest(open);
    return pickBest(all);
  }

  /* ---------- speech ---------- */
  var idVoice = null;
  var speakingNow = null;
  var speechUnlocked = false;
  function scoreVoice(v) {
    var name = String(v.name || '').toLowerCase();
    var lang = String(v.lang || '').toLowerCase();
    if (!/^id([-_]|$)/.test(lang)) return -1;
    var sc = 10;
    if (/natural|neural/.test(name)) sc += 8;
    if (/google/.test(name)) sc += 6;
    if (/gadis|female|wanita|perempuan/.test(name)) sc += 3;
    if (/online/.test(name)) sc += 2;
    if (/espeak|festival|compact|e-\d/.test(name)) sc -= 6;
    if (v.localService) sc += 1;
    return sc;
  }
  function loadVoices() {
    try {
      if (!('speechSynthesis' in window)) return;
      var vs = window.speechSynthesis.getVoices() || [];
      var best = null, bestScore = -1;
      vs.forEach(function (v) {
        var sc = scoreVoice(v);
        if (sc > bestScore) { bestScore = sc; best = v; }
      });
      if (bestScore < 0) {
        vs.forEach(function (v) {
          if (/^ms([-_]|$)/i.test(v.lang) && bestScore < 0) { best = v; bestScore = 0; }
        });
      }
      idVoice = bestScore >= 0 ? best : null;
    } catch (e) { /* abaikan */ }
  }
  function unlockSpeech() {
    if (speechUnlocked || !('speechSynthesis' in window)) return;
    speechUnlocked = true;
    try {
      var u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.lang = 'id-ID';
      window.speechSynthesis.speak(u);
    } catch (e) { /* abaikan */ }
  }
  loadVoices();
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { /* abaikan */ }
    try { window.speechSynthesis.getVoices(); } catch (e) { /* abaikan */ }
  }
  document.addEventListener('pointerdown', unlockSpeech, { passive: true });
  document.addEventListener('keydown', unlockSpeech);
  function speak(text, force) {
    if (!text) return;
    if (!force && !state.settings.voice) return;
    try {
      if (!('speechSynthesis' in window)) return;
      var synth = window.speechSynthesis;
      if (!idVoice) loadVoices();
      var wasBusy = synth.speaking || synth.pending;
      synth.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = idVoice ? idVoice.lang : 'id-ID';
      if (idVoice) u.voice = idVoice;
      u.rate = 0.92;
      u.pitch = 1.04;
      u.volume = 1;
      speakingNow = u;
      var start = function () { try { synth.speak(u); } catch (e) { /* abaikan */ } };
      if (wasBusy) window.setTimeout(start, 90); else start();
    } catch (e) { /* abaikan */ }
  }
  function stopSpeech() {
    speakingNow = null;
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* abaikan */ }
  }
  function autoSpeakBand(band) { return band === 'A' || band === 'B'; }

  /* ---------- sound effects ---------- */
  var actx = null;
  var sfxBus = null;
  function sfx(name) {
    if (!state.settings.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      if (actx.state === 'suspended') {
        var pr = actx.resume();
        if (pr && pr.catch) pr.catch(function () { /* belum ada izin audio */ });
      }
      if (!sfxBus) {
        sfxBus = actx.createBiquadFilter();
        sfxBus.type = 'lowpass';
        sfxBus.frequency.value = 2400;
        sfxBus.Q.value = 0.5;
        sfxBus.connect(actx.destination);
      }
      var seqs = {
        click: [[620, 0, 0.05]],
        correct: [[660, 0, 0.09], [880, 0.09, 0.14]],
        wrong: [[300, 0, 0.12], [220, 0.12, 0.18]],
        win: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1047, 0.3, 0.24]]
      };
      var seq = seqs[name] || seqs.click;
      var t0 = actx.currentTime;
      seq.forEach(function (s) {
        var o = actx.createOscillator();
        var g = actx.createGain();
        o.type = 'sine';
        o.frequency.value = s[0];
        var t = t0 + s[1];
        var peak = name === 'wrong' ? 0.1 : (name === 'win' ? 0.12 : 0.11);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + s[2]);
        o.connect(g); g.connect(sfxBus);
        o.start(t); o.stop(t + s[2] + 0.03);
      });
    } catch (e) { /* abaikan */ }
  }

  /* ---------- confetti ---------- */
  function launchConfetti(n) {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var box = document.getElementById('confetti');
      if (!box) return;
      var colors = ['#F26B4E', '#FFC93C', '#3F8CFF', '#1FA36B', '#8A63E8', '#FF7FA8'];
      for (var i = 0; i < (n || 26); i++) {
        var piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = (Math.random() * 100) + '%';
        piece.style.background = colors[i % colors.length];
        piece.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
        piece.style.setProperty('--dur', (1.8 + Math.random() * 1.2).toFixed(2) + 's');
        piece.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
        if (i % 3 === 0) { piece.style.width = '8px'; piece.style.height = '8px'; piece.style.borderRadius = '50%'; }
        box.appendChild(piece);
        window.setTimeout(function (p) { if (p.parentNode) p.parentNode.removeChild(p); }.bind(null, piece), 3600);
      }
    } catch (e) { /* abaikan */ }
  }

  /* ---------- runtime ---------- */
  var runtime = {
    session: null,
    result: null,
    gate: null,
    parentUnlocked: false,
    confirmDelete: null,
    confirmReset: false,
    failed: null,
    pickedAvatar: AVATARS[0],
    addAvatar: null,
    lastRoute: null,
    freshLoad: true,
    game: null,
    tick: 0,
    skipSortClick: 0
  };

  function currentRoute() { return (location.hash || '').replace(/^#\/?/, ''); }
  function go(hash) {
    if (location.hash === hash) handleRoute();
    else location.hash = hash;
  }
  function replaceRoute(hash) {
    if (location.hash === hash) handleRoute();
    else location.replace(hash);
  }

  function setTheme(w) {
    if (!w) return;
    app.style.setProperty('--wc', w.color);
    app.style.setProperty('--wsoft', w.soft);
    app.style.setProperty('--wdark', w.dark);
  }

  function starHtml(stars, big) {
    var out = '';
    for (var i = 1; i <= 3; i++) out += '<span class="star' + (i <= stars ? ' is-on' : '') + '">★</span>';
    return '<span class="stars' + (big ? ' stars-big' : '') + '" role="img" aria-label="' + stars + ' dari 3 bintang">' + out + '</span>';
  }

  function timeChipHtml(rem) {
    return '<span class="chip chip--time' + (rem <= 300 ? ' is-low' : '') + '" id="time-left" title="Sisa waktu bermain hari ini">⏳ ' + fmtTime(rem) + '</span>';
  }

  function updateTimeChip() {
    var c = activeChild();
    var el = document.getElementById('time-left');
    if (!c || !el) return;
    var rem = remainingSec(c.id);
    el.textContent = '⏳ ' + fmtTime(rem);
    el.classList.toggle('is-low', rem <= 300);
  }

  /* ---------- screens: onboarding ---------- */

  function renderOnboarding() {
    var opts = '';
    for (var a = 5; a <= 15; a++) opts += '<option value="' + a + '">' + a + ' tahun</option>';
    var avs = ALL_AVATARS.map(function (a) {
      var on = a === runtime.pickedAvatar;
      return '<button type="button" class="avatar-btn' + (on ? ' is-active' : '') + '" data-action="pick-avatar" data-avatar="' + a + '" aria-label="Avatar ' + esc(avatarLabel(a)) + '" aria-pressed="' + on + '">' + avatarBtnInner(a) + '</button>';
    }).join('');
    app.innerHTML =
      '<main class="screen screen--onboard">' +
        '<section class="onboard-card">' +
          '<img class="mascot" src="assets/kiko.webp" alt="Kiko si rubah kecil, teman belajar" width="144" height="144">' +
          '<h1 class="logo">Jelajah <span>Pintar</span></h1>' +
          '<p class="lead">Halo! Aku Kiko. Ayo belajar sambil bermain di 5 dunia seru!<small>Untuk usia 5–15 tahun • Gratis • Tanpa iklan</small></p>' +
          '<form class="form" id="form-onboard" novalidate>' +
            '<label for="ob-name">Namamu siapa?</label>' +
            '<input type="text" id="ob-name" name="name" maxlength="16" placeholder="Contoh: Alya" autocomplete="off" required>' +
            '<label for="ob-age">Berapa umurmu?</label>' +
            '<select id="ob-age" name="age">' + opts + '</select>' +
            '<span class="field-label">Pilih teman penjelajahmu</span>' +
            '<div class="avatar-row" role="group" aria-label="Pilih avatar">' + avs + '</div>' +
            '<p class="form-error" id="ob-error" role="alert"></p>' +
            '<button type="submit" class="btn btn--primary btn--big">Mulai Jelajah 🚀</button>' +
          '</form>' +
        '</section>' +
      '</main>';
    var input = document.getElementById('ob-name');
    if (input) input.focus({ preventScroll: true });
  }

  function submitOnboard(form) {
    var nameEl = document.getElementById('ob-name');
    var ageEl = document.getElementById('ob-age');
    var errEl = document.getElementById('ob-error');
    var name = (nameEl.value || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!name) {
      errEl.textContent = 'Tulis namamu dulu, ya.';
      nameEl.focus();
      return;
    }
    var age = Math.min(15, Math.max(5, Number(ageEl.value) || 5));
    var child = { id: newId(), name: name, age: age, avatar: runtime.pickedAvatar || AVATARS[0], createdAt: Date.now() };
    state.children.push(child);
    state.activeChildId = child.id;
    saveState();
    sfx('win');
    go('#/home');
  }

  /* ---------- screens: home ---------- */

  function dailyStatusText(rec) {
    if (!rec) return 'Belum dimainkan hari ini';
    return 'Hari ini: ' + rec.best + '/' + QUESTIONS_PER_SESSION + ' benar' + (rec.stars ? ' • ⭐ ' + rec.stars + ' bintang' : '');
  }

  function renderHome() {
    var c = activeChild();
    var band = bandOf(c);
    var nm = nextMission(c);
    var nw = JP.worldById(nm.worldId);
    setTheme(nw);
    var rem = remainingSec(c.id);
    var heroInfo = heroLevelInfo(c.id);
    var rec = dailyRec(c.id);
    var sq = band === 'A' ? null : squadState(c.id, band);
    var alb = stickerState(c.id, band);
    var gearHtml = '<span class="kiko-gear" aria-label="Aksesori Kiko">' +
      heroInfo.gear.map(function (a) { return '<span class="gear-chip is-on" title="Aksesori Kiko">' + a.e + ' ' + esc(a.name) + '</span>'; }).join('') +
      (heroInfo.nextGear ? '<span class="gear-chip is-locked">🔒 Lv ' + heroInfo.nextGear.lv + ': ' + heroInfo.nextGear.e + ' ' + esc(heroInfo.nextGear.name) + '</span>' : '') +
    '</span>';
    var cards = JP.WORLDS.map(function (w) {
      var ws = worldStars(c.id, band, w.id);
      var badge = worldDone(c.id, band, w.id);
      return '<button type="button" class="world-card" style="--wc:' + w.color + ';--wsoft:' + w.soft + ';--wdark:' + w.dark + '" data-action="open-world" data-id="' + w.id + '">' +
        '<span class="world-card__icon" aria-hidden="true">' + w.icon + '</span>' +
        '<span class="world-card__name">' + w.name + '</span>' +
        '<span class="world-card__tag">' + w.tagline + '</span>' +
        '<span class="world-card__foot"><span class="stars-mini">⭐ ' + ws + '/9</span>' + (badge ? '<span class="badge-earned" title="Lencana lengkap">🏅</span>' : '') + '</span>' +
      '</button>';
    }).join('');

    var dailyCard =
      '<button type="button" class="daily-card' + (rec ? ' is-done' : '') + '" data-action="start-daily">' +
        '<span class="daily-card__icon" aria-hidden="true">🌞</span>' +
        '<span class="daily-card__body">' +
          '<strong>Tantangan Harian</strong>' +
          '<small>8 soal campuran dari 5 dunia • ' + dailyStatusText(rec) + '</small>' +
        '</span>' +
        '<span class="daily-card__cta">' + (rec ? (rec.stars ? '⭐ ' + rec.stars + ' • Ulangi' : '🔁 Ulangi') : '▶ Main') + '</span>' +
      '</button>';

    var squadCard = '';
    if (sq) {
      var sqSub = sq.ready
        ? 'Pasukan siap! Bonus serangan +' + sq.bonus
        : sq.squad.length + '/3 kartu dipilih • ' + sq.owned.length + ' kartu terkumpul';
      squadCard =
        '<button type="button" class="squad-card' + (sq.ready ? ' is-ready' : '') + '" data-action="open-cards">' +
          '<span class="squad-card__icon" aria-hidden="true">🃏</span>' +
          '<span class="squad-card__body">' +
            '<strong>Kartu Jagoan</strong>' +
            '<small>' + sqSub + '</small>' +
          '</span>' +
          '<span class="squad-card__cta">Lihat →</span>' +
        '</button>';
    }

    var albumCard =
      '<button type="button" class="album-card" data-action="open-album">' +
        '<span class="album-card__icon" aria-hidden="true">📒</span>' +
        '<span class="album-card__body">' +
          '<strong>Album Stiker</strong>' +
          '<small>' + alb.owned + '/' + alb.total + ' stiker terkumpul' + (alb.owned ? '' : ' • yuk kumpulkan!') + '</small>' +
        '</span>' +
        '<span class="album-card__cta">Lihat →</span>' +
      '</button>';

    app.innerHTML =
      '<header class="topbar">' +
        '<div class="who">' +
          avatarHtml(c.avatar) +
          '<div><strong>' + esc(c.name) + '</strong><span class="chip chip--band">' + JP.BANDS[band].name + ' • ' + JP.BANDS[band].label + '</span></div>' +
        '</div>' +
        '<div class="top-actions">' +
          timeChipHtml(rem) +
          (state.children.length >= 2 ? '<button type="button" class="icon-btn" data-action="switch-player" title="Ganti pemain" aria-label="Ganti pemain">👥</button>' : '') +
          '<button type="button" class="icon-btn" data-action="toggle-voice" aria-pressed="' + state.settings.voice + '" title="' + (state.settings.voice ? 'Matikan suara bacaan' : 'Nyalakan suara bacaan') + '" aria-label="Suara bacaan ' + (state.settings.voice ? 'nyala' : 'mati') + '">' + (state.settings.voice ? '🔊' : '🔇') + '</button>' +
          '<button type="button" class="icon-btn" data-action="open-parent" title="Area orang tua" aria-label="Area orang tua">👨‍👩‍👧</button>' +
        '</div>' +
      '</header>' +
      '<main class="screen screen--home">' +
        '<section class="hero">' +
          '<div class="hero-copy">' +
            '<p class="eyebrow">Siap menjelajah hari ini?</p>' +
            '<h1>Halo, ' + esc(c.name) + '! 👋</h1>' +
            '<button type="button" class="btn btn--big hero-btn" data-action="start-mission">' +
              '<span class="hero-btn__icon" aria-hidden="true">▶</span>' +
              '<span><span class="hero-btn__main">Mulai Misi</span><small>' + nw.icon + ' ' + nw.short + ' • ' + MISSIONS[nm.tier].name + '</small></span>' +
            '</button>' +
            '<div class="hero-stats"><span>⭐ <b>' + totalStars(c.id, band) + '</b> bintang</span><span>🏅 <b>' + badgeCount(c.id, band) + '</b> lencana</span></div>' +
            '<div class="hero-level" id="hero-level">' +
              '<span class="hero-level__label">🦸 Lv <b>' + heroInfo.level + '</b> • ' + heroInfo.title + '</span>' +
              '<span class="xp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + heroInfo.need + '" aria-valuenow="' + heroInfo.into + '" aria-label="Kemajuan level Kiko"><span class="xp-bar__fill" style="width:' + Math.round(heroInfo.into / heroInfo.need * 100) + '%"></span></span>' +
              '<small>' + heroInfo.into + '/' + heroInfo.need + ' XP menuju level ' + (heroInfo.level + 1) + '</small>' +
              gearHtml +
            '</div>' +
          '</div>' +
          '<img class="hero-mascot" src="assets/kiko.webp" alt="Kiko si rubah kecil" width="220" height="220">' +
        '</section>' +
        '<div class="home-features' + (sq ? '' : ' home-features--two') + '">' + dailyCard + squadCard + albumCard + '</div>' +
        '<h2 class="section-title">Pilih Dunia</h2>' +
        '<div class="home-worlds world-grid">' + cards + '</div>' +
        '<p class="foot-note">Tanpa iklan • Tanpa pelacakan • Data tersimpan di perangkat ini</p>' +
      '</main>';
  }

  /* ---------- screens: world map ---------- */

  function renderWorld(worldId) {
    var c = activeChild();
    var band = bandOf(c);
    var w = JP.worldById(worldId);
    setTheme(w);
    var ws = worldStars(c.id, band, w.id);
    var badge = worldDone(c.id, band, w.id);
    var nextTier = 0;
    for (var t = 1; t <= 3; t++) {
      if (missionUnlocked(c.id, band, w.id, t) && !missionProg(c.id, band, w.id, t).done) { nextTier = t; break; }
    }
    var list = [1, 2, 3].map(function (tier) {
      var p = missionProg(c.id, band, w.id, tier);
      var locked = !missionUnlocked(c.id, band, w.id, tier);
      var m = MISSIONS[tier];
      var isNext = tier === nextTier && !locked;
      var cls = 'mission-card' + (locked ? ' is-locked' : '') + (p.done ? ' is-done' : '') + (isNext ? ' is-next' : '');
      var desc = locked ? 'Selesaikan misi ' + MISSIONS[tier - 1].name + ' dulu, ya!' : m.desc;
      var tag = p.done ? '<span class="done-tag">Selesai</span>' : (isNext ? '<span class="mission-tag mission-tag--next">Berikutnya</span>' : '');
      var btn = locked
        ? '<button type="button" class="btn btn--soft" disabled>🔒 Terkunci</button>'
        : '<button type="button" class="btn ' + (isNext ? 'btn--primary' : 'btn--secondary') + '" data-action="start-mission" data-world="' + w.id + '" data-tier="' + tier + '">' + (p.done ? '🔁 Ulangi' : '▶ Mulai') + '</button>';
      return '<article class="' + cls + '">' +
        '<div class="mission-card__top">' +
          '<div class="mission-icon" aria-hidden="true">' + (locked ? '🔒' : m.icon) + '</div>' +
          '<div class="mission-body">' +
            '<h3>' + tier + '. ' + m.name + ' ' + tag + '</h3>' +
            '<p>' + desc + '</p>' +
            '<span class="stars stars--sm" role="img" aria-label="' + (p.stars || 0) + ' dari 3 bintang">' + [1, 2, 3].map(function (i) { return '<span class="star' + (i <= (p.stars || 0) ? ' is-on' : '') + '">★</span>'; }).join('') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="mission-cta">' + btn + '</div>' +
      '</article>';
    }).join('');

    app.innerHTML =
      '<main class="screen screen--world">' +
        '<div class="world-head">' +
          '<button type="button" class="icon-btn" data-action="home" aria-label="Kembali ke beranda">←</button>' +
          '<div class="world-head__title"><h1><span aria-hidden="true">' + w.icon + '</span> ' + w.name + '</h1><p>' + w.tagline + '</p></div>' +
          '<span class="stars-total" title="Total bintang di dunia ini">⭐ ' + ws + '/9</span>' +
        '</div>' +
        (badge ? '<div class="badge-banner"><span aria-hidden="true">🏅</span><span>Keren! Lencana ' + w.short + ' sudah kamu dapatkan.</span></div>' : '') +
        '<div class="mission-list">' + list + '</div>' +
      '</main>';
  }

  /* ---------- screens: mission ---------- */

  function optionHtml(q, i) {
    return '<button type="button" class="opt' + (q.layout === 'rows' ? ' opt--rows' : '') + '" style="--i:' + i + '" data-action="answer" data-idx="' + i + '">' + q.options[i].html + '</button>';
  }

  function battleBarHtml(s, fx) {
    fx = fx || {};
    var child = childById(s.childId) || activeChild();
    var e = s.enemy;
    var ko = s.hp <= 0;
    var pct = Math.max(0, Math.min(100, Math.round((s.hp / s.maxHp) * 100)));
    var comboOn = s.combo > 0 ? (s.combo % ULT_COMBO === 0 ? ULT_COMBO : s.combo % ULT_COMBO) : 0;
    var pips = '';
    for (var i = 1; i <= ULT_COMBO; i++) pips += '<span class="combo-dot' + (i <= comboOn && !ko ? ' is-on' : '') + '"></span>';
    var squadChips = '';
    if (s.bonus > 0) {
      var sq = squadState(child.id, s.band);
      squadChips = '<span class="squad-chips" title="Bonus Kartu Jagoan">' + sq.squad.map(function (id) {
        var cd = cardById(id);
        return '<span class="squad-chip">' + (cd.hero ? heroSvg(cd.hero) : cd.e) + '</span>';
      }).join('') + '<b>+' + s.bonus + '</b></span>';
    }
    var enemyCls = 'fighter fighter--enemy' + (ko ? ' is-ko' : '') + (fx.ult ? ' is-ult' : '') + (fx.hit ? ' is-hit' : '') + (fx.wrong ? ' is-block' : '');
    var heroCls = 'fighter fighter--hero' + (fx.wrong ? ' is-block' : '') + (comboOn >= ULT_COMBO && !ko ? ' is-hot' : '');
    return '<div class="battle-bar" id="battle-bar">' +
      '<div class="' + heroCls + '">' +
        avatarHtml(child.avatar, 'avatar--sm') +
        '<div class="fighter__meta"><strong>' + esc(child.name) + '</strong>' +
          '<small class="combo-line">' + (s.combo > 0 ? '🔥 Kombo ×' + s.combo : 'Ayo serang!') + ' <span class="combo-pips" aria-hidden="true">' + pips + '</span></small>' +
        '</div>' +
        squadChips +
      '</div>' +
      '<div class="battle-vs" aria-hidden="true">⚔️</div>' +
      '<div class="' + enemyCls + '">' +
        '<div class="fighter__meta fighter__meta--enemy">' +
          '<strong>' + esc(e.n) + '</strong>' +
          '<div class="hpbar" id="enemy-hp" role="progressbar" aria-valuemin="0" aria-valuemax="' + s.maxHp + '" aria-valuenow="' + s.hp + '" aria-label="Nyawa ' + esc(e.n) + '"><span class="hpbar__fill" style="width:' + pct + '%"></span></div>' +
          '<small class="hp-text" id="enemy-hp-text">' + (ko ? 'Kalah! 🎉' : 'HP ' + s.hp + '/' + s.maxHp) + '</small>' +
        '</div>' +
        '<span class="enemy-emoji" aria-hidden="true">' + e.e + '</span>' +
        (fx.hit ? '<span class="dmg-float' + (fx.ult ? ' is-ult' : '') + '" aria-hidden="true">−' + fx.hit + (fx.ult ? ' ⚡' : '') + '</span>' : '') +
        (fx.wrong ? '<span class="dmg-float is-block" aria-hidden="true">🛡️</span>' : '') +
      '</div>' +
    '</div>';
  }

  /* ---------- seret & cocokkan ---------- */

  function seedRng(seedStr) {
    var s = JP.hashStr(seedStr) % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function shuffledIdx(n, seedStr) {
    var rng = seedRng(seedStr);
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(i);
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var t = arr[j]; arr[j] = arr[k]; arr[k] = t;
    }
    if (n > 1 && arr.every(function (v, idx) { return v === idx; })) arr.push(arr.shift());
    return arr;
  }

  function qSeed(q) {
    if (q.kind === 'game' && q.game === 'sort') return 'sort|' + q.prompt + '|' + q.tiles.map(function (t) { return t.label; }).join(',');
    if (q.kind === 'game' && q.game === 'match') return 'match|' + q.prompt + '|' + q.pairs.map(function (p) { return p.left.label + '=' + p.right.label; }).join(',');
    return q.prompt || '';
  }

  function ensureGameState(s) {
    var q = s.questions[s.idx];
    if (!q || q.kind !== 'game') { runtime.game = null; return null; }
    var g = runtime.game;
    var sig = s.idx + '|' + q.prompt;
    if (!g || g.sig !== sig || g.game !== q.game) {
      if (q.game === 'sort') {
        g = { sig: sig, game: 'sort', n: q.tiles.length, placed: q.tiles.map(function () { return null; }), picked: null, poolOrder: shuffledIdx(q.tiles.length, qSeed(q) + '|pool') };
      } else {
        g = { sig: sig, game: 'match', n: q.pairs.length, links: q.pairs.map(function () { return null; }), pickedLeft: null, rightOrder: shuffledIdx(q.pairs.length, qSeed(q) + '|right') };
      }
      runtime.game = g;
    }
    return g;
  }

  function gameHtml(q, g) {
    var hint = '<p class="game-hint">💡 ' + esc(q.hint || '') + '</p>';
    var i;
    if (q.game === 'sort') {
      var slots = '';
      for (i = 0; i < g.n; i++) {
        var tileIdx = g.placed[i];
        var tileBtn = tileIdx === null ? '' : '<button type="button" class="sort-tile is-placed" data-action="sort-tile" data-idx="' + tileIdx + '">' + q.tiles[tileIdx].html + '</button>';
        slots += '<div class="sort-slot' + (tileIdx === null ? '' : ' is-filled') + '" data-action="sort-slot" data-slot="' + i + '" aria-label="Kotak urutan ' + (i + 1) + '">' +
          (tileIdx === null ? '<span class="sort-slot__num" aria-hidden="true">' + (i + 1) + '</span>' : tileBtn) +
        '</div>';
      }
      var pool = '';
      g.poolOrder.forEach(function (idx) {
        if (g.placed.indexOf(idx) >= 0) return;
        pool += '<button type="button" class="sort-tile' + (g.picked === idx ? ' is-picked' : '') + '" data-action="sort-tile" data-idx="' + idx + '">' + q.tiles[idx].html + '</button>';
      });
      return '<div class="game game--sort" id="game-area">' + hint +
        '<div class="sort-slots" role="group" aria-label="Kotak urutan">' + slots + '</div>' +
        '<div class="sort-pool" id="sort-pool" role="group" aria-label="Kartu pilihan">' + pool + '</div>' +
      '</div>';
    }
    var left = '', right = '';
    for (i = 0; i < g.n; i++) {
      var lcls = 'match-item' + (g.links[i] !== null ? ' is-linked' : '') + (g.pickedLeft === i ? ' is-picked' : '');
      left += '<button type="button" class="' + lcls + '" data-action="match-left" data-i="' + i + '">' + q.pairs[i].left.html + '</button>';
    }
    g.rightOrder.forEach(function (p) {
      var rcls = 'match-item' + (g.links.indexOf(p) >= 0 ? ' is-linked' : '');
      right += '<button type="button" class="' + rcls + '" data-action="match-right" data-p="' + p + '">' + q.pairs[p].right.html + '</button>';
    });
    return '<div class="game game--match" id="game-area">' + hint +
      '<div class="match-board">' +
        '<div class="match-col match-col--left" role="group" aria-label="Kolom kiri">' + left + '</div>' +
        '<div class="match-col match-col--right" role="group" aria-label="Kolom kanan">' + right + '</div>' +
      '</div>' +
    '</div>';
  }

  function missionHtml() {
    var s = runtime.session;
    var q = s.questions[s.idx];
    var n = s.questions.length;
    var w = JP.worldById(s.daily ? (q.worldId || 'numbers') : s.worldId);
    var m = MISSIONS[s.tier] || { name: 'Tantangan Harian' };
    var cols = q.kind === 'game' ? 1 : (q.layout === 'rows' ? 1 : (q.cols || (q.options.length === 4 ? 2 : q.options.length)));
    var dots = s.questions.map(function (_, i) {
      var a = s.answered[i];
      var cls = a === 'ok' ? 'is-ok' : a === 'no' ? 'is-no' : (i === s.idx ? 'is-now' : '');
      return '<span class="dot ' + cls + '" data-i="' + i + '"></span>';
    }).join('');
    var answerArea = q.kind === 'game'
      ? gameHtml(q, ensureGameState(s))
      : '<div class="options' + (q.layout === 'rows' ? ' options--rows' : '') + '" style="--cols:' + cols + '" role="group" aria-label="Pilihan jawaban">' + q.options.map(function (_, i) { return optionHtml(q, i); }).join('') + '</div>';
    var storyHtml = s.idx === 0 ? '<div class="story-banner" id="story-banner"><span class="story-banner__icon" aria-hidden="true">📖</span><p>' + esc(storyFor(s)) + '</p></div>' : '';
    var titleHtml = s.daily
      ? '<div class="mission-title"><small>🌞 Tantangan Harian</small><strong>' + w.icon + ' ' + w.name + '</strong></div>'
      : '<div class="mission-title"><small>' + w.icon + ' ' + w.name + '</small><strong>Misi ' + s.tier + ': ' + m.name + '</strong></div>';
    return '<main class="screen screen--mission">' +
      '<div class="mission-top">' +
        '<button type="button" class="icon-btn" data-action="leave-mission" aria-label="Kembali">←</button>' +
        titleHtml +
        '<div class="mission-progress" aria-hidden="true">' + dots + '</div>' +
        '<span class="mission-count">' + (s.idx + 1) + '/' + n + '</span>' +
      '</div>' +
      battleBarHtml(s) +
      storyHtml +
      '<section class="prompt-card">' +
        '<div class="prompt-head">' +
          '<span class="q-badge">Soal ' + (s.idx + 1) + ' dari ' + n + '</span>' +
          '<button type="button" class="btn btn--secondary btn--speak" data-action="speak">🔊 Dengarkan</button>' +
        '</div>' +
        (q.story ? '<span class="q-type">📖 Cerita</span>' : '') +
        (q.visual ? '<div class="q-visual">' + q.visual + '</div>' : '') +
        '<p class="q-prompt' + (q.story ? ' q-prompt--story' : '') + '" id="q-prompt" tabindex="-1">' + esc(q.prompt) + '</p>' +
        answerArea +
        '<div class="feedback" id="feedback" aria-live="polite"></div>' +
      '</section>' +
    '</main>';
  }

  function renderMission() {
    var s = runtime.session;
    var q = s.questions[s.idx];
    var w = JP.worldById(s.daily ? (q.worldId || 'numbers') : s.worldId);
    setTheme(w);
    app.innerHTML = missionHtml();
    if (autoSpeakBand(s.band) && state.settings.voice) {
      var intro = s.idx === 0 ? (storyFor(s) + ' ') : '';
      speak(intro + (q.speak || q.prompt));
    }
  }

  function resolveOutcome(ok, q, correctLine) {
    var s = runtime.session;
    s.answered[s.idx] = ok ? 'ok' : 'no';
    if (ok) s.correct++;

    var wasKo = s.hp <= 0;
    var dmg = 0, ult = false, koNow = false;
    if (ok) {
      s.combo++;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      dmg = HIT_BASE + (s.bonus || 0);
      if (s.combo % ULT_COMBO === 0) { ult = true; dmg += ULT_BONUS; }
      if (!wasKo) s.hp = Math.max(0, s.hp - dmg);
      koNow = !wasKo && s.hp <= 0;
    } else {
      s.combo = 0;
    }

    var dot = app.querySelector('.dot[data-i="' + s.idx + '"]');
    if (dot) { dot.classList.remove('is-now'); dot.classList.add(ok ? 'is-ok' : 'is-no'); }
    if (dot && s.idx + 1 < s.questions.length) {
      var nd = app.querySelector('.dot[data-i="' + (s.idx + 1) + '"]');
      if (nd) nd.classList.add('is-now');
    }
    var bb = document.getElementById('battle-bar');
    if (bb) bb.outerHTML = battleBarHtml(s, { hit: (ok && !wasKo) ? dmg : 0, ult: ult && !wasKo, wrong: !ok, koNow: koNow });

    bumpStats(s.childId, ok);
    saveState();
    if (ok && koNow) sfx('win'); else sfx(ok ? 'correct' : 'wrong');

    var last = s.idx === s.questions.length - 1;
    var fb = document.getElementById('feedback');
    var tick = runtime.tick = (runtime.tick || 0) + 1;
    var title;
    if (ok) {
      var p = PRAISE_OK[(tick + s.correct) % PRAISE_OK.length];
      title = p + (koNow ? ' Musuh kalah! 🎉' : wasKo ? ' Musuh sudah kalah.' : ult ? ' Serangan Kilat! ⚡' : ' Serangan kena! ⚔️');
    } else {
      title = PRAISE_WRONG[(tick + s.idx) % PRAISE_WRONG.length] + (wasKo ? ' Musuh sudah kalah, ayo perbaiki jawabanmu.' : ' Musuh menahan seranganmu.');
    }
    if (fb) {
      var icon = ok ? (koNow ? '🏆' : (ult && !wasKo ? '⚡' : '⚔️')) : '🛡️';
      fb.innerHTML = '<div class="feedback-card' + (ok ? '' : ' is-no') + '">' +
        '<div class="feedback-kiko" aria-hidden="true">' + icon + '</div>' +
        '<div class="feedback-body">' +
          '<strong>' + title + '</strong>' +
          (ok ? '' : '<p class="fb-answer">' + correctLine + '</p>') +
          '<p>' + esc(q.explain) + '</p>' +
        '</div>' +
        '<button type="button" class="btn btn--primary btn--next" id="btn-next" data-action="next">' + (last ? 'Lihat Hasil →' : 'Lanjut →') + '</button>' +
      '</div>';
    }
    if (autoSpeakBand(s.band) && state.settings.voice) {
      setTimeout(function () {
        if (runtime.session !== s || s.answered[s.idx] !== (ok ? 'ok' : 'no')) return;
        speak(title + ' ' + (ok ? q.explain : (q.explainSpeak || q.explain)));
      }, 450);
    }
    var nextBtn = document.getElementById('btn-next');
    if (fb && fb.scrollIntoView) {
      try { fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { fb.scrollIntoView(false); }
    }
    if (nextBtn) nextBtn.focus({ preventScroll: true });
  }

  function answer(idx) {
    var s = runtime.session;
    if (!s || s.done || s.answered[s.idx] !== null) return;
    var q = s.questions[s.idx];
    if (!q || q.kind === 'game') return;
    if (idx < 0 || idx >= q.options.length) return;
    var ok = idx === q.answer;
    s.picked = idx;
    var btns = app.querySelectorAll('.opt');
    for (var i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      btns[i].classList.add('is-locked');
      if (i === q.answer) btns[i].classList.add('is-correct');
      if (i === idx && !ok) btns[i].classList.add('is-wrong');
    }
    resolveOutcome(ok, q, ok ? '' : ('Jawaban yang benar: <b>' + esc(q.options[q.answer].label) + '</b>'));
  }

  function gameCorrectLine(q) {
    if (q.game === 'sort') {
      return 'Urutan yang benar: <b>' + esc(q.tiles.map(function (t) { return t.label; }).join(' → ')) + '</b>';
    }
    return 'Pasangan yang benar: <b>' + esc(q.pairs.map(function (p) { return p.left.label + ' – ' + p.right.label; }).join(', ')) + '</b>';
  }

  function markGameDom(q, g, ok) {
    var area = document.getElementById('game-area');
    if (!area) return;
    area.classList.add('is-locked', ok ? 'is-ok' : 'is-no');
    var i;
    if (q.game === 'sort') {
      var slots = area.querySelectorAll('.sort-slot');
      for (i = 0; i < slots.length; i++) {
        slots[i].classList.remove('is-over');
        if (g.placed[i] === null) continue;
        slots[i].classList.add(g.placed[i] === i ? 'is-ok' : 'is-wrong');
      }
    } else {
      var lefts = area.querySelectorAll('.match-item[data-action="match-left"]');
      var rights = area.querySelectorAll('.match-item[data-action="match-right"]');
      for (i = 0; i < lefts.length; i++) {
        var p = g.links[i];
        lefts[i].classList.remove('is-picked');
        if (p === null) continue;
        var cls = p === i ? 'is-ok' : 'is-wrong';
        lefts[i].classList.add('is-linked', cls);
        if (rights[p]) rights[p].classList.add('is-linked', cls);
      }
    }
    var btns = area.querySelectorAll('button');
    for (i = 0; i < btns.length; i++) btns[i].disabled = true;
  }

  function resolveGame() {
    var s = runtime.session, q = s && s.questions[s.idx], g = runtime.game;
    if (!s || !q || q.kind !== 'game' || !g || s.done || s.answered[s.idx] !== null) return;
    var ok = q.game === 'sort'
      ? g.placed.every(function (v, i) { return v === i; })
      : g.links.every(function (v, i) { return v === i; });
    markGameDom(q, g, ok);
    resolveOutcome(ok, q, ok ? '' : gameCorrectLine(q));
  }

  function activeGame() {
    var s = runtime.session;
    if (!s || s.done || s.answered[s.idx] !== null) return null;
    var q = s.questions[s.idx];
    if (!q || q.kind !== 'game') return null;
    var g = ensureGameState(s);
    return g && g.game === q.game ? g : null;
  }

  function rerenderGame(q, g) {
    var area = document.getElementById('game-area');
    if (!area) return;
    area.outerHTML = gameHtml(q, g);
  }

  function sortTileClick(idx) {
    var g = activeGame();
    if (!g || g.game !== 'sort') return;
    var s = runtime.session, q = s.questions[s.idx];
    var pos = g.placed.indexOf(idx);
    if (pos >= 0) {
      g.placed[pos] = null;
      g.picked = null;
      sfx('click');
      rerenderGame(q, g);
      return;
    }
    if (g.picked === idx) g.picked = null;
    else {
      g.picked = idx;
      if (autoSpeakBand(s.band) && state.settings.voice && q.tiles[idx].speak) speak(q.tiles[idx].speak);
    }
    sfx('click');
    rerenderGame(q, g);
  }

  function sortSlotClick(slot) {
    var g = activeGame();
    if (!g || g.game !== 'sort') return;
    var s = runtime.session, q = s.questions[s.idx];
    if (slot < 0 || slot >= g.n) return;
    if (g.picked === null) {
      if (g.placed[slot] !== null) sortTileClick(g.placed[slot]);
      return;
    }
    var tile = g.picked;
    var old = g.placed.indexOf(tile);
    if (old >= 0) g.placed[old] = null;
    g.placed[slot] = tile;
    g.picked = null;
    sfx('click');
    rerenderGame(q, g);
    if (g.placed.every(function (v) { return v !== null; })) {
      setTimeout(function () {
        if (runtime.session === s && runtime.game === g) resolveGame();
      }, 180);
    }
  }

  function matchLeftClick(i) {
    var g = activeGame();
    if (!g || g.game !== 'match') return;
    var s = runtime.session, q = s.questions[s.idx];
    if (i < 0 || i >= g.n) return;
    if (g.links[i] !== null) {
      g.links[i] = null;
      g.pickedLeft = i;
    } else {
      g.pickedLeft = g.pickedLeft === i ? null : i;
    }
    if (g.pickedLeft === i && autoSpeakBand(s.band) && state.settings.voice) speak(q.pairs[i].left.speak);
    sfx('click');
    rerenderGame(q, g);
  }

  function matchRightClick(p) {
    var g = activeGame();
    if (!g || g.game !== 'match') return;
    var s = runtime.session, q = s.questions[s.idx];
    if (p < 0 || p >= g.n) return;
    if (g.pickedLeft === null) { sfx('wrong'); return; }
    for (var j = 0; j < g.n; j++) if (g.links[j] === p) g.links[j] = null;
    g.links[g.pickedLeft] = p;
    g.pickedLeft = null;
    sfx('click');
    rerenderGame(q, g);
    if (g.links.every(function (v) { return v !== null; })) {
      setTimeout(function () {
        if (runtime.session === s && runtime.game === g) resolveGame();
      }, 180);
    }
  }

  var sortDrag = null;
  function slotUnderPointer(x, y) {
    var el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest('.sort-slot') : null;
  }

  app.addEventListener('pointerdown', function (e) {
    if (e.button != null && e.button !== 0) return;
    var el = e.target.closest ? e.target.closest('.sort-pool .sort-tile') : null;
    if (!el || el.disabled) return;
    var g = activeGame();
    if (!g || g.game !== 'sort') return;
    sortDrag = { idx: Number(el.getAttribute('data-idx')), x: e.clientX, y: e.clientY, active: false, ghost: null, el: el, pointerId: e.pointerId };
  });

  document.addEventListener('pointermove', function (e) {
    if (!sortDrag || e.pointerId !== sortDrag.pointerId) return;
    if (!sortDrag.active) {
      if (Math.abs(e.clientX - sortDrag.x) + Math.abs(e.clientY - sortDrag.y) < 10) return;
      var s = runtime.session;
      if (!s) { sortDrag = null; return; }
      var q = s.questions[s.idx];
      sortDrag.active = true;
      var ghost = document.createElement('div');
      ghost.className = 'sort-tile is-ghost';
      ghost.innerHTML = q.tiles[sortDrag.idx].html;
      document.body.appendChild(ghost);
      sortDrag.ghost = ghost;
      sortDrag.el.classList.add('is-dragging');
    }
    if (e.cancelable) e.preventDefault();
    sortDrag.ghost.style.left = e.clientX + 'px';
    sortDrag.ghost.style.top = e.clientY + 'px';
    var over = slotUnderPointer(e.clientX, e.clientY);
    var all = app.querySelectorAll('.sort-slot');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-over', all[i] === over);
  }, { passive: false });

  document.addEventListener('pointerup', function (e) {
    if (!sortDrag || e.pointerId !== sortDrag.pointerId) return;
    var d = sortDrag;
    sortDrag = null;
    if (!d.active) return;
    runtime.skipSortClick = Date.now();
    if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
    if (d.el) d.el.classList.remove('is-dragging');
    var over = slotUnderPointer(e.clientX, e.clientY);
    var all = app.querySelectorAll('.sort-slot');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('is-over');
    if (over) {
      var g = activeGame();
      if (g && g.game === 'sort') {
        g.picked = d.idx;
        sortSlotClick(Number(over.getAttribute('data-slot')));
      }
    }
  });

  document.addEventListener('pointercancel', function () {
    if (!sortDrag) return;
    if (sortDrag.ghost && sortDrag.ghost.parentNode) sortDrag.ghost.parentNode.removeChild(sortDrag.ghost);
    if (sortDrag.el) sortDrag.el.classList.remove('is-dragging');
    sortDrag = null;
    var all = app.querySelectorAll('.sort-slot');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('is-over');
  });

  function nextQuestion() {
    var s = runtime.session;
    if (!s || s.done || s.answered[s.idx] === null) return;
    stopSpeech();
    if (s.idx === s.questions.length - 1) { finishSession(); return; }
    s.idx++;
    sfx('click');
    renderMission();
    try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function finishSession() {
    var s = runtime.session;
    if (!s) return;
    s.done = true;
    var correct = s.correct;
    var total = s.questions.length;
    var stars = correct === total ? 3 : correct >= 6 ? 2 : correct >= 4 ? 1 : 0;
    var ko = s.hp <= 0;
    var badgeNew = false;
    var stickerNew = null;
    if (!s.daily) {
      var hadBadge = worldDone(s.childId, s.band, s.worldId);
      var p = ensureMissionProg(s.childId, s.band, s.worldId, s.tier);
      var hadSticker = (p.stars || 0) >= 1;
      p.stars = Math.max(p.stars || 0, stars);
      p.best = Math.max(p.best || 0, correct);
      p.done = true;
      p.plays = (p.plays || 0) + 1;
      p.lastPlayed = Date.now();
      state.last[s.childId] = { worldId: s.worldId, tier: s.tier };
      badgeNew = !hadBadge && worldDone(s.childId, s.band, s.worldId);
      if (!hadSticker && p.stars >= 1) {
        var stDef = STICKERS.filter(function (x) { return x.worldId === s.worldId && x.tier === s.tier; })[0];
        if (stDef) stickerNew = { id: stDef.id, e: stDef.e, name: stDef.name };
      }
    } else {
      var prev = dailyRec(s.childId);
      var rec = prev || { date: s.dateKey, best: 0, stars: 0, plays: 0 };
      rec.date = s.dateKey;
      rec.plays = (rec.plays || 0) + 1;
      rec.best = Math.max(rec.best || 0, correct);
      rec.stars = Math.max(rec.stars || 0, stars);
      state.daily[s.childId] = rec;
    }
    var heroBefore = heroLevelInfo(s.childId);
    var xpGain = correct * 10 + (stars === 3 ? 20 : 0) + (ko ? 15 : 0) + (s.maxCombo >= ULT_COMBO ? 5 : 0);
    heroProg(s.childId).xp += xpGain;
    var heroAfter = heroLevelInfo(s.childId);
    saveState();
    runtime.result = {
      childId: s.childId, worldId: s.worldId, tier: s.tier, band: s.band, daily: !!s.daily, dateKey: s.dateKey || null,
      correct: correct, total: total, stars: stars, badgeNew: badgeNew, stickerNew: stickerNew,
      ko: ko, hpLeft: s.hp, maxCombo: s.maxCombo, enemy: s.enemy,
      xpGain: xpGain, levelBefore: heroBefore.level, levelAfter: heroAfter.level, levelTitle: heroAfter.title
    };
    runtime.session = null;
    go('#/hasil');
  }

  /* ---------- screens: result ---------- */

  function renderResult() {
    var r = runtime.result;
    var w = JP.worldById(r.worldId);
    if (r.daily) setTheme({ color: '#F2B01E', soft: '#FFF1CC', dark: '#8A5A00' });
    else setTheme(w);
    var titles = { 3: 'Sempurna! 🎉', 2: 'Hebat sekali! 🌟', 1: 'Bagus! 👍', 0: 'Tetap semangat! 💪' };
    var msgs = {
      3: 'Kamu menjawab semua soal dengan benar. Luar biasa!',
      2: 'Bagus sekali! Sedikit lagi kamu bisa dapat 3 bintang.',
      1: 'Kerja bagus! Ayo ulangi misi ini untuk bintang lebih banyak.',
      0: 'Tidak apa-apa, setiap latihan membuatmu makin pintar. Ayo coba lagi!'
    };
    var stars = r.stars;
    var challenge = r.daily
      ? CHALLENGES[JP.WORLDS[new Date().getDate() % JP.WORLDS.length].id]
      : (CHALLENGES[w.id] || CHALLENGES.numbers);
    var eyebrow = r.daily
      ? '🌞 Tantangan Harian • ' + (r.dateKey || todayKey())
      : w.icon + ' ' + w.name + ' • Misi ' + r.tier + ': ' + MISSIONS[r.tier].name;
    var battleHtml = r.ko
      ? '<div class="battle-result is-win"><span class="battle-result__icon" aria-hidden="true">🏆</span><span><strong>Musuh dikalahkan!</strong><small>' + esc(r.enemy.n) + ' berhasil kamu kalahkan dengan kombo terbaik ×' + r.maxCombo + '.</small></span></div>'
      : '<div class="battle-result"><span class="battle-result__icon" aria-hidden="true">💪</span><span><strong>Musuh belum kalah</strong><small>' + esc(r.enemy.n) + ' masih punya HP ' + r.hpLeft + '. Jawab lebih banyak dengan benar untuk mengalahkannya!</small></span></div>';
    var xpHtml = '<div class="xp-result" id="xp-result">' +
      '<span class="xp-result__gain">✨ +' + r.xpGain + ' XP</span>' +
      '<span class="xp-result__level">🦸 Kiko Level <b>' + r.levelAfter + '</b> • ' + esc(r.levelTitle) + '</span>' +
    '</div>';
    var gearNew = r.levelAfter > r.levelBefore ? ACCESSORIES.filter(function (a) { return a.lv > r.levelBefore && a.lv <= r.levelAfter; }) : [];
    var levelUpHtml = r.levelAfter > r.levelBefore
      ? '<div class="levelup-banner"><span aria-hidden="true">🌟</span><span>Level naik! Kiko sekarang Level ' + r.levelAfter + ': ' + esc(r.levelTitle) + '<small>Kiko makin kuat menemani petualanganmu.' + (gearNew.length ? ' Aksesori baru: ' + gearNew.map(function (a) { return a.e + ' ' + esc(a.name); }).join(', ') + '!' : '') + '</small></span></div>'
      : '';
    var stickerHtml = r.stickerNew
      ? '<div class="sticker-banner"><span aria-hidden="true">📒</span><span>Stiker baru masuk Album: <b>' + r.stickerNew.e + ' ' + esc(r.stickerNew.name) + '</b><small>Buka 📒 Album Stiker di beranda untuk melihat koleksimu.</small></span></div>'
      : '';
    var contLabel = r.daily ? 'Kembali ke Beranda →' : 'Lanjut ke Peta Dunia →';
    app.innerHTML =
      '<main class="screen screen--result">' +
        '<section class="result-card">' +
          '<p class="eyebrow">' + eyebrow + '</p>' +
          '<div class="stars-big" role="img" aria-label="' + stars + ' dari 3 bintang">' + [1, 2, 3].map(function (i) { return '<span class="star' + (i <= stars ? ' is-on' : '') + '">★</span>'; }).join('') + '</div>' +
          '<h1>' + titles[stars] + '</h1>' +
          '<p class="result-score"><b>' + r.correct + '</b> dari ' + r.total + ' soal benar</p>' +
          '<p class="muted">' + msgs[stars] + '</p>' +
          battleHtml +
          xpHtml +
          (r.badgeNew ? '<div class="badge-banner"><span aria-hidden="true">🏅</span><span>Lencana baru: ' + w.short + '!<small>Kamu menyelesaikan semua misi di ' + w.name + '.</small></span></div>' : '') +
          stickerHtml +
          levelUpHtml +
          '<div class="challenge-card"><strong>🌍 Tantangan di Dunia Nyata</strong><p>' + challenge + '</p><small>Tunjukkan ke Ayah atau Ibu setelah selesai, ya!</small></div>' +
          '<div class="result-actions">' +
            '<button type="button" class="btn btn--secondary" data-action="replay">🔁 Main Lagi</button>' +
            '<button type="button" class="btn btn--primary" data-action="result-continue">' + contLabel + '</button>' +
          '</div>' +
        '</section>' +
      '</main>';

    if (stars >= 2) { launchConfetti(stars === 3 ? 34 : 22); sfx('win'); }
    else if (stars === 1) sfx('correct');
    if (autoSpeakBand(r.band) && state.settings.voice) {
      speak('Kamu benar ' + r.correct + ' dari ' + r.total + ' soal. ' + (stars === 3 ? 'Sempurna!' : stars === 2 ? 'Hebat sekali!' : 'Tetap semangat!') + (r.ko ? ' Musuhnya kalah!' : ''));
    }
  }

  /* ---------- screens: pilih pemain ---------- */

  function renderPlayers() {
    var cards = state.children.map(function (ch) {
      var b = bandOf(ch);
      var active = ch.id === state.activeChildId;
      var rem = remainingSec(ch.id);
      return '<button type="button" class="player-card' + (active ? ' is-active' : '') + (rem <= 0 ? ' is-off' : '') + '" data-action="pick-player" data-id="' + esc(ch.id) + '">' +
        avatarHtml(ch.avatar, 'avatar--lg') +
        '<strong class="player-card__name">' + esc(ch.name) + '</strong>' +
        '<span class="player-card__meta">' + ch.age + ' th • ' + JP.BANDS[b].name + '</span>' +
        '<span class="player-card__stats">⭐ ' + totalStars(ch.id, b) + ' • 🏅 ' + badgeCount(ch.id, b) + '</span>' +
        '<span class="player-card__time' + (rem <= 300 ? ' is-low' : '') + '">⏳ ' + (rem <= 0 ? 'waktu habis' : 'sisa ' + fmtTime(rem)) + '</span>' +
      '</button>';
    }).join('');
    app.innerHTML =
      '<main class="screen screen--players">' +
        '<div class="players-head">' +
          '<img class="players-logo" src="assets/kiko.webp" alt="" width="72" height="72">' +
          '<div><p class="eyebrow">Jelajah Pintar</p><h1>Siapa yang mau bermain?</h1></div>' +
        '</div>' +
        '<div class="player-grid">' + cards + '</div>' +
        '<p class="hint" style="text-align:center">Tekan gambarmu untuk mulai. Progres dan waktu bermain tiap anak disimpan terpisah.</p>' +
        '<div class="players-foot"><button type="button" class="btn btn--soft btn--sm" data-action="open-parent">👨‍👩‍👧 Area orang tua</button></div>' +
      '</main>';
  }

  /* ---------- screens: kartu jagoan ---------- */

  function renderCards() {
    var c = activeChild();
    var band = bandOf(c);
    setTheme({ color: '#8A63E8', soft: '#EEE7FF', dark: '#5B3AB5' });
    var st = squadState(c.id, band);
    var cards = CARDS.map(function (card) {
      var owned = st.stars >= card.req;
      var idx = st.squad.indexOf(card.id);
      var picked = idx >= 0;
      return '<button type="button" class="hero-card' + (owned ? '' : ' is-locked') + (picked ? ' is-picked' : '') + '" data-action="toggle-card" data-id="' + card.id + '"' + (owned ? '' : ' disabled') + ' aria-pressed="' + picked + '" aria-label="' + esc(card.name) + (owned ? (picked ? ', dipilih' : ', tersedia') : ', terkunci, butuh ' + card.req + ' bintang') + '">' +
        (picked ? '<span class="hero-card__num" aria-hidden="true">' + (idx + 1) + '</span>' : '') +
        '<span class="hero-card__art">' + cardArt(card) + '</span>' +
        '<strong class="hero-card__name">' + esc(card.name) + '</strong>' +
        '<span class="hero-card__role">' + esc(card.role) + '</span>' +
        '<span class="hero-card__tags">' + card.tags.map(function (t) { return '<span class="tag">' + TAG_NAMES[t] + '</span>'; }).join('') + '</span>' +
        (owned ? '' : '<span class="hero-card__lock">🔒 Butuh ⭐ ' + card.req + '</span>') +
      '</button>';
    }).join('');
    var synHtml = st.synergies.length
      ? st.synergies.map(function (s) { return '<span class="syn-chip is-on">' + TAG_NAMES[s.tag] + ' ×' + s.count + ' (+' + s.bonus + ')</span>'; }).join('')
      : '<span class="syn-chip">Belum ada sinergi</span>';
    var status = st.ready
      ? 'Pasukan siap! Bonus serangan +' + st.bonus + ' berlaku di setiap misi dan Tantangan Harian.'
      : 'Pilih ' + (SQUAD_SIZE - st.squad.length) + ' kartu lagi (total ' + SQUAD_SIZE + ' kartu).';
    app.innerHTML =
      '<main class="screen screen--cards">' +
        '<div class="cards-head">' +
          '<button type="button" class="icon-btn" data-action="home" aria-label="Kembali ke beranda">←</button>' +
          '<div class="world-head__title"><p class="eyebrow">Kartu Jagoan</p><h1>Susun Pasukanmu 🃏</h1></div>' +
          '<span class="stars-total" title="Total bintangmu">⭐ ' + st.stars + '</span>' +
        '</div>' +
        '<p class="cards-lead">Kumpulkan kartu dari bintang yang kamu raih. Pilih <b>' + SQUAD_SIZE + ' kartu</b>; kartu dengan label yang sama membentuk <b>sinergi</b> yang menambah kekuatan seranganmu saat bertarung melawan musuh.</p>' +
        '<section class="squad-panel' + (st.ready ? ' is-ready' : '') + '">' +
          '<div class="squad-panel__head"><strong>Pasukan: ' + st.squad.length + '/' + SQUAD_SIZE + '</strong><span class="squad-bonus' + (st.ready ? ' is-on' : '') + '">⚔️ Bonus serangan +' + (st.ready ? st.bonus : 0) + '</span></div>' +
          '<div class="syn-row">' + synHtml + '</div>' +
          '<p class="hint">' + status + '</p>' +
        '</section>' +
        '<div class="card-grid">' + cards + '</div>' +
      '</main>';
  }

  /* ---------- screens: album stiker ---------- */

  function renderStickers() {
    var c = activeChild();
    var band = bandOf(c);
    setTheme({ color: '#2FA96B', soft: '#E3F7EA', dark: '#176142' });
    var alb = stickerState(c.id, band);
    var cells = alb.list.map(function (st) {
      var w = JP.worldById(st.worldId);
      var m = MISSIONS[st.tier];
      return '<button type="button" class="sticker' + (st.owned ? '' : ' is-locked') + '" style="--wc:' + w.color + ';--wsoft:' + w.soft + ';--wdark:' + w.dark + '" data-action="tap-sticker" data-id="' + st.id + '" aria-label="' + esc(st.owned ? st.name + ', sudah dikumpulkan' : 'Stiker terkunci: ' + w.name + ' misi ' + st.tier) + '">' +
        '<span class="sticker__art" aria-hidden="true">' + (st.owned ? st.e : '❔') + '</span>' +
        '<strong class="sticker__name">' + esc(st.owned ? st.name : w.short + ' • Misi ' + st.tier) + '</strong>' +
        '<small class="sticker__from">' + (st.owned ? w.icon + ' ' + m.name : '🔒 ' + m.name) + '</small>' +
      '</button>';
    }).join('');
    app.innerHTML =
      '<main class="screen screen--album">' +
        '<div class="cards-head">' +
          '<button type="button" class="icon-btn" data-action="home" aria-label="Kembali ke beranda">←</button>' +
          '<div class="world-head__title"><p class="eyebrow">Album Stiker</p><h1>Koleksi Stiker Kiko 📒</h1></div>' +
          '<span class="stars-total" title="Stiker terkumpul">📒 ' + alb.owned + '/' + alb.total + '</span>' +
        '</div>' +
        '<p class="cards-lead">Selesaikan tiap misi dengan minimal <b>⭐ 1 bintang</b> untuk menempel stiker baru di albummu. Ketuk stiker yang sudah terbuka untuk mendengar namanya!</p>' +
        '<div class="sticker-grid">' + cells + '</div>' +
      '</main>';
  }

  /* ---------- screens: break ---------- */

  function renderBreak() {
    var idea = BREAK_IDEAS[new Date().getDate() % BREAK_IDEAS.length];
    app.innerHTML =
      '<main class="screen screen--break">' +
        '<section class="break-card">' +
          '<img src="assets/kiko.webp" alt="" width="150" height="150">' +
          '<h1>Waktunya istirahat! 🌙</h1>' +
          '<p>Kamu sudah belajar banyak hari ini. Mata dan otak perlu istirahat supaya besok makin semangat.</p>' +
          '<p class="break-note">Ayo lakukan ini sekarang: ' + idea + '</p>' +
          '<p class="muted">Main lagi besok, atau minta Ayah/Ibu membuka area orang tua untuk menambah waktu hari ini.</p>' +
          '<button type="button" class="btn btn--secondary" data-action="open-parent">🔒 Untuk orang tua</button>' +
        '</section>' +
      '</main>';
  }

  /* ---------- screens: parent gate ---------- */

  function buildGate() {
    var a = 6 + Math.floor(Math.random() * 4);
    var b = 4 + Math.floor(Math.random() * 6);
    runtime.gate = { a: a, b: b, answer: a * b };
  }

  function renderGate() {
    var g = runtime.gate;
    app.innerHTML =
      '<main class="screen screen--gate">' +
        '<section class="gate-card">' +
          '<div class="gate-emoji" aria-hidden="true">🔒</div>' +
          '<h1>Khusus Orang Tua</h1>' +
          '<p>Untuk membuka pengaturan dan laporan, jawab dulu soal perkalian ini:</p>' +
          '<div class="gate-math">' + g.a + ' × ' + g.b + ' = ?</div>' +
          '<form class="gate-form" id="form-gate" autocomplete="off" novalidate>' +
            '<input type="text" inputmode="numeric" name="answer" id="gate-answer" aria-label="Jawaban perkalian" placeholder="?" maxlength="4" required>' +
            '<button type="submit" class="btn btn--primary">Buka</button>' +
            '<button type="button" class="btn btn--soft" data-action="gate-cancel">Batal</button>' +
          '</form>' +
          '<p class="form-error" id="gate-error" role="alert"></p>' +
        '</section>' +
      '</main>';
    var input = document.getElementById('gate-answer');
    if (input) input.focus({ preventScroll: true });
  }

  function submitGate(form) {
    var g = runtime.gate;
    var input = document.getElementById('gate-answer');
    var err = document.getElementById('gate-error');
    var val = Number((input.value || '').trim());
    if (val === g.answer) {
      runtime.parentUnlocked = true;
      runtime.gate = null;
      runtime.confirmDelete = null;
      runtime.confirmReset = false;
      sfx('click');
      go('#/orangtua');
    } else {
      err.textContent = 'Belum tepat. Coba lagi, ya.';
      form.classList.remove('shake');
      void form.offsetWidth;
      form.classList.add('shake');
      buildGate();
      var mathEl = form.parentNode.querySelector('.gate-math');
      if (mathEl) mathEl.textContent = runtime.gate.a + ' × ' + runtime.gate.b + ' = ?';
      input.value = '';
      input.focus();
    }
  }

  /* ---------- screens: parent dashboard ---------- */

  function renderParent() {
    var c = activeChild();
    var band = bandOf(c);
    var used = playToday(c.id);
    var rem = remainingSec(c.id);
    var bonus = bonusToday();
    var limMin = state.settings.limitMin;

    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var key = dateKey(d);
      var sec = (state.play[c.id] && state.play[c.id][key]) || 0;
      var st = getStats(c.id, key);
      days.push({ label: DAY_LABELS[d.getDay()], min: Math.floor(sec / 60), today: i === 0, answered: st.answered, correct: st.correct });
    }
    var maxMin = Math.max(10, Math.ceil(limitSeconds() / 60) + 5);
    days.forEach(function (x) { if (x.min > maxMin) maxMin = x.min; });
    var chart = days.map(function (x) {
      var h = Math.max(4, Math.round((x.min / maxMin) * 100));
      return '<div class="chart-col' + (x.today ? ' is-today' : '') + '" title="' + x.label + ': ' + x.min + ' menit, ' + x.answered + ' soal, ' + x.correct + ' benar">' +
        '<span class="chart-val">' + (x.min > 0 ? x.min : '') + '</span>' +
        '<div class="chart-bar" style="height:' + h + 'px"></div>' +
        '<span class="chart-day">' + x.label + '</span>' +
      '</div>';
    }).join('');
    var weekTotal = days.reduce(function (a, x) { return a + x.min; }, 0);
    var weekAnswered = days.reduce(function (a, x) { return a + x.answered; }, 0);
    var weekCorrect = days.reduce(function (a, x) { return a + x.correct; }, 0);

    var summaries = state.children.map(function (ch) {
      var chBand = bandOf(ch);
      var chUsed = Math.floor(playToday(ch.id) / 60);
      var chLim = Math.round(limitSeconds() / 60);
      var st = getStats(ch.id);
      var active = ch.id === c.id;
      var chHero = heroLevelInfo(ch.id);
      return '<div class="summary-card' + (active ? ' is-active' : '') + '">' +
        avatarHtml(ch.avatar) +
        '<div class="summary-card__main">' +
          '<strong>' + esc(ch.name) + (active ? '<span class="pill">Aktif</span>' : '') + '</strong>' +
          '<small>Hari ini: ' + chUsed + ' dari ' + chLim + ' menit' + (bonus ? ' (termasuk bonus)' : '') + '</small>' +
          '<small>' + (st.answered ? st.answered + ' soal dikerjakan • ' + st.correct + ' benar' : 'Belum bermain hari ini') + '</small>' +
          '<small>⭐ ' + totalStars(ch.id, chBand) + ' bintang • 🏅 ' + badgeCount(ch.id, chBand) + ' lencana • 🦸 Lv ' + chHero.level + '</small>' +
        '</div>' +
      '</div>';
    }).join('');

    var childRows = state.children.map(function (ch) {
      var chBand = bandOf(ch);
      var active = ch.id === c.id;
      var confirming = runtime.confirmDelete === ch.id;
      var canDelete = state.children.length > 1;
      return '<div class="child-row">' +
        avatarHtml(ch.avatar) +
        '<div class="child-row__info"><strong>' + esc(ch.name) + (active ? '<span class="pill">Aktif</span>' : '') + '</strong><small>' + ch.age + ' tahun • ' + JP.BANDS[chBand].name + ' (' + JP.BANDS[chBand].label + ') • ⭐ ' + totalStars(ch.id, chBand) + ' • 🦸 Lv ' + heroLevelInfo(ch.id).level + '</small></div>' +
        '<div class="row-actions">' +
          (active ? '' : '<button type="button" class="btn btn--soft btn--sm" data-action="activate-child" data-id="' + ch.id + '">Jadikan aktif</button>') +
          (canDelete && !confirming ? '<button type="button" class="btn btn--danger btn--sm" data-action="delete-child" data-id="' + ch.id + '">Hapus</button>' : '') +
        '</div>' +
        (confirming ? '<div class="confirm-box"><span>Hapus profil ' + esc(ch.name) + ' beserta seluruh progresnya?</span><div class="row-actions"><button type="button" class="btn btn--danger btn--sm" data-action="delete-confirm" data-id="' + ch.id + '">Ya, hapus</button><button type="button" class="btn btn--soft btn--sm" data-action="delete-cancel">Batal</button></div></div>' : '') +
      '</div>';
    }).join('');

    var addAvatar = runtime.addAvatar || AVATARS[0];
    var addAvs = ALL_AVATARS.map(function (a) {
      var on = a === addAvatar;
      return '<button type="button" class="avatar-btn' + (on ? ' is-active' : '') + '" data-action="add-avatar" data-avatar="' + a + '" aria-label="Avatar ' + esc(avatarLabel(a)) + '" aria-pressed="' + on + '">' + avatarBtnInner(a) + '</button>';
    }).join('');
    var addAges = '';
    for (var a2 = 5; a2 <= 15; a2++) addAges += '<option value="' + a2 + '">' + a2 + ' tahun</option>';
    var limitOpts = LIMIT_OPTIONS.map(function (m) {
      return '<option value="' + m + '"' + (m === limMin ? ' selected' : '') + '>' + m + ' menit</option>';
    }).join('');

    app.innerHTML =
      '<main class="screen screen--parent">' +
        '<div class="parent-head">' +
          '<button type="button" class="icon-btn" data-action="close-parent" aria-label="Kembali ke beranda anak">←</button>' +
          '<h1>👨‍👩‍👧 Area Orang Tua</h1>' +
          '<button type="button" class="btn btn--secondary btn--sm" data-action="close-parent">Tutup</button>' +
        '</div>' +
        '<div class="parent-grid">' +
          '<section class="panel panel--wide">' +
            '<h2>📊 Ringkasan Hari Ini</h2>' +
            '<div class="summary-grid">' + summaries + '</div>' +
          '</section>' +
          '<section class="panel">' +
            '<h2>📈 Aktivitas 7 Hari — ' + esc(c.name) + '</h2>' +
            '<div class="chart" role="img" aria-label="Grafik menit bermain ' + esc(c.name) + ' selama 7 hari terakhir">' + chart + '</div>' +
            '<p class="hint">Total 7 hari: ' + weekTotal + ' menit • ' + weekAnswered + ' soal dikerjakan • ' + weekCorrect + ' benar. Batas hari ini: ' + Math.round(limitSeconds() / 60) + ' menit (sisa ' + fmtTime(rem) + ').</p>' +
          '</section>' +
          '<section class="panel">' +
            '<h2>⏱️ Waktu & Suara</h2>' +
            '<div class="setting-row"><label class="lbl" for="limit-select">Batas bermain harian</label><select id="limit-select" data-action="change-limit">' + limitOpts + '</select></div>' +
            '<div class="setting-row"><span class="lbl">Bonus hari ini: +' + bonus + ' menit</span><button type="button" class="btn btn--soft btn--sm" data-action="add-bonus">+10 menit</button></div>' +
            '<div class="setting-row"><span class="lbl">Suara bacaan soal (usia 5–8)</span><button type="button" class="btn btn--soft btn--sm" data-action="toggle-voice">' + (state.settings.voice ? '🔊 Nyala' : '🔇 Mati') + '</button></div>' +
            '<div class="setting-row"><span class="lbl">Efek suara</span><button type="button" class="btn btn--soft btn--sm" data-action="toggle-sound">' + (state.settings.sound ? '🔔 Nyala' : '🔕 Mati') + '</button></div>' +
            '<p class="hint">Batas waktu dihitung terpisah untuk tiap anak di perangkat ini. Saat waktu habis, muncul layar istirahat yang tenang beserta ide kegiatan offline. Bonus hari ini berlaku untuk semua profil dan kembali nol besok.</p>' +
          '</section>' +
          '<section class="panel">' +
            '<h2>👧👦 Anak & Profil</h2>' +
            childRows +
            '<form class="parent-form" id="form-add-child" novalidate>' +
              '<input type="text" id="add-name" name="name" maxlength="16" placeholder="Nama anak" autocomplete="off" aria-label="Nama anak baru" required>' +
              '<select id="add-age" name="age" aria-label="Umur anak baru">' + addAges + '</select>' +
              '<div class="avatar-row" role="group" aria-label="Pilih avatar anak baru">' + addAvs + '</div>' +
              '<button type="submit" class="btn btn--primary btn--sm">+ Tambah anak</button>' +
            '</form>' +
            '<p class="form-error" id="add-error" role="alert"></p>' +
            '<p class="hint">Profil yang aktif menentukan soal dan peta dunia yang ditampilkan. Usia menentukan tingkat kesulitan: 5–6, 7–8, 9–11, dan 12–15 tahun. Kartu Jagoan tersedia mulai usia 7 tahun.</p>' +
          '</section>' +
          '<section class="panel">' +
            '<h2>ℹ️ Tentang Aplikasi Ini</h2>' +
            '<p class="hint" style="margin-top:0">Jelajah Pintar tidak punya iklan, tidak melacak anak, dan tetap bisa dimainkan tanpa internet setelah terpasang di perangkat. Semua progres tersimpan di penyimpanan browser perangkat ini. Menghapus data browser juga menghapus progres.</p>' +
            (runtime.confirmReset
              ? '<div class="confirm-box"><span>Yakin ingin menghapus semua profil, progres, dan pengaturan?</span><div class="row-actions"><button type="button" class="btn btn--danger btn--sm" data-action="reset-confirm">Ya, hapus semua</button><button type="button" class="btn btn--soft btn--sm" data-action="reset-cancel">Batal</button></div></div>'
              : '<div class="setting-row" style="margin-top:.5rem"><span class="lbl">Mulai dari awal di perangkat ini</span><button type="button" class="btn btn--danger btn--sm" data-action="reset-all">Hapus semua data</button></div>') +
          '</section>' +
        '</div>' +
      '</main>';
  }

  function submitAddChild(form) {
    var nameEl = document.getElementById('add-name');
    var ageEl = document.getElementById('add-age');
    var errEl = document.getElementById('add-error');
    var name = (nameEl.value || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!name) {
      errEl.textContent = 'Tulis nama anak dulu, ya.';
      nameEl.focus();
      return;
    }
    var age = Math.min(15, Math.max(5, Number(ageEl.value) || 5));
    var child = { id: newId(), name: name, age: age, avatar: runtime.addAvatar || AVATARS[0], createdAt: Date.now() };
    state.children.push(child);
    state.activeChildId = child.id;
    runtime.addAvatar = null;
    runtime.confirmDelete = null;
    errEl.textContent = '';
    saveState();
    sfx('correct');
    handleRoute();
  }

  /* ---------- error screen ---------- */

  function renderError(worldId) {
    app.innerHTML =
      '<main class="screen screen--result">' +
        '<section class="result-card">' +
          '<div class="gate-emoji" aria-hidden="true">🙈</div>' +
          '<h1>Ups, ada kendala kecil</h1>' +
          '<p class="muted" style="margin:.4rem 0 1rem">Soal belum berhasil disiapkan. Coba muat ulang atau kembali ke peta dunia, ya.</p>' +
          '<div class="result-actions">' +
            '<button type="button" class="btn btn--secondary" data-action="retry-mission" data-world="' + (worldId || '') + '">Coba Lagi</button>' +
            '<button type="button" class="btn btn--primary" data-action="home">Kembali ke Beranda</button>' +
          '</div>' +
        '</section>' +
      '</main>';
  }

  /* ---------- router ---------- */

  function newBattleFields(enemy, child, band) {
    var bonus = squadBonusFor(child, band);
    return { enemy: enemy, hp: ENEMY_HP, maxHp: ENEMY_HP, combo: 0, maxCombo: 0, bonus: bonus };
  }

  function handleRoute() {
    var r = currentRoute();
    var parts = r.split('/');
    var base = parts[0] || '';
    if (runtime.lastRoute !== r) stopSpeech();
    if (runtime.lastRoute === 'orangtua' && base !== 'orangtua') {
      runtime.parentUnlocked = false;
      runtime.gate = null;
    }
    if (runtime.lastRoute === 'gerbang' && base !== 'gerbang' && base !== 'orangtua') {
      runtime.gate = null;
    }
    runtime.lastRoute = r;
    if (base !== 'misi' && base !== 'harian') { runtime.session = null; runtime.game = null; }
    if (base !== 'hasil') runtime.result = null;

    if (runtime.freshLoad) {
      runtime.freshLoad = false;
      if (state.children.length >= 2 && (base === '' || base === 'onboarding' || base === 'home')) {
        replaceRoute('#/pemain');
        return;
      }
    }

    var child = activeChild();
    if (!child) {
      if (base !== 'onboarding') { replaceRoute('#/onboarding'); return; }
      renderOnboarding();
      return;
    }
    if (base === '' || base === 'onboarding') {
      replaceRoute(remainingSec(child.id) <= 0 ? '#/istirahat' : '#/home');
      return;
    }
    if (base === 'pemain') {
      if (state.children.length < 2) { replaceRoute(remainingSec(child.id) <= 0 ? '#/istirahat' : '#/home'); return; }
      renderPlayers();
      return;
    }
    if (base === 'home') {
      if (remainingSec(child.id) <= 0) { replaceRoute('#/istirahat'); return; }
      renderHome();
      return;
    }
    if (base === 'dunia') {
      var w = JP.worldById(parts[1]);
      if (!w) { replaceRoute('#/home'); return; }
      if (remainingSec(child.id) <= 0) { replaceRoute('#/istirahat'); return; }
      renderWorld(w.id);
      return;
    }
    if (base === 'kartu') {
      if (bandOf(child) === 'A') { replaceRoute('#/home'); return; }
      if (remainingSec(child.id) <= 0) { replaceRoute('#/istirahat'); return; }
      renderCards();
      return;
    }
    if (base === 'stiker') {
      if (remainingSec(child.id) <= 0) { replaceRoute('#/istirahat'); return; }
      renderStickers();
      return;
    }
    if (base === 'misi') {
      var mw = JP.worldById(parts[1]);
      var tier = Number(parts[2]);
      if (!mw || !MISSIONS[tier]) { replaceRoute('#/home'); return; }
      if (remainingSec(child.id) <= 0) { replaceRoute('#/istirahat'); return; }
      var band = bandOf(child);
      if (!missionUnlocked(child.id, band, mw.id, tier)) { replaceRoute('#/dunia/' + mw.id); return; }
      var key = child.id + '|' + band + '|' + mw.id + '|' + tier;
      if (!runtime.session || runtime.session.key !== key || runtime.session.done) {
        var questions;
        try {
          questions = JP.generateSession(mw.id, band, tier, QUESTIONS_PER_SESSION);
        } catch (err) {
          runtime.failed = { worldId: mw.id, tier: tier };
          renderError(mw.id);
          return;
        }
        runtime.failed = null;
        runtime.session = {
          key: key, daily: false, childId: child.id, band: band, worldId: mw.id, tier: tier,
          questions: questions, idx: 0, correct: 0,
          answered: questions.map(function () { return null; }),
          picked: null, done: false
        };
        var bf = newBattleFields(enemyFor(mw.id, tier), child, band);
        Object.keys(bf).forEach(function (k) { runtime.session[k] = bf[k]; });
      }
      renderMission();
      return;
    }
    if (base === 'harian') {
      if (remainingSec(child.id) <= 0) { replaceRoute('#/istirahat'); return; }
      var bandD = bandOf(child);
      var dk = todayKey();
      var keyD = child.id + '|' + bandD + '|harian|' + dk;
      if (!runtime.session || runtime.session.key !== keyD || runtime.session.done) {
        var dailyQs;
        try {
          dailyQs = JP.generateDaily(bandD, dk, QUESTIONS_PER_SESSION);
        } catch (err2) {
          runtime.failed = { daily: true };
          renderError();
          return;
        }
        runtime.failed = null;
        runtime.session = {
          key: keyD, daily: true, dateKey: dk, childId: child.id, band: bandD, worldId: null, tier: 0,
          questions: dailyQs, idx: 0, correct: 0,
          answered: dailyQs.map(function () { return null; }),
          picked: null, done: false
        };
        var bf2 = newBattleFields(dailyEnemy(dk), child, bandD);
        Object.keys(bf2).forEach(function (k) { runtime.session[k] = bf2[k]; });
      }
      renderMission();
      return;
    }
    if (base === 'hasil') {
      if (!runtime.result) { replaceRoute('#/home'); return; }
      renderResult();
      return;
    }
    if (base === 'istirahat') { renderBreak(); return; }
    if (base === 'gerbang') {
      if (!runtime.gate) buildGate();
      renderGate();
      return;
    }
    if (base === 'orangtua') {
      if (!runtime.parentUnlocked) { replaceRoute('#/gerbang'); return; }
      renderParent();
      return;
    }
    replaceRoute('#/home');
  }

  /* ---------- events ---------- */

  function startMission(worldId, tier) {
    var c = activeChild();
    if (!c) return;
    if (remainingSec(c.id) <= 0) { go('#/istirahat'); return; }
    if (!worldId || !tier) {
      var nm = nextMission(c);
      worldId = nm.worldId; tier = nm.tier;
    }
    var band = bandOf(c);
    if (!missionUnlocked(c.id, band, worldId, tier)) return;
    sfx('click');
    go('#/misi/' + worldId + '/' + tier);
  }

  function startDaily() {
    var c = activeChild();
    if (!c) return;
    if (remainingSec(c.id) <= 0) { go('#/istirahat'); return; }
    sfx('click');
    go('#/harian');
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el || el.disabled) return;
    var action = el.getAttribute('data-action');
    var c = activeChild();
    switch (action) {
      case 'pick-avatar': {
        runtime.pickedAvatar = el.getAttribute('data-avatar');
        var all = app.querySelectorAll('.avatar-btn[data-action="pick-avatar"]');
        for (var i = 0; i < all.length; i++) {
          var on = all[i].getAttribute('data-avatar') === runtime.pickedAvatar;
          all[i].classList.toggle('is-active', on);
          all[i].setAttribute('aria-pressed', String(on));
        }
        break;
      }
      case 'add-avatar': {
        runtime.addAvatar = el.getAttribute('data-avatar');
        var all2 = app.querySelectorAll('.avatar-btn[data-action="add-avatar"]');
        for (var j = 0; j < all2.length; j++) {
          var on2 = all2[j].getAttribute('data-avatar') === runtime.addAvatar;
          all2[j].classList.toggle('is-active', on2);
          all2[j].setAttribute('aria-pressed', String(on2));
        }
        break;
      }
      case 'start-mission':
        startMission(el.getAttribute('data-world'), Number(el.getAttribute('data-tier')) || 0);
        break;
      case 'retry-mission': {
        var fm = runtime.failed;
        runtime.failed = null;
        if (fm && fm.daily) { startDaily(); break; }
        startMission(fm ? fm.worldId : (el.getAttribute('data-world') || 'numbers'), fm ? fm.tier : 1);
        break;
      }
      case 'start-daily':
        startDaily();
        break;
      case 'open-cards':
        sfx('click');
        go('#/kartu');
        break;
      case 'open-album':
        sfx('click');
        go('#/stiker');
        break;
      case 'tap-sticker': {
        if (!c) break;
        var sid = el.getAttribute('data-id');
        var stk = STICKERS.filter(function (x) { return x.id === sid; })[0];
        if (!stk) break;
        var ownedSt = stickerState(c.id, bandOf(c)).list.filter(function (x) { return x.id === sid; })[0];
        var sEl = app.querySelector('.sticker[data-id="' + sid + '"]');
        if (ownedSt && ownedSt.owned) {
          sfx('correct');
          if (sEl) { sEl.classList.remove('is-pop', 'is-shake'); void sEl.offsetWidth; sEl.classList.add('is-pop'); }
          speak(stk.name + '. Stiker ' + stk.name + ' sudah ada di albummu.', true);
        } else {
          sfx('wrong');
          if (sEl) { sEl.classList.remove('is-pop', 'is-shake'); void sEl.offsetWidth; sEl.classList.add('is-shake'); }
          var stw = JP.worldById(stk.worldId);
          speak('Stiker ini masih terkunci. Selesaikan Misi ' + stk.tier + ' di ' + stw.name + ' dengan minimal satu bintang dulu, ya.', true);
        }
        break;
      }
      case 'sort-tile':
        if (runtime.skipSortClick && Date.now() - runtime.skipSortClick < 150) { runtime.skipSortClick = 0; break; }
        sortTileClick(Number(el.getAttribute('data-idx')));
        break;
      case 'sort-slot':
        sortSlotClick(Number(el.getAttribute('data-slot')));
        break;
      case 'match-left':
        matchLeftClick(Number(el.getAttribute('data-i')));
        break;
      case 'match-right':
        matchRightClick(Number(el.getAttribute('data-p')));
        break;
      case 'toggle-card': {
        if (!c) break;
        var bandK = bandOf(c);
        var cardId = el.getAttribute('data-id');
        var stK = squadState(c.id, bandK);
        if (stK.owned.indexOf(cardId) < 0) break;
        var cur = stK.squad.slice();
        var pos = cur.indexOf(cardId);
        if (pos >= 0) cur.splice(pos, 1);
        else if (cur.length < SQUAD_SIZE) cur.push(cardId);
        else { cur.shift(); cur.push(cardId); }
        state.squad[c.id] = cur;
        saveState();
        sfx('click');
        handleRoute();
        break;
      }
      case 'switch-player':
        stopSpeech(); sfx('click');
        go('#/pemain');
        break;
      case 'pick-player': {
        var pid = el.getAttribute('data-id');
        var target = childById(pid);
        if (!target) break;
        state.activeChildId = pid;
        runtime.session = null;
        runtime.result = null;
        runtime.confirmDelete = null;
        saveState();
        sfx('correct');
        go(remainingSec(pid) <= 0 ? '#/istirahat' : '#/home');
        break;
      }
      case 'open-world':
        sfx('click');
        go('#/dunia/' + el.getAttribute('data-id'));
        break;
      case 'home':
        stopSpeech(); sfx('click');
        go('#/home');
        break;
      case 'leave-mission': {
        var s = runtime.session;
        sfx('click');
        go(s && !s.daily ? '#/dunia/' + s.worldId : '#/home');
        break;
      }
      case 'open-parent':
        stopSpeech(); sfx('click');
        runtime.parentUnlocked = false;
        runtime.gate = null;
        runtime.confirmDelete = null;
        runtime.confirmReset = false;
        go('#/gerbang');
        break;
      case 'gate-cancel':
        sfx('click');
        runtime.gate = null;
        go((c && remainingSec(c.id) > 0) ? '#/home' : '#/istirahat');
        break;
      case 'close-parent':
        stopSpeech(); sfx('click');
        runtime.parentUnlocked = false;
        runtime.gate = null;
        go('#/home');
        break;
      case 'toggle-voice':
        state.settings.voice = !state.settings.voice;
        if (!state.settings.voice) stopSpeech();
        saveState();
        sfx('click');
        handleRoute();
        break;
      case 'toggle-sound':
        state.settings.sound = !state.settings.sound;
        saveState();
        sfx('click');
        handleRoute();
        break;
      case 'speak': {
        var sess = runtime.session;
        if (sess) {
          var q = sess.questions[sess.idx];
          speak(q.speak || q.prompt, true);
        }
        break;
      }
      case 'answer':
        answer(Number(el.getAttribute('data-idx')));
        break;
      case 'next':
        nextQuestion();
        break;
      case 'replay': {
        var r = runtime.result;
        if (!r) { go('#/home'); break; }
        if (r.daily) startDaily();
        else startMission(r.worldId, r.tier);
        break;
      }
      case 'result-continue': {
        var r2 = runtime.result;
        sfx('click');
        go(r2 && !r2.daily ? '#/dunia/' + r2.worldId : '#/home');
        break;
      }
      case 'activate-child':
        if (c) {
          state.activeChildId = el.getAttribute('data-id');
          runtime.confirmDelete = null;
          saveState();
          sfx('click');
          handleRoute();
        }
        break;
      case 'delete-child':
        runtime.confirmDelete = el.getAttribute('data-id');
        runtime.confirmReset = false;
        sfx('click');
        handleRoute();
        break;
      case 'delete-cancel':
        runtime.confirmDelete = null;
        sfx('click');
        handleRoute();
        break;
      case 'delete-confirm': {
        var id = el.getAttribute('data-id');
        if (state.children.length <= 1) { runtime.confirmDelete = null; handleRoute(); break; }
        state.children = state.children.filter(function (ch) { return ch.id !== id; });
        delete state.progress[id]; delete state.play[id]; delete state.stats[id]; delete state.last[id];
        delete state.hero[id]; delete state.squad[id]; delete state.daily[id];
        if (state.activeChildId === id) state.activeChildId = state.children[0] ? state.children[0].id : null;
        runtime.confirmDelete = null;
        saveState();
        sfx('click');
        handleRoute();
        break;
      }
      case 'add-bonus':
        state.settings.bonus = { date: todayKey(), minutes: bonusToday() + 10 };
        saveState();
        sfx('correct');
        handleRoute();
        break;
      case 'reset-all':
        runtime.confirmReset = true;
        runtime.confirmDelete = null;
        sfx('click');
        handleRoute();
        break;
      case 'reset-cancel':
        runtime.confirmReset = false;
        sfx('click');
        handleRoute();
        break;
      case 'reset-confirm':
        stopSpeech();
        state = defaultState();
        runtime.session = null;
        runtime.result = null;
        runtime.gate = null;
        runtime.parentUnlocked = false;
        runtime.confirmDelete = null;
        runtime.confirmReset = false;
        runtime.addAvatar = null;
        runtime.freshLoad = false;
        saveState();
        go('#/onboarding');
        break;
      default:
        break;
    }
  });

  app.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'limit-select') {
      var v = Number(e.target.value);
      if (LIMIT_OPTIONS.indexOf(v) >= 0) {
        state.settings.limitMin = v;
        saveState();
        sfx('click');
        handleRoute();
      }
    }
  });

  app.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.id) return;
    if (f.id === 'form-onboard') { e.preventDefault(); submitOnboard(f); }
    else if (f.id === 'form-gate') { e.preventDefault(); submitGate(f); }
    else if (f.id === 'form-add-child') { e.preventDefault(); submitAddChild(f); }
  });

  document.addEventListener('keydown', function (e) {
    var kbase = currentRoute().split('/')[0];
    if (kbase !== 'misi' && kbase !== 'harian') return;
    var s = runtime.session;
    if (!s || s.done) return;
    var t = e.target;
    var tag = t && t.tagName ? t.tagName : '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key >= '1' && e.key <= '4' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var kq = s.questions[s.idx];
      var idx = Number(e.key) - 1;
      if (kq && kq.kind !== 'game' && s.answered[s.idx] === null && idx < kq.options.length) {
        e.preventDefault();
        answer(idx);
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (s.answered[s.idx] !== null && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        nextQuestion();
      }
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') stopSpeech();
  });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('hashchange', handleRoute);

  /* ---------- timer ---------- */

  window.setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    var c = activeChild();
    if (!c) return;
    var base = currentRoute().split('/')[0];
    if ((base === 'misi' || base === 'harian') && runtime.session && runtime.session.childId === c.id) {
      addPlay(c.id, 1);
      saveState();
      if (remainingSec(c.id) <= 0) {
        stopSpeech();
        sfx('click');
        go('#/istirahat');
        return;
      }
      updateTimeChip();
    } else if (base === 'home' || base === 'dunia' || base === 'kartu' || base === 'stiker' || base === 'harian') {
      if (remainingSec(c.id) <= 0) { go('#/istirahat'); return; }
      updateTimeChip();
    }
  }, 1000);

  /* ---------- service worker + test hook ---------- */

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline tetap jalan tanpa cache */ });
    });
  }

  if (typeof URLSearchParams !== 'undefined' && new URLSearchParams(location.search).has('test')) {
    window.__JP_TEST__ = {
      getState: function () { return state; },
      setState: function (s) { state = normalize(s); saveState(); handleRoute(); },
      save: saveState,
      go: go,
      handleRoute: handleRoute,
      todayKey: todayKey,
      remainingSec: remainingSec,
      activeChild: activeChild,
      runtime: runtime
    };
  }

  handleRoute();
})();
