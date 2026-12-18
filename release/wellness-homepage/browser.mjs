import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(process.argv[2] ?? 'homepage-release');
const mime = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'};
const host = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const file = resolve(root, '.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if (!file.startsWith(root+sep)) throw Error();
    const body = await readFile(file);
    res.writeHead(200, {'Content-Type':mime[extname(file)]??'application/octet-stream'});
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(resolve => host.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:'+host.address().port;
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH}: {});
  for (const [width,height] of [[320,740],[390,844],[800,1280],[1280,800],[1440,900]]) {
    const page = await browser.newPage({viewport:{width,height},colorScheme:'light'});
    const failures = [];
    page.on('pageerror', e=>failures.push(String(e)));
    page.on('response', r=>{if (r.url().startsWith(origin)&&r.status()>=400)failures.push(r.status()+' '+r.url());});
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.goto(origin, {waitUntil:'networkidle'});
    assert.equal(await page.locator('#hero-headline').isVisible(),true);
    const actual = () => page.evaluate(()=>document.documentElement.scrollWidth);
    assert.ok(await actual() <= width+1, `Overflow at ${width}`);
    await page.getByRole('button',{name:'Switch to dark mode'}).click();
    assert.ok((await page.locator('html').getAttribute('class')).includes('dark'));
    await page.getByRole('button',{name:'العربية',exact:true}).click();
    assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
    assert.ok(await actual() <= width+1, `RTL overflow at ${width}`);
    await page.getByRole('button',{name:'BM',exact:true}).click();
    assert.equal(await page.locator('html').getAttribute('lang'),'ms');
    assert.equal(await page.evaluate(async()=>Boolean((await navigator.serviceWorker.getRegistrations()).length)),false);
    if(width===390) {
      const switchBack = page.getByRole('button',{name:'EN',exact:true});
      if(await switchBack.isVisible()) await switchBack.click();
      await Promise.all([page.waitForURL('**/account.html'),page.locator('header').locator('..').getByRole('link',{name:'Sign in',exact:true}).first().click()]);
      assert.match(await page.title(),/Sign in/i);
    }
    assert.deepEqual(failures,[],`Unexpected homepage errors at ${width}`);
    await page.close();
    console.log(`PASS ${width}×${height}: layout, dark mode, Arabic RTL, Malay, no service worker`);
  }
  for (const p of ['/account.html','/account.js','/sign-up.html','/reset-password.html','/auth-confirm.html','/v1/','/kunyit-hitam/','/tgpu-feedback.js']) {
    assert.equal((await fetch(origin+p)).status,200,p);
  }
  console.log('PASS: live-account-equivalent routes, archive, legacy product and feedback files served locally.');
} finally { await browser?.close(); await new Promise(resolve=>host.close(resolve)); }
