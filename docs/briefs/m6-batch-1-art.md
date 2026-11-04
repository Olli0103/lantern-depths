# Art brief: milestone 6, batch 1 — twelve environment plates

**For:** an agent with OpenAI gpt-image access (OpenClaw).
**Repository:** `Olli0103/lantern-depths`, base branch `claude/blissful-feynman-46hbd8`.
**Goal:** replace low-resolution quarter-atlas crops with full-resolution
environment paintings. Twelve plates cover 34 rooms: four shared plates for the
forest and maze (26 rooms) and eight single rooms that players visit often.

Read this whole brief before generating anything. Only generate what is listed.

## 1. What a plate is (and is not)

Lantern Depths is an illustrated interface to the original Zork I story. The
original game engine decides everything; the painting only shows the place.

- A plate is a **static environment painting**: architecture, landscape and
  fixed scenery named in the room text below.
- **Never paint movable objects, creatures or people.** Treasures, tools,
  bags, the thief, the cyclops, spirits, boats, lamps and so on are drawn by
  the game as separate layers on top of the plate, and only when the story
  says they are visible. A painted one would be wrong as soon as it is taken.
- **Never reveal anything hidden**: no grating under the clearing, no secret
  doors, no exits the room text does not mention, no landmark that would make
  one maze or forest room distinguishable from another.
- **No readable text, letters, numbers, signs, logos, UI or frames.** An
  inscription is carved, weathered and illegible.
- **No reference to existing Zork, Infocom or other commercial artwork.**
  Original illustration only. Do not ask the model to imitate a named artist.

## 2. Shared style (append to every prompt)

> Production background for a first-person illustrated point-and-click adventure, wide landscape 1536x1024, eye-level view. Original hand-painted storybook fantasy illustration: refined painterly brushwork, earthy wood and stone, restrained brass and ivory accents, warm amber light against muted teal shadows, atmospheric depth, quietly mysterious rather than horrific. Consistent with a series of classic illustrated adventure scenes. The lower quarter of the image is open, walkable ground with no large obstacles, so that separate object layers can be placed there later. No people, no creatures, no movable objects, no readable text, no letters, no UI, no frame, no watermark, no photographic lens effects.

Lighting depends on the room and is given per plate:

- **Lantern-only rooms** (dark in the game): *"Lit only by a warm portable lantern held by the unseen viewer: an amber pool of light in the foreground fading to deep cold teal darkness at the edges and in the distance. No visible lantern, torches, candles or other light sources."*
- **Naturally lit rooms**: use the light described per plate.

## 3. Technical requirements

- Model: the current OpenAI gpt-image model available to you. Record the exact model ID.
- Size **1536×1024**, highest quality setting, PNG output, fully opaque (no transparency).
- One image per plate. You may regenerate up to **3 attempts per plate** (36 generations at most for the batch). Keep every attempt locally; deliver only the chosen one.
- Do not edit, upscale, crop, colour-correct or retouch the output. Deliver it exactly as generated.

## 4. Self-check before accepting an image

Reject and regenerate if any of these is true:

1. A movable object, creature, person, skeleton, body detail or spirit is visible.
2. There is readable text or letter-like marks.
3. The lower quarter is blocked (furniture, boulders, water edge right in front of the viewer) where the plate asks for open ground.
4. A required feature from the plate's checklist is missing or in the wrong place.
5. Shared plates (forest, clearing, dead end, maze): any unique landmark, path sign, distinctive tree, visible exit direction or light hinting at a direction.
6. It looks photographic, 3D-rendered or in a clearly different style from the shared style.

## 5. The twelve plates

Coordinates are percentages of the image (x from left, y from top). They tell
the game where markers and objects sit, so keep features close to them.

### 5.1 `forest-plate-v1` — shared by FOREST_1, FOREST_2, FOREST_3, MOUNTAINS

Room text: *"This is a forest, with trees in all directions."*
Naturally lit: soft, even, diffuse daylight filtering through the canopy, **no sunbeam from any particular side**.
Checklist: dense mature mixed forest surrounding the viewer; no path, no clearing, no house, no distinctive tree or rock; forest floor of leaves and moss across the lower quarter.

Prompt: *Inside a dense old forest with tall trees in all directions and no path. Soft, even, diffuse daylight through the canopy, no direction of sunlight. Mossy roots, ferns and fallen leaves; the ground in the lower quarter is open leaf litter. Nothing distinctive: it should feel easy to get lost here.* + shared style.

### 5.2 `clearing-plate-v1` — shared by CLEARING, GRATING_CLEARING

Room text: *"You are in a small clearing … with a forest surrounding you on all sides."*
Naturally lit: warm afternoon light falling into the clearing from above.
Checklist: a small round grassy clearing surrounded by forest; **no path leading in any particular direction**; the centre-bottom ground (x 35–70 %, y 70–95 %) is plain open earth and grass with nothing on it (no leaves pile, no grating, no stones — the game adds those when the story says so).

Prompt: *A small round clearing in an old forest, surrounded by trees on all sides. Warm late-afternoon light falls into the clearing from above. Short grass and bare earth; the ground in the lower centre is open and plain, with no leaf pile, no metal grating, no stones and no path.* + shared style.

### 5.3 `dead-end-plate-v1` — shared by DEAD_END_1…5 (maze and coal-mine dead ends)

Room text: *"You have come to a dead end."*
Lantern-only.
Checklist: a narrow, rough natural stone passage that ends in a solid rock wall a few metres ahead; no openings, no side passages, no mine timbers, no coal heap.

Prompt: *A narrow underground passage of rough dark stone that ends in a solid rock wall a few steps ahead. No openings, no side passages, no timbers.* + lantern lighting + shared style.

### 5.4 `maze-plate-v1` — shared by MAZE_1…15

Room text: *"This is part of a maze of twisty little passages, all alike."*
Lantern-only.
Checklist: a small junction of several low, twisting stone passages that look alike and curve out of sight; **no feature that makes one maze room different from another**; no skeleton, bones, bag, keys or knife.

Prompt: *A small junction in an underground maze of twisty little passages, all alike: three or four low winding stone tunnels of the same shape curving away out of sight. Identical rough stone everywhere, nothing distinctive. Open stone floor in the lower quarter.* + lantern lighting + shared style.

### 5.5 `treasure-room-v1` — TREASURE_ROOM

Room text: *"This is a large room, whose east wall is solid granite. A number of discarded bags, which crumble at your touch, are scattered about on the floor. There is an exit down a staircase."*
Lantern-only. Viewer faces north: east wall is on the **right**.
Checklist: large rough cave chamber used as a hideout; solid granite wall on the right; a stone staircase going down at the back left; a few old crumbling empty sacks lying flat near the walls (scenery, not loot); the centre floor (x 30–70 %, y 60–95 %) clear. **No person, no chalice, no treasure, no full bag.**

Prompt: *A large underground chamber used long ago as a thieves' hideout: rough rock walls, a solid granite wall on the right, a worn stone staircase leading down at the back left, a few old crumbling empty sacks lying flat near the walls. The centre of the floor is open and bare. No person, no treasure, no full bags.* + lantern lighting + shared style.

### 5.6 `round-room-v1` — ROUND_ROOM

Room text: *"This is a circular stone room with passages in all directions. Several of them have unfortunately been blocked by cave-ins."*
Lantern-only.
Checklist: circular chamber of dressed stone; several dark archways around the curved wall; two or three of them choked with fallen rock; open stone floor in the lower half.

Prompt: *A circular underground room of dressed stone. Dark arched passages open in all directions around the curved wall; two or three of them are choked with fallen rock from old cave-ins. Open stone floor in the lower half.* + lantern lighting + shared style.

### 5.7 `hades-gate-v1` — ENTRANCE_TO_HADES

Room text: *"You are outside a large gateway, on which is inscribed [an inscription]. The gate is open; through it you can see a desolation … Thousands of voices, lamenting some hideous fate, can be heard."*
Naturally lit: a cold, pale, sourceless glow from beyond the gate; dim cavern around it.
Checklist: a huge ancient stone gateway centred in the image, its open arch spanning roughly **x 38–62 %, y 25–80 %**; an illegible carved inscription across the lintel; through the arch a bleak grey desolate landscape fading into mist (no bodies shown, at most indistinct dark rubble in the far distance). **Leave the archway itself empty: the game draws the spirits there.** Haunting, not gory.

Prompt: *A vast ancient stone gateway in a dim cavern, centred in the view, its huge open arch spanning the middle of the image. An illegible weathered inscription is carved across the lintel. Through the empty arch: a bleak grey desolate landscape fading into cold mist. A pale, sourceless glow comes from beyond the gate. Haunting and sorrowful, not gory; the archway itself is empty.* + shared style.

### 5.8 `north-temple-v1` — NORTH_TEMPLE

Room text: *"This is the north end of a large temple. On the east wall is an ancient inscription … Below the prayer is a staircase leading down. The west wall is solid granite. The exit to the north end of the room is through huge marble pillars."*
Naturally lit: dim, solemn light from high above the pillars.
Viewer stands inside the temple facing north.
Checklist: huge marble pillars in the background (the north exit); solid granite west wall on the **left**; on the east wall on the **right**, a carved, illegible inscription panel at about **x 70–85 %, y 30–50 %**, with a stone staircase leading down just below it; polished stone floor; the floor at **x 35–55 %, y 70–85 %** clear (the game places the brass bell there). **No bell, no altar objects.**

Prompt: *The north end of a vast ancient temple seen from inside, facing north: huge marble pillars in the background form the exit. The left wall is solid granite. On the right wall, an illegible carved inscription panel in an unknown script, with a stone staircase leading down just below it. Polished stone floor, open in the lower centre. Dim, solemn light from high above the pillars. No bell, no altar, no objects.* + shared style.

### 5.9 `machine-room-v1` — MACHINE_ROOM

Room text: *"This is a large, cold room whose sole exit is to the north. In one corner there is a machine …"*
Lantern-only.
Checklist: a large bare cold stone room, one exit (a dark doorway) in the back wall; **no machine** — the floor area **x 30–72 %, y 45–92 %** must be empty because the game draws the machine there with its open or closed lid.

Prompt: *A large, bare, cold stone room deep underground, with a single dark doorway in the back wall as its only exit. The floor is empty from the centre to the right: no machine, no equipment, no furniture.* + lantern lighting + shared style.

### 5.10 `sandy-beach-v1` — SANDY_BEACH

Room text: *"You are on a large sandy beach on the east shore of the river, which is flowing quickly by. A path runs beside the river to the south here, and a passage is partially buried in sand to the northeast."*
Lantern-only (an underground river cave).
Viewer faces west towards the river: north is on the **right**, south on the **left**.
Checklist: a broad pale sand beach in the foreground and centre; a fast dark underground river crossing the middle distance; a narrow path along the river leading off to the **left**; a low cave passage half buried in sand on the **right**; the sand at **x 40–80 %, y 75–95 %** clear (a shovel and boats are drawn there by the game). **No boat, no shovel.**

Prompt: *A broad pale sandy beach in an underground river cave, seen facing the river. A fast, dark river crosses the middle distance. On the left, a narrow path follows the riverbank away; on the right, a low cave passage half buried in drifted sand. The sand in the foreground is open and smooth. No boat, no shovel, no objects.* + lantern lighting + shared style.

### 5.11 `forest-path-v1` — PATH (Forest Path)

Room text: *"This is a path winding through a dimly lit forest. The path heads north-south here. One particularly large tree with some low branches stands at the edge of the path."*
Naturally lit: dim green forest light with a few warm shafts.
Checklist: a narrow earthen path running away from the viewer into the forest; one particularly large old tree with low, climbable branches beside the path (left or right third); **no bird's nest or egg visible**; path ground in the lower quarter open.

Prompt: *A narrow earthen path winding away from the viewer through a dimly lit old forest, a few warm shafts of light among green shadows. Beside the path stands one particularly large old tree with thick, low, climbable branches. No bird's nest, no egg, no signs. The path in the foreground is open.* + shared style.

### 5.12 `dam-base-v1` — DAM_BASE

Room text: *"You are at the base of Flood Control Dam #3, which looms above you and to the north. The river Frigid is flowing by here. Along the river are the White Cliffs which seem to form giant walls stretching from north to south along the shores of the river as it winds its way downstream."*
Naturally lit: overcast daylight in a deep river canyon.
Checklist: the massive concrete face of a 1930s-style flood control dam looming high in the background; a cold river flowing past in the middle ground; tall white cliffs along both shores; a rocky river bank in the **left** foreground with the ground at **x 12–48 %, y 78–95 %** clear (a deflated plastic boat is drawn there by the game). No signs or lettering on the dam.

Prompt: *The base of an enormous 1930s-style concrete flood control dam that looms high in the background, seen from downstream in a deep river canyon under overcast daylight. A cold river flows past in the middle ground. Tall white cliffs rise along both shores like giant walls. A rocky riverbank fills the left foreground with open ground. No lettering or signs on the dam, no boats, no people.* + shared style.

## 6. Deliver

1. Create branch `art/m6-batch-1` from `claude/blissful-feynman-46hbd8`.
2. Put each chosen raw PNG at `art-inbox/batch-1/source/<key>.png` (the folder is git-ignored; do not commit PNGs).
3. Write `art-inbox/batch-1/prompts.json` with one entry per key:
   ```json
   {
     "forest-plate-v1": {
       "prompt": "the exact full prompt you sent, including the shared style",
       "model": "exact model ID",
       "size": "1536x1024",
       "quality": "the quality setting used",
       "created": "YYYY-MM-DD",
       "attempts": 2,
       "notes": "why earlier attempts were rejected, if any"
     }
   }
   ```
4. Run `npm ci` (if not done) and then `node scripts/ingest-art.mjs art-inbox/batch-1`.
   It converts every PNG to a pixel-identical lossless WebP master and writes
   `provenance.json`. Fix and re-run until it reports no errors.
5. Commit **only** `art-inbox/batch-1/prompts.json`, `art-inbox/batch-1/provenance.json`
   and the twelve `art-inbox/batch-1/*.webp` files. Do not modify anything else
   (no `src/`, no `public/art/`, no docs).
6. Push the branch and open a draft pull request into `claude/blissful-feynman-46hbd8`
   titled *"Art: milestone 6 batch 1 — twelve environment plates"*. In the
   description, list each plate with its attempt count and one sentence on how
   it meets its checklist. Attach or link a contact sheet if you can.

Integration (choosing marker and floor coordinates, updating `src/rooms.js`,
recording entries in `docs/ART-PROMPTS.md`, browser checks) happens afterwards
and is not part of this brief.

## 7. Stop and report instead of improvising if

- the model refuses a prompt or keeps producing people, creatures or text after three attempts;
- 1536×1024 is not available;
- you would need to change any file outside `art-inbox/batch-1/`.
