// Flood Control Dam #3 and the reservoir. Read-only: every value comes from the
// VM. Globals were verified against source routines and parser-driven
// transitions. Room paintings, captions and markers live in src/rooms.js.
import { roomById, roomsIn, sceneOf } from './room-index.js';
import { O, F, G } from './symbols.js';

export const damRooms = new Set(roomsIn('dam'));
export const damScenes = Object.fromEntries([...damRooms].map(id => [id, sceneOf(roomById.get(id))]));

export function damState(engine) {
  const gates = !!engine.global(G.GATES_OPEN), low = engine.flag(O.RESERVOIR, F.RLANDBIT);
  return {
    gates, low,
    enabled: !!engine.global(G.GATE_FLAG),
    waterLevel: engine.global(G.WATER_LEVEL),
    water: low ? (gates ? 'low' : 'rising') : (gates ? 'falling' : 'high'),
    maintenanceLit: engine.flag(O.MAINTENANCE_ROOM, F.ONBIT),
    leak: !engine.flag(O.LEAK, F.INVISIBLE),
  };
}

export function damAmbience(engine) {
  const room = engine.state().room, s = damState(engine);
  if (room === O.MAINTENANCE_ROOM) return s.waterLevel > 0 ? 'leak' : 'machinery';
  if (room === O.DAM_LOBBY) return 'gallery';
  return s.gates ? 'sluices' : 'reservoir';
}

const reservoirShores = { [O.RESERVOIR_SOUTH]: 0, [O.RESERVOIR_NORTH]: 1, [O.RESERVOIR]: 2 };
const reservoirCaptions = {
  falling: 'The water is falling, but the lake remains deep.',
  low: 'Mud and a stream where the lake once lay.',
  rising: 'The water is rising again.',
};

// The dam painting follows gates and water; the reservoir shows its dry
// perspectives once drained.
export function damCaption(engine, scene) {
  const room = engine.state().room;
  if (!damRooms.has(room)) return scene;
  const s = damState(engine);
  if (room === O.DAM_ROOM) return { ...scene, art: `dam-${s.gates ? 'open' : 'closed'}-${s.low ? 'low' : 'high'}-v1` };
  if (room in reservoirShores) {
    const caption = s.water === 'high' ? scene.caption : reservoirCaptions[s.water];
    return { ...scene, caption, ...(s.low ? { art: 'reservoir-dry-v1', cell: reservoirShores[room] } : {}) };
  }
  return scene;
}
