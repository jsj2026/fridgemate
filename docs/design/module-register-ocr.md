# [모듈 설계] MOD-A 등록·바코드·OCR 모듈 (v1.2 최종)

- 담당: 이석환
- 역할: 바코드 스캔, 소비기한 촬영(OCR), 직접 입력으로 식재료 정보를 받아 사용자가 확인한 뒤 공통 저장소에 저장한다.
- 함수·이벤트·데이터 형식은 [인터페이스 정의서 v1.3](../architecture/interface-definition.md)를 따른다.
- 변경 이력: v0.1 이석환 작성(PR #24, 이지선 승인) → v1.0 인터페이스 표기를 실제 코드 기준으로 정정(Issue #33, 이정남) → v1.1 최종 구현 반영(12/12, 이지선·이석환·이정남): 바코드 구현(PR #44), OCR R2 이월(CR-04), 결과 형식 확장, 선정 OSS → v1.2 미구현 Should 구현 반영(v1.5.0, 이지선)

## 1. 계층 위치

| 영역·계층 | 이 모듈이 맡는 부분 |
| --- | --- |
| 외부 시설 | 기기 카메라, 포장지의 바코드·소비기한 |
| L0–L1 입력 수집·검증 | 바코드 스캔, 직접 입력, 입력값 검증 |
| L4–L5 AI·분석 | 소비기한 문자 인식(OCR) — **R2 이월 (CR-04)** |
| L7 화면 | 식재료 등록 화면 |
| 사용자·외부 연계 | 상품 DB 조회(R1 앱 내장 가상 DB, R2 공개 DB), 자동 입력값을 사용자가 확인 후 저장 (Human-in-the-loop) |

## 2. 담당 요구사항

| 요구사항 ID | 내용 | 상태 |
| --- | --- | --- |
| FUN-007\~010, FUN-055 | 바코드 인식(EAN-13), 내장 가상 DB 조회(CR-03), 실패·미등록 시 직접 입력, 빈 칸 강조·이전 값 재사용 금지 | 구현 (PR #44) |
| FUN-011 | 사용자 입력 상품명 저장 → 다음 스캔에 채움 (`FM.store.saveProduct`/`getProduct`) | 구현 (v1.5.0) |
| FUN-012 | 같은 바코드 재료 → "수량 더하기 / 새로 추가" 선택 창 | 구현 (v1.5.0) |
| FUN-013 | 직접 입력 등록 (단위 g·ml 추가, PR #50) | 구현 |
| FUN-014 | 품목 사전 제안 최대 5개 (앞부분 일치 우선, 키보드 ↑↓·Enter·Esc) | 구현 (v1.5.0) |
| FUN-015 | 품목·분류 기본값 (분류 대표값 = 그 분류의 가장 많은 보관 위치·권장 일수 중앙값). 자동으로 채운 날짜만 바꾸고, 사용자가 고친 날짜·바코드로 채운 날짜는 그대로 (FUN-055) | 구현 (v1.5.0) |
| FUN-016 | 필수값 검사 (`FM.store.validate`) | 구현 |
| DAT-007 | 바코드 상품 정보 출처를 재료 `source`에 저장, 등록 안내·상세 화면에 표시 | 구현 (v1.5.0) |
| FUN-017\~022 | 소비기한 촬영·OCR·날짜 후보·사용자 확인·실패 시 수동 입력 | R2 이월 (CR-04). R1은 날짜 직접 입력 버튼 |

## 3. 사용하는 인터페이스

| 대상 | 함수·이벤트 | 내용 |
| --- | --- | --- |
| 공통 저장소 (MOD-C) | `FM.store.addItem(식재료)` | 새 식재료 저장. 결과 `{ok, item}` 또는 `{ok:false, error}` |
| 공통 저장소 (MOD-C) | `FM.store.getProduct(barcode)` / `saveProduct(barcode, p)` | 상품 정보 캐시 조회·저장. v1.5.0부터 사용자가 입력한 상품명을 기억해 다음 스캔에 채움 (FUN-011) |
| 공통 저장소 (MOD-C) | `FM.store.validate(input)` | 저장 전 필수값 검사 (같은 바코드 확인 창 전, FUN-012) |
| 공통 도구 (MOD-C) | `FM.util.openSheet()` / `closeSheet()` / `toast()` | 카메라 화면, 안내 메시지 |
| 이벤트 | `items:changed` (저장소가 발생) | 저장 후 목록·알림·레시피가 자동으로 다시 그려짐 |

## 4. 제공하는 인터페이스

| 함수 | 내용 | 호출하는 곳 |
| --- | --- | --- |
| `FM.barcode.start(done)` | 카메라(또는 번호 직접 입력)로 바코드를 읽고 내장 가상 DB에서 찾아 `done(result)`, 취소 시 `done(null)`. result = `{barcode, name, category, storage, expiryDate, quantity, unit, … , source, found, missing, reason}` (ICD 4장) | register.js 바코드 버튼 |
| `FM.barcode.lookup(code)` / `validEan13(code)` | 번호로 조회 / EAN-13 검증 숫자 확인 | barcode.js 안, 시험 |
| `FM.ocr.start(done)` | 사진에서 소비기한을 읽고 사용자가 확인한 날짜로 `done('YYYY-MM-DD')`, 취소 시 `done(null)` | **R2** (지금은 부르는 곳 없음) |

## 5. 화면 구성

| 화면 | 주요 요소 |
| --- | --- |
| 등록 화면 | [바코드로 등록] [📅 소비기한 직접 입력] 버튼(v1.3.0, 촬영 버튼 대체), 입력칸(품목명, 수량·단위 `개·g·ml·봉·팩·통·병·마리`, 보관 위치, 소비기한), [저장]. 바코드 결과의 빈 칸은 빨간 테두리 |
| 카메라 화면 | 카메라 미리보기, [취소] |
| 인식 결과 확인 | 바코드 결과를 등록 폼에 채우고, 사용자가 확인·수정 후 저장 |

## 6. 외부 연계

| 대상 | 용도 |
| --- | --- |
| 기기 카메라 | 바코드 촬영 (https 또는 localhost에서만 동작). 10초 미인식·권한 거부 시 번호 직접 입력 |
| 바코드 인식 OSS | **선정: ZXing** (@zxing/library 0.23.0, Apache-2.0, js/vendor/zxing/). 브라우저 내장 BarcodeDetector가 있으면 먼저 사용. 근거: [OSS 상세평가](../oss-evaluation/detailed-evaluation.md) OA-1, [ADR-001](../adr/ADR-001-barcode-decoder.md) |
| OCR OSS | 후보: Tesseract.js (R2 예비평가) |
| 상품 DB | R1: 앱 내장 가상 상품 DB `data/demo-products.json` 100개 (DAT-013, CR-03). R2: 공개·공공 DB (GS1 코리안넷, 식품안전나라 등, [향후 과제](../final/future-work.md)) |

> **v1.5.0 갱신 (2026-12-12, 이지선 — 역할 조정):** 미구현 Should(FUN-011·012)와 부분 구현(FUN-014·015, DAT-007)을 구현하고 2장 상태를 실제 코드 기준으로 정정했다. 시험: [MOD-A 단위시험 기록 v1.1](../test/unit-test-record-mod-a.md) UT-A-23\~31.
