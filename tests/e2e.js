'use strict';
/*
 * Uji browser otomatis (headless Edge + CDP) untuk Jelajah Pintar.
 * Jalankan: node tests/e2e.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const net = require('net');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(__dirname, 'shots');
if (!fs.existsSync(SHOTS)) fs.mkdirSync(SHOTS, { recursive: true });

const EDGE_CANDIDATES = [
  process.env.EDGE_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].filter(Boolean);
const EDGE = EDGE_CANDIDATES.find(p => fs.existsSync(p));
if (!EDGE) { console.error('Browser (Edge/Chrome) tidak ditemukan'); process.exit(2); }

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

const results = [];
let failed = 0;
function check(cond, msg, extra) {
  results.push({ ok: !!cond, msg, extra });
  if (!cond) { failed++; console.log('  FAIL  ' + msg + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); }
  else console.log('  ok    ' + msg);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function startServer() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

function freePort() {
  return new Promise(resolve => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0; this.pending = new Map(); this.listeners = [];
  }
  async connect(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', () => res());
      this.ws.addEventListener('error', e => rej(new Error('ws error')));
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      } else if (msg.method) {
        this.listeners.forEach(fn => fn(msg));
      }
    });
  }
  send(method, params) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  on(fn) { this.listeners.push(fn); }
}

async function main() {
  const { srv, port } = await startServer();
  const dbgPort = await freePort();
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jp-edge-'));
  const edge = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--hide-crash-restore-bubble',
    '--remote-debugging-port=' + dbgPort, '--user-data-dir=' + userDir, 'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 60 && !target; i++) {
    try {
      const r = await fetch('http://127.0.0.1:' + dbgPort + '/json/new?about:blank', { method: 'PUT' });
      target = await r.json();
    } catch (e) { await sleep(250); }
  }
  if (!target || !target.webSocketDebuggerUrl) { console.error('Gagal terhubung ke CDP Edge'); edge.kill(); srv.close(); process.exit(2); }

  const cdp = new CDP();
  await cdp.connect(target.webSocketDebuggerUrl);
  let consoleErrors = [];
  let pageErrors = [];
  cdp.on(msg => {
    if (msg.method === 'Runtime.exceptionThrown') pageErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description || ''));
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(msg.params.args.map(a => a.value || a.description || '').join(' '));
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') consoleErrors.push('[log] ' + msg.params.entry.text + ' ' + (msg.params.entry.url || ''));
  });
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');

  const base = 'http://127.0.0.1:' + port + '/';
  const evalJS = async (expr) => {
    const r = await cdp.send('Runtime.evaluate', { expression: '(function(){' + expr + '})()', returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval error: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  };
  const waitFor = async (expr, timeout = 8000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJS('return !!(' + expr + ');')) return true; } catch (e) { /* halaman sedang berpindah */ }
      await sleep(80);
    }
    throw new Error('waitFor timeout: ' + expr);
  };
  const nav = async (url) => {
    await cdp.send('Page.navigate', { url });
    await sleep(300);
  };
  const reload = async () => { await cdp.send('Page.reload', { ignoreCache: false }); await sleep(350); };
  const setViewport = async (width, height, mobile) => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
  };
  const shot = async (name, full) => {
    const params = { format: 'png' };
    if (full) {
      const m = await cdp.send('Page.getLayoutMetrics');
      const w = Math.ceil(m.cssContentSize.width), h = Math.ceil(m.cssContentSize.height);
      params.captureBeyondViewport = true;
      params.clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
    }
    const r = await cdp.send('Page.captureScreenshot', params);
    fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
  };
  const overflow = async () => evalJS('return { sw: document.documentElement.scrollWidth, iw: window.innerWidth };');

  // selesaikan soal game (sort/match) lewat klik nyata di DOM; benar atau sengaja salah
  const gameSolveJs = (game, n, correct) => {
    if (game === 'sort') {
      return "return (function(){ var n=" + n + "; var c=" + (correct ? 'true' : 'false') + "; for (var i=0;i<n;i++){ var slot=c?i:(i+1)%n; var t=document.querySelector('.sort-pool .sort-tile[data-idx=\"'+i+'\"]'); if(!t) return false; t.click(); var sl=document.querySelector('.sort-slot[data-slot=\"'+slot+'\"]'); if(!sl) return false; sl.click(); } return true; })();";
    }
    return "return (function(){ var n=" + n + "; var c=" + (correct ? 'true' : 'false') + "; for (var i=0;i<n;i++){ var p=c?i:(i+1)%n; var l=document.querySelector('.match-item[data-action=\"match-left\"][data-i=\"'+i+'\"]'); if(!l) return false; l.click(); var r=document.querySelector('.match-item[data-action=\"match-right\"][data-p=\"'+p+'\"]'); if(!r) return false; r.click(); } return true; })();";
  };
  const currentKindInfo = () => evalJS('var s=window.__JP_TEST__.runtime.session; if(!s) return null; var q=s.questions[s.idx]; return { idx:s.idx, kind:q.kind||"choice", game:q.game||"", ans:q.kind==="game"?null:q.answer, nOpts:q.kind==="game"?0:q.options.length, nGame:q.kind==="game"?(q.game==="sort"?q.tiles.length:q.pairs.length):0, answered:s.answered[s.idx] };');
  const OK_PREFIX = ['Hebat, benar', 'Keren, tepat sekali', 'Wah, pintar', 'Mantap, benar', 'Yeay, benar', 'Bagus banget'];
  const WRONG_PREFIX = ['Belum tepat', 'Hampir', 'Belum pas', 'Sedikit lagi'];

  // jawab soal lewat klik nyata di DOM (mendukung pilihan ganda maupun game sort/match)
  const answerRest = async (count, onlyCorrect) => {
    // hanya dipakai setelah berapa langkah; mengembalikan jumlah correct
    for (let k = 0; k < count; k++) {
      const info = await currentKindInfo();
      if (!info) throw new Error('session hilang saat answerRest');
      if (info.answered === null) {
        if (info.kind === 'game') {
          const ok = await evalJS(gameSolveJs(info.game, info.nGame, onlyCorrect));
          if (!ok) throw new Error('elemen game tidak ditemukan (' + info.game + ')');
        } else {
          const pickIdx = onlyCorrect ? info.ans : (info.ans + 1) % info.nOpts;
          const ok = await evalJS('var b=document.querySelectorAll(".opt")[' + pickIdx + ']; if(!b) return false; b.click(); return true;');
          if (!ok) throw new Error('tombol opsi tidak ditemukan');
        }
        await waitFor('document.getElementById("btn-next")');
      }
      await evalJS('document.getElementById("btn-next").click();');
      await sleep(120);
    }
  };

  try {
    /* ================= MOBILE 390x844 ================= */
    console.log('\n== Fase 1: mobile 390x844 — onboarding ==');
    await setViewport(390, 844, true);
    await nav(base + '?test=1');
    await waitFor('document.querySelector(".onboard-card")');
    check(await evalJS('return document.title.indexOf("Jelajah Pintar") === 0;'), 'judul halaman benar');
    check(await evalJS('return !!document.querySelector("link[rel=manifest]") && !!document.querySelector("link[rel=stylesheet]");'), 'manifest & stylesheet terpasang');
    await evalJS('return document.fonts.ready.then(function(){ return true; });');
    check(await evalJS('return document.fonts.check("20px Fredoka") && document.fonts.check("16px Nunito");'), 'font Fredoka & Nunito termuat');
    let ov = await overflow();
    check(ov.sw <= ov.iw, 'onboarding tanpa overflow horizontal', ov);
    check(await evalJS('return window.location.hash === "#/onboarding";'), 'redirect ke #/onboarding');
    await shot('m-onboarding');

    // validasi nama kosong
    await evalJS('document.getElementById("form-onboard").requestSubmit(); return true;');
    await sleep(150);
    check(await evalJS('return document.getElementById("ob-error").textContent.length > 0;'), 'validasi nama kosong menampilkan pesan');
    check(await evalJS('return !!document.querySelector(".onboard-card");'), 'tetap di onboarding setelah validasi gagal');

    // isi form: Alya, 5 tahun, avatar 🐯
    await evalJS('document.getElementById("ob-name").value="Alya"; document.getElementById("ob-age").value="5"; document.querySelector(".avatar-btn[data-avatar=\\"🐯\\"]").click(); return true;');
    await evalJS('document.getElementById("form-onboard").requestSubmit(); return true;');
    await waitFor('document.querySelector(".screen--home")');

    console.log('\n== Fase 2: beranda ==');
    let st = await evalJS('return window.__JP_TEST__.getState();');
    check(st.children.length === 1 && st.children[0].name === 'Alya' && st.children[0].age === 5 && st.children[0].avatar === '🐯', 'profil anak tersimpan (Alya, 5, 🐯)', st.children);
    check(await evalJS('return document.querySelector(".chip--band").textContent.indexOf("Pemula") >= 0 && document.querySelector(".chip--band").textContent.indexOf("5–6") >= 0;'), 'chip band: Pemula • 5–6 tahun');
    check(await evalJS('return document.querySelectorAll(".world-card").length === 5;'), '5 kartu dunia tampil');
    check(await evalJS('return document.querySelector(".hero-btn").textContent.indexOf("Angka") >= 0 && document.querySelector(".hero-btn").textContent.indexOf("Pemanasan") >= 0;'), 'tombol Mulai Misi mengarah ke Angka • Pemanasan');
    check(await evalJS('return !!document.querySelector(".hero-mascot") && document.querySelector(".hero-mascot").naturalWidth > 0;'), 'maskot Kiko termuat');
    check(await evalJS('return document.getElementById("time-left").textContent.indexOf("20 mnt") >= 0;'), 'chip waktu awal 20 mnt');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'beranda tanpa overflow horizontal', ov);
    await shot('m-home');

    console.log('\n== Fase 3: peta dunia & kunci misi ==');
    await evalJS('document.querySelector(".world-card[data-id=numbers]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    check(await evalJS('return window.location.hash === "#/dunia/numbers";'), 'rute #/dunia/numbers');
    check(await evalJS('var c=document.querySelectorAll(".mission-card"); return c.length===3 && !c[0].classList.contains("is-locked") && c[1].classList.contains("is-locked") && c[2].classList.contains("is-locked");'), 'misi 2 & 3 terkunci di awal');
    check(await evalJS('return document.querySelectorAll(".mission-card")[0].querySelector("[data-action=start-mission]") !== null;'), 'misi 1 punya tombol mulai');
    check(await evalJS('return document.querySelector(".mission-card.is-locked").textContent.indexOf("Selesaikan misi Pemanasan dulu") >= 0;'), 'pesan kunci misi jelas');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'peta dunia tanpa overflow horizontal', ov);
    await shot('m-world');

    console.log('\n== Fase 4: misi — jawaban salah, keyboard, jawaban benar ==');
    await evalJS('document.querySelector(".mission-card [data-action=start-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    let sess = await evalJS('var s=window.__JP_TEST__.runtime.session; return { n:s.questions.length, idx:s.idx, correct:s.correct, prompt:s.questions[0].prompt, opts:s.questions[0].options.length, ans:s.questions[0].answer };');
    check(sess.n === 8 && sess.idx === 0 && sess.correct === 0, 'sesi 8 soal dimulai');
    check(await evalJS('return document.querySelector(".mission-count").textContent === "1/8" && document.querySelectorAll(".dot").length === 8;'), 'indikator progres 1/8 dengan 8 titik');
    check(await evalJS('return document.getElementById("q-prompt").textContent.trim().length > 3;'), 'teks soal tampil');
    // opsi tidak overflow
    ov = await overflow();
    check(ov.sw <= ov.iw, 'layar misi tanpa overflow horizontal', ov);

    // jawab SALAH: pilih opsi yang bukan jawaban
    await evalJS('var s=window.__JP_TEST__.runtime.session; var q=s.questions[0]; var w=(q.answer+1)%q.options.length; document.querySelectorAll(".opt")[w].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    let fb = await evalJS('var f=document.querySelector(".feedback-card"); var opts=[].slice.call(document.querySelectorAll(".opt")); return { no:f.classList.contains("is-no"), title:f.querySelector("strong").textContent, answerLine:(f.querySelector(".fb-answer")||{}).textContent||"", explain:f.querySelector(".feedback-body p:last-child").textContent, correctIdx:opts.findIndex(function(b){return b.classList.contains("is-correct");}), wrongIdx:opts.findIndex(function(b){return b.classList.contains("is-wrong");}), allDisabled:opts.every(function(b){return b.disabled;}), next:document.getElementById("btn-next").textContent, dotNo:!!document.querySelector(".dot.is-no") };');
    st = await evalJS('return window.__JP_TEST__.getState();');
    const ans0 = sess.ans;
    check(fb.no && WRONG_PREFIX.some(p => fb.title.indexOf(p) === 0), 'umpan balik salah: judul variasi "belum tepat/hampir"', fb.title);
    check(fb.correctIdx === ans0 && fb.wrongIdx !== ans0 && fb.wrongIdx >= 0, 'opsi benar ditandai hijau, pilihan salah ditandai merah', { ans0, c: fb.correctIdx, w: fb.wrongIdx });
    check(fb.allDisabled, 'semua opsi dinonaktifkan setelah menjawab');
    check(fb.answerLine.indexOf('Jawaban yang benar') === 0 && fb.explain.length > 5, 'baris jawaban benar + penjelasan tampil');
    check(fb.next === 'Lanjut →', 'tombol lanjut berlabel "Lanjut →" (tidak auto-advance)');
    check(fb.dotNo, 'titik progres ke-1 berwarna salah');
    check(await evalJS('return window.__JP_TEST__.runtime.session.idx === 0;'), 'tidak auto-advance: tetap di soal 1');
    check(st.stats[st.children[0].id][st.children[0] && Object.keys(st.stats[st.children[0].id])[0]].answered === 1 && Object.values(st.stats[st.children[0].id])[0].correct === 0, 'statistik harian mencatat 1 soal, 0 benar');
    await shot('m-feedback-wrong');

    // Enter => lanjut ke soal 2
    await evalJS('document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return true;');
    await sleep(250);
    check(await evalJS('return window.__JP_TEST__.runtime.session.idx === 1 && document.querySelector(".mission-count").textContent === "2/8" && document.getElementById("feedback").innerHTML === "";'), 'tombol Enter melanjutkan ke soal 2 dan umpan balik bersih');

    // keyboard angka: tekan nomor jawaban benar
    let ans1 = await evalJS('return window.__JP_TEST__.runtime.session.questions[1].answer;');
    await evalJS('document.dispatchEvent(new KeyboardEvent("keydown", { key: "' + (ans1 + 1) + '", bubbles: true })); return true;');
    await waitFor('document.getElementById("btn-next")');
    fb = await evalJS('var f=document.querySelector(".feedback-card"); return { no:f.classList.contains("is-no"), title:f.querySelector("strong").textContent, next:document.getElementById("btn-next").textContent, correct:window.__JP_TEST__.runtime.session.correct };');
    check(!fb.no && OK_PREFIX.some(p => fb.title.indexOf(p) === 0) && fb.correct === 1, 'tombol angka 1–4 menjawab benar + umpan balik pujian', fb.title);
    check(await evalJS('return !!document.querySelector(".dot.is-now[data-i=\\"2\\"]");'), 'titik progres pindah ke soal berikutnya');
    await evalJS('document.getElementById("btn-next").click(); return true;');
    await sleep(300);

    // sisa 6 soal dijawab benar
    await answerRest(6, true);
    await waitFor('document.querySelector(".screen--result")');

    console.log('\n== Fase 5: hasil, bintang, lencana, buka misi berikutnya ==');
    let res = await evalJS('return { stars:document.querySelectorAll(".stars-big .star.is-on").length, score:document.querySelector(".result-score").textContent, title:document.querySelector(".result-card h1").textContent, challenge:!!document.querySelector(".challenge-card"), challengeText:document.querySelector(".challenge-card p").textContent, replay:!!document.querySelector("[data-action=replay]"), cont:!!document.querySelector("[data-action=result-continue]"), badgeBanner:!!document.querySelector(".result-card .badge-banner") };');
    st = await evalJS('return window.__JP_TEST__.getState();');
    const cid = st.children[0].id;
    check(res.stars === 2 && res.score.indexOf('7') >= 0 && res.score.indexOf('8') >= 0, 'hasil 7/8 benar → 2 bintang', res);
    check(res.challenge && res.challengeText.indexOf('sendok') >= 0, 'tantangan dunia nyata tampil', res.challengeText);
    check(res.replay && res.cont && !res.badgeBanner, 'tombol Main Lagi & Lanjut; belum ada lencana');
    check(st.progress[cid].A.numbers['1'].done === true && st.progress[cid].A.numbers['1'].stars === 2 && st.progress[cid].A.numbers['1'].best === 7 && st.progress[cid].A.numbers['1'].plays === 1, 'progres misi 1 tersimpan (done, 2 bintang, best 7)', st.progress[cid].A.numbers['1']);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'layar hasil tanpa overflow horizontal', ov);
    await sleep(500);
    check(await evalJS('return document.querySelectorAll("#confetti .confetti-piece").length > 0;'), 'konfeti muncul untuk >=2 bintang');
    await shot('m-result');

    // lanjut ke peta dunia: misi 2 terbuka, misi 3 terkunci
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    check(await evalJS('var c=document.querySelectorAll(".mission-card"); return c[0].classList.contains("is-done") && !c[1].classList.contains("is-locked") && c[1].classList.contains("is-next") && c[2].classList.contains("is-locked");'), 'misi 1 selesai, misi 2 terbuka & disorot, misi 3 tetap terkunci');
    check(await evalJS('var m=document.querySelectorAll(".mission-card")[0]; return m.querySelectorAll(".star.is-on").length === 2 && m.textContent.indexOf("Ulangi") >= 0;'), 'kartu misi 1 menampilkan 2 bintang & tombol Ulangi');
    await shot('m-world-after');

    // misi 2: semua benar → 3 bintang
    await evalJS('document.querySelectorAll(".mission-card")[1].querySelector("[data-action=start-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    check(await evalJS('return window.__JP_TEST__.runtime.session.tier === 2 && window.__JP_TEST__.runtime.session.questions.length === 8;'), 'misi 2 dimulai dengan 8 soal');
    await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[s.questions[0].answer].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    await evalJS('document.getElementById("btn-next").click(); return true;');
    await sleep(300);
    await answerRest(7, true);
    await waitFor('document.querySelector(".screen--result")');
    res = await evalJS('return { stars:document.querySelectorAll(".stars-big .star.is-on").length, title:document.querySelector(".result-card h1").textContent, badge:!!document.querySelector(".result-card .badge-banner") };');
    check(res.stars === 3 && res.title.indexOf('Sempurna') === 0 && !res.badge, 'misi 2 sempurna → 3 bintang, belum lencana', res);

    // misi 3: semua benar → 3 bintang + lencana baru
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    check(await evalJS('return !document.querySelectorAll(".mission-card")[2].classList.contains("is-locked");'), 'misi 3 terbuka setelah misi 2 selesai');
    await evalJS('document.querySelectorAll(".mission-card")[2].querySelector("[data-action=start-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[s.questions[0].answer].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    await evalJS('document.getElementById("btn-next").click(); return true;');
    await sleep(300);
    await answerRest(7, true);
    await waitFor('document.querySelector(".screen--result")');
    res = await evalJS('return { stars:document.querySelectorAll(".stars-big .star.is-on").length, badge:!!document.querySelector(".result-card .badge-banner"), badgeText:(document.querySelector(".result-card .badge-banner")||{textContent:""}).textContent };');
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(res.stars === 3 && res.badge && res.badgeText.indexOf('Lencana baru') >= 0 && res.badgeText.indexOf('Angka') >= 0, 'misi 3 sempurna → 3 bintang + banner lencana baru', res);
    check(await evalJS('return window.__JP_TEST__.runtime.result.badgeNew === true && window.__JP_TEST__.runtime.result.stars === 3;'), 'runtime.result: badgeNew & 3 bintang');
    await sleep(400);
    await shot('m-result-badge');
    // ulangi misi 2 dengan skor lebih rendah tidak menurunkan bintang
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    check(await evalJS('return document.querySelector(".badge-banner") !== null && document.querySelector(".badge-banner").textContent.indexOf("Lencana Angka") >= 0;'), 'peta dunia menampilkan banner lencana');
    await evalJS('document.querySelectorAll(".mission-card")[1].querySelector("[data-action=start-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    await evalJS('var s=window.__JP_TEST__.runtime.session; var q=s.questions[0]; document.querySelectorAll(".opt")[(q.answer+1)%q.options.length].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    await evalJS('document.getElementById("btn-next").click(); return true;');
    await sleep(300);
    await answerRest(7, false); // semua salah
    await waitFor('document.querySelector(".screen--result")');
    res = await evalJS('return { stars:document.querySelectorAll(".stars-big .star.is-on").length, title:document.querySelector(".result-card h1").textContent, badge:!!document.querySelector(".result-card .badge-banner") };');
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(res.stars === 0 && st.progress[cid].A.numbers['2'].stars === 3 && st.progress[cid].A.numbers['2'].plays === 2, 'skor rendah tidak menurunkan bintang terbaik (tetap 3) & pesan tetap semangat', { res, p: st.progress[cid].A.numbers['2'] });
    check(res.badge === false, 'banner lencana tidak muncul lagi');

    // kembali ke beranda: statistik terbarui & misi berikutnya = Kata/Pemanasan
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    await evalJS('document.querySelector("[data-action=home]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('var h=document.querySelector(".hero-stats").textContent; return h.indexOf("8") >= 0 && h.indexOf("bintang") >= 0 && h.indexOf("1") >= 0 && h.indexOf("lencana") >= 0;'), 'beranda: 8 bintang & 1 lencana', await evalJS('return document.querySelector(".hero-stats").textContent;'));
    check(await evalJS('return document.querySelector(".hero-btn").textContent.indexOf("Kata") >= 0 && document.querySelector(".hero-btn").textContent.indexOf("Pemanasan") >= 0;'), 'tombol Mulai Misi lanjut ke Kata • Pemanasan');
    check(await evalJS('return document.querySelector(".world-card[data-id=numbers] .badge-earned") !== null && document.querySelector(".world-card[data-id=numbers] .stars-mini").textContent.indexOf("8/9") >= 0;'), 'kartu Negeri Angka: 8/9 bintang + lencana 🏅');
    await shot('m-home-progress');

    console.log('\n== Fase 6: batas waktu, layar istirahat, gerbang orang tua ==');
    // paksa waktu habis lewat state
    await evalJS('var t=window.__JP_TEST__; var s=t.getState(); var id=s.children[0].id; s.play[id][t.todayKey()] = (s.settings.limitMin + 0) * 60; t.save(); t.handleRoute(); return true;');
    await waitFor('document.querySelector(".break-card")');
    check(await evalJS('return window.location.hash === "#/istirahat";'), 'waktu habis → diarahkan ke #/istirahat');
    res = await evalJS('return { h1:document.querySelector(".break-card h1").textContent, text:document.querySelector(".break-card").textContent, img:document.querySelector(".break-card img").naturalWidth > 0 };');
    check(res.h1.indexOf('istirahat') >= 0 && res.text.indexOf('Ayo lakukan ini sekarang') >= 0 && res.img, 'layar istirahat tenang + ide kegiatan offline + maskot', res.h1);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'layar istirahat tanpa overflow', ov);
    await shot('m-break');

    // rute lain saat waktu habis tetap dikembalikan ke istirahat
    await evalJS('window.__JP_TEST__.go("#/home"); return true;');
    await sleep(350);
    check(await evalJS('return window.location.hash === "#/istirahat" && !!document.querySelector(".break-card");'), 'akses #/home saat waktu habis dialihkan ke istirahat');
    await evalJS('window.__JP_TEST__.go("#/misi/numbers/1"); return true;');
    await sleep(350);
    check(await evalJS('return window.location.hash === "#/istirahat";'), 'akses #/misi saat waktu habis dialihkan ke istirahat');

    // tombol orang tua di layar istirahat → gerbang
    await evalJS('document.querySelector(".break-card [data-action=open-parent]").click(); return true;');
    await waitFor('document.querySelector(".gate-card")');
    let gate = await evalJS('return { a:window.__JP_TEST__.runtime.gate.a, b:window.__JP_TEST__.runtime.gate.b, ans:window.__JP_TEST__.runtime.gate.answer, math:document.querySelector(".gate-math").textContent };');
    check(gate.math.indexOf(gate.a + ' × ' + gate.b) === 0, 'gerbang orang tua menampilkan soal perkalian', gate.math);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'gerbang orang tua tanpa overflow', ov);
    await shot('m-gate');

    // jawaban salah → pesan error dan soal baru
    await evalJS('document.getElementById("gate-answer").value = "' + (gate.ans + 1) + '"; document.getElementById("form-gate").requestSubmit(); return true;');
    await sleep(200);
    let gate2 = await evalJS('return { err:document.getElementById("gate-error").textContent, a:window.__JP_TEST__.runtime.gate.a, b:window.__JP_TEST__.runtime.gate.b, ans:window.__JP_TEST__.runtime.gate.answer, math:document.querySelector(".gate-math").textContent, hash:window.location.hash };');
    check(gate2.err.indexOf('Belum tepat') >= 0 && gate2.hash === '#/gerbang', 'jawaban salah: pesan error dan tetap di gerbang', gate2.err);
    check(gate2.math.indexOf(gate2.a + ' × ' + gate2.b) === 0, 'soal perkalian diperbarui setelah gagal');
    // jawaban benar
    await evalJS('document.getElementById("gate-answer").value = "' + gate2.ans + '"; document.getElementById("form-gate").requestSubmit(); return true;');
    await waitFor('document.querySelector(".screen--parent")');
    check(await evalJS('return window.location.hash === "#/orangtua";'), 'jawaban benar → masuk area orang tua');

    console.log('\n== Fase 7: dasbor orang tua ==');
    let par = await evalJS('return { panels:document.querySelectorAll(".panel").length, cols:document.querySelectorAll(".chart-col").length, summaries:document.querySelectorAll(".summary-card").length, limit:(document.getElementById("limit-select")||{}).value, text:document.querySelector(".screen--parent").textContent };');
    check(par.panels >= 5 && par.cols === 7 && par.summaries === 1 && par.limit === '20', 'dasbor: 5 panel, grafik 7 hari, ringkasan anak, batas 20 menit', { panels: par.panels, cols: par.cols, summaries: par.summaries, limit: par.limit });
    check(par.text.indexOf('Total 7 hari') >= 0 && par.text.indexOf('soal dikerjakan') >= 0, 'ringkasan 7 hari (menit, soal, benar) tampil');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'dasbor orang tua tanpa overflow horizontal (mobile)', ov);
    await shot('m-parent-full', true);

    // batas select → 30
    await evalJS('var s=document.getElementById("limit-select"); s.value="30"; s.dispatchEvent(new Event("change",{bubbles:true})); return true;');
    await sleep(250);
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(st.settings.limitMin === 30 && await evalJS('return document.getElementById("limit-select").value === "30";'), 'ubah batas harian ke 30 menit tersimpan');
    // bonus +10 menit (dua kali)
    await evalJS('document.querySelector("[data-action=add-bonus]").click(); return true;');
    await sleep(200);
    await evalJS('document.querySelector("[data-action=add-bonus]").click(); return true;');
    await sleep(250);
    st = await evalJS('return window.__JP_TEST__.getState();');
    let rem = await evalJS('return window.__JP_TEST__.remainingSec(window.__JP_TEST__.getState().children[0].id);');
    check(st.settings.bonus.minutes === 20 && st.settings.bonus.date === (await evalJS('return window.__JP_TEST__.todayKey();')) && rem > 0, 'bonus +10 menit dua kali = +20 menit hari ini, sisa waktu > 0', { bonus: st.settings.bonus, rem });
    check(await evalJS('return document.querySelector(".screen--parent").textContent.indexOf("Bonus hari ini: +20 menit") >= 0;'), 'panel menampilkan bonus hari ini +20 menit');
    // toggle suara
    await evalJS('document.querySelector("[data-action=toggle-sound]").click(); return true;');
    await sleep(150);
    check(await evalJS('return window.__JP_TEST__.getState().settings.sound === false;'), 'efek suara bisa dimatikan');
    await evalJS('document.querySelector("[data-action=toggle-sound]").click(); return true;');
    await sleep(150);
    await evalJS('document.querySelector("[data-action=toggle-voice]").click(); return true;');
    await sleep(150);
    check(await evalJS('return window.__JP_TEST__.getState().settings.voice === false;'), 'suara bacaan bisa dimatikan');
    await evalJS('document.querySelector("[data-action=toggle-voice]").click(); return true;');
    await sleep(150);
    check(await evalJS('return window.__JP_TEST__.getState().settings.voice === true;'), 'suara bacaan bisa dinyalakan lagi');

    // tambah anak kedua: Bima, 8 tahun, 🦁
    await evalJS('document.getElementById("add-name").value = ""; document.getElementById("form-add-child").requestSubmit(); return true;');
    await sleep(150);
    check(await evalJS('return document.getElementById("add-error").textContent.length > 0 && window.__JP_TEST__.getState().children.length === 1;'), 'tambah anak dengan nama kosong ditolak');
    await evalJS('document.getElementById("add-name").value="Bima"; document.getElementById("add-age").value="8"; document.querySelector(".avatar-btn[data-action=add-avatar][data-avatar=\\"🦁\\"]").click(); document.getElementById("form-add-child").requestSubmit(); return true;');
    await sleep(300);
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(st.children.length === 2 && st.children[1].name === 'Bima' && st.children[1].age === 8 && st.children[1].avatar === '🦁' && st.activeChildId === st.children[1].id, 'anak kedua (Bima, 8, 🦁) ditambahkan dan jadi aktif', st.children);
    check(await evalJS('return document.querySelectorAll(".summary-card").length === 2 && document.querySelectorAll(".summary-card")[1].classList.contains("is-active");'), 'ringkasan menampilkan 2 anak, Bima aktif');
    check(await evalJS('return document.querySelector(".summary-card.is-active").textContent.indexOf("Belum bermain hari ini") >= 0;'), 'Bima belum punya progres hari ini (terpisah dari Alya)');

    // tutup dasbor → beranda Bima (band B), mulai misi → waktu berkurang saat bermain
    await evalJS('document.querySelector("[data-action=close-parent]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return window.location.hash === "#/home" && document.querySelector(".who strong").textContent === "Bima" && document.querySelector(".chip--band").textContent.indexOf("Siaga") >= 0;'), 'beranda berganti ke Bima dengan band Siaga • 7–8 tahun');
    check(await evalJS('return document.querySelector(".hero-stats").textContent.indexOf("0") >= 0 && document.querySelector(".world-card[data-id=numbers] .stars-mini").textContent.indexOf("0/9") >= 0;'), 'progres Bima mulai dari nol');
    check(await evalJS('return window.__JP_TEST__.runtime.session === null && window.__JP_TEST__.runtime.parentUnlocked === false;'), 'keluar dasbor mengunci ulang area orang tua');
    await shot('m-home-bima');
    // bermain 3 detik → waktu berkurang 3 detik
    const before = await evalJS('var t=window.__JP_TEST__; return t.remainingSec(t.getState().children[1].id);');
    await evalJS('document.querySelector(".hero-btn").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    check(await evalJS('return window.__JP_TEST__.runtime.session.band === "B" && window.__JP_TEST__.runtime.session.childId === window.__JP_TEST__.getState().children[1].id;'), 'misi Bima memakai band B');
    await sleep(3300);
    const after = await evalJS('var t=window.__JP_TEST__; return t.remainingSec(t.getState().children[1].id);');
    check(before - after >= 2 && before - after <= 5, 'timer mengurangi sisa waktu saat berada di layar misi (' + before + ' → ' + after + ')');

    console.log('\n== Fase 8: kelola anak & reset ==');
    // buka dasbor lagi (gerbang → benar)
    await evalJS('window.__JP_TEST__.go("#/home"); return true;');
    await waitFor('document.querySelector(".screen--home")');
    await evalJS('document.querySelector("[data-action=open-parent]").click(); return true;');
    await waitFor('document.querySelector(".gate-card")');
    let g3 = await evalJS('return window.__JP_TEST__.runtime.gate.answer;');
    await evalJS('document.getElementById("gate-answer").value="' + g3 + '"; document.getElementById("form-gate").requestSubmit(); return true;');
    await waitFor('document.querySelector(".screen--parent")');
    // aktifkan Alya
    await evalJS('document.querySelector("[data-action=activate-child]").click(); return true;');
    await sleep(250);
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(st.activeChildId === cid, 'tombol "Jadikan aktif" berpindah ke Alya');
    // hapus Alya: harus konfirmasi dua langkah, bisa batal
    await evalJS('document.querySelector(".child-row [data-action=delete-child]").click(); return true;');
    await sleep(200);
    check(await evalJS('return !!document.querySelector(".confirm-box [data-action=delete-confirm]") && window.__JP_TEST__.getState().children.length === 2;'), 'hapus profil butuh konfirmasi (belum langsung terhapus)');
    await evalJS('document.querySelector(".confirm-box [data-action=delete-cancel]").click(); return true;');
    await sleep(200);
    check(await evalJS('return !document.querySelector(".confirm-box [data-action=delete-confirm]") && window.__JP_TEST__.getState().children.length === 2;'), 'batal hapus mempertahankan 2 profil');
    await evalJS('document.querySelector(".child-row [data-action=delete-child]").click(); return true;');
    await sleep(200);
    await evalJS('document.querySelector(".confirm-box [data-action=delete-confirm]").click(); return true;');
    await sleep(300);
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(st.children.length === 1 && st.children[0].name === 'Bima' && st.activeChildId === st.children[0].id, 'Alya terhapus, tersisa Bima dan menjadi aktif');
    check(Object.keys(st.progress).length === 0 && !st.progress[cid], 'progres anak yang dihapus ikut dibersihkan');
    check(await evalJS('return document.querySelectorAll(".child-row [data-action=delete-child]").length === 0;'), 'tombol hapus disembunyikan untuk anak terakhir');
    // tambah ulang Alya untuk lanjut uji
    await evalJS('document.getElementById("add-name").value="Alya"; document.getElementById("add-age").value="7"; document.getElementById("form-add-child").requestSubmit(); return true;');
    await sleep(300);
    check(await evalJS('return window.__JP_TEST__.getState().children.length === 2;'), 'tambah ulang Alya berhasil');
    // reset semua: dua langkah
    await evalJS('document.querySelector("[data-action=reset-all]").click(); return true;');
    await sleep(200);
    check(await evalJS('return !!document.querySelector(".confirm-box [data-action=reset-confirm]") && window.__JP_TEST__.getState().children.length === 2;'), 'hapus semua data butuh konfirmasi');
    await evalJS('document.querySelector(".confirm-box [data-action=reset-cancel]").click(); return true;');
    await sleep(200);
    check(await evalJS('return window.__JP_TEST__.getState().children.length === 2;'), 'batal reset mempertahankan data');
    await evalJS('document.querySelector("[data-action=reset-all]").click(); return true;');
    await sleep(200);
    await evalJS('document.querySelector(".confirm-box [data-action=reset-confirm]").click(); return true;');
    await waitFor('document.querySelector(".onboard-card")');
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(st.children.length === 0 && Object.keys(st.progress).length === 0 && st.settings.limitMin === 20, 'reset total: state kembali ke awal', { c: st.children.length, lim: st.settings.limitMin });
    check(await evalJS('return window.location.hash === "#/onboarding";'), 'setelah reset kembali ke onboarding');

    console.log('\n== Fase 9: persistensi reload + service worker + offline ==');
    await evalJS('window.__JP_TEST__.go("#/gerbang"); return true;');
    await sleep(300);
    check(await evalJS('return window.location.hash === "#/onboarding";'), 'gerbang tanpa profil anak tetap diarahkan ke onboarding');
    await evalJS('document.getElementById("ob-name").value="Alya"; document.getElementById("ob-age").value="7"; document.getElementById("form-onboard").requestSubmit(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return document.querySelector(".chip--band").textContent.indexOf("Siaga") >= 0;'), 'onboarding ulang: Alya (7) → band Siaga');
    // tunggu service worker siap
    const swReady = await evalJS('return navigator.serviceWorker.ready.then(function(reg){ return !!reg.active; }).catch(function(e){ return "err:"+e.message; });');
    check(swReady === true, 'service worker aktif mengontrol halaman');
    await sleep(600);
    const cacheInfo = await evalJS('return caches.keys().then(function(keys){ if(!keys.length) return {keys:keys, n:0}; return caches.open(keys[0]).then(function(c){ return c.keys(); }).then(function(reqs){ return { keys: keys, n: reqs.length, urls: reqs.map(function(r){ return r.url.replace(location.origin, ""); }) }; }); });');
    check(cacheInfo.keys && cacheInfo.keys.some(function (k) { return /^jelajah-pintar-v\d+$/.test(k); }) && cacheInfo.n >= 18, 'cache offline berisi app shell lengkap (' + cacheInfo.n + ' entri)', cacheInfo.urls);
    // reload saat online → data localStorage bertahan
    await reload();
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return document.querySelector(".who strong").textContent === "Alya" && window.__JP_TEST__.getState().children.length === 1;'), 'reload: profil & data localStorage bertahan');

    // offline: reload harus tetap memuat aplikasi dari cache
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    let offlineOk = true;
    try {
      await reload();
      await waitFor('document.querySelector(".screen--home")', 9000);
    } catch (e) { offlineOk = false; }
    check(offlineOk, 'OFFLINE: reload tetap memuat aplikasi dari cache service worker');
    if (offlineOk) {
      check(await evalJS('return document.querySelector(".who strong").textContent === "Alya" && document.querySelectorAll(".world-card").length === 5;'), 'OFFLINE: beranda & 5 dunia tetap berfungsi');
      // mulai misi saat offline
      await evalJS('document.querySelector(".hero-btn").click(); return true;');
      await waitFor('document.querySelector(".screen--mission")');
      check(await evalJS('return document.getElementById("q-prompt").textContent.trim().length > 3 && document.querySelectorAll(".opt").length >= 2;'), 'OFFLINE: misi & soal tetap berjalan');
      await shot('m-offline-mission');
    }
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

    console.log('\n== Fase 10: desktop 1280x900 + tablet 768 ==');
    await setViewport(1280, 900, false);
    await nav(base + '?test=1');
    await waitFor('document.querySelector(".screen--home")');
    await sleep(250);
    let lay = await evalJS('var cards=[].slice.call(document.querySelectorAll(".world-card")); var tops=cards.map(function(c){return Math.round(c.getBoundingClientRect().top);}); var ws=cards.map(function(c){return Math.round(c.getBoundingClientRect().width);}); return { tops:tops, ws:ws, sw:document.documentElement.scrollWidth, iw:window.innerWidth, heroW:Math.round(document.querySelector(".hero").getBoundingClientRect().width) };');
    check(new Set(lay.tops).size === 1, 'desktop: 5 kartu dunia dalam satu baris', lay.tops);
    check(lay.sw <= lay.iw, 'desktop: tanpa overflow horizontal', { sw: lay.sw, iw: lay.iw });
    await shot('d-home');
    await evalJS('document.querySelector(".world-card[data-id=language]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    lay = await evalJS('var m=[].slice.call(document.querySelectorAll(".mission-card")); return { tops:m.map(function(c){return Math.round(c.getBoundingClientRect().top);}), sw:document.documentElement.scrollWidth, iw:window.innerWidth };');
    check(new Set(lay.tops).size === 1 && lay.sw <= lay.iw, 'desktop: 3 kartu misi satu baris tanpa overflow', lay);
    await shot('d-world');
    await evalJS('document.querySelector(".mission-card [data-action=start-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    await sleep(400);
    lay = await evalJS('var card=document.querySelector(".prompt-card").getBoundingClientRect(); var opts=[].slice.call(document.querySelectorAll(".opt")).map(function(o){var r=o.getBoundingClientRect(); return {x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height)};}); return { cardW:Math.round(card.width), opts:opts, sw:document.documentElement.scrollWidth, iw:window.innerWidth, fs:getComputedStyle(document.getElementById("q-prompt")).fontSize };');
    check(lay.sw <= lay.iw && lay.cardW <= 780, 'desktop: layar misi rapi & terpusat', { cardW: lay.cardW });
    check(lay.opts.every(o => o.h >= 44), 'opsi jawaban tinggi >= 44px (mudah disentuh)', lay.opts.map(o => o.h));
    await shot('d-mission');
    // jawab satu untuk lihat umpan balik desktop
    await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[(s.questions[0].answer+1)%s.questions[0].options.length].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    await shot('d-feedback');
    // dasbor desktop
    await evalJS('window.__JP_TEST__.go("#/home"); return true;');
    await waitFor('document.querySelector(".screen--home")');
    await evalJS('document.querySelector("[data-action=open-parent]").click(); return true;');
    await waitFor('document.querySelector(".gate-card")');
    let g4 = await evalJS('return window.__JP_TEST__.runtime.gate.answer;');
    await evalJS('document.getElementById("gate-answer").value="' + g4 + '"; document.getElementById("form-gate").requestSubmit(); return true;');
    await waitFor('document.querySelector(".screen--parent")');
    await sleep(250);
    lay = await evalJS('var p=[].slice.call(document.querySelectorAll(".panel")).map(function(c){var r=c.getBoundingClientRect(); return {x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width)};}); return { panels:p, sw:document.documentElement.scrollWidth, iw:window.innerWidth };');
    check(lay.sw <= lay.iw, 'desktop: dasbor orang tua tanpa overflow', { sw: lay.sw, iw: lay.iw });
    await shot('d-parent-full', true);

    // tablet 768
    await setViewport(768, 1024, true);
    await nav(base + '?test=1');
    await waitFor('document.querySelector(".screen--home")');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'tablet 768: beranda tanpa overflow', ov);
    await shot('t-home');

    // layar kecil 360
    await setViewport(360, 640, true);
    await nav(base + '?test=1');
    await waitFor('document.querySelector(".screen--home")');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'ponsel kecil 360: beranda tanpa overflow', ov);
    await evalJS('document.querySelector(".hero-btn").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'ponsel kecil 360: layar misi tanpa overflow', ov);
    await shot('s-mission');

    console.log('\n== Fase 11: file:// (tanpa server) ==');
    await setViewport(390, 844, true);
    const fileUrl = 'file:///' + ROOT.replace(/\\/g, '/') + '/index.html?test=1';
    await nav(fileUrl);
    await waitFor('document.querySelector(".onboard-card") || document.querySelector(".screen--home")', 9000);
    check(await evalJS('return location.protocol === "file:";'), 'file://: protokol file: terbuka');
    if (await evalJS('return !!document.querySelector(".onboard-card");')) {
      await evalJS('document.getElementById("ob-name").value="Alya"; document.getElementById("ob-age").value="5"; document.getElementById("form-onboard").requestSubmit(); return true;');
      await waitFor('document.querySelector(".screen--home")');
    }
    check(await evalJS('return !!document.querySelector(".hero-mascot") && document.querySelector(".hero-mascot").naturalWidth > 0;'), 'file://: aplikasi & maskot termuat');
    await evalJS('return document.fonts.ready.then(function(){return true;});');
    check(await evalJS('return document.fonts.check("20px Fredoka") && document.fonts.check("16px Nunito");'), 'file://: font termuat');
    await evalJS('document.querySelector(".hero-btn").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[s.questions[0].answer].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    check(await evalJS('return document.querySelector(".feedback-card") && !document.querySelector(".feedback-card").classList.contains("is-no");'), 'file://: menjawab soal berfungsi');
    await shot('f-mission');

    console.log('\n== Fase 12: pilih pemain, avatar jagoan, pertarungan, kartu jagoan, tantangan harian ==');
    const battleInfo = () => evalJS('var s=window.__JP_TEST__.runtime.session; var hp=document.getElementById("enemy-hp"); var bb=document.querySelector(".battle-bar"); var f=(document.querySelector(".feedback-card strong")||{}).textContent||""; return { hp: hp ? Number(hp.getAttribute("aria-valuenow")) : null, hpText: (document.getElementById("enemy-hp-text")||{}).textContent||"", combo: (document.querySelector(".combo-line")||{}).textContent||"", title: f.trim(), no: !!(document.querySelector(".feedback-card.is-no")), ko: !!(bb && bb.querySelector(".fighter--enemy.is-ko")), hit: !!(bb && bb.querySelector(".fighter--enemy.is-hit")), ult: !!(bb && bb.querySelector(".dmg-float.is-ult")), block: !!(bb && bb.querySelector(".fighter--enemy.is-block")), bonus: s ? s.bonus : null, sessionHp: s ? s.hp : null };');
    const clickNext = async () => { await evalJS('document.getElementById("btn-next").click(); return true;'); await sleep(220); };
    const answerCurrentCorrect = async () => {
      const info = await currentKindInfo();
      if (info.kind === 'game') {
        const ok = await evalJS(gameSolveJs(info.game, info.nGame, true));
        if (!ok) throw new Error('elemen game tidak ditemukan saat answerCurrentCorrect');
      } else {
        await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[s.questions[s.idx].answer].click(); return true;');
      }
      await waitFor('document.getElementById("btn-next")');
    };
    await setViewport(390, 844, true);
    await nav(base + '?test=1');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return !document.querySelector(".screen--players") && !document.querySelector("[data-action=switch-player]");'), '1 anak: tanpa layar pilih pemain & tanpa tombol ganti pemain');
    const alyaId = await evalJS('return window.__JP_TEST__.getState().children[0].id;');
    // tambah anak kedua lewat dasbor orang tua dengan avatar jagoan
    await evalJS('document.querySelector("[data-action=open-parent]").click(); return true;');
    await waitFor('document.querySelector(".gate-card")');
    let g5 = await evalJS('return window.__JP_TEST__.runtime.gate.answer;');
    await evalJS('document.getElementById("gate-answer").value="' + g5 + '"; document.getElementById("form-gate").requestSubmit(); return true;');
    await waitFor('document.querySelector(".screen--parent")');
    check(await evalJS('return document.querySelectorAll(".avatar-btn[data-action=add-avatar][data-avatar^=\\"hero:\\"]").length === 6;'), 'form tambah anak memuat 6 pilihan avatar jagoan orisinal');
    await evalJS('document.getElementById("add-name").value="Bima"; document.getElementById("add-age").value="8"; document.querySelector(".avatar-btn[data-action=add-avatar][data-avatar=\\"hero:hikari\\"]").click(); document.getElementById("form-add-child").requestSubmit(); return true;');
    await sleep(350);
    st = await evalJS('return window.__JP_TEST__.getState();');
    const bimaId = st.children[1].id;
    check(st.children.length === 2 && st.children[1].avatar === 'hero:hikari' && st.activeChildId === bimaId, 'Bima (8) ditambahkan dengan avatar jagoan Ksatria Cahaya');
    check(await evalJS('return document.querySelectorAll(".summary-card .avatar--hero svg").length === 1 && document.querySelectorAll(".child-row .avatar--hero svg").length === 1;'), 'avatar jagoan tampil sebagai SVG di ringkasan & daftar anak');
    await evalJS('document.querySelector("[data-action=close-parent]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return !!document.querySelector(".who .avatar--hero svg") && document.querySelector(".who strong").textContent === "Bima";'), 'beranda Bima menampilkan avatar jagoan SVG');
    // buka ulang aplikasi dengan 2 anak → layar pilih pemain
    await reload();
    await waitFor('document.querySelector(".screen--players")');
    check(await evalJS('return location.hash === "#/pemain";'), 'buka ulang aplikasi (2 anak) → layar #/pemain');
    const plInfo = await evalJS('var cs=[].slice.call(document.querySelectorAll(".player-card")); return { n:cs.length, names:cs.map(function(c){return c.querySelector(".player-card__name").textContent;}), active:cs.filter(function(c){return c.classList.contains("is-active");}).map(function(c){return c.querySelector(".player-card__name").textContent;}), svg:!!document.querySelector(".player-card .avatar--hero svg"), logo:(document.querySelector(".players-logo")||{}).naturalWidth||0 };');
    check(plInfo.n === 2 && plInfo.names.join(',') === 'Alya,Bima' && plInfo.active.join(',') === 'Bima' && plInfo.svg && plInfo.logo > 0, '2 kartu pemain (Alya, Bima aktif), avatar jagoan & Kiko tampil', plInfo);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'layar pilih pemain tanpa overflow', ov);
    await shot('m-players');
    await evalJS('var cs=[].slice.call(document.querySelectorAll(".player-card")); cs.find(function(c){return c.querySelector(".player-card__name").textContent==="Alya";}).click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return window.__JP_TEST__.getState().activeChildId === "' + alyaId + '" && document.querySelector(".who strong").textContent === "Alya" && !!document.querySelector("[data-action=switch-player]");'), 'pilih Alya di layar pemain → beranda Alya + tombol ganti pemain muncul');
    await evalJS('document.querySelector("[data-action=switch-player]").click(); return true;');
    await waitFor('document.querySelector(".screen--players")');
    await evalJS('var cs=[].slice.call(document.querySelectorAll(".player-card")); cs.find(function(c){return c.querySelector(".player-card__name").textContent==="Bima";}).click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    const featInfo = await evalJS('return { who:document.querySelector(".who strong").textContent, daily:!!document.querySelector(".daily-card"), dailyText:(document.querySelector(".daily-card")||{}).textContent||"", squad:!!document.querySelector(".squad-card"), level:(document.getElementById("hero-level")||{}).textContent||"" };');
    check(featInfo.who === 'Bima' && featInfo.daily && featInfo.dailyText.indexOf('Belum dimainkan hari ini') >= 0, 'beranda Bima: kartu Tantangan Harian "Belum dimainkan hari ini"', featInfo.dailyText);
    check(featInfo.squad && featInfo.level.indexOf('Lv') >= 0 && featInfo.level.indexOf('1') >= 0 && featInfo.level.indexOf('Penjelajah Baru') >= 0, 'beranda Bima: kartu Kartu Jagoan & level Kiko Lv 1 • Penjelajah Baru', featInfo.level);
    await shot('m-home-features');

    // B. Pertarungan: musuh Si Acak (Angka • Pemanasan)
    await evalJS('window.__JP_TEST__.go("#/dunia/numbers"); return true;');
    await waitFor('document.querySelector(".screen--world")');
    await evalJS('document.querySelectorAll(".mission-card")[0].querySelector("[data-action=start-mission]").click(); return true;');
    await waitFor('document.querySelector(".battle-bar")');
    let bInfo = await battleInfo();
    check(bInfo.hp === 100 && bInfo.hpText === 'HP 100/100' && !bInfo.block, 'pertarungan dimulai: HP musuh 100/100', bInfo);
    check(await evalJS('return document.querySelector(".fighter--enemy .fighter__meta strong").textContent === "Si Acak" && !!document.querySelector(".fighter--hero .avatar--sm svg");'), 'musuh "Si Acak" & avatar jagoan tampil di bilah pertarungan');
    check(await evalJS('return document.querySelector(".combo-line").textContent.indexOf("Ayo serang") >= 0;'), 'kombo awal 0');
    await evalJS('var s=window.__JP_TEST__.runtime.session; var q=s.questions[0]; document.querySelectorAll(".opt")[(q.answer+1)%q.options.length].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    let bW = await battleInfo();
    check(bW.no && WRONG_PREFIX.some(p => bW.title.indexOf(p) === 0) && bW.hp === 100 && bW.block && bW.combo.indexOf('Ayo serang') >= 0, 'jawaban salah: musuh menahan serangan (HP tetap 100, kombo reset)', bW);
    await clickNext();
    await answerCurrentCorrect();
    let b1 = await battleInfo();
    check(!b1.no && OK_PREFIX.some(p => b1.title.indexOf(p) === 0) && b1.hp === 85 && b1.hpText === 'HP 85/100' && b1.combo.indexOf('Kombo ×1') >= 0 && b1.hit, 'jawaban benar: serangan −15 (HP 85), kombo ×1', b1);
    await shot('m-battle');
    await clickNext();
    await answerCurrentCorrect();
    let b2 = await battleInfo();
    check(b2.hp === 70 && b2.combo.indexOf('Kombo ×2') >= 0 && b2.title.indexOf('Kilat') < 0, 'kombo ×2: HP 70, belum Serangan Kilat', b2);
    await clickNext();
    const g12 = await evalJS('return { sort: !!document.querySelector(".game--sort"), slots: document.querySelectorAll(".sort-slot").length, pool: document.querySelectorAll(".sort-pool .sort-tile").length, hint: (document.querySelector(".game-hint")||{}).textContent||"" };');
    check(g12.sort && g12.slots === 3 && g12.pool === 3 && g12.hint.indexOf('Seret') >= 0, 'soal ke-4 misi (band B): game susun angka — 3 kotak, 3 kartu, petunjuk seret', g12);
    await shot('m-battle-game');
    await answerCurrentCorrect();
    let b3 = await battleInfo();
    check(b3.hp === 30 && b3.title.indexOf('Serangan Kilat') >= 0 && b3.ult && b3.combo.indexOf('Kombo ×3') >= 0, 'kombo ×3 → Serangan Kilat! (−40 → HP 30)', b3);
    await shot('m-battle-ult');
    await clickNext();
    await answerCurrentCorrect();
    let b4 = await battleInfo();
    check(b4.hp === 15 && b4.combo.indexOf('Kombo ×4') >= 0, 'kombo ×4: HP 15', b4);
    await clickNext();
    await answerCurrentCorrect();
    let b5 = await battleInfo();
    check(b5.hp === 0 && b5.ko && b5.hpText.indexOf('Kalah') >= 0 && b5.title.indexOf('Musuh kalah') >= 0, 'HP 0 → musuh kalah (dan skor kita tidak berkurang)', b5);
    await shot('m-battle-ko');
    await clickNext();
    await answerCurrentCorrect();
    let b6 = await battleInfo();
    check(b6.hp === 0 && b6.title.indexOf('Musuh sudah kalah') >= 0 && b6.sessionHp === 0, 'setelah musuh kalah: jawaban benar tetap dihitung, HP tetap 0', b6);
    await clickNext();
    await answerCurrentCorrect();
    await clickNext();
    await waitFor('document.querySelector(".screen--result")');
    const brInfo = await evalJS('return { win:!!document.querySelector(".battle-result.is-win"), battleText:(document.querySelector(".battle-result")||{}).textContent||"", xp:(document.getElementById("xp-result")||{}).textContent||"", levelUp:!!document.querySelector(".levelup-banner"), stars:document.querySelectorAll(".stars-big .star.is-on").length, score:document.querySelector(".result-score").textContent };');
    st = await evalJS('return window.__JP_TEST__.getState();');
    check(brInfo.win && brInfo.battleText.indexOf('Musuh dikalahkan') >= 0 && brInfo.stars === 2 && brInfo.score.indexOf('7') >= 0, 'hasil: banner "Musuh dikalahkan" + 2 bintang (7/8)', brInfo);
    check(brInfo.xp.indexOf('+90 XP') >= 0 && brInfo.xp.indexOf('Level 1') >= 0 && !brInfo.levelUp, 'hasil: +90 XP (70 benar + 15 kalahkan musuh + 5 kombo), belum naik level', brInfo.xp);
    check(st.hero[bimaId] && st.hero[bimaId].xp === 90, 'XP tersimpan di state.hero untuk Bima', st.hero);
    await sleep(350);
    await shot('m-result-battle');
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    await evalJS('document.querySelector("[data-action=home]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('var t=document.getElementById("hero-level").textContent; return t.indexOf("Lv") >= 0 && t.indexOf("Penjelajah Baru") >= 0 && t.indexOf("90/100 XP") >= 0;'), 'beranda: level Kiko & XP 90/100 XP tampil', await evalJS('return document.getElementById("hero-level").textContent;'));

    // C. Kartu Jagoan
    await evalJS('document.querySelector("[data-action=open-cards]").click(); return true;');
    await waitFor('document.querySelector(".screen--cards")');
    let cardsInfo = await evalJS('var cs=[].slice.call(document.querySelectorAll(".hero-card")); return { n:cs.length, locked:cs.filter(function(c){return c.classList.contains("is-locked");}).length, disabledLocked:cs.filter(function(c){return c.classList.contains("is-locked") && c.disabled;}).length, bonus:document.querySelector(".squad-bonus").textContent, head:document.querySelector(".squad-panel__head strong").textContent, syn:document.querySelector(".syn-row").textContent };');
    check(cardsInfo.n === 9 && cardsInfo.locked === 8 && cardsInfo.disabledLocked === 8, 'Kartu Jagoan: 9 kartu, 8 terkunci (butuh bintang)', cardsInfo);
    check(cardsInfo.head.indexOf('0/3') >= 0 && cardsInfo.bonus.indexOf('+0') >= 0, 'pasukan kosong: 0/3, bonus +0', cardsInfo);
    await evalJS('document.querySelector(".hero-card[data-id=kiko]").click(); return true;');
    await sleep(250);
    check(await evalJS('var s=window.__JP_TEST__.getState(); return s.squad["' + bimaId + '"] && s.squad["' + bimaId + '"].join(",") === "kiko" && document.querySelectorAll(".hero-card.is-picked").length === 1 && document.querySelector(".squad-panel__head strong").textContent.indexOf("1/3") >= 0;'), 'pilih kartu Kiko → tersimpan & pasukan 1/3');
    await shot('m-cards');
    await evalJS('var t=window.__JP_TEST__; var s=t.getState(); var b=s.progress["' + bimaId + '"]["B"]; b.numbers["2"]={stars:3,best:8,done:true,plays:1,lastPlayed:Date.now()}; b.numbers["3"]={stars:3,best:8,done:true,plays:1,lastPlayed:Date.now()}; b.language=b.language||{}; b.language["1"]={stars:3,best:8,done:true,plays:1,lastPlayed:Date.now()}; t.save(); t.handleRoute(); return true;');
    await sleep(250);
    cardsInfo = await evalJS('var cs=[].slice.call(document.querySelectorAll(".hero-card")); return { locked:cs.filter(function(c){return c.classList.contains("is-locked");}).length, stars:document.querySelector(".stars-total").textContent };');
    check(cardsInfo.locked === 5 && cardsInfo.stars.indexOf('11') >= 0, 'dengan 11 bintang: 4 kartu terbuka, 5 terkunci', cardsInfo);
    await evalJS('document.querySelector(".hero-card[data-id=hikari]").click(); return true;');
    await sleep(220);
    await evalJS('document.querySelector(".hero-card[data-id=naga]").click(); return true;');
    await sleep(250);
    const sqInfo = await evalJS('var t=window.__JP_TEST__; var s=t.getState(); return { squad:s.squad["' + bimaId + '"], picked:document.querySelectorAll(".hero-card.is-picked").length, ready:document.querySelector(".squad-panel").classList.contains("is-ready"), bonus:document.querySelector(".squad-bonus").textContent, syn:document.querySelector(".syn-row").textContent };');
    check(sqInfo.squad && sqInfo.squad.join(',') === 'kiko,hikari,naga' && sqInfo.picked === 3 && sqInfo.ready, '3 kartu dipilih (Kiko, Ksatria Cahaya, Naga Angka) → pasukan siap', sqInfo.squad);
    check(sqInfo.bonus.indexOf('+15') >= 0 && sqInfo.syn.indexOf('Petualang ×3 (+10)') >= 0 && sqInfo.syn.indexOf('Cahaya ×2 (+5)') >= 0, 'sinergi: Petualang ×3 (+10) + Cahaya ×2 (+5) = bonus +15', { bonus: sqInfo.bonus, syn: sqInfo.syn });
    await shot('m-cards-ready');
    // bonus berlaku di pertarungan
    await evalJS('window.__JP_TEST__.go("#/misi/numbers/1"); return true;');
    await waitFor('document.querySelector(".battle-bar")');
    check(await evalJS('var s=window.__JP_TEST__.runtime.session; var sc=document.querySelector(".squad-chips"); return s.bonus === 15 && !!sc && sc.textContent.indexOf("+15") >= 0 && sc.querySelectorAll(".squad-chip").length === 3;'), 'misi memakai bonus pasukan +15 (3 chip kartu di bilah pertarungan)');
    await answerCurrentCorrect();
    let bs = await battleInfo();
    check(bs.hp === 70 && bs.title.indexOf('Serangan kena') >= 0, 'serangan dengan bonus kartu: −30 (15 dasar + 15 sinergi) → HP 70', bs);
    await shot('m-battle-squad');
    await evalJS('document.querySelector("[data-action=leave-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    await evalJS('document.querySelector("[data-action=home]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');

    // band A: kartu disembunyikan
    await evalJS('document.querySelector("[data-action=switch-player]").click(); return true;');
    await waitFor('document.querySelector(".screen--players")');
    await evalJS('var cs=[].slice.call(document.querySelectorAll(".player-card")); cs.find(function(c){return c.querySelector(".player-card__name").textContent==="Alya";}).click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return document.querySelector(".who strong").textContent === "Alya" && !!document.querySelector(".squad-card") && !!document.querySelector(".daily-card");'), 'Alya (7, band Siaga) melihat Kartu Jagoan & Tantangan Harian');
    await evalJS('var t=window.__JP_TEST__; var s=t.getState(); s.children.find(function(c){return c.id==="' + alyaId + '";}).age=5; t.setState(s); return true;');
    await sleep(300);
    check(await evalJS('return document.querySelector(".chip--band").textContent.indexOf("Pemula") >= 0 && !document.querySelector(".squad-card") && !!document.querySelector(".daily-card");'), 'usia 5 (band A/Pemula): Kartu Jagoan disembunyikan, Tantangan Harian tetap ada');
    await evalJS('window.__JP_TEST__.go("#/kartu"); return true;');
    await sleep(350);
    check(await evalJS('return location.hash === "#/home" && !!document.querySelector(".screen--home");'), 'akses #/kartu untuk band A dialihkan ke beranda');
    await evalJS('var t=window.__JP_TEST__; var s=t.getState(); s.children.find(function(c){return c.id==="' + alyaId + '";}).age=7; t.setState(s); return true;');
    await sleep(250);
    await evalJS('document.querySelector("[data-action=switch-player]").click(); return true;');
    await waitFor('document.querySelector(".screen--players")');
    await evalJS('var cs=[].slice.call(document.querySelectorAll(".player-card")); cs.find(function(c){return c.querySelector(".player-card__name").textContent==="Bima";}).click(); return true;');
    await waitFor('document.querySelector(".screen--home")');

    // D. Tantangan Harian
    await evalJS('document.querySelector(".daily-card").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    const d1 = await evalJS('var s=window.__JP_TEST__.runtime.session; return { daily:s.daily, n:s.questions.length, worlds:s.questions.map(function(q){return q.worldId;}), prompts:s.questions.map(function(q){return q.prompt;}), title:document.querySelector(".mission-title").textContent, enemy:document.querySelector(".fighter--enemy .fighter__meta strong").textContent, hash:location.hash };');
    check(d1.hash === '#/harian' && d1.daily === true && d1.n === 8, 'Tantangan Harian: rute #/harian, 8 soal, mode daily', { hash: d1.hash, daily: d1.daily, n: d1.n });
    check(new Set(d1.worlds).size >= 4 && d1.title.indexOf('Tantangan Harian') >= 0, 'soal campuran dari ' + new Set(d1.worlds).size + ' dunia & judul "Tantangan Harian"', d1.worlds);
    check(d1.enemy.indexOf('Harian') >= 0 && d1.enemy !== 'Si Acak', 'musuh harian spesial: ' + d1.enemy);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'layar Tantangan Harian tanpa overflow', ov);
    await shot('m-daily');
    await evalJS('document.querySelector("[data-action=leave-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return location.hash === "#/home";'), 'keluar Tantangan Harian kembali ke beranda');
    await evalJS('document.querySelector(".daily-card").click(); return true;');
    await waitFor('document.querySelector(".screen--mission")');
    const d2 = await evalJS('var s=window.__JP_TEST__.runtime.session; return s.questions.map(function(q){return q.prompt;});');
    check(JSON.stringify(d1.prompts) === JSON.stringify(d2), 'soal Tantangan Harian sama persis saat dibuka ulang di hari yang sama (deterministik)');
    await answerRest(8, true);
    await waitFor('document.querySelector(".screen--result")');
    const drInfo = await evalJS('return { eyebrow:document.querySelector(".result-card .eyebrow").textContent, win:!!document.querySelector(".battle-result.is-win"), stars:document.querySelectorAll(".stars-big .star.is-on").length, xp:(document.getElementById("xp-result")||{}).textContent||"", levelUp:(document.querySelector(".levelup-banner")||{}).textContent||"", cont:(document.querySelector("[data-action=result-continue]")||{}).textContent||"" };');
    st = await evalJS('return window.__JP_TEST__.getState();');
    const todayK = await evalJS('return window.__JP_TEST__.todayKey();');
    check(drInfo.eyebrow.indexOf('Tantangan Harian') >= 0 && drInfo.win && drInfo.stars === 3 && drInfo.cont.indexOf('Beranda') >= 0, 'hasil Tantangan Harian: 8/8 → 3 bintang, musuh kalah, tombol "Kembali ke Beranda"', { eb: drInfo.eyebrow, cont: drInfo.cont });
    check(drInfo.xp.indexOf('+120 XP') >= 0 && drInfo.levelUp.indexOf('Level naik') >= 0 && drInfo.levelUp.indexOf('Level 3') >= 0 && drInfo.levelUp.indexOf('Petarung Tangguh') >= 0, 'XP +120 → naik ke Level 3 • Petarung Tangguh + banner level naik', { xp: drInfo.xp, lv: drInfo.levelUp });
    check(st.hero[bimaId] && st.hero[bimaId].xp === 210, 'total XP Bima 210', st.hero[bimaId]);
    check(st.daily[bimaId] && st.daily[bimaId].date === todayK && st.daily[bimaId].best === 8 && st.daily[bimaId].stars === 3 && st.daily[bimaId].plays === 1, 'rekor Tantangan Harian tersimpan (8/8, 3 bintang, 1x main)', st.daily[bimaId]);
    await sleep(400);
    await shot('m-result-daily');
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    check(await evalJS('return location.hash === "#/home" && document.querySelector(".daily-card").classList.contains("is-done") && document.querySelector(".daily-card").textContent.indexOf("8/8") >= 0 && document.querySelector(".daily-card").textContent.indexOf("3 bintang") >= 0;'), 'beranda: kartu Tantangan Harian menampilkan hasil hari ini (8/8, 3 bintang)');
    const hlText = await evalJS('return document.getElementById("hero-level").textContent;');
    check(hlText.indexOf('Lv') >= 0 && hlText.indexOf('3') >= 0 && hlText.indexOf('Petarung Tangguh') >= 0 && hlText.indexOf('10/100 XP') >= 0, 'beranda: level Kiko Lv 3 • Petarung Tangguh (10/100 XP)', hlText);
    const gearInfo = await evalJS('return { on:[].slice.call(document.querySelectorAll(".kiko-gear .gear-chip.is-on")).map(function(c){return c.textContent.trim();}), locked:(document.querySelector(".kiko-gear .gear-chip.is-locked")||{}).textContent||"", album:(document.querySelector(".album-card")||{}).textContent||"" };');
    check(gearInfo.on.length === 2 && gearInfo.on.join('|').indexOf('Topi Petualang') >= 0 && gearInfo.on.join('|').indexOf('Syal Hangat') >= 0 && gearInfo.locked.indexOf('Lv 4') >= 0 && gearInfo.locked.indexOf('Jubah Petualang') >= 0, 'aksesori Kiko: Lv 3 membuka Topi Petualang & Syal Hangat, berikutnya terkunci di Lv 4 (Jubah Petualang)', gearInfo);
    check(gearInfo.album.indexOf('Album Stiker') >= 0 && gearInfo.album.indexOf('4/15 stiker') >= 0, 'beranda: kartu Album Stiker 4/15 (Angka 1–3 + Hutan Kata 1)', gearInfo.album);
    await shot('m-home-daily-done');

    console.log('\n== Fase 13: desktop — pilih pemain, kartu, pertarungan ==');
    await setViewport(1280, 900, false);
    await nav(base + '?test=1');
    await waitFor('document.querySelector(".screen--players")');
    ov = await overflow();
    check(ov.sw <= ov.iw, 'desktop: layar pilih pemain tanpa overflow', ov);
    await shot('d-players');
    await evalJS('var cs=[].slice.call(document.querySelectorAll(".player-card")); cs.find(function(c){return c.querySelector(".player-card__name").textContent==="Bima";}).click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    await sleep(250);
    lay = await evalJS('var f=document.querySelector(".home-features").getBoundingClientRect(); var d=document.querySelector(".daily-card").getBoundingClientRect(); var s=document.querySelector(".squad-card").getBoundingClientRect(); return { sameRow: Math.abs(d.top - s.top) < 2, fw: Math.round(f.width), sw: document.documentElement.scrollWidth, iw: window.innerWidth };');
    check(lay.sameRow && lay.sw <= lay.iw, 'desktop: kartu Tantangan Harian & Kartu Jagoan berdampingan tanpa overflow', lay);
    await shot('d-home-features');
    await evalJS('document.querySelector(".squad-card").click(); return true;');
    await waitFor('document.querySelector(".screen--cards")');
    await sleep(250);
    lay = await evalJS('var cs=[].slice.call(document.querySelectorAll(".hero-card")); var tops=cs.map(function(c){return Math.round(c.getBoundingClientRect().top);}); return { n:cs.length, rows:new Set(tops).size, sw:document.documentElement.scrollWidth, iw:window.innerWidth };');
    check(lay.n === 9 && lay.rows === 2 && lay.sw <= lay.iw, 'desktop: 9 kartu jagoan tersusun rapi (2 baris) tanpa overflow', lay);
    await shot('d-cards');
    await evalJS('document.querySelector("[data-action=home]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    await evalJS('window.__JP_TEST__.go("#/misi/numbers/1"); return true;');
    await waitFor('document.querySelector(".battle-bar")');
    await sleep(300);
    lay = await evalJS('var b=document.querySelector(".battle-bar").getBoundingClientRect(); var pc=document.querySelector(".prompt-card").getBoundingClientRect(); return { bw:Math.round(b.width), sw:document.documentElement.scrollWidth, iw:window.innerWidth, promptW:Math.round(pc.width) };');
    check(lay.sw <= lay.iw && lay.bw <= 780 && lay.promptW <= 780, 'desktop: bilah pertarungan sejajar prompt & tanpa overflow', lay);
    await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[s.questions[0].answer].click(); return true;');
    await waitFor('document.getElementById("btn-next")');
    await shot('d-battle');

    console.log('\n== Fase 14: narasi misi, variasi pujian, game seret & cocokkan, album stiker ==');
    await evalJS('document.querySelector("[data-action=leave-mission]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    // reset progres Angka 2 milik Bima agar stiker misi ini benar-benar baru didapat
    await evalJS('var t=window.__JP_TEST__; var s=t.getState(); delete s.progress["' + bimaId + '"]["B"].numbers["2"]; t.save(); return true;');
    await evalJS('window.__JP_TEST__.go("#/misi/numbers/2"); return true;');
    await waitFor('document.querySelector(".battle-bar")');
    await sleep(250);
    let nInfo = await evalJS('return { hash:location.hash, story:(document.querySelector(".story-banner")||{}).textContent||"", enemy:document.querySelector(".fighter--enemy .fighter__meta strong").textContent, idx:window.__JP_TEST__.runtime.session.idx };');
    check(nInfo.hash === '#/misi/numbers/2' && nInfo.idx === 0 && nInfo.story.indexOf('Raksasa Malas') >= 0 && nInfo.story.indexOf('jembatan') >= 0, 'soal pertama misi menampilkan narasi misi dengan nama musuh (Raksasa Malas)', nInfo.story);
    await shot('d-story');
    // pujian bervariasi di 3 soal pertama (pilihan ganda)
    const okTitles = [];
    for (let k = 0; k < 3; k++) {
      await evalJS('var s=window.__JP_TEST__.runtime.session; document.querySelectorAll(".opt")[s.questions[s.idx].answer].click(); return true;');
      await waitFor('document.getElementById("btn-next")');
      okTitles.push(await evalJS('return (document.querySelector(".feedback-card strong")||{}).textContent||"";'));
      if (k === 0) await clickNext();
      if (k === 0) check(await evalJS('return window.__JP_TEST__.runtime.session.idx === 1 && !document.querySelector(".story-banner");'), 'narasi misi hanya tampil di soal pertama');
      if (k > 0) await clickNext();
    }
    check(new Set(okTitles).size >= 2 && okTitles.every(t => OK_PREFIX.some(p => t.indexOf(p) === 0)), 'pujian bervariasi antar soal benar', okTitles);
    // game susun angka (band B, tier 2 → 4 kartu)
    await waitFor('document.querySelector(".game--sort")');
    await sleep(200);
    let gi = await evalJS('return { slots:document.querySelectorAll(".sort-slot").length, pool:document.querySelectorAll(".sort-pool .sort-tile").length, filled:document.querySelectorAll(".sort-slot.is-filled").length, hint:(document.querySelector(".game-hint")||{}).textContent||"" };');
    check(gi.slots === 4 && gi.pool === 4 && gi.filled === 0 && gi.hint.indexOf('Seret') >= 0, 'game susun angka: 4 kotak kosong + 4 kartu di deretan pilihan + petunjuk', gi);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'game susun tanpa overflow horizontal', ov);
    await shot('d-game-sort');
    await evalJS('document.querySelector(".sort-pool .sort-tile[data-idx=\\"0\\"]").click(); return true;');
    await sleep(120);
    check(await evalJS('return document.querySelectorAll(".sort-tile.is-picked").length === 1 && document.querySelectorAll(".sort-slot.is-filled").length === 0;'), 'ketuk kartu angka → kartu tersorot (terpilih)');
    await evalJS('document.querySelector(".sort-slot[data-slot=\\"0\\"]").click(); return true;');
    await sleep(120);
    check(await evalJS('return !!document.querySelector(".sort-slot[data-slot=\\"0\\"] .sort-tile[data-idx=\\"0\\"]") && document.querySelectorAll(".sort-pool .sort-tile").length === 3;'), 'ketuk kotak urutan → kartu terpasang di kotak 1');
    await evalJS('document.querySelector(".sort-slot[data-slot=\\"0\\"] .sort-tile").click(); return true;');
    await sleep(120);
    check(await evalJS('return document.querySelectorAll(".sort-slot.is-filled").length === 0 && document.querySelectorAll(".sort-pool .sort-tile").length === 4;'), 'ketuk kartu yang sudah terpasang → kembali ke deretan pilihan');
    // seret nyata dengan mouse (pointer events)
    const dpos = await evalJS('var t=document.querySelector(".sort-pool .sort-tile[data-idx=\\"1\\"]"); var sl=document.querySelector(".sort-slot[data-slot=\\"2\\"]"); if(!t||!sl) return null; var a=t.getBoundingClientRect(), b=sl.getBoundingClientRect(); return { x1:a.left+a.width/2, y1:a.top+a.height/2, x2:b.left+b.width/2, y2:b.top+b.height/2 };');
    if (dpos) {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dpos.x1, y: dpos.y1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: dpos.x1, y: dpos.y1, button: 'left', clickCount: 1 });
      for (let s = 1; s <= 8; s++) {
        await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dpos.x1 + (dpos.x2 - dpos.x1) * s / 8, y: dpos.y1 + (dpos.y2 - dpos.y1) * s / 8, button: 'left', buttons: 1 });
        await sleep(20);
      }
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: dpos.x2, y: dpos.y2, button: 'left', clickCount: 1 });
      await sleep(320);
    }
    check(!!dpos && await evalJS('return !!document.querySelector(".sort-slot[data-slot=\\"2\\"] .sort-tile[data-idx=\\"1\\"]");'), 'seret kartu angka ke kotak urutan (pointer drag) → kartu terpasang', dpos);
    await shot('d-game-sort-dragging');
    // lengkapi dengan susunan salah (tukar posisi 1 & 2)
    await evalJS('var put=function(t,s){ document.querySelector(".sort-pool .sort-tile[data-idx=\\""+t+"\\"]").click(); document.querySelector(".sort-slot[data-slot=\\""+s+"\\"]").click(); }; put(0,0); put(2,1); put(3,3); return true;');
    await waitFor('document.getElementById("btn-next")');
    await sleep(180);
    const sfb = await evalJS('var f=document.querySelector(".feedback-card"); return { no:f.classList.contains("is-no"), title:f.querySelector("strong").textContent, line:(f.querySelector(".fb-answer")||{}).textContent||"", ok:document.querySelectorAll(".sort-slot.is-ok").length, wrong:document.querySelectorAll(".sort-slot.is-wrong").length, locked:document.querySelectorAll("#game-area button:not([disabled])").length };');
    check(sfb.no && WRONG_PREFIX.some(p => sfb.title.indexOf(p) === 0) && sfb.line.indexOf('Urutan yang benar') === 0 && sfb.ok === 2 && sfb.wrong === 2 && sfb.locked === 0, 'susunan salah: 2 kotak benar hijau, 2 salah merah, baris "Urutan yang benar" tampil, kartu terkunci', sfb);
    await shot('d-game-sort-wrong');
    await clickNext();
    await answerRest(4, true);
    await waitFor('document.querySelector(".screen--result")');
    const sres = await evalJS('return { stars:document.querySelectorAll(".stars-big .star.is-on").length, score:document.querySelector(".result-score").textContent, sticker:(document.querySelector(".sticker-banner")||{}).textContent||"" };');
    check(sres.stars === 2 && sres.score.indexOf('7') >= 0 && sres.sticker.indexOf('Stiker baru') >= 0 && sres.sticker.indexOf('Ahli Hitung Cepat') >= 0, 'hasil 7/8 → 2 bintang + banner stiker baru (🧮 Ahli Hitung Cepat)', sres);
    await shot('d-result-sticker');
    await evalJS('document.querySelector("[data-action=result-continue]").click(); return true;');
    await waitFor('document.querySelector(".screen--world")');
    await evalJS('document.querySelector("[data-action=home]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    await sleep(200);
    check(await evalJS('var a=document.querySelector(".album-card"); return !!a && a.textContent.indexOf("Album Stiker") >= 0 && a.textContent.indexOf("4/15 stiker") >= 0;'), 'beranda: kartu Album Stiker 4/15 stiker');
    await shot('d-home-features2');
    await evalJS('document.querySelector(".album-card").click(); return true;');
    await waitFor('document.querySelector(".screen--album")');
    check(await evalJS('return location.hash === "#/stiker";'), 'klik kartu album → rute #/stiker');
    const alb = await evalJS('var ss=[].slice.call(document.querySelectorAll(".sticker")); return { n:ss.length, locked:ss.filter(function(s){return s.classList.contains("is-locked");}).length, owned:ss.filter(function(s){return !s.classList.contains("is-locked");}).map(function(s){return s.getAttribute("data-id")+":"+s.querySelector(".sticker__name").textContent;}), count:(document.querySelector(".stars-total")||{}).textContent||"" };');
    check(alb.n === 15 && alb.locked === 11 && alb.owned.indexOf('numbers-1:Jurus Angka Pertama') >= 0 && alb.owned.indexOf('numbers-2:Ahli Hitung Cepat') >= 0 && alb.owned.indexOf('language-1:Sahabat Huruf') >= 0 && alb.count.indexOf('4/15') >= 0, 'album: 15 stiker, 4 terbuka (Angka 1–3 + Hutan Kata 1), 11 terkunci', alb);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'album stiker tanpa overflow horizontal', ov);
    await shot('d-album');
    await evalJS('document.querySelector(".sticker[data-id=\\"numbers-1\\"]").click(); return true;');
    await sleep(120);
    check(await evalJS('return document.querySelector(".sticker[data-id=\\"numbers-1\\"]").classList.contains("is-pop");'), 'ketuk stiker terbuka → animasi pop');
    await evalJS('document.querySelector(".sticker[data-id=\\"science-1\\"]").click(); return true;');
    await sleep(120);
    check(await evalJS('return document.querySelector(".sticker[data-id=\\"science-1\\"]").classList.contains("is-shake");'), 'ketuk stiker terkunci → bergetar (tetap terkunci)');
    // mobile: album & kartu beranda
    await setViewport(390, 844, true);
    await evalJS('window.__JP_TEST__.handleRoute(); return true;');
    await sleep(300);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'mobile: album stiker tanpa overflow', ov);
    await shot('m-album');
    await evalJS('document.querySelector("[data-action=home]").click(); return true;');
    await waitFor('document.querySelector(".screen--home")');
    await sleep(300);
    const mfeat = await evalJS('var f=document.querySelector(".home-features").getBoundingClientRect(); var d=document.querySelector(".daily-card").getBoundingClientRect(); var s=document.querySelector(".squad-card").getBoundingClientRect(); var a=document.querySelector(".album-card").getBoundingClientRect(); return { dailyFull: Math.abs(d.width - f.width) < 2, pairRow: Math.abs(s.top - a.top) < 2, sw:document.documentElement.scrollWidth, iw:window.innerWidth };');
    check(mfeat.dailyFull && mfeat.pairRow && mfeat.sw <= mfeat.iw, 'mobile: Tantangan Harian satu baris penuh, Kartu Jagoan & Album berdampingan, tanpa overflow', mfeat);
    await shot('m-home-features2');
    // misi Hutan Kata: narasi + game cocokkan gambar-nama (band B)
    await evalJS('window.__JP_TEST__.go("#/misi/language/1"); return true;');
    await waitFor('document.querySelector(".battle-bar")');
    await sleep(250);
    nInfo = await evalJS('return { hash:location.hash, story:(document.querySelector(".story-banner")||{}).textContent||"", band:window.__JP_TEST__.runtime.session.band, idx:window.__JP_TEST__.runtime.session.idx };');
    check(nInfo.hash === '#/misi/language/1' && nInfo.band === 'B' && nInfo.idx === 0 && nInfo.story.indexOf('Hantu Huruf') >= 0 && nInfo.story.indexOf('Hutan Kata') >= 0, 'misi Hutan Kata: narasi misi menyebut Hantu Huruf & Hutan Kata', nInfo.story);
    await shot('m-story');
    for (let k = 0; k < 3; k++) { await answerCurrentCorrect(); await clickNext(); }
    await waitFor('document.querySelector(".game--match")');
    await sleep(200);
    gi = await evalJS('return { left:document.querySelectorAll(".match-col--left .match-item").length, right:document.querySelectorAll(".match-col--right .match-item").length, linked:document.querySelectorAll(".match-item.is-linked").length, hint:(document.querySelector(".game-hint")||{}).textContent||"" };');
    check(gi.left === 3 && gi.right === 3 && gi.linked === 0 && gi.hint.indexOf('Ketuk') >= 0, 'game cocokkan: 3 kartu kiri, 3 kartu kanan, belum ada pasangan, petunjuk tampil', gi);
    ov = await overflow();
    check(ov.sw <= ov.iw, 'game cocokkan tanpa overflow horizontal', ov);
    await shot('m-game-match');
    await evalJS('document.querySelector(".match-item[data-action=\\"match-left\\"][data-i=\\"0\\"]").click(); return true;');
    await sleep(120);
    check(await evalJS('return document.querySelector(".match-item[data-action=\\"match-left\\"][data-i=\\"0\\"]").classList.contains("is-picked");'), 'ketuk kartu kiri → kartu tersorot');
    await evalJS('document.querySelector(".match-item[data-action=\\"match-right\\"][data-p=\\"0\\"]").click(); return true;');
    await sleep(150);
    check(await evalJS('return document.querySelectorAll(".match-item.is-linked").length === 2;'), 'ketuk pasangannya di kanan → dua kartu terhubung');
    await evalJS('document.querySelector(".match-item[data-action=\\"match-left\\"][data-i=\\"0\\"]").click(); return true;');
    await sleep(150);
    check(await evalJS('return document.querySelectorAll(".match-item.is-linked").length === 0 && document.querySelector(".match-item[data-action=\\"match-left\\"][data-i=\\"0\\"]").classList.contains("is-picked");'), 'ketuk kartu kiri yang terhubung → tautan dilepas & kartu terpilih lagi');
    // pasangkan semua secara salah: 0↔1, 1↔0 (salah), 2↔2 (benar)
    await evalJS('document.querySelector(".match-item[data-action=\\"match-right\\"][data-p=\\"1\\"]").click(); return true;');
    await sleep(150);
    await evalJS('var L=function(i){document.querySelector(".match-item[data-action=\\"match-left\\"][data-i=\\""+i+"\\"]").click();}; var R=function(p){document.querySelector(".match-item[data-action=\\"match-right\\"][data-p=\\""+p+"\\"]").click();}; L(1); R(0); return true;');
    await sleep(150);
    await evalJS('var L=function(i){document.querySelector(".match-item[data-action=\\"match-left\\"][data-i=\\""+i+"\\"]").click();}; var R=function(p){document.querySelector(".match-item[data-action=\\"match-right\\"][data-p=\\""+p+"\\"]").click();}; L(2); R(2); return true;');
    await waitFor('document.getElementById("btn-next")');
    await sleep(180);
    const mfb = await evalJS('var f=document.querySelector(".feedback-card"); return { no:f.classList.contains("is-no"), title:f.querySelector("strong").textContent, line:(f.querySelector(".fb-answer")||{}).textContent||"", ok:document.querySelectorAll(".match-item.is-ok").length, wrong:document.querySelectorAll(".match-item.is-wrong").length, locked:document.querySelectorAll("#game-area button:not([disabled])").length };');
    check(mfb.no && WRONG_PREFIX.some(p => mfb.title.indexOf(p) === 0) && mfb.line.indexOf('Pasangan yang benar') === 0 && mfb.ok === 2 && mfb.wrong === 4 && mfb.locked === 0, 'cocokkan salah: 1 pasangan hijau, 2 pasangan merah, baris "Pasangan yang benar" tampil', mfb);
    await shot('m-game-match-wrong');

    console.log('\n== Ringkasan error konsol ==');
    const errFilter = s => !/favicon|Autoplay|speechSynthesis|not-allowed/i.test(s) && !(/^\[log\] Access to manifest at 'file:/.test(s) || /Failed to load resource: net::ERR_FAILED file:.*manifest\.webmanifest/.test(s));
    const ce = consoleErrors.filter(errFilter), pe = pageErrors.filter(errFilter);
    console.log('console errors:', JSON.stringify(ce));
    console.log('page exceptions:', JSON.stringify(pe));
    check(ce.length === 0, 'tidak ada console error tak terduga');
    check(pe.length === 0, 'tidak ada exception halaman');
  } catch (e) {
    console.error('\nE2E ABORT:', e && e.stack || e);
    failed++;
    try { await shot('abort-state'); } catch (_) { /* */ }
    try { console.log('hash:', await evalJS('return location.hash;'), 'body:', (await evalJS('return document.body.innerText.slice(0,300);'))); } catch (_) { /* */ }
  } finally {
    try { edge.kill(); } catch (_) { /* */ }
    srv.close();
    setTimeout(() => {
      console.log('\n===== HASIL: ' + (results.length - failed) + '/' + results.length + ' lulus, ' + failed + ' gagal =====');
      process.exit(failed ? 1 : 0);
    }, 400);
  }
}

main();
