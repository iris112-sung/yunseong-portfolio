import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ channel: 'chrome' });
const base = new URL(process.env.TEST_URL || 'http://127.0.0.1:5187/');
base.searchParams.set('check', 'reload');
try {
  for (const [width, height] of [[1280, 720], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    async function at(selector) {
      await expect.poll(() => page.locator(selector).evaluate(el =>
        Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
    }
    async function restart() {
      await page.reload();
      await expect(page).toHaveURL(base.href);
      await expect(page.locator('.opening-mark[aria-hidden=false]')).toContainText('Speaki');
      await expect.poll(() => page.evaluate(() => history.scrollRestoration)).toBe('auto');
      await at('.opening');
    }
    await page.goto(base.href);
    await page.locator('#projects').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await at('#projects');
    await restart();
    await page.locator('.opening a').click();
    await at('#about');
    await page.locator('.dock a[href="#projects"]').click();
    await at('#projects');
    await restart();

    await page.goto(base.href + '#projects');
    await at('#projects');
    await page.goto(base.href + '#/projects/speaki/workflow');
    await page.reload();
    await at('#case-workflow');
    await page.goto(base.href + '#/reviews');
    await page.reload();
    await expect(page.locator('.archive input')).toBeVisible();
    await page.close();
    console.log('PASS', width, 'intro on reload, direct section, case and archive links');
  }
} finally {
  await browser.close();
}
