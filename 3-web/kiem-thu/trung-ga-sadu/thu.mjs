import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';

const urls = [
  'file:///D:/tool/skill/phong-sang-tao/3-web/mau/trung-ga-sadu/index.html',
  'https://itthatnghiep.cv/mau/trung-ga-sadu/',
];
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
for (const url of urls) for (const width of [360, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: 820 }, isMobile: width === 360, hasTouch: width === 360 });
  const page = await context.newPage();
  const sent = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', async route => {
    const req = route.request();
    if (/script\.google(?:usercontent)?\.com/.test(req.url())) {
      sent.push({ method: req.method(), body: req.postData() || '' });
      return route.fulfill({ status: page.url().includes('fail-network') ? 500 : 200, contentType: 'application/json', body: page.url().includes('fail-network') ? '{"ok":false,"message":"Mạng lỗi giả lập"}' : '{"ok":true,"orderCode":"KIEM-THU"}' });
    }
    return route.continue();
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  // Egg experience from first tap through crack, split, bounce, pan, sound, reset.
  await page.locator('#eggButton').click(); const tap1 = await page.locator('#tapCount').innerText();
  await page.locator('#eggButton').click(); await page.locator('#eggButton').click();
  await page.waitForTimeout(750);
  const opened = await page.locator('#eggStage').getAttribute('data-state');
  await page.locator('#yolkTouch').click().catch(() => {});
  await page.locator('#panBtn').click(); const pan = await page.locator('#eggStage').getAttribute('data-pan');
  await page.locator('#soundBtn').click(); const sound = await page.locator('#soundBtn').innerText();
  await page.locator('#resetEgg').click(); const reset = await page.locator('#eggStage').getAttribute('data-state');
  const compare = page.locator('#compareRange'); await compare.fill('75');
  const split = await page.locator('#compareBox').evaluate(el => getComputedStyle(el).getPropertyValue('--split'));
  const packageChecks = [];
  for (const [pack, total] of [['12','149.500đ'],['48','358.500đ'],['96','717.000đ']]) {
    await page.locator('#pack').selectOption(pack);
    packageChecks.push({ pack, summary: await page.locator('#orderSummary').innerText(), sticky: await page.locator('#eggStickyTotal').innerText(), expectedTotal: total });
  }
  // Empty validation, then one valid order. A second click occurs while disabled.
  await page.locator('#eggSubmit').click();
  const errorsAtEmpty = await page.locator('.ux-error').allInnerTexts();
  await page.locator('#name').fill('Khách Kiểm thử'); await page.locator('#phone').fill('0901234567'); await page.locator('#address').fill('12 Đường Test, Hà Nội');
  await page.locator('#pack').selectOption('48');
  await page.locator('#eggSubmit').click(); await page.locator('#eggSubmit').click().catch(() => {});
  await page.waitForTimeout(500);
  const result = { url, width, tap1, opened, pan, sound, reset, split, packageChecks, errorsAtEmpty, sent, confirmation: await page.locator('#success').innerText().catch(() => ''), errors };
  await page.screenshot({ path: `3-web/kiem-thu/trung-ga-sadu/anh/manual-${url.startsWith('file:')?'local':'web'}-${width}-order.jpg`, fullPage: true });
  results.push(result); await context.close();
}
for (const url of urls) {
  const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true}),page=await context.newPage(),sent=[];
  await page.route('**/*',async route=>{const req=route.request();if(/script\.google(?:usercontent)?\.com/.test(req.url())){sent.push(req.postData()||'');return route.fulfill({status:500,contentType:'application/json',body:'{"ok":false,"message":"Mạng lỗi giả lập"}'})}return route.continue()});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
  await page.locator('#name').fill('Khách Kiểm thử');await page.locator('#phone').fill('0901234567');await page.locator('#address').fill('12 Đường Test, Hà Nội');
  await page.locator('#pack').selectOption('96');await page.locator('#eggSubmit').click();await page.waitForTimeout(400);
  const netFail={url,sent,confirmation:await page.locator('#success').innerText(),zalo:await page.locator('#success a[href^="https://zalo.me/"]').getAttribute('href')};
  writeFileSync(`3-web/kiem-thu/trung-ga-sadu/fail-${url.startsWith('file:')?'local':'web'}.json`,JSON.stringify(netFail,null,2),'utf8');await context.close();
}
await browser.close();
writeFileSync('3-web/kiem-thu/trung-ga-sadu/manual.json', JSON.stringify(results, null, 2), 'utf8');
console.log(JSON.stringify(results, null, 2));
