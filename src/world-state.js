// Read-only visual adapter: puzzle-wide state the paintings depend on. Global
// slots were verified against parser-driven state transitions on both builds.
import { damRooms, damCaption } from './dam-region.js';
import { O, F, G } from './symbols.js';

export const globalFlag = (engine, global) => !!engine.global(global);

export function worldState(engine) {
  return {
    excavation: engine.global(G.BEACH_DIG),
    cyclopsSleeping: globalFlag(engine, G.CYCLOPS_FLAG),
    drained: engine.flag(O.RESERVOIR, F.RLANDBIT),
    mirrorBroken: globalFlag(engine, G.MIRROR_MUNG),
    gatesOpen: globalFlag(engine, G.GATES_OPEN),
    cyclopsPassage: globalFlag(engine, G.MAGIC_FLAG),
    ropeTied: globalFlag(engine, G.DOME_FLAG),
    rainbow: globalFlag(engine, G.RAINBOW_FLAG),
  };
}

// Paintings that change with the world. Static per-room paintings are in
// src/rooms.js; this only covers what the VM state changes.
export function sceneVariant(engine, scene) {
  if (!scene) return scene;
  const room = engine.state().room, state = worldState(engine);
  if (room === O.STONE_BARROW && engine.completed()) {
    return { ...scene, art: 'barrow-ending-v1', cell: undefined, caption: 'A great and perilous adventure.', hotspots: [], ending: true };
  }
  if (room === O.LOWER_SHAFT) {
    return { ...scene, art: engine.parent(O.RAISED_BASKET) === O.LOWER_SHAFT ? 'drafty-lowered-v1' : 'drafty-raised-v1', cell: undefined };
  }
  if (room === O.SANDY_CAVE) return { ...scene, art: 'excavation-states-v1', cell: Math.max(0, Math.min(3, state.excavation + 1)) };
  if (damRooms.has(room)) return damCaption(engine, scene);
  if ((room === O.MIRROR_ROOM_1 || room === O.MIRROR_ROOM_2) && state.mirrorBroken) return { ...scene, art: 'mirror-atlas', cell: 1 };
  return scene;
}
