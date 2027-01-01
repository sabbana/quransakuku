# D06/D07 Review Checklist — POC Al-Anbiya `21:33` (F06)

**Status:** Draft checklist — **SEMUA tinjauan, kebijakan suara, hak aset/AI, dan anggaran masih `Pending` / `Blocked`**.  
**Batasan:** Tidak ada aset yang digenerate, tidak ada klaim tafsir/terjemahan buatan, tidak ada angka anggaran/harga fiktif, dan tidak ada publikasi.  
**Selaras dengan:** [f06-anbiya-21-33-spec.md](f06-anbiya-21-33-spec.md), [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md), [content-policy.md](../governance/content-policy.md), [visual-standard.md](../governance/visual-standard.md), [business-rules.md](../product/business-rules.md) (**BR01–BR10**), dan [cinematic-timeline.md](../architecture/cinematic-timeline.md).

> **Aturan:** Jangan mengarang nama peninjau, hasil tinjauan ilmiah/agama, izin penyedia AI, biaya, atau tanggal persetujuan. Biarkan kolom `Pending` hingga bukti dokumenter terverifikasi tersedia.

---

## A. D06 — Peninjau Berkualifikasi, Prosedur Tinjauan & Kebijakan Suara

### 1. Identitas & Independensi Peninjau (`content-policy.md`)
- [ ] Peninjau agama/konten berkualifikasi ditetapkan secara internal (**AI dilarang menyetujui konten**).
- [ ] Peninjau **terpisah dari pembuat naskah/aset/developer** untuk persetujuan akhir. *(Jika belum tersedia, status wajib tetap `draft`.)*
- [ ] Nama / ID internal peninjau agama: `________________________` *(pending)*
- [ ] Basis kualifikasi: `________________________` *(pending)*
- [ ] Peninjau akurasi ilmiah/astronomi (opsional tapi disarankan untuk visual kosmik `21:33`): `________________________` *(pending)*
- [ ] Tanggal penunjukan oleh pemilik: `________________________` *(pending)*

### 2. Kebijakan Suara (*Sound Policy*)
- [ ] Konfirmasi kebijakan suara resmi untuk mode **Tonton (Watch)** di bawah tilawah:
  - `[ ]` **Tilawah saja tanpa musik/efek suara** *(bawaan aman sementara di `f06-anbiya-21-33-spec.md`)*
  - `[ ]` Kebijakan lain (wajib keputusan tertulis pemilik + peninjau agama)
- [ ] Pastikan mode **Pelajari (Learn)** yang memakai narasi terpisah juga melalui tinjauan dan tidak memodifikasi/menimpa tilawah.
- [ ] Tidak ada *autoplay* paksa (**BR07**); suara dan visual dapat dijeda atau dimatikan kapan saja.

### 3. Prosedur Tinjauan 5 Adegan Netral Al-Anbiya `21:33`
Alur wajib: *dossier sumber → naskah & rentang ayat → storyboard → tinjauan agama → (setelah D07) generate aset → verifikasi akurasi/hak/timing/aksesibilitas → persetujuan akhir → publikasi berversi*.

- [ ] **Sumber & rentang ayat tepat:** teks Arab & terjemahan `21:33` diambil utuh dari rilis **D01/D02** terverifikasi (**BR01–BR03**), bukan terjemahan buatan AI.
- [ ] **Adegan 01 (Siang & malam di Bumi):** tenang, dokumenter, tanpa efek dramatis berlebihan atau teks tertanam.
- [ ] **Adegan 02 (Matahari):** eksposur alami lembut, tidak menyiratkan rincian astrofisika di luar lingkup ilustratif.
- [ ] **Adegan 03 (Bulan):** tenang, konsisten dengan adegan 02, memiliki gambar diam (*still fallback*).
- [ ] **Adegan 04 (Gerak orbit):** **membedakan rotasi dari orbit secara jelas**, menampilkan label **`Visualisasi tidak berskala`**, dan **tidak mengklaim ayat menetapkan mekanika tata surya modern**.
- [ ] **Adegan 05 (Ruang luas reflektif):** penutup tenang dengan ruang baca lega untuk overlay Arab + subtitle.
- [ ] **Larangan mutlak (BR06):**
  - [ ] Tidak ada penggambaran Allah / agensi ilahi.
  - [ ] Tidak ada penggambaran nabi atau rasul.
  - [ ] Tidak ada perkara gaib spekulatif yang digambarkan sebagai fakta.
  - [ ] Tidak ada teks Arab atau subtitle yang ditanam (*baked*) di dalam frame gambar/video.
  - [ ] Tidak ada klaim manfaat belajar terbukti sebelum ada evaluasi sukarela pengguna.
  - [ ] Aset tidak dipakai ulang ke ayat lain tanpa tinjauan kontekstual baru.
- [ ] **Perubahan material membatalkan persetujuan:** setiap revisi naskah, aset, audio, atau timing mengembalikan status ke `draft` dan butuh tinjauan ulang.
- [ ] **Mekanisme *withdrawal* & audit (BR05/BR10):** pencabutan menyertakan alasan, riwayat audit, dan invalidasi manifest saat perangkat kembali daring.

---

## B. D07 — Penyedia AI/Visual, Hak Aset & Anggaran POC

Kode sumber berlisensi **GNU AGPL-3.0** (`D04`), tetapi **AGPL-3.0 tidak mencakup aset visual/AI/rekaman pihak ketiga**.

### 1. Evaluasi Penyedia & Ketentuan Lisensi
| Item bukti | Gambar diam (*still*) | Klip gerak (*motion*) | Kompositing manual / non-AI |
|---|---|---|---|
| Nama penyedia / alat & versi model | `Pending` | `Pending` | `Pending` |
| URL syarat layanan (*terms*) yang berlaku saat produksi | `Pending` | `Pending` | `Pending` |
| Hak penggunaan komersial/nirlaba & distribusi publik | `Pending` | `Pending` | `Pending` |
| Hak penyimpanan luring *opt-in* di perangkat pengguna | `Pending` | `Pending` | `Pending` |
| Larangan *watermark* / kewajiban atribusi penyedia | `Pending` | `Pending` | `Pending` |
| Jaminan privasi: **tidak mengirim catatan pribadi pengguna** ke penyedia AI | `Pending` | `Pending` | `Pending` |
| Catatan *provenance*, prompt/parameter, & tanggal pembuatan | `Pending` | `Pending` | `Pending` |
| Checksum `SHA-256`, ukuran byte, & MIME type tercatat | `Pending` | `Pending` | `Pending` |

### 2. Rencana Anggaran POC (`21:33` saja — isi setelah pemilik menetapkan batas)
- [ ] Pendekatan produksi dipilih:
  - `[ ]` **Hibrida** *(gambar diam resolusi tinggi + gerak ringan terbatas — disarankan untuk efisiensi)*
  - `[ ]` Ilustrasi manual / aset berlisensi bebas royalti terverifikasi
  - `[ ]` Video generatif penuh *(perlu alasan & batas biaya lebih tinggi)*
- [ ] Batas biaya maksimum POC (diisi pemilik): `________________________` *(pending)*
- [ ] Estimasi biaya langganan/kredit generasi + cadangan revisi: `________________________` *(pending)*
- [ ] Estimasi biaya penyimpanan/bandwidth CDN (**D05**): `________________________` *(pending)*
- [ ] Sumber pendanaan (pribadi/donasi sukarela tanpa *paywall*/iklan sesuai **BR07**): `________________________` *(pending)*

---

## C. Checklist Teknis & Aksesibilitas Sebelum Status `published`

- [ ] Validator manifest v1 menolak timestamp desimal/negatif/overlap/di luar `duration_ms`, `embedded_text: true`, `still_fallback_id` hilang, lisensi/provenance kosong, dan status non-`draft` tanpa record peninjau.
- [ ] Timing derived **khusus** dari masing-masing rekaman berizin (**BR08**); ganti Qari A ↔ Qari B mempertahankan ayat `21:33`.
- [ ] **`prefers-reduced-motion: reduce`** menampilkan **gambar diam saja** (*still fallback*).
- [ ] Toggle matikan visual selalu tersedia; fallback ke **Baca + audio** jika timing atau aset gagal dimuat.
- [ ] Overlay teks Arab (`lang="ar" dir="rtl"`) dan subtitle terjemahan tetap terbaca (kontras WCAG 2.2 AA `>= 4,5:1`) di desktop dan mobile `320px`–`390px`.
- [ ] Catatan: publikasi publik tetap menunggu **F08** (*editorial studio*) sesuai `docs/development/tasks.md`.

---

## D. Tabel Sign-Off D06 / D07 (Membuka Generasi Aset F06)

| Gate | Status | Bukti / ADR | Ditandatangani & tanggal |
|---|---|---|---|
| D01/D02 teks & terjemahan `21:33` terverifikasi | **Pending** | — | — |
| D03 2 rekaman Hafs + timing `21:33` terverifikasi | **Pending** | — | — |
| D06 Peninjau berkualifikasi ditetapkan (terpisah dari pembuat) | **Pending** | — | — |
| D06 Kebijakan suara ditetapkan | **Pending** | — | — |
| D06 Storyboard 5 adegan disetujui | **Pending** | — | — |
| D07 Penyedia, hak aset & privasi disetujui | **Pending** | — | — |
| D07 Batas anggaran POC disetujui pemilik | **Pending** | — | — |
| **F06 Siap generate aset & uji POC** | **Blocked** | — | — |
