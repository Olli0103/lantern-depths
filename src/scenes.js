// Scenes are derived from the room records in src/rooms.js. No action changes
// VM memory: every interaction sends a parser command.
import { roomById, sceneOf } from './room-index.js';
import { damAmbience } from './dam-region.js';
import { O, F } from './symbols.js';

export const scenes = Object.fromEntries([...roomById].map(([id, room]) => [id, sceneOf(room)]));

export const undergroundRooms = new Set([...roomById].filter(([, room]) => room.setting === 'underground').map(([id]) => id));

// Acoustic identity is geographical, independent of whether a lamp is lit.
export function ambienceFor(engine) {
  const room = roomById.get(engine.state().room);
  if (room?.region === 'dam') return damAmbience(engine);
  return room?.ambience ?? 'house';
}

// Objects the player can see here: authored ones first, then every other
// visible local object, including the contents of open containers. No
// dictionary scan, exit-table scan or hidden-object affordances.
export function sceneObjects(engine) {
  if (!engine.lit()) return [];
  const room = engine.state().room, scene = scenes[room];
  // The kitchen window and chimney are scenery the player can always address.
  const ids = (scene?.objects ?? []).filter(id => id === O.KITCHEN_WINDOW || id === O.CHIMNEY || engine.visible(id));
  for (let id = 1; id <= 250; id++) {
    if (id === O.ADVENTURER || id === O.KITCHEN_WINDOW || ids.includes(id)) continue;
    if (engine.visible(id) && engine.parent(id) !== O.ADVENTURER) ids.push(id);
  }
  // The grating is seen from below at once, from above only once uncovered.
  if (room === O.GRATING_ROOM || (room === O.GRATING_CLEARING && !engine.flag(O.GRATE, F.INVISIBLE))) ids.push(O.GRATE);
  return [...new Set(ids)].filter(id => id !== O.ADVENTURER && !engine.carried(id));
}
