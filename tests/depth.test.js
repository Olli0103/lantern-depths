import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { Engine } from '../src/engine.js';
import { sceneObjects, scenes } from '../src/scenes.js';
import { world, modeled } from '../src/depth/world.js';
import { spawn, navigation, perspective } from '../src/depth/walk.js';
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

test('Walking collides with real meshes and uses story directions for passages', () => {
  const e = make();
  function enter(...commands) {
    for (const c of commands) e.command(c);
    const vis = sceneObjects(e),
      model = world(e, vis);
    return {
      p: spawn(model.view),
      step: navigation(model, e.state().room, vis.includes(240) && e.flag(240, 11), e.state().name),
    };
  }
  const yard = enter();
  const p = { ...yard.p, x: -3.27, yaw: 0 };
  assert.equal(yard.step(p, 1, 0, 10), undefined);
  assert.ok(p.z > 6.1 && p.z < 6.65, 'stopped before the mailbox');
  assert.equal(yard.step(yard.p, 0, -1, 5), 'north');
  const north = enter('north');
  assert.equal(north.step(north.p, 0, -1, 17), 'east');
  const rear = enter('east');
  assert.equal(rear.step(rear.p, 1, 0, 10), 'west');
  e.command('west');
  assert.equal(e.state().room, 85, 'a closed window is still locked');
  const kitchen = enter('open window', 'west');
  assert.equal(e.state().room, 27);
  kitchen.step(kitchen.p, 1, 0, 9);
  assert.ok(kitchen.p.z > 3 && kitchen.p.z < 3.25, 'table stops movement');
  assert.equal(kitchen.step({ ...kitchen.p, z: 4.7, yaw: 0 }, 0, -1, 6), 'west');
  const living = enter('west', 'take lamp', 'turn on lamp', 'move rug', 'open trapdoor');
  assert.equal(living.step(living.p, 1, 0, 6), 'down');
  assert.equal(e.state().room, 75, 'walking simulation does not modify the VM');
});
test('A 180 degree turn keeps the eye fixed and culls points behind the player', () => {
  const view = [[0, 1.7, 0], [0, 1.7, -1], 65],
    p = spawn(view);
  p.yaw += Math.PI;
  const f = camera(perspective(p, 65), 1.6);
  assert.deepEqual(f.data.slice(0, 3), view[0]);
  assert.ok(f.project([0, 1.7, -2])[0] < 0);
  assert.ok(Math.abs(f.project([0, 1.7, 2])[0] - 50) < 0.001);
});
