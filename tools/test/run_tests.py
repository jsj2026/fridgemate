"""FridgeMate 시험 실행 스크립트 (Playwright, 헤드리스 Chromium)
LITE-05C 단위시험, LITE-06 통합 Step-2·3, LITE-07 인수시험 AT-01~03 을 실행하고
결과(JSON)와 화면 증거(스크린샷)를 남긴다.
"""
import json, os, sys, time, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = sys.argv[1]           # 앱 폴더
OUT = sys.argv[2]            # 결과 폴더
os.makedirs(os.path.join(OUT, 'shots'), exist_ok=True)
PORT = 8765
URL = f'http://127.0.0.1:{PORT}/index.html'

class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(('127.0.0.1', PORT), Q)
threading.Thread(target=srv.serve_forever, daemon=True).start()

results = []
def rec(tid, group, title, req, expected, actual, ok, note=''):
    results.append(dict(id=tid, group=group, title=title, req=req, expected=expected,
                        actual=actual, result='Pass' if ok else 'Fail', note=note))
    print(('PASS' if ok else 'FAIL'), tid, title, '|', actual)

def shot(page, name):
    page.screenshot(path=os.path.join(OUT, 'shots', name + '.png'))
    return 'shots/' + name + '.png'

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR',
                        timezone_id='Asia/Seoul')
    ctx.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    ctx.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def fresh(items=None, settings=None):
        """저장소를 비우고 원하는 재료로 다시 시작"""
        page.goto(URL); page.wait_for_load_state('networkidle')
        page.evaluate('localStorage.clear()')
        page.reload(); page.wait_for_load_state('networkidle')
        if items is not None:
            page.evaluate('''(items) => {
                FM.store.resetAll();
                items.forEach(i => FM.store.addItem(Object.assign({}, i, {expiryDate: FM.util.addDays(i.d)})));
            }''', items)
        if settings:
            page.evaluate('(s) => FM.store.saveSettings(s)', settings)

    # ================= LITE-05C 단위시험 (MOD-C 이정남) =================
    fresh()
    G = 'UT-C'
    cases = [(-1, 'over', '기한 지남'), (0, 'today', '오늘까지'), (1, 'soon', '임박 D-1'), (3, 'soon', '임박 D-3'),
             (4, 'ok', 'D-4'), (6, 'ok', 'D-6'), (7, 'keep', 'D-7')]
    got = page.evaluate('''(cs) => cs.map(c => { const s = FM.util.status(FM.util.addDays(c[0]), 3); return [s.key, s.label, s.dday]; })''', cases)
    ok = all(g[0] == c[1] and g[1] == c[2] and g[2] == c[0] for g, c in zip(got, cases))
    rec('UT-C-01', G, '상태 판정 경계값 (임박 기준 3일)', 'FUN-003, FUN-004',
        'D-1→기한 지남, D0→오늘까지, D1·D3→임박, D4·D6→여유, D7→보관',
        ', '.join(f'D{c[0]}={g[1]}' for c, g in zip(cases, got)), ok)

    got = page.evaluate('''() => [5,6].map(d => FM.util.status(FM.util.addDays(d), 5).key)''')
    rec('UT-C-02', G, '임박 기준일 변경 반영 (5일)', 'FUN-033, FUN-004', 'D5→임박, D6→여유',
        f'D5={got[0]}, D6={got[1]}', got == ['soon', 'ok'])

    got = page.evaluate('''() => {
        FM.store.resetAll(); let n = 0; FM.on('items:changed', () => n++);
        const r = FM.store.addItem({name:'우유', quantity:1, unit:'개', storage:'냉장', expiryDate: FM.util.addDays(3)});
        return {ok: r.ok, n: n, count: FM.store.getItems().length, stored: !!JSON.parse(localStorage.getItem('fm.v1')).items.length};
    }''')
    rec('UT-C-03', G, '식재료 저장 + 변경 이벤트 발생', 'DAT-001, INT-005, ICD v1.0',
        'ok=true, items:changed 1회, localStorage(fm.v1)에 저장', json.dumps(got, ensure_ascii=False),
        got['ok'] and got['n'] >= 1 and got['count'] == 1 and got['stored'])

    got = page.evaluate('''() => [
        FM.store.addItem({name:'', expiryDate: FM.util.addDays(1)}).error,
        FM.store.addItem({name:'우유', quantity:0, expiryDate: FM.util.addDays(1)}).error,
        FM.store.addItem({name:'우유', expiryDate: ''}).error,
        FM.store.addItem({name:'우유', storage:'창고', expiryDate: FM.util.addDays(1)}).error]''')
    rec('UT-C-04', G, '필수값·형식 검사 (품목명·수량·날짜·보관위치)', 'FUN-016',
        '4가지 잘못된 입력 모두 저장 거부 + 안내 문구', ' / '.join(map(str, got)), all(got))

    got = page.evaluate('''() => {
        FM.store.resetAll();
        const a = FM.store.addItem({name:'두부', quantity:2, expiryDate: FM.util.addDays(2)}).item;
        FM.store.updateItem(a.itemId, {quantity: 1});
        const q = FM.store.getItem(a.itemId).quantity;
        FM.store.addHistory({itemId:a.itemId, name:'두부', action:'consume', quantity:1, unit:'개'});
        FM.store.removeItem(a.itemId);
        return {q: q, left: FM.store.getItems().length, hist: FM.store.getHistory().length};
    }''')
    rec('UT-C-05', G, '수정·삭제·이력 저장', 'FUN-025~028, DAT-005',
        '수량 1로 수정, 삭제 후 0개, 이력 1건', json.dumps(got), got == {'q': 1, 'left': 0, 'hist': 1})

    got = page.evaluate('''() => {
        FM.store.resetAll();
        FM.store.addItem({name:'계란', quantity:10, expiryDate: FM.util.addDays(9)});
        const dump = FM.store.exportAll();
        FM.store.resetAll();
        FM.store.importAll(dump, 'replace');
        return FM.store.getItems().map(i => i.name + i.quantity).join();
    }''')
    rec('UT-C-06', G, '백업 내보내기 → 복원 왕복 (공통 저장소 함수)', 'FUN-041~043, DAT-010',
        '복원 후 같은 재료(계란10)', got, got == '계란10')

    # 목록 화면
    fresh([{'name': '우유', 'storage': '냉장', 'd': 2}, {'name': '만두', 'storage': '냉동', 'd': 60},
           {'name': '양파', 'storage': '실온', 'd': 12}, {'name': '서울우유 1L', 'storage': '냉장', 'd': 5},
           {'name': '요거트', 'storage': '냉장', 'd': 0}, {'name': '두부', 'storage': '냉장', 'd': -1}])
    page.click('#list-filter button[data-f="냉동"]')
    names = page.locator('#list-body .item').all_inner_texts()
    rec('UT-C-07', G, '보관 위치별 목록 (냉동 탭)', 'FUN-001, FUN-002', '만두 1개만 표시',
        f'{len(names)}개: ' + ' | '.join(n.split(chr(10))[0] for n in names), len(names) == 1 and '만두' in names[0])
    page.click('#list-filter button[data-f="전체"]')
    order = page.evaluate('''() => [...document.querySelectorAll('#list-body .item .name > div')].map(e => e.innerText.trim())''')
    rec('UT-C-08', G, '소비기한 임박 순 정렬 (기본)', 'FUN-005', '기한 지남→오늘까지→임박→… 순서',
        ' > '.join(order), order[:3] == ['두부', '요거트', '우유'])
    page.fill('#list-search', '우유')
    found = page.evaluate('''() => [...document.querySelectorAll('#list-body .item .name > div')].map(e => e.innerText.trim())''')
    shot(page, 'ut-c-09-search')
    rec('UT-C-09', G, '품목명 부분 일치 검색', 'FUN-006', '"우유" 검색 → 우유, 서울우유 1L', ', '.join(found),
        len(found) == 2 and all('우유' in f for f in found))
    page.fill('#list-search', '')
    page.select_option('#list-sort', 'name')
    order2 = page.evaluate('''() => [...document.querySelectorAll('#list-body .item .name > div')].map(e => e.innerText.trim())''')
    rec('UT-C-10', G, '이름순 정렬', 'FUN-005', '가나다순', ', '.join(order2), order2 == sorted(order2))
    page.select_option('#list-sort', 'expiry')
    badge = page.evaluate('''() => [...document.querySelectorAll('#list-body .item')].map(e => e.className + '|' + e.innerText.replace(/\\n/g,' '))''')
    shot(page, 'ut-c-11-list')
    rec('UT-C-11', G, '상태 배지·색 표시', 'FUN-003, FUN-004', '각 행에 D-day 배지와 상태 표시',
        f'{len(badge)}행 표시', len(badge) == 6 and any('임박' in x for x in badge) and any('기한 지남' in x for x in badge))

    # 레시피
    fresh([{'name': '계란', 'd': 1, 'storage': '냉장'}, {'name': '대파', 'd': 9, 'storage': '냉장'},
           {'name': '두부', 'd': 10, 'storage': '냉장'}])
    page.click('#tabbar button[data-tab="recipe"]')
    titles = page.evaluate('''() => [...document.querySelectorAll('#recipe-area h3, #recipe-area .rc-title, #recipe-area summary')].map(e => e.innerText.trim()).filter(Boolean)''')
    first = page.locator('#recipe-area').inner_text()
    shot(page, 'ut-c-12-recipe')
    egg_first = titles and ('계란' in titles[0] or '김치볶음밥' in titles[0])
    rec('UT-C-12', G, '임박 재료(계란) 쓰는 레시피 우선', 'FUN-037, FUN-038',
        '계란이 들어가는 레시피가 맨 위', ' > '.join(titles[:4]), bool(egg_first))
    rec('UT-C-13', G, '있는 재료·부족한 재료 표시', 'FUN-039', '카드에 "있는 재료"(임박 재료 강조)와 "부족한 재료" 구분 표시',
        f'있는 재료 칸={"있는 재료" in first}, 부족한 재료 칸={"부족한 재료" in first}, 임박 강조 칩={page.locator("#recipe-area .rc-chip.urgent").count()}개',
        '있는 재료' in first and '부족한 재료' in first and page.locator('#recipe-area .rc-chip.urgent').count() > 0)
    fresh([{'name': '아이스크림', 'd': 30, 'storage': '냉동'}, {'name': '계란', 'd': -2, 'storage': '냉장'}])
    page.click('#tabbar button[data-tab="recipe"]')
    t = page.locator('#recipe-area').inner_text()
    rec('UT-C-14', G, '추천 결과 없음 안내 (기한 지난 재료 제외)', 'FUN-040', '"추천할 레시피가 없어요" 안내',
        '안내 표시' if '추천할 레시피가 없어요' in t else t[:60], '추천할 레시피가 없어요' in t)
    # 12/10: 유튜브 영상 링크
    fresh([{'name': '계란', 'd': 1, 'storage': '냉장'}, {'name': '대파', 'd': 9, 'storage': '냉장'}])
    page.click('#tabbar button[data-tab="recipe"]')
    page.locator('#recipe-area button[data-idx]').first.click(); page.wait_for_selector('.rc-video')
    a_ = page.evaluate("(() => { const a = document.querySelector('.rc-video'); const n = document.querySelector('.rc-detail h3').innerText.replace(/^\\S+\\s/, ''); return {href: a.href, target: a.target, rel: a.rel, name: n}; })()")
    from urllib.parse import urlparse, parse_qs
    q = parse_qs(urlparse(a_['href']).query).get('search_query', [''])[0]
    shot(page, 'ut-c-20-youtube')
    page.locator('#sheet-area [data-act="close"]').first.click()
    rec('UT-C-20', 'UT-C', '레시피 상세 → 유튜브 요리 영상 검색 링크', 'FUN-059', '요리 이름으로 유튜브 검색, 새 탭(noopener)으로 열림',
        f'검색어="{q}", 새 탭={a_["target"]}, rel={a_["rel"]}',
        urlparse(a_['href']).netloc == 'www.youtube.com' and q == a_['name'] + ' 레시피' and a_['target'] == '_blank' and 'noopener' in a_['rel'])
    # 12/10: 완성 사진 칸 (사진이 있으면 표시, 못 불러오면 숨김)
    page.evaluate("() => { const r = window.FM_RECIPES; r.forEach(x => delete x.image); r.find(x => x.name === '계란말이').image = 'icons/icon-512.png'; r.find(x => x.name === '대파 계란국' || x.name === '계란국')  ; r.find(x => x.ingredients.some(i => i.name === '대파') && x.name !== '계란말이').image = 'images/recipes/없는파일.jpg'; FM.emit('items:changed'); }")
    page.click('#tabbar button[data-tab="list"]'); page.click('#tabbar button[data-tab="recipe"]'); page.wait_for_timeout(600)
    imgs = page.evaluate("[...document.querySelectorAll('#recipe-area .rc-photo')].map(i => ({alt: i.alt, shown: i.style.display !== 'none' && i.naturalWidth > 0}))")
    shot(page, 'ut-c-21-photo')
    ok = any(x['shown'] and '계란말이' in x['alt'] for x in imgs) and any((not x['shown']) and '계란말이' not in x['alt'] for x in imgs)
    rec('UT-C-21', 'UT-C', '레시피 완성 사진 칸', 'FUN-059', '사진 있는 레시피는 표시, 사진 파일이 없으면 칸을 숨기고 이모지만',
        ', '.join(f"{x['alt']}={'표시' if x['shown'] else '숨김'}" for x in imgs), ok)
    page.reload(); page.wait_for_load_state('networkidle')

    # 12/6 추가: 레시피 재료 다른 이름 맞추기, 보기 필터, 데이터 기준
    fresh([{'name': '한우 등심 구이용', 'storage': '냉장', 'd': 1}, {'name': '소 양지 국거리', 'storage': '냉장', 'd': 5},
           {'name': '무염 버터', 'storage': '냉장', 'd': 30}])
    page.click('#tabbar button[data-tab="recipe"]')
    titles = page.evaluate('''() => [...document.querySelectorAll('#recipe-area .rc-card h3')].map(e => e.innerText.trim())''')
    ok = bool(titles) and '등심구이' in titles[0] and any('뭇국' in t for t in titles)
    rec('UT-C-16', 'UT-C', '바코드 상품 이름과 레시피 재료 맞추기 (다른 이름)', 'FUN-037, FUN-038, DAT-013',
        '"한우 등심 구이용"(임박)→소고기 등심구이 맨 위, "소 양지 국거리"→소고기뭇국 추천', ' > '.join(titles[:3]), ok)
    rows = page.evaluate('''() => { const x = FM._modules.recipe; return null; }''')
    muk = page.locator('#recipe-area .rc-card', has_text='소고기뭇국').inner_text()
    missing_part = muk.split('부족한 재료')[1] if '부족한 재료' in muk else ''
    rec('UT-C-17', 'UT-C', '한 글자 재료는 낱말로만 비교 ("무" ≠ "무염 버터")', 'FUN-039',
        '소고기뭇국의 "무"는 부족한 재료로 표시', '부족한 재료: ' + missing_part.replace(chr(10), ' ').strip()[:40], '무' in missing_part)
    fresh([{'name': '오이', 'storage': '냉장', 'd': 3}, {'name': '양파', 'storage': '실온', 'd': 20}, {'name': '계란', 'storage': '냉장', 'd': 9}])
    page.click('#tabbar button[data-tab="recipe"]')
    page.click('#recipe-area button[data-view="ready"]')
    ready = page.evaluate('''() => [...document.querySelectorAll('#recipe-area .rc-card h3')].map(e => e.innerText.trim())''')
    miss = page.locator('#recipe-area .rc-card', has_text='부족한 재료').count()
    shot(page, 'ut-c-18-ready-filter')
    rec('UT-C-18', 'UT-C', '"바로 가능"(부족 재료 없음) 보기 필터', 'FUN-038, FUN-039',
        '부족한 재료가 없는 요리만 표시 (오이·양파 → 오이무침)', ', '.join(ready) + f' / 부족 재료 있는 카드 {miss}개',
        any('오이무침' in t for t in ready) and miss == 0)
    data = page.evaluate('''() => {
        const foods = window.FM_FOODS, recs = window.FM_RECIPES;
        const fn = new Set(foods.map(f => f.name));
        const bad = [];
        recs.forEach(r => r.ingredients.forEach(i => { if (!fn.has(i.name)) bad.push(r.name + ':' + i.name); }));
        return {foods: foods.length, foodsUnique: fn.size, recipes: recs.length, recipesUnique: new Set(recs.map(r => r.name)).size, bad: bad};
    }''')
    rec('UT-C-19', 'UT-C', '내장 데이터 기준 (품목 사전·레시피)', 'DAT-009',
        '품목 200개 이상·이름 중복 없음, 레시피 재료 이름이 모두 품목 사전에 있음',
        f"품목 {data['foods']}개(중복 {data['foods'] - data['foodsUnique']}), 레시피 {data['recipes']}개, 사전에 없는 재료 {len(data['bad'])}개 {data['bad'][:5]}",
        data['foods'] >= 200 and data['foods'] == data['foodsUnique'] and data['recipes'] == data['recipesUnique'] and not data['bad'])

    # 12/10: 앱 버전 표시
    page.click('#tabbar button[data-tab="list"]')
    ver = page.inner_text('#list-area .app-ver') if page.locator('#list-area .app-ver').count() else ''
    js_ver = page.evaluate('FM.VERSION && FM.VERSION.number')
    sw_ok = page.evaluate("fetch('sw.js').then(r => r.text()).then(t => t.indexOf('fridgemate-v' + FM.VERSION.number) >= 0)")
    rec('UT-C-22', 'UT-C', '목록 탭 맨 아래 앱 버전 표시', 'FUN-060', '목록 맨 아래에 "v버전 (날짜)", sw.js 저장소 이름과 같은 버전',
        f'표시="{ver}", sw.js 일치={sw_ok}', bool(ver) and ('v' + str(js_ver)) in ver and sw_ok)

    # 12/10: 시연용 데이터 불러오기 (팀원 모두 같은 화면)
    fresh([{'name': '아무거나', 'storage': '냉장', 'd': 3}])
    page.evaluate("FM.store.addHistory({itemId:'x', name:'아무거나', action:'consume', quantity:1})")
    soon_before = page.evaluate('FM.store.getSettings().soonDays')
    page.click('#tabbar button[data-tab="settings"]'); page.click('#demo-load'); page.wait_for_selector('#sheet-area [data-act="ok"]')
    shot(page, 'ut-c-23-demo-confirm')
    page.locator('#sheet-area [data-act="ok"]').click(); page.wait_for_timeout(300)
    got = page.evaluate("FM.store.getItems().map(i => i.name + ':' + FM.util.status(i.expiryDate, FM.store.getSettings().soonDays).key).sort().join(',')")
    hist = page.evaluate('FM.store.getHistory().length'); tab = page.evaluate('FM.currentTab()')
    exp = page.evaluate("FM.demo.SAMPLE.map(s => s.name + ':' + FM.util.status(FM.util.addDays(s.d), FM.store.getSettings().soonDays).key).sort().join(',')")
    rec('UT-C-23', 'UT-C', '시연용 데이터 불러오기 (확인 후 교체)', 'FUN-061', '확인 창 → 기존 재료·이력 지우고 시연 재료 7개, 설정 유지, 목록 탭으로 이동',
        f'재료={got}, 이력 {hist}건, 탭={tab}, 임박 기준일 유지={page.evaluate("FM.store.getSettings().soonDays") == soon_before}',
        got == exp and hist == 0 and tab == 'list' and '두부:today' in got)

    # 성능: 300건
    page.goto(URL); page.wait_for_load_state('networkidle')
    page.evaluate('''() => { FM.store.resetAll(); const names=['우유','계란','두부','대파','양파','당근','감자','만두'];
        for (let i=0;i<300;i++) FM.store.addItem({name: names[i%8]+i, storage: FM.store.STORAGES[i%3], expiryDate: FM.util.addDays((i%40)-5)}); }''')
    t0 = time.time(); page.reload(); page.wait_for_selector('#list-body .item'); ms = (time.time() - t0) * 1000
    n = page.locator('#list-body .item').count()
    rec('UT-C-15', G, '300건 목록 표시 시간', 'SYS-009, NFR-PERF-003', '2초(2000ms) 이내',
        f'{ms:.0f}ms, {n}건 표시 (헤드리스 PC)', ms < 2000 and n == 300)

    # ================= LITE-06 통합 Step-2 (MOD-A + MOD-C) =================
    G = 'IT-AC'
    fresh([])
    page.evaluate('FM.store.resetAll()')
    page.click('#tabbar button[data-tab="register"]')
    page.click('#reg-barcode')
    page.wait_for_selector('#bc-code')
    page.wait_for_function('''() => /직접 입력/.test(document.getElementById('bc-status').textContent)''', timeout=15000)
    st = page.inner_text('#bc-status')
    shot(page, 'it-ac-01-fallback')
    rec('IT-AC-001', G, '카메라 없음 → 번호 직접 입력으로 전환', 'FUN-009, SYS-012', '직접 입력 안내 표시',
        st, '직접 입력' in st, '헤드리스 환경에는 카메라가 없어 예외 경로를 시험')
    page.fill('#bc-code', '2001000000013')
    page.click('#bc-manual button[type=submit]')
    st = page.inner_text('#bc-status')
    rec('IT-AC-002', G, '잘못된 바코드 번호(검증 숫자 오류) 거부', 'INT-002', '"올바르지 않아요" 안내, 창 유지',
        st, '올바르지 않' in st)
    page.fill('#bc-code', '2001000000012')
    page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    vals = page.evaluate('''() => ({name: document.getElementById('reg-name').value, date: document.getElementById('reg-date').value,
        unit: document.getElementById('reg-unit').value, storage: document.getElementById('reg-storage').value,
        code: document.getElementById('reg-barcode-value').value, cat: document.getElementById('reg-category').value})''')
    exp_date = page.evaluate('FM.util.addDays(5)')
    shot(page, 'it-ac-03-filled')
    rec('IT-AC-003', G, '정상 바코드 조회 → 등록 폼 자동 채움', 'FUN-008, SYS-002', '품목명·분류·보관·소비기한(오늘+5일)·단위 채움',
        json.dumps(vals, ensure_ascii=False), vals['name'] == '한우 등심 구이용' and vals['date'] == exp_date and vals['code'] == '2001000000012')
    page.click('#reg-form button[type=submit]')
    page.wait_for_timeout(300)
    items = page.evaluate('FM.store.getItems()')
    tab = page.evaluate('FM.currentTab()')
    row = page.locator('#list-body .item').first.inner_text().replace('\n', ' ')
    shot(page, 'it-ac-04-saved-list')
    rec('IT-AC-004', G, '저장 → 공통 저장소 → 목록 표시', 'FUN-013, FUN-001, ICD v1.0', '바코드 포함 저장, 목록 탭으로 이동, 첫 행 표시',
        f'tab={tab}, 저장 {len(items)}건(barcode={items[0]["barcode"] if items else ""}), 목록: {row}',
        tab == 'list' and len(items) == 1 and items[0]['barcode'] == '2001000000012' and '한우' in row)
    # 소비기한 누락 상품
    page.click('#tabbar button[data-tab="register"]'); page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '2002000000019'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    info = page.inner_text('#reg-barcode-info'); d = page.input_value('#reg-date')
    miss = page.evaluate('''() => document.getElementById('reg-date').dataset.missing''')
    page.click('#reg-form button[type=submit]')
    err = page.inner_text('#reg-error')
    shot(page, 'it-ac-05-missing-expiry')
    rec('IT-AC-005', G, '소비기한 누락 상품 → 빈칸 강조, 저장 거부', 'FUN-010, FUN-015, FUN-016', '날짜 빈칸+빨간 표시, 저장 시 안내',
        f'날짜="{d}", 강조={miss}, 저장 안내="{err}"', d == '' and miss == '1' and '날짜' in err)
    page.fill('#reg-date', page.evaluate('FM.util.addDays(30)')); page.click('#reg-form button[type=submit]')
    page.wait_for_timeout(200)
    rec('IT-AC-006', G, '빈칸 직접 입력 후 저장 완료', 'FUN-010, SYS-012', '저장 2건째', f'{len(page.evaluate("FM.store.getItems()"))}건',
        len(page.evaluate('FM.store.getItems()')) == 2)
    # DB에 없는 번호
    page.click('#tabbar button[data-tab="register"]'); page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '8801234567893'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    info = page.inner_text('#reg-barcode-info')
    rec('IT-AC-007', G, 'DB에 없는 바코드 → 직접 입력 안내', 'FUN-010, SYS-012', '"등록되지 않은 바코드" 안내, 폼 비움',
        info.replace('\n', ' '), '등록되지 않은' in info and page.input_value('#reg-name') == '')
    # 이름 누락
    page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '2003000000016'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    info = page.inner_text('#reg-barcode-info')
    rec('IT-AC-008', G, '식품명 누락 상품 → 품목명 칸 강조', 'FUN-010', '품목명 빨간 칸 안내, 이전 값 재사용 안 함',
        info.replace('\n', ' '), '품목명' in info and page.input_value('#reg-name') == '')
    # 소비기한 직접 입력 버튼 (12/10: OCR R2 이월로 버튼 역할 변경)
    btn = page.inner_text('#reg-ocr')
    page.click('#reg-ocr'); page.wait_for_timeout(200)
    focused = page.evaluate("document.activeElement && document.activeElement.id")
    rec('IT-AC-009', G, '"소비기한 직접 입력" 버튼 → 날짜 칸으로 이동', 'FUN-013, FUN-017(R2 이월, CR-04)', '버튼 이름 "소비기한 직접 입력", 누르면 소비기한 칸 선택',
        f'버튼="{btn.strip()}", 선택된 칸={focused}', '직접 입력' in btn and focused == 'reg-date', '촬영 인식(OCR)은 R2')
    # 바코드 상품 단위(봉 등)가 단위 목록에 그대로 표시
    page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '2001000000012'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    u = page.input_value('#reg-unit'); exp_u = page.evaluate("fetch('data/demo-products.json').then(r=>r.json()).then(d=>d.products.find(p=>p.barcode==='2001000000012').unit)")
    rec('IT-AC-010', G, '바코드 상품 단위를 단위 목록에 그대로 표시', 'FUN-008, DAT-013', '가상 DB의 단위와 같은 값 선택',
        f'DB 단위={exp_u}, 화면 단위={u}', u == exp_u)

    # ================= LITE-06 통합 Step-3 (MOD-A + B + C) =================
    G = 'IT-ABC'
    fresh([])
    page.evaluate('FM.store.resetAll()')
    page.evaluate('''() => FM.store.addItem({name:'우유', quantity:2, unit:'개', storage:'냉장', expiryDate: FM.util.addDays(2)})''')
    page.click('#tabbar button[data-tab="register"]'); page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '2001000000012'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    page.fill('#reg-date', page.evaluate('FM.util.addDays(1)'))
    page.click('#reg-form button[type=submit]'); page.wait_for_timeout(300)
    summ = page.inner_text('#alert-area').replace('\n', ' ')
    shot(page, 'it-abc-01-alert')
    rec('IT-ABC-001', G, '바코드 등록(A) → 상태 판정(C) → 임박 요약(B) 갱신', 'FUN-031~034, SYS-003, SYS-011',
        '임박 2개(우유, 한우) 요약에 표시', summ[:120], '2' in summ and '임박' in summ)
    page.locator('#alert-area [data-filter="soon"]').first.click(); page.wait_for_timeout(200)
    n_soon = page.locator('#list-body .item').count()
    rec('IT-ABC-002', G, '요약의 임박 필터(B) → 목록(C) 거르기', 'Issue #30, FUN-034', '임박 2개만 목록 표시', f'{n_soon}개', n_soon == 2)
    page.locator('#alert-area [data-filter]').last.click()
    page.wait_for_timeout(200)
    # 우유 처리: 1개 소비
    page.evaluate('''() => { const it = FM.store.getItems().find(i => i.name === '우유'); FM.emit('item:select', it.itemId); }''')
    page.wait_for_selector('[data-proc]')
    page.locator('[data-act="pick"][data-action="consume"]').click()
    page.fill('[data-amount]', '1')
    shot(page, 'it-abc-03-consume')
    page.locator('[data-act="doProcess"]').click(); page.wait_for_timeout(300)
    st = page.evaluate('''() => { const it = FM.store.getItems().find(i => i.name === '우유'); return {q: it && it.quantity, h: FM.store.getHistory().length}; }''')
    rec('IT-ABC-003', G, '목록 선택(C) → 일부 소비(B) → 수량 갱신·이력 저장(C)', 'FUN-025, FUN-028, FUN-029, US-05',
        '우유 2→1개, 이력 1건', json.dumps(st), st == {'q': 1, 'h': 1})
    page.evaluate('''() => { const it = FM.store.getItems().find(i => i.name === '우유'); FM.emit('item:select', it.itemId); }''')
    page.wait_for_selector('[data-proc]')
    page.locator('[data-act="pick"][data-action="consume"]').click()
    page.locator('[data-act="quick"][data-ratio="1"]').click()
    page.locator('[data-act="doProcess"]').click(); page.wait_for_timeout(300)
    left = page.evaluate('''() => FM.store.getItems().map(i => i.name)''')
    rec('IT-ABC-004', G, '전부 소비 → 목록에서 사라짐', 'FUN-025, FUN-028', '우유 없음, 한우만 남음', ', '.join(left), left == ['한우 등심 구이용'])
    # 여러 개 한 번에
    page.evaluate('''() => { FM.store.addItem({name:'두부', storage:'냉장', expiryDate: FM.util.addDays(-1)}); FM.store.addItem({name:'요거트', storage:'냉장', expiryDate: FM.util.addDays(-3)}); }''')
    page.click('#tabbar button[data-tab="list"]')
    page.click('#list-select')
    page.locator('#list-body .item', has_text='두부').click()
    page.locator('#list-body .item', has_text='요거트').click()
    page.click('#list-batch'); page.wait_for_selector('[data-proc]')
    page.locator('[data-act="pick"][data-action="discard"]').click()
    page.locator('[data-act="doBatch"]').click(); page.wait_for_timeout(300)
    left = page.evaluate('''() => FM.store.getItems().map(i => i.name)''')
    rec('IT-ABC-005', G, '목록 여러 개 선택(C) → 일괄 폐기(B)', 'FUN-030, Issue #30', '두부·요거트 폐기, 한우만 남음', ', '.join(left), left == ['한우 등심 구이용'])
    hist = page.evaluate('''() => FM.store.getHistory().map(h => h.name + ':' + h.type)''')
    rec('IT-ABC-008', G, '처리 이력 종류 기록 (소비/폐기 구분)', 'FUN-028, DAT-005, ICD 이력 형식', '우유=소비, 두부·요거트=폐기',
        ', '.join(hist), '두부:폐기' in hist and '요거트:폐기' in hist and '우유:소비' in hist, '12/6 추가: 처음 시험은 이력 개수만 확인해 결함을 놓침')
    # 12/10: 무게 단위(g) 등록 → 일부 소비
    page.click('#tabbar button[data-tab="register"]')
    page.fill('#reg-name', '돼지고기'); page.select_option('#reg-unit', 'g')
    lab = page.inner_text('#reg-qty-label'); cleared = page.input_value('#reg-qty')
    page.fill('#reg-qty', '500'); page.fill('#reg-date', page.evaluate('FM.util.addDays(2)'))
    page.click('#reg-form button[type=submit]'); page.wait_for_timeout(300)
    row = page.locator('#list-body .item', has_text='돼지고기').inner_text().replace(chr(10), ' ')
    page.locator('#list-body .item', has_text='돼지고기').click(); page.wait_for_selector('[data-proc]')
    page.locator('[data-act="pick"][data-action="consume"]').click(); page.fill('[data-amount]', '150')
    shot(page, 'it-abc-09-grams')
    page.locator('[data-act="doProcess"]').click(); page.wait_for_timeout(300)
    if page.locator('#sheet-area [data-act="close"]').count(): page.locator('#sheet-area [data-act="close"]').first.click(); page.wait_for_timeout(200)
    it = page.evaluate("FM.store.getItems().find(i => i.name === '돼지고기')")
    rec('IT-ABC-009', G, '무게 단위(g)로 등록 → 일부 소비 (150g 사용)', 'FUN-013, FUN-029, DAT-001', '"양 (무게, g)" 표시, 기본값 1 지움, 500g → 350g',
        f'이름표="{lab}", 기본값="{cleared}", 목록: {row[:40]} → 소비 후 {it and it["quantity"]}{it and it["unit"]}',
        lab.startswith('양') and cleared == '' and it and float(it['quantity']) == 350 and it['unit'] == 'g')

    # 임박 기준 설정 변경
    page.click('#tabbar button[data-tab="settings"]')
    page.select_option('#soon-days', '1'); page.wait_for_timeout(200)
    page.click('#tabbar button[data-tab="list"]')
    lab = page.locator('#list-body .item').first.inner_text().replace('\n', ' ')
    rec('IT-ABC-006', G, '설정(B) 임박 기준 변경 → 상태 판정(C) 즉시 반영', 'FUN-033, settings:changed', '기준 1일 → 한우(D-1) 계속 임박',
        lab, '임박' in lab)
    page.click('#tabbar button[data-tab="settings"]')
    page.select_option('#soon-days', '3')
    # 백업 파일 내보내기
    page.click('#tabbar button[data-tab="settings"]')
    btns = page.locator('#backup-area button').all_inner_texts()
    try:
        with page.expect_download(timeout=5000) as dl:
            page.locator('#backup-area button').first.click()
        path = dl.value.path(); data = json.load(open(path, encoding='utf-8'))
        ok = any(i['name'] == '한우 등심 구이용' for i in data.get('items', []))
        rec('IT-ABC-007', G, '백업 파일 내보내기(B) ← 공통 저장소(C)', 'FUN-041, DAT-010', 'JSON 파일에 현재 재료 포함',
            f'파일명 {dl.value.suggested_filename}, items {len(data.get("items", []))}건', ok)
    except Exception as e:
        rec('IT-ABC-007', G, '백업 파일 내보내기(B) ← 공통 저장소(C)', 'FUN-041, DAT-010', 'JSON 파일에 현재 재료 포함',
            f'다운로드 확인 불가: {e}; 버튼={btns}', False)
    shot(page, 'it-abc-07-settings')

    # ================= 배포: 오프라인 실행 (Service Worker) =================
    G = 'IT-DEP'
    ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR', timezone_id='Asia/Seoul')
    ctx2.route('**/fonts.googleapis.com/**', lambda r: r.abort()); ctx2.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    pg = ctx2.new_page()
    pg.goto(URL); pg.wait_for_load_state('networkidle')
    try:
        pg.wait_for_function('() => navigator.serviceWorker && navigator.serviceWorker.controller !== null || navigator.serviceWorker.ready', timeout=10000)
        pg.evaluate('() => navigator.serviceWorker.ready')
        pg.reload(); pg.wait_for_load_state('networkidle')
        ctrl = pg.evaluate('() => !!navigator.serviceWorker.controller')
        cached = pg.evaluate("() => caches.keys().then(k => Promise.all(k.map(n => caches.open(n).then(c => c.keys())))).then(a => a.flat().length)")
        rec('IT-DEP-001', G, '앱 파일 미리 저장 (Service Worker 설치)', 'SYS-007, FUN-044, SYS-013', 'Service Worker가 화면을 관리, 앱 파일 저장',
            f'관리 중={ctrl}, 저장된 파일 {cached}개', ctrl and cached >= 20)
        pg.evaluate("() => { FM.store.resetAll(); FM.store.addItem({name:'우유', expiryDate: FM.util.addDays(2)}); FM.store.addItem({name:'계란', expiryDate: FM.util.addDays(9)}); }")
        ctx2.set_offline(True)
        pg.reload(); pg.wait_for_selector('#list-body', timeout=10000)
        badge = pg.is_visible('#offline-badge')
        n_items = pg.locator('#list-body .item').count()
        pg.click('#tabbar button[data-tab="register"]')
        pg.fill('#reg-name', '두부'); pg.fill('#reg-date', pg.evaluate('FM.util.addDays(3)'))
        pg.click('#reg-form button[type=submit]'); pg.wait_for_timeout(300)
        after = pg.locator('#list-body .item').count()
        shot(pg, 'it-dep-02-offline')
        rec('IT-DEP-002', G, '인터넷 없이 앱 열기 → 목록 보기 → 직접 입력 등록', 'SYS-007, FUN-044',
            '오프라인 표시, 목록 표시, 등록 후 1건 늘어남', f'오프라인 표시={badge}, 목록 {n_items}건 → 등록 후 {after}건', badge and n_items > 0 and after == n_items + 1)
        # IT-DEP-003 앱이 불러오는 파일이 모두 미리 저장 목록(APP_FILES)에 있는지 (ADR-004 보완책)
        import re as _re
        html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
        swt = open(os.path.join(ROOT, 'sw.js'), encoding='utf-8').read()
        bct = open(os.path.join(ROOT, 'js', 'barcode.js'), encoding='utf-8').read()
        app_files = set(_re.findall(r"'([^']+)'", swt.split('const APP_FILES = [')[1].split('];')[0]))
        need = [u for u in _re.findall(r'(?:src|href)="([^"]+)"', html) if not u.startswith(('http', '#', 'data:'))]
        need += _re.findall(r"const (?:ZXING_URL|DB_URL) = '([^']+)'", bct)
        missing = sorted(set(need) - app_files)
        zx_off = pg.evaluate("() => fetch('js/vendor/zxing/zxing-library-0.23.0.min.js').then(r => r.ok, () => false)")
        rec('IT-DEP-003', G, '앱이 불러오는 파일이 모두 미리 저장 목록에 있음 + 오프라인 첫 사용 시 ZXing 사용 가능', 'SYS-007, FUN-044, ADR-001·004',
            '누락 0건, 오프라인에서 ZXing 파일 열림', f'점검 파일 {len(set(need))}개, 누락 {missing or 0}, 오프라인 ZXing={zx_off}',
            not missing and zx_off)
        ctx2.set_offline(False)
    except Exception as e:
        rec('IT-DEP-001', G, '앱 파일 미리 저장 (Service Worker 설치)', 'SYS-007, FUN-044', '설치 성공', f'오류: {e}', False)
    ctx2.close()

    # ================= LITE-07 인수시험 (운용 시나리오 OS-01~03) =================
    G = 'AT'
    # AT-01 장보기 후 등록 (US-01)
    fresh([]); page.evaluate('FM.store.resetAll()'); page.reload(); page.wait_for_load_state('networkidle')
    steps = []
    t0 = time.time()
    page.click('#tabbar button[data-tab="register"]'); page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '2001000000012'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    shot(page, 'at-01-a-barcode-filled')
    page.click('#reg-form button[type=submit]'); page.wait_for_timeout(200)
    t_bar = time.time() - t0
    page.click('#tabbar button[data-tab="register"]')
    page.fill('#reg-name', '대파'); page.dispatch_event('#reg-name', 'change')
    page.click('#reg-form button[type=submit]'); page.wait_for_timeout(200)
    shot(page, 'at-01-b-list')
    items = page.evaluate('FM.store.getItems().map(i => i.name + "/" + i.storage + "/" + i.expiryDate)')
    rec('AT-01', G, '장보기 후 등록 (OS-01, US-01)', 'SYS-002, SYS-008, SYS-012',
        '바코드 상품은 자동 입력 후 저장, 신선식품(대파)은 직접 입력, 목록에 2건 표시',
        f'{len(items)}건: ' + ', '.join(items) + f' / 바코드 등록 조작 {t_bar:.1f}초(자동 조작 기준)',
        len(items) == 2, '카메라 인식 대신 번호 입력 경로. 실제 카메라 인식은 휴대폰 시험지(PR #44)로 별도 확인 필요')
    # AT-02 매일 임박 확인과 처리 (US-02, US-05)
    fresh([{'name': '우유', 'storage': '냉장', 'd': 2, 'quantity': 2}, {'name': '계란', 'storage': '냉장', 'd': 9, 'quantity': 10},
           {'name': '요거트', 'storage': '냉장', 'd': 0}])
    page.reload(); page.wait_for_load_state('networkidle')
    summ = page.inner_text('#alert-area').replace('\n', ' ')
    milk = page.locator('#list-body .item', has_text='우유').inner_text().replace('\n', ' ')
    shot(page, 'at-02-a-open')
    page.locator('#list-body .item', has_text='우유').click(); page.wait_for_selector('[data-proc]')
    page.locator('[data-act="pick"][data-action="consume"]').click(); page.fill('[data-amount]', '1')
    page.locator('[data-act="doProcess"]').click(); page.wait_for_timeout(300)
    q = page.evaluate('''FM.store.getItems().find(i => i.name === '우유').quantity''')
    shot(page, 'at-02-b-after')
    rec('AT-02', G, '앱을 열어 임박 확인 → 쓴 만큼 소비 (OS-02, US-02·US-05)', 'SYS-003, SYS-004, SYS-011',
        '요약에 임박·오늘까지 표시, 우유 "임박 D-2", 1개 소비 후 1개 남음',
        f'요약: {summ[:70]} / 우유 행: {milk} / 소비 후 {q}개', ('임박 D-2' in milk) and q == 1 and ('오늘' in summ))
    # AT-03 남은 재료로 메뉴 결정 (US-04)
    fresh([{'name': '계란', 'storage': '냉장', 'd': 1}, {'name': '대파', 'storage': '냉장', 'd': 8}])
    page.click('#tabbar button[data-tab="recipe"]')
    titles = page.evaluate('''() => [...document.querySelectorAll('#recipe-area h3, #recipe-area .rc-title, #recipe-area summary')].map(e => e.innerText.trim()).filter(Boolean)''')
    shot(page, 'at-03-recipe')
    rec('AT-03', G, '남은 재료로 메뉴 결정 (OS-03, US-04)', 'SYS-005',
        '임박 계란이 들어가는 레시피가 위에, 있는/부족 재료 구분', ' > '.join(titles[:3]),
        bool(titles) and ('계란' in titles[0] or '김치볶음밥' in titles[0]))

    rec('ENV', 'ENV', '시험 중 자바스크립트 오류', '-', '0건', f'{len(errors)}건 ' + '; '.join(errors[:3]), len(errors) == 0)
    b.close()

srv.shutdown()
json.dump(results, open(os.path.join(OUT, 'results.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('TOTAL', len(results), 'PASS', sum(r['result'] == 'Pass' for r in results))
