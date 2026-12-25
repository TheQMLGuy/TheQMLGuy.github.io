// The assistant page: device check, model loading, and question → retrieve → answer.
import * as R from './rag.js';
import { checkDevice, VARIANTS } from './device.js';
import { loadIndex, Model, plan } from './client.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SUGGEST = [
  'When should I fine-tune instead of using RAG?',
  'Why not use x² as an activation?',
  'Could the context window be split into modules?',
  'What is the Logic Lab?',
];

let store, model = null, variant = null, busy = false;
const storeReady = loadIndex().then((s) => (store = s));

// ---------- 1. The device check ----------
const dev = await checkDevice();
variant = dev.variant;
const c = dev.checks;
const item = (ok, label, value) => `<li class="${ok === null ? '' : ok ? 'ok' : 'no'}"><span class="dot"></span><span>${label}: <b>${esc(value)}</b></span></li>`;
$('checks').innerHTML = [
  item(c.simd, 'WebAssembly SIMD', c.simd ? 'yes' : 'no'),
  item(c.webgpu ? c.f16 : null, 'WebGPU', c.webgpu ? (c.f16 ? 'yes, with 16-bit maths' : 'yes, without 16-bit maths') : 'not available'),
  item(c.memoryGB === null ? null : c.memoryGB >= 4, 'memory', c.memoryGB === null ? 'not reported by this browser' : `${c.memoryGB} GB${c.memoryGB >= 8 ? ' or more' : ''}`),
  item(c.cores === null ? null : c.cores > 2, 'CPU threads', c.cores ?? 'not reported'),
  item(c.freeMB === null ? null : c.freeMB >= 400, 'free browser storage', c.freeMB === null ? 'not reported' : c.freeMB > 10240 ? `${Math.round(c.freeMB / 1024)} GB` : `${c.freeMB} MB`),
  item(c.cached ? true : null, 'GPT-2 already saved here', c.cached ? 'yes, no download needed' : 'no'),
].join('');

const sizeNote = (v) => (c.cached ? 'already saved on this device' : `${v.mb} MB, downloaded once`);
function showVerdict() {
  const v = variant && VARIANTS[variant];
  if (dev.tier === 'search') {
    $('verdict').textContent = "This device can't run GPT-2, so the assistant answers by quoting the site instead.";
    $('load').classList.add('hidden');
    variant = null;
  } else if (variant === 'wasm') {
    $('verdict').innerHTML = 'GPT-2 can run here only on the <b>CPU</b>, which is slow, so answers will quote the site. You can still try GPT-2, with a smaller window.';
    $('load').textContent = `try GPT-2 on the CPU (${sizeNote(v)}, slow)`;
    $('load').disabled = false;
  } else {
    $('verdict').innerHTML = `Yes: GPT-2 will run on your <b>${esc(v.label)}</b>.`;
    $('load').textContent = `load GPT-2 (${sizeNote(v)})`;
    $('load').disabled = false;
  }
  $('why').innerHTML = dev.why.map((w) => `<li>${esc(w)}</li>`).join('');
  // Let the visitor try the other runtime where it exists: the comparison is part of the point.
  const other = variant === 'webgpu' ? 'wasm' : null;
  if (other) {
    $('other-variant').textContent = `use the CPU instead (${VARIANTS[other].mb} MB, slow)`;
    $('other-variant').classList.remove('hidden');
    $('other-variant').onclick = () => { variant = other; $('other-variant').classList.add('hidden'); showVerdict(); };
  }
}
showVerdict();
setMode();

// ---------- 2. Loading GPT-2 ----------
$('load').onclick = async () => {
  const v = VARIANTS[variant];
  $('load').disabled = true; $('other-variant').classList.add('hidden'); $('search-only').classList.add('hidden');
  $('progress').classList.remove('hidden');
  model = new Model();
  const files = new Map();
  model.onprogress = (p) => {
    if (p.status === 'progress' && p.file) files.set(p.file, [p.loaded || 0, p.total || 0]);
    let got = 0, all = 0;
    for (const [l, t] of files.values()) { got += l; all += t; }
    if (all) {
      $('bar').style.width = `${Math.min(100, (100 * got) / all).toFixed(1)}%`;
      $('bar-label').textContent = `downloading ${(got / 1048576).toFixed(0)} of ${(all / 1048576).toFixed(0)} MB`;
    }
    if (p.status === 'ready' || p.status === 'done') $('bar-label').textContent = 'preparing the model…';
  };
  const t0 = performance.now();
  try {
    let m;
    try { m = await model.load(v); }
    catch (e) {
      if (v.device !== 'webgpu') throw e;
      // WebGPU can fail on real hardware for many reasons; the CPU path almost never does.
      $('bar-label').textContent = 'the graphics chip refused, switching to the CPU…';
      model.w.terminate(); model = new Model(); model.onprogress = () => {};
      variant = 'wasm'; m = await model.load(VARIANTS.wasm);
    }
    $('bar').style.width = '100%';
    $('bar-label').textContent = `GPT-2 is ready on your ${variant === 'webgpu' ? 'graphics chip' : 'CPU'}, loaded in ${((performance.now() - t0) / 1000).toFixed(1)} s.`;
    $('load').textContent = 'GPT-2 loaded';
  } catch (e) {
    model = null;
    $('bar-label').textContent = `GPT-2 could not load here (${e.message}). Answers will quote the site instead.`;
    $('load').disabled = false; $('load').textContent = 'try again';
  }
  setMode();
};
$('search-only').onclick = () => { $('search-only').classList.add('hidden'); setMode(true); $('q').focus(); };

function setMode(searchOnly) {
  $('mode').textContent = model?.ready ? `GPT-2 answers, on this device's ${variant === 'webgpu' ? 'graphics chip' : 'CPU'}` : searchOnly || dev.tier !== 'full' ? 'quoting the site, no model' : 'until GPT-2 loads, answers quote the site';
}

// ---------- 3. Asking ----------
$('chips').innerHTML = SUGGEST.map((s) => `<button type="button" class="chip">${esc(s)}</button>`).join('');
$('chips').onclick = (e) => { if (e.target.matches('.chip')) { $('q').value = e.target.textContent; $('ask').requestSubmit(); } };
$('q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('ask').requestSubmit(); } });
$('stop').onclick = () => model?.stop();

$('ask').onsubmit = async (e) => {
  e.preventDefault();
  const q = $('q').value.trim();
  if (!q || busy) return;
  busy = true; $('go').disabled = true;
  await storeReady;
  const card = document.createElement('article');
  card.className = 'qa';
  card.innerHTML = `<p class="qa-q">${esc(q)}</p><div class="qa-body"><p class="fine">searching the site…</p></div>`;
  $('answers').prepend(card);
  const body = card.querySelector('.qa-body');
  try {
    const p = await plan(store, model, q, model?.ready && variant === 'wasm' ? R.CPU_BUDGET : R.BUDGET);
    if (!p.decision.answer) {
      const near = p.res.hits.slice(0, 3);
      body.innerHTML = `<p class="refusal">This site doesn't cover that, so I won't guess: ${esc(p.decision.why)}.</p>` +
        (near.length && p.decision.why.indexOf('now') < 0 ? `<div class="qa-block"><span class="qa-label">closest pages, in case they help</span><ol class="sources">${near.map(srcItem).join('')}</ol></div>` : '');
      return;
    }
    body.innerHTML = answerHTML(p);
    if (model?.ready) await runGPT2(p, body);
  } catch (err) {
    body.innerHTML = `<p class="refusal">Something went wrong: ${esc(err.message)}</p>`;
  } finally {
    busy = false; $('go').disabled = false; $('stop').classList.add('hidden');
  }
};

function srcItem(h, i) {
  const ch = h.chunk;
  return `<li value="${i + 1}"><a href="${esc(ch.url)}">${esc(ch.title)}</a>${ch.kind === 'debate' ? ` <span class="sec">· ${esc(ch.section)}</span>` : ''}</li>`;
}

function answerHTML(p) {
  const quote = p.extract.length
    ? p.extract.map((x) => `${esc(x.s)}<sup><a href="#" data-cite="${x.cite}">${x.cite}</a></sup>`).join(' ')
    : 'The passages below match the question, but no single sentence answers it.';
  const L = p.ledger, W = R.WINDOW;
  const seg = (cls, n, label) => (n > 0 ? `<span class="${cls}" style="width:${((100 * n) / W).toFixed(2)}%" title="${label}: ${n} tokens">${label}</span>` : '');
  const frame = Math.max(0, (L.total ?? L.frame + L.question + L.passages) - L.question - L.passages);
  const ansT = p.budget.answer;
  const free = Math.max(0, W - ansT - (L.total ?? 0));
  return `
    <div class="qa-block"><span class="qa-label">from the site</span><p class="qa-quote">${quote}</p></div>
    <div class="qa-block gen ${model?.ready ? '' : 'hidden'}"><span class="qa-label">GPT-2, reading those passages <span class="badge" data-badge>writing…</span></span><p class="qa-gen is-typing" data-gen></p></div>
    <div class="qa-block"><span class="qa-label">sources</span><ol class="sources">${p.chosen.map(srcItem).join('')}</ol></div>
    <details class="saw"><summary>what GPT-2 saw: ${L.total ?? '~'}${p.exact ? '' : ' (estimated)'} of its 1,024 tokens</summary>
      <div class="budget" role="img" aria-label="Token budget">
        ${seg('b-frame', frame, 'frame')}${seg('b-pass', L.passages, `${p.chosen.length} passages`)}${seg('b-q', L.question, 'question')}${seg('b-ans', ansT, 'answer')}${seg('b-free', free, 'free')}
      </div>
      <div class="budget-key"><span>passages ${L.passages}</span><span>question ${L.question}</span><span>instructions ${frame}</span><span>kept for the answer ${ansT}</span><span>unused ${free}</span>${p.chosen.some((x) => x.cut) ? '<span>last passage cut to fit</span>' : ''}</div>
      <pre>${esc(p.prompt)}</pre>
    </details>`;
}

async function runGPT2(p, body) {
  const el = body.querySelector('[data-gen]'), badge = body.querySelector('[data-badge]');
  $('stop').classList.remove('hidden');
  let raw = '';
  const out = await model.generate(p.prompt, (t) => { raw += t; el.textContent = R.trimAnswer(raw) || '…'; }, p.budget.answer);
  const ans = R.trimAnswer(out.text);
  const g = R.grounding(ans, p.chosen);
  el.classList.remove('is-typing');
  el.textContent = ans || '(GPT-2 wrote nothing useful)';
  const ok = ans && g >= R.GROUNDED;
  if (!ok) el.classList.add('is-drift');
  badge.className = `badge${ok ? ' is-good' : ''}`;
  badge.textContent = `${Math.round(g * 100)}% supported by the passages${ok ? '' : ': drifted, so ignore it'} · ${out.tokens} tokens in ${(out.ms / 1000).toFixed(1)} s`;
}

// Citation numbers scroll to their source.
$('answers').addEventListener('click', (e) => {
  const a = e.target.closest('[data-cite]');
  if (!a) return;
  e.preventDefault();
  const li = a.closest('.qa').querySelectorAll('.sources')[0]?.children[a.dataset.cite - 1];
  li?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  li?.querySelector('a')?.focus();
});
