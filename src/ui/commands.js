// Sending commands to the story, Undo, and swapping in a restored session.
import { app, $, notice, checkpoint } from './app.js';
import { addEntry } from './journal.js';
import { render, cancelTarget, clearSelection, sceneMenu } from './scene.js';
import { decodeSave } from '../saves.js';
import { Engine } from '../engine.js';
import { Discovery, observation } from '../discovery.js';
import { visualState, changedSounds } from '../interactions.js';

// Every interface action ends here as an ordinary parser command.
export function run(command) {
  command = command.trim();
  if (!command) return;
  const { engine } = app;
  const restoreActionFocus = $('selection').contains(document.activeElement);
  cancelTarget();
  try {
    const saved = checkpoint(), before = visualState(engine), seen = observation(engine);
    const output = engine.command(command);
    app.undo.push(saved);
    app.commands.add(command);
    app.discovery.record(seen, observation(engine), command);
    addEntry(command, output);
    for (const effect of changedSounds(before, visualState(engine))) app.sound.effect(effect);
    notice('');
    render();
    if (restoreActionFocus && !$('selection').hidden) $('verbs').querySelector('button')?.focus({ preventScroll: true });
    return output;
  } catch (e) {
    notice(e.message);
  }
}

// A Load is a reversible step, not a point of no return: the session being
// replaced is pushed onto the Undo history first, so a misclick on Load (which
// sits next to Save) costs nothing. Only an imported file clears the history.
export function applyCheckpoint(raw, { undo = false, recoverable = false } = {}) {
  const restored = decodeSave(raw, window.ZVM, app.story, app.storyHash, undo ? app.engine.entropy.snapshot() : undefined, app.storyCatalog);
  const previous = recoverable ? checkpoint() : null;
  app.engine = restored.engine;
  app.history = restored.history;
  app.discovery = restored.discovery;
  sceneMenu.close();
  clearSelection();
  for (const id of ['detail', 'map-dialog']) if ($(id).open) $(id).close();
  if (previous) app.undo.push(previous);
  else if (!undo) { app.undo.clear(); app.commands.reset(); }
  render();
}

// A fresh story session with the new-game build, its opening text journaled.
export function beginAdventure() {
  app.engine = new Engine(window.ZVM, app.story);
  app.discovery = new Discovery();
  app.discovery.record(null, observation(app.engine));
  app.history = [];
  addEntry('', app.engine.output);
}

export function installCommands() {
  app.run = run;
  $('command-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!app.engine) return;
    run($('command').value);
    $('command').value = '';
  });
  $('look').addEventListener('click', () => app.engine && run('look'));
  $('undo').addEventListener('click', () => {
    const saved = app.undo.peek();
    if (!saved) return;
    try {
      applyCheckpoint(JSON.stringify(saved), { undo: true });
      app.undo.pop();
      $('undo').disabled = !app.undo.length;
      notice('Last command undone. Your journal and discovered routes were restored.');
      $('command').focus({ preventScroll: true });
    } catch (e) {
      notice('Undo failed: ' + e.message);
    }
  });
  // Up/Down recall recent commands while keeping an unfinished draft.
  $('command').addEventListener('keydown', e => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    e.target.value = e.key === 'ArrowUp' ? app.commands.previous(e.target.value) : app.commands.next(e.target.value);
    e.target.setSelectionRange(e.target.value.length, e.target.value.length);
  });
  $('parser-inventory').addEventListener('click', () => app.engine && run('inventory'));
}
