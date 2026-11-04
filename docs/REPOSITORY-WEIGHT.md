# Repository weight: decision record

Decided 2026-11-04 (Goal 2, milestone 5).

## Situation

- `public/art/` holds 61 PNG masters, about 161 MB. The Git pack is about the
  same size (162 MB): history adds little, because masters are rarely
  rewritten. Every master is referenced by the interface (the dam plates by a
  name pattern in `src/dam-region.js`).
- `npm run prepare` derives WebP variants into `public/art/webp/` (ignored by
  Git). Browsers load those; the PNG is only the `<img>` fallback.
- `npm run build` copies all of `public/`, so the GitHub Pages artifact carries
  both the PNG masters and the WebP variants (about 194 MB in `dist/art`).
- Milestone 6 plans individual plates for 90 atlas rooms. At the current
  size, that would add roughly 250–300 MB of PNG masters.

## Decision

1. **Keep the masters in plain Git for now.** `AGENTS.md` requires the actual
   files in `public/art`, and the build derives every delivered image from
   them. Git LFS is not adopted: its free bandwidth quota is consumed by every
   CI checkout of the full art set and would soon block the
   verification workflow, and forks would need LFS set up just to build.
2. **Contributors may use a partial clone** (`--filter=blob:none`), which
   fetches only the blobs of the checked-out commit. It is documented in
   `CONTRIBUTING.md`.
3. **New masters are lossless WebP** (decided by the project owner,
   2026-11-04). The generator's original output is converted losslessly, and
   both hashes (original output and stored master) are recorded with the
   prompt. Existing PNG masters are not recompressed, because their recorded
   hashes are provenance. Before the first WebP master lands, `prepare-art`,
   `catalog-art` and the painting fallback (`src/painting.js`, `src/art.js`)
   must accept a `.webp` master, with a test.
4. **Follow-up (behaviour change, separate increment):** point the painting
   fallback at the largest WebP variant and leave PNG masters out of the Pages
   artifact. That shrinks every deployment by about 160 MB. It changes what
   very old browsers receive, so it needs its own test and release note.

## Revisit when

- the art set passes about 500 MB, or a clone or CI checkout becomes the
  slowest step of contributing; or
- GitHub changes LFS quotas or Pages artifact limits; or
- a separate provenance store with stable URLs and hashes becomes available
  without paid services or credentials.
