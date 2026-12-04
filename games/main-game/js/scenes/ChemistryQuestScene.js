import { ELEMENTS, ELEMENT_BY_ID, MATERIALS } from '../data/chemistry.js';

const CANVAS = new Phaser.Geom.Rectangle(18, 75, 520, 310);
const PARTICLES = { proton: 3, neutron: 7, electron: 11 };

export default class ChemistryQuestScene extends Phaser.Scene {
  constructor() { super('ChemistryQuestScene'); }

  init(data) {
    this.quest = data.quest;
    this.onFinished = data.onFinished;
    this.onCancel = data.onCancel;
  }

  create() {
    this.input.on('drag', this.drag, this);
    this.input.on('dragend', this.dragEnd, this);
    this.input.on('pointerdown', this.advanceStory, this);
    this.input.keyboard.on('keydown-ENTER', this.advanceStory, this);
    this.input.keyboard.on('keydown-SPACE', this.advanceStory, this);
    this.input.keyboard.on('keydown-ESC', this.handleEscape, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.showAtomPhase();
    this.showStory('chem-cut-lab', 'LABORATORIUM KAPAL', 'Lena membutuhkan baterai cadangan. Susun atom stabil, lalu rangkai bahan baterai sebelum kembali ke radio.');
  }

  clearScreen() {
    if (this.storyContainer) { this.storyContainer.destroy(true); this.storyContainer = null; }
    this.children.removeAll(true);
    this.atomVisuals = [];
    this.electrons = [];
  }

  addBackdrop(title, subtitle) {
    this.add.rectangle(480, 300, 960, 600, 0x091224);
    this.add.image(480, 30, 'chem-header');
    this.add.text(480, 18, title, { fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold', color: '#fff0c5' }).setOrigin(.5, 0);
    this.add.text(480, 44, subtitle, { fontFamily: 'monospace', fontSize: '11px', color: '#b9cce5' }).setOrigin(.5, 0);
  }

  button(x, y, label, callback, width = 112) {
    const box = this.add.rectangle(x, y, width, 32, 0x365676).setStrokeStyle(2, 0x9bc7e5).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontFamily: 'monospace', fontSize: '13px', color: '#ffffff' }).setOrigin(.5);
    box.on('pointerdown', callback);
    return { box, text };
  }

  showAtomPhase() {
    this.clearScreen();
    this.phase = 'atoms';
    this.elementIndex = 0;
    this.completedElements = new Set();
    this.batch = 1;
    this.addBackdrop('QUEST 5 · LABORATORIUM ATOM', 'Seret partikel dari laci ke canvas. Gunakan ×5 atau ×10 agar atom besar tetap nyaman dirakit.');
    this.add.image(278, 230, 'chem-atom-canvas');
    this.add.image(123, 487, 'chem-drawer');
    this.add.image(780, 230, 'chem-periodic').setScale(.98);
    this.add.image(278, 518, 'chem-info');
    this.add.text(44, 418, 'LACI PARTIKEL', { fontFamily: 'monospace', fontSize: '13px', color: '#ffdc99' });
    this.add.text(590, 65, 'TABEL PERIODIK', { fontFamily: 'monospace', fontSize: '13px', color: '#ffdc99' });
    this.targetText = this.add.text(590, 418, '', { fontFamily: 'monospace', fontSize: '16px', color: '#fff1ce', wordWrap: { width: 345 } });
    this.statusText = this.add.text(590, 535, '', { fontFamily: 'monospace', fontSize: '12px', color: '#b9d7f0', wordWrap: { width: 340 } });
    this.infoText = this.add.text(42, 470, '', { fontFamily: 'monospace', fontSize: '13px', color: '#eff7ff', lineSpacing: 5, wordWrap: { width: 470 } });
    this.createParticlePalette();
    this.button(42, 565, '×1', () => this.setBatch(1), 46);
    this.button(94, 565, '×5', () => this.setBatch(5), 46);
    this.button(146, 565, '×10', () => this.setBatch(10), 52);
    this.button(205, 565, 'RESET', () => this.resetAtom(), 74);
    this.nextButton = this.button(470, 565, 'LANJUT', () => this.nextAtom(), 104);
    this.nextButton.box.disableInteractive().setAlpha(.35); this.nextButton.text.setAlpha(.35);
    this.resetAtom();
  }

  createParticlePalette() {
    const entries = [['proton', 62, 'Proton'], ['neutron', 122, 'Neutron'], ['electron', 181, 'Elektron']];
    this.palette = entries.map(([type, x, label]) => {
      const sprite = this.add.sprite(x, 475, 'chem-particles', PARTICLES[type]).setScale(.9).setInteractive({ useHandCursor: true });
      this.input.setDraggable(sprite);
      sprite.particleType = type;
      sprite.home = { x, y: 475 };
      this.add.text(x, 507, label, { fontFamily: 'monospace', fontSize: '9px', color: '#ffffff' }).setOrigin(.5);
      return sprite;
    });
  }

  setBatch(value) {
    this.batch = value;
    this.statusText.setText(`Jumlah sekali drag: ×${value}. Seret partikel ke area putih.`);
  }

  resetAtom() {
    this.counts = { proton: 0, neutron: 0, electron: 0 };
    this.atomDone = false;
    this.nextButton?.box.disableInteractive().setAlpha(.35); this.nextButton?.text.setAlpha(.35);
    this.renderAtom();
    this.renderAtomInfo();
  }

  currentElement() { return ELEMENTS[this.elementIndex]; }

  drag(_pointer, object, dragX, dragY) {
    if (this.storyOpen || (!object.particleType && !object.elementId)) return;
    object.setPosition(dragX, dragY).setScale(1.05).setDepth(100);
  }

  dropParticle(pointer, object) {
    if (this.storyOpen || object.particleType == null) return;
    object.setPosition(object.home.x, object.home.y).setScale(.9).setDepth(0);
    if (!CANVAS.contains(pointer.x, pointer.y)) return;
    if ((object.particleType === 'neutron' || object.particleType === 'electron') && this.counts.proton === 0) {
      this.statusText.setText('Tambahkan proton terlebih dahulu agar inti atom dapat terbentuk.');
      return;
    }
    const target = this.currentElement();
    const amount = Math.min(this.batch, target[object.particleType] - this.counts[object.particleType]);
    if (amount <= 0) { this.statusText.setText(`${object.particleType} sudah cukup untuk ${target.name}.`); return; }
    this.counts[object.particleType] += amount;
    this.renderAtom();
    this.renderAtomInfo();
    this.checkAtom();
  }

  renderAtom() {
    this.atomVisuals?.forEach((item) => item.destroy());
    this.electrons?.forEach((item) => item.destroy());
    this.atomVisuals = []; this.electrons = [];
    const cx = 278, cy = 226;
    const nucleons = [...Array(this.counts.proton).fill('proton'), ...Array(this.counts.neutron).fill('neutron')];
    nucleons.forEach((type, index) => {
      const angle = index * 2.399;
      const radius = 5 + Math.sqrt(index) * 5;
      const sprite = this.add.sprite(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, 'chem-particles', PARTICLES[type]).setScale(.34).setDepth(10 + index);
      this.atomVisuals.push(sprite);
    });
    const shells = [2, 8, 18, 32]; let left = this.counts.electron;
    shells.forEach((capacity, shell) => {
      const count = Math.min(left, capacity); left -= count;
      for (let index = 0; index < count; index++) {
        const electron = this.add.sprite(cx, cy, 'chem-particles', PARTICLES.electron).setScale(.32).setDepth(30);
        electron.orbit = 58 + shell * 29; electron.angleOffset = (Math.PI * 2 * index) / count + shell * .7;
        this.electrons.push(electron);
      }
    });
  }

  renderAtomInfo() {
    const element = this.currentElement();
    const charge = this.counts.proton - this.counts.electron;
    const sign = charge === 0 ? 'netral' : `${charge > 0 ? '+' : ''}${charge}`;
    this.targetText.setText(`TARGET ${this.elementIndex + 1}/12\n${element.name} (${element.symbol}) · isotop ${element.name}-${element.mass}\nP ${element.proton} · N ${element.neutron} · E ${element.electron}`);
    this.infoText.setText(`Tersusun: proton ${this.counts.proton}/${element.proton} | neutron ${this.counts.neutron}/${element.neutron} | elektron ${this.counts.electron}/${element.electron}\nMuatan saat ini: ${sign}\nStabilitas target: stabil · elektron valensi: ${element.valence}\nKonfigurasi: ${element.configuration}\nKegunaan: ${element.use}`);
    this.drawPeriodic();
  }

  drawPeriodic() {
    this.periodicMarks?.forEach((item) => item.destroy());
    this.periodicMarks = ELEMENTS.map((element, index) => {
      const [cellX, cellY] = element.cell;
      const x = 604 + cellX * .98, y = 65 + cellY * .98;
      const state = this.completedElements.has(element.id) ? 0x59d990 : index === this.elementIndex ? 0xffc65d : 0x294563;
      const box = this.add.rectangle(x + 8, y + 8, 16, 16, state, .92).setStrokeStyle(1, 0xffffff, .7);
      const label = this.add.text(x + 8, y + 8, element.symbol, { fontFamily: 'monospace', fontSize: '7px', color: '#07101c', fontStyle: 'bold' }).setOrigin(.5);
      return { destroy: () => { box.destroy(); label.destroy(); } };
    });
  }

  checkAtom() {
    const element = this.currentElement();
    if (this.counts.proton === element.proton && this.counts.neutron === element.neutron && this.counts.electron === element.electron) {
      this.atomDone = true;
      this.completedElements.add(element.id);
      this.statusText.setText(`${element.name} stabil dan netral. Nama elemen menyala pada tabel periodik.`);
      this.nextButton.box.setAlpha(1).setInteractive({ useHandCursor: true }); this.nextButton.text.setAlpha(1);
      this.renderAtomInfo();
      this.tweens.add({ targets: this.atomVisuals, scale: .42, yoyo: true, duration: 160, repeat: 2 });
    }
  }

  nextAtom() {
    if (!this.atomDone) return;
    if (this.elementIndex < ELEMENTS.length - 1) { this.elementIndex++; this.resetAtom(); return; }
    this.showStory('chem-cut-atom', 'ATOM MENJADI BAHAN', 'Semua atom target telah terkumpul. Sekarang susun unsur-unsur tersebut menjadi bahan baterai dan komponen kapal.', () => this.showMaterialPhase());
  }

  showMaterialPhase() {
    this.clearScreen();
    this.phase = 'materials'; this.materialIndex = 0; this.completedMaterials = new Set();
    this.addBackdrop('QUEST 5 · RAKIT MATERIAL', 'Seret token unsur ke slot yang sesuai pada blueprint. Seluruh bahan harus tersusun sebelum baterai dapat diaktifkan.');
    this.add.image(280, 235, 'chem-blueprint');
    this.add.image(770, 485, 'chem-token-drawer');
    this.add.image(280, 523, 'chem-info');
    this.materialTitle = this.add.text(280, 95, '', { fontFamily: 'monospace', fontSize: '18px', color: '#fff1ce' }).setOrigin(.5);
    this.materialInfo = this.add.text(44, 466, '', { fontFamily: 'monospace', fontSize: '13px', color: '#eff7ff', lineSpacing: 5, wordWrap: { width: 470 } });
    this.materialStatus = this.add.text(590, 385, '', { fontFamily: 'monospace', fontSize: '13px', color: '#b9d7f0', wordWrap: { width: 340 } });
    this.add.text(590, 360, 'LACI UNSUR', { fontFamily: 'monospace', fontSize: '13px', color: '#ffdc99' });
    this.createTokenPalette();
    this.loadMaterial();
  }

  createTokenPalette() {
    this.tokens = ELEMENTS.map((element, index) => {
      const x = 615 + (index % 6) * 58, y = 425 + Math.floor(index / 6) * 70;
      const token = this.add.sprite(x, y, 'chem-tokens', index * 2).setInteractive({ useHandCursor: true });
      token.elementId = element.id; token.home = { x, y };
      this.input.setDraggable(token);
      this.add.text(x, y, element.symbol, { fontFamily: 'monospace', fontSize: '12px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(.5).setDepth(2);
      return token;
    });
  }

  currentMaterial() { return MATERIALS[this.materialIndex]; }

  loadMaterial() {
    this.placed = []; this.materialDone = false;
    this.slots?.forEach((slot) => slot.destroy());
    this.slotData = []; this.slots = [];
    const material = this.currentMaterial();
    this.materialTitle.setText(`${this.materialIndex + 1}/7 · ${material.name}  ${material.formula}`);
    this.materialInfo.setText(`Formula: ${material.formula}\nKategori: ${material.category}\nFungsi: ${material.use}\nStatus koleksi: ${this.completedMaterials.size}/7 material selesai.`);
    this.materialStatus.setText('Seret token unsur ke slot yang sesuai pada blueprint.');
    material.recipe.forEach((id, index) => {
      const x = 170 + (index % 4) * 80, y = 175 + Math.floor(index / 4) * 76;
      const slot = this.add.image(x, y, 'chem-slot').setDepth(1);
      const hint = this.add.text(x, y, '?', { fontFamily: 'monospace', fontSize: '18px', color: '#6c829b' }).setOrigin(.5).setDepth(2);
      this.slotData.push({ id, x, y, filled: false, hint }); this.slots.push(slot);
    });
  }

  dropToken(pointer, token) {
    const options = this.slotData.filter((slot) => !slot.filled && Phaser.Math.Distance.Between(pointer.x, pointer.y, slot.x, slot.y) < 40);
    if (!options.length) return false;
    const match = options.find((slot) => slot.id === token.elementId);
    if (!match) { this.materialStatus.setText('Unsur itu tidak cocok dengan slot blueprint ini.'); return false; }
    match.filled = true; match.hint.setText(ELEMENT_BY_ID[token.elementId].symbol).setColor('#fff1ce');
    this.materialStatus.setText(`${ELEMENT_BY_ID[token.elementId].name} dipasang.`);
    return true;
  }

  checkMaterial() {
    if (!this.slotData.every((slot) => slot.filled)) return;
    const material = this.currentMaterial();
    this.materialDone = true; this.completedMaterials.add(material.id);
    this.materialStatus.setText(`${material.name} berhasil dirakit. Klik blueprint untuk melanjutkan.`);
    this.add.image(280, 235, 'chem-success-splash').setDepth(3).setAlpha(.65);
    this.input.once('pointerdown', () => this.nextMaterial());
  }

  nextMaterial() {
    if (!this.materialDone) return;
    if (this.materialIndex < MATERIALS.length - 1) { this.materialIndex++; this.loadMaterial(); return; }
    this.showSuccess();
  }

  showSuccess() {
    this.clearScreen(); this.phase = 'success';
    this.add.image(480, 300, 'chem-cut-success').setDisplaySize(960, 540);
    this.add.rectangle(480, 300, 960, 600, 0x07101c, .55);
    this.add.image(480, 300, 'chem-success-panel');
    this.add.image(395, 255, 'chem-success-check');
    this.add.text(500, 228, 'MISSION SUCCESS', { fontFamily: 'monospace', fontSize: '28px', fontStyle: 'bold', color: '#d7ffe8' }).setOrigin(.5);
    this.add.text(500, 278, 'Baterai cadangan berhasil dirakit.\nKapal berhasil diperbaiki.', { fontFamily: 'monospace', fontSize: '17px', color: '#ffffff', align: 'center' }).setOrigin(.5);
    this.button(500, 365, 'KEMBALI KE RADIO', () => this.finishQuest(), 205);
  }

  showStory(texture, title, text, callback = null) {
    this.storyOpen = true;
    const shade = this.add.rectangle(480, 300, 960, 600, 0x000000, .76).setInteractive();
    const image = this.add.image(480, 270, texture).setDisplaySize(960, 540);
    const panel = this.add.rectangle(480, 505, 870, 130, 0x07101c, .97).setStrokeStyle(3, 0xd9ae70);
    const heading = this.add.text(70, 448, title, { fontFamily: 'monospace', fontSize: '18px', fontStyle: 'bold', color: '#ffe4ac' });
    const line = this.add.text(70, 478, text, { fontFamily: 'monospace', fontSize: '17px', color: '#ffffff', wordWrap: { width: 780 } });
    const continueText = this.add.text(880, 570, 'KLIK / ENTER ▶', { fontFamily: 'monospace', fontSize: '13px', color: '#ffdf94' }).setOrigin(1);
    this.storyContainer = this.add.container(0, 0, [shade, image, panel, heading, line, continueText]).setDepth(1000);
    this.storyCallback = callback;
  }

  advanceStory() {
    if (!this.storyOpen) return;
    this.storyOpen = false;
    const callback = this.storyCallback;
    this.storyContainer.destroy(true); this.storyContainer = null;
    if (callback) callback();
  }

  update(time) {
    if (this.phase !== 'atoms' || this.storyOpen) return;
    const cx = 278, cy = 226;
    this.electrons?.forEach((electron, index) => {
      const angle = time * .002 + electron.angleOffset + index * .08;
      electron.setPosition(cx + Math.cos(angle) * electron.orbit, cy + Math.sin(angle) * electron.orbit * .55);
    });
  }

  dragEnd(pointer, object) {
    if (this.storyOpen) return;
    if (object.particleType) { this.dropParticle(pointer, object); return; }
    if (!object.elementId) return;
    object.setPosition(object.home.x, object.home.y).setScale(1);
    if (this.phase !== 'materials' || this.materialDone) return;
    if (this.dropToken(pointer, object)) this.checkMaterial();
  }

  handleEscape() {
    if (this.storyOpen) { this.advanceStory(); return; }
    this.scene.stop(); this.onCancel?.();
  }

  finishQuest() {
    this.scene.stop(); this.onFinished?.();
  }

  shutdown() {
    this.input.off('drag', this.drag, this);
    this.input.off('dragend', this.dragEnd, this);
    this.input.off('pointerdown', this.advanceStory, this);
    this.input.keyboard.off('keydown-ENTER', this.advanceStory, this);
    this.input.keyboard.off('keydown-SPACE', this.advanceStory, this);
    this.input.keyboard.off('keydown-ESC', this.handleEscape, this);
  }
}
