# FridgeMate OSS 최종선정서 및 통합 적용방안

| 항목 | 내용 |
|---|---|
| 관련 Issue | [Issue #9] 최종 OSS 선정 및 통합 적용방안 (PBI-11) |
| 입력 문서 | [평가기준서 v1.0](evaluation-criteria.md), [상세평가표 v1.0](detailed-evaluation.md), [민감도 분석 v1.0](sensitivity-analysis.md), [인터페이스 정의서](../architecture/interface-definition.md) |
| 결정 기록 | [ADR-001](../adr/ADR-001-barcode-decoder.md) \~ [ADR-005](../adr/ADR-005-calendar-ics.md) |
| 작성 / 승인 | 이지선 (역할 조정으로 [Issue #9] 수행) / 이지선 (역할 조정으로 PO 결정 대행) |
| 기준일 / 버전 | 2026-12-12 / v1.1 (확정 — A·B 합의 점수 반영, 결정 D-1\~3 완료) |

## 1. 선정 목적과 원칙

**목적:** R1(서버 없는 정적 PWA)을 12/16\~17 발표까지 안정적으로 제출하고, R2에서 바꿔야 할 OSS와 그 조건을 미리 정한다.

**원칙**
1. Gate 8개를 통과한 후보 중 가중 총점 1위를 기본 선정안으로 한다.
2. 1·2위 차이가 5점 이내이거나 민감도 분석에서 1위가 바뀌는 영역은 **전환 비용·일정 위험·실측 증거**를 함께 보고 결정한다 (평가기준서 8장 규칙 2).
3. 점수 1위가 아닌 후보를 고르면 그 이유를 적고, 1위 후보로 옮길 **전환조건**을 정한다.
4. 의존성(외부 OSS)은 꼭 필요한 곳에만 둔다 — 라이선스·취약점 관리 대상이 늘어나기 때문이다 (위험 R5).

## 2. 후보별 점수와 장단점 (가중평가, A·B 합의 점수)

점수는 [상세평가표 7.3장](detailed-evaluation.md)의 합의 점수(평가자 A 이지선 + 평가자 B AI-Reviewer)다. 괄호는 A 단독 점수.

| 영역 | 후보 | 총점 | 판정 | 장점 | 단점 |
|---|---|---:|---|---|---|
| OA-1 | **ZXing** | 89.0 (89.0) | 우선 | 우리 앱 PoC 100/100, p95 0.94초, `<script>` 1개 | 유지보수 모드(새 기능 없음), 356KB |
| | Quagga2 | 81.5 (81.0) | 적합 | 활발, 1D 위치 찾기 | 설정 많음, 미시험 |
| | zxing-wasm | 77.5 (81.0) | 적합 | 활발한 릴리스, WASM | ESM·WASM 경로·캐시 설정, 미시험 |
| OA-2 | **localStorage** | 96.5 (93.0) | 우선 | 현재 구현·시험 통과, 동기 API | 약 5MiB, 문자열만 |
| | idb | 82.5 (85.0) | 적합 | 작은 크기, 용량 큼 | 비동기 전환 필요 |
| | IndexedDB 직접 | 82.5 (84.0) | 적합 | 의존성 없음 | API 복잡 |
| | Dexie.js | 80.0 (83.0) | 적합 | 기능 풍부 | 비동기 전환, NOTICE |
| OA-3 | **순수 JS** | 96.0 (92.0) | 우선 | 빌드 없음, 모듈별 분업 | 화면 갱신·이스케이프 직접 관리 |
| | Vue | 83.5 (88.0) | 적합 | 반응형, 빌드 없이 가능 | 전면 재작성 |
| | Preact | 82.5 (86.0) | 적합 | 작음 | 전면 재작성 |
| | React | 80.5 (82.0) | 적합 | 생태계 | JSX 빌드 |
| OA-4 | **직접 작성 `sw.js`** | 90.5 (86.0) | 우선 | IT-DEP-001\~003 통과, 의존성 0 | APP_FILES 수동 관리 (IT-DEP-003으로 점검) |
| | Workbox | 83.5 (89.0) | 적합 | 검증된 캐시 전략, 매니페스트 | 미시험, CDN 기본 설정, 도입 작업 |
| | vite-plugin-pwa | 73.0 (77.0) | 조건부 | 캐시 목록 자동 생성 | Vite 빌드 필수 |
| OA-6 | **직접 구현 `gcal.js`** | 92.0 (90.0) | 우선 | UT-B-32 통과, 의존성 0 | 반복 일정·시간대·줄 접기 없음 |
| | ical-generator | 81.5 (86.0) | 적합 | 기능 풍부 | ESM, 과함 |
| | ics | 80.5 (87.0) | 적합 | 검증 포함, ISC | CommonJS 번들 필요 |
| | ical.js | 70.0 (78.0) | 조건부 | 파싱까지 | MPL-2.0 |
| OA-5 | tesseract.js | 70.5 (77.0) | 조건부 | 브라우저 OCR | R2, 후보 1개 |

Gate 탈락: html5-qrcode(G6 유지보수 중단 공지), localForage(G6, 마지막 릴리스 2021-08 → 18개월 기준 미충족).

## 3. 민감도 분석 요약

| 영역 | 가중치 변화 (합의 점수) | 평가자 변화 (A / B / 합의) | 선정에 주는 의미 |
|---|---|---|---|
| OA-1 | 안정 (시나리오 6/6, 무작위 100%) | 셋 다 ZXing | 점수로 확정 |
| OA-2 | 안정 | 셋 다 localStorage | 점수로 확정 |
| OA-3 | 안정 | 셋 다 순수 JS | 점수로 확정 |
| OA-4 | 안정 (합의 점수 기준) | **A는 Workbox, B·합의는 sw.js** | 점수만으로 정하지 않고 결함 수정·일정 근거를 함께 봄 |
| OA-6 | 안정 | 셋 다 직접 구현 (A는 3점 차 근소) | 점수로 확정, 전환조건 유지 |

평가자 B(AI)는 현재 사용 방식에 점수를 후하게 주는 경향을 보였다(localStorage·순수 JS 100점). 상세: [sensitivity-analysis.md](sensitivity-analysis.md) 4\~5장.

## 4. 영역별 최종 선정 (R1)과 사유

| 영역 | R1 최종 | 대체(전환 후보) | 사유 |
|---|---|---|---|
| OA-1 바코드 | **브라우저 BarcodeDetector(있을 때) + ZXing 0.23.0** | Quagga2 → zxing-wasm | 1위·가중치·평가자 모두 안정·PoC 통과. 유지보수 모드는 대체 후보로 대응 (ADR-001) |
| OA-2 저장소 | **localStorage (`FM.store`, 키 `fm.v1`)** | idb | 1위·안정. R1 데이터 규모(수백 KB)에 충분 (ADR-002) |
| OA-3 화면 | **순수 JS (`FM.register` 모듈)** | Vue | 1위·안정. 3명 모듈 분업 구조 유지 (ADR-003) |
| OA-4 오프라인 | **직접 작성 `sw.js` 유지** | Workbox | 합의 점수 1위(+7.0). A 단독은 Workbox 1위였으나 (1) 손으로 관리하던 캐시 목록의 실제 결함 DEF-02를 v1.4.3에서 고쳤고 (2) 같은 결함을 자동으로 잡는 IT-DEP-003을 넣었으며 (3) 발표 4\~5일 전 교체는 통합 시험 재수행 위험이 더 크다. 대신 전환조건을 명확히 둔다 (ADR-004) |
| OA-6 캘린더 파일 | **직접 구현 유지** | ics / ical-generator | 1위(+10.5), 의존성 0, UT-B-32 통과 (ADR-005) |
| OA-5 OCR | 선정 없음 (R2) | tesseract.js 예비 | CR-04로 R2. R2 착수 시 재조사 |

**조합:** Short List 3장의 **대안 A(최소형)** — 외부 OSS는 ZXing 1개, 나머지는 표준 API와 팀 코드.

## 5. 미선정 사유와 대체 OSS 전환조건

| 영역 | 미선정 후보 | 미선정 사유 | 전환조건 (하나라도 해당하면 전환 검토) |
|---|---|---|---|
| OA-1 | zxing-wasm | 합의 점수 11.5점 낮음(3위), 미시험, ESM·WASM 도입 작업 | ① 휴대폰 실측(TC-01)에서 ZXing 경로 인식률 90% 미만 또는 p95 3초 초과 ② ZXing에 High 이상 취약점이 공개되고 30일 안에 패치 없음 ③ ZXing 마지막 릴리스가 18개월을 넘김(2027-10-29 이후) |
| OA-1 | Quagga2 | 합의 점수 2위(7.5점 낮음), 미시험 | ZXing 전환조건이 생기면 Quagga2·zxing-wasm 둘 다 PoC 후 점수 높은 쪽으로 교체 |
| OA-2 | idb (또는 Dexie) | 비동기 전환으로 3개 모듈 수정 | ① 저장 데이터 2MB 초과 또는 `QuotaExceededError` 보고 ② R2 가족 공유·동기화 착수 ③ 사진 저장 기능 추가 |
| OA-3 | Vue | 전면 재작성, 학습 부담 | R2에서 화면이 현재의 2배 이상(화면 모듈 18개 이상)으로 늘어날 때 |
| OA-4 | Workbox | 합의 점수 7점 낮음, 미시험, 도입 작업·일정 위험 | ① IT-DEP-003으로 못 잡는 캐시 결함(파일 갱신 누락 등)이 다시 생기면 ② R2에서 캐시 대상이 크게 늘거나(사진·OCR 언어 데이터) 캐시 만료 정책이 필요해지면 → Workbox PoC 후 전환 |
| OA-4 | vite-plugin-pwa | 빌드 필수 | 저장소를 Vite 빌드 구조로 바꾸기로 결정할 때 |
| OA-6 | ics / ical-generator | 의존성·번들 추가 | ① 반복 일정·시간대 지원 요구 ② 구글·애플 캘린더 가져오기에서 형식 결함 발견(줄 접기 등) |
| 전체 | html5-qrcode, localForage | Gate G6 탈락 | 새 유지 관리자·새 릴리스가 확인되면 Long List에 다시 올림 |

## 6. OSS별 기능·책임

| 구성요소 | 맡은 기능 | 책임 모듈·담당 | 관련 요구사항 |
|---|---|---|---|
| BarcodeDetector (표준) | Android Chrome에서 EAN-13 판독 (1순위) | MOD-A `js/barcode.js` · 이석환 | FUN-007, INT-002 |
| ZXing 0.23.0 | BarcodeDetector가 없을 때(iPhone Safari 등) EAN-13 판독 | MOD-A `js/barcode.js` · 이석환 | INT-002, NFR-REL-001, NFR-PERF-002 |
| localStorage | 식재료·이력·설정 영구 저장 (`fm.v1`) | MOD-C `js/common/storage.js` · 이정남 | INT-005, NFR-REL-004, SYS-014 |
| 순수 JS + `FM.register` | 화면 모듈 등록·렌더링, 이벤트(`items:changed` 등) | MOD-C `js/common/app.js` · 이정남 | NFR-MNT-001 |
| Service Worker (`sw.js`) | 앱 파일 미리 저장, 오프라인 열기 | MOD-C 공통 · 이정남 | SYS-007, FUN-044 |
| `.ics` 생성 (`gcal.js`) | 소비기한 일정 파일·구글 일정 링크 | MOD-B `js/gcal.js` · 이지선 | FUN-056, INT-013 |

## 7. 연동 구조와 데이터 흐름

```
[카메라 영상] ──getUserMedia──▶ barcode.js ──(BarcodeDetector 있음)──▶ 표준 API ─┐
                                    │ (없음: 처음 1회 js/vendor/zxing 지연 로드)       ├─▶ 13자리 문자열
                                    └──────────────▶ ZXing MultiFormatReader (EAN_13, TRY_HARDER) ─┘
13자리 ──▶ data/demo-products.json 조회 ──▶ register.js 폼 ──▶ FM.store.save ──▶ localStorage "fm.v1"
                                                                    │
                                                   items:changed 이벤트 ──▶ list.js / alert.js / gcal.js
gcal.js ──▶ ① calendar.google.com 일정 추가 링크(새 창)  ② fridgemate-<날짜>.ics 다운로드 (외부 전송 없음)
sw.js ──▶ 설치 시 APP_FILES 26개 저장 (v1.4.3부터 ZXing 포함), 그 외 같은 출처 파일은 처음 요청 때 저장
```

영상·사진·식재료 데이터는 기기 밖으로 나가지 않는다(NFR-SEC-002, SYS-014). 구글 링크는 사용자가 누를 때만 새 창으로 열린다.

## 8. API·데이터 형식

| 연동 지점 | 형식 | 정의 위치 |
|---|---|---|
| 바코드 판독 결과 | 13자리 숫자 문자열 (EAN-13) | INT-002, 인터페이스 정의서 |
| 저장 데이터 | JSON 1개(`fm.v1`): `items[]`, `history[]`, `settings{}` | `js/common/storage.js`, 인터페이스 정의서 |
| 백업 파일 | JSON (`exportAll`/`importAll`) | FUN-041·042 |
| 캘린더 파일 | RFC 5545 `.ics`: VEVENT(하루 종일, `UID` = 재료 ID 기반), VALARM | INT-013 |
| 구글 일정 링크 | `calendar.google.com/calendar/render?action=TEMPLATE&text=…&dates=…` | INT-013 |
| 모듈 연결 | `FM.register(name, {init, render})`, 이벤트 `items:changed`·`settings:changed`·`day:changed` | `js/common/utils.js` |

## 9. 보안·설치·배포·운영

| 항목 | 적용 방안 |
|---|---|
| 설치 | 패키지 관리자 없이 `js/vendor/zxing/`에 **원본 min.js와 LICENSE를 함께** 둔다 (수정 금지). 새 OSS도 같은 방식 |
| 라이선스 고지 | README "오픈소스 고지" 절 — 이름·버전·SPDX·공식 URL·LICENSE 위치, 앱 자체 LICENSE(MIT) (NFR-OSS-001·002, 12/12 완료) |
| 취약점 관리 | 릴리스 전 `npm audit`(빈 프로젝트에 같은 버전 설치) 결과를 Dependency List에 기록. High 이상 0건 유지 (NFR-OSS-004) |
| 버전 고정 | 파일명에 버전 포함(`zxing-library-0.23.0.min.js`), CDN 사용 안 함 |
| 배포 | GitHub Pages (main 브랜치), 서버 0개 (NFR-PORT-004) |
| 운영 (버전 갱신) | `FM.VERSION`과 `sw.js` `CACHE`를 함께 올림 (통합 시험이 일치 확인). 파일 추가 시 APP_FILES 갱신 |

**발견·해결된 통합 결함 DEF-02 (12/12):** ZXing 파일이 `APP_FILES`에 없어, BarcodeDetector가 없는 기기(아이폰)에서 앱 업데이트 직후 오프라인으로 처음 스캔하면 인식 엔진을 불러오지 못했다. 결정 D-3에 따라 **앱 v1.4.3에서 ZXing을 APP_FILES에 추가**했다(설치 용량 +356KB). 재발 방지를 위해 IT-DEP-003(앱이 불러오는 파일 ⊂ APP_FILES, 오프라인 ZXing 열림)을 통합 시험에 넣었다. 수정 전 Fail, 수정 후 Pass ([통합 시험 기록 v1.2](../integration/integration-test-record.md)).

## 10. 통합시험·장애대응·Rollback

### 10.1 통합시험

| 시험 | 내용 | 기준 | 현재 상태 |
|---|---|---|---|
| 회귀 (공통) | `tools/test/run_tests.py` 통합·MOD-C·인수 49개 | 49/49 Pass | Pass (v1.4.3) |
| MOD-A | `tools/test/run_tests_mod_a.py` (가짜 카메라 + ZXing 포함) | 23/23 Pass | Pass (v1.4.3) |
| MOD-B | `tools/test/run_tests_mod_b.py` | 33/33 Pass | Pass (v1.4.3) |
| 바코드 PoC | 가상 라벨 100개 | 인식 100%, p95 3초 | Pass (PC) |
| 휴대폰 실측 TC-01 | 인쇄물 50개, Android·iPhone | 90% 이상, p95 3초 | **대기 12/16** |
| 오프라인 | IT-DEP-001·002 | Pass | Pass |
| APP_FILES 점검 | IT-DEP-003: `index.html`·`barcode.js`가 불러오는 파일이 모두 APP_FILES에 있는지 + 오프라인 ZXing | 누락 0건 | Pass (v1.4.3) |
| OSS 교체 시 | 교체한 영역의 단위시험 + 통합 49개 + 오프라인 시험 | 전부 Pass | 교체 시 |

### 10.2 장애대응

| 장애 | 감지 | 1차 대응 | 근본 대응 |
|---|---|---|---|
| 바코드 인식 실패 | 10초 시간 초과(FUN-009) | 번호 직접 입력 안내 (구현됨) | 실측 결과로 ADR-001 전환조건 확인 |
| ZXing 로드 실패 | 스크립트 로드 오류 | 직접 입력으로 전환 | v1.4.3부터 설치 때 미리 저장(DEF-02), IT-DEP-003 |
| 저장 실패 (용량 초과) | `QuotaExceededError` | 원인·조치 안내 (INT-005), 백업 권장 | ADR-002 전환조건 → idb |
| 오프라인에서 화면 깨짐 (파일 누락) | IT-DEP-003, 사용자 보고 | 온라인에서 새로고침 | APP_FILES 수정 + CACHE 버전 올림, 반복되면 ADR-004 Workbox 전환 |
| `.ics` 가져오기 오류 | 사용자 보고 | 구글 일정 링크 방식 안내 | ADR-005 전환조건 → ics |
| OSS 취약점 공개 | 릴리스 전 `npm audit`, GitHub Advisory | 영향 기능 비활성화 검토 | 패치 버전으로 교체 또는 대체 OSS |

### 10.3 Rollback

1. **코드:** 모든 변경은 PR 단위로 merge한다 → 문제가 생기면 GitHub에서 해당 PR을 **Revert**하고 Pages 재배포.
2. **OSS 교체:** 새 OSS 파일은 새 이름(버전 포함)으로 추가하고, 예전 파일은 한 릴리스 동안 지우지 않는다 → 불러오는 경로 한 줄만 되돌리면 복구된다.
3. **캐시:** Rollback 때도 `CACHE` 이름 버전을 **올려서** 배포한다(되돌린 파일이 확실히 다시 저장되도록). 예: v1.5.0 문제 → v1.4.2 코드로 되돌리되 버전은 v1.5.1.
4. **데이터:** 저장 형식(`fm.v1`)을 바꾸는 변경은 그 전에 백업 파일 내보내기를 안내하고, 복원(`importAll`)으로 되돌린다. R1에서는 저장 형식 변경 없음.
5. **판단:** 배포 후 통합 49개 중 1개라도 실패하거나 오프라인 열기 실패 시 Rollback한다 (PO 결정).

## 11. 결정 기록

역할 조정(12/12)으로 이지선이 PO 결정을 대행했다.

| # | 결정 사항 | 결정 | 근거 | 일자 |
|---|---|---|---|---|
| D-1 | OA-4 오프라인 | **직접 작성 sw.js 유지**, Workbox는 전환조건부 대체 | 합의 점수 1위(+7.0), DEF-02 수정·IT-DEP-003 추가, 일정 위험 | 2026-12-12 |
| D-2 | OA-6 캘린더 파일 | **직접 구현 유지**, ics·ical-generator는 전환조건부 대체 | 합의 점수 1위(+10.5), 의존성 0 | 2026-12-12 |
| D-3 | ZXing 오프라인 첫 사용 위험 | **(가) APP_FILES에 추가** → 앱 v1.4.3 | 아이폰 오프라인 스캔 보장, 용량 증가 356KB는 감수 | 2026-12-12 |

## 12. 검토·승인 기록

| 구분 | 성명 | 결과 | 일자 | 관련 PR |
|---|---|---|---|---|
| 작성 | 이지선 | 작성 완료 | 2026-12-12 | |
| 검토 | AI-Reviewer (독립 채점·근거 확인) | 확인 | 2026-12-12 | |
| 승인 | 이지선 (역할 조정으로 PO 결정 대행) | 승인 | 2026-12-12 | |

> 역할 조정 (12/12): [Issue #9] (원래 이정남 담당·PO 승인) 업무를 이지선이 수행했다. 승인한 이지선은 PO가 아니며, 팀 역할 조정에 따라 결정을 대행했다.
