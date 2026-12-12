// Stripe jobs keep the main thread responsive. A stale frame can be interrupted
// at the next stripe without tearing down the worker or sharing memory.
let tracer, lights;
self.onmessage = async ({ data: d }) => {
  try {
    if (d.init) {
      const { instance } = await WebAssembly.instantiate(d.init);
      tracer = instance.exports;
      self.postMessage({ ready: true });
      return;
    }
    const m = tracer,
      params = new Float32Array(m.memory.buffer, m.settings(), 128);
    if (d.geo) {
      new Float32Array(m.memory.buffer, m.geometry(), d.geo.length).set(d.geo);
      lights = d.params[1];
      params.set(d.params);
      m.init(d.geo.length / 13);
      return;
    }
    const { w, h, start, end, view, token, pass } = d;
    params.set(view, 96);
    params[108] = d.lamp && lights < 12 ? 1 : 0;
    const pos = m.render(w, h, start, end, pass, 0);
    const bytes = new Uint8ClampedArray(m.memory.buffer, pos, w * (end - start) * 4).slice();
    self.postMessage({ bytes, start, end, w, h, token }, [bytes.buffer]);
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
