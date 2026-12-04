import { CUTSCENES } from '../data/cutscenes.js';

export default class CutsceneScene extends Phaser.Scene {
  constructor() { super('CutsceneScene'); }

  init(data) {
    this.storyId = data.storyId;
    this.onFinished = data.onFinished;
    this.onCancel = data.onCancel;
    this.lineIndex = 0;
    this.finished = false;
    this.typingTimer = null;
    this.typing = false;
  }

  create() {
    const story = CUTSCENES[this.storyId];
    if (!story || !story.lines.length) { this.finish(); return; }
    this.story = story;
    this.drawBackdrop(story);

    // Layered rectangles keep the dialog frame visibly square and pixel-like.
    this.add.rectangle(480, 485, 902, 190, 0x07101c).setStrokeStyle(6, 0xa67a50);
    this.add.rectangle(480, 485, 882, 170, 0x17243a).setStrokeStyle(3, 0xf2cb82);
    this.add.rectangle(184, 397, 252, 42, 0x744a34).setStrokeStyle(3, 0xf2cb82);
    this.speakerText = this.add.text(74, 383, '', { fontFamily: 'monospace', fontSize: '19px', fontStyle: 'bold', color: '#fff1ce' });
    this.dialogText = this.add.text(55, 424, '', {
      fontFamily: 'monospace', fontSize: '20px', color: '#f5f5ed', lineSpacing: 7,
      wordWrap: { width: 850, useAdvancedWrap: true }
    });
    this.continueText = this.add.text(890, 553, 'LANJUT  ▶', { fontFamily: 'monospace', fontSize: '15px', color: '#ffdf94' }).setOrigin(1, .5);
    this.add.text(480, 586, `Klik / Spasi / Enter untuk lanjut  ·  Esc untuk ${this.onCancel ? 'batal' : 'lewati'}`, {
      fontFamily: 'monospace', fontSize: '13px', color: '#b9cce5'
    }).setOrigin(.5);

    this.input.on('pointerdown', this.advance, this);
    this.input.keyboard.on('keydown-SPACE', this.advance, this);
    this.input.keyboard.on('keydown-ENTER', this.advance, this);
    this.input.keyboard.on('keydown-ESC', this.handleEscape, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.stopTyping();
      this.input.off('pointerdown', this.advance, this);
      this.input.keyboard.off('keydown-SPACE', this.advance, this);
      this.input.keyboard.off('keydown-ENTER', this.advance, this);
      this.input.keyboard.off('keydown-ESC', this.handleEscape, this);
    });
    this.showLine();
  }

  drawBackdrop(story) {
    this.add.rectangle(480, 300, 960, 600, 0x101e33);
    if (story.background && this.textures.exists(story.background)) {
      this.add.image(480, 300, story.background).setDisplaySize(960, 600);
    } else {
      this.add.rectangle(480, 185, 910, 330, 0x1a3552).setStrokeStyle(4, 0x7896b3);
      this.add.rectangle(480, 185, 890, 310, 0x213e5d).setStrokeStyle(2, 0x476d8c);
      this.add.text(480, 145, '[ LATAR CUTSCENE ]', { fontFamily: 'monospace', fontSize: '25px', color: '#9cb7ca' }).setOrigin(.5);
      this.add.text(480, 180, 'Gambar sementara — ganti dengan aset cerita', { fontFamily: 'monospace', fontSize: '14px', color: '#92aec7' }).setOrigin(.5);
    }
    this.add.rectangle(480, 44, 900, 48, 0x07101c, .86).setStrokeStyle(3, 0xd9ae70);
    this.titleText = this.add.text(480, 44, story.title, { fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold', color: '#ffe4ac' }).setOrigin(.5);
  }

  showLine() {
    const line = this.story.lines[this.lineIndex];
    if (line.title) this.titleText.setText(line.title);
    this.speakerText.setText(line.speaker || 'Narator');
    this.startTyping(line.text || '');
    if (this.portrait) this.portrait.destroy();
    const key = line.portrait && `character-${line.portrait}`;
    if (key && this.textures.exists(key)) {
      this.portrait = this.add.sprite(770, 240, key, 0).setScale(line.portrait === 'bestie' ? 4 : 4.5);
    } else this.portrait = null;
  }

  startTyping(text) {
    this.stopTyping();
    this.fullLine = text;
    this.characters = Array.from(text);
    this.visibleCharacters = 0;
    this.dialogText.setText('');
    this.typing = this.characters.length > 0;
    this.continueText.setText(this.typing ? 'TAMPILKAN SEMUA  ▶' : 'LANJUT  ▶');
    if (!this.typing) return;
    this.typingTimer = this.time.addEvent({ delay: 35, loop: true, callback: () => {
      this.visibleCharacters++;
      this.dialogText.setText(this.characters.slice(0, this.visibleCharacters).join(''));
      if (this.visibleCharacters >= this.characters.length) this.revealLine();
    }});
  }

  stopTyping() {
    if (this.typingTimer) this.typingTimer.remove();
    this.typingTimer = null;
    this.typing = false;
  }

  revealLine() {
    this.stopTyping();
    this.dialogText.setText(this.fullLine);
    this.continueText.setText('LANJUT  ▶');
  }

  advance(event) {
    if (this.finished || event?.repeat) return;
    if (this.typing) { this.revealLine(); return; }
    this.lineIndex++;
    if (this.lineIndex >= this.story.lines.length) this.finish();
    else this.showLine();
  }

  handleEscape() {
    if (!this.onCancel) { this.finish(); return; }
    if (this.finished) return;
    this.finished = true;
    this.stopTyping();
    const callback = this.onCancel;
    this.scene.stop();
    callback();
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.stopTyping();
    const callback = this.onFinished;
    this.scene.stop();
    if (callback) callback();
  }
}
