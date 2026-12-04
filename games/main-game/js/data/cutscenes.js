// Placeholder dialog dan gambar; ganti teks dan texture key sesuai aset final.
// Karakter: nara, ayu, raka, bima (Rizki), sari, dimas, lena, mira (Frau Freya), bestie.
export const CUTSCENES = {
  intro: {
    title: 'ARUNA · MALAM', background: null,
    lines: [
      { speaker: 'Narator', text: 'Harga kebutuhan pokok di Aruna meningkat. Warga dan pedagang sama-sama merasakan dampaknya.' },
      { speaker: 'Ayu', portrait: 'ayu', text: 'Uang belanja kami sekarang tidak cukup seperti biasanya.' },
      { speaker: 'Pak Raka', portrait: 'raka', text: 'Biaya pengiriman dan harga dari pemasok juga berubah.' },
      { speaker: 'Kapten Nara', portrait: 'nara', text: 'Mari kumpulkan datanya, lalu berlayar menuju Bahari untuk mencari jalan bersama.' }
    ]
  },
  after1: {
    title: 'KEBERANGKATAN', background: null,
    lines: [
      { speaker: 'Narator', text: 'Kapal meninggalkan Aruna pada malam hari. Cahaya mercusuar Bahari terlihat jauh di cakrawala.' },
      { speaker: 'Rizki', portrait: 'bima', text: 'Kapten, mari atur gerak kapal menuju penanda berikutnya.' }
    ]
  },
  after2: {
    title: 'RUANG AWAK', background: null,
    lines: [{ speaker: 'Sari', portrait: 'sari', text: 'Kapten Nara, seorang awak sakit. Saya perlu bantuan di ruang kesehatan.' }]
  },
  after3: {
    title: 'RUANG MESIN', background: null,
    lines: [{ speaker: 'Dimas', portrait: 'dimas', text: 'Alarm kebocoran berbunyi! Air masuk dari bagian bawah kapal. Mari periksa pipa dan pompa.' }]
  },
  after4: {
    title: 'RADIO · BAHARI', background: null,
    lines: [
      { speaker: 'Narator', text: 'Cahaya mercusuar di kejauhan tiba-tiba padam. Radio kapal mulai berbunyi.' },
      { speaker: 'Lena', portrait: 'lena', text: 'Generator mercusuar bermasalah. Siapkan daya cadangan di kapal, lalu pandu saya melalui radio.' },
      { speaker: 'Dimas', portrait: 'dimas', text: 'Kapten, mari mulai dari panel kimia di laboratorium kapal.' }
    ]
  },
  after5: {
    title: 'MENUJU BAHARI', background: null,
    lines: [
      { speaker: 'Narator', text: 'Mercusuar kembali menyala. Kapal dapat mendekati dermaga Bahari.' },
      { speaker: 'Kapten Nara', portrait: 'nara', text: 'Setelah bersandar, mari bicarakan kebutuhan warga dan stok barang bersama.' }
    ]
  },
  after6: {
    title: 'CENDANA · MENJELANG FAJAR', background: null,
    lines: [
      { speaker: 'Narator', text: 'Setelah musyawarah di Bahari, kapal melanjutkan perjalanan menuju Cendana.' },
      { speaker: 'Frau Freya', portrait: 'mira', text: 'Willkommen! Die Karte liegt auf dem Tisch. Peta berada di atas meja.' },
      { speaker: 'Rizki', portrait: 'bima', text: 'Sekarang kita dapat menghitung jarak dan arah untuk berlayar pulang.' }
    ]
  },
  quest6: {
    title: 'BAHARI · DERMAGA', background: null,
    lines: [
      { speaker: 'Narator', text: 'Kapal bersandar di Bahari. Nara, Ayu, dan Pak Raka turun untuk bermusyawarah.' },
      { speaker: 'Ayu', portrait: 'ayu', text: 'Kita perlu mendata kebutuhan warga dan memastikan bantuan mencapai mereka.' },
      { speaker: 'Pak Raka', portrait: 'raka', text: 'Saya bersedia mencatat stok dan memperbarui informasi harga secara terbuka.' },
      { speaker: 'Kapten Nara', portrait: 'nara', text: 'Mari gunakan mediasi dan catatan bersama agar kesepakatan ini bisa dijalankan.' },
      { title: 'PERJALANAN · CENDANA', speaker: 'Narator', text: 'Setelah musyawarah, kapal kembali berangkat menuju Cendana.' },
      { title: 'CENDANA · DERMAGA', speaker: 'Frau Freya', portrait: 'mira', text: 'Willkommen! Die Karte liegt auf dem Tisch. Peta berada di atas meja.' },
      { speaker: 'Frau Freya', portrait: 'mira', text: 'Ich lege den Kompass auf den Tisch. Saya meletakkan kompas ke atas meja.' },
      { speaker: 'Narator', text: 'Nara kembali ke kapal. Rizki menunggu di anjungan untuk merencanakan perjalanan pulang.' }
    ]
  },
  outro: {
    title: 'PERJALANAN PULANG', background: null,
    lines: [
      { speaker: 'Rizki', portrait: 'bima', text: 'Jarak dan arah sudah dihitung, Kapten.' },
      { speaker: 'Kapten Nara', portrait: 'nara', text: 'Tetapkan haluan. Mari pulang bersama.' },
      { speaker: 'Narator', text: 'Fajar menyambut kapal Lazarus saat perjalanan pulang dimulai.' }
    ]
  }
};
