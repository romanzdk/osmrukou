// Role i skrytí přidává až skript: bez něj zůstanou všechny ukázky pod sebou.
(() => {
  const list = document.querySelector('.ukazky-volba');
  if (!list) return;
  const tabs = [...list.querySelectorAll('button')];
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const select = i => tabs.forEach((t, j) => {
    t.setAttribute('aria-selected', i === j);
    t.tabIndex = i === j ? 0 : -1;
    panels[j].hidden = i !== j;
  });
  list.setAttribute('role', 'tablist');
  tabs.forEach((t, i) => {
    t.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', t.id);
    t.addEventListener('click', () => {
      select(i);
      // Na telefonu se lišta posouvá, vybraná záložka má zůstat celá vidět.
      list.scrollTo({ left: t.offsetLeft - list.offsetLeft - (list.clientWidth - t.offsetWidth) / 2 });
    });
    t.addEventListener('keydown', e => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const next = tabs[(n + tabs.length) % tabs.length];
      next.click();
      next.focus();
    });
  });
  select(0);
  list.hidden = false;
})();
