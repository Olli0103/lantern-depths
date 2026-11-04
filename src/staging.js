// Authored placement of loose objects on room surfaces. No room/puzzle memory
// writes, exit-table inspection or inferred routes. Floor points come from
// src/rooms.js and refer to the existing complete paintings.
import { roomById } from './room-index.js';
import { stageExpedition } from './expedition.js';
import { O, F } from './symbols.js';

// A room is authored once it has safe floor points for loose objects.
export const authoredRooms = new Set([...roomById].filter(([, room]) => room.floor).map(([id]) => id));
const floorOf = room => roomById.get(room).floor;

// These are fixed in-world fixtures, never generic floor props.
const fixed = new Set([O.RUG, O.TRAP_DOOR, O.TROLL, O.CYCLOPS, O.THIEF, O.BAT, O.MACHINE, O.RAISED_BASKET, O.LOWERED_BASKET, O.GRATE, O.RAINBOW, O.TOOL_CHEST]);

// Painted size, in percent of the painting width, of objects that are not 8%.
const widths = {
  [O.COFFIN]: 28, [O.BUOY]: 16, [O.EGG]: 12, [O.PAINTING]: 18, [O.OWNERS_MANUAL]: 9, [O.SWORD]: 10,
  [O.AXE]: 12, [O.SANDWICH_BAG]: 10, [O.BOTTLE]: 6, [O.LAMP]: 7, [O.LUNCH]: 7, [O.GARLIC]: 5,
};
const normalWidth = id => widths[id] ?? 8;
const kitchenContainers = [O.SANDWICH_BAG, O.BOTTLE];
const untouched = (engine, id) => !engine.flag(id, F.TOUCHBIT);

export function stageRegion(engine, layers) {
  const room = engine.state().room;
  if (!authoredRooms.has(room)) return layers;
  const result = layers.filter(l => l.decorative || !engine.carried(l.id));
  let floor = 0, table = 0, shelf = 0;
  const loose = result.filter(l => !l.decorative && !fixed.has(l.id) && engine.parent(l.id) === room);
  const shelves = result.filter(l => !l.decorative && engine.parent(l.id) === O.TROPHY_CASE).length;
  const tabletop = result.filter(l => !l.decorative && engine.parent(l.id) === O.KITCHEN_TABLE && !kitchenContainers.includes(l.id)).length;
  const shelfCols = Math.max(4, Math.ceil(shelves / 4));
  const shelfHeights = [30.8, 38.2, 45.1, 51.0];
  const awaiting = [];
  for (const layer of result) {
    const id = layer.id;
    if (id === O.LEAVES && room === O.GRATING_CLEARING && engine.parent(id) === room) {
      const moved = !engine.flag(O.GRATE, F.INVISIBLE);
      Object.assign(layer, { x: moved ? 20 : 51, y: moved ? 83 : 80, width: moved ? 24 : 36, moved, placement: moved ? 'beside-grating' : 'covering-grating' });
      continue;
    }
    if (layer.decorative || fixed.has(id)) continue;
    const parent = engine.parent(id);
    if (room === O.UP_A_TREE && id === O.NEST && parent === room && untouched(engine, id)) {
      Object.assign(layer, { x: 65, y: 73, width: 20, placement: 'branch' });
      continue;
    }
    // Untouched objects keep their source-authored mounting; the manual is on
    // the studio FLOOR, never attached to its paint-spattered wall.
    if (room === O.GALLERY && id === O.PAINTING && parent === room && untouched(engine, id)) {
      Object.assign(layer, { x: 69, y: 39, width: 23, placement: 'wall' });
      continue;
    }
    if (room === O.STUDIO && id === O.OWNERS_MANUAL && parent === room && untouched(engine, id)) {
      Object.assign(layer, { x: 50, y: 79, width: 10, placement: 'floor-paper' });
      continue;
    }
    if (room === O.LIVING_ROOM && parent === room && untouched(engine, id) && (id === O.LAMP || id === O.SWORD)) {
      Object.assign(layer, id === O.LAMP ? { x: 39, y: 28, width: 6 } : { x: 67, y: 12, width: 9 });
      layer.placement = 'mounted';
      continue;
    }
    if (room === O.WEST_OF_HOUSE && parent === O.MAILBOX) {
      Object.assign(layer, { x: 28, y: 62, width: 8, placement: 'mailbox' });
      continue;
    }
    if (room === O.KITCHEN && parent === O.KITCHEN_TABLE) {
      const n = kitchenContainers.includes(id) ? 0 : table++;
      const cols = Math.max(4, Math.ceil(Math.sqrt(tabletop * 2))), rows = Math.max(1, Math.ceil(tabletop / cols));
      const pos = id === O.SANDWICH_BAG ? [43, 55, 12]
        : id === O.BOTTLE ? [61, 55, 8]
        : [34 + (n % cols) * 38 / Math.max(1, cols - 1), 62 + Math.floor(n / cols) * 7 / rows, Math.min(7, 30 / cols)];
      Object.assign(layer, { x: pos[0], y: pos[1], width: pos[2], placement: 'table' });
      continue;
    }
    if (room === O.LIVING_ROOM && parent === O.TROPHY_CASE) {
      const i = shelf++, width = Math.min(normalWidth(id), 11.5 / shelfCols);
      Object.assign(layer, { x: 59.1 + (i % shelfCols + .5) * 13.4 / shelfCols, y: shelfHeights[Math.floor(i / shelfCols)] - width * .65, width, placement: 'shelf', dense: true });
      continue;
    }
    if (parent === room) {
      const zones = floorOf(room), i = floor++, zone = zones[i % zones.length];
      // A bounded cluster around each authored safe surface, not an ever-growing
      // offset that eventually sends possessions off-screen. Nearby stays the
      // full-size keyboard/touch alternative for a heavily crowded floor.
      const groupSize = Math.ceil(loose.length / 6), cols = Math.ceil(Math.sqrt(groupSize)), row = Math.floor(i / 6), dense = loose.length > 6;
      const dx = dense ? ((row % cols) - (cols - 1) / 2) * 9 / cols : 0;
      const dy = dense ? (Math.floor(row / cols) - (cols - 1) / 2) * 6 / cols : 0;
      Object.assign(layer, {
        x: Math.max(13, Math.min(87, zone[0])) + dx,
        y: Math.max(room === O.UP_A_TREE ? 55 : 72, Math.min(90, zone[1])) + dy,
        width: dense ? Math.min(normalWidth(id), 9 / cols) : normalWidth(id),
        placement: 'floor', dense,
      });
    } else if (kitchenContainers.includes(parent)) awaiting.push(layer);
  }
  // Contents stay by their container, not in an unrelated strip at the bottom.
  const counts = new Map();
  for (const layer of awaiting) {
    const parent = engine.parent(layer.id), container = result.find(l => l.id === parent);
    if (!container) continue;
    const i = counts.get(parent) ?? 0;
    counts.set(parent, i + 1);
    Object.assign(layer, { x: container.x + (i ? 1 : -1) * container.width * .48, y: container.y + container.width * .25, width: Math.min(normalWidth(layer.id), container.width * .52), placement: 'contents' });
  }
  return stageExpedition(engine, result);
}
