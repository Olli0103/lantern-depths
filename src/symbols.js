// Named story symbols for interface code.
//
// `docs/story-symbols.json` is the verified identity table between the archived
// release-119 numbering (the canonical IDs used throughout the interface) and the
// pinned ZIL source names. The engine's build adapter translates canonical IDs
// to each executable, so these names work on both builds.
//
//   O.MAILBOX          object or room   (ZIL MAILBOX, WEST-OF-HOUSE → WEST_OF_HOUSE)
//   F.OPENBIT          attribute flag
//   G.WATER_LEVEL      global variable
//   P.STRENGTH         object property
//
// Looking up a name that is not in the table throws, so a typo fails loudly in
// tests instead of silently comparing against `undefined`.
import table from '../docs/story-symbols.json' with { type: 'json' };

const identifier = name => name.replaceAll('-', '_');

function strict(kind, entries) {
  const byName = Object.freeze(Object.fromEntries(entries.map(([id, name]) => [identifier(name), Number(id)])));
  return new Proxy(byName, {
    get(target, key) {
      if (typeof key !== 'string' || key in target || key === 'then' || key === 'toJSON') return target[key];
      throw new Error(`Unknown ${kind} symbol: ${key}`);
    },
  });
}

export const O = strict('object', Object.entries(table.objects));
export const F = strict('flag', Object.entries(table.flags));
export const G = strict('global', Object.entries(table.globals));
export const P = strict('property', Object.entries(table.properties));

// Canonical object ID → symbol name, for data files keyed by name.
const names = Object.fromEntries(Object.entries(table.objects).map(([id, name]) => [Number(id), identifier(name)]));
export const symbolName = id => names[id];

// Resolves a list of object names; unknown names throw via `O`.
export const ids = list => list.map(name => O[name]);
