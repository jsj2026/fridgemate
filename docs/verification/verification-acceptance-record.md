# LITE-07 Verification & Acceptance Record (검증·인수 기록)

| 항목 | 내용 |
| --- | --- |
| 문서 ID | LITE-07 |
| 버전 | v1.0 |
| 작성 | 이정남 |
| 기준일 | 2026-12-06 (main `a497a21`) |
| Verification 기준 | [요구사항 명세서 v1.1](../requirements/system-software-requirements-specification.md) 4장 시스템 요구사항 (R1: SYS-001\~015) |
| Acceptance 기준 | [운용개념서](../conops/operational-concept-description.md) 운용 시나리오 OS-01\~03, [추진계획서](../project-management/project-plan.md) 8장 User Story·인수 기준 |
| 결론 | Verification: R1 시스템 요구사항 15개 중 **Pass 11, 부분 2, 미검증 2**. Acceptance: **AT 3/3 Pass** |

Verification은 "요구사항대로 만들었는가"(명세서 기준), Acceptance는 "사용자가 실제 상황에서 쓸 수 있는가"(운용 시나리오 기준)를 확인한다.

## 1. 시험 환경

| 항목 | 내용 |
| --- | --- |
| 시험 대상 | main `a497a21`(PR #44 바코드, #46 일부 사용 후 다시 넣기 머지 후) + MOD-C 업데이트(12/6: 레시피 42개, 품목 사전 204개, 오프라인 실행 sw.js) |
| 시험일 | 2026-12-06 |
| 시험 도구 | Playwright + Chromium (헤드리스), 화면 크기 390×844 (스마트폰 크기) |
| 실행 방법 | `python tools/test/run_tests.py <앱 폴더> <결과 폴더>` — 로컬 서버를 띄우고 앱을 실제로 조작해 결과·화면을 저장 |
| 결과 원본 | [results.json](../test/evidence/results.json), 화면 증거: `docs/test/evidence/*.png` |
| 제한 | 헤드리스 환경에는 카메라가 없어 바코드는 **번호 직접 입력 경로**로 시험. 실제 카메라 인식은 휴대폰 시험(시험지, PR #44) 별도 |

## 2. System Verification (SYS-001\~015)

검증 방법: T 시험, D 시연, A 분석, I 검사

| SYS | 요구사항 | 방법 | 근거 시험 | 결과 |
| --- | --- | --- | --- | --- |
| SYS-001 | 보관 위치별 확인 | T | UT-C-07 | Pass |
| SYS-002 | 바코드·직접 입력·소비기한 촬영 3가지 등록 | D | IT-AC-003·004, AT-01 | **부분** — 바코드·직접 입력 Pass, 촬영(OCR)은 R2 이월 |
| SYS-003 | 상태 판정, 임박 안내 | T | UT-C-01·02, IT-ABC-001, AT-02 | Pass |
| SYS-004 | 소비·폐기 처리와 이력 | T | UT-C-05, IT-ABC-003\~005·008, AT-02 | Pass (폐기 이력 결함 DEF-01 수정 후) |
| SYS-005 | 임박 재료 우선 레시피 추천 | D | UT-C-12\~14·16\~18, AT-03 | Pass |
| SYS-006 | 백업·복원 | T | UT-C-06, IT-ABC-007 | Pass |
| SYS-007 | 네트워크 없이 조회·등록·처리 | T | IT-DEP-001·002 | Pass (12/6 Service Worker 추가 후, 위험 F-03 해소) |
| SYS-008 | 바코드 등록 10초 이내 | T | AT-01 | **미검증** — 번호 입력 경로 0.5초(자동 조작). 휴대폰 카메라 실측 필요 |
| SYS-009 | 300건 목록 2초 이내 | T | UT-C-15 | Pass (PC 246ms). 휴대폰 실측 권장 |
| SYS-010 | 바코드 번호 판독 90% 이상 | T/A | – | **미검증** — 휴대폰 시험지(PR #44, TC-01)로 측정 필요 |
| SYS-011 | 임박·오늘까지 안내 누락 없음 | T | IT-ABC-001, AT-02 | Pass |
| SYS-012 | DB 장애·미등록 시 직접 입력으로 완료 | T | IT-AC-001, 005\~008 | Pass (단, 외부 DB 대신 내장 가상 DB — CHG-03) |
| SYS-013 | 모바일·PC 브라우저 실행, 홈 화면 설치 | D | 전체 시험 (390px 화면), IT-DEP-001 | **부분** — 스마트폰 크기 화면 Pass, 설치 조건(manifest·Service Worker) 갖춤. 실제 휴대폰 설치 확인 필요 |
| SYS-014 | 개인정보 미수집, 단말에만 저장 | I | 코드 검사: 저장은 localStorage(fm.v1)만, 서버 전송 없음 | Pass |
| SYS-015 | 라이선스 확인된 무료 OSS·공개 데이터 | I | ZXing 0.23.0 Apache-2.0 (js/vendor/zxing/LICENSE), 가상 DB는 팀 자체 데이터 | Pass |

**부분·미검증 항목 처리**

| SYS | 원인 | 조치 |
| --- | --- | --- |
| SYS-002 | OCR(Should) 미구현 | PO 결정으로 R2 이월 (12/6, 추진계획서 위험 S-01 대응 실행) |
| SYS-008, SYS-010 | 헤드리스 시험 환경에 카메라 없음 | 휴대폰 실측(PR #44 시험지)으로 보완. 결과를 받으면 이 표에 추가 |
| SYS-013 | 실제 휴대폰 미확인 | 발표 전 GitHub Pages 배포본을 휴대폰으로 열어 확인 |

## 3. Operational Acceptance (AT-01\~03)

인수시험 3개는 운용 시나리오(OS-01\~03)와 User Story(US-01·02·04·05)를 그대로 따라 사용자 입장에서 수행했다.

| AT | 시나리오 | 요구사항 | 인수 기준 | 실제 결과 | 판정 | 비고 |
| --- | --- | --- | --- | --- | --- | --- |
| AT-01 | 장보기 후 등록 (OS-01, US-01) | SYS-002, SYS-008, SYS-012 | 바코드 상품은 자동 입력 후 저장, 신선식품(대파)은 직접 입력, 목록에 2건 표시 | 2건: 한우 등심 구이용/냉장/2026-12-11, 대파/냉장/2026-12-13 / 바코드 등록 조작 0.5초(자동 조작 기준) | **Pass** | 카메라 인식 대신 번호 입력 경로. 실제 카메라 인식은 휴대폰 시험지(PR #44)로 별도 확인 필요 |
| AT-02 | 앱을 열어 임박 확인 → 쓴 만큼 소비 (OS-02, US-02·US-05) | SYS-003, SYS-004, SYS-011 | 요약에 임박·오늘까지 표시, 우유 "임박 D-2", 1개 소비 후 1개 남음 | 요약: 3 보관 중 2 3일 이내 0 기한 지남 ⚠️ 임박 2개 · 요거트(오늘까지), 우유 / 우유 행: 🥛 우유 냉장 · 2개 · 12.08까지 임박 D-2 / 소비 후 1개 | **Pass** |  |
| AT-03 | 남은 재료로 메뉴 결정 (OS-03, US-04) | SYS-005 | 임박 계란이 들어가는 레시피가 위에, 있는/부족 재료 구분 | 🥚 계란말이 > 🍅 토마토 달걀볶음 > 🥟 만둣국 | **Pass** |  |

### 화면 증거

| AT | 화면 1 | 화면 2 |
| --- | --- | --- |
| AT-01 | ![](../test/evidence/at-01-a-barcode-filled.png) | ![](../test/evidence/at-01-b-list.png) |
| AT-02 | ![](../test/evidence/at-02-a-open.png) | ![](../test/evidence/at-02-b-after.png) |
| AT-03 | ![](../test/evidence/at-03-recipe.png) | |

## 4. 결론

- 운용 시나리오 3개는 모두 사용자가 끝까지 완료할 수 있었다 (AT 3/3 Pass).
- 시스템 요구사항은 R1 15개 중 11개 Pass. 부분 2개는 이월·제약으로 이유가 정해져 있고, 미검증 2개(SYS-008, 010)는 휴대폰 카메라 실측이 남아 있다.
- 지침서 종료 조건: Critical Defect 0 **충족**, AT 3개 **충족**, Trace Gap 0 **충족** (CR-03·04 승인 후 R1 Must 미완료 0건, [요구사항 관리](../common/requirement-register.md)).
