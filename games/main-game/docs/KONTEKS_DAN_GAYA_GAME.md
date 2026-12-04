# Across the Sea — konteks dan gaya bersama

Dokumen ini adalah acuan cerita, visual, dan pengalaman bermain untuk seluruh anggota. Untuk aturan penyerahan kode quest, gunakan bersama [KONTRAK_QUEST_TIM.md](KONTRAK_QUEST_TIM.md). Jika ada perubahan desain yang memengaruhi anggota lain, sepakati dengan integrator sebelum mengubah ID, nama file, atau alur.

## Status proyek

Game saat ini adalah **prototipe**, bukan cerita lengkap. Map kapal Tiled, karakter sementara, kamera, collision, minimap, dialog, dan tujuh titik quest sudah disiapkan. Quest dibuka berurutan; sebagian besar masih memakai minigame panel dummy. Q5 memiliki dua panel dummy, dan Q6 saat ini berupa dialog placeholder.

Map dermaga Bahari yang bisa dijelajahi dan interaksi diskusi di pulau adalah **rencana berikutnya**, belum tersedia. Map Aruna dan Cendana juga belum dibuat. Cutscene dan materi pelajaran masih perlu dikembangkan. Pemuat modul untuk kiriman quest dari anggota **belum tersedia**, sehingga folder quest belum bisa langsung dipasang hanya dengan menyalinnya.

## Konsep cerita

Kapten Nara membawa awak dan warga meninggalkan Pulau Aruna pada malam hari. Lonjakan harga kebutuhan pokok menimbulkan konflik antara warga dan pedagang. Mereka menuju Pulau Bahari untuk mendapatkan bantuan dan bermusyawarah. Di perjalanan, awak menghadapi masalah kesehatan dan kebocoran, sementara mercusuar Bahari padam.

Nara dan Dimas menyiapkan baterai cadangan di kapal lalu membantu Lena melalui radio. Setelah mercusuar kembali menyala, kapal dapat berlabuh. Rombongan bermusyawarah di Bahari, melanjutkan perjalanan ke Cendana, lalu menghitung rute pulang. Cerita menekankan kerja sama, pembelajaran, dan penyelesaian konflik dengan dialog.

## Karakter bersama

| Nama dalam cerita | Sprite saat ini | Peran |
| --- | --- | --- |
| Kapten Nara | `nara.png` | Pemain dan pengambil keputusan |
| Rizki | `bima.png` | Navigator; membantu gerak dan rute kapal |
| Dimas | `dimas.png` | Teknisi mesin, pipa, baterai dan komunikasi |
| Sari | `sari.png` | Petugas kesehatan |
| Ayu | `ayu.png` | Perwakilan warga Aruna |
| Pak Raka | `raka.png` | Pedagang dan peserta musyawarah |
| Lena | `lena.png` | Petugas mercusuar di darat; berkomunikasi melalui radio |
| Frau Freya | `mira.png` | NPC Cendana untuk dialog bahasa Jerman |
| Bestie | `bestie.png` | Asisten kompas digital yang memberi petunjuk |

Nama file `bima.png` dan `mira.png` tetap dipakai oleh kode; jangan mengubah nama filenya tanpa koordinasi. Panduan cerita juga menyebut **Mira** pada contoh dialog bahasa Jerman, sedangkan tabel tokoh menyebut Frau Freya. Nama final perlu disepakati; sampai itu terjadi, game memakai nama Frau Freya.

Nara memiliki animasi jalan empat arah. NPC kapal saat ini memakai sprite diam dan dialog singkat. Lena dan Frau Freya belum hadir sebagai karakter yang bisa ditemui di map; sprite mereka tersedia untuk cutscene dan pengembangan lokasi.

## Arah visual

- Gaya: pixel art 2D top-down, suasana pelayaran malam menjelang fajar. Hindari menggunakan aset dari game lain tanpa izin.
- Referensi utama: `assets/maps/ship_map.json`, `ship_tileset.png`, dan `hull.png` pada folder yang sama; tampilan kapal yang digunakan adalah dek kayu, laut biru gelap, ruang kapal, dan lampu hangat.
- Skala dasar map Tiled: **32 × 32 px per tile**. Sprite manusia yang tersedia: **32 × 48 px per frame**; Bestie **32 × 32 px per frame**. Sprite sheet manusia empat baris: bawah, kiri, kanan, atas.
- Ukuran kanvas logis game: **960 × 600 px**. Kamera mengikuti pemain pada map kapal berukuran **1856 × 960 px**. Ukuran tampilan browser dapat berubah, tetapi koordinat desain UI menggunakan ukuran kanvas logis.
- Pertahankan pixel yang tajam dan skala konsisten. Objek besar boleh terdiri dari beberapa tile; titik pijak karakter harus selaras dengan lantai dan dasar benda.
- Cahaya lampu berwarna hangat, laut dan bayangan cenderung biru gelap, teks harus tetap mudah dibaca. Gunakan warna aksen secukupnya untuk interaksi dan informasi penting.

Warna acuan antarmuka saat ini, bukan kewajiban untuk seluruh aset:

| Penggunaan | Warna |
| --- | --- |
| Latar gelap luar game | `#080c19` |
| Panel dialog | `#17243a` |
| Bingkai hangat | `#f2cb82` |
| Teks utama | `#f5f5ed` |
| Aksen informasi | `#80d8ff` |

Font dialog saat ini memakai `monospace`; panel memakai bentuk kotak dan bingkai sederhana. Aset UI final boleh menggantikannya, tetapi jangan gunakan teks kecil yang sulit dibaca atau mengandalkan warna saja untuk petunjuk.

## Interaksi dan antarmuka

Pemain bergerak dengan WASD atau tombol panah. Dekati titik quest atau NPC lalu tekan `E`; titik quest juga dapat diklik. Titik quest aktif ditampilkan pada map dan minimap. Hanya quest berikutnya yang terbuka; quest yang sudah selesai ditandai selesai.

Cutscene memiliki dialog bergaya visual novel. Klik, Spasi, atau Enter melanjutkan teks. Esc melewati cutscene biasa; pada dialog placeholder Quest 6, Esc membatalkan quest dan kembali ke kapal. Lihat [PANDUAN_CUTSCENE.md](PANDUAN_CUTSCENE.md) untuk lokasi file dialog dan cara mengganti gambar.

Sesi dan stopwatch dikelola Lazarus. Stopwatch dimulai setelah cutscene pembuka dan tetap berjalan selama permainan serta cutscene berikutnya. Score final hanya dicatat setelah semua quest selesai. Leaderboard bersama membutuhkan Firebase dan internet; sinkronisasi dapat tertunda ketika koneksi terputus.

## Alur quest dan lokasi

| ID | Isi dan lokasi cerita | Titik prototipe | Prasyarat |
| --- | --- | --- | --- |
| `quest-1` | Konflik harga: pasar dan dermaga Aruna; Ayu dan Pak Raka | `price_analysis` di kapal, sementara | Sesi dimulai |
| `quest-2` | GLB, GLBB, dan persamaan kuadrat; Rizki di anjungan | `glb_glbb` | Q1 |
| `quest-3` | Kesehatan, sistem koordinasi, dan Penicillium; Sari | `coordinate_system` | Q2 |
| `quest-4` | Fluida, pipa, katup, dan pompa; Dimas | `fluid` | Q3 |
| `quest-5` | Kimia baterai di kapal, lalu bantu Lena memulihkan generator lewat radio | `lewis` → `radio` | Q4 |
| `quest-6` | Musyawarah di Bahari, lalu dialog Jerman di Cendana | `ship_repair` membuka dialog placeholder | Q5 |
| `quest-7` | Aturan sinus dan cosinus untuk navigasi pulang bersama Rizki | `navigation` di ruang peta/anjungan kapal | Q6 |

Di Q5, pemain tidak pergi ke mercusuar. Q5 baru selesai setelah tahap baterai dan tahap radio. Jika halaman dimuat ulang sebelum Q5 selesai, tahap baterai diulang. Secara cerita, catatan konflik Q1 akan membantu musyawarah Q6; mekanisme menyimpan pilihan Q1 belum tersedia dan perlu disepakati serta dibuat oleh integrator.

Rancangan perpindahan Q6: kapal berlabuh → pemain masuk map Bahari → diskusi dengan karakter → perjalanan ke Cendana → dialog → kembali ke kapal untuk Q7. **Map Bahari dan transisi yang dapat dijelajahi belum diimplementasikan.** Saat ini Q6 hanya menjalankan dialog berurutan di layar placeholder, lalu membuka Q7.

## Penyerahan aset kepada integrator

Untuk map, berikan JSON Tiled dan semua gambar yang dirujuknya dalam satu paket, preview, daftar layer, koordinat spawn/titik interaksi, serta sumber dan lisensi aset. Jangan sekadar mengirim preview. Map baru harus mempertahankan jalur yang bisa dilewati dan tempat interaksi yang dapat dicapai; collision dan posisi pemain diuji lagi setelah integrasi.

Untuk sprite atau item, kirim PNG transparan, ukuran frame, urutan frame/arah, titik pijak yang disarankan, dan kredit aset. Untuk cutscene, kirim gambar latar dan naskah dialog terpisah agar teks tetap dapat diedit. Gunakan nama file yang konsisten dan hindari mengedit file anggota lain.

Sumber teknis saat ini: `js/data/characters.js`, `js/data/quests.js`, `js/data/cutscenes.js`, `js/scenes/GameScene.js`, dan `units/uGameSession.pas`. [ASSET_GUIDE.md](ASSET_GUIDE.md) menjelaskan cara mengganti aset; kontrak quest menjelaskan batas tanggung jawab dan format kode. Catat semua lisensi dan asal aset di `assets/ASSET_CREDITS.md` atau kredit modul masing-masing.
