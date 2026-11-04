// Staging for the temple, river, mine and endgame regions. Captions, markers,
// floor points and fixed mounts are in src/rooms.js; this file places objects
// whose position depends on live VM state. Every object still passes normal VM
// visibility. No exit discovery or VM writes.
import { roomById, roomsIn, mountsIn } from './room-index.js';
import { O, F } from './symbols.js';

export const expeditionGroups = {
  temple: roomsIn('temple'),
  river: roomsIn('river'),
  mine: roomsIn('mine'),
  endgame: roomsIn('endgame'),
};
export const expeditionRooms = new Set(Object.values(expeditionGroups).flat());

const chapters = { temple: 'THE OLD TEMPLE', river: 'THE FRIGID RIVER', mine: 'THE COAL MINES', endgame: 'HIDDEN CHAMBERS' };
export function expeditionChapter(roomId) {
  const room = roomById.get(roomId);
  return chapters[room?.region] ? room.chapter ?? chapters[room.region] : null;
}

const riverRooms = [O.RIVER_1, O.RIVER_2, O.RIVER_3, O.RIVER_4, O.RIVER_5];
const boats = [O.INFLATED_BOAT, O.INFLATABLE_BOAT, O.PUNCTURED_BOAT];
// Containers whose visible contents are drawn on top of them.
const openHolders = [O.RAISED_BASKET, O.MACHINE, O.COFFIN, O.BUOY, O.EGG, O.BROKEN_EGG, O.INFLATED_BOAT];

// Runs after generic floor placement. Contents attach only to their actually
// visible parent; the remote basket is deliberately small, with no fake contents.
export function stageExpedition(engine, layers) {
  const room = engine.state().room;
  if (!expeditionRooms.has(room)) return layers;
  const mounts = mountsIn(room);
  for (const layer of layers) {
    if (layer.decorative) continue;
    const { id } = layer;
    let point;
    if (mounts.has(id) && !engine.flag(id, F.TOUCHBIT)) point = mounts.get(id);
    if (id === O.MACHINE) point = [51, 70, 38];
    if (id === O.RAISED_BASKET) point = room === O.SHAFT_ROOM ? [56, 71, 21] : [55, 73, 24];
    if (id === O.LOWERED_BASKET) point = room === O.SHAFT_ROOM ? [56, 79, 8] : [55, 15, 8];
    if (boats.includes(id)) point = [61, 83, id === O.INFLATED_BOAT ? 34 : 23];
    if (id === O.BUOY && riverRooms.includes(room)) point = [69, 68, 10];
    if (point) Object.assign(layer, { x: point[0], y: point[1], width: point[2], placement: 'regional' });
  }
  for (const layer of layers) {
    if (layer.decorative) continue;
    const parent = engine.parent(layer.id);
    if (parent === O.THIEF) {
      const thief = layers.find(l => l.id === O.THIEF);
      if (thief) Object.assign(layer, { x: thief.x + 7, y: thief.y + 3, width: 7, placement: 'held' });
      continue;
    }
    if (parent === O.ALTAR) {
      const siblings = layers.filter(l => !l.decorative && engine.parent(l.id) === O.ALTAR), i = siblings.indexOf(layer);
      Object.assign(layer, { x: 50 + (i - (siblings.length - 1) / 2) * 7, y: 40, width: Math.min(10, 24 / Math.max(1, siblings.length)), placement: 'altar' });
      continue;
    }
    if (parent === O.PEDESTAL) { Object.assign(layer, { x: 50, y: 57, width: 14, placement: 'pedestal' }); continue; }
    if (!openHolders.includes(parent)) continue;
    const anchor = layers.find(l => l.id === parent);
    if (!anchor) continue;
    const siblings = layers.filter(l => !l.decorative && engine.parent(l.id) === parent), index = siblings.indexOf(layer);
    const cols = Math.max(2, Math.ceil(Math.sqrt(siblings.length)));
    Object.assign(layer, {
      x: anchor.x + (index % cols - (cols - 1) / 2) * anchor.width * .22,
      y: anchor.y - anchor.width * (parent === O.MACHINE ? .1 : .3) - Math.floor(index / cols) * anchor.width * .16,
      width: Math.min(8, anchor.width * .28),
      placement: 'container',
    });
  }
  return layers;
}

export function expeditionStates(engine) {
  if (!engine.lit()) return [];
  const room = engine.state().room, out = [];
  if (room === O.MACHINE_ROOM) out.push(`Machine · ${engine.flag(O.MACHINE, F.OPENBIT) ? 'open' : 'closed'}`);
  if (room === O.SHAFT_ROOM || room === O.LOWER_SHAFT) {
    out.push(`Basket · ${engine.parent(O.RAISED_BASKET) === room ? 'within reach' : 'at the other end of the shaft'}`);
  }
  if (engine.visible(O.CANDLES)) out.push(`Candles · ${engine.flag(O.CANDLES, F.ONBIT) ? 'lit' : 'unlit'}`);
  return out;
}
