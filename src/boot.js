// ---- boot.js ----
(() => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h)) S.tab = h; renderGuide(); render(); })();
