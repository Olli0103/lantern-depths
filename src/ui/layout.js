// Responsive shell: where the journal and utilities live on phones, desktop
// and stage view, the on-screen keyboard, and the desktop journal's height.
import { app, $, mobileLayout, stageView } from './app.js';
import { renderPeek, scrollToLatest } from './journal.js';
import { sceneMenu } from './scene.js';
import { reducedMotion } from './settings.js';
import { LanternLight, storedStageView, storeStageView } from '../stage.js';

// null follows the layout's default; true/false is the player's own choice.
let journalPreference = null;
let utilityHomes = [];

function setJournal(expanded) {
  $('journal-toggle').setAttribute('aria-expanded', String(expanded));
  $('journal-body').hidden = !expanded;
  // On phones the open journal covers the scene; keep focus inside it.
  for (const el of document.querySelectorAll('.world,.sidebar,footer')) el.inert = expanded && mobileLayout.matches;
  if (expanded) $('journal-toggle').removeAttribute('data-unread');
  if (app.engine) renderPeek();
  if (expanded) requestAnimationFrame(scrollToLatest);
}

function responsiveLayout() {
  // Rehome utility buttons, never duplicate their IDs or event listeners.
  for (const { node, marker } of utilityHomes) {
    if (mobileLayout.matches) $('mobile-utilities').append(node);
    else marker.after(node);
  }
  // Stage view keeps the journal folded into a drawer; its newest response is in the scene.
  setJournal(journalPreference ?? (!mobileLayout.matches && !stageView()));
  $('preferences').open = false;
}

function setStageView(enabled) {
  document.body.classList.toggle('stage', enabled);
  $('stage-toggle').setAttribute('aria-pressed', String(enabled));
  journalPreference = null;
  responsiveLayout();
  sceneMenu.position();
  sizeDesktopJournal();
}

function chooseJournal(expanded) {
  journalPreference = expanded;
  setJournal(expanded);
}

// iOS visualViewport shrinks/pans with the keyboard; keep the dock in that
// visible viewport, without changing story state or forcing input focus.
function syncViewport() {
  const v = window.visualViewport;
  const keyboard = mobileLayout.matches && document.activeElement === $('command');
  const offset = keyboard && v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0;
  document.documentElement.style.setProperty('--keyboard-offset', offset + 'px');
}

// Fill spare desktop space without changing the mobile journal or creating a
// scroll/resize feedback loop: measure the journal in document coordinates.
let journalFrame;
function sizeDesktopJournal() {
  cancelAnimationFrame(journalFrame);
  journalFrame = requestAnimationFrame(() => {
    if (mobileLayout.matches || stageView() || $('journal-body').hidden) return;
    const log = $('transcript'), footer = document.querySelector('body>footer');
    const rect = log.getBoundingClientRect(), status = $('notice');
    const margins = getComputedStyle(status);
    const reserve = footer.getBoundingClientRect().height + status.getBoundingClientRect().height
      + parseFloat(margins.marginTop) + parseFloat(margins.marginBottom) + 8;
    const height = Math.max(96, Math.floor($('command-form').getBoundingClientRect().top - (rect.top + scrollY) - reserve));
    const value = height + 'px';
    if (log.style.getPropertyValue('--journal-height') !== value) log.style.setProperty('--journal-height', value);
  });
}

export function installLayout() {
  utilityHomes = ['sound', 'map', 'save', 'load'].map(id => {
    const node = $(id), marker = document.createComment(id);
    node.before(marker);
    return { node, marker };
  });
  $('stage-toggle').addEventListener('click', () => {
    const enabled = !document.body.classList.contains('stage');
    storeStageView(enabled);
    setStageView(enabled);
  });
  $('journal-toggle').addEventListener('click', () => chooseJournal($('journal-body').hidden));
  $('journal-peek').addEventListener('click', () => { chooseJournal(true); $('transcript').focus({ preventScroll: true }); });
  $('journal-close').addEventListener('click', () => { chooseJournal(false); $('journal-toggle').focus(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if ((mobileLayout.matches || stageView()) && !$('journal-body').hidden) { chooseJournal(false); $('journal-toggle').focus(); }
    $('preferences').open = false;
  });
  mobileLayout.addEventListener('change', responsiveLayout);
  window.visualViewport?.addEventListener('resize', syncViewport);
  window.visualViewport?.addEventListener('scroll', syncViewport);
  $('command').addEventListener('focus', syncViewport);
  $('command').addEventListener('blur', syncViewport);
  const journalSizer = new ResizeObserver(sizeDesktopJournal);
  for (const el of [$('scene'), $('command-form'), $('notice'), document.querySelector('.masthead'), document.querySelector('.section-head'), document.querySelector('body>footer')]) journalSizer.observe(el);
  new MutationObserver(sizeDesktopJournal).observe($('journal-body'), { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', sizeDesktopJournal);
  new LanternLight($('scene'), reducedMotion);
  setStageView(storedStageView());
}
