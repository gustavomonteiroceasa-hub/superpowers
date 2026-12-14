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
  let tipTimer, lastHide = 0;

  // Ordem da cascata: cada rótulo recebe seu índice (--i) para entrar de cima para baixo
  const order = [...sb.querySelectorAll('.sb-nav .sb-sec, .sb-nav .sb-item, .sb-foot .sb-item, .sb-me')];
  order.forEach((el, i) => el.style.setProperty('--i', i + 1));
  sb.querySelectorAll('.sb-msgs li, .sb-primary, .sb-caption').forEach((el, i) => el.style.setProperty('--i', i));

  // Badges só animam durante a troca de forma; a classe sai quando tudo assentou
  let morphTimer;
  function morph() {
    sb.classList.add('is-morphing');
    clearTimeout(morphTimer);
    morphTimer = setTimeout(() => sb.classList.remove('is-morphing'), 700);
  }
  // Ações de teclado não animam (usadas muitas vezes ao dia)
  function instantly(fn) {
    sb.classList.add('sb-no-anim');
    fn();
    requestAnimationFrame(() => requestAnimationFrame(() => sb.classList.remove('sb-no-anim')));
  }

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
    if (persist) morph();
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
  function openSearch(viaKeyboard) {
    const open = () => { if (isCollapsed()) setCollapsed(false); if (pane !== 'main') showPane('main'); };
    viaKeyboard ? instantly(open) : open();
    input.focus();
  }
  input.addEventListener('input', filter);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { input.value = ''; filter(); input.blur(); }
    if (e.key === 'Enter') sb.querySelector('.sb-nav .sb-item:not([hidden])')?.click();
  });
  searchBtn.addEventListener('click', () => openSearch(false));
  if (!/Mac|iP(hone|ad)/.test(navigator.platform)) sb.querySelector('.sb-kbd').textContent = 'Ctrl K';

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(true); }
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

  // Tooltip: só no trilho (e sempre no botão de recolher).
  // O primeiro espera o ponteiro assentar; com um já aberto, os vizinhos aparecem sem animação.
  function queueTip(el) {
    clearTimeout(tipTimer);
    const warm = tip.classList.contains('is-on') || performance.now() - lastHide < 400;
    if (warm) showTip(el, true);
    else tipTimer = setTimeout(() => showTip(el, false), 300);
  }
  function showTip(el, instant) {
    if (!isCollapsed() && el !== toggle) return;
    tip.toggleAttribute('data-instant', instant);
    const badge = el.querySelector('.sb-badge');
    tip.textContent = el.dataset.tip;
    if (badge) tip.append(Object.assign(document.createElement('b'), { textContent: badge.textContent }));
    const r = el.getBoundingClientRect();
    const sr = sb.getBoundingClientRect();
    tip.style.left = `${Math.max(r.right, sr.right) + 12}px`;
    tip.style.top = `${r.top + r.height / 2}px`;
    tip.classList.add('is-on');
  }
  function hideTip() {
    clearTimeout(tipTimer);
    if (tip.classList.contains('is-on')) lastHide = performance.now();
    tip.removeAttribute('data-instant');
    tip.classList.remove('is-on');
  }
  const tipTarget = e => e.target.closest?.('[data-tip]');
  sb.addEventListener('pointerover', e => { const t = tipTarget(e); if (t && !t.contains(e.relatedTarget)) queueTip(t); });
  sb.addEventListener('pointerout', e => { if (tipTarget(e) && !tipTarget(e).contains(e.relatedTarget)) hideTip(); });
  sb.addEventListener('focusin', e => { const t = tipTarget(e); if (t && t.matches(':focus-visible')) showTip(t, tip.classList.contains('is-on')); });
  sb.addEventListener('focusout', hideTip);
  sb.querySelector('.sb-nav').addEventListener('scroll', hideTip, { passive: true });
})();
