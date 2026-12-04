import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

globalThis.Phaser = { Scene: class {} };
let source = await readFile(new URL('../games/main-game/js/scenes/CutsceneScene.js', import.meta.url), 'utf8');
source = source.replace("import { CUTSCENES } from '../data/cutscenes.js';", 'const CUTSCENES = {};');
const { default: CutsceneScene } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const scene = new CutsceneScene();
let shown = '', hint = '', timerCallback, removed = 0, lineChanges = 0, stopped = 0, cancelled = 0;
scene.dialogText = { setText: (text) => { shown = text; } };
scene.continueText = { setText: (text) => { hint = text; } };
scene.time = { addEvent: ({ callback }) => { timerCallback = callback; return { remove: () => { removed++; } }; } };
scene.scene = { stop: () => { stopped++; } };
scene.story = { lines: [{}, {}] };
scene.lineIndex = 0;
scene.finished = false;
scene.showLine = () => { lineChanges++; };
scene.startTyping('A😀B');
timerCallback(); assert.equal(shown, 'A');
timerCallback(); assert.equal(shown, 'A😀');
scene.advance(); assert.equal(shown, 'A😀B'); assert.equal(lineChanges, 0);
assert.match(hint, /LANJUT/); assert.equal(removed, 1);
scene.advance(); assert.equal(lineChanges, 1);
scene.startTyping('baru');
scene.onCancel = () => { cancelled++; };
scene.handleEscape(); assert.equal(cancelled, 1); assert.equal(stopped, 1); assert.equal(removed, 2);
scene.handleEscape(); assert.equal(cancelled, 1);
console.log('PASS: typing, Unicode, reveal, advance and cancellation');
