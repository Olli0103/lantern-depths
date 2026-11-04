// One record per room: everything the interface shows for a place.
//
// Keys are ZIL room symbols (see src/symbols.js). Fields:
//   region    optional authored region: dam, temple, river, mine, endgame.
//             Supplies the chapter label and enables regional staging.
//   setting   surface | house | underground (underground rooms get the
//             underground vignette and "Beneath the white house" label).
//   ambience  sound bed; dam rooms choose theirs from live dam state.
//   chapter   overrides the region's chapter label.
//   art/cell  painting from public/art; cell picks a quarter of a 2×2 atlas.
//   caption   short authored line under the room name. Never a hint.
//   objects   objects listed by name before the generic visibility scan.
//   hotspots  markers on the painting ({id} or a labelled group of {ids}),
//             in percent of the painting. Only visible objects get a marker.
//   floor     six safe floor points (percent) where loose objects are placed.
//   mounts    untouched objects drawn at a fixed spot: [x, y, width].
//
// Conditional state (open mailbox, drained reservoir, broken mirror, …) lives
// in src/world-state.js and src/presentation.js, which read the VM.
// Forest and maze records are intentionally identical: they must not leak
// navigational landmarks.
export const rooms = {

  // ── The white house ─────────────────────────────────────────────
  ATTIC: { // Attic (187)
    setting: 'house', ambience: 'house',
    art: 'surface-atlas', cell: 1,
    caption: 'Dust settles under the rafters.',
    floor: [[20, 80], [33, 85], [44, 92], [17, 92], [52, 88], [30, 95]],
  },
  KITCHEN: { // Kitchen (27)
    setting: 'house', ambience: 'house',
    art: 'kitchen',
    caption: 'Someone was here before you.',
    objects: ['KITCHEN_WINDOW', 'CHIMNEY', 'SANDWICH_BAG', 'BOTTLE'],
    hotspots: [{ id: 'KITCHEN_TABLE', x: 51, y: 66 }, { id: 'KITCHEN_WINDOW', x: 90, y: 23 }, { id: 'CHIMNEY', x: 55, y: 32 }],
    floor: [[21, 80], [79, 84], [27, 91], [85, 92], [13, 89], [76, 95]],
  },
  LIVING_ROOM: { // Living Room (75)
    setting: 'house', ambience: 'house',
    art: 'living-room',
    caption: 'Ordinary things. Extraordinary possibilities.',
    objects: ['LAMP', 'SWORD', 'RUG', 'TRAP_DOOR'],
    hotspots: [{ id: 'TROPHY_CASE', x: 67, y: 39 }, { id: 'WOODEN_DOOR', x: 10, y: 41 }],
    floor: [[37, 91], [67, 92], [79, 82], [87, 92], [12, 84], [53, 96]],
  },

  // ── Forest, clearings and canyon ────────────────────────────────
  EAST_OF_HOUSE: { // Behind House (85)
    setting: 'surface', ambience: 'outdoors',
    art: 'behind-house-ajar-v2',
    caption: 'There is more than one way into a story.',
    objects: ['KITCHEN_WINDOW'],
    hotspots: [{ id: 'KITCHEN_WINDOW', x: 43, y: 42 }],
    floor: [[55, 88], [66, 83], [43, 92], [73, 91], [32, 87], [58, 95]],
  },
  CANYON_BOTTOM: { // Canyon Bottom (74)
    setting: 'surface', ambience: 'outdoors',
    art: 'canyon-atlas', cell: 2,
    caption: 'The river runs between the canyon walls.',
    floor: [[69, 80], [79, 87], [89, 80], [61, 91], [77, 94], [89, 94]],
  },
  CANYON_VIEW: { // Canyon View (22)
    setting: 'surface', ambience: 'outdoors',
    art: 'canyon-atlas', cell: 0,
    caption: 'The landscape falls away beneath the trees.',
    floor: [[16, 77], [25, 82], [35, 88], [16, 91], [39, 94], [27, 96]],
  },
  CLEARING: { // Clearing (128)
    setting: 'surface', ambience: 'outdoors',
    art: 'forest-atlas', cell: 1,
    caption: 'A break in the canopy.',
    floor: [[29, 82], [42, 88], [56, 82], [70, 89], [22, 94], [57, 95]],
  },
  GRATING_CLEARING: { // Clearing (160)
    setting: 'surface', ambience: 'outdoors',
    art: 'forest-atlas', cell: 1,
    caption: 'A break in the canopy.',
    floor: [[29, 82], [42, 88], [56, 82], [70, 89], [22, 94], [57, 95]],
  },
  FOREST_2: { // Forest (32)
    setting: 'surface', ambience: 'outdoors',
    art: 'forest-atlas', cell: 0,
    caption: 'The trees offer few landmarks.',
    floor: [[36, 81], [49, 88], [62, 85], [72, 91], [26, 93], [55, 95]],
  },
  FOREST_1: { // Forest (87)
    setting: 'surface', ambience: 'outdoors',
    art: 'forest-atlas', cell: 0,
    caption: 'The trees offer few landmarks.',
    floor: [[36, 81], [49, 88], [62, 85], [72, 91], [26, 93], [55, 95]],
  },
  MOUNTAINS: { // Forest (167)
    setting: 'surface', ambience: 'outdoors',
    art: 'forest-atlas', cell: 0,
    caption: 'The trees offer few landmarks.',
    floor: [[36, 81], [49, 88], [62, 85], [72, 91], [26, 93], [55, 95]],
  },
  FOREST_3: { // Forest (221)
    setting: 'surface', ambience: 'outdoors',
    art: 'forest-atlas', cell: 0,
    caption: 'The trees offer few landmarks.',
    floor: [[36, 81], [49, 88], [62, 85], [72, 91], [26, 93], [55, 95]],
  },
  PATH: { // Forest Path (238)
    setting: 'surface', ambience: 'outdoors',
    art: 'surface-atlas', cell: 2,
    caption: 'Branches arch above the forest path.',
    floor: [[41, 79], [51, 86], [64, 91], [32, 90], [47, 94], [70, 84]],
  },
  NORTH_OF_HOUSE: { // North of House (137)
    setting: 'surface', ambience: 'outdoors',
    art: 'north-house',
    caption: 'The woods keep their own counsel.',
    floor: [[39, 84], [54, 88], [65, 82], [28, 90], [72, 90], [46, 94]],
  },
  CLIFF_MIDDLE: { // Rocky Ledge (21)
    setting: 'surface', ambience: 'outdoors',
    art: 'canyon-atlas', cell: 1,
    caption: 'Stone narrows to a ledge.',
    floor: [[18, 77], [29, 82], [39, 88], [20, 93], [47, 94], [34, 96]],
  },
  SOUTH_OF_HOUSE: { // South of House (209)
    setting: 'surface', ambience: 'outdoors',
    art: 'surface-atlas', cell: 0,
    caption: 'Weathered boards face the southern light.',
    floor: [[35, 83], [49, 89], [64, 83], [76, 91], [23, 92], [56, 95]],
  },
  UP_A_TREE: { // Up a Tree (5)
    setting: 'surface', ambience: 'outdoors',
    art: 'surface-atlas', cell: 3,
    caption: 'Leaves move around the high branches.',
    floor: [[54, 80], [62, 76], [71, 71], [78, 66], [48, 84], [85, 62]],
  },
  WEST_OF_HOUSE: { // West of House (64)
    setting: 'surface', ambience: 'outdoors',
    art: 'west-house',
    caption: 'A house at the edge of the unknown.',
    objects: ['MAILBOX', 'ADVERTISEMENT'],
    hotspots: [{ id: 'MAILBOX', x: 21, y: 56 }, { id: 'FRONT_DOOR', x: 63, y: 45 }],
    floor: [[43, 84], [53, 79], [63, 86], [34, 89], [72, 83], [47, 93]],
  },

  // ── The Great Underground Empire ────────────────────────────────
  SMALL_CAVE: { // Cave (62)
    setting: 'underground', ambience: 'passage',
    art: 'caves-atlas', cell: 1,
    caption: 'Rough stone surrounds the descending steps.',
    floor: [[17, 78], [26, 85], [38, 91], [15, 92], [48, 95], [29, 96]],
  },
  TINY_CAVE: { // Cave (176)
    setting: 'underground', ambience: 'passage',
    art: 'caves-atlas', cell: 1,
    caption: 'Rough stone surrounds the descending steps.',
    floor: [[17, 78], [26, 85], [38, 91], [15, 92], [48, 95], [29, 96]],
  },
  CELLAR: { // Cellar (33)
    setting: 'underground', ambience: 'cellar',
    art: 'cellar',
    caption: 'The Great Underground Empire awaits.',
    floor: [[38, 84], [54, 89], [67, 82], [26, 92], [77, 91], [47, 95]],
  },
  CHASM_ROOM: { // Chasm (106)
    setting: 'underground', ambience: 'passage',
    art: 'passage-atlas', cell: 2,
    caption: 'The path follows the edge.',
    floor: [[71, 81], [79, 88], [88, 83], [62, 92], [82, 95], [71, 95]],
  },
  COLD_PASSAGE: { // Cold Passage (139)
    setting: 'underground', ambience: 'passage',
    art: 'passages-two-atlas', cell: 1,
    caption: 'The stone holds the cold.',
    floor: [[35, 80], [45, 86], [57, 91], [31, 94], [67, 94], [48, 96]],
  },
  DAMP_CAVE: { // Damp Cave (25)
    setting: 'underground', ambience: 'passage',
    art: 'caves-atlas', cell: 0,
    caption: 'Water beads on the rock.',
    floor: [[31, 82], [45, 88], [61, 83], [74, 90], [22, 94], [56, 95]],
  },
  DEAD_END_2: { // Dead End (141)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 2,
    caption: 'The passage ends in rough stone.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  DEAD_END_3: { // Dead End (143)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 2,
    caption: 'The passage ends in rough stone.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  DEAD_END_1: { // Dead End (147)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 2,
    caption: 'The passage ends in rough stone.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  DEAD_END_4: { // Dead End (153)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 2,
    caption: 'The passage ends in rough stone.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  DEEP_CANYON: { // Deep Canyon (162)
    setting: 'underground', ambience: 'passage',
    art: 'canyon-atlas', cell: 3,
    caption: 'A deep divide beneath the earth.',
    floor: [[15, 77], [24, 83], [36, 88], [17, 93], [47, 94], [31, 96]],
  },
  EAST_OF_CHASM: { // East of Chasm (247)
    setting: 'underground', ambience: 'chasm',
    art: 'east-chasm',
    caption: 'The darkness has no visible bottom.',
    floor: [[75, 85], [67, 91], [86, 79], [84, 93], [60, 96], [93, 88]],
  },
  EW_PASSAGE: { // East-West Passage (130)
    setting: 'underground', ambience: 'passage',
    art: 'east-west-passage-v2',
    caption: 'Stone narrows around the lamplight.',
    floor: [[49, 85], [60, 91], [36, 91], [72, 86], [24, 94], [54, 96]],
  },
  ENGRAVINGS_CAVE: { // Engravings Cave (69)
    setting: 'underground', ambience: 'passage',
    art: 'caves-atlas', cell: 2,
    caption: 'Old marks cover the cave walls.',
    hotspots: [{ id: 'ENGRAVINGS', x: 48, y: 46 }],
    floor: [[31, 82], [45, 88], [61, 83], [74, 90], [22, 94], [56, 95]],
  },
  GALLERY: { // Gallery (122)
    setting: 'underground', ambience: 'gallery',
    art: 'gallery',
    caption: 'Even the vandals had excellent taste.',
    objects: ['PAINTING'],
    floor: [[48, 83], [61, 89], [32, 90], [74, 81], [83, 92], [53, 95]],
  },
  GRATING_ROOM: { // Grating Room (216)
    setting: 'underground', ambience: 'passage',
    art: 'late-atlas', cell: 3,
    caption: 'A small chamber beneath the grating.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  LOUD_ROOM: { // Loud Room (205)
    setting: 'underground', ambience: 'passage',
    art: 'loud-room-v1',
    caption: 'The ceiling disappears into darkness.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  MAZE_2: { // Maze (19)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_10: { // Maze (34)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_12: { // Maze (42)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_8: { // Maze (50)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_14: { // Maze (51)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_3: { // Maze (54)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_9: { // Maze (81)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_1: { // Maze (104)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_6: { // Maze (134)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_11: { // Maze (152)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_7: { // Maze (158)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_13: { // Maze (161)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_15: { // Maze (170)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_4: { // Maze (193)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MAZE_5: { // Maze (218)
    setting: 'underground', ambience: 'passage',
    art: 'forest-atlas', cell: 3,
    caption: 'Twisting passages, all alike.',
    floor: [[30, 82], [44, 88], [60, 82], [73, 90], [22, 94], [57, 95]],
  },
  MIRROR_ROOM_2: { // Mirror Room (52)
    setting: 'underground', ambience: 'passage',
    art: 'mirror-atlas', cell: 0,
    caption: 'A great mirror fills the wall.',
    hotspots: [{ id: 'MIRROR_2', x: 51, y: 39 }],
    floor: [[29, 82], [43, 88], [60, 82], [74, 90], [22, 94], [57, 95]],
  },
  MIRROR_ROOM_1: { // Mirror Room (110)
    setting: 'underground', ambience: 'passage',
    art: 'mirror-atlas', cell: 0,
    caption: 'A great mirror fills the wall.',
    hotspots: [{ id: 'MIRROR_1', x: 51, y: 39 }],
    floor: [[29, 82], [43, 88], [60, 82], [74, 90], [22, 94], [57, 95]],
  },
  NARROW_PASSAGE: { // Narrow Passage (228)
    setting: 'underground', ambience: 'passage',
    art: 'passages-two-atlas', cell: 0,
    caption: 'The walls draw close around you.',
    floor: [[35, 80], [45, 86], [57, 91], [31, 94], [67, 94], [48, 96]],
  },
  NS_PASSAGE: { // North-South Passage (175)
    setting: 'underground', ambience: 'passage',
    art: 'passage-atlas', cell: 1,
    caption: 'A fork in the silence.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  ROUND_ROOM: { // Round Room (15)
    setting: 'underground', ambience: 'passage',
    art: 'passage-atlas', cell: 0,
    caption: 'Passages lead away into the dark.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  SMELLY_ROOM: { // Smelly Room (93)
    setting: 'underground', ambience: 'passage',
    art: 'caves-atlas', cell: 3,
    caption: 'Still air hangs close to the stone.',
    floor: [[31, 82], [45, 88], [61, 83], [74, 90], [22, 94], [56, 95]],
  },
  STUDIO: { // Studio (220)
    setting: 'underground', ambience: 'studio',
    art: 'studio',
    caption: 'An entire universe. Some assembly required.',
    objects: ['OWNERS_MANUAL', 'CHIMNEY'],
    hotspots: [{ id: 'CHIMNEY', x: 79, y: 55 }],
    floor: [[42, 81], [58, 87], [29, 91], [69, 80], [79, 91], [48, 95]],
  },
  TROLL_ROOM: { // The Troll Room (127)
    setting: 'underground', ambience: 'stone',
    art: 'troll-room',
    caption: 'The walls bear the marks of earlier visitors.',
    objects: ['TROLL', 'AXE'],
    floor: [[30, 85], [74, 86], [43, 93], [83, 92], [20, 93], [63, 96]],
  },
  TWISTING_PASSAGE: { // Twisting Passage (102)
    setting: 'underground', ambience: 'passage',
    art: 'passages-two-atlas', cell: 3,
    caption: 'The rock twists around the passage.',
    floor: [[35, 80], [45, 86], [57, 91], [31, 94], [67, 94], [48, 96]],
  },
  WINDING_PASSAGE: { // Winding Passage (145)
    setting: 'underground', ambience: 'passage',
    art: 'passages-two-atlas', cell: 2,
    caption: 'The passage curves out of sight.',
    floor: [[35, 80], [45, 86], [57, 91], [31, 94], [67, 94], [48, 96]],
  },

  // ── Flood Control Dam #3 and the reservoir ──────────────────────
  DAM_ROOM: { // Dam (178)
    region: 'dam', setting: 'underground',
    art: 'dam-closed-high-v1',
    caption: 'A sleeping machine above the water.',
    objects: ['CONTROL_PANEL', 'BOLT', 'BUBBLE', 'DAM'],
    hotspots: [{ id: 'CONTROL_PANEL', x: 72, y: 59 }, { id: 'BOLT', x: 79, y: 52 }, { id: 'BUBBLE', x: 80.7, y: 41.8 }, { id: 'DAM', x: 30, y: 31 }],
    floor: [[25, 84], [38, 80], [51, 77], [16, 91], [39, 92], [54, 88]],
  },
  DAM_BASE: { // Dam Base (111)
    region: 'dam', setting: 'surface',
    art: 'waterways-atlas', cell: 3,
    caption: 'The Frigid River passes beneath the dam.',
    floor: [[18, 82], [27, 89], [37, 85], [15, 92], [44, 92], [33, 95]],
  },
  DAM_LOBBY: { // Dam Lobby (120)
    region: 'dam', setting: 'underground',
    art: 'dam-atlas', cell: 1,
    caption: 'The last tour left a long time ago.',
    floor: [[32, 82], [47, 88], [63, 82], [22, 91], [75, 90], [50, 95]],
  },
  MAINTENANCE_ROOM: { // Maintenance Room (224)
    region: 'dam', setting: 'underground',
    art: 'dam-maintenance-v1',
    caption: 'Four buttons. A long silence.',
    objects: ['YELLOW_BUTTON', 'BROWN_BUTTON', 'RED_BUTTON', 'BLUE_BUTTON', 'TOOL_CHEST', 'LEAK'],
    hotspots: [{ ids: ['BLUE_BUTTON', 'YELLOW_BUTTON', 'BROWN_BUTTON', 'RED_BUTTON'], label: 'Wall buttons', x: 54.2, y: 33.7 }, { id: 'LEAK', x: 84.5, y: 36 }],
    floor: [[30, 81], [44, 85], [59, 80], [23, 92], [71, 90], [49, 94]],
  },
  RESERVOIR: { // Reservoir (95)
    region: 'dam', setting: 'underground',
    art: 'reservoir-atlas', cell: 2,
    caption: 'Between the two shores.',
    floor: [[32, 85], [46, 90], [59, 83], [23, 93], [70, 91], [50, 95]],
  },
  RESERVOIR_NORTH: { // Reservoir North (191)
    region: 'dam', setting: 'underground',
    art: 'reservoir-atlas', cell: 1,
    caption: 'Wet stone and a stairway north.',
    floor: [[67, 83], [78, 90], [57, 90], [86, 83], [43, 94], [70, 95]],
  },
  RESERVOIR_SOUTH: { // Reservoir South (123)
    region: 'dam', setting: 'underground',
    art: 'reservoir-atlas', cell: 0,
    caption: 'The southern shore of a silent lake.',
    floor: [[24, 84], [37, 90], [49, 86], [14, 92], [61, 92], [43, 95]],
  },

  // ── The old temple ──────────────────────────────────────────────
  SOUTH_TEMPLE: { // Altar (129)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'altar-hero-v1',
    caption: 'A bare altar at the southern end of the temple.',
    hotspots: [{ id: 'ALTAR', x: 51, y: 50 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { CANDLES: [43, 39, 7], BOOK: [56, 40, 10] },
  },
  ATLANTIS_ROOM: { // Atlantis Room (4)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'temple-atlas', cell: 3,
    caption: 'Faded murals remember another world.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { TRIDENT: [49, 78, 19] },
  },
  DOME_ROOM: { // Dome Room (11)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'dome-atlas', cell: 0,
    caption: 'A wooden railing above an immense drop.',
    hotspots: [{ id: 'RAILING', x: 40, y: 67 }],
    floor: [[14, 66], [21, 75], [29, 87], [12, 84], [36, 92], [20, 92]],
  },
  EGYPT_ROOM: { // Egyptian Room (241)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'temple-atlas', cell: 2,
    caption: 'Time rests heavily in this chamber.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { COFFIN: [51, 76, 30] },
  },
  ENTRANCE_TO_HADES: { // Entrance to Hades (38)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'dome-atlas', cell: 2,
    caption: 'A threshold between the living and the dead.',
    hotspots: [{ id: 'GHOSTS', x: 50, y: 48 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  LAND_OF_LIVING_DEAD: { // Land of the Dead (13)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'dome-atlas', cell: 3,
    caption: 'A silence beyond the reach of time.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { SKULL: [79, 80, 8] },
  },
  NORTH_TEMPLE: { // Temple (2)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'temple-atlas', cell: 0,
    caption: 'Marble pillars keep an older silence.',
    hotspots: [{ id: 'PRAYER', x: 77, y: 40 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { BELL: [44, 77, 8] },
  },
  TORCH_ROOM: { // Torch Room (18)
    region: 'temple', setting: 'underground', ambience: 'temple',
    art: 'dome-atlas', cell: 1,
    caption: 'A white pedestal beneath the dome.',
    hotspots: [{ id: 'PEDESTAL', x: 50, y: 68 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { TORCH: [50, 57, 14] },
  },

  // ── The Frigid River ────────────────────────────────────────────
  ARAGAIN_FALLS: { // Aragain Falls (47)
    region: 'river', setting: 'surface', ambience: 'falls',
    art: 'rainbow-atlas', cell: 0,
    caption: 'Spray rises from the falling water.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  END_OF_RAINBOW: { // End of Rainbow (125)
    region: 'river', setting: 'surface', ambience: 'falls',
    art: 'rainbow-atlas', cell: 1,
    caption: 'Mist hangs over the edge of the canyon.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  RIVER_1: { // Frigid River (37)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 0,
    caption: 'The current carries on.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  RIVER_3: { // Frigid River (45)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 0,
    caption: 'The current carries on.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  RIVER_5: { // Frigid River (53)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 0,
    caption: 'The current carries on.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  RIVER_2: { // Frigid River (174)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 0,
    caption: 'The current carries on.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  RIVER_4: { // Frigid River (182)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 0,
    caption: 'The current carries on.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  ON_RAINBOW: { // On the Rainbow (202)
    region: 'river', setting: 'surface', ambience: 'falls',
    art: 'rainbow-atlas', cell: 2,
    caption: 'High above the canyon.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  SANDY_BEACH: { // Sandy Beach (30)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 2,
    caption: 'Sand beneath the white cliffs.',
    floor: [[41, 81], [55, 86], [68, 82], [78, 90], [31, 93], [54, 94]],
    mounts: { SHOVEL: [62, 84, 19] },
  },
  SANDY_CAVE: { // Sandy Cave (155)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 3,
    caption: 'The river sounds distant beneath the stone.',
    hotspots: [{ id: 'SAND', x: 62, y: 80 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { SCARAB: [60, 82, 8] },
  },
  SHORE: { // Shore (40)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'waterways-atlas', cell: 0,
    caption: 'Solid ground beside cold water.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  IN_STREAM: { // Stream (86)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'waterways-atlas', cell: 2,
    caption: 'Close banks beside a quiet current.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  STREAM_VIEW: { // Stream View (67)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'waterways-atlas', cell: 1,
    caption: 'A small stream threads the stone.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  WHITE_CLIFFS_SOUTH: { // White Cliffs Beach (166)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 1,
    caption: 'A narrow margin between cliff and river.',
    floor: [[63, 81], [74, 87], [85, 82], [53, 91], [70, 95], [87, 94]],
  },
  WHITE_CLIFFS_NORTH: { // White Cliffs Beach (184)
    region: 'river', setting: 'surface', ambience: 'river',
    art: 'river-atlas', cell: 1,
    caption: 'A narrow margin between cliff and river.',
    floor: [[63, 81], [74, 87], [85, 82], [53, 91], [70, 95], [87, 94]],
  },

  // ── The coal mines ──────────────────────────────────────────────
  BAT_ROOM: { // Bat Room (235)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-oddities-atlas', cell: 2,
    caption: 'A low ceiling in the darkness.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { JADE: [67, 77, 9] },
  },
  MINE_4: { // Coal Mine (3)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 1,
    caption: 'Narrow passages through the coal.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  MINE_2: { // Coal Mine (90)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 1,
    caption: 'Narrow passages through the coal.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  MINE_3: { // Coal Mine (112)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 1,
    caption: 'Narrow passages through the coal.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  MINE_1: { // Coal Mine (173)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 1,
    caption: 'Narrow passages through the coal.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  DEAD_END_5: { // Dead End (156)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'forest-atlas', cell: 2,
    caption: 'The passage ends here.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { COAL: [50, 83, 17] },
  },
  LOWER_SHAFT: { // Drafty Room (249)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-chambers-atlas', cell: 1,
    caption: 'A draught moves through the shaft.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  GAS_ROOM: { // Gas Room (46)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-oddities-atlas', cell: 0,
    caption: 'Still air in a small chamber.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { BRACELET: [54, 84, 8] },
  },
  LADDER_BOTTOM: { // Ladder Bottom (72)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 3,
    caption: 'The ladder rises into the shaft.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  LADDER_TOP: { // Ladder Top (16)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 2,
    caption: 'A long ladder vanishes below.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  MACHINE_ROOM: { // Machine Room (89)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-chambers-atlas', cell: 3,
    caption: 'An abandoned machine waits in the stone.',
    hotspots: [{ id: 'MACHINE_SWITCH', x: 68, y: 64 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  MINE_ENTRANCE: { // Mine Entrance (188)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mines-atlas', cell: 0,
    caption: 'The workings disappear into coal-dark stone.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  SHAFT_ROOM: { // Shaft Room (245)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'shaft-hero-v1',
    caption: 'A heavy iron chain hangs from the framework.',
    floor: [[17, 82], [28, 90], [69, 88], [82, 80], [77, 94], [16, 93]],
  },
  SLIDE_ROOM: { // Slide Room (31)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-oddities-atlas', cell: 3,
    caption: 'Smooth metal slopes into the dark.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  SQUEEKY_ROOM: { // Squeaky Room (171)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-oddities-atlas', cell: 1,
    caption: 'Small sounds disturb the silence.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  TIMBER_ROOM: { // Timber Room (8)
    region: 'mine', setting: 'underground', ambience: 'mine',
    art: 'mine-chambers-atlas', cell: 0,
    caption: 'Rough timber and a narrow passage.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { TIMBERS: [42, 84, 22] },
  },

  // ── Hidden chambers and the stone barrow ────────────────────────
  CYCLOPS_ROOM: { // Cyclops Room (78)
    region: 'endgame', setting: 'underground', ambience: 'quiet',
    art: 'late-atlas', cell: 0,
    caption: 'Rough walls beneath a heavy ceiling.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  STONE_BARROW: { // Stone Barrow (244)
    region: 'endgame', setting: 'surface', ambience: 'outdoors', chapter: 'THE STONE BARROW',
    art: 'rainbow-atlas', cell: 3,
    caption: 'An ancient threshold at the forest’s edge.',
    hotspots: [{ id: 'BARROW_DOOR', x: 54, y: 53 }],
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  STRANGE_PASSAGE: { // Strange Passage (117)
    region: 'endgame', setting: 'underground', ambience: 'quiet',
    art: 'strange-passage-v2',
    caption: 'A narrow passage through the stone.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
  },
  TREASURE_ROOM: { // Treasure Room (82)
    region: 'endgame', setting: 'underground', ambience: 'quiet',
    art: 'late-atlas', cell: 1,
    caption: 'A hideout carved into the rock.',
    floor: [[30, 82], [44, 88], [59, 82], [73, 89], [21, 92], [56, 94]],
    mounts: { CHALICE: [40, 81, 10] },
  },
};
