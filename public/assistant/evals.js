// Eval metrics shared by the browser (how-it-works page) and Node (tools/assistant_eval.mjs).
// R is the rag.js module; passing it in keeps this file free of imports, so both can load it.

const hasKey = (text, keys) => keys.some((k) => text.toLowerCase().includes(k.toLowerCase()));

/** Where the expected page first appears in the ranked passages (1-based), or 0. */
function rankOf(hits, pages) {
  const i = hits.findIndex((h) => pages.includes(h.chunk.url));
  return i < 0 ? 0 : i + 1;
}

export function runRetrievalEval(R, index, set, t = R.REFUSE) {
  const rows = set.map(({ q, pages, keys }) => {
    const res = R.search(index, q, 8);
    const d = R.decide(res, t, q);
    const inScope = pages.length > 0;
    const { chosen, ledger } = R.pack(res.hits, q);
    const ex = R.extract(index, chosen, q).map((e) => e.s).join(' ');
    return {
      q, inScope, pages, keys,
      rank: inScope ? rankOf(res.hits, pages) : null,
      refused: !d.answer,
      top: res.hits[0] ? { url: res.hits[0].chunk.url, score: +res.hits[0].score.toFixed(2), coverage: +res.hits[0].coverage.toFixed(2) } : null,
      extract: ex,
      extractKey: inScope ? hasKey(ex, keys) : null,
      contextTokensEstimate: ledger.passages,
      passages: chosen.length,
      chosen, // kept for the generation step; not printed
    };
  });
  const ins = rows.filter((r) => r.inScope), outs = rows.filter((r) => !r.inScope);
  const pct = (n, d) => (d ? Math.round((100 * n) / d) : 0);
  const summary = {
    questions: rows.length,
    in_scope: ins.length,
    out_of_scope: outs.length,
    'hit@1 %': pct(ins.filter((r) => r.rank === 1).length, ins.length),
    'hit@3 %': pct(ins.filter((r) => r.rank && r.rank <= 3).length, ins.length),
    MRR: +(ins.reduce((a, r) => a + (r.rank ? 1 / r.rank : 0), 0) / ins.length).toFixed(3),
    'in-scope wrongly refused %': pct(ins.filter((r) => r.refused).length, ins.length),
    'out-of-scope correctly refused %': pct(outs.filter((r) => r.refused).length, outs.length),
    'extractive answer has the key fact %': pct(ins.filter((r) => !r.refused && r.extractKey).length, ins.length),
  };
  // The same numbers per split: dev was used to tune the refusal rules, test was not.
  for (const split of ['dev', 'test']) {
    const sub = set.some((x) => x.split === split) ? rows.filter((_, i) => set[i].split === split) : [];
    if (!sub.length) continue;
    const si = sub.filter((r) => r.inScope), so = sub.filter((r) => !r.inScope);
    summary[split] = {
      'hit@1 %': pct(si.filter((r) => r.rank === 1).length, si.length),
      'hit@3 %': pct(si.filter((r) => r.rank && r.rank <= 3).length, si.length),
      'wrongly refused %': pct(si.filter((r) => r.refused).length, si.length),
      'correctly refused %': pct(so.filter((r) => r.refused).length, so.length),
      'extract has key %': pct(si.filter((r) => !r.refused && r.extractKey).length, si.length),
    };
  }
  return { rows, summary };
}

/** Try refusal thresholds and count both kinds of mistake, to pick REFUSE in rag.js. */
export function sweep(R, index, set) {
  const out = [];
  for (const minCoverage of [0.2, 0.3, 0.4, 0.5]) {
    for (const unknownShare of [0.15, 0.25, 0.35, 1.01]) {
      const t = { ...R.REFUSE, minCoverage, unknownShare };
      const { summary } = runRetrievalEval(R, index, set, t);
      out.push({ minCoverage, unknownShare, 'wrongly refused %': summary['in-scope wrongly refused %'], 'correctly refused %': summary['out-of-scope correctly refused %'] });
    }
  }
  return out;
}

/**
 * GPT-2's answers on the eval set. generate(prompt) returns the raw continuation. Scored on:
 * - key: the answer contains a word a correct answer contains
 * - grounded: at least GROUNDED of its content words come from the passages
 * - shown: the page would show it (grounded), or hide it behind "GPT-2 drifted"
 */
export async function runGenerationEval(R, rows, generate, onRow = () => {}) {
  const out = [];
  for (const r of rows) {
    if (!r.inScope || r.refused) continue;
    const t0 = performance.now();
    const raw = await generate(R.prompt(r.chosen, r.q));
    const ans = R.trimAnswer(raw);
    const g = R.grounding(ans, r.chosen);
    const row = { q: r.q, answer: ans, grounding: +g.toFixed(2), grounded: g >= R.GROUNDED, key: hasKey(ans, r.keys), ms: Math.round(performance.now() - t0) };
    out.push(row);
    onRow(row);
  }
  const n = out.length || 1;
  const pct = (k) => Math.round((100 * out.filter((x) => x[k]).length) / n);
  return {
    rows: out,
    summary: {
      answered: out.length,
      'GPT-2 answer has the key fact %': pct('key'),
      'GPT-2 answer grounded %': pct('grounded'),
      'grounded AND has the key %': Math.round((100 * out.filter((x) => x.grounded && x.key).length) / n),
      'mean seconds per answer': +(out.reduce((a, x) => a + x.ms, 0) / n / 1000).toFixed(1),
    },
  };
}
