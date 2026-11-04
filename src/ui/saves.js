// Quick save/load, named slots, file import/export and New game.
import { app, $, button, notice, checkpoint, downloadFile } from './app.js';
import { journalText } from './journal.js';
import { render, clearSelection } from './scene.js';
import { applyCheckpoint, beginAdventure } from './commands.js';
import { QUICK_SAVE_KEY, MAX_SAVE_BYTES, SLOT_COUNT, decodeSave, saveSlot, readSlot, slotMetadata } from '../saves.js';

function renderSlots() {
  $('save-slots').replaceChildren();
  for (let id = 1; id <= SLOT_COUNT; id++) {
    const row = document.createElement('section');
    row.className = 'save-slot';
    $('save-slots').append(row);
    const raw = readSlot(localStorage, id), meta = slotMetadata(raw);
    const label = document.createElement('label');
    label.htmlFor = `slot-name-${id}`;
    label.textContent = `Adventure ${id}`;
    row.append(label);
    const name = document.createElement('input');
    name.id = label.htmlFor;
    name.maxLength = 60;
    name.value = meta?.label ?? '';
    name.placeholder = 'Name this adventure';
    row.append(name);
    const date = document.createElement('small');
    date.textContent = meta ? (meta.savedAt ? new Date(meta.savedAt).toLocaleString() : 'Earlier save') : 'Empty slot';
    row.append(date);
    button('Save here', () => {
      try {
        if (raw && !window.confirm('Replace this saved adventure?')) return;
        saveSlot(localStorage, id, name.value, checkpoint());
        renderSlots();
        $('saves-notice').textContent = 'Adventure saved.';
      } catch (e) { $('saves-notice').textContent = 'Save failed: ' + e.message; }
    }, row);
    const load = button('Load adventure', () => {
      try {
        const saved = readSlot(localStorage, id);
        if (!saved) throw Error('Empty slot.');
        applyCheckpoint(saved, { recoverable: true });
        $('saves-dialog').close();
        notice('Saved adventure restored. Undo returns to where you just were.');
      } catch (e) { $('saves-notice').textContent = 'Load failed: ' + e.message; }
    }, row);
    load.disabled = !raw;
  }
}

export function installSaves() {
  $('save').addEventListener('click', () => {
    if (!app.engine) return;
    try {
      localStorage.setItem(QUICK_SAVE_KEY, JSON.stringify(checkpoint()));
      notice('Your place in the story is saved in this browser.');
    } catch (e) { notice('Save failed: ' + e.message); }
  });
  $('load').addEventListener('click', () => {
    if (!app.story) return;
    try {
      const raw = localStorage.getItem(QUICK_SAVE_KEY);
      if (!raw) throw new Error('No saved adventure in this browser yet.');
      applyCheckpoint(raw, { recoverable: true });
      notice('Welcome back. Your adventure has been restored. Undo returns to where you just were.');
    } catch (e) { notice('Load failed: ' + e.message); }
  });
  $('save-manager').addEventListener('click', () => {
    if (!app.engine) return;
    try {
      renderSlots();
      $('saves-notice').textContent = '';
      $('preferences').open = false;
      $('saves-dialog').showModal();
    } catch (e) { notice('Saves unavailable: ' + e.message); }
  });
  $('saves-close').addEventListener('click', () => $('saves-dialog').close());
  $('save-export').addEventListener('click', () => {
    if (app.engine) downloadFile('lantern-depths-adventure.json', JSON.stringify(checkpoint()), 'application/json');
  });
  $('transcript-export').addEventListener('click', () => downloadFile('lantern-depths-journal.txt', journalText(), 'text/plain;charset=utf-8'));
  $('save-import').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > MAX_SAVE_BYTES) throw Error('Save is too large.');
      const raw = await file.text();
      // Validate completely before offering to replace the current session.
      decodeSave(raw, window.ZVM, app.story, app.storyHash, undefined, app.storyCatalog);
      if (!window.confirm('Load this adventure file? Your current unsaved progress will be replaced.')) return;
      applyCheckpoint(raw);
      $('saves-dialog').close();
      notice('Adventure file loaded. Use Save to keep it in this browser.');
    } catch (error) {
      $('saves-notice').textContent = 'Import failed: ' + error.message;
    } finally { e.target.value = ''; }
  });
  $('new').addEventListener('click', () => {
    if (!app.story || !window.confirm('Start a new adventure? Your saved game will remain available.')) return;
    app.undo.clear();
    app.commands.reset();
    beginAdventure();
    clearSelection();
    render();
    notice('A new adventure begins.');
  });
}
