export default class QuestScene extends Phaser.Scene {
  constructor() { super('QuestScene'); }

  init(data) { this.quest = data.quest; }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, .72);
    const panel = this.add.rectangle(width / 2, height / 2, 590, 380, 0x16243a).setStrokeStyle(3, this.quest.color);
    this.add.text(width / 2, 160, this.quest.name, { fontSize: '30px', fontStyle: 'bold', color: '#f5f8ff' }).setOrigin(.5);
    const game = this.scene.get('GameScene');
    const instruction = this.quest.id === 'quest-5'
      ? (game.lighthouseStage === 'battery'
        ? 'Panel dummy: siapkan baterai cadangan di laboratorium.'
        : 'Panel dummy: pandu Lena memulihkan generator lewat radio.')
      : 'Stabilkan tiga modul dengan menekan tombol yang menyala.';
    this.add.text(width / 2, 207, instruction, { fontSize: '17px', color: '#c2d4eb' }).setOrigin(.5);
    this.add.text(width / 2, 245, 'Tekan tiga tombol yang menyala. Esc untuk batal.', { fontSize: '14px', color: '#8199bb' }).setOrigin(.5);
    this.progress = 0;
    this.sequence = Phaser.Utils.Array.Shuffle([0, 1, 2]);
    this.buttons = [];
    for (let index = 0; index < 3; index++) {
      const x = 350 + index * 130;
      const button = this.add.rectangle(x, 345, 100, 100, 0x2f4363).setStrokeStyle(3, 0x5a789e).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, 345, String(index + 1), { fontSize: '34px', fontStyle: 'bold', color: '#dce9ff' }).setOrigin(.5);
      button.on('pointerdown', () => this.selectModule(index));
      this.buttons.push({ button, label });
    }
    this.status = this.add.text(width / 2, 440, 'Tekan modul yang bersinar.', { fontSize: '18px', color: '#ffd77b' }).setOrigin(.5);
    this.highlightNext();
    this.input.keyboard.once('keydown-ESC', () => this.close());
  }

  highlightNext() {
    this.buttons.forEach(({ button }) => button.setFillStyle(0x2f4363).setStrokeStyle(3, 0x5a789e));
    const target = this.buttons[this.sequence[this.progress]];
    target.button.setFillStyle(this.quest.color).setStrokeStyle(5, 0xffffff);
    this.tweens.add({ targets: target.button, scale: { from: .92, to: 1.08 }, yoyo: true, repeat: -1, duration: 420 });
  }

  selectModule(index) {
    if (index !== this.sequence[this.progress]) {
      this.status.setText('Urutan salah. Coba dari awal.');
      this.progress = 0;
      this.highlightNext();
      return;
    }
    this.tweens.killTweensOf(this.buttons[index].button);
    this.buttons[index].button.setFillStyle(0x4dcc8b).setStrokeStyle(3, 0xc9ffe1).setScale(1);
    this.progress++;
    if (this.progress < 3) {
      this.status.setText(`Modul ${this.progress}/3 stabil.`);
      this.highlightNext();
      return;
    }
    this.status.setText('Sistem pulih. Mengirim hasil quest…');
    this.buttons.forEach(({ button }) => button.disableInteractive());
    this.time.delayedCall(500, () => {
      const game = this.scene.get('GameScene');
      game.finishQuestStage(this.quest);
      this.close();
    });
  }

  close() {
    const game = this.scene.get('GameScene');
    game.isQuestOpen = false;
    this.scene.stop();
  }
}
