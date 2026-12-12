# Requirement Register (요구사항 관리 · Master RTM 기준표)

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.5 |
| 관리 | 이정남 (통합 담당) |
| 기준 문서 | [시스템·소프트웨어 요구사항 명세서](../requirements/system-software-requirements-specification.md) v1.4 (SYS 17, FUN 61, DAT 14, INT 14, NFR 37) |
| 함께 보는 문서 | [인터페이스 정의서](../architecture/interface-definition.md), [통합 시험 기록](../integration/integration-test-record.md) |
| 기준일 | 2026-12-12 (앱 v1.5.0, PR #63). 이전 기준일 12/6 (main `39fbc10`) |

요구사항마다 할당 모듈, 구현 근거(파일·PR), 현재 상태, 검증 계획을 연결한다. 최종보고서의 Final RTM은 이 표에 단위·통합·수락 시험 결과를 채워 완성한다.

상태: **구현** / **부분**(일부만 구현) / **미구현** / **R2 이월**(이번 학기 PO 결정으로 다음 Release로 넘김) / R2·제외(처음부터 이번 학기 범위 밖)

시험 결과: [단위시험 LITE-05C](../test/unit-test-record-mod-c.md), [통합시험 LITE-06](../integration/integration-test-record.md), [검증·인수 LITE-07](../verification/verification-acceptance-record.md)

## 1. 현황 요약 (R1 기능·데이터·인터페이스 요구사항)

| 구현 | 부분 | 미구현 | R2 이월 | 합계 |
| --- | --- | --- | --- | --- |
| 63 | 0 | 0 | 7 | 70 |

11/29 대비: 바코드(PR #44)와 MOD-C 업데이트(12/6: 품목 사전 204개, 오프라인 실행)로 구현 40 → 51. 변경요청 CR-03(바코드 R1 범위: 내장 가상 DB·EAN-13, 공개 DB 연동은 R2)과 CR-04(OCR R2 이월)를 PO가 12/6 승인했다. 공개 DB 연동 INT-003·004는 R1 집계에서 빠지고, 구현 중 생긴 FUN-055·DAT-013이 추가되었다.

12/12: 12/10 앱 개선에서 요구사항 없이 먼저 구현된 기능을 사후 변경요청으로 등록하고 시험과 연결했다. 등록 전에는 코드는 있는데 요구사항이 없는 **역방향 Trace Gap**이었다.
- v1.3 CR-05 (이지선): 구글 캘린더 — FUN-056·057, DAT-014, INT-013 (R1), FUN-058·INT-014 (R2). 이메일 저장 문제(NFR-SEC-003)도 함께 수정
- v1.4 CR-06 (이정남): 레시피 영상·사진, 버전 표시, 시연 데이터 — FUN-059\~061 (R1 Could)

**R1 미완료: 0건 (Must·Should 모두, Trace Gap 0).** v1.5.0(12/12, 이지선)에서 남아 있던 Should 미구현 2건(FUN-011·012)과 부분 3건(FUN-014·015, DAT-007)을 구현하고 단위시험으로 확인했다. R1 대상은 CR-05로 추가된 4건(FUN-056·057, DAT-014, INT-013)과 CR-06으로 추가된 3건(FUN-059\~061)을 합쳐 70건이다. R2 이월 7건은 CR-03·04로 승인된 범위 조정이다.

## 2. 시스템 요구사항 → 모듈 할당

| SYS | 내용 | 하위 요구사항 | 할당 모듈 |
| --- | --- | --- | --- |
| SYS-001 | 보관 위치별 확인 | FUN-001\~006 | MOD-C |
| SYS-002 | 3가지 등록 수단 | FUN-007\~022 | MOD-A |
| SYS-003 | 상태 판정·임박 알림 | FUN-031\~036 | MOD-C(판정), MOD-B(알림) |
| SYS-004 | 소비·폐기 처리와 이력 | FUN-025\~030 | MOD-B |
| SYS-005 | 임박 재료 레시피 추천 | FUN-037\~040 | MOD-C |
| SYS-006 | 백업·복원 | FUN-041\~043 | MOD-B |
| SYS-007 | 오프라인 사용 | FUN-044\~045 | MOD-C, MOD-A |
| SYS-008\~010 | 등록 10초, 목록 2초, 인식률 90% | NFR-PERF-001\~003, NFR-REL-001 | MOD-A, MOD-C |
| SYS-011 | 임박 안내 누락 없음 | NFR-REL-002 | MOD-C, MOD-B |
| SYS-012 | 상품 DB 장애 시 직접 입력 | FUN-009\~010, INT-003\~004 | MOD-A |
| SYS-013 | 모바일·PC 브라우저 실행 | NFR-PORT-001\~004 | MOD-C |
| SYS-014 | 개인정보 미수집·단말 저장 | DAT-011, NFR-SEC-002\~003 | MOD-C |
| SYS-015 | 무료 OSS·공개 데이터 | NFR-OSS-001\~005 | 전체 |
| SYS-016\~017 | 가족 공유, 웹 푸시 | FUN-047\~052 | R2 |

## 3. 기능·데이터·인터페이스 요구사항

| ID | 요구사항 (요약) | 우선순위 | Release | 할당 모듈 | 구현 근거 | 상태 | 검증 / 비고 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FUN-001 | 식재료를 냉장·냉동·실온 보관 위치 탭으로 구분하여 표시 | Must | R1 | MOD-C 이정남 | list.js, utils.js (PR #20) | 구현 | IT-BC-002 화면 확인, UT 예정 |
| FUN-002 | 각 식재료의 품목명, 수량과 단위, 소비기한, D-day를 목록에 표시 | Must | R1 | MOD-C 이정남 | list.js, utils.js (PR #20) | 구현 | IT-BC-002 화면 확인, UT 예정 |
| FUN-003 | 식재료 상태를 보관(D-7 이상), 여유(D-4\~D-6), 임박(D-1\~임박 기준일… | Must | R1 | MOD-C 이정남 | list.js, utils.js (PR #20) | 구현 | IT-BC-002 화면 확인, UT 예정 |
| FUN-004 | 식재료 상태를 색상과 문자 라벨("임박 D-2", "오늘까지", "기한 지남")로 … | Must | R1 | MOD-C 이정남 | list.js, utils.js (PR #20) | 구현 | IT-BC-002 화면 확인, UT 예정 |
| FUN-005 | 목록을 소비기한 임박순(기본값), 등록순, 이름순으로 정렬할 수 | Should | R1 | MOD-C 이정남 | list.js (feature/list-integration) | 구현 | 임박순·최근 등록순·이름순 (11/29 확인) |
| FUN-006 | 품목명의 부분 일치로 식재료를 검색할 수 | Should | R1 | MOD-C 이정남 | list.js (feature/list-integration) | 구현 | 품목명 부분 일치 검색 (11/29 확인) |
| FUN-007 | 단말 카메라 영상에서 EAN-13, EAN-8, UPC-A 바코드를 인식 | Must | R1 | MOD-A 이석환 | barcode.js (PR #44) | 구현 | CR-03 범위(EAN-13) 구현. IT-AC-002·003 Pass. 휴대폰 카메라 실측 필요 |
| FUN-008 | 인식한 바코드로 상품 정보 캐시와 공개 상품 DB를 차례로 조회하여 상품명과 분류를… | Must | R1 | MOD-A 이석환 | barcode.js, data/demo-products.json (PR #44) | 구현 | CR-03 범위(내장 가상 DB) 구현. IT-AC-003 Pass |
| FUN-009 | 바코드가 10초 동안 인식되지 않거나 카메라 권한이 거부되면 바코드 번호 직접 입력… | Must | R1 | MOD-A 이석환 | barcode.js (PR #44) | 구현 | IT-AC-001 Pass (카메라 없음 → 번호 직접 입력) |
| FUN-010 | 공개 상품 DB에 상품 정보가 없거나 5초 안에 응답이 없으면 상품명 직접 입력으로… | Must | R1 | MOD-A 이석환 | barcode.js, register.js (PR #44) | 구현 | IT-AC-005\~008 Pass |
| FUN-011 | 사용자가 입력한 상품명을 바코드와 함께 단말에 저장하여 같은 바코드의 다음 스캔에서… | Should | R1 | MOD-A 이석환 | register.js `rememberName`·`applyBarcode`, storage.js `saveProduct`/`getProduct` (v1.5.0) | 구현 | UT-A-27 Pass (12/12) |
| FUN-012 | 같은 바코드의 미처리 식재료가 있으면 "새로 추가"와 "수량 더하기" 중 하나를 사… | Should | R1 | MOD-A 이석환 | register.js `askSameBarcode` (v1.5.0) | 구현 | UT-A-28·29·30 Pass (12/12) |
| FUN-055 | 바코드 조회 결과의 빈 칸은 빈칸으로 두고 강조, 이전 상품 값 재사용 금지 (CR-03 추가) | Should | R1 | MOD-A 이석환 | register.js (PR #44) | 구현 | IT-AC-005·008 Pass |
| FUN-013 | 바코드 없이 품목명, 수량, 단위, 보관 위치, 소비기한을 입력하여 식재료를 등록할 수 | Must | R1 | MOD-A 이석환 | register.js 기본 폼 (PR #20) | 구현 | IT-AC-006, AT-01 Pass |
| FUN-014 | 품목명 입력 시 내장 품목 사전에서 일치하는 품목을 최대 5개 자동완성으로 제안 | Should | R1 | MOD-A 이석환 | register.js 제안 목록 `suggest` 최대 5개 (v1.5.0) | 구현 | UT-A-23·24 Pass (12/12) |
| FUN-015 | 선택한 품목 분류의 권장 보관기간으로 소비기한 기본값과 기본 보관 위치를 채워야 한다. | Should | R1 | MOD-A 이석환 | register.js 분류 선택·`categoryDefault`·`applyDefaults` (v1.5.0) | 구현 | UT-A-14·24·25·26 Pass (12/12) |
| FUN-016 | 품목명·수량·보관 위치·소비기한 중 하나라도 비어 있거나 수량이 0 이하이면 저장하… | Must | R1 | MOD-C 이정남 | storage.js validate (PR #20) | 구현 | UT-C-04, IT-AC-005 Pass |
| FUN-017 | 카메라 촬영 또는 단말 사진 선택으로 소비기한 이미지를 입력받아야 한다. | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| FUN-018 | 브라우저 안에서 동작하는 OCR 엔진으로 이미지의 숫자와 날짜 구분 문자를 인식 | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| FUN-019 | 인식 문자열에서 날짜 후보를 추출하고 "제조" 표기가 붙은 날짜를 소비기한 후보에서… | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| FUN-020 | 날짜 후보가 없거나 2개 이상이면 소비기한 칸을 빈칸으로 두고 후보 목록에서 사용자… | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| FUN-021 | 사용자가 확인·수정하고 "적용"을 누른 경우에만 OCR 결과를 등록 화면에 반영 | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| FUN-022 | OCR 인식에 실패하면 실패 안내와 함께 수동 입력으로 전환 | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| FUN-023 | 제품 앞면 사진에서 상품명을 인식 | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-024 | 사용자가 요청하면 제품 사진을 AI 이미지 분석 서비스로 보내 상품명과 소비기한을 추출 | Won't | 제외 | - | - | 제외 | 범위 밖 |
| FUN-025 | 식재료의 품목명, 수량, 소비기한, 보관 위치를 수정할 수 | Must | R1 | MOD-B 이지선 | process.js (PR #26) | 구현 | PR #26 리뷰 확인, UT 예정 |
| FUN-026 | 삭제 전 확인 대화상자를 표시하고 사용자가 확인한 경우에만 식재료를 삭제 | Must | R1 | MOD-B 이지선 | process.js (PR #26) | 구현 | PR #26 리뷰 확인, UT 예정 |
| FUN-027 | 식재료를 "소비" 또는 "폐기"로 처리하고 현재 목록에서 제외 | Must | R1 | MOD-B 이지선 | process.js (PR #26) | 구현 | PR #26 리뷰 확인, UT 예정 |
| FUN-028 | 처리 시 품목명, 처리 유형, 처리 수량, 처리 일시를 이력으로 저장 | Must | R1 | MOD-B 이지선 | process.js (PR #26) | 구현 | PR #26 리뷰 확인, UT 예정 |
| FUN-029 | 일부 수량만 처리하면 남은 수량을 갱신하고 식재료를 목록에 유지 | Should | R1 | MOD-B 이지선 | process.js (PR #26) | 구현 | PR #26 리뷰 확인, UT 예정 |
| FUN-030 | 여러 식재료를 선택하여 한 번에 소비 또는 폐기로 처리할 수 | Should | R1 | MOD-B 이지선 | process.js (PR #26) + list.js | 구현 | 목록 "여러 개 선택" → items:batch (#30 재시험 Pass) |
| FUN-031 | 앱 실행 시와 실행 중 단말 날짜가 바뀐 시점에 모든 식재료의 상태를 다시 판정 | Must | R1 | MOD-C 이정남 | app.js day:changed (PR #20) | 구현 | UT 예정 |
| FUN-032 | 임박·오늘까지 상태 식재료의 개수와 품목명을 목록 화면 상단 요약 영역에 표시 | Must | R1 | MOD-B 이지선 | alert.js (PR #27) | 구현 | 필터 연동·스타일 재시험 Pass (#30, #31) |
| FUN-033 | 기한 경과 식재료를 상단 요약 영역에 "확인 필요"로 별도 표시 | Must | R1 | MOD-B 이지선 | alert.js (PR #27) | 구현 | 필터 연동·스타일 재시험 Pass (#30, #31) |
| FUN-034 | 단말 알림 권한이 허용되어 있으면 하루 1회, 그날 첫 실행 시 임박 품목 요약을 … | Should | R1 | MOD-B 이지선 | alert.js (PR #27) | 구현 | 필터 연동·스타일 재시험 Pass (#30, #31) |
| FUN-035 | 사용자가 임박 기준일을 1\~7일 범위에서 설정할 수 있게 해야 하며, 기본값은 3일… | Should | R1 | MOD-B 이지선 | settings.js (PR #28) | 구현 | IT-BC-003\~005 Pass |
| FUN-036 | 사용자가 단말 알림 사용 여부를 켜고 끌 수 | Should | R1 | MOD-B 이지선 | settings.js (PR #28) | 구현 | IT-BC-003\~005 Pass |
| FUN-056 | 로그인 없이 "캘린더에 추가" 링크·전체 일정 .ics 내려받기 (CR-05 추가) | Should | R1 | MOD-B 이지선 | gcal.js (PR #52) | 구현 | UT-B-32 Pass |
| FUN-057 | 시연 모드: 앱 안 가상 캘린더·가상 알림, 시연 표시 (CR-05 추가) | Should | R1 | MOD-B 이지선 | gcal.js (PR #52) | 구현 | UT-B-29 Pass, gcal_mock_test |
| FUN-058 | 구글 계정 로그인 캘린더 자동 동기화 (CR-05 추가) | Could | R2 | MOD-B 이지선 | gcal.js (PR #52, 기본 꺼짐) | R2 | 클라이언트 ID 미설정. gcal_mock_test(가짜 API)로만 확인 |
| FUN-037 | 보유 식재료와 내장 레시피 데이터셋의 재료를 품목명으로 비교하여 보유 재료를 1개 … | Should | R1 | MOD-C 이정남 | recipe.js, data/recipes.js (PR #21, #22) | 구현 | UT-C-12·16 Pass (재료 다른 이름 맞추기 12/6) |
| FUN-038 | 추천 레시피를 임박·오늘까지 재료 사용 수가 많은 순으로 정렬 | Should | R1 | MOD-C 이정남 | recipe.js, data/recipes.js (PR #21, #22) | 구현 | UT-C-12·16, AT-03 Pass |
| FUN-039 | 레시피별로 보유 재료와 부족한 재료를 구분하여 표시 | Should | R1 | MOD-C 이정남 | recipe.js, data/recipes.js (PR #21, #22) | 구현 | UT-C-13·17·18 Pass |
| FUN-040 | 추천할 레시피가 없으면 안내 문구를 표시 | Should | R1 | MOD-C 이정남 | recipe.js, data/recipes.js (PR #21, #22) | 구현 | UT-C-14 Pass |
| FUN-041 | 식재료, 처리 이력, 설정 전체를 하나의 JSON 백업 파일로 내보내야 한다. | Should | R1 | MOD-B 이지선 | backup.js, storage.js (PR #29) | 구현 | UT 예정 |
| FUN-042 | 백업 파일을 가져올 때 파일 형식과 스키마 버전을 검증하고, 검증에 실패하면 기존 … | Should | R1 | MOD-B 이지선 | backup.js, storage.js (PR #29) | 구현 | UT 예정 |
| FUN-043 | 백업을 가져올 때 "합치기"와 "덮어쓰기" 중 선택하게 하고, 덮어쓰기는 삭제될 건… | Should | R1 | MOD-B 이지선 | backup.js, storage.js (PR #29) | 구현 | UT 예정 |
| FUN-044 | 네트워크 연결이 없어도 목록 조회, 직접 입력 등록, 수정, 소비·폐기 처리를 제공 | Should | R1 | MOD-C 이정남 | sw.js, app.js (12/6) | 구현 | IT-DEP-002 Pass (인터넷 없이 실행·등록) |
| FUN-045 | 오프라인 상태에서 바코드 상품 조회가 필요하면 오프라인 안내 후 상품명 직접 입력으… | Should | R1 | MOD-A 이석환 | barcode.js (PR #44) | 구현 | 오프라인이면 안내 후 직접 입력 (코드 확인) |
| FUN-046 | 월별 소비·폐기 품목 수와 폐기 비율을 요약해 보여줘야 한다. | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-047 | 이메일과 비밀번호로 회원가입과 로그인을 제공 | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-048 | 그룹 관리자가 생성 후 7일간 유효한 초대 링크로 구성원을 초대할 수 | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-049 | 같은 그룹 구성원의 식재료 변경을 10초 이내에 다른 구성원 화면에 반영 | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-050 | 식재료별 등록자, 마지막 수정자, 수정 시각을 표시 | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-051 | 사용자가 정한 시각에 임박 품목 요약을 웹 푸시로 보내야 한다. | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-052 | 그룹 관리자가 구성원을 제외할 수 | Could | R2 | - | - | R2 | 범위 밖 |
| FUN-053 | 사용자가 잘못된 상품 정보를 신고하고 서비스 관리자가 이를 수정할 수 | Won't | 제외 | - | - | 제외 | 범위 밖 |
| FUN-054 | 서비스 관리자가 외부 연동 상태와 알림 발송 결과를 조회할 수 | Won't | 제외 | - | - | 제외 | 범위 밖 |
| FUN-059 | 레시피 상세에 요리 영상 검색 링크, 완성 사진(없으면 칸 숨김) (CR-06) | Could | R1 | MOD-C 이정남 | recipe.js (PR #50) | 구현 | UT-C-20·21 Pass |
| FUN-060 | 목록 맨 아래 앱 버전 표시 (CR-06) | Could | R1 | MOD-C 이정남 | list.js, utils.js `FM.VERSION` (PR #50) | 구현 | UT-C-22 Pass |
| FUN-061 | 설정에서 시연용 샘플 데이터 불러오기, 바꾸기 전 확인 (CR-06) | Could | R1 | MOD-C 이정남 | demo.js (PR #51) | 구현 | UT-C-23 Pass |
| DAT-001 | 식재료 레코드는 itemId(UUID), name, category, barcode… | Must | R1 | MOD-C 이정남 | storage.js (PR #20) | 구현 | 인터페이스 정의서 v1.0 4장 |
| DAT-002 | expiryDate는 YYYY-MM-DD 형식으로 저장하고, D-day는 단말 로컬… | Must | R1 | MOD-C 이정남 | storage.js (PR #20) | 구현 | 인터페이스 정의서 v1.0 4장 |
| DAT-003 | storage는 "냉장", "냉동", "실온" 중 하나여야 한다. | Must | R1 | MOD-C 이정남 | storage.js (PR #20) | 구현 | 인터페이스 정의서 v1.0 4장 |
| DAT-004 | quantity는 0보다 큰 숫자여야 하며, 처리로 0이 되면 해당 식재료를 소비 … | Should | R1 | MOD-C 이정남 | storage.js (PR #20) | 구현 | 인터페이스 정의서 v1.0 4장 |
| DAT-005 | 처리 이력 레코드는 historyId, itemId, name, type(소비·폐기… | Must | R1 | MOD-C 이정남 | storage.js (PR #20) | 구현 | 인터페이스 정의서 v1.0 4장 |
| DAT-006 | 상품 정보 캐시는 barcode, name, category, source, fet… | Should | R1 | MOD-C 이정남 | storage.js (PR #20) | 구현 | 인터페이스 정의서 v1.0 4장 |
| DAT-007 | 외부 데이터(상품 정보·레시피)는 출처명을 함께 저장하고 화면에 표시 | Should | R1 | MOD-C 이정남 | recipe.js 출처 표시, barcode.js·storage.js 상품 `source` 저장, process.js 상세 표시 (v1.5.0) | 구현 | UT-A-31 Pass (상품 출처, 12/12). 레시피 출처는 레시피 상세 화면 하단 "출처:" 표시(recipe.js 189행)로 확인 |
| DAT-008 | 설정 레코드는 임박 기준일, 단말 알림 사용 여부, 마지막 알림 표시일을 포함 | Should | R1 | MOD-C 이정남 | storage.js settings | 구현 | IT-BC-004 Pass |
| DAT-009 | 내장 데이터셋은 품목 사전 200개 이상(품목명·분류·권장 보관기간·기본 보관 위치… | Should | R1 | MOD-C 이정남 | data/foods.js (204개), data/recipes.js (42개) | 구현 | UT-C-19 Pass (12/6 품목 사전 35 → 204개) |
| DAT-010 | 백업 파일은 schemaVersion, exportedAt, items, histo… | Should | R1 | MOD-B 이지선 | storage.js exportAll / backup.js | 구현 | UT 예정 |
| DAT-011 | R1에서 이름·이메일·전화번호와 같은 개인 식별정보를 수집·저장하지 | Must | R1 | MOD-C 이정남 | storage.js (개인정보 칸 없음) | 구현 | 검사(I) |
| DAT-012 | 사용자 계정·냉장고 그룹 레코드(사용자 ID, 이메일, 비밀번호 해시, 그룹 ID,… | Could | R2 | - | - | R2 | 범위 밖 |
| DAT-013 | 내장 가상 상품 DB 형식, 실제 상품 아님 표시 (CR-03 추가) | Should | R1 | MOD-A 이석환 | data/demo-products.json (PR #44) | 구현 | 검사: source "팀 자체 가상 데이터" |
| DAT-014 | 캘린더 연동 설정, 이메일·토큰 저장 금지 (CR-05 추가) | Should | R1 | MOD-B 이지선 | gcal.js | 구현 | UT-B-29\~31 Pass |
| INT-001 | 브라우저 카메라 API로 후면 카메라 영상을 받아 단말 안에서 처리하고, 영상·사진… | Must | R1 | MOD-A 이석환 | barcode.js (PR #44) | 구현 | 후면 카메라, 기기 안 처리 (코드 확인). 휴대폰 실측 필요 |
| INT-002 | 바코드 인식 모듈은 EAN-13, EAN-8, UPC-A 형식의 번호를 문자열로 반환 | Must | R1 | MOD-A 이석환 | barcode.js (PR #44) | 구현 | CR-03 범위(EAN-13 13자리) 구현. IT-AC-002 Pass |
| INT-003 | 공개 상품 DB를 HTTPS GET으로 조회하고, 5초 안에 응답이 없으면 실패로 처리 | Must | R2 | MOD-A 이석환 | - | R2 (CR-03) | 공개 DB 연동은 R2 |
| INT-004 | 공개 상품 DB의 이용조건(요청 식별 정보 표기, 호출 제한, 출처 표시)을 준수 | Must | R2 | MOD-A 이석환 | - | R2 (CR-03) | 공개 DB 연동은 R2 |
| INT-005 | 브라우저 영구 저장소(IndexedDB 또는 동등 기능)에 데이터를 저장하고, 저장… | Must | R1 | MOD-C 이정남 | storage.js localStorage | 구현 | IndexedDB와 동등한 브라우저 영구 저장소 사용 |
| INT-006 | 브라우저 Notification API로 단말 알림을 표시하고, 권한이 없으면 앱 … | Should | R1 | MOD-B 이지선 | alert.js, settings.js | 구현 | IT-BC-005 Pass |
| INT-007 | 백업 파일을 `fridgemate-backup-YYYYMMDD.json` 이름으로 … | Should | R1 | MOD-B 이지선 | backup.js | 구현 | UT 예정 |
| INT-008 | OCR 엔진 인터페이스는 이미지 1장을 입력받아 인식 문자열과 문자별 신뢰도를 반환 | Should | R1 | MOD-A 이석환 | ocr.js (빈 틀) | R2 이월 | CR-04 승인 (PO, 12/6). 버튼은 "준비 중" 안내 (IT-AC-009) |
| INT-009 | 화면은 하단 탭 4개(목록, 등록, 레시피, 설정)로 구성하고, 목록 화면에서 등록… | Should | R1 | MOD-C 이정남 | index.html, app.js | 구현 | 화면 확인 |
| INT-010 | 서버 API는 `/api/v1` 경로와 UTF-8 JSON을 사용하고 오류 응답에 … | Could | R2 | - | - | R2 | 범위 밖 |
| INT-011 | 인증 API는 로그인 성공 시 만료 시간이 있는 Token을 발급 | Could | R2 | - | - | R2 | 범위 밖 |
| INT-012 | 서버는 Web Push 표준으로 알림 제목, 내용, 이동 화면 주소를 보내야 한다. | Could | R2 | - | - | R2 | 범위 밖 |
| INT-013 | .ics(RFC 5545)·구글 일정 추가 링크 (CR-05 추가) | Should | R1 | MOD-B 이지선 | gcal.js | 구현 | UT-B-32 Pass |
| INT-014 | Google Identity Services·Calendar API v3 자동 동기화 (CR-05 추가) | Could | R2 | MOD-B 이지선 | gcal.js (기본 꺼짐) | R2 | 범위 밖 (R2) |

## 4. 비기능 요구사항

비기능 요구사항은 시험·검사로 검증한다. 결과는 검증·수락 기록(LITE-07)에서 채운다.

| ID | 항목 | 우선순위 | Release | 검증 계획 |
| --- | --- | --- | --- | --- |
| NFR-PERF-001 | 공개 상품 DB에 있는 상품의 바코드 스캔 시작부터 저장 완료까지의 시간 | Must | R1 | 측정 (시험 기록) — MOD-A(#35) 이후 |
| NFR-PERF-002 | 바코드가 화면 안내선에 들어온 뒤 인식까지의 시간 | Must | R1 | 측정 (시험 기록) — MOD-A(#35) 이후 |
| NFR-PERF-003 | 식재료 300건 저장 상태에서 앱 실행 후 목록 첫 표시 시간 | Must | R1 | 측정 (시험 기록) |
| NFR-PERF-004 | 공개 상품 DB 정상 응답 시 조회 결과의 등록 화면 반영 시간 | Should | R1 | 측정 (시험 기록) — MOD-A(#35) 이후 |
| NFR-PERF-005 | 소비기한 이미지 1장의 OCR 처리 시간 | Should | R1 | 측정 (시험 기록) — MOD-A(#35) 이후 |
| NFR-PERF-006 | 레시피 50개·식재료 30개 조건에서 추천 결과 표시 시간 | Should | R1 | 측정 (시험 기록) |
| NFR-REL-001 | 국내 가공식품 바코드 인식(디코딩) 성공률 | Must | R1 | 시험 — MOD-A(#35) 이후 |
| NFR-REL-002 | 상태 판정 정확도 | Must | R1 | 시험 |
| NFR-REL-003 | 상품 DB 장애·오프라인 시 직접 입력 등록, 조회, 처리 기능 동작 | Must | R1 | 시험 |
| NFR-REL-004 | 앱 종료·브라우저 재시작 후 저장 데이터 보존 | Must | R1 | 시험 |
| NFR-REL-005 | 백업 후 다른 브라우저에서 복원 시 데이터 일치 | Should | R1 | 시험 |
| NFR-REL-006 | OCR 소비기한 추출 정확도 | Should | R1 | 시험 — MOD-A(#35) 이후 |
| NFR-REL-007 | 공개 상품 DB 자동 채움 비율 측정 | Should | R1 | 시험 — MOD-A(#35) 이후 |
| NFR-SEC-001 | 모든 외부 통신 프로토콜 | Must | R1 | 코드·설정 검사 |
| NFR-SEC-002 | 카메라 영상·사진의 외부 전송 | Must | R1 | 코드·설정 검사 |
| NFR-SEC-003 | R1의 개인 식별정보 수집 항목 | Must | R1 | 코드·설정 검사 |
| NFR-SEC-004 | API 키·비밀정보의 저장소 커밋 | Must | R1 | 코드·설정 검사 |
| NFR-SEC-005 | R2 계정 보안 | Could | R2 | 코드·설정 검사 |
| NFR-USA-001 | 상태 색상과 배경의 명도 대비 | Must | R1 | 화면 검사·측정 |
| NFR-USA-002 | 가로 360px 화면에서 가로 스크롤 | Must | R1 | 화면 검사·측정 |
| NFR-USA-003 | 자동완성 품목 선택 시 직접 입력 등록의 터치 수 | Should | R1 | 화면 검사·측정 |
| NFR-USA-004 | 처음 사용하는 사용자의 첫 식재료 등록 시간 | Should | R1 | 화면 검사·측정 |
| NFR-USA-005 | 오류 메시지 구성 | Must | R1 | 화면 검사·측정 |
| NFR-USA-006 | 버튼·체크박스의 터치 영역 | Should | R1 | 화면 검사·측정 |
| NFR-PORT-001 | 지원 모바일 브라우저 | Must | R1 | 브라우저별 실행 확인 |
| NFR-PORT-002 | 지원 PC 브라우저 | Should | R1 | 브라우저별 실행 확인 |
| NFR-PORT-003 | PWA 홈 화면 설치 | Should | R1 | 브라우저별 실행 확인 |
| NFR-PORT-004 | 배포 방식 | Must | R1 | 브라우저별 실행 확인 |
| NFR-MNT-001 | 기능별 소스 파일 분리 | Should | R1 | 기능별 js 파일 분리 확인 (구현) |
| NFR-MNT-002 | 핵심 로직 단위시험 | Should | R1 | 저장소 구조·PR 기록 검사 |
| NFR-MNT-003 | 변경 반영 절차 | Must | R1 | GitHub Issue → PR → 리뷰 → Merge 기록 (PR #2\~#37) |
| NFR-MNT-004 | 데이터 스키마 변경 대응 | Should | R1 | 저장소 구조·PR 기록 검사 |
| NFR-OSS-001 | 사용 OSS 목록화 | Must | R1 | OSS 목록·라이선스 검사 |
| NFR-OSS-002 | 라이선스 확인 | Must | R1 | OSS 목록·라이선스 검사 |
| NFR-OSS-003 | OSS 유지 활동 | Should | R1 | OSS 목록·라이선스 검사 |
| NFR-OSS-004 | 알려진 보안 취약점 | Must | R1 | OSS 목록·라이선스 검사 |
| NFR-OSS-005 | 공개 데이터 이용조건 | Must | R1 | OSS 목록·라이선스 검사 |

## 5. 변경 이력

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| v0.1 | 11/1 | 최초 작성 (PR #23). 임시 요구사항 번호(FR-ING 등) 사용 |
| v1.0 | 11/29 | 요구사항 명세서의 실제 ID(SYS·FUN·DAT·INT·NFR) 기준으로 전면 정정, 모듈 할당·구현 근거·상태·Issue 연결 |
| v1.1 | 12/6 | 바코드(PR #44) 반영, OCR R2 이월, 단위·통합·인수시험 결과 연결, "R2 이월" 상태 추가 |
| v1.2 | 12/6 | CR-03·CR-04 승인 반영, FUN-055·DAT-013 추가, R1 Must 미완료 0건, MOD-C 업데이트(DAT-009·FUN-044 구현) |
| v1.3 | 12/12 | CR-05(구글 캘린더 연동) 반영: FUN-056·057, DAT-014, INT-013 구현(R1 Should), FUN-058·INT-014 R2 추가 (이지선) |
| v1.4 | 12/12 | CR-06: 앱 개선에서 먼저 구현된 MOD-C 기능 3개를 FUN-059\~061로 등록(구현 후 등록, 시험 연결), 기준일·합계 갱신 (이정남) |
| v1.5 | 12/12 | 앱 v1.5.0: FUN-011·012 미구현 → 구현, FUN-014·015·DAT-007 부분 → 구현, 현황 재집계(R1 70건 중 구현 63·R2 이월 7) (이지선, 역할 조정 / #62 내용과 합침 이정남) |
