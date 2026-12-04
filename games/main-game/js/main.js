import BootScene from './scenes/BootScene.js';
import IntroCutsceneScene from './scenes/IntroCutsceneScene.js';
import GameScene from './scenes/GameScene.js';
import ArunaScene from './scenes/ArunaScene.js';
import QuestScene from './scenes/QuestScene.js';
import OutroCutsceneScene from './scenes/OutroCutsceneScene.js';
import CutsceneScene from './scenes/CutsceneScene.js';
import BahariScene from './scenes/BahariScene.js';
import CendanaScene from './scenes/CendanaScene.js';
import Quest3Scene from './scenes/Quest3Scene.js';
import ChemistryQuestScene from './scenes/ChemistryQuestScene.js';
import Quest4Scene from './scenes/Quest4Scene.js';
import '../bridge.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 600,
  backgroundColor: '#0b1020',
  pixelArt: true,
  physics: { default: 'arcade', arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, IntroCutsceneScene, ArunaScene, GameScene, QuestScene, OutroCutsceneScene, CutsceneScene, BahariScene, CendanaScene, Quest3Scene, ChemistryQuestScene, Quest4Scene]
};

new Phaser.Game(config);
