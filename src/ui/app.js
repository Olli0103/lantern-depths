// Shared state and small DOM helpers for the interface modules in src/ui.
// `app` is the one live session: modules read and replace its fields, and
// nothing else holds game state. `app.run` is installed by commands.js.
import { UndoHistory, CommandHistory } from '../checkpoints.js';
import { capture } from '../saves.js';
import { Discovery } from '../discovery.js';
import { Soundscape } from '../audio.js';

export const $ = id => document.getElementById(id);

export const app = {
  engine: null,           // the running Engine
  story: null,            // bytes of the story new games use
  storyHash: '',
  storyCatalog: {},       // every verified build, so old saves keep their engine
  history: [],            // journal entries: { command, text }
  discovery: new Discovery(),
  selected: null,         // selected object ID
  targeting: null,        // { id, relation } while choosing a target
  undo: new UndoHistory(),
  commands: new CommandHistory(),
  sound: new Soundscape(),
  run: () => {},
};

export const checkpoint = () => capture(app.engine, app.history, app.discovery, app.storyHash);
export const notice = text => { $('notice').textContent = text; };

export const mobileLayout = matchMedia('(max-width:760px)');
const stageLayout = matchMedia('(min-width:761px)');
export const stageView = () => document.body.classList.contains('stage') && stageLayout.matches;

export function button(label, action, parent, className) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.setAttribute('aria-label', label);
  if (className) el.className = className;
  el.addEventListener('click', event => {
    action(el, event);
    // Keyboard activation of an object moves focus to its first action.
    if (event.detail === 0 && el.matches('[data-select-id],.scene-object') && !$('selection').hidden) {
      $('verbs').querySelector('button')?.focus({ preventScroll: true });
    }
  });
  parent.append(el);
  return el;
}

export function downloadFile(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type })), link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
