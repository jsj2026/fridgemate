#!/usr/bin/env python3
"""가상 바코드 DB 검증: 필드 규칙 + 이미지 디코딩(흑백 변환 후 스캔라인 판독)."""
import json
import os
import sys

from PIL import Image

L = ["0001101", "0011001", "0010011", "0111101", "0100011",
     "0110001", "0101111", "0111011", "0110111", "0001011"]
G = [s.translate(str.maketrans("01", "10"))[::-1] for s in L]
R = [s.translate(str.maketrans("01", "10")) for s in L]
PAR = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG",
       "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"]


def check_digit_ok(c):
    s = sum(int(x) * (3 if i % 2 else 1) for i, x in enumerate(c[:12]))
    return (10 - s % 10) % 10 == int(c[12])


def decode_row(px):
    # px: 회색조 값 리스트. 밝기 128 미만을 막대로 판단
    bits = [1 if v < 128 else 0 for v in px]
    start = bits.index(1)
    end = len(bits) - bits[::-1].index(1)
    span = bits[start:end]
    mod = len(span) / 95
    m = "".join(str(span[int((i + 0.5) * mod)]) for i in range(95))
    if m[:3] != "101" or m[45:50] != "01010" or m[92:] != "101":
        return None
    left, par = "", ""
    for k in range(6):
        s = m[3 + 7 * k: 10 + 7 * k]
        if s in L:
            left += str(L.index(s)); par += "L"
        elif s in G:
            left += str(G.index(s)); par += "G"
        else:
            return None
    right = ""
    for k in range(6):
        s = m[50 + 7 * k: 57 + 7 * k]
        if s not in R:
            return None
        right += str(R.index(s))
    if par not in PAR:
        return None
    return str(PAR.index(par)) + left + right


def main(out):
    db = json.load(open(os.path.join(out, "data", "demo-products.json"), encoding="utf-8"))
    ps = db["products"]
    errs = []
    codes = [p["barcode"] for p in ps]
    if len(ps) != 100: errs.append(f"개수 {len(ps)}")
    if len(set(codes)) != 100: errs.append("바코드 중복")
    cnt = {}
    for p in ps:
        c = p["barcode"]; t = p["testCase"]
        cnt[t] = cnt.get(t, 0) + 1
        if not (len(c) == 13 and c.isdigit() and check_digit_ok(c)): errs.append(f"{c} 체크디지트")
        if p["storageType"] not in ("냉장", "냉동", "실온"): errs.append(f"{c} storageType")
        if p["isDemo"] is not True: errs.append(f"{c} isDemo")
        if t == "NORMAL" and (not p["productName"] or p["shelfLifeDays"] is None):
            errs.append(f"{c} 정상인데 누락")
        if t == "MISSING_EXPIRY" and (p["demoExpiryDate"] is not None or p["shelfLifeDays"] is not None or not p["productName"]):
            errs.append(f"{c} 소비기한 그룹 규칙")
        if t == "MISSING_NAME" and (p["productName"] is not None or p["shelfLifeDays"] is None):
            errs.append(f"{c} 식품명 그룹 규칙")
        for k, v in p.items():
            if v == "": errs.append(f"{c} {k} 빈 문자열(null 사용)")
    if cnt != {"NORMAL": 80, "MISSING_EXPIRY": 10, "MISSING_NAME": 10}: errs.append(f"그룹 수 {cnt}")

    ok_png = 0
    for c in codes:
        img = Image.open(os.path.join(out, "images", c + ".png")).convert("L")
        row = [img.getpixel((x, 120)) for x in range(img.width)]
        if decode_row(row) == c: ok_png += 1
        else: errs.append(f"{c} PNG 판독 실패")
    print("그룹:", cnt)
    print(f"PNG 판독: {ok_png}/100")
    print("오류:", errs or "없음")
    return 0 if not errs else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
