// Quest 4: aliran ideal; titik grid membentuk satu jalur tanpa percabangan.
export const ROUNDS = [
  { start: [0, 2], goal: [6, 2], shape: [' ..... ', '.......', '..#....', '....#..', '  .....'], wrong: null },
  { start: [0, 2], goal: [6, 2], shape: [' ..... ', '..#....', '..#.#..', '...#...', ' ..... '], wrong: null },
  { start: [0, 2], goal: [6, 2], shape: [' .#....', '..#.#..', '..#.#..', '...#...', ' ..... '], wrong: [6, 0] }
];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const tile = (round, [x, y]) => round.shape[y]?.[x] || ' ';
export function nextPath(path, point, round) {
  if (tile(round, point) !== '.') return path;
  const last = path[path.length - 1];
  if (same(last, point)) return path;
  if (path.length > 1 && same(path[path.length - 2], point)) return path.slice(0, -1);
  if (same(last, round.goal) || (round.wrong && same(last, round.wrong))) return path;
  if (Math.abs(last[0] - point[0]) + Math.abs(last[1] - point[1]) !== 1 || path.some(p => same(p, point))) return path;
  return [...path, point];
}

export default class Quest4Scene extends Phaser.Scene {
  constructor() { super('Quest4Scene'); }
  init(data) { this.quest = data.quest; this.finished = false; this.stage = 'intro'; this.round = 0; this.answer = ''; this.dragging = false; }
  create() {
    this.add.image(480, 300, 'q4-background_engine');
    this.layer = this.add.container(0, 0);
    this.add.text(738, 112, 'TUTUP [ESC]', { fontSize: '15px', color: '#ffffff', backgroundColor: '#172539', padding: { x: 7, y: 5 } })
      .setInteractive({ useHandCursor: true }).on('pointerdown', () => this.close());
    this.escape = () => this.close();
    this.key = (event) => {
      if (this.stage !== 'calculation') return;
      if (/^[0-9]$/.test(event.key) && this.answer.length < 6) this.answer += event.key;
      else if (event.key === 'Backspace') this.answer = this.answer.slice(0, -1);
      else if (event.key === 'Enter') { this.checkAnswer(); return; }
      else return;
      this.answerText.setText(this.answer || '—');
    };
    this.move = (pointer) => { if (this.dragging && pointer.isDown && this.stage === 'board') this.selectAt(pointer.x, pointer.y); };
    this.up = () => { this.dragging = false; };
    this.input.keyboard.on('keydown-ESC', this.escape);
    this.input.keyboard.on('keydown', this.key);
    this.input.on('pointermove', this.move);
    this.input.on('pointerup', this.up);
    this.input.on('pointerupoutside', this.up);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-ESC', this.escape);
      this.input.keyboard.off('keydown', this.key);
      this.input.off('pointermove', this.move);
      this.input.off('pointerup', this.up);
      this.input.off('pointerupoutside', this.up);
    });
    this.showIntro();
  }
  clear(stage) { this.stage = stage; this.dragging = false; this.layer.removeAll(true); }
  text(x, y, value, options = {}) {
    const obj = this.add.text(x, y, value, { fontFamily: 'Segoe UI', fontSize: '18px', color: '#f4f7ff', wordWrap: { width: 500 }, ...options });
    this.layer.add(obj); return obj;
  }
  image(x, y, key) { const obj = this.add.image(x, y, `q4-${key}`); this.layer.add(obj); return obj; }
  button(x, y, label, action, width = 190) {
    const img = this.image(x, y, 'button_normal').setDisplaySize(width, 48).setInteractive({ useHandCursor: true });
    const text = this.text(x, y, label, { fontSize: '16px', align: 'center', wordWrap: { width: width - 14 } }).setOrigin(.5);
    img.on('pointerover', () => img.setTexture('q4-button_hover'));
    img.on('pointerout', () => img.setTexture('q4-button_normal'));
    img.on('pointerdown', action);
    return text;
  }
  header(title, info = 'Q = 6 L/s') {
    this.text(225, 54, title, { fontSize: '20px', fontStyle: 'bold', wordWrap: { width: 320 } });
    this.text(590, 54, info, { fontSize: '16px', wordWrap: { width: 150 } });
  }
  showIntro() {
    this.clear('intro'); this.header('PERBAIKI PIPA', 'QUEST 4');
    this.image(310, 220, 'dimas_worried');
    this.text(375, 180, 'Dimas: Saluran air bocor! Bagian rusak sudah ditutup. Kita perlu membuat jalur pengganti menuju pembuangan.', { wordWrap: { width: 340 } });
    this.text(260, 320, 'Hitung debit, pilih pipa, lalu sambungkan tiga jalur.', { wordWrap: { width: 440 } });
    this.button(480, 416, 'MULAI', () => this.showCalculation());
  }
  showCalculation() {
    this.clear('calculation'); this.header('HITUNG DEBIT', 'Q = V / t');
    this.image(480, 300, 'panel_calculation');
    this.text(260, 166, 'Pompa mengalirkan 120 liter air dalam 20 detik. Berapa debitnya?', { wordWrap: { width: 440 } });
    this.text(260, 250, 'Jawaban (L/s):');
    this.answerText = this.text(435, 247, this.answer || '—', { fontSize: '24px', color: '#ffdc8e' });
    this.text(260, 300, 'Ketik angka, lalu tekan Enter atau PERIKSA.', { fontSize: '15px' });
    this.feedback = this.text(260, 335, '', { fontSize: '16px', color: '#ffcf7a', wordWrap: { width: 440 } });
    this.button(480, 413, 'PERIKSA', () => this.checkAnswer());
  }
  checkAnswer() {
    if (this.stage !== 'calculation') return;
    if (!this.answer) { this.feedback.setText('Isi jawaban terlebih dahulu.'); return; }
    if (Number(this.answer) !== 6) { this.feedback.setText('Belum tepat. Petunjuk: debit = volume ÷ waktu.'); return; }
    this.showChoice();
  }
  showChoice() {
    this.clear('choice'); this.header('PILIH PIPA', '6 L/s');
    this.text(245, 154, 'Debit = 120 ÷ 20 = 6 L/s = 0,006 m³/s.\nBatas kecepatan pada skenario ini: 3 m/s.\nPilih pipa yang memenuhi batas (v = Q / A).', { fontSize: '17px', wordWrap: { width: 470 } });
    this.button(480, 292, 'A = 0,001 m²', () => this.choice(false), 210);
    this.button(480, 361, 'A = 0,003 m²', () => this.choice(true), 210);
    this.feedback = this.text(245, 404, '', { fontSize: '16px', color: '#ffcf7a', wordWrap: { width: 470 } });
  }
  choice(correct) {
    if (!correct) { this.feedback.setText('0,006 ÷ 0,001 = 6 m/s, melebihi batas 3 m/s. Coba lagi.'); return; }
    this.clear('explanation'); this.header('PIPA TERPILIH');
    this.image(300, 240, 'dimas_happy');
    this.text(370, 185, 'Benar! 0,006 ÷ 0,003 = 2 m/s. Kecepatan memenuhi batas 3 m/s.', { wordWrap: { width: 320 } });
    this.text(255, 314, 'Pada model ini debit pompa tetap, tanpa kebocoran atau kehilangan akibat gesekan.', { fontSize: '16px', wordWrap: { width: 450 } });
    this.button(480, 420, 'SUSUN JALUR', () => this.startRound());
  }
  startRound() {
    this.clear('board');
    this.roundData = ROUNDS[this.round];
    this.path = [this.roundData.start];
    this.header(`RONDE ${this.round + 1} / 3`, '6 L/s · 2 m/s');
    this.boardLayer = this.add.container(0, 0); this.layer.add(this.boardLayer);
    this.flowLayer = this.add.container(0, 0); this.layer.add(this.flowLayer);
    this.status = this.text(245, 466, 'Tarik dari pompa atau klik titik bersebelahan.', { fontSize: '15px', wordWrap: { width: 475 } });
    this.button(355, 545, 'RESET', () => { if (this.stage !== 'board') return; this.path = [this.roundData.start]; this.drawBoard(); this.status.setText('Jalur direset.'); }, 165);
    this.button(565, 545, 'UJI ALIRAN', () => this.testPath(), 165);
    this.drawBoard();
  }
  drawBoard() {
    this.boardLayer.removeAll(true);
    const pos = ([x, y]) => [288 + x * 64, 174 + y * 64];
    const add = (point, key, rotation = 0) => {
      const [x, y] = pos(point); const sprite = this.add.image(x, y, `q4-${key}`).setAngle(rotation);
      this.boardLayer.add(sprite); return sprite;
    };
    const border = this.add.graphics();
    this.boardLayer.add(border);
    border.lineStyle(3, 0x6f93a1, 1);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
      const p = [x, y];
      const cell = tile(this.roundData, p);
      if (cell === ' ') continue;
      const [sx, sy] = pos(p);
      if (tile(this.roundData, [x, y - 1]) === ' ') border.lineBetween(sx - 32, sy - 32, sx + 32, sy - 32);
      if (tile(this.roundData, [x, y + 1]) === ' ') border.lineBetween(sx - 32, sy + 32, sx + 32, sy + 32);
      if (tile(this.roundData, [x - 1, y]) === ' ') border.lineBetween(sx - 32, sy - 32, sx - 32, sy + 32);
      if (tile(this.roundData, [x + 1, y]) === ' ') border.lineBetween(sx + 32, sy - 32, sx + 32, sy + 32);
      add(p, cell === '#' ? 'dot_blocked' : 'dot_idle');
    }
    for (let i = 1; i < this.path.length - 1; i++) {
      const p = this.path[i], prev = this.path[i - 1], next = this.path[i + 1];
      const dirs = [[prev[0]-p[0], prev[1]-p[1]], [next[0]-p[0], next[1]-p[1]]];
      const straight = dirs[0][0] === -dirs[1][0] && dirs[0][1] === -dirs[1][1];
      let angle = 0;
      if (straight) angle = dirs[0][0] === 0 ? 90 : 0;
      else {
        const signature = dirs.map(d => d.join(',')).sort().join('|');
        angle = { '-1,0|0,1': 0, '-1,0|0,-1': 90, '0,-1|1,0': 180, '0,1|1,0': 270 }[signature];
      }
      add(p, straight ? 'pipe_straight' : 'pipe_elbow', angle);
    }
    add(this.roundData.start, 'pipe_start'); add(this.roundData.goal, 'pipe_exit');
    if (this.roundData.wrong) add(this.roundData.wrong, 'pipe_wrong_exit');
    const last = this.path[this.path.length - 1];
    if (!same(last, this.roundData.start) && !same(last, this.roundData.goal) && !(this.roundData.wrong && same(last, this.roundData.wrong))) add(last, 'dot_selected');
    // Hit areas stay above the art so clicking and dragging use the same rules.
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
      if (tile(this.roundData, [x, y]) === ' ') continue;
      const [sx, sy] = pos([x, y]);
      const hit = this.add.zone(sx, sy, 62, 62).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => { this.dragging = true; this.selectPoint([x, y]); });
      this.boardLayer.add(hit);
    }
  }
  selectAt(x, y) {
    const col = Math.round((x - 288) / 64), row = Math.round((y - 174) / 64);
    if (Math.abs(x - (288 + col * 64)) <= 31 && Math.abs(y - (174 + row * 64)) <= 31) this.selectPoint([col, row]);
  }
  selectPoint(point) {
    if (this.stage !== 'board') return;
    const next = nextPath(this.path, point, this.roundData);
    if (next === this.path) return;
    this.path = next; this.drawBoard();
    this.status.setText('Tekan UJI ALIRAN saat jalur mencapai pembuangan.');
  }
  testPath() {
    if (this.stage !== 'board') return;
    const last = this.path[this.path.length - 1];
    if (!same(last, this.roundData.goal)) {
      this.status.setText(this.roundData.wrong && same(last, this.roundData.wrong) ? 'Saluran ini rusak! Mundur atau reset jalur.' : 'Jalur belum mencapai pembuangan.'); return;
    }
    this.stage = 'flow'; this.dragging = false;
    this.status.setText('Menguji aliran...');
    this.path.forEach((point, index) => this.time.delayedCall(index * 140, () => {
      if (this.stage !== 'flow') return;
      const drop = this.add.circle(288 + point[0] * 64, 174 + point[1] * 64, 9, 0x59ddec, .95);
      this.flowLayer.add(drop);
    }));
    this.time.delayedCall(this.path.length * 140 + 250, () => this.roundSuccess());
  }
  roundSuccess() {
    if (this.stage !== 'flow') return;
    this.clear('success'); this.header(`RONDE ${this.round + 1} BERHASIL`);
    this.image(305, 235, 'dimas_happy');
    this.text(370, 195, 'Air berhasil mencapai pembuangan. Sambungan aman pada model permainan ini.', { wordWrap: { width: 320 } });
    this.button(480, 410, this.round < ROUNDS.length - 1 ? 'RONDE BERIKUTNYA' : 'SELESAI', () => {
      if (this.round < ROUNDS.length - 1) { this.round++; this.startRound(); }
      else this.complete();
    }, 210);
  }
  complete() {
    if (this.finished) return;
    this.finished = true;
    this.scene.get('GameScene').finishQuestStage(this.quest);
    this.close();
  }
  close() { this.scene.get('GameScene').isQuestOpen = false; this.scene.stop(); }
}
