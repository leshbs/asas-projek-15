import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

globalThis.Phaser = { Scene: class {} };
const source = await readFile(new URL('../games/main-game/js/scenes/Quest3Scene.js', import.meta.url), 'utf8');
const { default: Quest3Scene } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const prototype = Quest3Scene.prototype;
let x = 0;
let y = 0;
let nextButtons = 0;
const ctx = {
  stage: 1, blocked: false, finished: false, impulseIndex: 0,
  path: [[0, 1], [1, 1], [1, 0], [2, 0]],
  pathPixels: [[0, 10], [10, 10], [10, 0], [20, 0]],
  points: Array.from({ length: 5 }, () => ({ explain: 'checkpoint' })),
  impulse: { setPosition: (a, b) => { x = a; y = b; } },
  info: { setText: () => {} }, button: () => { nextButtons++; }, showHormones: () => {}
};
const key = (name) => prototype.moveImpulse.call(ctx, { key: name, repeat: false, preventDefault() {} });
key('w'); assert.deepEqual([x, y], [0, 0], 'cannot leave path');
key('d'); assert.deepEqual([x, y], [10, 10]);
key('w'); assert.deepEqual([x, y], [10, 0]);
key('d'); assert.equal(ctx.blocked, true); assert.equal(nextButtons, 1);
key('a'); assert.equal(nextButtons, 1, 'completion offered once');

let completions = 0;
let stops = 0;
const game = { isQuestOpen: true, finishQuestStage: () => { completions++; } };
const finishContext = { finished: false, quest: { id: 'quest-3' }, scene: { get: () => game, stop: () => { stops++; } } };
finishContext.close = () => prototype.close.call(finishContext);
prototype.finish.call(finishContext);
prototype.finish.call(finishContext);
assert.equal(completions, 1); assert.equal(stops, 1); assert.equal(game.isQuestOpen, false);

const boot = await readFile(new URL('../games/main-game/js/scenes/BootScene.js', import.meta.url), 'utf8');
for (const match of boot.matchAll(/'q3-[^']+': '([^']+)'/g)) {
  await access(new URL(`../games/main-game/assets/quest3/${match[1]}`, import.meta.url));
}
console.log('PASS: impulse movement, completion guard and quest 3 asset paths');
