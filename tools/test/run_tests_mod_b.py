"""FridgeMate MOD-B 단위시험 실행 스크립트 (Playwright, 헤드리스 Chromium)
LITE-05B: 처리(process.js)·알림(alert.js)·설정(settings.js)·백업(backup.js)을
다른 모듈 화면을 거치지 않고 MOD-B 함수와 MOD-B 화면으로 직접 시험한다.

실행: python tools/test/run_tests_mod_b.py <앱 폴더> <결과 폴더>
결과: <결과 폴더>/results-mod-b.json, <결과 폴더>/shots/ut-b-*.png
"""
import json, os, sys, threading, http.server, socketserver, tempfile
from playwright.sync_api import sync_playwright

ROOT = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(os.path.join(OUT, 'shots'), exist_ok=True)
PORT = 8766
URL = f'http://127.0.0.1:{PORT}/index.html'


class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass


socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(('127.0.0.1', PORT), Q)
threading.Thread(target=srv.serve_forever, daemon=True).start()

results = []


def rec(tid, title, req, expected, actual, ok, note=''):
    results.append(dict(id=tid, group='UT-B', title=title, req=req, expected=expected,
                        actual=actual, result='Pass' if ok else 'Fail', note=note))
    print(('PASS' if ok else 'FAIL'), tid, title, '|', actual)


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, 'shots', name + '.png'))


# 헤드리스 브라우저에는 실제 알림이 없으므로 Notification을 가짜로 바꿔
# "몇 번 알림을 띄웠는지"와 "권한 요청에 어떻게 답할지"를 시험에서 정할 수 있게 한다.
FAKE_NOTIFICATION = r'''
(() => {
  const read = (k, d) => { try { return sessionStorage.getItem(k) || d; } catch (e) { return d; } };
  window.__notes = [];
  function FakeNotification(title, opt) { window.__notes.push({ title: title, body: (opt || {}).body || '' }); }
  Object.defineProperty(FakeNotification, 'permission', { get: () => read('__perm', 'default') });
  FakeNotification.requestPermission = function (cb) {
    const ans = read('__permAnswer', 'granted');
    try { sessionStorage.setItem('__perm', ans); } catch (e) {}
    if (cb) cb(ans);
    return Promise.resolve(ans);
  };
  window.Notification = FakeNotification;
})();
'''

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR',
                        timezone_id='Asia/Seoul', accept_downloads=True)
    ctx.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    ctx.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    ctx.add_init_script(FAKE_NOTIFICATION)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    dialogs = []
    confirm_answer = {'ok': True}   # 확인 창(window.confirm)에 '확인'을 누를지 '취소'를 누를지

    def on_dialog(d):
        dialogs.append(d.message)
        d.accept() if confirm_answer['ok'] else d.dismiss()
    page.on('dialog', on_dialog)

    def fresh(items=None, perm='default', answer='granted', settings=None):
        """저장소를 비우고 원하는 재료·알림 권한으로 다시 시작 (날짜는 오늘 기준 상대값 d)"""
        page.goto(URL); page.wait_for_load_state('networkidle')
        page.evaluate('''([p, a]) => { localStorage.clear(); sessionStorage.setItem('__perm', p);
                                       sessionStorage.setItem('__permAnswer', a); }''', [perm, answer])
        page.reload(); page.wait_for_load_state('networkidle')
        page.evaluate('FM.store.resetAll()')
        if settings:
            page.evaluate('(s) => FM.store.saveSettings(s)', settings)
        for i in (items or []):
            page.evaluate('''(i) => FM.store.addItem(Object.assign({unit:'개', storage:'냉장', quantity:1}, i,
                                     {expiryDate: FM.util.addDays(i.d)}))''', i)
        page.evaluate('() => { window.__notes = []; }')

    def item_id(name):
        return page.evaluate('(n) => FM.store.getItems().find(i => i.name === n).itemId', name)

    def open_item(name):
        page.evaluate('(id) => FM.process.open(id)', item_id(name))
        page.wait_for_selector('[data-proc]')

    def tab(name):
        page.click(f'#tabbar button[data-tab="{name}"]'); page.wait_for_timeout(150)

    # ===================== 처리 (process.js) =====================
    # UT-B-01 전량 소비
    fresh([{'name': '우유', 'd': 2, 'quantity': 2}])
    open_item('우유')
    page.click('[data-act="pick"][data-action="consume"]')
    page.click('[data-act="doProcess"]'); page.wait_for_timeout(200)  # 기본값 = 전체 수량
    got = page.evaluate('''() => ({ left: FM.store.getItems().length, h: FM.store.getHistory().map(r =>
        ({type: r.type, q: r.quantity, before: r.before, after: r.after, at: !!r.processedAt})) })''')
    h = got['h'][0] if got['h'] else {}
    rec('UT-B-01', '전량 소비 → 목록에서 제외, 이력 저장', 'FUN-027, FUN-028, DAT-005',
        '목록 0개, 이력 1건(소비 2개, 2→0, 처리 일시 있음)',
        f"목록 {got['left']}개, 이력 {len(got['h'])}건 {json.dumps(h, ensure_ascii=False)}",
        got['left'] == 0 and len(got['h']) == 1 and h.get('type') == '소비' and h.get('q') == 2
        and h.get('before') == 2 and h.get('after') == 0 and h.get('at'))

    # UT-B-02 폐기는 '폐기'로 저장 (12/6 수정된 결함 재발 확인)
    fresh([{'name': '요거트', 'd': -1}])
    open_item('요거트')
    page.click('[data-act="pick"][data-action="discard"]')
    page.click('[data-act="doProcess"]'); page.wait_for_timeout(200)
    got = page.evaluate('() => FM.store.getHistory().map(r => r.name + ":" + r.type)')
    rec('UT-B-02', '폐기 처리 → 이력 종류가 "폐기"', 'FUN-027, FUN-028',
        '이력 "요거트:폐기" 1건 (소비로 저장되면 안 됨)', ', '.join(got), got == ['요거트:폐기'],
        '폐기가 소비로 저장되던 결함(IT-ABC-008) 재발 확인')

    # UT-B-03 일부 수량 소비 + 소수 반올림
    fresh([{'name': '계란', 'd': 5, 'quantity': 10}, {'name': '두유', 'd': 5, 'quantity': 0.3, 'unit': 'L'}])
    got = page.evaluate('''() => {
        const e = FM.store.getItems().find(i => i.name === '계란');
        const r1 = FM.process.processItem(e, 'consume', 3);
        const s = FM.store.getItems().find(i => i.name === '두유');
        const r2 = FM.process.processItem(s, 'consume', 0.1);
        const items = FM.store.getItems();
        return { egg: items.find(i => i.name === '계란').quantity, soy: items.find(i => i.name === '두유').quantity,
                 r1: r1, r2: r2.left, h: FM.store.getHistory()[0] };
    }''')
    rec('UT-B-03', '일부 수량 처리 → 남은 수량 갱신, 목록 유지 (소수 오차 없음)', 'FUN-029, DAT-004',
        '계란 10→7개 유지, 이력 3개(10→7) / 두유 0.3-0.1 → 0.2 (0.19999… 아님)',
        f"계란 {got['egg']}개, 이력 {got['h']['quantity']}개({got['h']['before']}→{got['h']['after']}) / 두유 {got['soy']}",
        got['egg'] == 7 and got['h']['quantity'] == 3 and got['h']['before'] == 10 and got['h']['after'] == 7
        and got['soy'] == 0.2)

    # UT-B-04 처리 수량 입력 검사 (0, 남은 수량 초과)
    fresh([{'name': '두부', 'd': 1, 'quantity': 2}])
    open_item('두부')
    page.click('[data-act="pick"][data-action="consume"]')
    msgs = []
    for v in ['0', '5']:
        page.fill('[data-amount]', v); page.click('[data-act="doProcess"]'); page.wait_for_timeout(100)
        msgs.append(page.inner_text('[data-err]'))
    q = page.evaluate("() => FM.store.getItems()[0].quantity")
    nh = page.evaluate("() => FM.store.getHistory().length")
    rec('UT-B-04', '처리 수량 잘못 입력 → 저장 거부 + 안내', 'FUN-029, NFR-USA-005',
        '0 → "0보다 큰 수량…", 5(>2) → "남은 수량보다 많아요.", 수량 2 그대로·이력 0건',
        ' / '.join(msgs) + f' / 수량 {q}, 이력 {nh}건',
        '0보다 큰' in msgs[0] and '남은 수량보다' in msgs[1] and q == 2 and nh == 0)
    page.evaluate('FM.util.closeSheet()')

    # UT-B-05 일부 사용 후 다시 넣기 (보관 위치·개봉·기한 변경을 이력에 기록)
    fresh([{'name': '햄', 'd': 10, 'quantity': 4, 'storage': '냉동'}])
    open_item('햄')
    page.click('[data-act="pick"][data-action="consume"]')
    page.click('[data-act="quick"][data-ratio="0.5"]')
    page.click('[data-act="doProcess"]'); page.wait_for_selector('[data-putback]')
    shot(page, 'ut-b-05-putback')
    page.select_option('[data-putback] select[name="storage"]', '냉장')
    page.click('[data-act="openDays"][data-days="3"]')
    page.click('[data-act="doPutBack"]'); page.wait_for_timeout(200)
    got = page.evaluate('''() => ({ it: FM.store.getItems()[0], h: FM.store.getHistory()[0], d3: FM.util.addDays(3) })''')
    pb = got['h'].get('putBack', {})
    rec('UT-B-05', '절반 소비 후 다시 넣기 (냉동→냉장, 개봉, 기한 3일)', 'FUN-029, FUN-025, DAT-005',
        '남은 2개, 냉장·개봉·기한 오늘+3일, 이력 putBack에 바뀐 값 기록',
        f"{got['it']['quantity']}개 {got['it']['storage']} 개봉={got['it'].get('opened')} 기한={got['it']['expiryDate']} / "
        f"putBack={json.dumps({k: v for k, v in pb.items() if k != 'at'}, ensure_ascii=False)}",
        got['it']['quantity'] == 2 and got['it']['storage'] == '냉장' and got['it'].get('opened') is True
        and got['it']['expiryDate'] == got['d3'] and pb.get('storage', {}).get('to') == '냉장'
        and pb.get('opened') is True and pb.get('expiryDate', {}).get('to') == got['d3'])

    # UT-B-06 다시 넣기에서 바꾼 게 없으면 기록하지 않음
    fresh([{'name': '치즈', 'd': 10, 'quantity': 4}])
    got = page.evaluate('''() => {
        const it = FM.store.getItems()[0];
        const r = FM.process.processItem(it, 'consume', 1);
        const pb = FM.process.putBack(it.itemId, r.historyId, { storage: it.storage, expiryDate: it.expiryDate, opened: false });
        return { changed: pb.changed, putBack: FM.store.getHistory()[0].putBack || null };
    }''')
    rec('UT-B-06', '다시 넣기 변경 없음 → 이력에 변경 기록 안 남김', 'DAT-005',
        'changed=false, putBack 없음', json.dumps(got, ensure_ascii=False),
        got['changed'] is False and got['putBack'] is None)

    # UT-B-07 수정 (정상 + 잘못된 값 거부)
    fresh([{'name': '양파', 'd': 6, 'quantity': 3, 'storage': '실온'}])
    open_item('양파')
    page.click('[data-act="go"][data-view="edit"]')
    page.fill('[data-edit] input[name="quantity"]', '0'); page.click('[data-act="saveEdit"]'); page.wait_for_timeout(100)
    err = page.inner_text('[data-err]')
    q0 = page.evaluate("() => FM.store.getItems()[0].quantity")
    new_date = page.evaluate('FM.util.addDays(9)')
    page.fill('[data-edit] input[name="name"]', '자색양파')
    page.fill('[data-edit] input[name="quantity"]', '5')
    page.select_option('[data-edit] select[name="storage"]', '냉장')
    page.fill('[data-edit] input[name="expiryDate"]', new_date)
    page.click('[data-act="saveEdit"]'); page.wait_for_timeout(150)
    it = page.evaluate("() => FM.store.getItems()[0]")
    rec('UT-B-07', '재료 수정 (품목명·수량·보관 위치·소비기한) + 잘못된 수량 거부', 'FUN-025, FUN-016',
        '수량 0 → "수량은 0보다 커야 해요." 저장 안 됨 / 수정 후 자색양파 5개 냉장 오늘+9일',
        f"오류 문구: {err} (수량 {q0} 유지) / {it['name']} {it['quantity']}개 {it['storage']} {it['expiryDate']}",
        '0보다 커야' in err and q0 == 3 and it['name'] == '자색양파' and it['quantity'] == 5
        and it['storage'] == '냉장' and it['expiryDate'] == new_date)
    page.evaluate('FM.util.closeSheet()')

    # UT-B-08 삭제 전 확인 (취소하면 남고, 확인하면 지워지며 이력은 남지 않음)
    fresh([{'name': '김치', 'd': 20}])
    open_item('김치')
    page.click('[data-act="go"][data-view="confirmDelete"]')
    confirm_txt = page.inner_text('[data-proc]').replace('\n', ' ')
    shot(page, 'ut-b-08-confirm-delete')
    page.click('[data-act="go"][data-view="main"]')
    after_cancel = page.evaluate("() => FM.store.getItems().length")
    page.click('[data-act="go"][data-view="confirmDelete"]')
    page.click('[data-act="doDelete"]'); page.wait_for_timeout(150)
    after_del = page.evaluate("() => [FM.store.getItems().length, FM.store.getHistory().length]")
    rec('UT-B-08', '삭제 전 확인 화면 → 취소 시 유지, 확인 시 삭제', 'FUN-026',
        '"정말 삭제할까요?" 표시, 취소 후 1개, 삭제 후 0개·이력 0건',
        f"확인 문구 표시={'정말 삭제할까요' in confirm_txt}, 취소 후 {after_cancel}개, 삭제 후 {after_del[0]}개·이력 {after_del[1]}건",
        '정말 삭제할까요' in confirm_txt and after_cancel == 1 and after_del == [0, 0])

    # UT-B-09 여러 개 한 번에 폐기 (선택 해제한 것은 남김)
    fresh([{'name': 'A두부', 'd': -2}, {'name': 'B요거트', 'd': -1}, {'name': 'C우유', 'd': 3}])
    ids = page.evaluate('() => FM.store.getItems().map(i => i.itemId)')
    page.evaluate('(ids) => FM.process.openBatch(ids)', ids); page.wait_for_selector('[data-pick]')
    page.locator('[data-pick]').nth(2).uncheck()
    shot(page, 'ut-b-09-batch')
    page.click('[data-act="pick"][data-action="discard"]')
    head = page.inner_text('[data-proc] h3')
    page.click('[data-act="doBatch"]'); page.wait_for_timeout(200)
    got = page.evaluate('''() => ({ left: FM.store.getItems().map(i => i.name),
                                    h: FM.store.getHistory().map(r => r.name + ':' + r.type).sort() })''')
    rec('UT-B-09', '여러 개 선택 → 한 번에 폐기 (선택 해제한 것은 남김)', 'FUN-030, FUN-028',
        '"2개 폐기할까요?" 확인 → C우유만 남음, 이력 A두부·B요거트 폐기',
        f"{head} → 남음: {', '.join(got['left'])} / 이력: {', '.join(got['h'])}",
        '2개 폐기' in head and got['left'] == ['C우유'] and got['h'] == ['A두부:폐기', 'B요거트:폐기'])

    # UT-B-10 일괄 처리에서 아무것도 고르지 않음
    fresh([{'name': '사과', 'd': 4}, {'name': '배', 'd': 4}])
    ids = page.evaluate('() => FM.store.getItems().map(i => i.itemId)')
    page.evaluate('(ids) => FM.process.openBatch(ids)', ids); page.wait_for_selector('[data-pick]')
    for i in range(2): page.locator('[data-pick]').nth(i).uncheck()
    page.click('[data-act="pick"][data-action="consume"]'); page.wait_for_timeout(100)
    msg = page.inner_text('[data-err]')
    n = page.evaluate('() => FM.store.getItems().length')
    rec('UT-B-10', '일괄 처리에서 아무것도 안 고름 → 안내, 처리 안 함', 'FUN-030, NFR-USA-005',
        '"하나 이상 골라 주세요." 표시, 2개 그대로', f'{msg} / {n}개', '하나 이상' in msg and n == 2)
    page.evaluate('FM.util.closeSheet()')

    # ===================== 임박 요약·알림 (alert.js) =====================
    # UT-B-11 임박·오늘까지 개수와 품목명 (기한 빠른 순)
    fresh([{'name': '우유', 'd': 2}, {'name': '요거트', 'd': 0}, {'name': '계란', 'd': 9}, {'name': '두부', 'd': 1}])
    tab('list')
    area = page.inner_text('#alert-area').replace('\n', ' ')
    shot(page, 'ut-b-11-summary')
    rec('UT-B-11', '임박·오늘까지 개수와 품목명 상단 요약 (기한 빠른 순)', 'FUN-032, SYS-011',
        '"임박 3개 · 요거트(오늘까지), 두부, 우유", 계란(D-9) 제외', area,
        '임박 3개 · 요거트(오늘까지), 두부, 우유' in area and '계란' not in area)

    # UT-B-12 기한 지난 재료 '확인 필요' 별도 표시
    fresh([{'name': '햄', 'd': -3}, {'name': '두부', 'd': -1}, {'name': '우유', 'd': 2}])
    tab('list')
    area = page.inner_text('#alert-area').replace('\n', ' ')
    rec('UT-B-12', '기한 지난 재료 "확인 필요"로 따로 표시', 'FUN-033',
        '"확인 필요 2개 · 햄, 두부" + 임박 1개(우유) 따로', area,
        '확인 필요 2개 · 햄, 두부' in area and '임박 1개 · 우유' in area)

    # UT-B-13 품목명은 3개까지, 나머지는 "외 n개" / 임박 없음 문구
    fresh([{'name': n, 'd': 1} for n in ['가지', '나물', '다시마', '라면', '마늘']])
    tab('list')
    area5 = page.inner_text('#alert-area').replace('\n', ' ')
    fresh([{'name': '쌀', 'd': 30}])
    tab('list')
    area0 = page.inner_text('#alert-area').replace('\n', ' ')
    rec('UT-B-13', '품목명 3개까지 + "외 n개", 임박 없을 때 안내', 'FUN-032',
        '"가지, 나물, 다시마 외 2개" / "임박한 식재료가 없어요"',
        f'{area5[area5.find("임박 5개"):][:40]} / {area0[area0.find("임박한"):][:20]}',
        '가지, 나물, 다시마 외 2개' in area5 and '임박한 식재료가 없어요' in area0)

    # UT-B-14 요약 누르면 해당 품목만 보기(필터), 다시 누르면 해제
    fresh([{'name': '우유', 'd': 1}, {'name': '햄', 'd': -1}, {'name': '쌀', 'd': 30}])
    tab('list')
    page.click('#alert-area .alert-line.soon'); page.wait_for_timeout(150)
    f1 = page.evaluate('''() => ({ f: FM._modules.alert.getFilter(),
        m: FM.store.getItems().filter(FM._modules.alert.matches).map(i => i.name) })''')
    shot(page, 'ut-b-14-filter')
    page.click('#alert-area .alert-line.soon'); page.wait_for_timeout(150)
    f2 = page.evaluate('() => FM._modules.alert.getFilter()')
    rec('UT-B-14', '요약 클릭 → 임박 품목만 보기, 다시 클릭 → 해제', 'FUN-032, Issue #31',
        "필터 'soon' → 우유만 해당, 다시 누르면 null", f"{f1['f']} → {f1['m']} / 해제 후 {f2}",
        f1['f'] == 'soon' and f1['m'] == ['우유'] and f2 is None)

    # UT-B-15 하루 1회 단말 알림 (권한 허용 + 설정 켬)
    fresh([{'name': '우유', 'd': 1}, {'name': '햄', 'd': -1}], perm='granted', settings={'notify': True})
    # 재료를 넣는 순간에도 화면이 다시 그려지므로, 알림 기록을 지운 뒤 '오늘 아직 안 보냄' 상태에서 시작
    page.evaluate('''() => { window.__notes = []; FM.store.saveSettings({ lastNotified: null });
                             FM._modules.alert.render(); FM._modules.alert.render(); FM._modules.alert.render(); }''')
    got = page.evaluate('''() => ({ n: window.__notes.length, body: (window.__notes[0] || {}).body,
                                    last: FM.store.getSettings().lastNotified, today: FM.util.today() })''')
    page.evaluate('''() => { window.__notes = []; FM.store.saveSettings({ lastNotified: FM.util.addDays(-1) }); FM._modules.alert.render(); }''')
    next_day = page.evaluate('() => window.__notes.length')
    rec('UT-B-15', '단말 알림 하루 1회 (같은 날 여러 번 열어도 1번, 다음 날 다시 1번)', 'FUN-034, INT-006, DAT-008',
        '3번 그려도 알림 1번, lastNotified=오늘, 날짜가 바뀌면 다시 1번',
        f"알림 {got['n']}번 \"{(got['body'] or '').replace(chr(10), ' / ')}\", lastNotified={got['last']}, 다음 날 {next_day}번",
        got['n'] == 1 and got['last'] == got['today'] and next_day == 1 and '임박 1개' in (got['body'] or ''))

    # UT-B-16 알림을 보내면 안 되는 경우 (설정 꺼짐 / 권한 없음 / 알릴 재료 없음)
    cases = []
    for label, perm, notify, items in [('설정 꺼짐', 'granted', False, [{'name': '우유', 'd': 1}]),
                                       ('권한 거부', 'denied', True, [{'name': '우유', 'd': 1}]),
                                       ('알릴 재료 없음', 'granted', True, [{'name': '쌀', 'd': 30}])]:
        fresh(items, perm=perm, settings={'notify': notify})
        page.evaluate('() => { window.__notes = []; FM._modules.alert.render(); }')
        cases.append((label, page.evaluate('() => [window.__notes.length, FM.store.getSettings().lastNotified]')))
    rec('UT-B-16', '알림 안 보내는 경우 3가지 (설정 꺼짐·권한 거부·알릴 재료 없음)', 'FUN-034, FUN-036, INT-006',
        '3가지 모두 알림 0번 (앱 안 요약만 표시)', ', '.join(f'{l} {c[0]}번' for l, c in cases),
        all(c[0] == 0 for _, c in cases), '알릴 재료가 없으면 lastNotified를 남기지 않아 나중에 생기면 그날 알림')

    # UT-B-17 품목명에 HTML이 들어가도 요약에서 실행되지 않음
    fresh([{'name': '<img src=x onerror="window.__xss=1">', 'd': 1}])
    tab('list')
    got = page.evaluate('''() => ({ xss: !!window.__xss, img: !!document.querySelector('#alert-area img') })''')
    rec('UT-B-17', '품목명에 HTML 넣어도 요약에서 글자로만 표시', 'NFR-SEC (화면 출력 안전)',
        '스크립트 실행 안 됨, img 태그 안 생김', json.dumps(got), not got['xss'] and not got['img'])

    # ===================== 설정 (settings.js) =====================
    # UT-B-18 임박 기준일 1~7일, 기본 3일, 변경 즉시 반영
    fresh([{'name': '우유', 'd': 5}])
    tab('settings')
    opts = page.evaluate('''() => [...document.querySelectorAll('#soon-days option')].map(o => o.value)''')
    sel0 = page.eval_on_selector('#soon-days', 'e => e.value')
    page.select_option('#soon-days', '5'); page.wait_for_timeout(150)
    saved = page.evaluate('() => FM.store.getSettings().soonDays')
    shot(page, 'ut-b-18-settings')
    tab('list')
    area = page.inner_text('#alert-area').replace('\n', ' ')
    rec('UT-B-18', '임박 기준일 1~7일 선택, 기본 3일, 바꾸면 요약에 바로 반영', 'FUN-035, DAT-008',
        '선택지 1~7, 처음 값 3, 5로 바꾸면 저장 5 → 우유(D-5) 임박으로 표시',
        f'선택지 {",".join(opts)}, 처음 {sel0}, 저장 {saved}, 요약 "{area[area.find("임박"):][:15]}"',
        opts == [str(i) for i in range(1, 8)] and sel0 == '3' and saved == 5 and '임박 1개 · 우유' in area)

    # UT-B-19 저장된 기준일이 범위를 벗어나면 화면은 1~7로 맞춤
    shown = []
    for v in [99, 0, 'abc']:
        fresh(settings={'soonDays': v})
        tab('settings')
        shown.append(page.eval_on_selector('#soon-days', 'e => e.value'))
    rec('UT-B-19', '저장된 기준일이 이상한 값이면 화면에서 1~7로 보정', 'FUN-035',
        '99→7, 0→1, "abc"→3(기본)', f'99→{shown[0]}, 0→{shown[1]}, abc→{shown[2]}', shown == ['7', '1', '3'],
        '화면 표시만 보정하고 저장값은 그대로 둠 → 아래 결함 후보 DEF-B-02 참고')

    # UT-B-20 단말 알림 켜기·끄기 (권한 허용 / 거부)
    fresh(perm='default', answer='granted')
    tab('settings')
    page.click('#notify-toggle'); page.wait_for_timeout(300)
    on1 = page.evaluate('() => FM.store.getSettings().notify')
    page.click('#notify-toggle'); page.wait_for_timeout(300)
    off1 = page.evaluate('() => FM.store.getSettings().notify')
    fresh(perm='default', answer='denied')
    tab('settings')
    page.click('#notify-toggle'); page.wait_for_timeout(300)
    on2 = page.evaluate('() => FM.store.getSettings().notify')
    warn = page.inner_text('#settings-area').replace('\n', ' ')
    rec('UT-B-20', '단말 알림 켜기·끄기 (권한 허용 시 켜짐, 거부 시 꺼진 채 안내)', 'FUN-036, INT-006',
        '허용 → 켜짐, 끄기 → 꺼짐 / 거부 → 꺼짐 + "권한이 허용되지 않아" 안내',
        f'허용: 켜기 {on1} → 끄기 {off1} / 거부: {on2}, 안내={"허용되지 않아" in warn}',
        on1 is True and off1 is False and on2 is False and '허용되지 않아' in warn)

    # ===================== 백업·복원 (backup.js) =====================
    def set_file(name, text):
        path = os.path.join(tempfile.gettempdir(), name)
        with open(path, 'w', encoding='utf-8') as f: f.write(text)
        page.set_input_files('#backup-file', path)

    # UT-B-21 내보내기 파일 이름·내용
    fresh([{'name': '우유', 'd': 2, 'quantity': 2}, {'name': '계란', 'd': 9, 'quantity': 10}])
    page.evaluate("() => FM.process.processItem(FM.store.getItems()[0], 'consume', 1)")
    tab('settings')
    with page.expect_download() as dl:
        page.click('#backup-export')
    fname = dl.value.suggested_filename
    data = json.load(open(dl.value.path(), encoding='utf-8'))
    today = page.evaluate("() => FM.util.today().replace(/-/g, '')")
    status = page.inner_text('#backup-status')
    shot(page, 'ut-b-21-export')
    rec('UT-B-21', 'JSON 백업 내보내기 (파일 이름·필드)', 'FUN-041, INT-007, DAT-010',
        f'fridgemate-backup-{today}.json, schemaVersion·exportedAt·items 2·history 1·settings 포함',
        f"{fname}, 필드 {sorted(data.keys())}, items {len(data['items'])}, history {len(data['history'])}",
        fname == f'fridgemate-backup-{today}.json' and len(data['items']) == 2 and len(data['history']) == 1
        and all(k in data for k in ['schemaVersion', 'exportedAt', 'items', 'history', 'settings']) and '내보냈어요' in status)
    backup_text = json.dumps(data, ensure_ascii=False)

    # UT-B-22 잘못된 파일은 거부하고 기존 데이터는 그대로
    fresh([{'name': '김치', 'd': 20}])
    tab('settings')
    bad_cases = [('broken.json', '{"items": [', '깨져'),
                 ('array.json', '[1,2,3]', '형식이 아니에요'),
                 ('other.json', '{"items": [], "app": "OtherApp"}', '백업 파일이 아니에요'),
                 ('bad-item.json', json.dumps({'app': 'FridgeMate', 'schemaVersion': 1,
                                               'items': [{'name': '', 'quantity': -1}]}), '형식이 올바르지'),
                 ('newer.json', json.dumps({'app': 'FridgeMate', 'schemaVersion': 99, 'items': []}), '새로운 버전'),
                 ('note.txt', '{}', '.json 파일만')]
    outs = []
    for fn, txt, key in bad_cases:
        set_file(fn, txt); page.click('#backup-import'); page.wait_for_timeout(200)
        outs.append((fn, key in page.inner_text('#backup-status')))
    still = page.evaluate('() => FM.store.getItems().map(i => i.name)')
    rec('UT-B-22', '잘못된 백업 파일 6종 거부 + 기존 데이터 유지', 'FUN-042',
        '깨진 JSON·배열·다른 앱·잘못된 식재료·새 버전·.txt 모두 거부 문구, 김치 그대로',
        ', '.join(f'{fn}={"거부" if ok else "통과(!)"}' for fn, ok in outs) + f' / 남은 데이터: {still}',
        all(ok for _, ok in outs) and still == ['김치'])

    # UT-B-23 합치기 (기존 + 백업, 같은 재료는 한 번만)
    fresh([{'name': '김치', 'd': 20}])
    tab('settings')
    set_file('fridgemate-backup.json', backup_text)
    page.check('input[name="backup-mode"][value="merge"]')
    page.click('#backup-import'); page.wait_for_timeout(250)
    names1 = sorted(page.evaluate('() => FM.store.getItems().map(i => i.name)'))
    set_file('fridgemate-backup.json', backup_text)
    page.click('#backup-import'); page.wait_for_timeout(250)        # 같은 파일 두 번 합치기
    names2 = sorted(page.evaluate('() => FM.store.getItems().map(i => i.name)'))
    rec('UT-B-23', '합치기: 기존 데이터 유지 + 백업 추가, 같은 파일 두 번 넣어도 중복 없음', 'FUN-043',
        '김치·계란·우유 3개, 두 번째도 3개', f'1회 {names1} / 2회 {names2}',
        names1 == ['계란', '김치', '우유'] and names2 == names1)

    # UT-B-24 덮어쓰기: 확인을 취소하면 그대로, 확인하면 백업으로 교체
    fresh([{'name': '김치', 'd': 20}, {'name': '쌀', 'd': 90}])
    tab('settings')
    page.check('input[name="backup-mode"][value="replace"]')
    dialogs.clear()
    confirm_answer['ok'] = False
    set_file('fridgemate-backup.json', backup_text); page.click('#backup-import'); page.wait_for_timeout(250)
    cancel_names = sorted(page.evaluate('() => FM.store.getItems().map(i => i.name)'))
    confirm_answer['ok'] = True
    set_file('fridgemate-backup.json', backup_text); page.click('#backup-import'); page.wait_for_timeout(250)
    replace_names = sorted(page.evaluate('() => FM.store.getItems().map(i => i.name)'))
    rec('UT-B-24', '덮어쓰기: 확인 창에서 취소 → 그대로, 확인 → 백업으로 교체', 'FUN-043',
        '취소 후 김치·쌀, 확인 후 계란·우유', f'취소 후 {cancel_names} / 확인 후 {replace_names}',
        cancel_names == ['김치', '쌀'] and replace_names == ['계란', '우유'])

    # UT-B-25 덮어쓰기 확인 창에 "삭제될 건수"가 나오는지 (FUN-043 문장 그대로 확인)
    msg = dialogs[0] if dialogs else ''
    has_count = '지워짐: 식재료 2개' in msg   # 지금 있는 김치·쌀 2개 (백업의 2개와 헷갈리지 않게 '지워짐'으로 확인)
    rec('UT-B-25', '덮어쓰기 확인 창에 삭제될 건수 표시', 'FUN-043',
        '확인 창에 "지워짐: 식재료 2개"(김치·쌀) 표시', msg.replace('\n', ' '), has_count,
        'DEF-B-01 재시험 (12/10 backup.js 수정)')

    # UT-B-26 왕복 복원 (식재료 100건 + 이력 50건, 다른 브라우저 = 새 컨텍스트)
    fresh()
    page.evaluate('''() => {
        for (let i = 0; i < 100; i++)
            FM.store.addItem({ name: '재료' + i, quantity: (i % 5) + 2, unit: '개',
                               storage: ['냉장','냉동','실온'][i % 3], expiryDate: FM.util.addDays(i % 30) });
        const its = FM.store.getItems();
        for (let i = 0; i < 50; i++) FM.process.processItem(its[i], i % 2 ? 'discard' : 'consume', 1);
    }''')
    src = page.evaluate('() => ({ items: FM.store.getItems(), history: FM.store.getHistory() })')
    tab('settings')
    with page.expect_download() as dl:
        page.click('#backup-export')
    big = open(dl.value.path(), encoding='utf-8').read()
    ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', timezone_id='Asia/Seoul')
    ctx2.route('**/fonts.googleapis.com/**', lambda r: r.abort()); ctx2.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    pg2 = ctx2.new_page()
    pg2.goto(URL); pg2.wait_for_load_state('networkidle')
    pg2.evaluate('FM.store.resetAll()')
    pg2.click('#tabbar button[data-tab="settings"]')
    path = os.path.join(tempfile.gettempdir(), 'roundtrip.json'); open(path, 'w', encoding='utf-8').write(big)
    pg2.set_input_files('#backup-file', path)
    pg2.check('input[name="backup-mode"][value="merge"]')
    pg2.click('#backup-import'); pg2.wait_for_timeout(300)
    dst = pg2.evaluate('() => ({ items: FM.store.getItems(), history: FM.store.getHistory() })')
    ctx2.close()
    key = lambda xs, k: sorted(xs, key=lambda x: x[k])
    same_items = key(src['items'], 'itemId') == key(dst['items'], 'itemId')
    same_hist = key(src['history'], 'historyId') == key(dst['history'], 'historyId')
    rec('UT-B-26', '백업 왕복: 식재료 100건·이력 50건을 새 브라우저에 복원', 'NFR-REL-005, FUN-041, FUN-042',
        '항목 수와 모든 필드 값 100% 일치',
        f"식재료 {len(src['items'])}→{len(dst['items'])}건 필드 일치={same_items}, 이력 {len(src['history'])}→{len(dst['history'])}건 필드 일치={same_hist}",
        len(dst['items']) == len(src['items']) and len(dst['history']) == 50 and same_items and same_hist)

    # UT-B-27 백업 파일 속 설정값이 범위를 벗어난 경우 (soonDays 99)
    fresh([{'name': '쌀', 'd': 20}])
    tab('settings')
    bad_settings = json.dumps({'app': 'FridgeMate', 'schemaVersion': 1, 'items': [], 'history': [],
                               'settings': {'soonDays': 99, 'notify': False}})
    confirm_answer['ok'] = True
    page.check('input[name="backup-mode"][value="merge"]')
    set_file('fridgemate-backup.json', bad_settings); page.click('#backup-import'); page.wait_for_timeout(250)
    got = page.evaluate('''() => ({ saved: FM.store.getSettings().soonDays,
        shown: document.querySelector('#soon-days').value,
        key: FM.util.status(FM.store.getItems()[0].expiryDate).key })''')
    rec('UT-B-27', '백업 속 임박 기준일이 범위 밖(99)이면 1~7로 막음', 'FUN-035, FUN-042, DAT-008',
        '가져오기를 거부하거나 7로 보정 → 쌀(D-20)은 임박 아님',
        f"저장값 {got['saved']}, 설정 화면 표시 {got['shown']}, 쌀(D-20) 상태 {got['key']}",
        got['saved'] in range(1, 8) and got['key'] != 'soon',
        '설정 화면은 7로 보이지만 저장값 99가 그대로 쓰여 D-20 재료도 임박으로 판정됨 → DEF-B-02')

    # UT-B-28 시연 영상 흐름: 무게(g) 단위 재료를 150g 쓰고 다시 넣기 → 사용 기록 화면
    fresh([{'name': '한우 등심 구이용', 'd': 5, 'quantity': 300, 'unit': 'g'}])
    got = page.evaluate('''() => {
        const it = FM.store.getItems()[0];
        const r = FM.process.processItem(it, 'consume', 300 - 150);   // 모듈 저울: 300g → 150g
        FM.process.putBack(it.itemId, r.historyId, { storage: it.storage, opened: true, expiryDate: FM.util.addDays(3) });
        return FM.store.getItems()[0].quantity;
    }''')
    open_item('한우 등심 구이용')
    page.click('[data-act="go"][data-view="log"]'); page.wait_for_timeout(100)
    log = page.inner_text('[data-proc]').replace('\n', ' ')
    shot(page, 'ut-b-28-usage-log')
    rec('UT-B-28', '무게 단위 일부 사용(300g→150g) 후 다시 넣기 → 사용 기록 화면', 'FUN-029, FUN-028, DAT-005',
        '남은 150g, 사용 기록에 "소비 150g (300 → 150g)"와 "다시 넣기: 개봉 · 기한" 표시',
        f'남은 {got}g / {log[log.find("소비"):][:60]}',
        got == 150 and '소비 150g (300 → 150g)' in log and '다시 넣기: 개봉' in log,
        '모듈 연동 시연 영상(12/10)의 ⑧~⑩ 단계를 앱 함수로 재현. 저울·카메라·라벨 출력은 시험 범위 밖')
    page.evaluate('FM.util.closeSheet()')

    # ===================== 구글 캘린더 연동 (gcal.js, CR-05) =====================
    # 시험 중 구글로 나가는 요청은 막는다 (로그인 스크립트·API 모두)
    page.route('**/accounts.google.com/**', lambda r: r.abort())
    page.route('**/www.googleapis.com/**', lambda r: r.abort())
    KEY_JS = "() => localStorage.getItem('fm.v1') || ''"

    # UT-B-29 시연 모드로 연결 → 이메일이 저장소·백업 어디에도 남지 않음
    fresh([{'name': '우유', 'd': 2}])
    tab('settings')
    page.click('#gcal-on'); page.wait_for_selector('#gcal-email')
    demo_locked = page.eval_on_selector('#gcal-demo', 'e => e.checked && e.disabled')
    page.fill('#gcal-email', 'tester@example.com')
    page.click('#gcal-login'); page.wait_for_timeout(2200)
    st = page.evaluate('() => FM.store.getSettings()')
    raw = page.evaluate(KEY_JS)
    backup = json.dumps(page.evaluate('() => FM.store.exportAll()'))
    status = page.inner_text('#gcal-area').replace('\n', ' ')
    shot(page, 'ut-b-29-gcal-demo')
    rec('UT-B-29', '구글 캘린더 시연 모드 연결 → 이메일을 저장하지 않음', 'FUN-057, NFR-SEC-003, CR-05',
        '연결됨(시연 모드), 설정·localStorage·백업 어디에도 이메일 없음',
        f"시연 고정={demo_locked}, 연결={st.get('gcalLinked')}, 시연={st.get('gcalDemo')}, "
        f"이메일 저장: 설정={'gcalEmail' in st}, localStorage={'tester@example.com' in raw}, 백업={'tester@example.com' in backup}",
        demo_locked and st.get('gcalLinked') is True and st.get('gcalDemo') is True and 'gcalEmail' not in st
        and 'tester@example.com' not in raw and 'tester@example.com' not in backup and '시연 모드' in status)

    # UT-B-30 예전 버전(v1.4.0~1.4.1)이 저장한 이메일 → 앱을 열면 지움
    fresh()
    page.evaluate("() => { const d = JSON.parse(localStorage.getItem('fm.v1')); d.settings.gcalEmail = 'old@example.com';"
                  " localStorage.setItem('fm.v1', JSON.stringify(d)); }")
    page.reload(); page.wait_for_load_state('networkidle')
    raw = page.evaluate(KEY_JS)
    rec('UT-B-30', '예전 버전이 저장한 이메일 → 앱을 열 때 삭제', 'NFR-SEC-003, CR-05',
        'localStorage에서 old@example.com 사라짐', f"남아 있음={'old@example.com' in raw}", 'old@example.com' not in raw)

    # UT-B-31 이메일이 들어 있는 예전 백업을 가져와도 저장되지 않음
    fresh()
    tab('settings')
    old_backup = json.dumps({'app': 'FridgeMate', 'schemaVersion': 1, 'items': [], 'history': [],
                             'settings': {'soonDays': 3, 'gcalEmail': 'leak@example.com'}})
    confirm_answer['ok'] = True
    page.check('input[name="backup-mode"][value="merge"]')
    set_file('fridgemate-backup.json', old_backup); page.click('#backup-import'); page.wait_for_timeout(300)
    raw = page.evaluate(KEY_JS)
    rec('UT-B-31', '이메일이 든 예전 백업 가져오기 → 이메일은 저장 안 됨', 'NFR-SEC-003, FUN-042, CR-05',
        '가져오기 성공, localStorage에 leak@example.com 없음',
        f"상태=\"{page.inner_text('#backup-status')[:30]}\", 남아 있음={'leak@example.com' in raw}",
        'leak@example.com' not in raw)

    # UT-B-32 로그인 없이: "캘린더에 추가" 링크 + .ics 내려받기
    fresh([{'name': '우유', 'd': 2}, {'name': '햄', 'd': -1}])
    tab('settings')
    href = page.get_attribute('#gcal-area a.link', 'href') or ''
    from urllib.parse import urlparse, parse_qs
    q = {k: v[0] for k, v in parse_qs(urlparse(href).query).items()}
    with page.expect_download() as dl:
        page.click('#gcal-ics')
    ics = open(dl.value.path(), encoding='utf-8').read()
    rec('UT-B-32', '로그인 없이 "캘린더에 추가" 링크와 .ics 내려받기', 'FUN-056, INT-013, CR-05',
        '링크 = calendar.google.com TEMPLATE·우유 / .ics 일정 1개(기한 지난 햄 제외)',
        f"링크 {urlparse(href).netloc} action={q.get('action')} 제목에 우유={'우유' in q.get('text', '')} / "
        f"{dl.value.suggested_filename}, 일정 {ics.count('BEGIN:VEVENT')}개, 햄 포함={'햄' in ics}",
        urlparse(href).netloc == 'calendar.google.com' and q.get('action') == 'TEMPLATE' and '우유' in q.get('text', '')
        and ics.count('BEGIN:VEVENT') == 1 and '햄' not in ics)

    # UT-B-33 .ics 줄 접기 (RFC 5545 3.1, v1.5.0 REV-B-02): 긴 한글 이름도 한 줄 75바이트 이하, 펼치면 원래 내용
    ics = page.evaluate("""() => FM.gcal.icsText([{ itemId: 'x1', name: '아주아주 긴 이름의 유기농 국산 무항생제 한우 등심 구이용 선물세트 특가 상품', quantity: 1, unit: '팩', storage: '냉장', expiryDate: FM.util.addDays(5) }], 3)""")
    raw_lines = ics.split('\r\n')
    too_long = [l for l in raw_lines if len(l.encode('utf-8')) > 75]
    unfolded = ics.replace('\r\n ', '')
    rec('UT-B-33', '.ics 긴 줄 접기 (한글 포함 75바이트 이하)', 'INT-013, RFC 5545 3.1',
        '모든 줄 75바이트 이하, 펼치면 SUMMARY에 품목명 그대로', f'최대 {max(len(l.encode("utf-8")) for l in raw_lines)}바이트, 초과 {len(too_long)}줄, 펼친 SUMMARY에 품목명={"선물세트 특가 상품" in unfolded}',
        not too_long and '아주아주 긴 이름의 유기농 국산 무항생제 한우 등심 구이용 선물세트 특가 상품' in unfolded)

    rec('ENV', '시험 중 자바스크립트 오류', '-', '0건', f'{len(errors)}건 ' + '; '.join(errors[:3]), len(errors) == 0)
    b.close()

srv.shutdown()
json.dump(results, open(os.path.join(OUT, 'results-mod-b.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('TOTAL', len(results), 'PASS', sum(r['result'] == 'Pass' for r in results))
