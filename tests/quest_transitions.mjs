import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Test only the transition logic without a browser, Firebase, or user data.
globalThis.Phaser = { Scene: class {}, Math: { Distance: { Between: () => 0 } } };
let source = await readFile(new URL('../games/main-game/js/scenes/GameScene.js', import.meta.url), 'utf8');
source = source.replace("import { QUESTS } from '../data/quests.js';", "const QUESTS = [{ id: 'quest-5' }, { id: 'quest-6' }];");
source = source.replace("import { IDLE_FRAMES, SHIP_CREW } from '../data/characters.js';", "const IDLE_FRAMES = { down: 0 }; const SHIP_CREW = [];");
const { default: GameScene } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

let completions = 0;
let objectPosition, glowPosition;
const quest5 = { id: 'quest-5', x: 10, y: 10, nextMarker: 'radio' };
const stageContext = {
  lighthouseStage: 'battery',
  markers: [{ name: 'radio', x: 100, y: 200, width: 32, height: 32 }],
  questObjects: new Map([['quest-5', {
    setPosition: (x, y) => { objectPosition = [x, y]; },
    glow: { setPosition: (x, y) => { glowPosition = [x, y]; } }
  }]]),
  completeQuest: () => { completions++; },
  showMessage: () => {}
};
GameScene.prototype.finishQuestStage.call(stageContext, quest5);
assert.equal(stageContext.lighthouseStage, 'radio');
assert.deepEqual(objectPosition, [116, 216]);
assert.deepEqual(glowPosition, objectPosition);
assert.equal(completions, 0, 'battery alone must not complete quest 5');
GameScene.prototype.finishQuestStage.call(stageContext, quest5);
assert.equal(completions, 1, 'radio completes quest 5');

let sceneData;
let launchedScene;
let resumed = 0;
const quest6 = { id: 'quest-6', x: 0, y: 0 };
const islandContext = Object.assign(Object.create(GameScene.prototype), {
  isQuestOpen: false, dialogue: null, pendingQuest: null, finishedQuests: new Set(), confirmedCount: 1,
  player: { x: 0, y: 0, setVelocity: () => {}, anims: { stop: () => {} }, setFrame: () => {} },
  facing: 'down',
  islandStage: 'bahari',
  cameras: { main: { fadeIn: () => {} } },
  scene: {
    pause: () => {},
    resume: () => { resumed++; },
    launch: (id, data) => { launchedScene = id; sceneData = data; }
  },
  completeQuest: () => { completions++; }
});
islandContext.openQuest(quest6);
assert.equal(launchedScene, 'BahariScene');
sceneData.onCancel();
assert.equal(completions, 1, 'batal di Bahari tidak menyelesaikan Quest 6');
assert.equal(islandContext.isQuestOpen, false);
assert.equal(islandContext.islandStage, 'bahari');

islandContext.openQuest(quest6);
sceneData.onFinished();
sceneData.onFinished();
assert.equal(islandContext.islandStage, 'cendana');
assert.equal(completions, 1, 'musyawarah membuka Cendana dan belum menyelesaikan Quest 6');

islandContext.openQuest(quest6);
assert.equal(launchedScene, 'CendanaScene');
sceneData.onCancel();
assert.equal(islandContext.islandStage, 'cendana');
assert.equal(completions, 1, 'batal di Cendana tidak menyelesaikan Quest 6');

islandContext.openQuest(quest6);
assert.equal(launchedScene, 'CendanaScene');
sceneData.onFinished();
sceneData.onFinished();
assert.equal(completions, 2, 'kembali dari Cendana menyelesaikan Quest 6 satu kali');
assert.equal(resumed, 4);
assert.equal(islandContext.islandStage, 'return');
islandContext.openQuest(quest6);
assert.equal(completions, 3, 'gagal konfirmasi dapat dikirim ulang langsung dari kapal');
assert.equal(resumed, 4, 'kirim ulang tidak membuka scene pulau');
console.log('PASS: tahap Quest 5 serta transisi, pembatalan, dan kirim ulang Quest 6');
