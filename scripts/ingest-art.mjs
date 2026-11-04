// Turns generated environment plates into lossless WebP masters with provenance.
//
//   node scripts/ingest-art.mjs art-inbox/<batch>
//
// Reads   <batch>/prompts.json        { "<asset-key>": { prompt, model, size, quality, created, attempts, notes } }
//         <batch>/source/<key>.png    the generator's untouched output (not committed)
// Writes  <batch>/<key>.webp          lossless master, pixel-identical to the source
//         <batch>/provenance.json     hashes, dimensions and the recorded prompt
//
// Fails (exit 1) on a missing source, wrong size, any transparency, or a WebP
// that does not decode to exactly the source pixels.
import sharp from 'sharp';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const batch = process.argv[2];
if (!batch) { console.error('Usage: node scripts/ingest-art.mjs art-inbox/<batch>'); process.exit(1); }
const WIDTH = 1536, HEIGHT = 1024;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const rgba = async bytes => sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

const prompts = JSON.parse(readFileSync(join(batch, 'prompts.json'), 'utf8'));
const provenance = {};
const problems = [];
for (const [key, record] of Object.entries(prompts)) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*-v\d+$/.test(key)) { problems.push(`${key}: name must be lower-case-words-vN`); continue; }
  for (const field of ['prompt', 'model', 'created']) if (!record[field]) problems.push(`${key}: prompts.json lacks "${field}"`);
  const sourcePath = join(batch, 'source', `${key}.png`);
  if (!existsSync(sourcePath)) { problems.push(`${key}: missing ${sourcePath}`); continue; }
  const source = readFileSync(sourcePath);
  const meta = await sharp(source).metadata();
  if (meta.width !== WIDTH || meta.height !== HEIGHT) { problems.push(`${key}: ${meta.width}×${meta.height}, expected ${WIDTH}×${HEIGHT}`); continue; }
  const original = await rgba(source);
  for (let i = 3; i < original.data.length; i += 4) {
    if (original.data[i] !== 255) { problems.push(`${key}: has transparent pixels; environment plates must be opaque`); break; }
  }
  const webp = await sharp(source).webp({ lossless: true, effort: 6 }).toBuffer();
  const decoded = await rgba(webp);
  if (!decoded.data.equals(original.data)) { problems.push(`${key}: WebP is not pixel-identical to the source`); continue; }
  writeFileSync(join(batch, `${key}.webp`), webp);
  provenance[key] = {
    ...record,
    source: { file: `source/${key}.png`, sha256: sha256(source), bytes: source.length },
    master: { file: `${key}.webp`, sha256: sha256(webp), bytes: webp.length, width: WIDTH, height: HEIGHT, encoding: 'sharp lossless WebP, effort 6, pixel-identical' },
  };
  console.log(`${key}: ${(source.length / 1e6).toFixed(2)} MB PNG → ${(webp.length / 1e6).toFixed(2)} MB lossless WebP`);
}
writeFileSync(join(batch, 'provenance.json'), JSON.stringify(provenance, null, 2) + '\n');
if (problems.length) { console.error(problems.map(p => '✗ ' + p).join('\n')); process.exit(1); }
console.log(`${Object.keys(provenance).length} masters ready in ${batch}`);
