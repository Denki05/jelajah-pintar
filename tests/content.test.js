'use strict';
const path = require('path');

require(path.join(__dirname, '..', 'js', 'content', 'core.js'));
require(path.join(__dirname, '..', 'js', 'content', 'numbers.js'));
require(path.join(__dirname, '..', 'js', 'content', 'language.js'));
require(path.join(__dirname, '..', 'js', 'content', 'patterns.js'));
require(path.join(__dirname, '..', 'js', 'content', 'science.js'));
require(path.join(__dirname, '..', 'js', 'content', 'logic.js'));
require(path.join(__dirname, '..', 'js', 'content', 'extra.js'));
require(path.join(__dirname, '..', 'js', 'content', 'games.js'));

const JP = globalThis.JP;
const worlds = JP.WORLDS.map(w => w.id);
const bands = JP.BAND_ORDER;
const BAD = /undefined|NaN|Infinity|\[object|&lt;|&gt;/;

let errors = [];
let count = 0;

function checkQuestion(q, ctx) {
  count++;
  const err = (m) => errors.push(ctx + ': ' + m);
  if (!q || typeof q !== 'object') return err('not an object');
  if (typeof q.prompt !== 'string' || !q.prompt.trim()) err('empty prompt');
  if (BAD.test(q.prompt)) err('bad prompt text: ' + q.prompt);
  if (typeof q.explain !== 'string' || !q.explain.trim()) err('empty explain for: ' + q.prompt);
  if (BAD.test(q.explain)) err('bad explain text: ' + q.explain);
  if (typeof q.speak !== 'string' || !q.speak.trim()) err('empty speak for: ' + q.prompt);
  if (BAD.test(q.speak)) err('bad speak text: ' + q.speak);
  if (BAD.test(q.visual || '')) err('bad visual html: ' + (q.visual || '').slice(0, 120));
  if (q.kind === 'game') {
    if (typeof q.explainSpeak !== 'string' || !q.explainSpeak.trim()) err('empty explainSpeak for: ' + q.prompt);
    if (BAD.test(q.explainSpeak)) err('bad explainSpeak: ' + q.explainSpeak);
    if (q.game === 'sort') {
      if (!Array.isArray(q.tiles) || q.tiles.length < 3 || q.tiles.length > 5) err('bad sort tile count ' + (q.tiles && q.tiles.length));
      const tl = new Set();
      (q.tiles || []).forEach((o, i) => {
        if (!o || typeof o.label !== 'string' || !o.label.trim()) { err('empty tile label #' + i); return; }
        if (BAD.test(o.label)) err('bad tile label: ' + o.label);
        if (typeof o.html !== 'string' || !o.html.trim()) err('empty tile html #' + i);
        if (BAD.test(o.html)) err('bad tile html: ' + o.html);
        if (typeof o.speak !== 'string' || !o.speak.trim()) err('empty tile speak #' + i);
        if (tl.has(o.label)) err('duplicate tile label "' + o.label + '" in: ' + q.prompt);
        tl.add(o.label);
      });
    } else if (q.game === 'match') {
      if (!Array.isArray(q.pairs) || q.pairs.length < 2 || q.pairs.length > 4) err('bad match pair count ' + (q.pairs && q.pairs.length));
      const ll = new Set(), rl = new Set();
      (q.pairs || []).forEach((p, i) => {
        ['left', 'right'].forEach((side) => {
          const o = p && p[side];
          if (!o || typeof o.label !== 'string' || !o.label.trim()) { err('empty ' + side + ' label #' + i); return; }
          if (BAD.test(o.label)) err('bad ' + side + ' label: ' + o.label);
          if (typeof o.html !== 'string' || !o.html.trim()) err('empty ' + side + ' html #' + i);
          if (BAD.test(o.html)) err('bad ' + side + ' html: ' + o.html);
          if (typeof o.speak !== 'string' || !o.speak.trim()) err('empty ' + side + ' speak #' + i);
        });
        if (p && p.left && p.left.label) { if (ll.has(p.left.label)) err('duplicate left label "' + p.left.label + '" in: ' + q.prompt); ll.add(p.left.label); }
        if (p && p.right && p.right.label) { if (rl.has(p.right.label)) err('duplicate right label "' + p.right.label + '" in: ' + q.prompt); rl.add(p.right.label); }
      });
    } else { err('unknown game kind ' + q.game); }
    return;
  }
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) err('bad option count ' + (q.options && q.options.length));
  const labels = new Set();
  q.options.forEach((o, i) => {
    if (typeof o.label !== 'string' || !o.label.trim()) err('empty label #' + i);
    if (BAD.test(o.label)) err('bad label: ' + o.label);
    if (typeof o.html !== 'string' || !o.html.trim()) err('empty html #' + i);
    if (BAD.test(o.html)) err('bad option html: ' + o.html);
    if (typeof o.speak !== 'string' || !o.speak.trim()) err('empty option speak #' + i + ' label=' + o.label);
    if (labels.has(o.label)) err('duplicate label "' + o.label + '" in: ' + q.prompt);
    labels.add(o.label);
  });
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err('bad answer index ' + q.answer);
  if (q.layout !== 'grid' && q.layout !== 'rows') err('bad layout ' + q.layout);
  const dblSpace = /  +/.test(q.prompt);
  if (dblSpace) err('double space in prompt: ' + q.prompt);
}

let totalSessions = 0;
for (const w of worlds) {
  for (const b of bands) {
    for (let tier = 1; tier <= 3; tier++) {
      for (let i = 0; i < 400; i++) {
        let q;
        try {
          q = JP.generateQuestion(w, b, tier, Math.random);
        } catch (e) {
          errors.push(w + '/' + b + '/t' + tier + ' gen threw: ' + e.message);
          break;
        }
        checkQuestion(q, w + '/' + b + '/t' + tier);
        if (errors.length > 60) break;
      }
      for (let s = 0; s < 12; s++) {
        try {
          const sess = JP.generateSession(w, b, tier, 8, Math.random);
          totalSessions++;
          if (sess.length !== 8) errors.push(w + '/' + b + '/t' + tier + ' session length ' + sess.length);
          sess.forEach((q, idx) => checkQuestion(q, w + '/' + b + '/t' + tier + '/session#' + idx));
        } catch (e) {
          errors.push(w + '/' + b + '/t' + tier + ' session threw: ' + e.message);
        }
        if (errors.length > 60) break;
      }
    }
  }
}

// deterministic seed check: LCG
function lcg(seed) {
  let s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
for (const w of worlds) {
  for (const b of bands) {
    for (let seed = 1; seed <= 10; seed++) {
      for (let tier = 1; tier <= 3; tier++) {
        try {
          const sess = JP.generateSession(w, b, tier, 8, lcg(seed * 7919 + tier));
          sess.forEach((q, idx) => checkQuestion(q, 'seeded ' + w + '/' + b + '/t' + tier + '/#' + idx));
        } catch (e) {
          errors.push('seeded ' + w + '/' + b + '/t' + tier + ' threw: ' + e.message);
        }
      }
    }
  }
}

// paket materi tambahan (extra.js): semua dunia & band harus punya, hasilnya valid
for (const w of worlds) {
  for (const b of bands) {
    if (!JP.hasExtra(w, b)) { errors.push('extra ' + w + '/' + b + ': tidak terdaftar'); continue; }
    for (let tier = 1; tier <= 3; tier++) {
      for (let i = 0; i < 150; i++) {
        let q;
        try {
          q = JP.generateExtra(w, b, tier, Math.random);
        } catch (e) {
          errors.push('extra ' + w + '/' + b + '/t' + tier + ' gen threw: ' + e.message);
          break;
        }
        checkQuestion(q, 'extra ' + w + '/' + b + '/t' + tier);
        if (errors.length > 60) break;
      }
    }
  }
}

// tantangan harian: deterministik per tanggal+band, 8 soal valid & unik, campuran beberapa dunia
const seenDaily = {};
for (const b of bands) {
  seenDaily[b] = {};
  for (const d of ['2026-12-15', '2026-12-16', '2027-01-01', '2027-06-30', '2028-02-29']) {
    let set1, set2;
    try {
      set1 = JP.generateDaily(b, d, 8);
      set2 = JP.generateDaily(b, d, 8);
    } catch (e) {
      errors.push('daily ' + b + '/' + d + ' threw: ' + e.message);
      continue;
    }
    if (set1.length !== 8) errors.push('daily ' + b + '/' + d + ' length ' + set1.length);
    const keys = new Set(set1.map(q => q.prompt + '|' + q.visual + '|' + q.options.map(o => o.label).sort().join('||')));
    if (keys.size !== set1.length) errors.push('daily ' + b + '/' + d + ' has duplicate questions');
    if (JSON.stringify(set1.map(q => q.prompt)) !== JSON.stringify(set2.map(q => q.prompt))) errors.push('daily ' + b + '/' + d + ' not deterministic');
    const ws = new Set(set1.map(q => q.worldId));
    if (ws.size < 4) errors.push('daily ' + b + '/' + d + ' only covers ' + ws.size + ' worlds');
    set1.forEach((q, idx) => {
      checkQuestion(q, 'daily ' + b + '/' + d + '/#' + idx);
      if (!worlds.includes(q.worldId)) errors.push('daily ' + b + '/' + d + ' bad worldId ' + q.worldId);
    });
    seenDaily[b][d] = set1.map(q => q.prompt).join('||');
  }
  const uniq = new Set(Object.values(seenDaily[b]));
  if (uniq.size !== Object.keys(seenDaily[b]).length) errors.push('daily ' + b + ': identical set across different dates');
}

// seret & cocokkan (games.js): band A/B punya game di tiap dunia, band C/D tidak; sesi menaruh game di slot 3
let totalGames = 0;
for (const w of worlds) {
  for (const b of bands) {
    const shouldHave = b === 'A' || b === 'B';
    if (JP.hasGame(w, b) !== shouldHave) errors.push('game ' + w + '/' + b + ': registrasi salah (hasGame=' + JP.hasGame(w, b) + ')');
    if (shouldHave) {
      for (let tier = 1; tier <= 3; tier++) {
        for (let i = 0; i < 150; i++) {
          let q;
          try {
            q = JP.generateGame(w, b, tier, Math.random);
          } catch (e) {
            errors.push('game ' + w + '/' + b + '/t' + tier + ' gen threw: ' + e.message);
            break;
          }
          totalGames++;
          checkQuestion(q, 'game ' + w + '/' + b + '/t' + tier);
          if (q.kind !== 'game') errors.push('game ' + w + '/' + b + '/t' + tier + ' bukan kind game');
          if (errors.length > 60) break;
        }
        for (let seed = 1; seed <= 5; seed++) {
          const s1 = JP.generateSession(w, b, tier, 8, lcg(seed * 104729 + tier));
          const s2 = JP.generateSession(w, b, tier, 8, lcg(seed * 104729 + tier));
          if (!s1[3] || s1[3].kind !== 'game') errors.push('session ' + w + '/' + b + '/t' + tier + ' slot 3 bukan game');
          if (JSON.stringify(s1[3]) !== JSON.stringify(s2[3])) errors.push('session ' + w + '/' + b + '/t' + tier + ' game tidak deterministik dengan seed');
        }
      }
    } else {
      for (let tier = 1; tier <= 3; tier++) {
        for (let seed = 1; seed <= 5; seed++) {
          const sess = JP.generateSession(w, b, tier, 8, lcg(seed * 65537 + tier));
          if (sess.some(q => q.kind === 'game')) errors.push('session ' + w + '/' + b + '/t' + tier + ' tidak boleh berisi game');
        }
      }
    }
  }
}

console.log('Questions checked:', count, '| sessions generated:', totalSessions, '| game questions checked:', totalGames);
if (errors.length) {
  console.log('ERRORS (' + errors.length + '):');
  [...new Set(errors)].slice(0, 80).forEach(e => console.log(' - ' + e));
  process.exit(1);
}
console.log('ALL CONTENT TESTS PASSED');

// dump a few samples for eye review
const sampleOut = [];
['A', 'B', 'C', 'D'].forEach(b => {
  ['numbers', 'language', 'patterns', 'science', 'logic'].forEach(w => {
    const rng = lcg(42 + b.charCodeAt(0) + w.length);
    for (let tier = 1; tier <= 3; tier++) {
      try {
        const q = JP.generateQuestion(w, b, tier, rng);
        sampleOut.push(`[${w}/${b}/${tier}] ${q.prompt}\n    opsi: ${q.options.map((o, i) => (i === q.answer ? '* ' : '') + o.label).join(' | ')}\n    ex: ${q.explain}`);
      } catch (e) { sampleOut.push(`[${w}/${b}/${tier}] ERROR ${e.message}`); }
    }
  });
});
if (process.argv.includes('--samples')) console.log('\n' + sampleOut.join('\n'));
