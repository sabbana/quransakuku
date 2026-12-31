# D05 — Proposal Arsitektur Hosting, CDN & Estimasi Biaya Awal

**Status:** Target architecture approved in [ADR 007](../adr/007-d05-static-hosting-and-r2-cdn.md) (**Cloudflare Pages + Cloudflare R2**, `*.pages.dev` first, `$0` target + mandatory billing alert, DB/backend deferred to F08). **Belum ada infrastruktur yang diprovisioning, tidak ada akun/kartu dihubungkan, dan tidak ada deployment.**  
**Diperiksa:** 2026-12-31 (seluruh angka kuota/harga merujuk dokumentasi publik resmi saat pemeriksaan; dapat berubah sewaktu-waktu dan **wajib diverifikasi ulang** sebelum aktivasi).  
**Selaras dengan:** [ADR 001](../adr/001-f01-static-pwa.md), [system-design.md](../architecture/system-design.md), [offline.md](../architecture/offline.md), dan [decisions.md](../decisions.md).

## 1. Prinsip Hemat & Bebas *Lock-in*

- **Static-first:** Jalankan PWA sebagai *static export* (`out/`) dan sajikan paket korpus berversi + audio/visual lewat *object storage*/CDN. **Tunda backend API & PostgreSQL** hingga **F08** (*editorial studio*).
- **Tanpa infrastruktur berlebih:** Tidak ada Kubernetes, Redis, antrean pesan, atau *microservices* di fase awal.
- **Pemisahan kode & konten:** Kode aplikasi (`GNU AGPL-3.0`) tetap terpisah dari bucket korpus/audio/visual pihak ketiga.
- **Mudah pindah penyedia:** Output statis standar (`out/`) dan penyimpanan objek berantarmuka **S3-compatible** menghindari *vendor lock-in*.
- **Tanpa biaya tersembunyi:** Tidak ada iklan, pelacakan, atau *paywall* (**BR07**). Free tier **tidak dijamin selamanya** — wajib pasang peringatan biaya (*billing alert*) sebelum publikasi.

---

## 2. Tahap 1 — Hosting PWA & CDN Aset (Fase F02–F06)

### A. Perbandingan Hosting PWA Statis (`out/`)

| Opsi | Kuota gratis utama | Batas penting / risiko | Cocok untuk Qur’an Saku? |
|---|---|---|---|
| **Cloudflare Pages** *(rekomendasi awal)* | Bandwidth **tanpa batas**, request aset statis gratis tanpa batas | Maks. **20.000 file/site** (Free), **25 MiB/file**; fungsi dinamis (jika dipakai) masuk kuota Workers | **Paling pas** — bebas kejutan biaya bandwidth, mendukung header keamanan kustom (`CSP`, `Cache-Control`) & HTTPS otomatis |
| **GitHub Pages** | Gratis untuk repo publik | Ukuran situs maks. **1 GB** (*hard limit*), bandwidth **100 GB/bulan** (*soft limit*); tidak mendukung header keamanan kustom lengkap | Cukup untuk pratinjau sederhana, kurang ideal untuk rilis PWA produksi |
| **Vercel Hobby** | **100 GB** Fast Data Transfer/bulan, **1 jt** CDN request | **Hanya personal/non-komersial**; proyek **di-pause otomatis** saat kuota habis (tidak bisa beli overage; Pro `$20/kursi/bulan`) | Kurang aman jika trafik melonjak atau nantinya ada donasi terstruktur |

### B. Object Storage & CDN Aset Audio/Visual/Korpus (**S3-compatible**)

| Opsi | Free tier (bulanan) | Biaya setelah free tier | Catatan teknis |
|---|---|---|---|
| **Cloudflare R2** *(rekomendasi awal)* | **10 GB-bulan** Standard, **1 jt** op. Class A (tulis/list), **10 jt** op. Class B (baca), **egress $0 (tanpa batas)** | **$0,0185/GB-bulan** *(tarif langganan pay-as-you-go baru per 1 Jan 2027)*; Class A **$4,50/jt**; Class B **$0,36/jt** | Egress **$0** sangat krusial untuk audio/video; mendukung HTTP **`Range` (`206`)** untuk *seek* audio gapless. Umumnya memerlukan metode pembayaran terverifikasi meski pemakaian di bawah kuota gratis. |

*(Tips efisiensi Class B: letakkan CDN/cache HTTP di depan file berversi yang tidak berubah sehingga unduhan ulang berulang kali dilayani dari cache edge tanpa memakan operasi baca R2 berlebih.)*

### C. Estimasi Kasar Kapasitas & Biaya Awal (Ilustrasi)

> Angka ukuran di bawah adalah **perkiraan perencanaan** — ukuran aktual wajib diukur dari file resmi setelah **D01/D02/D03/D07** selesai.

| Komponen | Perkiraan ukuran penyimpanan | Masuk free tier 10 GB R2? | Estimasi biaya bulanan awal |
|---|---|---|---|
| Shell PWA statis (`out/`) | `< 5 MB` *(Cloudflare Pages)* | N/A *(di Pages)* | **$0** |
| Korpus Arab + metadata + terjemahan ID | `~3–5 MB` | Ya | **$0** |
| 2 qari Hafs penuh gapless MP3 (bitrate hemat) | `~1–2 GB` *(tergantung durasi & bitrate)* | Ya | **$0** |
| Aset POC Al-Anbiya `21:33` (hibrida still + klip ringan) | `~10–100 MB` | Ya | **$0** |
| Domain kustom (opsional) | — | — | **$0** *(pakai `*.pages.dev`)* atau **~$10–15/tahun** *(tergantung TLD/registrar)* |

**Total estimasi fase awal (F02–F06):**
- **$0/bulan** jika memakai subdomain gratis `*.pages.dev` dan tetap di dalam kuota gratis R2 (`<= 10 GB`, `<= 10 jt` Class B/bulan).
- Jika memakai domain kustom: kira-kira biaya registrasi domain tahunan saja (dibayar pemilik/proyek).
- **Wajib diingat:** jangan mengandalkan asumsi `$0` tanpa *billing alert* — lonjakan trafik yang melampaui **10 jt** request Class B atau penyimpanan **> 10 GB** (mis. banyak qari & video panjang) akan mulai menimbulkan tagihan terukur.

---

## 3. Tahap 2 — Backend & Database Editorial (Ditunda sampai F08)

Belum diperlukan sebelum **F08**. Saat studio editorial dibutuhkan, bandingkan dua opsi PostgreSQL terkelola berbiaya nol/rendah:

| Opsi | Free tier | Perilaku idle / catatan penting |
|---|---|---|
| **Neon Free** *(kandidat hemat)* | **1 GB** storage/proyek (maks. 20 GB akun), **100 CU-hours/bulan**, **5 GB** egress/bulan | *Scale-to-zero* setelah **5 menit** idle (tidak *hard pause* mingguan); cocok untuk studio editorial yang dipakai berkala. Tanpa overage otomatis pada Free. |
| **Supabase Free** | **500 MB** DB, **1 GB** file storage, **5 GB** egress, **50.000 MAU** auth | **Auto-pause setelah 7 hari** tidak aktif; **tidak ada backup** otomatis di Free (Pro **`$25/bulan`** menghapus pause). |

*(Untuk backend API ringan/NestJS modular monolith di F08, evaluasi host container hemat saat F08 dimulai — tetap hindari microservices.)*

---

## 4. Checklist Pengamanan & Kendali Biaya (Sebelum Provisioning)

- [ ] Pisahkan kredensial & bucket `dev` / `staging` / `prod`; **nonaktifkan akses tulis publik** (upload editor hanya lewat *signed URL* terautentikasi).
- [ ] Atur `Cache-Control` panjang (`immutable`) untuk file berversi (`SHA-256`/hash nama), dan `Cache-Control` pendek + `ETag` untuk `manifest.json` agar *withdrawal* (**BR05/BR10**) segera terbaca saat perangkat daring.
- [ ] Pasang **peringatan biaya (*billing alert*)** sebelum menghubungkan kartu/metode pembayaran.
- [ ] Dokumentasikan prosedur **backup & restore** database (saat F08) dan salinan cadangan korpus/aset terverifikasi.
- [ ] **Isolasi mutlak:** jangan pernah mengunggah `.local-corpus/` (ADR 004) atau `.pre-f02/` ke hosting publik sebelum **D01/D02** tuntas.

---

## 5. Keputusan Terbuka untuk Pemilik (D05)

1. Menyetujui **Cloudflare Pages + Cloudflare R2** sebagai arsitektur target fase awal?
2. Mulai dari subdomain gratis (`*.pages.dev`) atau langsung memakai **domain kustom**?
3. Siapa pemegang akun *billing* resmi dan berapa **batas biaya bulanan maksimum** yang nyaman?
4. Menyetujui penundaan Postgres (**Neon Free** vs opsi lain) & backend editorial hingga **F08**?

## Referensi Resmi (Diverifikasi 2026-12-31)

- [Cloudflare R2 Pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cloudflare Pages Limits](https://developers.cloudflare.com/pages/platform/limits/)
- [GitHub Pages Limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Vercel Hobby Plan](https://vercel.com/docs/plans/hobby)
- [Neon Free Tier Pricing](https://neon.com/docs/introduction/plans)
- [Supabase Pricing](https://supabase.com/pricing)
