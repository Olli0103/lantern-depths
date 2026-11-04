// Lantern Depths: an illustrated interface to the original Zork I story.
// The story file decides everything; the modules in src/ui only render VM
// state and turn clicks into ordinary parser commands.
//
//   ui/app.js       shared session state and DOM helpers
//   ui/scene.js     painting, markers, nearby objects, satchel, compass
//   ui/commands.js  running commands, Undo, restoring sessions
//   ui/journal.js   the journal and its newest-response peek
//   ui/saves.js     quick save, named slots, import/export, New game
//   ui/settings.js  sound, music, reading comfort, help
//   ui/layout.js    phone/desktop/stage layout and journal placement
import storyAdapters from './story-adapters.json' with { type: 'json' };
import { app, $, notice } from './ui/app.js';
import { installScene, render } from './ui/scene.js';
import { installCommands, beginAdventure } from './ui/commands.js';
import { installSaves } from './ui/saves.js';
import { installSettings } from './ui/settings.js';
import { installLayout } from './ui/layout.js';
import { Engine } from './engine.js';

const sha256 = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');

// Load and verify every supported build: new games use the source build, and
// a save keeps the exact engine it was made with.
async function start() {
  try {
    await Promise.all(Object.entries(storyAdapters).map(async ([id, adapter]) => {
      const response = await fetch(id === 'source' ? './story-source.z3' : './story.z3');
      if (!response.ok) throw Error('The story could not be loaded.');
      const bytes = new Uint8Array(await response.arrayBuffer());
      const hash = await sha256(bytes);
      if (hash !== adapter.sha256) throw Error('Story integrity check failed. Reload to get a consistent build.');
      const probe = new Engine(window.ZVM, bytes);
      app.storyCatalog[id] = { bytes, hash, signature: probe.vm.signature };
    }));
    app.story = app.storyCatalog.source.bytes;
    app.storyHash = app.storyCatalog.source.hash;
    beginAdventure();
    render();
  } catch (e) {
    notice(e.message);
    $('location').textContent = 'Unable to begin';
  }
}

// Order matters for Escape: the object panel closes first, then targeting is
// cancelled, then a phone or stage journal folds away.
installScene();
installCommands();
installSaves();
installSettings();
installLayout();
start();
