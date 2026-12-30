// The public-domain pictures (the Flammarion engraving, the Cantino map, Dürer's lute, Hokusai's wave, and the gate
// covers by Rembrandt and Holbein) are
// fetched at build time from museum and archive servers, some at their full size of several thousand pixels. Shown as a
// band or a door on a phone, a picture that large takes long to arrive and fills the phone's memory once decoded.
// So before the site is built, each one is saved again at three widths: 480, 960 and 1600 pixels. The pages offer all
// three (srcset), and the browser takes the smallest that is sharp on that screen. If a picture is missing (as in a
// local build without them) it is skipped; if shrinking fails, the copies are still made, so no picture is ever lost.
import { existsSync, statSync, copyFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'public/images';
const NAMES = ['flammarion-engraving', 'cantino-planisphere', 'durer-draughtsman-lute', 'hokusai-great-wave', 'anatomy-lesson-tulp', 'holbein-ambassadors', 'durer-melencolia'];
const WIDTHS = [480, 960];
const FULL = 1600;
const kb = (f) => Math.round(statSync(f).size / 1024);
const ci = !!process.env.GITHUB_ACTIONS;
const say = (m) => console.log(ci ? `::notice title=Pictures::${m}` : m);

let sharp = null;
try { sharp = (await import('sharp')).default; } catch { say('sharp is not available: the pictures are copied as they are'); }

for (const name of NAMES) {
  const src = join(DIR, `${name}.jpg`);
  if (!existsSync(src)) continue;
  const before = kb(src);
  if (!sharp) { for (const w of WIDTHS) copyFileSync(src, join(DIR, `${name}-${w}.jpg`)); continue; }
  try {
    const jpeg = { quality: 76, progressive: true, mozjpeg: true };
    for (const w of WIDTHS) {
      await sharp(src).rotate().resize({ width: w, height: Math.round(w * 1.4), fit: 'inside', withoutEnlargement: true }).jpeg(jpeg).toFile(join(DIR, `${name}-${w}.jpg`));
    }
    const tmp = join(DIR, `${name}.tmp.jpg`);
    await sharp(src).rotate().resize({ width: FULL, height: FULL, fit: 'inside', withoutEnlargement: true }).jpeg(jpeg).toFile(tmp);
    renameSync(tmp, src);
    say(`${name}: ${before} KB, now ${kb(src)} KB at full size, ${WIDTHS.map((w) => `${kb(join(DIR, `${name}-${w}.jpg`))} KB at ${w}`).join(', ')}`);
  } catch (e) {
    for (const w of WIDTHS) if (!existsSync(join(DIR, `${name}-${w}.jpg`))) copyFileSync(src, join(DIR, `${name}-${w}.jpg`));
    say(`${name}: could not be shrunk (${e.message}); copied as it is`);
  }
}
