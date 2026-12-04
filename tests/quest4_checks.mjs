import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

globalThis.Phaser = { Scene: class {} };
const source = await readFile(new URL('../games/main-game/js/scenes/Quest4Scene.js', import.meta.url), 'utf8');
const { ROUNDS, nextPath, default: Quest4Scene } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
for (const round of ROUNDS) {
  const queue = [[round.start]];
  let found = null;
  while (queue.length) {
    const path = queue.shift(), [x, y] = path.at(-1);
    if (x === round.goal[0] && y === round.goal[1]) { found = path; break; }
    for (const point of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
      const next = nextPath(path, point, round);
      if (next !== path && next.length > path.length && !(round.wrong && point[0] === round.wrong[0] && point[1] === round.wrong[1])) queue.push(next);
    }
  }
  assert.ok(found, 'setiap ronde harus dapat diselesaikan');
  assert.equal(nextPath([round.start], [9, 9], round).length, 1);
  assert.deepEqual(nextPath(found, found.at(-2), round), found.slice(0, -1));
}
let completed = 0, stopped = 0;
const context = { finished: false, quest: { id: 'quest-4' }, scene: { get: () => ({ finishQuestStage: () => completed++, isQuestOpen: true }), stop: () => stopped++ } };
context.close = () => Quest4Scene.prototype.close.call(context);
Quest4Scene.prototype.complete.call(context);
Quest4Scene.prototype.complete.call(context);
assert.equal(completed, 1);
assert.equal(stopped, 1);
console.log('PASS: tiga ronde dapat diselesaikan, jalur valid, dan penyelesaian hanya sekali');
