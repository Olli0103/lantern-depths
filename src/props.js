// Generated, state-backed object artwork drawn into the painting. Names in
// CAPITALS are story objects (src/symbols.js); lower-case keys are alternative
// states of an object, chosen in propStyle from live VM state.
import { propImage } from './art.js';
import { worldState } from './world-state.js';
import { O, F, P } from './symbols.js';

// 4×4 atlases, listed cell by cell. A cell may serve several objects.
const atlases = {
  'treasures-atlas': ['JADE', 'TRIDENT', 'CANARY', 'BAG_OF_COINS', 'EGG', 'EMERALD', 'SCARAB', 'BAUBLE',
    'SKULL', 'POT_OF_GOLD', 'COFFIN', 'DIAMOND', 'BAR', 'SCEPTRE', 'BRACELET', 'CHALICE'],
  'equipment-atlas': ['TORCH', 'LUNCH', 'MATCH', 'CANDLES', 'ROPE', 'COAL', 'KEYS', 'PUMP',
    'SCREWDRIVER', 'SHOVEL', 'NEST', 'LEAVES', 'TIMBERS', 'BUOY', 'TUBE', 'WRENCH'],
  'world-objects-atlas': ['MAP', 'PUNCTURED_BOAT', 'BURNED_OUT_LANTERN', 'BROKEN_EGG', 'PUTTY', 'GUNK', 'BROKEN_CANARY', 'BROKEN_LAMP',
    ['KNIFE', 'RUSTY_KNIFE', 'STILETTO'], 'BOAT_LABEL', 'BOOK', 'INFLATED_BOAT', 'GUIDE', 'GARLIC', 'INFLATABLE_BOAT', 'TRUNK'],
  'encounters-atlas': ['CYCLOPS', 'cyclops-asleep', 'THIEF', 'thief-down', 'BAT', 'GRATE', 'grate-open', 'MACHINE',
    'machine-open', ['RAISED_BASKET', 'LOWERED_BASKET'], 'BELL', ['HOT_BELL', 'bell-hot'], 'RAINBOW', 'wall-hole', 'rope-tied', 'ghosts'],
};
// Later 2×2 sheets with state-correct art replace the atlas cells above.
const sheets = {
  'treasure-states-v1': ['COFFIN', 'coffin-open', 'EGG', 'egg-open'],
  'faithful-props-v1': ['TORCH', 'BOOK', 'CHALICE', 'buoy-open'],
};
const keyOf = name => /^[A-Z0-9_]+$/.test(name) ? O[name] : name;

export const props = {};
for (const [art, cells] of Object.entries(atlases)) {
  cells.forEach((names, index) => { for (const name of [names].flat()) props[keyOf(name)] = { art, index }; });
}
for (const [art, cells] of Object.entries(sheets)) cells.forEach((name, index) => { props[keyOf(name)] = { art, index, grid: 2 }; });
// Source rectangles (x, y, w, h in the 1254px sheet) for irregular cells.
props[O.BOOK].rect = [627, 0, 627, 565];
props['buoy-open'].rect = [627, 565, 627, 689];
props['lantern-lit'] = { art: 'lantern-lit-v1', standalone: true };
props['candles-lit'] = { art: 'candles-lit-v1', standalone: true };
props[O.TOOL_CHEST] = { art: 'dam-tool-chests-v1', standalone: true };

function stateKey(engine, id) {
  const open = engine.flag(id, F.OPENBIT);
  if (id === O.COFFIN && open) return 'coffin-open';
  if (id === O.EGG && open) return 'egg-open';
  if (id === O.BUOY && open) return 'buoy-open';
  if (id === O.CANDLES && engine.flag(id, F.ONBIT)) return 'candles-lit';
  if (id === O.MACHINE && open) return 'machine-open';
  if (id === O.GRATE && open) return 'grate-open';
  if (id === O.CYCLOPS && worldState(engine).cyclopsSleeping) return 'cyclops-asleep';
  // A negative (signed) STRENGTH means the thief is unconscious.
  if (id === O.THIEF && engine.prop(O.THIEF, P.STRENGTH) > 32767) return 'thief-down';
  if (id === O.ROPE && worldState(engine).ropeTied) return 'rope-tied';
  return id;
}

export function propStyle(engine, id, el) {
  const key = typeof id === 'number' ? stateKey(engine, id) : id;
  const p = props[key];
  if (!p) return;
  el.classList.add('world-prop');
  el.style.backgroundImage = propImage(p.art);
  const grid = p.grid ?? 4;
  el.style.backgroundSize = p.standalone ? 'contain' : `${grid * 100}% ${grid * 100}%`;
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = p.standalone ? 'center' : `${(p.index % grid) * 100 / (grid - 1)}% ${Math.floor(p.index / grid) * 100 / (grid - 1)}%`;
  el.style.aspectRatio = '1';
  if (p.rect) {
    const [x, y, w, h] = p.rect;
    el.style.aspectRatio = `${w}/${h}`;
    el.style.backgroundSize = `${1254 / w * 100}% ${1254 / h * 100}%`;
    el.style.backgroundPosition = `${x / (1254 - w) * 100}% ${y / (1254 - h) * 100}%`;
  }
  el.dataset.artState = String(key);
}

// Fixed spots [x, y, width] for objects that keep their place until touched;
// the encounter fixtures (cyclops, thief, bat, machine, baskets) keep it always.
const staged = {
  [O.TOOL_CHEST]: [21, 73, 25], [O.CYCLOPS]: [57, 64, 42], [O.THIEF]: [62, 64, 32], [O.BAT]: [50, 23, 25],
  [O.MACHINE]: [52, 68, 38], [O.RAISED_BASKET]: [60, 71, 22], [O.LOWERED_BASKET]: [51, 79, 22], [O.LEAVES]: [51, 82, 34],
  [O.GRATE]: [51, 80, 33], [O.COFFIN]: [50, 76, 30], [O.NEST]: [54, 75, 23], [O.TORCH]: [50, 54, 12],
};
const alwaysStaged = [O.CYCLOPS, O.THIEF, O.BAT, O.MACHINE, O.RAISED_BASKET, O.LOWERED_BASKET];
const wide = [O.TRIDENT, O.SHOVEL, O.TIMBERS];
const rainbowRooms = [O.ARAGAIN_FALLS, O.END_OF_RAINBOW, O.ON_RAINBOW];

export function propLayers(engine) {
  if (!engine.lit()) return [];
  const room = engine.state().room, layers = [];
  let floor = 0;
  // Numeric keys iterate in ascending ID order; state keys are skipped.
  for (const raw of Object.keys(props)) {
    const id = Number(raw);
    if (!Number.isFinite(id) || !engine.visible(id) || engine.parent(id) === O.ADVENTURER || id === O.RAINBOW || id === O.GRATE) continue;
    let parent = engine.parent(id), held = false;
    const seen = new Set();
    while (parent && parent !== room && !seen.has(parent)) {
      if (parent === O.ADVENTURER) { held = true; break; }
      seen.add(parent);
      parent = engine.parent(parent);
    }
    if (held) continue;
    const special = !engine.flag(id, F.TOUCHBIT) && staged[id] || (alwaysStaged.includes(id) ? staged[id] : null);
    const [x, y, width] = special ?? [18 + (floor % 7) * 10, 80 + Math.floor(floor++ / 7) * 7, wide.includes(id) ? 13 : 9];
    layers.push({ id, x, y, width, prop: true });
  }
  const state = worldState(engine);
  const egg = layers.find(x => x.id === O.EGG), nest = layers.find(x => x.id === O.NEST);
  if (egg && nest && engine.parent(O.EGG) === O.NEST) {
    Object.assign(egg, { x: nest.x, y: nest.y - 2, width: 9 });
    layers.splice(layers.indexOf(egg), 1);
    layers.push(egg);
  }
  const rope = layers.find(x => x.id === O.ROPE);
  if (rope && state.ropeTied) Object.assign(rope, { x: 41, y: 61, width: 53 });
  if (room === O.CYCLOPS_ROOM && state.cyclopsPassage) layers.push({ id: 'wall-hole', x: 75, y: 50, width: 30, prop: true, decorative: true });
  if (room === O.ENTRANCE_TO_HADES && engine.visible(O.GHOSTS)) layers.push({ id: 'ghosts', x: 51, y: 59, width: 45, prop: true, decorative: true });
  if (room === O.GRATING_ROOM || (room === O.GRATING_CLEARING && !engine.flag(O.GRATE, F.INVISIBLE))) {
    layers.push({ id: O.GRATE, x: 51, y: room === O.GRATING_ROOM ? 24 : 80, width: 33, prop: true });
  }
  if (rainbowRooms.includes(room) && state.rainbow) layers.push({ id: O.RAINBOW, x: 52, y: 58, width: 95, prop: true });
  return layers;
}
