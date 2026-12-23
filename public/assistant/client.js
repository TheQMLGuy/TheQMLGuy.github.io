// The page's handle on GPT-2 (which lives in worker.js) and on the site index. Shared by the
// assistant and the how-it-works page.
import * as R from './rag.js';

export async function loadIndex() {
  const res = await fetch(new URL('./site-index.json', import.meta.url));
  const data = await res.json();
  return { ...data, index: R.buildIndex(data.chunks) };
}

export class Model {
  constructor() {
    this.w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.n = 0;
    this.wait = new Map();
    this.ready = false;
    this.onprogress = () => {};
    this.w.onmessage = ({ data: m }) => {
      if (m.type === 'progress') return this.onprogress(m);
      const p = this.wait.get(m.id ?? 'load');
      if (!p) return;
      if (m.type === 'token') return p.onToken?.(m.text);
      this.wait.delete(m.id ?? 'load');
      if (m.type === 'error') p.reject(new Error(m.message));
      else p.resolve(m);
    };
    this.w.onerror = (e) => { for (const p of this.wait.values()) p.reject(new Error(e.message || 'the model worker failed')); this.wait.clear(); };
  }
  call(msg, onToken) {
    const id = msg.type === 'load' ? 'load' : ++this.n;
    return new Promise((resolve, reject) => { this.wait.set(id, { resolve, reject, onToken }); this.w.postMessage({ ...msg, id }); });
  }
  async load(v) { const m = await this.call({ type: 'load', device: v.device, dtype: v.dtype, file: v.file }); this.ready = true; return m; }
  async count(texts) { return (await this.call({ type: 'count', texts })).counts; }
  generate(prompt, onToken, max) { return this.call({ type: 'generate', prompt, max }, onToken); }
  stop() { this.w.postMessage({ type: 'stop' }); }
}

/**
 * Everything between a question and a prompt: retrieve, decide, budget, build. With the model loaded,
 * token counts are exact (GPT-2's own tokenizer); before that they are estimates.
 */
export async function plan(store, model, question, budget = R.BUDGET) {
  const res = R.search(store.index, question, 8);
  const decision = R.decide(res, R.REFUSE, question);
  if (!decision.answer) return { res, decision };
  let count = R.estimate, exact = false;
  if (model?.ready) {
    // Every passage at every position it could take in the prompt, so pack() works with true counts.
    const texts = [question, ...res.hits.flatMap((h) => res.hits.map((_, p) => R.head(p + 1, h.chunk) + h.chunk.text))];
    const counts = await model.count(texts);
    const known = new Map(texts.map((t, i) => [t, counts[i]]));
    // Exact for whole passages; a passage cut to fit falls back to the estimate, then the prompt is measured.
    count = (s) => known.get(s) ?? R.estimate(s);
    exact = true;
  }
  let { chosen, ledger } = R.pack(res.hits, question, count, budget);
  let text = R.prompt(chosen, question);
  if (exact) {
    // Measure the real prompt and trim the last passage until GPT-2's window has room for the answer.
    for (let i = 0; i < 6; i++) {
      const [n] = await model.count([text]);
      const limit = Math.min(R.WINDOW - budget.answer, budget.passages ? budget.passages + budget.frame + budget.question : Infinity);
      ledger = { ...ledger, total: n, free: R.WINDOW - budget.answer - n };
      if (n <= limit) break;
      const last = chosen[chosen.length - 1];
      const words = last.text.split(' ');
      chosen = [...chosen.slice(0, -1), { ...last, text: words.slice(0, Math.floor(words.length * 0.8)).join(' ') + ' …', cut: true }];
      text = R.prompt(chosen, question);
    }
  } else {
    ledger = { ...ledger, total: R.estimate(text) };
  }
  const extract = R.extract(store.index, chosen, question);
  return { res, decision, chosen, ledger, prompt: text, exact, extract, budget };
}
