import { QUESTS } from '../data/quests.js';
import { IDLE_FRAMES, SHIP_CREW } from '../data/characters.js';

export default class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create({ spawnMarker = 'player_spawn' } = {}) {
    this.finishedQuests = new Set();
    this.confirmedCount = 0;
    this.pendingQuest = null;
    this.lighthouseStage = 'battery';
    this.islandStage = 'bahari';
    this.finalRequested = false;
    this.questObjects = new Map();
    this.isQuestOpen = false;
    this.statusInitialized = false;
    this.playedCutscenes = new Set();
    this.createStation();
    this.createPlayer(spawnMarker);
    this.createCrew();
    this.createHud();
    this.createQuests();
    this.physics.add.collider(this.player, this.collisionLayer);
    this.cameras.main.setBounds(0, 0, this.world.width, this.world.height);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.createMinimap();
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    this.input.keyboard.on('keydown-E', () => this.interactNearby());
    this.input.keyboard.on('keydown-ESC', () => this.closeDialogue());
    window.addEventListener('lazarus:status', this.statusListener = (event) => this.applyStatus(event.detail));
    window.addEventListener('lazarus:inactive', this.inactiveListener = () => this.showMessage('Sesi sudah berakhir. Kembali ke aplikasi Lazarus.'));
    window.addEventListener('lazarus:sync', this.syncListener = (event) => this.syncText.setText(`Sinkronisasi: ${event.detail.state}`));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    const current = window.LazarusBridge.getStatus();
    if (current) this.applyStatus(current);
    this.statusInitialized = true;
  }

  createStation() {
    this.map = this.make.tilemap({ key: 'ship-map' });
    this.world = { width: this.map.widthInPixels, height: this.map.heightInPixels };
    this.physics.world.setBounds(0, 0, this.world.width, this.world.height);
    const tileset = this.map.addTilesetImage('ship_tileset', 'ship-tileset');
    const water = this.map.createLayer('water', tileset, 0, 0).setDepth(-10);
    this.add.image(0, 0, 'ship-hull').setOrigin(0).setDepth(-9);
    this.map.createLayer('floor', tileset, 0, 0).setDepth(-8);
    this.map.createLayer('shadows', tileset, 0, 0).setDepth(-7);
    this.map.createLayer('walls', tileset, 0, 0).setDepth(-6);
    this.map.createLayer('objects', tileset, 0, 0).setDepth(-5);
    this.map.createLayer('front-objects', tileset, 0, 0).setDepth(1500);
    this.add.image(0, 0, 'ship-lighting').setOrigin(0).setDepth(1900);
    this.collisionLayer = this.map.createLayer('collision', tileset, 0, 0);
    this.collisionLayer.setCollisionByExclusion([-1]).setVisible(false);
    this.markers = this.map.getObjectLayer('quests').objects;
    let frame = 0;
    this.time.addEvent({ delay: 280, loop: true, callback: () => {
      frame = (frame + 1) % 4;
      water.forEachTile((tile) => { if (tile.index >= 1 && tile.index <= 4) tile.index = frame + 1; });
    }});
  }

  createPlayer(spawnMarker) {
    const spawn = this.markers.find((marker) => marker.name === spawnMarker);
    const x = spawn ? spawn.x + spawn.width / 2 : 736;
    const y = spawn ? spawn.y + spawn.height / 2 : 480;
    this.player = this.physics.add.sprite(x, y, 'character-nara', 0).setCollideWorldBounds(true).setOrigin(.5, 46 / 48).setDepth(y);
    this.player.body.setSize(16, 10).setOffset(8, 36);
    this.facing = 'down';
    this.add.ellipse(x, y - 1, 24, 9, 0x000000, .25).setDepth(y - 1).setName('player-shadow');
    this.bestie = this.add.sprite(x - 34, y - 22, 'character-bestie').play('bestie-idle').setDepth(y + 1);
  }

  createCrew() {
    this.crew = SHIP_CREW.map((character) => {
      const sprite = this.add.sprite(character.x, character.y, `character-${character.id}`, 0)
        .setOrigin(.5, 46 / 48).setDepth(character.y).setInteractive({ useHandCursor: true });
      const label = this.add.text(character.x, character.y - 52, character.name, {
        fontSize: '12px', color: '#ffffff', backgroundColor: '#101b2acc', padding: { x: 3, y: 2 }
      }).setOrigin(.5).setDepth(character.y + 1);
      sprite.on('pointerdown', () => this.openDialogue(character));
      return { ...character, sprite, label };
    });
  }

  interactNearby() {
    if (this.dialogue) { this.closeDialogue(); return; }
    if (this.isQuestOpen) return;
    const crew = this.crew.filter((c) => Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y) < 80)
      .sort((a, b) => Phaser.Math.Distance.Between(this.player.x, this.player.y, a.x, a.y) - Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x, b.y))[0];
    const questDistance = this.nearbyQuest ? Phaser.Math.Distance.Between(this.player.x, this.player.y, this.nearbyQuest.x, this.nearbyQuest.y) : Infinity;
    if (crew && Phaser.Math.Distance.Between(this.player.x, this.player.y, crew.x, crew.y) <= questDistance) this.openDialogue(crew);
    else this.openNearbyQuest();
  }

  openDialogue(character) {
    if (this.dialogue || this.isQuestOpen || Phaser.Math.Distance.Between(this.player.x, this.player.y, character.x, character.y) >= 80) return;
    this.player.setVelocity(0, 0);
    this.player.anims.stop();
    this.player.setFrame(IDLE_FRAMES[this.facing]);
    const background = this.add.rectangle(480, 460, 720, 130, 0x101b2e, .96).setStrokeStyle(2, 0x89a9cf);
    const text = this.add.text(150, 415, `${character.name}\n${character.line}\n\nTekan E atau Esc untuk menutup.`, {
      fontFamily: 'Segoe UI', fontSize: '17px', color: '#ffffff', wordWrap: { width: 650 }
    });
    this.dialogue = this.add.container(0, 0, [background, text]).setScrollFactor(0).setDepth(2200);
  }

  closeDialogue() {
    if (this.dialogue) { this.dialogue.destroy(true); this.dialogue = null; }
  }

  createHud() {
    this.add.rectangle(585, 35, 710, 54, 0x091224, .88).setScrollFactor(0).setDepth(2000).setStrokeStyle(2, 0x4a668c);
    this.progressText = this.add.text(260, 18, `Quest: 0/${QUESTS.length}`, { fontSize: '18px', fontStyle: 'bold', color: '#f4f7ff' }).setScrollFactor(0).setDepth(2001);
    this.timerText = this.add.text(440, 18, 'Waktu: 00:00', { fontSize: '18px', color: '#ffd87a' }).setScrollFactor(0).setDepth(2001);
    this.syncText = this.add.text(640, 20, 'Sinkronisasi: menunggu', { fontSize: '13px', color: '#a8c1de' }).setScrollFactor(0).setDepth(2001);
    this.message = this.add.text(480, 555, 'Gunakan WASD / panah. Dekati panel yang menyala lalu klik atau tekan E.', { fontSize: '16px', color: '#d7e7ff', backgroundColor: '#0d1729cc', padding: { x: 14, y: 8 } }).setOrigin(.5).setScrollFactor(0).setDepth(2002);
  }

  createMinimap() {
    const x = 12, y = 12, w = 195, h = 122;
    const sx = w / this.world.width, sy = h / this.world.height;
    const background = this.add.graphics().setScrollFactor(0).setDepth(2099);
    background.fillStyle(0x070f1d, .92); background.fillRoundedRect(x - 4, y - 4, w + 8, h + 8, 5);
    background.fillStyle(0x273c5b, 1); background.fillRect(x, y, w, h);
    background.fillStyle(0x172435, 1);
    this.collisionLayer.forEachTile((tile) => {
      if (tile.index !== -1) background.fillRect(x + tile.pixelX * sx, y + tile.pixelY * sy, Math.max(1, tile.width * sx), Math.max(1, tile.height * sy));
    });
    background.lineStyle(1, 0x9ec9ff, 1); background.strokeRect(x, y, w, h);
    this.minimap = this.add.graphics().setScrollFactor(0).setDepth(2100);
    this.drawMinimap();
  }

  drawMinimap() {
    const map = this.minimap;
    const x = 12, y = 12, w = 195, h = 122;
    const sx = w / this.world.width, sy = h / this.world.height;
    map.clear();
    for (const object of this.questObjects.values()) {
      if (!object.visible && !this.finishedQuests.has(object.quest.id)) continue;
      map.fillStyle(this.finishedQuests.has(object.quest.id) ? 0x62d79b : object.quest.color, 1);
      map.fillCircle(x + object.x * sx, y + object.y * sy, 4);
    }
    map.fillStyle(0xffffff, 1); map.fillCircle(x + this.player.x * sx, y + this.player.y * sy, 4);
    map.lineStyle(1, 0x9ec9ff, 1); map.strokeRect(x, y, w, h);
  }

  createQuests() {
    QUESTS.forEach((definition, index) => {
      if (definition.id === 'quest-1') return;
      const marker = this.markers.find((item) => item.name === definition.marker);
      if (!marker) { console.error(`Titik quest tidak ditemukan: ${definition.marker}`); return; }
      const quest = { ...definition, x: marker.x + marker.width / 2, y: marker.y + marker.height / 2 };
      const object = this.add.circle(quest.x, quest.y, 13, quest.color, .75).setStrokeStyle(2, 0xffffff).setDepth(1600).setInteractive({ useHandCursor: true });
      object.quest = quest;
      object.glow = this.add.circle(quest.x, quest.y, 35, quest.color, .12).setDepth(1599).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: object.glow, alpha: { from: .08, to: .33 }, scale: { from: .8, to: 1.14 }, yoyo: true, repeat: -1, duration: 700 + index * 100 });
      object.on('pointerdown', () => this.openQuest(quest));
      object.setVisible(index === 0);
      object.glow.setVisible(index === 0);
      this.questObjects.set(quest.id, object);
    });
  }

  update() {
    if (this.isQuestOpen || this.dialogue || !this.player.active) return;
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
    const shadow = this.children.getByName('player-shadow');
    shadow.setPosition(this.player.x, this.player.y - 1).setDepth(this.player.y - 1);
    this.bestie.x = Phaser.Math.Linear(this.bestie.x, this.player.x - 36, .08);
    this.bestie.y = Phaser.Math.Linear(this.bestie.y, this.player.y - 20, .08);
    this.bestie.setDepth(this.bestie.y + 1);
    this.updateNearbyQuest();
    this.drawMinimap();
  }

  updateNearbyQuest() {
    let nearby = null;
    for (const object of this.questObjects.values()) {
      if (!object.visible || this.finishedQuests.has(object.quest.id)) continue;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, object.x, object.y);
      object.setAlpha(distance < 104 ? 1 : .68);
      if (distance < 104 && (!nearby || distance < nearby.distance)) nearby = { object, distance };
    }
    this.nearbyQuest = nearby?.object || null;
    if (this.pendingQuest === 'quest-6') this.message.setText('Peta dan kompas dibawa ke kapal. Menunggu konfirmasi Quest 6…');
    else if (this.nearbyQuest) this.message.setText(`Klik atau tekan E: ${this.nearbyQuest.quest.name}`);
    else if (QUESTS[this.confirmedCount]?.id === 'quest-6' && this.islandStage === 'cendana') {
      this.message.setText('Lazarus sudah tiba di Cendana. Kembali ke titik turun di bagian bawah kapal.');
    } else this.message.setText('Gunakan WASD / panah. Dekati panel yang menyala lalu klik atau tekan E.');
  }

  openNearbyQuest() { if (this.nearbyQuest) this.openQuest(this.nearbyQuest.quest); }

  openQuest(quest) {
    if (this.isQuestOpen || this.dialogue || this.pendingQuest || this.finishedQuests.has(quest.id) || QUESTS[this.confirmedCount]?.id !== quest.id) return;
    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, quest.x, quest.y);
    if (distance > 104) { this.showMessage('Terlalu jauh. Dekati objek quest terlebih dahulu.'); return; }
    if (quest.id === 'quest-6' && this.islandStage === 'return') {
      this.completeQuest(quest);
      return;
    }
    this.isQuestOpen = true;
    this.player.setVelocity(0, 0);
    if (quest.id === 'quest-6') {
      this.openIsland(quest);
      return;
    }
    if (quest.id === 'quest-5' && this.lighthouseStage === 'battery') {
      this.scene.pause();
      this.scene.launch('ChemistryQuestScene', {
        quest,
        onFinished: () => {
          this.isQuestOpen = false;
          this.scene.resume('GameScene');
          this.finishQuestStage(quest);
        },
        onCancel: () => {
          this.isQuestOpen = false;
          this.scene.resume('GameScene');
        }
      });
      return;
    }
    this.scene.launch(quest.id === 'quest-3' ? 'Quest3Scene' : quest.id === 'quest-4' ? 'Quest4Scene' : 'QuestScene', { quest });
  }

  openIsland(quest) {
    const stage = this.islandStage;
    this.player.anims.stop();
    this.player.setFrame(IDLE_FRAMES[this.facing]);
    this.scene.pause();
    const resumeShip = () => {
      this.isQuestOpen = false;
      this.scene.resume('GameScene');
    };
    this.scene.launch(stage === 'bahari' ? 'BahariScene' : 'CendanaScene', {
      onFinished: () => {
        if (!this.isQuestOpen || this.islandStage !== stage) return;
        resumeShip();
        if (stage === 'bahari') {
          this.islandStage = 'cendana';
          quest.name = 'Lazarus tiba · Turun ke Cendana';
          this.cameras.main.fadeIn(400);
        } else {
          this.islandStage = 'return';
          quest.name = 'Kirim ulang penyelesaian Quest 6';
          this.completeQuest(quest);
        }
      },
      onCancel: () => {
        if (this.isQuestOpen && this.islandStage === stage) resumeShip();
      }
    });
  }

  finishQuestStage(quest) {
    if (quest.id === 'quest-5' && this.lighthouseStage === 'battery') {
      const marker = this.markers.find((item) => item.name === quest.nextMarker);
      if (!marker) { this.showMessage('Titik radio belum tersedia.'); return; }
      this.lighthouseStage = 'radio';
      quest.x = marker.x + marker.width / 2;
      quest.y = marker.y + marker.height / 2;
      quest.name = 'Pandu Lena melalui Radio';
      quest.location = 'Ruang komunikasi';
      const object = this.questObjects.get(quest.id);
      object.setPosition(quest.x, quest.y);
      object.glow.setPosition(quest.x, quest.y);
      this.showMessage('Baterai siap. Pergi ke radio untuk membantu Lena.');
      return;
    }
    this.completeQuest(quest);
  }

  async completeQuest(quest) {
    if (this.pendingQuest || QUESTS[this.confirmedCount]?.id !== quest.id) return;
    this.pendingQuest = quest.id;
    const timeout = this.time.delayedCall(8000, () => {
      this.pendingTimeout = null;
      this.pendingQuest = null;
      this.showMessage('Belum ada konfirmasi. Coba kirim hasil quest lagi.');
    });
    this.pendingTimeout = timeout;
    try {
      await window.LazarusBridge.completeQuest(quest.id);
      if (this.pendingTimeout === timeout) this.showMessage('Menunggu konfirmasi dari Lazarus…');
    } catch (error) {
      if (this.pendingTimeout !== timeout) return;
      timeout.remove();
      this.pendingTimeout = null;
      this.pendingQuest = null;
      this.showMessage(error.message);
    }
  }

  applyStatus(status) {
    if (!status || status.sessionId !== window.LazarusBridge.sessionId) return;
    const count = Number(status.questsCompleted);
    if (Number.isInteger(count) && count >= 0 && count <= QUESTS.length) {
      const previousCount = this.confirmedCount;
      this.confirmedCount = count;
      if (this.pendingQuest && QUESTS.findIndex((q) => q.id === this.pendingQuest) < count) {
        this.pendingQuest = null;
        this.pendingTimeout?.remove();
        this.pendingTimeout = null;
      }
      QUESTS.forEach((quest, index) => {
        const object = this.questObjects.get(quest.id);
        if (!object) return;
        const done = index < count;
        if (done) this.finishedQuests.add(quest.id);
        object.setVisible(index <= count).setFillStyle(done ? 0x4a5c6e : quest.color, done ? .65 : .75);
        object.glow.setVisible(index === count);
        if (done) object.disableInteractive();
      });
      this.progressText.setText(`Quest: ${count}/${QUESTS.length}`);
      if (this.statusInitialized && count > previousCount && count >= 2 && count <= 5 && !this.playedCutscenes.has(count)) {
        this.playedCutscenes.add(count);
        this.player.setVelocity(0, 0);
        this.player.anims.stop();
        this.player.setFrame(IDLE_FRAMES[this.facing]);
        this.scene.pause();
        this.scene.launch('CutsceneScene', {
          storyId: `after${count}`,
          onFinished: () => this.scene.resume('GameScene')
        });
      }
      if (count === QUESTS.length && status.status === 'playing' && !this.finalRequested) {
        this.finalRequested = true;
        window.LazarusBridge.completeGame().catch((error) => { this.finalRequested = false; this.showMessage(error.message); });
      }
    }
    const seconds = Math.floor((status.elapsedMilliseconds || 0) / 1000);
    this.timerText.setText(`Waktu: ${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`);
    if (status.status === 'completed') this.scene.start('OutroCutsceneScene', { status });
  }

  showMessage(text) { this.message.setText(text); }

  shutdown() {
    window.removeEventListener('lazarus:status', this.statusListener);
    window.removeEventListener('lazarus:inactive', this.inactiveListener);
    window.removeEventListener('lazarus:sync', this.syncListener);
  }
}
