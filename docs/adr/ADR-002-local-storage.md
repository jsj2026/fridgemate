# ADR-002 단말 저장소: localStorage

| 항목 | 내용 |
|---|---|
| 상태 | **승인** (2026-12-12, 이지선 — 역할 조정으로 PO 결정 대행) |
| 일자 | 2026-12-12 |
| 관련 | [Issue #9] · [최종선정서](../oss-evaluation/final-oss-selection.md) · [상세평가표](../oss-evaluation/detailed-evaluation.md) 7.3장(합의 점수)· 6.2장 · 요구사항 INT-005, NFR-REL-004·005, SYS-014, NFR-PERF-003 |
| 작성 / 결정자 | 이지선 / 이지선 (역할 조정으로 PO 결정 대행) |

## 배경 (Context)

R1은 서버가 없고 데이터를 기기에만 저장한다(SYS-014). `FM.store`가 localStorage 키 `fm.v1` 하나에 JSON으로 저장하며 동기 API다. localForage는 마지막 릴리스가 2021-08-18이라 "18개월 이내 Release"(G6)를 충족하지 못해 탈락했다.

## 결정 (Decision)

**localStorage(웹 표준)**를 유지한다.

## 검토한 대안

| 후보 | 총점 | 채택하지 않은 이유 |
|---|---:|---|
| idb | 82.5 | 비동기 전환으로 3개 모듈 호출부 수정 → **대체 후보** |
| IndexedDB 직접 | 82.5 | API 복잡, 비동기 전환 |
| Dexie.js | 80.0 | 비동기 전환, NOTICE 관리 |
| localForage | - | Gate G6 탈락 (18개월 기준) |

## 결과 (Consequences)

- 좋아지는 점: 외부 의존성 0, UT-C-15(300건 246ms)·UT-B-26(백업 100% 일치) 통과.
- 나빠지는 점·위험: 약 5MiB 한도, 브라우저 저장공간 정리 시 삭제 가능 → 백업 기능으로 완화. 운용개념서 5.2절의 "IndexedDB" 표기는 v1.0.1에서 정정함.

## 전환조건 (Revisit)

① 저장 데이터 2MB 초과 또는 `QuotaExceededError` 보고 ② R2 가족 공유·동기화 착수 ③ 사진 저장 추가 → idb로 전환 (`FM.store`를 Promise API로 바꾸는 CR 필요)
