import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const window = {};
runInNewContext(readFileSync(new URL('./mines.js',import.meta.url),'utf8'),{window});
const {createRound,makeClock} = window.deskApps.mines;
const field = (count = 10) => {
  let seed = 1832;
  return createRound(count,() => (seed = seed * 16807 % 2147483647) / 2147483647);
};
const nearby = (game,i) => game.cells.flatMap((_,j) =>
  i !== j && Math.abs(i % 9 - j % 9) <= 1 &&
    Math.abs(Math.floor(i/9) - Math.floor(j/9)) <= 1 ? [j] : []);

test('both boards protect the entire opening patch, with accurate clues at edges and corners',() => {
  for (const count of [10,18]) {
    for (let first = 0; first < 81; first++) {
      const game = field(count);
      assert.equal(game.cells.some(c => c.mine),false);
      game.reveal(first);
      assert.equal(game.cells.filter(c => c.mine).length,count);
      assert.equal(game.cells[first].near,0);
      for (const i of [first,...nearby(game,first)]) assert.equal(game.cells[i].open,true);
      game.cells.forEach((c,i) => {
        assert.equal(c.near,nearby(game,i).filter(j => game.cells[j].mine).length);
        assert.ok(!c.mine || !c.open);
      });
      assert.equal(game.remaining,game.cells.filter(c => !c.mine && !c.open).length);
    }
  }
});

test('flags can be moved and protect even an empty tile during flood fill',() => {
  const game = field();
  for (let i = 1; i <= game.count; i++) game.toggleFlag(i);
  assert.match(game.toggleFlag(11),/All flags/);
  assert.equal(game.flags,game.count);
  assert.match(game.reveal(1),/Remove/);
  assert.equal(game.phase,'ready');
  game.reveal(0);
  assert.equal(game.cells[1].mine,false);
  assert.equal(game.cells[1].open,false);
  game.toggleFlag(1);
  game.reveal(1);
  game.toggleFlag(1);
  assert.equal(game.cells[1].open,true);
  assert.equal(game.flags,game.count-1);
});

test('digging a clue checks the flag count and clears adjacent safe tiles, but wrong flags can lose',() => {
  for (const misplace of [false,true]) {
    const game = field(18);
    game.reveal(40);
    const i = game.cells.findIndex((c,i) => c.open && c.near &&
      nearby(game,i).some(j => !game.cells[j].mine && !game.cells[j].open));
    assert.ok(i >= 0);
    assert.match(game.reveal(i),/nearby flags/);
    const neighbours = nearby(game,i);
    const flags = neighbours.filter(j => game.cells[j].mine);
    if (misplace) flags[0] = neighbours.find(j => !game.cells[j].open && !game.cells[j].mine);
    flags.forEach(game.toggleFlag);
    game.reveal(i);
    if (misplace) {
      assert.equal(game.phase,'lost');
      assert.ok(game.cells.some(c => c.mine && c.open));
      const before = JSON.stringify(game);
      game.toggleFlag(flags[0]);
      game.reveal(0);
      assert.equal(JSON.stringify(game),before);
    } else {
      assert.notEqual(game.phase,'lost');
      assert.ok(neighbours.every(j => game.cells[j].open || game.cells[j].mine));
    }
  }
});

test('opening the last safe tile marks every mine and freezes the field',() => {
  const game = field();
  game.reveal(40);
  game.cells.forEach((c,i) => { if (!c.open && !c.mine) game.reveal(i); });
  assert.equal(game.phase,'won');
  assert.equal(game.remaining,0);
  assert.equal(game.flags,game.count);
  const mine = game.cells.findIndex(c => c.mine);
  game.toggleFlag(mine);
  game.reveal(mine);
  assert.equal(game.phase,'won');
  assert.ok(game.cells.every(c => c.mine === c.flag && c.mine !== c.open));
});

test('the timer ignores paused time, retaining fractional seconds between sessions',() => {
  let now = 0;
  const clock = makeClock(() => now);
  clock.running(true);
  now = 600;
  clock.running(true);
  clock.running(false);
  now += 10000;
  clock.running(false);
  assert.equal(clock.seconds(),0);
  clock.running(true);
  now += 450;
  assert.equal(clock.seconds(),1);
  clock.running(false);
  now += 2200;
  assert.equal(clock.seconds(),1);
});
