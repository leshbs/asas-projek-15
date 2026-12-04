# Panduan aset game

Template awal membuat sprite lewat kode agar dapat langsung dicoba. Ketika aset final siap, simpan aset pada folder yang sesuai:

```text
assets/
  maps/          file JSON dari Tiled Map Editor
  characters/    sprite sheet pemain dan NPC
  objects/       mesin, terminal, meja, kotak, dan benda quest
  cutscenes/     latar atau ilustrasi cut scene
  ui/            ikon, panel, dan tombol
  audio/         ambience, langkah, bunyi interaksi, dan bunyi sukses
```

Gunakan ukuran tile yang konsisten, misalnya 32 × 32 piksel. Untuk karakter top down, pisahkan frame berjalan untuk arah atas, bawah, kiri, dan kanan. Titik origin sprite karakter sebaiknya dekat kaki (`0.5, 0.85`) agar urutan kedalaman berdasarkan posisi Y terlihat benar.

Map Tiled sebaiknya memiliki layer `floor`, `objects`, `front-objects`, `collision`, dan `quests`. `front-objects` berisi bagian atas mesin atau dinding depan yang harus menutup pemain. `collision` tak terlihat dan hanya dipakai untuk menahan gerak. Objek pada layer `quests` menggunakan properti `questId` yang sama dengan ID di `js/data/quests.js` dan `units/uGameSession.pas`.

## Collision dan kamera pada template

Map sekarang dimuat dari `assets/maps/ship_map.json` dan tileset serta gambar kapal di folder yang sama. Ukuran dunia 1856 × 960 piksel; tampilan kamera 960 × 600 piksel dan mengikuti pemain. Minimap di kiri atas menampilkan titik putih untuk pemain, titik berwarna untuk quest, dan hijau untuk quest yang selesai.

`createStation()` memuat layer map, pencahayaan dan collision tak terlihat dari Tiled. Pertahankan layer `collision` ketika mengedit map. Layer `front-objects` saat ini selalu digambar di depan pemain; pengurutan per objek berdasarkan posisi Y belum diterapkan untuk tile pada map ini.

Tujuh quest terhubung ke penanda di `js/data/quests.js`. Quest 5 dimulai di `lewis` dan berpindah ke `radio` setelah tahap baterai. Quest 1 memakai layer `interactions` pada `aruna_map.json`. Akses Quest 6 dari kapal memakai `ship_repair`. Gunakan Tiled untuk mengubah penanda atau collision pada peta yang sesuai di folder aset map.

Gunakan aset buatan tim atau aset yang lisensinya mengizinkan penggunaan proyek. Catat sumber, pembuat, dan lisensinya pada `docs/ASSET_CREDITS.md`.

## Karakter Across the Sea

`nara.png` dipakai untuk pemain Kapten Nara; `bestie.png` untuk pendamping. Sprite awak di kapal menggunakan `bima.png` untuk Rizki, serta `dimas.png`, `sari.png`, `ayu.png`, dan `raka.png` untuk karakter bernama sama. Posisi mereka sementara dan dapat diatur di `js/data/characters.js`.

`lena.png` disiapkan untuk Lena di mercusuar, sedangkan `mira.png` disiapkan sebagai Frau Freya di Cendana berdasarkan daftar tokoh. Nama Mira juga muncul dalam contoh dialog dokumen cerita; penamaan akhir dapat disepakati tim. Karakter di darat belum muncul karena lokasi dan adegannya belum dibuat. Ketujuh titik quest telah disiapkan, tetapi minigamenya masih memakai panel contoh yang sama.
