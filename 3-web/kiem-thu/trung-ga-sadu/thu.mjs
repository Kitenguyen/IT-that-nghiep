import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';

const urls = ['file:///D:/tool/skill/phong-sang-tao/3-web/mau/trung-ga-sadu/index.html', 'https://itthatnghiep.cv/mau/trung-ga-sadu/'];
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
for (const url of urls) for (const width of [360, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: width === 360 ? 780 : 850 }, isMobile: width === 360, hasTouch: width === 360 });
  const page = await context.newPage(); const requests = []; const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const request = route.request();
    if (/script\.google\.com|script\.googleusercontent\.com/.test(request.url()) || request.method() !== 'GET' && !request.url().startsWith('file:')) {
      requests.push({ url: request.url(), method: request.method(), body: request.postData() || '' });
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"orderCode":"KIEM-THU"}' });
    }
    return route.continue();
  });
  await page.goto(url); await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const game = page.locator('#eggButton');
  for (let i = 0; i < 3; i++) await game.click();
  const gameOpened = await page.locator('#eggStage').getAttribute('data-state');
  await page.getByRole('button', { name: /Thử chảo nóng/ }).click().catch(() => {});
  await page.getByRole('button', { name: /Âm thanh/ }).click().catch(() => {});
  await page.getByRole('button', { name: /Bắt đầu lại/ }).click().catch(() => {});
  const packages = [];
  for (const val of ['12','48','96']) { await page.locator('#pack').selectOption(val); packages.push({ pack: val, summary: await page.locator('#orderSummary').innerText(), sticky: await page.locator('#eggStickyTotal').innerText() }); }
  await page.locator('#pack').selectOption('48');
  const form = page.locator('#orderForm');
  await page.locator('#eggSubmit').click(); const emptyErrors = await form.innerText();
  await page.locator('#name').fill('Khách Kiểm Thử'); await page.locator('#phone').fill('0901234567'); await page.locator('#address').fill('12 Phố Huế, Hà Nội');
  await page.locator('#eggSubmit').click(); await page.locator('#eggSubmit').click({ timeout: 1000 }).catch(()=>{}); await page.waitForTimeout(800);
  const result = { url, width, overflow, gameOpened, packages, emptyErrors, requests, errors, confirmation: await page.locator('#success').innerText().catch(() => '') };
  await page.screenshot({ path: `3-web/kiem-thu/trung-ga-sadu/anh/manual-${url.startsWith('file:')?'local':'live'}-${width}.jpg`, fullPage: true, type: 'jpeg', quality: 60 });
  results.push(result); await context.close();
}
await browser.close();
writeFileSync('3-web/kiem-thu/trung-ga-sadu/manual-luot4.json', JSON.stringify(results, null, 2), 'utf8');
console.log(JSON.stringify(results, null, 2));
