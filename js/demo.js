/* =========================================================================
 * 시연용 데이터 불러오기 — 담당: 이정남 (공통 기반)
 * 화면 자리: #demo-area (설정 탭 맨 아래)
 *
 * 왜 필요한가 (12/10)
 *   R1은 서버 없이 각자의 브라우저(localStorage)에만 저장하므로(SYS-014),
 *   팀원마다 보이는 식재료가 다르다. 여러 사람이 같은 냉장고를 보는 기능은
 *   서버가 필요한 R2(가족 공유, SYS-016)로 남겨 두고, 과제·발표 동안에는
 *   이 버튼으로 모두가 "같은 시연 재료"에서 시작하게 한다.
 *
 * 동작
 *   - 지금 있는 식재료와 처리 이력을 지우고 SAMPLE을 넣는다. 설정(임박 기준일 등)은 그대로.
 *   - 소비기한은 "오늘 기준 며칠 뒤"로 넣어서 언제 불러와도 같은 상태(오늘까지·임박 등)가 된다.
 *   - 저장은 공통 저장소 함수(FM.store)만 사용한다.
 * ========================================================================= */
(function (FM) {
  'use strict';

  // 발표 대본의 "시연 재료" 표와 같은 목록
  const SAMPLE = [
    { name: '두부', storage: '냉장', d: 0, quantity: 1, unit: '모' },
    { name: '우유', storage: '냉장', d: 2, quantity: 2, unit: '개' },
    { name: '계란', storage: '냉장', d: 9, quantity: 10, unit: '개' },
    { name: '대파', storage: '냉장', d: 5, quantity: 1, unit: '단' },
    { name: '당근', storage: '냉장', d: 10, quantity: 1, unit: '개' },
    { name: '양파', storage: '실온', d: 20, quantity: 3, unit: '개' },
    { name: '만두', storage: '냉동', d: 60, quantity: 1, unit: '봉' }
  ];

  function load() {
    // 1) 식재료·이력 비우기 (설정은 유지)
    const now = FM.store.exportAll();
    const r = FM.store.importAll({ app: 'FridgeMate', schemaVersion: now.schemaVersion, items: [], history: [] }, 'replace');
    if (!r.ok) { FM.util.toast(r.error); return; }
    // 2) 시연 재료 넣기
    SAMPLE.forEach(function (s) {
      FM.store.addItem({ name: s.name, storage: s.storage, quantity: s.quantity, unit: s.unit, expiryDate: FM.util.addDays(s.d) });
    });
    FM.util.toast('시연용 재료 ' + SAMPLE.length + '개를 불러왔어요.');
    FM.showTab('list');
  }

  function confirmLoad() {
    const sheet = FM.util.openSheet(
      '<h3 style="margin:0 0 8px">시연용 데이터를 불러올까요?</h3>' +
      '<p class="muted" style="margin:0 0 14px">지금 등록된 식재료와 처리 이력은 <b>지워지고</b>, 팀원 모두 같은 시연 재료 ' + SAMPLE.length +
      '개(' + SAMPLE.map(function (s) { return s.name; }).join(', ') + ')로 바뀌어요. 필요하면 먼저 백업을 내보내 두세요.</p>' +
      '<button class="btn primary block" data-act="ok">불러오기</button>' +
      '<button class="btn block" data-act="cancel" style="margin-top:8px">취소</button>');
    sheet.querySelector('[data-act=ok]').addEventListener('click', function () { FM.util.closeSheet(); load(); });
    sheet.querySelector('[data-act=cancel]').addEventListener('click', FM.util.closeSheet);
  }

  function init() {
    const area = document.getElementById('demo-area');
    if (!area) return;
    area.innerHTML =
      '<section class="card">' +
      '<h3 style="margin:0 0 6px">시연용 데이터</h3>' +
      '<p class="muted" style="margin:0 0 12px">식재료는 이 기기에만 저장돼서 사람마다 목록이 달라요. 발표·시험 때는 이 버튼으로 모두 같은 재료에서 시작하세요. (여러 기기 실시간 공유는 다음 버전 계획)</p>' +
      '<button class="btn block" id="demo-load" type="button">🧪 시연용 데이터 불러오기</button>' +
      '</section>';
    document.getElementById('demo-load').addEventListener('click', confirmLoad);
  }

  FM.demo = { SAMPLE: SAMPLE, load: load };
  FM.register('demo', { init: init });
})(window.FM);
