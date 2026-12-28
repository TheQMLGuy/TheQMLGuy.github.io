// GPT-2 runs here, off the page's main thread, so typing and scrolling stay smooth while it thinks.
// Messages in:  {type:'load', device, dtype, file}   {type:'count', id, texts}   {type:'generate', id, prompt, max}
//               {type:'stop'}
// Messages out: {type:'progress', ...}  {type:'ready', device, dtype, ms}  {type:'counted', id, counts}
//               {type:'token', id, text}  {type:'done', id, text, tokens, ms}  {type:'error', id, message}

// Transformers.js (ONNX Runtime Web inside), pinned to one exact version so the site never changes under me.
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
const MODEL = 'Xenova/gpt2';

let T, generator, stopper;

self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'load') await load(m);
    else if (m.type === 'count') {
      const counts = m.texts.map((t) => generator.tokenizer.encode(t).length);
      self.postMessage({ type: 'counted', id: m.id, counts });
    } else if (m.type === 'generate') await generate(m);
    else if (m.type === 'stop') stopper?.interrupt();
  } catch (e) {
    self.postMessage({ type: 'error', id: m.id, message: String(e?.message || e) });
  }
};

// Reading 130 MB back from the cache fires thousands of progress events a second; passing every one
// to the page floods its main thread. Send at most ten a second, plus every change of status.
let lastSent = 0;
function progress(p) {
  const now = performance.now();
  if (p.status === 'progress' || p.status === 'progress_total') { if (now - lastSent < 100) return; lastSent = now; }
  self.postMessage({ type: 'progress', ...p });
}

async function load({ device, dtype, file }) {
  const t0 = performance.now();
  T ??= await import(LIB);
  T.env.allowLocalModels = false;           // only the Hub; never guess paths on this site
  T.env.useBrowserCache = true;             // the Cache API keeps the weights: the second visit downloads nothing
  generator = await T.pipeline('text-generation', MODEL, {
    device, dtype,
    ...(file ? { model_file_name: file } : {}),
    progress_callback: progress,
  });
  // One tiny warm-up run compiles the kernels now rather than on the visitor's first question.
  await generator('Hello', { max_new_tokens: 1, do_sample: false });
  self.postMessage({ type: 'ready', device, dtype, ms: Math.round(performance.now() - t0) });
}

async function generate({ id, prompt, max = 80 }) {
  const t0 = performance.now();
  stopper = new T.InterruptableStoppingCriteria();
  let text = '', n = 0;
  const streamer = new T.TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (piece) => {
      text += piece;
      self.postMessage({ type: 'token', id, text: piece });
      // GPT-2 does not know when an answer ends. A blank line or a new "Q:" is the end of one here.
      if (/\n\s*\n|\nQ:|\n\[\d/.test(text)) stopper.interrupt();
    },
    token_callback_function: () => { n++; },
  });
  await generator(prompt, {
    max_new_tokens: max,
    do_sample: false,             // greedy: the same question gets the same answer, so the eval is repeatable
    repetition_penalty: 1.2,      // GPT-2 small loops without it
    no_repeat_ngram_size: 3,
    return_full_text: false,
    streamer,
    stopping_criteria: stopper,
  });
  self.postMessage({ type: 'done', id, text, tokens: n, ms: Math.round(performance.now() - t0) });
}
