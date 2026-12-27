import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const url = new URL('../../mau/trung-ga-sadu/index.html', import.meta.url).href;
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
for (const width of [360, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: width === 360 ? 800 : 900 }, isMobile: width === 360, hasTouch: width === 360 });
  const page = await context.newPage(), requests = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const req = route.request();
    if (/script\.google(?:usercontent)?\.com/i.test(req.url()) || req.method() !== 'GET' && !req.url().startsWith('file:')) {
      requests.push({ url: req.url(), method: req.method(), body: req.postData() || '' });
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"orderCode":"KIEM-THU"}' });
    }
    if (/^https?:/.test(req.url())) return route.abort();
    return route.continue();
  });
  await page.goto(url); await page.waitForTimeout(250);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), game = page.locator('#eggButton');
  for (let i = 0; i < 3; i++) await game.click();
  const gameOpened = await page.locator('#eggStage').getAttribute('data-state');
  await page.locator('#yolkTouch').click(); await page.waitForTimeout(80); const yolkResponse = await page.locator('#eggStage').getAttribute('data-bounce');
  await page.locator('#panBtn').click(); const panOn = await page.locator('#eggStage').getAttribute('data-pan'); await page.locator('#panBtn').click();
  await page.locator('#soundBtn').click(); const soundOn = await page.locator('#soundBtn').getAttribute('aria-pressed'); await page.locator('#soundBtn').click();
  await page.locator('#compareRange').fill('72'); const compareAt = await page.locator('#compareBox').evaluate(el => getComputedStyle(el).getPropertyValue('--split'));
  await page.locator('#resetEgg').click(); const resetState = await page.locator('#eggStage').getAttribute('data-state');
  for (let i = 0; i < 3; i++) await game.click();
  for (const val of ['12', '48', '96']) { await page.locator('#pack').selectOption(val); await page.waitForTimeout(40); }
  const packages = [];
  for (const val of ['12', '48', '96']) { await page.locator('#pack').selectOption(val); packages.push({ pack: val, summary: await page.locator('#orderSummary').innerText(), sticky: await page.locator('#eggStickyTotal').innerText() }); }
  await page.locator('#pack').selectOption('48'); await page.locator('#name').fill('Khách kiểm thử'); await page.locator('#phone').fill('0901234567'); await page.locator('#address').fill('12 Phố Huế, Hà Nội');
  await page.locator('#eggSubmit').evaluate(el => { el.click(); el.click(); }); await page.waitForTimeout(500);
  const payloads = requests.map(x => { try { return JSON.parse(x.body); } catch { return x.body; } });
  await page.screenshot({ path: fileURLToPath(new URL(`anh/luot5-${width}.jpg`, import.meta.url)), fullPage: true, type: 'jpeg', quality: 55 });
  results.push({ width, overflow, gameOpened, yolkResponse, panOn, soundOn, compareAt, resetState, packages, requests: payloads, errors, confirmation: await page.locator('#success').innerText().catch(() => '') }); await context.close();
}
const failContext = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
const failPage = await failContext.newPage();
await failPage.route('**/*', route => /script\.google(?:usercontent)?\.com/i.test(route.request().url()) ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"ok":false}' }) : /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
await failPage.goto(url); await failPage.locator('#name').fill('Khách kiểm thử'); await failPage.locator('#phone').fill('0901234567'); await failPage.locator('#address').fill('12 Phố Huế, Hà Nội');
await failPage.locator('#eggSubmit').click(); await failPage.waitForTimeout(400);
results.push({ network500: await failPage.locator('#success').innerText().catch(() => ''), zaloFallback: await failPage.locator('#success a[href*="zalo.me"]').count() > 0 });
await failContext.close();
await browser.close();
writeFileSync(new URL('manual-luot5.json', import.meta.url), JSON.stringify(results, null, 2), 'utf8');
console.log(JSON.stringify(results, null, 2));
