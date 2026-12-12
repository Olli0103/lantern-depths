# Lantern Depths in 3D

Use **Menu → Enter 3D view** or visit `/?3d` under the game's base URL. To start
in this view by default, build with `VITE_DEPTH=true npm run build`. Switch back
under **Settings** without reloading. The default repository build still opens
in the illustrated view.

Walk in first person with **WASD** and hold **Shift** to run. Drag or use
the arrow keys to look around. Press **F** for mouse look when the browser
supports pointer lock and **Escape** to release the cursor. On a phone, move
with the left stick and swipe the scene with your other thumb. Press **E**
to interact with the highlighted object, tap a gold diamond or open **Nearby**.
**Reset view** returns you to the current room's starting point.

Walking inside a room does not spend a turn. A doorway or room boundary can
submit a travel command. The story decides whether you pass. On arrival you
start at a new viewpoint. Release and press a movement key again to continue.
For example, from West of House, walk left to reach North of House. The small
gold marker on the compass indicates your heading in the local scene.
Use the compass for specific bearings, including diagonal routes, or press its
center for up, down, in and out. Some exits still require a command or compass.
The player collides with horizontal slices of solid geometry. Movement uses a
local floor for each scene, including the elevated views. The save records
the story location and inventory. Camera coordinates are temporary.

The parser, inventory, journal, undo, map and save manager all operate on the
existing engine. Type / to focus the parser, I for inventory, J for journal
or M for map when outside text entry and buttons.

## Rendering

Three.js supplies primitive meshes, linear colors and camera math. During
motion, WebGL 2 draws the same geometry using a raster shader with procedural
materials, local lights, sky and fog. A lit lamp follows its carrier while
exploring. A software-only browser gets low-resolution ray tracing during
motion. After movement stops, the workers refine shadows and reflections. The custom
C++ kernel in `src/depth/tracer.cpp` runs in WebAssembly in up to four workers.
A bounding volume hierarchy accelerates primary rays, direct-light visibility
rays, ambient occlusion samples and a single reflected ray on wet or mirrored
surfaces. Mist, atmospheric glow and grain are shading effects. This is CPU
ray tracing. It needs no GPU ray tracing extension, server rendering or API key.

The default camera uses 15 local WebP renders for common early states, including
the open and closed mailbox, to avoid repeated tracing. These images came from
the initial scene builders and a native build of the C++ kernel. They predate
the addition of reverse sightlines and interior door frames. No external
paintings were sampled for the geometry. A changed camera or uncached room
traces progressively. Settings → High quality increases the final sample count
for live renders. CPU speed determines how quickly they converge. The renderer
falls back to the existing painted interface if a worker fails. The illustrated
edition remains the reference for detailed sprite states. Objects are filtered
through the existing visibility rules. Darkness hides the entire 3D scene.

## Development

Run `npm ci` in a checkout with the pinned submodule initialized. The runtime
binary and initial views are tracked. To rebuild the binary, install the
`ziglang==0.13.0` Python distribution and run `sh scripts/build-tracer.sh`.
Rebuild cached views with `node scripts/bake-depth.mjs`, or supply keys such as
`front open empty` to rebuild only those images. The rebuild script uses the
WebAssembly target, so floating point differences can affect individual pixels.

Use `npm test` for the engine and low-resolution scene audit. Run
`npm run test:browser` with Playwright Chromium installed for both interfaces.
The depth tests cover desktop, phone layout, camera movement, darkness,
undo, journal, state-preserving view changes, and the seeded winning route.
Every save keeps its original story signature and format. Browser storage
is origin-specific. To move a save to a different host, export and import
it through Saved adventures.
