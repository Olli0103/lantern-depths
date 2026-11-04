import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Engine } from '../src/engine.js';
import { O, F, G, P, symbolName } from '../src/symbols.js';
import { rooms } from '../src/rooms.js';
import { roomById, sceneOf } from '../src/room-index.js';

const VM = createRequire(import.meta.url)('ifvms/src/zvm.js');
const builds = ['public/story.z3', 'public/story-source.z3'].map(f => new Engine(VM, readFileSync(f)));

test('story symbols are unique, round-trip, and unknown names fail loudly', () => {
  for (let id = 1; id <= 250; id++) assert.equal(O[symbolName(id)], id);
  assert.equal(O.WEST_OF_HOUSE, 64);
  assert.equal(F.OPENBIT, 11);
  assert.equal(G.WATER_LEVEL, 94);
  assert.equal(P.STRENGTH, 7);
  for (const table of [O, F, G, P]) assert.throws(() => table.NO_SUCH_SYMBOL, /Unknown .* symbol: NO_SUCH_SYMBOL/);
});

test('every room record names a real room on both builds and every object it mentions', () => {
  for (const engine of builds) {
    const real = new Set();
    for (let id = 1; id <= 250; id++) if (engine.parent(id) === O.ROOMS) real.add(id);
    assert.deepEqual(new Set(roomById.keys()), real);
  }
  for (const [key, room] of Object.entries(rooms)) {
    // Throws for any unknown object name in objects, hotspots or mounts.
    const scene = sceneOf(room);
    for (const name of Object.keys(room.mounts ?? {})) assert.ok(Number.isInteger(O[name]), `${key} mount ${name}`);
    assert.ok(existsSync(`public/art/${scene.art}.png`), `${key} painting ${scene.art}`);
    assert.ok(room.caption.trim(), `${key} caption`);
    assert.ok(['surface', 'house', 'underground'].includes(room.setting), `${key} setting`);
    assert.ok(room.region === undefined || ['dam', 'temple', 'river', 'mine', 'endgame'].includes(room.region), `${key} region`);
    assert.ok(room.ambience || room.region === 'dam', `${key} ambience`);
    assert.equal(room.floor?.length, 6, `${key} has six floor points`);
    if (room.cell !== undefined) assert.ok([0, 1, 2, 3].includes(room.cell), `${key} atlas cell`);
    for (const h of scene.hotspots) {
      assert.ok(h.x >= 0 && h.x <= 100 && h.y >= 0 && h.y <= 100, `${key} marker inside the painting`);
    }
  }
});

test('forest and maze records stay identical so the pictures leak no landmarks', () => {
  const shape = key => { const { art, cell, caption, floor } = rooms[key]; return { art, cell, caption, floor }; };
  for (const group of [['FOREST_1', 'FOREST_2', 'FOREST_3'], ['MAZE_1', 'MAZE_2', 'MAZE_3', 'MAZE_15']]) {
    for (const key of group) assert.deepEqual(shape(key), shape(group[0]), key);
  }
});
