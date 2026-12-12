# 🧊 FridgeMate

냉장고 속 식재료와 소비기한을 관리해 음식 버리는 일을 줄여 주는 웹 앱(PWA)입니다.
경희대학교 「오픈소스SW특론」(OSS 기반 SW 개발방법론) 팀 프로젝트 — 냉장고팀.

- **앱 바로 열기:** https://jsj2026.github.io/fridgemate/ (휴대폰 브라우저에서 열고 "홈 화면에 추가"하면 앱처럼 쓸 수 있어요)
- **현재 버전:** v1.5.0 (R1, 2026-12-12) — 화면 맨 아래 목록 끝에 버전이 표시됩니다.

## 주요 기능 (R1)

| 기능 | 설명 |
| --- | --- |
| 식재료 등록 | 바코드 스캔(카메라) 또는 번호 입력 → 상품 정보 자동 채움(출처 표시), 처음 보는 바코드는 입력한 이름을 기억, 같은 바코드면 수량 더하기 선택, 직접 입력 시 품목 제안(최대 5개)·품목/분류별 기본값 |
| 보관 현황 | 냉장·냉동·실온별 목록, 소비기한 임박 순 정렬, 검색 |
| 소비기한 안내 | 임박·오늘까지·기한 지남 요약, 브라우저 알림 |
| 소비·폐기 처리 | 일부만 사용, 여러 개 한 번에 처리, 이력 |
| 레시피 추천 | 임박 재료를 먼저 쓰는 레시피, 있는 재료·부족한 재료 표시 |
| 설정·백업 | 임박 기준일, 알림, JSON 백업·복원 |
| 캘린더 내보내기 | 로그인 없이 구글 캘린더 "일정 추가" 링크, 전체 일정 `.ics` 파일 (CR-05) |
| 오프라인 | 인터넷 없이 조회·등록·처리 (Service Worker) |

서버 없이 동작하며, 모든 데이터는 사용자 기기(브라우저 저장소)에만 저장됩니다. 소비기한 촬영(OCR), 가족 공유, 구글 로그인 자동 동기화는 R2 예정입니다.

## 실행 방법

정적 파일만으로 동작합니다. 빌드나 설치가 필요 없어요.

```bash
git clone https://github.com/jsj2026/fridgemate.git
cd fridgemate
python -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

- 카메라(바코드)는 `https` 또는 `localhost`에서만 동작합니다.
- 시연용 데이터: 설정 탭 맨 아래의 시연 재료 불러오기 버튼을 누르거나(지금 있는 재료는 지워짐), 바코드 번호 `2001000000012`(한우 등심 구이용)를 직접 입력해 보세요.

## 시험 실행

```bash
pip install playwright pillow
playwright install chromium
python tools/test/run_tests.py . out/it        # 통합·MOD-C·인수시험 (49개)
python tools/test/run_tests_mod_a.py . out/a   # MOD-A 등록·바코드 (32개)
python tools/test/run_tests_mod_b.py . out/b   # MOD-B 처리·알림·설정·백업·캘린더 (34개)
python tools/oss/sensitivity.py                # OSS 평가 점수·민감도 분석
```

## 폴더 구성

| 경로 | 내용 |
| --- | --- |
| `index.html`, `css/`, `js/` | 앱 화면과 기능 (MOD-A: `register.js`·`barcode.js`·`ocr.js` / MOD-B: `process.js`·`alert.js`·`settings.js`·`backup.js`·`gcal.js` / MOD-C: `js/common/`·`list.js`·`recipe.js`) |
| `js/vendor/` | 사용 OSS 원본 파일과 라이선스 |
| `data/` | 품목 사전, 레시피, 시연용 상품 DB (팀 자체 작성) |
| `sw.js`, `manifest.webmanifest` | 오프라인 실행, 홈 화면 설치 |
| `docs/` | 산출물 — 요구사항, 아키텍처, 설계, OSS 평가(`docs/oss-evaluation/`), ADR(`docs/adr/`), 시험·검증 기록 |
| `tools/` | 자동 시험, OSS 평가 계산 스크립트 |

## 오픈소스 고지

FridgeMate는 아래 오픈소스를 사용합니다. 선정 근거는 [OSS 최종선정서](docs/oss-evaluation/final-oss-selection.md)에 있습니다.

| 이름 | 버전 | 라이선스 | 공식 출처 | 저장소 안 위치 | 사용 방식 |
| --- | --- | --- | --- | --- | --- |
| ZXing (`@zxing/library`) | 0.23.0 | Apache-2.0 | https://github.com/zxing-js/library | `js/vendor/zxing/` (원본 min.js + `LICENSE`) | 바코드(EAN-13) 인식. 브라우저 내장 BarcodeDetector가 없을 때 사용. 수정하지 않음 |
| Do Hyeon, IBM Plex Sans KR, IBM Plex Mono (글꼴) | - | SIL Open Font License 1.1 | Google Fonts | 포함 안 함 (Google Fonts에서 불러옴) | 화면 글꼴. 오프라인이면 기본 글꼴로 표시 |

Apache-2.0 라이선스 전문은 [`js/vendor/zxing/LICENSE`](js/vendor/zxing/LICENSE)에 있습니다.

## 라이선스

FridgeMate 자체 코드와 문서는 [MIT License](LICENSE)로 공개합니다. 위 오픈소스는 각자의 라이선스를 따릅니다.

## 팀

| 이름 | 역할 | 담당 모듈 |
| --- | --- | --- |
| 이정남 | 팀장, Product Owner, Scrum Master, 통합 | MOD-C 공통 기반·목록·레시피 |
| 이석환 | 개발자 | MOD-A 등록·바코드·OCR |
| 이지선 | Reviewer, 개발자 | MOD-B 처리·알림·설정·백업·캘린더, OSS 평가 |
