import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const url = new URL('../../mau/tra-thao-duoc-kho/index.html', import.meta.url).href;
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
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const cards = page.locator('#productGrid .product-card'), prices = [];
  for (let i = 0; i < await cards.count(); i++) {
    const card = cards.nth(i), name = await card.locator('h3').innerText(), options = [];
    for (const weight of ['500g', '1kg']) { await card.getByRole('button', { name: weight, exact: true }).click(); options.push(await card.locator('.price').innerText()); }
    prices.push({ name, options });
  }
  const brew = [];
  for (const name of ['Tía tô khô', 'Xạ đen', 'Dây thìa canh', 'Hoa cúc chi', 'Lá sen khô', 'Cà gai leo khô']) {
    const choice = page.getByRole('button', { name: new RegExp(name, 'i') }).first();
    if (await choice.count()) { await choice.click(); brew.push(await page.locator('#brewName').innerText()); }
  }
  for (const id of ['addTea', 'pourWater', 'startSteep', 'fastForward', 'pourCup']) {
    const b = page.locator(`#${id}`); if (await b.isDisabled().catch(() => true)) await b.click({ force: true }).catch(() => {}); else await b.click();
  }
  const brewResult = { status: await page.locator('#timerStatus').innerText(), receipt: await page.locator('#receiptName').innerText() };
  const tia = cards.filter({ has: page.getByText('Tía tô khô', { exact: true }) }).first();
  await tia.getByRole('button', { name: 'Thêm vào đơn' }).click();
  const tiaResponse = await tia.locator('.price-help').getAttribute('href').catch(() => null);
  for (const [idx, weight, quantity] of [[2, '1kg', 1], [1, '1kg', 2]]) {
    const c = cards.nth(idx); await c.locator(`[data-weight="${weight}"]`).click(); await c.getByRole('button', { name: 'Thêm vào đơn' }).click();
    for (let i = 1; i < quantity; i++) await page.getByRole('button', { name: /Tăng/ }).last().click();
  }
  const cart = await page.locator('#ux-cart').innerText();
  await page.locator('#ux-name').fill('Khách kiểm thử'); await page.locator('#ux-phone').fill('0901234567'); await page.locator('#ux-address').fill('12 Phố Huế, Hà Nội');
  await page.locator('#ux-submit').evaluate(el => { el.click(); el.click(); }); await page.waitForTimeout(500);
  const payloads = requests.map(x => { try { return JSON.parse(x.body); } catch { return x.body; } });
  await page.screenshot({ path: fileURLToPath(new URL(`anh/luot5-${width}.jpg`, import.meta.url)), fullPage: true, type: 'jpeg', quality: 55 });
  results.push({ width, overflow, prices, brew, brewResult, tiaResponse, cart, requests: payloads, errors }); await context.close();
}
const failContext = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
const failPage = await failContext.newPage();
await failPage.route('**/*', route => /script\.google(?:usercontent)?\.com/i.test(route.request().url()) ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"ok":false}' }) : /^https?:/.test(route.request().url()) ? route.abort() : route.continue());
await failPage.goto(url);
const failCard = failPage.locator('#productGrid .product-card').nth(0);
await failCard.getByRole('button', { name: 'Thêm vào đơn' }).click();
await failPage.locator('#ux-name').fill('Khách kiểm thử'); await failPage.locator('#ux-phone').fill('0901234567'); await failPage.locator('#ux-address').fill('12 Phố Huế, Hà Nội');
await failPage.locator('#ux-submit').click(); await failPage.waitForTimeout(400);
results.push({ network500: await pageText(failPage.locator('#ux-confirm')), zaloFallback: await failPage.locator('#ux-confirm a[href*="zalo.me"]').count() > 0 });
await failContext.close();
await browser.close();
writeFileSync(new URL('manual-luot5.json', import.meta.url), JSON.stringify(results, null, 2), 'utf8');
console.log(JSON.stringify(results, null, 2));

async function pageText(locator) { return locator.innerText().catch(() => ''); }
