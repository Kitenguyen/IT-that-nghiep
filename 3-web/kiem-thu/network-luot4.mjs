import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const browser=await chromium.launch({channel:'chrome'}),out=[];
for(const slug of ['tra-thao-duoc-kho','trung-ga-sadu']) for(const live of [false,true]) {
 const url=live?`https://itthatnghiep.cv/mau/${slug}/`:`file:///D:/tool/skill/phong-sang-tao/3-web/mau/${slug}/index.html`;
 const page=await browser.newPage({viewport:{width:360,height:780}}),posts=[]; await page.route('**/*',route=>{const q=route.request();if(/script\.google\.com|script\.googleusercontent\.com/.test(q.url())){posts.push(q.postData()||'');return route.fulfill({status:500,contentType:'application/json',body:'{"ok":false,"message":"KIEM-THU-MANG-500"}'})}return route.continue()});
 await page.goto(url); if(slug==='tra-thao-duoc-kho'){const c=page.locator('#productGrid .product-card').first();await c.locator('[data-weight="1kg"]').click();await c.getByRole('button',{name:'Thêm vào đơn'}).click();await page.locator('#ux-name').fill('Khách Kiểm Thử');await page.locator('#ux-phone').fill('0901234567');await page.locator('#ux-address').fill('12 Phố Huế, Hà Nội');await page.locator('#ux-submit').click();await page.waitForTimeout(800);out.push({slug,live,posts:posts.length,result:await page.locator('#ux-confirm').innerText().catch(()=>''),zalo:await page.locator('#ux-confirm a[href*="zalo.me"]').count().catch(()=>0)})}
 else {await page.locator('#pack').selectOption('48');await page.locator('#name').fill('Khách Kiểm Thử');await page.locator('#phone').fill('0901234567');await page.locator('#address').fill('12 Phố Huế, Hà Nội');await page.locator('#eggSubmit').click();await page.waitForTimeout(800);out.push({slug,live,posts:posts.length,result:await page.locator('#success').innerText().catch(()=>''),zalo:await page.locator('#success a[href*="zalo.me"]').count().catch(()=>0)})}
 await page.close();
}
await browser.close();writeFileSync('3-web/kiem-thu/network-luot4.json',JSON.stringify(out,null,2),'utf8');console.log(JSON.stringify(out,null,2));
