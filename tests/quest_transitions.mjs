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
let resumed = 0;
const quest6 = { id: 'quest-6', x: 0, y: 0 };
const islandContext = {
  isQuestOpen: false, dialogue: null, pendingQuest: null, finishedQuests: new Set(), confirmedCount: 1,
  player: { x: 0, y: 0, setVelocity: () => {}, anims: { stop: () => {} }, setFrame: () => {} },
  facing: 'down',
  scene: { pause: () => {}, resume: () => { resumed++; }, launch: (_id, data) => { sceneData = data; } },
  completeQuest: () => { completions++; }
};
GameScene.prototype.openQuest.call(islandContext, quest6);
assert.equal(sceneData.storyId, undefined);
sceneData.onCancel();
assert.equal(completions, 1, 'cancelling island dialogue must not complete quest 6');
assert.equal(islandContext.isQuestOpen, false);
GameScene.prototype.openQuest.call(islandContext, quest6);
sceneData.onFinished();
assert.equal(completions, 2, 'meninggalkan Bahari setelah musyawarah menyelesaikan quest 6');
assert.equal(resumed, 2);
console.log('PASS: tahap quest 5 dan transisi Bahari quest 6');
