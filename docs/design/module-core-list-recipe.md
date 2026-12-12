# [모듈 설계] MOD-C 공통 기반·목록·레시피 모듈 (v1.1 최종)

- 담당: 이정남
- 역할: 모든 모듈이 쓰는 공통 저장소·공통 도구·화면 틀을 만들고, 식재료 목록과 상태 표시, 레시피 추천을 맡는다. 마지막에 세 모듈을 통합·배포한다.
- 함수·이벤트·데이터 형식은 [인터페이스 정의서 v1.2](../architecture/interface-definition.md)를 따른다.
- 변경 이력: v0.1(11/1, PR #23) → v1.0 실제 구현 기준 정정(Issue #33) → v1.1 최종(12/12): 오프라인 실행, 레시피 영상·사진, 버전 표시, 시연 데이터, 설정값 범위 맞춤(DEF-B-02)

## 1. 계층 위치

| 영역·계층 | 이 모듈이 맡는 부분 |
| --- | --- |
| 외부 시설 | 브라우저 localStorage, 앱 내장 샘플 식재료 |
| L2–L3 데이터 | 공통 저장소 `FM.store` (storage.js), 변경 이벤트 `FM.emit`/`FM.on` (utils.js) |
| L4–L5 분석 | 레시피 추천 (recipe.js, data/recipes.js) |
| L6 업무 | 소비기한 상태 판정 `FM.util.status` (utils.js), 날짜가 바뀌면 다시 판정 (app.js) |
| L7 화면 | 화면 틀·탭 (index.html, app.js), 식재료 목록 (list.js), 공통 스타일 (style.css) |
| 공통 기반 | GitHub PR 관리, 통합 시험, GitHub Pages 배포 |

## 2. 담당 요구사항

| 요구사항 ID | 내용 | 파일 | 상태 |
| --- | --- | --- | --- |
| FUN-001\~004 | 보관 위치 탭, 품목·수량·소비기한·D-day, 상태 5단계 판정과 색·라벨 표시 | list.js, utils.js | 구현 (PR #20) |
| FUN-005 | 정렬 (임박순·최근 등록순·이름순) | list.js | 구현 (#30 PR) |
| FUN-006 | 품목명 검색 | list.js | 구현 (#30 PR) |
| FUN-016 | 필수값 검사 | storage.js | 구현 (저장 시 검사) |
| DAT-008 | 설정값 보관 (임박 기준일 1\~7 범위 맞춤 `cleanSettings`) | storage.js | 구현. MOD-B 단위시험에서 범위 밖 값이 그대로 저장되는 결함 발견(DEF-B-02) → PR #55 수정 |
| FUN-044 | 인터넷 없이 실행 (앱 파일 기기 저장) | sw.js | 구현 (PR #48) |
| FUN-031 | 앱 실행·날짜 변경 시 상태 다시 판정 | app.js | 구현 |
| FUN-037\~040 | 보유 재료 레시피, 임박 재료 우선, 보유·부족 재료 표시, 결과 없음 안내 | recipe.js | 구현 (PR #21, #22, #48) |
| FUN-059\~061 (CR-06) | 레시피 영상 링크·완성 사진, 앱 버전 표시, 시연 데이터 불러오기 | recipe.js, list.js, utils.js, demo.js | 구현 (PR #50, #51) |

## 3. 제공하는 인터페이스

| 구분 | 함수·이벤트 | 사용하는 모듈 |
| --- | --- | --- |
| 저장소 | `addItem`, `getItems`, `getItem`, `updateItem`, `removeItem` | MOD-A, MOD-B, 목록, 레시피 |
| 저장소 | `addHistory`, `getHistory`, `getSettings`, `saveSettings` | MOD-B |
| 저장소 | `getProduct`, `saveProduct` | MOD-A |
| 저장소 | `exportAll`, `importAll` | MOD-B |
| 공통 도구 | `FM.util.status`, `dday`, `today`, `escape`, `uuid`, `findFood`, `toast`, `openSheet`, `closeSheet` | 전 모듈 |
| 버전 | `FM.VERSION` `{number, date, release}` | 목록(표시), sw.js(캐시 이름) |
| 모듈 등록 | `FM.register(이름, {init, render})` | 전 모듈 |
| 이벤트 | `items:changed`, `settings:changed`, `history:changed`, `day:changed`, `tab:show` | 전 모듈 (app.js가 받아 화면 갱신) |
| 이벤트 | `item:select` (목록 → 처리) | MOD-B |

## 4. 사용하는 인터페이스

| 대상 | 함수·이벤트 | 내용 | 상태 |
| --- | --- | --- | --- |
| MOD-B 알림 | `FM._modules.alert.matches(item)`, `fm:filter` | 알림 필터를 목록에 적용 | 구현 (#30 수정) |
| MOD-B 처리 | `items:batch` 발생 | 여러 개 선택 → 일괄 처리 | 구현 (#30 수정) |

## 5. 화면 구성

| 화면 | 주요 요소 |
| --- | --- |
| 홈·식재료 목록 | 보관 위치 탭(전체·냉장·냉동·실온, 개수 표시), 임박순 카드(품목명, 수량, D-day, 상태 색·라벨), 항목 누르면 처리 창, 맨 아래 앱 버전 |
| 레시피 추천 | 임박 재료 사용 순 레시피, 보유·부족 재료 구분, 보기 필터(전체·바로 가능·임박 재료, 12/6), 상세(재료 양·양념·요리 순서·팁, 유튜브 요리 영상 검색 링크, 완성 사진) |
| 설정 탭 (일부) | 🧪 시연용 데이터 불러오기 (확인 창 후 샘플 7개로 교체) |
| 공통 화면 틀 | 하단 탭(목록·등록·레시피·설정), 처리 창 자리(sheet), 안내 메시지(toast), 오프라인 표시, 오프라인 실행(sw.js, 12/6) |

## 6. 외부 연계와 배포

| 대상 | 용도 |
| --- | --- |
| localStorage | 식재료·이력·설정·상품 캐시 저장 (키 `fm.v1`) |
| 레시피 데이터 | 앱 내장 data/recipes.js (42개, 12/6 31개 추가). 재료마다 다른 이름(alias)을 둬 바코드 상품명과도 맞춤 |
| 품목 사전 | 앱 내장 data/foods.js (204개, 분류·자동완성·기본값·아이콘) |
| GitHub Pages | https://jsj2026.github.io/fridgemate/ 배포 |
| Service Worker (sw.js) | 앱 파일을 기기에 저장해 인터넷 없이 실행 (SYS-007·FUN-044), 홈 화면 설치 조건 |
