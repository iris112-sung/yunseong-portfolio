import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const url = process.env.TEST_URL || 'http://127.0.0.1:5180/';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const context = await browser.newContext();
context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
await fs.mkdir('test-results', { recursive: true });
try {
  const home = await context.newPage();
  await home.goto(`${url}#about`);
  await home.locator('.page-loader').waitFor({ state: 'detached', timeout: 15000 });
  await home.locator('#projects').evaluate(el => el.scrollIntoView({behavior: 'instant'}));
  await home.getByRole('button', { name: '목록 보기' }).click();
  await home.locator('.piece-link[href="#/projects/run-a-b"]').click();
  await expect(home.locator('.case-hero h1')).toHaveText('Run a B.');
  assert.equal(await home.locator('dialog').count(), 0);
  await expect(home.locator('.case-evidence a')).not.toHaveAttribute('target', '_blank');
  await home.locator('.case-evidence a').click();
  await expect(home).toHaveURL(/run-a-b-screen\.webp$/);
  await home.goBack();
  await expect(home.locator('.case-hero h1')).toHaveText('Run a B.');
  await home.goBack();
  await expect(home).toHaveURL(/#projects$/);
  await expect.poll(() => home.locator('#projects').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
  await home.getByRole('button', { name: '목록 보기' }).click();
  await home.locator('.piece-link[href="#/projects/speaki"]').click();
  await expect(home.locator('.case-hero h1')).toHaveText('Speaki.');
  await home.goBack();
  await expect(home.locator('.work-list')).toBeVisible();
  await home.goForward();
  await home.locator('.case-topbar .case-return').click();
  await expect(home.locator('.work-list')).toBeVisible();
  assert.equal(context.pages().length, 1);
  await home.close();

  for (const [width, height] of [[1440, 900], [390, 844], [320, 700]]) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height });
    for (const [slug, name] of [['run-a-b', 'Run a B'], ['dual-brain', 'Dual-Brain'], ['speaki', 'Speaki']]) {
      await page.goto(`${url}#/projects/${slug}`);
      await page.locator('.page-loader').waitFor({ state: 'detached', timeout: 15000 });
      await expect(page.locator('.case-hero h1')).toHaveText(`${name}.`);
      assert.equal(await page.locator('.case-section').count(), 6);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.case-index [aria-current]')).toHaveText('개요');
      await page.screenshot({path: 'test-results/hero-'+slug+'-'+width+'.png'});
      const heights = await page.locator('.case-section').evaluateAll(items => items.map(el => el.offsetHeight));
      assert(heights.every(value => Math.abs(value - height) <= 1), slug + ': ' + heights);
      await page.locator('.case-index a').nth(1).click();
      await expect.poll(() => page.locator('#case-workflow').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug}: overflow at ${width}`);
      await page.screenshot({path: 'test-results/walk-'+slug+'-'+width+'.png'});
      await page.getByRole('button', { name: '다음 단계', exact: true }).click();
      await expect(page.locator('.case-demo-controls [role=tab]').nth(1)).toHaveAttribute('aria-selected', 'true');
      await page.locator('.case-demo-controls [role=tab]').nth(1).focus();
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('.case-demo-controls [role=tab]').nth(2)).toHaveAttribute('aria-selected', 'true');
      await page.locator('.case-index a').nth(2).click();
      await expect.poll(() => page.locator('#case-build').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
      await expect(page.locator('.work-steps li')).toHaveCount(3);
      await expect(page.locator('details')).toHaveCount(slug === 'speaki' ? 1 : 0);
      await page.screenshot({path: 'test-results/build-'+slug+'-'+width+'.png'});
      if (slug === 'speaki') {
        await page.locator('.case-records summary').click();
        await expect(page.locator('.case-records details p')).toBeVisible();
        await page.locator('.case-records summary').click();
      }
      await page.locator('.case-index a').nth(3).click();
      await expect(page).toHaveURL(new RegExp(`/projects/${slug}/troubleshooting$`));
      await expect.poll(() => page.locator('#case-troubleshooting').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);

      await expect(page.locator('.case-issues dl')).toHaveCount(slug === 'dual-brain' ? 2 : 3);
      for (const row of await page.locator('.case-issues dl').all()) {
        await expect(row.locator('dd')).toHaveCount(3);
        await expect(row.locator('dd').last()).toBeInViewport({ratio: 1});
      }
      await page.screenshot({path: 'test-results/issues-'+slug+'-'+width+'.png'});
      await page.reload();
      await page.locator('.page-loader').waitFor({ state: 'detached' });
      await expect.poll(() => page.locator('#case-troubleshooting').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
      await page.getByRole('button', { name: 'EN', exact: true }).click();
      await expect(page.locator('.case-index')).toContainText('Troubleshooting');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'English overflow');
      await page.getByRole('button', { name: 'KR', exact: true }).click();
      await page.locator('.case-index a').first().click();
      await page.screenshot({ path: `test-results/project-${slug}-${width}.png`, fullPage: true });
      await page.locator('.case-more-grid').scrollIntoViewIfNeeded();
      await expect(page.locator('.case-more-grid a')).toHaveCount(2);
      await page.locator('.case-more-grid a').first().click();
      await expect(page.locator('.case-hero h1')).not.toHaveText(`${name}.`);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator('.case-index [aria-current]')).toHaveText('개요');
    }
    await page.locator('.case-more .case-return').click();
    await page.locator('.page-loader').waitFor({ state: 'detached', timeout: 15000 });
    await expect(page.locator('#projects h2')).toHaveText('Selected work03');
    assert.equal(await page.locator('html').evaluate(element => element.classList.contains('is-project-page')), false);
    await page.goto(`${url}#/projects/missing`);
    await expect(page.locator('.case-not-found h1')).toBeVisible();
    await page.close();
    console.log(`PASS ${width}: direct URLs, sections, examples, troubleshooting, languages, project navigation`);
  }
  assert.deepEqual(errors, []);
  console.log('PASS: same-tab project, capture, back/forward and list view; no dialogs or runtime exceptions');
} finally {
  await browser.close();
}
