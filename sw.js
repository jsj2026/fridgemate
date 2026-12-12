/* =========================================================================
 * 오프라인 실행용 Service Worker — 담당: 이정남 (공통 기반·배포)
 * 요구사항: SYS-007·FUN-044 네트워크 없이 조회·직접 입력·수정·처리
 *          SYS-013 홈 화면 설치 (설치형 웹 앱 조건)
 *
 * 동작
 *   1) 설치(install): 앱을 여는 데 필요한 파일(APP_FILES)을 미리 저장(precache)
 *   2) 요청(fetch): 같은 사이트 파일은 저장본을 먼저 보여 주고(빠름·오프라인 가능),
 *      뒤에서 네트워크로 새 파일을 받아 저장본을 바꿔 둔다 (다음 실행 때 반영)
 *   3) 활성화(activate): 이름(CACHE)이 다른 예전 저장본을 지운다
 *
 * 파일을 추가·삭제하면 APP_FILES를 고치고 CACHE 이름의 버전을 올려 주세요.
 * 데이터(식재료)는 여기서 다루지 않는다. 데이터는 공통 저장소(localStorage)에만 있다.
 * ========================================================================= */
const CACHE = 'fridgemate-v1.4.3';   // FM.VERSION(js/common/utils.js)과 같이 올림

const APP_FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'data/foods.js',
  'data/recipes.js',
  'data/demo-products.json',
  'js/common/utils.js',
  'js/common/storage.js',
  'js/common/app.js',
  'js/list.js',
  'js/recipe.js',
  'js/register.js',
  'js/barcode.js',
  'js/ocr.js',
  'js/alert.js',
  'js/process.js',
  'js/settings.js',
  'js/gcal.js',
  'js/backup.js',
  'js/demo.js',
  'js/vendor/zxing/zxing-library-0.23.0.min.js',   // 1.4.3: BarcodeDetector 없는 기기(아이폰)도 오프라인 첫 스캔 가능 (ADR-001)
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/favicon-32.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(APP_FILES); })
      .then(function () { return self.skipWaiting(); })   // 새 버전을 바로 사용
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })  // 이미 열린 화면도 바로 관리
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  const url = new URL(req.url);
  // 다른 사이트(글꼴 등)와 GET이 아닌 요청은 건드리지 않음 → 오프라인이면 기본 글꼴로 표시
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  e.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (saved) {
        const fresh = fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());   // 새 파일로 저장본 갱신 (ZXing 등 처음 쓰는 파일도 저장)
          return res;
        }).catch(function () {
          // 네트워크 없음: 저장본이 없으면 화면 이동 요청에는 첫 화면을 보여 줌
          return saved || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
        });
        return saved || fresh;
      });
    })
  );
});
