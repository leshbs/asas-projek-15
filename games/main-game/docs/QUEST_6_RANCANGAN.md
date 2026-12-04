# Rancangan Quest 6 Bahari dan Cendana

Kapten Nara membantu warga dan pedagang menyepakati pembagian beras di Bahari. Setelah itu, ia singgah di Cendana untuk menemui Frau Freya dan membawa peta serta kompas ke kapal Lazarus. Kedua tahap membuka persiapan rute pulang di Quest 7.

## Alur bermain

| Tahap | Lokasi | Aksi dan kondisi lanjut |
| --- | --- | --- |
| Turun ke Bahari | Titik turun Lazarus `ship_repair` sekitar `(688, 560)` | Setelah Quest 5 dikonfirmasi, tekan **E** atau klik penanda kapal dari dekat untuk turun. |
| Musyawarah | Plaza Musyawarah, Pulau Bahari | Bicara dengan Ayu tentang keluarga yang membutuhkan bantuan dan Pak Raka tentang pencatatan stok. Di meja plaza, pilih usul yang mencatat stok secara terbuka dan mendahulukan keluarga yang paling membutuhkan. |
| Berlayar ke Cendana | Gangway marina selatan Bahari lalu Lazarus | Naik setelah ada kesepakatan. Kapal tiba di Cendana dan penanda yang sama berubah menjadi **Turun ke Cendana**. |
| Temui Frau Freya | Kartenhaus di timur laut pelabuhan Cendana | Ikuti papan arah dan seberangi jembatan pertama. Jawab dua pertanyaan bahasa Jerman tentang posisi peta dan tujuan gerak kompas. |
| Ambil perlengkapan | Meja di depan Kartenhaus | Tekan **E** atau klik dari dalam area meja untuk mengambil peta dan kompas. Panah kuning berpindah ke gangway. |
| Kembali ke kapal | Dermaga barat daya Cendana | Naik ke Lazarus membawa perlengkapan. Kapal mengirim hasil `quest-6`. Setelah Lazarus mengonfirmasi, penanda **Navigasi Pulang** di anjungan sekitar `(1168, 336)` aktif. |

## Dialog dan umpan balik

- **Bahari.** Usul membagikan stok sesuai urutan kedatangan memunculkan tanggapan Ayu tentang keluarga yang bisa datang terlambat. Pemain dapat kembali ke meja sesudah menutup dialog.
- **Cendana.** *Die Karte liegt auf dem Tisch* berarti peta **berada di atas meja**. *Ich lege den Kompass auf den Tisch* berarti Freya **meletakkan kompas ke atas meja**. Jawaban keliru memberi petunjuk tentang posisi atau tujuan, lalu pemain dapat mencoba ulang pertanyaan yang sama.
- **Eksplorasi opsional.** Dua jembatan di sisi timur pelabuhan menghubungkan Cendana lama dengan plaza Arena Aliansa, lambang FC Bayara Cendana, dan area parkir dengan mobil sport perak. Ketiga titik dapat diperiksa sebelum kembali ke kapal.

Gerakkan Nara dengan **WASD** atau tombol panah. Gunakan **E** atau klik untuk berinteraksi dan tombol **1** atau **2** atau klik untuk memilih jawaban. **Esc** menutup dialog terlebih dahulu. Saat dialog tertutup, **Esc** kembali ke kapal dan mengulang pulau yang sedang dikunjungi ketika dibuka lagi.

## Progres sesi dan peta

Setelah musyawarah, akses Cendana disimpan selama halaman permainan tetap terbuka. Jika laporan akhir gagal atau konfirmasi terlambat, titik turun Lazarus menyediakan pengiriman ulang hasil Quest 6 dari kapal. Jika halaman dimuat ulang sebelum hasil dikonfirmasi, Quest 6 dimulai dari Bahari. Quest 7 mengikuti progres yang dikonfirmasi oleh Lazarus.

Map Bahari berukuran **108 × 66 tile** dengan tile **32 px**. Pemain tiba di marina selatan dan mengikuti bulevar ke Plaza Musyawarah. Dua jembatan di timur menuju kawasan pantai, sedangkan mercusuar berada di barat laut. Minimap menunjukkan posisi pemain dan tujuan yang sedang aktif. Edit [peta Bahari](../assets/maps/bahari_map.json) bersama tileset-nya. Perbarui [preview Bahari](../assets/maps/bahari_preview.png) jika tata letak berubah karena gambar itu juga dipakai oleh minimap.

Map Cendana berukuran **52 × 24 tile** dengan tile **32 px**. Penanda `player_spawn`, `freya_dialog`, `navigation_table`, dan `return_ship` pada layer `interactions` menentukan posisi kedatangan, Frau Freya, meja, dan gangway. Edit [peta Cendana](../assets/maps/cendana_map.json) bersama tileset di folder yang sama.
