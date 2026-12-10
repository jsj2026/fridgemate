/* =========================================================================
 * 구글 캘린더 연동 — 임박 알림을 구글 캘린더 일정·알림으로 보내기
 * 화면 자리: #gcal-area (설정 탭, 알림 설정 바로 아래)
 *
 * 동작
 *   1) [구글 계정 연결] → Google Identity Services(GIS) 로그인 창에서 캘린더 권한 허용
 *   2) 보관 중인 식재료마다 "소비기한 날"에 종일 일정을 만든다
 *      - 일정 알림(팝업): 임박 기준일(soonDays) 전 오전 9시 + 하루 전 오전 9시
 *      - 일정에는 extendedProperties.private 에 itemId 를 넣어 FridgeMate 일정만 골라 관리
 *   3) 식재료를 추가·수정하면 일정도 바뀌고, 소비·폐기·삭제하면 일정이 지워진다
 *      (연결돼 있는 동안 자동, 앱을 다시 열면 [지금 동기화] 한 번 누르기)
 *   4) 구글 설정이 없어도 쓸 수 있게: 품목별 "캘린더에 추가" 링크, .ics 파일 내려받기
 *
 * 서버 없이 브라우저에서만 동작 (R1 원칙 유지). 액세스 토큰은 메모리에만 두고 저장하지 않는다.
 * 사용하는 설정 칸: gcalClientId(OAuth 클라이언트 ID), gcalLinked(연결 여부), gcalLastSync(마지막 동기화 시각)
 * 구글 클라우드 설정 방법: docs/design/google-calendar-integration.md
 * ========================================================================= */
(function (FM) {
  'use strict';

  /* 팀 공용 OAuth 클라이언트 ID. 구글 클라우드 콘솔에서 만든 값을 여기에 넣으면
     사용자가 따로 입력하지 않아도 된다. 비워 두면 설정 화면에서 직접 입력. */
  const DEFAULT_CLIENT_ID = '';

  const SCOPE = 'https://www.googleapis.com/auth/calendar.events';
  const GIS_SRC = 'https://accounts.google.com/gsi/client';
  const API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
  const TAG_KEY = 'fridgemate';           // extendedProperties.private 표시
  const REMIND_HOUR = 9;                  // 알림 시각 (오전 9시)

  let token = null;          // { value, expiresAt }
  let tokenClient = null;
  let tokenClientId = '';
  let busy = false;
  let pending = false;       // 연결 끊긴 상태에서 바뀐 내용이 있음
  let message = '';
  let syncTimer = null;
  let lastSoonDays = null;

  const esc = function (s) { return FM.util.escape(s); };

  function settings() { return FM.store.getSettings() || {}; }
  function clientId() { return (settings().gcalClientId || DEFAULT_CLIENT_ID || '').trim(); }
  function tokenValid() { return !!(token && Date.now() < token.expiresAt - 60000); }

  /* ---------- 일정 내용 만들기 (순수 함수, 시험하기 쉽게 공개) ---------- */
  function nextDay(ymd) {
    const d = new Date(ymd + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // 종일 일정 알림은 "일정 당일 0시 기준 몇 분 전"으로 계산된다.
  // n일 전 오전 9시 = n*1440 - 9*60 분 전
  function reminders(soonDays) {
    const days = Math.min(7, Math.max(1, parseInt(soonDays, 10) || 3));
    const set = {};
    set[days * 1440 - REMIND_HOUR * 60] = true;    // 임박 시작일 오전 9시
    set[1 * 1440 - REMIND_HOUR * 60] = true;       // 하루 전 오전 9시
    return Object.keys(set).map(Number).sort(function (a, b) { return b - a; })
      .map(function (m) { return { method: 'popup', minutes: m }; });
  }

  function eventFor(item, soonDays) {
    const qty = item.quantity ? ' · ' + item.quantity + (item.unit || '') : '';
    return {
      summary: '🧊 ' + item.name + ' 소비기한',
      description: 'FridgeMate에서 등록한 식재료예요.\n' +
        '보관: ' + (item.storage || '') + qty + '\n' +
        '소비기한: ' + item.expiryDate + '\n' +
        '먹었거나 버렸으면 FridgeMate에서 처리하면 이 일정이 지워져요.',
      start: { date: item.expiryDate },
      end: { date: nextDay(item.expiryDate) },
      transparency: 'transparent',
      reminders: { useDefault: false, overrides: reminders(soonDays) },
      extendedProperties: { private: { app: TAG_KEY, itemId: item.itemId } }
    };
  }

  // 같은 일정인지 (바뀐 게 없으면 수정 요청을 보내지 않음)
  function sameEvent(ev, want) {
    const r1 = JSON.stringify(((ev.reminders || {}).overrides || []).map(function (o) { return o.minutes; }).sort());
    const r2 = JSON.stringify(want.reminders.overrides.map(function (o) { return o.minutes; }).sort());
    return ev.summary === want.summary && (ev.start || {}).date === want.start.date &&
      (ev.description || '') === want.description && r1 === r2;
  }

  // 동기화 대상: 오늘 이후 소비기한인 식재료 (지난 것은 새로 만들지 않음, 이미 있으면 둠)
  function targets(items, today) {
    return items.filter(function (i) { return FM.util.isDate(i.expiryDate) && i.expiryDate >= today; });
  }

  /* 할 일 계산: 구글에 있는 일정(existing)과 앱 식재료(items)를 비교 */
  function plan(existing, items, soonDays, today) {
    const want = {};
    targets(items, today).forEach(function (i) { want[i.itemId] = i; });
    const keepIds = {};
    items.forEach(function (i) { keepIds[i.itemId] = true; });
    const ops = { create: [], update: [], remove: [] };
    const seen = {};
    existing.forEach(function (ev) {
      const id = ((ev.extendedProperties || {}).private || {}).itemId;
      if (!id || seen[id] || !keepIds[id]) { ops.remove.push(ev); return; }   // 처리된 식재료·중복
      seen[id] = true;
      if (!want[id]) return;                                                 // 기한 지난 것은 그대로 둠
      const body = eventFor(want[id], soonDays);
      if (!sameEvent(ev, body)) ops.update.push({ id: ev.id, body: body });
    });
    Object.keys(want).forEach(function (id) {
      if (!seen[id]) ops.create.push(eventFor(want[id], soonDays));
    });
    return ops;
  }

  /* ---------- 구글 로그인 (GIS 토큰 모델) ---------- */
  let gisLoading = null;
  function loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (gisLoading) return gisLoading;
    gisLoading = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = GIS_SRC; s.async = true; s.defer = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { gisLoading = null; reject(new Error('구글 로그인 스크립트를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')); };
      document.head.appendChild(s);
    });
    return gisLoading;
  }

  // 사용자 클릭 안에서 불러야 팝업이 막히지 않는다
  function signIn(prompt) {
    const id = clientId();
    if (!id) return Promise.reject(new Error('OAuth 클라이언트 ID를 먼저 입력해 주세요.'));
    return loadGis().then(function () {
      return new Promise(function (resolve, reject) {
        if (!tokenClient || tokenClientId !== id) {
          tokenClientId = id;
          tokenClient = google.accounts.oauth2.initTokenClient({ client_id: id, scope: SCOPE, callback: function () {} });
        }
        tokenClient.callback = function (resp) {
          if (resp.error) { reject(new Error('구글 로그인 실패: ' + resp.error)); return; }
          if (google.accounts.oauth2.hasGrantedAllScopes &&
              !google.accounts.oauth2.hasGrantedAllScopes(resp, SCOPE)) {
            reject(new Error('캘린더 권한을 허용해야 일정을 만들 수 있어요.'));
            return;
          }
          token = { value: resp.access_token, expiresAt: Date.now() + (Number(resp.expires_in) || 3600) * 1000 };
          resolve();
        };
        tokenClient.error_callback = function (err) {
          reject(new Error(err && err.type === 'popup_closed' ? '로그인 창이 닫혔어요.' : '로그인 창을 열지 못했어요. 팝업 차단을 확인해 주세요.'));
        };
        tokenClient.requestAccessToken({ prompt: prompt == null ? '' : prompt });
      });
    });
  }

  /* ---------- 캘린더 API ---------- */
  function api(method, url, body) {
    return fetch(url, {
      method: method,
      headers: Object.assign({ Authorization: 'Bearer ' + token.value }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      if (res.status === 401) { token = null; throw new Error('구글 로그인이 만료됐어요. [지금 동기화]를 눌러 다시 연결해 주세요.'); }
      if (method === 'DELETE' && (res.status === 404 || res.status === 410)) return null;  // 이미 지워짐
      if (!res.ok) return res.text().then(function (t) { throw new Error('캘린더 요청 실패 (' + res.status + ') ' + t.slice(0, 120)); });
      return res.status === 204 ? null : res.json();
    });
  }

  function listOurEvents() {
    const all = [];
    function page(pageToken) {
      const q = '?maxResults=2500&showDeleted=false&privateExtendedProperty=' + encodeURIComponent('app=' + TAG_KEY) +
        (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
      return api('GET', API + q).then(function (r) {
        (r.items || []).forEach(function (e) { if (e.status !== 'cancelled') all.push(e); });
        return r.nextPageToken ? page(r.nextPageToken) : all;
      });
    }
    return page(null);
  }

  // 요청을 하나씩 순서대로 (요청 한도 초과 방지)
  function runSeq(tasks) {
    return tasks.reduce(function (p, t) { return p.then(t); }, Promise.resolve());
  }

  function sync() {
    if (busy) { pending = true; return Promise.resolve(); }
    if (!tokenValid()) { pending = true; render(); return Promise.resolve(); }
    busy = true; pending = false; message = '동기화 중…'; render();
    const st = settings();
    return listOurEvents().then(function (existing) {
      const ops = plan(existing, FM.store.getItems(), st.soonDays, FM.util.today());
      const tasks = [];
      ops.create.forEach(function (b) { tasks.push(function () { return api('POST', API, b); }); });
      ops.update.forEach(function (u) { tasks.push(function () { return api('PATCH', API + '/' + encodeURIComponent(u.id), u.body); }); });
      ops.remove.forEach(function (e) { tasks.push(function () { return api('DELETE', API + '/' + encodeURIComponent(e.id)); }); });
      return runSeq(tasks).then(function () { return ops; });
    }).then(function (ops) {
      busy = false;
      const n = ops.create.length + ops.update.length + ops.remove.length;
      message = n ? '추가 ' + ops.create.length + ' · 수정 ' + ops.update.length + ' · 삭제 ' + ops.remove.length + '건 반영했어요.'
                  : '캘린더가 이미 최신이에요.';
      lastSoonDays = st.soonDays;
      FM.store.saveSettings({ gcalLastSync: new Date().toISOString() });   // 화면 다시 그려짐
      if (pending) scheduleSync();
    }).catch(function (e) {
      busy = false; pending = true;
      message = e.message || String(e);
      render();
    });
  }

  function scheduleSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sync, 800);   // 연속 변경은 한 번에 모아서
  }

  /* ---------- 연결·해제 (버튼) ---------- */
  function connect() {
    message = '';
    signIn('consent').then(function () {
      FM.store.saveSettings({ gcalLinked: true });
      return sync();
    }).catch(function (e) { message = e.message; render(); });
  }

  function syncNow() {
    message = '';
    (tokenValid() ? Promise.resolve() : signIn('')).then(sync)
      .catch(function (e) { message = e.message; render(); });
  }

  function removeAllEvents() {
    return listOurEvents().then(function (evs) {
      return runSeq(evs.map(function (e) { return function () { return api('DELETE', API + '/' + encodeURIComponent(e.id)); }; }))
        .then(function () { return evs.length; });
    });
  }

  function disconnect(alsoDelete) {
    message = '';
    const done = function (n) {
      if (token && window.google && google.accounts && google.accounts.oauth2) google.accounts.oauth2.revoke(token.value, function () {});
      token = null; pending = false;
      message = alsoDelete ? '연결을 해제하고 일정 ' + n + '개를 지웠어요.' : '연결을 해제했어요. 이미 만든 일정은 캘린더에 남아 있어요.';
      FM.store.saveSettings({ gcalLinked: false });
    };
    if (!alsoDelete) { done(0); return; }
    (tokenValid() ? Promise.resolve() : signIn('')).then(removeAllEvents).then(done)
      .catch(function (e) { message = e.message; render(); });
  }

  /* ---------- 로그인 없이: 링크·.ics ---------- */
  function templateLink(item, soonDays) {
    const e = eventFor(item, soonDays);
    const p = new URLSearchParams({
      action: 'TEMPLATE',
      text: e.summary,
      dates: e.start.date.replace(/-/g, '') + '/' + e.end.date.replace(/-/g, ''),
      details: e.description
    });
    return 'https://calendar.google.com/calendar/render?' + p.toString();
  }

  function icsText(items, soonDays) {
    const pad = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); };
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FridgeMate//KO', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:FridgeMate 소비기한'];
    items.forEach(function (i) {
      const e = eventFor(i, soonDays);
      lines.push('BEGIN:VEVENT', 'UID:' + i.itemId + '@fridgemate', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + e.start.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + e.end.date.replace(/-/g, ''),
        'SUMMARY:' + pad(e.summary), 'DESCRIPTION:' + pad(e.description), 'TRANSP:TRANSPARENT');
      e.reminders.overrides.forEach(function (r) {
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + pad(e.summary), 'TRIGGER:-PT' + r.minutes + 'M', 'END:VALARM');
      });
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function downloadIcs() {
    const items = targets(FM.store.getItems(), FM.util.today());
    if (!items.length) { FM.util.toast('내보낼 식재료가 없어요.'); return; }
    const blob = new Blob([icsText(items, settings().soonDays)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'fridgemate-' + FM.util.today() + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    FM.util.toast(items.length + '개 일정을 파일로 내려받았어요.');
  }

  /* ---------- 화면 ---------- */
  function fmtTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function render() {
    const area = document.getElementById('gcal-area');
    if (!area) return;
    const st = settings();
    const id = clientId();
    const linked = !!st.gcalLinked;
    const live = tokenValid();
    const days = st.soonDays || 3;

    let status;
    if (!linked) status = '연결 안 됨';
    else if (busy) status = '동기화 중…';
    else if (live) status = '연결됨 · 바뀌면 자동으로 캘린더에 반영돼요';
    else status = '연결됨 · 앱을 다시 열었으면 [지금 동기화]를 눌러 주세요';

    const urgent = FM.store.getItems().filter(function (i) {
      const k = FM.util.status(i.expiryDate).key;
      return k === 'soon' || k === 'today';
    }).sort(function (a, b) { return String(a.expiryDate).localeCompare(String(b.expiryDate)); });

    let html =
      '<h2>구글 캘린더 알림</h2>' +
      '<div class="setting-row gcal-box">' +
        '<p class="setting-help">식재료마다 소비기한 날에 일정을 만들고, <b>' + days + '일 전</b>과 <b>하루 전</b> 오전 9시에 구글 캘린더 알림이 와요.</p>' +
        '<p class="gcal-status' + (linked ? ' on' : '') + '">' + esc(status) +
          (st.gcalLastSync && linked ? '<small> · 마지막 동기화 ' + esc(fmtTime(st.gcalLastSync)) + '</small>' : '') + '</p>' +
        (pending && linked && !busy ? '<p class="setting-warn">캘린더에 아직 반영 안 된 변경이 있어요.</p>' : '') +
        (message ? '<p class="setting-help gcal-msg">' + esc(message) + '</p>' : '') +
        '<div class="gcal-btns">' +
          (linked
            ? '<button type="button" class="btn primary" id="gcal-sync"' + (busy ? ' disabled' : '') + '>지금 동기화</button>' +
              '<button type="button" class="btn" id="gcal-off">연결 해제</button>' +
              '<button type="button" class="btn" id="gcal-off-del">해제 + 일정 삭제</button>'
            : '<button type="button" class="btn primary" id="gcal-on"' + (id ? '' : ' disabled') + '>구글 계정 연결</button>') +
        '</div>' +
        (DEFAULT_CLIENT_ID ? '' :
          '<details class="gcal-adv"' + (id ? '' : ' open') + '><summary>OAuth 클라이언트 ID ' + (id ? '(입력됨)' : '(먼저 입력)') + '</summary>' +
            '<input class="input" id="gcal-client" placeholder="xxxx.apps.googleusercontent.com" value="' + esc(st.gcalClientId || '') + '">' +
            '<p class="setting-help">구글 클라우드 콘솔에서 만든 "웹 애플리케이션" 클라이언트 ID예요. 만드는 방법은 docs/design/google-calendar-integration.md 를 보세요.</p>' +
          '</details>') +
      '</div>';

    // 로그인 없이 쓰는 방법
    html += '<div class="setting-row gcal-box">' +
      '<p class="setting-help"><b>로그인 없이 추가하기</b> · 임박 품목을 하나씩 캘린더에 넣거나, 전체를 .ics 파일로 받아 구글 캘린더 "가져오기"로 넣을 수 있어요.</p>';
    if (urgent.length) {
      html += '<ul class="gcal-list">' + urgent.map(function (i) {
        return '<li><span>' + esc(i.name) + ' <small>' + esc(FM.util.status(i.expiryDate).label) + '</small></span>' +
          '<a class="link" target="_blank" rel="noopener" href="' + esc(templateLink(i, days)) + '">캘린더에 추가</a></li>';
      }).join('') + '</ul>';
    } else {
      html += '<p class="setting-help">지금 임박한 식재료는 없어요.</p>';
    }
    html += '<button type="button" class="btn" id="gcal-ics">전체 일정 .ics 내려받기</button></div>';

    area.innerHTML = html;
    const on = function (sel, fn) { const el = document.getElementById(sel); if (el) el.addEventListener('click', fn); };
    on('gcal-on', connect);
    on('gcal-sync', syncNow);
    on('gcal-off', function () { disconnect(false); });
    on('gcal-off-del', function () { disconnect(true); });
    on('gcal-ics', downloadIcs);
    const input = document.getElementById('gcal-client');
    if (input) input.addEventListener('change', function () {
      message = '';
      FM.store.saveSettings({ gcalClientId: input.value.trim() });
    });
  }

  function init() {
    lastSoonDays = settings().soonDays;
    // 식재료가 바뀌면 캘린더에도 반영
    FM.on('items:changed', function () { if (settings().gcalLinked) scheduleSync(); });
    // 임박 기준일이 바뀌면 알림 시각이 달라지므로 다시 반영
    FM.on('settings:changed', function (s) {
      if (s && s.gcalLinked && s.soonDays !== lastSoonDays) { lastSoonDays = s.soonDays; scheduleSync(); }
    });
    FM.on('day:changed', function () { if (settings().gcalLinked && tokenValid()) scheduleSync(); });
  }

  FM.register('gcal', { init: init, render: render });
  // 시험용 (순수 함수)
  FM.gcal = { eventFor: eventFor, reminders: reminders, plan: plan, icsText: icsText, templateLink: templateLink };
})(window.FM);
