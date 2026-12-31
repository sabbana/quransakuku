# D03 Checklist — Kandidat Qari Hafs, Bukti Izin & Verifikasi Timing

**Status:** Draft checklist — **SEMUA kandidat, izin tertulis, dan timing masih `Pending`**.  
**Batasan:** Tidak ada file audio yang diunduh, tidak ada rekaman yang diimpor, dan tidak ada izin yang diklaim.  
**Selaras dengan:** [d03-audio-proposal.md](d03-audio-proposal.md), [ADR 006](../adr/006-f04-synthetic-audio-prototype.md), [content-policy.md](../governance/content-policy.md), [business-rules.md](../product/business-rules.md) (**BR07/BR08/BR10**), dan [f06-anbiya-21-33-spec.md](f06-anbiya-21-33-spec.md).

> **Aturan:** Jangan mengarang nama pemegang hak, persetujuan lisensi, URL unduhan resmi, tanggal, atau angka timing. Kosongkan atau tandai `Pending` hingga bukti dokumenter terverifikasi tersedia.

---

## A. Daftar Kandidat Qari Hafs ‘an ‘Asim (untuk dipilih pemilik)

Kebutuhan MVP (**P05 / F04**): minimal **2 rekaman Hafs berizin** dengan format yang sudah dipilih (**gapless per surah + timing JSON**). Catatan di bawah hanya membantu seleksi awal — **belum ada verifikasi hak cipta per rekaman maupun persetujuan pemilik**.

| Kandidat qari (riwayat Hafs) | Karakter umum (murattal) | Pemegang hak / studio / ahli waris | Izin luring & distribusi | Sumber timing JSON | Dipilih MVP? |
|---|---|---|---|---|---|
| **Mahmoud Khalil Al-Husary** *(contoh kandidat internasional)* | Tempo pelan, tajwid sangat jelas (cocok untuk belajar) | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |
| **Mishary Rashid Alafasy** *(contoh kandidat internasional)* | Tempo sedang, sangat dikenal pendengar umum | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |
| **Muhammad Siddiq Al-Minshawi** *(contoh kandidat internasional)* | Tempo tenang & reflektif | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |
| **Abdul Basit ‘Abd us-Samad** *(contoh kandidat internasional)* | Klasik (pastikan versi *murattal*, bukan *mujawwad*) | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |
| **Sa‘ad Al-Ghamidi** *(contoh kandidat internasional)* | Tempo sedang, artikulasi konsisten | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |
| **Kandidat Qari Indonesia #1:** `________________` | *Opsi praktis untuk izin tertulis langsung di Indonesia* | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |
| **Kandidat Qari Indonesia #2:** `________________` | *Opsi praktis untuk izin tertulis langsung di Indonesia* | `Pending verifikasi` | `Pending` | `Pending` | `[ ]` |

> **Catatan sumber agregator:** Layanan seperti Quran Foundation API, AlQuran Cloud / Islamic Network CDN, MP3Quran, EveryAyah, dan QUL **tidak menggantikan** hak cipta asli milik qari, ahli waris, studio, atau lembaga penyiaran. Pada **Quran Foundation API**, patuhi larangan *standalone redistribution / mirror* dan aturan sinkronisasi berkala (**<= 7 hari**).

---

## B. Checklist Bukti Izin & Lisensi (Diisi terpisah untuk *setiap* rekaman)

Kode sumber aplikasi berlisensi **GNU AGPL-3.0** (`D04`), tetapi **AGPL-3.0 tidak mencakup rekaman audio**.

| Item bukti | Rekaman Qari A | Rekaman Qari B |
|---|---|---|
| Nama qari, riwayat, & gaya (mis. Hafs *murattal*) | `Pending` | `Pending` |
| Identitas edisi / versi / bitrate / codec (mis. MP3/AAC/Opus) | `Pending` | `Pending` |
| URL / sumber file asli | `Pending` | `Pending` |
| Pemegang hak (qari / ahli waris / studio / penyiar) | `Pending` | `Pending` |
| Nomor referensi izin tertulis / tautan lisensi resmi | `Pending` | `Pending` |
| Boleh streaming gratis di web/PWA? | `Pending` | `Pending` |
| Boleh di-cache / dihosting di CDN proyek (**D05**)? | `Pending` | `Pending` |
| Boleh disimpan luring *opt-in* di perangkat (IndexedDB)? | `Pending` | `Pending` |
| Format atribusi wajib (tampil daring & luring) | `Pending` | `Pending` |
| Batas wilayah / masa berlaku / syarat non-komersial | `Pending` | `Pending` |
| Kanal *takedown*/ralat & pengakuan aturan luring (**BR10**)? | `Pending` | `Pending` |
| Checksum `SHA-256` file audio & timing JSON tercatat | `Pending` | `Pending` |

---

## C. Checklist Verifikasi Timing Ayat (Wajib sebelum rilis)

Setiap rekaman **wajib memiliki file cue timing sendiri** (**BR08**: dilarang memakai ulang timing antar qari atau antar versi rekaman).

### 1. Validasi Otomatis (Format & Invarian)
- [ ] Semua timestamp berupa bilangan bulat **milidetik (`ms`)**.
- [ ] `start_ms >= 0`, `end_ms > start_ms`, `end_ms <= duration_ms`.
- [ ] Urutan monoton & tidak saling tumpang tindih (*non-overlapping*).
- [ ] Seluruh ayat pada setiap surah terpetakan lengkap (cocok dengan identitas `edition + surah + ayah`).
- [ ] Checksum `SHA-256` file audio dan file timing JSON dikunci di manifest rilis terpisah dari kode sumber.

### 2. Kebijakan Basmala per Rekaman
- [ ] **Al-Fatihah (`1:1`):** Basmala bagian dari ayat 1.
- [ ] **At-Tawbah (`9:1`):** Tidak ada Basmala.
- [ ] **Surah `2..114` (selain `9`):** Pastikan terdokumentasi apakah lantunan Basmala masuk ke intro terpisah (`ayah: 0` / `basmala_ms`) atau awal cue ayat 1 — harus sinkron dengan tampilan sorot ayat dan **tidak memotong suku kata awal**.

### 3. Uji Dengar Manual oleh Manusia (Sampel Wajib)
| Sampel | Fokus pemeriksaan | Qari A | Qari B |
|---|---|---|---|
| **Al-Fatihah `1:1–1:7`** | Awal, perpindahan tiap ayat, akhir surah | `Pending` | `Pending` |
| **Al-Baqarah `2:1–2:5`** | Transisi Basmala → `Alif Lam Mim` → ayat 2 | `Pending` | `Pending` |
| **Al-Baqarah `2:142`** | Awal **Juz 2** di tengah halaman `22` | `Pending` | `Pending` |
| **Al-Baqarah `2:255`** | Ayat panjang (Ayat al-Kursi), akurasi *seek* | `Pending` | `Pending` |
| **At-Tawbah `9:1–9:2`** | Tanpa Basmala | `Pending` | `Pending` |
| **Al-Anbiya `21:33`** | Calon **POC F06** (dasar *master clock* visual) | `Pending` | `Pending` |
| **At-Tin `95:1` & Al-Qadr `97:1`** | Keselarasan tampilan Basmala varian Tanzil | `Pending` | `Pending` |
| **Halaman `604` (`112:1–114:6`)** | Surah pendek berurutan, transisi cepat | `Pending` | `Pending` |

### 4. Uji Perilaku Player (**F04** / **BR07** / **BR08**)
- [ ] Tidak ada *autoplay* saat halaman dibuka (**BR07**).
- [ ] Ganti **Qari A ↔ Qari B** mempertahankan **`surah:ayat` aktif**, bukan detik mentah (*raw `currentTime`*).
- [ ] Unduhan luring bersifat **opt-in**, menampilkan ukuran, progres, tombol batal, dan hapus terpisah dari catatan/bookmark pribadi.
- [ ] Fallback jujur saat audio belum tersedia, gagal jaringan, atau file timing tidak valid (bacaan teks tetap berjalan normal).

---

## D. Sign-Off Gate D03 (Membuka F04 Produksi)

| Gate | Status | Bukti / ADR | Ditandatangani & tanggal |
|---|---|---|---|
| Minimal 2 qari Hafs dipilih pemilik | **Pending** | — | — |
| Bukti izin tertulis Qari A lengkap | **Pending** | — | — |
| Bukti izin tertulis Qari B lengkap | **Pending** | — | — |
| Validasi otomatis & uji dengar timing Qari A/B | **Pending** | — | — |
| **D03 Selesai (siap F04 produksi)** | **Blocked** | — | — |

---

## E. Keterkaitan dengan Gate D06/D07 (POC Al-Anbiya `21:33` — F06)

Setelah D01/D02/D03 siap, **F06** tetap memerlukan:
- **D06:** penunjukan peninjau berkualifikasi (terpisah dari pembuat konten, bukan AI) dan penetapan kebijakan suara (bawaan sementara: *tilawah saja tanpa musik*).
- **D07:** persetujuan penyedia visual/AI, hak aset, dan anggaran POC sesuai [f06-anbiya-21-33-spec.md](f06-anbiya-21-33-spec.md) dan [visual-standard.md](../governance/visual-standard.md).
