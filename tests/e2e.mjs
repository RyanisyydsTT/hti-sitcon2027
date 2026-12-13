// End-to-end smoke test against the exported site.  npm run build && npm run e2e
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import path from 'node:path';
import { serve } from '../scripts/serve.mjs';

const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');
const PORT = 4319, B = `http://localhost:${PORT}${BASE}`;
const srv = await serve(path.resolve('out'), PORT, BASE);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const step = (m) => console.log('✔', m);

try {
  await page.goto(B + '/');
  await page.getByRole('link', { name: /開始測驗/ }).click();
  await page.waitForURL(/\/quiz\/$/);
  step('base path: ' + (BASE || '(root)'));
  await page.locator('h1').waitFor();
  for (let i = 0; i < 6; i++) { await page.keyboard.press(i % 2 ? '2' : '1'); await page.waitForTimeout(450); }
  assert.match(await page.locator('text=/^7\\/15$/').innerText(), /7\/15/);
  step('keyboard answering + auto-advance');

  await page.reload(); await page.locator('h1').waitFor(); await page.waitForTimeout(300);
  assert.ok(await page.locator('text=/^7\\/15$/').isVisible());
  step('progress survives refresh');

  await page.getByRole('button', { name: '上一題' }).click(); await page.waitForTimeout(450);
  assert.ok(await page.locator('text=/^6\\/15$/').isVisible());
  assert.equal(await page.locator('button[aria-pressed="true"]').count(), 1);
  step('back button restores previous answer');

  for (let i = 0; i < 10; i++) { await page.locator('main button').nth(i % 2).click(); await page.waitForTimeout(400); }
  await page.waitForURL(/\/result\/[BE][LC][IS][PH]\/\?s=/, { timeout: 10000 });
  const code = page.url().match(/result\/(\w{4})/)[1];
  step('finished → ' + page.url().replace(B, ''));
  assert.ok(!page.url().includes('answers'));

  await page.locator('[role=presentation]').waitFor({ state: 'detached', timeout: 8000 });
  step('reveal animation played and dismissed');
  await page.getByText('SITCON 攤位任務完成！').waitFor({ timeout: 8000 });
  step('booth staff completion panel visible');
  await page.locator('img[src^="blob:"]').first().waitFor({ timeout: 10000 });
  const dims = await page.locator('img[src^="blob:"]').first().evaluate((im) => [im.naturalWidth, im.naturalHeight]);
  assert.deepEqual(dims, [1080, 1920]);
  await page.getByRole('button', { name: '貼文 1:1' }).click();
  await page.waitForTimeout(800);
  assert.deepEqual(await page.locator('img[src^="blob:"]').first().evaluate((im) => [im.naturalWidth, im.naturalHeight]), [1080, 1080]);
  step('story 1080×1920 and post 1080×1080 PNGs generated');
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: '下載角色卡', exact: true }).click();
  assert.match((await dl).suggestedFilename(), new RegExp(`hacker-type-${code}-1080x1080\\.png`));
  step('download works');

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.getByText('SITCON booth mission complete!').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  step('language switch to English');
  await page.getByRole('button', { name: /dark\/light/i }).click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  step('dark mode toggle');

  // shared link opened elsewhere = "someone got…" view with CTA
  const other = await browser.newPage();
  await other.goto(page.url());
  await other.getByText('Take the quiz').first().waitFor().catch(async () => other.getByText('我也要測').first().waitFor());
  assert.equal(await other.getByText('SITCON 攤位任務完成！').count(), 0);
  step('shared link shows result without staff panel');

  // offline: wait for SW to precache, then go offline and navigate
  await page.goto(B + '/');
  await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
  await page.waitForTimeout(3000);
  await ctx.setOffline(true);
  await page.goto(B + '/types/ELIH/');
  await page.getByText('ELIH').first().waitFor();
  await page.goto(B + `/result/${code}/`);
  await page.locator('img[src^="blob:"]').first().waitFor({ timeout: 10000 });
  step('works offline (pages + card generation)');
  await ctx.setOffline(false);

  assert.deepEqual(errors, []);
  step('no page errors');
} finally {
  await browser.close(); srv.close();
}
