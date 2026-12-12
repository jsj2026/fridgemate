# 아키텍처 결정 기록 (ADR)

OSS 선정 결과를 결정 단위로 남긴다 (Issue #9). 형식: 배경 → 결정 → 검토한 대안 → 결과 → 전환조건.

| ADR | 결정 | 상태 |
|---|---|---|
| [ADR-001](ADR-001-barcode-decoder.md) | 바코드: BarcodeDetector + ZXing 0.23.0 | 승인 |
| [ADR-002](ADR-002-local-storage.md) | 저장소: localStorage | 승인 |
| [ADR-003](ADR-003-ui-vanilla-js.md) | 화면: 순수 JS | 승인 |
| [ADR-004](ADR-004-offline-service-worker.md) | 오프라인: 직접 작성 sw.js 유지 (Workbox 전환조건부) | 승인 |
| [ADR-005](ADR-005-calendar-ics.md) | 캘린더 파일: 직접 구현 유지 | 승인 |

상태가 바뀌면(승인·폐기·대체) 해당 파일의 상태 칸과 이 표를 함께 고친다. 결정을 뒤집을 때는 기존 ADR을 지우지 않고 새 ADR을 만들어 "대체됨(ADR-00x)"으로 표시한다.

## 설계·범위 결정 (ADR-006\~009)

OSS 선정(ADR-001\~005) 외에, 시스템 구조와 범위를 정한 결정을 같은 형식으로 남긴다. 결정은 이미 문서·PR에 흩어져 있었고, 여기서 근거·포기한 대안과 함께 모았다. (작성: 이지선·이석환·이정남, 2026-12-12)

| ADR | 결정 | 날짜 | 상태 |
|---|---|---|---|
| [ADR-006](ADR-006-serverless-pwa.md) | R1은 서버 없는 PWA로 만든다 | 2026-10-15 | 승인 (CR-01) |
| [ADR-007](ADR-007-store-and-events.md) | 모듈 간 통신은 공통 저장소 함수 + 이벤트로만 | 2026-11-29 | 승인 (D-10) |
| [ADR-008](ADR-008-barcode-demo-db.md) | R1 바코드 상품 정보는 앱 내장 가상 DB로 한다 | 2026-12-06 | 승인 (CR-03) |
| [ADR-009](ADR-009-ocr-to-r2.md) | 소비기한 OCR은 R2로 넘긴다 | 2026-12-06 | 승인 (CR-04) |
