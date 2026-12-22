# 최종 제출 자료 목록 (Submission Index)

| 항목 | 내용 |
| --- | --- |
| 과목 | 오픈소스SW특론 — 기말 평가 (Final Report 업로드 12/16, 개인 발표 12/17) |
| 팀 | FridgeMate (냉장고팀): 이정남(팀장·PO·통합), 이석환, 이지선 |
| 버전 | v1.0 (2026-12-12) |
| 작성 | 이지선·이석환·이정남 |

제출물 1\~4번은 팀원 3명이 **같은 자료**를 제출하고, 5번 Final Report만 **각자 작성**한다. 각자의 Final Report는 이 문서를 가리켜 1\~4번 위치를 안내한다.

**바로 가기:** 앱 https://jsj2026.github.io/fridgemate/ · 저장소 https://github.com/jsj2026/fridgemate (공개)

**학교 사이트 업로드용 PDF (제출물 1·2번, 각자 업로드):** 0 [보완 내역 요약](revision-summary.md) · 1 정의서 · 2 추진계획서 · 3 운용개념서 · 4 Use Case · 5 요구사항명세서 · 6 아키텍처 설계(체계 구성도 + 인터페이스 정의서) · 7 설계·구현 자료(구현 자료 개요 + 모듈 설계서). ADR·OSS 평가 등 나머지는 아래 링크로 본다.

## 1. 중간고사 제출물 보완본

10/23 중간 제출한 5개 문서를 최종 구현 결과에 맞춰 보완했다. 중간 내용은 지우지 않고, 바뀐 곳에 버전 표시와 변경 이력을 남겼다.

| # | 문서 | 중간 제출 | 최종 보완 | 주요 보완 내용 |
| --- | --- | --- | --- | --- |
| 1 | [프로젝트 정의서](../conops/project-definition.md) | v0.2 | **v1.0** | 14장 "최종 결과" 추가 (정량 목표 OBJ-01\~05 결과, 범위 변경 CR-01\~05) |
| 2 | [프로젝트 추진계획서](../project-management/project-plan.md) | v0.2 | **v1.0** | MVP 최종 현황, 모듈 개발 담당, 실제 일정(12/10까지), 위험 최종 상태 |
| 3 | [운용개념기술서 (OCD)](../conops/operational-concept-description.md) | v1.0 | **v1.1** | 바코드 내장 가상 DB(CR-03), OCR R2(CR-04), 저장소 localStorage, 인수 결과 |
| 4 | [Use Case 시나리오·다이어그램](../usecase/usecase-scenarios-diagram.md) | v1.0 | **v1.1** | USE-04 OCR R2, USE-02 관련 Actor·흐름 정정 |
| 5 | [시스템·소프트웨어 요구사항 명세서 (SRS)](../requirements/system-software-requirements-specification.md) | v1.0 | **v1.4** | v1.1 AI 교차 리뷰, v1.2 CR-03·04, v1.3 CR-05 (구글 캘린더, FUN-056\~058), v1.4 CR-06 (FUN-059\~061) |

함께 보는 문서: [User Class 정의서](../conops/user-classes.md), [요구사항 관리표 (Master RTM)](../common/requirement-register.md) v1.4

## 2. 아키텍처 설계 및 설계·구현 자료

| 구분 | 문서·위치 | 버전 |
| --- | --- | --- |
| 체계 구성도 | [system-configuration.md](../architecture/system-configuration.md) (그림 [PNG](../architecture/system-configuration.png), 원본 [HTML](../architecture/system-configuration-source.html)) | v1.1 |
| 인터페이스 정의서 (ICD) | [interface-definition.md](../architecture/interface-definition.md) | v1.2 |
| 아키텍처 결정 기록 (ADR) | [docs/adr/](../adr/README.md) — OSS 선정 5건(바코드, 저장소, 순수 JS, 오프라인, 캘린더 파일), 설계·범위 4건(서버 없는 PWA, 저장소+이벤트, 가상 바코드 DB, OCR R2) | ADR-001\~009 |
| 모듈 설계서 | [MOD-A 등록·바코드](../design/module-register-ocr.md), [MOD-B 처리·알림·설정·백업](../design/module-notify-backup.md), [MOD-C 공통 기반·목록·레시피](../design/module-core-list-recipe.md), [구글 캘린더 연동](../design/google-calendar-integration.md) | v1.1 |
| OSS 평가 | [Long List](../oss-evaluation/oss-long-list.md), [Short List](../oss-evaluation/oss-short-list.md), [평가기준](../oss-evaluation/evaluation-criteria.md), [상세평가](../oss-evaluation/detailed-evaluation.md), [민감도 분석](../oss-evaluation/sensitivity-analysis.md), [최종 선정서](../oss-evaluation/final-oss-selection.md) | v1.0\~1.1 |
| 구현 자료 | [구현 자료 개요](../design/implementation-overview.md) — 파일별 담당·역할·요구사항·PR, 핵심 코드 | v1.0 |
| 구현 소스 | `index.html`, `sw.js`, `js/` (모듈별 파일), `css/`, `data/` (품목 사전 204개, 레시피 42개, 가상 상품 DB 100개) | main |
| 형상·진행 관리 | [형상관리](../common/configuration-status.md) v1.2, [진행 관리](../common/progress-tracker.md) v1.1, [AI 공통 지시문](../common/ai-instructions.md) | |
| AI 리뷰 | [AI 교차 리뷰 (Gemini·Claude)](../review/ai-cross-review-srs4.md) | |
| 향후 과제 | [future-work.md](future-work.md) | v1.0 |

모듈과 파일의 대응은 인터페이스 정의서 2장에 있다.

## 3. 프로그램 실행파일 (GitHub 저장소)

| 항목 | 주소 |
| --- | --- |
| 실행 (앱) | **https://jsj2026.github.io/fridgemate/** — 휴대폰·PC 브라우저에서 바로 실행, 설치 불필요. 설정 탭 "🧪 시연용 데이터 불러오기"를 누르면 샘플 식재료로 시작 |
| GitHub 저장소 | **https://github.com/jsj2026/fridgemate** |
| 열람 권한 | **공개(Public) 저장소**라 로그인 없이 누구나 열람 가능 (tbchoi14@khu.ac.kr 포함) |
| 앱 버전 | v1.5.0 (2026-12-12, R1) — 목록 탭 맨 아래에 표시. 최종 제출 시점은 Git 태그 [`release-r1`](https://github.com/jsj2026/fridgemate/tree/release-r1) |
| 로컬 실행 | 저장소를 받은 뒤 폴더에서 `python -m http.server 8000` → 브라우저에서 `http://localhost:8000` |

## 4. 시험 결과 및 화면 캡처·구동 영상

| 구분 | 문서 | 결과 |
| --- | --- | --- |
| 단위시험 MOD-C (LITE-05C) | [unit-test-record-mod-c.md](../test/unit-test-record-mod-c.md) | Pass |
| 단위시험 MOD-A (LITE-05A) | [unit-test-record-mod-a.md](../test/unit-test-record-mod-a.md) | 32/32 Pass |
| 단위시험 MOD-B (LITE-05B) | [unit-test-record-mod-b.md](../test/unit-test-record-mod-b.md) | 34/34 Pass (결함 2건 수정 후) |
| 바코드 시험 (MOD-A) | [바코드 앱 시험 결과](../../demo/barcode-app-test/바코드_앱_시험결과_2026-12-01.md) | 가상 카메라 100/100, p95 0.94초 |
| 통합시험 (LITE-06) | [integration-test-record.md](../integration/integration-test-record.md) | Step-1\~3, 배포 Pass |
| 검증·인수 (LITE-07) | [verification-acceptance-record.md](../verification/verification-acceptance-record.md) | SYS Pass 11·부분 2·미검증 2, AT 3/3 |
| 자동 시험 재실행 (12/12) | [results-2026-12-12.json](../test/evidence/results-2026-12-12.json) | **49/49 Pass** (단위·통합·배포·인수), MOD-A 32/32, MOD-B 34/34 (v1.5.0 재시험), 자바스크립트 오류 0건 |

**화면 캡처**

- 시험 화면: [`docs/test/evidence/`](../test/evidence/) (시험 ID별 PNG, 구글 캘린더는 `gcal/`)
- 앱 동작 확인: [`demo/app-check/`](../../demo/app-check/)
- 바코드 시험 화면: [`demo/barcode-app-test/screenshots/`](../../demo/barcode-app-test/screenshots/)

**구동 영상:** 이석환 작성 (12/16 전에 링크 추가)

**시험 다시 돌리기:** `pip install playwright && playwright install chromium` 후
`python tools/test/run_tests.py . 결과폴더` (MOD-A는 `run_tests_mod_a.py`, MOD-B는 `run_tests_mod_b.py`)

## 5. Final Report (개인별)

각자 교수님 공지 목차(1. 과제 개요 및 목표 \~ 10. Lesson Learned)로 작성해 12/16까지 업로드한다. 본인이 맡은 역할의 수행 내용을 반드시 포함한다.

| 이름 | 담당 | 제출 |
| --- | --- | --- |
| 이정남 | MOD-C 공통 기반·목록·상태·레시피, PO·Scrum Master, 통합·배포 | 개인 업로드 |
| 이석환 | MOD-A 등록·바코드 | 개인 업로드 |
| 이지선 | MOD-B 처리·알림·설정·백업 | 개인 업로드 |

## 6. 최종 발표 기록

12/17 개인 발표의 질의응답과 교수님 팀 리뷰: [presentation-review.md](presentation-review.md)
