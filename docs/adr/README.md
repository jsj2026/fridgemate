# 아키텍처 결정 기록 (ADR, Architecture Decision Record)

| 항목 | 내용 |
| --- | --- |
| 작성 | 이정남 (PO·통합 담당) |
| 작성일 | 2026-12-12 |
| 근거 | OSS 상세평가 후속 조치 F-5 ([detailed-evaluation.md](../oss-evaluation/detailed-evaluation.md) 5장), Issue #9 |

ADR은 "무엇을 골랐는지"보다 **"왜 그렇게 골랐고, 무엇을 포기했는지"**를 남기는 기록이다. 나중에 결정을 다시 볼 때(R2) 같은 고민을 반복하지 않도록, 당시 맥락·대안·결과를 한 장씩 정리했다. 결정 자체는 이미 문서·PR에 흩어져 있었고, 여기서는 그것을 모아 근거와 함께 남긴다.

| ADR | 결정 | 날짜 | 상태 |
| --- | --- | --- | --- |
| [ADR-001](ADR-001-serverless-pwa.md) | R1은 서버 없는 PWA로 만든다 | 2026-10-15 | 승인 (CR-01) |
| [ADR-002](ADR-002-store-and-events.md) | 모듈 간 통신은 공통 저장소 함수 + 이벤트, 저장은 localStorage | 2026-11-29 | 승인 (D-10) |
| [ADR-003](ADR-003-oss-selection.md) | OSS 선정: ZXing, localStorage, 순수 JS, 직접 작성 sw.js | 2026-12-10 | 승인 (사후 평가) |
| [ADR-004](ADR-004-barcode-demo-db.md) | R1 바코드 상품 정보는 앱 내장 가상 DB로 한다 | 2026-12-06 | 승인 (CR-03) |
| [ADR-005](ADR-005-ocr-to-r2.md) | 소비기한 OCR은 R2로 넘긴다 | 2026-12-06 | 승인 (CR-04) |
