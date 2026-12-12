# 구현 자료 개요 (소스 구성과 핵심 코드)

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.0 (2026-12-12, 앱 v1.5.0) |
| 작성 | 이지선·이석환·이정남 |
| 저장소 | https://github.com/jsj2026/fridgemate (공개) |
| 실행 | https://jsj2026.github.io/fridgemate/ |
| 관련 문서 | [체계 구성도](../architecture/system-configuration.md), [인터페이스 정의서](../architecture/interface-definition.md), [ADR](../adr/README.md), 모듈 설계서(이 폴더) |

설계 문서가 실제 코드의 어디에 해당하는지 한눈에 보도록 정리한다. 소스 전체는 저장소에 있다.

## 1. 기술 구성

| 구분 | 선택 | 근거 |
| --- | --- | --- |
| 실행 형태 | 서버 없는 웹 앱(PWA), GitHub Pages 정적 배포 | [ADR-006](../adr/ADR-006-serverless-pwa.md) |
| 언어·화면 | 순수 JavaScript, HTML, CSS (빌드 도구·프레임워크 없음) | [ADR-003](../adr/ADR-003-ui-vanilla-js.md) |
| 저장 | 브라우저 localStorage, 키 `fm.v1` 하나 (공통 저장소 `FM.store`만 접근) | [ADR-002](../adr/ADR-002-local-storage.md), [ADR-007](../adr/ADR-007-store-and-events.md) |
| 오프라인 | Service Worker `sw.js` 직접 작성 (앱 파일 미리 저장) | [ADR-004](../adr/ADR-004-offline-service-worker.md) |
| 바코드 | 브라우저 BarcodeDetector → 없으면 ZXing 0.23.0 (Apache-2.0) | [ADR-001](../adr/ADR-001-barcode-decoder.md) |
| 상품 정보 | 앱 내장 가상 상품 DB 100개 | [ADR-008](../adr/ADR-008-barcode-demo-db.md) |
| 시험 | Playwright(헤드리스 Chromium) 자동 시험 스크립트 | 결정 D-15 |

## 2. 파일 구성 (모듈·담당별)

| 모듈 | 파일 | 줄 수 | 역할 | 주요 요구사항 | PR |
| --- | --- | ---: | --- | --- | --- |
| MOD-C 이정남 | `js/common/utils.js` | 153 | 이벤트 `FM.on/emit`, 모듈 등록 `FM.register`, 날짜·상태 판정 `FM.util.status`, 앱 버전 `FM.VERSION` | FUN-003·004·031 | #20, #50 |
| | `js/common/storage.js` | 294 | 공통 저장소 `FM.store` (저장·조회·검사·이력·설정·백업 함수) | DAT-001\~008, FUN-016 | #20, #46, #55 |
| | `js/common/app.js` | 89 | 탭 전환, 모듈 시작, 날짜 변경·오프라인 감지, sw.js 등록 | FUN-031·044 | #20, #48 |
| | `js/list.js` | 189 | 식재료 목록 (보관 위치 탭, 정렬·검색, 여러 개 선택, 버전 표시) | FUN-001\~006·030·057 | #20, #39, #50 |
| | `js/recipe.js` | 209 | 레시피 추천 (임박 재료 우선, 다른 이름 맞추기, 보기 필터, 영상 링크·사진) | FUN-037\~040·056 | #21, #22, #48, #50 |
| | `js/demo.js` | 68 | 시연용 데이터 불러오기 | FUN-061 | #51 |
| | `sw.js` | 85 | 오프라인 실행 (앱 파일 캐시) | FUN-044 | #48 |
| | `index.html`, `css/style.css`, `manifest.webmanifest` | 315 | 화면 틀, 공통 스타일, 홈 화면 설치 정보 | NFR-USA, NFR-PORT | #20 |
| | `data/foods.js`, `data/recipes.js` | 1,104 | 품목 사전 204개, 레시피 42개 | DAT-009 | #48 |
| MOD-A 이석환 | `js/register.js` | 417 | 등록 화면 (직접 입력, 바코드 결과 채우기, 빈 칸 강조, 단위 g·ml), 바코드 상품명 기억, 같은 바코드 수량 더하기, 자동완성·분류 기본값 (v1.5.0, 이지선) | FUN-011\~016·055 | #44, #50, #63 |
| | `js/barcode.js` | 238 | 바코드 인식·검증·가상 DB 조회, 실패 시 번호 직접 입력 | FUN-007\~010·045 | #44 |
| | `data/demo-products.json` | 1,527 | 가상 상품 DB 100개 | DAT-013 | #44 |
| | `js/ocr.js` | 21 | OCR 자리 (R2) | FUN-017\~022 (R2) | – |
| MOD-B 이지선 | `js/process.js` | 417 | 수정·삭제·소비·폐기 처리, 일부 사용 후 다시 넣기, 일괄 처리 | FUN-025\~030 | #26, #46 |
| | `js/alert.js` | 173 | 임박 요약, 필터, 하루 1회 단말 알림 | FUN-032\~034 | #27, #39 |
| | `js/settings.js` | 116 | 임박 기준일, 알림 켜기·끄기 | FUN-035·036 | #28 |
| | `js/backup.js` | 179 | 백업 내보내기·가져오기 (합치기·덮어쓰기) | FUN-041\~043 | #29, #56 |
| | `js/gcal.js` | 602 | 구글 캘린더 일정 추가·.ics, 시연 모드, (R2) 로그인 자동 동기화 | FUN-056\~058 | #52, #61 |
| 시험 | `tools/test/run_tests.py` | 505 | 단위(MOD-C)·통합·배포·인수 시험 49개 | – | #47, #61 |
| | `tools/test/run_tests_mod_a.py` | 459 | MOD-A 단위시험 32개 | – | #61, #63 |
| | `tools/test/run_tests_mod_b.py` | 602 | MOD-B 단위시험 34개 | – | #54, #61, #63 |

## 3. 설계 원칙이 코드에 나타난 곳

### 3.1 모듈끼리는 이벤트로만 알린다 (`js/common/utils.js`)

```js
const listeners = {};
FM.on = function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); };
FM.emit = function (name, data) {
  (listeners[name] || []).forEach(function (fn) {
    try { fn(data); } catch (e) { console.error('[FM] ' + name + ' 처리 중 오류', e); }
  });
};
```

한 모듈의 오류가 다른 모듈로 번지지 않도록, 이벤트를 받는 함수마다 `try … catch`로 감쌌다.

### 3.2 저장은 한 곳에서, 검사 후에만 (`js/common/storage.js`)

```js
addItem: function (input) {
  const err = validate(input);                 // 필수값·형식 검사 (FUN-016)
  if (err) return { ok: false, error: err };   // 실패도 정해진 형식으로 돌려줌 (ICD R5)
  const item = newItem(input);
  db.items.push(item);
  changed();                                   // 저장 + items:changed 이벤트
  return { ok: true, item: copy(item) };       // 원본 대신 복사본을 돌려줘 외부에서 못 고치게 함
},
```

```js
// DEF-B-02 수정 (PR #55): 불러오기·저장·백업 복원 모든 경로에서 설정값 범위를 맞춤
function cleanSettings(s) {
  const out = Object.assign({}, DEFAULT_SETTINGS, s || {});
  const d = parseInt(out.soonDays, 10);
  out.soonDays = isNaN(d) ? DEFAULT_SETTINGS.soonDays : Math.min(7, Math.max(1, d));
  out.notify = !!out.notify;
  return out;
}
```

### 3.3 상태 판정 규칙 하나를 모두가 쓴다 (`js/common/utils.js`)

```js
util.status = function (expiryDate, soonDays) {
  const s = soonDays || (FM.store ? FM.store.getSettings().soonDays : 3);
  const d = util.dday(expiryDate);
  if (d < 0)        → '기한 지남'
  else if (d === 0) → '오늘까지'
  else if (d <= s)  → '임박 D-n'
  else if (d <= 6)  → '여유'
  else              → '보관'
};
```

(위는 줄여 쓴 것.) 목록 색, 임박 요약, 레시피 우선순위, 구글 캘린더 알림이 모두 이 함수 하나로 상태를 정하므로, 화면마다 기준이 달라지지 않는다. 경계값(D-1·0·3·4·6·7)은 단위시험 UT-C-01로 확인했다.

## 4. 버전과 배포

- 앱 버전은 `FM.VERSION`(utils.js)에 적고 목록 맨 아래에 표시한다. 기능을 바꾸면 `sw.js`의 캐시 이름도 같이 올려, 사용자 기기에 옛 파일이 남지 않게 한다 (결정 D-18).
- main 브랜치에 머지하면 GitHub Pages로 바로 배포된다. 그래서 코드 PR은 통합 담당이 로컬에서 실행·시험한 뒤 머지했다 (결정 D-09).

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| (번호 전) | 10/22 | 공통 기반·목록·레시피 (PR #20\~#22) |
| 1.0.0 | 11/29 | MOD-B·C 통합 (PR #39) |
| 1.1.0 / 1.1.1 | 12/2 / 12/6 | 바코드 등록 (PR #44) / 일부 사용 후 다시 넣기 (PR #46) |
| 1.2.0 | 12/6 | 레시피 42개·품목 사전 204개·오프라인 실행 (PR #48) |
| 1.3.0 | 12/10 | 단위 g·ml, 소비기한 직접 입력, 레시피 영상·사진, 버전 표시, 시연 데이터 (PR #50, #51) |
| 1.4.0 | 12/10 | 구글 캘린더 알림 (PR #52) |
| 1.4.1 | 12/10 | 결함 수정 DEF-B-01·02 (PR #55, #56) |
| 1.4.2 | 12/12 | CR-05: 구글 캘린더 이메일 저장 제거, 로그인 연동은 R2 표시 (PR #61) |
| 1.4.3 | 12/12 | ZXing 파일을 앱 설치 때 미리 저장 (DEF-02, PR #61) |
| 1.5.0 | 12/12 | 남은 Should 5건 구현: 바코드 상품명 기억(FUN-011), 같은 바코드 수량 더하기(FUN-012), 자동완성 5개(FUN-014), 분류 기본값(FUN-015), 상품 정보 출처(DAT-007) (PR #63) |
