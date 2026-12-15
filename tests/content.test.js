'use strict';
const path = require('path');

require(path.join(__dirname, '..', 'js', 'content', 'core.js'));
require(path.join(__dirname, '..', 'js', 'content', 'numbers.js'));
require(path.join(__dirname, '..', 'js', 'content', 'language.js'));
require(path.join(__dirname, '..', 'js', 'content', 'patterns.js'));
require(path.join(__dirname, '..', 'js', 'content', 'science.js'));
require(path.join(__dirname, '..', 'js', 'content', 'logic.js'));
require(path.join(__dirname, '..', 'js', 'content', 'extra.js'));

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

console.log('Questions checked:', count, '| sessions generated:', totalSessions);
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
