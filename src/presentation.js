// What the scene shows besides objects: the chapter label above the painting,
// house paintings that follow doors and windows, and the short state notes in
// the corner of the painting. Everything is read from the VM.
import { roomById } from './room-index.js';
import { expeditionStates } from './expedition.js';
import { damState } from './dam-region.js';
import { O, F } from './symbols.js';

const regionChapters = {
  dam: 'FLOOD CONTROL DAM #3',
  temple: 'THE OLD TEMPLE',
  river: 'THE FRIGID RIVER',
  mine: 'THE COAL MINES',
  endgame: 'HIDDEN CHAMBERS',
};

// Only a named region gets a label; the masthead already carries the title.
export function chapterFor(engine) {
  if (!engine.lit()) return '';
  const room = roomById.get(engine.state().room);
  if (!room) return '';
  return room.chapter ?? regionChapters[room.region] ?? (room.setting === 'underground' ? 'BENEATH THE WHITE HOUSE' : '');
}

export function paintingFor(engine, scene) {
  const room = engine.state().room;
  const windowOpen = engine.flag(O.KITCHEN_WINDOW, F.OPENBIT);
  if (room === O.WEST_OF_HOUSE && engine.flag(O.MAILBOX, F.OPENBIT)) return 'west-house-open';
  if (room === O.EAST_OF_HOUSE && windowOpen) return 'behind-house-open';
  if (room === O.KITCHEN && !windowOpen) return 'kitchen-closed';
  if (room === O.LIVING_ROOM && engine.flag(O.TROPHY_CASE, F.OPENBIT)) return 'living-room-case-open-v1';
  return scene?.art;
}

const open = (engine, id) => engine.flag(id, F.OPENBIT);

export function sceneStates(engine) {
  const out = expeditionStates(engine);
  if (!engine.lit()) return out;
  const room = engine.state().room;
  if (room === O.WEST_OF_HOUSE) out.push(open(engine, O.MAILBOX) ? 'Mailbox · open' : 'Mailbox · closed');
  if (room === O.EAST_OF_HOUSE || room === O.KITCHEN) out.push(open(engine, O.KITCHEN_WINDOW) ? 'Window · open' : 'Window · not open');
  if (room === O.LIVING_ROOM) {
    if (!engine.flag(O.TRAP_DOOR, F.INVISIBLE)) out.push(open(engine, O.TRAP_DOOR) ? 'Trapdoor · open' : 'Trapdoor · closed');
    out.push(open(engine, O.TROPHY_CASE) ? 'Case · open' : 'Case · closed');
  }
  const dam = damState(engine);
  if (room === O.DAM_ROOM) out.push(`Sluices · ${dam.gates ? 'open' : 'closed'}`, `Water · ${dam.water}`);
  if (room === O.MAINTENANCE_ROOM && dam.leak) out.push(dam.waterLevel < 0 ? 'Leak · stopped' : 'Leak · flowing');
  return out;
}
