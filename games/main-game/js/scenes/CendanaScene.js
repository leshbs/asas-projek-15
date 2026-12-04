import IslandScene from './IslandScene.js';

const FREYA_QUESTIONS = [
  {
    prompt: '„Die Karte liegt auf dem Tisch.“ Di mana petanya?',
    answers: ['Di dalam laci.', 'Di atas meja.'],
    correct: 1,
    hint: '„liegt“ menyatakan posisi benda. „auf dem Tisch“ berarti “di atas meja”.'
  },
  {
    prompt: '„Ich lege den Kompass auf den Tisch.“ Ke mana Freya meletakkan kompas?',
    answers: ['Ke atas meja.', 'Ke dalam tas.'],
    correct: 0,
    hint: '„lege“ menyatakan tindakan meletakkan. „auf den Tisch“ menunjukkan tujuan, yaitu ke atas meja.'
  }
];

const PLACES = {
  wayfinding_sign: ['Papan arah', 'Pos Freya berada di Kartenhaus, di seberang jembatan pertama. Dua jembatan berikutnya menuju distrik Arena Aliansa.'],
  arena_entry: ['Arena Aliansa', 'Panel merah berbentuk wajik mengelilingi stadion. Dari plaza ini terlihat tangga menuju pintu masuk.'],
  club_crest: ['FC Bayara Cendana', 'Layar dan gelombang pada perisai klub mewakili pelabuhan Cendana.'],
  parked_sport_coupe: ['Parkir arena', 'Mobil sport perak dengan atap hitam dan gril ganda terparkir di sini.']
};

export default class CendanaScene extends IslandScene {
  constructor() { super('CendanaScene'); }

  create() {
    this.answerIndex = 0;
    this.hasNavigationKit = false;
    this.createIsland({
      mapName: 'cendana', title: 'QUEST 6 · PETA DAN KOMPAS DI CENDANA',
      npcs: [{ id: 'mira', name: 'Frau Freya', marker: 'freya_dialog' }]
    });
    this.bindZone('navigation_table', () => this.collectNavigationKit());
    this.bindZone('return_ship', () => this.returnToShip());
    for (const [marker, [title, description]] of Object.entries(PLACES)) {
      this.bindZone(marker, () => this.showDialogue(title, description));
    }
    this.guide = this.add.triangle(0, 0, 0, 0, 16, 0, 8, 10, 0xffdd89)
      .setStrokeStyle(2, 0x573e47).setDepth(1001);
    this.updateObjective();
  }

  interactNearby() {
    if (this.dialogue) { this.advanceDialogue(); return; }
    if (this.inZone('return_ship')) { this.returnToShip(); return; }
    if (this.inZone('navigation_table') && this.answerIndex === FREYA_QUESTIONS.length) {
      this.collectNavigationKit();
      return;
    }
    if (this.nearestNpc()) { this.talk(); return; }
    if (this.inZone('navigation_table')) { this.collectNavigationKit(); return; }
    for (const [marker, [title, description]] of Object.entries(PLACES)) {
      if (this.inZone(marker)) { this.showDialogue(title, description); return; }
    }
  }

  talk() {
    if (this.dialogue || !this.nearestNpc()) return;
    const question = FREYA_QUESTIONS[this.answerIndex];
    if (!question) {
      this.showDialogue('Frau Freya', this.hasNavigationKit
        ? 'Gute Reise! Selamat berlayar, Kapten.'
        : 'Richtig! Benar. Silakan ambil peta dan kompas di meja, lalu serahkan kepada Rizki.');
      return;
    }
    this.showDialogue('Frau Freya', question.prompt, question.answers.map((label, index) => ({
      label,
      select: () => {
        if (index !== question.correct) {
          this.showDialogue('Frau Freya', `${question.hint} Tutup dialog lalu coba lagi.`);
          return;
        }
        this.answerIndex++;
        this.talk();
      }
    })));
  }

  collectNavigationKit() {
    if (this.answerIndex < FREYA_QUESTIONS.length) {
      this.showDialogue('Kapten Nara', 'Aku perlu memahami petunjuk Frau Freya sebelum mengambil peta dan kompas.');
    } else if (!this.hasNavigationKit) {
      this.hasNavigationKit = true;
      this.showDialogue('Kapten Nara', 'Peta dan kompas sudah diambil. Kembali ke gangway Lazarus di dermaga barat daya.');
    }
  }

  returnToShip() {
    if (!this.hasNavigationKit) {
      this.showDialogue('Kapten Nara', 'Temui Frau Freya di Kartenhaus dan ambil peta serta kompas sebelum naik kapal.');
      return;
    }
    this.leave(this.onFinished);
  }

  updateObjective() {
    let marker = 'freya_dialog';
    let hint = `Ke pos Frau Freya di timur laut. Petunjuk dipahami ${this.answerIndex}/${FREYA_QUESTIONS.length}.`;
    if (this.hasNavigationKit) {
      marker = 'return_ship';
      hint = 'Peta dan kompas siap. Kembali ke gangway Lazarus di dermaga barat daya.';
    } else if (this.answerIndex === FREYA_QUESTIONS.length) {
      marker = 'navigation_table';
      hint = 'Dekati meja di depan Kartenhaus, lalu tekan E atau klik untuk mengambil peta dan kompas.';
    }
    const zone = this.object(marker);
    this.guide.setPosition(zone.x + zone.width / 2, zone.y - 23);
    this.objective.setText(hint);
  }
}
