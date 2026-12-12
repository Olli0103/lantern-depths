import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { Engine } from '../src/engine.js';
import { sceneObjects, scenes } from '../src/scenes.js';
import { world, modeled } from '../src/depth/world.js';
import { camera } from '../src/depth/model.js';
const VM = createRequire(import.meta.url)('ifvms/src/zvm.js');
const make = () => new Engine(VM, readFileSync('public/story-source.z3'));
test('3D presentation never mutates story state or discloses a hidden item in the opening', () => {
  const e = make();
  const here = () => world(e, sceneObjects(e));
  const before = e.state();
  assert(!here().points[76]);
  assert.deepEqual(before, e.state());
  e.command('open mailbox');
  assert(here().points[76]);
  e.command('take leaflet');
  assert(!here().points[76]);
  for (const cmd of ['north', 'east', 'open window', 'west', 'west']) e.command(cmd);
  assert(!here().points[240]);
  e.command('move rug');
  assert(here().points[240]);
});
test('every room has a 3D builder and real reachable snapshots produce finite camera and ray data', async () => {
  const route = JSON.parse(readFileSync('tests/fixtures/winning-route.json'));
  const e = make(),
    reached = new Set(),
    pending = [],
    seen = new Set();
  const {
    instance: { exports: m },
  } = await WebAssembly.instantiate(readFileSync('public/lantern.wasm'));
  const params = new Float32Array(m.memory.buffer, m.settings(), 128);
  assert.equal(Object.keys(scenes).filter((id) => modeled(Number(id))).length, 110);
  e.vm.xorshift_seed = route.seed;
  function remember() {
    const { room } = e.state();
    if (!e.vm.quit && !seen.has(room)) {
      seen.add(room);
      pending.push(e.snapshot());
    }
  }
  for (const cmd of route.commands) {
    e.command(cmd);
    remember();
  }
  while (pending.length) {
    const snapshot = pending.shift();
    e.restore(snapshot);
    const { room } = e.state();
    reached.add(room);
    const s = world(e, sceneObjects(e));
    assert.ok(s.geo.length > 0 && s.geo.length % 13 === 0 && s.geo.length <= 210000 * 13);
    assert.ok(s.params.length <= 96 && s.params.every(Number.isFinite));
    const cam = camera(s.view, 1.6);
    assert(cam.data.every(Number.isFinite));
    for (const p of Object.values(s.points)) assert(cam.project(p).every(Number.isFinite));
    params.set(s.params);
    params.set(cam.data, 96);
    new Float32Array(m.memory.buffer, m.geometry(), s.geo.length).set(s.geo);
    m.init(s.geo.length / 13);
    const output = new Uint32Array(m.memory.buffer, m.render(24, 15, 0, 15, 1, 0), 360);
    assert(new Set(output).size > 5, 'nonempty scene ' + room);
    for (const cmd of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw', 'up', 'down', 'in', 'out']) {
      e.restore(snapshot);
      e.command(cmd);
      remember();
    }
  }
  assert.equal(reached.size, 108);
});
