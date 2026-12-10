/* =========================================================================
 * 레시피 추천 — 담당: 이정남  (EPIC-05, USE-09, SCN-05)
 * 요구사항: FUN-037 보유 재료 1개 이상 쓰는 레시피 / FUN-038 임박 재료 많이 쓰는 순
 *          FUN-039 있는 재료·부족한 재료 표시 / FUN-040 결과 없음 안내
 *          12/6 추가: 재료 다른 이름(alias) 맞추기, 보기 필터(전체 / 바로 만들 수 있어요 / 임박 재료)
 *          12/10 추가: 상세 화면에 "유튜브에서 요리 영상 보기" (요리 이름으로 유튜브 검색)
 *          12/10 추가: 완성 사진 — 레시피에 image: 'images/recipes/파일명.jpg'가 있으면 카드·상세에 표시, 없으면 이모지만
 * 화면 자리: #recipe-area
 * 데이터: data/recipes.js 의 FM_RECIPES (재료 양·양념·요리 순서·팁 포함)
 * ========================================================================= */
(function (FM) {
  'use strict';

  /** 재료 항목에서 이름·양 꺼내기 (예전 형식 '두부' 문자열도 지원) */
  function ing(x) { return typeof x === 'string' ? { name: x, amount: '' } : x; }

  /** 보유 식재료 이름이 재료 이름 n과 같은 재료인지
   *  - 같은 이름이면 같음
   *  - 두 글자 이상이면 포함 관계로 봄: 재료 '우유' ↔ 보유 '서울우유 1L', 재료 '고등어' ↔ '손질 고등어'
   *  - 한 글자 재료('무', '햄')는 띄어쓰기 단위로만 비교: '슬라이스 햄'은 맞지만 '무염 버터'는 '무'가 아님 */
  function sameFood(itemName, n) {
    if (itemName === n) return true;
    if (n.length >= 2) return itemName.indexOf(n) >= 0;
    return itemName.split(/\s+/).indexOf(n) >= 0;
  }

  /** 레시피 재료와 보유 식재료 맞추기. 재료의 다른 이름(alias)도 함께 봄
   *  예) 재료 '국거리 소고기'(alias '양지') ↔ 바코드로 등록한 '소 양지 국거리' */
  function findOwned(it, items) {
    const names = [it.name].concat(it.alias || []);
    return items.find(function (i) {
      return names.some(function (n) { return sameFood(i.name, n); });
    }) || null;
  }

  /** 추천 목록 계산 (FUN-037·038)
   *  반환: [{ recipe, rows:[{name, amount, state:'urgent'|'have'|'missing'}], haveCount, missingCount, urgentCount }] */
  function recommend() {
    // 기한이 지난 재료는 추천에 쓰지 않음 (먹을 수 있는지는 사용자가 판단)
    const items = FM.store.getItems().filter(function (i) { return FM.util.status(i.expiryDate).key !== 'over'; });
    const list = [];

    (window.FM_RECIPES || []).forEach(function (r) {
      const rows = (r.ingredients || []).map(function (x) {
        const it = ing(x);
        const owned = findOwned(it, items);
        let state = 'missing';
        if (owned) {
          const k = FM.util.status(owned.expiryDate).key;
          state = (k === 'soon' || k === 'today') ? 'urgent' : 'have';
        }
        return { name: it.name, amount: it.amount || '', state: state };
      });
      const haveCount = rows.filter(function (x) { return x.state !== 'missing'; }).length;
      if (!haveCount) return;   // 보유 재료가 하나도 없으면 제외
      list.push({
        recipe: r,
        rows: rows,
        haveCount: haveCount,
        missingCount: rows.length - haveCount,
        urgentCount: rows.filter(function (x) { return x.state === 'urgent'; }).length
      });
    });

    // 정렬: ① 임박 재료 많이 쓰는 순 → ② 있는 재료 많은 순 → ③ 부족한 재료 적은 순
    list.sort(function (a, b) {
      return (b.urgentCount - a.urgentCount) || (b.haveCount - a.haveCount) || (a.missingCount - b.missingCount);
    });
    return list;
  }

  /* 보기 필터: 'all' 전체 | 'ready' 부족한 재료 없이 바로 만들 수 있는 요리 | 'urgent' 임박 재료를 쓰는 요리 */
  let view = 'all';
  const VIEWS = { all: '전체', ready: '바로 가능', urgent: '임박 재료' };
  function inView(x, v) {
    if (v === 'ready') return x.missingCount === 0;
    if (v === 'urgent') return x.urgentCount > 0;
    return true;
  }

  const esc = function (s) { return FM.util.escape(s); };
  const STATE_LABEL = { urgent: '임박', have: '있음', missing: '부족' };

  function chip(text, cls) { return '<span class="rc-chip ' + cls + '">' + esc(text) + '</span>'; }

  function meta(r) {
    const parts = [];
    if (r.time) parts.push('⏱ ' + esc(r.time));
    if (r.servings) parts.push('🍽 ' + esc(r.servings));
    if (r.level) parts.push('👩‍🍳 ' + esc(r.level));
    return parts.length ? '<div class="rc-meta">' + parts.join('<span aria-hidden="true">·</span>') + '</div>' : '';
  }

  function render() {
    const area = document.getElementById('recipe-area');
    const all = recommend();
    const list = all.filter(function (x) { return inView(x, view); });

    let html = '<h2>오늘 뭐 먹지?</h2>' +
      '<p class="muted" style="margin:0 0 4px;font-size:.85rem">냉장고에 있는 재료로 만들 수 있는 요리예요. 임박 재료를 많이 쓰는 요리가 위에 있어요.</p>';

    if (all.length) {
      html += '<nav class="chips rc-views" aria-label="레시피 보기">' + Object.keys(VIEWS).map(function (k) {
        const n = all.filter(function (x) { return inView(x, k); }).length;
        return '<button type="button" data-view="' + k + '" aria-pressed="' + (k === view) + '">' + VIEWS[k] + ' ' + n + '</button>';
      }).join('') + '</nav>';
    }

    if (all.length && !list.length) {
      html += '<div class="placeholder"><b>' + (view === 'ready' ? '부족한 재료 없이 만들 수 있는 요리가 아직 없어요' : '임박 재료를 쓰는 요리가 없어요') +
        '</b>"전체"를 누르면 재료를 조금 사서 만들 수 있는 요리를 볼 수 있어요.</div>';
      area.innerHTML = html;
      return;
    }
    if (!list.length) {
      // FUN-040
      html += '<div class="placeholder"><b>지금 재료로 추천할 레시피가 없어요</b>재료를 더 등록하면 추천이 나타나요.</div>';
      area.innerHTML = html;
      return;
    }

    list.forEach(function (x, idx) {
      const r = x.recipe;
      const have = x.rows.filter(function (w) { return w.state !== 'missing'; });
      const missing = x.rows.filter(function (w) { return w.state === 'missing'; });
      html += '<article class="card rc-card">' + photo(r, 'rc-photo') +
        '<div class="rc-head"><h3><span aria-hidden="true">' + (r.emoji || '🍽') + '</span> ' + esc(r.name) + '</h3>' +
        (x.urgentCount ? '<span class="badge st-soon">임박 재료 ' + x.urgentCount + '개</span>' : '') + '</div>' +
        meta(r) +
        '<div class="rc-row"><small>있는 재료</small><div>' +
        have.map(function (w) { return chip(w.name, w.state); }).join('') + '</div></div>' +
        (missing.length ? '<div class="rc-row"><small>부족한 재료</small><div>' +
          missing.map(function (w) { return chip(w.name, 'missing'); }).join('') + '</div></div>' : '') +
        '<button class="btn block" data-idx="' + idx + '">재료 양·만드는 법 보기</button>' +
        '</article>';
    });
    area.innerHTML = html;
    area._list = list;   // 상세 보기 버튼에서 사용
  }

  /** 레시피 상세 창: 재료 양, 양념, 요리 순서, 팁 */
  /** 유튜브 검색 주소 (12/10)
   *  레시피마다 특정 영상 주소를 넣으면 영상이 지워지거나 바뀌어도 알 수 없어서,
   *  "요리 이름 + 레시피"로 검색한 결과를 연다. 인터넷이 필요하다. */
  function youtubeUrl(r) {
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(r.name + ' 레시피');
  }

  /** 완성 사진 (12/10). 사진 파일이 없거나 못 불러오면 사진 칸을 숨기고 이모지만 보인다 */
  function photo(r, cls) {
    if (!r.image) return '';
    return '<img class="' + cls + '" src="' + esc(r.image) + '" alt="' + esc(r.name) + ' 완성 사진" loading="lazy" ' +
      'onerror="this.style.display=\'none\'">';
  }

  function openDetail(x) {
    const r = x.recipe;
    const steps = Array.isArray(r.steps) ? r.steps : [r.steps];

    let html = '<div class="rc-detail">' +
      photo(r, 'rc-photo big') +
      '<h3><span aria-hidden="true">' + (r.emoji || '🍽') + '</span> ' + esc(r.name) + '</h3>' + meta(r);

    // 재료 (냉장고 재료)
    html += '<h4>재료</h4><ul class="rc-ing">' +
      x.rows.map(function (w) {
        return '<li><span class="rc-ing-name">' + esc(w.name) + '</span>' +
          '<span class="rc-ing-amt">' + esc(w.amount) + '</span>' +
          '<span class="rc-chip ' + w.state + '">' + STATE_LABEL[w.state] + '</span></li>';
      }).join('') + '</ul>';

    // 양념
    if (r.seasonings && r.seasonings.length) {
      html += '<h4>양념·기본 재료</h4><ul class="rc-ing">' +
        r.seasonings.map(function (s) {
          s = ing(s);
          return '<li><span class="rc-ing-name">' + esc(s.name) + '</span><span class="rc-ing-amt">' + esc(s.amount) + '</span></li>';
        }).join('') + '</ul>';
    }

    // 요리 순서
    html += '<h4>만드는 법</h4><ol class="rc-steps">' +
      steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';

    if (r.tip) html += '<div class="rc-tip"><b>💡 팁</b> ' + esc(r.tip) + '</div>';
    html += '<a class="btn block rc-video" href="' + youtubeUrl(r) + '" target="_blank" rel="noopener noreferrer">' +
      '▶ 유튜브에서 "' + esc(r.name) + '" 영상 보기</a>' +
      '<p class="muted rc-src" style="margin-top:4px">영상은 유튜브 검색 결과로 열려요 (인터넷 필요)</p>';
    html += '<p class="muted rc-src">계량: 1큰술 = 밥숟가락 1개 · 1작은술 = 찻숟가락 1개<br>출처: ' + esc(r.source || '-') + '</p>' +
      '<button class="btn block" data-act="close">닫기</button></div>';

    const sheet = FM.util.openSheet(html);
    sheet.querySelector('[data-act=close]').addEventListener('click', FM.util.closeSheet);
  }

  function init() {
    document.getElementById('recipe-area').addEventListener('click', function (e) {
      const v = e.target.closest('button[data-view]');
      if (v) { view = v.dataset.view; render(); return; }
      const b = e.target.closest('button[data-idx]');
      if (!b) return;
      const list = document.getElementById('recipe-area')._list || [];
      const x = list[Number(b.dataset.idx)];
      if (x) openDetail(x);
    });
  }

  FM.register('recipe', { init: init, render: render });
})(window.FM);
