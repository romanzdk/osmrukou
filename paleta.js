(function () {
  const cmd = document.querySelector('.cmd');
  if (!cmd) return;
  const input = cmd.querySelector('input'), status = document.getElementById('cmd-status');
  const rows = [...cmd.querySelectorAll('.cmd-row:not(.cmd-empty)')], empty = cmd.querySelector('.cmd-empty');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  if (!isMac) cmd.querySelector('.cmd-k').textContent = 'Ctrl K';
  let shown = rows, active = 0;
  // ARIA přidává až skript: bez JS musí řádky zůstat obyčejnými odkazy.
  const list = document.getElementById('cmd-list');
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Akce');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-autocomplete', 'list');
  [...rows, empty].forEach((r, i) => { r.id = 'cmd-opt-' + i; r.setAttribute('role', 'option'); r.tabIndex = -1; });
  list.querySelectorAll('.cmd-ico, kbd').forEach(n => n.setAttribute('aria-hidden', 'true'));
  const mark = () => {
    [...rows, empty].forEach(r => {
      r.classList.toggle('on', r === shown[active]);
      r.setAttribute('aria-selected', r === shown[active]);
    });
    input.setAttribute('aria-activedescendant', shown[active].id);
  };
  mark();
  input.addEventListener('input', () => {
    const words = norm(input.value).split(/\s+/).filter(Boolean);
    shown = rows.filter(r => { const t = norm(r.textContent + ' ' + (r.dataset.k || '')); return words.every(w => t.includes(w)); });
    rows.forEach(r => { r.hidden = !shown.includes(r); });
    empty.hidden = shown.length > 0;
    if (!shown.length) shown = [empty];
    active = 0; mark();
    status.textContent = empty.hidden ? `${shown.length} ${shown.length === 1 ? 'výsledek' : 'výsledky'}` : 'Nic nenalezeno';
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark();
    } else if (e.key === 'Enter') { e.preventDefault(); shown[active].click(); }
    else if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); }
  });
  const examples = ['faktury', 'kolik to stojí', 'e-maily', 'úvodní hovor'];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const base = input.placeholder;
    let ex = 0, ch = 0, timer = 0, stopped = false, visible = false;
    const clear = () => { clearTimeout(timer); timer = 0; };
    const stop = () => { stopped = true; clear(); input.placeholder = base; };
    const tick = () => {
      if (stopped || !visible || document.hidden) { timer = 0; return; }
      const word = examples[ex];
      if (ch <= word.length) { input.placeholder = 'Zkuste: ' + word.slice(0, ch++) + '▏'; timer = setTimeout(tick, 90); }
      else { ex = (ex + 1) % examples.length; ch = 0; timer = setTimeout(tick, 1800); }
    };
    const sync = () => {
      if (stopped) return;
      if (visible && !document.hidden) { if (!timer) timer = setTimeout(tick, ch ? 90 : 2500); }
      else clear();
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); sync(); }).observe(cmd);
    } else {
      visible = cmd.offsetParent !== null;
      sync();
    }
    document.addEventListener('visibilitychange', sync);
    input.addEventListener('focus', stop, { once: true });
    input.addEventListener('input', stop, { once: true });
  }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && input.offsetParent !== null) {
      e.preventDefault();
      input.focus();
    }
  });
})();
