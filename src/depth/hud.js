import './hud.css';
import { renderer } from './renderer.js';
const $ = (id) => document.getElementById(id);
const icon = (name) =>
  '<svg aria-hidden="true" class="ui-icon"><use href="./ui/icons.svg#icon-' + name + '"></use></svg>';
const lantern =
  '<svg viewBox="0 0 42 60" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><circle cx="21" cy="8" r="5"/><path d="M17 13h8l2 5 10 7-5 24 3 4H7l3-4-5-24 10-7zm-2 5h12M5 25h32M10 49h22M11 25l4 24m16-24-4 24M8 56h26"/><path fill="#ffe1a0" stroke="none" d="M21 45q-7-2 0-15 7 12 0 15"/></svg>';
function rose() {
  let lines = '';
  for (let i = 0; i < 72; i++)
    lines +=
      '<path d="M100 48v' + (i % 9 ? (i % 3 ? 3 : 6) : 10) + '" transform="rotate(' + i * 5 + ' 100 100)"/>';
  for (let i = 0; i < 8; i++) {
    const n = i % 2 ? 70 : 55;
    lines +=
      '<g transform="rotate(' +
      i * 45 +
      ' 100 100)"><path fill="#eac784" d="M100 ' +
      n +
      ' 108 100 100 100Z"/><path fill="#283132" d="M100 ' +
      n +
      ' 92 100 100 100Z"/></g>';
  }
  return (
    '<svg viewBox="0 0 200 200" stroke="currentColor" fill="none" stroke-width=".8" aria-hidden="true"><circle cx="100" cy="100" r="82" opacity=".38"/><circle cx="100" cy="100" r="55"/><circle cx="100" cy="100" r="43" opacity=".55"/>' +
    lines +
    '<circle cx="100" cy="100" r="8" fill="#121918"/><circle cx="100" cy="100" r="3" fill="currentColor"/></svg>'
  );
}
export function mount({ select, run, notice, closeSelection, toggle }) {
  const body = document.body,
    scene = $('scene');
  let timer;
  scene.insertAdjacentHTML(
    'beforeend',
    '<div id="stage"><canvas id="live" aria-hidden="true"></canvas><canvas id="traced" aria-label="3D environment. Use WASD to walk and drag to look around."></canvas><div id="pins"></div><div id="reticle"></div><span id="aim" hidden></span><div id="motes"></div></div>',
  );
  body.insertAdjacentHTML(
    'beforeend',
    `
 <div id="hud">
 <div class="topbar"><div class="wordmark">${lantern}<div>Lantern Depths<small id="scoreline"></small></div></div>
 <nav aria-label="Adventure tools">
 <button data-panel="bag" aria-label="Inventory">${icon('satchel')}<span>Inventory</span><i id="bagCount"></i></button>
 <button data-panel="journal" aria-label="Journal">${icon('journal')}<span>Journal</span></button>
 <button data-for="map" aria-label="Map">${icon('map')}<span>Map</span></button>
 <button data-panel="menu" aria-label="Settings">${icon('settings')}</button>
 </nav></div>
 <div id="shade"></div>
 <div id="instructions"><span>W A S D &nbsp; Walk &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; E &nbsp; Interact &nbsp; · &nbsp; F &nbsp; Mouse look</span><span>Move with the stick · Swipe to look</span></div>
 <div id="stick" role="group" aria-label="Walk"><i></i></div>
 <div id="narration"><div id="realm"></div><h1 id="where"></h1><p id="reply" aria-live="polite"></p></div>
 <div id="dial">${rose()}<div id="heading"></div><div id="bearings"></div><button id="ascend" aria-label="More directions" title="Up, down, in and out"></button><div id="levels" hidden></div></div>
 <div id="tools"><button data-panel="near">${icon('look')}Nearby</button><button id="recenter" hidden>Reset view</button></div>
 <div id="drawer" hidden><div class="drawer-head"><h2 id="drawer-title"></h2><button id="dismiss" aria-label="Close panel">×</button></div>
 <section id="custom-menu"><div class="shortcuts"><button data-for="save">Quick save</button><button data-for="load">Quick load</button></div>
 <button data-for="save-manager">Saved adventures</button>
 <button data-for="sound" id="ambience"></button><button data-for="music" id="theme"></button>
 <label><input id="refine" type="checkbox"> High quality live rendering</label>
 <label><input id="still" type="checkbox"> Reduce motion</label>
 <button id="classic">Switch to illustrated view</button>
 <button data-for="parser-help">How to play</button><button data-for="new">New game</button>
 <a href="https://github.com/Olli0103/lantern-depths" rel="noopener" target="_blank">Source &amp; credits</a></section>
 </div></div>`,
  );
  const render3 = renderer(select, notice, run, closeSelection);
  const host = $('hud'),
    panels = { near: $('objects'), bag: $('inventory'), journal: $('transcript'), menu: $('custom-menu') };
  const homes = Object.values(panels).map((el) => {
    const mark = document.createComment(el.id);
    el.before(mark);
    return [el, mark];
  });
  for (let i = 0; i < 43; i++) {
    const el = document.createElement('i');
    el.style.cssText =
      'left:' +
      Math.random() * 100 +
      '%;top:' +
      (28 + Math.random() * 64) +
      '%;animation-delay:-' +
      Math.random() * 14 +
      's;animation-duration:' +
      (5 + Math.random() * 10) +
      's';
    $('motes').append(el);
  }
  let panel;
  function close() {
    for (const [el, mark] of homes) if (mark.nextSibling !== el) mark.after(el);
    $('drawer').hidden = true;
    panel = null;
    body.classList.remove('drawer-open');
    $('levels').hidden = true;
  }
  function show(which) {
    const before = panel;
    close();
    if (before === which) return;
    closeSelection();
    panel = which;
    $('drawer-title').textContent = {
      near: 'Nearby',
      bag: 'Inventory',
      journal: 'Journal',
      menu: 'Settings',
    }[which];
    $('drawer').hidden = false;
    body.classList.add('drawer-open');
    $('drawer').append(panels[which]);
    $('ambience').textContent =
      $('sound').getAttribute('aria-pressed') === 'true' ? 'Mute ambience' : 'Enable ambience';
    $('theme').textContent = $('music').textContent;
    $('still').checked = $('reduce-motion').checked;
    if (which === 'journal') $('transcript').scrollTop = $('transcript').scrollHeight;
    $('dismiss').focus({ preventScroll: true });
  }
  $('still').onchange = () => {
    $('reduce-motion').click();
  };
  $('classic').onclick = () => {
    close();
    toggle(false);
  };
  $('dismiss').onclick = close;
  host.querySelectorAll('[data-panel]').forEach((x) => (x.onclick = () => show(x.dataset.panel)));
  host.querySelectorAll('[data-for]').forEach(
    (x) =>
      (x.onclick = () => {
        close();
        $(x.dataset.for).click();
      }),
  );
  for (const btn of document.querySelectorAll('.compass button,#vertical button')) {
    const el = btn.cloneNode(true);
    el.onclick = () => {
      close();
      btn.click();
    };
    if (btn.parentElement.id === 'vertical') $('levels').append(el);
    else {
      const i = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].indexOf(el.textContent),
        a = (i * Math.PI) / 4;
      el.style.left = 50 + 36 * Math.sin(a) + '%';
      el.style.top = 50 - 36 * Math.cos(a) + '%';
      $('bearings').append(el);
    }
  }
  $('ascend').onclick = () => {
    $('levels').hidden = !$('levels').hidden;
  };
  $('command').placeholder = 'Type a command…';
  const submit = $('command-form').querySelector('[type=submit]');
  const oldSubmit = submit.innerHTML,
    oldUndo = $('undo').innerHTML;
  function activate(on) {
    close();
    body.classList.toggle('cinema', on);
    document.title = on ? 'Lantern Depths — 3D adventure' : 'Lantern Depths — An illustrated adventure';
    submit.innerHTML = on
      ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 5v10H4m6-6-6 6 6 6"/></svg>'
      : oldSubmit;
    if (on) submit.setAttribute('aria-label', 'Submit command');
    else submit.removeAttribute('aria-label');
    $('undo').innerHTML = on
      ? '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M4 10h10a6 6 0 0 1 0 12h-2M4 10l6 6M4 10l6-6"/></svg>'
      : oldUndo;
    $('undo').title = 'Undo last command';
    document.querySelector('.world').inert = false;
    $('help-title').textContent = on ? 'Exploring in 3D' : 'A word to the curious';
    $('extra-help').hidden = !on;
  }
  $('help-title').insertAdjacentHTML(
    'afterend',
    '<p id="extra-help" hidden>Walk with WASD, hold Shift to run and drag or use the arrow keys to look around. Press F for mouse look and Escape to release the cursor. Press E to select an object near the reticle. On touchscreens use the stick and swipe to look. Walk to a room edge or through a doorway to try an exit. Reset view returns you to the starting position in this room. Select glowing diamonds to interact. Use the compass to move and its center for up, down, in and out. Settings lets you return to the illustrated view at any time. Press J for journal, I for inventory or M for map.</p>',
  );
  document.addEventListener('keydown', (ev) => {
    if (!body.classList.contains('cinema') || document.querySelector('dialog[open]')) return;
    if (ev.key === 'Escape') {
      close();
      return;
    }
    if (ev.altKey || ev.metaKey || ev.ctrlKey || ev.target.matches('input,textarea,select,button')) return;
    const key = ev.key.toLowerCase();
    if (key === 'j') show('journal');
    if (key === 'i') show('bag');
    if (key === 'm') $('map').click();
    if (key === '/') {
      ev.preventDefault();
      $('command').focus();
    }
  });
  document.addEventListener('pointerdown', (ev) => {
    if (!ev.target.closest('#drawer,[data-panel],#scene-actions,#levels,#ascend,dialog')) close();
  });
  const hideNotice = () => {
    clearTimeout(timer);
    if ($('notice').textContent)
      timer = setTimeout(() => {
        if (body.classList.contains('cinema')) notice('');
      }, 4500);
  };
  new MutationObserver(hideNotice).observe($('notice'), { childList: true });
  return {
    activate,
    close,
    update(e, vis, entry, active) {
      render3.update(e, vis, active);
      if (!active) return;
      for (const btn of document.querySelectorAll('#bearings button,#levels button'))
        btn.disabled = !!e.vm.quit;
      const { room, score, turns } = e.state(),
        name = $('location').textContent;
      $('where').textContent = name;
      const chapter = $('chapter-label').textContent;
      $('realm').textContent = !e.lit()
        ? 'No light'
        : [27, 75, 187].includes(room)
          ? 'The white house'
          : chapter === 'LANTERN DEPTHS'
            ? 'The surface'
            : chapter;
      $('scoreline').textContent = 'Score ' + score + ' / 350   ·   Moves ' + turns;
      $('bagCount').textContent = $('count').textContent === '0' ? '' : $('count').textContent;
      let reply = entry?.text || '';
      if (!entry?.command && reply.includes(name)) reply = reply.slice(reply.indexOf(name));
      if (reply.startsWith(name + '\n')) reply = reply.slice(name.length + 1);
      $('reply').textContent = reply.trim() || $('caption').textContent;
      $('reply').scrollTop = 0;
      if (panel === 'journal') $('transcript').scrollTop = $('transcript').scrollHeight;
    },
  };
}
