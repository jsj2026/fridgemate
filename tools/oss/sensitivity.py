"""OSS 평가 점수 계산·민감도 분석 (Issue #8·#9)
입력: docs/oss-evaluation/evaluation-scorecard.csv (평가자 A·B 점수, 0~5점)
출력: 표준 출력에 Markdown 표 (docs/oss-evaluation/sensitivity-analysis.md 5장에 그대로 붙임)
실행: python tools/oss/sensitivity.py [scorecard.csv] [rater]
총점 = Σ(점수 ÷ 5 × 가중치), 가중치 합 100 (교수자 시범과제 #6 샘플 방식)
"""
import csv, sys, random, itertools
from collections import defaultdict

W = {'F': 25, 'A': 15, 'P': 10, 'S': 10, 'L': 15, 'H': 10, 'O': 10, 'E': 5}
NAME = {'F': '기능', 'A': '아키텍처·연동', 'P': '성능·신뢰성', 'S': '보안', 'L': '라이선스', 'H': '건전성', 'O': '운영·배포', 'E': '교육·편의'}
SCEN = {
    '기준 (샘플 가중치)': W,
    '균등 가중치': {k: 12.5 for k in W},
    '기능·성능 중심': {'F': 35, 'A': 15, 'P': 15, 'S': 5, 'L': 10, 'H': 10, 'O': 5, 'E': 5},
    '보안·라이선스 중심': {'F': 20, 'A': 10, 'P': 10, 'S': 20, 'L': 20, 'H': 10, 'O': 5, 'E': 5},
    '운영·유지보수 중심': {'F': 20, 'A': 15, 'P': 10, 'S': 10, 'L': 10, 'H': 15, 'O': 15, 'E': 5},
    '팀 역량·일정 중심': {'F': 20, 'A': 20, 'P': 10, 'S': 10, 'L': 10, 'H': 5, 'O': 10, 'E': 15},
}

def load(path, rater):
    rows = defaultdict(list)
    for r in csv.DictReader(open(path, encoding='utf-8')):
        if r['rater'] != rater or r['gate'] != 'Pass':
            continue
        s = {k: float(v) for k, v in r.items() if k[:2] in {f'{c}_' for c in W}}
        s = {k[0]: v for k, v in s.items()}
        rows[(r['area'], r['area_name'])].append((r['candidate'], s))
    return rows

def compare_raters(path):
    """평가자 A·B 점수 차이가 1점을 넘는 항목(조정 회의 대상)을 출력"""
    sc = defaultdict(dict)
    for r in csv.DictReader(open(path, encoding='utf-8')):
        if r['gate'] == 'Pass':
            sc[(r['area'], r['candidate'])][r['rater']] = {k[0]: float(v) for k, v in r.items() if k[:2] in {f'{c}_' for c in W}}
    pairs = {k: v for k, v in sc.items() if 'A' in v and 'B' in v}
    if pairs:
        diffs = [abs(v['A'][k] - v['B'][k]) for v in pairs.values() for k in W]
        print(f'A·B 비교 {len(diffs)}칸: 같음 {sum(d == 0 for d in diffs)}, 1점 차이 {sum(d == 1 for d in diffs)}, 1점 초과 {sum(d > 1 for d in diffs)}\n')
    if not pairs:
        print('평가자 B 점수가 아직 없음 → 2인 독립 채점 비교 생략\n')
        return
    print('| 영역 | 후보 | 기준 | A | B | 차이 |\n|---|---|---|---:|---:|---:|')
    n = 0
    for (area, c), v in pairs.items():
        for k in W:
            d = abs(v['A'][k] - v['B'][k])
            if d > 1:
                n += 1
                print(f'| {area} | {c} | {NAME[k]} | {v["A"][k]:.0f} | {v["B"][k]:.0f} | {d:.0f} |')
    print(f'\n차이 1점 초과 {n}건 → 근거를 다시 확인하고 조정 회의로 합의 점수를 정한다 (합의 점수는 rater=AB로 기록).\n')

def total(s, w):
    tw = sum(w.values())
    return sum(s[k] / 5 * w[k] for k in w) * 100 / tw

def verdict(t):
    return '우선' if t >= 85 else '적합' if t >= 75 else '조건부' if t >= 65 else '부적합'

def rank(cands, w):
    return sorted(((total(s, w), c) for c, s in cands), reverse=True)

def perturb(w, key, delta):
    """한 기준 가중치를 delta만큼 바꾸고 나머지를 비례 조정해 합 100 유지"""
    nw = dict(w); nw[key] = max(0, w[key] + delta)
    rest = sum(v for k, v in w.items() if k != key)
    for k in w:
        if k != key:
            nw[k] = w[k] * (100 - nw[key]) / rest
    return nw

def main():
    path = sys.argv[1] if len(sys.argv) > 1 else 'docs/oss-evaluation/evaluation-scorecard.csv'
    rater = sys.argv[2] if len(sys.argv) > 2 else 'A'
    data = load(path, rater)
    compare_raters(path)
    random.seed(20261212)
    print(f'평가자 {rater} 점수 기준' + (' (A·B 합의: 차이 1점 이하는 평균, 1점 초과는 조정 회의 결과)' if rater == 'AB' else '') + '\n')
    for (area, an), cands in data.items():
        base = rank(cands, W)
        top = base[0][1]
        print(f'### {area} {an}\n')
        print('| 후보 | ' + ' | '.join(f'{NAME[k]}({W[k]})' for k in W) + ' | 총점 | 판정 |')
        print('|---|' + '---:|' * len(W) + '---:|---|')
        for t, c in base:
            s = dict(cands)[c]
            print(f'| {c} | ' + ' | '.join(f'{s[k]:g}' for k in W) + f' | **{t:.1f}** | {verdict(t)} |')
        if len(base) < 2:
            print('\n후보가 1개라 민감도 분석을 하지 않음 (R2 착수 시 재평가).\n'); continue
        margin = base[0][0] - base[1][0]
        print(f'\n1위 **{top}** ({base[0][0]:.1f}점), 2위 {base[1][1]} ({base[1][0]:.1f}점), 차이 {margin:.1f}점\n')
        # (1) 시나리오
        print('| 가중치 시나리오 | 1위 | 2위 | 1·2위 차이 |\n|---|---|---|---:|')
        for name, w in SCEN.items():
            r = rank(cands, w)
            print(f'| {name} | {r[0][1]} ({r[0][0]:.1f}) | {r[1][1]} ({r[1][0]:.1f}) | {r[0][0]-r[1][0]:.1f} |')
        # (2) 한 기준 ±5·±10
        flips = []
        for k, d in itertools.product(W, (-10, -5, 5, 10)):
            r = rank(cands, perturb(W, k, d))
            if r[0][1] != top:
                flips.append(f'{NAME[k]} {d:+d} → {r[0][1]}')
        print(f'\n- 한 기준 가중치 ±5·±10점 변경 (32가지): 1위 바뀜 {len(flips)}건' + (f' ({"; ".join(flips)})' if flips else ''))
        # (3) 무작위 가중치
        n, keep, wins = 10000, 0, defaultdict(int)
        for _ in range(n):
            w = {k: v * random.uniform(0.5, 1.5) for k, v in W.items()}
            r = rank(cands, w)
            wins[r[0][1]] += 1
        print(f'- 무작위 가중치 10,000회 (각 가중치 ×0.5\\~1.5): ' + ', '.join(f'{c} {wins[c]/n*100:.1f}%' for c, _ in sorted(wins.items(), key=lambda x: -x[1])))
        # (4) 점수 변화 (평가자 편차)
        s1, s2 = dict(cands)[top], dict(cands)[base[1][1]]
        need = None
        for m in range(1, 9):
            best = 0
            ks = sorted(W, key=lambda k: -W[k])
            # 1위 점수를 m개 기준에서 1점 내리고(가중치 큰 순), 2위는 그대로일 때
            down = sum(W[k] / 5 for k in ks[:m] if s1[k] > 0)
            if down > margin:
                need = m; break
        print(f'- 점수 편차: 1위가 바뀌려면 1위 후보의 점수를 가중치 큰 기준부터 **{need}개 기준에서 1점씩** 낮춰야 함 (1점 = 가중치÷5점)\n')

if __name__ == '__main__':
    main()
