import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';

const urls = ['file:///D:/tool/skill/phong-sang-tao/3-web/mau/tra-thao-duoc-kho/index.html', 'https://itthatnghiep.cv/mau/tra-thao-duoc-kho/'];
const browser = await chromium.launch({ channel: 'chrome' }); const results = [];
for (const url of urls) for (const width of [360, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: width === 360 ? 780 : 850 }, isMobile: width === 360, hasTouch: width === 360 });
  const page = await context.newPage(); const requests = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => { const q=route.request(); if (/script\.google\.com|script\.googleusercontent\.com/.test(q.url()) || q.method()!=='GET'&&!q.url().startsWith('file:')) { requests.push({url:q.url(),method:q.method(),body:q.postData()||''}); return route.fulfill({status:200,contentType:'application/json',body:'{"ok":true,"orderCode":"KIEM-THU"}'}); } return route.continue(); });
  await page.goto(url); await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const cards = page.locator('#productGrid .product-card'), priceMatrix=[];
  for(let i=0;i<await cards.count();i++){ const card=cards.nth(i),name=await card.locator('h3').innerText(),values=[]; for(const w of ['500g','1kg']) {await card.getByRole('button',{name:w,exact:true}).click(); values.push(await card.locator('.price').innerText())} priceMatrix.push({name,values}); }
  const brew=[]; for(const label of [/Tía tô khô/,/Xạ đen/,/Dây thìa canh/,/Hoa cúc chi/,/Lá sen khô/,/Cà gai leo khô/]) { const b=page.getByRole('button',{name:label}).first(); if(await b.count()) {await b.click(); brew.push(await page.locator('#brewIngredient').innerText())} }
  for(const label of [/Thêm nhúm trà/,/Rót nước/,/Bắt đầu hãm/,/Tua nhanh/,/Rót ra chén/]) await page.getByRole('button',{name:label}).click().catch(()=>{});
  const brewState=await page.locator('#brewStage').getAttribute('class').catch(()=>''), receipt=await page.locator('#brewReceipt').innerText().catch(()=>''), tia=cards.filter({has:page.getByRole('heading',{name:'Tía tô khô'})}).first();
  const tiaCard=cards.filter({has:page.getByText('Tía tô khô',{exact:true})}).first(); await tiaCard.locator('[data-weight="1kg"]').click(); await tiaCard.getByRole('button',{name:'Thêm vào đơn'}).click(); const tiaHelp=await tiaCard.locator('.price-help').getAttribute('href').catch(()=>null);
  const checks=[]; for(const [index,weight,qty] of [[0,'1kg',1],[1,'1kg',2]]) {const card=cards.nth(index); await card.locator(`[data-weight="${weight}"]`).click(); await card.getByRole('button',{name:'Thêm vào đơn'}).click(); for(let i=1;i<qty;i++) await page.getByRole('button',{name:/Tăng Xạ đen/}).click(); checks.push(await page.locator('#ux-cart').innerText())}
  const form=page.locator('#ux-form'); await page.locator('#ux-submit').click().catch(()=>{}); const empty=await form.innerText();
  await page.locator('#ux-name').fill('Khách Kiểm Thử'); await page.locator('#ux-phone').fill('0901234567'); await page.locator('#ux-address').fill('12 Phố Huế, Hà Nội'); await page.locator('#ux-submit').click(); await page.locator('#ux-submit').click(); await page.waitForTimeout(500);
  const result={url,width,overflow,priceMatrix,brew,brewState,receipt,tiaHelp,cart:await page.locator('#ux-cart').innerText(),emptyErrors:empty,requests,errors,confirmation:await page.locator('#ux-confirm').innerText().catch(()=>''),headerCta:await page.locator('.head-cta').getAttribute('href').catch(()=>null)};
  await page.screenshot({path:`3-web/kiem-thu/tra-thao-duoc-kho/anh/manual-${url.startsWith('file:')?'local':'live'}-${width}.jpg`,fullPage:true,type:'jpeg',quality:60}); results.push(result); await context.close();
}
await browser.close(); writeFileSync('3-web/kiem-thu/tra-thao-duoc-kho/manual-luot4.json',JSON.stringify(results,null,2),'utf8'); console.log(JSON.stringify(results,null,2));
