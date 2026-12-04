# Laporan Pengujian Prototipe Game Quest

**Proyek:** Project ASAS 15 — `NEW_LAZARUS`  
**Tanggal pengujian:** 3 Desember 2026  
**Jenis:** pengujian fungsi, batas masukan, dan simulasi integrasi  
**Lingkungan:** Windows, Lazarus/Free Pascal 3.2.2, Node.js. Game HTML masih dummy dengan tiga quest contoh.

## Tujuan

Memeriksa validasi nama, pengelolaan sesi, stopwatch, penyelesaian quest, penyimpanan skor lokal, dan perilaku antrean sinkronisasi. Pengujian ini merupakan bahan awal laporan kelompok; hasil yang belum diuji harus dilengkapi setelah pengujian nyata.

## A. Hasil pengujian logika Lazarus

Pengujian dilakukan dengan program `tests/session_checks.pas`. Penyimpanan skor diuji dalam direktori sementara terpisah dari leaderboard pengguna. Seluruh pemeriksaan berikut menghasilkan **PASS**.

| No. | Masukan atau kondisi | Hasil yang diharapkan dan diamati | Hasil |
|---|---|---|---|
| 1 | Nama kosong | Nama ditolak | Lulus |
| 2 | Nama dua karakter (`ab`) | Nama ditolak karena kurang dari batas minimum | Lulus |
| 3 | Nama tiga karakter (`abc`) | Nama diterima | Lulus |
| 4 | Nama 20 karakter | Nama diterima | Lulus |
| 5 | Nama 21 karakter | Nama ditolak karena melebihi batas maksimum | Lulus |
| 6 | Nama valid dan mulai sesi | Sesi berhasil dibuat | Lulus |
| 7 | Selesaikan quest sebelum game siap | Quest ditolak; stopwatch belum berjalan | Lulus |
| 8 | Game siap dan waktu berlalu | Stopwatch mulai berjalan | Lulus |
| 9 | Akhiri game sebelum semua quest selesai | Permintaan penyelesaian ditolak | Lulus |
| 10 | ID quest yang tidak dikenal | Quest ditolak | Lulus |
| 11 | Quest pertama dikirim dua kali | Jumlah quest selesai tetap satu | Lulus |
| 12 | Ketiga quest contoh selesai | Game dapat diselesaikan | Lulus |
| 13 | Tunggu setelah game selesai | Waktu berhenti dan tidak bertambah | Lulus |
| 14 | Permintaan selesai dikirim lagi | Permintaan kedua ditolak | Lulus |
| 15 | Simpan lalu baca skor selesai | Nama dan skor berhasil disimpan dan dibaca dari file lokal uji | Lulus |
| 16 | Reset sesi | Status, waktu, dan jumlah quest kembali ke keadaan awal | Lulus |

**Batas hasil:** pemeriksaan ini menjalankan logika Pascal secara langsung. Tombol, tampilan form, browser, dan leaderboard bersama tidak otomatis terbukti oleh pengujian ini. Pemeriksaan nama menggunakan fungsi program yang menghitung panjang string; karakter multibyte belum diuji.

## B. Hasil simulasi antrean sinkronisasi

Pengujian dilakukan dengan `tests/bridge_checks.cjs`. Firebase, browser, dan penyimpanan lokal digantikan objek tiruan dalam Node.js; **tidak ada data uji yang dikirim ke Firebase nyata**.

| No. | Kondisi simulasi | Hasil yang diharapkan dan diamati | Hasil |
|---|---|---|---|
| 1 | Status selesai dimasukkan ke antrean, kemudian lingkungan JavaScript dibuat ulang dengan penyimpanan tiruan yang sama | Data hasil masih tersedia untuk dikirim | Lulus |
| 2 | Hasil belum mendapat konfirmasi pengiriman | Penutupan tab belum dijadwalkan | Lulus |
| 3 | Pengiriman tiruan berhasil | Hasil dihapus dari antrean dan penutupan dijadwalkan | Lulus |
| 4 | Browser menerima status pembatalan dari Lazarus | Status pembatalan masuk antrean | Lulus |

**Batas hasil:** ini simulasi, bukan pengujian putus internet atau menutup browser sungguhan. Belum terbukti bahwa hasil atau pembatalan yang belum diterima browser akan tersimpan. Antrean saat ini bergantung pada profil browser, data browser, dan port localhost yang sama.

## C. Build dan akses database

| Pemeriksaan | Hasil |
|---|---|
| Kompilasi proyek `NEW_LAZARUS` setelah perubahan server lokal | Berhasil menghasilkan `project_asas15_v2.exe` |
| Pemeriksaan sintaks JavaScript sebelumnya | Berhasil; bukan pengujian perilaku pada browser |
| Membaca endpoint Firebase selama pemeriksaan sebelumnya | HTTP 200 dan `null` pada saat diperiksa; menandakan endpoint dapat dibaca dan belum ada sesi pada saat itu |
| Membuka jendela aplikasi | Pengguna melaporkan homepage muncul. Pada pemeriksaan otomatis sebelumnya proses berjalan tetapi jendela tidak terdeteksi; pengujian alur GUI penuh belum selesai. |

Respons baca Firebase tidak membuktikan autentikasi anonim, aturan tulis, pengiriman skor, atau sinkronisasi dua komputer berhasil.

## D. Pengujian yang masih harus dilakukan

Isi kolom hasil berdasarkan pengamatan nyata. Gunakan nama percobaan yang disepakati kelompok; sesi pengujian dapat muncul di leaderboard bersama.

| No. | Skenario | Hasil yang diharapkan | Hasil aktual |
|---|---|---|---|
| 1 | Masukkan nama kosong, 2, 3, 20, dan 21 karakter pada homepage | Pesan dan penerimaan nama sesuai batas | Belum diuji pada GUI |
| 2 | Selesaikan quest dan kembali sebelum selesai | Sesi dibatalkan dan tidak mendapat peringkat akhir | Belum diuji menyeluruh |
| 3 | Selesaikan tiga quest dummy hingga akhir | Stopwatch berhenti dan skor tampil dengan benar | Belum diuji menyeluruh |
| 4 | Mainkan dari komputer A dan buka leaderboard di komputer B | Progress dan persentase muncul pada komputer B | Belum diuji |
| 5 | Selesaikan permainan dengan dua waktu berbeda | Peringkat final diurutkan dari waktu tercepat | Belum diuji |
| 6 | Putuskan internet, selesaikan game, lalu sambungkan kembali | Hasil yang sudah masuk antrean dikirim saat koneksi dan browser tersedia kembali | Belum diuji nyata |
| 7 | Tutup dan buka kembali browser dengan profil dan port yang sama setelah hasil masuk antrean | Antrean tetap tersedia dan dikirim setelah terhubung | Belum diuji nyata |
| 8 | Selesaikan permainan dan tunggu sinkronisasi | Notifikasi muncul dan tab mencoba menutup; jika browser menolak, tab dapat ditutup manual | Belum diuji nyata |
| 9 | Buka game Phaser asli | Event game sesuai kontrak Lazarus dan Firebase | Belum tersedia |

## Catatan untuk artikel atau presentasi

Jelaskan bahwa ada tiga lapisan: Lazarus mengelola nama, sesi dan stopwatch; halaman game mengirim peristiwa quest; Firebase menyimpan progress bersama. Cantumkan hasil tabel A–C sebagai hasil yang sudah diamati dan tabel D sebagai pekerjaan lanjutan, bukan sebagai hasil lulus. Tambahkan tanggal, nama penguji, tangkapan layar, dan hasil aktual setelah pengujian GUI dan dua komputer dilakukan.
