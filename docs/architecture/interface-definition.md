# 인터페이스 정의서 (ICD)

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.0 (실제 코드 기준 정정, Issue #33) |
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
| MOD-B 처리·알림·설정·백업 | `process`, `alert`, `settings`, `backup` | 이지선 | process.js, alert.js, settings.js, backup.js |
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
| `addHistory(h)` | `{itemId, name, type, quantity}` | 이력 1건 | process (MOD-B) | `history:changed` |
| `getHistory()` | - | 이력 배열 | process | - |
| `getSettings()` | - | 설정 | alert, settings, utils | - |
| `saveSettings(patch)` | 바꿀 설정만 | 저장된 설정 | settings, alert (MOD-B) | `settings:changed` |
| `getProduct(barcode)` | 바코드 번호 | 상품 정보 또는 null (30일 캐시) | barcode (MOD-A) | - |
| `saveProduct(barcode, p)` | `{name, category, source}` | - | barcode (MOD-A) | - |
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
| `items:batch` | list (MOD-C) | process (MOD-B) 일괄 처리 | itemId 배열 | **list에서 미발생 → #30** |
| `fm:filter` (document 이벤트) | alert (MOD-B) | list (MOD-C) | `{status: 'soon' \| 'over' \| null}` | **list에서 미구독 → #30** |
| `fm:data-changed` (document 이벤트) | backup (MOD-B) | - | `{source, mode}` | 구현 (복원 알림) |

### 3.3 모듈 공개 함수

| 모듈 | 함수 | 설명 | 상태 |
| --- | --- | --- | --- |
| MOD-A | `FM.barcode.start(done)` | 바코드를 읽고 `done({barcode, name, category})`, 취소 시 `done(null)` | **구현 중 → #35** |
| MOD-A | `FM.ocr.start(done)` | 사진에서 소비기한을 읽고 사용자가 확인한 날짜로 `done('YYYY-MM-DD')`, 취소 시 `done(null)` | **구현 중 → #35** |
| MOD-B | `FM._modules.alert.matches(item)` | 현재 알림 필터에 맞는지 (필터 없으면 true) | 구현, list 연결 필요 (#30) |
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
| quantity | 숫자 | O | 0보다 큼 |
| unit | 문자열 | | 개, g, ml 등 |
| storage | 문자열 | O | `냉장`, `냉동`, `실온` |
| expiryDate | 날짜 | O | `YYYY-MM-DD` (소비기한) |
| createdAt, updatedAt | 일시 | 자동 | ISO 형식 |

### 그 밖의 형식

| 형식 | 칸 |
| --- | --- |
| 처리 이력 | `historyId, itemId, name, type('소비' \| '폐기'), quantity, processedAt` (1년 지난 이력은 정리) |
| 설정 | `soonDays`(임박 기준일, 기본 3, 1~7), `notify`(단말 알림 켜짐), `lastNotified`(마지막 알림 날짜) |
| 상품 정보 캐시 | `barcode, name, category, source('Open Food Facts' \| '사용자 입력' 등), fetchedAt` |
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

**설계 변경 사유**: R1은 서버 없이 한 브라우저에서만 동작하므로, 별도 메시지 버스 없이 공통 저장소 함수와 이벤트만으로 모듈을 분리할 수 있다. 모든 저장을 `FM.store` 한 곳으로 모으고 변경을 이벤트로 알리는 방식이 같은 목적(모듈 간 직접 의존 제거, 데이터 형식 통일)을 더 적은 코드로 달성한다.
