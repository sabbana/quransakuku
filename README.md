# Qur’an Saku — Project Foundation v1.0
**Read. Understand. Reflect.**

Proyek sosial non-profit, gratis, tanpa iklan, open source, PWA-first. F01 menyediakan kerangka PWA dalam bahasa Indonesia. Bacaan, visual, dan materi pembelajaran belum tersedia.

## Mulai
1. Baca AGENTS.md dan docs/product/requirements.md.
2. Review docs/decisions.md; selesaikan blocker sumber dan lisensi sebelum mengimpor konten.
3. Jalankan task F00 pada docs/development/tasks.md. Jangan melompati gate.
4. Catat keputusan dan bukti pengujian di progress.md.

Bahasa awal Indonesia; dokumentasi teknis menggunakan istilah Inggris bila membantu. Semua contoh konten bersifat konseptual, bukan materi agama yang telah disahkan.

## Jalankan secara lokal

Gunakan versi Node.js di `.nvmrc`. Atur `NEXT_TELEMETRY_DISABLED=1` di lingkungan lokal seperti di CI. Untuk pengembangan, jalankan `npm ci` lalu `npm run dev`.

Untuk memeriksa build produksi dan PWA, jalankan:

```sh
export NEXT_TELEMETRY_DISABLED=1
npm ci
npm run lint
npm run typecheck
npm run build
npm test
python3 -m http.server --bind 127.0.0.1 --directory out 3000
```

Buka `http://127.0.0.1:3000`. Pada browser yang mendukung, gunakan menu instalasi browser. Setelah service worker aktif, putuskan jaringan dan muat ulang halaman untuk memeriksa akses offline. Service worker diaktifkan pada build produksi saja.

## Paket uji pra-F02

Jalankan `npm run pack:dummy` untuk membuat paket dan manifest SHA-256 di `.pre-f02/`. Untuk menguji validasi dan pemetaan, jalankan `node --test scripts/pre-f02/pack.test.mts`. Paket ini berisi data dummy dan terpisah dari build PWA. [Ruang lingkup pra-F02](docs/adr/003-pre-f02-dummy-development.md)

## Korpus lokal privat Tanzil (pengembangan saja)

Sesuai [ADR 004](docs/adr/004-private-tanzil-dev-corpus.md), berkas resmi Tanzil **Uthmani v1.1** dan **Quran Metadata v1.0** disimpan lokal di `.local-corpus/` (diabaikan oleh `.gitignore` dan terpisah dari build PWA `out/`). Jalankan `npm run corpus:verify` untuk memvalidasi isi dan menulis `.local-corpus/manifest.json`, atau `npm run corpus:verify -- --check` untuk memeriksa ulang checksum SHA-256. Tanpa terjemahan/tafsir LPMQ; F02 dan rilis publik tetap menunggu reviewer berkualifikasi serta konfirmasi LPMQ.

Untuk membuka reader Arab RTL lokal (terpisah dari dummy reader di port `3001`), jalankan `npm run reader:local` lalu buka `http://127.0.0.1:3002`. Skrip ini membangun dan memverifikasi `.local-corpus/pack.json` beserta `.local-corpus/pack.manifest.json`, mendukung navigasi 114 surah / 30 juz / 604 halaman, **lompat cepat `surah:ayat`** (misalnya `2:255` atau `36`), **pencarian teks Arab** (opsi abaikan harakat/tashkeel lewat indeks terpisah tanpa mengubah teks asli), mode **Per halaman** / **Per ayat**, pencarian surah (Arab, transliterasi, Inggris, nomor), kontrol **font Arab lokal** (`Amiri`, `Scheherazade New`, `Noto Naskh Arabic` — *self-hosted* **SIL OFL 1.1** tanpa CDN, atau font sistem), **ukuran font Arab**, dan **tema Terang / Sepia / Gelap** (tersimpan lokal), posisi baca terakhir lokal, **bookmark**, **catatan pribadi** (maks. 2.000 karakter dengan deteksi konflik antar tab), **riwayat baca** (maks. 30 entri), unduh luring terverifikasi SHA-256 (IndexedDB + shell service worker lokal), **prototipe audio F04 sintetis** (2 sinyal uji gapless + timing JSON untuk Surah 1 sesuai [ADR 006](docs/adr/006-f04-synthetic-audio-prototype.md) — bukan tilawah qari asli), serta atribusi **CC BY 3.0**. Halaman **Perpustakaan** lokal tersedia di `http://127.0.0.1:3002/perpustakaan` untuk menggabungkan ketiga koleksi dengan pencarian, filter, pengurutan (**Terbaru** / **Urutan surah**), tautan langsung ke ayat atau editor catatan, serta **Cadangan data** (ekspor/impor JSON dengan pratinjau konflik per item dan konfirmasi ulang bila data lokal berubah).

## Prototipe baca dummy

Jalankan `npm run reader:dummy` lalu buka `http://127.0.0.1:3001`. Pilih halaman atau juz, atau gunakan **Cari surah** untuk melompat ke surah dummy berdasarkan nama atau nomor. Posisi terakhir dan mode baca dipulihkan saat halaman dibuka ulang di browser yang sama. Prototipe ini berjalan di server lokal tersendiri dan memakai paket dummy pra-F02.

- Pilih **Tandai entri** untuk menyimpan posisi aktif. Buka **Bookmark** untuk kembali ke entri tersebut. Tekan **Tandai entri** lagi pada entri yang sama untuk menghapusnya.
- Saat daring, pilih **Unduh untuk luring** dan tunggu sampai status menunjukkan paket tersimpan. Putuskan jaringan, lalu muat ulang atau buka kembali alamat prototipe di browser yang sama untuk membaca paket lokal dan mengakses bookmark.
- Pilih entri lalu tekan **Catatan**. Simpan satu catatan pribadi per entri, hingga 2.000 karakter. Buka **Catatan** lagi pada entri yang sama untuk membaca, mengedit, atau menghapusnya. Setelah paket diunduh, catatan juga dapat dibuka dan diedit saat luring di browser yang sama.
- Buka **Riwayat** untuk melihat hingga 30 entri yang terakhir dipilih. Pilih salah satunya untuk kembali ke entri dan mode baca saat entri itu terakhir dipilih. Riwayat tersedia luring setelah paket diunduh. Tombol **Hapus riwayat** menghapus daftar ini setelah konfirmasi.
- Buka **Perpustakaan** dari header reader atau di `http://127.0.0.1:3001/perpustakaan` untuk melihat bookmark, catatan pribadi, dan riwayat dalam satu halaman. Pilih catatan untuk langsung membuka editornya. Perpustakaan dapat dibuka ulang saat luring setelah paket dummy diunduh di browser yang sama.
- Gunakan **Cari di perpustakaan** untuk mencari entri seperti `2:1`, surah dummy, halaman, juz, atau isi catatan. Pilih **Koleksi** untuk mempersempit hasil, dan **Reset** untuk mengembalikan semua koleksi. Pencarian dan filter bekerja di browser yang sama saat luring.
- Pilih **Urutkan** lalu **Terbaru** atau **Urutan surah**. Terbaru memakai waktu bookmark dibuat, catatan terakhir disimpan, atau kunjungan riwayat terakhir. Item lama tanpa waktu tersimpan muncul di bagian bawah. Urutan surah mengikuti nomor surah dan ayat.
- Buka **Cadangan data → Ekspor JSON** untuk mengunduh semua bookmark, catatan pribadi, dan riwayat dummy. **Impor JSON** menggabungkan cadangan dari edisi dummy yang sama. Bookmark dan catatan lokal dipertahankan jika entri sudah ada. Riwayat mempertahankan kunjungan terbaru per entri, hingga 30 entri. Ekspor dan impor dapat dilakukan luring setelah paket diunduh.
- Setelah memilih berkas melalui **Impor JSON**, tinjau isi cadangan dan ringkasan item baru, sama, serta konflik. Jika isi catatan berbeda, pratinjau menampilkan versi cadangan dan versi lokal. Untuk setiap konflik bookmark, catatan, atau riwayat, pilih **Pertahankan lokal** atau **Gunakan cadangan**; jika data lokal berubah sebelum konfirmasi, pratinjau diperbarui dan pilihan direset. Pilih **Gabungkan cadangan** untuk menerapkan impor, atau **Batal** untuk menutup tanpa perubahan.

## Lisensi kode

`Copyright (C) 2026 Sabbana Azmi`. Kode sumber aplikasi dilisensikan di bawah **GNU AGPL-3.0** ([LICENSE](LICENSE)). Lisensi ini hanya berlaku untuk kode sumber aplikasi dan **tidak** mencakup teks Al-Qur’an, terjemahan, tafsir, font, rekaman qari, maupun aset visual/media pihak ketiga. Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk kebijakan kontribusi (DCO) dan kontak keamanan.
