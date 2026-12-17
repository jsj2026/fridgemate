# demo: FridgeMate 시험 자료 모음

지금까지 진행한 FridgeMate 과제 작업 중 바코드 DB와 시험 결과를 모은 폴더입니다.
앱 소스(`js/`, `data/` 등)에는 영향을 주지 않는 참고·시연 자료입니다.

## 폴더 구성

| 폴더 | 내용 |
|---|---|
| `barcode-db/` | 시험용 가상 바코드 DB 100개: CSV/JSON 데이터, 바코드 이미지, 인쇄용 PDF, 정답표, 생성·검증 도구. 자세한 내용은 [barcode-db/README.md](barcode-db/README.md) |
| `barcode-app-test/` | 바코드 등록 기능 구현·시험 결과(2026-12-01). 구현 패치(`0001-barcode-feature.patch`), 변경 파일 사본(`changed-files/`), 자동 시험 스크립트(`scan_test.js`, `make_y4m.py`), 시험 화면과 `results.json` |
| `app-check/` | 앱 동작 확인 기록(2026-11-30, 예비 시험)과 화면 캡처 8장 |
| `putback-test/` | 꺼낸 식재료 다시 넣기 화면 시험 캡처 |
| `final-report/` | 최종 과제결과보고서 PDF와 시연 영상 2편 |

## 최종 보고서와 시연 영상

| 자료 | 파일 | 내용 |
|---|---|---|
| 최종 과제결과보고서 | [final-report/FridgeMate_최종_과제결과보고서.pdf](final-report/FridgeMate_최종_과제결과보고서.pdf) | 지침서 목차 기준 최종 보고서(A4 30쪽) |
| 시연 영상 ① 바코드 DB 테스트 (약 70초) | [final-report/barcode-db-test-video.mov](final-report/barcode-db-test-video.mov) | 실제 카메라로 가상 DB 바코드 3유형(정상·소비기한 누락·이름 누락)을 인식해 등록 |
| 시연 영상 ② 도어 디스플레이 + 모듈 (약 1분 44초, 음성 설명) | [final-report/door-display-module-demo.mp4](final-report/door-display-module-demo.mp4) | 실제 앱 화면과 도어 모듈 애니메이션으로 등록·개별 라벨·재계량·사용량 기록 (R2 후보 개념) |

## 참고

- 바코드·상품·브랜드는 모두 시험용 가상 데이터이며 실제 상품이 아닙니다.
- `barcode-app-test/changed-files/js/vendor/zxing/`의 ZXing 라이브러리는 Apache-2.0 라이선스이며 `LICENSE` 파일을 함께 두었습니다.
- 문서 기준선은 저장소의 `docs/`입니다. 문서 v3.1에서 반영할 내용은 변경요청으로 `docs/`에 따로 합칩니다.
