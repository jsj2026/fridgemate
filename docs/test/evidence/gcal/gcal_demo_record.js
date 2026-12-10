// 시연 모드 녹화 스크립트. 앱을 localhost:8765 로 띄운 뒤  NODE_PATH=$(npm root -g) node gcal_demo_record.js
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 400, height: 820 }, deviceScaleFactor: 2,
    recordVideo: { dir: '/tmp/gtest/video', size: { width: 400, height: 820 } } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  let googleCalls = 0; await ctx.route('**/*google*.com/**', r => { googleCalls++; r.abort(); });
  await page.goto('http://localhost:8765/index.html');
  const w = ms => page.waitForTimeout(ms);
  await w(1500);
  await page.click('#tabbar button[data-tab="settings"]'); await w(1000);
  await page.click('#demo-load'); await w(800); await page.click('[data-act=ok]'); await w(1200);
  await page.click('#tabbar button[data-tab="list"]'); await w(2500);
  await page.click('#tabbar button[data-tab="settings"]'); await w(1000);
  await page.evaluate(() => document.getElementById('gcal-area').scrollIntoView({behavior:'smooth'})); await w(1200);
  await page.click('#gcal-on'); await w(800);
  await page.screenshot({ path: '/tmp/gtest/d1_login.png' });
  await page.click('#gcal-login'); await w(900);   // 빈칸 검증
  await page.type('#gcal-email', 'fridgemate.demo@gmail.com', { delay: 60 }); await w(500);
  await page.click('#gcal-login'); await w(1300);
  await page.screenshot({ path: '/tmp/gtest/d2_connected.png' });
  await w(1000);
  await page.screenshot({ path: '/tmp/gtest/d3_banner.png' });
  await w(9000);
  await page.click('#gcal-cal'); await w(2500);
  await page.screenshot({ path: '/tmp/gtest/d4_calendar.png' });
  await page.click('#gcal-cal-close'); await w(800);
  // 새 식재료 등록 → 가상 알림
  await page.click('#tabbar button[data-tab="register"]'); await w(1000);
  await page.type('#reg-name', '순두부', { delay: 120 }); await w(400);
  const tmr = await page.evaluate(() => FM.util.addDays(1));
  await page.fill('#reg-date', tmr); await w(800);
  await page.evaluate(() => { const f = document.getElementById('reg-form'); f.requestSubmit ? f.requestSubmit() : f.submit(); });
  await w(600); await page.click('#tabbar button[data-tab="list"]').catch(()=>{});
  await w(2600);
  await page.screenshot({ path: '/tmp/gtest/d5_new_item_banner.png' });
  await w(3500);
  await page.click('#tabbar button[data-tab="settings"]'); await w(800);
  await page.evaluate(() => document.getElementById('gcal-area').scrollIntoView()); await w(800);
  await page.click('#gcal-demo-alert'); await w(1500);
  await page.screenshot({ path: '/tmp/gtest/d6_manual.png' });
  await w(14000);
  const s = await page.evaluate(() => FM.store.getSettings());
  console.log('demoEvents', s.gcalDemoEvents.length, s.gcalEmail, s.gcalDemo, 'items', await page.evaluate(()=>FM.store.getItems().length));
  console.log('google calls', googleCalls, 'errors', errors);
  await ctx.close(); await browser.close();
})();
