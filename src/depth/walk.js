// Directions for the front, left, right and rear edges of each local set.
// These are attempts at travel, never a lookup of the story's hidden exits.
const yards = {
  64: ['east', 'north', 'south', 'west'],
  137: ['south', 'east', 'west', 'north'],
  209: ['north', 'west', 'east', 'south'],
  85: ['west', 'south', 'north', 'east'],
};
export function bearing(id, yaw) {
  const front = yards[id]?.[0] ?? 'north';
  return yaw + (['north', 'east', 'south', 'west'].indexOf(front) * Math.PI) / 2;
}
const standard = ['north', 'west', 'east', 'south'];
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function spawn([[x, y, z], [a, b, c]]) {
  return {
    x,
    y,
    z,
    yaw: Math.atan2(a - x, z - c),
    pitch: Math.atan2(b - y, Math.hypot(a - x, c - z)),
    distance: 0,
  };
}

export function perspective(p, angle) {
  const horizontal = Math.cos(p.pitch);
  return [
    [p.x, p.y, p.z],
    [p.x + horizontal * Math.sin(p.yaw), p.y + Math.sin(p.pitch), p.z - horizontal * Math.cos(p.yaw)],
    angle,
  ];
}

// Slice solid meshes at leg, waist and shoulder height. A capsule can slide along
// diagonal fences and rounded columns without colliding with grass or pebbles.
function solids(geo, offset) {
  const edges = [];
  for (let i = 0; i < geo.length; i += 13) {
    if (geo[i + 12] === 5 || geo[i + 12] === 7) continue;
    const min = Math.min(geo[i + 1], geo[i + 4], geo[i + 7]),
      max = Math.max(geo[i + 1], geo[i + 4], geo[i + 7]);
    if (max < offset + 0.55 || min > offset + 1.57) continue;
    for (const dy of [0.55, 0.87, 1.04, 1.57]) {
      const y = offset + dy;
      if (y < min || y >= max) continue;
      let ax, az;
      for (let j = 0; j < 9; j += 3) {
        const a = i + j,
          b = i + ((j + 3) % 9);
        if (geo[a + 1] > y === geo[b + 1] > y) continue;
        const t = (y - geo[a + 1]) / (geo[b + 1] - geo[a + 1]);
        const x = geo[a] + t * (geo[b] - geo[a]),
          z = geo[a + 2] + t * (geo[b + 2] - geo[a + 2]);
        if (ax === undefined) {
          ax = x;
          az = z;
        } else {
          const u = x - ax,
            v = z - az;
          if (
            u * u + v * v > 1e-10 &&
            Math.min(ax, x) < 7 &&
            Math.max(ax, x) > -7 &&
            Math.min(az, z) < 18 &&
            Math.max(az, z) > -6
          )
            edges.push([ax, az, u, v, 1 / (u * u + v * v)]);
        }
      }
    }
  }
  return (x, z) => {
    for (const [a, b, u, v, inv] of edges) {
      const t = clamp(((x - a) * u + (z - b) * v) * inv, 0, 1);
      if ((x - a - u * t) ** 2 + (z - b - v * t) ** 2 < 0.24 ** 2) return true;
    }
    return false;
  };
}

export function navigation(model, id, trapOpen, name) {
  const yard = yards[id],
    room = model.mode === 1,
    cave = model.mode === 2;
  const height = model.view[0][1],
    high = height > 3;
  const blocked = solids(model.geo, high ? height - 1.68 : 0);
  const side = yard ? 6.25 : room ? 4.18 : cave ? (/Maze|Dead End/.test(name) ? 1.8 : 2.26) : 3.32;
  const back = yard ? (id === 137 || id === 209 ? 17.6 : 14.7) : room ? 6.95 : cave ? 6.25 : 10;
  const front = yard ? 0.98 : room ? 0.05 : /Chasm/.test(name) ? 1.85 : -3.24;
  const dirs = yard || standard;
  return (p, forward, strafe, dt) => {
    const d = dt / Math.max(1, Math.hypot(forward, strafe)),
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const n = Math.ceil(d / 0.08);
    for (let i = 0; i < n; i++) {
      let x = p.x + ((c * strafe + s * forward) * d) / n,
        z = p.z + ((s * strafe - c * forward) * d) / n;
      if (room) {
        if (id === 27 && x < -side && Math.abs(z - 4.75) < 0.92) return 'west';
        if (id === 75 && x > side && Math.abs(z - 4.75) < 0.92) return 'east';
        if (id === 27 && z < front && Math.abs(x - 2.94) < 0.89) return 'east';
        if (id === 75 && trapOpen && Math.abs(x - 0.35) < 0.82 && Math.abs(z - 2.44) < 0.69) return 'down';
        if (id === 75 && z < front && Math.abs(x + 2.87) < 0.78) return 'west';
        if (id === 187 && z > back) return 'down';
      } else {
        if (x < -side) return dirs[1];
        if (x > side) return dirs[2];
        if (z > back) return dirs[3];
        if (z < front && (!yard || ((id === 64 || id === 85) && Math.abs(x - 0.8) < 0.88))) return dirs[0];
      }
      x = clamp(x, -side, side);
      z = clamp(z, front, back);
      const oldX = p.x,
        oldZ = p.z;
      if (!blocked(x, p.z)) p.x = x;
      if (!blocked(p.x, z)) p.z = z;
      p.distance += Math.hypot(p.x - oldX, p.z - oldZ);
      // Ease down from the composed arrival shot into walking eye height.
      const level = high ? height : Math.min(height, 1.69);
      p.y = level + (height - level) * Math.max(0, 1 - p.distance / 2.5);
      if (id === 64 && Math.abs(p.x - 0.8) < 1.4) p.y += 0.47 * clamp(1.7 - p.z, 0, 1);
    }
  };
}

export function controls({ canvas, stick, enabled, move, interact, settle }) {
  let keys = new Set(),
    look,
    pad,
    h = 0,
    v = 0,
    dx = 0,
    dy = 0,
    last,
    raf;
  const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
  const typing = () => document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
  const active = () => enabled() && !typing() && !document.querySelector('dialog[open],body.drawer-open');
  function stop() {
    keys.clear();
    look = pad = null;
    h = v = dx = dy = 0;
    stick.firstElementChild.style.transform = '';
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }
  function tick(now) {
    raf = 0;
    const dt = last ? Math.min(0.075, (now - last) / 1000) : 1 / 60;
    last = now;
    const turn = axis('ArrowRight', 'ArrowLeft'),
      tilt = axis('ArrowUp', 'ArrowDown');
    const f = axis('KeyW', 'KeyS') + v,
      r = axis('KeyD', 'KeyA') + h;
    if (!active() || !(turn || tilt || f || r || dx || dy)) {
      last = 0;
      settle();
      return;
    }
    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.8 : 3.35;
    const moved = move(f, r, speed * dt, dx + turn * dt * 1.94, dy + tilt * dt * 1.36);
    dx = dy = 0;
    if (moved) wake();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }
  window.addEventListener('keydown', (e) => {
    if (!active() || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    if (e.code === 'KeyF' && canvas.requestPointerLock) {
      if (!e.repeat) {
        if (document.pointerLockElement === canvas) document.exitPointerLock();
        else canvas.requestPointerLock()?.catch(() => {});
      }
      return;
    }
    if (e.code === 'KeyE') {
      if (!e.repeat) interact();
      return;
    }
    if (!/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)) return;
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    wake();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    stop();
    settle();
  });
  document.addEventListener('focusin', () => {
    if (!active()) {
      stop();
      settle();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    }
  });
  canvas.onpointerdown = (e) => {
    if (!enabled() || look || e.button !== 0) return;
    if (document.pointerLockElement === canvas) {
      interact();
      return;
    }
    document.activeElement?.blur();
    look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas) {
      stop();
      settle();
    }
  });
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas || !active()) return;
    dx += e.movementX * 0.00235;
    dy -= e.movementY * 0.00235;
    wake();
  });
  canvas.onpointermove = (e) => {
    if (look?.id !== e.pointerId) return;
    const scale = 2.12 / Math.min(innerWidth, 850);
    dx += (look.x - e.clientX) * scale;
    dy += (e.clientY - look.y) * scale;
    look.x = e.clientX;
    look.y = e.clientY;
    wake();
  };
  canvas.onlostpointercapture = (e) => {
    if (look?.id === e.pointerId) look = null;
  };
  function aim(e) {
    if (e.pointerId !== pad) return;
    const box = stick.getBoundingClientRect(),
      x = e.clientX - box.x - box.width / 2,
      y = e.clientY - box.y - box.height / 2;
    const scale = Math.max(box.width * 0.32, Math.hypot(x, y));
    h = x / scale;
    v = -y / scale;
    stick.firstElementChild.style.transform = 'translate(' + h * 29 + 'px,' + -v * 29 + 'px)';
    wake();
  }
  stick.onpointerdown = (e) => {
    if (pad != null) return;
    document.activeElement?.blur();
    pad = e.pointerId;
    stick.setPointerCapture(pad);
    aim(e);
  };
  stick.onpointermove = aim;
  stick.onlostpointercapture = (e) => {
    if (e.pointerId === pad) {
      pad = null;
      h = v = 0;
      stick.firstElementChild.style.transform = '';
    }
  };
  return () => {
    stop();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  };
}
