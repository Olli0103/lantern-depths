// Sound, music, reading comfort and help. None of these advance the story.
import { app, $, notice } from './app.js';
import { MusicCue } from '../music.js';

export function installSettings() {
  $('sound').addEventListener('click', async () => {
    $('sound').disabled = true;
    try {
      const enabled = await app.sound.toggle();
      $('sound').textContent = enabled ? 'Sound on' : 'Sound off';
      $('sound').setAttribute('aria-pressed', String(enabled));
    } catch (e) { notice(e.message); } finally { $('sound').disabled = false; }
  });
  const music = new MusicCue((enabled, error) => {
    $('music').textContent = enabled ? 'Stop music' : 'Play opening music';
    $('music').setAttribute('aria-pressed', String(enabled));
    if (error) notice(error);
  });
  void music.autostart();
  $('music').addEventListener('click', async () => {
    $('music').disabled = true;
    try { await music.toggle(); } catch (e) { notice(e.message); } finally { $('music').disabled = false; }
  });
  $('volume').addEventListener('input', e => {
    const value = Number(e.target.value) / 100;
    app.sound.setVolume(value);
    music.setVolume(value);
  });
  $('text-size').addEventListener('change', e => document.documentElement.style.setProperty('--journal-size', e.target.value + 'px'));
  $('reduce-motion').checked = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('reduce-motion').addEventListener('change', e => document.documentElement.classList.toggle('reduce-motion', e.target.checked));
  $('parser-help').addEventListener('click', () => $('help-dialog').showModal());
  $('menu-help').addEventListener('click', () => { $('preferences').open = false; $('help-dialog').showModal(); });
  $('help-close').addEventListener('click', () => $('help-dialog').close());
}

export const reducedMotion = () => $('reduce-motion').checked || matchMedia('(prefers-reduced-motion: reduce)').matches;
