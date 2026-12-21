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
  for (const [hash, first, second, third] of [
    ['', '.opening', '#about', '#projects'],
    ['#/projects/speaki', '#case-overview', '#case-workflow', '#case-build']
  ]) {
    await open(hash);
    await at(first);
    // Continuous wheel ticks, without a long pause between pages.
    // Stop sending ticks as soon as the next transition starts. The number
    // delivered per animation varies with the host's frame rate.
    const deadline = Date.now() + 1800;
    while (Date.now() < deadline) {
      await page.mouse.wheel(0, 60);
      await page.waitForTimeout(28);
      if (await page.locator(second).evaluate(el => el.getBoundingClientRect().top < -2)) break;
    }
    await at(third);
    await page.mouse.wheel(0, -60);
    await at(second);
    await page.mouse.wheel(0, -60);
    await at(first);
    console.log('PASS: continuous input and reverse', first);

    // A second nudge while the first smooth scroll is still underway.
    await page.mouse.wheel(0, 32);
    await page.waitForTimeout(230);
    await page.mouse.wheel(0, 32);
    await at(third);
    console.log('PASS: quick second gesture', first);

    // A single trackpad fling decays over several hundred milliseconds.
    for (const amount of [40, 56, 70, 58, 51, 43, 32, 24, 18, 14, 11, 8, 6, 4, 2, 1]) {
      await page.mouse.wheel(0, -amount);
      await page.waitForTimeout(34);
    }
    await page.waitForTimeout(500);
    await at(second);
    await page.mouse.wheel(0, -18);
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
