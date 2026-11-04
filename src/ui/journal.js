// Journal content: the authoritative record of the original story's text.
import { app, $, mobileLayout, stageView } from './app.js';
import { latestResponse } from '../stage.js';

export function addEntry(command, text) {
  app.history.push({ command, text: text.replace(/\n*>\s*$/, '').trim() });
  app.history = app.history.slice(-150);
}

// Keep the beginning of the newest response readable, even when it is taller
// than the viewport. Earlier history remains scrollable.
export function scrollToLatest() {
  const log = $('transcript'), latest = log.lastElementChild;
  log.scrollTop = latest ? latest.offsetTop - parseFloat(getComputedStyle(log).paddingTop) : 0;
}

export function renderLog() {
  const log = $('transcript');
  log.replaceChildren();
  $('journal-toggle').toggleAttribute('data-unread', $('journal-body').hidden);
  for (const entry of app.history) {
    if (entry.command) {
      const p = document.createElement('p');
      p.className = 'command';
      p.textContent = '› ' + entry.command;
      log.append(p);
    }
    // Keep the opening attribution in scrollback while initially showing the room.
    const split = entry.text.indexOf('\n\n');
    const parts = !entry.command && split >= 0 ? [entry.text.slice(0, split), entry.text.slice(split + 2)] : [entry.text];
    for (const text of parts) {
      const p = document.createElement('p');
      p.textContent = text;
      log.append(p);
    }
  }
  scrollToLatest();
  renderPeek();
}

// Mobile keeps the journal folded behind the painting and stage view keeps it
// in a drawer; both surface the newest response (original text, trimmed, never
// paraphrased) so a click has a visible reply without leaving the scene.
export function renderPeek() {
  const peek = $('journal-peek'), stage = stageView();
  const short = latestResponse(app.history, stage ? 280 : 180);
  peek.textContent = short;
  peek.hidden = !short || !$('journal-body').hidden || !(mobileLayout.matches || stage);
  peek.dataset.command = stage ? (app.history.at(-1)?.command ?? '') : '';
}

export const journalText = () => app.history.map(e => (e.command ? '› ' + e.command + '\n' : '') + e.text).join('\n\n');
