import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';

const urls = [
  'file:///D:/tool/skill/phong-sang-tao/3-web/mau/tra-thao-duoc-kho/index.html',
  'https://itthatnghiep.cv/mau/tra-thao-duoc-kho/',
];
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
for (const url of urls) {
  for (const width of [360, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 820 }, isMobile: width === 360, hasTouch: width === 360 });
    const page = await context.newPage();
    const sent = [], errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', async route => {
      const req = route.request();
      if (/script\.google(?:usercontent)?\.com/.test(req.url())) {
        sent.push({ url: req.url(), method: req.method(), body: req.postData() || '' });
        return route.fulfill({ status: page.url().includes('fail-network') ? 500 : 200, contentType: 'application/json', body: page.url().includes('fail-network') ? '{"ok":false,"message":"Mạng lỗi giả lập"}' : '{"ok":true,"orderCode":"KIEM-THU"}' });
      }
      return route.continue();
    });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const title = await page.title();
    const tea = await page.evaluate(() => ({
      productNames: [...document.querySelectorAll('.product-card h3')].map(x => x.textContent.trim()),
      visiblePrices: [...document.querySelectorAll('.product-card .price')].map(x => x.textContent.trim()),
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      zalos: [...document.querySelectorAll('a[href^="https://zalo.me/"]')].map(a => a.href),
    }));
    // Chơi lượt pha trà theo đúng nút hiển thị: chọn, rót nước, hãm, tua nhanh, rót chén.
    const teaChoices=page.locator('#teaChoices button');
    if(await teaChoices.count()) await teaChoices.first().click();
    for (const sel of ['#addTea','#pourWater','#startSteep','#fastForward','#pourCup','#soundToggle']) {
      const el = page.locator(sel).first(); if (await el.count() && await el.isVisible().catch(() => false)) await el.click({ timeout: 1500 }).catch(() => {});
    }
    const brewReceipt=await page.locator('#receiptText').innerText().catch(()=>''),brewState=await page.locator('#brewStage').getAttribute('class').catch(()=>''),heroCTA=await page.locator('.head-cta').evaluate(el=>({href:el.getAttribute('href'),target:document.querySelector(el.getAttribute('href'))?.id,targetDisplay:document.querySelector(el.getAttribute('href'))?getComputedStyle(document.querySelector(el.getAttribute('href'))).display:null})).catch(()=>null);
    const priceMatrix=[];
    for(let i=0;i<await page.locator('#productGrid .product-card').count();i++){
      const card=page.locator('#productGrid .product-card').nth(i),name=await card.locator('h3').innerText(),row={name};
      for(const size of ['500g','1kg']){await card.locator(`[data-weight="${size}"]`).click();row[size]=await card.locator('.price').innerText()}
      priceMatrix.push(row);
    }
    tea.priceMatrix=priceMatrix;
    await page.locator('#productGrid .product-card').nth(0).locator('[data-weight="1kg"]').click();
    await page.locator('#productGrid .product-card').nth(0).locator('.product-body>.btn').click();
    await page.locator('#productGrid .product-card').nth(1).locator('.product-body>.btn').click();
    await page.locator('#productGrid .product-card').nth(5).locator('.product-body>.btn').click().catch(() => {});
    await page.locator('#ux-cart button[aria-label^="Tăng Cà gai leo"]').click();
    const cart = await page.locator('#ux-cart').innerText();
    const form = page.locator('#ux-form');
    await page.locator('#ux-name').fill('Khách Kiểm thử');
    await page.locator('#ux-phone').fill('0901234567');
    await page.locator('#ux-address').fill('12 Đường Test, Hà Nội');
    await page.locator('#ux-note').fill('Giao giờ hành chính');
    await page.locator('#ux-submit').click();
    await page.waitForTimeout(500);
    const order = { cart, sent, confirmation: await page.locator('#ux-confirm').innerText().catch(() => ''), errors };
    await page.screenshot({ path: `3-web/kiem-thu/tra-thao-duoc-kho/anh/manual-${url.startsWith('file:')?'local':'web'}-${width}-order.jpg`, fullPage: true });
    results.push({ url, width, title, tea, brew:{brewReceipt,brewState,heroCTA}, order });
    await context.close();
  }
}
// Kiểm tra lỗi mạng và Tía tô phải hiện đường hỏi giá thay vì im lặng.
{
  const context = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
  const page = await context.newPage(), dialogs = [], sent = [];
  page.on('dialog', async d => { dialogs.push(d.message()); await d.dismiss(); });
  await page.route('**/*', async route => { const req=route.request(); if (/script\.google(?:usercontent)?\.com/.test(req.url())) { sent.push(req.postData()||''); return route.fulfill({status:500,contentType:'application/json',body:'{"ok":false}'}); } return route.continue(); });
  await page.goto(urls[0], {waitUntil:'domcontentloaded'}); await page.waitForTimeout(500);
  const cards=page.locator('#productGrid .product-card'); await cards.nth(5).locator('.product-body>.btn').click();
  const tiaTo={dialogs,cart:await page.locator('#ux-cart').innerText(),zalo:await cards.nth(5).locator('a[href^="https://zalo.me/"]').count().catch(()=>0)};
  await cards.nth(0).locator('.product-body>.btn').click();
  await page.locator('#ux-name').fill('Khách Kiểm thử'); await page.locator('#ux-phone').fill('0901234567'); await page.locator('#ux-address').fill('12 Đường Test, Hà Nội');
  await page.locator('#ux-submit').click(); await page.waitForTimeout(250);
  writeFileSync('3-web/kiem-thu/tra-thao-duoc-kho/fail-network.json',JSON.stringify({tiaTo,sent,confirmation:await page.locator('#ux-confirm').innerText()},null,2),'utf8');
  await context.close();
}
await browser.close();
writeFileSync('3-web/kiem-thu/tra-thao-duoc-kho/manual.json', JSON.stringify(results, null, 2), 'utf8');
console.log(JSON.stringify(results, null, 2));
