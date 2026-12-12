import { bearing, controls, navigation, perspective, spawn } from './walk.js';
import { liveView } from './live.js';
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
export function renderer(select, notify, run, closeSelection) {
  const holder = $('stage'),
    canvas = $('traced'),
    ctx = canvas.getContext('2d', { alpha: false }),
    pins = $('pins');
  let model,
    key,
    workers = [],
    epoch = 0,
    job,
    pose,
    walk,
    live,
    closest,
    moving = false,
    exploring = false,
    carrying = false,
    timer,
    frame,
    reference,
    wasm,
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
    w.postMessage({ w: width, h, start: row, end, token, view, pass, lamp: job.lamp });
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
        holder.classList.remove('live');
        if (job.next.length && !moving) startJob(job.next);
        else if (moving && frame.data !== job.view) startJob([[160, 1]]);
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
    job = {
      token: ++epoch,
      w,
      h,
      row: 0,
      done: 0,
      buffer,
      ctx,
      view: frame.data,
      lamp: carrying && exploring,
      next,
      pass,
    };
    holder.classList.add('busy');
    ensureWorkers();
    workers.forEach(assign);
  }
  function position() {
    frame = camera(
      exploring
        ? perspective(pose, model.view[2] + Math.max(0, 62 - model.view[2]) * Math.min(1, pose.distance / 3))
        : model.view,
      ratio,
    );
    holder.dataset.position = [pose.x, pose.y, pose.z].map((v) => v.toFixed(3)).join(',');
    holder.dataset.yaw = pose.yaw.toFixed(3);
    $('heading').style.transform = 'rotate(' + bearing(reference, pose.yaw) + 'rad)';
    holder.classList.toggle('exploring', exploring);
    closest = null;
    let best = Infinity;
    for (const pin of pins.children) {
      const [x, y] = frame.project(model.points[pin.dataset.selectId]);
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      pin.hidden = x < 1 || x > 99 || y < 1 || y > 99;
      const distance = Math.hypot((x - 50) * ratio, y - 50);
      if (!pin.hidden && distance < best && distance < 27) {
        best = distance;
        closest = pin;
      }
      if (pin.firstChild) {
        const [px, py, pz] = model.points[pin.dataset.selectId];
        pin.firstChild.style.scale = Math.min(3, 5 / Math.hypot(px - pose.x, py - pose.y, pz - pose.z));
      }
    }
    $('recenter').hidden = !exploring;
    $('aim').textContent = closest ? 'E   ·   ' + closest.dataset.label : '';
    $('aim').hidden = !closest || !exploring;
  }
  function redraw(fast = false) {
    if (!model) return;
    position();
    if (fast && job?.w === 160) return;
    job = null;
    const token = ++epoch;
    if (cacheName && !exploring) {
      const img = new Image();
      img.onload = () => {
        if (token !== epoch) return;
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        holder.classList.add('painted');
        holder.classList.remove('busy');
        holder.classList.remove('live');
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
    if (exploring) {
      try {
        if (live === undefined) live = liveView($('live'));
        const params = [...model.params];
        if (carrying && params[1] < 12) {
          params[1]++;
          params.push(pose.x, pose.y - 0.32, pose.z, 3.8, 1.75, 0.53, 7);
        }
        if (live?.(model, frame.data, params, ratio)) {
          holder.classList.add('painted', 'live');
          holder.dataset.quality = 'gl';
          if (fast) return;
        } else holder.classList.remove('live');
      } catch (err) {
        console.warn('Using software rendering', err);
        live = null;
        holder.classList.remove('live');
      }
    }
    const hi = $('refine').checked;
    startJob(
      fast
        ? [[160, 1]]
        : [
            ...(holder.classList.contains('live') ? [] : [[240, 1]]),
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
      stop();
      clearTimeout(timer);
      reference = null;
      moving = exploring = false;
      pins.replaceChildren();
      holder.classList.remove('painted', 'busy', 'live');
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
    if (id !== reference) exploring = false;
    stop();
    moving = false;
    clearTimeout(timer);
    reference = id;
    key = next;
    epoch++;
    job = null;
    holder.classList.remove('painted', 'busy', 'live');
    try {
      model = world(e, vis);
      carrying = e.carried(146) && e.flag(146, 19);
      if (!exploring) pose = spawn(model.view);
      walk = navigation(model, id, vis.includes(240) && e.flag(240, 11), e.state().name);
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
    if (!model) return;
    closeSelection();
    stop();
    clearTimeout(timer);
    pose = spawn(model.view);
    moving = exploring = false;
    holder.classList.remove('live');
    redraw();
  }
  $('recenter').onclick = reset;
  $('refine').onchange = () => {
    if (model && (exploring || !cacheName)) redraw();
  };
  const stop = controls({
    canvas,
    stick: $('stick'),
    enabled: () => !!model && !failed,
    interact: () => {
      if (!closest) return;
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      closest.click();
    },
    move(f, r, dt, turn, tilt) {
      if (!moving) closeSelection();
      clearTimeout(timer);
      pose.yaw += turn;
      pose.pitch = Math.max(-1.39, Math.min(1.39, pose.pitch + tilt));
      const exit = (f || r) && walk(pose, f, r, dt);
      moving = exploring = true;
      if (exit) {
        stop();
        moving = false;
        const old = key;
        run(exit);
        if (key === old) redraw();
        return false;
      }
      redraw(true);
      return true;
    },
    settle() {
      if (!moving) return;
      moving = false;
      timer = setTimeout(() => redraw(), 110);
    },
  });
  return { update, reset };
}
