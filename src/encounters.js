// The troll's state, read from the VM. Combat and randomness remain wholly in
// the original story; a negative (signed) STRENGTH means unconscious.
import { O, P } from './symbols.js';

export function trollState(engine) {
  if (!engine.lit() || !engine.visible(O.TROLL)) return null;
  if (engine.prop(O.TROLL, P.STRENGTH) & 0x8000) return 'unconscious';
  return engine.parent(O.AXE) === O.TROLL ? 'armed' : 'disarmed';
}
