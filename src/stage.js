// Living stage: presentation helpers that make the painting the place where the
// player looks and acts. Nothing here reads or changes story state beyond what
// the caller passes in; the original engine stays authoritative.

const STAGE_KEY = 'lantern-depths-stage-view';

// The newest original response, trimmed at a word boundary and never
// paraphrased. The opening entry starts with the publisher banner; the room
// follows the first blank line.
export function latestResponse(history, max) {
  const entry = history.at(-1);
  let text = entry?.text ?? '';
  if (entry && !entry.command) {
    const i = text.indexOf('\n\n');
    if (i > 0) text = text.slice(i + 2);
  }
  return text.length > max ? text.slice(0, max).replace(/\s+\S*$/, '') + '…' : text;
}

// Directions the player has actually travelled from this room, with the names
// of the places they led to. The discovery record is the only source: it never
// contains mazes or ambiguous places, and nothing here reads the exit table or
// infers a reverse route.
export function rememberedWays(discovery, roomId) {
  const ways = new Map();
  if (!discovery.rooms.some(room => room.id === roomId)) return ways;
  for (const route of discovery.routes) {
    if (route.from !== roomId) continue;
    const name = discovery.rooms.find(room => room.id === route.to)?.name;
    if (!name) continue;
    const names = ways.get(route.direction) ?? [];
    if (!names.includes(name)) names.push(name);
    ways.set(route.direction, names);
  }
  return ways;
}

// Marks compass buttons; `buttons` maps a direction ("north", "up", …) to its
// button. Untravelled directions stay neutral and fully usable. Button names
// stay stable; the remembered destination is the accessible description.
export function markRememberedWays(buttons, ways) {
  for (const [direction, el] of Object.entries(buttons)) {
    const names = ways.get(direction);
    el.toggleAttribute('data-travelled', !!names);
    if (names) el.title = `Previously led to ${names.join(' or ')}`;
    else el.removeAttribute('title');
  }
}

// Alternating values restart the arrival animation even when two consecutive
// rooms share one painting and the image never reloads.
export class Arrival {
  count = 0;
  mark(scene, arrived) {
    scene.dataset.arrival = arrived ? (this.count++ % 2 ? 'odd' : 'even') : 'none';
  }
}

// A warm pool of light that follows a fine pointer across lantern-lit rooms.
// It only shades an already visible painting; darkness is handled elsewhere.
export class LanternLight {
  constructor(scene, reduceMotion) {
    const fine = matchMedia('(pointer: fine)');
    const rest = () => this.set(50, 62);
    scene.addEventListener('pointermove', event => {
      if (!fine.matches || reduceMotion() || scene.dataset.lantern !== 'true') return;
      const r = scene.getBoundingClientRect();
      this.set((event.clientX - r.left) / r.width * 100, (event.clientY - r.top) / r.height * 100);
    });
    scene.addEventListener('pointerleave', rest);
    this.scene = scene;
    rest();
  }
  set(x, y) {
    const clamp = v => Math.max(8, Math.min(92, v)).toFixed(1) + '%';
    this.scene.style.setProperty('--light-x', clamp(x));
    this.scene.style.setProperty('--light-y', clamp(y));
  }
}

// Stage view is a per-browser preference. Storage may be unavailable (private
// windows, blocked site data); the default view is then used.
export function storedStageView() {
  try { return localStorage.getItem(STAGE_KEY) === 'on'; } catch { return false; }
}
export function storeStageView(enabled) {
  try { localStorage.setItem(STAGE_KEY, enabled ? 'on' : 'off'); } catch { /* preference only */ }
}
