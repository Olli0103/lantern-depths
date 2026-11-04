# Roadmap

`AGENTS.md` makes this file the accepted product goal. Goal 1 (below) is the
completed illustrated-edition baseline and its delivery log; Goal 2 is the
current direction. Completed increments and remaining limitations are recorded
in the delivery log at the end of each goal.

# Goal 2: the scene is the interface

Accepted direction, 2026-11-04. The v1 baseline is faithful and well tested, but
it still reads as a text page with a picture above it: the painting is a static
plate, the reply to a click appears below the fold of attention, the compass
offers twelve identical buttons and a lit lantern does not change the light. Goal
2 makes the painting the place where the player looks, acts and sees results,
then makes the code approachable, then brings every room up to hero-art quality.

Boundaries carried over unchanged: the original engine decides every outcome;
the parser is always available; the journal remains the authoritative record;
no runtime AI, auto-solving, physics or map of unvisited exits; invisible
objects, darkness and closed containers never leak through picture or controls;
reduced motion and keyboard/touch parity are acceptance criteria, not polish.

## 4 — Living stage

Presentation only. No story bytes, adapters or save formats change.

- [x] **Arrival.** A room change fades in from darkness once the new painting has
  decoded. Geometry never animates, previous-room pixels are never shown under a
  new crop, and the effect is off under reduced motion.
- [x] **Lantern light.** In rooms lit only by a light source the player brings, a
  warm pool of light darkens the edges of the painting. It follows the pointer on
  fine-pointer devices and rests in the centre otherwise. It is purely cosmetic:
  markers stay visible and a dark room stays fully concealed.
- [x] **Remembered ways.** The compass marks directions the player has actually
  travelled from the current room and names where they led. Untravelled
  directions remain neutral and usable. Mazes and other ambiguous places stay
  unmarked. Source is the existing discovery record only: no exit-table reads and
  no inferred reverse routes.
- [x] **Stage view.** An opt-in desktop view where the painting fills the window.
  The newest original response appears inside the scene (trimmed, never
  paraphrased); the compass, nearby objects, satchel and journal become overlay
  drawers; the parser dock is unchanged. The choice is remembered per browser.
  Whether it becomes the default is decided after playtesting.
- [x] **Shell fixes.** No duplicated brand label above the painting; the region
  label appears only where a region is named.

Acceptance: every existing guarantee in the browser suites still holds (3:2
paintings, nothing cropped, Look and newest response above the dock in the
default view, darkness concealment, slow image swaps). New browser tests cover
each item in Chromium and WebKit, including reduced motion and a dark room.
Desktop and mobile screenshots are inspected.

## 5 — Contributor-ready structure

Behaviour-preserving, protected by the existing suites.

- [x] One declarative record per room (painting, crop, caption, props, hotspots,
  state variants and labels) instead of the current split across `regions.js`,
  `supporting-regions.js`, `expedition.js`, `dam-region.js`, `props.js` and
  `staging.js`. The generated `regions.js` loses its 96 empty stubs.
- [x] Named story symbols in interface code instead of raw numbers such as
  `room===64&&engine.flag(230,11)`; every name is checked against both builds'
  adapters.
- [x] Split `main.js` into shell, rendering, selection, saves and layout modules
  with readable formatting.
- [x] Decide and document repository weight (161 MB of PNG masters in Git): Git
  LFS or a separate provenance store, without losing the integrated `public/art`
  files AGENTS.md requires.

## 6 — Individual paintings for every room

- [x] Master format for new plates: lossless WebP (see `REPOSITORY-WEIGHT.md`).
- [ ] Teach `prepare-art`, `catalog-art` and the painting fallback to accept `.webp` masters.
- [ ] Batch 1 (twelve plates, 34 rooms): generation brief in `briefs/m6-batch-1-art.md`;
  `scripts/ingest-art.mjs` turns generator PNGs into verified lossless WebP masters.
- [ ] Replace quarter-atlas crops (90 rooms still on 17 atlases, 768×512 per room;
  `node scripts/catalog-art.mjs` reports the current count) with
  individual full-resolution plates, ordered by how often the winning route and
  typical play visit them. Record prompts and provenance as for existing art.
  Forest and maze rooms stay deliberately alike.
- [ ] Add state variants wherever a VM-visible state change is currently only
  narrated.

Still out of scope: a universal Z-machine platform, PWA/service-worker caching,
runtime AI, auto-solving, hidden-exit maps and speculative performance work.

## Goal 2 delivery log

- 2026-11-04: goal accepted after a code, documentation and in-browser review.
  Starting milestone 4.
- Milestone 4 implemented (unreleased): arrival fade, lantern light, remembered
  ways, opt-in stage view and shell fixes, all in `src/stage.js` plus styles; no
  story, adapter or save change. The desktop journal floor dropped from 120px to
  96px so the footer clears the parser dock at 1440×900. Covered by
  `tests/browser/living-stage.spec.js` (also listed for WebKit). Remaining
  limitations: stage view is opt-in until playtested; lantern light does not
  dim with the lamp's remaining power; touch devices get a resting, not a
  following, light; the response in the scene can cover a corner of the
  painting (markers stay above it). WebKit could not be run locally in the
  review environment (browser download blocked); CI runs it.
- Milestone 5 implemented (unreleased), behaviour-preserving:
  - `src/rooms.js` holds one record per room, keyed by ZIL symbol (painting,
    crop, caption, setting, region, ambience, listed objects, markers, floor
    points, mounts). It replaces `regions.js` (96 empty stubs) and
    `supporting-regions.js`, and the room tables in `scenes.js`, `staging.js`,
    `expedition.js` and `dam-region.js`. The four unconditional hero paintings
    moved from `sceneVariant` into their records.
  - `src/symbols.js` exposes `O`, `F`, `G`, `P` from `docs/story-symbols.json`;
    unknown names throw. Interface code, the prop table and CSS selectors
    (`data-object`, `data-room-name`) use names instead of numbers.
  - `main.js` is now wiring only; `src/ui/` has scene, commands, journal,
    saves, settings and layout modules sharing one `app` session object.
  - Equivalence evidence: a fingerprint of all 110 room records plus scene,
    painting, chapter, state notes, visible objects, layers, ambience, actions,
    labels and artwork after each of the 409 winning-route commands was
    identical before and after, on both builds. Node tests (now 53, with
    `tests/rooms.test.js`), the 36-test Chromium suite and the build pass.
  - Repository weight: masters stay in plain Git, partial clone documented,
    follow-ups recorded in `REPOSITORY-WEIGHT.md`.
  Remaining: `props.js`, `layers.js` and `expedition.js` still contain
  per-object placement code rather than data; the PNG fallback still ships in
  the Pages artifact.

# Goal 1 (completed): a fully authored illustrated adventure

Accepted direction, 2026-09-09. The environment is the game, not a decorative header above a list of nouns. Remove interface friction, not mystery. Finish connected regions before widening scope. The acceptance criteria below are implemented for the illustrated edition; final release validation is recorded in VALIDATION.md. The delivery log preserves earlier incomplete increments.

### 1 — Reliability, comfort and delivery (v0.5 implemented)

- [x] Bounded Undo restores the VM, journal and discovered routes together, including repeatable random draws; works after death. Selection and audio do not advance turns.
- [x] Quick save/load remain compatible; add named slots and bounded, validated save import/export with story/build identity; failed import never replaces the current session.
- [x] Parser history with up/down and preserved unfinished draft; no dictionary-wide autocomplete.
- [x] Encode existing source PNGs to WebP for delivery; preserve originals, alpha and geometry. Responsive environment sizes and measured transferred bytes. No unrelated art regeneration.
- [x] Keep the archived story public until rebuilt-story object IDs, flags, globals and saves have a verified build-specific adapter. Do not infer stable symbols from nonunique display names.

Acceptance: original opening and complete 350-point browser route pass; save/Undo recovery and malformed imports tested; desktop/mobile screenshots and actual image delivery inspected.

### 2 — One complete authored region

House → Cellar → Troll → Chasm → Gallery/Studio, including return routes.

- [x] Audit scenery, prop positions, scale and source semantics room by room.
- [x] All puzzle-relevant states visible and consistent with the VM, including closed/open, taken/dropped, concealed/revealed, combat and light.
- [x] Direct image interaction plus accessible keyboard/touch actions; sidebar remains a fallback. Do not suggest puzzle solutions.
- [x] Evaluate an existing lightweight visual placement tool before making a small local coordinate editor. Do not build a general-purpose editor.
- [x] One compact art-direction contract for existing and future materials. See `REGION-STAGING.md`.

Acceptance: the connected region feels deliberately staged; every known unsupported state is recorded, not silently treated as complete. Inspect decoded artwork at rest, on hover/selection and on mobile.

### 3 — Carry this quality through the game

- [x] Work through Dam/Reservoir, Temple, River, Mine and endgame as connected puzzle regions.
- [x] Improve resolution selectively for puzzle-critical scenes; favour state correctness and coherent object lighting over bulk imagery.
- [x] Discovery-only drawn map, sparse ambient/audio cues, no inferred exits or maze solving.
- [x] Validate a source-built release adapter and explicitly resolve old-save compatibility before changing the public story.

Do not start a universal Z-machine platform, PWA/service-worker caching, AI runtime, auto-solving or speculative performance refactors. Revisit platform extraction only with a real second game and individually verified licences.

### Delivery log

- 2026-09-09: goal accepted. Existing source build, whole-world illustrations and full-game tests are foundations, not proof of a fully authored cinematic adaptation. Starting the comfort/delivery increment.

- v0.5 implementation: bounded Undo, command history, three save slots plus legacy quick slot, import/export and WebP derivatives. Source-build migration remains a separate gated task. Next production focus: connected-region staging, not more bulk illustrations.

- v0.5.1: direct scene actions, local container contents, eleven-room placement rules and open trophy-case artwork. The region is not declared complete: unsupported container sprites and crowded placement states are recorded in `REGION-STAGING.md`.

- v0.5.2: real-alpha container atlas; open sack and all bottle water/open states follow VM state in room, inventory and detail. Closing a reused node clears stale atlas styling. Packed shelves and crowded floor staging remain open regional work.

- v0.6: reviewed packed trophy shelves, bounded crowded surface placements; seven-room Dam/Reservoir staging with four gate/water combinations, visible control buttons, maintenance light/leak states and distinct dry-shore perspectives. Discovery sketch uses only saved observed routes, with keyboard-accessible notes and no travel/inferred links. Existing coordinate data and browser inspection remain sufficient for this targeted authoring; a custom editor is deferred. Temple, River, Mine, endgame refinement and source-adapter migration remain open.

- v0.7: Temple/River/Mine/endgame receive explicit captions, hotspot fixtures, authored props and local-container positions; remote basket distinguished, machine switch selectable, candles have actual lit/unlit artwork, region-specific ambience. Full-route tests cover the new presentation. See `EXPEDITION-STAGING.md` for the remaining art corrections and unsupported variants; the entire cinematic art milestone is not marked complete.

### Illustrated edition completion

- All 110 rooms: nonempty authored captions and safe prop surfaces; identical maze/forest scenes retain their ambiguity. Mirror and engraving targets added without revealing paths.
- Targeted hero/state art: altar, iron shaft/chain, lower-shaft basket positions, excavation, Loud Room, broken passage door and final cavern; open treasure containers, ivory torch, open book, silver chalice and lit lamp.
- Source build is now the new-game default with checksum-bound symbolic adapter. Old saves retain their matching archived engine without byte conversion.
- Existing lightweight JSON authoring and browser review were sufficient; no custom coordinate editor or platform project was warranted.
- Intentional boundaries: original parser for wordplay/unusual commands, journal for narrative exceptions; no runtime AI, auto-solve, hidden-exit map or physics simulation. These are the accepted design boundaries, not deferred roadmapped regions.

- Post-v1.0 visual audit: user-reported leaf/grate placement, cross-room image
  flashes and journal clipping corrected. Expanded real-click and per-command
  visual checks are documented in `VALIDATION.md`; prior completion wording is
  not a claim of exhaustive game-state verification.
