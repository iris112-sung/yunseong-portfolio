import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

// Render once at print resolution, not on the visitor's main thread.
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  const [large, compact] = await page.evaluate(() => {
    const paper = document.createElement('canvas');
    paper.width = 2400;
    paper.height = 1500;
    const ctx = paper.getContext('2d');
    ctx.scale(2.5, 2.5);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 960, 600);
    const { sin, cos, exp, pow } = Math;
    let seed = 39;
    const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let row = 0; row <= 210; row++) {
      const v = row / 210;
      for (let col = 0; col < 540; col++) {
        const u = col / 500;
        const t = u * 8 - v * 2.3;
        const crest = exp(-pow((u - .69 - .18 * v) * 5.9, 2));
        const x = u * 960 + 52 * sin(6 * v + 5 * u) + 24 * cos(11 * u - 4 * v);
        const y = 44 + .89 * (385 + 102 * sin(t - 1.72) - 182 * crest + 105 * sin(5.7 * v + u * 5)
          + 50 * cos(u * 13 + 4.5 * v) + 27 * sin(u * 17 - v * 3.7));
        const weight = Math.min(1, Math.max(0, (x - 42) / 356)) * Math.min(1, (600 - y) / 84);
        if (weight <= 0) continue;
        const shade = .5 + .5 * sin(8 * v + 5 * u);
        ctx.fillStyle = 'rgba(0,' + (65 + 83 * shade) + ',' + (220 + shade * 35) + ',' + (.85 * weight) + ')';
        ctx.beginPath();
        ctx.arc(x + noise() * .55, y + noise() * .55, (1.15 + .28 * cos(t) + .32 * noise()) * weight, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const small = document.createElement('canvas');
    small.width = 1120;
    small.height = 700;
    const target = small.getContext('2d');
    target.imageSmoothingQuality = 'high';
    target.drawImage(paper, 0, 0, small.width, small.height);
    return [paper, small].map(canvas => canvas.toDataURL('image/webp', .9).split(',')[1]);
  });
  await writeFile(new URL('../public/assets/wave.webp', import.meta.url), Buffer.from(large, 'base64'));
  await writeFile(new URL('../public/assets/wave-small.webp', import.meta.url), Buffer.from(compact, 'base64'));
} finally {
  await browser.close();
}
