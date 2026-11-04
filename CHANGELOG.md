# Changelog

## Unreleased — Contributor-ready structure (Goal 2, milestone 5)

No change to what players see; the full winning route produces identical scenes, layers, labels and actions on both builds.

- **One record per room** in `src/rooms.js`, keyed by story symbol, replaces room data spread across six files (including the generated `regions.js` with 96 empty stubs).
- **Named story symbols** (`src/symbols.js`): `O.MAILBOX`, `F.OPENBIT`, `G.WATER_LEVEL` instead of raw numbers; unknown names throw. CSS addresses objects as `[data-object="RUG"]`.
- **`main.js` split** into `src/ui/` modules for scene, commands, journal, saves, settings and layout.
- **Repository weight decision** in `docs/REPOSITORY-WEIGHT.md`; partial clone documented in the contributor guide.
- New `tests/rooms.test.js` checks symbols, every room record on both builds, and that forest/maze records stay identical.

## Unreleased — Living stage (Goal 2, milestone 4)

- **Stage view** (desktop, opt-in, remembered per browser): the painting fills the window (1002×668 instead of 690×460 at 1440×900), the newest original response appears inside the scene with the command that caused it, and the journal opens as a drawer from the response, the Journal button or Escape to close.
- **Arrival:** a new room fades in from darkness once its painting has decoded. Only opacity animates; geometry, crops and concealment rules are unchanged. Off under reduced motion.
- **Lantern light:** rooms lit only by a light the player brings get a warm pool of light that darkens the edges and follows a mouse pointer. Markers stay above it; darkness remains fully concealed.
- **Remembered ways:** compass directions actually travelled from the current room are marked and name their destination. Built only from the existing discovery record: no exit-table reads, no inferred return routes, mazes and the forest stay unmarked.
- **Shell:** the region label above the painting no longer repeats the title; the desktop journal's minimum height lets the footer clear the parser dock at 1440×900.
- New `tests/browser/living-stage.spec.js` (Chromium and WebKit configuration). No change to story files, adapters or save format.

## 1.1.1 — Responsive desktop journal (2026-09-10)

- Desktop journal fills spare vertical space using actual scene, status and command-dock geometry; resizes with the window.
- Keeps a readable minimum on short windows and leaves mobile journal behavior unchanged.
- Regression coverage includes tall/narrow windows, resizing, scroll stability and returning to mobile.

## 1.1.0 — First-session polish (2026-09-10)

- Desktop and tablet paintings now scale to the window height (3:2 kept, nothing cropped) so the scene footer, Look control, the journal and the newest response are visible above the parser dock on 768–1080px-tall windows. Previously the opening prose and the first response were below the fold at 1280×720, 1440×900, 1600×900 and 1920×1080. The rail keeps to roughly 30% of the painting width; 720px-tall windows keep a 380px painting and scroll.
- Quick Load and named-slot Load push the replaced session onto the Undo history instead of clearing it. A misclick on Load (which sits beside Save) is reversed with Undo; Undo then continues through the restored session as before. File import still starts a fresh session with no Undo history.
- Common item-relation buttons use the original grammar's `FIND` flags, read live from the VM: **Light with…** uses FLAMEBIT, **Attack with…** WEAPONBIT, **Dig / Unlock / Inflate / Turn with…** TOOLBIT. A leaflet offers Tie/Put in/Put on/Give only; a matchbook gains Light with… once the engine lights it. FLAMEBIT, TOOLBIT and WEAPONBIT were added to `docs/story-symbols.json` after matching object sets on both builds (`tests/relations.test.js`).
- `FIND` flags are inference preferences, not hard parser restrictions. The full parser remains unrestricted. Opening attribution remains in scrollback while the first room description is initially visible.
- Desktop scene popover sits below and beside its marker so an opened container stays visible; the hover label is suppressed while the popover names the object. Markers "arrive" once per newly lit room (off under reduced motion). West of House mailbox marker moved onto the box.
- Mobile shows the newest original response (trimmed, never paraphrased) beneath the painting with a tap-through to the journal, so a click has a visible reply without leaving the scene. Desktop is unchanged.
- `package.json` declares `engines.node >=22.12`.
- Added `tests/browser/recovery.spec.js` (layout at 1366×768, 1440×900, 1600×900, 1920×1080, 1280×720; reversible quick and slot Load) and `tests/browser/first-session.spec.js` (grammar-gated relations, popover clearance, marker arrival, mobile peek) to the Chromium and WebKit suites. Help text updated.

## 0.2.0 — The living white house

- Added generated object art for the lantern, leaflet, sword, sack, bottle, rug and two trapdoor states.
- Added mailbox/window state paintings. Objects disappear when taken; known dropped items appear on the floor. Moving the rug reveals the hidden trapdoor without exposing it beforehand.
- Added contextual physical verbs and two-step inventory targeting using the existing parser grammar, with Escape to cancel.
- Added opt-in low-volume procedural sound, a volume control, journal text sizing and reduced-motion controls. Failed commands do not trigger successful-action sounds.
- Kept the original interpreter, story executable, puzzle logic and v0.1 save format unchanged.
- Added route-level tests for visual discovery, taking/dropping/restoring props, closed-container concealment, targeting without consuming turns, sound controls and state variants.

Remaining: complete world art, further object-state variants, full-game validation and reproducible ZIL compilation. This is not a finished remake.

## 0.1.0 — First playable prototype

- Pinned the MIT-released upstream source and ran its archived executable through ifvms.
- Added six environment paintings, compass, object controls, parser, inventory and browser-local saves.
- Published the public GitHub repository and GitHub Pages demo.
