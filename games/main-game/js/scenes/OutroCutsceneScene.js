export default class OutroCutsceneScene extends Phaser.Scene {
  constructor() { super('OutroCutsceneScene'); }

  init(data) { this.status = data.status; }

  create() {
    this.scene.launch('CutsceneScene', { storyId: 'outro', onFinished: () => this.showResult() });
  }

  showResult() {
    const { width, height } = this.scale;
    const seconds = Math.floor((this.status.elapsedMilliseconds || 0) / 1000);
    const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    this.add.rectangle(width / 2, height / 2, width, height, 0x071124);
    const core = this.add.circle(width / 2, 260, 72, 0x57d5ff, .55).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: core, scale: { from: .75, to: 1.24 }, alpha: { from: .25, to: .8 }, yoyo: true, repeat: -1, duration: 700 });
    this.add.text(width / 2, 120, 'PROTOTIPE PERJALANAN SELESAI', { fontSize: '32px', fontStyle: 'bold', color: '#e6f7ff' }).setOrigin(.5);
    this.add.text(width / 2, 385, `Semua quest selesai dalam ${time}`, { fontSize: '23px', color: '#ffe29b' }).setOrigin(.5);
    this.add.text(width / 2, 445, 'Kembali ke Lazarus untuk memeriksa skor dan sinkronisasi.', { fontSize: '17px', color: '#b5c9eb' }).setOrigin(.5);
    const close = this.add.text(width / 2, 520, 'Klik untuk menutup game', { fontSize: '17px', color: '#7fe7ff' }).setOrigin(.5).setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => window.close());
  }
}
