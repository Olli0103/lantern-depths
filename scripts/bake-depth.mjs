// Rebuild the default viewpoints from the same 3D models and WASM kernel as
// the game. Optional command line arguments select individual cache keys.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { Engine } from '../src/engine.js';
import { sceneObjects } from '../src/scenes.js';
import { world } from '../src/depth/world.js';
import { camera } from '../src/depth/model.js';

const VM = createRequire(import.meta.url)('ifvms/src/zvm.js');
const bytes = readFileSync('public/story-source.z3');
const {
  instance: { exports: m },
} = await WebAssembly.instantiate(readFileSync('public/lantern.wasm'));
const kitchen = ['north', 'east', 'open window', 'west'];
const living = [...kitchen, 'west'];
const lit = [...living, 'take lamp', 'turn on lamp'];
const trap = [...lit, 'move rug', 'open trapdoor'];
const paths = {
  front: [],
  open: ['open mailbox'],
  empty: ['open mailbox', 'take leaflet'],
  north: ['north'],
  south: ['south'],
  back: kitchen.slice(0, 2),
  window: kitchen.slice(0, 3),
  forest: ['west'],
  kitchen,
  living,
  taken: [...living, 'take lamp'],
  lit,
  rug: [...lit, 'move rug'],
  trap,
  cellar: [...trap, 'down'],
};
mkdirSync('public/depth', { recursive: true });
const keys = process.argv.slice(2);
for (const [key, commands] of Object.entries(paths)) {
  if (keys.length && !keys.includes(key)) continue;
  const e = new Engine(VM, bytes);
  for (const command of commands) e.command(command);
  const s = world(e, sceneObjects(e));
  const [w, samples] = key === 'front' ? [1680, 5] : ['open', 'empty'].includes(key) ? [1440, 3] : [1280, 2];
  const h = (w * 5) / 8;
  const params = new Float32Array(m.memory.buffer, m.settings(), 128);
  params.set(s.params);
  params.set(camera(s.view, 1.6).data, 96);
  new Float32Array(m.memory.buffer, m.geometry(), s.geo.length).set(s.geo);
  m.init(s.geo.length / 13);
  const ptr = m.render(w, h, 0, h, samples, 0);
  await sharp(Buffer.from(m.memory.buffer, ptr, w * h * 4), { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 91 })
    .toFile('public/depth/' + key + '.webp');
  console.log('Rendered', key);
}
