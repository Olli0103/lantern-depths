import { O, F } from './symbols.js';

// Parser words for objects whose printed names the parser does not accept
// verbatim, or which share a name with another object.
const words = {
  EGG: 'egg', NEST: 'nest', GHOSTS: 'ghosts', MIRROR_2: 'mirror', MIRROR_1: 'mirror', ENGRAVINGS: 'engravings',
  CANDLES: 'candles', ALTAR: 'altar', RAILING: 'railing', PRAYER: 'prayer', PEDESTAL: 'pedestal', BELL: 'bell',
  HOT_BELL: 'hot bell', MACHINE_SWITCH: 'switch', RAISED_BASKET: 'basket', LOWERED_BASKET: 'basket', SAND: 'sand',
  COFFIN: 'coffin', BOOK: 'book', MACHINE: 'machine', INFLATED_BOAT: 'boat', INFLATABLE_BOAT: 'boat',
  PUNCTURED_BOAT: 'boat', BARROW_DOOR: 'stone door', CONTROL_PANEL: 'panel', BOLT: 'bolt', BUBBLE: 'bubble',
  DAM: 'dam', YELLOW_BUTTON: 'yellow button', BROWN_BUTTON: 'brown button', RED_BUTTON: 'red button',
  BLUE_BUTTON: 'blue button', TOOL_CHEST: 'tool chests', LEAK: 'leak', GUIDE: 'guidebook', PUMP: 'pump',
  TROPHY_CASE: 'case', KITCHEN_TABLE: 'table', WOODEN_DOOR: 'wooden door', WATER: 'water', GARLIC: 'garlic',
  LUNCH: 'lunch', PAINTING: 'painting', OWNERS_MANUAL: 'manual', CHIMNEY: 'chimney', TROLL: 'troll', AXE: 'axe',
  MAILBOX: 'mailbox', ADVERTISEMENT: 'leaflet', KITCHEN_WINDOW: 'window', SANDWICH_BAG: 'sack', BOTTLE: 'bottle',
  LAMP: 'lamp', SWORD: 'sword', RUG: 'rug', TRAP_DOOR: 'trap door',
};
export const nouns = Object.fromEntries(Object.entries(words).map(([name, word]) => [O[name], word]));

export const noun = (engine, id) => nouns[id] ?? engine.name(id);

// Affordances, not solutions: only general physical verbs derived from object flags.
export function actionsFor(engine, id) {
  const held = engine.parent(id) === O.ADVENTURER;
  const actions = ['Examine'];
  if (engine.flag(id, F.TAKEBIT)) actions.push(held ? 'Drop' : 'Take');
  if (engine.flag(id, F.CONTBIT) || engine.flag(id, F.DOORBIT)) actions.push(engine.flag(id, F.OPENBIT) ? 'Close' : 'Open');
  if (engine.flag(id, F.READBIT)) actions.push('Read');
  if (engine.flag(id, F.LIGHTBIT)) actions.push(engine.flag(id, F.ONBIT) ? 'Turn off' : 'Turn on');
  if ([O.YELLOW_BUTTON, O.BROWN_BUTTON, O.RED_BUTTON, O.BLUE_BUTTON].includes(id)) actions.push('Push');
  if (id === O.BELL || id === O.HOT_BELL) actions.push('Ring');
  if (id === O.RAISED_BASKET || id === O.LOWERED_BASKET) actions.push('Raise', 'Lower');
  if (id === O.INFLATED_BOAT) actions.push('Board');
  if (id === O.TUBE) actions.push('Squeeze');
  if (!held) actions.push('Move');
  return actions;
}

// FIND flags guide the original parser's inference of omitted objects; they
// are not hard constraints on explicitly named items. Use those live flags to
// keep common UI actions concise. The unrestricted parser remains available.
export const relations = {
  light:{label:'Light with…',suggestedBy:F.FLAMEBIT,command:(item,target)=>`light ${target} with ${item}`},
  tie:{label:'Tie to…',command:(item,target)=>`tie ${item} to ${target}`},
  inflate:{label:'Inflate with…',suggestedBy:F.TOOLBIT,command:(item,target)=>`inflate ${target} with ${item}`},
  dig:{label:'Dig with…',suggestedBy:F.TOOLBIT,command:(item,target)=>`dig ${target} with ${item}`},
  turn: { label: 'Turn with…',suggestedBy:F.TOOLBIT, command: (item,target)=>`turn ${target} with ${item}` },
  in: { label: 'Put in…', command: (item, target) => `put ${item} in ${target}` },
  on: { label: 'Put on…', command: (item, target) => `put ${item} on ${target}` },
  give: { label: 'Give to…', command: (item, target) => `give ${item} to ${target}` },
  unlock: { label: 'Unlock with…',suggestedBy:F.TOOLBIT, command: (item, target) => `unlock ${target} with ${item}` },
  attack: { label: 'Attack with…',suggestedBy:F.WEAPONBIT, command: (item, target) => `attack ${target} with ${item}` },
};
export const relationsFor=(engine,id)=>Object.entries(relations).filter(([,spec])=>!spec.suggestedBy||engine.flag(id,spec.suggestedBy));

export function visualState(engine) {
  return {
    room: engine.state().room,
    lit: engine.lit(),
    mailboxOpen: engine.flag(O.MAILBOX, F.OPENBIT),
    windowOpen: engine.flag(O.KITCHEN_WINDOW, F.OPENBIT),
    rugMoved: !engine.flag(O.TRAP_DOOR, F.INVISIBLE),
    trapOpen: engine.flag(O.TRAP_DOOR, F.OPENBIT),
    lampOn: engine.flag(O.LAMP, F.ONBIT),
    inventory: engine.inventory().map(item => item.id),
  };
}

export function changedSounds(before, after) {
  const sounds = [];
  if (before.room !== after.room) sounds.push('step');
  if (before.mailboxOpen !== after.mailboxOpen || before.windowOpen !== after.windowOpen || before.trapOpen !== after.trapOpen) sounds.push('wood');
  if (before.rugMoved !== after.rugMoved) sounds.push('scrape');
  if (before.lampOn !== after.lampOn) sounds.push('click');
  if (after.inventory.some(id => !before.inventory.includes(id)) || before.inventory.some(id => !after.inventory.includes(id))) sounds.push('take');
  return sounds;
}
