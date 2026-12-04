import { IDLE_FRAMES } from '../data/characters.js';

export default class IslandScene extends Phaser.Scene {
  init(data) {
    this.onFinished = data.onFinished;
    this.onCancel = data.onCancel;
  }

  createIsland({ mapName, title, npcs, lighting }) {
    this.leaving = false;
    this.dialogue = null;
    this.map = this.make.tilemap({ key: `${mapName}-map` });
    this.world = { width: this.map.widthInPixels, height: this.map.heightInPixels };
    const tileset = this.map.addTilesetImage(`${mapName}_tileset`, `${mapName}-tileset`);
    this.map.createLayer('floor', tileset, 0, 0).setDepth(0);
    this.map.createLayer('walls', tileset, 0, 0).setDepth(1);
    this.map.createLayer('objects', tileset, 0, 0).setDepth(2);
    this.map.createLayer('front-objects', tileset, 0, 0).setDepth(1000);
    this.collisionLayer = this.map.createLayer('collision', tileset, 0, 0)
      .setCollisionByExclusion([-1]).setVisible(false);
    if (lighting) this.add.image(0, 0, lighting).setOrigin(0).setDepth(1500);
    this.interactions = this.map.getObjectLayer('interactions').objects;

    this.createPlayer();
    this.createNpcs(npcs);
    this.createHud(title);
    this.physics.add.collider(this.player, this.collisionLayer);
    this.physics.world.setBounds(0, 0, this.world.width, this.world.height);
    this.cameras.main.setBounds(0, 0, this.world.width, this.world.height);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    this.input.keyboard.on('keydown-E', this.interactNearby, this);
    this.input.keyboard.on('keydown-ESC', this.handleEscape, this);
    this.input.keyboard.on('keydown-ONE', this.chooseFirst, this);
    this.input.keyboard.on('keydown-TWO', this.chooseSecond, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  object(name) { return this.interactions.find((item) => item.name === name); }
  prop(object, name, fallback = null) { return object?.properties?.find((item) => item.name === name)?.value ?? fallback; }

  createPlayer() {
    const spawn = this.object('player_spawn');
    const x = this.prop(spawn, 'foot_x', spawn.x + spawn.width / 2);
    const y = this.prop(spawn, 'foot_y', spawn.y + spawn.height / 2);
    this.player = this.physics.add.sprite(x, y, 'character-nara', IDLE_FRAMES.up)
      .setOrigin(.5, 46 / 48).setCollideWorldBounds(true).setDepth(y);
    this.player.body.setSize(16, 10).setOffset(8, 36);
    this.facing = 'up';
    this.shadow = this.add.ellipse(x, y - 1, 24, 9, 0x000000, .25).setDepth(y - 1);
    this.bestie = this.add.sprite(x - 34, y - 20, 'character-bestie').play('bestie-idle').setDepth(y + 1);
  }

  createNpcs(npcs) {
    this.npcs = npcs.map((definition) => {
      const { id, marker = `${id}_dialog` } = definition;
      const zone = this.object(marker);
      const x = this.prop(zone, 'npc_x', zone.x + zone.width / 2);
      const y = this.prop(zone, 'npc_y', zone.y + zone.height / 2);
      const sprite = this.add.sprite(x, y, `character-${id}`, IDLE_FRAMES.down)
        .setOrigin(.5, 46 / 48).setDepth(y).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y - 52, definition.name, {
        fontSize: '12px', color: '#ffffff', backgroundColor: '#101b2acc', padding: { x: 3, y: 2 }
      }).setOrigin(.5).setDepth(y + 1);
      sprite.on('pointerdown', () => this.talk(id));
      return { id, ...definition, x, y, sprite, label };
    });
  }

  createHud(title) {
    this.add.rectangle(480, 30, 700, 48, 0x091224, .9).setScrollFactor(0).setDepth(2000).setStrokeStyle(2, 0x4a668c);
    this.add.text(480, 16, title, {
      fontSize: '18px', fontStyle: 'bold', color: '#f4f7ff'
    }).setOrigin(.5, 0).setScrollFactor(0).setDepth(2001);
    this.objective = this.add.text(480, 558, '', {
      fontSize: '15px', color: '#d7e7ff', backgroundColor: '#0d1729dd', padding: { x: 12, y: 7 }
    }).setOrigin(.5).setScrollFactor(0).setDepth(2001);
  }

  update() {
    if (this.dialogue || this.leaving) return;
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

  bindZone(name, action) {
    const zone = this.object(name);
    this.add.zone(zone.x, zone.y, zone.width, zone.height).setOrigin(0)
      .setDepth(1000).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        if (!this.dialogue && !this.leaving && this.inZone(name)) action();
      });
  }

  showDialogue(name, line, choices = []) {
    this.player.setVelocity(0, 0);
    this.player.anims.stop();
    this.player.setFrame(IDLE_FRAMES[this.facing]);
    const background = this.add.rectangle(480, 464, 790, 178, 0x101b2e, .97).setStrokeStyle(2, 0x89a9cf);
    const text = this.add.text(110, 391, `${name}\n${line}`, {
      fontFamily: 'Segoe UI', fontSize: '17px', color: '#ffffff', wordWrap: { width: 735 }
    });
    const hint = this.add.text(110, 524, choices.length ? '1 / 2 atau klik pilihan   ·   Esc untuk tutup' : 'E atau Esc untuk tutup', {
      fontSize: '13px', color: '#b9cde6'
    });
    this.dialogue = this.add.container(0, 0, [background, text, hint]).setDepth(3000).setScrollFactor(0, 0, true);
    this.choices = choices;
    this.dialogueButtons = choices.map(({ label }, index) => {
      const button = this.add.text(110, 459 + index * 29, `${index + 1}. ${label}`, {
        fontSize: '16px', color: '#ffe1a4', backgroundColor: '#263a52', padding: { x: 8, y: 4 }
      }).setDepth(3001).setScrollFactor(0).setInteractive({ useHandCursor: true });
      button.on('pointerdown', () => this.choose(index));
      return button;
    });
  }

  chooseFirst() { this.choose(0); }
  chooseSecond() { this.choose(1); }

  choose(index) {
    const choice = this.dialogue && this.choices[index];
    if (!choice) return;
    this.closeDialogue();
    choice.select();
  }

  advanceDialogue() {
    if (!this.choices.length) this.closeDialogue();
  }

  closeDialogue() {
    this.dialogue.destroy(true);
    this.dialogueButtons.forEach((button) => button.destroy());
    this.dialogue = null;
  }

  handleEscape() {
    if (this.dialogue) { this.closeDialogue(); return; }
    this.leave(this.onCancel);
  }

  leave(callback) {
    if (this.leaving) return;
    this.leaving = true;
    this.player.setVelocity(0, 0);
    this.scene.stop();
    callback?.();
  }

  shutdown() {
    this.input.keyboard.off('keydown-E', this.interactNearby, this);
    this.input.keyboard.off('keydown-ESC', this.handleEscape, this);
    this.input.keyboard.off('keydown-ONE', this.chooseFirst, this);
    this.input.keyboard.off('keydown-TWO', this.chooseSecond, this);
  }
}
