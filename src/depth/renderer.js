import { camera } from './model.js';
import { modeled, world } from './world.js';
import { layersFor, hasItemArt, itemArt } from '../layers.js';
import { worldState } from '../world-state.js';
import { damState } from '../dam-region.js';
const $ = (id) => document.getElementById(id);
const ratio = 1.6;
function plate(e, id, vis) {
  const open = (i) => e.flag(i, 11);
  if (id === 64) return open(230) ? (vis.includes(76) && e.parent(76) === 230 ? 'open' : 'empty') : 'front';
  if (id === 85) return open(243) ? 'window' : 'back';
  if (
    id === 27 &&
    !(e.visible(146) && e.flag(146, 19)) &&
    open(243) &&
    [99, 138].every((i) => e.parent(i) === 169 && !open(i))
  )
    return 'kitchen';
  if (id === 75 && !open(197) && !e.flag(227, 3) && vis.includes(227) && vis.includes(55)) {
    const lit = e.visible(146) && e.flag(146, 19);
    if (vis.includes(240)) return !vis.includes(146) && lit ? (open(240) ? 'trap' : 'rug') : null;
    if (!vis.includes(146)) return lit ? 'lit' : 'taken';
    if (!lit && !e.flag(146, 3)) return 'living';
  }
  if ([87, 32, 167, 221, 238, 128].includes(id)) return 'forest';
  return { 137: 'north', 209: 'south', 33: 'cellar' }[id];
}
export function renderer(select, notify) {
  const holder = $('stage'),
    canvas = $('traced'),
    ctx = canvas.getContext('2d', { alpha: false }),
    pins = $('pins');
  let model,
    key,
    workers = [],
    epoch = 0,
    job,
    dx = 0,
    dy = 0,
    zoom = 1,
    drag,
    frame,
    reference,
    wasm,
    queued = false,
    failed = false,
    cacheName;
  const poolSize = Math.min(innerWidth < 680 ? 2 : 4, Math.max(1, (navigator.hardwareConcurrency || 4) - 1));
  function fallback() {
    if (failed) return;
    failed = true;
    epoch++;
    job = null;
    workers.forEach((w) => w.terminate());
    document.body.classList.remove('in-depth');
    notify('3D rendering unavailable. Showing the illustrated view.');
  }
  function assign(w) {
    if (!w.idle || !job || job.row >= job.h) return;
    w.idle = false;
    const { w: width, h, row, token, view, pass } = job;
    const end = (job.row = Math.min(h, row + Math.max(3, Math.floor((width < 300 ? 1800 : 5200) / width))));
    w.postMessage({ w: width, h, start: row, end, token, view, pass });
  }
  function receive(w, d) {
    if (d.error) {
      fallback();
      return;
    }
    w.idle = true;
    if (d.ready && model) w.postMessage({ geo: model.geo, params: model.params });
    if (job && d.token === job.token) {
      const { bytes, w: width, h, start, end } = d;
      job.ctx.putImageData(new ImageData(bytes, width, end - start), 0, start);
      job.done += end - start;
      if (job.done === h) {
        canvas.width = width;
        canvas.height = h;
        ctx.drawImage(job.buffer, 0, 0);
        holder.classList.add('painted');
        holder.dataset.quality = String(width);
        if (job.next.length && !drag) startJob(job.next);
        else {
          job = null;
          holder.classList.remove('busy');
        }
      }
    }
    assign(w);
  }
  async function ensureWorkers() {
    if (wasm) return;
    wasm = fetch('./lantern.wasm').then((r) => r.arrayBuffer());
    try {
      const init = await wasm;
      if (failed || !model) {
        wasm = null;
        return;
      }
      for (let i = 0; i < poolSize; i++) {
        const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
        w.onmessage = (ev) => receive(w, ev.data);
        w.onerror = fallback;
        workers.push(w);
        w.postMessage({ init });
      }
    } catch {
      fallback();
    }
  }
  function startJob(steps) {
    if (!model || failed) return;
    const [[w, pass], ...next] = steps,
      h = Math.round(w / ratio);
    const buffer = document.createElement('canvas');
    buffer.width = w;
    buffer.height = h;
    const ctx = buffer.getContext('2d', { alpha: false });
    job = { token: ++epoch, w, h, row: 0, done: 0, buffer, ctx, view: frame.data, next, pass };
    holder.classList.add('busy');
    ensureWorkers();
    workers.forEach(assign);
  }
  function position() {
    frame = camera(model.view, ratio, dx, dy, zoom);
    for (const pin of pins.children) {
      const [x, y] = frame.project(model.points[pin.dataset.selectId]);
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      pin.hidden = x < 1 || x > 99 || y < 1 || y > 99;
    }
    $('recenter').hidden = !dx && !dy && zoom === 1;
  }
  function redraw(fast = false) {
    if (!model) return;
    position();
    job = null;
    const token = ++epoch;
    if (cacheName && !dx && !dy && zoom === 1) {
      const img = new Image();
      img.onload = () => {
        if (token !== epoch) return;
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        holder.classList.add('painted');
        holder.classList.remove('busy');
        holder.dataset.quality = 'cached';
      };
      img.onerror = () => {
        if (token === epoch) {
          cacheName = null;
          redraw();
        }
      };
      img.src = './depth/' + cacheName + '.webp';
      return;
    }
    const hi = $('refine').checked;
    startJob(
      fast
        ? [[144, 1]]
        : [
            [240, 1],
            [560, 1],
            [innerWidth < 700 ? 800 : 1120, hi ? 2 : 1],
            ...(hi && innerWidth > 900 ? [[1440, 3]] : []),
          ],
    );
  }
  function update(e, vis, active) {
    const id = e.state().room;
    const trace = active && !failed && e.lit() && modeled(id) && !e.completed();
    document.body.classList.toggle('in-depth', trace);
    if (!trace) {
      epoch++;
      key = null;
      model = null;
      job = null;
      drag = null;
      pins.replaceChildren();
      holder.classList.remove('painted', 'busy');
      $('recenter').hidden = true;
      return;
    }
    const state = [
      id,
      vis.map((i) => [i, e.parent(i), e.flag(i, 11), e.flag(i, 3), e.flag(i, 19)]),
      e.flag(243, 11),
      e.visible(146) && e.flag(146, 19),
      worldState(e),
      [178, 224, 111, 95, 191, 123].includes(id) && damState(e),
      id === 127 && e.prop(150, 7),
      vis.includes(164) && e.prop(164, 7),
    ];
    const next = JSON.stringify(state);
    if (next === key) return;
    if (id !== reference) {
      dx = dy = 0;
      zoom = 1;
    }
    clearTimeout(timer);
    drag = null;
    reference = id;
    key = next;
    epoch++;
    job = null;
    holder.classList.remove('painted', 'busy');
    try {
      model = world(e, vis);
      cacheName = plate(e, id, vis);
      for (const w of workers)
        if (w.idle !== undefined) w.postMessage({ geo: model.geo, params: model.params });
      pins.replaceChildren();
      const layers = layersFor(e);
      // Loose items stay selectable, even when the picture is a cached environment.
      for (const item of vis) {
        const l = layers.find((l) => l.id === item && !l.decorative);
        const billboard = !model.points[item];
        if (billboard) {
          if (item === 59 && [47, 125, 202].includes(id)) continue;
          if (!l || e.carried(item)) continue;
          const view = camera(model.view, ratio).data;
          // Translate existing prop placements into camera-facing 3D anchors.
          const at = Array.from(
            { length: 3 },
            (_, k) =>
              view[k] +
              (view[k + 3] + view[k + 6] * (l.x / 50 - 1) + view[k + 9] * (Math.min(l.y, 78) / -50 + 1)) * 5,
          );
          model.points[item] = at;
        }
        const p = document.createElement('button');
        p.type = 'button';
        p.className = 'pin';
        p.dataset.selectId = item;
        p.dataset.label = e.name(item);
        p.setAttribute('aria-label', 'Inspect ' + e.name(item));
        if (billboard && l && hasItemArt(item)) {
          const sprite = document.createElement('span');
          itemArt(e, item, sprite);
          sprite.classList.add('floating-prop');
          sprite.setAttribute('aria-hidden', 'true');
          sprite.style.width = Math.max(2, Math.min(l.width || 7, 28)) + 'cqw';
          p.append(sprite);
        }
        p.onclick = () => select(item, p);
        pins.append(p);
      }
      redraw();
    } catch (err) {
      console.error(err);
      fallback();
    }
  }
  function reset() {
    dx = dy = 0;
    zoom = 1;
    redraw();
  }
  $('recenter').onclick = reset;
  $('refine').onchange = () => {
    if (model && (!cacheName || dx || dy || zoom !== 1)) redraw();
  };
  canvas.onpointerdown = (ev) => {
    if (!model || ev.button !== 0 || !holder.classList.contains('painted')) return;
    drag = { x: ev.clientX, y: ev.clientY, dx, dy };
    canvas.setPointerCapture(ev.pointerId);
  };
  canvas.onpointermove = (ev) => {
    if (!drag || !model) return;
    const x = ev.clientX - drag.x,
      y = ev.clientY - drag.y;
    if (!drag.changed && Math.hypot(x, y) < 5) return;
    drag.changed = true;
    dx = Math.max(-0.49, Math.min(0.49, drag.dx - (x / holder.clientWidth) * 1.25));
    dy = Math.max(-0.85, Math.min(1.6, drag.dy + (y / holder.clientHeight) * 3));
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (drag && model && (!job || job.w !== 144)) redraw(true);
      });
    }
  };
  canvas.onlostpointercapture = () => {
    const changed = drag?.changed;
    drag = null;
    if (changed) redraw();
  };
  canvas.ondblclick = reset;
  let timer;
  canvas.onwheel = (ev) => {
    if (!model) return;
    ev.preventDefault();
    zoom = Math.max(0.88, Math.min(1.67, zoom - ev.deltaY * 0.0011));
    if (!job || job.w !== 144) redraw(true);
    clearTimeout(timer);
    timer = setTimeout(() => redraw(), 160);
  };
  return { update, reset };
}
