# Configuration Status (형상관리 · Baseline Index)

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.3 |
| 관리 | 이정남 |
| 기준일 | 2026-12-12 (앱 v1.5.0, PR #63) |
| 규칙 | 모든 변경은 Issue → Branch → PR → 리뷰 → Merge로 반영한다. 베이스라인으로 확정한 문서를 바꿀 때는 Change Issue를 먼저 등록하고, 문서의 변경 이력과 이 표를 함께 고친다. |

## 1. 베이스라인 현황

지침서의 단계별 베이스라인(BL-L0\~L6)에 맞춰 관리한다.

| 베이스라인 | 단계 | 포함 형상 항목 | 확정 근거 | 상태 |
| --- | --- | --- | --- | --- |
| BL-L0 | 계획 | 프로젝트 정의서 v1.0, 추진계획서 v1.0 | PR #19, 10/23 중간과제 제출 → 12/12 최종 보완본 | 확정 |
| BL-L1 | ConOps | 운용개념서 v1.1, User Class, Use Case·시나리오 v1.1 | PR #16, #19, 10/23 제출 → 12/12 최종 보완본 (CR-03·04 반영) | 확정 |
| BL-L2 | 요구사항 | 시스템·소프트웨어 요구사항 명세서 v1.4, 요구사항 관리표 v1.4 | PR #15, #17, #19, 10/23 제출 → v1.1(PR #43, AI 교차 리뷰), v1.2(12/6, CR-03·04), v1.3(12/12, CR-05 구글 캘린더), v1.4(12/12, CR-06) | 확정 |
| BL-L3 | 아키텍처 | 체계 구성도 v1.1, 인터페이스 정의서 v1.2, ADR-001\~009 | PR #23(v0.1), PR #37(v1.0, Issue #33), 12/6 ICD v1.1(CHG-01), 12/12 최종 | 확정 (태그 `baseline-arch-v1.0`) |
| BL-L4C | 모듈 C | MOD-C 설계서 v1.1, 공통 기반·목록·레시피·시연 데이터 코드, sw.js | PR #20\~#22, #39, #48, #50, #51, #55 | 구현 완료, 자동 시험 49/49 Pass (12/12) |
| BL-L4B | 모듈 B | MOD-B 설계서 v1.1, 처리·알림·설정·백업·구글 캘린더 코드, 단위시험 기록 | PR #26\~#29, #46, #52, #56, #58 | 구현 완료, 단위시험 33/33 Pass |
| BL-L4A | 모듈 A | MOD-A 설계서, 등록·바코드 코드, 가상 상품 DB | PR #24(설계), #44(바코드) | 바코드 구현 완료, OCR R2 이월 (CR-04) |
| BL-L5 | 통합 | 통합 시험 기록 v1.1 | PR #36, #47, 12/6 | 확정 (Step-1\~3, 배포 확인 Pass) |
| BL-L6 | 검증·수락 | 검증·수락 기록 v1.0 | PR #47, 12/6 | 확정 (AT 3/3 Pass) |
| FINAL | 종료 | 제출 자료 목록, 향후 과제, 최종보고서(각자), Final RTM | PR #59, 12/16 업로드 | 진행 중 |

## 2. 형상 항목 목록

| 구분 | 형상 항목 | 위치 | 현재 버전 | 담당 |
| --- | --- | --- | --- | --- |
| 계획 | 프로젝트 정의서 | docs/conops/project-definition.md | v1.0 (최종 보완) | 이정남 |
| 계획 | 추진계획서 | docs/project-management/project-plan.md | v1.0 (최종 보완) | 이정남 |
| ConOps | 운용개념서 | docs/conops/operational-concept-description.md | v1.1 (최종 보완) | 팀 (보완 이정남) |
| ConOps | Use Case·시나리오 | docs/usecase/usecase-scenarios-diagram.md | v1.1 (최종 보완) | 팀 (보완 이정남) |
| 요구사항 | 요구사항 명세서 | docs/requirements/system-software-requirements-specification.md | v1.3 | 팀 (관리 이정남) |
| 요구사항 | 요구사항 관리 (Master RTM 기준표) | docs/common/requirement-register.md | v1.3 | 이정남 |
| 아키텍처 | 체계 구성도 (+ 그림 원본 HTML) | docs/architecture/system-configuration.md, .png, -source.html | v1.1 | 이정남 |
| 아키텍처 | 인터페이스 정의서 | docs/architecture/interface-definition.md | v1.2 | 이정남 |
| 아키텍처 | 아키텍처 결정 기록 | docs/adr/ | ADR-001\~005 (OSS 선정), ADR-006\~009 (설계·범위) | 이지선 / 이정남 |
| 설계 | MOD-A 설계서 | docs/design/module-register-ocr.md | v1.1 | 이석환 |
| 설계 | MOD-B 설계서, 구글 캘린더 설계 | docs/design/module-notify-backup.md, google-calendar-integration.md | v1.1 | 이지선 |
| 설계 | MOD-C 설계서 | docs/design/module-core-list-recipe.md | v1.1 | 이정남 |
| 설계 | 구현 자료 개요 | docs/design/implementation-overview.md | v1.0 | 이정남 |
| OSS | 평가기준, 상세평가 | docs/oss-evaluation/ | v0.1 | 이지선 |
| 시험 | 단위시험 기록 MOD-C / MOD-B | docs/test/unit-test-record-mod-c.md, unit-test-record-mod-b.md | v1.0 | 이정남 / 이지선 |
| 시험 | 통합 시험 기록 | docs/integration/integration-test-record.md | v1.1 | 이정남 |
| 시험 | 검증·인수 기록 | docs/verification/verification-acceptance-record.md | v1.0 | 이정남 |
| 시험 | 자동 시험 스크립트 | tools/test/run_tests.py, run_tests_mod_b.py | main | 이정남 / 이지선 |
| 관리 | 형상관리 (이 문서) / 진행 관리 / AI 공통 지시문 | docs/common/ | v1.2 / v1.1 / v1.0 | 이정남 |
| 종료 | 제출 자료 목록, 향후 과제 | docs/final/ | v1.0 | 이정남 / 이석환 |
| 코드 | 공통 기반·목록·레시피·시연 데이터·오프라인 | js/common/*, js/list.js, js/recipe.js, js/demo.js, sw.js, css/, data/foods.js, data/recipes.js, index.html | main (앱 v1.4.1) | 이정남 |
| 코드 | 처리·알림·설정·백업·구글 캘린더 | js/process.js, js/alert.js, js/settings.js, js/backup.js, js/gcal.js | main | 이지선 |
| 코드 | 등록·바코드 (OCR은 R2 빈 틀) | js/register.js, js/barcode.js, js/ocr.js, js/vendor/zxing/, data/demo-products.json | main | 이석환 |
| 시연 자료 | 가상 바코드 DB·라벨, 시험 화면 | demo/ | main | 이석환 |
| 배포 | GitHub Pages | https://jsj2026.github.io/fridgemate/ | main 자동 배포 | 이정남 |

## 3. Git 태그 (베이스라인 표시)

태그는 "이 시점의 저장소가 기준선이다"를 표시하는 이름표다. 나중에 `git checkout 태그이름`이나 GitHub [Tags](https://github.com/jsj2026/fridgemate/tags) 화면에서 그 시점 상태를 그대로 볼 수 있다. 12/12 이정남이 등록했다.

| 태그 | 커밋 | 대상 |
| --- | --- | --- |
| `baseline-req-v1.0` | `3ef4269` (PR #19 머지, 10/22) | 중간 제출본 (BL-L0\~L2) — **등록 완료** |
| `baseline-arch-v1.0` | `bad0316` (PR #37 머지, 11/29) | 아키텍처 v1.0 (BL-L3) — **등록 완료** |
| `release-r1` | `c2bd31e` (PR #63 머지, 12/12) | R1 최종 제출, 앱 v1.5.0 (BL-L4\~L6) — **등록 완료** |

## 4. 변경 요청·결함 (GitHub Issue)

| Issue | 종류 | 내용 | 상태 |
| --- | --- | --- | --- |
| [#30](https://github.com/jsj2026/fridgemate/issues/30) | Defect | 알림 필터·일괄 처리가 목록과 연결되지 않음 | 수정 (PR #39), 재시험 Pass |
| [#31](https://github.com/jsj2026/fridgemate/issues/31) | Defect | 알림 요약 화면 스타일 누락 | 수정 (PR #39), 재시험 Pass |
| [#32](https://github.com/jsj2026/fridgemate/issues/32) | Change | "유통기한" → "소비기한" 문구 통일 | 수정 (PR #39, manifest는 12/6) |
| [#33](https://github.com/jsj2026/fridgemate/issues/33) | Change | 인터페이스 정의서를 실제 코드 기준으로 정정 | Closed (PR #37) |
| [#35](https://github.com/jsj2026/fridgemate/issues/35) | Feature | MOD-A 바코드·OCR 구현 및 앱 연결 | 바코드 PR #44, OCR R2 이월 (CR-04) → 종료 가능 |
| DEF-01 | Defect | 폐기 처리 이력이 '소비'로 저장 (process.js ↔ storage.js 데이터 약속 불일치) | 수정 (PR #46), 재시험 Pass |
| CR-03 | Change | 바코드 R1 범위: 내장 가상 DB·EAN-13, 공개 DB 연동은 R2 | 승인 (PO, 12/6), 명세서 v1.2 반영 |
| CR-04 | Change | 소비기한 OCR R2 이월 | 승인 (PO, 12/6), 명세서 v1.2 반영 |
| [#25](https://github.com/jsj2026/fridgemate/issues/25) | Feature | 수정·삭제, 소비·폐기 처리, 이력 | Closed (PR #26) |
| DEF-B-01 | Defect | 백업 덮어쓰기 확인 창에 지워질 건수가 없음 (MOD-B 단위시험 UT-B-25에서 발견) | 수정 (PR #56), 재시험 Pass |
| DEF-B-02 | Defect | 백업 속 임박 기준일이 범위 밖(99)이면 그대로 저장됨 (MOD-B 단위시험 UT-B-27에서 발견, 원인은 MOD-C storage.js) | 수정 (PR #55, `cleanSettings`), 재시험 Pass |
| CR-05 | Change | 구글 캘린더 연동 사후 변경요청 (FUN-056\~058, DAT-014, INT-013·014), 이메일 저장 제거 — 이지선 | 승인 (PO, 12/12, PR #61), 명세서 v1.3 |
| CR-06 | Change | 앱 개선에서 먼저 구현된 MOD-C 기능 3개를 FUN-059\~061로 등록 | 승인 (PO, 12/12), 명세서 v1.4 |

## 5. 변경 이력

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| v0.1 | 11/1 | 최초 작성 (PR #23) |
| v1.0 | 11/29 | 지침서 BL-L0\~L6 기준으로 베이스라인 정리, 형상 항목·태그 계획·Issue 목록 추가 |
| v1.1 | 12/6 | BL-L2·L3·L4·L5·L6 갱신 (바코드 PR #44, #46, CR-03·04, 시험 기록) |
| v1.2 | 12/12 | 최종: 중간 제출물 보완본·아키텍처 최종판·ADR 반영, 형상 항목 목록을 실제 버전으로 정정(12/6까지 일부 버전이 낡아 있었음), DEF-B-01·02, CR-05 추가 |
| v1.3 | 12/12 | Git 태그 3개 등록(`baseline-req-v1.0`, `baseline-arch-v1.0`, `release-r1`), 3장 "계획" → 실제 커밋 기록 |
