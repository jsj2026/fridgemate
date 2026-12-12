/* =========================================================================
 * 식재료 등록 — 담당: 이석환  (EPIC-02, USE-02·USE-03)
 * 요구사항: FUN-007~012 바코드 등록 / FUN-013 직접 입력 / FUN-014 자동완성(최대 5개)
 *          FUN-015 품목·분류 기본값 / FUN-016 필수값 검사 / DAT-007 상품 정보 출처
 * v1.5.0 (12/12, 이지선 — 역할 조정으로 MOD-A 미구현 Should 구현)
 *   - FUN-011 바코드 상품명 기억: 사용자가 입력한 이름을 FM.store.saveProduct로 이 기기에 저장, 다음 스캔에 채움
 *   - FUN-012 같은 바코드 재료가 있으면 "수량 더하기 / 새로 추가" 선택
 *   - FUN-014 브라우저 datalist 대신 최대 5개 제안 목록 (앞부분 일치 우선)
 *   - FUN-015 분류 선택 칸 추가. 사전에 없는 품목은 분류의 대표 보관 위치·권장 기간으로 기본값
 *     (사용자가 직접 고친 날짜와 바코드로 채운 날짜는 덮어쓰지 않음 — FUN-055)
 *   - DAT-007 바코드 상품 정보의 출처를 재료에 저장(source)하고 화면에 표시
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
      '    <input class="input" id="reg-name" placeholder="예: 우유" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="reg-suggest">' +
      '    <div class="reg-suggest" id="reg-suggest" role="listbox" aria-label="품목 사전 제안" hidden></div></div>' +
      '  <div class="row">' +
      '    <div class="field"><label for="reg-qty" id="reg-qty-label">수량</label><input class="input" id="reg-qty" type="number" min="0.1" step="any" value="1" inputmode="decimal"></div>' +
      '    <div class="field"><label for="reg-unit">단위</label><select class="input" id="reg-unit">' + unitOpts + '</select></div>' +
      '  </div>' +
      '  <div class="row">' +
      '    <div class="field"><label for="reg-storage">보관 위치</label><select class="input" id="reg-storage">' + opts + '</select></div>' +
      '    <div class="field"><label for="reg-date">소비기한</label><input class="input" id="reg-date" type="date"></div>' +
      '  </div>' +
      '  <div class="field"><label for="reg-category">분류 (선택)</label><select class="input" id="reg-category">' + categoryOptions() + '</select></div>' +
      '  <p class="muted reg-hint" id="reg-default-hint" hidden></p>' +
      '  <input type="hidden" id="reg-barcode-value">' +
      '  <div class="card" id="reg-barcode-info" role="status" style="margin:0;padding:10px 12px;font-size:.88rem" hidden></div>' +
      '  <p class="muted" id="reg-error" role="alert" style="color:var(--today);margin:0" hidden></p>' +
      '  <button class="btn primary block" type="submit">저장</button>' +
      '</form>';
  }

  /* ---------- 품목 사전·분류 (FUN-014·015) ---------- */
  const MAX_SUGGEST = 5;
  function foods() { return window.FM_FOODS || []; }
  function categories() {
    const seen = [];
    foods().forEach(function (f) { if (f.category && seen.indexOf(f.category) < 0) seen.push(f.category); });
    return seen;
  }
  function categoryOptions() {
    return '<option value="">선택 안 함</option>' + categories().map(function (c) {
      return '<option value="' + FM.util.escape(c) + '">' + FM.util.escape(c) + '</option>';
    }).join('');
  }
  /** 입력한 글자로 품목 사전 검색: 앞부분 일치 → 중간 일치 순, 최대 5개 (FUN-014) */
  function suggest(q) {
    q = String(q || '').trim();
    if (!q) return [];
    const head = [], mid = [];
    foods().forEach(function (f) {
      const i = f.name.indexOf(q);
      if (i === 0) head.push(f); else if (i > 0) mid.push(f);
    });
    return head.concat(mid).slice(0, MAX_SUGGEST);
  }
  /** 분류 대표값: 그 분류 품목들에서 가장 많은 보관 위치, 권장 보관일수의 중앙값 (FUN-015) */
  function categoryDefault(cat) {
    const list = foods().filter(function (f) { return f.category === cat; });
    if (!list.length) return null;
    const count = {};
    list.forEach(function (f) { count[f.storage] = (count[f.storage] || 0) + 1; });
    const storage = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; })[0];
    const days = list.map(function (f) { return f.days; }).sort(function (a, b) { return a - b; });
    return { storage: storage, days: days[Math.floor((days.length - 1) / 2)], n: list.length };
  }
  /** 기본값 채우기. 날짜는 자동으로 채운 값일 때만 바꾼다(사용자가 고쳤거나 바코드로 채웠으면 그대로) */
  function applyDefaults(d, label) {
    const date = document.getElementById('reg-date');
    const storage = document.getElementById('reg-storage');
    if (date.dataset.auto === '1') date.value = FM.util.addDays(d.days);
    if (storage.dataset.auto === '1') storage.value = d.storage;
    const hint = document.getElementById('reg-default-hint');
    hint.textContent = label + ': ' + d.storage + ' · 권장 ' + d.days + '일 (참고값이에요. 제품에 적힌 날짜가 우선이에요)';
    hint.hidden = false;
  }
  function setCategory(c) {
    const sel = document.getElementById('reg-category');
    if (c && !Array.prototype.some.call(sel.options, function (o) { return o.value === c; })) {
      const o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o);
    }
    sel.value = c || '';
  }
  /** 품목명이 사전과 정확히 같으면 분류·보관 위치·소비기한 기본값 (FUN-015) */
  function useFood(name) {
    const f = FM.util.findFood(name);
    if (!f) return false;
    setCategory(f.category);
    applyDefaults(f, '사전 기본값 (' + f.name + ')');
    return true;
  }

  /* ---------- 같은 바코드 재료 (FUN-012) ---------- */
  function sameBarcode(code) {
    return FM.store.getItems().filter(function (i) { return code && i.barcode === code; })
      .sort(function (a, b) { return a.expiryDate < b.expiryDate ? -1 : 1; });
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

  let lastScan = null;     // 마지막 바코드 조회 결과 요약 (FUN-011·DAT-007)
  function resetForm() {
    document.getElementById('reg-form').reset();
    setUnit('개');
    const date = document.getElementById('reg-date');
    date.value = FM.util.addDays(7);
    date.dataset.auto = '1';
    document.getElementById('reg-storage').dataset.auto = '1';
    document.getElementById('reg-barcode-value').value = '';
    setCategory('');
    document.getElementById('reg-default-hint').hidden = true;
    hideSuggest();
    lastScan = null;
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
    // FUN-011: DB에 이름이 없으면 이 기기에 기억해 둔 이름(사용자 입력)으로 채움
    let learned = false;
    if (!r.name && r.barcode) {
      const p = FM.store.getProduct(r.barcode);
      if (p && p.name) {
        r = Object.assign({}, r, { name: p.name, category: r.category || p.category || '' });
        r.missing = (r.missing || []).filter(function (k) { return k !== 'name'; });
        learned = true;
      }
    }
    lastScan = { barcode: r.barcode || '', dbName: r.found ? (r.name && !learned ? r.name : '') : '', learned: learned,
                 source: learned ? '사용자 입력 (이 기기에 기억한 상품명)' : (r.found ? (r.source || '가상 상품 DB') : '') };
    $('reg-barcode-value').value = r.barcode || '';
    setCategory(r.category || '');
    $('reg-name').value = r.name || '';
    $('reg-date').dataset.auto = '';      // 바코드로 채운(또는 비워 둔) 소비기한은 기본값으로 덮어쓰지 않음 (FUN-055)
    $('reg-storage').dataset.auto = r.storage ? '' : '1';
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
    if (learned) msg = '지난번에 입력한 상품명(' + r.name + ')을 채웠어요. ' + msg;
    const detail = r.found ? [r.brand, r.category, r.volume].filter(Boolean).join(' · ') : '';
    const same = sameBarcode(r.barcode);
    info.innerHTML = '<b>' + FM.util.escape(r.barcode) + '</b>' + (detail ? ' · ' + FM.util.escape(detail) : '') +
      '<br>' + FM.util.escape(msg) +
      (lastScan.source ? '<br><span class="muted">출처: ' + FM.util.escape(lastScan.source) + '</span>' : '') +
      (same.length ? '<br><span class="muted">같은 바코드 재료가 이미 ' + same.length + '개 있어요. 저장할 때 수량을 더할지 물어볼게요.</span>' : '');
    info.hidden = false;
    if (missing.length) $(FIELD_ID[missing[0]]).focus();
  }

  function init() {
    const area = document.getElementById('register-area');
    area.innerHTML = formHtml();

    // 자동완성: 최대 5개 제안 (FUN-014)
    const nameEl = document.getElementById('reg-name');
    nameEl.addEventListener('input', function () { showSuggest(suggest(nameEl.value)); });
    nameEl.addEventListener('keydown', function (e) {
      const box = document.getElementById('reg-suggest');
      if (box.hidden) return;
      const opts = Array.prototype.slice.call(box.querySelectorAll('[role=option]'));
      let i = opts.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; });
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        i = e.key === 'ArrowDown' ? Math.min(opts.length - 1, i + 1) : Math.max(0, i - 1);
        opts.forEach(function (o, k) { o.setAttribute('aria-selected', String(k === i)); });
      } else if (e.key === 'Enter' && i >= 0) {
        e.preventDefault(); pick(opts[i].dataset.name);
      } else if (e.key === 'Escape') hideSuggest();
    });
    nameEl.addEventListener('blur', function () { setTimeout(hideSuggest, 150); });
    document.getElementById('reg-suggest').addEventListener('mousedown', function (e) {
      const o = e.target.closest('[data-name]');
      if (o) { e.preventDefault(); pick(o.dataset.name); }
    });
    // 직접 다 쓴 이름이 사전과 같으면 기본값 (FUN-015)
    nameEl.addEventListener('change', function () { useFood(nameEl.value); });
    // 분류를 고르면, 사전에 없는 품목일 때 분류 대표값으로 기본값 (FUN-015)
    document.getElementById('reg-category').addEventListener('change', function () {
      if (FM.util.findFood(nameEl.value) || !this.value) return;
      const d = categoryDefault(this.value);
      if (d) applyDefaults(d, '분류 기본값 (' + this.value + ', 사전 ' + d.n + '개 품목 기준)');
    });
    // 사용자가 날짜·보관 위치를 직접 고치면 이후 기본값으로 덮어쓰지 않음
    document.getElementById('reg-date').addEventListener('input', function () { this.dataset.auto = ''; });
    document.getElementById('reg-storage').addEventListener('change', function () { this.dataset.auto = ''; });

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
      const input = formInput();
      const err = document.getElementById('reg-error');
      const problem = FM.store.validate ? FM.store.validate(input) : null;
      if (problem) { err.textContent = problem; err.hidden = false; return; }
      const same = sameBarcode(input.barcode);
      if (same.length) askSameBarcode(input, same);     // FUN-012
      else save(input);
    });

    resetForm();
  }

  function formInput() {
    const name = document.getElementById('reg-name').value;
    const barcode = document.getElementById('reg-barcode-value').value;
    return {
      name: name,
      quantity: document.getElementById('reg-qty').value,
      unit: document.getElementById('reg-unit').value || '개',
      storage: document.getElementById('reg-storage').value,
      expiryDate: document.getElementById('reg-date').value,
      barcode: barcode,
      category: document.getElementById('reg-category').value,
      source: lastScan && lastScan.barcode === barcode ? lastScan.source : ''
    };
  }

  /** FUN-011: DB에 없던 이름(또는 사용자가 고친 이름)을 바코드와 함께 기억 */
  function rememberName(input) {
    if (!input.barcode || !lastScan || lastScan.barcode !== input.barcode) return;
    const name = String(input.name || '').trim();
    if (name && name !== lastScan.dbName) {
      FM.store.saveProduct(input.barcode, { name: name, category: input.category, source: '사용자 입력' });
    }
  }

  function done(msg) {
    FM.util.toast(msg);
    resetForm();
    FM.showTab('list');
  }

  function save(input) {
    const r = FM.store.addItem(input);
    const err = document.getElementById('reg-error');
    if (!r.ok) { err.textContent = r.error; err.hidden = false; return; }
    rememberName(input);
    done(r.item.name + ' 등록했어요.');
  }

  /** FUN-012: 같은 바코드의 미처리 재료가 있으면 "수량 더하기 / 새로 추가" 선택 */
  function askSameBarcode(input, same) {
    const esc = FM.util.escape;
    const q = Number(input.quantity) > 0 ? Number(input.quantity) : 1;
    const rows = same.map(function (it) {
      const canAdd = it.unit === input.unit;
      return '<div class="card" style="margin:0 0 8px;padding:10px 12px">' +
        '<b>' + esc(it.name) + '</b> <span class="muted">' + esc(it.storage) + ' · ' + esc(it.quantity) + esc(it.unit) +
        ' · ' + esc(it.expiryDate) + '까지</span>' +
        (canAdd
          ? '<button class="btn block" type="button" data-merge="' + esc(it.itemId) + '" style="margin-top:8px">수량 더하기 (' +
              esc(it.quantity) + ' → ' + esc(+(Number(it.quantity) + q).toFixed(2)) + esc(it.unit) + ')</button>'
          : '<p class="muted" style="margin:6px 0 0">단위가 달라서(' + esc(it.unit) + ' / ' + esc(input.unit) + ') 더할 수 없어요.</p>') +
        '</div>';
    }).join('');
    const sheet = FM.util.openSheet(
      '<h3>같은 바코드 재료가 이미 있어요</h3>' +
      '<p class="muted" style="margin:0 0 10px">바코드 ' + esc(input.barcode) + ' · 기존 재료에 수량을 더하거나 따로 추가할 수 있어요. ' +
      '수량을 더하면 기존 재료의 소비기한을 그대로 써요.</p>' + rows +
      '<button class="btn primary block" type="button" data-new>새로 추가 (' + esc(input.expiryDate) + '까지)</button>' +
      '<button class="btn block" type="button" data-cancel>취소</button>');
    sheet.addEventListener('click', function (e) {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-cancel')) { FM.util.closeSheet(); return; }
      if (t.hasAttribute('data-new')) { FM.util.closeSheet(); save(input); return; }
      const id = t.getAttribute('data-merge');
      if (id) {
        const it = FM.store.getItem(id);
        const r = FM.store.updateItem(id, { quantity: +(Number(it.quantity) + q).toFixed(2) });
        FM.util.closeSheet();
        if (!r.ok) { FM.util.toast(r.error); return; }
        rememberName(input);
        done(r.item.name + ' 수량을 ' + r.item.quantity + r.item.unit + '(으)로 늘렸어요.');
      }
    });
  }

  /* ---------- 제안 목록 그리기 (FUN-014) ---------- */
  function showSuggest(list) {
    const box = document.getElementById('reg-suggest');
    const name = document.getElementById('reg-name');
    if (!list.length) { hideSuggest(); return; }
    box.innerHTML = list.map(function (f, k) {
      return '<button type="button" role="option" aria-selected="false" data-name="' + FM.util.escape(f.name) + '">' +
        '<span>' + (f.emoji || '') + ' ' + FM.util.escape(f.name) + '</span>' +
        '<small class="muted">' + FM.util.escape(f.category) + ' · ' + FM.util.escape(f.storage) + ' · ' + f.days + '일</small></button>';
    }).join('');
    box.hidden = false;
    name.setAttribute('aria-expanded', 'true');
  }
  function hideSuggest() {
    const box = document.getElementById('reg-suggest');
    if (!box) return;
    box.hidden = true; box.innerHTML = '';
    document.getElementById('reg-name').setAttribute('aria-expanded', 'false');
  }
  function pick(name) {
    const el = document.getElementById('reg-name');
    el.value = name;
    clearMissing(el);
    hideSuggest();
    useFood(name);
  }

  FM.register('register', { init: init, _suggest: suggest, _categoryDefault: categoryDefault });
})(window.FM);
