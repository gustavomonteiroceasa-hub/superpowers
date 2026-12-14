// Chave Mestra — comportamento da barra lateral
(() => {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  const root = document.documentElement;
  const toggle = sb.querySelector('.sb-toggle');
  const input = sb.querySelector('.sb-search input');
  const searchBtn = sb.querySelector('.sb-search-btn');
  const tip = document.getElementById('sb-tip');
  const panes = sb.querySelectorAll('[data-pane]');
  const msgItem = sb.querySelector('[data-open="messages"]');
  const night = sb.querySelector('.sb-night');
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  const isCollapsed = () => sb.classList.contains('is-collapsed');
  let pane = 'main';

  function showPane(name) {
    if (name === pane) return;
    pane = name;
    panes.forEach(p => {
      const on = p.dataset.pane === name;
      p.classList.toggle('is-active', on);
      p.inert = !on;
    });
    hideTip();
    if (name === 'messages') sb.querySelector('.sb-back').focus();
    else msgItem.focus();
  }

  function setCollapsed(c, persist = true) {
    sb.classList.toggle('is-collapsed', c);
    root.classList.toggle('sb-collapsed', c);
    toggle.setAttribute('aria-expanded', String(!c));
    toggle.setAttribute('aria-label', c ? 'Expandir menu' : 'Recolher menu');
    toggle.dataset.tip = c ? 'Expandir' : 'Recolher';
    searchBtn.tabIndex = c ? 0 : -1;
    if (c && pane !== 'main') showPane('main');
    if (persist) store.set('sb-collapsed', c ? '1' : '0');
    hideTip();
  }

  // Estado inicial sem animação; telas estreitas começam recolhidas
  sb.classList.add('sb-no-anim');
  const saved = store.get('sb-collapsed');
  setCollapsed(saved ? saved === '1' : innerWidth < 768, false);
  if (store.get('sb-night') === '1') { root.setAttribute('data-night', ''); night.setAttribute('aria-checked', 'true'); }
  requestAnimationFrame(() => requestAnimationFrame(() => sb.classList.remove('sb-no-anim')));

  toggle.addEventListener('click', () => setCollapsed(!isCollapsed()));

  // Busca: filtra itens pelo rótulo (ignora acentos)
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function filter() {
    const q = norm(input.value.trim());
    sb.querySelectorAll('.sb-group').forEach(g => {
      let any = false;
      g.querySelectorAll('.sb-item').forEach(it => {
        const hit = !q || norm(it.dataset.tip).includes(q);
        it.hidden = !hit;
        any ||= hit;
      });
      g.hidden = !any;
    });
  }
  function openSearch() {
    if (isCollapsed()) setCollapsed(false);
    if (pane !== 'main') showPane('main');
    input.focus();
  }
  input.addEventListener('input', filter);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { input.value = ''; filter(); input.blur(); }
    if (e.key === 'Enter') sb.querySelector('.sb-nav .sb-item:not([hidden])')?.click();
  });
  searchBtn.addEventListener('click', openSearch);
  if (!/Mac|iP(hone|ad)/.test(navigator.platform)) sb.querySelector('.sb-kbd').textContent = 'Ctrl K';

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape' && pane !== 'main') showPane('main');
  });

  // Navegação (demo: marca o item ativo; no PHP, o servidor define aria-current)
  sb.querySelector('.sb-nav').addEventListener('click', e => {
    const item = e.target.closest('.sb-item');
    if (!item) return;
    if (item === msgItem) {
      if (isCollapsed()) setCollapsed(false);
      showPane('messages');
      return;
    }
    if (item.getAttribute('href') === '#') e.preventDefault();
    sb.querySelectorAll('.sb-item[aria-current]').forEach(i => i.removeAttribute('aria-current'));
    item.setAttribute('aria-current', 'page');
  });
  sb.querySelector('.sb-back').addEventListener('click', () => showPane('main'));

  night.addEventListener('click', () => {
    const on = night.getAttribute('aria-checked') !== 'true';
    night.setAttribute('aria-checked', String(on));
    root.toggleAttribute('data-night', on);
    store.set('sb-night', on ? '1' : '0');
  });

  // Tooltip: só no trilho (e sempre no botão de recolher)
  function showTip(el) {
    if (!isCollapsed() && el !== toggle) return;
    const badge = el.querySelector('.sb-badge');
    tip.textContent = el.dataset.tip;
    if (badge) tip.append(Object.assign(document.createElement('b'), { textContent: badge.textContent }));
    const r = el.getBoundingClientRect();
    const sr = sb.getBoundingClientRect();
    tip.style.left = `${Math.max(r.right, sr.right) + 12}px`;
    tip.style.top = `${r.top + r.height / 2}px`;
    tip.classList.add('is-on');
  }
  function hideTip() { tip.classList.remove('is-on'); }
  const tipTarget = e => e.target.closest?.('[data-tip]');
  sb.addEventListener('pointerover', e => { const t = tipTarget(e); if (t) showTip(t); });
  sb.addEventListener('pointerout', e => { if (tipTarget(e) && !tipTarget(e).contains(e.relatedTarget)) hideTip(); });
  sb.addEventListener('focusin', e => { const t = tipTarget(e); if (t && t.matches(':focus-visible')) showTip(t); });
  sb.addEventListener('focusout', hideTip);
  sb.querySelector('.sb-nav').addEventListener('scroll', hideTip, { passive: true });
})();
