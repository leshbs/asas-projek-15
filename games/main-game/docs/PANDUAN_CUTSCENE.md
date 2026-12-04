# Panduan cutscene visual novel

Cutscene menggunakan panel dialog bergaya pixel, teks dan potret sementara dari sprite karakter. Teks muncul seperti sedang diketik. Klik, Spasi, atau Enter saat teks masih mengetik menampilkan seluruh kalimat; tekan sekali lagi untuk dialog berikutnya. Esc melewati cutscene biasa atau membatalkan scene yang menyediakan pembatalan. Cerita dan urutan dialog berada di `js/data/cutscenes.js`.

## Titik muncul

| ID | Muncul |
| --- | --- |
| `intro` | Sebelum permainan; stopwatch dimulai setelah cutscene selesai. |
| `after1` | Setelah quest 1 dikonfirmasi: kapal berangkat. |
| `after2` | Setelah quest 2: Sari memanggil Nara. |
| `after3` | Setelah quest 3: alarm kebocoran. |
| `after4` | Setelah quest 4: mercusuar padam dan Lena menghubungi kapal. |
| `after5` | Setelah quest 5: kapal menuju Bahari. |
| `quest6` | Saat quest 6 dibuka: Bahari, musyawarah, perjalanan ke Cendana, dan kembali ke kapal. |
| `outro` | Setelah quest 7 dan penyelesaian sesi dikonfirmasi. |

Quest masih minigame dummy. Teks cutscene juga contoh yang dapat diedit. Waktu cutscene di tengah permainan ikut dihitung stopwatch; waktu pembuka tidak dihitung. Cutscene tengah ditampilkan ketika status quest berikutnya dikonfirmasi Lazarus, bukan ketika permintaan baru masuk antrean.

Quest 5 memiliki dua tahap contoh: panel kimia `lewis` di kapal, kemudian radio `radio` untuk memandu Lena di darat. Quest 5 baru dikirim selesai setelah kedua panel selesai. Jika halaman game dimuat ulang sebelum selesai, tahap baterai harus diulang. Sesi dan stopwatch Lazarus tetap berjalan.

Quest 6 menampilkan lokasi pulau sebagai latar placeholder dan dialog, bukan peta pulau yang dapat dijelajahi. Selesaikan seluruh dialog untuk mengirim hasil Quest 6; Esc membatalkan dan kembali ke kapal tanpa menyelesaikan quest. Keputusan dan hasil Quest 1 belum diteruskan ke musyawarah; isi pembelajaran final masih harus dibuat.

## Mengubah teks dan potret

Edit `js/data/cutscenes.js`. Setiap baris memuat `speaker`, `text`, dan `portrait` opsional. Contoh:

```js
{ speaker: 'Kapten Nara', portrait: 'nara', text: 'Tetapkan haluan menuju Bahari.' }
```

ID potret yang tersedia: `nara`, `ayu`, `raka`, `bima` (Rizki), `sari`, `dimas`, `lena`, `mira` (Frau Freya), dan `bestie`. Potret sekarang memakai frame diam dari sprite sheet yang sudah tersedia. Tanpa `portrait`, hanya teks yang tampil.

## Mengganti gambar latar

1. Simpan gambar dalam `assets/cutscenes/`, misalnya `aruna.png`. Resolusi 960 × 600 piksel disarankan agar tidak terdistorsi.
2. Di `preload()` pada `js/scenes/BootScene.js`, daftarkan gambar dengan nama unik:

   ```js
   this.load.image('cutscene-aruna', 'assets/cutscenes/aruna.png');
   ```

3. Di `js/data/cutscenes.js`, ubah `background: null` pada cutscene yang diinginkan menjadi `background: 'cutscene-aruna'`.
4. Jalankan game melalui Lazarus dan periksa teks serta gambar. Jika key tidak dimuat, latar placeholder tetap ditampilkan.

Untuk potret ilustrasi besar, integrator perlu menambahkan dukungan texture terpisah ke `CutsceneScene.js`; mengganti file sprite sheet 32 × 48 langsung dengan ilustrasi besar akan merusak animasi karakter di map.
