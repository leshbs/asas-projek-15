# Kontrak pembuatan quest untuk tim

Dokumen ini adalah aturan bersama untuk membuat quest Phaser yang mudah digabungkan. Berikan dokumen ini kepada seluruh anggota dan integrator sebelum pekerjaan dimulai.

## Status proyek saat ini

**Titik tujuh quest dan urutan dependensi telah disiapkan dalam kode proyek. Pemuat modul dalam kontrak ini belum diterapkan.** Quest 3 sudah mempunyai `Quest3Scene.js` tersendiri; Quest 6 memakai scene Bahari dan Cendana. Sebagian quest lain masih memakai panel contoh atau dialog sementara. Integrator perlu membuat pemuat modul seperti bagian **Tugas integrator** di bawah terlebih dahulu. Setelah pemuat itu selesai dan diuji, folder quest yang mengikuti kontrak dapat disalin ke proyek tanpa mengubah kode pusat untuk setiap kiriman. Executable telah dikompilasi dengan tujuh quest.

Nama file, fungsi, parameter dan ID di dokumen ini adalah aturan yang disepakati, bukan fitur yang sudah otomatis tersedia. Phaser yang dipakai proyek adalah 3.80.1.

## Pembagian pekerjaan

| Folder dan ID | Materi dan titik interaksi | Terbuka setelah |
| --- | --- | --- |
| `quest-1` | Konflik harga: Aruna; panel `price_analysis` di kapal sebagai lokasi sementara | Mulai sesi |
| `quest-2` | Gerak kapal: anjungan, `glb_glbb` | Quest 1 |
| `quest-3` | Krisis awak: ruang kesehatan, `coordinate_system` | Quest 2 |
| `quest-4` | Saluran pipa: ruang mesin, `fluid` | Quest 3 |
| `quest-5` | Mercusuar: panel baterai `lewis` di kapal, lalu `radio` untuk memandu Lena di darat | Quest 4 |
| `quest-6` | Bahari dan Cendana: `ship_repair` di kapal menjadi titik turun untuk kedua pulau | Quest 5 |
| `quest-7` | Navigasi pulang: anjungan, `navigation` | Quest 6 |

Satu orang atau satu kelompok memiliki satu folder. ID harus persis sama dengan `js/data/quests.js` dan `units/uGameSession.pas`. Sistem sesi menerima quest secara berurutan. Titik Q1 di kapal menjadi pengganti sementara sampai map Aruna tersedia.

### Isi dan dependensi cerita

- Q1: indeks harga dan dialog Ayu serta Pak Raka. Hasil catatan seharusnya dipakai dalam musyawarah Q6.
- Q2: GLB/GLBB dan persamaan kuadrat untuk gerak kapal.
- Q3: tindakan kesehatan, sistem koordinasi, dan informasi Penicillium bersama Sari.
- Q4: tekanan fluida, susunan pipa, dan pompa bersama Dimas.
- Q5: tantangan kimia tentang baterai di kapal lebih dahulu, lalu simulasi induksi untuk memandu Lena melalui radio; kedua bagian diperlukan untuk selesai. Pemain tidak datang ke mercusuar.
- Q6: pilihan musyawarah di Bahari dan latihan bahasa Jerman di Cendana. Bawa peta dan kompas kembali ke Lazarus untuk menyelesaikan quest. Lihat [Rancangan Quest 6](QUEST_6_RANCANGAN.md).
- Q7: aturan sinus dan cosinus untuk menghitung arah pulang.

Status saat ini hanya menyimpan jumlah quest yang selesai, belum menyimpan pilihan atau catatan Q1 untuk diteruskan ke Q6. Oleh karena itu jangan membuat modul anggota bergantung pada data pilihan tersebut sampai integrator menetapkan format dan implementasinya. Ketujuh minigame dan cut scene cerita masih berupa pekerjaan lanjutan.

## Yang harus diserahkan anggota

Untuk `quest-1`, misalnya:

```text
quest-1/
├── quest.js
├── README.md
├── ASSET_CREDITS.md
└── assets/
    ├── panel.png
    └── click.wav
```

Nama folder dan `quest.js` wajib persis seperti di atas. `assets/` boleh kosong; cantumkan aset yang digunakan serta lisensinya di `ASSET_CREDITS.md`. `README.md` menjelaskan cara bermain, kondisi menang, cara membatalkan, dan langkah pengujian. Kirim **seluruh folder** kepada integrator, bukan hanya `quest.js`.

Integrator menyalinnya ke `games/main-game/js/quests/quest-1/`. Gunakan folder dan ID yang sesuai untuk quest lainnya. Jangan mengirim hasil unduhan library Phaser, Firebase, atau file proyek Lazarus di dalam folder quest.

## Kontrak kode

`quest.js` harus berupa ES module yang mengekspor dua fungsi berikut:

```javascript
export function preload(scene) {
  // Daftarkan aset bila ada; fungsi ini boleh kosong.
}

export function create(scene, { onComplete, onCancel }) {
  // Buat UI dan logika minigame di sini.
  // Kembalikan fungsi untuk melepas resource.
  return function destroy() {};
}
```

- `scene` adalah instance Phaser `QuestScene` milik integrator. Ukuran area tampilan adalah **960 × 600 piksel**. Titik `(0, 0)` berada di kiri atas.
- `preload(scene)` dipanggil oleh integrator pada fase `preload()` scene, **sebelum** `create`. Jangan memanggil `scene.load.start()` sendiri atau berharap aset tersedia sebelum proses preload selesai.
- `create(...)` dipanggil saat quest dibuka. Buat semua objek UI dan siapkan interaksi di sini. `onComplete()` berarti kondisi menang tercapai; `onCancel()` berarti pemain keluar tanpa menyelesaikan quest. Keduanya tanpa argumen.
- Kembalikan `destroy()` yang aman dipanggil lebih dari sekali. Fungsi ini melepas objek, timer, tween dan listener yang dibuat quest. Integrator memanggilnya pada selesai, batal, dan ketika scene ditutup.
- Panggil salah satu callback **maksimal satu kali per pembukaan**. Matikan interaksi setelah callback dipanggil. Jangan memanggil callback dari `destroy()`.
- Integrator menyediakan latar gelap dan tombol tutup, serta menangani `Esc`. Anggota tidak mendaftarkan tombol `Esc` global sendiri. Quest boleh menyediakan tombol batal tambahan yang memanggil `onCancel()`.
- Quest tidak boleh mengubah `GameScene`, memulai atau menghentikan scene, memanggil `LazarusBridge`, Firebase, endpoint jaringan, stopwatch, atau leaderboard. Integrator menangani transisi dan pengiriman hasil.
- Jangan gunakan `window` listener, `setInterval`, atau variabel global untuk state quest. Gunakan timer/tween Phaser dan pastikan dibersihkan di `destroy()`. Jangan mengubah `scene.input` atau kamera secara global.
- Semua import tambahan harus berada di dalam folder quest sendiri dan memakai jalur relatif. Gunakan JavaScript browser biasa; tidak ada proses build, npm, atau library tambahan dalam kontrak ini.

### Aset

Semua nama kunci aset Phaser harus diawali ID quest, contoh `quest-1-panel` atau `quest-1-click`. URL aset saat berjalan melalui server Lazarus memakai jalur absolut dari origin lokal:

```javascript
export function preload(scene) {
  scene.load.image('quest-1-panel', '/games/main-game/js/quests/quest-1/assets/panel.png');
  scene.load.audio('quest-1-click', '/games/main-game/js/quests/quest-1/assets/click.wav');
}
```

Jangan memakai URL `file://`, drive `C:`, alamat `localhost` dengan nomor port tetap, URL eksternal, atau nama file milik quest lain. Aset yang didaftarkan harus benar-benar disertakan. Penulisan nama file harus sesuai huruf besar/kecil. Ukuran aset dan jumlah file sebaiknya kecil agar game cepat dimuat.

## Contoh minimal `quest.js`

Contoh ini tidak memerlukan file aset dan bisa disalin oleh anggota sebagai titik awal. Ganti permainan di dalamnya sesuai tugas. Contoh menggunakan `quest-1`; letakkan dalam folder dengan ID yang tepat.

```javascript
export function preload(scene) {
  // Tidak ada aset untuk contoh ini.
}

export function create(scene, { onComplete, onCancel }) {
  let closed = false;
  const objects = scene.add.container(0, 0);

  const background = scene.add.rectangle(480, 300, 600, 360, 0x19304b)
    .setStrokeStyle(3, 0x82d8ff);
  const title = scene.add.text(480, 190, 'Contoh Quest 1', {
    fontFamily: 'sans-serif', fontSize: '28px', color: '#ffffff'
  }).setOrigin(0.5);
  const instruction = scene.add.text(480, 260, 'Tekan tombol untuk menyelesaikan quest.', {
    fontFamily: 'sans-serif', fontSize: '18px', color: '#dcefff'
  }).setOrigin(0.5);
  const button = scene.add.rectangle(480, 355, 200, 58, 0x29866e)
    .setInteractive({ useHandCursor: true });
  const label = scene.add.text(480, 355, 'SELESAI', {
    fontFamily: 'sans-serif', fontSize: '20px', color: '#ffffff'
  }).setOrigin(0.5);
  objects.add([background, title, instruction, button, label]);

  function finish() {
    if (closed) return;
    closed = true;
    button.disableInteractive();
    onComplete();
  }

  button.on('pointerdown', finish);

  return function destroy() {
    if (!objects.active) return;
    closed = true;
    button.off('pointerdown', finish);
    objects.destroy(true);
  };
}
```

Integrator akan memanggil fungsi `destroy()` setelah menerima `onComplete` atau `onCancel`. Bila quest membuat timer atau tween, simpan referensinya dan hentikan juga di `destroy()`. Hindari asumsi bahwa semua quest akan selalu selesai; scene dapat ditutup kapan saja.

## Tugas integrator — dikerjakan sekali sebelum folder anggota dipasang

1. Buat tujuh folder `js/quests/quest-1` sampai `quest-7` berisi modul awal yang mengikuti kontrak. Siapkan registry yang memetakan ID ke modul. Registry dapat memakai import statis untuk ketujuh ID; setelah itu anggota hanya mengganti isi folder miliknya.
2. Ubah `QuestScene` agar memanggil fungsi `preload(scene)` dari modul yang sesuai pada fase preload, lalu memanggil `create(scene, callbacks)` ketika siap. Pastikan penggunaan aset dan loader sesuai siklus hidup scene Phaser.
3. Buat overlay, tombol tutup dan `Esc` di `QuestScene`. Hubungkan callback ke sistem sesi; lepaskan fungsi `destroy()` dan listener saat quest selesai, batal, atau scene ditutup. Pastikan callback ganda tidak memproses hasil dua kali.
4. `onComplete` meneruskan ID yang benar melalui alur `GameScene` dan `bridge.js`. Tunggu status terkonfirmasi dari Lazarus sebelum menampilkan progress sebagai tersimpan. HTTP 202 berarti event masih dalam antrean, bukan konfirmasi selesai. Saat error, beri cara mencoba lagi; jangan menghilangkan quest dari map sebelum hasilnya terkonfirmasi.
5. `onCancel` menutup quest dan mengembalikan kontrol pemain, tanpa mengirim event selesai. Stopwatch tetap mengikuti aturan sesi yang sudah ada.
6. Pertahankan validasi jarak dan collision pada map. Perubahan jumlah atau ID quest harus dikoordinasikan di `quests.js` dan `uGameSession.pas`.
7. Setelah loader tersedia, salin folder anggota ke lokasi yang sesuai, lalu jalankan game dari Lazarus. Periksa semua aset termuat dan jalur file tidak bergantung pada port tertentu.

## Checklist anggota sebelum menyerahkan

- [ ] Folder dan ID sesuai pembagian; nama file utama `quest.js`.
- [ ] Ekspor `preload` dan `create`; `create` mengembalikan fungsi `destroy`.
- [ ] Kondisi menang memanggil `onComplete()` satu kali; kondisi batal tidak memanggilnya.
- [ ] Quest bisa dibuka, dibatalkan, dan dibuka kembali tanpa tampilan atau input tertinggal.
- [ ] Objek, timer, tween, dan listener dilepas saat `destroy()` dipanggil, termasuk saat dipanggil dua kali.
- [ ] Kunci aset memiliki awalan ID, seluruh aset ada di folder quest, dan lisensi dicatat.
- [ ] Tidak ada koneksi langsung ke Lazarus atau Firebase dan tidak ada perubahan pada file milik anggota lain.
- [ ] `README.md` berisi petunjuk bermain dan langkah pengujian.

Integrator menguji quest dari empat sisi: menang, batal, dibuka ulang, dan kondisi koneksi gagal. Kemudian uji ketujuh quest secara berurutan dan pastikan progress, waktu, dan leaderboard sesuai.
