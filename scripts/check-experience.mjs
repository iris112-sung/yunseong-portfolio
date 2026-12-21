import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ channel: 'chrome' });
const url = process.env.TEST_URL || 'http://127.0.0.1:5187/';
const errors = [];
await mkdir('test-results', {recursive:true});
try {
  for (const width of [1440, 390, 320, 768, 1024, 1280]) {
    const page = await browser.newPage({viewport:{width,height:width >= 1000 ? 900 : 844}, reducedMotion:'reduce'});
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await expect(page.locator('.signature')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.opening-mark[aria-hidden=false]')).toContainText('Speaki');
    await page.screenshot({path:'test-results/opening-'+width+'.png'});
    await page.locator('.opening-bottom button').nth(2).click();
    await expect(page.locator('.opening-mark[aria-hidden=false]')).toContainText('Dual-Brain');
    await page.locator('.opening a').click();
    await expect.poll(() => page.locator('#about').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
    await expect.poll(() => page.locator('.wave').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    if (width < 500) expect(await page.locator('.wave').evaluate(img => img.currentSrc)).toMatch(/wave-small\.webp$/);
    await page.screenshot({path:'test-results/home-'+width+'.png'});
    await page.locator('.policy').scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator('.policy img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await page.evaluate(() => window.scrollTo(0,0));
    await page.screenshot({path:'test-results/folio-'+width+'.png',fullPage:true});
    await page.locator('.opening a').click();
    const fits = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const rects = await page.locator('.mast > *').evaluateAll(items => items.map(el => el.getBoundingClientRect().toJSON()));
      expect(rects[0].right).toBeLessThanOrEqual(rects[1].left + 1);
      expect(rects[1].right).toBeLessThanOrEqual(rects[2].left + 1);
    };
    await fits();
    await page.locator('.dock a[href="#projects"]').click();
    await expect(page.locator('.dock [aria-current]')).toHaveText('프로젝트');
    await page.screenshot({path:'test-results/work-'+width+'.png'});
    for (const [index, counts] of [[0,[5,5]], [1,[9,7]], [2,[10,7]]]) {
      await page.locator('.comparison button').nth(index).click();
      await expect(page.locator('.score b')).toHaveText(counts.map(n => n+'/13'));
      await expect(page.locator('.piece-head').first()).toContainText(['5개 통과','9개와 7개','3개 더'][index]);
    }
    await page.locator('.view-options button').last().click();
    await expect(page.locator('.work-list a')).toHaveCount(3);
    await page.locator('.mast-end button').click();
    await fits();
    await page.locator('.view-options button').first().click();
    await fits();
    await page.locator('.dock a[href="#contact"]').click();
    await expect(page.locator('.dock [aria-current]')).toHaveText('Contact');
    await page.locator('.dock a[href="#reading"]').click();
    await page.locator('#reading a[href="#/reviews"]').click();
    await page.locator('.archive input').fill('xyzbadquery');
    await expect(page.locator('.archive .review-row')).toHaveCount(0);
    await page.locator('.archive input').fill('');
    await page.locator('.archive .review-row').first().click();
    await expect(page.locator('.prose')).toBeVisible();
    await page.locator('.dock a[href="#projects"]').click();
    await expect(page.locator('.dock [aria-current]')).toHaveText('Projects');
    await page.close();
    console.log('PASS', width);
  }
  const page = await browser.newPage({viewport: {width:1280, height:720}});
  await page.goto(url);
  for (const [index, name] of ['Speaki','Run a B','Dual-Brain','Speaki'].entries()) {
    await expect(page.locator('.opening-mark[aria-hidden=false]')).toContainText(name);
    await page.waitForTimeout(900);
    const mark = page.locator('.opening-mark[aria-hidden=false]');
    const box = await mark.locator('.opening-type').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(1280);
    await page.screenshot({path:'test-results/reel-'+index+'.png'});
  }
  await page.mouse.wheel(0,680);
  await expect.poll(() => page.locator('#about').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
  await page.close();
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
