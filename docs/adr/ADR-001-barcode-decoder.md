# ADR-001 바코드 디코더: BarcodeDetector + ZXing

| 항목 | 내용 |
|---|---|
| 상태 | **승인** (2026-12-12, 이지선 — 역할 조정으로 PO 결정 대행) |
| 일자 | 2026-12-12 |
| 관련 | [Issue #9] · [최종선정서](../oss-evaluation/final-oss-selection.md) · [상세평가표](../oss-evaluation/detailed-evaluation.md) 7.3장(합의 점수)· 6.1장 · 요구사항 FUN-007, INT-002, NFR-REL-001, NFR-PERF-002 |
| 작성 / 결정자 | 이지선 / 이지선 (역할 조정으로 PO 결정 대행) |

## 배경 (Context)

iPhone Safari에는 브라우저 BarcodeDetector가 없어 모든 기기에서 EAN-13을 읽으려면 OSS 디코더가 필요하다. Short List 4개 중 html5-qrcode는 README의 "PR을 받지 않는 유지보수 모드" 공지로 Gate G6에서 탈락했다. ZXing도 README가 "Maintenance Mode Only"(기여 패치만 반영)라 G6 조건부 통과다.

## 결정 (Decision)

BarcodeDetector가 있으면 그것을 쓰고, 없으면 **ZXing(`@zxing/library` 0.23.0, Apache-2.0)**을 지연 로드한다 (현재 구현 유지).

## 검토한 대안

| 후보 | 총점 | 채택하지 않은 이유 |
|---|---:|---|
| Quagga2 | 81.5 | 미시험, 설정 부담 → **대체 후보 1순위** |
| zxing-wasm | 77.5 | 미시험, ESM·WASM 경로·캐시 설정 필요 → 대체 후보 2순위 |
| html5-qrcode | - | Gate G6 탈락 |

## 결과 (Consequences)

- 좋아지는 점: PoC(가상 라벨 100/100, p95 0.94초)로 검증된 경로를 그대로 쓴다. 합의 점수 89.0(2위와 7.5점 차), 가중치·평가자(A·B·합의)가 바뀌어도 1위가 유지된다. v1.4.3부터 설치 때 미리 저장되어 오프라인 첫 스캔도 가능(DEF-02 해결).
- 나빠지는 점·위험: ZXing에 새 기능·적극적 보안 대응을 기대하기 어렵다. 설치 용량이 356KB 늘었다 (D-3).

## 전환조건 (Revisit)

① 휴대폰 실측 TC-01에서 ZXing 경로 인식률 90% 미만 또는 p95 3초 초과 ② High 이상 취약점 공개 후 30일 안에 패치 없음 ③ 마지막 릴리스가 18개월을 넘김(2027-10-29 이후) → Quagga2·zxing-wasm PoC 후 점수 높은 쪽으로 교체
