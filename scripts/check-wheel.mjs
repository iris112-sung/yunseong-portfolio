import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ channel: 'chrome' });
const url = process.env.TEST_URL || 'http://127.0.0.1:5187/';
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const at = async selector => {
    await expect.poll(() => page.locator(selector).evaluate(el => Math.abs(el.getBoundingClientRect().top)),
      { timeout: 2400, message: 'Scroll to ' + selector }).toBeLessThan(2);
  };
  async function open(hash) {
    await page.goto(url + hash);
    await page.locator('.page-loader').waitFor({ state: 'detached' });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(350, 320);
  }
  async function checkPreview(amount) {
    const start = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, amount);
    await page.waitForTimeout(90);
    expect(await page.evaluate(() => scrollY)).toBeCloseTo(start + amount, 0);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  }
  for (const [hash, first, second, third] of [
    ['', '.opening', '#about', '#projects'],
    ['#/projects/speaki', '#case-overview', '#case-workflow', '#case-build']
  ]) {
    await open(hash);
    await at(first);
    // Follow the wheel below 15% of 720px, then settle back on release.
    await checkPreview(107);
    await at(first);
    // Neither input during transit nor a final strong tick on arrival should queue a page.
    await page.mouse.wheel(0, 220);
    await page.waitForTimeout(180);
    await page.mouse.wheel(0, 170);
    await page.waitForFunction(sel => Math.abs(document.querySelector(sel).getBoundingClientRect().top) < 2, second);
    await page.waitForTimeout(75);
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(500);
    await at(second);
    // Crossing the threshold with two smaller ticks advances one screen.
    await page.mouse.wheel(0, 60);
    await page.mouse.wheel(0, 48);
    await at(third);
    await page.waitForTimeout(320);
    console.log('PASS: arrival pause and fresh gesture', first);

    // A single trackpad fling decays over several hundred milliseconds.
    for (const amount of [40, 56, 70, 58, 51, 43, 32, 24, 18, 14, 11, 8, 6, 4, 2, 1]) {
      await page.mouse.wheel(0, -amount);
      await page.waitForTimeout(34);
    }
    for (let i = 0; i < 20; i++) {
      await page.mouse.wheel(0, -1);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(500);
    await at(second);
    await checkPreview(-70);
    await at(second);
    await page.mouse.wheel(0, -108);
    await at(first);
    console.log('PASS: momentum and next gesture', first);
  }
  await page.setViewportSize({width: 390, height: 440});
  await open('#/projects/speaki/troubleshooting');
  await at('#case-troubleshooting');
  const start = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 6);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(start + 30);
  console.log('PASS: small native scroll within a tall case note');
} finally {
  await browser.close();
}
