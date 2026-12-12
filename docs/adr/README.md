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
