/* =========================================================================
 * 식재료 목록 — 담당: 이정남  (EPIC-01, USE-01)
 * 요구사항: FUN-001 보관 위치 탭 / FUN-002 품목·수량·소비기한·D-day / FUN-003·004 상태 표시
 *          FUN-005 정렬(임박순·등록순·이름순) / FUN-006 품목명 검색
 *          FUN-030 여러 개 선택 → 일괄 처리 (process.js 'items:batch')
 * 화면 자리: #list-area
 *
 * 다른 모듈과의 연결 (인터페이스 정의서 v1.0)
 *   - 알림 필터 (MOD-B alert.js): FM._modules.alert.matches(item) 로 거르고,
 *     document 'fm:filter' 이벤트를 받으면 다시 그린다.            (Issue #30)
 *   - 처리 (MOD-B process.js): 1개 → FM.emit('item:select', itemId)
 *                              여러 개 → FM.emit('items:batch', [itemId...])  (Issue #30)
 * ========================================================================= */
(function (FM) {
  'use strict';

  const SORTS = { expiry: '임박순', recent: '최근 등록순', name: '이름순' };

  let place = '전체';      // 보관 위치 탭
  let sortKey = 'expiry';  // 정렬 (FUN-005)
  let query = '';          // 검색어 (FUN-006)
  let selecting = false;   // 여러 개 선택 모드 (FUN-030)
  let picked = {};         // 선택한 itemId

  /* ---------- 데이터 거르기·정렬 ---------- */
  function alertMod() { return FM._modules && FM._modules.alert; }

  function visibleItems(all) {
    const a = alertMod();
    const q = query.trim().toLowerCase();
    return all
      .filter(function (i) { return place === '전체' || i.storage === place; })
      .filter(function (i) { return !a || typeof a.matches !== 'function' || a.matches(i); })
      .filter(function (i) { return !q || String(i.name).toLowerCase().indexOf(q) !== -1; })
      .sort(compare);
  }

  function compare(a, b) {
    if (sortKey === 'name') return String(a.name).localeCompare(String(b.name), 'ko');
    if (sortKey === 'recent') return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    // 임박순(기본): 소비기한이 빠른 순, 같으면 이름순
    const d = String(a.expiryDate).localeCompare(String(b.expiryDate));
    return d || String(a.name).localeCompare(String(b.name), 'ko');
  }

  function pickedIds() { return Object.keys(picked).filter(function (id) { return picked[id]; }); }

  /* ---------- 그리기 ---------- */
  // 전체 다시 그리기 (탭·도구 줄 포함)
  function render() {
    const area = document.getElementById('list-area');
    if (!area) return;
    const all = FM.store.getItems();

    // 지워진 품목은 선택에서 뺀다
    const alive = {};
    all.forEach(function (i) { alive[i.itemId] = true; });
    Object.keys(picked).forEach(function (id) { if (!alive[id]) delete picked[id]; });

    const counts = { '전체': all.length };
    FM.store.STORAGES.forEach(function (s) { counts[s] = all.filter(function (i) { return i.storage === s; }).length; });

    let html = '<nav class="chips" id="list-filter" aria-label="보관 위치">';
    ['전체'].concat(FM.store.STORAGES).forEach(function (s) {
      html += '<button type="button" data-f="' + s + '" aria-pressed="' + (s === place) + '">' + s + ' ' + counts[s] + '</button>';
    });
    html += '</nav>';

    html += '<div class="list-tools">' +
      '<input class="input" id="list-search" type="search" placeholder="품목명 검색" aria-label="품목명 검색" value="' +
        FM.util.escape(query) + '" autocomplete="off">' +
      '<select class="input" id="list-sort" aria-label="정렬">' +
        Object.keys(SORTS).map(function (k) {
          return '<option value="' + k + '"' + (k === sortKey ? ' selected' : '') + '>' + SORTS[k] + '</option>';
        }).join('') +
      '</select>' +
      '<button type="button" class="btn" id="list-select" aria-pressed="' + selecting + '">' + (selecting ? '선택 취소' : '여러 개 선택') + '</button>' +
      '</div>';

    html += '<div id="list-body"></div>';
    // 앱 버전 (12/10): 어떤 버전으로 시험·시연하는지 화면에서 바로 확인
    if (FM.VERSION) html += '<p class="app-ver">FridgeMate ' + FM.VERSION.release + ' · v' + FM.VERSION.number + ' (' + FM.VERSION.date + ')</p>';
    area.innerHTML = html;
    renderBody();
  }

  // 목록 부분만 다시 그리기 (검색 중 입력칸이 지워지지 않게)
  function renderBody() {
    const body = document.getElementById('list-body');
    if (!body) return;
    const all = FM.store.getItems();
    const shown = visibleItems(all);
    const a = alertMod();
    const alertOn = a && typeof a.getFilter === 'function' && a.getFilter();

    let html = '';
    if (!shown.length) {
      let msg;
      if (!all.length) msg = '아직 재료가 없어요. 아래 ➕ 등록에서 첫 재료를 추가해 보세요.';
      else if (query.trim()) msg = '"' + FM.util.escape(query.trim()) + '"(으)로 찾은 재료가 없어요.';
      else if (alertOn) msg = (alertOn === 'over' ? '기한 지난' : '임박한') + ' 재료가 ' + (place === '전체' ? '' : place + '에 ') + '없어요.';
      else msg = place + '에 보관 중인 재료가 없어요.';
      html += '<div class="list"><div class="empty">' + msg + '</div></div>';
    } else {
      html += '<div class="list' + (selecting ? ' selecting' : '') + '">';
      shown.forEach(function (i) {
        const st = FM.util.status(i.expiryDate);
        const on = !!picked[i.itemId];
        html += '<button type="button" class="item' + (on ? ' picked' : '') + '" data-id="' + FM.util.escape(i.itemId) + '"' +
          (selecting ? ' aria-pressed="' + on + '"' : '') + '>' +
          (selecting ? '<span class="pick" aria-hidden="true">' + (on ? '✓' : '') + '</span>' : '') +
          '<span class="ico" aria-hidden="true">' + FM.util.icon(i) + '</span>' +
          '<span class="name"><div>' + FM.util.escape(i.name) + '</div>' +
          '<small>' + FM.util.escape(i.storage) + ' · ' + FM.util.escape(i.quantity) + FM.util.escape(i.unit || '') +
          ' · ' + FM.util.shortDate(i.expiryDate) + '까지</small></span>' +
          '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
          '</button>';
      });
      html += '</div>';
    }

    if (selecting) {
      const n = pickedIds().length;
      html += '<div class="batch-bar">' +
        '<button type="button" class="btn" id="list-pick-all">보이는 재료 모두 선택</button>' +
        '<button type="button" class="btn primary" id="list-batch"' + (n ? '' : ' disabled') + '>선택한 ' + n + '개 처리</button>' +
        '</div>';
    } else if (FM.store.isSample()) {
      html += '<p class="note">지금 보이는 재료는 예시예요. 첫 재료를 등록하면 사라져요.</p>';
    } else {
      html += '<p class="note">재료를 누르면 소비·폐기·수정할 수 있어요. 데이터는 이 기기에만 저장돼요.</p>';
    }
    body.innerHTML = html;
  }

  /* ---------- 동작 ---------- */
  function onRowClick(id) {
    if (selecting) {
      picked[id] = !picked[id];
      renderBody();
      return;
    }
    // 처리 창(소비·폐기·수정·삭제)은 process.js(MOD-B)가 'item:select'를 받아서 엽니다.
    if (FM.hasListener('item:select')) FM.emit('item:select', id);
    else FM.util.toast('처리 기능은 준비 중이에요.');
  }

  function openBatch() {
    const ids = pickedIds();
    if (!ids.length) return;
    if (!FM.hasListener('items:batch')) { FM.util.toast('여러 개 처리 기능은 준비 중이에요.'); return; }
    FM.emit('items:batch', ids);
    selecting = false;
    picked = {};
    render();
  }

  function init() {
    const area = document.getElementById('list-area');
    area.addEventListener('click', function (e) {
      const f = e.target.closest('#list-filter button');
      if (f) { place = f.dataset.f; render(); return; }
      if (e.target.closest('#list-select')) {
        selecting = !selecting;
        picked = {};
        render();
        return;
      }
      if (e.target.closest('#list-pick-all')) {
        visibleItems(FM.store.getItems()).forEach(function (i) { picked[i.itemId] = true; });
        renderBody();
        return;
      }
      if (e.target.closest('#list-batch')) { openBatch(); return; }
      const row = e.target.closest('.item');
      if (row) onRowClick(row.dataset.id);
    });
    area.addEventListener('input', function (e) {
      if (e.target.id === 'list-search') { query = e.target.value; renderBody(); }
    });
    area.addEventListener('change', function (e) {
      if (e.target.id === 'list-sort') { sortKey = e.target.value; renderBody(); }
    });
    // 알림 요약에서 "임박만 보기 / 기한 지난 것만 보기"를 누르면 목록도 다시 거른다 (Issue #30)
    document.addEventListener('fm:filter', function () { renderBody(); });
  }

  FM.register('list', { init: init, render: render });
})(window.FM);
