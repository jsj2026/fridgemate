#!/usr/bin/env python3
"""FridgeMate 가상 바코드 DB 생성기 (SRS DAT-006, DAT-013, SYS-018)

출력 (OUT 디렉터리 아래):
  data/demo-products.json      앱 내장 가상 상품 DB (SRS 9.1 필드)
  data/demo-products.csv       같은 내용의 표 (엑셀용, UTF-8 BOM)
  test/answer-key.csv          수동 입력 시험용 정답표 (DB에 넣지 않음)
  images/<barcode>.png         바코드 라벨 이미지 100장
  print/barcode-sheet.pdf      A4 인쇄용 시트 (3열 x 7행)
  print/barcode-phone-test.pdf 휴대폰 카메라 시험지 (안내 + 앱 QR, 2열 x 5행 큰 바코드, 기록란)

사용: python3 generate_barcode_db.py <OUT 디렉터리>
의존: Pillow, reportlab, 한글 글꼴(WenQuanYi Zen Hei 또는 Noto CJK)
"""
import csv
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

SCHEMA_VERSION = 1
GENERATED_AT = "2026-12-01"

# 인쇄 색 (문서 기준: 정상=흑색, 소비기한 누락=청색, 식품명 누락=적색)
COLOR_MAP = {
    "NORMAL": {"name": "흑색", "hex": "#000000"},
    "MISSING_EXPIRY": {"name": "청색", "hex": "#0033CC"},
    "MISSING_NAME": {"name": "적색", "hex": "#C00000"},
}
GROUP_DIGIT = {"NORMAL": "1", "MISSING_EXPIRY": "2", "MISSING_NAME": "3"}

# (상품명, 브랜드, 분류, 보관, 소비기한일수, 표시용량, weightG, quantity, unit)
NORMAL = [
    # 육류 12
    ("한우 등심 구이용", "FM목장", "육류", "냉장", 5, "300g", 300, 1, "팩"),
    ("한돈 삼겹살", "FM목장", "육류", "냉장", 5, "600g", 600, 1, "팩"),
    ("닭가슴살", "FM목장", "육류", "냉동", 180, "1kg", 1000, 1, "봉"),
    ("돼지 앞다리 불고기용", "FM목장", "육류", "냉장", 4, "500g", 500, 1, "팩"),
    ("소불고기 양념육", "FM푸드", "육류", "냉장", 3, "800g", 800, 1, "팩"),
    ("생닭 한 마리", "FM목장", "육류", "냉장", 3, "1kg", 1000, 1, "마리"),
    ("훈제 오리 슬라이스", "FM푸드", "육류", "냉장", 30, "400g", 400, 1, "팩"),
    ("소고기 다짐육", "FM목장", "육류", "냉동", 90, "500g", 500, 1, "팩"),
    ("돼지 목살 스테이크", "FM목장", "육류", "냉동", 120, "700g", 700, 1, "팩"),
    ("닭다리살 정육", "FM목장", "육류", "냉장", 4, "600g", 600, 1, "팩"),
    ("양념 LA갈비", "FM푸드", "육류", "냉동", 180, "1.5kg", 1500, 1, "팩"),
    ("차돌박이", "FM목장", "육류", "냉동", 120, "300g", 300, 1, "팩"),
    # 생선 12
    ("손질 고등어", "FM수산", "생선", "냉동", 90, "2마리", None, 2, "마리"),
    ("갈치 토막", "FM수산", "생선", "냉동", 120, "500g", 500, 1, "팩"),
    ("생연어 필렛", "FM수산", "생선", "냉장", 3, "300g", 300, 1, "팩"),
    ("삼치 토막", "FM수산", "생선", "냉동", 120, "400g", 400, 1, "팩"),
    ("굴비 10미", "FM수산", "생선", "냉동", 180, "10마리", None, 10, "마리"),
    ("동태 토막", "FM수산", "생선", "냉동", 180, "800g", 800, 1, "팩"),
    ("광어회", "FM수산", "생선", "냉장", 0, "250g", 250, 1, "팩"),
    ("참치 횟감", "FM수산", "생선", "냉동", 60, "300g", 300, 1, "팩"),
    ("코다리", "FM수산", "생선", "냉동", 90, "4마리", None, 4, "마리"),
    ("꽁치", "FM수산", "생선", "냉동", 120, "5마리", None, 5, "마리"),
    ("손질 장어", "FM수산", "생선", "냉동", 90, "500g", 500, 1, "팩"),
    ("훈제 연어", "FM수산", "생선", "냉장", 20, "150g", 150, 1, "팩"),
    # 가공식품 14
    ("부침 두부", "FM푸드", "가공식품", "냉장", 10, "300g", 300, 1, "모"),
    ("비엔나 소시지", "FM푸드", "가공식품", "냉장", 30, "500g", 500, 1, "봉"),
    ("슬라이스 햄", "FM푸드", "가공식품", "냉장", 20, "200g", 200, 1, "팩"),
    ("사각 어묵", "FM푸드", "가공식품", "냉장", 14, "400g", 400, 1, "봉"),
    ("냉동 고기만두", "FM푸드", "가공식품", "냉동", 270, "1kg", 1000, 1, "봉"),
    ("포기김치", "FM푸드", "가공식품", "냉장", 60, "2kg", 2000, 1, "통"),
    ("떡볶이 떡", "FM푸드", "가공식품", "냉장", 10, "500g", 500, 1, "봉"),
    ("냉동 피자", "FM푸드", "가공식품", "냉동", 270, "400g", 400, 1, "판"),
    ("베이컨", "FM푸드", "가공식품", "냉장", 25, "250g", 250, 1, "팩"),
    ("게맛살", "FM푸드", "가공식품", "냉장", 30, "140g", 140, 1, "봉"),
    ("냉동 새우볶음밥", "FM푸드", "가공식품", "냉동", 365, "300g x 3봉", 900, 3, "봉"),
    ("순두부", "FM푸드", "가공식품", "냉장", 7, "350g", 350, 1, "봉"),
    ("냉동 치킨너겟", "FM푸드", "가공식품", "냉동", 270, "800g", 800, 1, "봉"),
    ("생칼국수", "FM푸드", "가공식품", "냉장", 14, "600g", 600, 1, "봉"),
    # 채소 14
    ("대파", "FM농장", "채소", "냉장", 7, "1단", None, 1, "단"),
    ("양파", "FM농장", "채소", "냉장", 30, "1.5kg", 1500, 1, "망"),
    ("당근", "FM농장", "채소", "냉장", 21, "1kg", 1000, 1, "봉"),
    ("애호박", "FM농장", "채소", "냉장", 7, "1개", None, 1, "개"),
    ("양배추", "FM농장", "채소", "냉장", 14, "1통", None, 1, "통"),
    ("시금치", "FM농장", "채소", "냉장", 3, "300g", 300, 1, "봉"),
    ("깻잎", "FM농장", "채소", "냉장", 5, "30매", None, 30, "매"),
    ("상추", "FM농장", "채소", "냉장", 4, "200g", 200, 1, "봉"),
    ("콩나물", "FM농장", "채소", "냉장", 3, "300g", 300, 1, "봉"),
    ("브로콜리", "FM농장", "채소", "냉장", 7, "1송이", None, 1, "송이"),
    ("파프리카", "FM농장", "채소", "냉장", 10, "2개", None, 2, "개"),
    ("오이", "FM농장", "채소", "냉장", 7, "3개", None, 3, "개"),
    ("냉동 혼합채소", "FM농장", "채소", "냉동", 365, "1kg", 1000, 1, "봉"),
    ("깐마늘", "FM농장", "채소", "냉장", 21, "500g", 500, 1, "봉"),
    # 과일 10
    ("사과", "FM과수원", "과일", "냉장", 30, "5개", None, 5, "개"),
    ("딸기", "FM과수원", "과일", "냉장", 3, "500g", 500, 1, "팩"),
    ("샤인머스캣", "FM과수원", "과일", "냉장", 10, "700g", 700, 1, "송이"),
    ("냉동 블루베리", "FM과수원", "과일", "냉동", 365, "1kg", 1000, 1, "봉"),
    ("감귤", "FM과수원", "과일", "냉장", 14, "2kg", 2000, 1, "박스"),
    ("조각 수박", "FM과수원", "과일", "냉장", 1, "1kg", 1000, 1, "팩"),
    ("배", "FM과수원", "과일", "냉장", 30, "3개", None, 3, "개"),
    ("키위", "FM과수원", "과일", "냉장", 14, "6개", None, 6, "개"),
    ("복숭아", "FM과수원", "과일", "냉장", 5, "4개", None, 4, "개"),
    ("냉동 망고", "FM과수원", "과일", "냉동", 365, "500g", 500, 1, "봉"),
    # 곡류 8
    ("백미", "FM농장", "곡류", "냉장", 365, "4kg", 4000, 1, "포"),
    ("현미", "FM농장", "곡류", "냉장", 365, "2kg", 2000, 1, "포"),
    ("찹쌀", "FM농장", "곡류", "냉장", 365, "1kg", 1000, 1, "봉"),
    ("혼합 잡곡", "FM농장", "곡류", "냉장", 365, "1kg", 1000, 1, "봉"),
    ("냉동 흰밥", "FM푸드", "곡류", "냉동", 180, "200g x 6개", 1200, 6, "개"),
    ("귀리", "FM농장", "곡류", "냉장", 180, "500g", 500, 1, "봉"),
    ("떡국떡", "FM푸드", "곡류", "냉동", 180, "1kg", 1000, 1, "봉"),
    ("가래떡", "FM푸드", "곡류", "냉동", 180, "1kg", 1000, 1, "봉"),
    # 유제품 10
    ("우유", "FM목장", "유제품", "냉장", 10, "900mL", None, 1, "개"),
    ("저지방 우유", "FM목장", "유제품", "냉장", 10, "1L", None, 1, "개"),
    ("플레인 요거트", "FM목장", "유제품", "냉장", 14, "450g", 450, 1, "통"),
    ("슬라이스 치즈", "FM목장", "유제품", "냉장", 60, "270g(18매)", 270, 18, "매"),
    ("모짜렐라 치즈", "FM목장", "유제품", "냉동", 180, "1kg", 1000, 1, "봉"),
    ("무염 버터", "FM목장", "유제품", "냉장", 120, "450g", 450, 1, "개"),
    ("생크림", "FM목장", "유제품", "냉장", 10, "500mL", None, 1, "개"),
    ("마시는 요구르트", "FM목장", "유제품", "냉장", 14, "150mL x 4개", None, 4, "개"),
    ("크림치즈", "FM목장", "유제품", "냉장", 60, "200g", 200, 1, "통"),
    ("그릭요거트", "FM목장", "유제품", "냉장", 21, "400g", 400, 1, "통"),
]

# 소비기한 오류(누락) 10: demoExpiryDate, shelfLifeDays 모두 null
# 마지막 값은 시험자가 입력할 예시 기간(정답표에만 기록)
MISSING_EXPIRY = [
    ("돼지갈비 찜용", "FM목장", "육류", "냉동", None, "1kg", 1000, 1, "팩", 120),
    ("소 양지 국거리", "FM목장", "육류", "냉장", None, "500g", 500, 1, "팩", 4),
    ("동태포", "FM수산", "생선", "냉동", None, "400g", 400, 1, "봉", 180),
    ("냉동 연어 큐브", "FM수산", "생선", "냉동", None, "500g", 500, 1, "봉", 120),
    ("메추리알 장조림", "FM푸드", "가공식품", "냉장", None, "300g", 300, 1, "통", 14),
    ("모둠 버섯", "FM농장", "채소", "냉장", None, "400g", 400, 1, "팩", 7),
    ("청경채", "FM농장", "채소", "냉장", None, "200g", 200, 1, "봉", 5),
    ("냉동 딸기", "FM과수원", "과일", "냉동", None, "1kg", 1000, 1, "봉", 365),
    ("흑미", "FM농장", "곡류", "냉장", None, "1kg", 1000, 1, "봉", 365),
    ("체다 치즈 블록", "FM목장", "유제품", "냉장", None, "200g", 200, 1, "개", 90),
]

# 식품명 오류(누락) 10: productName null. 첫 값은 시험자가 입력할 정답 이름(정답표에만 기록)
MISSING_NAME = [
    ("닭 안심", "FM목장", "육류", "냉장", 4, "500g", 500, 1, "팩"),
    ("양념 닭갈비", "FM푸드", "육류", "냉동", 180, "1kg", 1000, 1, "팩"),
    ("삼치 필렛", "FM수산", "생선", "냉동", 120, "400g", 400, 1, "팩"),
    ("냉동 물만두", "FM푸드", "가공식품", "냉동", 270, "700g", 700, 1, "봉"),
    ("냉동 핫도그", "FM푸드", "가공식품", "냉동", 270, "5개입", None, 5, "개"),
    ("새송이버섯", "FM농장", "채소", "냉장", 10, "300g", 300, 1, "봉"),
    ("무", "FM농장", "채소", "냉장", 14, "1개", None, 1, "개"),
    ("방울토마토", "FM과수원", "과일", "냉장", 7, "750g", 750, 1, "팩"),
    ("보리쌀", "FM농장", "곡류", "냉장", 365, "1kg", 1000, 1, "봉"),
    ("스트링 치즈", "FM목장", "유제품", "냉장", 60, "200g", 200, 10, "개"),
]


def ean13_check(d12: str) -> str:
    s = sum(int(c) * (3 if i % 2 else 1) for i, c in enumerate(d12))
    return str((10 - s % 10) % 10)


def make_barcode(group: str, seq: int) -> str:
    # 200~299: GS1 매장 내부용(RCN) 접두어 -> 실제 유통 상품과 겹치지 않음
    d12 = "200" + GROUP_DIGIT[group] + "00000" + f"{seq:03d}"
    return d12 + ean13_check(d12)


L = ["0001101", "0011001", "0010011", "0111101", "0100011",
     "0110001", "0101111", "0111011", "0110111", "0001011"]
G = ["0100111", "0110011", "0011011", "0100001", "0011101",
     "0111001", "0000101", "0010001", "0001001", "0010111"]
R = ["1110010", "1100110", "1101100", "1000010", "1011100",
     "1001110", "1010000", "1000100", "1001000", "1110100"]
PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG",
          "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"]


def ean13_modules(code: str) -> str:
    first, left, right = int(code[0]), code[1:7], code[7:]
    bits = "101"
    for p, c in zip(PARITY[first], left):
        bits += (L if p == "L" else G)[int(c)]
    bits += "01010"
    for c in right:
        bits += R[int(c)]
    return bits + "101"


GUARD = set(range(0, 3)) | set(range(45, 50)) | set(range(92, 95))


def shelf_text(p):
    if p["demoExpiryDate"]:
        return f"소비기한 {p['demoExpiryDate']}"
    if p["shelfLifeDays"] is None:
        return "소비기한 없음 (직접 입력)"
    if p["shelfLifeDays"] == 0:
        return "소비기한 등록 당일"
    return f"소비기한 등록일+{p['shelfLifeDays']}일"


def label_lines(p):
    name = p["productName"] or "상품명 없음 (직접 입력)"
    return [
        name,
        f"{p['category']} · {p['storageType']} · {p['volume']}",
        shelf_text(p),
    ]


def build_products():
    products, answers = [], []

    def add(group, seq, row, hidden_name=None, example_days=None):
        name, brand, cat, storage, days, vol, wg, qty, unit = row[:9]
        bc = make_barcode(group, seq)
        products.append({
            "barcode": bc,
            "productName": None if group == "MISSING_NAME" else name,
            "brand": brand,
            "category": cat,
            "volume": vol,
            "storageType": storage,
            "demoExpiryDate": None,
            "shelfLifeDays": days,
            "weightG": wg,
            "quantity": qty,
            "unit": unit,
            "isDemo": True,
            "testCase": group,
        })
        answers.append({
            "barcode": bc,
            "testCase": group,
            "printColor": COLOR_MAP[group]["name"],
            "missingField": {"NORMAL": "", "MISSING_EXPIRY": "소비기한",
                             "MISSING_NAME": "식품명"}[group],
            "inputName": hidden_name or "",
            "inputExpiry": f"등록일+{example_days}일" if example_days else "",
            "referenceName": name,
        })

    for i, row in enumerate(NORMAL, 1):
        add("NORMAL", i, row)
    for i, row in enumerate(MISSING_EXPIRY, 1):
        add("MISSING_EXPIRY", i, row[:9], example_days=row[9])
    for i, row in enumerate(MISSING_NAME, 1):
        add("MISSING_NAME", i, row, hidden_name=row[0])
    return products, answers


def find_font():
    for f in ["/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
              "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
              "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]:
        if os.path.exists(f):
            return f
    raise SystemExit("한글 글꼴을 찾지 못했습니다.")


def render_png(p, path, font_path):
    mod, quiet, bar_h = 4, 11, 200
    color = COLOR_MAP[p["testCase"]]["hex"]
    bits = ean13_modules(p["barcode"])
    w = (95 + quiet * 2) * mod
    f_big = ImageFont.truetype(font_path, 30)
    f_num = ImageFont.truetype(font_path, 34)
    f_sm = ImageFont.truetype(font_path, 24)
    h = 20 + bar_h + 50 + 40 + 34 * 2 + 20
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    x0, y0 = quiet * mod, 20
    for i, b in enumerate(bits):
        if b == "1":
            extra = 18 if i in GUARD else 0
            d.rectangle([x0 + i * mod, y0, x0 + (i + 1) * mod - 1, y0 + bar_h + extra], fill=color)
    code = p["barcode"]
    ty = y0 + bar_h + 4
    d.text((x0 - 7 * mod, ty), code[0], font=f_num, fill=color)
    d.text((x0 + 3 * mod + 4, ty), code[1:7], font=f_num, fill=color)
    d.text((x0 + 50 * mod + 4, ty), code[7:], font=f_num, fill=color)
    lines = label_lines(p)
    y = ty + 50
    d.text((w // 2, y), lines[0], font=f_big, fill=color, anchor="ma")
    y += 40
    for ln in lines[1:]:
        d.text((w // 2, y), ln, font=f_sm, fill=color, anchor="ma")
        y += 34
    img.save(path, dpi=(300, 300))


def render_pdf(products, path, font_path):
    # 글꼴을 PDF에 포함(embed)해 한글 언어팩이 없는 뷰어에서도 보이게 한다
    pdfmetrics.registerFont(TTFont("KR", font_path, subfontIndex=0))
    font = "KR"
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle("FridgeMate 가상 바코드 100개")
    pw, ph = A4
    cols, rows = 3, 7
    margin_x, margin_top, margin_bot = 8 * mm, 16 * mm, 10 * mm
    cw = (pw - 2 * margin_x) / cols
    ch = (ph - margin_top - margin_bot) / rows
    module = 0.33 * mm  # EAN-13 표준 배율 100%
    per_page = cols * rows
    for start in range(0, len(products), per_page):
        c.setFont(font, 9)
        c.setFillColorRGB(0, 0, 0)
        c.drawString(margin_x, ph - 10 * mm,
                     "FridgeMate 가상 바코드 (실제 상품 아님) · 흑색=정상 · 청색=소비기한 오류 · 적색=식품명 오류"
                     f" · {start // per_page + 1}/{(len(products) + per_page - 1) // per_page}쪽")
        for k, p in enumerate(products[start:start + per_page]):
            col, row = k % cols, k // cols
            x = margin_x + col * cw
            y = ph - margin_top - (row + 1) * ch
            c.setStrokeColorRGB(0.8, 0.8, 0.8)
            c.setLineWidth(0.3)
            c.rect(x + 1 * mm, y + 1 * mm, cw - 2 * mm, ch - 2 * mm)
            hexc = COLOR_MAP[p["testCase"]]["hex"]
            c.setFillColor(hexc)
            bits = ean13_modules(p["barcode"])
            bw = 95 * module
            bx = x + (cw - bw) / 2
            by = y + ch - 4 * mm - 18 * mm
            for i, b in enumerate(bits):
                if b == "1":
                    ext = 1.2 * mm if i in GUARD else 0
                    c.rect(bx + i * module, by - ext, module, 18 * mm + ext, stroke=0, fill=1)
            code = p["barcode"]
            c.setFont("Helvetica", 8)
            ny = by - 3.6 * mm
            c.drawString(bx - 7 * module * 1.2, ny, code[0])
            c.drawCentredString(bx + 24 * module, ny, code[1:7])
            c.drawCentredString(bx + 71 * module, ny, code[7:])
            lines = label_lines(p)
            c.setFont(font, 8.5)
            c.drawCentredString(x + cw / 2, ny - 4.2 * mm, lines[0])
            c.setFont(font, 7)
            c.drawCentredString(x + cw / 2, ny - 7.8 * mm, lines[1])
            c.drawCentredString(x + cw / 2, ny - 11 * mm, lines[2])
        c.showPage()
    c.save()


APP_PREVIEW_URL = "https://raw.githack.com/jsj2026/fridgemate/feature/barcode-demo-db/index.html"
APP_URL = "https://jsj2026.github.io/fridgemate/"


def render_pdf_phone(products, path, font_path, app_url=APP_PREVIEW_URL):
    """휴대폰 카메라 시험용 큰 바코드 시트 (TC-01). A4, 2열 x 5행, 막대 0.5mm(표준의 약 150%)."""
    from reportlab.graphics.barcode.qr import QrCodeWidget
    from reportlab.graphics.shapes import Drawing
    from reportlab.graphics import renderPDF
    pdfmetrics.registerFont(TTFont("KR", font_path, subfontIndex=0))
    F = "KR"
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle("FridgeMate 휴대폰 바코드 시험지")
    pw, ph = A4

    # 1쪽: 안내 + 앱 QR
    y = ph - 25 * mm
    c.setFont(F, 18); c.drawString(20 * mm, y, "FridgeMate 휴대폰 바코드 시험지 (TC-01)")
    y -= 10 * mm
    c.setFont(F, 10)
    lines = [
        "1. 이 PDF는 반드시 '실제 크기(100%)'로 인쇄하세요. '페이지에 맞춤'은 끄고, 컬러로 인쇄합니다.",
        "2. 휴대폰으로 아래 QR을 찍어 앱을 엽니다. (크롬 또는 사파리, 카메라 권한 허용)",
        "3. 하단 '등록' 탭 > '바코드로 등록'을 누르고 바코드를 네모 칸 안에 맞춥니다.",
        "4. 결과를 각 칸의 기록란에 표시합니다: 인식 성공/실패, 걸린 시간, 화면 값 일치 여부.",
        "5. 청색(소비기한 누락)은 소비기한 칸, 적색(식품명 누락)은 품목명 칸이 빈칸으로 나와야 정상입니다.",
        "6. 합격 기준: 100개 중 90개 이상 인식(NFR-REL-001), 인식 시간 p95 3초 이내(NFR-PERF-002).",
        "7. 실내 조명, 휴대폰 2종(안드로이드 크롬 1, 아이폰 사파리 1)으로 각각 시험합니다.",
    ]
    for ln in lines:
        c.drawString(20 * mm, y, ln); y -= 7 * mm
    y -= 4 * mm
    qr = QrCodeWidget(app_url)
    b = qr.getBounds(); size = 55 * mm
    d = Drawing(size, size, transform=[size / (b[2] - b[0]), 0, 0, size / (b[3] - b[1]), 0, 0])
    d.add(qr)
    renderPDF.draw(d, c, 20 * mm, y - size)
    c.setFont(F, 10)
    c.drawString(80 * mm, y - 12 * mm, "앱 시험 주소 (PR #44 미리보기):")
    c.setFont("Helvetica", 7.5); c.drawString(80 * mm, y - 18 * mm, app_url)
    c.setFont(F, 9)
    c.drawString(80 * mm, y - 26 * mm, "PR이 main에 합쳐진 뒤에는 정식 주소를 쓰세요:")
    c.setFont("Helvetica", 9); c.drawString(80 * mm, y - 32 * mm, APP_URL)
    y -= size + 12 * mm
    c.setFont(F, 11); c.drawString(20 * mm, y, "색 구분"); y -= 8 * mm
    for key, label in (("NORMAL", "흑색 = 정상 80개 (모든 칸 자동 입력)"),
                       ("MISSING_EXPIRY", "청색 = 소비기한 누락 10개 (소비기한 직접 입력)"),
                       ("MISSING_NAME", "적색 = 식품명 누락 10개 (품목명 직접 입력)")):
        c.setFillColor(COLOR_MAP[key]["hex"]); c.rect(20 * mm, y - 1 * mm, 8 * mm, 4 * mm, stroke=0, fill=1)
        c.setFillColorRGB(0, 0, 0); c.setFont(F, 10); c.drawString(32 * mm, y, label); y -= 7 * mm
    y -= 4 * mm
    c.setFont(F, 9)
    c.drawString(20 * mm, y, "시험자: ____________   기종/브라우저: ______________________   날짜: ____________")
    y -= 7 * mm
    c.drawString(20 * mm, y, "모든 바코드는 시험용 가상 번호(200으로 시작)이며 실제 상품이 아닙니다.")
    c.showPage()

    # 2쪽~: 바코드 (2열 x 5행 = 쪽당 10개)
    cols, rows = 2, 5
    mx, mtop, mbot = 10 * mm, 16 * mm, 10 * mm
    cw = (pw - 2 * mx) / cols
    ch = (ph - mtop - mbot) / rows
    module = 0.5 * mm
    bar_h = 22 * mm
    pages = (len(products) + cols * rows - 1) // (cols * rows)
    for pi, start in enumerate(range(0, len(products), cols * rows)):
        c.setFont(F, 9); c.setFillColorRGB(0, 0, 0)
        c.drawString(mx, ph - 10 * mm, "FridgeMate 휴대폰 시험용 바코드 · 실제 크기(100%) 컬러 인쇄 · "
                     "흑색=정상 · 청색=소비기한 누락 · 적색=식품명 누락")
        c.drawRightString(pw - mx, ph - 10 * mm, f"{pi + 1}/{pages}")
        for k, p in enumerate(products[start:start + cols * rows]):
            col, row = k % cols, k // cols
            x = mx + col * cw
            y0 = ph - mtop - (row + 1) * ch
            c.setStrokeColorRGB(0.75, 0.75, 0.75); c.setLineWidth(0.4)
            c.rect(x + 1.5 * mm, y0 + 1.5 * mm, cw - 3 * mm, ch - 3 * mm)
            color = COLOR_MAP[p["testCase"]]["hex"]
            idx = start + k + 1
            c.setFont(F, 8); c.setFillColorRGB(0.35, 0.35, 0.35)
            c.drawString(x + 4 * mm, y0 + ch - 6 * mm, f"No.{idx:03d}")
            c.drawRightString(x + cw - 4 * mm, y0 + ch - 6 * mm, COLOR_MAP[p["testCase"]]["name"] + " · " + p["testCase"])
            bits = ean13_modules(p["barcode"])
            bw = 95 * module
            bx = x + (cw - bw) / 2
            by = y0 + ch - 8 * mm - bar_h
            c.setFillColor(color)
            for i, bit in enumerate(bits):
                if bit == "1":
                    ext = 1.5 * mm if i in GUARD else 0
                    c.rect(bx + i * module, by - ext, module, bar_h + ext, stroke=0, fill=1)
            code = p["barcode"]
            c.setFont("Helvetica", 11)
            ny = by - 4.6 * mm
            c.drawRightString(bx - 1 * mm, ny, code[0])
            c.drawCentredString(bx + 24 * module, ny, code[1:7])
            c.drawCentredString(bx + 71 * module, ny, code[7:])
            l1, l2, l3 = label_lines(p)
            c.setFont(F, 10); c.drawCentredString(x + cw / 2, ny - 5.2 * mm, l1)
            c.setFont(F, 8); c.drawCentredString(x + cw / 2, ny - 9.2 * mm, l2 + " · " + l3)
            c.setFillColorRGB(0.25, 0.25, 0.25); c.setFont(F, 7.5)
            c.drawCentredString(x + cw / 2, y0 + 3.6 * mm, "인식 □성공 □실패   시간 ____초   화면 값 □일치 □불일치")
        c.showPage()
    c.save()


def main(out):
    products, answers = build_products()
    for sub in ("data", "test", "images", "print"):
        os.makedirs(os.path.join(out, sub), exist_ok=True)

    db = {
        "schemaVersion": SCHEMA_VERSION,
        "generatedAt": GENERATED_AT,
        "source": "FridgeMate 팀 자체 가상 데이터 (실제 상품·브랜드 아님, NFR-OSS-005)",
        "expiryRule": ("소비기한 = demoExpiryDate가 있으면 그 날짜, 없으면 등록일(createdAt) + shelfLifeDays일. "
                       "둘 다 null이면 소비기한 누락으로 보고 직접 입력을 안내한다 (FUN-010, FUN-015: 자동 대체 금지)."),
        "colorMap": COLOR_MAP,
        "count": {g: sum(1 for p in products if p["testCase"] == g) for g in COLOR_MAP},
        "products": products,
    }
    with open(os.path.join(out, "data", "demo-products.json"), "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)
        f.write("\n")

    cols = list(products[0].keys())
    with open(os.path.join(out, "data", "demo-products.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for p in products:
            w.writerow({k: ("null" if v is None else v) for k, v in p.items()})

    with open(os.path.join(out, "test", "answer-key.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(answers[0].keys()))
        w.writeheader()
        w.writerows(answers)

    font_path = find_font()
    for p in products:
        render_png(p, os.path.join(out, "images", f"{p['barcode']}.png"), font_path)
    render_pdf(products, os.path.join(out, "print", "barcode-sheet.pdf"), font_path)
    render_pdf_phone(products, os.path.join(out, "print", "barcode-phone-test.pdf"), font_path)
    print(f"완료: {len(products)}개 -> {out}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "out")
