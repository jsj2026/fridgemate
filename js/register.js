/* =========================================================================
 * 식재료 등록 — 담당: 이석환  (EPIC-02, USE-02·USE-03)
 * 요구사항: FUN-007~012 바코드 등록 / FUN-013 직접 입력 / FUN-014 자동완성(TODO)
 *          FUN-015 소비기한 기본값(일부 구현) / FUN-016 필수값 검사
 * 화면 자리: #register-area
 *
 * [현재 상태] 공통 기반에서 만든 "기본 직접 입력 폼"입니다. 이석환님이 이어서 개발해 주세요.
 *   - 바코드 버튼  → js/barcode.js 의 FM.barcode.start(콜백) 연결
 *   - 소비기한 직접 입력 버튼 → 날짜 선택 창 열기 (12/10: 촬영 인식(OCR)은 R2 이월, CR-04)
 *   - 단위 선택(개·g·ml 등). g·ml이면 '수량' 칸을 '양'으로 바꿔 무게·부피를 입력 (12/10)
 *   - 자동완성(FUN-014): data/foods.js 의 FM_FOODS 사용
 * 저장은 반드시 FM.store.addItem({...}) 을 사용하세요. (형식: js/common/storage.js 맨 위 설명)
 * ========================================================================= */
(function (FM) {
  'use strict';

  function formHtml() {
    const opts = FM.store.STORAGES.map(function (s) { return '<option>' + s + '</option>'; }).join('');
    const unitOpts = UNITS.map(function (u) { return '<option value="' + u + '">' + u + '</option>'; }).join('');
    return '' +
      '<h2>재료 등록</h2>' +
      '<div class="reg-actions">' +
      '  <button class="btn" id="reg-barcode" type="button">📷 바코드로 등록</button>' +
      '  <button class="btn" id="reg-ocr" type="button">📅 소비기한 직접 입력</button>' +
      '</div>' +
      '<form class="card form" id="reg-form" novalidate>' +
      '  <div class="field"><label for="reg-name">품목명</label>' +
      '    <input class="input" id="reg-name" list="reg-foods" placeholder="예: 우유" autocomplete="off"></div>' +
      '  <datalist id="reg-foods"></datalist>' +
      '  <div class="row">' +
      '    <div class="field"><label for="reg-qty" id="reg-qty-label">수량</label><input class="input" id="reg-qty" type="number" min="0.1" step="any" value="1" inputmode="decimal"></div>' +
      '    <div class="field"><label for="reg-unit">단위</label><select class="input" id="reg-unit">' + unitOpts + '</select></div>' +
      '  </div>' +
      '  <div class="row">' +
      '    <div class="field"><label for="reg-storage">보관 위치</label><select class="input" id="reg-storage">' + opts + '</select></div>' +
      '    <div class="field"><label for="reg-date">소비기한</label><input class="input" id="reg-date" type="date"></div>' +
      '  </div>' +
      '  <input type="hidden" id="reg-barcode-value">' +
      '  <input type="hidden" id="reg-category">' +
      '  <div class="card" id="reg-barcode-info" role="status" style="margin:0;padding:10px 12px;font-size:.88rem" hidden></div>' +
      '  <p class="muted" id="reg-error" role="alert" style="color:var(--today);margin:0" hidden></p>' +
      '  <button class="btn primary block" type="submit">저장</button>' +
      '</form>';
  }

  /* 단위 (12/10)
   *  - 개수 단위: 개, 봉, 팩, 통, 병, 마리 → "수량" (예: 우유 2개)
   *  - 무게·부피 단위: g, ml → "양" (예: 돼지고기 500g). 처리할 때도 같은 숫자로 일부만 소비할 수 있음 (150g 쓰면 350g 남음)
   *  - 바코드 상품의 단위가 목록에 없으면(예: '모', '단') 그 단위를 목록에 추가해 그대로 보여 줌 */
  const UNITS = ['개', 'g', 'ml', '봉', '팩', '통', '병', '마리'];
  const MEASURE = { g: '무게', ml: '부피' };

  function setUnit(u) {
    const sel = document.getElementById('reg-unit');
    if (u && !Array.prototype.some.call(sel.options, function (o) { return o.value === u; })) {
      const o = document.createElement('option'); o.value = u; o.textContent = u; sel.appendChild(o);
    }
    sel.value = u || '개';
    syncQtyLabel();
  }

  /** 단위에 맞게 "수량/양" 이름과 입력 예시를 바꿈 */
  function syncQtyLabel() {
    const u = document.getElementById('reg-unit').value;
    const qty = document.getElementById('reg-qty');
    const label = document.getElementById('reg-qty-label');
    if (MEASURE[u]) {
      label.textContent = '양 (' + MEASURE[u] + ', ' + u + ')';
      qty.placeholder = u === 'g' ? '예: 500' : '예: 1000';
      qty.step = '1';
    } else {
      label.textContent = '수량';
      qty.placeholder = '예: 1';
      qty.step = 'any';
    }
  }

  function resetForm() {
    document.getElementById('reg-form').reset();
    setUnit('개');
    document.getElementById('reg-date').value = FM.util.addDays(7);
    document.getElementById('reg-barcode-value').value = '';
    document.getElementById('reg-category').value = '';
    document.getElementById('reg-error').hidden = true;
    clearMissing();
    document.getElementById('reg-barcode-info').hidden = true;
  }

  /* ---------- 바코드 조회 결과 반영 (FUN-008, FUN-010, FUN-055) ---------- */
  const FIELD_ID = { name: 'reg-name', expiryDate: 'reg-date', quantity: 'reg-qty', unit: 'reg-unit', storage: 'reg-storage' };
  const FIELD_LABEL = { name: '품목명', expiryDate: '소비기한', quantity: '수량', unit: '단위', storage: '보관 위치' };

  function markMissing(key) {
    const el = document.getElementById(FIELD_ID[key]);
    el.style.borderColor = 'var(--today)';
    el.style.boxShadow = '0 0 0 2px var(--today-bg)';
    el.setAttribute('aria-invalid', 'true');
    el.dataset.missing = '1';
  }
  function clearMissing(el) {
    const list = el ? [el] : Object.keys(FIELD_ID).map(function (k) { return document.getElementById(FIELD_ID[k]); });
    list.forEach(function (x) {
      if (!x || !x.dataset.missing) return;
      x.style.borderColor = ''; x.style.boxShadow = ''; x.removeAttribute('aria-invalid'); delete x.dataset.missing;
    });
  }

  function applyBarcode(r) {
    if (!r) return;
    // 이전 상품 값을 재사용하지 않도록 폼을 먼저 비운다 (FUN-010)
    resetForm();
    const $ = function (id) { return document.getElementById(id); };
    $('reg-barcode-value').value = r.barcode || '';
    $('reg-category').value = r.category || '';
    $('reg-name').value = r.name || '';
    $('reg-date').value = r.expiryDate || '';          // 없으면 빈칸 (권장 보관기간으로 자동 대체 안 함, FUN-015)
    $('reg-qty').value = r.quantity !== '' && r.quantity != null ? r.quantity : '';
    setUnit(r.unit || '개');
    if (r.storage) $('reg-storage').value = r.storage;

    const missing = (r.missing || []).filter(function (k) { return k !== 'storage' || !r.found; });
    missing.forEach(markMissing);

    const info = $('reg-barcode-info');
    let msg;
    if (r.reason === 'db-error') msg = '상품 정보를 불러오지 못했어요. 모든 칸을 직접 입력해 주세요.';
    else if (!r.found) msg = '등록되지 않은 바코드예요. 모든 칸을 직접 입력해 주세요.';
    else if (missing.length) msg = '빨간 칸(' + missing.map(function (k) { return FIELD_LABEL[k]; }).join(', ') + ')을 직접 입력해 주세요.';
    else msg = '상품 정보를 채웠어요. 확인 후 저장해 주세요.';
    const detail = r.found ? [r.brand, r.category, r.volume].filter(Boolean).join(' · ') : '';
    info.innerHTML = '<b>' + FM.util.escape(r.barcode) + '</b>' + (detail ? ' · ' + FM.util.escape(detail) : '') +
      '<br>' + FM.util.escape(msg);
    info.hidden = false;
    if (missing.length) $(FIELD_ID[missing[0]]).focus();
  }

  function init() {
    const area = document.getElementById('register-area');
    area.innerHTML = formHtml();

    // 자동완성 후보 (간단 버전: 브라우저 datalist) — FUN-014 TODO: 최대 5개 제안 화면으로 개선
    document.getElementById('reg-foods').innerHTML = (window.FM_FOODS || [])
      .map(function (f) { return '<option value="' + FM.util.escape(f.name) + '">'; }).join('');

    // 품목을 고르면 보관 위치·소비기한 기본값 채우기 (FUN-015)
    document.getElementById('reg-name').addEventListener('change', function (e) {
      const f = FM.util.findFood(e.target.value);
      if (!f) return;
      document.getElementById('reg-storage').value = f.storage;
      document.getElementById('reg-date').value = FM.util.addDays(f.days);
    });

    // 빈칸을 채우면 강조 표시 해제
    document.getElementById('reg-form').addEventListener('input', function (e) { if (e.target.value) clearMissing(e.target); });

    // 바코드 (js/barcode.js)
    document.getElementById('reg-barcode').addEventListener('click', function () {
      if (FM.barcode && FM.barcode.start) {
        FM.barcode.start(applyBarcode);
      } else FM.util.toast('바코드 기능은 준비 중이에요.');
    });

    // 소비기한 직접 입력 (12/10): 날짜 선택 창을 바로 엶. 촬영 인식(OCR)은 R2 이월(CR-04)이라 js/ocr.js는 연결하지 않음
    document.getElementById('reg-ocr').addEventListener('click', function () {
      const d = document.getElementById('reg-date');
      d.focus();
      try { if (d.showPicker) d.showPicker(); } catch (e) { /* 지원하지 않는 브라우저는 칸에 커서만 둠 */ }
    });

    // 단위를 바꾸면 "수량/양" 표시 변경. 개 → g로 바꿀 때 기본값 1은 지워서 실수로 1g이 저장되지 않게 함
    document.getElementById('reg-unit').addEventListener('change', function () {
      const qty = document.getElementById('reg-qty');
      if (MEASURE[this.value] && qty.value === '1') qty.value = '';
      if (!MEASURE[this.value] && qty.value === '') qty.value = '1';
      syncQtyLabel();
    });

    // 저장
    document.getElementById('reg-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const r = FM.store.addItem({
        name: document.getElementById('reg-name').value,
        quantity: document.getElementById('reg-qty').value,
        unit: document.getElementById('reg-unit').value || '개',
        storage: document.getElementById('reg-storage').value,
        expiryDate: document.getElementById('reg-date').value,
        barcode: document.getElementById('reg-barcode-value').value,
        category: document.getElementById('reg-category').value
      });
      const err = document.getElementById('reg-error');
      if (!r.ok) { err.textContent = r.error; err.hidden = false; return; }
      FM.util.toast(r.item.name + ' 등록했어요.');
      resetForm();
      FM.showTab('list');
    });

    resetForm();
  }

  FM.register('register', { init: init });
})(window.FM);
