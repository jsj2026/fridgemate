# LITE-05A Unit Test Record — MOD-A 등록·바코드·OCR

| 항목 | 내용 |
| --- | --- |
| 문서 ID | LITE-05A |
| 버전 | v1.0 |
| 모듈 | MOD-A 등록(`js/register.js`), 바코드(`js/barcode.js`, ZXing 0.23.0), OCR 자리(`js/ocr.js`, R2) |
| 모듈 개발 / 시험·기록 | 이석환 (개발, PR #44) / **이지선** (역할 조정으로 단위시험 작성·실행·기록, 12/12) |
| 기준 문서 | [MOD-A 설계서](../design/module-register-ocr.md), [인터페이스 정의서 v1.1](../architecture/interface-definition.md), [요구사항 명세서 v1.3](../requirements/system-software-requirements-specification.md), [바코드 앱 시험결과](../../demo/barcode-app-test/바코드_앱_시험결과_2026-12-01.md) |
| 결과 | **22 / 22 Pass** (+ 환경 점검 ENV Pass) |

## 1. 시험 환경

| 항목 | 내용 |
| --- | --- |
| 시험 대상 | main `c12c745` + CR-05·v1.4.3 작업본 (MOD-A 파일은 main과 같음) |
| 시험일 | 2026-12-12 |
| 시험 도구 | Playwright + Chromium (헤드리스), 화면 390×844, 시간대 Asia/Seoul |
| 카메라 | Chromium 가짜 카메라(`--use-fake-device-for-media-stream`, `--use-file-for-fake-video-capture`). 시험 스크립트가 EAN-13 라벨을 직접 그려 1280×720 영상으로 만들고, 실제 촬영처럼 축소·3° 회전·흐림 처리 |
| 실행 방법 | `python tools/test/run_tests_mod_a.py <앱 폴더> <결과 폴더>` (필요: `pip install playwright pillow`, `playwright install chromium`) |
| 결과 원본 | [results-mod-a.json](evidence/results-mod-a.json), 화면 증거 `docs/test/evidence/ut-a-*.png` |
| 제한 | 헤드리스 Chromium에는 BarcodeDetector가 없어 카메라 시험은 **ZXing 경로**(아이폰 Safari와 같은 경로)로만 확인했다. Android Chrome의 BarcodeDetector 경로와 실제 인쇄물·휴대폰 카메라 시험(TC-01, NFR-REL-001 90%, NFR-PERF-002 p95 3초)은 휴대폰 실측으로 확인해야 한다. |

## 2. 시험 항목과 결과

MOD-A가 공개한 함수(`FM.barcode.validEan13`·`lookup`·`start`)와 MOD-A 화면(등록 탭, 바코드 창)을 다른 모듈 화면을 거치지 않고 확인했다. 소비기한 기대값은 시험 당일 기준 상대값(오늘 + 권장 기간)이라 언제 실행해도 같은 판정이 나온다.

### 2.1 바코드 조회 함수 (barcode.js `FM.barcode.validEan13`·`lookup`)

| ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| UT-A-01 | EAN-13 형식·검사 자리 확인 | INT-002 (CR-03), FUN-007 | 올바른 번호 2개만 true, 검사 자리 틀림·12자리·문자 포함·빈칸은 false | [true, false, false, false, true, false] | **Pass** |
| UT-A-02 | 정상 상품 조회 → 모든 칸 채움, 소비기한 = 오늘 + 권장 기간 | FUN-008, FUN-015, DAT-013 | 한우 등심 구이용/냉장/1팩/2026-12-17, 빈칸 없음 | 한우 등심 구이용/냉장/1팩/2026-12-17, missing=[] | **Pass** |
| UT-A-03 | 소비기한 정보 없는 상품 → 소비기한 빈칸 (임의 기본값 넣지 않음) | FUN-015, FUN-055 | found=true, expiryDate='', missing=['expiryDate'] | found=True, expiryDate='', missing=['expiryDate'] | **Pass** |
| UT-A-04 | 품목명 없는 상품 → 품목명 빈칸 | FUN-010, FUN-055 | found=true, name='', missing에 name 포함 | found=True, name='', missing=['name'] | **Pass** |
| UT-A-05 | 미등록 번호 → 다섯 칸 모두 직접 입력 | FUN-010, SYS-012 | found=false, reason='not-found', missing 5개 | found=False, reason=not-found, missing=5개 | **Pass** |
| UT-A-06 | 상품 DB 로드 실패 → 오류 없이 직접 입력 안내 | FUN-010, SYS-012 | found=false, reason='db-error' | found=False, reason=db-error | **Pass** |

### 2.2 등록 화면·바코드 창 (register.js, 번호 직접 입력 경로)

| ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| UT-A-07 | 카메라를 못 쓸 때 번호 직접 입력 → 등록 폼 자동 채움 | FUN-009, FUN-008, SYS-012 | 직접 입력 안내 표시, 품목명·소비기한·수량·단위·보관 위치·바코드 채움 | 안내='카메라를 열지 못했어요. 바코드 번호를 직접 입력해 주세요.' / 한우 등심 구이용/2026-12-17/1팩/냉장/2001000000012 | **Pass** |
| UT-A-08 | 빈칸(품목명) 빨간 강조 + 커서 이동 + 안내 | FUN-010, FUN-055 | 품목명 칸 강조, 커서가 품목명 칸, 안내에 "품목명" | 강조=['reg-name'], 커서=reg-name, 안내=' · 500g 빨간 칸(품목명)을 직접 입력해 주세요.' | **Pass** |
| UT-A-09 | 이전 상품 값 재사용 안 함 | FUN-010 | 앞 상품(한우) 이름이 남지 않음, 바코드 값은 새 번호 | 품목명='', 바코드=2003000000016 | **Pass** |
| UT-A-10 | 12자리 등 잘못된 번호 → 안내 후 다시 입력 | INT-002, FUN-016 | 창이 닫히지 않고 "올바르지 않아요" 안내 | 창 유지=True, 안내='13자리 바코드 번호가 올바르지 않아요. 다시 확인해 주세요.' | **Pass** |
| UT-A-11 | 바코드 창 취소 → 등록 폼 변화 없음 | FUN-009 | 창 닫힘, 폼 값 그대로 | 창 닫힘=True, 폼 같음=True | **Pass** |
| UT-A-12 | 필수값 빈칸 저장 거부 + 안내 | FUN-016 | 저장 안 됨, "품목명을 입력해 주세요." | 저장 0→0건, 안내='품목명을 입력해 주세요.' | **Pass** |
| UT-A-13 | 직접 입력 등록 → 저장 후 목록 탭 | FUN-013, INT-005 | 두부/1개/냉장 1건, 목록 탭 표시 | ['두부/1개/냉장'], 탭=list | **Pass** |
| UT-A-14 | 품목 사전에 있는 이름 → 보관 위치·소비기한 기본값 | FUN-015, FUN-014 | 보관 위치=냉장, 소비기한=2026-12-19 | 냉장, 2026-12-19 | **Pass** |
| UT-A-15 | 단위 g ↔ 개 전환 시 "양/수량" 표시와 기본값 | FUN-013 (12/10 단위) | g: '양 (무게, g)', 수량칸 빈칸 / 개: '수량', 1 | g: '양 (무게, g)', '' / 개: '수량', '1' | **Pass** |
| UT-A-16 | 바코드 상품 단위가 목록에 없으면 추가해 표시 | FUN-008, DAT-013 | 단위 '모' 선택됨 | 바코드 2001000000258 → 단위 '모' | **Pass** |
| UT-A-17 | "소비기한 직접 입력" 버튼 → 날짜 칸으로 이동 (OCR은 R2) | FUN-022, CR-04 | 날짜 칸 포커스, 촬영 창 안 열림, FM.ocr.start 미구현(null) | 포커스=reg-date, 창 열림=False, ocr.start=null:True — OCR(FUN-017~021)은 CR-04로 R2 이월, 시험 대상 아님 | **Pass** |

### 2.3 카메라 인식 (가짜 카메라 + ZXing)

| ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| UT-A-18 | 가짜 카메라 EAN-13 라벨 3종 → ZXing 인식 → 폼 반영 | FUN-007, INT-002, NFR-PERF-002 | 3개 모두 번호 일치, 엔진=ZXing, 각 10초 이내 | NORMAL: 2001000000012 ZXing 0.25초; MISSING_EXPIRY: 2002000000019 ZXing 0.24초; MISSING_NAME: 2003000000016 ZXing 0.34초 — 헤드리스 Chromium(BarcodeDetector 없음) → 아이폰 Safari와 같은 ZXing 경로 | **Pass** |
| UT-A-19 | 카메라 인식 후 빈칸 강조 (소비기한 없음·품목명 없음) | FUN-010, FUN-055 | NORMAL 없음, MISSING_EXPIRY=['reg-date'], MISSING_NAME=['reg-name'] | {"NORMAL": [], "MISSING_EXPIRY": ["reg-date"], "MISSING_NAME": ["reg-name"]} | **Pass** |
| UT-A-20 | 바코드 인식 중 외부 전송 없음 (같은 출처만 요청) | NFR-SEC-002, SYS-014 | 요청 호스트 127.0.0.1:8767만 (글꼴 요청은 차단·제외) | 요청 호스트=['127.0.0.1:8767'] | **Pass** |
| UT-A-21 | 10초 동안 인식 못 하면 카메라 끄고 직접 입력 안내 | FUN-009 | 약 10초 뒤 "10초 동안 인식하지 못했어요", 카메라 숨김 | 10.2초, 안내='10초 동안 인식하지 못했어요. 바코드 아래 숫자 13자리를 직접 입력해 주세요.', 카메라 숨김=True | **Pass** |
| UT-A-22 | 카메라 권한 거부 → 번호 직접 입력 안내 | FUN-009, SYS-012 | "카메라 권한이 없어요" 또는 "카메라를 열지 못했어요" + 직접 입력 | 안내='카메라를 열지 못했어요. 바코드 번호를 직접 입력해 주세요.' | **Pass** |

### 2.4 환경

| ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| ENV | 시험 중 자바스크립트 오류 | - | 0건 | 0건  | **Pass** |

## 3. 요구사항 시험 범위

| 요구사항 | 내용 | 우선순위 | 시험 | 상태 |
| --- | --- | --- | --- | --- |
| FUN-007 / INT-002 | EAN-13 인식, 13자리 반환 (CR-03) | Must | UT-A-01, 18 | Pass (ZXing 경로) |
| FUN-008 | 상품 정보 채움 (R1: 내장 가상 DB) | Must | UT-A-02, 07, 16 | Pass |
| FUN-009 | 10초 미인식·권한 거부 → 직접 입력 | Must | UT-A-07, 11, 21, 22 | Pass |
| FUN-010 | DB 없음·실패 → 직접 입력 | Must | UT-A-04\~06, 08, 09 | Pass |
| FUN-011 | 사용자 입력 상품명을 바코드와 함께 저장해 다음 스캔에 자동 채움 | Should | - | **미구현** (`FM.store.getProduct`·`saveProduct`는 있으나 MOD-A가 호출하지 않음) |
| FUN-012 | 같은 바코드 미처리 재료 → "새로 추가 / 수량 더하기" 선택 | Should | - | **미구현** |
| FUN-013 | 직접 입력 등록 | Must | UT-A-13 | Pass |
| FUN-014 | 품목 사전 자동완성 최대 5개 | Should | UT-A-14 (사전 일치) | **부분** — 브라우저 datalist 사용, 5개 제한 없음 |
| FUN-015 | 소비기한·보관 위치 기본값, 정보 없으면 빈칸 | Should | UT-A-02, 03, 14 | Pass |
| FUN-016 | 필수값 검사 | Must | UT-A-10, 12 | Pass |
| FUN-017\~022 | 소비기한 촬영 OCR | Should | UT-A-17 (자리만) | **R2 이월** (CR-04) |
| NFR-SEC-002 | 영상 외부 전송 0건 | Must | UT-A-20 | Pass |
| NFR-PERF-002 | 인식 p95 3초 | Must | UT-A-18 (0.24\~0.27초, PC) | PC Pass, 휴대폰 미확인 |
| NFR-REL-001 | 인식률 90% | Must | UT-A-18 (3/3), 바코드 앱 시험 100/100 | 가상 라벨 Pass, 실물 미확인 |

FUN-011·012·014는 [요구사항 관리표](../common/requirement-register.md)에 이미 "미구현·부분(Should)"으로 기록되어 있다. R1 Must 미완료는 없다.

## 4. 발견 결함

| ID | 내용 | 심각도 | 조치 |
| --- | --- | --- | --- |
| - | MOD-A 시험 중 결함 없음 | - | - |

참고: 첫 실행에서 UT-A-13이 Fail(단위 '팩'으로 저장)이었으나, 원인은 **시험 순서**였다. 앞 시험(UT-A-08)에서 품목명이 빈 바코드 상품을 채운 폼이 그대로 남아 있었는데, 이것은 "빈칸만 사용자가 채워 저장"하는 의도된 흐름(FUN-010)이다. UT-A-13을 새 화면에서 시작하도록 시험을 고쳤고 Pass했다. 앱 결함이 아니라 시험 설계 문제로 기록한다.

## 5. 시험 설계 이유

- **카메라를 가짜 영상으로 시험:** 헤드리스 환경에서도 실제 `getUserMedia → canvas → ZXing` 경로가 돌아가도록 Chromium 가짜 카메라에 라벨 영상을 넣었다. 라벨은 외부 라이브러리 없이 EAN-13 규격(L·G·R 패턴, 첫 자리 패리티)으로 직접 그려, 시험 도구 의존성을 Pillow 하나로 줄였다.
- **테스트 케이스 3종:** 가상 DB의 NORMAL·MISSING_EXPIRY·MISSING_NAME을 하나씩 골라, 인식뿐 아니라 인식 뒤 빈칸 강조(FUN-010·055)까지 이어서 확인했다.
- **외부 전송 확인(UT-A-20):** 카메라 인식 동안 브라우저가 보낸 모든 요청의 호스트를 모아, 같은 출처(로컬 서버) 외 요청이 없음을 확인했다.

## 6. 화면 증거

| 시험 | 화면 |
| --- | --- |
| UT-A-07 번호 직접 입력 → 자동 채움 | ![](evidence/ut-a-07-filled.png) |
| UT-A-08 품목명 빈칸 강조 | ![](evidence/ut-a-08-missing-name.png) |
| UT-A-18 가짜 카메라 → ZXing 인식 | ![](evidence/ut-a-18-camera-zxing.png) |
| UT-A-21 10초 미인식 → 직접 입력 안내 | ![](evidence/ut-a-21-timeout.png) |

## 7. Module Release Note (MOD-A)

| 항목 | 내용 |
| --- | --- |
| 모듈 버전 | MOD-A R1 (앱 v1.4.3) |
| 포함 기능 | 바코드 인식(BarcodeDetector → ZXing), 가상 DB 조회, 빈칸 강조, 직접 입력 등록, 단위(개·g·ml 등), 품목 사전 기본값 |
| ICD 버전 | 인터페이스 정의서 v1.1 (바코드 결과 형식 CHG-01 반영) |
| Known Issue | ① FUN-011·012 미구현 (Should) ② FUN-014 자동완성 5개 제한 없음 ③ OCR R2 ④ 휴대폰 실측(TC-01) 미완료 ⑤ ZXing은 유지보수 모드 (ADR-001 전환조건) |
| 변경 (v1.4.3) | MOD-A 코드 변경 없음. ZXing 파일이 앱 설치 때 미리 저장되도록 `sw.js` 변경(DEF-02, 통합 시험 기록 참조) |

## 8. Dependency List (MOD-A)

| 이름 | 버전 | 라이선스 | 출처 | 위치 | 사용 방식 |
| --- | --- | --- | --- | --- | --- |
| ZXing (`@zxing/library`) | 0.23.0 | Apache-2.0 | https://github.com/zxing-js/library | `js/vendor/zxing/zxing-library-0.23.0.min.js`, `js/vendor/zxing/LICENSE` | BarcodeDetector가 없을 때 지연 로드, 수정 없음 |
| BarcodeDetector | 웹 표준 | - | 브라우저 내장 | - | 있으면 1순위 |
| 가상 상품 DB | 팀 자체 데이터 | - | `data/demo-products.json` (100개) | - | CR-03 |
| (시험 도구) Playwright, Pillow | - | Apache-2.0, MIT-CMU | pip | - | 시험에만 사용, 앱에 포함 안 됨 |

## 9. 검토 (AI 독립 검토 + 사람 확인)

| REV | 대상 | 지적 | Severity | 조치 | 상태 |
| --- | --- | --- | --- | --- | --- |
| REV-A-01 | register.js | FUN-011(상품명 학습 저장)이 구현되지 않음. 저장소 함수(`getProduct`·`saveProduct`)는 이미 있어 연결만 하면 됨 | Minor (Should) | R2 Backlog로 이월 권고, 최종보고서에 사유 기록 | Open |
| REV-A-02 | register.js | FUN-012(같은 바코드 처리) 미구현 → 같은 상품을 두 번 스캔하면 행이 2개 생김 | Minor (Should) | R2 Backlog | Open |
| REV-A-03 | barcode.js | ZXing을 첫 스캔 때만 받아서 업데이트 직후 오프라인 첫 스캔이 안 됨 | Minor | 통합 DEF-02로 수정(v1.4.3) | Closed |
| REV-A-04 | ocr.js | `FM.ocr.start = null` 자리 파일이 화면에 로드됨(R2 이월). 동작 영향 없음 | Info | R2 착수 시 구현 | Open |

검토 방법: AI(Claude)가 MOD-A 소스와 요구사항 FUN-007\~022를 대조해 지적을 만들고, 이지선이 각 지적을 코드·시험으로 확인해 판정했다.

## 10. 결론

R1 MOD-A의 Must 요구사항은 단위시험 22개로 모두 확인했다(Pass). Should 3건(FUN-011·012 미구현, FUN-014 부분)은 요구사항 관리표와 같이 Known Issue로 남긴다. 실제 휴대폰 카메라 시험이 남아 있으며, 결과는 OSS 상세평가표 5장과 ADR-001 전환조건 판단에 쓴다.

## 11. 변경 이력

| 버전 | 일자 | 내용 | 작성 |
| --- | --- | --- | --- |
| v1.0 | 2026-12-12 | 최초 작성. 단위시험 스크립트 `tools/test/run_tests_mod_a.py` 작성, 22/22 Pass, Release Note·Dependency List·검토 기록 포함 | 이지선 |
