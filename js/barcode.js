/* =========================================================================
 * 바코드 인식 — 담당: 이석환  (EPIC-02, SCN-01)
 * 요구사항: FUN-007 EAN-13 인식 / FUN-008 내장 가상 DB 조회
 *          FUN-009 10초 미인식·카메라 권한 거부 시 번호 직접 입력
 *          FUN-010 DB 미등록·로드 실패(5초 초과)·필드 누락 시 빈칸 + 직접 입력 안내
 *          FUN-045 오프라인 안내 / INT-002 13자리 문자열 / DAT-006·DAT-013 가상 DB
 *
 * FM.barcode.start(done)
 *   카메라로 바코드를 읽거나 번호를 직접 입력받아 data/demo-products.json에서 찾은 뒤
 *   done(result) 호출, 취소하면 done(null).
 *
 *   result (ICD v1.0의 {barcode, name, category}를 확장 — ICD 변경 Issue 필요, SRS 9.1)
 *   {
 *     barcode, name, category, brand, volume, storage, expiryDate,  // 없는 값은 ''
 *     quantity, unit, weightG, testCase,
 *     found:   DB에 있는 번호인가
 *     missing: 비어 있어 직접 입력해야 하는 칸 ['name', 'expiryDate', ...]
 *     reason:  'ok' | 'not-found' | 'db-error'
 *   }
 *
 * 인식 방식: 브라우저 BarcodeDetector(안드로이드 크롬 등)가 있으면 사용하고,
 *           없으면(아이폰 사파리 등) ZXing(@zxing/library, Apache-2.0)을 필요할 때만 불러온다.
 * 영상은 기기 안에서만 처리하고 외부로 보내지 않는다 (NFR-SEC-002).
 * ========================================================================= */
(function (FM) {
  'use strict';

  const DB_URL = 'data/demo-products.json';
  const ZXING_URL = 'js/vendor/zxing/zxing-library-0.23.0.min.js';
  const SCAN_TIMEOUT_MS = 10000;   // FUN-009
  const DB_TIMEOUT_MS = 5000;      // FUN-010, TC-05
  const FRAME_INTERVAL_MS = 150;

  let dbPromise = null;

  /* ---------- 가상 DB ---------- */
  let dbSourceName = '';
  function loadDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      const timer = setTimeout(function () { reject(new Error('timeout')); }, DB_TIMEOUT_MS);
      fetch(DB_URL, { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (data) {
          clearTimeout(timer);
          const map = {};
          (data.products || []).forEach(function (p) { map[p.barcode] = p; });
          dbSourceName = data.source || '';   // DAT-007 출처 (v1.5.0)
          resolve(map);
        })
        .catch(function (e) { clearTimeout(timer); reject(e); });
    });
    dbPromise.catch(function () { dbPromise = null; });   // 실패하면 다음에 다시 시도
    return dbPromise;
  }

  function validEan13(code) {
    if (!/^\d{13}$/.test(code)) return false;
    let s = 0;
    for (let i = 0; i < 12; i++) s += Number(code[i]) * (i % 2 ? 3 : 1);
    return (10 - s % 10) % 10 === Number(code[12]);
  }

  /** 소비기한: demoExpiryDate 우선, 없으면 오늘(등록일) + shelfLifeDays, 둘 다 없으면 '' (자동 대체 금지, FUN-015) */
  function expiryOf(p) {
    if (p.demoExpiryDate && FM.util.isDate(p.demoExpiryDate)) return p.demoExpiryDate;
    if (Number.isInteger(p.shelfLifeDays) && p.shelfLifeDays >= 0) return FM.util.addDays(p.shelfLifeDays);
    return '';
  }

  function toResult(code, p, reason) {
    const base = { barcode: code, name: '', category: '', brand: '', volume: '', storage: '', expiryDate: '',
      quantity: '', unit: '', weightG: null, testCase: '', found: !!p, reason: reason };
    if (!p) { base.missing = ['name', 'expiryDate', 'quantity', 'unit', 'storage']; return base; }
    const r = Object.assign(base, {
      name: p.productName || '',
      category: p.category || '',
      brand: p.brand || '',
      volume: p.volume || '',
      storage: p.storageType || '',
      expiryDate: expiryOf(p),
      quantity: p.quantity != null ? p.quantity : '',
      unit: p.unit || '',
      weightG: p.weightG != null ? p.weightG : null,
      testCase: p.testCase || '',
      source: '가상 상품 DB' + (dbSourceName ? ' — ' + dbSourceName : '')   // DAT-007 (v1.5.0)
    });
    r.missing = ['name', 'expiryDate', 'quantity', 'unit', 'storage'].filter(function (k) { return r[k] === ''; });
    return r;
  }

  /** 번호로 조회. Promise<result> (DB 실패도 result로 돌려줌) */
  function lookup(code) {
    return loadDb()
      .then(function (map) { const p = map[code]; return toResult(code, p || null, p ? 'ok' : 'not-found'); })
      .catch(function () { return toResult(code, null, 'db-error'); });
  }

  /* ---------- 인식 엔진 ---------- */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function makeDetector() {
    if ('BarcodeDetector' in window && window.BarcodeDetector.getSupportedFormats) {
      return window.BarcodeDetector.getSupportedFormats().then(function (fmts) {
        if (fmts.indexOf('ean_13') < 0) throw new Error('no ean_13');
        const det = new window.BarcodeDetector({ formats: ['ean_13'] });
        return { name: 'BarcodeDetector', detect: function (video) {
          return det.detect(video).then(function (codes) { return codes.length ? codes[0].rawValue : null; });
        } };
      }).catch(zxingDetector);
    }
    return zxingDetector();
  }

  function zxingDetector() {
    return (window.ZXing ? Promise.resolve() : loadScript(ZXING_URL)).then(function () {
      const Z = window.ZXing;
      const hints = new Map();
      hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13]);
      hints.set(Z.DecodeHintType.TRY_HARDER, true);
      const reader = new Z.MultiFormatReader();
      reader.setHints(hints);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      return { name: 'ZXing', detect: function (video) {
        const w = video.videoWidth, h = video.videoHeight;
        if (!w || !h) return Promise.resolve(null);
        canvas.width = w; canvas.height = h;
        ctx.drawImage(video, 0, 0, w, h);
        try {
          const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
          return Promise.resolve(reader.decodeWithState(bmp).getText());
        } catch (e) { return Promise.resolve(null); }   // 이 프레임에서는 못 찾음
        finally { reader.reset(); }
      } };
    });
  }

  /* ---------- 화면 ---------- */
  function sheetHtml() {
    return '' +
      '<h3>바코드로 등록</h3>' +
      '<div id="bc-cam" style="position:relative;margin:12px 0;border-radius:12px;overflow:hidden;background:#000;aspect-ratio:4/3">' +
      '  <video id="bc-video" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video>' +
      '  <div aria-hidden="true" style="position:absolute;left:10%;right:10%;top:35%;bottom:35%;border:2px solid rgba(255,255,255,.85);border-radius:8px"></div>' +
      '</div>' +
      '<p class="muted" id="bc-status" role="status" style="margin:0 0 10px">카메라를 준비하고 있어요…</p>' +
      '<form id="bc-manual" class="row" style="gap:8px;align-items:flex-end" novalidate>' +
      '  <div class="field" style="flex:1"><label for="bc-code">바코드 번호 직접 입력 (13자리)</label>' +
      '    <input class="input" id="bc-code" inputmode="numeric" maxlength="13" autocomplete="off" placeholder="2001000000012"></div>' +
      '  <button class="btn primary" type="submit">조회</button>' +
      '</form>' +
      '<button class="btn block" id="bc-cancel" type="button" style="margin-top:10px">취소</button>';
  }

  function start(done) {
    let finished = false, stream = null, loopTimer = null, timeoutTimer = null, busy = false;
    const sheet = FM.util.openSheet(sheetHtml());
    const video = sheet.querySelector('#bc-video');
    const status = sheet.querySelector('#bc-status');
    const codeInput = sheet.querySelector('#bc-code');

    function say(msg) { status.textContent = msg; }
    function stopCamera() {
      clearTimeout(loopTimer); clearTimeout(timeoutTimer);
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
    }
    function hideCamera() { const cam = sheet.querySelector('#bc-cam'); if (cam) cam.hidden = true; }
    function finish(result) {
      if (finished) return;
      finished = true; stopCamera(); FM.util.closeSheet(); done(result);
    }
    function fallbackToManual(msg) {
      stopCamera(); hideCamera(); say(msg); codeInput.focus();
    }
    function handleCode(code) {
      code = String(code || '').replace(/\D/g, '');
      if (!validEan13(code)) { say('13자리 바코드 번호가 올바르지 않아요. 다시 확인해 주세요.'); codeInput.focus(); return; }
      stopCamera();
      if (!navigator.onLine) FM.util.toast('오프라인이라 상품 조회가 안 될 수 있어요. 안 되면 직접 입력해 주세요.');
      say(code + ' 조회 중…');
      lookup(code).then(finish);
    }

    // 바텀시트 바깥을 눌러 닫혔을 때도 카메라를 끈다
    const observer = new MutationObserver(function () {
      if (!document.body.contains(sheet)) { observer.disconnect(); if (!finished) { finished = true; stopCamera(); done(null); } }
    });
    observer.observe(document.getElementById('sheet-area'), { childList: true });

    sheet.querySelector('#bc-cancel').addEventListener('click', function () { finish(null); });
    sheet.querySelector('#bc-manual').addEventListener('submit', function (e) { e.preventDefault(); handleCode(codeInput.value); });

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      fallbackToManual('이 브라우저에서는 카메라를 쓸 수 없어요. 바코드 번호를 직접 입력해 주세요.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then(function (s) {
        if (finished) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; video.srcObject = s;
        return video.play().catch(function () {}).then(makeDetector).then(function (det) {
          if (finished) return;
          say('바코드를 네모 칸 안에 맞춰 주세요.');
          FM.barcode.engine = det.name;
          timeoutTimer = setTimeout(function () {
            fallbackToManual('10초 동안 인식하지 못했어요. 바코드 아래 숫자 13자리를 직접 입력해 주세요.');
          }, SCAN_TIMEOUT_MS);
          (function tick() {
            if (finished || !stream) return;
            if (!busy) {
              busy = true;
              det.detect(video).then(function (code) {
                busy = false;
                if (code && stream && !finished) handleCode(code);
              }, function () { busy = false; });
            }
            loopTimer = setTimeout(tick, FRAME_INTERVAL_MS);
          })();
        });
      })
      .catch(function (e) {
        const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
        fallbackToManual(denied
          ? '카메라 권한이 없어요. 바코드 번호를 직접 입력해 주세요.'
          : '카메라를 열지 못했어요. 바코드 번호를 직접 입력해 주세요.');
      });
  }

  FM.barcode = { start: start, lookup: lookup, validEan13: validEan13, engine: null };
})(window.FM);
