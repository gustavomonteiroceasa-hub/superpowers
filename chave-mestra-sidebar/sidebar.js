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
  const groups = [...sb.querySelectorAll('.sb-group > .sb-item[aria-expanded]')];
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ms = v => parseFloat(getComputedStyle(root).getPropertyValue(v));

  const isCollapsed = () => sb.classList.contains('is-collapsed');
  let pane = 'main';
  let tipTimer, lastHide = 0;

  // Ordem da cascata: cada linha recebe seu índice (--i) para entrar de cima para baixo
  [sb.querySelector('.sb-head'), ...sb.querySelectorAll('.sb-nav > .sb-item, .sb-group > .sb-item, .sb-foot > *')]
    .forEach((el, i) => el.style.setProperty('--i', i));
  sb.querySelectorAll('.sb-msgs li, .sb-primary, .sb-caption').forEach((el, i) => el.style.setProperty('--i', i));

  // Grupo que contém a página atual fica marcado (pílula branca) e aberto
  sb.querySelectorAll('.sb-subitem[aria-current="page"]').forEach(s => {
    const head = s.closest('.sb-group').querySelector(':scope > .sb-item');
    head.classList.add('is-current');
    head.setAttribute('aria-expanded', 'true');
  });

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
  // A altura acompanha o conteúdo; ao trocar de forma, anima da altura antiga para a nova (FLIP)
  let heightAnim;
  function withHeight(fn, duration) {
    heightAnim?.cancel();
    const from = sb.getBoundingClientRect().height;
    fn();
    if (reduced.matches || sb.classList.contains('sb-no-anim')) return;
    const to = sb.getBoundingClientRect().height;
    if (Math.abs(to - from) < 1) return;
    heightAnim = sb.animate({ height: [`${from}px`, `${to}px`] }, { duration, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
  }

  function showPane(name) {
    if (name === pane) return;
    withHeight(() => {
      pane = name;
      panes.forEach(p => {
        const on = p.dataset.pane === name;
        p.classList.toggle('is-active', on);
        p.inert = !on;
      });
    }, ms('--d-pane'));
    hideTip();
    if (name === 'messages') sb.querySelector('.sb-back').focus();
    else msgItem.focus();
  }

  function setCollapsed(c, persist = true) {
    if (persist) morph();
    withHeight(() => {
      sb.classList.toggle('is-collapsed', c);
      if (c && pane !== 'main') {
        pane = 'main';
        panes.forEach(p => { p.classList.toggle('is-active', p.dataset.pane === 'main'); p.inert = p.dataset.pane !== 'main'; });
      }
    }, ms(c ? '--d-collapse' : '--d-expand'));
    root.classList.toggle('sb-collapsed', c);
    toggle.setAttribute('aria-expanded', String(!c));
    toggle.setAttribute('aria-label', c ? 'Expandir menu' : 'Recolher menu');
    toggle.dataset.tip = c ? 'Expandir' : 'Recolher';
    searchBtn.tabIndex = c ? 0 : -1;
    if (persist) store.set('sb-collapsed', c ? '1' : '0');
    hideTip();
  }

  // Estado inicial sem animação: começa compacto, a menos que a pessoa tenha deixado aberto
  sb.classList.add('sb-no-anim');
  setCollapsed(store.get('sb-collapsed') !== '0' || innerWidth < 768, false);
  requestAnimationFrame(() => requestAnimationFrame(() => sb.classList.remove('sb-no-anim')));

  toggle.addEventListener('click', () => setCollapsed(!isCollapsed()));

  // Grupos (sanfona). No trilho, clicar num grupo abre o painel já com ele aberto.
  function setGroup(btn, open) { btn.setAttribute('aria-expanded', String(open)); }
  groups.forEach(btn => btn.addEventListener('click', () => {
    if (isCollapsed()) {
      groups.forEach(g => setGroup(g, g === btn || g.classList.contains('is-current')));
      setCollapsed(false);
    } else {
      setGroup(btn, btn.getAttribute('aria-expanded') !== 'true');
    }
  }));

  // Busca: filtra itens e subitens pelo nome (ignora acentos); grupos com resultado abrem
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const saved = new Map();
  function filter() {
    const q = norm(input.value.trim());
    if (q && !saved.size) groups.forEach(g => saved.set(g, g.getAttribute('aria-expanded')));
    sb.querySelectorAll('.sb-nav > .sb-item').forEach(it => { it.hidden = !!q && !norm(it.dataset.tip).includes(q); });
    sb.querySelectorAll('.sb-group').forEach(g => {
      const head = g.querySelector(':scope > .sb-item');
      const headHit = !!q && norm(head.dataset.tip).includes(q);
      let anySub = false;
      g.querySelectorAll('.sb-subitem').forEach(s => {
        const hit = !q || headHit || norm(s.dataset.tip).includes(q);
        s.closest('li').hidden = !hit;
        anySub ||= !!q && hit;
      });
      g.hidden = !!q && !anySub;
      if (q) setGroup(head, anySub);
    });
    if (!q && saved.size) { saved.forEach((v, g) => g.setAttribute('aria-expanded', v)); saved.clear(); }
  }
  function openSearch(viaKeyboard) {
    const open = () => { if (isCollapsed()) setCollapsed(false); if (pane !== 'main') showPane('main'); };
    viaKeyboard ? instantly(open) : open();
    input.focus();
  }
  input.addEventListener('input', filter);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { input.value = ''; filter(); input.blur(); }
    if (e.key === 'Enter') {
      const first = [...sb.querySelectorAll('.sb-nav > a.sb-item, .sb-nav .sb-subitem')].find(a => a.offsetParent && !a.closest('[hidden]'));
      first?.click();
    }
  });
  searchBtn.addEventListener('click', () => openSearch(false));
  if (!/Mac|iP(hone|ad)/.test(navigator.platform)) sb.querySelector('.sb-kbd').textContent = 'Ctrl K';

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(true); }
    else if (e.key === 'Escape' && pane !== 'main') showPane('main');
  });

  // Navegação (demo: marca o item ativo; no PHP, o servidor define aria-current)
  sb.querySelector('.sb-pane--main').addEventListener('click', e => {
    if (e.target.closest('.sb-group > .sb-item[aria-expanded]')) return;
    if (e.target.closest('[data-open="messages"]')) {
      if (isCollapsed()) setCollapsed(false);
      showPane('messages');
      return;
    }
    const link = e.target.closest('a.sb-item, a.sb-subitem');
    if (!link) return;
    if (link.getAttribute('href') === '#') e.preventDefault();
    sb.querySelectorAll('[aria-current="page"]').forEach(i => i.removeAttribute('aria-current'));
    sb.querySelectorAll('.sb-item.is-current').forEach(i => i.classList.remove('is-current'));
    link.setAttribute('aria-current', 'page');
    link.closest('.sb-group')?.querySelector(':scope > .sb-item').classList.add('is-current');
  });
  sb.querySelector('.sb-back').addEventListener('click', () => showPane('main'));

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
  const tipTarget = e => e.target.closest?.('[data-tip]:not(.sb-subitem)');
  sb.addEventListener('pointerover', e => { const t = tipTarget(e); if (t && !t.contains(e.relatedTarget)) queueTip(t); });
  sb.addEventListener('pointerout', e => { if (tipTarget(e) && !tipTarget(e).contains(e.relatedTarget)) hideTip(); });
  sb.addEventListener('focusin', e => { const t = tipTarget(e); if (t && t.matches(':focus-visible')) showTip(t, tip.classList.contains('is-on')); });
  sb.addEventListener('focusout', hideTip);
  sb.querySelector('.sb-nav').addEventListener('scroll', hideTip, { passive: true });
})();
