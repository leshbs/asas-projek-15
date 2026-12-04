import { preloadCharacters, createCharacterAnimations } from '../data/characters.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  preload() {
    const path = 'assets/maps/';
    this.load.tilemapTiledJSON('aruna-map', `${path}aruna_map.json`);
    this.load.image('aruna-tileset', `${path}aruna_tileset.png`);
    this.load.image('aruna-preview', `${path}aruna_preview.png`);
    this.load.tilemapTiledJSON('ship-map', `${path}ship_map.json`);
    this.load.image('ship-tileset', `${path}ship_tileset.png`);
    this.load.image('ship-hull', `${path}hull.png`);
    this.load.image('ship-lighting', `${path}lighting.png`);
    this.load.tilemapTiledJSON('bahari-map', `${path}bahari_map.json`);
    this.load.image('bahari-tileset', `${path}bahari_tileset.png`);
    this.load.image('bahari-lighting', `${path}bahari_lighting.png`);
    this.load.tilemapTiledJSON('cendana-map', `${path}cendana_map.json`);
    this.load.image('cendana-tileset', `${path}cendana_tileset.png`);
    const q3 = 'assets/quest3/';
    for (const [key, file] of Object.entries({
      'q3-panel': 'E_ui/panel_quest.png', 'q3-impulse': 'B_saraf/impuls_blok.png',
      'q3-eye': 'B_saraf/ilus_mata.png', 'q3-sensory': 'B_saraf/ilus_saraf_sensorik.png',
      'q3-brain': 'B_saraf/ilus_otak.png', 'q3-motor': 'B_saraf/ilus_saraf_motorik.png',
      'q3-muscle': 'B_saraf/ilus_otot_kelopak.png',
      'q3-hypothalamus': 'C_hormon/ikon_hipotalamus.png', 'q3-pituitary': 'C_hormon/ikon_hipofisis.png',
      'q3-adrenal': 'C_hormon/ikon_adrenal.png', 'q3-cortisol': 'C_hormon/kartu_kortisol.png',
      'q3-fungus': 'D_antibiotik/1_penicillium_lab.png', 'q3-production': 'D_antibiotik/2_fasilitas_produksi.png',
      'q3-purification': 'D_antibiotik/3_pemurnian.png', 'q3-quality': 'D_antibiotik/4_pemeriksaan_mutu.png',
      'q3-medicine': 'D_antibiotik/5_obat_kemasan.png', 'q3-bacteria': 'D_antibiotik/6_bakteri_dinding_sel.png',
      'q3-report': 'D_antibiotik/7_kartu_laporan_medis.png', 'q3-background': 'F_cutscene/bg_ruang_kesehatan.png'
    })) this.load.image(key, q3 + file);
    preloadCharacters(this);
  }

  createTexture(key, width, height, draw) {
    const graphic = this.add.graphics();
    draw(graphic);
    graphic.generateTexture(key, width, height);
    graphic.destroy();
  }

  create() {
    createCharacterAnimations(this);
    this.createTexture('player', 32, 42, (g) => {
      g.fillStyle(0x74d7ff); g.fillRoundedRect(3, 8, 26, 27, 10);
      g.fillStyle(0x183b61); g.fillRoundedRect(8, 12, 16, 10, 4);
      g.fillStyle(0xdaf8ff); g.fillRoundedRect(10, 13, 12, 5, 2);
      g.fillStyle(0x426d9b); g.fillRect(5, 32, 8, 8); g.fillRect(19, 32, 8, 8);
    });
    this.createTexture('machine', 86, 70, (g) => {
      g.fillStyle(0x263550); g.fillRoundedRect(0, 10, 86, 60, 8);
      g.fillStyle(0x40567b); g.fillRoundedRect(6, 15, 74, 45, 5);
      g.fillStyle(0x152034); g.fillRect(16, 24, 54, 24);
      g.fillStyle(0x82a3ca); g.fillCircle(68, 53, 5);
    });
    this.createTexture('terminal', 58, 68, (g) => {
      g.fillStyle(0x2b3d5d); g.fillRoundedRect(0, 4, 58, 60, 6);
      g.fillStyle(0x17253b); g.fillRect(8, 12, 42, 27);
      g.fillStyle(0x64d5d7); g.fillRect(12, 16, 34, 15);
      g.fillStyle(0x768aa5); g.fillRect(16, 46, 26, 10);
    });
    this.createTexture('crate', 54, 54, (g) => {
      g.fillStyle(0x805c3d); g.fillRect(0, 0, 54, 54);
      g.lineStyle(4, 0xb98a57); g.strokeRect(4, 4, 46, 46);
      g.lineBetween(5, 5, 49, 49); g.lineBetween(49, 5, 5, 49);
    });
    document.getElementById('loading').textContent = 'Klik objek yang bersinar ketika karakter berada di dekatnya.';
    this.scene.start('IntroCutsceneScene');
  }
}
