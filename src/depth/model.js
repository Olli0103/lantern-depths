import { Vector3, Euler, BoxGeometry, IcosahedronGeometry, CylinderGeometry, Color } from 'three';
const V = (...a) => new Vector3(...a);
const cube = new BoxGeometry(),
  rock = new IcosahedronGeometry(1, 0),
  smooth = new IcosahedronGeometry(1, 1);
const pipes = new Map();
export function camera(view, aspect, dx = 0, dy = 0, zoom = 1) {
  const [pos, aim, angle] = view,
    eye = V(...pos),
    target = V(...aim);
  const delta = eye.sub(target).applyAxisAngle(V(0, 1, 0), dx);
  delta.y += dy;
  eye.add(target);
  const f = target.clone().sub(eye).normalize(),
    right = f
      .clone()
      .cross(V(0, 1, 0))
      .normalize(),
    up = right.clone().cross(f);
  const size = (Math.tan((angle * Math.PI) / 360) * Math.max(1, 1.29 / aspect)) / zoom;
  right.multiplyScalar(size * aspect);
  up.multiplyScalar(size);
  return {
    data: [...eye, ...f, ...right, ...up],
    project(point) {
      const v = V(...point).sub(eye),
        z = v.dot(f);
      return [50 + (50 * v.dot(right)) / right.lengthSq() / z, 50 - (50 * v.dot(up)) / up.lengthSq() / z];
    },
  };
}
export function builder(seed) {
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (l, h) => l + rand() * (h - l),
    pick = (a) => a[Math.floor(rand() * a.length)];
  const lights = [],
    points = {},
    buffer = new Float32Array(210000 * 13);
  let count = 0;
  const colors = new Map();
  function tint(hex, f = 1) {
    if (typeof hex !== 'string') return hex.map((x) => x * f);
    if (!colors.has(hex)) colors.set(hex, new Color(hex).toArray());
    return colors.get(hex).map((x) => x * f);
  }
  function tri(a, b, c, col, mat = 0) {
    if (count >= buffer.length) throw Error('Scene triangle limit');
    for (const p of [a, b, c, tint(col)]) {
      buffer[count++] = p[0];
      buffer[count++] = p[1];
      buffer[count++] = p[2];
    }
    buffer[count++] = mat;
  }
  function mesh(g, x, y, z, w, h, d, col, mat = 0, rz = 0, ry = 0, rx = 0) {
    const a = g.attributes.position,
      q = g.index?.array,
      vertices = [];
    const e = new Euler(rx, ry, rz, 'YXZ');
    for (let i = 0; i < a.count; i++) {
      const v = V(a.getX(i) * w, a.getY(i) * h, a.getZ(i) * d).applyEuler(e);
      vertices.push([x + v.x, y + v.y, z + v.z]);
    }
    for (let i = 0; i < (q?.length ?? a.count); i += 3)
      tri(vertices[q?.[i] ?? i], vertices[q?.[i + 1] ?? i + 1], vertices[q?.[i + 2] ?? i + 2], col, mat);
  }
  const box = (...a) => mesh(cube, ...a),
    stone = (...a) => mesh(rock, ...a),
    round = (...a) => mesh(smooth, ...a);
  function pipe(x, y, z, r, h, top, col, mat = 0, sides = 10, rz = 0, ry = 0, rx = 0) {
    const k = top / r + ':' + sides;
    if (!pipes.has(k)) pipes.set(k, new CylinderGeometry(top / r, 1, 1, sides));
    mesh(pipes.get(k), x, y, z, r, h, r, col, mat, rz, ry, rx);
  }
  function light(x, y, z, power = 1, reach = 5, rgb = [1, 0.36, 0.078]) {
    lights.push(x, y, z, ...rgb.map((a) => a * power), reach);
  }
  function lantern(x, y, z, s = 1, on = true) {
    const brass = '#956333';
    pipe(x, y, z, s * 0.095, 0.27 * s, 0.117 * s, on ? '#ffe9a4' : '#59747a', on ? 4 : 6);
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box(x + i * 0.084 * s, y, z + j * 0.084 * s, 0.014 * s, 0.29 * s, 0.014 * s, brass, 6);
    for (const i of [-1, 1]) pipe(x, y + i * 0.143 * s, z, 0.145 * s, 0.038 * s, 0.143 * s, brass, 6);
    pipe(x, y + 0.21 * s, z, 0.17 * s, 0.12 * s, 0.059 * s, '#292632', 6);
    pipe(x, y + 0.27 * s, z, 0.058 * s, 0.06 * s, 0.052 * s, brass, 6);
    if (on) light(x, y, z, 2.1 * s, 4.2 * s);
  }
  return {
    rand,
    range,
    pick,
    tint,
    tri,
    box,
    stone,
    round,
    pipe,
    light,
    lantern,
    points,
    done: (view, mode, moon = [-0.054, 0.253, -1]) => ({
      view,
      mode,
      points,
      params: [mode, lights.length / 7, ...moon, ...lights],
      geo: buffer.slice(0, count),
    }),
  };
}
