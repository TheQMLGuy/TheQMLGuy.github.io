// The retrieval half of the assistant: search, context budgeting, the prompt, refusal and grounding.
// Pure functions with no imports, so the browser page and the Node eval (tools/assistant_eval.mjs)
// run exactly the same code.

// ---------- Words ----------
const STOP = new Set(('a an and are as at be been but by can could did do does doing for from had has have how i if in ' +
  'into is it its just me more most my no not of on or our so some such than that the their them then there these they ' +
  'this those to too up us was we were what when where which while who whom why will with would you your about also ' +
  'any each other only own same very s t don should now get got one use used using like says say said tell me know whose').split(' '));

/** Fold a word to a rough stem, so "embeddings" finds "embedding" and "trained" finds "training". */
const STEMS = new Map();
export function stem(w) {
  if (w.length <= 3) return w;
  let s = STEMS.get(w);
  if (s === undefined) STEMS.set(w, (s = fold(w)));
  return s;
}
function fold(w) {
  return w
    .replace(/(ies)$/, 'y')
    .replace(/(sses)$/, 'ss')
    .replace(/([^s])s$/, '$1')
    .replace(/(ing|ed)$/, (m, _s, i) => (i >= 4 ? '' : m))
    .replace(/(ation|ational)$/, 'ate');
}

/** Text to search terms: lowercase words, stop words out, stems in. */
export function terms(text) {
  // NFKD turns "x²" into "x2" and "é" into "e"; it's slow, so only for text that needs it.
  const t = /[^\x00-\x7f]/.test(text) ? text.normalize('NFKD') : text;
  return (t.toLowerCase().match(/[a-z0-9]+/g) || [])
    .filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w)))
    .map(stem);
}

// ---------- BM25 ----------
// BM25 ranks a passage by how many rare question words it contains, with diminishing returns for
// repeats (k1) and a discount for long passages (b). The title is counted twice: a word in the title
// says more about a passage than a word in passing.
export const K1 = 1.2, B = 0.75;

export function buildIndex(chunks) {
  const tf = [], len = [], df = new Map();
  for (const c of chunks) {
    const t = [...terms(c.title), ...terms(c.title), ...terms(c.section || ''), ...terms(c.text)];
    const m = new Map();
    for (const w of t) m.set(w, (m.get(w) || 0) + 1);
    for (const w of m.keys()) df.set(w, (df.get(w) || 0) + 1);
    tf.push(m); len.push(t.length);
  }
  const N = chunks.length;
  const avg = len.reduce((a, b) => a + b, 0) / Math.max(N, 1);
  const idf = (w) => { const n = df.get(w) || 0; return Math.log(1 + (N - n + 0.5) / (n + 0.5)); };
  return { chunks, tf, len, avg, idf, N, df };
}

/**
 * Rank passages for a question. Each hit also says how much of the question it covers:
 * coverage = the share of the question's information (idf mass) found in that passage.
 */
export function search(index, question, k = 8) {
  const q = [...new Set(terms(question))];
  if (!q.length) return { hits: [], qterms: [], unknown: [], unknownShare: 0 };
  const w = q.map((t) => index.idf(t));
  const total = w.reduce((a, b) => a + b, 0) || 1;
  // Words of the question that appear nowhere on the site, and how much of the question they carry.
  const unknown = q.filter((t) => !index.df.has(t));
  const unknownShare = q.reduce((a, t, j) => a + (index.df.has(t) ? 0 : w[j]), 0) / total;
  const hits = [];
  for (let i = 0; i < index.N; i++) {
    const m = index.tf[i];
    let s = 0, cov = 0;
    for (let j = 0; j < q.length; j++) {
      const f = m.get(q[j]);
      if (!f) continue;
      s += w[j] * (f * (K1 + 1)) / (f + K1 * (1 - B + B * index.len[i] / index.avg));
      cov += w[j];
    }
    if (s > 0) hits.push({ i, chunk: index.chunks[i], score: s, coverage: cov / total });
  }
  hits.sort((a, b) => b.score - a.score);
  // One page should not fill every slot: keep at most two passages from the same document.
  const per = new Map(), out = [];
  for (const h of hits) {
    const n = per.get(h.chunk.doc) || 0;
    if (n >= 2) continue;
    per.set(h.chunk.doc, n + 1);
    out.push(h);
    if (out.length >= k) break;
  }
  return { hits: out, qterms: q, unknown, unknownShare };
}

// ---------- Refusal ----------
// GPT-2 will happily write about anything, so the decision to answer is made before it runs, from
// three signals. The thresholds were picked on the "dev" half of the eval set and then checked,
// untouched, on the "test" half (tools/assistant_eval.mjs --sweep prints the trade-off).
export const REFUSE = { minCoverage: 0.3, unknownShare: 0.25, unknownCoverage: 0.6 };
// The site is a notebook, not a feed: questions about the present can't be answered from it.
const LIVE = /\b(today|tonight|tomorrow|yesterday|right now|this week|weather|stock|share price|exchange rate|score of)\b/i;

export function decide(result, t = REFUSE, question = '') {
  const top = result.hits[0];
  if (LIVE.test(question)) return { answer: false, why: 'it asks about something happening now, and this site is a notebook, not a news feed' };
  if (!top) return { answer: false, why: 'none of its words appear anywhere on the site' };
  if (result.unknownShare >= t.unknownShare && top.coverage < t.unknownCoverage)
    return { answer: false, why: `"${result.unknown.join('", "')}" ${result.unknown.length > 1 ? "aren't" : "isn't"} mentioned anywhere on the site` };
  if (top.coverage < t.minCoverage) return { answer: false, why: `the closest passage covers only ${Math.round(top.coverage * 100)}% of the question` };
  return { answer: true, why: `the best passage covers ${Math.round(top.coverage * 100)}% of the question` };
}

// ---------- The context budget ----------
// GPT-2 sees 1,024 tokens in total: the instructions, the passages, the question AND the words it
// writes back all share that window. So the answer's room is reserved first, the question is capped,
// and the passages get whatever is left, best first, the last one cut to fit.
export const WINDOW = 1024;
export const BUDGET = { answer: 80, question: 64, frame: 40 };
// On the CPU every prompt token costs real time before the first word appears, so the CPU gets a
// smaller window: two or so passages and a shorter answer. Same rules, a different budget.
export const CPU_BUDGET = { answer: 48, question: 64, frame: 40, passages: 320 };

/** A token count to plan with before the real tokenizer has loaded: GPT-2's BPE averages ~4 characters a token in English. */
export const estimate = (s) => Math.ceil(s.length / 3.6);

/**
 * Pack passages into the window. count(text) returns a token count (the real tokenizer once it has
 * loaded, the estimate before). Returns the chosen passages and the ledger the page draws.
 */
/** The label a passage carries in the prompt, e.g. "[2] Debate 009: Fine-tuning vs RAG vs MCP — Round 3: rebuttals". */
export function head(n, c) {
  return `[${n}] ${c.title}${c.section && !c.title.endsWith(c.section) && c.kind !== 'thought' ? ' — ' + c.section : ''}\n`;
}

export function pack(hits, question, count = estimate, b = BUDGET) {
  const qTokens = Math.min(count(question), b.question);
  const room = Math.min(WINDOW - b.answer - b.frame - qTokens, b.passages ?? Infinity);
  const chosen = [];
  let used = 0;
  for (const h of hits) {
    const hd = head(chosen.length + 1, h.chunk);
    let text = h.chunk.text;
    let need = count(hd + text) + 2;
    if (used + need > room) {
      const left = room - used - count(hd) - 2;
      if (left < 40) break;                       // a stub of a passage helps nobody
      const words = text.split(' ');
      let lo = 0, hi = words.length;              // longest prefix that fits
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (count(words.slice(0, mid).join(' ')) <= left) lo = mid; else hi = mid - 1; }
      text = words.slice(0, lo).join(' ') + ' …';
      need = count(hd + text) + 2;
      chosen.push({ ...h, head: hd, text, tokens: need, cut: true });
      used += need;
      break;
    }
    chosen.push({ ...h, head: hd, text, tokens: need, cut: false });
    used += need;
  }
  return { chosen, ledger: { window: WINDOW, answer: b.answer, frame: b.frame, question: qTokens, passages: used, free: room - used } };
}

/**
 * GPT-2 is not a chat model: it continues documents. So the prompt is written as a document whose
 * natural next line is a short answer drawn from the passages above it.
 */
export function prompt(chosen, question) {
  const q = question.trim().replace(/\s+/g, ' ');
  return 'Notes from TheQMLGuy\'s website, an AI engineer\'s notebook:\n\n' +
    chosen.map((c) => c.head + c.text).join('\n\n') +
    `\n\nQ: ${q}\nA (from the notes above):`;
}

// ---------- Extractive answer ----------
// The sentence(s) on the site that best answer the question, quoted exactly. This is the answer a
// visitor can trust; GPT-2's own words come second and are checked against it.
export function sentences(text) {
  return text.replace(/\s+…$/, '').split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/).filter((s) => s.split(' ').length >= 4);
}

export function extract(index, chosen, question, n = 2) {
  const q = [...new Set(terms(question))];
  const scored = [];
  chosen.forEach((c, ci) => {
    sentences(c.text).forEach((s, si) => {
      const t = new Set(terms(s));
      let v = 0;
      for (const w of q) if (t.has(w)) v += index.idf(w);
      if (v > 0) scored.push({ s, v: v * (ci === 0 ? 1.15 : 1) / Math.sqrt(Math.max(t.size, 6) / 6), cite: ci + 1, si });
    });
  });
  scored.sort((a, b) => b.v - a.v);
  return scored.slice(0, n).sort((a, b) => a.cite - b.cite || a.si - b.si);
}

// ---------- Grounding ----------
/** The share of the answer's content words that appear in the passages. Low means GPT-2 made it up. */
export function grounding(answer, chosen) {
  const ctx = new Set(chosen.flatMap((c) => terms(c.head + ' ' + c.text)));
  const a = terms(answer);
  if (!a.length) return 0;
  return a.filter((w) => ctx.has(w)).length / a.length;
}
export const GROUNDED = 0.7;

/** Cut GPT-2's continuation at the end of its answer: a blank line, a new question, or a new note. */
export function trimAnswer(text) {
  let t = text.split(/\n\s*\n|\nQ:|\n\[\d+\]|\nNotes from/)[0];
  t = t.replace(/\s+/g, ' ').trim();
  const last = Math.max(t.lastIndexOf('. '), t.endsWith('.') ? t.length - 1 : -1);
  if (last > 30) t = t.slice(0, last + 1);
  return t;
}
