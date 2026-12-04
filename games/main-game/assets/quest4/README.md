# Across the Sea · Quest 4 — Perbaikan Saluran Pipa

Paket grafis untuk kanvas game 960 × 600 px. Semua sprite, panel, dan tombol memakai PNG RGBA dengan latar transparan. Latar ruang mesin dan lembar pratinjau memiliki latar opak. Judul, debit, dialog, soal, dan label tombol ditambahkan lewat kode.

## Daftar aset

Ukuran dalam piksel. Satu frame berarti gambar statis. Arah port mengacu pada orientasi awal sebelum rotasi.

| File | Ukuran | Frame | Orientasi awal atau tampilan |
| --- | --- | --- | --- |
| `background_engine.png` | 960 × 600 | 1 | Tampak depan panel ruang mesin kapal |
| `pipe_straight.png` | 64 × 64 | 1 | Horizontal, port kiri dan kanan |
| `pipe_elbow.png` | 64 × 64 | 1 | Siku, port kiri dan bawah |
| `pipe_broken.png` | 64 × 64 | 1 | Horizontal, kedua ujung terpisah oleh retakan |
| `pipe_start.png` | 64 × 64 | 1 | Titik pompa, port kanan |
| `pipe_exit.png` | 64 × 64 | 1 | Kisi pembuangan, port kiri |
| `pipe_wrong_exit.png` | 64 × 64 | 1 | Pembuangan tertutup dengan tanda silang, port kiri |
| `dot_idle.png` | 32 × 32 | 1 | Lingkaran kosong |
| `dot_selected.png` | 32 × 32 | 1 | Wajik dengan inti terang |
| `dot_connected.png` | 32 × 32 | 1 | Kotak bersudut potong dengan tanda centang |
| `dot_blocked.png` | 32 × 32 | 1 | Kotak dengan tanda silang |
| `water_straight.png` | 64 × 64 | 1 | Aliran horizontal, port kiri dan kanan |
| `water_elbow.png` | 64 × 64 | 1 | Aliran siku, port kiri dan bawah |
| `water_straight_sheet.png` | 256 × 64 | 4 | Animasi aliran dari kiri ke kanan |
| `water_elbow_sheet.png` | 256 × 64 | 4 | Animasi aliran dari kiri ke bawah |
| `pump.png` | 128 × 128 | 1 | Tampak depan, nosel menghadap kanan |
| `indicator_ok.png` | 32 × 32 | 1 | Lingkaran dengan tanda centang |
| `indicator_warning.png` | 32 × 32 | 1 | Segitiga dengan tanda seru |
| `indicator_error.png` | 32 × 32 | 1 | Oktagon dengan tanda silang |
| `panel_dialog.png` | 768 × 156 | 1 | Panel horizontal kosong untuk dialog Dimas |
| `panel_calculation.png` | 540 × 332 | 1 | Panel kosong untuk soal perhitungan |
| `button_normal.png` | 200 × 56 | 1 | Tombol horizontal, permukaan timbul |
| `button_hover.png` | 200 × 56 | 1 | Tombol horizontal, bingkai kuningan terang |
| `button_pressed.png` | 200 × 56 | 1 | Tombol horizontal, permukaan turun 6 px di kanvas yang sama |
| `dimas_neutral.png` | 96 × 96 | 1 | Potret dada ke atas, menghadap depan |
| `dimas_worried.png` | 96 × 96 | 1 | Posisi kepala dan badan sama, ekspresi cemas |
| `dimas_happy.png` | 96 × 96 | 1 | Posisi kepala dan badan sama, ekspresi senang |
| `preview.png` | 1000 × 1260 | 1 | Papan contoh dan seluruh aset. Latar serta sprite tampil pada ukuran asli, kedua panel ditampilkan pada skala 50%. |

## Penempatan pada layar

- Gunakan koordinat tengah sel `(352 + 64 × kolom, 232 + 64 × baris)`, dengan kolom 0–4 dan baris 0–3. Jika memakai titik kiri atas, sel pertama dimulai di `(320, 200)`.
- Letakkan pipa dan air pada koordinat yang sama. Gunakan titik putar di tengah sprite `(32, 32)` atau origin ternormalisasi `(0.5, 0.5)`. Pada sisi yang terbuka, profil pipa menempati piksel **18–45** dan profil air menempati piksel **26–37**, dihitung dari nol. Putar dalam kelipatan 90° dan gunakan jarak sel 64 px.
- Letakkan pusat titik 32 × 32 pada pusat sel yang sama. Contoh di pratinjau mengganti titik dengan pipa saat jalur terisi. Untuk saluran rusak, gunakan `pipe_broken.png` atau `pipe_wrong_exit.png` sesuai perannya di papan.
- Area teks yang disarankan pada latar, dalam format `(x, y, lebar, tinggi)`: judul `(224, 54, 320, 38)`, informasi debit `(592, 54, 146, 38)`, dan status ronde `(244, 532, 472, 20)`.
- Pakai filter tekstur nearest-neighbor dan koordinat bilangan bulat agar tepi piksel tetap tajam. Pertahankan ukuran, origin, dan kotak klik yang sama saat mengganti status tombol atau ekspresi Dimas.

## Animasi air

Setiap spritesheet berisi **1 baris × 4 kolom**, dengan frame **64 × 64 px** tanpa jarak atau margin. Baca dari kiri ke kanan mulai dari `(0, 0)`, `(64, 0)`, `(128, 0)`, dan `(192, 0)`. Mulai dengan loop **8 fps**. PNG statis memakai frame pertama.

Tumpuk air di atas pipa dan gunakan rotasi pipa yang sama. Jika aliran masuk dari port keluaran bawaan pada orientasi yang dipakai, jalankan urutan frame terbalik agar kilatan mengikuti arah aliran. Semua frame memakai bentuk dan port yang sama.

## Referensi visual

Latar dan komponen Quest 4 digambar untuk proyek ini, dengan palet kayu, baja, dan lampu kapal mengacu pada `../maps/ship_tileset.png`. Ketiga potret digambar dari acuan sprite Dimas milik proyek di `../characters/dimas.png`. Seluruh aset wajib, spritesheet, dan ketiga potret tersedia.
