export default class IntroCutsceneScene extends Phaser.Scene {
  constructor() { super('IntroCutsceneScene'); }

  create() {
    this.started = false;
    this.add.rectangle(480, 300, 960, 600, 0x080c19);
    this.scene.launch('CutsceneScene', {
      storyId: 'intro',
      onFinished: () => this.startGame()
    });
  }

  async startGame() {
    if (this.started) return;
    this.started = true;
    try {
      await window.LazarusBridge.startGame();
      const status = window.LazarusBridge.getStatus();
      const hasCompletedAruna = status?.sessionId === window.LazarusBridge.sessionId && Number(status.questsCompleted) >= 1;
      this.scene.start(hasCompletedAruna ? 'GameScene' : 'ArunaScene');
    } catch (error) {
      this.started = false;
      this.add.text(480, 300, 'Gagal memulai sesi. Klik untuk mencoba lagi.\n' + error.message, {
        fontFamily: 'monospace', fontSize: '18px', color: '#ffffff', align: 'center', wordWrap: { width: 800 }
      }).setOrigin(.5);
      this.input.once('pointerdown', () => this.startGame());
    }
  }
}
