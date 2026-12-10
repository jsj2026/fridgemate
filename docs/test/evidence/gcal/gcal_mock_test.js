// 실행: 앱을 localhost:8765 로 띄운 뒤  NODE_PATH=$(npm root -g) node gcal_mock_test.js
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 420, height: 1600 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  const cal = {}; let seq = 0; const log = [];
  await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.route('https://accounts.google.com/gsi/client', r => r.fulfill({ contentType: 'text/javascript', body: `
    window.google={accounts:{oauth2:{
      initTokenClient:function(cfg){window.__cfg=cfg;return {callback:cfg.callback,requestAccessToken:function(o){var self=this;window.__prompt=o.prompt;setTimeout(function(){self.callback({access_token:'tok',expires_in:3600,scope:cfg.scope});},10);}};},
      hasGrantedAllScopes:function(){return true;}, revoke:function(t,cb){window.__revoked=t;cb&&cb();}}}};` }));
  await ctx.route('https://www.googleapis.com/calendar/v3/**', async r => {
    const req = r.request(); const u = new URL(req.url()); const m = req.method();
    if (req.headers()['authorization'] !== 'Bearer tok') return r.fulfill({ status: 401, body: '' });
    const parts = u.pathname.split('/events'); const id = decodeURIComponent((parts[1]||'').replace(/^\//,''));
    log.push(m + ' ' + (id||'') + (m==='GET'?u.search:''));
    if (m === 'GET') return r.fulfill({ json: { items: Object.values(cal).filter(e => u.searchParams.get('privateExtendedProperty')==='app=fridgemate' && e.extendedProperties.private.app==='fridgemate') } });
    if (m === 'POST') { const b = JSON.parse(req.postData()); b.id = 'ev' + (++seq); cal[b.id] = b; return r.fulfill({ json: b }); }
    if (m === 'PATCH') { Object.assign(cal[id], JSON.parse(req.postData())); return r.fulfill({ json: cal[id] }); }
    if (m === 'DELETE') { if (!cal[id]) return r.fulfill({status:410, body:''}); delete cal[id]; return r.fulfill({ status: 204, body: '' }); }
  });
  await page.goto('http://localhost:8765/index.html');
  await page.evaluate(() => FM.showTab('settings'));
  await page.screenshot({ path: '/tmp/gtest/1_before.png', fullPage: true });
  await page.click('.gcal-adv summary');
  await page.fill('#gcal-client', 'test-id.apps.googleusercontent.com'); await page.dispatchEvent('#gcal-client', 'change');
  await page.click('#gcal-on');                       // 로그인 입력창
  await page.fill('#gcal-email', 'tester@gmail.com');
  await page.uncheck('#gcal-demo');                   // 실제 모드 (구글 API는 위에서 가짜로 대체)
  await page.click('#gcal-login');
  await page.waitForFunction(() => document.querySelector('.gcal-msg') && /반영/.test(document.querySelector('.gcal-msg').textContent));
  const items = await page.evaluate(() => FM.store.getItems());
  const today = await page.evaluate(() => FM.util.today());
  const expect = items.filter(i => i.expiryDate >= today).length;
  console.log('items', items.length, 'future', expect, 'events', Object.keys(cal).length, 'scope', await page.evaluate(()=>window.__cfg.scope), 'hint', await page.evaluate(()=>window.__cfg.login_hint));
  const ev = Object.values(cal)[0]; console.log(JSON.stringify(ev));
  await page.screenshot({ path: '/tmp/gtest/2_connected.png', fullPage: true });
  // sync again -> no ops
  log.length = 0; await page.click('#gcal-sync'); await page.waitForTimeout(500);
  console.log('resync log', log, await page.textContent('.gcal-msg'));
  // update an item's date + remove another
  const fut = items.filter(i => i.expiryDate >= today);
  log.length = 0;
  await page.evaluate(([a, b]) => { FM.store.updateItem(a, { expiryDate: FM.util.addDays(5) }); FM.store.removeItem(b); }, [fut[0].itemId, fut[1].itemId]);
  await page.waitForTimeout(1500);
  console.log('change log', log, await page.textContent('.gcal-msg'), 'events', Object.keys(cal).length);
  // soonDays change -> reminders update
  log.length = 0; await page.evaluate(() => FM.store.saveSettings({ soonDays: 5 })); await page.waitForTimeout(1500);
  console.log('soonDays log count', log.length, JSON.stringify(Object.values(cal)[0].reminders));
  // ics
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#gcal-ics')]);
  const p = await dl.path(); console.log(require('fs').readFileSync(p, 'utf8').split('\r\n').slice(0, 18).join('\n'));
  // disconnect with delete
  await page.click('#gcal-off-del'); await page.waitForTimeout(800);
  console.log('after delete events', Object.keys(cal).length, await page.textContent('.gcal-msg'), 'revoked', await page.evaluate(()=>window.__revoked));
  console.log('link', await page.evaluate(() => FM.gcal.templateLink(FM.store.getItems()[0], 3)));
  console.log('errors', errors);
  await browser.close();
})();
