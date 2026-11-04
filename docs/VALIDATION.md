# Full-game validation

`scripts/full-game.mjs` drives the archived release 119 reference using only parser commands and a test-only random seed (8). It completes the game with 350 points, reads the ending inside the barrow, and exits through the original QUIT prompt. The validated route currently contains 409 commands and 414 game moves; wait and combat semantics are owned by the original engine.

Route planning reference: [Eristic's Zork I walkthrough](http://www.eristic.net/games/infocom/zork1.html), plus the pinned original source. The repository stores executable command facts, not the third-party walkthrough prose. The full integration route covers all treasure categories, troll and thief combat, the Cyclops escape, dam/drainage, temple ritual, river/boat, coal/diamond machine, egg/canary and final barrow. Random outcomes under other seeds may differ; this is not proof that every possible path or death has been validated.

`tests/fixtures/winning-route.json` is emitted by the successful run. The browser integration test replays it through normal controls and includes a mid-game Save → Reload → Load. Its deterministic seed is injected only into the test browser, never into the distributed game. The build-specific adapter now normalises compiled object numbering; both builds are compared turn by turn along the entire route.

Visual coverage and parser completion are separate gates. A successful full playthrough does not mean all rooms, props and alternative states have finished artwork. Do not mark a region visually complete merely because this route passes.

## v0.7 regression gate

38 engine/integrity tests, 20 browser tests and production build passed locally. Additional full-route assertions check temple mounting, hidden machine contents, remote basket contents, buried scarab and carried buoy contents. Browser test selects a filled basket normally (no forced clicks), checks Undo, lit-candle save/load, switch keyboard focus and mobile controls. Screenshots reviewed for altar, pedestal, shaft, drafty room, machine, beach/cave and treasure chamber.

## Illustrated edition release gate

- Both exact binaries: 250 object symbols, initial parents/flags, full-route score/moves/location/inventory/visibility/state/placement equality; 1,296 directional parser attempts covering 108 reachable rooms.
- All 110 room objects: environment present, caption nonempty, explicit safe surface profile. Shared maze/forest profiles preserve ambiguity.
- Source-fidelity states: open/closed coffin and egg, permanently open book, ivory torch, silver chalice, lit lamp, lower/raised basket and chain, excavation and collapse/restore, ending caller/PC and Undo. Alpha channels and production manifest checks cover shipped assets.
- Parser labels: 91 discovered object labels tested from isolated real states. Corrected egg, nest and ghosts labels; tests never advance the retained reference route.
- Browser: an actual retail save survives source-default startup, movement, save, reload and New game; source and retail saves are never relabelled. New artwork is decoded at rest and hover, container contents remain separately selectable, mobile controls remain usable, and final Undo restores the correct scene.
- Fresh double source build matches the shipped source image and regenerated adapter. Public release requires the complete node/browser/build CI plus live read-back.

This is a completed illustrated-adventure baseline within the accepted parser-first rules. It is not exhaustive state-space verification or animation of every prose response. No player-facing claim of mouse-only completion is made.

### Local release evidence — 2026-09-09

47 engine/integrity tests and 22 browser tests passed (69 total); production build succeeded. A fresh pair of ZILF builds produced the exact shipped source hash and the adapter registry passed regeneration checking. Stable desktop/mobile screenshots were reviewed for altar, open coffin, excavation, baskets and ending. Deployment and live evidence are recorded in the GitHub release after publication.

### Post-release visual regression audit — 2026-09-09

The user reported leaves remaining under the revealed grate, flashes of a previous
room's atlas during image changes, and a clipped journal. These exposed gaps in
v1.0's visual acceptance; the earlier completion label did not establish all
rendered transitions as correct.

Corrections:
- Leaves use the VM's revealed-grate state to move beside, rather than beneath,
  the grate. Taking, dropping elsewhere, returning, Undo and Save/Load are checked.
  A duplicate grate layer has also been removed.
- Room art and its crop are concealed until the requested image decodes. A request
  identity rejects late completions after further movement/darkness. Object
  overlays are withheld with their room; reused props no longer slide between
  unrelated room positions. A delayed atlas-to-hero test runs with motion enabled.
- The journal's grid item can shrink, prose wraps at narrow widths, and a long new
  response starts at its beginning rather than being scrolled halfway through.
  Widths 360, 390, 768, 880, 1100, 1440 and 1800 are exercised with extra-large text.

The 409-command / 350-point browser route now checks every command for duplicate
layers, carried objects still drawn in the room, entirely offscreen props and
horizontal journal/page overflow. At newly encountered named rooms it clicks
unobscured scene targets and every Nearby item, checking the action panel. Seventy
distinct named views were captured and reviewed as a contact sheet; repeated
maze/forest names are not counted as unique rooms. Existing tests separately
exercise actual actions, containers, death/Undo, combat, darkness and old saves.
This is a full winning-route and targeted regression audit, not an exhaustive
claim about all combinations of Zork commands or every random outcome.

Do not run `prepare`/build concurrently with browser tests against Vite dev: its
file writes can trigger reload and reset a route. For an immutable build or live
read-back, set `LANTERN_TEST_URL` (with a trailing project slash for GitHub Pages).
The full-game and visual-regressions specs support that project-relative URL.

The additional room audit explores only parser directions from real route
checkpoints and restores all 108 reachable room states in the browser. It checks
actual image decoding, darkness concealment, unique layers, journal width, and
the ceiling-mounted grate from below. The grate is emitted once, at the correct
anchor on either side. All 47 node tests, the 25-test production suite, and the
additional 108-room browser audit passed locally (73 distinct tests overall).
The changed grate path and three reported regressions were rechecked on the
final production build; build and browser runs were serialized.

### Responsive UI redesign

See [responsive UI evidence](RESPONSIVE-UI.md). The full Chromium suite now has
27 tests and the focused WebKit suite has 9. Existing 47 engine tests remain
unchanged. Desktop keyboard selection, mobile menu/journal access, sheet bounds,
44px action targets, old saves, darkness, slow image transitions and the complete
350-point route remain checked. A physical-iPhone software-keyboard test is not
claimed; WebKit emulation cannot establish that result.

### Desktop fit and recoverable Load — 2026-09-10

Manual play on the previous build (Chromium 141, 1440×900) showed the journal
starting at y=904 and the first response "Opening the small mailbox reveals a
leaflet." invisible without scrolling; at 1280×720 the fixed dock covered the
bottom of the painting and the Look control was off-screen. The painting now
scales to window height (see RESPONSIVE-UI.md). Quick Load previously cleared
the Undo history without confirmation; it is now reversible.

Evidence on this tree: 47 node tests, 29 Chromium browser tests (including
the new `recovery.spec.js`) and the production build passed locally using a
system Chromium 141 binary because the Playwright browser download was not
reachable; `npm run build:source` and `npm run verify:source` reproduced the
shipped source hash. WebKit was not run in this environment and remains
`needs_evidence` for this change until CI runs it.

### Grammar-gated relations, popover clearance, mobile peek — 2026-09-10

FLAMEBIT (25), TOOLBIT (28) and WEAPONBIT (29) were bound by matching each
source flag's object set against every retail bit; each had exactly one match
(`tests/relations.test.js` re-checks identity for all 250 objects). 49 node
tests, 31 Chromium browser tests (adds `first-session.spec.js`) and the
production build passed locally on Chromium 141. WebKit remains `needs_evidence`
for these changes until CI runs it.


### Fable bundle review and v1.1.0 — 2026-09-10

Reviewed bundle tip `07c4a3f` (two commits based on `1f26901`). Original
contributor commits are preserved. Review corrections:

- The marker-arrival dataset had no animation rule. Added a short animation
  gated on decoded room artwork; Chromium and WebKit assert the animation
  exists and that reduced-motion disables it.
- Height fitting alone left the initial room prose below the publisher banner.
  Render the opening banner separately in scrollback, without changing saved
  journal text; assert the initial room paragraph is visible in the journal.
- `FIND` flags are preferences for inferring omitted parser objects, not hard
  restrictions on explicit commands. Corrected implementation comments and
  documentation. Common-action filtering stays UI-only; a real-command test
  verifies an explicit non-weapon combination reaches the original response.
- Added a real-route test for match lighting and restoring its live flag on both
  story builds. Synced package and lockfile version/Node metadata.

Local final evidence: 50 Node tests, 31 Chromium browser tests and 13 WebKit
browser tests passed against the unchanged production preview. Coverage
includes the 350-point route, 108 reachable-room checkpoints, quick/slot Load
recovery, existing save/import checks, darkness, long journal responses and
slow image transitions. Production build and source rebuild/adapter verification
passed; story checksum remains
`e21b4e04a078349e9bbcc8d6a324c5d01ffc3f16db1e8c9c0f32294c01794b58`.
Desktop and mobile opening/selected-mailbox screenshots were visually inspected.
Physical iPhone keyboard/browser chrome remains unverified.

### Living stage (Goal 2, milestone 4)

`tests/browser/living-stage.spec.js` adds four tests: arrival animation restarts
per room, never alters painting geometry and is removed by reduced motion;
lantern light appears only with a carried light, follows the pointer, resets on
leave and disappears with darkness (layers and markers empty); the compass marks
only recorded routes, follows Undo and stays unmarked in the forest and
clearing; stage view keeps 3:2, Look above the dock, no horizontal overflow at
1024–1920px, the response inside the painting, a drawer journal and the stored
preference, while phones keep the existing peek. Local run: 50 node tests, 36
Chromium browser tests and the production build passed. The WebKit browser
binary could not be downloaded in the review environment, so the WebKit suite
is left to CI.
