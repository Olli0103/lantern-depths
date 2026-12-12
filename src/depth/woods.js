import { builder } from './model.js';
export const woods = new Set([64, 85, 137, 209, 87, 32, 167, 221, 238, 128, 160, 5, 244]);
export function exterior(e, id, visible) {
  const front = id === 64,
    back = id === 85,
    house = front || back || id === 137 || id === 209;
  const b = builder(house ? 911 : 128),
    { box, stone, round, pipe, tri, rand, range: r, pick, tint, light, lantern, points } = b;
  const wood = '#60453a',
    iron = '#34303a',
    slate = '#343948',
    cream = '#d0c5aa';
  const grass = ['#7b953c', '#5a7f42', '#426331', '#2c543c', '#41633e', '#80904c'];
  const path = (z) => (house ? 0.63 + Math.sin(z * 0.67 - 0.4) * 0.69 : Math.sin(z * 0.6) * 1.46);
  box(0, -0.16, -3, 90, 0.29, 70, '#3f482b', 3);
  for (let i = 0; i < 130; i++) {
    const z = r(-12, 10),
      x = path(z) + r(-0.6, 0.6);
    stone(x, -0.069, z, r(0.58, 1.1), 0.093, r(0.55, 1.05), tint('#8d7158', r(0.65, 1.09)), 3, 0, r(0, 6));
  }
  for (let i = 0; i < 260; i++) {
    const z = r(-6, 10),
      x = path(z) + r(-1.75, 1.75),
      s = r(0.015, 0.115);
    stone(x, 0.008, z, s, s * r(0.22, 0.64), s * r(0.63, 1.6), tint('#756960', r(0.4, 1.6)), 3, 0, r(0, 6));
  }
  for (const z of [2.4, 4.75, 5.1, 7.2, -4])
    stone(path(z) - 0.26, 0.012, z, 0.79, 0.016, 0.43, '#434659', 7, 0, 0.24);
  function fir(x, z, h) {
    const w = h * r(0.095, 0.167);
    pipe(x, h * 0.48, z, h * 0.021, h, 0.021, wood, 2, 7);
    const close = z > -14 && z < 19;
    for (let j = 0; j < 10; j++) {
      const y = h * (0.18 + j * 0.079),
        rad = w * (1 - j * 0.084),
        twist = rand() * 6;
      const col = tint(pick(['#173d30', '#1f4937', '#153e37', '#2a5140']), r(0.65, 1.1));
      const num = close ? 18 : 9;
      for (let i = 0; i < num; i++) {
        const a = twist + (i * 6.283) / num,
          dx = Math.sin(a),
          dz = Math.cos(a),
          l = rad * r(0.61, 1.26);
        const v = [x + dx * l, y - r(0.01, 0.08) * h, z + dz * l];
        const apex = [x, y + 0.135 * h, z];
        for (const side of [-1, 1]) {
          const edge = [
            x + (dx + side * dz * 0.53) * l * 0.64,
            y + 0.01 * h,
            z + (dz - side * dx * 0.53) * l * 0.64,
          ];
          tri(apex, v, edge, col, 5);
          if (close) {
            const needle = [
              x + (dx + side * dz * 0.31) * l * 0.96,
              v[1] + r(-0.033, 0.05) * h,
              z + (dz - side * dx * 0.31) * l * 0.96,
            ];
            tri(edge, v, needle, col, 5);
          }
        }
      }
    }
  }
  for (let j = 0; j < 4; j++)
    for (let i = -11; i < 12; i++) {
      const x = i * 2.6 + r(-1, 1),
        z = -9 - j * 6 + r(-2, 2);
      if (x < -3 && x > -11 && j === 0) continue;
      if (Math.abs(x + 3.12 + (12.85 - z) * 0.031) < 2.05) {
        fir(x, z, 4.4);
        continue;
      }
      fir(x, z, r(6, 16) * (j === 0 ? 0.73 : 1));
    }
  for (let s of [-1, 1]) for (let i = 0; i < 13; i++) fir(s * r(house ? 6.7 : 3.75, 16), r(-9, 8), r(7, 17));
  for (const [x, z, h] of [
    [-6.9, 1, 12],
    [6.5, 2, 13],
    [-4, -4, 5.6],
    [5.3, -4, 11],
    [-7.7, 5.2, 15],
    [5.6, 5.5, 16],
  ])
    fir(x, z, h);
  for (let i = 0; i < 150; i++) {
    const x = r(-11, 11),
      z = r(-9, 8),
      s = r(0.17, 1.1);
    if (
      (Math.abs(x + 3) < 1.9 && z > 2) ||
      Math.abs(x - path(z)) < 2.8 ||
      (house && Math.abs(x) < 4.4 && z < 2)
    )
      continue;
    stone(
      x,
      0.09,
      z,
      s,
      s * r(0.35, 1.2),
      s * 0.8,
      pick(['#435050', '#5a604d', '#3f474a', '#484541']),
      3,
      r(-0.2, 0.2),
      r(0, 5),
    );
  }
  for (let i = 0; i < 22000; i++) {
    const x = r(-10, 9),
      z = r(-6, 9),
      d = Math.abs(x - path(z));
    if (d < r(0.76, 1.67) || (house && z < 0.05 && x > -3.3 && x < 4.4)) continue;
    const h = r(0.045, 0.32) * (1 + 0.38 * Math.sin(5 * x + 3 * z)),
      w = r(0.012, 0.049);
    tri(
      [x - w, -0.02, z],
      [x + w, -0.02, z + 0.014],
      [x + r(-0.15, 0.15), h, z + r(-0.1, 0.1)],
      pick(grass),
      5,
    );
    if (i % 36 === 0) {
      const f = h + 0.19;
      tri([x - 0.01, 0, z], [x + 0.01, 0, z], [x, f, z], '#709843');
      for (let j = 0; j < 4; j++)
        stone(
          x + 0.023 * Math.sin(j * 3),
          f - 0.039 * j,
          z,
          0.026,
          0.046,
          0.026,
          i % 72 ? '#b483ea' : '#e9bd7a',
          5,
        );
    }
  }
  // Finish the reverse sightlines without changing the seed of the original set.
  function surround(view) {
    for (let i = 0; i < 86; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * r(1.7, 30);
      const z = r(18, 33);
      fir(x, z, r(6, 19));
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 10; i++) fir(side * r(house ? 7.4 : 5, 18), r(8, 18), r(8, 15));
    for (let i = 0; i < 160; i++) {
      const z = r(10, 25),
        x = path(z) + r(-0.86, 0.86);
      stone(x, -0.067, z, r(0.36, 0.88), 0.096, r(0.47, 1.3), tint('#8d7158', r(0.68, 1)), 3, 0, r(0, 6));
    }
    for (let i = 0; i < 1100; i++) {
      const z = r(8, 23),
        x = r(-12, 12);
      if (Math.abs(x - path(z)) < r(0.85, 1.6)) continue;
      const h = r(0.12, 0.59),
        c = pick(grass);
      for (let j = 0; j < 3; j++)
        tri(
          [x - 0.043, 0, z],
          [x + 0.043, 0, z + 0.04],
          [x + r(-0.19, 0.19), h * r(0.48, 1), z + r(-0.18, 0.18)],
          c,
          5,
        );
    }
    return b.done(view, 0);
  }
  if (!house) {
    if (id === 5) {
      pipe(-2.52, 3.59, 2, 0.63, 13, 0.37, wood, 2);
      box(-0.38, 1.16, 2.65, 4.95, 0.43, 0.54, wood, 1, 0.04);
      return surround([[0.18, 3.33, 6.1], [0, 1.67, 1.9], 61]);
    }
    if (id === 244) {
      for (let j = 0; j < 64; j++)
        stone(r(-4, 4), r(0.14, 1.55), r(-4, -1.94), 1.84, 1.77, 1.54, '#5e684b', 3);
      for (const s of [-1, 1]) box(s * 1.25, 1.47, 0.15, 0.68, 3.14, 0.86, '#626366', 3);
      box(0, 3.23, 0.15, 3.61, 0.71, 0.99, '#737575', 3);
      box(0, 1.5, 0.03, 1.94, 3, 0.43, '#44444a', 3);
      points[190] = [0, 1.55, 0.34];
      lantern(-1.77, 1.62, 1.21);
    }
    if (id === 160) {
      if (visible.includes(29)) {
        for (let i = 0; i < 9; i++)
          box(
            0.22 * i - 1,
            e.flag(29, 11) ? 0.65 : 0.04,
            4,
            0.083,
            0.05,
            1.3,
            iron,
            6,
            0,
            0,
            e.flag(29, 11) ? 1.5 : 0,
          );
        points[29] = [0, 0.13, 4];
      }
      if (visible.includes(157)) {
        for (let i = 0; i < 80; i++)
          stone(
            (visible.includes(29) ? -2.34 : 0) + r(-1, 1),
            r(0.07, 0.19),
            r(3.2, 4.7),
            0.29,
            0.061,
            0.23,
            pick(['#b76929', '#895328', '#c48b37']),
            5,
            0,
            r(0, 6),
          );
        points[157] = [visible.includes(29) ? -2.34 : 0, 0.28, 4];
      }
    }
    return surround([[0.1, 1.86, 8.5], [0, 1.53, 0], 54]);
  }
  // Weathered clapboards, cut slate gables and a stone chimney.
  const cx = 0.8;
  box(cx, 1.77, -3.3, 7.8, 3.54, 6.6, wood, 2);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 14; i++)
      box(
        -3.01 + i * 0.61 + (j % 2) * 0.26,
        j * 0.15 + 0.075,
        0,
        0.594,
        0.143,
        0.27,
        tint('#746760', r(0.58, 1.22)),
        3,
      );
  for (let j = 0; j < 21; j++) {
    const y = 0.62 + j * 0.15;
    box(cx, y, 0, 7.82, 0.156, 0.13, tint(cream, r(0.78, 1.05)), 1, 0, 0, -0.11);
    for (let s of [-1, 1]) box(cx + 3.9 * s, y, -3.3, 0.14, 0.151, 6.62, tint(cream, r(0.8, 1)), 1, 0, 0);
  }
  for (let s of [-1, 1]) box(cx + 3.86 * s, 2.1, 0.071, 0.18, 3.16, 0.19, wood, 2);
  function roof(x, y, z, width, height, depth, rot = false) {
    const angle = Math.atan2(height, width),
      len = Math.hypot(width, height);
    for (let side of [-1, 1]) {
      const at = (u, v, t, w, h, d, color, mat = 0) =>
        box(
          x + (rot ? t : u * side),
          y + v,
          z + (rot ? -u * side : t),
          w,
          h,
          d,
          color,
          mat,
          -side * angle,
          rot ? Math.PI / 2 : 0,
        );
      at(width * 0.5, height * 0.5, 0, len + 0.18, 0.22, depth, iron, 1);
      const rows = Math.ceil(len / 0.244),
        cols = Math.ceil(depth / 0.39);
      for (let j = 0; j < rows; j++) {
        const u = (j + 0.5) / rows;
        for (let k = 0; k < cols; k++)
          at(
            u * width,
            (1 - u) * height + 0.19 + r(-0.012, 0.013),
            ((k + 0.5 - cols / 2 + (j % 2) * 0.24) * depth) / cols,
            len / rows + 0.035,
            0.08,
            depth / cols - 0.007,
            tint(slate, r(0.55, 1.5)),
            3,
          );
      }
      at(width * 0.5, height * 0.5, depth / 2, len + 0.22, 0.22, 0.21, wood, 1);
      at(width * 0.5, height * 0.5 + 0.14, depth / 2 + 0.033, len + 0.22, 0.068, 0.23, cream, 1);
    }
    for (let j = 0; j < height / 0.136; j++) {
      const w = Math.max(0.035, (1 - (j * 0.136) / height) * width * 2);
      box(
        x + (rot ? depth / 2 - 0.28 : 0),
        y + j * 0.136,
        z + (rot ? 0 : depth / 2 - 0.28),
        w,
        0.135,
        0.12,
        tint(cream, r(0.72, 1.02)),
        1,
        0,
        rot ? Math.PI / 2 : 0,
      );
    }
  }
  roof(cx, 3.56, -3.3, 3.87, 2.22, 8.74, true);
  roof(cx, 3.28, -1.34, 2, 2.6, 4.13);
  box(cx, 4.44, 0.51, 0.14, 2.7, 0.145, wood, 2);
  box(cx, 3.54, 0.48, 3.56, 0.18, 0.16, wood, 1);
  for (let s of [-1, 1]) box(cx + s * 0.81, 4.07, 0.5, 0.13, 1.1, 0.14, wood, 2);
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 2; j++)
      box(
        3.4 + (j - 0.5) * 0.454,
        3.55 + i * 0.218,
        -2.36,
        0.448,
        0.212,
        0.87,
        tint('#824e3e', r(0.66, 1.27)),
        3,
      );
  box(3.4, 6.82, -2.36, 1.08, 0.22, 1.06, wood, 3);
  for (let i = 0; i < 2; i++) pipe(3.17 + i * 0.45, 7.1, -2.36, 0.16, 0.53, 0.2, wood, 3);
  function windowAt(x, y, z, scale, boarded, open) {
    const s = scale;
    box(x, y, z, 1.16 * s, 1.53 * s, 0.09, iron);
    for (let k of [-1, 1]) {
      box(x + k * 0.6 * s, y, z + 0.065, 0.1 * s, 1.55 * s, 0.15, wood, 2);
      box(x, y + k * 0.76 * s, z + 0.12, 1.41 * s, 0.11 * s, 0.26, wood, 1);
    }
    for (let j = 0; j < 3; j++)
      for (let k of [-1, 1]) {
        if (open && j === 0) continue;
        box(
          x + k * 0.265 * s,
          y + (j - 1) * 0.477 * s,
          z + 0.05,
          0.477 * s,
          0.418 * s,
          0.035,
          boarded ? '#ba6129' : '#fca53e',
          4,
        );
      }
    if (boarded)
      for (let k of [-1, 0, 1])
        box(
          x,
          y + k * 0.455 * s,
          z + 0.193,
          1.44 * s,
          0.32 * s,
          0.066,
          tint(wood, r(0.7, 1.17)),
          1,
          r(-0.17, 0.17),
        );
    else if (open) box(x, y + 0.067 * s, z + 0.16, 1.16 * s, 0.091, 0.16, wood, 1);
    light(x, y, z + 0.33, boarded ? 0.64 : 1.55, 2.95);
  }
  windowAt(cx, 4.36, 0.6, 0.77, true);
  for (let s of [-1, 1]) windowAt(cx + 2.55 * s, 1.93, 0.11, 1, true);
  if (front) {
    box(cx, 1.55, 0.18, 1.76, 2.53, 0.26, iron);
    for (let j = 0; j < 8; j++)
      box(cx - 0.665 + j * 0.19, 1.53, 0.326, 0.18, 2.39, 0.11, tint('#773f23', r(0.68, 1)), 2);
    for (let s of [-1, 1]) box(cx + s * 0.84, 1.54, 0.36, 0.15, 2.5, 0.25, wood, 2);
    for (let j = 0; j < 4; j++)
      box(
        cx,
        0.96 + j * 0.435,
        0.51 + j * 0.025,
        1.95,
        0.28,
        0.066,
        tint('#966740', r(0.63, 1.03)),
        1,
        [0.13, -0.3, 0.23, -0.09][j],
      );
    for (let j = 0; j < 3; j++)
      box(cx, 0.075 + j * 0.146, 0.84 - j * 0.21, 2.9 - j * 0.18, 0.15, 1.51 - j * 0.18, '#807770', 3);
    for (let s of [-1, 1]) {
      box(cx + 1.41 * s, 1.65, 1.17, 0.168, 3.15, 0.168, wood, 2);
      for (let h of [0.46, 2.66]) box(cx + 1.41 * s, h, 1.17, 0.235, 0.22, 0.23, wood, 2);
      box(cx + 1.13 * s, 2.64, 1.17, 0.125, 0.86, 0.125, wood, 2, -s * 0.75);
    }
    box(cx, 3, 0.73, 3.43, 0.2, 1.85, wood, 1, 0, 0, 0.18);
    for (let i = 0; i < 17; i++) box(cx - 1.6 + 0.2 * i, 3.16, 0.74, 0.19, 0.12, 1.96, slate, 3, 0, 0, 0.18);
    lantern(cx - 1.08, 2.22, 0.72, 1.19);
    points[121] = [cx, 1.61, 0.62];
  } else if (back) {
    windowAt(cx, 1.65, 0.16, 1.12, false, e.flag(243, 11));
    points[243] = [cx, 1.61, 0.36];
  } else windowAt(cx, 1.93, 0.12, 1, true);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const x = cx + s * (1.85 + j * 0.82),
        z = 3.92 - 0.49 * j;
      box(x, 0.52, z, 0.145, 1.18, 0.15, wood, 2, r(-0.1, 0.1));
      for (let y of [0.42, 0.87])
        box(x + s * 0.41, y, z - 0.245, 0.99, 0.132, 0.093, wood, 1, r(-0.1, 0.1), s * 0.54);
    }
    for (let i = 0; i < 330; i++) {
      const h = r(0.03, 3.6),
        x = cx + s * (3.74 - r(0, 1.22) * (1 - h / 5));
      stone(x, h, 0.28 + r(0, 0.12), r(0.04, 0.145), r(0.058, 0.17), 0.081, pick(grass), 5, rand() * 3);
    }
  }
  if (front) {
    const x = -3.27,
      z = 5.64;
    box(x, 0.682, z, 0.17, 1.45, 0.17, wood, 2);
    box(x, 1.29, z, 0.63, 0.1, 1.021, wood, 1);
    const red = '#a83721',
      open = e.flag(230, 11);
    for (let s of [-1, 1]) box(x + s * 0.262, 1.54, z, 0.033, 0.41, 0.921, red, 6);
    for (let j = 0; j < 16; j++) {
      const a = ((j + 0.5) * Math.PI) / 16;
      box(
        x + Math.cos(a) * 0.265,
        1.73 + 0.265 * Math.sin(a),
        z,
        0.063,
        0.029,
        0.935,
        red,
        6,
        a - Math.PI / 2,
      );
    }
    for (let k of open ? [-1] : [-1, 1]) {
      box(x, 1.525, z + k * 0.46, 0.51, 0.405, 0.036, red, 6);
      pipe(x, 1.72, z + k * 0.46, 0.254, 0.036, 0.254, red, 6, 16, 0, 0, Math.PI / 2);
    }
    box(
      x,
      open ? 1.32 : 1.79,
      z + (open ? 0.77 : 0.495),
      0.468,
      0.065,
      open ? 0.65 : 0.08,
      open ? iron : '#ffbd67',
      6,
    );
    box(x + 0.307, 1.91, z, 0.038, 0.69, 0.067, iron, 6);
    box(x + 0.31, 2.16, z + 0.135, 0.039, 0.2, 0.29, '#eb3722', 6);
    points[230] = [x, 1.75, z + 0.51];
    if (visible.includes(76) && e.parent(76) === 230) {
      box(x, 1.42, z + 0.56, 0.415, 0.04, 0.47, '#fff3cf', 1, 0, 0.22);
      points[76] = [x, 1.41, z + 0.77];
    }
    // A low, hooded path light on the gatepost.
    box(-4.17, 0.83, 4.65, 0.18, 1.77, 0.18, wood, 2);
    lantern(-4.17, 1.98, 4.65, 1.05);
  }
  const view = front
    ? [[-3.12, 2.12, 12.85], [-1.02, 2.38, 0], 46]
    : back
      ? [[3.6, 1.92, 8], [1, 1.63, 0.18], 53]
      : [[id === 137 ? 5.8 : -4, 2.03, 9.3], [0, 1.91, 0], 53];
  return surround(view);
}
