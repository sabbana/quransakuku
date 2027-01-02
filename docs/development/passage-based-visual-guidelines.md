# Pedoman Episode Visual Berbasis Konteks Utuh (*Passage-Based*)

**Status:** Kebijakan kerja disetujui pemilik pada `2027-01-01` (tetap tunduk pada tinjauan independen **D06** dan verifikasi hak aset **D07** sebelum episode mana pun ditandai `published`).  
**Selaras dengan:** [visual-standard.md](../governance/visual-standard.md), [content-policy.md](../governance/content-policy.md), [business-rules.md](../product/business-rules.md) (**BR01–BR10**), [cinematic-timeline.md](../architecture/cinematic-timeline.md), dan [d06-d07-f06-review-checklist.md](d06-d07-f06-review-checklist.md).

## 1. Prinsip Utama

Visualisasi mode **Tonton** di Qur’an Saku disusun berdasarkan **konteks cerita atau tema utuh (*maqtha’* / rangkaian ayat)**, bukan dipotong paksa per satu ayat pendek.

- **Ritme tenang & khusyuk:** satu ayat sering hanya berdurasi beberapa detik tilawah. Rangkaian ayat utuh memberi ruang napas agar satu adegan dapat direnungkan tanpa perpindahan yang terburu-buru.
- **Keutuhan makna:** menghindari pemotongan sebab-akibat, gaya bahasa, atau metafora yang baru utuh ketika beberapa ayat dibaca berurutan.
- **Skalabilitas produksi & tinjauan:** lebih realistis memproduksi dan meninjau episode tematik bermutu tinggi ketimbang ribuan klip pendek yang terfragmentasi.

## 2. Aturan Cakupan Episode

| Jenis konteks | Rekomendasi cakupan | Contoh |
|---|---|---|
| **Tema alam / kosmos / penciptaan** | `3–15` ayat yang membentuk satu kesatuan gagasan | `Al-Mulk 67:1–5`, `An-Naba 78:6–16`, `Al-Ghasyiyah 88:17–20` |
| **Kisah / narasi historis** | Satu babak kisah utuh dengan latar tempat/alam/waktu saja (**BR06**: tanpa sosok nabi/Allah) | `Al-Kahfi 18:10–22` (nuansa gua, cahaya, waktu) |
| **Surah pendek** | Satu surah utuh = satu episode | Surah pendek Juz 30 bila layak secara kontekstual |
| **Ayat tunggal yang memang berdiri utuh** | Diperbolehkan sebagai pengecualian sadar | `Al-Baqarah 2:255`, atau POC teknis awal `Al-Anbiya 21:33` |

## 3. Struktur Adegan & Kontinuitas Mode Tonton

1. **Struktur 3–6 babak tenang:** setiap episode umumnya memiliki babak pembuka (pengenalan suasana), babak inti (perkembangan tema), dan babak penutup reflektif.
2. **Progres dipetakan ke seluruh rentang ayat episode:**
   - Saat pengguna berpindah ayat di **dalam** rentang episode yang sama (misalnya `55:19` → `55:20`), panggung visual **tidak di-reset** atau di-*remount*.
   - Hanya lapisan teks Arab, terjemahan Indonesia, indikator posisi ayat dalam episode, dan audio ayat yang berganti (**BR03**).
   - Transisi adegan mengikuti posisi ayat dalam rentang episode dan progres audio yang sedang diputar.
3. **Kontrol pengguna tetap utama:**
   - Pengguna dapat memilih adegan secara manual (menghentikan sinkronisasi otomatis sementara hingga menekan *Putar* atau memilih *Ikuti alur episode*).
   - Visual selalu dapat disembunyikan kapan saja, tanpa *autoplay* paksa (**BR07**).
   - Pada `prefers-reduced-motion: reduce`, seluruh animasi *Ken Burns* dan transisi dinonaktifkan (hanya gambar diam).

## 4. Batas Integritas Wajib (**BR01–BR08**)

- **BR03:** Teks Arab, terjemahan, tafsir, dan audio selalu berada pada lapisan terpisah di luar frame gambar/video. Dilarang menanam teks di dalam aset visual.
- **BR06:** Tidak ada penggambaran Allah, malaikat, maupun nabi/rasul. Untuk visualisasi alam/kosmos yang tidak berskala, cantumkan label ilustratif yang jujur (mis. *Visualisasi tidak berskala*).
- **BR08:** Waktu sinkronisasi produksi akhir wajib diturunkan dari rekaman berizin masing-masing qari (bukan angka detik fiktif di storyboard).
- **Status draf:** Semua episode tetap berstatus `draft` sampai lolos tinjauan peninjau independen (**D06**) dan verifikasi hak aset (**D07**).

## 5. Status Episode Draf Saat Ini

Daftar rencana episode lanjutan dan kerangka adegan netralnya tersedia di [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md).

| ID Episode | Rentang saat ini | Status aset | Catatan menuju standar *passage-based* |
|---|---|---|---|
| `poc-anbiya-21-33` | `21:33` | 5/5 gambar diam draf | POC awal; kandidat diperluas ke `21:30–33` pada iterasi produksi berikutnya |
| `poc-rahman-55-19-20` | `55:19–20` | 5/5 gambar diam draf | Multi-ayat; sudah menampilkan progres berkesinambungan antar ayat `19` ↔ `20` |
| `poc-mulk-67-3-4` | `67:1–5` | 5/5 gambar diam draf | Diperluas dari `67:3–4` ke `67:1–5`; folder aset tetap `public/media/mulk-67-3-4/` |
| `poc-naba-78-6-16` | `78:6–16` | 6/6 gambar diam draf | Gelombang 2 selesai di `public/media/naba-78-6-16/`; menunggu tinjauan D06/D07 |
| `poc-ghasyiyah-88-17-20` | `88:17–20` | 4/4 gambar diam draf | Gelombang 2 selesai di `public/media/ghasyiyah-88-17-20/`; menunggu tinjauan D06/D07 |
