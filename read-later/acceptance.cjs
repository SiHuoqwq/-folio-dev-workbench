const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
    await page.getByLabel('标题', { exact: true }).fill('验收收藏');
    await page.getByLabel('网址', { exact: true }).fill('https://example.com/');
    await page.getByRole('button', { name: '保存收藏' }).click();
    assert.equal(await page.getByRole('link', { name: '验收收藏', exact: true }).getAttribute('href'), 'https://example.com/');
    await page.getByRole('checkbox', { name: '标记为已读' }).click();
    await page.reload();
    assert.equal(await page.getByRole('link', { name: '验收收藏', exact: true }).count(), 1);
    assert.equal(await page.getByRole('checkbox', { name: '标记为未读' }).isChecked(), true);
    await page.getByRole('checkbox', { name: '标记为未读' }).click();
    await page.reload();
    assert.equal(await page.getByRole('checkbox', { name: '标记为已读' }).isChecked(), false);
    await page.getByLabel('标题', { exact: true }).fill('<img src=x onerror=alert(1)>');
    await page.getByLabel('网址', { exact: true }).fill('javascript:alert(1)');
    await page.getByRole('button', { name: '保存收藏' }).click();
    assert.equal(await page.locator('#list article').count(), 1);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    console.log('PASS: 保存标题网址、已读切换、刷新持久化、拒绝危险网址、移动布局');
    await page.screenshot({ path: path.join(__dirname, 'preview.png'), fullPage: true });
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

