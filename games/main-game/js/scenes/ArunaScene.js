import IslandScene from './IslandScene.js';

const ARUNA_NPCS = [
  {
    id: 'ayu', name: 'Ayu',
    line: 'Bulan lalu, beras Rp2.000 per kg dan minyak Rp4.000 per liter. Saya bawa uang belanja yang sama, tapi sekarang barang yang bisa dibeli lebih sedikit.'
  },
  {
    id: 'raka', name: 'Pak Raka',
    line: 'Sekarang beras Rp3.000 per kg dan minyak Rp6.000 per liter. Pasokan tersendat dan biaya kirim naik. Beberapa kios sudah tutup.'
  }
];

const PLACES = {
  statue_plaque: 'Patung putih',
  government_square: 'Kantor Pemerintahan Aruna',
  wooden_sign: 'Papan kayu'
};

export default class ArunaScene extends IslandScene {
  constructor() { super('ArunaScene'); }

  create() {
    this.spoken = new Set();
    this.analysisComplete = false;
    this.confirmed = false;
    this.sessionReady = false;
    this.pending = null;
    this.sendFailed = false;
    this.createIsland({
      mapName: 'aruna', title: 'QUEST 1 · KONFLIK HARGA DI ARUNA', npcs: ARUNA_NPCS
    });
    this.bindZone('price_analysis', () => this.reviewPrices());
    this.bindZone('board_ship', () => this.boardShip());
    for (const marker of Object.keys(PLACES)) this.bindZone(marker, () => this.inspect(marker));
    this.guide = this.add.triangle(0, 0, 0, 0, 16, 0, 8, 10, 0xffda90)
      .setStrokeStyle(2, 0x584348).setDepth(1001);
    this.statusListener = (event) => this.applyStatus(event.detail);
    window.addEventListener('lazarus:status', this.statusListener);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('lazarus:status', this.statusListener);
      this.clearPending();
    });
    this.applyStatus(window.LazarusBridge.getStatus());
    this.updateObjective();
  }

  interactNearby() {
    if (this.dialogue) { this.advanceDialogue(); return; }
    if (this.inZone('board_ship')) { this.boardShip(); return; }
    if (this.inZone('price_analysis')) { this.reviewPrices(); return; }
    const npc = this.nearestNpc();
    if (npc) { this.talk(npc.id); return; }
    for (const marker of Object.keys(PLACES)) {
      if (this.inZone(marker)) { this.inspect(marker); return; }
    }
  }

  talk(id) {
    if (this.dialogue || this.nearestNpc()?.id !== id) return;
    const npc = this.npcs.find((item) => item.id === id);
    this.spoken.add(id);
    this.showDialogue(npc.name, npc.line);
  }

  inspect(marker) {
    this.showDialogue(PLACES[marker], this.prop(this.object(marker), 'inscription',
      'Massa memenuhi halaman dan desak-desakan sampai ke tangga kantor. Jalan di tepi alun-alun masih mengarah ke dermaga.'));
  }

  reviewPrices() {
    if (this.confirmed) {
      this.showDialogue('Catatan harga', 'Catatan sudah dikonfirmasi. Bawa catatan ke Lazarus untuk dibahas di Bahari.');
      return;
    }
    if (this.analysisComplete) {
      void this.submitAnalysis();
      this.showDialogue('Catatan harga', this.pending
        ? 'Catatan sedang dikirim. Tunggu konfirmasi sebelum naik kapal.'
        : 'Catatan sudah siap. Tunggu sampai sesi Lazarus aktif, lalu coba lagi.');
      return;
    }
    if (this.spoken.size !== ARUNA_NPCS.length) {
      this.showDialogue('Catatan harga', 'Bicara dengan Ayu dan Pak Raka untuk mencatat harga lama dan harga sekarang.');
      return;
    }
    this.showDialogue('Catatan harga', 'Keranjang Aruna berisi 1 kg beras dan 1 liter minyak. Harganya naik dari Rp6.000 menjadi Rp9.000. Berapa indeks harga jika periode awal = 100?', [
      {
        label: '150. Biaya keranjang naik 50%.',
        select: () => {
          this.analysisComplete = true;
          this.showDialogue('Kapten Nara', 'Rp9.000 ÷ Rp6.000 × 100 = 150. Catatan ini akan kita bawa ke Bahari. Tunggu konfirmasi sebelum naik ke Lazarus.');
          void this.submitAnalysis();
        }
      },
      {
        label: '50. Biaya keranjang naik 150%.',
        select: () => this.showDialogue('Catatan harga', 'Bagi biaya sekarang dengan biaya awal lalu kalikan 100. Selisih indeks terhadap 100 menunjukkan persentase kenaikannya.')
      }
    ]);
  }

  applyStatus(status) {
    const matching = status?.sessionId === window.LazarusBridge.sessionId;
    this.sessionReady = Boolean(matching && status.active && status.status === 'playing');
    if (matching && Number(status.questsCompleted) >= 1) {
      this.confirmed = true;
      this.clearPending();
    }
  }

  clearPending() {
    this.pending?.remove();
    this.pending = null;
  }

  async submitAnalysis() {
    if (this.pending || this.confirmed || !this.sessionReady) return;
    this.sendFailed = false;
    const timeout = this.time.delayedCall(8000, () => {
      this.pending = null;
      this.sendFailed = true;
    });
    this.pending = timeout;
    try {
      await window.LazarusBridge.completeQuest('quest-1');
    } catch {
      if (this.pending !== timeout) return;
      this.clearPending();
      this.sendFailed = true;
    }
  }

  boardShip() {
    if (!this.confirmed || !this.sessionReady) {
      if (this.analysisComplete) void this.submitAnalysis();
      let message = 'Temui Ayu dan Pak Raka, lalu selesaikan catatan harga di pasar.';
      if (this.confirmed) message = 'Quest 1 sudah dikonfirmasi. Tunggu sampai sesi Lazarus aktif untuk naik.';
      else if (this.analysisComplete) message = 'Catatan harga sudah siap. Tunggu konfirmasi Lazarus sebelum naik.';
      this.showDialogue('Dermaga Lazarus', message);
      return;
    }
    if (this.leaving) return;
    this.leaving = true;
    this.player.setVelocity(0, 0);
    this.scene.pause();
    this.scene.launch('CutsceneScene', {
      storyId: 'after1',
      onFinished: () => this.scene.start('GameScene', { spawnMarker: 'ship_repair' })
    });
  }

  handleEscape() {
    if (this.dialogue) this.closeDialogue();
  }

  updateObjective() {
    let marker = 'price_analysis';
    let message = 'Periksa catatan harga di meja pasar.';
    if (this.confirmed) {
      marker = 'board_ship';
      message = 'Catatan disetujui. Naik ke Lazarus dari dermaga tenggara.';
    } else if (this.pending) {
      message = 'Menunggu konfirmasi Quest 1 dari Lazarus…';
    } else if (this.analysisComplete) {
      message = this.sendFailed ? 'Konfirmasi belum diterima. Coba kirim ulang dari meja harga atau dermaga.'
        : 'Catatan lengkap. Berinteraksi lagi untuk mengirim setelah sesi Lazarus aktif.';
    } else if (this.spoken.size < ARUNA_NPCS.length) {
      const next = ARUNA_NPCS.find(({ id }) => !this.spoken.has(id));
      marker = `${next.id}_dialog`;
      const names = ARUNA_NPCS.filter(({ id }) => !this.spoken.has(id)).map(({ name }) => name).join(' dan ');
      message = `Temui ${names} di pasar. Tekan E atau klik dari dekat.`;
    }
    const zone = this.object(marker);
    this.guide.setPosition(zone.x + zone.width / 2, zone.y - 23);
    this.objective.setText(message);
  }
}
