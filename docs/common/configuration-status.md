# Configuration Status (형상관리 · Baseline Index)

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.0 |
| 관리 | 이정남 |
| 기준일 | 2026-11-29 |
| 규칙 | 모든 변경은 Issue → Branch → PR → 리뷰 → Merge로 반영한다. 베이스라인으로 확정한 문서를 바꿀 때는 Change Issue를 먼저 등록하고, 문서의 변경 이력과 이 표를 함께 고친다. |

## 1. 베이스라인 현황

지침서의 단계별 베이스라인(BL-L0\~L6)에 맞춰 관리한다.

| 베이스라인 | 단계 | 포함 형상 항목 | 확정 근거 | 상태 |
| --- | --- | --- | --- | --- |
| BL-L0 | 계획 | 프로젝트 정의서, 추진계획서 (v0.2) | PR #19, 10/23 중간과제 제출 | 확정 |
| BL-L1 | ConOps | 운용개념서, User Class, Use Case·시나리오 | PR #16, #19, 10/23 제출 | 확정 |
| BL-L2 | 요구사항 | 시스템·소프트웨어 요구사항 명세서, 요구사항 추적표 | PR #15, #17, #19, 10/23 제출 | 확정 |
| BL-L3 | 아키텍처 | 체계 구성도 v1.0, 인터페이스 정의서 v1.0 | PR #23(v0.1), PR #37(v1.0, Issue #33) | 확정 (태그 예정) |
| BL-L4C | 모듈 C | MOD-C 설계서, 공통 기반·목록·레시피 코드 | PR #20, #21, #22, #37 | 구현 완료 (정렬·검색 보완 필요) |
| BL-L4B | 모듈 B | MOD-B 설계서, 처리·알림·설정·백업 코드 | PR #26\~#29 (이정남 승인), #37 | 구현 완료 |
| BL-L4A | 모듈 A | MOD-A 설계서, 등록·바코드·OCR 코드 | PR #24(설계, 이지선 승인) | **구현 중 (#35)** |
| BL-L5 | 통합 | 통합 시험 기록 v0.1 | PR #36 | 진행 중 (Step-1 완료) |
| BL-L6 | 검증·수락 | 검증·수락 기록 | - | 예정 |
| FINAL | 종료 | 최종보고서, Final RTM | - | 예정 |

## 2. 형상 항목 목록

| 구분 | 형상 항목 | 위치 | 현재 버전 | 담당 |
| --- | --- | --- | --- | --- |
| 계획 | 프로젝트 정의서 | docs/conops/project-definition.md | v0.2 | 이정남 |
| 계획 | 추진계획서 | docs/project-management/project-plan.md | v0.2 | 이정남 |
| ConOps | 운용개념서 | docs/conops/operational-concept-description.md | v1.0 (중간과제) | 팀 |
| ConOps | Use Case·시나리오 | docs/usecase/usecase-scenarios-diagram.md | v1.0 (중간과제) | 팀 |
| 요구사항 | 요구사항 명세서 | docs/requirements/system-software-requirements-specification.md | v1.0 (중간과제) | 팀 |
| 요구사항 | 요구사항 관리 (Master RTM 기준표) | docs/common/requirement-register.md | v1.0 | 이정남 |
| 아키텍처 | 체계 구성도 | docs/architecture/system-configuration.md, .png | v1.0 | 이정남 |
| 아키텍처 | 인터페이스 정의서 | docs/architecture/interface-definition.md | v1.0 | 이정남 |
| 설계 | MOD-A 설계서 | docs/design/module-register-ocr.md | v1.0 | 이석환 |
| 설계 | MOD-B 설계서 | docs/design/module-notify-backup.md | v1.0 | 이지선 |
| 설계 | MOD-C 설계서 | docs/design/module-core-list-recipe.md | v1.0 | 이정남 |
| 시험 | 통합 시험 기록 | docs/integration/integration-test-record.md | v0.1 | 이정남 |
| 관리 | 형상관리 (이 문서) / 진행 관리 / AI 공통 지시문 | docs/common/ | v1.0 | 이정남 |
| 코드 | 공통 기반·목록·레시피 | js/common/*, js/list.js, js/recipe.js, css/, data/, index.html | main | 이정남 |
| 코드 | 처리·알림·설정·백업 | js/process.js, js/alert.js, js/settings.js, js/backup.js | main | 이지선 |
| 코드 | 등록·바코드·OCR | js/register.js, js/barcode.js, js/ocr.js | main (바코드·OCR 빈 틀) | 이석환 |
| 배포 | GitHub Pages | https://jsj2026.github.io/fridgemate/ | main 자동 배포 | 이정남 |

## 3. Git 태그 계획

| 태그 | 시점 | 대상 |
| --- | --- | --- |
| `baseline-req-v1.0` | 등록 예정 | 10/23 제출 시점 커밋 (BL-L0\~L2) |
| `baseline-arch-v1.0` | 등록 예정 | PR #37 머지 커밋 (BL-L3) |
| `release-r1` | 통합·검증 완료 후 | 최종 제출 코드 (BL-L5\~L6) |

## 4. 변경 요청·결함 (GitHub Issue)

| Issue | 종류 | 내용 | 상태 |
| --- | --- | --- | --- |
| [#30](https://github.com/jsj2026/fridgemate/issues/30) | Defect | 알림 필터·일괄 처리가 목록과 연결되지 않음 | Open |
| [#31](https://github.com/jsj2026/fridgemate/issues/31) | Defect | 알림 요약 화면 스타일 누락 | Open |
| [#32](https://github.com/jsj2026/fridgemate/issues/32) | Change | "유통기한" → "소비기한" 문구 통일 | Open |
| [#33](https://github.com/jsj2026/fridgemate/issues/33) | Change | 인터페이스 정의서를 실제 코드 기준으로 정정 | Closed (PR #37) |
| [#35](https://github.com/jsj2026/fridgemate/issues/35) | Feature | MOD-A 바코드·OCR 구현 및 앱 연결 | Open |
| [#25](https://github.com/jsj2026/fridgemate/issues/25) | Feature | 수정·삭제, 소비·폐기 처리, 이력 | Closed (PR #26) |

## 5. 변경 이력

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| v0.1 | 11/1 | 최초 작성 (PR #23) |
| v1.0 | 11/29 | 지침서 BL-L0\~L6 기준으로 베이스라인 정리, 형상 항목·태그 계획·Issue 목록 추가 |
