import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const base = process.argv[2] || 'http://127.0.0.1:4192/';
const captures = process.argv[3];
const moduleId = process.env.PRINTPATH_PLAYWRIGHT_MODULE;
const { chromium } = await import(moduleId ? pathToFileURL(moduleId).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.PRINTPATH_BROWSER_EXE || undefined, headless: true });
const failures = [];

async function go(page, hash, heading) {
  await page.goto(new URL(hash, base).href, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: heading, level: 1, exact: true }).waitFor();
}

async function imageAndFit(page, selector) {
  const img = page.locator(selector).first();
  await img.scrollIntoViewIfNeeded();
  await img.evaluate((image) => image.decode());
  assert(await img.evaluate((image) => image.naturalWidth > 0));
  const sizes = await page.evaluate(() => [window.innerWidth, document.documentElement.scrollWidth]);
  assert(sizes[1] <= sizes[0], `Horizontal overflow: ${sizes.join(' vs ')}`);
}

async function fetchHash(page, name) {
  const response = await page.request.get(new URL(await page.getByRole('link', { name }).getAttribute('href'), base).href);
  assert.equal(response.status(), 200);
  const bytes = await response.body();
  return { bytes, hash: createHash('sha256').update(bytes).digest('hex') };
}

async function capture(page, name) {
  if (!captures) return;
  await mkdir(captures, { recursive: true });
  await page.screenshot({ path: resolve(captures, `${name}.png`) });
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, reducedMotion: 'reduce' });
  page.on('pageerror', (error) => failures.push(error.message));
  await go(page, '#home', 'Pick something. Print it.');
  await page.locator('.pp-hero canvas[data-ready]').waitFor();
  await page.getByRole('button', { name: 'Planter', exact: true }).click();
  await page.locator('.pp-hero canvas[data-ready][aria-label*="planter"]').waitFor();
  await page.reload();
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'main-content');
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await capture(page, 'home-desktop');

  const printIds = await page.locator('#prints .pp-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('href')));
  assert.equal(printIds.length, 6);
  await page.getByLabel('My printer').selectOption('a1-mini');
  assert.equal(await page.locator('.pp-fit').count(), 6);
  assert(await page.locator('.pp-fit.no').count() > 0, 'A small printer should rule something out');
  await page.locator('#prints .pp-card').first().click();
  await page.getByRole('heading', { level: 1, name: 'Pocket Scooter' }).waitFor();
  assert(await page.locator('.pp-print-copy .pp-fit').isVisible(), 'The printer choice should carry over');
  assert(await page.getByText(/Franz '27/).first().isVisible());
  await page.locator('.pp-print-art canvas[data-ready]').waitFor();
  const ink = () => page.locator('.pp-print-art canvas').evaluate((node) => node.getContext('2d').getImageData(0, 0, node.width, node.height).data.reduce((sum, value, at) => sum + (at % 4 === 3 && value ? 1 : 0), 0));
  const whole = await ink();
  await page.getByLabel('Watch it build').fill('30');
  await page.waitForFunction(() => document.querySelector('#pp-built')?.getAttribute('aria-valuetext')?.startsWith('25 of'));
  await page.waitForTimeout(250);
  assert(await ink() < whole * 0.8, 'The slider should take layers off');
  await page.getByLabel('Watch it build').fill('100');
  await capture(page, 'scooter-desktop');
  const scooter = await fetchHash(page, 'Download scooter');
  assert.deepEqual([...scooter.bytes.subarray(0, 4)], [80, 75, 3, 4]);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download scooter' }).click()]);
  assert.equal(download.suggestedFilename(), 'pocket-scooter-franz-27.3mf');
  await page.goBack();
  await page.getByRole('heading', { level: 1, name: 'Pick something. Print it.' }).waitFor();

  await go(page, '#ideas', "What's next");
  const ideaIds = await page.locator('.pp-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('href')));
  assert.equal(ideaIds.length, 20);
  const files = new Set();
  for (const hash of [...printIds, ...ideaIds]) {
    await page.goto(new URL(hash, base).href);
    await page.locator('.pp-print h1').waitFor();
    if (printIds.includes(hash)) await page.locator('.pp-print-art canvas[data-ready]').waitFor();
    else await imageAndFit(page, '.pp-print-art img');
    for (const details of await page.locator('details').all()) await details.evaluate((node) => { node.open = true; });
    for (const url of await page.locator('.pp-print a[href^="/"], .pp-print img').evaluateAll((nodes) => nodes.map((node) => node.href || node.src))) files.add(url);
  }
  for (const url of files) {
    const response = await page.request.get(url);
    assert.equal(response.status(), 200, url);
    assert(!(response.headers()['content-type'] || '').includes('text/html'), `Missing file: ${url}`);
  }

  await go(page, '#projects/oral-b-dock-slim', 'Oral-B Charger Dock');
  assert.equal((await fetchHash(page, /Charger test piece/)).hash, '62647f0b5ce348115c41ea8f90f484cab10854a5d7daf494e23d4a5f9a89bc62');
  assert.equal((await fetchHash(page, /Full dock/)).hash, '4b3c29c67be94a28cbb530ea65767f0c136c8e6a475652967bcd78e572c141e8');
  assert(await page.locator('.pp-credit').getByRole('link', { name: 'CC BY-NC-SA 4.0' }).isVisible());
  await go(page, '#projects/vase', 'Porcelain Reed Vase');
  await go(page, '#projects/magnetic', 'Magnetic Token Trays');
  await go(page, '#projects/nope', "That print isn't here");
  await go(page, '#help', 'How to print');
  await capture(page, 'help-desktop');

  await go(page, '#make', 'Start a design');
  await page.getByText('Print queue', { exact: true }).click();
  assert.equal(await page.locator('.folio-queue li').count(), 7);
  await go(page, '#library', 'Templates');
  await page.getByRole('button', { name: 'Bathroom', exact: true }).click();
  await page.getByRole('button', { name: /Vanity drawer organizer/ }).click();
  assert(await page.getByRole('dialog', { name: 'Enter Maker Mode' }).isVisible());
  await page.getByRole('button', { name: 'Close Maker Mode sign-in' }).click();
  await go(page, '#process', 'From idea to print.');
  await page.getByText('Local Bambu Studio handoff', { exact: true }).click();
  assert(await page.getByRole('link', { name: 'Get local helper' }).isVisible());

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true, reducedMotion: 'reduce' });
  phone.on('pageerror', (error) => failures.push(error.message));
  for (const width of [390, 320]) {
    await phone.setViewportSize({ width, height: 800 });
    for (const hash of ['#home', '#help', '#ideas', printIds[0], '#projects/oral-b-dock-slim', '#projects/phone-stands', '#make', '#library', '#settings', '#process']) {
      await phone.goto(new URL(hash, base).href);
      await phone.locator('h1').first().waitFor();
      const sizes = await phone.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth]);
      assert(sizes[1] <= width, `${hash} is wider than ${width}px: ${sizes.join(' vs ')}`);
      if (width === 390) await capture(phone, `${hash.replace(/[^a-z-]/g, '')}-mobile`);
    }
  }
  assert.deepEqual(failures, []);
  console.log('Passed: every print and idea page and file, printer fit, keyboard, old links, sign-in gate, workshop, phone widths, and exact R6 hashes.');
} finally {
  await browser.close();
}
