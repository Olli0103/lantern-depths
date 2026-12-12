import { test, expect } from '@playwright/test';
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test('Depth view keeps story state at ' + width, async ({ page }) => {
    test.setTimeout(80000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.setViewportSize({ width, height });
    await page.goto('/?3d');
    const q = (s) => page.locator(s);
    const cmd = async (text) => {
      await q('#command').fill(text);
      await q('#command').press('Enter');
    };
    const button = (name) => page.getByRole('button', { name, exact: true });
    await expect(q('#where')).toHaveText('West of House');
    await expect(q('#stage')).toHaveClass(/painted/);
    await expect(q('#pins [data-select-id="76"]')).toHaveCount(0);
    await page.screenshot({ path: 'test-results/depth-' + width + '.png' });
    await button('Inspect small mailbox').click();
    await button('Open').click();
    await expect(q('#reply')).toContainText('leaflet');
    await page.keyboard.press('Escape');
    await q('#pins [data-select-id="76"]').click();
    await button('Take').click();
    await button('Inventory').click();
    await expect(q('#drawer')).toContainText('leaflet');
    await button('Close panel').click();
    await button('Go north').click();
    await expect(q('#where')).toHaveText('North of House');
    await button('Go east').click();
    await q('#pins [data-select-id="243"]').click();
    await button('Open').click();
    await page.keyboard.press('Escape');
    await button('Go west').click();
    await expect(q('#where')).toHaveText('Kitchen');
    await cmd('west');
    await cmd('take lamp');
    await cmd('turn on lamp');
    await expect(q('#pins [data-select-id="240"]')).toHaveCount(0);
    await cmd('move rug');
    await expect(q('#pins [data-select-id="240"]')).toBeVisible();
    await cmd('open trapdoor');
    await cmd('down');
    await expect(q('#where')).toHaveText('Cellar');
    await button('Settings').click();
    await button('Quick save').click();
    await cmd('turn off lamp');
    await expect(q('#where')).toHaveText('Darkness');
    await expect(q('#stage')).toBeHidden();
    await button('Undo last command').click();
    await expect(q('#where')).toHaveText('Cellar');
    await button('Journal').click();
    await expect(q('#drawer #transcript')).toContainText('trap door');
    await button('Close panel').click();
    await page.reload();
    await button('Settings').click();
    await button('Quick load').click();
    await expect(q('#where')).toHaveText('Cellar');
    await button('Settings').click();
    await button('Switch to illustrated view').click();
    await expect(q('#location')).toHaveText('Cellar');
    await expect(q('#painting')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test('Worker traces a changed camera and reset restores the cached view', async ({ page }) => {
  await page.goto('/?3d');
  const stage = page.locator('#stage');
  await expect(stage).toHaveAttribute('data-quality', 'cached');
  await page.mouse.move(700, 300);
  await page.mouse.down();
  await page.mouse.move(590, 280, { steps: 5 });
  await page.mouse.up();
  await expect(stage).toHaveAttribute('data-quality', /^(240|560|1120)$/, { timeout: 20000 });
  await page.locator('#recenter').click();
  await expect(stage).toHaveAttribute('data-quality', 'cached');
});
test('The 3D client plays the complete original route with a live save and restore', async ({ page }) => {
  test.setTimeout(180000);
  const { readFileSync } = await import('node:fs');
  const { seed, commands } = JSON.parse(readFileSync('tests/fixtures/winning-route.json'));
  await page.addInitScript((seed) => {
    let VM;
    Object.defineProperty(window, 'ZVM', {
      configurable: true,
      get: () => VM,
      set: (C) => {
        VM = function (...args) {
          const vm = new C(...args),
            init = vm.init;
          vm.init = function (...a) {
            const result = init.apply(this, a);
            this.xorshift_seed = seed;
            return result;
          };
          return vm;
        };
      },
    });
  }, seed);
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto('/?3d');
  await expect(page.locator('#stage')).toHaveClass(/painted/);
  for (const [i, c] of commands.entries()) {
    await page.locator('#command').fill(c);
    await page.locator('#command').press('Enter');
    const error = await page.locator('#notice').textContent();
    if (error.includes('unavailable')) throw Error(error);
    if (i === 200) {
      const click = async (name) => page.getByRole('button', { name, exact: true }).click();
      await click('Settings');
      await click('Quick save');
      await page.reload();
      await expect(page.locator('#where')).toHaveText('West of House');
      await click('Settings');
      await click('Quick load');
    }
  }
  await expect(page.locator('#scoreline')).toContainText('350 / 350');
  await expect(page.locator('#transcript')).toContainText('Master Adventurer');
  await page.locator('#undo').click();
  await expect(page.locator('#command-form button[type=submit]')).toBeEnabled();
  expect(errors).toEqual([]);
});
test('Walking translates the player, keeps turns local and crosses a yard boundary once', async ({
  page,
}) => {
  test.setTimeout(50000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?3d');
  const stage = page.locator('#stage');
  await expect(stage).toHaveAttribute('data-quality', 'cached');
  const initial = await stage.getAttribute('data-position');
  const score = await page.locator('#scoreline').textContent();
  await page.keyboard.down('w');
  await expect
    .poll(async () => Number((await stage.getAttribute('data-position')).split(',')[2]), { timeout: 15000 })
    .toBeLessThan(11.6);
  await page.screenshot({ path: 'test-results/walking.png' });
  await page.keyboard.up('w');
  await expect(stage).not.toHaveAttribute('data-position', initial);
  await expect(page.locator('#scoreline')).toHaveText(score);
  await page.locator('#recenter').click();
  await expect(stage).toHaveAttribute('data-position', initial);
  await page.keyboard.down('a');
  await expect(page.locator('#where')).toHaveText('North of House', { timeout: 15000 });
  await page.keyboard.up('a');
  await expect(page.locator('#scoreline')).toContainText('Moves 1');
  expect(errors).toEqual([]);
});
test('Touch joystick and swipe can operate together without WebGL', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args);
    };
  });
  await page.goto('/?3d');
  const stage = page.locator('#stage');
  await expect(stage).toHaveAttribute('data-quality', 'cached');
  const yaw = await stage.getAttribute('data-yaw'),
    pos = await stage.getAttribute('data-position');
  const box = await page.locator('#stick').boundingBox();
  const client = await page.context().newCDPSession(page);
  const stick = { x: box.x + box.width / 2, y: box.y + 13, id: 1 },
    look = { x: 310, y: 255, id: 2 };
  const touch = (type, ...touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', stick);
  await touch('touchStart', stick, look);
  await touch('touchMove', stick, { ...look, x: 225 });
  await expect(stage).not.toHaveAttribute('data-yaw', yaw);
  await expect(stage).not.toHaveAttribute('data-position', pos);
  await expect(stage).toHaveAttribute('data-quality', '160', { timeout: 12000 });
  await touch('touchEnd');
  await expect(stage).toHaveAttribute('data-quality', /^(240|560|800)$/, { timeout: 12000 });
  await page.screenshot({ path: 'test-results/touch.png' });
  await page.locator('#recenter').tap();
  await expect(stage).toHaveAttribute('data-position', pos);
  await page.close();
});
