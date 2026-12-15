import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const [,, base, outDir, ...routes] = process.argv;
const browser = await chromium.launch();
const setMode = (page, m) => page.evaluate((m) => { const r = document.documentElement; r.setAttribute('data-el-theme', m); r.style.colorScheme = m; }, m);
for (const route of routes) {
  const slug = route.split('/').filter(Boolean).pop() || 'home';
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [375, 812, 'mobile']]) {
    for (const mode of ['light', 'dark']) {
      if (tag === 'mobile' && mode === 'dark') continue;
      const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'mobile' ? 2 : 1 });
      await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      await setMode(page, mode);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${outDir}/${slug}-${tag}-${mode}.png` });
      if (tag === 'desktop') {
        const examples = page.locator('app-docs-example');
        const n = await examples.count();
        const labels = [];
        for (let i = 0; i < n; i++) {
          const ex = examples.nth(i);
          const label = await ex.evaluate((el) => {
            let node = el; 
            while (node) { let p = node.previousElementSibling; while (p) { if (/^H[23]$/.test(p.tagName)) return p.textContent.trim(); const h = p.querySelector?.('h2,h3'); if (h) return h.textContent.trim(); p = p.previousElementSibling; } node = node.parentElement; if (node?.tagName === 'ARTICLE') break; }
            return 'Overview';
          });
          await ex.scrollIntoViewIfNeeded();
          await page.waitForTimeout(150);
          await ex.screenshot({ path: `${outDir}/_ex-${slug}-${mode}-${String(i).padStart(2, '0')}.png` });
          labels.push(label);
        }
        writeFileSync(`${outDir}/_ex-${slug}-${mode}.json`, JSON.stringify(labels));
      }
      await page.close();
    }
  }
}
await browser.close();
