import { builder } from './model.js';
import { exterior, woods } from './woods.js';

import { canyonRooms, canyon, equipment } from './regions.js';
import { scenes } from '../scenes.js';
export const modeled = (id) => Object.hasOwn(scenes, id);
const oak = '#805336',
  beam = '#4f3026',
  metal = '#39373b',
  gold = '#c48c3f',
  rock = '#5e5e62';
function interior(e, id, vis) {
  const b = builder(457),
    { box, stone, pipe, round, light, lantern, range: r, tint, points } = b;
  const kitchen = id === 27,
    living = id === 75;
  for (let j = 0; j < 35; j++) {
    box(0, -0.086, j * 0.28 - 2, 10, 0.17, 0.273, tint(oak, r(0.69, 1)), 1);
    box(0, 4.27, j * 0.28 - 2, 10, 0.17, 0.275, beam, 1);
  }
  for (let s of [-1, 1]) {
    // Recessed connecting doorway between the kitchen and living room.
    if ((kitchen && s === -1) || (living && s === 1)) {
      box(s * 4.75, 2, 0.66, 0.25, 4.4, 6.32, oak, 2);
      box(s * 4.75, 2, 6.65, 0.25, 4.4, 2, oak, 2);
      box(s * 4.75, 3.54, 4.75, 0.25, 1.36, 1.88, oak, 2);
      for (const z of [3.82, 5.67]) box(s * 4.61, 1.51, z, 0.44, 3.02, 0.16, beam, 2);
      box(s * 4.61, 2.95, 4.75, 0.45, 0.19, 2.11, beam, 1);
      box(s * 7.8, 1.5, 4.75, 0.2, 3.2, 2, '#141416');
      box(s * 6.35, -0.06, 4.75, 3.2, 0.12, 2, oak, 1);
      for (const z of [3.81, 5.69]) box(s * 6.35, 1.51, z, 3.2, 3.03, 0.15, beam, 1);
      box(s * 6.35, 2.98, 4.75, 3.2, 0.22, 2, beam, 1);
      light(s * 5.7, 1.72, 4.75, 2.8, 3.4);
    } else box(s * 4.75, 2, 2.5, 0.25, 4.4, 10, oak, 2);
    for (let i = 0; i < 5; i++) {
      box(s * 4.54, 2, i * 1.95 - 1, 0.28, 4.25, 0.27, beam, 2);
      box(0, 3.98, i * 1.95 - 1, 9.5, 0.4, 0.32, beam, 1);
    }
  }
  for (let j = 0; j < 26; j++)
    box(0, j * 0.168, -1.34, 9.32, 0.164, 0.19, tint(kitchen ? '#ac8866' : '#946453', r(0.76, 1.05)), 1);
  for (let i = -2; i <= 2; i++) box(i * 2.15, 2, -1.12, 0.19, 4.2, 0.23, beam, 2);
  for (let y of [0.23, 3.66]) box(0, y, -1.07, 9.2, 0.21, 0.23, beam, 1);
  function shelves(x, y, w, n) {
    box(x, y / 2, -0.91, w, y, 0.33, '#281f20', 2);
    for (let s of [-1, 1]) box(x + (w / 2 - 0.06) * s, y / 2, -0.63, 0.13, y, 0.79, beam, 2);
    for (let i = 0; i <= n; i++) box(x, (i * (y - 0.19)) / n + 0.12, -0.57, w, 0.105, 0.87, oak, 1);
  }
  function table(x, z, w, h) {
    for (let s of [-1, 1])
      for (let t of [-1, 1]) box(x + s * (w / 2 - 0.15), h / 2, z + t * 0.57, 0.135, h, 0.135, beam, 2);
    box(x, h - 0.16, z, w - 0.19, 0.28, 1.18, beam, 1);
    for (let j = -2; j <= 2; j++) box(x, h, z + j * 0.31, w, 0.122, 0.303, tint(oak, r(0.8, 1.2)), 1);
  }
  if (kitchen) {
    const open = e.flag(243, 11);
    for (let j = 0; j < 14; j++)
      for (let i = 0; i < 3; i++)
        box(
          -0.74 + i * 0.62 + (j % 2) * 0.08,
          0.16 + j * 0.303,
          -0.87,
          0.608,
          0.295,
          0.85,
          tint(rock, r(0.6, 1.2)),
          3,
        );
    box(-0.07, 0.72, -0.34, 1.45, 1.37, 0.29, '#171721', 3);
    box(-0.07, 1.52, -0.38, 2.24, 0.19, 1, beam, 1);
    for (let s of [-1, 1]) box(-0.07 + s * 0.88, 0.72, -0.29, 0.29, 1.49, 0.62, rock, 3);
    for (let i = 0; i < 24; i++)
      stone(r(-0.73, 0.54), r(0.09, 0.24), r(-0.19, 0.07), 0.19, 0.127, 0.1, pickCoal(i), i % 4 ? 3 : 4);
    light(-0.12, 0.48, 0.21, 2.4, 4);
    points[43] = [-0.04, 2.24, -0.31];
    box(2.94, 2, -1, 1.83, 1.84, 0.17, beam, 2);
    for (let i = 0; i < 3; i++)
      for (let s of [-1, 1])
        box(
          2.94 + s * 0.428,
          1.45 + i * 0.541,
          -0.89,
          0.803,
          0.501,
          0.04,
          open && i === 0 ? '#142433' : '#4c849c',
          4,
        );
    box(2.94, open ? 1.69 : 1.13, -0.78, 2, 0.14, 0.37, oak, 1);
    points[243] = [2.94, 1.96, -0.69];
    light(2.94, 2, 0.2, 3.8, 6, [0.2, 0.55, 1]);
    shelves(-3, 3.1, 2.47, 4);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        pipe(-3.85 + j * 0.54, 0.4 + i * 0.72, -0.37, 0.16, r(0.29, 0.48), 0.117, i % 2 ? oak : '#857668', 3);
    table(-0.19, 2.06, 3.51, 1.04);
    points[169] = [-0.14, 0.91, 2.91];
    if (vis.includes(99) && e.parent(99) === 169) {
      round(-0.93, 1.43, 2.05, 0.34, 0.45, 0.28, '#a67741', 1);
      pipe(-0.93, 1.83, 2.05, 0.097, 0.23, 0.22, oak, 2);
      if (e.flag(99, 11)) pipe(-0.93, 1.96, 2.05, 0.19, 0.01, 0.19, metal);
      points[99] = [-0.93, 1.53, 2.05];
    }
    if (vis.includes(138) && e.parent(138) === 169) {
      pipe(0.7, 1.365, 2.1, 0.153, 0.52, 0.153, '#367768', 6);
      pipe(0.7, 1.706, 2.1, 0.143, 0.18, 0.061, '#5c9780', 6);
      pipe(0.7, 1.864, 2.1, 0.058, 0.155, 0.05, '#458776', 6);
      if (!e.flag(138, 11)) pipe(0.7, 1.971, 2.1, 0.04, 0.065, 0.044, oak);
      points[138] = [0.7, 1.61, 2.14];
    }
    lantern(-1.65, 1.425, 1.64);
  } else if (living) {
    box(-2.87, 1.38, -0.88, 1.86, 2.91, 0.39, '#2d2424', 2);
    for (let i = 0; i < 9; i++) box(-3.59 + i * 0.18, 1.35, -0.65, 0.171, 2.61, 0.12, oak, 2);
    for (const y of [0.48, 2.12]) box(-2.87, y, -0.55, 1.68, 0.125, 0.11, metal, 6);
    for (let j = 0; j < 9; j++)
      box(-3.38 + j * 0.13, 1.73, -0.53, 0.031, r(0.081, 0.21), 0.05, gold, 6, r(-0.51, 0.51));
    points[100] = [-2.87, 1.3, -0.43];
    shelves(2.52, 2.93, 2.84, 4);
    points[197] = [2.61, 1.5, -0.05];
    if (!e.flag(197, 11))
      for (let i = -1; i <= 1; i++) box(2.52 + 1.31 * i, 1.49, -0.109, 0.083, 2.82, 0.106, oak, 2);
    table(-0.46, 0.01, 1.89, 1.02);
    if (vis.includes(146) && !e.flag(146, 3)) {
      lantern(-0.83, 1.39, 0.14, 1.5, e.flag(146, 19));
      points[146] = [-0.83, 1.55, 0.29];
    }
    if (vis.includes(227) && !e.flag(227, 3)) {
      box(-0.34, 2.52, -0.82, 1.66, 0.102, 0.049, '#c1c6c7', 6, 0.15);
      box(0.18, 2.61, -0.763, 0.071, 0.48, 0.081, gold, 6, 0.15);
      points[227] = [-0.34, 2.55, -0.77];
    }
    const moved = vis.includes(240);
    if (moved) {
      const open = e.flag(240, 11);
      box(0.35, 0.03, 2.44, 1.77, 0.061, 1.51, '#080709');
      for (let j = 0; j < 8; j++)
        box(
          -0.408 + j * 0.218,
          open ? 0.79 : 0.079,
          open ? 1.73 : 2.44,
          0.207,
          open ? 1.47 : 0.085,
          open ? 0.081 : 1.43,
          oak,
          2,
        );
      for (let s of [-1, 1])
        box(0.35, open ? 0.78 + s * 0.5 : 0.142, open ? 1.82 : 2.44 + s * 0.5, 1.7, 0.07, 0.07, metal, 6);
      points[240] = [0.35, open ? 0.72 : 0.12, 2.49];
    }
    if (vis.includes(55)) {
      const x = moved ? -2.59 : 0.35,
        w = moved ? 1.92 : 3.74;
      for (let j = 0; j < 6; j++)
        box(
          x,
          0.017 + j * 0.007,
          2.49,
          w - j * 0.132,
          0.028,
          2.23 - j * 0.123,
          ['#762226', '#d29749', '#52192b', '#c38044', '#243138', '#8a2832'][j],
        );
      for (let j = 0; j < 5; j++)
        box(
          x,
          0.077 + j * 0.004,
          2.49,
          0.95 - j * 0.15,
          0.012,
          0.95 - j * 0.15,
          j % 2 ? '#711f23' : '#c3813a',
          1,
          0,
          0.785,
        );
      points[55] = [x, 0.16, 2.49];
    }
    lantern(2.25, 3.24, -0.42);
    lantern(-3.94, 1.91, -0.21);
  } else {
    for (let i = -2; i <= 2; i++)
      for (let s of [-1, 1]) box(i * 1.77, 2.55, 0.4 + i * 0.43, 0.21, 5.3, 0.25, beam, 2, s * 0.72);
    for (let j = 0; j < 13; j++) box(r(-3, 3), 0.4, r(-0.9, 1.4), 0.84, 0.81, 0.81, oak, 2, 0, r(-0.3, 0.3));
  }
  for (let i = 0; i < 26; i++) box(0, i * 0.168, 7.44, 9.42, 0.164, 0.19, tint(oak, r(0.69, 1)), 1);
  for (let i = -2; i <= 2; i++) box(i * 2.15, 2, 7.25, 0.18, 4.2, 0.23, beam, 2);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      box(s * (3.92 - 0.77 * i), 0.43, 6.73, 0.74, 0.87, 0.79, tint(oak, r(0.55, 0.88)), 1);
    for (const y of [0.23, 3.66]) box(s * 4.57, y, 3.11, 0.16, 0.15, 8.35, beam, 1);
  }
  lantern(2.15, 2.33, 7.01);
  light(-1.68, 3.38, 3.52, e.flag(146, 19) && e.visible(146) ? 8 : 4.4, 8);
  return b.done([[0.1, 2.5, 6.75], [0, 1.04, 0.4], 56], 1);
}
function pickCoal(i) {
  return i % 4 ? '#381e13' : '#ff6119';
}
function cavern(e, id, visible) {
  const name = e.state().name;
  const maze = /Maze|Dead End/.test(name),
    mine = /Mine|Ladder|Shaft|Timber/.test(name);
  const temple = /Temple|Altar|Egyptian|Dome|Hades|Land of|Treasure/.test(name);
  const wet = /Reservoir|Shore|Stream|Loud/.test(name) && !e.flag(95, 6);
  const chasm = /Chasm/.test(name),
    cellar = id === 33;
  const b = builder(maze ? 18 : mine ? 203 : id * 87),
    { box, stone, round, pipe, range: r, lantern, tint, points, light } = b;
  const stoneColor = temple ? '#9d8760' : mine ? '#514c4c' : '#586169';
  const floor = chasm ? -5 : 0;
  box(0, floor - 0.2, 0, 26, 0.36, 48, stoneColor, 3);
  for (let i = 0; i < 240; i++) {
    const z = r(-11, 6),
      x = r(-6, 6),
      s = r(0.06, 1.43);
    if (chasm && z < 1.38 && z > -6) continue;
    stone(x, -0.116, z, s, r(0.14, 0.28), s * 0.8, tint(stoneColor, r(0.53, 1.1)), 3, 0, r(0, 6));
  }
  if (wet) box(0, 0.22, -3.3, 12, 0.061, 12, '#174655', 7);
  else if (!chasm)
    for (let i = 0; i < 7; i++) stone(r(-2, 2), 0.071, r(-4, 4), r(0.45, 1.4), 0.036, r(0.26, 1), metal, 7);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 18; j++) {
      const z = 5 - j * 1.07,
        x = s * (maze ? 2.54 : 4.32);
      if (cellar || maze || temple || id === 122 || id === 220) {
        for (let i = 0; i < 11; i++)
          box(
            x + r(-0.06, 0.06),
            i * 0.484,
            z + (i % 2) * 0.54,
            0.67,
            0.47,
            1.047,
            tint(stoneColor, r(0.64, 1.21)),
            3,
          );
      } else {
        for (let i = 0; i < 4; i++)
          stone(
            x + r(-0.5, 0.5),
            1.7 * i,
            z,
            r(0.9, 1.83),
            2.13,
            1.62,
            tint(stoneColor, r(0.61, 1.21)),
            3,
            r(-0.46, 0.46),
            r(-0.3, 0.3),
          );
      }
      if (j % 3 === 0 && (mine || cellar || temple)) {
        box(0, 3.99, z, 8, 0.35, 0.41, temple ? stoneColor : beam, 1);
        box(s * 3.13, 1.95, z, 0.41, 4.05, 0.42, temple ? stoneColor : oak, 2);
        box(s * 2.66, 3.29, z, 0.25, 1.92, 0.31, temple ? rock : beam, 2, s * 0.75);
        if (temple) {
          pipe(s * 2.93, 1.96, z, 0.45, 3.85, 0.39, stoneColor, 3, 12);
          for (const y of [0.28, 3.63]) box(s * 2.93, y, z, 1.12, 0.44, 1.16, stoneColor, 3);
        }
      }
    }
    if (cellar || maze || temple || id === 122 || id === 220) {
      for (let j = 0; j < 13; j++)
        for (let i = 0; i < 6; i++)
          box(
            s * (1.46 + i * 0.84 + (j % 2) * 0.28),
            j * 0.39,
            -3.61,
            0.824,
            0.38,
            0.76,
            tint(stoneColor, r(0.62, 1.16)),
            3,
          );
      for (let j = 0; j < 12; j++) box(s * 1.07, j * 0.24, -3.12, 0.37, 0.229, 1.09, stoneColor, 3);
    }
    if (cellar || mine)
      for (let j = 0; j < 7; j++) {
        const x = s * r(2.42, 3.24),
          z = r(-3, 0.5);
        pipe(x, 0.56, z, 0.42, 1.09, 0.42, oak, 2, 12);
        for (let y of [0.19, 0.9]) pipe(x, y, z, 0.437, 0.079, 0.437, metal, 6, 12);
      }
  }
  if (cellar || temple || maze || id === 122 || id === 220) {
    for (let j = 0; j < 15; j++) {
      const a = (j * Math.PI) / 14;
      box(Math.cos(a) * 1.09, 2.68 + Math.sin(a) * 1.09, -3.09, 0.43, 0.233, 1.16, stoneColor, 3, a);
    }
    box(0, 4.29, -3.6, 4, 0.93, 0.9, stoneColor, 3);
  }
  box(0, 4.62, -1, 14, 0.91, 33, rock, 3);
  if (cellar)
    for (let j = 0; j < 14; j++) box(-2.63, 3.97 - j * 0.288, 3.46 - j * 0.26, 1.49, 0.131, 0.36, oak, 1);
  if (mine) for (let i = 0; i < 19; i++) box(0, 0.122, 4 - i * 0.93, 2.45, 0.142, 0.22, beam, 1);
  if (temple) {
    box(0, 0.48, -0.42, 2.57, 0.96, 1.38, stoneColor, 3);
    box(0, 1.04, -0.42, 2.92, 0.19, 1.55, rock, 3);
  }
  if (id === 127 && visible.includes(150) && !(e.prop(150, 7) & 0x8000)) {
    for (let s of [-1, 1]) {
      round(0.51 * s, 0.65, -0.42, 0.39, 0.72, 0.44, '#364446', 3);
      round(0.87 * s, 1.46, -0.42, 0.35, 0.81, 0.39, '#687143', 3, s * 0.29);
      stone(0.36 * s, 2.61, -0.58, 0.29, 0.26, 0.23, '#839152', 3);
    }
    round(0, 1.47, -0.42, 0.95, 0.89, 0.64, '#696040', 3);
    round(0, 2.38, -0.18, 0.56, 0.52, 0.53, '#797c51', 3);
    for (let s of [-1, 1]) stone(0.212 * s, 2.47, 0.294, 0.07, 0.04, 0.053, '#ffc450', 4);
    points[150] = [0, 1.59, 0.48];
  }
  // The return passage continues behind the arrival point.
  const span = maze ? 2.54 : 4.32;
  for (const s of [-1, 1])
    for (let j = 0; j < 10; j++) {
      for (let k = 0; k < 8; k++)
        box(s * span, j * 0.47, 6.4 + k * 1.04, 0.74, 0.46, 1.026, tint(stoneColor, r(0.62, 0.95)), 3);
      for (let k = 0; k < 4; k++)
        box(s * (1.55 + k * 0.9), j * 0.47, 9.23, 0.89, 0.46, 0.74, tint(stoneColor, r(0.62, 0.95)), 3);
    }
  equipment(b, e, id, visible);
  light(-1.26, 2.37, 3.66, 8.5, 8, [1, 0.48, 0.17]);
  light(1.33, 2.51, -4.68, 12, 8, [0.16, 0.6, 1.1]);
  if (cellar || temple || id === 122 || id === 220) lantern(1.48, 2.13, -2.61, 1.06);
  return b.done([[0.44, 1.97, 5.67], [0, 1.38, -1.6], 59], 2);
}
export function world(e, visible) {
  const id = e.state().room;
  return canyonRooms.has(id)
    ? canyon(e, id)
    : woods.has(id)
      ? exterior(e, id, visible)
      : [27, 75, 187].includes(id)
        ? interior(e, id, visible)
        : cavern(e, id, visible);
}
