/* Sheetmancer service worker (v127 2026-12-25: cache bump for v127 (key numbers, number pad); v126 2026-12-25: cache bump for v126 (portrait cards on Home); v125 2026-12-25: cache bump for v125 (photo checks before a scan); v124 2026-12-25: cache bump for v124 (search, retired heroes, title lines, New in this update); logic unchanged. v123 2026-12-24: cache bump for v123 (cards left and Shuffle in the result panel); logic unchanged. v122 2026-12-24: cache bump for v122 (modifier beside the dice count, roll type beside ROLL); logic unchanged. v121 2026-12-24: cache bump for v121 (dice tools that do what they say, decks that remember, settings button); logic unchanged. v120 2026-12-24: cache bump for v120 (dice library on one screen, works without 3D); logic unchanged. v119 2026-12-24: a page download that stalls part way falls back to the saved copy (complete within 2 s or the saved copy opens; the download finishes behind it for next time); a new version only takes over once it holds a complete app page. The Dice Library file is kept by the page itself in the cache sheetmancer-dice, never touched here. v118 2026-12-24: cache bump for v118 (character page layout); logic unchanged. v117 2026-12-24: cache bump for v117 (Back keeps your place, default theme, logo at once); logic unchanged. v116 2026-12-24: cache bump for v116 (safety copies); logic unchanged. v115 2026-12-23: cache bump for v115 (sync between devices); logic unchanged. v114 2026-12-23: cache bump for v114 (Recently deleted inside the Home frame); logic unchanged. v113 2026-12-23: cache bump for v113 (Recently deleted line on Home); logic unchanged. v112 2026-12-23: cache bump for v112 (Recently deleted); logic unchanged. v111 2026-12-22: cache bump for v111 (take back AI permission, honest picture removal, wording); logic unchanged. v110 2026-12-22: cache bump for v110 (typing kept, undo after delete, honest album and backup); logic unchanged. v109 2026-12-21: cache bump for v109 (scans: waiting pages, clear failure messages, unread table cells); logic unchanged. v108 2026-12-21: cache bump for v108 (two open copies, late cloud copy, sign-out waits for the last save); logic unchanged. v107 2026-12-21: cache bump for v107 (purchase, included-scan and sign-in fixes); logic unchanged. v106 2026-12-14: cache bump for v106 (Chrome note in the scans box). v105 2026-12-07: cache bump for the v105 release (Christmas Eve theme). v104 2026-12-06: cache bump for the v104 release (Dice Library cards, new dice sounds, optional Christmas look); the dice sound files (/sounds/*.mp3) are cached first like the fonts. v103 2026-12-01: cache bump for the v103 release (Dice Library centred balance). v102 2026-11-29: cache bump for the v102 release (Dice Library balanced list and new pictures). v101 2026-11-29: cache bump for the v101 release (Dice Library opens faster); logic unchanged. v100 2026-11-29: cache bump for the v100 release (3D Dice Library); logic unchanged. v99 2026-11-17: cache bump for the v99 release (home scan pill Get more); logic unchanged. v98 2026-11-08: cache bump for the v98 release (PDF wide tables); logic unchanged. v97 2026-10-31: cache bump for the v97 release; logic unchanged. v96 2026-10-30: cache bump for the v96 release; logic unchanged. v95 2026-10-30: cache bump for the v95 release; logic unchanged. v94 2026-10-29, Release C: theme art cache first, only the default theme's art precached, no double
   first download, 1.2 s race timer; S14 / R4-03, R4-04, R4-05. v93 2026-10-29: cache bump for Release B; logic unchanged. v89 2026-10-28: cache bump, feedback ?v=89; logic unchanged. v88 2026-10-28: cache bump; feedback script URL versioned; logic unchanged. v85 2026-10-27: cache bump for the portrait-sync fix, DS-05; logic unchanged. v80: Candlelit Table + Arcane Violet theme art precached, 2026-10-26; logic unchanged since v79).
   - App page (/ and /index.html): network first, but if the network has not answered in 0.35 s (all of it in 0.7 s) the saved
     copy opens at once and the network answer refreshes the saved copy for next time. Only a real
     (200) HTML answer for the app page is ever saved as the app.
   - Every other page (about, privacy, delete-account, press, /__/ sign-in pages) is left to the network
     and never saved as the app, so an offline launch always opens the app.
   - Fonts, icons, manifest, theme art (studio/*.webp) and the pinned Firebase SDK files: cache first (they never
     change at a URL; a release bumps the cache name). Only the default theme's art is precached; the others are
     saved the first time they are used.
   - Update cleanup deletes only old sheetmancer-shell-* caches; nothing else in Cache Storage is touched. */
const CACHE='sheetmancer-shell-v150';
const PREFIX='sheetmancer-shell-';
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const STATIC=['./manifest.json','./digirune-feedback.js?v=89','./digirune-keepawake.js','./icon-192.png','./icon-512.png','./icon-192-maskable.png','./icon-512-maskable.png','./apple-touch-icon.png',
 './fonts/cinzel-latin-400-normal.woff2','./fonts/cinzel-latin-700-normal.woff2','./fonts/cormorant-garamond-latin-700-normal.woff2',
 './fonts/eb-garamond-latin-400-normal.woff2','./fonts/eb-garamond-latin-600-normal.woff2','./fonts/eb-garamond-latin-700-normal.woff2','./fonts/eb-garamond-latin-400-italic.woff2',
 /* v94 (R4-03): only the default theme's art (Candlelit Table); other themes' art is saved when first used */
 './studio/table-plate.webp','./studio/candle-bokeh.webp','./studio/splash-whirlwind.webp'];
const SDK=[FB+'firebase-app.js',FB+'firebase-auth.js',FB+'firebase-firestore.js'];
const APP_URL=new URL('./index.html',self.location).href;
function isAppPage(u){try{var x=new URL(u);if(x.origin!==self.location.origin)return false;var base=new URL('./',self.location).pathname;return x.pathname===base||x.pathname===base+'index.html';}catch(_){return false;}}
function isHtml(res){try{return res&&res.ok&&res.status===200&&res.type!=='opaqueredirect'&&/text\/html/i.test(res.headers.get('content-type')||'');}catch(_){return false;}}
/* v119: only the whole Sheetmancer page is ever saved as the app: never a wifi sign-in page or half a page. A release page must keep window.SS_BUILD= and end with </html> */
async function isApp(res){if(!isHtml(res))return false;const t=await res.clone().text();return t.indexOf('window.SS_BUILD=')>0&&/<\/html>\s*$/.test(t);}
async function saveApp(res){try{if(!(await isApp(res)))return;const c=await caches.open(CACHE);await c.put(APP_URL,res.clone());await c.put(new URL('./',self.location).href,res.clone());}catch(_){}}
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil((async function(){
    const c=await caches.open(CACHE);
    /* v94 (R4-05): no cache:'reload', and the same address the open page came from, so the browser's own copy answers */
    let src='./index.html';try{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const w of cs){if(isAppPage(w.url)){src=w.url;break;}}}catch(_){}
    /* v119: no complete page, no take-over: the older version and its saved copy stay until the next try */
    const stop=new AbortController();const lim=setTimeout(function(){stop.abort();},90000);
    const r=await fetch(src,{signal:stop.signal});if(!(await isApp(r)))throw new Error('app page not available');clearTimeout(lim);await c.put(APP_URL,r.clone());await c.put(new URL('./',self.location).href,r);
    try{await c.addAll(STATIC);}catch(_){}
    for(const u of SDK){try{await c.add(new Request(u,{mode:'cors',credentials:'omit'}));}catch(_){}}
  })());
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf(PREFIX)===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('message',function(e){if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',function(e){
  var req=e.request; if(req.method!=='GET')return;
  var url=req.url;
  if(req.mode==='navigate'){
    if(!isAppPage(url))return;   /* not the app: the network answers, nothing is saved */
    e.respondWith((async function(){
      const net=fetch(req).then(function(res){if(isHtml(res)){var keep=res.clone();e.waitUntil(saveApp(keep));}return res;});
      const saved=async function(){const c=await caches.open(CACHE);return (await c.match(APP_URL))||(await c.match(new URL('./',self.location).href));};
      let timer;const t0=Date.now();
      const slow=new Promise(function(res){timer=setTimeout(function(){res('slow');},350);   /* v134: was 1200. The saved copy opens almost at once on a weak signal; the new page is saved for the next opening */});
      try{
        const first=await Promise.race([net.then(function(r){return {r:r};},function(err){return {err:err};}),slow]);
        clearTimeout(timer);
        if(first==='slow'){const s=await saved();if(s){e.waitUntil(net.catch(function(){}));return s;}return await net;}
        if(first.r&&first.r.ok){
          /* v119: the answer has begun, but it may stall. With a saved copy to fall back on, wait for the whole page, 0.7 s in all (v134: was 2 s) */
          const s0=await saved();if(!s0)return first.r;
          let t2;const whole=await Promise.race([first.r.clone().arrayBuffer().then(function(){return true;},function(){return false;}),new Promise(function(ok){t2=setTimeout(function(){ok(false);},Math.max(0,700-(Date.now()-t0)));})]);
          clearTimeout(t2);if(whole)return first.r;e.waitUntil(net.catch(function(){}));return s0;
        }
        const s2=await saved();if(s2)return s2;   /* a hosting error page never replaces the saved app */
        if(first.r)return first.r;throw first.err;
      }catch(err){const s3=await saved();if(s3)return s3;throw err;}
    })());
    return;
  }
  var u;try{u=new URL(url);}catch(_){return;}
  var same=u.origin===self.location.origin;
  var cacheable=(same&&(/\/fonts\/[^/]+\.(woff2|bin)$/.test(u.pathname)||/\/studio\/[^/]+\.webp$/.test(u.pathname)||/\/sounds\/[^/]+\.mp3$/.test(u.pathname)||   /* v94 (R4-03): theme art; v104: dice sounds */
    /\/(manifest\.json|icon-[^/]+\.png|apple-touch-icon\.png|digirune-(feedback|keepawake)\.js)$/.test(u.pathname)))||url.indexOf(FB)===0||/^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if(!cacheable)return;   /* everything else goes straight to the network */
  e.respondWith(caches.match(req).then(function(hit){
    if(hit)return hit;
    return fetch(req).then(function(res){
      if(res&&((res.ok&&res.status===200)||res.type==='opaque')){var copy=res.clone();   /* v94: only real 200 answers (never a 206 part) */
       caches.open(CACHE).then(function(c){c.put(req,copy);});}
      return res;
    });
  }));
});
