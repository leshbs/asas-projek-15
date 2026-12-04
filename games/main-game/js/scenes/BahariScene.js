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
      mapName: 'bahari', title: 'QUEST 6 · MUSYAWARAH DI BAHARI', npcs: BAHARI_NPCS
    });
    this.bindZone('meeting_point', () => this.holdMeeting());
    this.bindZone('return_ship', () => this.returnToShip());
    this.updateObjective();
  }

  createHud(title) {
    const panel = 0x211931;
    const border = 0x8c6084;
    const amber = 0xffc38e;
    this.add.rectangle(18, 16, 358, 40, panel, .94).setOrigin(0)
      .setScrollFactor(0).setDepth(2300).setStrokeStyle(2, border);
    this.add.text(34, 28, title, { fontSize: '16px', fontStyle: 'bold', color: '#ffe4c8' })
      .setScrollFactor(0).setDepth(2301);
    this.objective = this.add.text(480, 568, '', {
      fontSize: '15px', color: '#fff1e7', backgroundColor: '#211931ed', padding: { x: 14, y: 8 }
    }).setOrigin(.5).setScrollFactor(0).setDepth(2301);

    const minimap = this.add.image(932, 26, 'bahari-preview').setOrigin(1, 0)
      .setDisplaySize(162, 99).setScrollFactor(0).setDepth(2301);
    this.add.rectangle(minimap.x + 6, minimap.y - 6, 174, 111, panel, .94).setOrigin(1, 0)
      .setScrollFactor(0).setDepth(2300).setStrokeStyle(2, border);
    this.minimapBounds = minimap.getBounds();
    this.playerDot = this.add.circle(0, 0, 4, 0xb5f1ff).setStrokeStyle(1, panel)
      .setScrollFactor(0).setDepth(2303);

    this.waypoints = [...BAHARI_NPCS.map(({ id }) => `${id}_dialog`), 'meeting_point', 'return_ship'].map((name) => {
      const zone = this.object(name);
      const x = zone.x + zone.width / 2;
      const y = zone.y + zone.height / 2;
      const chevron = this.add.triangle(x, y - (name.endsWith('_dialog') ? 68 : 36), 0, 0, 16, 0, 8, 10, amber)
        .setStrokeStyle(2, panel).setDepth(this.world.height + 1);
      const pin = this.add.rectangle(0, 0, 7, 7, amber).setAngle(45).setStrokeStyle(1, panel)
        .setScrollFactor(0).setDepth(2302);
      this.placeOnMinimap(pin, x, y);
      return { name, chevron, pin };
    });
  }

  placeOnMinimap(marker, x, y) {
    const bounds = this.minimapBounds;
    marker.setPosition(bounds.x + x / this.world.width * bounds.width, bounds.y + y / this.world.height * bounds.height);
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
    let targets;
    if (this.spoken.size < BAHARI_NPCS.length) {
      const remaining = BAHARI_NPCS.filter(({ id }) => !this.spoken.has(id));
      targets = remaining.map(({ id }) => `${id}_dialog`);
      this.objective.setText(`Temui ${remaining.map(({ name }) => name).join(' dan ')} di Plaza Musyawarah. Dekati lalu tekan E.`);
    } else if (!this.meetingComplete) {
      targets = ['meeting_point'];
      this.objective.setText('Ke meja di Plaza Musyawarah, lalu tekan E atau klik.');
    } else {
      targets = ['return_ship'];
      this.objective.setText('Kesepakatan tercatat. Kembali ke Lazarus lewat gangway di marina selatan.');
    }
    this.placeOnMinimap(this.playerDot, this.player.x, this.player.y);
    for (const { name, chevron, pin } of this.waypoints) {
      const active = targets.includes(name);
      chevron.setVisible(active);
      pin.setVisible(active);
    }
  }
}
