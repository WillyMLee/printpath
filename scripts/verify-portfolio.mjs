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
const dockId = 'oral-b-dock-slim';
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

async function capture(page, name) {
  if (!captures) return;
  await mkdir(captures, { recursive: true });
  await page.screenshot({ path: resolve(captures, `${name}.png`) });
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, reducedMotion: 'reduce' });
  page.on('pageerror', (error) => failures.push(error.message));
  await go(page, '#home', 'Objects made to fit.');
  await imageAndFit(page, '.folio-feature img');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'main-content');
  await page.mouse.click(3, 180);
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture(page, 'home-desktop');

  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects' }).click();
  await page.getByRole('heading', { name: 'Projects', exact: true, level: 1 }).waitFor();
  assert.equal(await page.getByRole('heading', { level: 2 }).first().textContent(), 'Completed');
  assert.equal(await page.getByRole('link', { name: /Oral-B Charger Dock/ }).count(), 1);
  await page.getByRole('button', { name: 'Completed', exact: true }).click();
  assert.equal(await page.locator('.folio-card').count(), 1);
  await page.getByRole('button', { name: 'In progress', exact: true }).click();
  assert(await page.getByRole('link', { name: /Porcelain Reed Vase/ }).isVisible());
  assert(await page.getByRole('link', { name: /Oral-B Charger Dock/ }).isVisible());
  await page.getByRole('link', { name: /Oral-B Charger Dock/ }).click();
  await page.getByRole('heading', { level: 1, name: 'Oral-B Charger Dock' }).waitFor();
  assert(page.url().endsWith(`#projects/${dockId}`));
  assert.equal(await page.locator('.folio-card').count(), 0, 'Gallery and detail should not be shown together');
  await imageAndFit(page, '.dock-layout img');
  assert(await page.getByText('R6 · Current prototype', { exact: true }).isVisible());
  assert(await page.getByText(/front edge can lift/).isVisible());
  assert(await page.getByRole('link', { name: 'Full dock · review only' }).isVisible());
  await capture(page, 'dock-desktop');
  await page.getByText('Dimensions, setup, and first fit', { exact: true }).click();
  assert(await page.getByText(/250 × 86\.05 × 23 mm/).isVisible());
  const downloadLink = page.getByRole('link', { name: 'Download charger fit plate' });
  const response = await page.request.get(new URL(await downloadLink.getAttribute('href'), base).href);
  assert.equal(response.status(), 200);
  const bytes = await response.body();
  assert.deepEqual([...bytes.subarray(0, 4)], [80, 75, 3, 4]);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '62647f0b5ce348115c41ea8f90f484cab10854a5d7daf494e23d4a5f9a89bc62');
  const fullLink = page.getByRole('link', { name: 'Full dock · review only' });
  const fullResponse = await page.request.get(new URL(await fullLink.getAttribute('href'), base).href);
  assert.equal(fullResponse.status(), 200);
  assert.equal(createHash('sha256').update(await fullResponse.body()).digest('hex'), '4b3c29c67be94a28cbb530ea65767f0c136c8e6a475652967bcd78e572c141e8');
  await page.getByText('Earlier version', { exact: true }).click();
  const archiveLink = page.getByRole('link', { name: 'R4 guide (archive)' });
  assert(await archiveLink.isVisible());
  assert.equal((await page.request.get(new URL(await archiveLink.getAttribute('href'), base).href)).status(), 200);
  const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.click()]);
  assert.match(download.suggestedFilename(), /^r6-charger-and-clip-fit-SLICED-PREVIEW\.3mf$/);
  await page.goBack();
  await page.getByRole('heading', { name: 'Projects', exact: true, level: 1 }).waitFor();
  await page.getByRole('button', { name: 'Concepts', exact: true }).click();
  assert(await page.locator('.folio-card').count() > 0);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await page.getByText('Print queue', { exact: true }).click();
  assert.equal(await page.locator('.folio-queue li').count(), 7);

  await go(page, '#projects/vase', 'Porcelain Reed Vase');
  assert.equal(await page.locator('.design-version-card').count(), 3);
  await page.locator('.design-version-card').first().getByRole('button').click();
  assert.equal(await page.locator('.design-review-feature h2').textContent(), 'Petal Twist Vase');
  await go(page, '#library', 'Templates');
  await page.getByRole('button', { name: 'Bathroom', exact: true }).click();
  assert(await page.getByRole('button', { name: /Vanity drawer organizer/ }).isVisible());
  await page.getByRole('button', { name: /Vanity drawer organizer/ }).click();
  assert(await page.getByRole('dialog', { name: 'Enter Maker Mode' }).isVisible());
  await page.getByRole('button', { name: 'Close Maker Mode sign-in' }).click();
  await go(page, '#process', 'From idea to print.');
  await page.getByText('Local Bambu Studio handoff', { exact: true }).click();
  assert(await page.getByRole('link', { name: 'Get local helper' }).isVisible());

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true, reducedMotion: 'reduce' });
  phone.on('pageerror', (error) => failures.push(error.message));
  await go(phone, '#home', 'Objects made to fit.');
  await imageAndFit(phone, '.folio-feature img');
  assert(await phone.locator('.folio-card img').first().evaluate((node) =>
    getComputedStyle(node).transitionDuration.split(',').every((duration) => parseFloat(duration) < 0.001)));
  await capture(phone, 'home-mobile');
  await go(phone, '#projects', 'Projects');
  await imageAndFit(phone, '.folio-card img');
  await capture(phone, 'projects-mobile');
  await go(phone, `#projects/${dockId}`, 'Oral-B Charger Dock');
  await imageAndFit(phone, '.dock-layout img');
  assert(await phone.getByText('R6 · Current prototype', { exact: true }).isVisible());
  await capture(phone, 'dock-mobile');
  await phone.setViewportSize({ width: 320, height: 760 });
  await imageAndFit(phone, '.dock-layout img');
  await go(phone, '#projects/printer-stand-plant-shelf', 'Printer Stand Plant Shelf Topper');
  await imageAndFit(phone, '.project-study-image img');
  assert.deepEqual(failures, []);
  console.log('Passed: desktop/mobile layout, keyboard, project links/back, filters, queue, archive, sign-in gate, local handoff, and exact R6 fit and review hashes.');
} finally {
  await browser.close();
}
