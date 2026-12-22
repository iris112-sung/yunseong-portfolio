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
    await page.waitForFunction(y => Math.abs(scrollY - y) < 0.5, start + amount, { timeout: 1000 });
    const distances = await page.evaluate(origin => new Promise(resolve => {
      const samples = [];
      function sample() {
        samples.push(Math.abs(scrollY - origin));
        if (scrollY === origin || samples.length > 150) resolve(samples);
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }), start);
    expect(distances.at(-1)).toBe(0);
    expect(new Set(distances).size).toBeGreaterThan(5);
    expect(distances.every((value, i) => !i || value <= distances[i - 1])).toBe(true);
  }
  async function checkReversal() {
    const start = await page.evaluate(() => scrollY);
    // Do not discard the part of a reversal that crosses the original boundary.
    const offset = await page.evaluate(() => {
      const origin = scrollY;
      const wheel = deltaY => window.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));
      wheel(-36);
      wheel(56);
      return scrollY - origin;
    });
    expect(offset).toBe(20);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);

    // Cancel both a single wheel notch and a trackpad snap already in progress.
    for (const ticks of [[-80], [-40, -40]]) {
      await page.evaluate(async amounts => {
        const origin = scrollY;
        const wheel = deltaY => window.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));
        amounts.forEach(wheel);
        for (let i = 0; i < 60 && scrollY > origin - 100; i++) {
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
        if (scrollY > origin - 100) throw Error('Upward snap did not start');
        wheel(48);
      }, ticks);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
    }
  }
  async function checkHandoff(direction) {
    const distances = await page.evaluate(async sign => {
      const origin = scrollY;
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      const wheel = deltaY => window.dispatchEvent(new WheelEvent('wheel', { deltaY: sign * deltaY, cancelable: true }));
      await frame();
      wheel(40);
      await frame();
      wheel(32);
      const samples = [sign * (scrollY - origin)];
      for (let i = 0; i < 3; i++) {
        await frame();
        samples.push(sign * (scrollY - origin));
      }
      return samples;
    }, direction);
    expect(distances[0]).toBe(72);
    for (let i = 1; i < distances.length; i++) expect(distances[i]).toBeGreaterThan(distances[i - 1]);
  }
  for (const [hash, first, second, third] of [
    ['', '.opening', '#about', '#projects'],
    ['#/projects/speaki', '#case-overview', '#case-workflow', '#case-build']
  ]) {
    await open(hash);
    await at(first);
    // Follow the wheel below 10% of 720px, then settle back on release.
    await checkPreview(71);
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
    await checkReversal();
    await checkHandoff(1);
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
    await checkPreview(-71);
    await at(second);
    await checkHandoff(-1);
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
