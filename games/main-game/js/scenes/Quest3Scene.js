// Quest 3: educational prototype. The medical case is handled by professionals;
// the player learns concepts and never prescribes or administers treatment.
export default class Quest3Scene extends Phaser.Scene {
  constructor() { super('Quest3Scene'); }

  init(data) {
    this.quest = data.quest;
    this.stage = 0;
    this.finished = false;
    this.blocked = false;
  }

  create() {
    this.add.image(480, 300, 'q3-background').setDisplaySize(960, 600);
    this.add.rectangle(480, 300, 960, 600, 0x000000, .65);
    this.add.image(480, 300, 'q3-panel');
    this.heading = this.add.text(90, 80, '', { fontFamily: 'monospace', fontSize: '22px', fontStyle: 'bold', color: '#ffffff' });
    this.footer = this.add.text(90, 510, '', { fontFamily: 'monospace', fontSize: '15px', color: '#ffdb88' });
    this.add.text(855, 83, 'TUTUP [ESC]', { fontFamily: 'monospace', fontSize: '15px', color: '#ffffff' })
      .setOrigin(1, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.close());
    this.layer = this.add.container(0, 0);
    this.keyHandler = (event) => this.moveImpulse(event);
    this.escapeHandler = () => this.close();
    this.input.keyboard.on('keydown', this.keyHandler);
    this.input.keyboard.on('keydown-ESC', this.escapeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown', this.keyHandler);
      this.input.keyboard.off('keydown-ESC', this.escapeHandler);
    });
    this.showEmergency();
  }

  resetStage(title, footer = '') {
    this.layer.removeAll(true);
    this.heading.setText(title);
    this.footer.setText(footer);
    this.blocked = false;
  }

  text(x, y, value, options = {}) {
    const text = this.add.text(x, y, value, {
      fontFamily: 'Segoe UI', fontSize: '19px', color: '#f4f7ff',
      wordWrap: { width: 760 }, ...options
    });
    this.layer.add(text);
    return text;
  }

  button(x, y, width, label, callback, height = 48) {
    const rect = this.add.rectangle(x, y, width, height, 0x286d67).setStrokeStyle(2, 0x8bd9b1)
      .setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontFamily: 'Segoe UI', fontSize: '17px', color: '#ffffff', align: 'center', wordWrap: { width: width - 16 } }).setOrigin(.5);
    rect.on('pointerdown', callback);
    this.layer.add([rect, text]);
    return rect;
  }

  image(x, y, key, scale = 1) {
    const image = this.add.image(x, y, key).setScale(scale);
    this.layer.add(image);
    return image;
  }

  showEmergency() {
    this.stage = 0;
    this.resetStage('1 / 4  TANGGAP DARURAT', 'Pilih tindakan yang paling tepat.');
    this.text(100, 145, 'Sari: Seorang awak demam, sakit kepala, dan merasa silau. Kita memerlukan bantuan medis segera.');
    this.button(480, 270, 660, 'Hubungi tenaga medis dan siapkan rujukan', () => {
      this.text(140, 330, 'Benar. Sari menghubungi tenaga medis; penanganan tidak menunggu minigame ini selesai.', { color: '#aef3c6' });
      this.button(740, 455, 175, 'LANJUT', () => this.showImpulse());
    });
    this.button(480, 385, 660, 'Tentukan diagnosis dan berikan obat sendiri', () => {
      this.text(140, 445, 'Gejala saja tidak memastikan diagnosis. Minta bantuan tenaga medis.', { fontSize: '16px', color: '#ffd889' });
    });
  }

  showImpulse() {
    this.stage = 1;
    this.resetStage('2 / 4  PERJALANAN IMPULS', 'WASD / panah: gerakkan impuls mengikuti jalur.');
    this.text(100, 140, 'Model sederhana: rangsangan cahaya diterima mata, diproses otak, lalu tubuh merespons.', { fontSize: '18px' });
    this.points = [
      { x: 160, key: 'q3-eye', name: 'Mata', explain: 'Reseptor mata menerima rangsangan cahaya.' },
      { x: 288, key: 'q3-sensory', name: 'Saraf sensorik', explain: 'Informasi sensorik diteruskan ke sistem saraf pusat.' },
      { x: 416, key: 'q3-brain', name: 'Otak', explain: 'Otak memproses informasi dan mengoordinasikan respons.' },
      { x: 608, key: 'q3-motor', name: 'Saraf motorik', explain: 'Sinyal motorik menuju otot untuk menghasilkan gerakan.' },
      { x: 800, key: 'q3-muscle', name: 'Otot', explain: 'Otot kelopak mata membantu menutup mata sebagai respons.' }
    ];
    this.path = [[0,1],[1,1],[2,1],[2,0],[3,0],[4,0],[4,1],[5,1],[6,1],[6,2],[7,2],[8,2],[8,1],[9,1],[10,1]];
    const toScreen = ([x, y]) => [160 + x * 64, 305 + (y - 1) * 45];
    this.pathPixels = this.path.map(toScreen);
    for (let i = 1; i < this.pathPixels.length; i++) this.addLine(...this.pathPixels[i - 1], ...this.pathPixels[i]);
    this.points.forEach((point) => {
      this.image(point.x, 220, point.key, .55);
      this.text(point.x, 180, point.name, { fontSize: '14px' }).setOrigin(.5);
    });
    this.impulseIndex = 0;
    this.impulse = this.image(...this.pathPixels[0], 'q3-impulse');
    this.info = this.text(120, 385, this.points[0].explain, { color: '#b5f3ce', fontSize: '18px' });
    this.text(120, 450, 'Jalur ini merupakan penyederhanaan, bukan diagnosis penyakit.', { fontSize: '15px', color: '#b7c8de' });
  }

  addLine(x1, y1, x2, y2) {
    const line = this.add.graphics();
    line.lineStyle(12, 0x2ba8c8); line.lineBetween(x1, y1, x2, y2);
    this.layer.add(line);
  }

  moveImpulse(event) {
    if (this.stage !== 1 || this.blocked || this.finished || event.repeat) return;
    const key = event.key.toLowerCase();
    const directions = { d: [1, 0], arrowright: [1, 0], a: [-1, 0], arrowleft: [-1, 0], w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1] };
    if (!directions[key]) return;
    event.preventDefault();
    const [dx, dy] = directions[key];
    const [x, y] = this.path[this.impulseIndex];
    const next = this.path.findIndex(([px, py], i) => Math.abs(i - this.impulseIndex) === 1 && px === x + dx && py === y + dy);
    if (next === -1) return;
    this.impulseIndex = next;
    this.impulse.setPosition(...this.pathPixels[next]);
    const checkpoint = [0, 2, 6, 10, 14].indexOf(next);
    if (checkpoint !== -1) this.info.setText(this.points[checkpoint].explain);
    if (next === this.path.length - 1) {
      this.blocked = true;
      this.button(740, 455, 175, 'LANJUT', () => this.showHormones());
    }
  }

  showHormones() {
    this.stage = 2;
    this.resetStage('3 / 4  RESPONS HORMON', 'Klik kartu sesuai urutan.');
    this.text(100, 145, 'Saat stres, otak dan sistem hormon dapat bekerja bersama. Susun jalur respons berikut:', { fontSize: '18px' });
    const cards = [
      { name: 'Hipotalamus', key: 'q3-hypothalamus', order: 0 },
      { name: 'Hipofisis', key: 'q3-pituitary', order: 1 },
      { name: 'Adrenal', key: 'q3-adrenal', order: 2 },
      { name: 'Kortisol', key: 'q3-cortisol', order: 3 }
    ];
    this.hormoneProgress = 0;
    this.feedback = this.text(100, 440, 'Mulai dari bagian otak yang mengatur respons hormonal.', { fontSize: '16px', color: '#ffdb88' });
    Phaser.Utils.Array.Shuffle(cards).forEach((card, i) => {
      const x = 210 + i * 180;
      const area = this.add.rectangle(x, 305, 155, 165, 0x25435c).setStrokeStyle(2, 0x6b91aa).setInteractive({ useHandCursor: true });
      this.layer.add(area); this.image(x, 280, card.key, 1.1);
      this.text(x, 352, card.name, { fontSize: '16px' }).setOrigin(.5);
      area.on('pointerdown', () => {
        if (card.order !== this.hormoneProgress) { this.feedback.setText('Belum tepat. Coba kartu berikutnya dalam urutan.'); return; }
        area.disableInteractive().setStrokeStyle(4, 0x8de8ad);
        this.hormoneProgress++;
        this.feedback.setText(['Hipotalamus memberi sinyal awal.', 'Hipofisis meneruskan sinyal hormon.', 'Kelenjar adrenal menghasilkan kortisol.', 'Ini contoh respons stres, bukan alat diagnosis.'][card.order]);
        if (this.hormoneProgress === 4) this.button(740, 455, 175, 'LANJUT', () => this.showAntibiotic());
      });
    });
  }

  showAntibiotic() {
    this.stage = 3;
    this.resetStage('4 / 4  ANTIBIOTIK DAN JAMUR', 'Klik kartu sesuai urutan produksi edukatif.');
    this.text(100, 140, 'Penicillium tertentu menghasilkan senyawa yang diolah dalam fasilitas terkontrol.', { fontSize: '18px' });
    const cards = [
      { name: 'Jamur', key: 'q3-fungus', order: 0 },
      { name: 'Produksi', key: 'q3-production', order: 1 },
      { name: 'Pemurnian', key: 'q3-purification', order: 2 },
      { name: 'Uji mutu', key: 'q3-quality', order: 3 },
      { name: 'Obat', key: 'q3-medicine', order: 4 }
    ];
    this.antibioticProgress = 0;
    this.feedback = this.text(100, 430, 'Pilih sumber senyawa terlebih dahulu.', { fontSize: '16px', color: '#ffdb88' });
    Phaser.Utils.Array.Shuffle(cards).forEach((card, i) => {
      const x = 155 + i * 160;
      const area = this.add.rectangle(x, 310, 145, 150, 0x25435c).setStrokeStyle(2, 0x6b91aa).setInteractive({ useHandCursor: true });
      this.layer.add(area); this.image(x, 295, card.key, .62);
      this.text(x, 365, card.name, { fontSize: '15px' }).setOrigin(.5);
      area.on('pointerdown', () => {
        if (card.order !== this.antibioticProgress) { this.feedback.setText('Belum tepat. Cari tahap berikutnya.'); return; }
        area.disableInteractive().setStrokeStyle(4, 0x8de8ad);
        this.antibioticProgress++;
        this.feedback.setText(['Jamur tertentu menghasilkan senyawa.', 'Produksi dilakukan di fasilitas terkontrol.', 'Senyawa dipisahkan dan dimurnikan.', 'Obat diperiksa mutu dan keamanannya.', 'Obat digunakan sesuai keputusan tenaga medis.'][card.order]);
        if (this.antibioticProgress === 5) this.button(740, 475, 175, 'LANJUT', () => this.showReport());
      });
    });
  }

  showReport() {
    this.stage = 4;
    this.resetStage('RINGKASAN MEDIS', 'Baca hasil dan selesaikan quest.');
    this.image(200, 270, 'q3-bacteria', .8);
    this.image(200, 390, 'q3-report', .55);
    this.text(320, 145, 'Penisilin mengganggu pembentukan dinding sel bakteri yang peka. Jamur tidak diberikan langsung kepada pasien.', { fontSize: '18px', wordWrap: { width: 500 } });
    this.text(320, 265, 'Laporan cerita: dokter menemukan bakteri meningokokus yang peka terhadap penisilin dan menentukan pengobatan.', { fontSize: '18px', color: '#b6e9cc', wordWrap: { width: 500 } });
    this.text(320, 385, 'Dugaan meningitis adalah keadaan darurat. Tenaga medis memulai penanganan segera, tanpa menunggu permainan ini.', { fontSize: '16px', color: '#ffdf9b', wordWrap: { width: 500 } });
    this.button(700, 475, 230, 'SELESAIKAN QUEST', () => this.finish());
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    const game = this.scene.get('GameScene');
    game.finishQuestStage(this.quest);
    this.close();
  }

  close() {
    const game = this.scene.get('GameScene');
    game.isQuestOpen = false;
    this.scene.stop();
  }
}
