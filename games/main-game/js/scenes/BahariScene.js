import { IDLE_FRAMES } from '../data/characters.js';

const BAHARI_NPCS = {
  ayu: {
    name: 'Ayu', x: 336, y: 206,
    line: 'Kebutuhan warga berubah cepat. Kita perlu mendata kebutuhan utama, lalu menyampaikan hasilnya secara terbuka.'
  },
  raka: {
    name: 'Pak Raka', x: 656, y: 206,
    line: 'Saya akan mencatat stok dan harga secara jujur. Dengan data yang sama, kita bisa mencari kesepakatan yang adil.'
  }
};

export default class BahariScene extends Phaser.Scene {
  constructor() { super('BahariScene'); }

  init(data) {
    this.onFinished = data.onFinished;
    this.onCancel = data.onCancel;
  }

  create() {
    this.spoken = new Set();
    this.meetingComplete = false;
    this.dialogue = null;
    this.map = this.make.tilemap({ key: 'bahari-map' });
    this.world = { width: this.map.widthInPixels, height: this.map.heightInPixels };
    const tileset = this.map.addTilesetImage('bahari_tileset', 'bahari-tileset');
    this.map.createLayer('floor', tileset, 0, 0).setDepth(0);
    this.map.createLayer('walls', tileset, 0, 0).setDepth(1);
    this.map.createLayer('objects', tileset, 0, 0).setDepth(2);
    this.map.createLayer('front-objects', tileset, 0, 0).setDepth(1000);
    this.collisionLayer = this.map.createLayer('collision', tileset, 0, 0)
      .setCollisionByExclusion([-1]).setVisible(false);
    this.add.image(0, 0, 'bahari-lighting').setOrigin(0).setDepth(1500);
    this.interactions = this.map.getObjectLayer('interactions').objects;

    this.createPlayer();
    this.createNpcs();
    this.createHud();
    this.physics.add.collider(this.player, this.collisionLayer);
    this.physics.world.setBounds(0, 0, this.world.width, this.world.height);
    this.cameras.main.setBounds(0, 0, this.world.width, this.world.height);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    this.input.keyboard.on('keydown-E', this.interactNearby, this);
    this.input.keyboard.on('keydown-ESC', this.handleEscape, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  object(name) { return this.interactions.find((item) => item.name === name); }
  prop(object, name, fallback = null) { return object?.properties?.find((item) => item.name === name)?.value ?? fallback; }

  createPlayer() {
    const spawn = this.object('player_spawn');
    const x = this.prop(spawn, 'foot_x', 464);
    const y = this.prop(spawn, 'foot_y', 508);
    this.player = this.physics.add.sprite(x, y, 'character-nara', IDLE_FRAMES.up)
      .setOrigin(.5, 46 / 48).setCollideWorldBounds(true).setDepth(y);
    this.player.body.setSize(16, 10).setOffset(8, 36);
    this.facing = 'up';
    this.shadow = this.add.ellipse(x, y - 1, 24, 9, 0x000000, .25).setDepth(y - 1);
    this.bestie = this.add.sprite(x - 34, y - 20, 'character-bestie').play('bestie-idle').setDepth(y + 1);
  }

  createNpcs() {
    this.npcs = Object.entries(BAHARI_NPCS).map(([id, definition]) => {
      const zone = this.object(`${id}_dialog`);
      const x = this.prop(zone, 'npc_x', definition.x);
      const y = this.prop(zone, 'npc_y', definition.y);
      const sprite = this.add.sprite(x, y, `character-${id}`, IDLE_FRAMES.down)
        .setOrigin(.5, 46 / 48).setDepth(y).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y - 52, definition.name, {
        fontSize: '12px', color: '#ffffff', backgroundColor: '#101b2acc', padding: { x: 3, y: 2 }
      }).setOrigin(.5).setDepth(y + 1);
      sprite.on('pointerdown', () => this.talk(id));
      return { id, ...definition, x, y, sprite, label };
    });
  }

  createHud() {
    this.add.rectangle(480, 30, 700, 48, 0x091224, .9).setScrollFactor(0).setDepth(2000).setStrokeStyle(2, 0x4a668c);
    this.title = this.add.text(480, 16, 'QUEST 6 · MUSYAWARAH DI BAHARI', {
      fontSize: '18px', fontStyle: 'bold', color: '#f4f7ff'
    }).setOrigin(.5, 0).setScrollFactor(0).setDepth(2001);
    this.objective = this.add.text(480, 558, 'Bicara dengan Ayu dan Pak Raka (dekatkan diri, lalu klik atau tekan E).', {
      fontSize: '15px', color: '#d7e7ff', backgroundColor: '#0d1729dd', padding: { x: 12, y: 7 }
    }).setOrigin(.5).setScrollFactor(0).setDepth(2001);
  }

  update() {
    if (this.dialogue) return;
    let vx = 0, vy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) vy += 1;
    const speed = 185;
    const vector = new Phaser.Math.Vector2(vx, vy).normalize().scale(speed);
    this.player.setVelocity(vector.x || 0, vector.y || 0);
    if (vx || vy) {
      this.facing = Math.abs(vx) >= Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
      this.player.play(`nara-walk-${this.facing}`, true);
    } else {
      this.player.anims.stop();
      this.player.setFrame(IDLE_FRAMES[this.facing]);
    }
    this.player.setDepth(this.player.y);
    this.shadow.setPosition(this.player.x, this.player.y - 1).setDepth(this.player.y - 1);
    this.bestie.x = Phaser.Math.Linear(this.bestie.x, this.player.x - 34, .08);
    this.bestie.y = Phaser.Math.Linear(this.bestie.y, this.player.y - 20, .08);
    this.bestie.setDepth(this.bestie.y + 1);
    this.updateObjective();
  }

  nearestNpc() {
    return this.npcs.filter((npc) => Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) < 80)
      .sort((a, b) => Phaser.Math.Distance.Between(this.player.x, this.player.y, a.x, a.y) - Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x, b.y))[0];
  }

  inZone(name) {
    const zone = this.object(name);
    return zone && new Phaser.Geom.Rectangle(zone.x, zone.y, zone.width, zone.height)
      .contains(this.player.body.center.x, this.player.body.center.y);
  }

  interactNearby() {
    if (this.dialogue) { this.closeDialogue(); return; }
    const npc = this.nearestNpc();
    if (npc) { this.talk(npc.id); return; }
    if (this.inZone('meeting_point')) { this.holdMeeting(); return; }
    if (this.inZone('return_ship')) { this.returnToShip(); }
  }

  talk(id) {
    const npc = this.npcs.find((item) => item.id === id);
    if (!npc || this.dialogue || Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) >= 88) return;
    this.spoken.add(id);
    this.showDialogue(npc.name, npc.line);
  }

  holdMeeting() {
    if (this.dialogue || !this.spoken.has('ayu') || !this.spoken.has('raka')) return;
    this.meetingComplete = true;
    this.showDialogue('Kapten Nara', 'Kesepakatan dicatat: kebutuhan utama didata bersama, stok diperbarui terbuka, dan bantuan disalurkan sesuai prioritas. Kita kembali ke kapal.');
  }

  returnToShip() {
    if (this.dialogue) return;
    if (!this.meetingComplete) {
      this.showDialogue('Narator', 'Musyawarah belum selesai. Dengarkan Ayu dan Pak Raka, lalu berkumpullah di meja musyawarah.');
      return;
    }
    this.player.setVelocity(0, 0);
    this.scene.stop();
    this.onFinished?.();
  }

  updateObjective() {
    if (!this.spoken.has('ayu') || !this.spoken.has('raka')) {
      const names = [!this.spoken.has('ayu') && 'Ayu', !this.spoken.has('raka') && 'Pak Raka'].filter(Boolean).join(' dan ');
      this.objective.setText(`Bicara dengan ${names}. Tekan E atau klik saat berada di dekat mereka.`);
    } else if (!this.meetingComplete) {
      this.objective.setText('Ke meja musyawarah di tengah dermaga, lalu tekan E.');
    } else {
      this.objective.setText('Kesepakatan selesai. Kembali ke kapal di dermaga kiri-bawah, lalu tekan E.');
    }
  }

  showDialogue(name, line) {
    this.player.setVelocity(0, 0);
    this.player.anims.stop();
    this.player.setFrame(IDLE_FRAMES[this.facing]);
    const background = this.add.rectangle(480, 470, 720, 130, 0x101b2e, .96).setStrokeStyle(2, 0x89a9cf);
    const text = this.add.text(150, 425, `${name}\n${line}\n\nTekan E atau Esc untuk menutup.`, {
      fontFamily: 'Segoe UI', fontSize: '17px', color: '#ffffff', wordWrap: { width: 650 }
    });
    this.dialogue = this.add.container(0, 0, [background, text]).setScrollFactor(0).setDepth(3000);
  }

  closeDialogue() { if (this.dialogue) { this.dialogue.destroy(true); this.dialogue = null; } }

  handleEscape() {
    if (this.dialogue) { this.closeDialogue(); return; }
    this.scene.stop();
    this.onCancel?.();
  }

  shutdown() {
    this.input.keyboard.off('keydown-E', this.interactNearby, this);
    this.input.keyboard.off('keydown-ESC', this.handleEscape, this);
  }
}
