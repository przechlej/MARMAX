/* Wspolny przycisk MENU – zawsze w tym samym miejscu (lewy gorny rog) na kazdym ekranie aplikacji.
   Strona wybiera, co robi przycisk: window.MENU_AKCJA = function () {...}; domyslnie powrot do menu glownego. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '#mxMenu{position:fixed;top:calc(env(safe-area-inset-top) + 8px);left:max(10px, calc(50% - 280px + 10px));z-index:150;display:none;align-items:center;gap:9px;' +
    'padding:5px 16px 5px 5px;border-radius:999px;background:rgba(21,29,46,.88);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'border:1px solid rgba(148,163,184,.28);box-shadow:0 6px 18px rgba(0,0,0,.45);color:#e2e8f0;font:800 .95rem/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;' +
    'letter-spacing:.3px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#mxMenu:active{transform:scale(.96)}' +
    '#mxMenu img{width:34px;height:34px;border-radius:50%;background:#fff;object-fit:contain;box-shadow:0 0 0 2px rgba(59,130,246,.55)}' +
    '#mxMenu svg{width:16px;height:16px;margin-left:-2px;opacity:.85}' +
    'body.mxJest{padding-top:calc(env(safe-area-inset-top) + 62px)!important}';
  document.head.appendChild(css);
  var b = document.createElement('button');
  b.id = 'mxMenu'; b.type = 'button'; b.setAttribute('aria-label', 'Menu');
  b.innerHTML = '<img src="ikona-192.png" alt=""><span>Menu</span>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  b.onclick = function () { if (window.MENU_AKCJA) window.MENU_AKCJA(); else location.href = './?menu=1'; };
  function dodaj() { document.body.appendChild(b); }
  if (document.body) dodaj(); else document.addEventListener('DOMContentLoaded', dodaj);
  window.menuPokaz = function (tak) {
    b.style.display = tak ? 'flex' : 'none';
    document.body.classList.toggle('mxJest', !!tak);
  };
})();
