# Proyek Lazarus: satu game quest

Buka `project_asas15.lpi` di Lazarus. Repositori menyertakan `project_asas15_v2.exe` untuk Windows x86-64. `games/main-game/index.html` adalah halaman game Phaser top-down.

Game berisi cut scene awal dan akhir, pemain yang bergerak dengan WASD atau tombol panah, dan tujuh titik quest yang terbuka berurutan. Quest 3 memiliki minigame tersendiri; quest lainnya masih menggunakan panel contoh atau dialog sementara. ID `quest-1` sampai `quest-7` sama dengan yang ada di `units/uGameSession.pas`.

Kode game berada di `games/main-game/js/`. `scenes/GameScene.js` menangani map, pergerakan, kedalaman objek, dan interaksi; `scenes/QuestScene.js` menangani tampilan quest; sedangkan `bridge.js` menghubungkan game dengan Lazarus dan Firebase. Panduan mengganti placeholder menjadi aset final ada di `games/main-game/docs/ASSET_GUIDE.md`.

Jumlah dan ID quest contoh ada di `units/uGameSession.pas` (`QuestCount` dan `QuestIds`). Ubah ID itu bersama tim game dan sesuaikan game dummy. Stopwatch dimulai setelah event `game-ready`; skor lokal disimpan hanya jika semua quest sudah selesai dan event `game-completed` diterima. Menutup layar sesi membatalkan sesi yang belum selesai.

Game dibuka oleh Lazarus dan menerima ID sesi pada URL hash. Gunakan endpoint lokal `POST /api/event` dengan JSON `{ "sessionId": "...", "event": "game-ready" }`, `quest-completed` (sertakan `questId`), atau `game-completed`. HTTP 202 berarti event masuk antrean, bukan selesai diproses. Baca `GET /api/status` untuk melihat status terkonfirmasi, dan pastikan `sessionId` cocok. Waktu final tersedia dalam `elapsedMilliseconds` saat `status` adalah `completed`. Game lama harus berhenti jika sesi sudah tidak aktif atau ID berbeda. Contoh ada di `games/main-game/bridge.js`.

Firebase: aktifkan Anonymous pada Authentication, lalu salin isi `firebase-database.rules.json` ke Realtime Database > Rules dan publikasikan. Rules ini membuat nama, progress, dan hasil di `/sessions` dapat dibaca publik; hanya akun anonim pemilik UID yang dapat menulis catatan miliknya. Rules memvalidasi bentuk data tetapi tidak mencegah pemain memalsukan skor. Jangan menaruh data sensitif di leaderboard.

Game Phaser menggunakan Firebase SDK melalui internet dan menyinkronkan status terkonfirmasi dari Lazarus. Leaderboard Lazarus membaca data bersama setiap 2 detik melalui WinINet di Windows. Persentase dihitung dari quest selesai dibagi total quest; hanya sesi completed yang diberi peringkat waktu. Skor lokal di `data/leaderboard.json` tetap disimpan sebagai cadangan terpisah; settings ada di `data/settings.json`.

Game Phaser menyimpan perubahan yang sudah diterima dari Lazarus dalam antrean localStorage browser dan mencoba mengirim ulang saat game dibuka kembali. Setelah semua quest, game mengirim penyelesaian otomatis dan menampilkan cut scene akhir setelah status final diterima. Saat offline, game menampilkan status sinkronisasi tertunda.

Antrean ini hanya bertahan dalam browser, profil, dan alamat localhost (termasuk port) yang sama. Menghapus data browser atau berganti port dapat membuat antrean lama tidak terlihat. Akun anonim yang terikat pada antrean harus tetap ada agar dapat mengirim catatan miliknya. Status terakhir yang diterbitkan Lazarus dipertahankan setelah keluar sesi agar browser dapat menangkap pembatalan atau penyelesaian, tetapi sesi baru dapat menggantikannya. Jika browser ditutup sebelum menerima status terakhir dari Lazarus, perubahan itu belum masuk antrean. Ini belum merupakan sinkronisasi latar belakang saat browser tertutup. Firebase tidak memverifikasi kebenaran skor.

## Kompatibilitas Linux lintas distribusi

Catatan ini berlaku untuk semua distribusi Linux, termasuk Debian, Ubuntu, Fedora, Arch Linux, dan openSUSE. Dukungan launcher dan game browser bergantung pada komponen yang berbeda.

- **Launcher Lazarus.** Build native di semua distro Linux masih memerlukan penggantian unit `Windows` dan `WinInet` di `units/uLeaderboard.pas` serta pemanggilan `ShowWindow` dan `SetForegroundWindow` di `units/uLevelSelect.pas`.
- **Game Phaser.** Kebutuhannya sama di setiap distro, yaitu browser yang mendukung JavaScript modules dan Canvas atau WebGL, serta akses ke server sesi Lazarus untuk progres, stopwatch, dan skor lokal. Pengujian di Chromium pada Linux mencakup alur Aruna hingga Quest 2 dan Quest 6 dengan respons server simulasi. Kompatibilitas per distro belum diverifikasi.

## Pengujian

`tests/session_checks.pas` menguji validasi nama, timer, urutan quest, quest ganda, reset dan penyimpanan skor lokal; jalankan executable uji dari folder sementara agar tidak mengubah leaderboard pengguna. Pengujian browser dilakukan dengan membuka game dari Lazarus dan menyelesaikan ketujuh quest.

Uji di dua komputer dengan akun Firebase, rules, dan internet aktif: buka aplikasi di kedua komputer, mulai sesi dengan nama berbeda, selesaikan satu quest pada komputer pertama, dan cek persentase pada leaderboard komputer kedua. Selesaikan semua quest di keduanya dan periksa urutan waktu. Periksa juga pembatalan dan koneksi putus. Minigame ketujuh quest masih contoh.
