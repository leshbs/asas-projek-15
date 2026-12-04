import IslandScene from './IslandScene.js';

const BAHARI_NPCS = [
  {
    id: 'ayu', name: 'Ayu',
    line: 'Stok beras terbatas. Sebagian keluarga belum bisa membeli kebutuhan pokok. Kita perlu mendata siapa yang paling membutuhkan.'
  },
  {
    id: 'raka', name: 'Pak Raka',
    line: 'Saya bisa memperbarui catatan stok dan harga setiap hari supaya warga tahu apa yang tersedia.'
  }
];

export default class BahariScene extends IslandScene {
  constructor() { super('BahariScene'); }

  create() {
    this.spoken = new Set();
    this.meetingComplete = false;
    this.createIsland({
      mapName: 'bahari', title: 'QUEST 6 · MUSYAWARAH DI BAHARI',
      npcs: BAHARI_NPCS, lighting: 'bahari-lighting'
    });
    this.bindZone('meeting_point', () => this.holdMeeting());
    this.bindZone('return_ship', () => this.returnToShip());
    this.updateObjective();
  }

  interactNearby() {
    if (this.dialogue) { this.advanceDialogue(); return; }
    if (this.inZone('meeting_point')) { this.holdMeeting(); return; }
    if (this.inZone('return_ship')) { this.returnToShip(); return; }
    const npc = this.nearestNpc();
    if (npc) this.talk(npc.id);
  }

  talk(id) {
    const npc = this.npcs.find((item) => item.id === id);
    if (!npc || this.dialogue || Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) >= 80) return;
    this.spoken.add(id);
    this.showDialogue(npc.name, npc.line);
  }

  holdMeeting() {
    if (this.spoken.size < BAHARI_NPCS.length) {
      this.showDialogue('Kapten Nara', 'Dengarkan Ayu dan Pak Raka dulu. Kita perlu tahu kebutuhan warga dan kondisi stok.');
      return;
    }
    if (this.meetingComplete) {
      this.showDialogue('Kapten Nara', 'Kesepakatan sudah dicatat. Kita bisa berangkat ke Cendana.');
      return;
    }
    this.showDialogue('Meja musyawarah', 'Stok beras terbatas. Apa yang disepakati warga dan pedagang?', [
      {
        label: 'Catat stok secara terbuka dan dahulukan keluarga yang paling membutuhkan.',
        select: () => {
          this.meetingComplete = true;
          this.showDialogue('Kapten Nara', 'Sepakat. Warga bisa melihat catatan stok, dan bantuan sampai ke keluarga yang paling membutuhkan. Kembali ke kapal untuk menuju Cendana.');
        }
      },
      {
        label: 'Bagikan sesuai urutan kedatangan dan simpan catatan stok di toko.',
        select: () => this.showDialogue('Ayu', 'Keluarga yang paling membutuhkan bisa datang terlambat. Setelah menutup dialog, bahas kembali usulnya di meja.')
      }
    ]);
  }

  returnToShip() {
    if (!this.meetingComplete) {
      this.showDialogue('Kapten Nara', 'Musyawarah belum selesai. Temui Ayu dan Pak Raka, lalu putuskan bersama di meja.');
      return;
    }
    this.leave(this.onFinished);
  }

  updateObjective() {
    if (this.spoken.size < BAHARI_NPCS.length) {
      const names = BAHARI_NPCS.filter(({ id }) => !this.spoken.has(id)).map(({ name }) => name).join(' dan ');
      this.objective.setText(`Bicara dengan ${names}. Dekati lalu tekan E atau klik.`);
    } else if (!this.meetingComplete) {
      this.objective.setText('Ke meja musyawarah di tengah dermaga, lalu tekan E atau klik.');
    } else {
      this.objective.setText('Kesepakatan tercatat. Naik ke Lazarus dari dermaga barat daya.');
    }
  }
}
