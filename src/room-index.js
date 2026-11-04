// Lookups over src/rooms.js by canonical room ID, with object names resolved.
import { rooms } from './rooms.js';
import { O, ids } from './symbols.js';

export const roomById = new Map(Object.entries(rooms).map(([key, room]) => [O[key], room]));

export const roomsIn = region => [...roomById].filter(([, room]) => room.region === region).map(([id]) => id);

const hotspot = h => h.ids
  ? { ids: ids(h.ids), label: h.label, x: h.x, y: h.y }
  : { id: O[h.id], x: h.x, y: h.y };

// The scene shape the renderer consumes: painting, caption, listed objects and
// markers, with every object name resolved to its canonical ID.
export function sceneOf(room) {
  return {
    art: room.art,
    ...(room.cell !== undefined && { cell: room.cell }),
    caption: room.caption,
    objects: ids(room.objects ?? []),
    hotspots: (room.hotspots ?? []).map(hotspot),
  };
}

// Untouched objects with a fixed authored spot in this room: id → [x, y, width].
export function mountsIn(roomId) {
  const mounts = roomById.get(roomId)?.mounts ?? {};
  return new Map(Object.entries(mounts).map(([name, point]) => [O[name], point]));
}
