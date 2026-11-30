/* 默書小幫手 離線功能（Service Worker）v0.20
   - 網頁本身：先用網絡（有新版本即時更新），離線時用已儲存的版本
   - 圖示、說明圖片、識字程式的小檔案：先用已儲存的，沒有才下載
   - 大型識字模型（.onnx、.wasm）不在此儲存：網頁已把它們存入瀏覽器資料庫（IndexedDB），避免重複佔用空間
   - 默書記錄不經這裏，只存在本機瀏覽器 */
const VER='mosu-v0.25.1';
const SHELL=['./','index.html','manifest.webmanifest',
 'icons/icon-192_v0.15.png','icons/icon-512_v0.15.png','icons/icon-maskable-512_v0.15.png','icons/apple-touch-icon_v0.15.png','icons/favicon-48_v0.15.png',
 'guide/g1_v0.11.jpg','guide/g2_v0.11.jpg','guide/g3_v0.14.jpg','guide/g4_v0.11.jpg','guide/g5_v0.11.jpg','guide/g6_v0.20.jpg',
 'ocr/ort.wasm.min.js','ocr/ort-wasm-simd-threaded.mjs','ocr/dict_cht.txt','ocr/dict_en.txt'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER&&k!==VER+'-font').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request; if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin===location.origin){
  if(/\.(onnx|wasm)$/.test(url.pathname))return; // 大型模型：交由網頁處理（IndexedDB）
  if(/version\.json$/.test(url.pathname))return; // 版本檔：一定從網上讀取，用來檢查新版本
  if(req.mode==='navigate'&&!/\/(index\.html)?$/.test(url.pathname))return; // 其他網頁（例如測試頁）：不經離線儲存
  if(req.mode==='navigate'||/\/(index\.html)?$/.test(url.pathname)){ // 網頁：先網絡，後快取
   e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(VER).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));
   return}
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(VER).then(x=>x.put(req,c))}return r})));
  return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){ // 字型：有就用，背景更新
  e.respondWith(caches.open(VER+'-font').then(c=>c.match(req).then(hit=>{const net=fetch(req).then(r=>{c.put(req,r.clone());return r}).catch(()=>hit);return hit||net})));
 }
});
