const { chromium, expect } = require('../launch-ops/node_modules/@playwright/test');
const fs = require('node:fs');
(async () => {
  fs.mkdirSync('qa', { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('http://localhost:5212');
    // Chromium's native print-to-PDF triggers beforeprint, as browser-menu printing does.
    await page.pdf({ path: 'qa/print-empty.pdf' });
    await expect(page.locator('#print-document')).toContainText('Резюме не подготовлено к печати');
    await page.locator('#name').fill('Ирина Первая');
    await page.pdf({ path: 'qa/print-direct.pdf' });
    await expect(page.locator('#print-document')).toContainText('Ирина Первая');
    await page.evaluate(() => { window.print = () => {}; });
    await page.locator('#print').click();
    await page.locator('#name').fill('Ирина Обновлённая');
    await page.pdf({ path: 'qa/print-updated.pdf' });
    await expect(page.locator('#print-document')).toContainText('Ирина Обновлённая');
    await expect(page.locator('#print-document')).not.toContainText('Ирина Первая');
    await page.locator('#add-experience').click();
    await page.locator('#experience-0-from').fill('2025-01');
    await page.locator('#experience-0-to').fill('2024-12');
    await page.pdf({ path: 'qa/print-invalid.pdf' });
    await expect(page.locator('#print-document')).toContainText('Резюме не подготовлено к печати');
    await expect(page.locator('#print-document')).not.toContainText('Ирина Обновлённая');
    console.log('Native print: empty, direct, updated and invalid drafts PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
