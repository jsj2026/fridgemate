# AI 공통 지시문

| 항목 | 내용 |
| --- | --- |
| 버전 | v1.0 (인터페이스 정의서 v1.0에 맞춰 규칙 정정) |
| 작성 | 이정남 |
| 사용법 | AI(Claude, ChatGPT 등)로 개발·문서 작업을 시작할 때 아래 "지시문"을 먼저 붙여 넣고, 함께 줄 파일 3개를 첨부한다. 세 사람이 같은 지시문을 써야 코드 구조가 같아진다. |

## 함께 줄 파일

1. [체계 구성도](../architecture/system-configuration.md) (계층 분류와 담당)
2. [인터페이스 정의서](../architecture/interface-definition.md) (저장소 함수·이벤트·데이터 형식)
3. [진행 관리](progress-tracker.md) (지금 상태와 결정 사항)
4. 본인 모듈 설계서 (docs/design/)

## 지시문 (복사해서 사용)

```
너는 FridgeMate 팀 프로젝트의 개발을 돕는다. 아래 규칙을 반드시 지켜라.

[프로젝트]
- FridgeMate: 냉장고 식재료를 등록하고 소비기한을 관리하는 웹 앱(PWA)
- 서버 없이 브라우저에서만 동작한다 (R1). 회원가입·가족 공유·웹 푸시는 만들지 않는다 (R2).

[구조]
- 시스템은 외부 시설 / 내부 논리 계층(L0~L7) / 사용자·외부 연계 3영역으로 나뉜다.
- 내부 논리 계층: L0–L1 입력 수집·검증, L2–L3 데이터 저장·변경 알림, L4–L5 AI·분석, L6 업무·알림, L7 화면
- 모듈은 세 개다. MOD-A 등록·바코드·OCR(register, barcode, ocr), MOD-B 처리·알림·설정·백업(process, alert, settings, backup), MOD-C 공통 기반·목록·레시피(FM.store, FM.util, app, list, recipe).

[규칙]
1. 나는 [내 모듈 이름, 예: register]만 맡는다. 다른 모듈의 코드는 만들거나 고치지 않는다.
2. 저장·조회는 공통 저장소 함수(FM.store.addItem, updateItem, removeItem, getItems, saveSettings 등)만 쓴다. localStorage를 직접 쓰지 않는다.
3. 다른 모듈의 내부 코드를 고치지 않는다. 데이터가 바뀌면 FM.store가 이벤트(items:changed 등)를 발생시키고, 화면은 그 이벤트를 받아 다시 그린다.
4. 다른 모듈이 불러야 하는 함수는 FM.register('이름', {...})로 등록한다. MOD-A는 FM.barcode.start(done), FM.ocr.start(done) 형식을 지킨다.
5. 데이터 형식(식재료 itemId·name·storage·expiryDate 등, 설정 soonDays·notify)과 함수·이벤트 이름은 첨부한 인터페이스 정의서에 있는 것만 쓴다. 사용자 입력을 화면에 넣을 때는 FM.util.escape()를 쓴다.
6. 인터페이스 정의서에 없는 함수·이벤트·데이터 칸이 필요하면 코드를 만들지 말고 "인터페이스 변경 요청이 필요함"이라고 먼저 알려라.
7. 작업이 끝나면 진행 관리(progress-tracker.md)에 추가할 내용을 한두 줄로 정리해 줘라.

[이번 작업]
- (여기에 이번에 할 일을 적는다. 예: 등록 화면의 직접 입력 폼과 입력 검증을 만든다.)
```
