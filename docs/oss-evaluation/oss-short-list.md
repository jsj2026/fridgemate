# FridgeMate OSS Short List

| 항목 | 내용 |
| --- | --- |
| 문서 | OSS Short List (평가 대상 후보 확정) |
| 관련 Issue | [Issue #7] OSS 후보군 도출의 마무리 단계 — 강의 실습 구조의 #7 "OSS 검색·Short List 구성"에 해당 |
| 입력 문서 | [OSS Long List](oss-long-list.md) |
| 후속 문서 | [평가기준서](evaluation-criteria.md) (Gate·가중치) → [상세평가표](detailed-evaluation.md) |
| 작성 / 검토 / 승인 | 이지선 (역할 조정으로 [Issue #7] 수행) / AI-Reviewer 독립 검토 / 이지선 (역할 조정으로 PO 결정 대행) |
| 기준일 | 2026-12-12 |
| 버전 | v1.0 |

## 1. 구성 원칙

1. Long List의 1차 선별을 통과한 후보만 올린다. 제외·보류 후보와 재검토 조건은 [Long List 5장](oss-long-list.md#5-1차-제외보류-후보와-재검토-조건)에 남아 있다.
2. 영역마다 **3개 이상**을 비교한다 (프로젝트 정의서 OBJ-05). 브라우저 표준 API와 직접 구현도 "현재 방식"으로 같은 기준을 적용해 함께 비교한다. 외부 OSS를 쓰지 않는 결정도 근거가 필요하기 때문이다.
3. Gate 결과가 애매한 후보(유지보수 공지, 오래된 릴리스)는 Short List에 남겨 두고, [상세평가표](detailed-evaluation.md) 2장의 Gate 판정에서 근거와 함께 탈락시킨다. 판정 과정이 문서에 남도록 하기 위해서다.
4. 오프라인 영역은 v0.1 평가에서 후보가 2개(직접 작성 sw.js, Workbox)라 OBJ-05에 미달했다. 이번에 **vite-plugin-pwa를 3번째 후보로 추가**했다.

## 2. Short List

| 영역 | 후보 | 유형 | 현재 사용 | 비고 (Gate 확인 포인트) |
| --- | --- | --- | --- | --- |
| OA-1 바코드 인식 | ZXing (`@zxing/library` 0.23.0) | OSS (Apache-2.0) | ● | README "Maintenance Mode Only" → G6 확인 |
| | zxing-wasm 3.1.9 | OSS (MIT + Apache-2.0·BSD-3 포함) | | WASM 파일 배포 방식 → G2·G3 확인 |
| | Quagga2 1.14.1 | OSS (MIT) | | |
| | html5-qrcode 2.3.9 | OSS (Apache-2.0) | | README "Pull requests won't be merged" → G6 확인 |
| OA-2 단말 저장소 | localStorage | 웹 표준 | ● | |
| | IndexedDB 직접 사용 | 웹 표준 | | |
| | idb 8.0.4 | OSS (ISC) | | |
| | Dexie.js 4.4.7 | OSS (Apache-2.0) | | |
| | localForage 1.10.0 | OSS (Apache-2.0) | | 마지막 릴리스 2021-08-18 → G6 "18개월 이내 릴리스" 확인 |
| OA-3 화면 구성 | 순수 JS (프레임워크 없음) | 웹 표준 | ● | |
| | Vue 3.5.47 | OSS (MIT) | | |
| | Preact 11.3.0 | OSS (MIT) | | |
| | React 19.3.1 | OSS (MIT) | | JSX는 빌드 필요, 빌드 없이 쓰려면 `createElement` 직접 호출 |
| OA-4 오프라인 실행 | 직접 작성 `sw.js` | 웹 표준 + 팀 코드 | ● | |
| | Workbox (`workbox-sw` 7.4.1) | OSS (MIT) | | |
| | **vite-plugin-pwa 2.0.0 (추가)** | OSS (MIT) | | Vite 빌드 전제 → G2 확인 |
| OA-5 소비기한 OCR (R2 예비) | tesseract.js 7.0.0 | OSS (Apache-2.0) | | 다른 후보가 1차 제외(AGPL·GPL·출처 불명)되어 1개뿐. **R2 착수 때 재조사 필요** |
| OA-6 캘린더 파일 (CR-05) | 직접 구현 (`gcal.js`) | 팀 코드 | ● | |
| | ics 3.13.0 | OSS (ISC) | | |
| | ical-generator 11.1.4 | OSS (MIT) | | |
| | ical.js 2.2.1 | OSS (MPL-2.0) | | 파일 단위 copyleft → G2·라이선스 점수 확인 |

**합계 21개** (OA-1 4, OA-2 5, OA-3 4, OA-4 3, OA-5 1, OA-6 4)

## 3. 후보 조합 대안

교수자 샘플(조립형 / 통합플랫폼형 / 최소형)처럼 조합 수준에서도 비교한다.

| 대안 | 구성 | 장점 | 단점 |
| --- | --- | --- | --- |
| A. 최소형 (현재) | 표준 API(localStorage·Service Worker·순수 JS) + 필요한 곳만 OSS(ZXing) | 빌드 없음, 정적 배포 그대로, 의존성 1개 → 라이선스·취약점 관리 대상이 가장 적음 | 캐시 목록·화면 갱신을 손으로 관리, 저장 용량 한계(localStorage 약 5MB) |
| B. 라이브러리 조립형 | ZXing/zxing-wasm + idb·Dexie + Workbox + Preact/Vue, `<script>`·ESM으로 연결 | 각 영역 검증된 라이브러리, 용량·캐시 문제 완화 | 의존성 4\~5개로 늘어 NOTICE·업데이트 관리 증가, 기존 코드 대폭 수정 |
| C. 빌드 플랫폼형 | Vite + vite-plugin-pwa + React/Vue + Dexie | 현업 표준 구조, 캐시 목록 자동 생성 | 빌드 파이프라인·Node 도구 도입, 정적 파일 직접 수정 불가, 발표 전 전면 재작성 필요 |

→ 영역별 점수와 함께 [최종선정서](final-oss-selection.md)에서 조합을 결정한다.

## 4. 검토·승인 기록

| 구분 | 성명 | 결과 | 일자 |
| --- | --- | --- | --- |
| 작성 | 이지선 | 작성 완료 | 2026-12-12 |
| 검토 | AI-Reviewer (독립 검토) | 근거 확인 | 2026-12-12 |
| 승인 | 이지선 (역할 조정으로 PO 결정 대행) | 승인 | 2026-12-12 |
