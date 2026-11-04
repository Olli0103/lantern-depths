// The scene and the rail: painting, markers, nearby objects, satchel, compass
// and the object action panel. Rendering only reads the VM; every action is a
// parser command sent through app.run.
import { app, $, button, notice } from './app.js';
import { renderLog } from './journal.js';
import { SceneMenu } from '../scene-menu.js';
import { updatePainting } from '../painting.js';
import { hasPainting } from '../art.js';
import { damState } from '../dam-region.js';
import { renderDiscovery, observation } from '../discovery.js';
import { scenes, sceneObjects, undergroundRooms, ambienceFor } from '../scenes.js';
import { actionsFor, relations, relationsFor, noun } from '../interactions.js';
import { renderLayers, hasItemArt, itemArt } from '../layers.js';
import { sceneVariant } from '../world-state.js';
import { chapterFor, paintingFor, sceneStates } from '../presentation.js';
import { Arrival, rememberedWays, markRememberedWays } from '../stage.js';
import { O, F, symbolName } from '../symbols.js';

const DEFAULT_INSTRUCTION = 'Explore the scene, or write what you want to do.';
const narrow = () => window.matchMedia('(max-width:760px)').matches;
const arrival = new Arrival(), wayButtons = {};
let lastArrival = '';
export let sceneMenu;

export function cancelTarget() {
  app.targeting = null;
  document.body.classList.remove('targeting');
  $('instruction').textContent = DEFAULT_INSTRUCTION;
}

export function select(id, anchor = null) {
  const { engine } = app;
  if (app.targeting) {
    const attempt = app.targeting;
    if (attempt.id === id) { cancelTarget(); return; }
    app.run(relations[attempt.relation].command(noun(engine, attempt.id), noun(engine, id)));
    return;
  }
  app.selected = id;
  if (!anchor) sceneMenu.close();
  renderSelection();
  if ((anchor || narrow()) && sceneMenu.open(id)) return;
  if (narrow()) $('selection').scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

export function clearSelection() {
  app.selected = null;
  cancelTarget();
  $('selection').hidden = true;
}

export function showDetail(id, text) {
  const { engine } = app;
  $('detail-title').textContent = engine.name(id);
  $('detail-text').textContent = text.replace(/\n*>\s*$/, '').trim();
  const image = $('detail-art');
  image.className = '';
  image.style.cssText = '';
  image.hidden = !hasItemArt(id) || !engine.visible(id);
  if (!image.hidden) itemArt(engine, id, image);
  sceneMenu.close();
  $('detail').showModal();
}

function renderSelection() {
  const { engine } = app, id = app.selected;
  if (!id) { $('selection').hidden = true; sceneMenu.close(); return; }
  $('selection').hidden = false;
  $('selected-name').textContent = engine.name(id);
  document.querySelectorAll('[data-select-id]').forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.selectId) === id)));
  $('verbs').replaceChildren();
  $('relations').replaceChildren();
  $('contents').replaceChildren();
  for (const verb of actionsFor(engine, id)) {
    button(verb, () => {
      const text = app.run(verb.toLowerCase() + ' ' + noun(engine, id));
      if (text && ['Read', 'Examine'].includes(verb) && engine.lit()) showDetail(id, text);
    }, $('verbs'));
  }
  const children = engine.lit() ? engine.children(id).filter(child => engine.visible(child)) : [];
  if (children.length) {
    const heading = document.createElement('p');
    heading.textContent = 'Contents';
    $('contents').append(heading);
    for (const child of children) {
      button(engine.name(child), () => select(child), $('contents')).setAttribute('aria-label', `Select contents: ${engine.name(child)}`);
    }
  }
  if (engine.parent(id) === O.ADVENTURER) {
    for (const [relation, spec] of relationsFor(engine, id)) {
      button(spec.label, () => {
        app.targeting = { id, relation };
        document.body.classList.add('targeting');
        $('instruction').textContent = `${engine.name(id)} → ${spec.label.toLowerCase()} Choose a target · Esc to cancel`;
        sceneMenu.close();
        notice('Select a visible object or another item in your satchel.');
      }, $('relations'));
    }
  }
}

// A labelled group of controls (the dam's wall buttons) opens a small panel.
function groupHotspot(h, ids) {
  const { engine } = app;
  const el = button(h.label, () => {
    $('detail-title').textContent = h.label;
    $('detail-art').hidden = true;
    $('detail-text').replaceChildren();
    for (const id of ids) {
      if (!engine.visible(id)) continue;
      const row = document.createElement('div');
      row.className = 'control-row';
      const label = document.createElement('span');
      label.textContent = engine.name(id);
      row.append(label);
      for (const verb of ['Examine', 'Push']) {
        button(verb, () => { $('detail').close(); app.run(`${verb.toLowerCase()} ${noun(engine, id)}`); }, row)
          .setAttribute('aria-label', `${verb} ${engine.name(id)}`);
      }
      $('detail-text').append(row);
    }
    $('detail').showModal();
  }, $('hotspots'), 'hotspot');
  el.style.left = h.x + '%';
  el.style.top = h.y + '%';
  el.dataset.label = h.label;
}

function renderHotspots(scene, hasArt, visible) {
  const { engine } = app;
  for (const h of (hasArt ? scene?.hotspots ?? [] : [])) {
    if (h.ids) {
      const ids = h.ids.filter(id => visible.includes(id));
      if (ids.length) groupHotspot(h, ids);
      continue;
    }
    if (!visible.includes(h.id)) continue;
    const el = button('+', element => select(h.id, element), $('hotspots'), 'hotspot');
    el.style.left = h.x + '%';
    el.style.top = h.y + '%';
    el.setAttribute('aria-label', `Inspect ${engine.name(h.id)}`);
    el.dataset.label = engine.name(h.id);
    el.dataset.selectId = h.id;
    el.setAttribute('aria-pressed', String(app.selected === h.id));
  }
}

function objectButton(id, label, parent, iconClass) {
  const el = button(label, () => select(id), parent);
  el.dataset.selectId = id;
  el.setAttribute('aria-pressed', String(app.selected === id));
  if (hasItemArt(id)) {
    const icon = document.createElement('span');
    icon.className = iconClass;
    icon.setAttribute('aria-hidden', 'true');
    itemArt(app.engine, id, icon);
    el.prepend(icon);
  }
}

function placeholder(parent, text) {
  const p = document.createElement('p');
  p.textContent = text;
  parent.append(p);
}

export function render() {
  const { engine } = app;
  const state = engine.state(), scene = sceneVariant(engine, scenes[state.room]), lit = engine.lit();
  const sceneEl = $('scene');
  const locationName = scene?.ending ? 'Inside the Barrow' : state.name;
  $('location').textContent = lit ? locationName : 'Darkness';
  $('journal-location').textContent = lit ? locationName : 'Darkness';
  $('stats').textContent = `SCORE ${state.score} / 350 · MOVES ${state.turns}`;
  $('caption').textContent = lit ? (scene?.caption ?? 'Beyond the familiar.') : 'It is pitch black. You are likely to be eaten by a grue.';
  $('chapter-label').textContent = chapterFor(engine);
  const hasArt = lit && hasPainting(scene?.art);
  sceneEl.dataset.underground = String(undergroundRooms.has(state.room));
  updatePainting(sceneEl, $('painting-source'), $('painting'), hasArt ? paintingFor(engine, scene) : null, scene?.cell, locationName);
  sceneEl.dataset.dark = String(!lit);
  // Lit by a light the player brings, not by the room itself.
  sceneEl.dataset.lantern = String(lit && !engine.flag(state.room, F.ONBIT));
  sceneEl.dataset.room = state.room;
  sceneEl.dataset.roomName = symbolName(state.room) ?? '';
  if (hasArt) renderLayers(engine, $('object-layers'), select, button);
  else $('object-layers').replaceChildren();
  app.sound.setScene(ambienceFor(engine));
  $('unpainted').hidden = hasArt || !lit;

  // Markers introduce themselves once per newly lit room, never on every command.
  $('hotspots').replaceChildren();
  const arrivalKey = lit ? String(state.room) : '', arrived = !!arrivalKey && arrivalKey !== lastArrival;
  $('hotspots').dataset.arrived = String(arrived);
  lastArrival = arrivalKey;
  arrival.mark(sceneEl, arrived);
  const visible = scene?.ending ? [] : sceneObjects(engine);
  renderHotspots(scene, hasArt, visible);

  const dam = damState(engine);
  sceneEl.dataset.damEnabled = String(lit && state.room === O.DAM_ROOM && dam.enabled);
  const flooding = lit && state.room === O.MAINTENANCE_ROOM;
  sceneEl.dataset.leaking = String(flooding && dam.waterLevel > 0);
  sceneEl.style.setProperty('--flood-height', `${flooding ? Math.max(0, Math.min(50, dam.waterLevel * 3.5)) : 0}%`);
  $('scene-state').textContent = sceneStates(engine).join(' / ');

  $('objects').replaceChildren();
  for (const id of visible) objectButton(id, engine.name(id), $('objects'), 'nearby-icon');
  if (!visible.length) {
    placeholder($('objects'), scene?.ending ? 'Your adventure is complete. The conclusion is in your journal.'
      : lit ? 'Look around. There may be more than meets the eye.' : 'You cannot see your surroundings.');
  }
  $('inventory').replaceChildren();
  const items = engine.inventory();
  $('count').textContent = items.length;
  for (const item of items) {
    const lamp = item.id === O.LAMP && engine.flag(O.LAMP, F.ONBIT);
    objectButton(item.id, item.name + (lamp ? ' · lit' : ''), $('inventory'), 'inventory-icon');
  }
  if (!items.length) placeholder($('inventory'), 'A little room for whatever you find.');

  const sel = app.selected;
  if (sel && !visible.includes(sel) && !(engine.carried(sel) && engine.visible(sel))) {
    app.selected = null;
    $('selection').hidden = true;
  }
  renderSelection();
  sceneMenu.sync();
  markRememberedWays(wayButtons, lit ? rememberedWays(app.discovery, state.room) : new Map());
  document.querySelectorAll('.compass button, #vertical button, #command-form button').forEach(el => {
    if (el.id !== 'undo') el.disabled = !!engine.vm.quit;
  });
  $('undo').disabled = !app.undo.length;
  renderLog();
}

function buildCompass() {
  const compass = document.querySelector('.compass');
  const rose = [['NW', 'northwest'], ['N', 'north'], ['NE', 'northeast'], ['W', 'west'], ['✦', null], ['E', 'east'], ['SW', 'southwest'], ['S', 'south'], ['SE', 'southeast']];
  for (const [label, command] of rose) {
    if (command) {
      const el = button(label, () => app.run(command), compass);
      el.setAttribute('aria-label', `Go ${command}`);
      wayButtons[command] = el;
    } else {
      const span = document.createElement('span');
      span.textContent = label;
      compass.append(span);
    }
  }
  for (const direction of ['up', 'down', 'in', 'out']) wayButtons[direction] = button(direction, () => app.run(direction), $('vertical'));
}

export function installScene() {
  sceneMenu = new SceneMenu($('scene'), $('selection'), $('selection-home'), $('scene-actions'), $('command-form'));
  $('scene-actions-close').addEventListener('click', () => sceneMenu.close(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { cancelTarget(); notice(''); } });
  $('map').addEventListener('click', () => {
    renderDiscovery(app.discovery, $('map-content'), app.engine && observation(app.engine));
    $('map-dialog').showModal();
  });
  $('map-close').addEventListener('click', () => $('map-dialog').close());
  $('detail-close').addEventListener('click', () => $('detail').close());
  buildCompass();
}
