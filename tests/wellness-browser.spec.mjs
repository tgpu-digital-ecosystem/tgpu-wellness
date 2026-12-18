import { expect, test } from '@playwright/test';
const origin = 'http://127.0.0.1:8789';

for (const [label,width,height] of [['iphone',390,844], ['android-small',320,740], ['tablet-portrait',800,1280], ['tablet-landscape',1280,800], ['desktop',1440,900]]) {
  test(label + ' home, layout, theme and Arabic', async ({ page }, info) => {
    await page.setViewportSize({ width,height });
    await page.route('**/*', r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#hero-headline')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    if (label === 'iphone' || label === 'desktop') await page.screenshot({ path: info.outputPath(label+'-homepage.png'), animations:'disabled' });
    await page.getByRole('button',{name:'Switch to dark mode'}).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('button',{name:'العربية',exact:true}).click();
    await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    if (label === 'iphone') await page.screenshot({ path: info.outputPath('iphone-arabic-dark.png'), animations:'disabled' });
    await page.getByRole('button',{name:'BM',exact:true}).click();
    await expect(page.locator('html')).toHaveAttribute('lang','ms');
  });
}
for (const width of [320, 800]) {
  test('navigation stays within ' + width + 'px with larger text', async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.route('**/*', r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#hero-headline')).toBeVisible();
    await page.addStyleTag({ content: 'html { font-size: 115%; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const menu = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(menu).toBeVisible();
    const layout = await page.evaluate(() => {
      const root = document.documentElement;
      const width = root.clientWidth;
      const scrollWidth = root.scrollWidth;
      const outside = scrollWidth > width + 1
        ? Array.from(document.body.querySelectorAll('*')).flatMap((element) => {
            const rect = element.getBoundingClientRect();
            const excess = Math.max(rect.right - width, -rect.left, element.scrollWidth - element.clientWidth);
            if (!rect.width || !rect.height || excess <= 1 || !Number.isFinite(excess)) return [];
            const style = getComputedStyle(element);
            return [{
              tag: element.tagName, id: element.id,
              classes: (element.getAttribute('class') ?? '').slice(0, 180),
              left: Math.round(rect.left), right: Math.round(rect.right),
              clientWidth: element.clientWidth, scrollWidth: element.scrollWidth,
              overflowX: style.overflowX, position: style.position, excess,
            }];
          }).sort((a, b) => b.excess - a.excess).slice(0, 20)
        : [];
      return { width, scrollWidth, outside };
    });
    expect(layout.scrollWidth, JSON.stringify(layout, null, 2)).toBeLessThanOrEqual(width+1);
  });
}
test('deep links and protected account boundary work on the Worker', async ({ page, request }, info) => {
  await page.setViewportSize({ width:390,height:844 });
  await page.route('**/*', r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
  await page.goto(origin+'/app/connect');
  await expect(page.getByRole('heading',{name:'Healthcare OS connection',exact:true})).toBeVisible();
  await page.screenshot({ path: info.outputPath('iphone-wellness-connect.png'), animations:'disabled' });
  await page.goto(origin+'/app/profile');
  await expect(page.getByRole('heading',{name:'Guest session',exact:true})).toBeVisible();
  await page.screenshot({ path: info.outputPath('iphone-profile.png'), animations:'disabled' });
  await page.goto(origin+'/account.html');
  await expect(page.getByRole('heading',{name:'Wellness accounts',exact:true})).toBeVisible();
  expect((await request.get(origin+'/firebase-applet-config.json')).status()).toBe(503);
  expect((await request.get(origin+'/assets/aistudio/draft.jpg')).status()).toBe(404);
  expect((await request.get(origin+'/api/unknown')).status()).toBe(404);
  expect(await (await request.get(origin+'/api/health')).json()).toMatchObject({accountMode:'guest-preview',clinicalExchange:false});
  expect((await request.get(origin+'/kunyit-hitam/')).ok()).toBeTruthy();
  expect((await request.get(origin+'/tgpu-feedback.js')).ok()).toBeTruthy();
});
