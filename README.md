# Cyber Range

Kurikulum keamanan siber 52 modul dengan kuis bernilai, 16 tantangan CTF,
3 puzzle hunt berlapis, 3 simulasi insiden bertekanan waktu, simulator ujian
Security+ SY0-801, dan antrean pengulangan berjeda (spaced repetition).
Seluruhnya static site — tanpa build step, tanpa backend, tanpa dependency
runtime.

## Jalankan secara lokal

Modul ES (`<script type="module">`) tidak bisa dibuka lewat `file://`. Harus
lewat HTTP server:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080`.

Alternatif tanpa Python:

```bash
npx --yes serve -l 8080 .
```

## Struktur

```
index.html              shell — boot screen, sidebar, topbar, <main>
app/
  main.js               router, semua view, boot sequence
  store.js              progress store: localStorage + sync opsional
  quiz.js               mesin soal: mcq, multi, order, fill
  puzzle.js             mesin puzzle hunt: gerbang berurut, hint, normalisasi jawaban
  scenario.js           mesin simulasi insiden: clock, meter, rubric
  util.js               helper DOM, sha256, shuffle, toast
  styles.css            satu stylesheet, tema terang dan gelap
content/
  catalog.js            daftar 52 modul + 4 fase + lazy loaders
  m01.js … m52.js       satu file per modul: lessons, quiz, practical
  ctf.js                tantangan CTF (flag disimpan sebagai SHA-256)
  puzzles.js            puzzle hunt berlapis (jawaban disimpan sebagai SHA-256)
  exam-secplus.js       bank soal Security+ SY0-801 + bobot domain
  scenarios.js          simulasi insiden
.github/workflows/      deploy GitHub Pages dari branch main
```

## Kurikulum

| Fase | Fokus | Modul | Perkiraan jam |
|---|---|---|---|
| 1 | Fundamentals | 1–12 | 100–140 |
| 2 | Application & offensive security | 13–28 | 180–260 |
| 3 | Defensive security & SOC | 29–42 | 150–220 |
| 4 | AI & cloud security | 43–52 | 60–90 |

Tiap modul berisi 3–4 pelajaran, kuis bernilai dengan ambang kelulusan 80%,
dan satu latihan praktik. Jawaban salah masuk ke antrean review dengan
interval yang melebar (1 hari → ×2.2 → maksimum 60 hari).

Latihan di luar modul:

- **16 tantangan CTF** — kripto, web, forensik, recon. Setiap artefak bisa
  dipecahkan di browser tanpa tool tambahan. Hint memotong 20% nilai.
- **3 puzzle hunt** — lima gerbang berurut per hunt, masing-masing gerbang
  memberi kunci untuk gerbang berikutnya, dan gerbang berikutnya tidak terlihat
  sampai yang sekarang terpecahkan. Tanpa jam. Referensinya kasus nyata:
  Cicada 3301 (*Liber Silens* — data setelah IEND, rune, book cipher, emirp,
  verifikasi fingerprint PGP), Zodiac Z340 (*The Kalibaru Ledger* — substitusi
  homofonik di atas transposisi diagonal, lalu soal atribusi), dan kanal
  terselubung nyata (*Dead Drop* — LSB pada PNG, exfiltrasi lewat subdomain DNS,
  kanal timing, lalu korelasi waktu). Gerbang terakhir tiap hunt bukan kriptografi:
  ia menanyakan apa yang sebenarnya didukung bukti.
- **3 simulasi insiden** — kredensial dorman, ransomware, dan penyalahgunaan
  OAuth consent. Jam berjalan sendiri, meter konsekuensi naik, tidak ada undo,
  dinilai pada lima sumbu termasuk gangguan yang Anda sebabkan sendiri.
- **Simulator ujian** — bank 80 soal, tiap percobaan mengambil 40 soal sesuai
  bobot domain blueprint, jadi dua percobaan tidak sama.

## Progress

Progress disimpan di `localStorage` dengan kunci `cyberrange.progress.v1`.
Tombol **Export progress** menulis file JSON; **Import** memuatnya kembali —
itulah cara memindahkan progress antar-browser atau antar-perangkat.

Kalau halaman dijalankan di dalam runtime Claude Artifacts, `store.js` juga
menyinkronkan ke penyimpanan durabel akun. Di luar runtime itu (GitHub Pages,
server lokal) sinkronisasi tidak aktif dan indikator sidebar menampilkan
`saved in this browser only`. Tidak ada data yang dikirim ke mana pun.

## Memeriksa isi repo

Sekali jalan, keduanya:

```bash
npm ci && npm run check
```

`npm run check` menjalankan validator lalu menyalakan server di porta bebas,
menjalankan smoke test terhadapnya, dan mematikannya lagi. Ini juga yang
dijalankan CI, jadi hasil lokal dan hasil CI identik.

Terpisah, kalau perlu:

```bash
npm run validate
```

Memastikan tiap modul bisa di-import, punya pelajaran berisi, kuis yang
bentuknya benar per tipe soal (mcq tepat satu jawaban benar, multi dua atau
lebih, regex `fill` valid), latihan praktik, dan tidak ada id ganda. Juga
memeriksa konsistensi katalog, format hash flag CTF, referensi domain ujian,
bentuk skenario, dan bentuk puzzle hunt (id gerbang unik, hash jawaban berupa
SHA-256, biaya hint positif dan tidak melebihi nilai gerbangnya). Cepat, tanpa
browser.

```bash
npm run serve        # di terminal lain
npm run smoke
```

Menjalankan situs di Chromium sungguhan: membuka ke-52 modul, menyelesaikan
satu kuis sampai dinilai, mengirim flag CTF yang diketahui, menyelesaikan satu
puzzle hunt dari gerbang pertama sampai panel penutup (sekaligus membuktikan
gerbang terbuka berurutan dan normalisasi jawaban cocok dengan hash yang
tersimpan), menjalankan ujian dan ketiga simulasi. Keluar dengan kode non-nol pada error console, request
gagal, atau asersi yang tidak terpenuhi. Setel `BASE_URL` untuk mengarahkannya
ke tempat lain.

Keduanya sudah terbukti menolak kerusakan nyata, bukan sekadar lulus:
validator menangkap token nyasar di modul 33 dan opsi salah-kunci di modul 49,
smoke test menangkap ujian yang tidak memotong bank soal dan panel simulasi
yang tidak dibersihkan saat navigasi.

## CI

`.github/workflows/check.yml` menjalankan keduanya pada tiap pull request.
Pada push ke `main`, `.github/workflows/pages.yml` memanggil workflow yang sama
sebagai gerbang dan baru men-deploy kalau lulus — jadi `main` tetap terperiksa
dan yang gagal tidak pernah terbit.

Sengaja hanya ada satu pemicu per ref: kalau `check.yml` juga dipicu langsung
oleh push ke `main`, dua run berjalan pada ref yang sama, saling membatalkan
lewat concurrency group, dan menyisakan run merah di tiap push yang sebenarnya
bukan kegagalan.

Satu-satunya dependency di repo ini adalah Playwright, dan itu `devDependency` —
situsnya sendiri tetap tanpa dependency runtime dan tanpa build step.

## Menambah atau mengubah materi

Satu modul = satu file di `content/`. Bentuknya:

```js
export default {
  id: 'm07', title: '…', intro: '…',
  lessons: [{ id: 'l1', title: '…', html: `…` }],
  quiz: { passMark: 80, questions: [ /* mcq | multi | order | fill */ ] },
  practical: { title: '…', html: `…` }
};
```

Daftarkan di `content/catalog.js` pada `modules` (metadata) dan `loaders`
(import dinamis). Tipe soal didokumentasikan di bagian atas `app/quiz.js`.

Flag CTF disimpan sebagai SHA-256 supaya tidak langsung terbaca dari
source — itu perlindungan spoiler, bukan kontrol keamanan. Untuk menghitung
hash flag baru:

```bash
printf '%s' 'FLAG{contoh}' | sha256sum
```

Puzzle hunt bentuknya satu objek per hunt di `content/puzzles.js`, berisi
`stages[]`; tiap gerbang punya `artifacts`, `hints`, `answerHashes` dan
`explain`. Berbeda dengan flag CTF, jawaban gerbang **dinormalisasi dulu**
sebelum di-hash — huruf kecil, dan semua karakter selain `a-z0-9` dibuang —
supaya kapitalisasi, spasi dan tanda baca tidak membuat jawaban benar ditolak.
Jadi hash harus dihitung dari bentuk yang sudah dinormalisasi:

```bash
printf '%s' 'FLAG{contoh}' | tr 'A-Z' 'a-z' | tr -cd 'a-z0-9' | sha256sum
```

`answerHashes` berupa array, jadi beberapa bentuk jawaban yang sama-sama benar
bisa diterima sekaligus. Validator menolak hash yang bukan SHA-256 heksadesimal
64 karakter, tapi tidak bisa tahu apakah hash-nya memang jawaban yang benar —
itu tugas smoke test, yang menyelesaikan satu hunt penuh memakai jawaban asli.

## Batas etis

Semua target di sini disediakan oleh situs ini sendiri atau dijalankan sendiri
oleh pembelajar. Memindai, menguji, atau menyerang sistem yang tidak Anda miliki
dan tidak Anda punya izin tertulis untuk diuji adalah tindak pidana di sebagian
besar yurisdiksi, termasuk ketika tidak ada kerusakan yang timbul. Tidak ada
bagian dari materi ini yang meminta Anda melewati batas itu.

## Catatan sertifikasi

Materi dipetakan ke blueprint CompTIA Security+ SY0-801. Tanggal rilis dan
pensiun versi ujian berubah — verifikasi langsung ke CompTIA sebelum membayar
apa pun. Situs ini tidak berafiliasi dengan CompTIA, dan soal-soalnya ditulis
sendiri, bukan item ujian asli.

## Lisensi

MIT. Lihat `LICENSE`.
