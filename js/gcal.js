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
 * 사용하는 설정 칸: gcalClientId(OAuth 클라이언트 ID), gcalLinked(연결 여부), gcalLastSync(마지막 동기화 시각),
 *                  gcalDemo(시연 모드 여부), gcalDemoEvents(시연용 가상 캘린더 일정)
 *
 * 범위·개인정보 (CR-05, 12/12 이지선)
 *   - R1: 로그인 없는 "캘린더에 추가" 링크·.ics 내려받기(FUN-056), 시연 모드 가상 캘린더(FUN-057)
 *   - R2: 구글 계정 로그인(OAuth) 자동 동기화(FUN-058). 코드는 있지만 클라이언트 ID가 비어 있어 기본은 꺼져 있다.
 *   - 연결할 때 입력한 이메일은 화면 표시와 로그인 힌트에만 쓰고 **저장하지 않는다** (NFR-SEC-003 개인정보 수집 0개).
 *     예전 버전이 저장한 gcalEmail 은 앱을 열 때와 백업을 가져올 때 지운다.
 *
 * 시연 모드 (클라이언트 ID가 없을 때 기본)
 *   실제 구글 로그인 없이 가상으로 연결하고, 일정은 앱 안의 가상 캘린더에 만든다.
 *   알림 시각이 된(=임박) 일정은 화면 위에 휴대폰 알림처럼 "가상 캘린더 알림" 배너로 보여 준다.
 *   동기화 계산(plan)은 실제 모드와 같은 코드를 쓰고, API 호출만 가상 캘린더로 바꾼다.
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
  let account = '';          // 연결한 계정 이메일 — 메모리에만 (저장 안 함, NFR-SEC-003)

  const esc = function (s) { return FM.util.escape(s); };

  function settings() { return FM.store.getSettings() || {}; }
  function clientId() { return (settings().gcalClientId || DEFAULT_CLIENT_ID || '').trim(); }
  function isDemo() { return !!settings().gcalDemo; }
  function tokenValid() {
    if (isDemo()) return !!settings().gcalLinked;
    return !!(token && Date.now() < token.expiresAt - 60000);
  }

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
          const hint = account;
          tokenClient = google.accounts.oauth2.initTokenClient(Object.assign(
            { client_id: id, scope: SCOPE, callback: function () {} }, hint ? { login_hint: hint } : {}));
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
  /* 시연 모드: 구글 캘린더 대신 앱 안의 가상 캘린더 (설정 gcalDemoEvents 에 저장)
     동기화 한 번 동안은 demoBuf 에서 바꾸고, 끝나면 flushDemo()로 한 번에 저장 */
  let demoBuf = null;
  function fakeApi(method, url, body) {
    if (!demoBuf) demoBuf = (settings().gcalDemoEvents || []).slice();
    const evs = demoBuf;
    const id = decodeURIComponent((url.split('/events')[1] || '').replace(/^\//, '').split('?')[0]);
    let out = null;
    const copy = function (o) { return JSON.parse(JSON.stringify(o)); };
    if (method === 'GET') {
      out = { items: copy(evs) };
    } else if (method === 'POST') {
      out = Object.assign({ id: 'demo-' + FM.util.uuid().slice(0, 8), status: 'confirmed' }, copy(body));
      evs.push(out);
    } else if (method === 'PATCH') {
      const i = evs.findIndex(function (e) { return e.id === id; });
      if (i >= 0) { evs[i] = Object.assign({}, evs[i], copy(body)); out = evs[i]; }
    } else if (method === 'DELETE') {
      const i = evs.findIndex(function (e) { return e.id === id; });
      if (i >= 0) evs.splice(i, 1);
    }
    return new Promise(function (r) { setTimeout(function () { r(out ? copy(out) : null); }, 120); });   // 네트워크 느낌
  }
  function flushDemo() {
    if (!demoBuf) return;
    const e = demoBuf; demoBuf = null;
    return e;
  }

  function api(method, url, body) {
    if (isDemo()) return fakeApi(method, url, body);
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
      const patch = { gcalLastSync: new Date().toISOString() };
      if (isDemo()) patch.gcalDemoEvents = flushDemo() || settings().gcalDemoEvents || [];
      FM.store.saveSettings(patch);   // 화면 다시 그려짐
      // 시연 모드: 새로 만든 일정 중 알림 시각이 이미 된 것(임박)은 가상 알림으로 바로 보여 줌
      if (isDemo()) demoAlerts(ops.create, 1500);
      if (pending) scheduleSync();
    }).catch(function (e) {
      demoBuf = null;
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
  function connect() { openLogin(); }

  /* 로그인 입력창: 구글 계정(이메일) 입력 → 실제 모드는 구글 로그인 창, 시연 모드는 가상 연결 */
  function openLogin() {
    const st = settings();
    const id = clientId();
    const sheet = FM.util.openSheet(
      '<div class="gcal-login">' +
        '<div class="gcal-login-head"><span class="gcal-logo" aria-hidden="true">📅</span>' +
          '<div><h3>구글 캘린더 연결</h3><small>FridgeMate 임박 알림을 내 캘린더로 받아요</small></div></div>' +
        '<label class="field"><span>구글 계정 (이메일)</span>' +
          '<input class="input" id="gcal-email" type="email" autocomplete="email" placeholder="example@gmail.com" value="' + esc(account) + '"></label>' +
        '<p class="setting-help">이메일은 이번 연결에만 쓰고 기기에 저장하지 않아요.</p>' +
        '<label class="gcal-mode"><input type="checkbox" id="gcal-demo"' + (id ? '' : ' checked disabled') + '> ' +
          '<b>시연 모드</b> <small>실제 구글 로그인 없이 가상으로 연결하고, 앱 안의 가상 캘린더로 알림을 보여 줘요.</small></label>' +
        (id ? '' : '<p class="setting-help">OAuth 클라이언트 ID가 아직 없어서 시연 모드로만 연결돼요. (실제 연동: docs/design/google-calendar-integration.md)</p>') +
        '<p class="setting-help">허용할 권한: 캘린더 일정 보기·만들기·수정·삭제 (FridgeMate가 만든 일정만 관리)</p>' +
        '<p class="setting-warn" id="gcal-login-err" hidden></p>' +
        '<div class="row"><button type="button" class="btn" id="gcal-cancel">취소</button>' +
        '<button type="button" class="btn primary" id="gcal-login">연결하기</button></div>' +
      '</div>');
    const email = sheet.querySelector('#gcal-email');
    const err = sheet.querySelector('#gcal-login-err');
    setTimeout(function () { email.focus(); }, 50);
    sheet.querySelector('#gcal-cancel').addEventListener('click', FM.util.closeSheet);
    sheet.querySelector('#gcal-login').addEventListener('click', function () {
      const v = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err.textContent = '구글 계정 이메일을 정확히 입력해 주세요.'; err.hidden = false; email.focus(); return; }
      const demo = sheet.querySelector('#gcal-demo').checked;
      const btn = this;
      btn.disabled = true; btn.textContent = demo ? '연결 중…' : '구글 로그인 창 여는 중…';
      account = v;                                   // 저장하지 않음 (NFR-SEC-003)
      FM.store.saveSettings({ gcalDemo: demo });
      const login = demo
        ? new Promise(function (r) { setTimeout(r, 1200); })      // 가상 로그인
        : signIn('consent');
      login.then(function () {
        FM.util.closeSheet();
        message = '';
        FM.store.saveSettings({ gcalLinked: true });
        FM.util.toast(v + ' 계정에 연결했어요' + (demo ? ' (시연)' : ''));
        return sync();
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = '연결하기';
        err.textContent = e.message; err.hidden = false;
      });
    });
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
      const patch = { gcalLinked: false };
      if (isDemo() && alsoDelete) { demoBuf = null; patch.gcalDemoEvents = []; }
      FM.store.saveSettings(patch);
    };
    if (!alsoDelete) { done(0); return; }
    (tokenValid() ? Promise.resolve() : signIn('')).then(removeAllEvents).then(done)
      .catch(function (e) { message = e.message; render(); });
  }

  /* ---------- 시연 모드: 가상 캘린더 알림 배너 ---------- */
  const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  function dateLabel(ymd) {
    const d = new Date(ymd + 'T00:00:00');
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일(' + WEEK[d.getDay()] + ')';
  }
  // 알림 시각이 이미 됐는지 (종일 일정: 당일 0시 - minutes)
  function reminderDue(ev, now) {
    const start = new Date(ev.start.date + 'T00:00:00').getTime();
    if (ev.start.date < FM.util.today()) return false;
    return ((ev.reminders || {}).overrides || []).some(function (r) { return start - r.minutes * 60000 <= now; });
  }
  function reminderTimes(ev) {
    const start = new Date(ev.start.date + 'T00:00:00').getTime();
    return ((ev.reminders || {}).overrides || []).map(function (r) {
      const d = new Date(start - r.minutes * 60000);
      return dateLabel(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')) +
        ' ' + (d.getHours() < 12 ? '오전 ' : '오후 ') + ((d.getHours() % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0');
    });
  }

  let bannerQueue = [];
  let bannerBusy = false;
  function demoAlerts(events, delay) {
    const now = Date.now();
    const due = events.filter(function (e) { return reminderDue(e, now); })
      .sort(function (a, b) { return a.start.date.localeCompare(b.start.date); });
    if (!due.length) return 0;
    bannerQueue = bannerQueue.concat(due);
    setTimeout(nextBanner, delay || 0);
    return due.length;
  }
  function nextBanner() {
    if (bannerBusy || !bannerQueue.length) return;
    bannerBusy = true;
    const ev = bannerQueue.shift();
    const dd = FM.util.dday(ev.start.date);
    const when = dd === 0 ? '오늘까지' : dd === 1 ? '내일까지' : dd + '일 남음';
    const el = document.createElement('div');
    el.className = 'gcal-banner';
    el.setAttribute('role', 'alert');
    el.innerHTML =
      '<div class="gcal-banner-top"><span class="gcal-banner-app">📅 Google 캘린더</span><span>지금 · 시연</span></div>' +
      '<b>' + esc(ev.summary) + '</b>' +
      '<div>' + esc(dateLabel(ev.start.date)) + ' 종일 · ' + esc(when) + '</div>' +
      '<small>FridgeMate 임박 알림 · 눌러서 목록 보기</small>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    let closed = false;
    const close = function () {
      if (closed) return; closed = true;
      el.classList.remove('show');
      setTimeout(function () { el.remove(); bannerBusy = false; nextBanner(); }, 350);
    };
    el.addEventListener('click', function () { close(); FM.showTab('list'); });
    setTimeout(close, 4500);
  }

  function sendDemoAlerts() {
    const n = demoAlerts((settings().gcalDemoEvents || []), 0);
    if (!n) FM.util.toast('지금 알림 시각이 된 일정이 없어요.');
  }

  /* 가상 캘린더(또는 실제 캘린더) 일정 보기 */
  function openCalendar() {
    const show = function (evs) {
      evs = evs.filter(function (e) { return e.start && e.start.date; })
        .sort(function (a, b) { return a.start.date.localeCompare(b.start.date); });
      const rows = evs.length ? evs.map(function (e) {
        const dd = FM.util.dday(e.start.date);
        return '<li class="' + (reminderDue(e, Date.now()) ? 'due' : '') + '"><div class="gcal-cal-date">' + esc(dateLabel(e.start.date)) +
          '<small>' + (dd < 0 ? '지남' : dd === 0 ? '오늘' : 'D-' + dd) + '</small></div>' +
          '<div><b>' + esc(e.summary) + '</b><small>🔔 ' + esc(reminderTimes(e).join(' · ')) + '</small></div></li>';
      }).join('') : '<li><div>일정이 없어요.</div></li>';
      FM.util.openSheet(
        '<h3>📅 ' + esc(account || '내 캘린더') + (isDemo() ? ' <small class="gcal-tag">시연</small>' : '') + '</h3>' +
        '<p class="setting-help">FridgeMate가 만든 일정 ' + evs.length + '개 · 🔔 알림 시각</p>' +
        '<ul class="gcal-cal">' + rows + '</ul>' +
        '<button type="button" class="btn block" id="gcal-cal-close">닫기</button>');
      document.getElementById('gcal-cal-close').addEventListener('click', FM.util.closeSheet);
    };
    if (isDemo()) { show(settings().gcalDemoEvents || []); return; }
    (tokenValid() ? Promise.resolve() : signIn('')).then(listOurEvents).then(show)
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
    return lines.map(fold).join('\r\n');
  }

  /** RFC 5545 3.1: 한 줄이 75옥텟(UTF-8 바이트)을 넘으면 CRLF + 공백으로 접는다 (v1.5.0, REV-B-02).
   *  한글은 3바이트라 글자 중간에서 자르지 않도록 글자 단위로 센다. */
  function fold(line) {
    const enc = new TextEncoder();
    const out = [];
    let cur = '', bytes = 0, limit = 75;
    Array.from(line).forEach(function (ch) {
      const n = enc.encode(ch).length;
      if (bytes + n > limit) { out.push(cur); cur = ''; bytes = 0; limit = 74; }   // 이어지는 줄은 앞 공백 1바이트 포함 75
      cur += ch; bytes += n;
    });
    out.push(cur);
    return out.join('\r\n ');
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
    const who = account ? account + ' · ' : '';
    if (!linked) status = '연결 안 됨';
    else if (isDemo()) status = who + '연결됨 (시연 모드) · 바뀌면 자동으로 반영돼요';
    else if (busy) status = '동기화 중…';
    else if (live) status = who + '연결됨 · 바뀌면 자동으로 캘린더에 반영돼요';
    else status = who + '연결됨 · 앱을 다시 열었으면 [지금 동기화]를 눌러 주세요';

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
              '<button type="button" class="btn" id="gcal-cal">캘린더 보기</button>' +
              (isDemo() ? '<button type="button" class="btn" id="gcal-demo-alert">🔔 가상 알림 보내기</button>' : '') +
              '<button type="button" class="btn" id="gcal-off">연결 해제</button>' +
              '<button type="button" class="btn" id="gcal-off-del">해제 + 일정 삭제</button>'
            : '<button type="button" class="btn primary" id="gcal-on">구글 계정 연결</button>') +
        '</div>' +
        (DEFAULT_CLIENT_ID ? '' :
          '<details class="gcal-adv"><summary>실제 연동 설정 · OAuth 클라이언트 ID ' + (id ? '(입력됨)' : '(없음 → 시연 모드)') + '</summary>' +
            '<input class="input" id="gcal-client" placeholder="xxxx.apps.googleusercontent.com" value="' + esc(st.gcalClientId || '') + '">' +
            '<p class="setting-help">구글 클라우드 콘솔에서 만든 "웹 애플리케이션" 클라이언트 ID예요. 만드는 방법은 docs/design/google-calendar-integration.md 를 보세요.</p>' +
            '<p class="setting-warn">실제 구글 로그인 연동은 R2 예정 기능이에요(CR-05). 지금은 시험용으로만 써 주세요.</p>' +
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
    on('gcal-cal', openCalendar);
    on('gcal-demo-alert', sendDemoAlerts);
    on('gcal-off', function () { disconnect(false); });
    on('gcal-off-del', function () { disconnect(true); });
    on('gcal-ics', downloadIcs);
    const input = document.getElementById('gcal-client');
    if (input) input.addEventListener('change', function () {
      message = '';
      FM.store.saveSettings({ gcalClientId: input.value.trim() });
    });
  }

  /* 예전 버전(v1.4.0~1.4.1)이 저장한 이메일 지우기 — 백업 파일로 다시 들어와도 지운다 */
  function purgeEmail(s) {
    if (s && s.gcalEmail !== undefined) FM.store.saveSettings({ gcalEmail: undefined });
  }

  function init() {
    purgeEmail(settings());
    FM.on('settings:changed', purgeEmail);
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
  FM.gcal = { eventFor: eventFor, reminders: reminders, plan: plan, icsText: icsText, templateLink: templateLink,
    demoAlerts: sendDemoAlerts };
})(window.FM);
