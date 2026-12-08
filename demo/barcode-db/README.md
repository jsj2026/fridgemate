# FridgeMate 가상 바코드 DB (100개)

작성일 2026-12-01 · 관련 요구사항: SYS-018, DAT-006, DAT-009, DAT-013, FUN-008~010, FUN-015, FUN-055, TC-01~04

> 모든 바코드·상품·브랜드(FM목장, FM수산 등)는 시험용 가상 데이터이며 실제 상품이 아닙니다.

## 구성

| 그룹 | testCase | 개수 | 인쇄 색 | 바코드 범위 | 결측 필드 |
| --- | --- | --- | --- | --- | --- |
| 정상 | `NORMAL` | 80 | 흑색 #000000 | 2001000000012 ~ 2001000000807 | 없음 |
| 소비기한 오류 | `MISSING_EXPIRY` | 10 | 청색 #0033CC | 2002000000019 ~ 2002000000101 | demoExpiryDate, shelfLifeDays = null |
| 식품명 오류 | `MISSING_NAME` | 10 | 적색 #C00000 | 2003000000016 ~ 2003000000108 | productName = null |

분류별 정상 80개: 육류 12, 생선 12, 가공식품 14, 채소 14, 과일 10, 곡류 8, 유제품 10. 보관 위치는 냉장·냉동만 사용했습니다.

## 파일

| 경로 | 내용 |
| --- | --- |
| `data/demo-products.json` | 앱 내장 DB. SRS 9.1의 저장소 경로 `data/demo-products.json`과 같은 이름 |
| `data/demo-products.csv` | 같은 데이터를 엑셀로 보기 위한 표 (결측은 `null`로 표기) |
| `test/answer-key.csv` | TC-03/04 수동 보완 시험용 정답표 (식품명 오류 그룹의 원래 이름, 소비기한 오류 그룹의 예시 입력값). 앱 DB에는 넣지 않음 |
| `images/<바코드>.png` | 라벨 이미지 100장 (바코드 + 상품명·분류·보관·용량·소비기한) |
| `print/barcode-phone-test.pdf` | 휴대폰 카메라 시험지 11쪽: 1쪽 시험 방법·앱 QR·색 구분, 2~11쪽 큰 바코드(막대 0.5mm, 2열 × 5행)와 칸마다 결과 기록란. 300dpi 래스터 판독 100/100 |
| `print/barcode-sheet.pdf` | A4 인쇄용 시트 5쪽 (3열 × 7행, 바코드 막대 0.33mm = EAN-13 표준 100%) |
| `tools/generate_barcode_db.py` | 위 파일 전체를 다시 만드는 스크립트 (`python3 generate_barcode_db.py <출력폴더>`) |
| `tools/verify_barcode_db.py` | 필드 규칙과 이미지 판독을 검사하는 스크립트 |

## 필드 (SRS DAT-006 / 9.1 기준)

`barcode, productName, brand, category, volume, storageType, demoExpiryDate, shelfLifeDays, weightG, quantity, unit, isDemo, testCase`

- 결측값은 모두 `null` (빈 문자열 사용 안 함, SRS 9.1).
- `weightG`는 실제 중량이 정해진 상품만 넣고, 개수 단위 상품(사과 5개 등)은 `null`로 두었습니다. volume 문자열에서 중량을 추론하지 않는다는 SRS 9장 규칙을 따른 것입니다.
- JSON 최상위에는 `schemaVersion, generatedAt, source, expiryRule, colorMap, count, products`가 있습니다.

## 소비기한 처리 방식 (SRS 9.1 TBD에 대한 제안)

고정 날짜는 시험일이 지나면 모두 "기한 지남"이 되므로 **등록일 기준 상대 일수(`shelfLifeDays`)를 기본**으로 했습니다.

- 규칙: `demoExpiryDate`가 있으면 그 날짜, 없으면 `등록일(createdAt) + shelfLifeDays`, 둘 다 `null`이면 소비기한 누락으로 보고 직접 입력을 안내합니다.
- 이번 데이터는 100개 모두 `demoExpiryDate = null`입니다 (필드는 SRS 호환을 위해 유지).
- 소비기한 오류 그룹은 `shelfLifeDays`도 `null`이라 FUN-015의 "권장 보관기간으로 자동 대체 금지"를 지킵니다.
- 상태 표시 시험용으로 짧은 기한도 섞었습니다: 광어회 0일(오늘까지), 조각 수박 1일, 시금치·딸기·콩나물·생연어 등 3일.

## 바코드 번호 규칙

`200` + 그룹(1 정상, 2 소비기한 오류, 3 식품명 오류) + `00000` + 순번 3자리 + 체크디지트.
200~299는 GS1의 매장 내부용(RCN) 접두어라 실제 유통 상품 번호와 겹치지 않습니다. 13자리 모두 숫자, 체크디지트 유효, 100개 중복 없음.

## 검증 결과 (2026-12-01)

- 개수·그룹 수·체크디지트·중복·결측 규칙·빈 문자열 없음: 통과
- PNG 100장 판독(회색조 변환 후 스캔라인 디코딩): 100/100
- PDF를 300dpi 회색조로 래스터화 후 판독: 100/100
- 실제 프린터 출력물과 스마트폰 카메라 인식(TC-01, NFR-REL-001)은 아직 시험하지 않았습니다. 특히 적색·청색 인쇄는 RK-02 위험이므로 실제 인쇄 후 확인이 필요합니다.

## 색 기준

문서(PD·OCD·UCS·SRS 9.1, TC-03/04·RTM)와 같게 **소비기한 누락 = 청색, 식품명 누락 = 적색**으로 맞췄습니다 (2026-12-01 Eric 결정).
