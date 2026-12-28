// Can this device run GPT-2? Measured before anything is downloaded, so nobody waits for 128 MB
// that their phone can't use.

const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);

// The two ways to run it. WASM runs on any modern CPU; WebGPU uses the graphics chip and is faster,
// but the fp16 weights it needs are twice the download.
export const VARIANTS = {
  wasm: { device: 'wasm', dtype: 'q8', file: 'decoder_model_merged', mb: 128, label: 'CPU (WebAssembly), 8-bit weights' },
  webgpu: { device: 'webgpu', dtype: 'fp16', file: null, mb: 251, label: 'graphics chip (WebGPU), 16-bit weights' },
};

export async function checkDevice() {
  const c = {};
  c.wasm = typeof WebAssembly === 'object';
  c.simd = c.wasm && WebAssembly.validate(SIMD);
  c.cores = navigator.hardwareConcurrency || null;
  c.memoryGB = navigator.deviceMemory ?? null;             // Chrome and Edge only; capped at 8
  c.saveData = !!navigator.connection?.saveData;
  c.network = navigator.connection?.effectiveType ?? null;
  c.mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  c.isolated = !!self.crossOriginIsolated;                  // needed for multi-threaded WASM; GitHub Pages can't send the headers
  try {
    const e = await navigator.storage?.estimate?.();
    c.freeMB = e ? Math.round((e.quota - e.usage) / 1048576) : null;
  } catch { c.freeMB = null; }
  c.webgpu = false;
  c.f16 = false;
  try {
    const a = navigator.gpu && (await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }));
    if (a) {
      c.webgpu = true;
      c.f16 = a.features.has('shader-f16');
      c.gpu = a.info?.vendor || a.info?.architecture || 'yes';
    }
  } catch { /* no WebGPU */ }
  c.cached = await isCached();
  return { checks: c, ...verdict(c) };
}

/** Is GPT-2 already in this browser's cache from an earlier visit? */
export async function isCached() {
  try {
    if (!('caches' in self)) return false;
    const cache = await caches.open('transformers-cache');
    const keys = await cache.keys();
    return keys.some((r) => r.url.includes('Xenova/gpt2') && r.url.endsWith('.onnx'));
  } catch { return false; }
}

/**
 * Three outcomes:
 *  full   - run GPT-2 here
 *  slow   - it will run, but expect a wait; the visitor decides
 *  search - don't download; the assistant still answers by quoting the site, with no model
 */
export function verdict(c) {
  const why = [];
  if (!c.wasm || !c.simd) return { tier: 'search', variant: null, why: ['this browser lacks WebAssembly SIMD, which the model runtime needs'] };
  if (c.freeMB !== null && c.freeMB < 400) return { tier: 'search', variant: null, why: [`only ${c.freeMB} MB of browser storage is free, and the model needs about 300 MB with room to spare`] };
  if (c.memoryGB !== null && c.memoryGB < 2) return { tier: 'search', variant: null, why: [`this device reports ${c.memoryGB} GB of memory; GPT-2 needs about 1 GB while it runs`] };

  // GPT-2 runs by default only where it was measured to be usable: WebGPU with 16-bit maths, enough
  // memory, and no data saver. On a laptop's graphics chip that is about 25 seconds an answer.
  const gpuOK = c.webgpu && c.f16 && !c.saveData && !c.mobile && (c.memoryGB === null || c.memoryGB >= 4);
  if (gpuOK) return { tier: 'full', variant: 'webgpu', why };
  // Everywhere else the CPU path exists, but on one thread a 1,024-token prompt can take minutes.
  // So the default is quoting the site, and GPT-2 on the CPU, with a smaller window, is opt-in.
  if (c.saveData) why.push('data saver is on');
  if (c.mobile) why.push('this looks like a phone or tablet');
  if (!c.webgpu) why.push("this browser has no WebGPU, so GPT-2 would run on the CPU, which is slow");
  else if (!c.f16) why.push("the graphics chip lacks 16-bit maths, so GPT-2 would run on the CPU, which is slow");
  if (!c.isolated) why.push('on the CPU it gets one thread, since this host cannot enable multi-threading');
  return { tier: 'cpu', variant: 'wasm', why };
}
