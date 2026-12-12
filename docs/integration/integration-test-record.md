# LITE-06 Integration & Test Record (통합 시험 기록)

| 항목 | 내용 |
| --- | --- |
| 문서 ID | LITE-06 |
| 버전 | v1.3 |
| 작성 | 이정남 (통합 담당), v1.2 갱신: 이지선 (역할 조정으로 통합 시험 재수행) |
| 기준 문서 | [체계 구성도](../architecture/system-configuration.md), [인터페이스 정의서](../architecture/interface-definition.md), 모듈 설계서 (docs/design/) |
| 결론 | **통합 완료.** Step-1 결함 3건 수정·재시험 Pass, Step-2 9/9, Step-3 8/8 Pass, 배포(오프라인) 확인 Pass (v1.2: 앱 v1.4.3에서 IT-DEP-003 추가, 자동 시험 49/49 Pass). 통합 중 찾은 결함 1건(DEF-01)은 PR #46으로 해결, 변경·추적성 문제 CHG-01\~04는 문서 개정·변경요청으로 모두 처리 |

## 1. 모듈 구성

| 모듈 | 기능 | 담당 | 주요 파일 | 관련 PR |
| --- | --- | --- | --- | --- |
| MOD-A | 등록(바코드·직접 입력), 소비기한 OCR | 이석환 | js/register.js, js/barcode.js, js/ocr.js, data/demo-products.json | #24(설계), #44(바코드) |
| MOD-B | 소비·폐기 처리, 알림, 설정, 백업·복원 | 이지선 | js/process.js, js/alert.js, js/settings.js, js/backup.js | #26, #27, #28, #29, #46(이석환, 일부 사용 후 다시 넣기) |
| MOD-C | 공통 기반(저장소·화면 틀·상태 계산), 목록, 레시피 | 이정남 | js/common/*, js/list.js, js/recipe.js, css/style.css | #20, #21, #22, #39 |

## 2. 통합 진입 조건 (Integration Entry)

| 모듈 | 구현 | 리뷰 | 진입 판정 | 비고 |
| --- | --- | --- | --- | --- |
| MOD-C | 완료 (PR #20\~#22, #39) | 작성자 확인, 단위시험 15/15 Pass ([LITE-05C](../test/unit-test-record-mod-c.md)) | 충족 | 다른 모듈이 사용하는 공통 함수 제공 |
| MOD-B | 완료 (PR #26\~#29) | 이정남 Approve 후 머지 (11/28) | 충족 | |
| MOD-A | 바코드 완료 (PR #44, 12/2), OCR은 R2 이월 (12/6 PO 결정) | 작성자 머지 | 충족 (바코드) | OCR 버튼은 "준비 중" 안내로 동작 (IT-AC-009) |

## 3. 통합 순서 (Integration Sequence)

지침서의 기본 순서는 Step-1 A+B, Step-2 A+B+C이다. FridgeMate는 모든 모듈이 MOD-C의 공통 저장소(FM.store)를 거쳐 정보를 주고받는 구조이고 MOD-A가 가장 늦게 완성되어, 아래 순서로 조정했다 (결정 D-11).

| 단계 | 통합 대상 | 확인하는 인터페이스 | 상태 |
| --- | --- | --- | --- |
| Step-1 | MOD-B + MOD-C | 처리·알림·설정·백업 ↔ 공통 저장소·목록 | 완료 (11/28, 결함 3건 수정 후 재시험 Pass) |
| Step-2 | MOD-A + MOD-C | 바코드 조회 → 등록 폼 → 저장소 → 목록 | 완료 (12/6, 9/9 Pass) |
| Step-3 | MOD-A + MOD-B + MOD-C | 등록 → 상태 판정 → 임박 요약 → 처리 → 백업 (E2E) | 완료 (12/6, 8/8 Pass) |

## 4. 시험 환경 (Environment)

| 단계 | 내용 |
| --- | --- |
| Step-1 | Windows 노트북, `python -m http.server`, Edge, 시험 브랜치 `test/jiseon-prs` (11/28) |
| Step-2·3 | 아래 표 |

| 항목 | 내용 |
| --- | --- |
| 시험 대상 | main `a497a21`(PR #44 바코드, #46 일부 사용 후 다시 넣기 머지 후) + MOD-C 업데이트(12/6: 레시피 42개, 품목 사전 204개, 오프라인 실행 sw.js) |
| 시험일 | 2026-12-06 |
| 시험 도구 | Playwright + Chromium (헤드리스), 화면 크기 390×844 (스마트폰 크기) |
| 실행 방법 | `python tools/test/run_tests.py <앱 폴더> <결과 폴더>` — 로컬 서버를 띄우고 앱을 실제로 조작해 결과·화면을 저장 |
| 결과 원본 | [results.json](../test/evidence/results.json), 화면 증거: `docs/test/evidence/*.png` |
| 제한 | 헤드리스 환경에는 카메라가 없어 바코드는 **번호 직접 입력 경로**로 시험. 실제 카메라 인식은 휴대폰 시험(시험지, PR #44) 별도 |

## 5. 시험 결과 (Test Cases)

### Step-1: MOD-B + MOD-C

| TC ID | 시험 내용 | 방법 | 결과 | 근거 |
| --- | --- | --- | --- | --- |
| IT-BC-001 | MOD-B PR 4개를 한 브랜치에 병합 시 충돌 여부 | `git merge pr-26 pr-27 pr-28 pr-29` | **Pass** | 충돌 없음, 4 files changed, 684 insertions, 45 deletions |
| IT-BC-002 | 통합 후 앱 로드 | 로컬 서버 실행 후 접속 | **Pass** | 서버 로그에서 js·css·data 파일 모두 HTTP 200 |
| IT-BC-003 | 설정 화면 표시 (MOD-B 화면이 MOD-C 화면 틀에 표시) | 설정 탭 확인 | **Pass** | 임박 알림 기준, 단말 알림, 백업·복원 화면 표시 |
| IT-BC-004 | 설정 저장 인터페이스 | settings.js가 쓰는 저장 함수와 storage.js 비교 | **Pass** | storage.js에 `saveSettings` 존재(189행) |
| IT-BC-005 | 알림 권한 요청 위치 | settings.js 확인 | **Pass** | 알림 토글에서 `Notification.requestPermission` 호출(111행) |
| IT-BC-006 | 품목명 데이터 필드 | alert.js 가정(`item.name`)과 storage.js 비교 | **Pass** | storage.js가 `name` 필드로 저장 |
| IT-BC-007 | 알림 필터 → 목록 반영 | list.js가 알림 필터를 사용하는지 확인 | **Fail** | list.js에 `alert.matches` / `fm:filter` 사용 없음 → #30 |
| IT-BC-008 | 알림 요약 화면 스타일 | alert.js가 쓰는 class와 style.css 비교 | **Fail** | `.alert-line.*`, `.stat.active`, `.filter-note` 미정의 → #31 |
| IT-BC-009 | 화면 용어 일관성 | 화면 문구 검색 | **Fail** (경미) | "유통기한" 4곳 잔존 → #32 |

IT-BC-004\~006은 이지선님이 PR #27에 정리한 "다른 담당자들과 맞춰야 할 것들"을 코드로 확인한 결과다.

### Step-2: MOD-A + MOD-C

| TC ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| IT-AC-001 | 카메라 없음 → 번호 직접 입력으로 전환 | FUN-009, SYS-012 | 직접 입력 안내 표시 | 카메라를 열지 못했어요. 바코드 번호를 직접 입력해 주세요. | **Pass** |
| IT-AC-002 | 잘못된 바코드 번호(검증 숫자 오류) 거부 | INT-002 | "올바르지 않아요" 안내, 창 유지 | 13자리 바코드 번호가 올바르지 않아요. 다시 확인해 주세요. | **Pass** |
| IT-AC-003 | 정상 바코드 조회 → 등록 폼 자동 채움 | FUN-008, SYS-002 | 품목명·분류·보관·소비기한(오늘+5일)·단위 채움 | {"name": "한우 등심 구이용", "date": "2026-12-11", "unit": "팩", "storage": "냉장", "code": "2001000000012", "cat": "육류"} | **Pass** |
| IT-AC-004 | 저장 → 공통 저장소 → 목록 표시 | FUN-013, FUN-001, ICD v1.0 | 바코드 포함 저장, 목록 탭으로 이동, 첫 행 표시 | tab=list, 저장 1건(barcode=2001000000012), 목록: 🥩 한우 등심 구이용 냉장 · 1팩 · 12.11까지 D-5 | **Pass** |
| IT-AC-005 | 소비기한 누락 상품 → 빈칸 강조, 저장 거부 | FUN-010, FUN-015, FUN-016 | 날짜 빈칸+빨간 표시, 저장 시 안내 | 날짜="", 강조=1, 저장 안내="소비기한 날짜를 입력해 주세요." | **Pass** |
| IT-AC-006 | 빈칸 직접 입력 후 저장 완료 | FUN-010, SYS-012 | 저장 2건째 | 2건 | **Pass** |
| IT-AC-007 | DB에 없는 바코드 → 직접 입력 안내 | FUN-010, SYS-012 | "등록되지 않은 바코드" 안내, 폼 비움 | 8801234567893 등록되지 않은 바코드예요. 모든 칸을 직접 입력해 주세요. | **Pass** |
| IT-AC-008 | 식품명 누락 상품 → 품목명 칸 강조 | FUN-010 | 품목명 빨간 칸 안내, 이전 값 재사용 안 함 | 2003000000016 · FM목장 · 육류 · 500g 빨간 칸(품목명)을 직접 입력해 주세요. | **Pass** |
| IT-AC-009 | 소비기한 촬영(OCR) 버튼 → 준비 중 안내 | FUN-017 (R2 이월) | 오류 없이 "준비 중" 안내 | 소비기한 촬영 기능은 준비 중이에요. | **Pass** |

### Step-3: MOD-A + MOD-B + MOD-C (E2E)

| TC ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| IT-ABC-001 | 바코드 등록(A) → 상태 판정(C) → 임박 요약(B) 갱신 | FUN-031\~034, SYS-003, SYS-011 | 임박 2개(우유, 한우) 요약에 표시 | 2 보관 중 2 3일 이내 0 기한 지남 ⚠️ 임박 2개 · 한우 등심 구이용, 우유 | **Pass** |
| IT-ABC-002 | 요약의 임박 필터(B) → 목록(C) 거르기 | Issue #30, FUN-034 | 임박 2개만 목록 표시 | 2개 | **Pass** |
| IT-ABC-003 | 목록 선택(C) → 일부 소비(B) → 수량 갱신·이력 저장(C) | FUN-025, FUN-028, FUN-029, US-05 | 우유 2→1개, 이력 1건 | {"q": 1, "h": 1} | **Pass** |
| IT-ABC-004 | 전부 소비 → 목록에서 사라짐 | FUN-025, FUN-028 | 우유 없음, 한우만 남음 | 한우 등심 구이용 | **Pass** |
| IT-ABC-005 | 목록 여러 개 선택(C) → 일괄 폐기(B) | FUN-030, Issue #30 | 두부·요거트 폐기, 한우만 남음 | 한우 등심 구이용 | **Pass** |
| IT-ABC-008 | 처리 이력 종류 기록 (소비/폐기 구분) | FUN-028, DAT-005, ICD 이력 형식 | 우유=소비, 두부·요거트=폐기 | 우유:소비, 우유:소비, 두부:폐기, 요거트:폐기 | **Pass** |
| IT-ABC-006 | 설정(B) 임박 기준 변경 → 상태 판정(C) 즉시 반영 | FUN-033, settings:changed | 기준 1일 → 한우(D-1) 계속 임박 | 🥩 한우 등심 구이용 냉장 · 1팩 · 12.07까지 임박 D-1 | **Pass** |
| IT-ABC-007 | 백업 파일 내보내기(B) ← 공통 저장소(C) | FUN-041, DAT-010 | JSON 파일에 현재 재료 포함 | 파일명 fridgemate-backup-20261206.json, items 1건 | **Pass** |

### 배포 확인: 오프라인 실행 (12/6 추가)

GitHub Pages는 파일만 올려 두는 정적 배포라, 앱 파일을 기기에 저장해 두는 Service Worker(`sw.js`)를 추가해 인터넷 없이도 열리게 했다.

| TC ID | 시험 내용 | 요구사항 | 기대 결과 | 실제 결과 | 판정 |
| --- | --- | --- | --- | --- | --- |
| IT-DEP-001 | 앱 파일 미리 저장 (Service Worker 설치) | SYS-007, FUN-044, SYS-013 | Service Worker가 화면을 관리, 앱 파일 저장 | 관리 중=True, 저장된 파일 26개 (v1.4.3, 12/12 재시험) | **Pass** |
| IT-DEP-002 | 인터넷 없이 앱 열기 → 목록 보기 → 직접 입력 등록 | SYS-007, FUN-044 | 오프라인 표시, 목록 표시, 등록 후 1건 늘어남 | 오프라인 표시=True, 목록 2건 → 등록 후 3건 | **Pass** |
| IT-DEP-003 (12/12 추가) | 앱이 불러오는 파일이 모두 미리 저장 목록(APP_FILES)에 있음 + 설치 직후 오프라인에서 ZXing 파일 사용 가능 | SYS-007, FUN-044, ADR-001·004 | 누락 0건, 오프라인 ZXing 열림 | 점검 파일 22개, 누락 0, 오프라인 ZXing=True (v1.4.3). **v1.4.2에서는 Fail** — ZXing 누락, 오프라인 ZXing=False | **Pass** |

> **DEF-02 (12/12, 이지선 발견·수정):** ZXing 파일이 APP_FILES에 없어, BarcodeDetector가 없는 기기(아이폰 Safari)에서 앱 업데이트 직후 오프라인으로 처음 스캔하면 인식 엔진을 불러오지 못했다(번호 직접 입력은 가능). OSS 최종선정서 9장·D-3 결정에 따라 앱 v1.4.3에서 APP_FILES에 추가했고, 같은 문제가 다시 생기지 않도록 IT-DEP-003 자동 점검을 넣었다.

시험 중 자바스크립트 오류: 0건

### 화면 증거

| 시험 | 화면 |
| --- | --- |
| IT-AC-001 카메라 없음 → 직접 입력 | ![](../test/evidence/it-ac-01-fallback.png) |
| IT-AC-003 바코드 조회 → 폼 채움 | ![](../test/evidence/it-ac-03-filled.png) |
| IT-AC-005 소비기한 누락 강조 | ![](../test/evidence/it-ac-05-missing-expiry.png) |
| IT-ABC-001 등록 → 임박 요약 | ![](../test/evidence/it-abc-01-alert.png) |
| IT-ABC-003 일부 소비 | ![](../test/evidence/it-abc-03-consume.png) |
| IT-DEP-002 인터넷 없이 실행 | ![](../test/evidence/it-dep-02-offline.png) |

## 6. 결함·변경 목록 (Defect / Change)

### Step-1에서 발견 (처리 완료)

| Issue | 내용 | 유형 | 심각도 | 담당 | 상태 |
| --- | --- | --- | --- | --- | --- |
| [#30](https://github.com/jsj2026/fridgemate/issues/30) | 알림 필터·일괄 처리가 목록과 연결되지 않음 | Protocol/API | Major | 이정남 | 수정, 재시험 Pass (IT-ABC-002, 005로 재확인) |
| [#31](https://github.com/jsj2026/fridgemate/issues/31) | 알림 요약 화면 스타일 누락 | Configuration | Minor | 이정남 | 수정, 재시험 Pass |
| [#32](https://github.com/jsj2026/fridgemate/issues/32) | "유통기한" 문구 잔존 | Data (용어) | Minor | 이정남 | 수정, 재시험 Pass |
| [#33](https://github.com/jsj2026/fridgemate/issues/33) | 인터페이스 정의서 필드명이 코드와 다름 | Data Contract | Minor | 이정남 | 수정 (PR #37) |
| [#35](https://github.com/jsj2026/fridgemate/issues/35) | MOD-A 바코드·OCR 앱 미연결 | 미통합 | Critical | 이석환 | 바코드 해결 (PR #44), OCR은 R2 이월 → 종료 가능 |

### Step-2·3에서 발견 (12/6)

시험은 모두 Pass였지만, PR #44의 코드와 기준 문서(요구사항 명세서·인터페이스 정의서)를 대조하는 과정에서 아래 불일치를 찾았다. 기능 오류가 아니라 **형상·추적성 문제**이므로 Change Issue로 관리한다.

| ID | 내용 | 유형 | 심각도 | 조치 |
| --- | --- | --- | --- | --- |
| CHG-01 | 바코드 결과가 ICD v1.0의 `{barcode, name, category}`보다 많은 칸(소비기한·수량·단위·보관·missing·reason 등)을 넘김 (barcode.js 주석에도 "ICD 변경 Issue 필요") | Interface Change | Major | **해결**: 인터페이스 정의서 v1.1로 개정 (바코드 결과·이력 형식) |
| CHG-02 | 코드·커밋이 명세서에 없는 요구사항 ID(FUN-055, DAT-013, SYS-018)를 참조 | Traceability Gap | Major | **해결**: CR-03으로 FUN-055·DAT-013을 명세서 v1.2에 추가. SYS-018은 SYS-012에 포함 (생성 스크립트 주석 정정은 MOD-A 담당에게 요청) |
| CHG-03 | 공개 상품 DB(INT-003·004) 대신 내장 가상 DB 100개 사용, 바코드 형식은 EAN-13만 지원 (FUN-007은 EAN-8·UPC-A 포함) | Requirement Change | Major | **해결**: 변경요청 CR-03 승인 (PO, 12/6). R1은 가상 DB·EAN-13, 공개 DB·다른 형식은 R2 |
| CHG-04 | `feature/partial-use-putback` 브랜치(일부 사용 후 다시 넣기, process.js·storage.js 수정)가 머지되지 않고 남아 있음 | Configuration | Minor | **해결**: PR #46으로 통합 담당 검토(기존 시험 35건 Pass, 충돌 없음) 후 머지 |
| DEF-01 | **폐기 처리 이력이 '소비'로 저장됨.** process.js는 `action:'discard'`로 넘기는데 storage.js `addHistory`는 `type:'폐기'`만 인식 (MOD-B ↔ MOD-C 데이터 약속 불일치) | Data Contract (Defect) | Major | **해결**: PR #46에서 storage.js가 `action`도 받도록 수정. 재시험 IT-ABC-008 Pass |
| DEF-02 | **ZXing 파일이 미리 저장 목록(APP_FILES)에 없음.** 아이폰 등에서 앱 업데이트 직후 오프라인 첫 스캔 시 인식 엔진을 못 불러옴 (12/12 OSS 평가 중 코드 검사로 발견) | Deployment (Defect) | Minor (번호 직접 입력으로 등록은 가능) | **해결**: 앱 v1.4.3에서 APP_FILES에 추가, IT-DEP-003으로 재발 방지 |

**DEF-01을 처음 시험에서 놓친 이유:** 처음 IT-ABC-005는 폐기 후 남은 재료와 이력 "개수"만 확인하고 이력의 "종류"는 확인하지 않았다. PR #46을 검토하며 코드를 읽다가 불일치를 발견했고, 결함을 직접 재현(두부 폐기 → 이력 `두부:소비`)한 뒤 시험 IT-ABC-008을 추가했다. 시험이 Pass여도 무엇을 확인하지 않았는지 따져 봐야 한다는 교훈을 남긴다.

## 7. 재시험 (Retest)

| 대상 | 재시험 내용 | 결과 |
| --- | --- | --- |
| #30 | 요약 임박 필터 → 목록 / 여러 개 선택 → 일괄 처리 | **Pass** (11/29), 12/6 IT-ABC-002·005로 다시 Pass |
| #31 | 알림 줄 색 구분, 선택된 숫자 칸 표시 | **Pass** (11/29) |
| #32 | 화면 전체 "유통기한" 검색 0건 | **Pass** (11/29) |
| #35 | Step-2, Step-3 전체 | **Pass** (12/6, 바코드 범위) |
| DEF-01 | PR #46 머지 후 폐기 처리 → 이력 종류 확인 (IT-ABC-008) | 수정 전 `두부:소비`(Fail 재현) → 수정 후 `두부:폐기` **Pass** (12/6) |
| PR #46 회귀 | 기존 시험 전체를 #46 브랜치에 다시 실행 | 35/35 **Pass** (12/6) |
| DEF-02 | v1.4.2(수정 전)와 v1.4.3(수정 후)에 IT-DEP-003 실행 | 수정 전 Fail(ZXing 누락) → 수정 후 **Pass** (12/12) |
| v1.4.3 회귀 | 자동 시험 전체 + MOD-B 단위시험 | 49/49, 33/33 **Pass** (12/12) |
| v1.5.0 회귀 | 등록 화면 변경(FUN-011·012·014·015, DAT-007)·`.ics` 줄 접기 후 자동 시험 전체 + MOD-A·MOD-B 단위시험 | 49/49, 32/32, 34/34 **Pass** (12/12) |

## 8. 종료 조건 (Exit)

| 조건 | 결과 |
| --- | --- |
| Critical Defect 0 | **충족** (#35 바코드 해결, OCR은 PO 결정으로 R2 이월) |
| 필수 통합 시험(IT-AC, IT-ABC) Pass | **충족** (17/17) |
| Major Defect 조치 | **충족** — #30·DEF-01 수정, CHG-01 인터페이스 정의서 v1.1 개정, CHG-02·03 변경요청 CR-03 승인·요구사항 명세서 v1.2 반영 |

종료 조건을 충족해 형상관리(configuration-status.md)에 BL-L5로 기록한다.

## 9. 변경 이력

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| v0.1 | 11/29 | Step-1 결과, 결함 #30\~#33 |
| v1.0 | 12/6 | MOD-A 바코드(PR #44) 연결 후 Step-2·3 수행, 자동 시험 스크립트 도입, 변경·추적성 문제 CHG-01\~04 기록 |
| v1.1 | 12/6 | PR #46 검토 중 결함 DEF-01 발견·해결, 시험 IT-ABC-008 추가, CHG-04 해결, CR-03·04 승인, 배포(오프라인) 시험 추가 |
| v1.2 | 12/12 | 앱 v1.4.3 기준 자동 시험 재실행 49/49 Pass(results.json·화면 증거 갱신), DEF-02(ZXing 미리 저장 누락) 수정, IT-DEP-003 추가 (이지선) |
| v1.3 | 12/12 | 앱 v1.5.0 회귀 시험 49/49 Pass (등록 화면 변경 후 바코드·직접 입력·오프라인 통합 시나리오 영향 없음 확인) (이지선) |
