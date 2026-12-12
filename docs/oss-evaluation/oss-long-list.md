# FridgeMate OSS 검색 결과 및 Long List

| 항목 | 내용 |
| --- | --- |
| 문서 | OSS 후보 조사서 (Long List) |
| 관련 Issue | [Issue #7] 계층별 필요 기능 및 OSS 후보군(Long List) 도출 (PBI-08) — 강의 실습 구조의 #6 "계층별 OSS 검색·Long List"에 해당 |
| 입력 문서 | [요구사항 명세서 v1.3](../requirements/system-software-requirements-specification.md), [체계 구성도](../architecture/system-configuration.md), [인터페이스 정의서](../architecture/interface-definition.md) |
| 후속 문서 | [Short List](oss-short-list.md) → [평가기준서](evaluation-criteria.md) → [상세평가표](detailed-evaluation.md) → [최종선정서](final-oss-selection.md) |
| 작성 / 검토 / 승인 | 이지선 (역할 조정으로 [Issue #7] 담당 업무 수행, AI 지원 자료 수집) / AI-Reviewer 독립 검토 / 이지선 (역할 조정으로 PO 결정 대행) |
| 조사 기준일 | 2026-12-12 |
| 버전 | v1.0 (사후 정리본) |

> **사후 정리임을 밝힘:** 계획(추진계획서 Sprint 3, 10/22\~10/28)에서는 개발 전에 Long List를 만들어야 했지만, 실제로는 구현이 먼저 진행되고 OSS 선택 근거가 문서로 남지 않았다. 이 문서는 12/12 기준으로 다시 검색해 근거를 남긴 것이며, 일정 지연과 순서 역전은 회고(Issue #10)에 기록한다.

## 1. 검색 절차 (강의자료 「OSS 검색 방법 및 절차」 적용)

1. **기능 식별:** 체계 구성도의 계층에서 OSS가 맡을 기능을 뽑는다 (2장).
2. **검색 기준 정리:** 영역별 필요 기능을 Must / Should / Could / 제외조건으로 나눈다 (2장).
3. **검색어 체계:** `[구성요소] + [핵심 기능] + [형식·프로토콜] + [제약조건] + [OSS 조건]`으로 검색식을 만든다 (3장).
4. **복수 채널 검색:** GitHub 검색, npm 레지스트리, 공식 사이트·문서를 따로 검색하고 결과를 합친다.
5. **정보 확인:** 공식 저장소에서 LICENSE·NOTICE·SECURITY.md 파일과 마지막 커밋, npm에서 최신·직전 릴리스와 deprecated 여부, `npm audit`로 취약점을 확인한다 (4장).
6. **1차 선별:** 중단·출처 불명·강한 copyleft·실행 구조 불일치 후보는 1차 제외하되, 지우지 않고 근거와 재검토 조건을 남긴다 (5장). 검색자는 이지선(AI 지원), 검토자는 AI-Reviewer(별도 실행한 독립 검토 에이전트)로 구분한다.

**정보 출처 우선순위** (교수자 시범과제 #6 샘플): 공식 문서 → 공식 GitHub 저장소 → LICENSE·NOTICE·SECURITY.md → Release·ChangeLog → npm 레지스트리 → 제3자 자료(참고만). GitHub Star 수만으로 판단하지 않는다.

## 2. 영역별 필요 기능과 검색 조건

| 영역 | 계층 (체계 구성도) | 관련 요구사항 | Must (필수) | Should (중요) | Could (선호) | 제외조건 |
| --- | --- | --- | --- | --- | --- | --- |
| OA-1 바코드 인식 | L0–L1 입력 수집 | FUN-007, INT-002, NFR-REL-001, NFR-PERF-002, NFR-SEC-002 | EAN-13 판독, 카메라 영상을 단말 안에서 처리, 브라우저 단독 동작 | iPhone Safari 지원(BarcodeDetector 없음), 빌드 없이 사용 | 다른 1D 형식(EAN-8·UPC-A, R2) | 서버·유료 API 필요, 소스 비공개, 라이선스 불명 |
| OA-2 단말 저장소 | L2–L3 저장 | INT-005, NFR-REL-004·005, SYS-014, NFR-PERF-003 | 재시작 후 데이터 유지, 300건 처리, 서버 없음 | 기존 동기 API(`FM.store`) 유지 | 대용량·색인 검색(R2) | 동기화 서버 필수 |
| OA-3 화면 구성 | L7 화면 | NFR-MNT-001, NFR-PORT-001\~004, NFR-USA | 모바일 브라우저 화면, 모듈별 JS 파일 분리 | 빌드 없이 정적 배포 | 상태 관리·템플릿 | 서버 렌더링 필수 |
| OA-4 오프라인 실행 | 공통 배포 | SYS-007, SYS-013, FUN-044 | 앱 파일 미리 저장, 인터넷 없이 조회·입력 | 새 버전 자동 반영 | 캐시 전략 설정 | 공식 지원 종료(deprecated) |
| OA-5 소비기한 OCR (R2 예비) | L4–L5 분석 | FUN-017\~022, INT-008, NFR-SEC-002 | 브라우저 안 한글·숫자 인식, 사진 외부 전송 없음 | 날짜 추출 정확도 | 문자별 신뢰도 | 유료·클라우드 API |
| OA-6 캘린더 파일 (CR-05) | L6 업무·알림 | FUN-056, INT-013 | RFC 5545 `.ics` 생성(하루 종일 일정·알림) | 브라우저에서 빌드 없이 사용 | 파싱·검증 | 서버 필요 |

## 3. 검색식

| 영역 | GitHub 검색식 (예) | npm 검색어 | 공식 사이트·문서 |
| --- | --- | --- | --- |
| OA-1 | `barcode scanner javascript EAN-13 browser archived:false`, `topic:barcode-scanner language:JavaScript archived:false`, `zxing wasm` | barcode reader, ean13, zxing, quagga | MDN Barcode Detection API |
| OA-2 | `indexeddb wrapper archived:false`, `offline storage browser promise` | indexeddb, idb, offline storage | MDN Web Storage API, IndexedDB API |
| OA-3 | `lightweight ui library no build`, `topic:frontend-framework archived:false` | ui framework, virtual dom, reactive | 각 프레임워크 공식 문서 (CDN·빌드 없는 사용법) |
| OA-4 | `service worker precache offline pwa archived:false`, `topic:pwa workbox` | service worker, pwa, precache | web.dev PWA, MDN Service Worker API |
| OA-5 | `ocr javascript browser wasm korean archived:false` | ocr, tesseract | Tesseract 언어 데이터 문서 |
| OA-6 | `ics icalendar generator javascript archived:false`, `rfc5545` | ics, icalendar, ical | RFC 5545 |

## 4. Long List (후보 28개, 확인일 2026-12-12)

- 릴리스·라이선스: `npm view` / 마지막 커밋·LICENSE·SECURITY.md: 공식 저장소(`git clone --depth 1`) / 취약점: 후보별 빈 프로젝트에서 `npm audit --omit=dev`
- "18개월 기준" = 기준일로부터 18개월 전인 **2025-06-12 이후** 릴리스 또는 커밋이 있는지 (Short List Gate G6)

### OA-1 바코드 인식

| 후보 | 공식 저장소 | 라이선스 (파일) | 최신 릴리스 | 직전 릴리스 | 마지막 커밋 | SECURITY.md | 취약점 | 1차 판정 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ZXing (`@zxing/library`) | github.com/zxing-js/library | Apache-2.0 (LICENSE) | 0.23.0 (2026-04-29) | 0.22.0 (2026-04-27) | 2026-04-29 | 없음 | 0 | 후보 (현재 사용). **README에 "Maintenance Mode Only"(기여 패치만 반영, 새 관리자 모집) 공지** → Gate G6에서 확인 |
| zxing-wasm | github.com/Sec-ant/zxing-wasm | MIT (LICENSE) + 포함 코드 Apache-2.0(zxing-cpp)·BSD-3-Clause(zint) — README "Licenses" 절 | 3.1.9 (2026-12-11) | 3.1.8 (2026-11-24) | 2026-12-11 | 없음 | 0 | 후보 |
| Quagga2 (`@ericblade/quagga2`) | github.com/ericblade/quagga2 | MIT (LICENSE) | 1.14.1 (2026-11-29) | 1.14.0 (2026-11-22) | 2026-12-01 | 없음 | 0 | 후보 |
| html5-qrcode | github.com/mebjas/html5-qrcode | Apache-2.0 (LICENSE) | 2.3.9 (2026-12-06) | 2.3.8 (2023-04-15) | 2026-12-06 | 없음 | 0 | 후보. **README에 "maintenance mode… Pull requests also won't be merged" 공지** → Gate G6에서 확인 |
| barcode-detector (폴리필) | github.com/Sec-ant/barcode-detector | MIT (LICENSE) | 3.2.6 (2026-12-11) | 3.2.5 (2026-11-24) | 2026-12-10 | 없음 | 0 | 보류 — zxing-wasm을 감싼 표준 API 폴리필이라 zxing-wasm과 함께 평가 |
| zbar-wasm (`@undecaf/zbar-wasm`) | github.com/undecaf/zbar-wasm | LGPL-2.1+ (LICENSE) | 0.11.0 (2024-05-22) | 0.10.1 (2023-09-07) | 2024-07-19 | 없음 | 0 | 1차 제외 |
| QuaggaJS 원본 (`quagga`) | github.com/serratus/quaggaJS | MIT (LICENSE) | 0.12.1 (2017-06-07) | 0.12.0 (2017-06-06) | 2019-04-15 | 없음 | **Critical 2, Moderate 5** | 1차 제외 |
| (참고) 브라우저 BarcodeDetector API | 웹 표준 | - | - | - | - | - | - | OSS 아님. Android Chrome에서 1순위 경로로 사용, iPhone Safari 미지원이라 OSS 디코더 필요 |

### OA-2 단말 저장소

| 후보 | 공식 저장소 | 라이선스 (파일) | 최신 릴리스 | 직전 릴리스 | 마지막 커밋 | SECURITY.md | 취약점 | 1차 판정 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| localStorage (웹 표준) | - | 표준 | - | - | - | - | - | 후보 (현재 사용) |
| IndexedDB 직접 사용 (웹 표준) | - | 표준 | - | - | - | - | - | 후보 |
| idb | github.com/jakearchibald/idb | ISC (LICENSE) | 8.0.4 (2026-10-06) | 8.0.3 (2025-05-07) | 2026-10-06 | 없음 | 0 | 후보 |
| Dexie.js | github.com/dexie/Dexie.js | Apache-2.0 (LICENSE, NOTICE) | 4.4.7 (2026-10-19) | 4.4.6 (2026-09-10) | 2026-12-08 | 있음 | 0 | 후보 |
| localForage | github.com/localForage/localForage | Apache-2.0 (LICENSE) | 1.10.0 (2021-08-18) | 1.9.0 (2020-08-01) | 2024-07-30 | 없음 | 0 | 후보 (Gate G6 "18개월 이내 릴리스" 확인 대상) |
| PouchDB (`pouchdb-browser`) | github.com/pouchdb/pouchdb | Apache-2.0 (LICENSE, NOTICE) | 9.0.0 (2024-06-21) | 8.0.1 (2023-02-09) | 2026-11-30 | 있음 | Moderate 2 | 1차 제외 (범위) |

### OA-3 화면 구성

| 후보 | 공식 저장소 | 라이선스 (파일) | 최신 릴리스 | 직전 릴리스 | 마지막 커밋 | SECURITY.md | 취약점 | 1차 판정 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 순수 JS (웹 표준) | - | 표준 | - | - | - | - | - | 후보 (현재 사용) |
| Vue | github.com/vuejs/core | MIT (LICENSE) | 3.5.47 (2026-12-03) | 3.5.46 (2026-11-20) | 2026-12-10 | 있음 | 0 | 후보 |
| Preact | github.com/preactjs/preact | MIT (LICENSE) | 11.3.0 (2026-12-05) | 11.2.0 (2026-11-06) | 2026-12-07 | 없음 | 0 | 후보 |
| React | npm repository 표기: github.com/react/react | MIT (LICENSE) | 19.3.1 (2026-10-14) | 19.2.9 (2026-10-14) | 2026-12-11 | 있음 | 0 | 후보 |
| Alpine.js | github.com/alpinejs/alpine | MIT (LICENSE.md) | 3.17.6 (2026-12-01) | 3.17.5 (2026-10-20) | 2026-12-01 | 있음(.github) | 0 | 보류 |
| Lit | github.com/lit/lit | BSD-3-Clause (LICENSE) | 3.3.3 (2026-05-14) | 3.3.2 (2025-12-23) | 2026-11-05 | 있음 | 0 | 보류 |
| Svelte | github.com/sveltejs/svelte | MIT (LICENSE.md) | 5.60.2 (2026-12-04) | 5.60.1 (2026-12-03) | 2026-12-11 | 없음 | 0 | 1차 제외 (빌드 필수) |

### OA-4 오프라인 실행

| 후보 | 공식 저장소 | 라이선스 (파일) | 최신 릴리스 | 직전 릴리스 | 마지막 커밋 | SECURITY.md | 취약점 | 1차 판정 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 직접 작성 `sw.js` (Service Worker 표준 API) | 팀 저장소 | 표준 + 팀 코드 | 앱 v1.4.x | - | 2026-12-10 | - | - | 후보 (현재 사용) |
| Workbox (`workbox-sw`) | github.com/GoogleChrome/workbox | MIT (LICENSE) | 7.4.1 (2026-05-04) | 7.4.0 (2025-11-19) | 2026-09-02 | 없음 | 0 | 후보. README "Maintenance update": 관리 주체가 Chrome Aurora 팀으로 이관 |
| vite-plugin-pwa | github.com/vite-pwa/vite-plugin-pwa | MIT (LICENSE) | 2.0.0 (2026-10-03) | 1.3.0 (2026-05-05) | 2026-12-01 | 없음 | Moderate 4 (빌드 도구 의존성) | 후보 (3번째 후보) |
| sw-precache | github.com/GoogleChrome/sw-precache | Apache-2.0 (LICENSE) | 5.2.1 (2018-01-24) | 5.2.0 (2017-06-13) | 2019-04-02 | 없음 | - | 1차 제외 (npm deprecated, README에 Workbox로 대체 명시) |

### OA-5 소비기한 OCR (R2 예비)

| 후보 | 공식 저장소 | 라이선스 (파일) | 최신 릴리스 | 직전 릴리스 | 마지막 커밋 | SECURITY.md | 취약점 | 1차 판정 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tesseract.js | github.com/naptha/tesseract.js | Apache-2.0 (LICENSE.md) | 7.0.0 (2025-12-15) | 6.0.1 (2025-04-07) | 2026-05-16 | 있음(.github) | 0 | 후보 |
| scribe.js-ocr | github.com/scribeocr/scribe.js | **AGPL-3.0** (LICENSE) | 0.19.4 (2026-12-11) | 0.19.3 (2026-12-04) | 2026-12-11 | 없음 | 0 | 1차 제외 (강한 copyleft) |
| PaddleJS OCR (`@paddlejs-models/ocr`) | npm에 저장소 정보 없음 | ISC | 1.2.4 (2023-11-16) | 1.2.3 (2022-03-09) | 확인 불가 | - | - | 1차 제외 (18개월 기준, 출처 확인 불가) |
| ocrad.js | github.com/antimatter15/ocrad.js | **GPL-3.0** (LICENSE) | 0.0.1 (2014-05-06) | - | 2019-06-16 | 없음 | - | 1차 제외 (강한 copyleft, 중단) |
| (참고) Google Cloud Vision 등 | - | 상용 API | - | - | - | - | - | OSS 아님, 비용·키 노출·사진 외부 전송 (명세서 Won't) |

### OA-6 캘린더 파일 생성 (CR-05)

| 후보 | 공식 저장소 | 라이선스 (파일) | 최신 릴리스 | 직전 릴리스 | 마지막 커밋 | SECURITY.md | 취약점 | 1차 판정 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 직접 구현 (`gcal.js`의 `icsText`) | 팀 저장소 | 팀 코드 | 앱 v1.4.x | - | 2026-12-12 | - | - | 후보 (현재 사용) |
| ics | github.com/adamgibbons/ics | ISC (LICENSE) | 3.13.0 (2026-12-10) | 3.12.4 (2026-12-08) | 2026-12-10 | 없음 | 0 | 후보 |
| ical-generator | github.com/sebbo2002/ical-generator | MIT (LICENSE) | 11.1.4 (2026-11-18) | 11.1.3 (2026-10-29) | 2026-12-09 | 없음 | 0 | 후보 |
| ical.js | github.com/kewisch/ical.js | MPL-2.0 (LICENSE) | 2.2.1 (2025-08-08) | 2.2.0 (2025-06-28) | 2026-11-06 | 없음 | 0 | 후보 |
| (참고) Google Calendar API · Google Identity Services | Google | 상용 서비스 약관 | - | - | - | - | - | OSS 아님. 구글 로그인 자동 동기화(FUN-058)는 CR-05로 R2. OSS 평가 대상에서 제외하고 외부 연계로 기록 |

## 5. 1차 제외·보류 후보와 재검토 조건

| 후보 | 구분 | 근거 | 재검토 조건 |
| --- | --- | --- | --- |
| QuaggaJS 원본 | 제외 | 2017년 이후 릴리스 없음, 의존성에 Critical 취약점 2건 | 없음 (후속 포크 Quagga2로 대체) |
| zbar-wasm | 제외 | 마지막 릴리스 2024-05, 커밋 2024-07 → 18개월 기준 미충족. LGPL-2.1+로 WASM 결합 시 고지·교체 가능성 의무 검토 필요 | 새 릴리스가 나오고, LGPL 의무 이행 방법을 정한 경우 |
| barcode-detector | 보류 | zxing-wasm을 표준 BarcodeDetector 형태로 감싼 폴리필 | zxing-wasm이 선정되면 연동 방식으로 함께 검토 |
| PouchDB | 제외 | 동기화 서버(CouchDB) 전제의 문서 DB로 R1(서버 없음) 범위 초과, 의존성 Moderate 2 | R2 가족 공유·동기화 설계 시 |
| Svelte | 제외 | 컴파일러 빌드가 필수라 현재 빌드 없는 구조(모듈별 `<script>`)와 맞지 않음 | 빌드 파이프라인 도입 시 |
| Alpine.js, Lit | 보류 | 조건은 통과하지만 같은 성격의 후보(Vue·Preact)보다 팀 학습 자료가 적어 Short List에서 뺌 | 화면 재구성 시 Vue·Preact와 함께 재비교 |
| sw-precache | 제외 | npm deprecated, 공식 README가 Workbox로 대체 안내 | 없음 |
| scribe.js-ocr, ocrad.js | 제외 | AGPL-3.0 / GPL-3.0 강한 copyleft (앱 전체 공개·같은 라이선스 의무). ocrad.js는 2014년 이후 릴리스 없음 | 앱 라이선스를 GPL 계열로 정하는 경우 |
| PaddleJS OCR | 제외 | 18개월 기준 미충족, npm에 저장소 정보가 없어 출처 확인 불가 | 공식 저장소·새 릴리스 확인 시 |

## 6. 결과 요약

| 영역 | Long List | 1차 제외 | 보류 | Short List 진출 |
| --- | ---: | ---: | ---: | ---: |
| OA-1 바코드 | 7 | 2 | 1 | 4 |
| OA-2 저장소 | 6 | 1 | 0 | 5 |
| OA-3 화면 | 7 | 1 | 2 | 4 |
| OA-4 오프라인 | 4 | 1 | 0 | 3 |
| OA-5 OCR (R2) | 4 | 3 | 0 | 1 (R2 착수 시 재조사) |
| OA-6 캘린더 파일 | 4 | 0 | 0 | 4 |
| **합계** | **32** (표준 API 포함) | **8** | **3** | **21** |

> 1차 판정은 검색 단계의 선별이다. 유지보수 중단 징후·18개월 릴리스 같은 Gate 판정은 [평가기준서](evaluation-criteria.md) 4장 기준으로 [상세평가표](detailed-evaluation.md) 2장에서 확정한다 (html5-qrcode·localForage는 여기서 탈락).

## 7. 검토·승인 기록

| 구분 | 성명 | 결과 | 일자 |
| --- | --- | --- | --- |
| 검색·작성 | 이지선 | 작성 완료 | 2026-12-12 |
| 검토 | AI-Reviewer (독립 검토, 평가자 B와 같은 실행) | 근거 확인 | 2026-12-12 |
| 승인 | 이지선 (역할 조정으로 PO 결정 대행) | 승인 | 2026-12-12 |

> 역할 조정 (12/12): [Issue #7] (원래 이석환)·[Issue #9] (원래 이정남) 업무를 이지선이 맡아 수행했다. 승인 칸의 이지선은 PO가 아니며, 팀 역할 조정에 따라 결정을 대행한 것이다.
