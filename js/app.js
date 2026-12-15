(function () {
  'use strict';

  var JP = window.JP;
  var app = document.getElementById('app');
  var KEY = 'jp.v1';
  var QUESTIONS_PER_SESSION = 8;
  var AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐨', '🐸', '🦄', '🐙', '🐝', '🦉', '🐬', '🦖'];
  var LIMIT_OPTIONS = [10, 15, 20, 30, 45];
  var DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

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

  /* ---------- state ---------- */

  function defaultState() {
    return {
      v: 1,
      activeChildId: null,
      children: [],
      progress: {},
      play: {},
      stats: {},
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
        return { id: c.id, name: c.name, age: Math.min(15, Math.max(5, Math.round(c.age))), avatar: AVATARS.indexOf(c.avatar) >= 0 ? c.avatar : AVATARS[0], createdAt: c.createdAt || Date.now() };
      });
    }
    ['progress', 'play', 'stats', 'last'].forEach(function (k) {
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
  function loadVoices() {
    try {
      if (!('speechSynthesis' in window)) return;
      var vs = window.speechSynthesis.getVoices() || [];
      idVoice = vs.find(function (v) { return /^id([-_]|$)/i.test(v.lang); }) || null;
    } catch (e) { /* abaikan */ }
  }
  loadVoices();
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { /* abaikan */ }
  }
  function speak(text, force) {
    if (!text) return;
    if (!force && !state.settings.voice) return;
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'id-ID';
      if (idVoice) u.voice = idVoice;
      u.rate = 0.95;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) { /* abaikan */ }
  }
  function stopSpeech() {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* abaikan */ }
  }
  function autoSpeakBand(band) { return band === 'A' || band === 'B'; }

  /* ---------- sound effects ---------- */
  var actx = null;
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
        o.type = name === 'wrong' ? 'sine' : 'triangle';
        o.frequency.value = s[0];
        var t = t0 + s[1];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(name === 'wrong' ? 0.12 : 0.16, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + s[2]);
        o.connect(g); g.connect(actx.destination);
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
    lastRoute: null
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
    var avs = AVATARS.map(function (a) {
      var on = a === runtime.pickedAvatar;
      return '<button type="button" class="avatar-btn' + (on ? ' is-active' : '') + '" data-action="pick-avatar" data-avatar="' + a + '" aria-label="Avatar ' + a + '" aria-pressed="' + on + '">' + a + '</button>';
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

  function renderHome() {
    var c = activeChild();
    var band = bandOf(c);
    var nm = nextMission(c);
    var nw = JP.worldById(nm.worldId);
    setTheme(nw);
    var rem = remainingSec(c.id);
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

    app.innerHTML =
      '<header class="topbar">' +
        '<div class="who">' +
          '<span class="avatar" aria-hidden="true">' + esc(c.avatar) + '</span>' +
          '<div><strong>' + esc(c.name) + '</strong><span class="chip chip--band">' + JP.BANDS[band].name + ' • ' + JP.BANDS[band].label + '</span></div>' +
        '</div>' +
        '<div class="top-actions">' +
          timeChipHtml(rem) +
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
          '</div>' +
          '<img class="hero-mascot" src="assets/kiko.webp" alt="Kiko si rubah kecil" width="220" height="220">' +
        '</section>' +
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

  function missionHtml() {
    var s = runtime.session;
    var w = JP.worldById(s.worldId);
    var m = MISSIONS[s.tier];
    var q = s.questions[s.idx];
    var n = s.questions.length;
    var cols = q.layout === 'rows' ? 1 : (q.cols || (q.options.length === 4 ? 2 : q.options.length));
    var dots = s.questions.map(function (_, i) {
      var a = s.answered[i];
      var cls = a === 'ok' ? 'is-ok' : a === 'no' ? 'is-no' : (i === s.idx ? 'is-now' : '');
      return '<span class="dot ' + cls + '" data-i="' + i + '"></span>';
    }).join('');
    var opts = q.options.map(function (_, i) { return optionHtml(q, i); }).join('');
    return '<main class="screen screen--mission">' +
      '<div class="mission-top">' +
        '<button type="button" class="icon-btn" data-action="leave-mission" aria-label="Kembali ke peta dunia">←</button>' +
        '<div class="mission-title"><small>' + w.icon + ' ' + w.name + '</small><strong>Misi ' + s.tier + ': ' + m.name + '</strong></div>' +
        '<div class="mission-progress" aria-hidden="true">' + dots + '</div>' +
        '<span class="mission-count">' + (s.idx + 1) + '/' + n + '</span>' +
      '</div>' +
      '<section class="prompt-card">' +
        '<div class="prompt-head">' +
          '<span class="q-badge">Soal ' + (s.idx + 1) + ' dari ' + n + '</span>' +
          '<button type="button" class="btn btn--secondary btn--speak" data-action="speak">🔊 Dengarkan</button>' +
        '</div>' +
        (q.story ? '<span class="q-type">📖 Cerita</span>' : '') +
        (q.visual ? '<div class="q-visual">' + q.visual + '</div>' : '') +
        '<p class="q-prompt' + (q.story ? ' q-prompt--story' : '') + '" id="q-prompt" tabindex="-1">' + esc(q.prompt) + '</p>' +
        '<div class="options' + (q.layout === 'rows' ? ' options--rows' : '') + '" style="--cols:' + cols + '" role="group" aria-label="Pilihan jawaban">' + opts + '</div>' +
        '<div class="feedback" id="feedback" aria-live="polite"></div>' +
      '</section>' +
    '</main>';
  }

  function renderMission() {
    var s = runtime.session;
    var w = JP.worldById(s.worldId);
    setTheme(w);
    app.innerHTML = missionHtml();
    var q = s.questions[s.idx];
    if (autoSpeakBand(s.band) && state.settings.voice) speak(q.speak || q.prompt);
  }

  function answer(idx) {
    var s = runtime.session;
    if (!s || s.done || s.answered[s.idx] !== null) return;
    var q = s.questions[s.idx];
    if (idx < 0 || idx >= q.options.length) return;
    var ok = idx === q.answer;
    s.answered[s.idx] = ok ? 'ok' : 'no';
    if (ok) s.correct++;
    s.picked = idx;

    var btns = app.querySelectorAll('.opt');
    for (var i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      btns[i].classList.add('is-locked');
      if (i === q.answer) btns[i].classList.add('is-correct');
      if (i === idx && !ok) btns[i].classList.add('is-wrong');
    }
    var dot = app.querySelector('.dot[data-i="' + s.idx + '"]');
    if (dot) { dot.classList.remove('is-now'); dot.classList.add(ok ? 'is-ok' : 'is-no'); }
    if (dot && s.idx + 1 < s.questions.length) {
      var nd = app.querySelector('.dot[data-i="' + (s.idx + 1) + '"]');
      if (nd) nd.classList.add('is-now');
    }

    bumpStats(s.childId, ok);
    saveState();
    sfx(ok ? 'correct' : 'wrong');

    var last = s.idx === s.questions.length - 1;
    var fb = document.getElementById('feedback');
    if (fb) {
      fb.innerHTML = '<div class="feedback-card' + (ok ? '' : ' is-no') + '">' +
        '<div class="feedback-kiko" aria-hidden="true">' + (ok ? '🎉' : '💡') + '</div>' +
        '<div class="feedback-body">' +
          '<strong>' + (ok ? 'Hebat, benar!' : 'Belum tepat.') + '</strong>' +
          (ok ? '' : '<p class="fb-answer">Jawaban yang benar: <b>' + esc(q.options[q.answer].label) + '</b></p>') +
          '<p>' + esc(q.explain) + '</p>' +
        '</div>' +
        '<button type="button" class="btn btn--primary btn--next" id="btn-next" data-action="next">' + (last ? 'Lihat Hasil →' : 'Lanjut →') + '</button>' +
      '</div>';
    }
    if (autoSpeakBand(s.band) && state.settings.voice) {
      setTimeout(function () {
        if (runtime.session !== s || s.answered[s.idx] !== (ok ? 'ok' : 'no')) return;
        speak(ok ? ('Hebat, benar! ' + q.explain) : ('Belum tepat. ' + (q.explainSpeak || q.explain)));
      }, 450);
    }
    var nextBtn = document.getElementById('btn-next');
    if (fb && fb.scrollIntoView) {
      try { fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { fb.scrollIntoView(false); }
    }
    if (nextBtn) nextBtn.focus({ preventScroll: true });
  }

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
    var hadBadge = worldDone(s.childId, s.band, s.worldId);
    var p = ensureMissionProg(s.childId, s.band, s.worldId, s.tier);
    p.stars = Math.max(p.stars || 0, stars);
    p.best = Math.max(p.best || 0, correct);
    p.done = true;
    p.plays = (p.plays || 0) + 1;
    p.lastPlayed = Date.now();
    state.last[s.childId] = { worldId: s.worldId, tier: s.tier };
    var badgeNew = !hadBadge && worldDone(s.childId, s.band, s.worldId);
    saveState();
    runtime.result = { childId: s.childId, worldId: s.worldId, tier: s.tier, band: s.band, correct: correct, total: total, stars: stars, badgeNew: badgeNew };
    runtime.session = null;
    go('#/hasil');
  }

  /* ---------- screens: result ---------- */

  function renderResult() {
    var r = runtime.result;
    var w = JP.worldById(r.worldId);
    setTheme(w);
    var titles = { 3: 'Sempurna! 🎉', 2: 'Hebat sekali! 🌟', 1: 'Bagus! 👍', 0: 'Tetap semangat! 💪' };
    var msgs = {
      3: 'Kamu menjawab semua soal dengan benar. Luar biasa!',
      2: 'Bagus sekali! Sedikit lagi kamu bisa dapat 3 bintang.',
      1: 'Kerja bagus! Ayo ulangi misi ini untuk bintang lebih banyak.',
      0: 'Tidak apa-apa, setiap latihan membuatmu makin pintar. Ayo coba lagi!'
    };
    var stars = r.stars;
    var challenge = CHALLENGES[w.id] || CHALLENGES.numbers;
    app.innerHTML =
      '<main class="screen screen--result">' +
        '<section class="result-card">' +
          '<p class="eyebrow">' + w.icon + ' ' + w.name + ' • Misi ' + r.tier + ': ' + MISSIONS[r.tier].name + '</p>' +
          '<div class="stars-big" role="img" aria-label="' + stars + ' dari 3 bintang">' + [1, 2, 3].map(function (i) { return '<span class="star' + (i <= stars ? ' is-on' : '') + '">★</span>'; }).join('') + '</div>' +
          '<h1>' + titles[stars] + '</h1>' +
          '<p class="result-score"><b>' + r.correct + '</b> dari ' + r.total + ' soal benar</p>' +
          '<p class="muted">' + msgs[stars] + '</p>' +
          (r.badgeNew ? '<div class="badge-banner"><span aria-hidden="true">🏅</span><span>Lencana baru: ' + w.short + '!<small>Kamu menyelesaikan semua misi di ' + w.name + '.</small></span></div>' : '') +
          '<div class="challenge-card"><strong>🌍 Tantangan di Dunia Nyata</strong><p>' + challenge + '</p><small>Tunjukkan ke Ayah atau Ibu setelah selesai, ya!</small></div>' +
          '<div class="result-actions">' +
            '<button type="button" class="btn btn--secondary" data-action="replay">🔁 Main Lagi</button>' +
            '<button type="button" class="btn btn--primary" data-action="result-continue">Lanjut ke Peta Dunia →</button>' +
          '</div>' +
        '</section>' +
      '</main>';

    if (stars >= 2) { launchConfetti(stars === 3 ? 34 : 22); sfx('win'); }
    else if (stars === 1) sfx('correct');
    if (autoSpeakBand(r.band) && state.settings.voice) {
      speak('Kamu benar ' + r.correct + ' dari ' + r.total + ' soal. ' + (stars === 3 ? 'Sempurna!' : stars === 2 ? 'Hebat sekali!' : 'Tetap semangat!'));
    }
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
      return '<div class="summary-card' + (active ? ' is-active' : '') + '">' +
        '<span class="avatar" aria-hidden="true">' + esc(ch.avatar) + '</span>' +
        '<div class="summary-card__main">' +
          '<strong>' + esc(ch.name) + (active ? '<span class="pill">Aktif</span>' : '') + '</strong>' +
          '<small>Hari ini: ' + chUsed + ' dari ' + chLim + ' menit' + (bonus ? ' (termasuk bonus)' : '') + '</small>' +
          '<small>' + (st.answered ? st.answered + ' soal dikerjakan • ' + st.correct + ' benar' : 'Belum bermain hari ini') + '</small>' +
          '<small>⭐ ' + totalStars(ch.id, chBand) + ' bintang • 🏅 ' + badgeCount(ch.id, chBand) + ' lencana</small>' +
        '</div>' +
      '</div>';
    }).join('');

    var childRows = state.children.map(function (ch) {
      var chBand = bandOf(ch);
      var active = ch.id === c.id;
      var confirming = runtime.confirmDelete === ch.id;
      var canDelete = state.children.length > 1;
      return '<div class="child-row">' +
        '<span class="avatar" aria-hidden="true">' + esc(ch.avatar) + '</span>' +
        '<div class="child-row__info"><strong>' + esc(ch.name) + (active ? '<span class="pill">Aktif</span>' : '') + '</strong><small>' + ch.age + ' tahun • ' + JP.BANDS[chBand].name + ' (' + JP.BANDS[chBand].label + ') • ⭐ ' + totalStars(ch.id, chBand) + '</small></div>' +
        '<div class="row-actions">' +
          (active ? '' : '<button type="button" class="btn btn--soft btn--sm" data-action="activate-child" data-id="' + ch.id + '">Jadikan aktif</button>') +
          (canDelete && !confirming ? '<button type="button" class="btn btn--danger btn--sm" data-action="delete-child" data-id="' + ch.id + '">Hapus</button>' : '') +
        '</div>' +
        (confirming ? '<div class="confirm-box"><span>Hapus profil ' + esc(ch.name) + ' beserta seluruh progresnya?</span><div class="row-actions"><button type="button" class="btn btn--danger btn--sm" data-action="delete-confirm" data-id="' + ch.id + '">Ya, hapus</button><button type="button" class="btn btn--soft btn--sm" data-action="delete-cancel">Batal</button></div></div>' : '') +
      '</div>';
    }).join('');

    var addAvatar = runtime.addAvatar || AVATARS[0];
    var addAvs = AVATARS.map(function (a) {
      var on = a === addAvatar;
      return '<button type="button" class="avatar-btn' + (on ? ' is-active' : '') + '" data-action="add-avatar" data-avatar="' + a + '" aria-label="Avatar ' + a + '" aria-pressed="' + on + '">' + a + '</button>';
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
            '<p class="hint">Profil yang aktif menentukan soal dan peta dunia yang ditampilkan. Usia menentukan tingkat kesulitan: 5–6, 7–8, 9–11, dan 12–15 tahun.</p>' +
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
    if (base !== 'misi') runtime.session = null;
    if (base !== 'hasil') runtime.result = null;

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
          key: key, childId: child.id, band: band, worldId: mw.id, tier: tier,
          questions: questions, idx: 0, correct: 0,
          answered: questions.map(function () { return null; }),
          picked: null, done: false
        };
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
        startMission(fm ? fm.worldId : (el.getAttribute('data-world') || 'numbers'), fm ? fm.tier : 1);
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
        go(s ? '#/dunia/' + s.worldId : '#/home');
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
        startMission(r.worldId, r.tier);
        break;
      }
      case 'result-continue': {
        var r2 = runtime.result;
        sfx('click');
        go(r2 ? '#/dunia/' + r2.worldId : '#/home');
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
    if (currentRoute().indexOf('misi') !== 0) return;
    var s = runtime.session;
    if (!s || s.done) return;
    var t = e.target;
    var tag = t && t.tagName ? t.tagName : '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key >= '1' && e.key <= '4' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var idx = Number(e.key) - 1;
      if (s.answered[s.idx] === null && idx < s.questions[s.idx].options.length) {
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
    if (base === 'misi' && runtime.session && runtime.session.childId === c.id) {
      addPlay(c.id, 1);
      saveState();
      if (remainingSec(c.id) <= 0) {
        stopSpeech();
        sfx('click');
        go('#/istirahat');
        return;
      }
      updateTimeChip();
    } else if (base === 'home' || base === 'dunia') {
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
