// The how-it-works page: runs the eval on the visitor's own device.
import * as R from './rag.js';
import { runRetrievalEval, runGenerationEval } from './evals.js';
import { loadIndex, Model } from './client.js';
import { checkDevice, VARIANTS } from './device.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const store = await loadIndex();
const set = (await (await fetch(new URL('./evals.json', import.meta.url))).json()).questions;
$('n-chunks').textContent = store.chunks.length.toLocaleString();
$('n-docs').textContent = store.docs.toLocaleString();

// Retrieval runs instantly, so it runs on load: these numbers are measured on this device, now.
const ret = runRetrievalEval(R, store.index, set);
const S = ret.summary;
const big = (v, label, weak) => `<div class="${weak ? 'is-weak' : ''}"><b>${v}</b><span>${label}</span></div>`;
$('nums').innerHTML = [
  big(`${S['hit@1 %']}%`, 'right page ranked first'),
  big(`${S['hit@3 %']}%`, 'right page in the top three'),
  big(`${S['extractive answer has the key fact %']}%`, 'quoted answer contains the key fact'),
  big(`${S.test['correctly refused %']}%`, 'off-topic questions refused, on questions the rules never saw', S.test['correctly refused %'] < 80),
].join('');
$('split').innerHTML = ['dev', 'test'].map((k) => `<tr><td>${k === 'dev' ? 'dev (used to pick the rules)' : 'test (never used for tuning)'}</td>${['hit@1 %', 'hit@3 %', 'wrongly refused %', 'correctly refused %', 'extract has key %'].map((m) => `<td class="n">${S[k][m]}%</td>`).join('')}</tr>`).join('');

$('ret-rows').innerHTML = ret.rows.map((r, i) => {
  const res = r.inScope
    ? (r.refused ? '<span class="bad">refused</span>' : r.rank ? `<span class="${r.rank === 1 ? 'good' : ''}">rank ${r.rank}</span>` : '<span class="bad">missed</span>')
    : (r.refused ? '<span class="good">refused</span>' : '<span class="bad">answered</span>');
  return `<tr><td class="n">${set[i].split}</td><td>${esc(r.q)}</td><td class="n">${res}</td><td>${r.inScope && !r.refused ? (r.extractKey ? '<span class="good">yes</span>' : '<span class="bad">no</span>') : ''}</td></tr>`;
}).join('');

// GPT-2 on the eval: only on request, since it downloads the model and takes a minute or two.
$('run-gen').onclick = async () => {
  $('run-gen').disabled = true;
  const dev = await checkDevice();
  const v = VARIANTS[dev.variant || 'wasm'];
  const model = new Model();
  $('gen-status').textContent = `loading GPT-2 on your ${v.device === 'webgpu' ? 'graphics chip' : 'CPU (this will be slow)'}…`;
  model.onprogress = (p) => { if (p.status === 'progress_total' && p.total) $('gen-status').textContent = `downloading GPT-2: ${Math.round((100 * p.loaded) / p.total)}%`; };
  try {
    try { await model.load(v); }
    catch (e) { if (v.device !== 'webgpu') throw e; model.w.terminate(); return location.reload(); }
    $('gen-rows').innerHTML = '';
    // The CPU gets the CPU's smaller window, exactly as on the assistant page.
    const budget = v.device === 'webgpu' ? R.BUDGET : R.CPU_BUDGET;
    const rows = budget === R.BUDGET ? ret.rows : ret.rows.map((r) => {
      if (!r.inScope || r.refused) return r;
      return { ...r, chosen: R.pack(R.search(store.index, r.q, 8).hits, r.q, R.estimate, budget).chosen };
    });
    const gen = await runGenerationEval(R, rows, (prompt) => model.generate(prompt, null, budget.answer).then((m) => m.text), (row) => {
      $('gen-status').textContent = `GPT-2 answered ${$('gen-rows').children.length + 1} questions…`;
      $('gen-rows').insertAdjacentHTML('beforeend', `<tr><td>${esc(row.q)}</td><td>${esc(row.answer || '(nothing)')}</td><td class="n">${Math.round(row.grounding * 100)}%</td><td class="n">${row.key ? '<span class="good">yes</span>' : '<span class="bad">no</span>'}</td></tr>`);
    });
    const G = gen.summary;
    $('gen-status').textContent = `Done on this device: GPT-2 answered ${G.answered} questions. Its own sentence had the key fact ${G['GPT-2 answer has the key fact %']}% of the time, stayed grounded in the passages ${G['GPT-2 answer grounded %']}% of the time, and did both ${G['grounded AND has the key %']}% of the time, at ${G['mean seconds per answer']} s an answer. Compare the quoted answer: ${S['extractive answer has the key fact %']}%.`;
  } catch (e) {
    $('gen-status').textContent = `GPT-2 could not run here: ${e.message}`;
    $('run-gen').disabled = false;
  }
};
