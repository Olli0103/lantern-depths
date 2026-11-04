import {test,expect} from '@playwright/test';
// Goal 2, milestone 4: arrival, lantern light, remembered ways and stage view.
// Presentation only: every check also confirms that nothing is revealed early.
const command=async(p,c)=>{await p.locator('#command').fill(c);await p.locator('#command').press('Enter');};
const ready=p=>expect(p.locator('#scene')).toHaveAttribute('data-painting','ready');
const curtain=p=>p.locator('#arrival-curtain').evaluate(e=>getComputedStyle(e).animationName);

test('a new room fades in from darkness after decoding, without moving geometry; reduced motion removes it',async({page})=>{
  await page.setViewportSize({width:1440,height:900});await page.goto('./');await ready(page);
  await expect(page.locator('#scene')).toHaveAttribute('data-arrival','even');
  expect(await curtain(page)).toBe('arrival-even');
  await command(page,'north');await ready(page);
  await expect(page.locator('#scene')).toHaveAttribute('data-arrival','odd');
  expect(await curtain(page)).toBe('arrival-odd');
  // Staying in a room is not an arrival.
  await command(page,'look');await expect(page.locator('#scene')).toHaveAttribute('data-arrival','none');
  expect(await curtain(page)).toBe('none');
  await command(page,'south');await ready(page);
  const geometry=await page.evaluate(()=>{const s=document.querySelector('#scene').getBoundingClientRect(),i=document.querySelector('#painting').getBoundingClientRect();return Math.abs(s.width-i.width)+Math.abs(s.left-i.left);});
  expect(geometry).toBeLessThan(1);
  await page.emulateMedia({reducedMotion:'reduce'});await command(page,'north');await ready(page);
  expect(await curtain(page)).toBe('none');
  expect(await page.locator('#arrival-curtain').evaluate(e=>getComputedStyle(e).opacity)).toBe('0');
});

test('lantern light shades only rooms lit by a carried light and never survives into darkness',async({page})=>{
  await page.setViewportSize({width:1440,height:900});await page.goto('./');await ready(page);
  await expect(page.locator('#lightwash')).toHaveCSS('opacity','0');
  for(const c of ['north','east','open window','west','west','take lamp','move rug','open trap door','turn on lamp','down'])await command(page,c);
  await expect(page.locator('#location')).toHaveText('Cellar');await ready(page);
  await expect(page.locator('#scene')).toHaveAttribute('data-lantern','true');
  await expect(page.locator('#lightwash')).toHaveCSS('opacity','1');
  const scene=await page.locator('#scene').boundingBox();
  await page.mouse.move(scene.x+scene.width*.2,scene.y+scene.height*.3);
  await expect.poll(()=>page.locator('#scene').evaluate(e=>e.style.getPropertyValue('--light-x'))).toBe('20.0%');
  await page.mouse.move(scene.x-20,scene.y-20);
  await expect.poll(()=>page.locator('#scene').evaluate(e=>e.style.getPropertyValue('--light-x'))).toBe('50.0%');
  await command(page,'turn off lamp');
  await expect(page.locator('#scene')).toHaveAttribute('data-dark','true');
  await expect(page.locator('#lightwash')).toHaveCSS('opacity','0');
  await expect(page.locator('#object-layers')).toBeEmpty();await expect(page.locator('#hotspots')).toBeEmpty();
});

test('the compass remembers only travelled ways, follows Undo and never marks ambiguous places',async({page})=>{
  await page.goto('./');await ready(page);
  await expect(page.locator('[data-travelled]')).toHaveCount(0);
  await command(page,'north');await command(page,'west');
  await expect(page.locator('#location')).toHaveText('West of House');
  const north=page.getByRole('button',{name:'Go north',exact:true});
  await expect(north).toHaveAttribute('data-travelled','');
  await expect(north).toHaveAttribute('title','Previously led to North of House');
  await expect(page.locator('[data-travelled]')).toHaveCount(1);
  await page.locator('#undo').click();await expect(page.locator('#location')).toHaveText('North of House');
  await expect(page.locator('[data-travelled]')).toHaveCount(0);
  // The forest is deliberately unmapped: no way into or out of it is marked.
  await command(page,'west');await command(page,'west');await expect(page.locator('#location')).toHaveText('Forest');
  await expect(page.locator('[data-travelled]')).toHaveCount(0);
  await command(page,'north');await expect(page.locator('#location')).toHaveText('Clearing');
  await expect(page.locator('[data-travelled]')).toHaveCount(0);
});

test('stage view enlarges the painting, shows the newest response in the scene and keeps the journal one click away',async({page})=>{
  await page.setViewportSize({width:1440,height:900});await page.goto('./');await ready(page);
  await expect(page.locator('#chapter-label')).toHaveText('');
  const before=await page.locator('#scene').boundingBox();
  const toggle=page.getByRole('button',{name:'Stage view',exact:true});
  await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#transcript')).toBeHidden();
  const scene=await page.locator('#scene').boundingBox(),dock=await page.locator('#command-form').boundingBox();
  expect(scene.height).toBeGreaterThan(before.height*1.3);
  expect(Math.abs(scene.width/scene.height-1.5)).toBeLessThan(.01);
  expect((await page.locator('#look').boundingBox()).y+44).toBeLessThanOrEqual(dock.y);
  const echo=page.locator('#journal-peek');
  await expect(echo).toBeVisible();await expect(echo).toContainText('There is a small mailbox here.');
  const e=await echo.boundingBox();expect(e.x).toBeGreaterThanOrEqual(scene.x);expect(e.x+e.width).toBeLessThanOrEqual(scene.x+scene.width);
  await command(page,'open mailbox');
  await expect(echo).toHaveText('Opening the small mailbox reveals a leaflet.');await expect(echo).toHaveAttribute('data-command','open mailbox');
  // Markers stay above the response and remain usable.
  await page.getByRole('button',{name:'Inspect small mailbox',exact:true}).click();await expect(page.locator('#scene-actions')).toBeVisible();await page.keyboard.press('Escape');
  await echo.click();await expect(page.locator('#transcript')).toBeVisible();await expect(echo).toBeHidden();
  await expect(page.locator('#transcript')).toContainText('reveals a leaflet');
  const drawer=await page.locator('#journal-body').boundingBox();expect(drawer.y+drawer.height).toBeLessThanOrEqual(dock.y+1);
  await page.keyboard.press('Escape');await expect(page.locator('#transcript')).toBeHidden();await expect(echo).toBeVisible();
  for(const [width,height] of [[1024,768],[1920,1080],[1280,720]]){
    await page.setViewportSize({width,height});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const s=await page.locator('#scene').boundingBox();expect(Math.abs(s.width/s.height-1.5)).toBeLessThan(.01);
  }
  // The preference is remembered per browser.
  await page.setViewportSize({width:1440,height:900});await page.reload();await ready(page);
  await expect(page.locator('body')).toHaveClass(/stage/);await expect(echo).toBeVisible();
  // Phones stay scene-first: no stage toggle, the usual peek and journal.
  await page.setViewportSize({width:390,height:844});
  await expect(toggle).toBeHidden();await expect(echo).toHaveCSS('position','static');
  await page.setViewportSize({width:1440,height:900});await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed','false');await expect(page.locator('#transcript')).toBeVisible();await expect(echo).toBeHidden();
});
