// FridgeMate 바코드 시험: 가짜 카메라 영상으로 100개 스캔 + 예외 시나리오
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const URL = 'http://127.0.0.1:8123/';
const Y4M = '/home/user/work/apptest/y4m';
const DB = JSON.parse(fs.readFileSync('/home/user/jsj2026/fridgemate/data/demo-products.json', 'utf8')).products;
const SHOTS = process.argv[2] || '/tmp/shots';
fs.mkdirSync(SHOTS, { recursive: true });

function ymd(days) { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }

async function openApp(video, opts = {}) {
  const args = ['--use-fake-device-for-media-stream'];
  if (video) args.push('--use-file-for-fake-video-capture=' + video);
  if (!opts.deny) args.push('--use-fake-ui-for-media-stream');
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args });
  const ctx = await browser.newContext({ viewport: { width: 420, height: 860 }, permissions: opts.deny ? [] : ['camera'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  if (opts.blockDb) await page.route('**/demo-products.json', r => r.abort());
  await page.goto(URL);
  await page.evaluate(() => FM.showTab('register'));
  return { browser, page, errors };
}

async function readForm(page) {
  return page.evaluate(() => ({
    name: document.getElementById('reg-name').value,
    date: document.getElementById('reg-date').value,
    qty: document.getElementById('reg-qty').value,
    unit: document.getElementById('reg-unit').value,
    storage: document.getElementById('reg-storage').value,
    barcode: document.getElementById('reg-barcode-value').value,
    category: document.getElementById('reg-category').value,
    info: document.getElementById('reg-barcode-info').innerText,
    missing: [...document.querySelectorAll('[data-missing]')].map(e => e.id),
    engine: FM.barcode.engine
  }));
}

async function scanOne(p) {
  const { browser, page, errors } = await openApp(path.join(Y4M, p.barcode + '.y4m'));
  const res = { barcode: p.barcode, testCase: p.testCase, ok: false, problems: [] };
  try {
    const t0 = Date.now();
    await page.click('#reg-barcode');
    await page.waitForSelector('#reg-barcode-info:not([hidden])', { timeout: 15000 });
    res.ms = Date.now() - t0;
    const f = await readForm(page);
    res.engine = f.engine;
    const exp = {
      name: p.productName || '', date: p.shelfLifeDays == null ? '' : ymd(p.shelfLifeDays),
      qty: String(p.quantity), unit: p.unit, storage: p.storageType, barcode: p.barcode, category: p.category || ''
    };
    for (const k of Object.keys(exp)) if (f[k] !== exp[k]) res.problems.push(`${k}: ${f[k]} != ${exp[k]}`);
    const expMissing = p.testCase === 'MISSING_NAME' ? ['reg-name'] : p.testCase === 'MISSING_EXPIRY' ? ['reg-date'] : [];
    if (JSON.stringify(f.missing) !== JSON.stringify(expMissing)) res.problems.push(`missing ${f.missing} != ${expMissing}`);
    if (p.testCase !== 'NORMAL' && ['SHOT'].length && !fs.existsSync(path.join(SHOTS, p.testCase + '.png')))
      await page.screenshot({ path: path.join(SHOTS, p.testCase + '.png') });
    // 수동 보완 후 저장 (TC-03/04)
    if (p.testCase === 'MISSING_NAME') await page.fill('#reg-name', '시험 입력 이름');
    if (p.testCase === 'MISSING_EXPIRY') await page.fill('#reg-date', ymd(5));
    await page.click('#reg-form button[type=submit]');
    const saved = await page.evaluate(bc => FM.store.getItems().filter(i => i.barcode === bc), p.barcode);
    if (saved.length !== 1) res.problems.push('saved count ' + saved.length);
    if (errors.length) res.problems.push('pageerror ' + errors.join('|'));
    res.ok = res.problems.length === 0;
  } catch (e) { res.problems.push(String(e).split('\n')[0]); }
  await browser.close();
  return res;
}

async function scenarios() {
  const out = [];
  // 1) 10초 미인식 → 번호 직접 입력 → 조회
  {
    const { browser, page } = await openApp(path.join(Y4M, 'blank.y4m'));
    await page.click('#reg-barcode');
    const t0 = Date.now();
    await page.waitForFunction(() => /10초/.test(document.getElementById('bc-status').textContent), null, { timeout: 15000 });
    const waited = Date.now() - t0;
    await page.screenshot({ path: path.join(SHOTS, 'timeout_manual.png') });
    await page.fill('#bc-code', '2001000000012');
    await page.click('#bc-manual button');
    await page.waitForSelector('#reg-barcode-info:not([hidden])');
    const f = await readForm(page);
    out.push({ name: '10초 미인식 → 번호 직접 입력', ok: waited >= 9500 && f.name === '한우 등심 구이용', detail: `${(waited/1000).toFixed(1)}초 후 안내, 조회 결과 ${f.name}` });
    // 2) 이어서: 같은 화면에서 식품명 누락 상품 조회 → 이전 값 재사용 안 함
    await page.click('#reg-barcode');
    await page.fill('#bc-code', '2003000000016');
    await page.click('#bc-manual button');
    await page.waitForFunction(() => document.getElementById('reg-barcode-value').value === '2003000000016');
    const g = await readForm(page);
    out.push({ name: '이전 상품 값 재사용 금지', ok: g.name === '', detail: `품목명 칸 '${g.name}'` });
    // 3) 미등록 번호 (체크디지트는 유효)
    await page.click('#reg-barcode');
    await page.fill('#bc-code', '2009000000018');
    await page.click('#bc-manual button');
    await page.waitForFunction(() => document.getElementById('reg-barcode-value').value === '2009000000018');
    const h = await readForm(page);
    await page.screenshot({ path: path.join(SHOTS, 'not_found.png') });
    out.push({ name: '미등록 번호 → 전체 직접 입력', ok: /등록되지 않은/.test(h.info) && h.name === '' && h.date === '', detail: h.info.replace(/\n/g, ' / ') });
    // 4) 잘못된 체크디지트
    await page.click('#reg-barcode');
    await page.fill('#bc-code', '2001000000013');
    await page.click('#bc-manual button');
    const st = await page.textContent('#bc-status');
    out.push({ name: '체크디지트 오류 번호 거부', ok: /올바르지/.test(st), detail: st });
    await browser.close();
  }
  // 5) 카메라 권한 거부
  {
    const { browser, page } = await openApp(null, { deny: true });
    await page.click('#reg-barcode');
    await page.waitForFunction(() => /직접 입력/.test(document.getElementById('bc-status').textContent), null, { timeout: 10000 });
    const st = await page.textContent('#bc-status');
    out.push({ name: '카메라 권한 거부 → 번호 직접 입력', ok: /권한|열지 못/.test(st), detail: st });
    await browser.close();
  }
  // 6) DB 로드 실패
  {
    const { browser, page } = await openApp(path.join(Y4M, 'blank.y4m'), { blockDb: true });
    await page.click('#reg-barcode');
    await page.fill('#bc-code', '2001000000012');
    await page.click('#bc-manual button');
    await page.waitForSelector('#reg-barcode-info:not([hidden])', { timeout: 8000 });
    const f = await readForm(page);
    out.push({ name: 'DB 로드 실패 → 전체 직접 입력', ok: /불러오지 못/.test(f.info) && f.name === '', detail: f.info.replace(/\n/g, ' / ') });
    await browser.close();
  }
  return out;
}

(async () => {
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const list = only ? DB.filter(p => only.includes(p.barcode)) : DB;
  const results = [];
  const N = 4;
  let idx = 0;
  await Promise.all(Array.from({ length: N }, async () => {
    while (idx < list.length) { const p = list[idx++]; results.push(await scanOne(p)); }
  }));
  results.sort((a, b) => a.barcode.localeCompare(b.barcode));
  const sc = process.env.SKIP_SC ? [] : await scenarios();
  fs.writeFileSync(path.join(SHOTS, 'results.json'), JSON.stringify({ results, sc }, null, 2));
  const by = {};
  for (const r of results) { by[r.testCase] = by[r.testCase] || [0, 0]; by[r.testCase][1]++; if (r.ok) by[r.testCase][0]++; }
  console.log('스캔:', JSON.stringify(by), 'engine', [...new Set(results.map(r => r.engine))]);
  const ms = results.filter(r => r.ms).map(r => r.ms).sort((a, b) => a - b);
  if (ms.length) console.log('인식~화면반영 ms: 중앙', ms[Math.floor(ms.length / 2)], 'p95', ms[Math.floor(ms.length * 0.95) - 1] || ms[ms.length - 1], '최대', ms[ms.length - 1]);
  for (const r of results) if (!r.ok) console.log('실패', r.barcode, r.problems.join('; '));
  for (const s of sc) console.log(s.ok ? 'PASS' : 'FAIL', s.name, '-', s.detail);
})();
