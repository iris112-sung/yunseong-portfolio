import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ channel: 'chrome' });
const url = process.env.TEST_URL || 'http://127.0.0.1:5187/';
const sizes = [[1440,900],[1366,768],[1280,720],[1024,768],[820,1180],[768,1024],
  [768,720],[640,800],[430,932],[390,844],[375,667],[360,640],[320,568],[844,390],[667,375]];
try {
  const page = await browser.newPage({reducedMotion:'reduce'});
  const failures = [];
  for (const lang of ['ko','en']) {
    await page.goto(url + '#projects');
    if (lang === 'en') await page.locator('.mast-end button').click();
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await page.evaluate(() => document.fonts.ready);
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      await page.locator('#projects').evaluate(el => el.scrollIntoView({behavior:'instant'}));
      const report = [];
      for (const id of ['projects','reading','contact']) {
        await page.locator('.dock a[href="#' + id + '"]').click();
        await page.evaluate(() => document.fonts.ready);
        const measurements = await page.locator('#' + id).evaluate(el => {
          const box = el.getBoundingClientRect();
          const nav = document.querySelector('.dock').getBoundingClientRect();
          const content = [...el.querySelectorAll('a,button,h2,h3,p,dd,.work-art,.signoff')].filter(x => x.checkVisibility());
          return [
            Math.round(box.height - innerHeight), Math.round(box.top),
            Math.round(Math.min(...content.map(x => x.getBoundingClientRect().top)) - nav.bottom),
            Math.round(innerHeight - Math.max(...content.map(x => x.getBoundingClientRect().bottom))),
            document.documentElement.scrollWidth - innerWidth
          ];
        });
        report.push(measurements[0] + height);
        const [extra,top,above,below,overflow] = measurements;
        if (Math.abs(extra)>1 || Math.abs(top)>1 || above<0 || below<0 || overflow>0) {
          failures.push([lang,width,height,id,...measurements]);
        }
        if ([1440,1280,768,390,320,844].includes(width)) {
          await page.screenshot({path:'test-results/' + [id,lang,width,height].join('-') + '.png'});
        }
      }
      console.log(lang,width,height,report.join('/'));
    }
  }
  const wheelPage = await browser.newPage({viewport:{width:1280,height:720}});
  const at = async selector => {
    await expect.poll(() => wheelPage.locator(selector).evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
  };
  async function nudge(selector, direction = 1) {
    await wheelPage.waitForTimeout(320);
    await wheelPage.mouse.move(300,330);
    for (const amount of [16, 40, 36, 24, 8, 2]) await wheelPage.mouse.wheel(0, direction * amount);
    await at(selector);
  }
  await wheelPage.goto(url);
  await at('.opening');
  for (const id of ['about','projects','reading','contact']) await nudge('#' + id);
  await nudge('#reading', -1);
  await wheelPage.goto(url + '#/projects/dual-brain');
  await at('#case-overview');
  await nudge('#case-workflow');
  await nudge('#case-build');
  await nudge('#case-workflow', -1);
  await wheelPage.locator('.case-index a').nth(3).click();
  await at('#case-troubleshooting');
  await nudge('#case-benchmark');
  await wheelPage.locator('.case-index a').nth(3).click();
  await at('#case-troubleshooting');
  console.log('PASS: small wheel gestures, momentum, reverse, repeated section link');
  if (failures.length) {
    console.log('Failures [language, width, height, section, excess, offset, top clearance, bottom clearance, overflow]',JSON.stringify(failures));
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
