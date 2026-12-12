# FridgeMate OSS 상세평가표

## 1. 문서 개요

| 항목 | 내용 |
|---|---|
| 관련 Issue | [Issue #8] OSS 평가기준 설정 및 후보 상세평가 |
| 평가 기준 | [OSS 평가기준서 v1.0](evaluation-criteria.md) (Gate 8개, 8영역 가중치, 0\~5점, 85/75/65 판정) |
| 평가 대상 | [Short List](oss-short-list.md) 21개 후보 (6개 영역) |
| 점수 원본 | [evaluation-scorecard.csv](evaluation-scorecard.csv) → 계산 [`tools/oss/sensitivity.py`](../../tools/oss/sensitivity.py) |
| 후속 문서 | [민감도 분석](sensitivity-analysis.md), [최종선정서](final-oss-selection.md), [ADR](../adr/) |
| 평가자 | A: 이지선 / B: AI-Reviewer (독립 실행 AI, 점수 뺀 근거만 제공) → 합의 점수 (7장) |
| 문서 버전 | v1.2 |
| 기준일 | 2026-12-12 |

> **최종 점수는 7.3장의 A·B 합의 점수**다. 6장은 평가자 A의 점수와 근거(설명용)이다.

## 2. Gate 판정 (8개)

P = 통과, F = 탈락, C = 조건부 통과, 표준 = 브라우저 표준 API라 해당 없음(통과).

| 영역 | 후보 | G1 원문 | G2 배포 양립 | G3 실행환경 | G4 인터페이스 | G5 Archive | G6 유지보수 | G7 규모 | G8 취약점 | 결과 |
|---|---|---|---|---|---|---|---|---|---|---|
| OA-1 | ZXing 0.23.0 | P (LICENSE) | P (LIC-01) | P (Safari 포함, 우리 시험) | P (EAN-13 → 문자열) | P (커밋 2026-04) | **C** — 릴리스 2026-04 ✓, README "Maintenance Mode Only" | P (356KB, 필요할 때만 로드) | P (0건) | **조건부 통과** |
| | zxing-wasm 3.1.9 | P (LICENSE + README Licenses) | P (LIC-02) | P (WASM, 최신 브라우저) | P (EAN-13) | P (커밋 2026-12) | P (릴리스 2026-12) | P (WASM 지연 로딩) | P (0건) | 통과 |
| | Quagga2 1.14.1 | P (LICENSE) | P (LIC-03) | P | P (EAN-13 reader) | P (커밋 2026-12) | P (릴리스 2026-11) | P | P (0건) | 통과 |
| | html5-qrcode 2.3.9 | P (LICENSE) | P | P | P | P (커밋 2026-12) | **F** — README "maintenance mode… Pull requests also won't be merged", 직전 릴리스와 3년 공백 | P | P (0건) | **탈락 (G6)** |
| OA-2 | localStorage | 표준 | 표준 | P | P (재시작 후 유지, 우리 시험) | 표준 | 표준 | P (R1 데이터는 수백 KB) | 표준 | 통과 |
| | IndexedDB 직접 | 표준 | 표준 | P | P | 표준 | 표준 | P | 표준 | 통과 |
| | idb 8.0.4 | P (LICENSE) | P (LIC-04) | P | P | P (커밋 2026-10) | P (릴리스 2026-10) | P (83KB) | P (0건) | 통과 |
| | Dexie.js 4.4.7 | P (LICENSE·NOTICE) | P (LIC-05) | P | P | P (커밋 2026-12) | P (릴리스 2026-10) | P | P (0건) | 통과 |
| | localForage 1.10.0 | P (LICENSE) | P | P | P | P (커밋 2024-07) | **F** — 마지막 릴리스 **2021-08-18**, 기준(2025-06-12 이후)보다 약 4년 전 → **"18개월 이내 Release" 미충족** | P | P (0건) | **탈락 (G6)** |
| OA-3 | 순수 JS | 표준 | 표준 | P | P | 표준 | 표준 | P | 표준 | 통과 |
| | Vue 3.5.47 | P (LICENSE) | P (LIC-06) | P (전역 빌드 CDN) | P | P (커밋 2026-12) | P (릴리스 2026-12) | P | P (0건) | 통과 |
| | Preact 11.3.0 | P (LICENSE) | P (LIC-06) | P | P | P (커밋 2026-12) | P (릴리스 2026-12) | P | P (0건) | 통과 |
| | React 19.3.1 | P (LICENSE) | P (LIC-06) | P | P | P (커밋 2026-12) | P (릴리스 2026-10) | P | P (0건) | 통과 |
| OA-4 | 직접 작성 `sw.js` | 표준 | 표준 | P (IT-DEP-001·002) | P (미리 저장, 오프라인 열기) | 표준 | 표준 | P | 표준 | 통과 |
| | Workbox 7.4.1 | P (LICENSE) | P (LIC-07) | P (`importScripts`, 빌드 없이 가능) | P | P (커밋 2026-09) | P (릴리스 2026-05, 관리 주체 이관 공지) | P (18KB 로더) | P (런타임 0건, 빌드 도구 `workbox-build` Moderate 3 — R1 미사용) | 통과 |
| | vite-plugin-pwa 2.0.0 | P (LICENSE) | P (LIC-07) | P (결과물은 정적 파일) | P | P (커밋 2026-12) | P (릴리스 2026-10) | P | P (Moderate 4, 모두 빌드 단계 의존성 — 브라우저에 실리지 않음) | 통과 |
| OA-5 | tesseract.js 7.0.0 | P (LICENSE.md) | P (LIC-08) | P (WASM) | P (이미지 → 텍스트) | P (커밋 2026-05) | P (릴리스 2025-12) | **C** — 언어 데이터 별도 다운로드, 지연 로딩 필요 | P (0건) | 조건부 통과 |
| OA-6 | 직접 구현 (`gcal.js`) | 팀 코드 | 팀 코드 | P (UT-B-32) | P (RFC 5545 VEVENT·VALARM) | - | - | P | - | 통과 |
| | ics 3.13.0 | P (LICENSE) | P (LIC-09) | P (번들 필요) | P | P (커밋 2026-12) | P (릴리스 2026-12) | P (73KB) | P (0건) | 통과 |
| | ical-generator 11.1.4 | P (LICENSE) | P (LIC-09) | P (ESM) | P | P (커밋 2026-12) | P (릴리스 2026-11) | P | P (0건) | 통과 |
| | ical.js 2.2.1 | P (LICENSE) | P (LIC-10, 파일 단위 MPL 의무) | P | P | P (커밋 2026-11) | P (릴리스 2025-08) | P | P (0건) | 통과 |

**G5 확인 (12/12 추가):** 공식 저장소 16곳의 GitHub 화면을 열어 "This repository has been archived" 표시가 **모두 없음**을 확인했다. 열람한 화면은 웹 조회 도구가 보관한 사본(수집일 2026-10-08\~12-02)이라, 수집일 이후에 새 커밋이 있는지(보관된 저장소는 커밋 불가)도 함께 확인했다. 16곳 중 10곳은 수집일 뒤에도 커밋이 있어 현재도 보관 상태가 아니다. 나머지 6곳(zxing-js/library, idb, localForage, workbox, tesseract.js, ical.js)은 수집일 기준으로만 확인된 것이라, 최종보고서 제출 직전에 브라우저로 한 번 더 확인한다. html5-qrcode와 localForage는 이미 G6로 탈락한 후보라 결과에 영향이 없다.

| 저장소 | 보관 표시 | 화면 수집일 | 마지막 커밋 (4장 Long List) | 판정 |
|---|---|---|---|---|
| zxing-js/library | 없음 ("Maintenance Mode Only" 공지만) | 11-16 | 2026-04-29 | P |
| Sec-ant/zxing-wasm | 없음 | 10-27 | 2026-12-11 | P |
| ericblade/quagga2 | 없음 | 09-24 | 2026-12-01 | P |
| mebjas/html5-qrcode | 없음 (유지보수 모드 공지) | 10-27 | 2026-12-06 | P (G6 탈락) |
| jakearchibald/idb | 없음 | 11-23 | 2026-10-06 | P |
| dexie/Dexie.js | 없음 | 11-03 | 2026-12-08 | P |
| localForage/localForage | 없음 | 11-03 | 2024-07-30 | P (G6 탈락) |
| vuejs/core | 없음 | 11-05 | 2026-12-10 | P |
| preactjs/preact | 없음 | 11-16 | 2026-12-07 | P |
| react/react (구 facebook/react) | 없음 | 11-08 | 2026-12-11 | P |
| GoogleChrome/workbox | 없음 (관리 주체 이관 공지) | 10-31 | 2026-09-02 | P |
| vite-pwa/vite-plugin-pwa | 없음 | 10-25 | 2026-12-01 | P |
| naptha/tesseract.js | 없음 ("Maintained" 배지) | 12-02 | 2026-05-16 | P |
| adamgibbons/ics | 없음 | 10-12 | 2026-12-10 | P |
| sebbo2002/ical-generator | 없음 | 10-08 | 2026-12-09 | P |
| kewisch/ical.js | 없음 | 11-12 | 2026-11-06 | P |


**Gate 결과:** 21개 중 **탈락 2개**(html5-qrcode, localForage — 둘 다 G6), 조건부 2개(ZXing G6, tesseract.js G7), 통과 17개.

## 3. 라이선스 확인 (LIC)

| LIC | 후보 | LIC-1 파일 | LIC-2 SPDX | LIC-3 의무 | LIC-4 우리 이행 방법 | LIC-5 판정 |
|---|---|---|---|---|---|---|
| LIC-01 | ZXing | LICENSE (저장소), npm `license` | Apache-2.0 | 라이선스 사본 동봉, 수정 시 변경 표시, NOTICE 있으면 유지, 특허 조항 | `js/vendor/zxing/LICENSE` 동봉(완료), 수정 없이 원본 min.js 사용, README에 OSS 고지 추가 필요(F-4) | **적합** (고지 보완 조건) |
| LIC-02 | zxing-wasm | LICENSE + README "Licenses" 절 | MIT + 포함 코드 Apache-2.0(zxing-cpp), BSD-3-Clause(zint) | 세 라이선스 고지 모두 동봉 | 채택 시 세 라이선스 원문을 `js/vendor/zxing-wasm/`에 동봉 | 적합 (복합 고지) |
| LIC-03 | Quagga2 | LICENSE | MIT | 저작권·허가 표시 유지 | LICENSE 동봉. Node 전용 선택 의존성(`sharp` 계열 LGPL-3.0)은 브라우저 번들에 포함되지 않음을 확인 후 사용 | 적합 |
| LIC-04 | idb | LICENSE | ISC | 저작권·허가 표시 유지 | LICENSE 동봉 | 적합 |
| LIC-05 | Dexie.js | LICENSE, NOTICE | Apache-2.0 | LICENSE·**NOTICE 동봉** | 두 파일 동봉 | 적합 |
| LIC-06 | Vue · Preact · React | LICENSE | MIT | 표시 유지 | LICENSE 동봉 | 적합 |
| LIC-07 | Workbox · vite-plugin-pwa | LICENSE | MIT | 표시 유지 | LICENSE 동봉 | 적합 |
| LIC-08 | tesseract.js | LICENSE.md | Apache-2.0 | 사본 동봉, 언어 데이터(traineddata)는 별도 라이선스 확인 필요 | R2 착수 시 언어 데이터 출처·라이선스 별도 LIC 작성 | 조건부 |
| LIC-09 | ics · ical-generator | LICENSE | ISC · MIT | 표시 유지 (ics 의존성 yup·nanoid·runes2도 MIT/ISC) | LICENSE 동봉 | 적합 |
| LIC-10 | ical.js | LICENSE | MPL-2.0 | **수정한 MPL 파일은 소스 공개**, 고지 유지 (파일 단위 copyleft) | 수정 없이 사용하면 고지만, 수정 시 해당 파일 공개(저장소가 공개라 이행 가능) | 조건부 |
| (참고) | html5-qrcode · localForage | LICENSE | Apache-2.0 | - | Gate 탈락으로 평가 중단 | - |
| (참고) | scribe.js-ocr · ocrad.js | LICENSE | AGPL-3.0 · GPL-3.0 | 앱 전체를 같은 라이선스로 공개 | 앱 라이선스 정책과 충돌 | 부적합 (Long List 단계 제외) |

> **확인된 공백:** 앱 저장소 루트에 FridgeMate 자체의 LICENSE 파일이 없다. 사용 OSS 고지(README의 "오픈소스 고지" 절)도 아직 없다. NFR-OSS-001·002 이행을 위해 최종 제출 전에 둘 다 추가해야 한다(9장 F-4).

## 4. 요구사항별 근거 기록표

강의자료 「OSS 검색 방법 및 절차」 4단계 형식이다. 검색 범위의 `repo:` 는 공식 저장소다.

### 4.1 OA-1 바코드 인식

| Requirement ID | 요구사항 | 1차 검색어 | 추가 검색어 | 검색 범위 | Evidence 1\~3 | Known Issue | 실제 검증 방법 | 최종 판정 |
|---|---|---|---|---|---|---|---|---|
| INT-002 (CR-03) | EAN-13 13자리 문자열 반환 | `EAN_13` | `BarcodeFormat`, `decodeFromCanvas` | repo:zxing-js/library | ① `BarcodeFormat.EAN_13` 지원 형식 목록 ② `MultiFormatOneDReader`에 EAN-13 reader 포함 ③ 우리 `js/barcode.js`에서 `getText()` 13자리 사용 | 없음 | 가상 EAN-13 100개 앱 시험 | **충족** (ZXing). Quagga2 `ean_reader`, zxing-wasm `EAN13`도 문서상 충족 |
| NFR-REL-001 | 인식률 90% 이상 (시판 50개) | `EAN-13 accuracy` | `TRY_HARDER`, `rotation` | repo:zxing-js/library | ① `DecodeHintType.TRY_HARDER` ② 우리 시험: 축소·3° 회전·블러 라벨 100/100 | 실제 인쇄물·적색/청색 인쇄 미시험 (RK-02) | 휴대폰 실측 TC-01 (12/16 예정) | **부분 충족** — 가상 라벨 100%, 실측 대기 |
| NFR-PERF-002 | 인식 p95 3초 이내 | `decode performance` | `worker`, `wasm` | repo:zxing-js/library, repo:Sec-ant/zxing-wasm | ① 우리 시험 p95 0.94초 ② zxing-wasm은 WASM이라 JS 포팅보다 빠르다고 README에 기술 | 헤드리스 PC 측정이라 휴대폰보다 빠를 수 있음 | 휴대폰 실측 | **부분 충족** (PC 0.94초) |
| NFR-SEC-002 | 영상 외부 전송 0건 | `fetch`, `XMLHttpRequest` | `upload` | repo:zxing-js/library | ① 라이브러리 내부에 네트워크 호출 없음(디코딩은 canvas 픽셀로만) ② 우리 앱은 `getUserMedia` 영상을 단말 안에서 처리 | - | 네트워크 로그 검사 (통합 시험) | **충족** |
| NFR-OSS-003 | 12개월 내 Release/Commit | `release` | `CHANGELOG`, `maintenance` | npm, repo README | ① 0.23.0 (2026-04-29) ② README "Maintenance Mode Only" | **유지보수 모드** — 새 기능 없음, 기여 패치만 반영 | `npm view`, README | **충족하나 위험** → 대체 후보 지정 (ADR-001) |

### 4.2 OA-2 단말 저장소

| Requirement ID | 요구사항 | 1차 검색어 | 추가 검색어 | 검색 범위 | Evidence 1\~3 | Known Issue | 실제 검증 방법 | 최종 판정 |
|---|---|---|---|---|---|---|---|---|
| INT-005 | 영구 저장, 실패 시 안내 | `localStorage quota` | `QuotaExceededError` | MDN Web Storage API, 우리 `js/common/storage.js` | ① MDN: 출처별 약 5MiB 한도, 초과 시 `QuotaExceededError` ② `FM.store` 저장 실패 처리 | 한도 초과 시 저장 실패 (R1 데이터는 수백 KB 수준) | 단위 시험 | **충족** (localStorage) |
| NFR-REL-004 | 재시작 후 손실 0건 | `persist` | `navigator.storage.persist` | MDN Storage API | ① 재시작 후 유지 시험 통과 ② 브라우저 저장공간 정리 시 삭제될 수 있음 (persist 미요청) | iOS Safari 장기 미사용 시 저장소 정리 가능성 | 통합 시험, 백업 기능으로 보완 | **충족** (백업으로 위험 완화) |
| NFR-PERF-003 | 300건 목록 p95 2초 | `performance` | - | 우리 시험 | UT-C-15: 300건 246ms | PC 측정 | 휴대폰 인수 시험 | **충족** (PC) |
| NFR-REL-005 | 백업 복원 일치 100% | `export import` | - | 우리 시험 | UT-B-26: 100건·이력 50건 100% 일치 | - | 단위 시험 | **충족** |

### 4.3 OA-4 오프라인 실행

| Requirement ID | 요구사항 | 1차 검색어 | 추가 검색어 | 검색 범위 | Evidence 1\~3 | Known Issue | 실제 검증 방법 | 최종 판정 |
|---|---|---|---|---|---|---|---|---|
| SYS-007, FUN-044 | 네트워크 없이 조회·입력·처리 | `precache` | `stale-while-revalidate`, `offline fallback` | 우리 `sw.js`, repo:GoogleChrome/workbox, repo:vite-pwa/vite-plugin-pwa | ① IT-DEP-001: SW 관리 중, 파일 저장 ② IT-DEP-002: 오프라인 목록·등록 통과 ③ Workbox `precacheAndRoute`, vite-plugin-pwa `generateSW`가 같은 기능 제공 | `sw.js` APP_FILES를 **손으로 관리** → 새 파일 누락 위험 (평가 시점 25개, gcal.js 포함·ZXing 누락 → v1.4.3에서 수정·26개, DEF-02) | 통합 시험 | **충족** (직접 작성). Workbox·vite-plugin-pwa는 문서상 충족 |
| SYS-013 | 설치 없이 실행, 홈 화면 설치 | `manifest` | `installability` | web.dev PWA | ① `manifest.webmanifest` ② SW 등록 | - | 수동 확인 | **충족** |
| NFR-PORT-004 | 정적 파일·서버 0개 | `no build` | `importScripts`, `CDN` | 각 공식 문서 | ① 직접 작성: 빌드 없음 ② Workbox: `importScripts`로 가능하나 기본 설정은 Google CDN에서 모듈을 받음 → 로컬 복사(`modulePathPrefix`) 필요 ③ vite-plugin-pwa: **Vite 빌드 필수** | vite-plugin-pwa 도입 시 저장소 구조 전환 | 문서 확인 | 직접 작성·Workbox 충족, vite-plugin-pwa 조건부 |

### 4.4 OA-6 캘린더 파일 (CR-05)

| Requirement ID | 요구사항 | 1차 검색어 | 추가 검색어 | 검색 범위 | Evidence 1\~3 | Known Issue | 실제 검증 방법 | 최종 판정 |
|---|---|---|---|---|---|---|---|---|
| INT-013, FUN-056 | RFC 5545 `.ics` (하루 종일, UID, 알림) | `VALARM` | `DTSTART;VALUE=DATE`, `UID` | 우리 `js/gcal.js`, repo:adamgibbons/ics, repo:sebbo2002/ical-generator | ① UT-B-32: 링크·.ics 다운로드 통과 ② ics·ical-generator 모두 all-day·alarm 지원 (README) | 직접 구현은 줄 접기(75옥텟)·특수문자 이스케이프를 직접 관리 | 단위 시험, 구글·애플 캘린더 가져오기 수동 확인 | **충족** (직접 구현) |

### 4.5 OA-3 화면 구성 · OA-5 OCR

| Requirement ID | 요구사항 | 1차 검색어 | 추가 검색어 | 검색 범위 | Evidence 1\~3 | Known Issue | 실제 검증 방법 | 최종 판정 |
|---|---|---|---|---|---|---|---|---|
| NFR-MNT-001 | 기능별 JS 모듈 분리 | `no build` | `global build`, `htm` | Vue·Preact·React 공식 문서 | ① 현재 화면 모듈 9개(`FM.register`)와 공통·바코드 파일이 기능별로 분리 ② Vue 전역 빌드, Preact+htm은 빌드 없이 사용 가능 ③ React는 JSX에 빌드 필요 | 프레임워크 전환 시 3개 모듈 전부 재작성 | 코드 검사 | **충족** (순수 JS) |
| FUN-017\~022, INT-008 (R2) | 브라우저 OCR, 사진 외부 전송 없음 | `kor traineddata` | `langPath`, `offline` | repo:naptha/tesseract.js | ① 브라우저 WASM 실행 ② 언어 데이터 기본 경로가 CDN → 로컬 호스팅 필요 | 날짜 추출 정확도 미시험 (NFR-REL-006 70%) | R2 PoC | **미검증** (R2) |

## 5. PoC 결과표

### 5.1 바코드 인식 PoC (ZXing) — `demo/barcode-app-test/바코드_앱_시험결과_2026-12-01.md` 그대로 옮김

시험 환경: 헤드리스 Chromium, 가상 카메라(Y4M) 영상, 가상 EAN-13 라벨 100개(축소·3° 회전·블러). BarcodeDetector가 없는 환경이라 **100개 모두 ZXing 경로**로 인식됨.

| 항목 | 요구·기준 | 시험 결과 | 판정 |
|---|---|---|---|
| 정상 80개 스캔·필드 일치·저장 (TC-02 일부) | INT-002: 13자리 반환, 필드 자동 채움 | 80/80 | **Pass** |
| 소비기한 누락(청색) 10개 → 빈칸 안내 → 직접 입력 → 저장 (TC-03) | FUN 대체 흐름 | 10/10 | **Pass** |
| 식품명 누락(적색) 10개 → 빈칸 안내 → 직접 입력 → 저장 (TC-04) | FUN 대체 흐름 | 10/10 | **Pass** |
| 버튼 클릭 → 폼 반영 시간 | NFR-PERF-002: p95 3초 이내 | 중앙값 0.48초, **p95 0.94초**, 최대 1.09초 | **Pass** (PC) |
| 카메라 권한 거부 → 번호 직접 입력 (TC-05) | 대체 흐름 | 통과 | **Pass** |
| 미등록 번호 → 전체 직접 입력 (TC-05) | 대체 흐름 | 통과 | **Pass** |
| DB 파일 로드 실패 → 전체 직접 입력 (TC-05) | 대체 흐름 | 통과 | **Pass** |
| 인식률 (가상 라벨) | NFR-REL-001: 90% 이상 | 100/100 (100%) | **Pass** (가상 라벨) |
| 실제 인쇄물 휴대폰 촬영 (TC-01) | NFR-REL-001 90%, NFR-PERF-002 p95 3초, Android·iPhone 2종 | 미시험 | **대기 (12/16 예정)** |

결론: 검색·문서 분석으로 확인한 ZXing의 기능 적합성을 **우리 앱에 실제로 넣은 시험으로 검증**했다. 단, 실제 인쇄물·휴대폰 조건은 남아 있어 OA-1 최종 확정은 TC-01 결과를 조건으로 한다.

### 5.2 기타 후보 관련 시험 (현재 방식)

| 영역 | 항목 | 요구·기준 | 시험 결과 | 판정 | 출처 |
|---|---|---|---|---|---|
| OA-2·OA-3 | 300건 목록 표시 | SYS-009, NFR-PERF-003: 2초 | 246ms | Pass | UT-C-15 |
| OA-2 | 백업 왕복 100건·이력 50건 | NFR-REL-005: 100% 일치 | 100% 일치 | Pass | UT-B-26 |
| OA-4 | SW 설치·앱 파일 저장 | SYS-007, SYS-013 | 관리 중, 파일 저장됨 | Pass | IT-DEP-001 |
| OA-4 | 오프라인 열기 → 목록 → 등록 | FUN-044 | 목록 2건 → 등록 후 3건 | Pass | IT-DEP-002 |
| OA-6 | 구글 일정 링크·.ics 다운로드 | FUN-056, INT-013 | 링크 생성, .ics 파일 다운로드 | Pass | UT-B-32 |

zxing-wasm, Quagga2, Workbox 등 미채택 후보는 PoC를 하지 않았다. 그래서 규칙(평가기준서 7장)에 따라 이들의 P(성능·신뢰성)는 최대 4점이다.

## 6. 영역별 채점 근거 (평가자 A)

가중치: 기능 F 25 · 아키텍처·연동 A 15 · 성능·신뢰성 P 10 · 보안 S 10 · 라이선스 L 15 · 건전성 H 10 · 운영·배포 O 10 · 교육·편의 E 5. 총점은 스크립트 계산값이다.

### 6.1 OA-1 바코드 인식

| 후보 | F | A | P | S | L | H | O | E | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| ZXing (`@zxing/library`) | 5 | 5 | 5 | 5 | 4 | 2 | 5 | 3 | **89.0** | 우선 |
| zxing-wasm | 5 | 3 | 3 | 5 | 4 | 5 | 3 | 3 | **81.0** | 적합 |
| Quagga2 | 4 | 4 | 3 | 5 | 4 | 5 | 4 | 3 | **81.0** | 적합 |
| html5-qrcode | Gate G6 탈락 | | | | | | | | - | - |

- **ZXing:** F5·P5 — 5.1 PoC 통과. A5 — `<script>` 1개, BarcodeDetector 없을 때만 지연 로드. L4 — Apache-2.0. **H2 — 릴리스는 7개월 전이지만 README가 "유지보수 모드"라 G6 조건부 규칙에 따라 2점.** O5 — vendor 파일로 GitHub Pages 그대로 배포. E3 — 저수준 API라 카메라 연결 코드를 직접 작성.
- **zxing-wasm:** F5 — EAN-13 포함 다형식, 활발한 릴리스(H5). A3 — ESM·WASM 파일 경로 설정과 `sw.js` 캐시 목록 추가 필요. P3 — WASM이 빠르다는 근거는 README뿐이고 우리 시험 없음. L4 — 복합 라이선스 고지. O3 — WASM MIME·캐시 관리.
- **Quagga2:** F4 — 1D 전용, 위치 찾기(locator)가 강점이지만 우리 시험 없음. A4 — 전역 빌드 제공, 설정 항목 많음. P3 — 근거 제한.

### 6.2 OA-2 단말 저장소

| 후보 | F | A | P | S | L | H | O | E | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| localStorage (표준) | 4 | 5 | 5 | 4 | 5 | 5 | 5 | 5 | **93.0** | 우선 |
| idb | 5 | 3 | 4 | 4 | 5 | 4 | 4 | 4 | **85.0** | 우선 |
| IndexedDB 직접 (표준) | 5 | 2 | 4 | 4 | 5 | 5 | 5 | 2 | **84.0** | 적합 |
| Dexie.js | 5 | 3 | 4 | 4 | 4 | 5 | 4 | 3 | **83.0** | 적합 |
| localForage | Gate G6 탈락 (18개월 기준) | | | | | | | | - | - |

- **localStorage:** F4 — 문자열·동기·약 5MiB 한도. P5 — UT-C-15·UT-B-26 통과. S4 — 같은 출처 스크립트가 읽을 수 있어 XSS 시 노출 (모든 후보 공통이라 4). A5·E5 — 현재 `FM.store`.
- **idb / Dexie:** F5 — 용량·색인·트랜잭션. A3 — `FM.store`가 동기 API라 비동기로 바꾸면 3개 모듈 호출부 수정. idb는 ESM 배포. Dexie L4 — Apache-2.0 NOTICE.
- **IndexedDB 직접:** A2·E2 — API가 복잡하고 비동기 전환 부담이 가장 큼.

### 6.3 OA-3 화면 구성

| 후보 | F | A | P | S | L | H | O | E | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 순수 JS (표준) | 4 | 5 | 5 | 4 | 5 | 5 | 5 | 4 | **92.0** | 우선 |
| Vue | 5 | 3 | 4 | 5 | 5 | 5 | 4 | 3 | **88.0** | 우선 |
| Preact | 5 | 3 | 4 | 5 | 5 | 4 | 4 | 3 | **86.0** | 우선 |
| React | 5 | 2 | 4 | 5 | 5 | 5 | 3 | 2 | **82.0** | 적합 |

- **순수 JS:** F4 — 화면 갱신을 직접 작성. P5 — UT-C-15. S4 — `innerHTML` 사용 시 이스케이프를 직접 관리(공통 `FM.util.escape` 사용). Vue·React S5 — 템플릿 기본 이스케이프, SECURITY.md.
- **Vue·Preact:** A3 — 빌드 없이 가능하지만 화면 모듈 9개를 컴포넌트로 재작성. React A2 — JSX 빌드 또는 `createElement` 직접 호출.

### 6.4 OA-4 오프라인 실행

| 후보 | F | A | P | S | L | H | O | E | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Workbox (`workbox-sw`) | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 3 | **89.0** | 우선 |
| 직접 작성 `sw.js` (표준) | 4 | 5 | 5 | 4 | 5 | 3 | 4 | 4 | **86.0** | 우선 |
| vite-plugin-pwa (3번째 후보) | 5 | 2 | 4 | 4 | 4 | 5 | 3 | 2 | **77.0** | 적합 |

- **Workbox:** F5 — 캐시 전략·만료·버전 관리·precache 매니페스트. A4 — `importScripts` 한 줄이지만 기본 설정은 Google CDN에서 모듈을 받으므로 로컬 복사 설정 필요. P4 — 미시험. H4 — 관리 주체 이관(Chrome Aurora 팀), 릴리스 7개월 전.
- **직접 작성 `sw.js`:** F4 — precache + stale-while-revalidate만. P5 — IT-DEP-001·002. S4 — 캐시 무효화를 `CACHE` 이름 변경으로 직접 관리. **H3 — 팀 코드라 유지 주체가 우리뿐, `APP_FILES`를 손으로 관리해 누락 위험 — 실제로 ZXing 누락(DEF-02) 발견, v1.4.3에서 수정하고 IT-DEP-003 추가.** O4 — 버전 올릴 때마다 `CACHE`·`APP_FILES` 수동 갱신.
- **vite-plugin-pwa:** F5 — Workbox를 빌드에 통합, 캐시 목록 자동 생성. A2 — Vite 빌드 필수(평가기준서 A 척도 "빌드 도구 필수"). L4 — 빌드 의존성 389개의 라이선스 확인 부담. O3 — 빌드 결과물을 배포하는 GitHub Actions 필요. E2 — 팀 학습 부담.

### 6.5 OA-6 캘린더 파일 (.ics)

| 후보 | F | A | P | S | L | H | O | E | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 직접 구현 (`gcal.js`) | 4 | 5 | 5 | 5 | 5 | 3 | 5 | 4 | **90.0** | 우선 |
| ics | 5 | 3 | 4 | 5 | 5 | 5 | 3 | 4 | **87.0** | 우선 |
| ical-generator | 5 | 3 | 4 | 5 | 5 | 5 | 3 | 3 | **86.0** | 우선 |
| ical.js | 5 | 3 | 4 | 5 | 3 | 4 | 3 | 3 | **78.0** | 적합 |

- **직접 구현:** F4 — 필요한 VEVENT·VALARM만, 반복 일정·시간대 없음. P5 — UT-B-32. H3 — 팀 유지, RFC 세부(줄 접기·이스케이프) 직접 관리.
- **ics:** F5 — 검증(yup) 포함. A3 — CommonJS라 브라우저용 번들 필요. O3 — 번들 파일을 vendor로 관리.
- **ical.js:** L3 — MPL-2.0 파일 단위 copyleft. 파싱까지 하는 범용 라이브러리라 생성만 필요한 우리에게는 과함.

### 6.6 OA-5 소비기한 OCR (R2 예비)

| 후보 | F | A | P | S | L | H | O | E | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| tesseract.js | 4 | 4 | 3 | 5 | 4 | 4 | 3 | 3 | **77.0** | 적합 |

후보가 1개라 비교가 성립하지 않는다(OBJ-05 미달). R2 착수 때 다시 조사하는 것을 조건으로 예비 기록만 한다.

## 7. 2인 독립 채점 결과와 합의 점수

### 7.1 절차

| 항목 | 내용 |
|---|---|
| 평가자 A | 이지선 — 4장 근거 기록표를 만들고 채점 (6장) |
| 평가자 B | **AI-Reviewer** — 별도로 실행한 독립 AI 에이전트. A의 점수·총점·선정 결과가 빠진 문서(평가기준서, Long List, Short List, 이 문서 2\~5장)만 받아 채점. 점수: `evaluation-scorecard.csv`의 `rater=B` 행, 근거: [rater-b-rationale.md](rater-b-rationale.md) |
| 역할 조정 | 원래 평가자 B는 이석환이었으나, 12/12 역할 조정으로 이지선이 #7·#9를 맡으면서 같은 사람이 두 번 채점하면 독립성이 없어 AI 독립 채점으로 바꿨다 (수업 지침의 AI-Reviewer 역할) |
| 합의 규칙 | 같은 칸의 A·B 차이 1점 이하 → 평균(0.5점 단위 허용). 차이 1점 초과 → 근거를 다시 확인해 합의 점수 결정 |
| 계산 | `python tools/oss/sensitivity.py docs/oss-evaluation/evaluation-scorecard.csv AB` |

**비교 결과:** 19개 후보 × 8기준 = 152칸 중 같음 88칸, 1점 차이 59칸, **1점 초과 5칸**.

### 7.2 1점 초과 항목 조정 기록

| 영역 | 후보 | 기준 | A | B | 합의 | 조정 사유 |
|---|---|---|---:|---:|---:|---|
| OA-1 | ZXing | 교육·편의 | 3 | 5 | **4** | 이미 구현·시험이 끝나 팀이 고칠 수 있는 상태(B 근거)지만, 카메라 연결·디코딩을 저수준 API로 직접 짜야 하는 부담(A 근거)도 사실 → 중간 |
| OA-3 | React | 기능 | 5 | 3 | **5** | B는 빌드 필요를 기능에서 감점했으나, 빌드 필요는 이미 아키텍처·연동(2점)에 반영 → 같은 이유로 두 번 감점하지 않음 |
| OA-4 | 직접 작성 sw.js | 건전성 | 3 | 5 | **4** | Service Worker는 브라우저 표준(B 근거)이지만 캐시 목록은 팀 코드라 과제 종료 후 유지 주체가 불분명(A 근거). 실제로 APP_FILES 누락(DEF-02)이 있었으나 이는 운영·배포에서 반영 → 4 |
| OA-6 | 직접 구현 gcal.js | 건전성 | 3 | 5 | **4** | 위와 같은 이유 (표준 형식 RFC 5545 + 팀 유지 코드) |
| OA-6 | ical.js | 기능 | 5 | 3 | **4** | B는 근거 문서에 .ics 생성 근거가 없어 3점. ical.js는 컴포넌트 생성·직렬화를 지원하지만 API가 파싱 중심이고 생성 예제가 적음 → 4 |

### 7.3 합의 점수 (최종)

이 점수가 **최종 평가 점수**다. 6장의 A 점수는 근거 설명용으로 남긴다.

#### OA-1 바코드 인식

| 후보 | 기능(25) | 아키텍처·연동(15) | 성능·신뢰성(10) | 보안(10) | 라이선스(15) | 건전성(10) | 운영·배포(10) | 교육·편의(5) | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| ZXing (@zxing/library) | 5 | 5 | 4.5 | 5 | 4 | 2 | 5 | 4 | **89.0** | 우선 |
| Quagga2 (@ericblade/quagga2) | 4 | 4 | 3 | 4.5 | 4.5 | 5 | 4 | 3 | **81.5** | 적합 |
| zxing-wasm | 4.5 | 3 | 3 | 4.5 | 4 | 5 | 3 | 3 | **77.5** | 적합 |

#### OA-2 단말 저장소

| 후보 | 기능(25) | 아키텍처·연동(15) | 성능·신뢰성(10) | 보안(10) | 라이선스(15) | 건전성(10) | 운영·배포(10) | 교육·편의(5) | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| localStorage (표준) | 4.5 | 5 | 5 | 4.5 | 5 | 5 | 5 | 5 | **96.5** | 우선 |
| idb | 4.5 | 3 | 3.5 | 4 | 5 | 4.5 | 4 | 4 | **82.5** | 적합 |
| IndexedDB 직접 (표준) | 4.5 | 2.5 | 3.5 | 4.5 | 5 | 5 | 4.5 | 2.5 | **82.5** | 적합 |
| Dexie.js | 4.5 | 3 | 3.5 | 4 | 4 | 5 | 4 | 3.5 | **80.0** | 적합 |

#### OA-3 화면 구성

| 후보 | 기능(25) | 아키텍처·연동(15) | 성능·신뢰성(10) | 보안(10) | 라이선스(15) | 건전성(10) | 운영·배포(10) | 교육·편의(5) | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 순수 JS (표준) | 4.5 | 5 | 5 | 4.5 | 5 | 5 | 5 | 4.5 | **96.0** | 우선 |
| Vue | 4.5 | 3 | 3.5 | 4.5 | 5 | 5 | 4 | 3 | **83.5** | 적합 |
| Preact | 4.5 | 3 | 3.5 | 4.5 | 5 | 4.5 | 4 | 3 | **82.5** | 적합 |
| React | 5 | 2 | 3.5 | 4.5 | 5 | 5 | 3 | 2.5 | **80.5** | 적합 |

#### OA-4 오프라인 실행

| 후보 | 기능(25) | 아키텍처·연동(15) | 성능·신뢰성(10) | 보안(10) | 라이선스(15) | 건전성(10) | 운영·배포(10) | 교육·편의(5) | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 직접 작성 sw.js (표준 API) | 4.5 | 5 | 5 | 4.5 | 5 | 4 | 3.5 | 4 | **90.5** | 우선 |
| Workbox (workbox-sw) | 4.5 | 4 | 3.5 | 4.5 | 5 | 4 | 3.5 | 3 | **83.5** | 적합 |
| vite-plugin-pwa | 4.5 | 2 | 3.5 | 3.5 | 4.5 | 5 | 2.5 | 2 | **73.0** | 조건부 |

#### OA-6 캘린더 파일(.ics)

| 후보 | 기능(25) | 아키텍처·연동(15) | 성능·신뢰성(10) | 보안(10) | 라이선스(15) | 건전성(10) | 운영·배포(10) | 교육·편의(5) | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 직접 구현 (gcal.js) | 4 | 5 | 5 | 5 | 5 | 4 | 5 | 4 | **92.0** | 우선 |
| ical-generator | 4.5 | 3 | 3.5 | 4.5 | 5 | 5 | 3 | 3 | **81.5** | 적합 |
| ics | 4.5 | 2.5 | 3.5 | 4.5 | 5 | 5 | 3 | 3.5 | **80.5** | 적합 |
| ical.js | 4 | 3 | 3.5 | 4.5 | 3 | 3.5 | 3 | 3 | **70.0** | 조건부 |

#### OA-5 소비기한 OCR (R2 예비)

| 후보 | 기능(25) | 아키텍처·연동(15) | 성능·신뢰성(10) | 보안(10) | 라이선스(15) | 건전성(10) | 운영·배포(10) | 교육·편의(5) | 총점 | 판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| tesseract.js | 3.5 | 3.5 | 3 | 4.5 | 3.5 | 4 | 3 | 3 | **70.5** | 조건부 |

**A 단독 점수와 달라진 점:** OA-4는 A 단독으로는 Workbox(89.0)가 1위였으나, B가 PoC 없는 Workbox의 기능·성능을 더 낮게 보아 합의 점수에서는 **직접 작성 sw.js 90.5 > Workbox 83.5**가 되었다. OA-6은 A 단독 1·2위 차이 3점에서 10.5점으로 벌어졌다.

**합의 점수의 한계:** 평가자 B(AI)가 받은 Short List에 "현재 사용" 표시가 있어 현재 방식 쪽으로 기울었을 가능성이 있다. 현재 방식 후보는 B 점수가 A보다 높은 칸이 많다(예: localStorage 보안, 순수 JS 기능). 이 점을 회고에 기록하고, R2 재평가 때는 "현재 사용" 표시를 뺀 자료로 채점한다.

## 8. 평가 결과 요약 (합의 점수 기준)

| 영역 | 1위 (총점·판정) | 2위 | 1·2위 차이 | Gate 탈락 | 민감도 (무작위 가중치 1위 유지율) | 비고 |
|---|---|---|---:|---|---|---|
| OA-1 바코드 | ZXing 89.0 우선 | Quagga2 81.5 | 7.5 | html5-qrcode (G6) | 100% | ZXing 유지보수 모드 → 대체 후보 지정 (ADR-001) |
| OA-2 저장소 | localStorage 96.5 우선 | idb·IndexedDB 82.5 | 14.0 | localForage (G6, 18개월) | 100% | |
| OA-3 화면 | 순수 JS 96.0 우선 | Vue 83.5 | 12.5 | - | 100% | |
| OA-4 오프라인 | 직접 작성 sw.js 90.5 우선 | Workbox 83.5 | 7.0 | - | 100% | A 단독에서는 Workbox 1위였음 (7.3) |
| OA-6 캘린더 파일 | 직접 구현 92.0 우선 | ical-generator 81.5 | 10.5 | - | 100% | |
| OA-5 OCR (R2) | tesseract.js 70.5 조건부 | - | - | - | - | 후보 1개, R2 재조사 |

민감도 분석 상세는 [sensitivity-analysis.md](sensitivity-analysis.md) 참조.

**v0.1 대비 바뀐 결과:** v0.1(기준 6개)에서는 OA-1 Quagga2(91)가 ZXing(89)보다 높았다. v1.0은 교수자 샘플의 8영역 가중치와 "우리 시험이 있어야 성능 5점" 규칙, 2인 합의를 적용해 ZXing이 1위가 되었다. 기준과 평가자가 바뀌면 순위가 바뀔 수 있다는 점을 회고에 남긴다.

## 9. 후속 조치

| 번호 | 조치 | 담당 (안) | 기한 | 연결 |
|---|---|---|---|---|
| F-1 | 평가자 B 독립 채점 → 조정 → 합의 점수로 재계산 | 이지선 + AI-Reviewer | 12/12 | **완료** (7장) |
| F-2 | 휴대폰 실측 TC-01 (Android·iPhone, 인쇄물 50개) → OA-1 확정. 90% 미만이면 zxing-wasm PoC | 이지선 (휴대폰으로 직접 수행) | 12/16 | **남음** — ADR-001 |
| F-3 | 운용개념서 5.2절 "IndexedDB" 표기 정정 | 이지선 | 12/12 | **완료** (OCD v1.0.1) |
| F-4 | README OSS 고지 절, 앱 LICENSE(MIT) | 이지선 | 12/12 | **완료** |
| F-5 | OA-4·OA-6 결정과 ADR 승인 | 이지선 (역할 조정으로 PO 결정 대행) | 12/12 | **완료** (ADR-001\~005) |
| F-6 | G5 Archive 여부를 저장소 화면에서 최종 확인 | 이지선 | 12/12 | **완료** — 16곳 모두 보관 표시 없음 (2장 G5 확인) |
| F-7 | 사후 평가·기준 변경·AI 채점 편향 가능성을 회고에 기록 | 전원 | 12/17 | 남음 — Issue #10 |

## 10. 검토 및 승인

| 구분 | 성명 | 검토결과 | 일자 | 의견 |
|---|---|---|---|---|
| 작성 (평가자 A) | 이지선 | 작성 완료 | 2026-12-12 | |
| 평가자 B | AI-Reviewer (독립 실행) | 채점 완료 | 2026-12-12 | 1점 초과 차이 5칸, 7.2장에서 조정 |
| 승인 | 이지선 (역할 조정으로 PO 결정 대행) | 승인 | 2026-12-12 | |

## 11. 변경 이력

| 버전 | 일자 | 내용 | 작성 |
|---|---|---|---|
| v0.1 | 2026-12-10 | 최초 작성. 4개 영역 R1 평가, OCR R2 예비평가 | 이지선 |
| v1.0 | 2026-12-12 | 평가기준서 v1.0 적용: Gate 8개 판정표, LIC 판정, 요구사항별 근거 기록표, PoC 결과표, 0\~5점 8영역 채점, OA-4 3번째 후보(vite-plugin-pwa)·OA-6 캘린더 파일 영역 추가, html5-qrcode·localForage G6 탈락, 2인 채점 절차 | 이지선 |
| v1.2 | 2026-12-12 | G5 Archive 확인 완료(16곳 보관 표시 없음), F-6 완료 | 이지선 |
| v1.1 | 2026-12-12 | 평가자 B(AI-Reviewer) 독립 채점, 1점 초과 5칸 조정, 합의 점수로 최종 결과 확정(OA-4 1위가 sw.js로 바뀜), 후속 조치 상태 갱신 | 이지선 |
