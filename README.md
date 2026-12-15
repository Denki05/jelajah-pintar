# Jelajah Pintar — Belajar Sambil Bermain (5–15 tahun)

Game edukasi anak berbasis web (PWA) yang bisa dimainkan **tanpa iklan, tanpa pelacakan, dan tetap jalan tanpa internet** setelah dibuka sekali. Dibuat untuk anak usia 5–15 tahun, dengan fokus utama dua kelompok: anak 5 tahun yang belum sekolah (belum bisa membaca) dan anak 7 tahun yang sudah sekolah.

Semua materi dalam Bahasa Indonesia, satu-satunya halaman yang perlu di-host adalah folder ini (static site, tanpa server/database).

---

## 1. Isi aplikasi

**5 dunia, 4 tingkat usia, 3 misi per dunia, 8 soal per misi:**

| Dunia | Isi |
| --- | --- |
| 🔢 Negeri Angka | Berhitung, penjumlahan/pengurangan, perkalian/pembagian, pecahan, desimal, persen, uang, aljabar |
| 🔤 Hutan Kata | Mengenal huruf, menyusun kata, membaca cerita, kosakata, bahasa Inggris, majas, analogi, tata bahasa |
| 🧩 Bukit Pola | Bentuk, warna, pola berulang, matriks visual, bangun datar & ruang, sudut, luas, volume, teorema Pythagoras, trigonometri |
| 🌿 Danau Alam | Hewan, tumbuhan, musim, cuaca, tubuh manusia, zat, energi, gaya, listrik, tata surya, ekosistem, biologi & fisika tingkat lanjut |
| 🧠 Gua Logika | Teka-teki, klasifikasi, hubungan sebab-akibat, analogi, pola angka, kode simbol, jam, teka-teki usia, himpunan, probabilitas, logika tempat duduk |

**Tingkat usia (otomatis dari umur anak):**

- A — **Pemula** (5–6 tahun): soal bergambar/emoji, teks soal & umpan balik dibacakan otomatis.
- B — **Siaga** (7–8 tahun): mulai membaca, soal cerita pendek, umpan balik dibacakan otomatis.
- C — **Penjelajah** (9–11 tahun)
- D — **Juara** (12–15 tahun)

**Alur anak:** Layar **Pilih Pemain** (muncul saat aplikasi dibuka ulang jika ada 2 anak atau lebih) → Beranda ("Mulai Misi" langsung ke misi berikutnya, plus kartu **Tantangan Harian**, **Kartu Jagoan**, dan **Album Stiker**) → Peta Dunia (3 misi: Pemanasan → Latihan → Tantangan; misi berikutnya terbuka setelah misi sebelumnya selesai) → 8 soal pertarungan dengan narasi misi, umpan balik langsung + penjelasan ("Belum tepat" tidak menghakimi, jawaban benar selalu ditunjukkan) → Hasil (bintang, skor, lencana, XP & level Kiko, **Tantangan di Dunia Nyata**) → kembali bermain atau istirahat.

**Pilih Pemain & avatar jagoan:**

- Setiap anak bisa memilih avatar emoji atau salah satu dari **6 avatar jagoan orisinal** bergaya pahlawan (Ksatria Cahaya, Robot Baja, Petir, Api, Bintang, Daun) — digambar sebagai SVG di dalam aplikasi, bukan karakter berlisensi pihak lain.
- Jika ada 2 anak atau lebih, membuka ulang aplikasi menampilkan layar "Siapa yang mau bermain?" berisi kartu tiap anak (usia, band, bintang, sisa waktu hari ini). Di beranda juga ada tombol 👥 untuk ganti pemain kapan saja. Anak kecil cukup menekan gambarnya sendiri — tidak perlu mengetik nama.
- Profil, progres, waktu bermain, level Kiko, kartu, dan rekor harian disimpan terpisah per anak.

**Mode Pertarungan "Petualangan Kiko" (semua usia & semua dunia):**

- Setiap sesi misi/Tantangan Harian adalah duel melawan musuh (mis. Si Acak, Raksasa Malas, Naga Angka — menyesuaikan dunia dan tingkat misi). Musuh punya bilah HP 100.
- Jawaban benar = serangan −15; **3 jawaban benar berturut-turut** (kombo ×3, ×6, …) memicu **Serangan Kilat ⚡** (−40). Jawaban salah tidak mengurangi nyawa/nyawa anak — musuh hanya "menahan serangan" dan kombo kembali ke nol; penjelasan jawaban tetap ditampilkan.
- Setiap soal benar memberi **XP** (+10 per jawaban benar, +20 jika 3 bintang, +15 jika musuh kalah, +5 jika kombo terbaik ≥3). Kiko naik level tiap 100 XP dengan gelar bertahap: Penjelajah Baru → Pemberani → Petarung Tangguh → Ksatria Cahaya → Penjaga Dunia → Master Jelajah. Level & XP tampil di beranda; naik level memunculkan banner khusus di layar hasil.

**Variasi pujian & narasi misi:**

- Kalimat pujian saat menjawab benar bergiliran (6 variasi: "Hebat, benar!", "Keren, tepat sekali!", "Wah, pintar!", dst.) dan kalimat penyemangat saat salah juga bervariasi (4 variasi: "Belum tepat.", "Hampir! Ayo ingat lagi.", dst.), jadi umpan balik tidak terasa monoton.
- Soal pertama setiap misi menampilkan **narasi misi** singkat yang menyebut nama musuh dan lokasinya (mis. "Raksasa Malas mengacak hitungan di jembatan angka. Bantu Kiko merapikannya!"), sekaligus dibacakan otomatis untuk band A/B. Tantangan Harian punya narasi sendiri.

**Aksesori Kiko per level:**

- Kiko memakai aksesori baru seiring naik level: Lv 2 🎩 Topi Petualang, Lv 3 🧣 Syal Hangat, Lv 4 🧥 Jubah Petualang, Lv 5 👑 Mahkota Kilau, Lv 6 ✨ Aura Bintang. Aksesori yang sudah didapat tampil sebagai chip di kartu level beranda, yang berikutnya tampil terkunci ("🔒 Lv N: …"), dan aksesori baru diumumkan di banner naik level pada layar hasil.

**Album Stiker:**

- 15 stiker koleksi (satu per misi: 5 dunia × 3 misi) dengan nama ramah anak, mis. 🔢 Jurus Angka Pertama, 🧮 Ahli Hitung Cepat, 🏆 Juara Angka, 🔤 Sahabat Huruf. Stiker didapat begitu anak menyelesaikan sebuah misi dengan minimal **1 bintang** (tidak ada stiker acak/undian — pasti didapat).
- Stiker baru diumumkan di layar hasil ("Stiker baru masuk Album: …") dan dikumpulkan di halaman **Album Stiker** (`#/stiker`, dibuka dari kartu di beranda). Stiker terbuka bisa diketuk untuk melihat namanya (dan mendengar namanya dibacakan); stiker terkunci tampil sebagai "?" dengan petunjuk misi asalnya. Tidak ada hukuman atau streak — murni papan koleksi.

**Soal interaksi baru — seret & cocokkan (`js/content/games.js`):**

- Setiap misi untuk band A & B (usia 5–8 tahun) menyisipkan **1 soal interaksi** di posisi ke-4 sesi (Tantangan Harian dan band C/D tetap pilihan ganda):
  - **Susun urutan (seret)**: kartu angka diurutkan ke kotak yang tersedia — anak bisa **menyeret** kartu dengan jari/mouse ke kotaknya, atau **mengetuk** kartu lalu mengetuk kotak (ramah untuk anak kecil). Dipakai di Negeri Angka (urut terkecil-terbesar), Bukit Pola (pola lompat), dan Gua Logika band B (urut terbesar-terkecil).
  - **Cocokkan pasangan**: ketuk kartu di kiri lalu pasangannya di kanan (huruf besar–kecil, gambar–nama kata, hewan–makanan, benda–pasangannya). Ketuk ulang untuk melepas.
- Seperti soal lain: ada petunjuk singkat, suara bacaan, penilaian langsung (kotak/pasangan benar hijau, salah merah), baris jawaban benar, dan penjelasan. Jika salah, anak tetap bisa melanjutkan dan melihat susunan yang benar.

**Kartu Jagoan (mulai usia 7 tahun / band B–D):**

- Terinspirasi permainan kartu strategi: 9 kartu (Kiko si Rubah, Ksatria Cahaya, Robot Baja, Naga Angka, Rusa Alam, Elang Kata, Kucing Pola, Burung Hantu Logika, Ratu Bintang) yang **terkumpul dari jumlah bintang** yang diraih anak (0 sampai 27 bintang).
- Anak memilih **3 kartu** untuk pasukan. Kartu dengan label (tag) sama membentuk **sinergi**: 2 kartu satu tag = +5, 3 kartu satu tag = +10 (mis. Petualang ×3 + Cahaya ×2 = +15). Bonus serangan hanya berlaku saat pasukan berisi tepat 3 kartu, dan ditambahkan ke setiap serangan dasar di misi maupun Tantangan Harian (15 → 30 untuk +15). Tanpa sinergi pun pasukan tetap sah (bonus +0).
- Untuk usia 5–6 tahun (band A) menu ini disembunyikan — beranda lebih sederhana dan permainan fokus pada pengenalan angka/huruf.

**Tantangan Harian:**

- Setiap hari tersedia 1 set **8 soal campuran** dari kelima dunia dengan porsi seimbang, ditentukan oleh tanggal + band anak (bukan acak tiap buka) sehingga **soal hari itu sama** walau dibuka ulang atau keluar-masuk, dan berbeda untuk tiap anak sesuai usianya.
- Ada musuh harian khusus (mis. Raja Harian, Naga Harian). Rekor terbaik hari itu (jumlah benar & bintang) disimpan per anak dan ditampilkan di kartu beranda ("Hari ini: 8/8 benar • ⭐ 3 bintang"); besok otomatis mulai lagi. Tidak ada streak/hukuman — ini hanya latihan campuran yang menyenangkan.

**Bank soal tambahan:** selain bank inti, ada paket **soal ekstra** (`js/content/extra.js`, 20 jenis generator) yang diselipkan otomatis ke sesi misi dan dipakai di Tantangan Harian — teka-teki angka, diskon & proporsi, sapaan bahasa, cloze, fakta vs opini, bangun ruang, wujud zat, logika hari & dua syarat, urutan peringkat, dan lainnya.

**Mekanisme agar tidak kecanduan HP/YouTube:**

- **Batas waktu bermain harian** (bawaan 20 menit, bisa 10/15/20/30/45 menit di area orang tua). Saat habis, muncul layar istirahat yang tenang berisi ide kegiatan offline (minum air, bantu rapikan mainan, gambar, dst.) — tidak ada tombol "main terus".
- Tidak ada iklan, tidak ada tautan keluar, tidak ada video, tidak ada pembelian.
- Tidak ada *streak* yang memaksa, tidak ada notifikasi push, tidak ada data yang dikirim ke mana pun.
- Anak tidak bisa lanjut bermain sendiri setelah waktu habis: semua rute (`#/home`, `#/dunia`, `#/misi`, `#/harian`, `#/kartu`, `#/stiker`, `#/pemain`) dialihkan ke layar istirahat sampai orang tua memberi bonus +10 menit (atau besok tiba).
- Setiap misi selesai, anak mendapat tantangan nyata di dunia luar (hitung sendok, cari benda berbentuk lingkaran, dst.) supaya belajar tidak berhenti di layar.
- Tiap soal berhenti menunggu anak menekan "Lanjut →" (tidak auto-advance), memberi waktu membaca penjelasan.

**Area orang tua (dikunci gerbang perkalian):**

- Ringkasan hari ini per anak: menit terpakai / batas, jumlah soal, jawaban benar, bintang, lencana, dan level Kiko.
- Grafik aktivitas 7 hari terakhir (menit per hari).
- Atur batas bermain harian, tombol bonus **+10 menit** untuk hari ini.
- Nyalakan/matikan suara bacaan (usia 5–8) dan efek suara.
- Kelola profil anak (tambah dengan pilihan avatar emoji/jagoan, jadikan aktif, hapus dengan konfirmasi dua langkah — minimal satu profil harus ada).
- Hapus semua data (konfirmasi dua langkah) untuk memulai dari awal di perangkat itu.

**Data & privasi:** semua progres (profil, bintang, menit bermain, statistik, XP/level Kiko, kartu & pasukan, rekor Tantangan Harian) disimpan di `localStorage` browser perangkat itu saja. Tidak ada akun, server, analytics, atau cookie.

---

## 2. Struktur folder

```
index.html                 Halaman tunggal (SPA)
manifest.webmanifest       Metadata PWA (nama, ikon, warna)
sw.js                      Service worker untuk mode offline
.githooks/pre-commit       Hook git: naikkan versi cache sw.js otomatis saat file aplikasi di-commit
css/styles.css             Semua gaya tampilan
js/app.js                  Logika aplikasi (rute, sesi, timer, suara, konfeti, orang tua, pertarungan, kartu, tantangan harian)
js/content/core.js         Mesin soal, registry generator, builder visual (SVG bentuk, dll.), sesi & Tantangan Harian
js/content/numbers.js      Generator soal Negeri Angka (band A–D)
js/content/language.js     Generator soal Hutan Kata
js/content/patterns.js     Generator soal Bukit Pola
js/content/science.js      Generator soal Danau Alam
js/content/logic.js        Generator soal Gua Logika
js/content/extra.js        Paket soal ekstra (20 generator tambahan) yang diselipkan ke sesi misi & Tantangan Harian
js/content/games.js        Soal interaksi seret & cocokkan (susun urutan / cocokkan pasangan) untuk band A & B
assets/                    Maskot Kiko (kiko.webp) + ikon PNG 32/180/192/512
fonts/                     Font Fredoka & Nunito (lisensi OFL disertakan)
tests/content.test.js      Uji validasi seluruh bank soal (Node, tanpa browser)
tests/e2e.js               Uji browser otomatis headless Edge/Chrome (CDP)
tests/shots/               Tangkapan layar hasil uji e2e
vibe_images/               Gambar referensi awal (tidak dipakai aplikasi — boleh dihapus)
```

Total ukuran yang perlu di-host (tanpa `tests/` dan `vibe_images/`): ± 995 KB.

---

## 3. Menjalankan di komputer sendiri

Ketikan perintah berikut di **Command Prompt / PowerShell / Git Bash** (siap copy-paste):

```bash
cd "C:\xampp\htdocs\child-game"
npx serve .
```

Lalu buka alamat yang muncul (biasanya `http://localhost:3000`).

Cara paling sederhana tanpa server: **klik dua kali `index.html`** dan buka dengan Edge/Chrome. Aplikasi tetap berfungsi penuh lewat `file://` (font, maskot, menjawab soal, menyimpan progres), tetapi **service worker/offline dan "Instal aplikasi" hanya aktif di `http://localhost` atau `https://`**.

Alternatif server lokal:

```bash
cd "C:\xampp\htdocs\child-game"
python -m http.server 8080
```

(lalu buka `http://localhost:8080`)

### Menjalankan uji otomatis

```bash
cd "C:\xampp\htdocs\child-game"
node tests/content.test.js
node tests/e2e.js
```

- `content.test.js` memvalidasi isi semua soal inti + paket ekstra + **soal game seret & cocokkan** (prompt, penjelasan, teks suara, jumlah & keunikan opsi/kartu, pengecekan teks rusak seperti `undefined`/`NaN`, sesi 8 soal unik, determinisme dengan seed, game hanya ada di band A/B pada slot ke-4) serta Tantangan Harian (8 soal unik, deterministik per tanggal, campuran ≥4 dunia, berbeda antar tanggal).
- `e2e.js` menjalankan Edge headless: onboarding → beranda → peta dunia → menjawab salah/benar (klik & keyboard) → hasil & bintang → lencana → kunci/buka misi → batas waktu habis → layar istirahat → gerbang & dasbor orang tua (tambah/aktifkan/hapus anak, bonus, reset) → service worker → **reload saat offline** → tampilan desktop/tablet/HP kecil → `file://` → **pilih pemain & avatar jagoan** → **pertarungan (HP musuh, kombo, Serangan Kilat, musuh kalah, XP & level)** → **Kartu Jagoan (kunci bintang, sinergi, bonus serangan, tersembunyi untuk band A)** → **Tantangan Harian (deterministik, rekor tersimpan, naik level)** → tampilan desktop layar baru → **narasi misi & variasi pujian → game seret (termasuk seret nyata dengan mouse) & cocokkan → banner stiker baru → Album Stiker (`#/stiker`) → aksesori Kiko per level**. Tangkapan layar tersimpan di `tests/shots/`.

---

## 4. Saran deploy gratis

Aplikasi ini murni file statis (tanpa backend), jadi cocok dengan hosting statis gratis. Semua pilihan di bawah memakai HTTPS sehingga PWA bisa dipasang & jalan offline. **Yang di-upload cukup:** `index.html`, `manifest.webmanifest`, `sw.js`, folder `css`, `js`, `assets`, `fonts` (folder `tests` dan `vibe_images` tidak perlu ikut).

### A. Netlify Drop — paling cepat, tanpa akun teknis (disarankan untuk coba-coba)

1. Buka `https://app.netlify.com/drop` di browser komputer.
2. Seret-lepas (drag & drop) **folder proyek** `C:\xampp\htdocs\child-game` ke kotak yang tersedia.
3. Tunggu selesai; Netlify memberi alamat `https://<nama-acak>.netlify.app` yang langsung aktif dengan HTTPS.
4. Login (gratis, bisa pakai Google/GitHub) bila ingin mengganti nama situs atau mengunggah ulang versi baru.

### B. Cloudflare Pages — gratis, cepat di Indonesia

Opsi 1 (lewat web): buka `https://dash.cloudflare.com` → menu **Workers & Pages** → **Create** → **Pages** → **Upload assets** → beri nama proyek (mis. `jelajah-pintar`) → seret folder proyek → **Deploy**. Hasil: `https://jelajah-pintar.pages.dev`.

Opsi 2 (lewat terminal, dari folder proyek):

```bash
cd "C:\xampp\htdocs\child-game"
npx wrangler pages deploy . --project-name=jelajah-pintar
```

(pertama kali akan diminta login akun Cloudflare gratis lewat browser)

### C. GitHub Pages — cocok bila ingin menyimpan kode & versi

1. Buat repositori baru (public) di `https://github.com/new`, misal bernama `jelajah-pintar`.
2. Pada halaman repositori kosong, klik **uploading an existing file**, lalu unggah/drag: `index.html`, `manifest.webmanifest`, `sw.js`, `css/`, `js/`, `assets/`, `fonts/` → **Commit changes**.
3. Buka **Settings → Pages** → pada **Branch** pilih `main` dan folder `/ (root)` → **Save**.
4. Setelah 1–2 menit situs aktif di `https://<username>.github.io/jelajah-pintar/`.

### D. Vercel

```bash
cd "C:\xampp\htdocs\child-game"
npx vercel --prod
```

Ikuti prompt login (gratis); semua file statis langsung ter-deploy dengan HTTPS.

> Catatan: semua layanan gratis di atas punya kuota tertentu; untuk pemakaian keluarga, kuota gratis lebih dari cukup. Alamat bawaan (`*.pages.dev`, `*.netlify.app`, `*.vercel.app`) bisa diganti nama gratis di pengaturan masing-masing.

---

## 5. Memasang sebagai aplikasi di HP/tablet anak

Setelah situs terbuka lewat HTTPS:

- **Android (Chrome/Edge):** ketuk menu ⋮ → **Instal aplikasi** (atau **Tambahkan ke layar utama**). Ikon "Jelajah Pintar" muncul seperti aplikasi biasa, dan setelah dibuka sekali tetap jalan walau tanpa internet.
- **iPhone/iPad (Safari):** tombol Bagikan → **Tambahkan ke Layar Utama**.
- **Windows/PC (Edge/Chrome):** ikon *Install* di kanan bilah alamat.

Tips untuk orang tua: pasang di HP khusus anak atau mode "layar utama" agar ikon YouTube/medsos tidak terlihat berdampingan; buka area orang tua (gerbang perkalian) untuk mengatur batas waktu sesuai kebiasaan keluarga.

---

## 6. Catatan & batasan yang perlu diketahui

- **Suara bacaan** memakai Web Speech API browser. Jika perangkat tidak punya suara bahasa Indonesia (mis. sebagian Android tanpa paket TTS Indonesia), soal tetap tampil normal — hanya dibacakan dengan suara bawaan atau tidak berbunyi. Tombol "🔊 Dengarkan" selalu tersedia di setiap soal.
- **Batas waktu dihitung saat anak berada di layar misi, Tantangan Harian, peta dunia, kartu, atau beranda** (bukan saat di layar hasil, pilih pemain, atau istirahat), dicatat per anak per hari secara lokal. Menutup paksa aplikasi tidak mereset waktu.
- **Avatar jagoan & karakter kartu** (Ksatria Cahaya, Robot Baja, dst.) adalah desain orisinal berbentuk SVG sederhana di dalam kode — tidak ada aset atau karakter berlisensi perusahaan lain (mis. Ultraman, Mobile Legends, Magic Chess) yang dipakai. Istilah "Kartu Jagoan" dan mekanik sinergi/pasukan dibuat sendiri sebagai pengenalan strategi untuk anak.
- **Tantangan Harian mengikuti tanggal perangkat**; mengganti tanggal perangkat akan mengganti set soal hariannya.
- **Data tersimpan per browser/perangkat.** Membuka dari browser lain atau HP lain akan mulai dari profil kosong. Membersihkan data browser menghapus progres. Belum ada sinkronisasi antarperangkat.
- **Jam dihitung dari jam perangkat**; jika tanggal perangkat diubah, reset harian waktu bermain mengikuti tanggal perangkat.
- Gerbang orang tua (perkalian 1 angka) berfungsi mencegah anak kecil masuk, bukan sistem keamanan sungguhan.
- **Memperbarui aplikasi setelah online (otomatis):** hook git `.githooks/pre-commit` menaikkan versi `CACHE` di `sw.js` (mis. `jelajah-pintar-v1` → `v2`) setiap kali commit menyertakan perubahan pada `index.html`, `manifest.webmanifest`, `css/`, `js/`, `assets/`, atau `fonts/`, lalu ikut men-stage `sw.js`. Commit yang hanya mengubah README/tests tidak menaikkan versi. Aktifkan sekali per komputer dengan `git config core.hooksPath .githooks`; setelah itu cukup `git add .`, `git commit -m "..."`, `git push`. Tanpa hook (mis. clone baru sebelum dikonfigurasi), naikkan `CACHE` di baris pertama `sw.js` secara manual. Jika menambah file aset baru yang harus tersedia offline, daftarkan juga path-nya di array `ASSETS` pada `sw.js`.
- Lisensi font: Fredoka & Nunito berlisensi SIL Open Font License — file lisensi ada di `fonts/` dan menyertakannya saat deploy adalah praktik yang benar.
