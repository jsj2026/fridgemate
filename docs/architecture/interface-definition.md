# 인터페이스 정의서 (ICD)

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.2 (바코드 PR #44, 다시 넣기 PR #46, CR-05 캘린더, 앱 v1.5.0 반영) |
| 작성 | 이정남 |
| 기준 코드 | main 브랜치 `js/common/storage.js`, `js/common/utils.js`, 각 모듈 파일 |
| 관련 문서 | [체계 구성도](system-configuration.md), 모듈 설계서 (docs/design/), [통합 시험 기록](../integration/integration-test-record.md) |

FridgeMate의 세 모듈(MOD-A, MOD-B, MOD-C)은 서로의 내부를 직접 고치지 않고, **MOD-C가 제공하는 공통 저장소 함수(`FM.store`)와 정해진 이벤트(`FM.emit` / `FM.on`)로만 정보를 주고받는다.** 데이터는 공통 저장소만 브라우저 localStorage에 읽고 쓴다.

## 1. 통신 규칙

| 규칙 | 내용 |
| --- | --- |
| R1 저장소 단일화 | localStorage는 `FM.store`만 사용한다. 다른 모듈은 `FM.store` 함수로만 저장·조회한다. |
| R2 데이터 형식 고정 | 모든 모듈은 4장의 데이터 형식만 사용한다. 칸을 바꾸려면 이 문서를 먼저 고친다 (Change Issue). |
| R3 변경은 이벤트로 알림 | 데이터를 바꾼 쪽은 `FM.store`가 이벤트를 발생시키고, 화면을 가진 모듈은 그 이벤트를 받아 다시 그린다. |
| R4 모듈 공개 함수 등록 | 다른 모듈이 불러야 하는 함수는 `FM.register('이름', {...})`로 등록한다. (`FM._modules.이름`으로 접근) |
| R5 결과 형식 통일 | 저장 함수는 성공 `{ ok: true, item }`, 실패 `{ ok: false, error: '안내 문구' }`를 돌려준다. |
| R6 화면 출력 보호 | 사용자가 입력한 글자를 화면에 넣을 때는 `FM.util.escape()`를 거친다. |

### 표준 메시지 6칸과의 대응
수업에서 다룬 표준 메시지 형식(발신·수신·종류·날짜·형식·정보)은 R1에서 아래처럼 구현했다.

| 표준 메시지 칸 | FridgeMate 구현 |
| --- | --- |
| 발신 (from) | 함수를 부르거나 이벤트를 발생시키는 모듈 |
| 수신 (to) | `FM.store` 또는 이벤트를 구독(`FM.on`)한 모듈 |
| 메시지 종류 (type) | 함수 이름(예: `addItem`) 또는 이벤트 이름(예: `items:changed`) |
| 날짜 (timestamp) | 데이터의 `createdAt`, `updatedAt`, `processedAt`, `exportedAt` |
| 데이터 형식 (format) | 4장의 데이터 형식과 `schemaVersion` |
| 정보 (payload) | 함수 인자 또는 이벤트 값 |

## 2. 모듈과 담당

| 모듈 | 등록 이름 (FM.register) | 담당 | 파일 |
| --- | --- | --- | --- |
| MOD-A 등록·바코드·OCR | `register` / `FM.barcode`, `FM.ocr` | 이석환 | register.js, barcode.js, ocr.js |
| MOD-B 처리·알림·설정·백업 | `process`, `alert`, `settings`, `backup`, `gcal` | 이지선 | process.js, alert.js, settings.js, backup.js, gcal.js (CR-05) |
| MOD-C 공통 기반·목록·레시피 | `FM.store`, `FM.util`, `list`, `recipe` | 이정남 | common/storage.js, common/utils.js, common/app.js, list.js, recipe.js, css/style.css |

## 3. 인터페이스 목록

### 3.1 공통 저장소 함수 (MOD-C 제공)

| 함수 | 입력 | 결과 | 주로 쓰는 모듈 | 발생 이벤트 |
| --- | --- | --- | --- | --- |
| `getItems()` | - | 식재료 배열 | list, recipe, alert | - |
| `getItem(itemId)` | itemId | 식재료 1개 또는 null | process | - |
| `addItem(input)` | 식재료(itemId 제외) | `{ok, item}` / `{ok:false, error}` | register (MOD-A) | `items:changed` |
| `updateItem(itemId, patch)` | 바꿀 칸만 | `{ok, item}` / `{ok:false, error}` | process (MOD-B) | `items:changed` |
| `removeItem(itemId)` | itemId | `{ok}` | process (MOD-B) | `items:changed` |
| `addHistory(h)` | `{itemId, name, type('소비'\|'폐기') 또는 action('consume'\|'discard'), quantity}` + 선택 `{unit, storage, expiryDate, before, after, putBack}` | 이력 1건 | process (MOD-B) | `history:changed` |
| `setHistoryPutBack(historyId, putBack)` | 이력 ID, `{storage, expiryDate, opened}` 중 바뀐 것 | `{ok, record}` | process (MOD-B) | `history:changed` |
| `getItemHistory(itemId)` | itemId | 그 식재료의 이력 (최근 순) | process (MOD-B) | - |
| `getHistory()` | - | 이력 배열 | process | - |
| `getSettings()` | - | 설정 | alert, settings, utils | - |
| `saveSettings(patch)` | 바꿀 설정만 | 저장된 설정 | settings, alert (MOD-B) | `settings:changed` |
| `getProduct(barcode)` | 바코드 번호 | 상품 정보 또는 null (30일 캐시, `source:'사용자 입력'`은 기한 없음) | register (MOD-A, v1.5.0) | - |
| `saveProduct(barcode, p)` | `{name, category, source}` | - | register (MOD-A, v1.5.0 FUN-011) | - |
| `validate(input)` | 재료 입력값 | 오류 메시지 또는 null (저장하지 않고 검사만) | register (MOD-A, v1.5.0 FUN-012 확인 창 전) | - |
| `exportAll()` | - | 백업 객체 | backup (MOD-B) | - |
| `importAll(data, mode)` | 백업 객체, `'merge'` 또는 `'replace'` | `{ok}` / `{ok:false, error}` (실패 시 기존 데이터 유지) | backup (MOD-B) | `items:changed`, `settings:changed` |

### 3.2 이벤트

| 이벤트 | 발생 | 받는 쪽 | 값 | 상태 |
| --- | --- | --- | --- | --- |
| `items:changed` | FM.store | app.js (전체 화면 다시 그리기) | - | 구현 |
| `settings:changed` | FM.store | app.js | 설정 | 구현 |
| `history:changed` | FM.store | - | - | 구현 |
| `day:changed` | app.js (자정 지남) | app.js | 오늘 날짜 | 구현 |
| `tab:show` | app.js | 탭을 가진 모듈 | 탭 이름 | 구현 |
| `item:select` | list (MOD-C) | process (MOD-B) | itemId | 구현 |
| `items:batch` | list (MOD-C) | process (MOD-B) 일괄 처리 | itemId 배열 | 구현 (#30 수정) |
| `fm:filter` (document 이벤트) | alert (MOD-B) | list (MOD-C) | `{status: 'soon' \| 'over' \| null}` | 구현 (#30 수정) |
| `fm:data-changed` (document 이벤트) | backup (MOD-B) | - | `{source, mode}` | 구현 (복원 알림) |

### 3.3 모듈 공개 함수

| 모듈 | 함수 | 설명 | 상태 |
| --- | --- | --- | --- |
| MOD-A | `FM.barcode.start(done)` | 바코드를 읽고(카메라 또는 번호 직접 입력) 내장 가상 DB에서 찾아 `done(result)`, 취소 시 `done(null)`. result 형식은 4장 "바코드 조회 결과" | 구현 (PR #44) |
| MOD-A | `FM.barcode.lookup(code)` / `validEan13(code)` | 번호로 조회(Promise) / EAN-13 검증 숫자 확인 | 구현 (PR #44) |
| MOD-A | `FM.ocr.start(done)` | 사진에서 소비기한을 읽고 사용자가 확인한 날짜로 `done('YYYY-MM-DD')`, 취소 시 `done(null)` | **R2 이월 (CR-04)**. 지금은 `null`이라 등록 화면이 "준비 중" 안내 |
| MOD-B | `FM._modules.alert.matches(item)` | 현재 알림 필터에 맞는지 (필터 없으면 true) | 구현, 목록에서 사용 (#30 수정) |
| MOD-B | `FM._modules.alert.getFilter()` | 현재 필터 `'soon'`, `'over'`, `null` | 구현 |
| MOD-B | `FM._modules.alert.requestPermission()` | 브라우저 알림 권한 요청 (사용자 클릭 안에서) | 구현 |

## 4. 데이터 형식

### 식재료 (DAT-001)

| 칸 | 형식 | 필수 | 설명 |
| --- | --- | --- | --- |
| itemId | 문자열 | 자동 | 저장소가 생성 |
| name | 문자열 | O | 품목명 |
| category | 문자열 | | data/foods.js 분류 |
| barcode | 문자열 | | 바코드 등록 시 |
| source | 문자열 | | 상품 정보 출처 (DAT-007, v1.5.0). 예: `가상 상품 DB — …`, `사용자 입력 (이 기기에 기억한 상품명)`. 직접 입력이면 빈 문자열 |
| quantity | 숫자 | O | 0보다 큼 |
| unit | 문자열 | | 개, g, ml 등 |
| storage | 문자열 | O | `냉장`, `냉동`, `실온` |
| expiryDate | 날짜 | O | `YYYY-MM-DD` (소비기한) |
| opened, openedAt | 참/거짓, 날짜 | | 일부 사용 후 개봉 상태로 다시 넣은 경우 (PR #46) |
| createdAt, updatedAt | 일시 | 자동 | ISO 형식 |

### 그 밖의 형식

| 형식 | 칸 |
| --- | --- |
| 처리 이력 | `historyId, itemId, name, type('소비' \| '폐기'), quantity, processedAt` + 선택 `unit, storage, expiryDate, before, after, putBack` (1년 지난 이력은 정리). 입력은 `type` 또는 `action` 모두 받음 (DEF-01 수정, PR #46) |
| 바코드 조회 결과 (v1.1 확장) | `barcode, name, category, brand, volume, storage, expiryDate, quantity, unit, weightG, testCase` (없는 값은 빈 문자열) + `found`(DB에 있음), `missing`(직접 입력해야 할 칸 목록), `reason`(`'ok'` \| `'not-found'` \| `'db-error'`), `source`(v1.5.0, DB에 있을 때 출처 문구). register.js는 `missing` 칸을 빨간색으로 표시 (FUN-055) |
| 내장 가상 상품 DB (DAT-013) | `data/demo-products.json`: `products[]` = `barcode, productName, brand, category, volume, storageType, demoExpiryDate, shelfLifeDays, quantity, unit, weightG, testCase` (팀 자체 가상 데이터 100개) |
| 설정 | `soonDays`(임박 기준일, 기본 3, 1\~7), `notify`(단말 알림 켜짐), `lastNotified`(마지막 알림 날짜) |
| 설정 · 캘린더 연동 (CR-05, DAT-014) | `gcalLinked`(연결 여부), `gcalDemo`(시연 모드), `gcalLastSync`(마지막 동기화 시각), `gcalDemoEvents`(시연용 가상 일정), `gcalClientId`(R2용 OAuth 클라이언트 ID). **이메일·액세스 토큰은 저장하지 않는다** (NFR-SEC-003) |
| 상품 정보 캐시 | `barcode, name, category, source, fetchedAt` — v1.5.0부터 register.js가 사용자가 입력한 상품명을 `source:'사용자 입력'`으로 저장하고 다음 스캔에 채움 (FUN-011). 백업 파일에는 포함되지 않음 |
| 백업 파일 | `app: 'FridgeMate', schemaVersion, exportedAt, items, history, settings` (파일명 `fridgemate-backup-YYYYMMDD.json`) |

소비 완료·폐기 처리는 식재료를 목록에서 삭제(`removeItem`)하거나 수량을 줄이고(`updateItem`), 처리 내용을 이력(`addHistory`)으로 남긴다. 백업 합치기(`merge`)는 같은 `itemId`·`historyId`를 건너뛰어 중복이 생기지 않는다.

## 5. 상태 판정 규칙 (`FM.util.status`)

남은 일수(D) = 소비기한 − 오늘. 임박 기준일(soonDays)은 설정값을 쓴다.

| key | 화면 이름 | 조건 | CSS |
| --- | --- | --- | --- |
| over | 기한 지남 | D < 0 | st-over |
| today | 오늘까지 | D = 0 | st-today |
| soon | 임박 | 1 ≤ D ≤ soonDays | st-soon |
| ok | 여유 | soonDays < D ≤ 6 | st-ok |
| keep | 보관 | D > 6 | st-keep |

## 6. 대표 흐름

1. **등록 (MOD-A → MOD-C)**: register가 입력값으로 `FM.store.addItem()` 호출 → `items:changed`
2. **표시 (MOD-C)**: app.js가 `items:changed`를 받아 목록·레시피를 다시 그림. 목록은 `FM.util.status()`로 상태 색 표시
3. **알림 (MOD-B)**: alert가 `getItems()`와 `getSettings()`로 임박·기한 지남 요약을 그리고, 설정이 켜져 있으면 하루 1회 단말 알림
4. **처리 (MOD-C → MOD-B → MOD-C)**: 목록에서 식재료를 누르면 `item:select` → process가 소비·폐기 처리 → `removeItem` 또는 `updateItem` + `addHistory` → `items:changed`

## 7. 변경 이력

| 버전 | 날짜 | 내용 | 근거 |
| --- | --- | --- | --- |
| v0.1 | 11/1 | 최초 작성. 메시지 버스와 6칸 표준 메시지, IndexedDB 저장을 가정 | PR #23 |
| v1.0 | 11/29 | 실제 구현에 맞춰 정정. 공통 기반(PR #20)이 먼저 구현되면서 통신은 "공통 저장소 함수 + 이벤트" 방식, 저장은 localStorage로 단순화됨. 필드명(`itemId`, `storage`), 상태 5단계, 설정 칸, 처리 방식(삭제 + 이력)을 코드 기준으로 정정. 미연결 인터페이스(`items:batch`, `fm:filter`, MOD-A 공개 함수)를 상태와 Issue로 표시 | Issue #33, 통합 시험 기록 |
| v1.1 | 12/6 | 바코드 결과를 `{barcode, name, category}`에서 소비기한·수량·단위·보관·`missing`·`reason`까지 확장(PR #44), 이력 입력에 `action`·다시 넣기 정보 추가(PR #46), OCR은 R2 이월. 통합시험에서 코드와 정의서 차이(CHG-01)와 이력 종류 결함(DEF-01)을 찾아 정의서를 코드 기준으로 갱신 | 통합 시험 기록 v1.1 CHG-01, DEF-01 |
| v1.2 | 12/12 | CR-05: 캘린더 설정 칸(`gcalDemo` 등, 이메일·토큰 저장 안 함). 앱 v1.5.0: 재료에 `source` 칸(DAT-007), 바코드 결과에 `source`, `FM.store.validate` 공개, 상품 정보 캐시를 MOD-A가 사용(FUN-011). 모두 선택 칸 추가라 기존 데이터·백업과 호환 | CR-05, 요구사항 관리표 v1.4 |

**설계 변경 사유**: R1은 서버 없이 한 브라우저에서만 동작하므로, 별도 메시지 버스 없이 공통 저장소 함수와 이벤트만으로 모듈을 분리할 수 있다. 모든 저장을 `FM.store` 한 곳으로 모으고 변경을 이벤트로 알리는 방식이 같은 목적(모듈 간 직접 의존 제거, 데이터 형식 통일)을 더 적은 코드로 달성한다.
