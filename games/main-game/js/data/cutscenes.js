// Placeholder dialog dan gambar; ganti teks dan texture key sesuai aset final.
// Karakter: nara, ayu, raka, bima (Rizki), sari, dimas, lena, mira (Frau Freya), bestie.
export const CUTSCENES = {
  intro: {
    title: 'PULAU ARUNA · 1998', background: 'aruna-preview',
    lines: [
      { speaker: 'Narator', text: 'Malam turun di Aruna. Harga kebutuhan pokok melonjak, beberapa kios tutup, dan massa memadati tangga kantor pemerintahan.' },
      { speaker: 'Ayu', portrait: 'ayu', text: 'Uang belanja kami sekarang tidak cukup seperti biasanya.' },
      { speaker: 'Pak Raka', portrait: 'raka', text: 'Biaya pengiriman dan harga dari pemasok juga berubah.' },
      { speaker: 'Kapten Nara', portrait: 'nara', text: 'Temui Ayu dan Pak Raka di pasar. Catat harga kebutuhan pokok sebelum kita naik ke Lazarus.' }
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
  outro: {
    title: 'PERJALANAN PULANG', background: null,
    lines: [
      { speaker: 'Rizki', portrait: 'bima', text: 'Jarak dan arah sudah dihitung, Kapten.' },
      { speaker: 'Kapten Nara', portrait: 'nara', text: 'Tetapkan haluan. Mari pulang bersama.' },
      { speaker: 'Narator', text: 'Fajar menyambut kapal Lazarus saat perjalanan pulang dimulai.' }
    ]
  }
};
