import { builder } from './model.js';
import { damState } from '../dam-region.js';
import { worldState } from '../world-state.js';
const bronze = '#b07d43',
  slate = '#495658',
  brass = '#d5a25c',
  steel = '#3b434b',
  oak = '#7d5040';
export const canyonRooms = new Set([
  21, 22, 30, 37, 45, 47, 53, 74, 111, 125, 162, 166, 174, 178, 182, 184, 202,
]);
export function canyon(e, id) {
  const river = [37, 45, 53, 174, 182].includes(id),
    cliffs = [166, 184, 30].includes(id),
    falls = [47, 125, 202].includes(id),
    dam = [111, 178].includes(id);
  const b = builder(river ? 17 : id),
    { range: r, box, stone, pipe, tri, light, lantern, points, tint } = b;
  const { gates, low, enabled } = damState(e);
  const level = id === 178 && low ? -3.2 : 0;
  const water = '#276178',
    bank = cliffs ? '#c2af8b' : '#7b6a65';
  box(0, level - 0.12, -7, 42, 0.22, 66, water, 7);
  for (let i = 0; i < 180; i++) {
    const x = r(-7, 7),
      z = r(-22, 6);
    stone(x, level - 0.028, z, r(0.12, 0.68), 0.044, r(0.04, 0.21), '#5a909c', 7, 0, r(-0.16, 0.16));
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const z = 8 - i * 1.72,
        d = s * (8.1 + 1.9 * Math.sin(z * 0.32) + r(-1, 1));
      const h = r(5, 14),
        w = r(1.43, 3.54);
      const c = tint(cliffs ? '#d1c5ab' : '#737080', r(0.53, 1.08));
      for (let j = 0; j < 4; j++)
        stone(
          d,
          h * (j * 0.25 - 0.08),
          z,
          w * (1.2 - 0.084 * j),
          h * 0.34,
          2.52,
          c,
          3,
          r(-0.12, 0.12),
          r(-0.32, 0.32),
        );
      for (let j = 0; j < 3; j++) {
        const x = d + r(-1.6, 1.6),
          height = r(1.26, 4.4);
        pipe(x, h - 0.16, z, 0.096, height, 0.05, oak, 2, 6);
        for (let k = 0; k < 4; k++)
          pipe(
            x,
            h + height * (k * 0.16 - 0.27),
            z,
            height * (0.26 - 0.043 * k),
            height * 0.52,
            0.012,
            '#1f443c',
            5,
            9,
          );
      }
      for (let j = 0; j < 4; j++)
        stone(d * 0.61 + r(-0.6, 0.6), level, z + r(-1, 1), r(0.3, 1.4), r(0.22, 1.4), 1.42, bank, 3);
    }
  }
  if (!river && id !== 202) {
    for (let i = 0; i < 100; i++) {
      const x = r(-7, 7),
        z = r(1.73, 9);
      stone(x, -0.3, z, 1.52, r(0.45, 0.7), 1.46, bank, 3, r(-0.1, 0.1), r(-0.4, 0.4));
    }
  }
  if (falls) {
    for (let j = 0; j < 52; j++) {
      const x = (j - 26) * 0.22;
      stone(x, 2.32, -8, 0.6, 5.22, 1.4, slate, 3);
      box(
        x,
        3.31,
        -6.34 + r(-0.24, 0.24),
        0.32,
        r(6.3, 7.4),
        0.33,
        tint('#9cd8e4', r(0.56, 1.06)),
        7,
        -0.015,
        0,
        -0.157,
      );
      for (let k = 0; k < 3; k++) stone(x, r(0.18, 0.88), r(-6.3, -4.3), 0.73, 0.65, 0.71, '#a4ceda', 3);
    }
    const spectrum = ['#e15a55', '#dd995c', '#edd59a', '#86bc8e', '#649ad2', '#835cb8'];
    for (let j = 0; j < 42; j++)
      for (let i = 0; i < 6; i++) {
        const a = (j * Math.PI) / 41,
          w = 5.1 + i * 0.109;
        box(
          w * Math.cos(a),
          w * Math.sin(a),
          -2.27,
          0.14,
          0.46,
          worldState(e).rainbow ? 0.42 : 0.038,
          spectrum[i],
          4,
          a,
        );
      }
  }
  if (dam) {
    for (let i = -5; i <= 5; i++) {
      box(i * 2.35, 1.28, -7, 2.31, 7.6, 1.52, '#808487', 3);
      box(i * 2.35, 1.42, -6.08, 0.38, 7.9, 0.61, slate, 3);
      if (i % 2 === 0) lantern(i * 2.35, 5.66, -6.09, 1.25);
      if (i < 5) box(i * 2.35 + 1.16, gates ? 2.16 : 0.44, -6.12, 1.75, 3.79, 0.21, steel, 6);
    }
    points[223] = [-1.3, 3.32, -6];
    if (id === 178) {
      box(0, 0.23, 4, 12, 0.53, 5.81, slate, 3);
      for (let i = -4; i <= 4; i++) pipe(i, 1, 1.36, 0.06, 1.26, 0.06, bronze, 6);
      box(0, 1.6, 1.36, 9, 0.096, 0.096, bronze, 6);
      box(1.29, 1.47, 2.17, 1.53, 2.07, 0.6, steel, 6);
      box(1.29, 1.55, 2.5, 1.28, 1.73, 0.08, bronze, 6);
      pipe(1.47, 1.54, 2.65, 0.21, 0.23, 0.21, brass, 6, 6, 0, 0, 1.57);
      stone(1.61, 2.16, 2.59, 0.094, 0.094, 0.085, enabled ? '#78ff8a' : '#303632', enabled ? 4 : 6);
      light(0.32, 2.43, 3.41, 1.89, 4);
      points[9] = [0.87, 1.29, 2.61];
      points[210] = [1.47, 1.54, 2.8];
      points[200] = [1.61, 2.16, 2.66];
    }
  }
  const high = [22, 162, 21, 202].includes(id);
  return b.done(
    high
      ? [[2.9, 9, 7], [0, 2, -5], 60]
      : river
        ? [[0, 1.26, 5], [0, 2, -7], 64]
        : [[0.23, 2.27, 6.42], [0, id === 178 ? 1.68 : 1.55, -2.46], 54],
    0,
  );
}
export function equipment(b, e, id, visible) {
  const { range: r, box, pipe, light, stone, lantern, points } = b;
  if ([89, 120, 224].includes(id)) {
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = s * (2.45 + i * 0.36);
        pipe(x, 2, -1, 0.152, 4, 0.152, i % 2 ? steel : bronze, 6, 12);
        for (let j = 0; j < 4; j++) pipe(x, j + 0.25, -1, 0.183, 0.16, 0.183, steel, 6);
        if (i === 1) lantern(x, 2.6, -0.38);
      }
    if (id === 120) {
      for (let i = 0; i < 12; i++) box(0, 0.13 + i * 0.18, 0.78 - i * 0.36, 4.32, 0.29, 0.49, slate, 3);
      return;
    }
    box(0, 1.24, -0.12, 3.71, 2.49, 0.73, steel, 6);
    box(0, 1.63, 0.32, 3.47, 1.38, 0.21, bronze, 6);
    if (id === 224) {
      const state = damState(e);
      for (const [j, obj] of [225, 63, 151, 212].entries()) {
        const x = -1.24 + j * 0.81;
        pipe(x, 1.63, 0.51, 0.28, 0.14, 0.28, steel, 6, 15, 0, 0, 1.571);
        pipe(
          x,
          1.63,
          0.6,
          0.22,
          0.11,
          0.22,
          ['#407af1', '#ffcb2f', '#80462c', '#da3e31'][j],
          6,
          15,
          0,
          0,
          1.571,
        );
        points[obj] = [x, 1.63, 0.71];
      }
      if (state.leak && state.waterLevel >= 0) {
        for (let i = 0; i < 42; i++)
          stone(2.49, r(0.19, 1.41), r(-0.88, -0.43), 0.07, 0.18, 0.07, '#8dc6ef', 7);
        points[49] = [2.49, 1.32, -0.38];
        box(0, Math.min(1.6, 0.12 + state.waterLevel * 0.1), 0, 11, 0.05, 18, '#375d67', 7);
      }
    } else {
      box(-0.48, 1.46, 0.46, 1.89, 1.66, 0.25, steel, 6);
      box(-0.48, 1.46, 0.61, 1.54, 1.33, 0.16, e.flag(207, 11) ? '#0a0c0d' : bronze, 6);
      pipe(0.98, 1.68, 0.56, 0.27, 0.25, 0.27, brass, 6, 8, 0, 0, 1.571);
      points[207] = [-0.48, 1.5, 0.74];
      points[101] = [0.98, 1.68, 0.74];
    }
    light(0, 2.88, 2.22, 1.63, 4, [0.34, 0.73, 1]);
  }
  if ([52, 110].includes(id)) {
    const broken = worldState(e).mirrorBroken;
    for (let j = 0; j < 3; j++)
      box(
        0,
        1.79,
        -0.56 + j * 0.15,
        3.22 - j * 0.22,
        3.48 - j * 0.22,
        0.19,
        [bronze, brass, '#557078'][j],
        j === 2 ? 7 : 6,
      );
    if (broken)
      for (let i = 0; i < 16; i++)
        box(r(-0.82, 0.82), r(0.8, 2.82), -0.15, 0.027, r(0.53, 1.8), 0.05, steel, 6, r(-2, 2));
    for (let s of [-1, 1]) lantern(1.96 * s, 1.55, 0.61);
    points[id === 52 ? 183 : 234] = [0, 1.62, -0.146];
  }
  if ([16, 72, 245, 249, 31, 11].includes(id)) {
    for (let s of [-1, 1]) box(s * 0.73, 2.04, -0.23, 0.14, 4.8, 0.14, oak, 2, 0, 0, -0.19);
    for (let j = 0; j < 14; j++) box(0, 0.313 * j, 0.14 - 0.06 * j, 1.53, 0.1, 0.132, bronze, 6);
    if (id === 31) box(0, 2, 0.39, 1.58, 4.82, 0.15, slate, 6, 0, 0, -0.64);
    if (id === 11) points[57] = [0, 1.12, 0.07];
    if (id === 245 || id === 249)
      for (let j = 0; j < 30; j++)
        pipe(1.66, j * 0.157, -0.59, j % 2 ? 0.094 : 0.057, 0.15, j % 2 ? 0.095 : 0.057, metalGrey, 6, 6);
  }
  if (id === 216) {
    const open = e.flag(29, 11);
    for (let i = 0; i < 10; i++)
      box(-1 + i * 0.22, 3.62, -0.27, 0.086, 0.093, 1.81, steel, 6, 0, 0, open ? 1.46 : 0);
    points[29] = [0, 3.59, -0.27];
  }
  if (id === 122 || id === 220) {
    for (let j = 0; j < 4; j++) box(-2.51 + j * 1.65, 1.24, -1.34, 0.81, 2.41, 0.63, slate, 3);
    if (id === 122)
      for (const s of [-1, 1]) {
        box(2.37 * s, 2.16, -0.76, 1.88, 1.73, 0.26, brass, 6);
        box(2.37 * s, 2.16, -0.58, 1.66, 1.49, 0.17, '#4e3026', 1);
      }
  }
  if (id === 129) points[35] = [0, 0.93, 0.32];
  if (id === 18) points[79] = [0, 0.96, 0.29];
  if (id === 69 || id === 4 || id === 2) {
    box(0, 1.79, -1.81, 3.64, 2.86, 0.46, '#8b7b63', 3);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 23; i++)
        box(-1.43 + i * 0.13, 0.86 + j * 0.225, -1.571, 0.036, r(0.06, 0.17), 0.03, steel, 3, r(-0.82, 0.82));
    if (id === 69) points[84] = [0, 1.79, -1.48];
    if (id === 2) points[71] = [0, 1.79, -1.48];
  }
}
const metalGrey = '#757c83';
