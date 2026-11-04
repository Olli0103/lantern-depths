// Which objects are drawn into the painting, where, and with which artwork.
import { stageRegion, authoredRooms } from './staging.js';
import { trollState } from './encounters.js';
import { props, propStyle, propLayers } from './props.js';
import { propImage } from './art.js';
import { O, F, P, symbolName } from './symbols.js';

// The original 4×2 house-objects atlas; CSS selects its cells.
export const spriteIndex = {
  [O.LAMP]: 0, [O.ADVERTISEMENT]: 1, [O.SWORD]: 2, [O.SANDWICH_BAG]: 3,
  [O.BOTTLE]: 4, [O.RUG]: 5, [O.TRAP_DOOR]: 6,
};
const TRAP_DOOR_OPEN_CELL = 7;
export function spriteStyle(element, index) {
  element.classList.add('sprite');
  element.style.backgroundPosition = `${(index % 4) * 100 / 3}% ${index < 4 ? 0 : 100}%`;
}

export const galleryItems = new Set([O.PAINTING, O.OWNERS_MANUAL]);

// Read-only state: the WATER object's actual parent, never parsed narration.
export function containerArtState(engine, id) {
  if (id === O.SANDWICH_BAG) return engine.flag(id, F.OPENBIT) ? 'sack-open' : 'sack-closed';
  if (id === O.BOTTLE) return `bottle-${engine.parent(O.WATER) === O.BOTTLE ? 'full' : 'empty'}-${engine.flag(id, F.OPENBIT) ? 'open' : 'closed'}`;
  return null;
}
export function hasItemArt(id) { return spriteIndex[id] !== undefined || galleryItems.has(id) || !!props[id]; }

// Source rectangles [x, y, w, h] inside a 1254px sheet, as CSS background values.
function cropStyle(el, [x, y, w, h]) {
  el.style.aspectRatio = `${w}/${h}`;
  el.style.backgroundSize = `${1254 / w * 100}% ${1254 / h * 100}%`;
  el.style.backgroundPosition = `${x / (1254 - w) * 100}% ${y / (1254 - h) * 100}%`;
}

const containerCells = { 'sack-open': 0, 'bottle-full-open': 1, 'bottle-empty-closed': 2, 'bottle-empty-open': 3 };

export function itemArt(engine, id, el) {
  // Detail and scene nodes are reused across object/state changes. Remove only
  // art-owned styles so an open container cannot retain its atlas after closing.
  el.classList.remove('sprite', 'gallery-sprite', 'world-prop', 'container-sprite');
  for (const key of ['backgroundImage', 'backgroundSize', 'backgroundPosition', 'aspectRatio']) el.style[key] = '';
  delete el.dataset.artState;
  const state = containerArtState(engine, id);
  const cell = containerCells[state];
  if (cell !== undefined) {
    el.classList.add('container-sprite');
    el.style.backgroundImage = propImage('container-states-v1');
    el.style.backgroundSize = '200% 200%';
    el.style.backgroundPosition = `${cell % 2 * 100}% ${Math.floor(cell / 2) * 100}%`;
    el.style.aspectRatio = '1';
  } else if (id === O.LAMP && engine.flag(id, F.ONBIT)) propStyle(engine, 'lantern-lit', el);
  else if (props[id]) propStyle(engine, id, el);
  else if (galleryItems.has(id)) {
    el.classList.add('gallery-sprite');
    // The painting's TVALUE drops to zero once it has been vandalised.
    const index = id === O.OWNERS_MANUAL ? 2 : engine.prop(O.PAINTING, P.TVALUE) === 0 ? 1 : 0;
    cropStyle(el, index === 2 ? [55, 570, 540, 680] : index === 1 ? [627, 0, 627, 550] : [0, 0, 620, 550]);
    el.dataset.artState = id === O.PAINTING ? (index === 1 ? 'damaged' : 'intact') : 'paper';
  } else spriteStyle(el, spriteIndex[id]);
  if (state) el.dataset.artState = state;
}

const localContainers = [O.SANDWICH_BAG, O.BOTTLE, O.KITCHEN_TABLE, O.TROPHY_CASE];

export function layersFor(engine) {
  if (!engine.lit() || engine.completed()) return [];
  const room = engine.state().room;
  const visible = id => engine.visible(id) && engine.parent(id) !== O.ADVENTURER;
  const layers = propLayers(engine);
  const encounter = trollState(engine);
  if (encounter) layers.push({ id: O.TROLL, x: 57, y: 66, width: encounter === 'unconscious' ? 46 : 35, encounter });
  if (visible(O.AXE) && engine.parent(O.AXE) === room) layers.push({ id: O.AXE, x: 70, y: 87, width: 15, encounter: 'axe' });
  const add = (id, x, y, width, extra = {}) => { if (visible(id)) layers.push({ id, x, y, width, index: spriteIndex[id], ...extra }); };
  if (room === O.GALLERY && visible(O.PAINTING) && !engine.flag(O.PAINTING, F.TOUCHBIT)) layers.push({ id: O.PAINTING, x: 69, y: 39, width: 23, gallery: true });
  if (room === O.STUDIO && visible(O.OWNERS_MANUAL) && !engine.flag(O.OWNERS_MANUAL, F.TOUCHBIT)) layers.push({ id: O.OWNERS_MANUAL, x: 51, y: 40, width: 10, gallery: true });
  for (const id of galleryItems) {
    if (visible(id) && engine.parent(id) === room && !layers.some(x => x.id === id)) {
      layers.push({ id, x: id === O.PAINTING ? 42 : 61, y: 86, width: id === O.PAINTING ? 22 : 10, gallery: true });
    }
  }
  if (room === O.LIVING_ROOM) {
    // The rug is rendered over the same location as the hidden door until discovery.
    const moved = !engine.flag(O.TRAP_DOOR, F.INVISIBLE);
    add(O.TRAP_DOOR, 53, 80, 32, { index: engine.flag(O.TRAP_DOOR, F.OPENBIT) ? TRAP_DOOR_OPEN_CELL : spriteIndex[O.TRAP_DOOR] });
    add(O.RUG, moved ? 23 : 53, moved ? 84 : 80, moved ? 30 : 43, { moved });
    if (!engine.flag(O.LAMP, F.TOUCHBIT)) add(O.LAMP, 62, 19, 7.5);
    if (!engine.flag(O.SWORD, F.TOUCHBIT)) add(O.SWORD, 75, 17, 8);
  }
  if (room === O.KITCHEN) {
    if (engine.parent(O.SANDWICH_BAG) === O.KITCHEN_TABLE) add(O.SANDWICH_BAG, 43, 55, 12);
    if (engine.parent(O.BOTTLE) === O.KITCHEN_TABLE) add(O.BOTTLE, 61, 54, 9);
  }
  if (room === O.WEST_OF_HOUSE && engine.flag(O.MAILBOX, F.OPENBIT) && engine.parent(O.ADVERTISEMENT) === O.MAILBOX) add(O.ADVERTISEMENT, 28, 62, 8);
  // Show known objects dropped in the current room, rather than restoring their original placement.
  let dropped = 0;
  for (const raw of Object.keys(spriteIndex)) {
    const id = Number(raw);
    if (id === O.RUG || id === O.TRAP_DOOR || layers.some(layer => layer.id === id)) continue;
    if (visible(id) && engine.parent(id) === room) add(id, 35 + 12 * dropped++, 90, 8);
  }
  if (authoredRooms.has(room)) {
    // Add supported loose items in visible local containers (including the
    // transparent case). Never render possessions inside a carried container.
    for (const id of [...Object.keys(spriteIndex).map(Number), ...galleryItems]) {
      if (!visible(id) || engine.carried(id) || layers.some(l => l.id === id) || !localContainers.includes(engine.parent(id))) continue;
      layers.push({ id, index: spriteIndex[id], gallery: galleryItems.has(id) });
    }
  }
  const staged = stageRegion(engine, layers);
  for (const l of staged) {
    if (l.decorative || engine.parent(l.id) !== O.NEST) continue;
    const nest = staged.find(x => x.id === O.NEST);
    if (nest) Object.assign(l, { x: nest.x, y: nest.y - 2, width: nest.width * .4, placement: 'nest' });
  }
  return staged;
}

const encounterCrops = { armed: [0, 0, 700, 700], disarmed: [720, 0, 534, 700], unconscious: [0, 760, 715, 410], axe: [720, 700, 534, 540] };

export function renderLayers(engine, parent, select, makeButton) {
  const wanted = layersFor(engine);
  const keep = new Set(wanted.map(layer => String(layer.id)));
  for (const child of [...parent.children]) if (!keep.has(child.dataset.objectId)) child.remove();
  for (const layer of wanted) {
    let el = parent.querySelector(`[data-object-id="${layer.id}"]`);
    if (!el) {
      if (layer.decorative) {
        el = document.createElement('span');
        el.className = 'scene-object decorative';
        el.setAttribute('aria-hidden', 'true');
        parent.append(el);
      } else el = makeButton('', element => select(layer.id, element), parent, 'scene-object');
      el.dataset.objectId = layer.id;
      // Stylesheets address objects by story symbol, e.g. [data-object="RUG"].
      el.dataset.object = symbolName(layer.id) ?? layer.id;
      if (!layer.decorative) { el.setAttribute('aria-label', `Inspect ${engine.name(layer.id)}`); el.title = engine.name(layer.id); }
    }
    if (layer.encounter) {
      el.classList.add('encounter-sprite');
      el.dataset.encounter = layer.encounter;
      // Authored source rectangles keep irregular generated cell padding intact.
      cropStyle(el, encounterCrops[layer.encounter]);
    } else if (layer.prop) propStyle(engine, layer.id, el);
    else if (layer.gallery) itemArt(engine, layer.id, el);
    else if (layer.id === O.SANDWICH_BAG || layer.id === O.BOTTLE || layer.id === O.LAMP) itemArt(engine, layer.id, el);
    else spriteStyle(el, layer.index);
    el.style.left = layer.x + '%'; el.style.top = layer.y + '%'; el.style.width = layer.width + '%';
    el.dataset.placement = layer.placement ?? 'authored';
    el.dataset.dense = String(!!layer.dense);
    el.dataset.moved = layer.moved ? 'true' : 'false';
    el.classList.toggle('lamp-lit', layer.id === O.LAMP && engine.flag(O.LAMP, F.ONBIT));
    el.dataset.sprite = layer.index;
  }
}
