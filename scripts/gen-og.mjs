// Renders Open Graph images (1200×630) for the homepage and all 16 types with the same
// canvas renderer the app uses, plus PWA icons. Run after `npm run build`:  npm run og
// Requires Playwright's Chromium:  npx playwright install chromium
import { chromium } from 'playwright';
import { mkdir, writeFile, copyFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp'; // comes with Next.js
import { serve } from './serve.mjs';
const server = await serve(path.resolve('out'), 4317);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); // WebGL for the foil, also without a GPU
const page = await browser.newPage();
await page.goto('http://localhost:4317/og-render/');
await page.waitForFunction(() => window.__og, null, { timeout: 60000 });
const og = await page.evaluate(() => window.__og);
for (const dir of ['public/og', 'out/og']) await mkdir(dir, { recursive: true });
for (const [k, v] of Object.entries(og)) {
  // under 300 KB each: chat apps skip bigger previews
  const buf = await sharp(Buffer.from(v.split(',')[1], 'base64')).png({ palette: true, quality: 88, effort: 9 }).toBuffer();
  await writeFile(`public/og/${k}.png`, buf); await writeFile(`out/og/${k}.png`, buf);
}
// PWA / touch icons from the official rounded Hack Club icon
await mkdir('public/icons', { recursive: true });
const svg = await readFile('public/brand/icon-rounded.svg', 'utf8');
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-512.png', 512], ['favicon-32.png', 32]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`);
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: true });
  await mkdir('out/icons', { recursive: true }); await copyFile(`public/icons/${name}`, `out/icons/${name}`);
}
await browser.close(); server.close();
console.log('wrote', Object.keys(og).length, 'OG images + icons');
