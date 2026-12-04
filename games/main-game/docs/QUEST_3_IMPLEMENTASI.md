# Quest 3 — Alarm di ruang awak

Quest 3 dibuka dari titik `coordinate_system` setelah Quest 2 dikonfirmasi selesai. `Quest3Scene.js` berisi empat tahap: tindakan darurat, permainan impuls dengan WASD/panah, urutan respons hormon, dan simulasi alur produksi antibiotik. Setelah ringkasan medis, tombol selesai mengirim `quest-3` melalui `GameScene`; progress baru dibuka setelah konfirmasi Lazarus. Esc membatalkan quest dan mengembalikan pemain ke map. Jika dibuka lagi, tahap diulang dari awal. Stopwatch tetap berjalan.

Paket aset berada di `assets/quest3/`; sumber dan ukuran setiap file dicatat dalam `assets/quest3/README.md`. Aset UI, jalur dan ilustrasi dipakai di scene; gambar benda medis disertakan untuk pengembangan map dan belum ditempatkan sebagai objek Tiled. Kode tahap dan teks dapat disunting di `js/scenes/Quest3Scene.js`, sedangkan daftar aset yang dimuat berada di `js/scenes/BootScene.js`.

Rangkaian produksi adalah representasi konsep, bukan petunjuk pembuatan obat. Gejala tidak memastikan diagnosis, dan tenaga medis dihubungi pada awal quest. Laporan dokter dalam ringkasan menjelaskan bakteri meningokokus yang sudah diuji peka terhadap penisilin; tindakan dan pengobatan ditentukan oleh tenaga medis. Penanganan tidak menunggu pemain menyelesaikan simulasi.

Scene ini terintegrasi langsung secara khusus untuk `quest-3`. Pemuat modul yang direncanakan dalam `KONTRAK_QUEST_TIM.md` masih belum tersedia.
