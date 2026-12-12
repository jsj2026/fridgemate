"""FridgeMate MOD-A 단위시험 실행 스크립트 (Playwright, 헤드리스 Chromium)
LITE-05A: 등록(register.js)·바코드(barcode.js)·OCR 자리(ocr.js)를
MOD-A 함수(FM.barcode.*)와 MOD-A 화면(등록 탭·바코드 창)으로 직접 시험한다.

카메라 경로는 Chromium 가짜 카메라(--use-file-for-fake-video-capture)에
시험 중 직접 그린 EAN-13 라벨 영상(Y4M)을 넣어 ZXing으로 인식시킨다.
(헤드리스 Chromium에는 BarcodeDetector가 없어 ZXing 경로를 탄다.)

실행: python tools/test/run_tests_mod_a.py <앱 폴더> <결과 폴더>
결과: <결과 폴더>/results-mod-a.json, <결과 폴더>/shots/ut-a-*.png
필요: playwright, Pillow
"""
import json, os, sys, threading, http.server, socketserver, tempfile, time
from urllib.parse import urlparse
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright

ROOT = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(os.path.join(OUT, 'shots'), exist_ok=True)
PORT = 8767
URL = f'http://127.0.0.1:{PORT}/index.html'


class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass


socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(('127.0.0.1', PORT), Q)
threading.Thread(target=srv.serve_forever, daemon=True).start()

results = []


def rec(tid, title, req, expected, actual, ok, note=''):
    results.append(dict(id=tid, group='UT-A', title=title, req=req, expected=expected,
                        actual=actual, result='Pass' if ok else 'Fail', note=note))
    print(('PASS' if ok else 'FAIL'), tid, title, '|', actual)


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, 'shots', name + '.png'))


# ---------------- EAN-13 라벨 그리기 (외부 라이브러리 없이) ----------------
L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111']
R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100']
PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']


def ean13_bits(code):
    first, left, right = int(code[0]), code[1:7], code[7:]
    bits = '101'
    for d, p in zip(left, PARITY[first]):
        bits += (L if p == 'L' else G)[int(d)]
    bits += '01010'
    for d in right:
        bits += R[int(d)]
    return bits + '101'


def label(code, module=4, height=180):
    bits = ean13_bits(code)
    quiet = 11 * module
    img = Image.new('RGB', (len(bits) * module + 2 * quiet, height + 40), 'white')
    d = ImageDraw.Draw(img)
    for i, b in enumerate(bits):
        if b == '1':
            d.rectangle([quiet + i * module, 10, quiet + (i + 1) * module - 1, 10 + height], fill='black')
    return img


W, H = 1280, 720


def y4m(path, img, n=10):
    """라벨을 실제 촬영처럼 약간 축소·3° 회전·흐림 처리한 가짜 카메라 영상 (demo/barcode-app-test/make_y4m.py와 같은 방식)"""
    bg = Image.new('RGB', (W, H), (235, 232, 225))
    if img is not None:
        lab = img.copy(); lab.thumbnail((620, 420))
        lab = lab.rotate(3, expand=True, fillcolor=(235, 232, 225))
        bg.paste(lab, ((W - lab.width) // 2, (H - lab.height) // 2))
    bg = bg.filter(ImageFilter.GaussianBlur(1.0))
    y, cb, cr = bg.convert('YCbCr').split()
    cb = cb.resize((W // 2, H // 2)); cr = cr.resize((W // 2, H // 2))
    with open(path, 'wb') as f:
        f.write(f'YUV4MPEG2 W{W} H{H} F10:1 Ip A1:1 C420jpeg\n'.encode())
        for _ in range(n):
            f.write(b'FRAME\n'); f.write(y.tobytes()); f.write(cb.tobytes()); f.write(cr.tobytes())


TMP = tempfile.mkdtemp(prefix='fm-mod-a-')
CODES = {'NORMAL': '2001000000012', 'MISSING_EXPIRY': '2002000000019', 'MISSING_NAME': '2003000000016'}
for k, c in CODES.items():
    y4m(os.path.join(TMP, c + '.y4m'), label(c))
y4m(os.path.join(TMP, 'blank.y4m'), None)

DB = {p['barcode']: p for p in json.load(open(os.path.join(ROOT, 'data', 'demo-products.json'), encoding='utf-8'))['products']}


def new_ctx(b, camera=False):
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR',
                        timezone_id='Asia/Seoul', permissions=['camera'] if camera else [])
    ctx.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    ctx.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    return ctx


def open_app(ctx, errors):
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_load_state('networkidle')
    page.evaluate('() => { localStorage.clear(); }')
    page.reload(); page.wait_for_load_state('networkidle')
    page.evaluate('FM.store.resetAll()')
    return page


def to_register(page):
    page.click('#tabbar button[data-tab="register"]'); page.wait_for_timeout(150)


def form_values(page):
    return page.evaluate('''() => ({ name: document.getElementById('reg-name').value, date: document.getElementById('reg-date').value,
        qty: document.getElementById('reg-qty').value, unit: document.getElementById('reg-unit').value,
        storage: document.getElementById('reg-storage').value, code: document.getElementById('reg-barcode-value').value,
        info: document.getElementById('reg-barcode-info').innerText,
        missing: [...document.querySelectorAll('#reg-form [data-missing="1"]')].map(e => e.id) })''')


errors = []
with sync_playwright() as p:
    # ================= 1부: 함수·화면 (카메라 없음 → 번호 직접 입력 경로) =================
    b = p.chromium.launch()
    ctx = new_ctx(b)
    page = open_app(ctx, errors)

    # UT-A-01 EAN-13 검사 자리 검사
    got = page.evaluate('''() => ['2001000000012', '2001000000013', '200100000001', '20010000000a2', '4006381333931', ''].map(c => FM.barcode.validEan13(c))''')
    rec('UT-A-01', 'EAN-13 형식·검사 자리 확인', 'INT-002 (CR-03), FUN-007',
        '올바른 번호 2개만 true, 검사 자리 틀림·12자리·문자 포함·빈칸은 false',
        json.dumps(got), got == [True, False, False, False, True, False])

    # UT-A-02 정상 상품 조회
    r = page.evaluate("FM.barcode.lookup('2001000000012')")
    exp = page.evaluate(f"FM.util.addDays({DB['2001000000012']['shelfLifeDays']})")
    ok = (r['found'] and r['reason'] == 'ok' and r['name'] == '한우 등심 구이용' and r['storage'] == '냉장'
          and r['expiryDate'] == exp and r['quantity'] == 1 and r['unit'] == '팩' and r['missing'] == [])
    rec('UT-A-02', '정상 상품 조회 → 모든 칸 채움, 소비기한 = 오늘 + 권장 기간', 'FUN-008, FUN-015, DAT-013',
        f'한우 등심 구이용/냉장/1팩/{exp}, 빈칸 없음',
        f"{r['name']}/{r['storage']}/{r['quantity']}{r['unit']}/{r['expiryDate']}, missing={r['missing']}", ok)

    # UT-A-03 소비기한 정보 없는 상품
    r = page.evaluate("FM.barcode.lookup('2002000000019')")
    rec('UT-A-03', '소비기한 정보 없는 상품 → 소비기한 빈칸 (임의 기본값 넣지 않음)', 'FUN-015, FUN-055',
        "found=true, expiryDate='', missing=['expiryDate']",
        f"found={r['found']}, expiryDate='{r['expiryDate']}', missing={r['missing']}",
        r['found'] and r['expiryDate'] == '' and r['missing'] == ['expiryDate'])

    # UT-A-04 품목명 없는 상품
    r = page.evaluate("FM.barcode.lookup('2003000000016')")
    rec('UT-A-04', '품목명 없는 상품 → 품목명 빈칸', 'FUN-010, FUN-055',
        "found=true, name='', missing에 name 포함", f"found={r['found']}, name='{r['name']}', missing={r['missing']}",
        r['found'] and r['name'] == '' and 'name' in r['missing'])

    # UT-A-05 미등록 번호
    r = page.evaluate("FM.barcode.lookup('4006381333931')")
    rec('UT-A-05', '미등록 번호 → 다섯 칸 모두 직접 입력', 'FUN-010, SYS-012',
        "found=false, reason='not-found', missing 5개", f"found={r['found']}, reason={r['reason']}, missing={len(r['missing'])}개",
        (not r['found']) and r['reason'] == 'not-found' and len(r['missing']) == 5)

    # UT-A-06 상품 DB 파일을 못 불러올 때 (새 화면에서 DB 요청 차단)
    ctx_db = new_ctx(b)
    ctx_db.route('**/data/demo-products.json*', lambda r: r.abort())
    pg = open_app(ctx_db, errors)
    r = pg.evaluate("FM.barcode.lookup('2001000000012')")
    rec('UT-A-06', '상품 DB 로드 실패 → 오류 없이 직접 입력 안내', 'FUN-010, SYS-012',
        "found=false, reason='db-error'", f"found={r['found']}, reason={r['reason']}", (not r['found']) and r['reason'] == 'db-error')
    ctx_db.close()

    # UT-A-07 등록 화면: 바코드 번호 직접 입력 → 폼 자동 채움 (카메라 없는 환경 → 직접 입력 안내)
    to_register(page)
    page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.wait_for_timeout(300)
    status = page.inner_text('#bc-status')
    page.fill('#bc-code', '2001000000012'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    v = form_values(page)
    shot(page, 'ut-a-07-filled')
    rec('UT-A-07', '카메라를 못 쓸 때 번호 직접 입력 → 등록 폼 자동 채움', 'FUN-009, FUN-008, SYS-012',
        '직접 입력 안내 표시, 품목명·소비기한·수량·단위·보관 위치·바코드 채움',
        f"안내='{status}' / {v['name']}/{v['date']}/{v['qty']}{v['unit']}/{v['storage']}/{v['code']}",
        ('직접 입력' in status) and v['name'] == '한우 등심 구이용' and v['date'] == exp and v['code'] == '2001000000012'
        and v['unit'] == '팩' and v['storage'] == '냉장')

    # UT-A-08 빈칸 강조 (품목명 없는 상품)
    page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '2003000000016'); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])'); page.wait_for_timeout(100)
    v = form_values(page)
    focus = page.evaluate('document.activeElement && document.activeElement.id')
    shot(page, 'ut-a-08-missing-name')
    rec('UT-A-08', '빈칸(품목명) 빨간 강조 + 커서 이동 + 안내', 'FUN-010, FUN-055',
        '품목명 칸 강조, 커서가 품목명 칸, 안내에 "품목명"', f"강조={v['missing']}, 커서={focus}, 안내='{v['info'][-30:]}'",
        v['missing'] == ['reg-name'] and focus == 'reg-name' and '품목명' in v['info'])

    # UT-A-09 앞 상품 값이 남지 않음 (FUN-010: 폼을 먼저 비움)
    rec('UT-A-09', '이전 상품 값 재사용 안 함', 'FUN-010',
        '앞 상품(한우) 이름이 남지 않음, 바코드 값은 새 번호', f"품목명='{v['name']}', 바코드={v['code']}",
        v['name'] == '' and v['code'] == '2003000000016')

    # UT-A-10 잘못된 번호 입력 → 창 유지 + 안내
    page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', '200100000001'); page.click('#bc-manual button[type=submit]'); page.wait_for_timeout(200)
    st = page.inner_text('#bc-status'); still = page.is_visible('#bc-code')
    rec('UT-A-10', '12자리 등 잘못된 번호 → 안내 후 다시 입력', 'INT-002, FUN-016',
        '창이 닫히지 않고 "올바르지 않아요" 안내', f"창 유지={still}, 안내='{st}'", still and '올바르지 않' in st)

    # UT-A-11 취소 → 폼 그대로
    before = form_values(page)
    page.click('#bc-cancel'); page.wait_for_timeout(200)
    after = form_values(page)
    rec('UT-A-11', '바코드 창 취소 → 등록 폼 변화 없음', 'FUN-009',
        '창 닫힘, 폼 값 그대로', f"창 닫힘={not page.is_visible('#bc-code')}, 폼 같음={before == after}",
        (not page.is_visible('#bc-code')) and before == after)

    # UT-A-12 필수값 검사: 품목명 빈칸으로 저장 → 거부
    n0 = page.evaluate('FM.store.getItems().length')
    page.click('#reg-form button[type=submit]'); page.wait_for_timeout(200)
    err = page.inner_text('#reg-error') if page.is_visible('#reg-error') else ''
    n1 = page.evaluate('FM.store.getItems().length')
    rec('UT-A-12', '필수값 빈칸 저장 거부 + 안내', 'FUN-016',
        '저장 안 됨, "품목명을 입력해 주세요."', f"저장 {n0}→{n1}건, 안내='{err}'", n0 == n1 and '품목명' in err)

    # UT-A-13 직접 입력 등록 (FUN-013) → 목록 탭으로 이동
    # 앞 시험의 바코드 상품(품목명 빈칸) 값이 폼에 남아 있으므로 새로 열어 빈 폼에서 시작
    page.evaluate('FM.store.resetAll()'); page.reload(); page.wait_for_load_state('networkidle'); to_register(page)
    page.fill('#reg-name', '두부'); page.fill('#reg-date', page.evaluate('FM.util.addDays(3)'))
    page.select_option('#reg-storage', '냉장')
    page.click('#reg-form button[type=submit]'); page.wait_for_timeout(300)
    items = page.evaluate('FM.store.getItems().map(i => i.name + "/" + i.quantity + i.unit + "/" + i.storage)')
    tab = page.evaluate('FM.currentTab()')
    rec('UT-A-13', '직접 입력 등록 → 저장 후 목록 탭', 'FUN-013, INT-005',
        '두부/1개/냉장 1건, 목록 탭 표시', f"{items}, 탭={tab}", items == ['두부/1개/냉장'] and tab == 'list')

    # UT-A-14 품목 사전 기본값 (FUN-015)
    to_register(page)
    page.fill('#reg-name', '우유'); page.dispatch_event('#reg-name', 'change'); page.wait_for_timeout(100)
    f = page.evaluate("FM.util.findFood('우유')")
    v = form_values(page)
    exp_milk = page.evaluate(f"FM.util.addDays({f['days']})") if f else None
    rec('UT-A-14', '품목 사전에 있는 이름 → 보관 위치·소비기한 기본값', 'FUN-015, FUN-014',
        f"보관 위치={f and f['storage']}, 소비기한={exp_milk}", f"{v['storage']}, {v['date']}",
        bool(f) and v['storage'] == f['storage'] and v['date'] == exp_milk)

    # UT-A-15 단위 g → "양" 표시, 기본값 1 지움 (12/10)
    page.select_option('#reg-unit', 'g'); page.wait_for_timeout(100)
    lab = page.inner_text('#reg-qty-label'); q = page.input_value('#reg-qty')
    page.select_option('#reg-unit', '개'); page.wait_for_timeout(100)
    lab2 = page.inner_text('#reg-qty-label'); q2 = page.input_value('#reg-qty')
    rec('UT-A-15', '단위 g ↔ 개 전환 시 "양/수량" 표시와 기본값', 'FUN-013 (12/10 단위)',
        "g: '양 (무게, g)', 수량칸 빈칸 / 개: '수량', 1", f"g: '{lab}', '{q}' / 개: '{lab2}', '{q2}'",
        lab.startswith('양') and q == '' and lab2 == '수량' and q2 == '1')

    # UT-A-16 목록에 없는 단위(예: 모) → 단위 선택에 추가
    code_mo = next((c for c, pdt in DB.items() if pdt.get('unit') == '모'), None)
    page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
    page.fill('#bc-code', code_mo); page.click('#bc-manual button[type=submit]')
    page.wait_for_selector('#reg-barcode-info:not([hidden])')
    unit = page.input_value('#reg-unit')
    rec('UT-A-16', '바코드 상품 단위가 목록에 없으면 추가해 표시', 'FUN-008, DAT-013',
        "단위 '모' 선택됨", f"바코드 {code_mo} → 단위 '{unit}'", unit == '모')

    # UT-A-17 소비기한 직접 입력 버튼 (OCR은 R2 이월, CR-04)
    to_register(page)
    page.click('#reg-ocr'); page.wait_for_timeout(150)
    focus = page.evaluate('document.activeElement && document.activeElement.id')
    sheet_open = page.evaluate("!!document.querySelector('#sheet-area') && document.querySelector('#sheet-area').children.length > 0")
    ocr_null = page.evaluate('FM.ocr && FM.ocr.start === null')
    rec('UT-A-17', '"소비기한 직접 입력" 버튼 → 날짜 칸으로 이동 (OCR은 R2)', 'FUN-022, CR-04',
        '날짜 칸 포커스, 촬영 창 안 열림, FM.ocr.start 미구현(null)', f"포커스={focus}, 창 열림={sheet_open}, ocr.start=null:{ocr_null}",
        focus == 'reg-date' and not sheet_open and ocr_null, 'OCR(FUN-017~021)은 CR-04로 R2 이월, 시험 대상 아님')

    # ================= 1-2부: v1.5.0 추가 기능 (FUN-011·012·014·015, DAT-007) =================
    page.evaluate('FM.store.resetAll()'); page.reload(); page.wait_for_load_state('networkidle'); to_register(page)

    # UT-A-23 자동완성 최대 5개, 앞부분 일치 우선 (FUN-014)
    page.fill('#reg-name', ''); page.type('#reg-name', '우'); page.wait_for_timeout(150)
    opts = page.evaluate("[...document.querySelectorAll('#reg-suggest [data-name]')].map(b => b.dataset.name)")
    total = page.evaluate("(window.FM_FOODS||[]).filter(f => f.name.indexOf('우') >= 0).length")
    heads = [o.startswith('우') for o in opts]
    shot(page, 'ut-a-23-suggest')
    rec('UT-A-23', '품목명 입력 시 사전 제안 최대 5개 (앞부분 일치 먼저)', 'FUN-014',
        f"'우'가 들어간 품목 {total}개 중 5개 이하, 앞부분 일치가 먼저", f"제안 {len(opts)}개: {opts}",
        0 < len(opts) <= 5 and total >= len(opts) and heads == sorted(heads, reverse=True))

    # UT-A-24 제안 고르기 → 이름·분류·보관 위치·소비기한 기본값 (FUN-014·015)
    first = opts[0]
    f = page.evaluate(f"FM.util.findFood({json.dumps(first)})")
    page.click(f'#reg-suggest [data-name="{first}"]'); page.wait_for_timeout(150)
    v = form_values(page); cat = page.input_value('#reg-category'); hint = page.inner_text('#reg-default-hint')
    exp_f = page.evaluate(f"FM.util.addDays({f['days']})")
    rec('UT-A-24', '제안 선택 → 품목명·분류·보관 위치·소비기한 기본값 + 안내', 'FUN-014, FUN-015',
        f"{first}/{f['category']}/{f['storage']}/{exp_f}, 제안 닫힘", f"{v['name']}/{cat}/{v['storage']}/{v['date']}, 안내='{hint[:30]}…', 제안 닫힘={page.is_hidden('#reg-suggest')}",
        v['name'] == first and cat == f['category'] and v['storage'] == f['storage'] and v['date'] == exp_f and page.is_hidden('#reg-suggest') and '참고값' in hint)

    # UT-A-25 사전에 없는 품목 + 분류 선택 → 분류 대표값 (FUN-015)
    page.evaluate('FM.store.resetAll()'); page.reload(); page.wait_for_load_state('networkidle'); to_register(page)
    page.fill('#reg-name', '엄마표 장조림'); page.dispatch_event('#reg-name', 'change')
    page.select_option('#reg-category', '반찬'); page.wait_for_timeout(150)
    d = page.evaluate("FM._modules.register._categoryDefault('반찬')")
    v = form_values(page)
    exp_c = page.evaluate(f"FM.util.addDays({d['days']})")
    rec('UT-A-25', '사전에 없는 품목은 분류의 대표 보관 위치·권장 기간으로 기본값', 'FUN-015',
        f"반찬 대표값 {d['storage']}·{d['days']}일 → {exp_c}", f"{v['storage']}/{v['date']}", v['storage'] == d['storage'] and v['date'] == exp_c)

    # UT-A-26 사용자가 고친 날짜는 기본값으로 덮어쓰지 않음 (FUN-015·055)
    page.fill('#reg-date', '2027-01-31'); page.select_option('#reg-category', '유제품'); page.wait_for_timeout(100)
    page.fill('#reg-name', '우유'); page.dispatch_event('#reg-name', 'change'); page.wait_for_timeout(100)
    v = form_values(page)
    rec('UT-A-26', '직접 고친 소비기한은 분류·사전 기본값으로 덮어쓰지 않음', 'FUN-015, FUN-055',
        '소비기한 2027-01-31 유지', f"소비기한 {v['date']}", v['date'] == '2027-01-31')

    # UT-A-27 바코드 상품명 기억 (FUN-011): 이름 없는 상품에 이름 입력 → 저장 → 다시 스캔하면 자동 채움
    page.evaluate('FM.store.resetAll()'); page.reload(); page.wait_for_load_state('networkidle'); to_register(page)
    def scan(code):
        page.click('#reg-barcode'); page.wait_for_selector('#bc-code')
        page.fill('#bc-code', code); page.click('#bc-manual button[type=submit]')
        page.wait_for_selector('#reg-barcode-info:not([hidden])'); page.wait_for_timeout(100)
    scan('2003000000016')
    page.fill('#reg-name', '우리 동네 과자'); page.click('#reg-form button[type=submit]'); page.wait_for_timeout(300)
    cache = page.evaluate("FM.store.getProduct('2003000000016')")
    to_register(page); scan('2003000000016')
    v = form_values(page)
    shot(page, 'ut-a-27-learned-name')
    rec('UT-A-27', '이름 없는 바코드 상품에 입력한 이름을 기억 → 다음 스캔에 자동 채움', 'FUN-011',
        "저장 후 상품명 캐시 '우리 동네 과자'(사용자 입력), 다시 스캔 시 품목명 채움·빨간 칸 아님·'지난번' 안내",
        f"캐시={cache and (cache['name'], cache['source'])}, 다시 스캔 품목명='{v['name']}', 강조={v['missing']}, 안내에 '지난번'={'지난번' in v['info']}",
        bool(cache) and cache['name'] == '우리 동네 과자' and cache['source'] == '사용자 입력' and v['name'] == '우리 동네 과자'
        and 'reg-name' not in v['missing'] and '지난번' in v['info'])

    # UT-A-28 같은 바코드 → 수량 더하기 (FUN-012)
    page.evaluate('FM.store.resetAll()'); page.reload(); page.wait_for_load_state('networkidle'); to_register(page)
    scan('2001000000012'); page.click('#reg-form button[type=submit]'); page.wait_for_timeout(300)
    to_register(page); scan('2001000000012')
    page.click('#reg-form button[type=submit]'); page.wait_for_selector('[data-merge]')
    shot(page, 'ut-a-28-same-barcode')
    page.click('[data-merge]'); page.wait_for_timeout(300)
    items = page.evaluate("FM.store.getItems().map(i => [i.name, i.quantity, i.unit])")
    rec('UT-A-28', '같은 바코드 재료가 있으면 선택 창 → "수량 더하기"', 'FUN-012',
        '선택 창 표시, 재료 1개·수량 2팩', f"재료 {items}", items == [['한우 등심 구이용', 2, '팩']])

    # UT-A-29 같은 바코드 → "새로 추가"
    to_register(page); scan('2001000000012')
    page.click('#reg-form button[type=submit]'); page.wait_for_selector('[data-new]')
    page.click('[data-new]'); page.wait_for_timeout(300)
    n = page.evaluate("FM.store.getItems().filter(i => i.barcode === '2001000000012').length")
    rec('UT-A-29', '같은 바코드 선택 창 → "새로 추가"는 별도 재료로 저장', 'FUN-012', '같은 바코드 재료 2개', f'{n}개', n == 2)

    # UT-A-30 선택 창 취소 → 저장 안 됨, 폼 유지
    to_register(page); scan('2001000000012')
    page.click('#reg-form button[type=submit]'); page.wait_for_selector('[data-cancel]')
    page.click('[data-cancel]'); page.wait_for_timeout(200)
    n2 = page.evaluate("FM.store.getItems().filter(i => i.barcode === '2001000000012').length")
    kept = page.input_value('#reg-name')
    rec('UT-A-30', '같은 바코드 선택 창 취소 → 저장 안 됨, 입력값 유지', 'FUN-012', '재료 2개 그대로, 품목명 유지', f'{n2}개, 품목명={kept}',
        n2 == 2 and kept == '한우 등심 구이용')

    # UT-A-31 상품 정보 출처 저장·표시 (DAT-007)
    src = page.evaluate("FM.store.getItems()[0].source")
    page.evaluate("FM.showTab('list')"); page.wait_for_timeout(200)
    page.evaluate("FM.process.open(FM.store.getItems()[0].itemId)")
    page.wait_for_timeout(300)
    sheet = page.inner_text('#sheet-area')
    rec('UT-A-31', '바코드 상품 정보 출처를 재료에 저장하고 상세 화면에 표시', 'DAT-007',
        "source='가상 상품 DB — …', 상세 화면에 '정보 출처'", f"source='{(src or '')[:30]}…', 상세에 '정보 출처'={'정보 출처' in sheet}",
        (src or '').startswith('가상 상품 DB') and '정보 출처' in sheet)
    page.evaluate('FM.util.closeSheet()')
    ctx.close(); b.close()

    # ================= 2부: 가짜 카메라 + ZXing 인식 =================
    def camera_run(video, deny=False):
        args = ['--use-fake-device-for-media-stream', f'--use-file-for-fake-video-capture={video}']
        if not deny:
            args.append('--use-fake-ui-for-media-stream')
        bb = p.chromium.launch(args=args)
        cx = new_ctx(bb, camera=not deny)
        reqs = []
        cx.on('request', lambda r: reqs.append(r.url))
        pg = open_app(cx, errors)
        to_register(pg)
        return bb, cx, pg, reqs

    scan = []
    for case, code in CODES.items():
        bb, cx, pg, reqs = camera_run(os.path.join(TMP, code + '.y4m'))
        t0 = time.time()
        pg.click('#reg-barcode')
        try:
            pg.wait_for_selector('#reg-barcode-info:not([hidden])', timeout=10000)
            dt = time.time() - t0
            v = form_values(pg)
            eng = pg.evaluate('FM.barcode.engine')
            scan.append(dict(case=case, code=v['code'], engine=eng, sec=round(dt, 2), missing=v['missing'], hosts=sorted({urlparse(u).netloc for u in reqs})))
            if case == 'NORMAL':
                shot(pg, 'ut-a-18-camera-zxing')
        except Exception as e:
            scan.append(dict(case=case, code='', engine=None, sec=None, error=str(e)[:80]))
        cx.close(); bb.close()
    s_ok = all(s['code'] == CODES[s['case']] and s['engine'] == 'ZXing' for s in scan)
    rec('UT-A-18', '가짜 카메라 EAN-13 라벨 3종 → ZXing 인식 → 폼 반영', 'FUN-007, INT-002, NFR-PERF-002',
        '3개 모두 번호 일치, 엔진=ZXing, 각 10초 이내',
        '; '.join(f"{s['case']}: {s.get('code')} {s.get('engine')} {s.get('sec')}초" for s in scan), s_ok,
        '헤드리스 Chromium(BarcodeDetector 없음) → 아이폰 Safari와 같은 ZXing 경로')
    miss = {s['case']: s.get('missing') for s in scan}
    rec('UT-A-19', '카메라 인식 후 빈칸 강조 (소비기한 없음·품목명 없음)', 'FUN-010, FUN-055',
        "NORMAL 없음, MISSING_EXPIRY=['reg-date'], MISSING_NAME=['reg-name']", json.dumps(miss),
        miss.get('NORMAL') == [] and miss.get('MISSING_EXPIRY') == ['reg-date'] and miss.get('MISSING_NAME') == ['reg-name'])
    hosts = sorted({h for s in scan for h in s.get('hosts', [])})
    rec('UT-A-20', '바코드 인식 중 외부 전송 없음 (같은 출처만 요청)', 'NFR-SEC-002, SYS-014',
        f'요청 호스트 127.0.0.1:{PORT}만 (글꼴 요청은 차단·제외)', f"요청 호스트={[h for h in hosts if 'fonts.' not in h]}",
        [h for h in hosts if 'fonts.' not in h] == [f'127.0.0.1:{PORT}'])

    # UT-A-21 10초 동안 못 찾으면 직접 입력 안내 (빈 화면)
    bb, cx, pg, _ = camera_run(os.path.join(TMP, 'blank.y4m'))
    pg.click('#reg-barcode'); pg.wait_for_selector('#bc-status')
    t0 = time.time()
    try:
        pg.wait_for_function("document.getElementById('bc-status').innerText.indexOf('10초') >= 0", timeout=15000)
        dt = time.time() - t0; st = pg.inner_text('#bc-status'); cam_hidden = pg.evaluate("document.getElementById('bc-cam').hidden")
        shot(pg, 'ut-a-21-timeout')
    except Exception as e:
        dt, st, cam_hidden = None, f'시간 초과 안내 없음 ({e})'[:80], False
    rec('UT-A-21', '10초 동안 인식 못 하면 카메라 끄고 직접 입력 안내', 'FUN-009',
        '약 10초 뒤 "10초 동안 인식하지 못했어요", 카메라 숨김', f"{dt and round(dt, 1)}초, 안내='{st}', 카메라 숨김={cam_hidden}",
        dt is not None and 9 <= dt <= 13 and cam_hidden)
    cx.close(); bb.close()

    # UT-A-22 카메라 권한 거부
    bb, cx, pg, _ = camera_run(os.path.join(TMP, 'blank.y4m'), deny=True)
    pg.click('#reg-barcode'); pg.wait_for_selector('#bc-code')
    try:
        pg.wait_for_function("document.getElementById('bc-status').innerText.indexOf('직접 입력') >= 0", timeout=8000)
    except Exception:
        pass
    st = pg.inner_text('#bc-status')
    rec('UT-A-22', '카메라 권한 거부 → 번호 직접 입력 안내', 'FUN-009, SYS-012',
        '"카메라 권한이 없어요" 또는 "카메라를 열지 못했어요" + 직접 입력', f"안내='{st}'",
        ('권한' in st or '열지 못' in st) and '직접 입력' in st)
    cx.close(); bb.close()

    rec('ENV', '시험 중 자바스크립트 오류', '-', '0건', f'{len(errors)}건 ' + '; '.join(errors[:3]), len(errors) == 0)

srv.shutdown()
json.dump(results, open(os.path.join(OUT, 'results-mod-a.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('TOTAL', len(results), 'PASS', sum(r['result'] == 'Pass' for r in results))
