// The assistant's eval, run in Node with the same code the page runs (public/assistant/rag.js).
//
//   node tools/assistant_eval.mjs            retrieval, refusal and the extractive answer
//   node tools/assistant_eval.mjs --sweep    also print the refusal-threshold sweep
//
// GPT-2's own answers are measured in the browser, on the visitor's device: open
// /assistant/how-it-works/ and press "run the eval here". That run uses this file's metrics too.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from '../public/assistant/rag.js';
import { runRetrievalEval, sweep } from '../public/assistant/evals.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = R.buildIndex(JSON.parse(fs.readFileSync(path.join(root, 'public/assistant/site-index.json'), 'utf8')).chunks);
const set = JSON.parse(fs.readFileSync(path.join(root, 'public/assistant/evals.json'), 'utf8')).questions;

const res = runRetrievalEval(R, index, set);
for (const r of res.rows) {
  const mark = r.inScope ? (r.rank === 1 ? 'hit@1' : r.rank ? `hit@${r.rank}` : 'MISS ') : (r.refused ? 'refused' : 'ANSWERED');
  console.log(`${mark.padEnd(8)} ${r.inScope ? (r.refused ? 'REFUSED ' : '        ') : ''}${r.q}`);
  if (r.inScope && r.extractKey === false) console.log(`         extract missed the key: ${r.extract.slice(0, 140)}`);
}
console.log('\n' + JSON.stringify(res.summary, null, 1));
if (process.argv.includes('--sweep')) console.table(sweep(R, index, set));
