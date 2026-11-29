# FridgeMate 프로젝트 추진계획서 (Agile 방식)

> 관련 Issue: [Issue #1] 프로젝트 추진계획 수립
> 작성일: 2026-10-02 · 개정: 2026-11-29 · 버전: v0.3 · 작성: FridgeMate 팀
> v0.2 변경: MVP 범위를 요구사항 명세서(FM-SRS-001) 7장 구현 범위 기준선과 일치시킴 (CR-01, CR-02)
> v0.3 변경: 5장 MVP 한눈에 보기(현재 구현 상태) 추가, 8장 User Story·Acceptance Criteria를 Given/When/Then과 요구사항·인수시험 연결로 보완, 16장 위험관리를 일정·기능 위험으로 나누고 대응 일정 추가. 3장 Product Goal 변경과 9.1 실제 진행 일정 추가 (원래 계획은 변경 이력으로 유지)
> 역할은 2026-10-02 팀 협의로 확정하였으며, 일정은 학사 일정에 따라 조정할 수 있다.

## 1. Issue 기본정보

| 항목 | 설정값 |
|---|---|
| Issue 번호 | `[Issue #1]` (GitHub 번호는 등록 순서에 따름) |
| Issue 유형 | Agile 프로젝트 계획 / Product Planning |
| 적용 방법 | Scrum 기반의 반복·점진적 수행 |
| Sprint 주기 | 1주 (수업일 기준) |
| 전체 수행기간 | 5주, 총 5개 Sprint |
| Assignee | 이정남 (팀장, Scrum Master) |
| Reviewer | 이지선 |
| Labels | `planning`, `agile`, `documentation` |
| Project | `FridgeMate OSS Project` |
| Milestone | Sprint 1 |
| Relationships | 선행 Issue 없음, Issue #2의 선행 Issue |
| 작업 Branch | `planning/project-plan` |
| PR 대상 Branch | `main` |
| 산출물 파일 | `docs/project-management/project-plan.md` |

## 2. Agile 추진원칙

1. 작업은 사용자 가치가 드러나는 작은 단위(User Story, Issue)로 나눈다.
2. Product Owner(팀장 겸임)가 우선순위를 정하고, Sprint 중에는 Sprint 목표를 유지한다.
3. 각 Sprint 종료 시 산출물을 Review하고, 피드백을 다음 Sprint Backlog에 반영한다.
4. OSS는 문서 조사만으로 결정하지 않고, 가능한 경우 간단한 기능 확인 결과를 반영한다.
5. 라이선스·보안 검토는 마지막 Sprint에 몰지 않고 모든 Sprint의 DoD에 포함한다.
6. GitHub Issue, Projects, Branch, Pull Request, Review 기록을 프로젝트 관리의 공식 근거로 사용한다.

## 3. Product Vision과 Product Goal

**Product Vision**
> 냉장고 속 식재료를 잊지 않고 제때 먹도록 도와, 버려지는 음식을 줄이는 가장 간편한 식재료 관리 서비스

**Product Goal (5주)**
> 식재료 등록·보관 관리·유통기한 알림·레시피 추천 기능에 적합한 OSS를 조사·평가·선정하고, 이를 통합한 FridgeMate의 아키텍처와 적용방안을 완성한다.

**Product Goal 변경 (v0.3, 2026-11-29)**

| 구분 | 내용 |
|---|---|
| 원래 목표 (v0.1) | 5주 동안 OSS를 조사·평가·선정하고, FridgeMate 아키텍처와 적용방안을 완성한다. (설계까지) |
| 변경 목표 (현재) | 12/17까지 식재료 등록·상태 표시·소비기한 임박 안내·소비/폐기 처리·레시피 추천을 갖춘 서버 없는 웹 앱(R1)을 GitHub Pages에 배포하고, 통합시험·검증·인수시험으로 완성도를 확인한다. (구현·검증까지) |
| 변경 이유 | 수업이 설계 이후 모듈 개발·통합·검증·인수까지 진행하는 생명주기로 이어져, 설계 산출물에 맞춰 실제 앱을 구현하는 것으로 목표를 넓혔다. 서버가 필요한 기능은 R2로 남겨 범위를 관리했다. |

## 4. User Class

| User Class | 특성 | 주요 사용 기능 |
|---|---|---|
| 1인 가구 사용자 | 장보기를 몰아서 하고 냉장고 관리가 소홀함 | 바코드 등록, 유통기한 알림 |
| 가족 공유 사용자 | 한 냉장고를 여러 명이 사용 | 냉장고 공유, 소비/폐기 기록 |
| 요리 관심 사용자 | 남은 재료 활용에 관심 | 레시피 추천 |
| 서비스 관리자 | 데이터·OSS 운영 관리 | 상품 데이터 관리, 장애 대응 |

> User Class는 Issue #3(CONOPS)에서 상세화한다.

## 5. MVP 범위

요구사항은 서비스 전체를 기준으로 정의하되, 이번 학기에 실제 구현하는 범위는 **R1(MVP)** 으로 한정한다. R1은 서버 없이 사용자 브라우저에서 동작하는 PWA이며, 서버가 필요한 기능은 R2로 분리한다. 상세 기준과 요구사항 수는 System/Software 요구사항 명세서(FM-SRS-001) 7장을 따른다.

| 우선순위 | Release | 기능 | 이번 학기 구현 |
|---|---|---|---|
| Must | R1 | 보관 위치별 목록과 D-day·상태 표시 | ○ |
| Must | R1 | 바코드 스캔 등록, 직접 입력 등록 | ○ |
| Must | R1 | 식재료 수정·삭제, 소비·폐기 처리 | ○ |
| Must | R1 | 임박 식재료 안내 (앱 첫 화면 상단 요약) | ○ |
| Should | R1 | 소비기한 촬영 인식(무료 OCR), 알림 기준 설정·단말 알림 | ○ (일정 위험 시 PO 승인 후 R2 이월) |
| Should | R1 | 레시피 추천(내장 데이터), 백업·복원, 오프라인 사용 | ○ (일정 위험 시 PO 승인 후 R2 이월) |
| Could | R2 | 회원가입·로그인, 가족 단위 냉장고 공유·동기화, 웹 푸시 알림, 소비/폐기 통계 | × (요구사항만 정의) |
| Won't | 제외 | 유료 AI 이미지 분석, 영수증 OCR, IoT 냉장고 연동 | × |

> 회원가입·로그인과 가족 공유는 v0.1에서 Must·Should였으나, 인증·동기화 서버와 개인정보 처리가 필요해 이번 학기 일정(팀원 3명) 안에 R1 핵심 기능과 함께 완성하기 어렵다고 판단하여 R2로 조정했다. R1에서는 백업 파일로 기기 간 데이터를 옮긴다.

### 5.1 MVP 한눈에 보기 (2026-11-29 기준)

계획한 R1 범위가 지금 어디까지 구현되었는지 한 표로 보여 준다. ● 구현 · ◐ 부분 구현 · ○ 미구현 · – 이번 학기 범위 밖

| 기능 | 우선순위 | 계층 | 담당 | 계획 | 현재 | 근거·비고 |
|---|---|---|---|---|---|---|
| 보관 위치별 목록, D-day·상태 표시, 정렬·검색 | Must | L7·L6 | 이정남 | R1 | ● | list.js, `FM.util.status` |
| 직접 입력 등록 | Must | L0–L1 | 이석환 (기본 폼 이정남) | R1 | ● | register.js |
| 바코드 스캔 등록 | Must | L0–L1 | 이석환 | R1 | ○ | Issue #35, 12/5 목표 |
| 수정·삭제, 소비·폐기 처리 (일부 수량 포함) | Must | L6 | 이지선 | R1 | ● | process.js |
| 임박 식재료 상단 요약 | Must | L6·L7 | 이지선 | R1 | ● | alert.js |
| 알림 기준 설정, 단말 알림 | Should | L6 | 이지선 | R1 | ● | settings.js, alert.js |
| 소비기한 촬영 인식 (OCR) | Should | L4–L5 | 이석환 | R1 | ○ | Issue #35 (일정 위험 시 R2 이월) |
| 레시피 추천 (내장 데이터) | Should | L4–L5 | 이정남 | R1 | ● | recipe.js |
| 백업·복원 | Should | L2–L3 | 이지선 | R1 | ● | backup.js |
| 오프라인 사용 | Should | L2–L3 | 이정남 | R1 | ◐ | 데이터는 단말 저장, 앱 파일 캐시(Service Worker) 없음 |
| 회원가입·가족 공유·웹 푸시·통계 | Could | – | – | R2 | – | 요구사항만 정의 |
| 유료 AI 이미지 분석, 영수증 OCR, IoT 냉장고 | Won't | – | – | 제외 | – | – |

> 남은 Must는 바코드 등록(FUN-007\~010, INT-001\~004) 하나이며, 16장 위험 S-01로 관리한다. 요구사항별 상세 현황은 [요구사항 관리](../common/requirement-register.md)를 따른다.

## 6. Scrum Team 구성 및 역할 분담

| 이름 | 팀 역할 | Scrum 역할 | 주요 책임 | 담당 Issue |
|---|---|---|---|---|
| 교수자 | - | Stakeholder (최종 검토자) | 실습 목표 제시, 과제 범위 승인, 결과 검토·평가 | - |
| 이정남 | 팀장 | Product Owner, Scrum Master, Developer | Backlog 우선순위 결정, Sprint 결과 수용 판단, Sprint 운영·일정 관리, GitHub Repository 관리, PR Merge, 기능 개발 | #1, #6, #9 |
| 이석환 | 개발자 | Developer | 산출물 작성, OSS 조사, 기능 개발 | #2, #4, #7 |
| 이지선 | Reviewer | Developer | 전체 PR 검토(정확성·객관성·일관성), 산출물 작성 | #3, #5, #8 |
| 전원 | - | - | 최종보고서·Sprint Review·회고 | #10 |

- **Product Owner 겸임:** 교수자 안내에 따라 팀원 중 1명을 Product Owner로 지정하였으며, 소규모 팀 특성상 팀장이 겸임한다. 역할 집중을 보완하기 위해 PR 검토·승인은 Reviewer(이지선)가 별도로 수행한다.
- **Repository 관리:** 팀장이 Branch 규칙 관리, PR Merge, 작업 Branch 정리를 맡는다.
- **Review:** 이지선이 주 Reviewer로 모든 PR을 검토한다. 이지선이 작성한 PR은 팀장이 검토한다.

| PR 작성자 | 지정 Reviewer |
|---|---|
| 이정남 | 이지선 |
| 이석환 | 이지선 |
| 이지선 | 이정남 |

- **발표:** 교수자 안내에 따라 팀원이 돌아가며 발표한다. 순서는 Sprint Planning에서 정한다.

## 7. 초기 Product Backlog

| ID | Backlog Item | 관련 Issue | 우선순위 | Story Point | Sprint |
|---|---|---|---|---|---|
| PBI-01 | 프로젝트 추진계획 수립 | #1 | Must | 3 | S1 |
| PBI-02 | 프로젝트 배경·문제·목표·범위 정의 | #2 | Must | 3 | S1 |
| PBI-03 | GitHub 협업환경 구성 (Projects, Label, Milestone) | #1 | Must | 2 | S1 |
| PBI-04 | User Class와 운용 시나리오 정의 | #3 | Must | 5 | S2 |
| PBI-05 | 기능 요구사항 정의 | #4 | Must | 5 | S2 |
| PBI-06 | 비기능·데이터·인터페이스 요구사항 정의 | #5 | Must | 5 | S2 |
| PBI-07 | 논리·물리 아키텍처 설계 | #6 | Must | 5 | S3 |
| PBI-08 | 계층별 OSS Long List 작성 | #7 | Must | 5 | S3 |
| PBI-09 | OSS 평가기준·가중치 설정 | #8 | Must | 3 | S4 |
| PBI-10 | OSS 후보 상세평가 | #8 | Must | 5 | S4 |
| PBI-11 | 최종 OSS 선정 및 통합 적용방안 | #9 | Must | 5 | S4 |
| PBI-12 | 최종보고서·발표자료·회고 | #10 | Must | 5 | S5 |

**OSS 조사 대상 계층 (예비)**

| 계층 | 필요 기능 | 후보 예시 (3주차에 조사) |
|---|---|---|
| 화면(Frontend) | PWA 화면, 오프라인 지원 | React, Vue, Workbox |
| 바코드 인식 | 카메라로 바코드 읽기 | ZXing, html5-qrcode, QuaggaJS |
| 상품 정보 | 바코드 → 상품명 조회 | Open Food Facts |
| 단말 저장소 (R1) | 브라우저 데이터 저장, 오프라인 | IndexedDB, Dexie.js, localForage |
| 문자 인식 (R1) | 소비기한 OCR | Tesseract.js |
| 백엔드·DB (R2) | 인증, 공유 동기화, API | Supabase, PocketBase, PostgreSQL |
| 알림 | R1: 단말 알림(Notification API) / R2: 웹 푸시 | Notification API, Web Push, ntfy |
| 배포 | 정적 호스팅·자동 배포 | GitHub Pages, GitHub Actions |

## 8. 대표 User Story와 Acceptance Criteria

User Story는 "누가, 무엇을, 왜" 원하는지를 사용자 말로 적은 것이고, Acceptance Criteria(인수 기준)는 "어떤 결과가 나오면 완성으로 인정하는지"를 확인 가능한 조건으로 적은 것이다. 인수 기준은 Given(전제) / When(행동) / Then(결과) 형식으로 쓴다.

| ID | User Story | Acceptance Criteria (Given / When / Then) | 요구사항 | 인수시험 |
|---|---|---|---|---|
| US-01 | 1인 가구 사용자로서, 바코드를 찍어 식재료를 등록하고 싶다. 그래야 일일이 입력하지 않아도 된다. | **Given** 공개 상품 DB에 있는 가공식품이 있다. **When** 등록 화면에서 바코드를 찍는다. **Then** 상품명과 분류가 자동으로 채워지고, 사용자는 소비기한·수량만 확인해 10초 안에 등록을 마친다.<br>**예외**: DB에 상품이 없거나 5초 안에 응답이 없으면 상품명 직접 입력으로 바뀌어 등록을 끝까지 할 수 있다. | SYS-002, SYS-008, SYS-012 / FUN-007\~012 | AT-01 |
| US-02 | 사용자로서, 소비기한이 3일 이내로 남은 식재료를 앱을 열자마자 알고 싶다. 그래야 버리기 전에 먹을 수 있다. | **Given** 소비기한이 10/17인 우유가 있고 임박 기준일이 3일이다. **When** 10/15에 앱을 연다. **Then** 상단 요약에 "임박 1개 · 우유"가 보이고, 목록의 우유는 주황색 "임박 D-2"로 표시된다. (웹 푸시는 R2) | SYS-003, SYS-011 / FUN-031\~034 | AT-02 |
| US-05 | 가족 식사를 준비하는 사용자로서, 쓴 만큼만 소비 처리하고 싶다. 그래야 남은 양이 정확히 남는다. | **Given** 우유 2개가 있다. **When** 1개만 소비 처리한다. **Then** 목록의 우유 수량이 1개로 바뀌고 처리 이력이 남는다. 전부 소비하면 목록에서 사라진다. | SYS-004 / FUN-025\~030 | AT-02 |
| US-04 | 요리 관심 사용자로서, 임박한 재료로 만들 수 있는 요리를 추천받고 싶다. 그래야 재료를 버리지 않는다. | **Given** 임박 상태의 계란이 있다. **When** 레시피 탭을 연다. **Then** 계란이 들어가는 레시피가 위에 나오고, 있는 재료와 부족한 재료가 구분되어 보인다. | SYS-005 / FUN-037\~040 | AT-03 |
| US-03 (R2) | 가족 공유 사용자로서, 가족이 등록한 식재료도 보고 싶다. 그래야 같은 재료를 또 사지 않는다. | **Given** 같은 냉장고 그룹에 가족 2명이 있다. **When** 한 명이 식재료를 등록한다. **Then** 10초 안에 다른 가족의 목록에도 보인다. | SYS-016 | R2 |

**User Story가 쓰이는 곳**
1. **요구사항**: 각 User Story는 요구사항 명세서의 SYS·FUN 요구사항으로 구체화했다 (위 표의 "요구사항" 열).
2. **AI 개발**: 모듈을 AI와 개발할 때 User Story와 인수 기준을 AI 작업 지시서([ai-instructions.md](../common/ai-instructions.md))와 함께 입력으로 주고, 결과물이 인수 기준을 만족하는지 확인한다.
3. **인수시험**: 운용 시나리오(OCD OS-01\~03)와 같은 흐름으로 인수시험 3개를 만든다. AT-01 장보기 후 등록(US-01), AT-02 임박 확인과 소비·폐기 처리(US-02, US-05), AT-03 남은 재료로 메뉴 결정(US-04).

## 9. Sprint 계획

Sprint는 수업일(목요일)에 시작하여 1주 단위로 운영한다. (날짜는 학사 일정에 따라 조정)

| Sprint | 기간 (안) | Sprint 목표 | 관련 Issue | 주요 산출물 |
|---|---|---|---|---|
| Sprint 1 | 10/08 \~ 10/14 | 협업체계 구축 및 프로젝트 정의 | #1, #2 | 추진계획서, 프로젝트 정의서, Issue 목록 |
| Sprint 2 | 10/15 \~ 10/21 | 운용개념 및 요구사항 정의 | #3, #4, #5 | CONOPS, 운용 시나리오, 통합 요구사항 명세서 |
| Sprint 3 | 10/22 \~ 10/28 | 아키텍처 설계 및 OSS 후보 발굴 | #6, #7 | 아키텍처 설계서, OSS Long List |
| Sprint 4 | 10/29 \~ 11/04 | OSS 평가·선정 및 적용방안 수립 | #8, #9 | 평가기준서, 상세평가표, 최종선정서 |
| Sprint 5 | 11/05 \~ 11/11 | 결과 통합, Review 및 회고 | #10 | 최종보고서, 발표자료, 회고 결과서 |

### 9.1 실제 진행 일정 (계획 대비, 2026-11-29 기준)

위 표는 처음 세운 계획(v0.1)이다. 실제 진행은 아래와 같으며, 날짜는 GitHub PR 머지일을 근거로 한다.

| 단계 | 계획 | 실제 | 근거 |
|---|---|---|---|
| 협업체계 구축, 프로젝트 정의 | 10/08 \~ 10/14 | 9/30 \~ 10/10 완료 | PR #2\~#4, #10, #11 |
| 운용개념(ConOps), 요구사항 | 10/15 \~ 10/21 | 10/14 완료, 10/22 중간 산출물 정리 | PR #14\~#19 |
| 아키텍처 설계 | 10/22 \~ 10/28 | 11/12 v0.1, 11/29 v1.0 (실제 구현 기준으로 개정) | PR #23, #37 |
| OSS 평가·선정 | 10/29 \~ 11/04 | 모듈 구현 시 필요한 OSS를 선정하는 방식으로 변경. 바코드·OCR 라이브러리는 #35에서 확정 | Issue #35, 위험 F-05 |
| 모듈 개발 (계획에 없던 단계) | – | 10/22 \~ 진행 중. MOD-C 완료, MOD-B 완료(11/28), MOD-A 진행 중 | PR #20\~#22, #24, #26\~#29, Issue #35 |
| 통합 (계획에 없던 단계) | – | 11/29 Step-1(B+C) 완료, Step-2·3은 12/8 목표 | PR #36, #39, Issue #30\~#33 |
| 검증·인수시험 (계획에 없던 단계) | – | 12/8 목표 | 8장 AT-01\~03 |
| 최종보고서, 발표 | 11/05 \~ 11/11 | 최종보고서 12/10 (가정), 최종 발표 12/17 | 16.3 위험 대응 일정 |

> 일정이 바뀐 이유: 목표가 "설계까지"에서 "구현·검증까지"로 넓어져(3장) 개발·통합·검증 단계가 추가되었다. 남은 작업의 세부 일정은 [진행 관리](../common/progress-tracker.md)와 16.3절에서 관리한다.

**Milestone:** GitHub Milestone을 Sprint 1\~5로 생성하고 각 Issue를 해당 Milestone에 연결한다.

**Issue 선후행 관계**
```
#1 ──> #2 ──> #3 ──┬──> #4 ──┬──> #6 ──> #7 ──> #8 ──> #9 ──> #10
                   └──> #5 ──┘
```
- #4(기능 요구사항)와 #5(비기능·인터페이스 요구사항)는 병행 수행한다.
- #6(아키텍처 설계)은 #4와 #5가 모두 끝난 뒤 시작한다.

## 10. Scrum 이벤트

| 이벤트 | 시기 | 방식 | 내용 |
|---|---|---|---|
| Sprint Planning | 매주 수업 시간 | 대면 | Sprint 목표 확인, Issue 담당자 지정, Sprint Backlog 확정 |
| Daily Scrum | 매일 22시 (안) | 단톡방 | 어제 한 일, 오늘 할 일, 막힌 점 공유 (3줄) |
| Sprint Review | 다음 주 수업 시간 | 대면 | 산출물 시연·검토, PR Merge 여부 확인 |
| Sprint Retrospective | Sprint Review 직후 | 대면 | Keep / Problem / Try 방식으로 개선사항 도출 |

## 11. Definition of Ready (DoR)

Issue는 아래 조건을 만족해야 In Progress로 옮길 수 있다.

- [ ] 목적과 수행 내용이 Issue 본문에 작성되어 있다.
- [ ] 담당자(Assignee)가 지정되어 있다.
- [ ] Label과 Milestone이 지정되어 있다.
- [ ] 완료 조건(Acceptance Criteria)이 작성되어 있다.
- [ ] 선행 Issue가 완료되었거나 병행 가능함이 확인되었다.

## 12. Definition of Done (DoD)

Issue는 아래 조건을 모두 만족해야 Done으로 옮길 수 있다.

- [ ] 산출물이 지정된 폴더에 Markdown으로 작성되어 있다.
- [ ] Issue의 Acceptance Criteria를 모두 충족한다.
- [ ] PR 본문에 `Relates to #번호`(초안) 또는 `Closes #번호`(최종)로 Issue가 연결되어 있다.
- [ ] 팀원 1명 이상이 Review하고 Approve했다.
- [ ] Review 수정 요청이 모두 반영되었다.
- [ ] main Branch에 Merge되고 작업 Branch가 삭제되었다.
- [ ] 참고한 OSS·자료의 출처가 기록되어 있다.

## 13. GitHub Projects 운영

**Kanban Status**

| Status | 의미 | 이동 조건 |
|---|---|---|
| Backlog | 수행 예정 작업 | Issue 등록 |
| Ready | 수행 준비 완료 | DoR 충족 |
| In Progress | 작업 중 | Branch 생성 후 작업 시작 |
| Review | 팀원 검토 중 | PR 생성 및 Reviewer 지정 |
| Done | 승인·통합 완료 | DoD 충족, main에 Merge |

**Custom Field (안):** Sprint, Story Point, 담당 역할

**Story Point와 Velocity**
- Story Point는 1, 2, 3, 5, 8 중에서 팀원 합의로 정한다.
- Sprint 종료 시 Done으로 이동한 Story Point 합계를 Velocity로 기록하고, 다음 Sprint 계획에 반영한다.

## 14. 형상관리 규칙 (Branch·Commit·PR·Review)

**Branch**
- main에 직접 Commit하지 않는다.
- Branch 이름: `종류/이슈번호-작업내용` (예: `docs/2-project-definition`, `research/7-barcode-oss`)

| 종류 | 용도 |
|---|---|
| `docs/` | 문서 작성 |
| `research/` | OSS 조사 |
| `evaluation/` | OSS 평가 |
| `feature/` | 앱 기능 개발 |

**Commit 메시지**
- 형식: `종류: 변경 내용 (#이슈번호)`
- 예: `docs: 프로젝트 정의서 초안 작성 (#2)`

**Pull Request**
- base는 `main`, compare는 작업 Branch로 한다.
- 본문에 변경 사항과 `Relates to #번호`를 작성한다. 최종 승인 후 Issue를 Close한다.
- PR 제목 예시: `[Issue #1] Agile 프로젝트 추진계획서 작성`
- 지정된 Reviewer를 Reviewers에 등록한다.

**Review**
- Reviewer는 정확성·객관성·일관성·추적성·완전성을 기준으로 검토한다.
- Comment(의견), Approve(승인), Request changes(수정 요청) 중 하나로 결과를 남긴다.
- Reviewer는 파일을 직접 수정하지 않고 작성자에게 수정을 요청한다.

**Merge**
- Approve 1건 이상 받은 PR만 Merge한다.
- Merge 후 작업 Branch를 삭제하고 Projects 상태를 Done으로 옮긴다.

## 15. 협업 및 의사소통

| 수단 | 용도 |
|---|---|
| GitHub Issues | 작업 정의, 진행 상황, 결정 사항 기록 |
| GitHub Pull Request | 산출물 검토와 승인 |
| GitHub Projects | Sprint 진행 상태 관리 |
| 팀 단톡방 | Daily Scrum, 긴급 공유 |
| 대면 회의 (수업) | Sprint Planning, Review, Retrospective |

- 결정 사항은 단톡방에서 정했더라도 관련 Issue에 댓글로 기록한다.
- PR Review 요청을 받으면 24시간 안에 응답한다.

## 16. 위험관리

위험은 **일정 위험**(계획한 날짜를 못 지킬 위험)과 **기능 위험**(기능이 요구사항대로 동작하지 않을 위험)으로 나누어 관리한다. 위험마다 대응 일정과 담당을 정하고, 상태는 진행 관리([progress-tracker.md](../common/progress-tracker.md))에서 갱신한다. (기준일 2026-11-29, 가능성·영향: 상/중/하)

### 16.1 일정 위험

| ID | 위험요인 | 가능성 | 영향 | 대응방안 | 대응 일정 | 담당 | 상태 |
|---|---|---|---|---|---|---|---|
| S-01 | 바코드·OCR 모듈(MOD-A) 개발 지연으로 통합·인수시험·최종보고서가 함께 밀림 | 상 | 상 | Issue #35로 추적, 팀 내부 목표 12/5. 미완료 시 통합 담당이 바코드 최소 기능(번호 인식 + 상품 조회 + 직접 입력 전환)을 연결하고, OCR(Should)은 PO 승인 후 R2로 이월 | 12/5 점검, 12/7 대체 여부 결정 | 이석환, 이정남 | 진행 중 |
| S-02 | 팀원 일정 충돌로 작업 지연 (직장 병행) | 중 | 상 | 단톡방으로 진행 공유, 모듈 설계 초안은 이정남이 작성하고 담당자가 검토 | 매주 | 이정남 | 관리 중 |
| S-03 | PR 리뷰 지연으로 머지 병목 | 중 | 중 | 코드 PR은 통합 담당이 로컬에서 실행 확인 후 Approve·Merge (결정 D-09) | PR 올린 날 확인 | 이정남 | 관리 중 |
| S-04 | Git 사용 미숙으로 충돌·작업 손실 | 중 | 중 | 팀원은 GitHub 웹 업로드로 PR, 파일 단위로 담당 분리 | 상시 | 전원 | 해소 |
| S-05 | 최종보고서 제출일 미확정 | 중 | 상 | 12/10 제출로 가정하고 확정된 장부터 미리 작성 | 12/1까지 제출일 확인 | 이정남 | 진행 중 |
| S-06 | 요구사항 범위 확대 | 중 | 중 | MVP(5장) 고정, 추가 요구는 R2 Backlog로 이동 | 상시 | 이정남 (PO) | 관리 중 |

### 16.2 기능 위험

| ID | 위험요인 | 가능성 | 영향 | 대응방안 | 대응 일정 | 담당 | 상태 |
|---|---|---|---|---|---|---|---|
| F-01 | 국내 상품 바코드가 공개 상품 DB에 없음 | 상 | 중 | DB에 없으면 상품명 직접 입력으로 전환(FUN-010), 입력한 이름은 바코드와 함께 저장해 다음 스캔부터 자동 입력(FUN-011) | #35와 함께 12/5 | 이석환 | 진행 중 |
| F-02 | 카메라가 HTTPS 환경에서만 동작해 로컬 파일로는 시험 불가 | 중 | 중 | GitHub Pages(HTTPS) 배포본 또는 localhost에서 시험 | 통합 Step-2 (12/8) | 이석환, 이정남 | 진행 중 |
| F-03 | 오프라인 사용이 부분 구현 (앱 파일 캐시 없음, FUN-044) | 중 | 하 | 데이터는 단말에 저장되어 조회·등록·처리는 동작. 앱 파일 캐시는 일정 여유 시 추가, 아니면 최종보고서에 부분 구현으로 명시 | 12/8 판단 | 이정남 | 진행 중 |
| F-04 | OCR이 날짜를 잘못 읽어 잘못된 소비기한 저장 | 중 | 상 | 인식 결과를 바로 저장하지 않고 사용자가 확인·수정 후 "적용"할 때만 반영(FUN-021) | #35와 함께 12/5 | 이석환 | 진행 중 |
| F-05 | OSS 라이선스·이용조건 누락 | 중 | 상 | 바코드·OCR 라이브러리와 상품 DB의 라이선스·이용조건을 PR 리뷰에서 확인하고 보고서에 기록 | #35 PR 리뷰 시 | 이정남 | 예정 |
| F-06 | 모듈별로 따로 만든 기능이 합쳤을 때 동작하지 않음 | 중 | 상 | 인터페이스 정의서 v1.0으로 연결 방식 고정, 통합 결함은 Issue로 등록해 수정·재시험 (Issue #30\~#32 처리 완료) | 통합 Step-2, 3 (12/8) | 이정남 | 관리 중 |

### 16.3 위험 대응 일정

| 날짜 | 확인할 일 | 관련 위험 |
|---|---|---|
| 12/1 | 최종보고서 제출일 확인 | S-05 |
| 12/5 | 바코드·OCR PR(#35) 완료 여부 점검 | S-01, F-01, F-04 |
| 12/7 | 바코드 대체 연결 여부, OCR R2 이월 여부 결정 | S-01 |
| 12/8 | 통합 Step-2·3, 인수시험 3개, 오프라인 처리 방법 결정 | F-02, F-03, F-06 |
| 12/10 | 최종보고서 제출 (가정) | S-05 |
| 12/16 | 발표 리허설 | – |
| 12/17 | 최종 발표 | – |

## 17. 산출물 위치

```
fridgemate/
├── README.md
└── docs/
    ├── issues.md                         # Issue 목록
    ├── project-management/
    │   └── project-plan.md               # 프로젝트 추진계획서 (Issue #1)
    ├── conops/
    │   ├── project-definition.md         # 프로젝트 정의서 (Issue #2)
    │   └── conops.md                     # 운용개념서 (Issue #3)
    ├── requirements/                     # 요구사항 명세 (Issue #4, #5)
    ├── architecture/                     # 아키텍처 설계서 (Issue #6)
    ├── oss-evaluation/                   # OSS 후보·평가·선정 (Issue #7~#9)
    ├── adr/                              # 아키텍처 결정 기록
    └── final/                            # 최종보고서·회고 (Issue #10)
```

## 18. Issue #1 세부작업과 완료기준

**세부작업**
- [x] 팀 회의에서 역할 분담 확정 (2026-10-02)
- [ ] Sprint 일정 확정 및 Milestone 생성
- [ ] GitHub Projects(Board) 생성 및 저장소 연결
- [ ] Label 생성, Issue #1\~#3 등록
- [ ] 본 추진계획서 PR 생성 및 Review

**완료기준 (Acceptance Criteria)**
- 팀원 전원이 역할·일정·협업 규칙에 동의했다.
- Issue #1\~#3이 담당자·Label·Milestone과 함께 등록되었다.
- 팀원 1명 이상의 Approve를 받아 main에 Merge되었다.

**승인 기록**

| 구분 | 이름 | 일자 | 결과 |
|---|---|---|---|
| 작성 | | | |
| 검토 | | | |
| 승인 | | | |

## 19. 후속 작업

1. 초기 Product Backlog 항목을 GitHub Issue로 등록하고 Projects Board에 연결한다.
2. 큰 Backlog Item은 한 Sprint 안에 끝낼 수 있도록 Sub-issue로 나눈다.
3. 팀 단위로 Story Point를 추정한다.
4. Sprint 1 Planning에서 Sprint 목표와 Sprint Backlog를 확정한다.
5. Issue #2(프로젝트 정의)를 착수한다.
