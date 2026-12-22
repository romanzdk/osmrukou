// Na počítači záložky, na telefonu posuvník. Bez skriptu zůstanou všechny ukázky vidět.
(() => {
  const mq = matchMedia('(max-width: 640px)');
  const list = document.querySelector('.ukazky-volba');
  const track = document.querySelector('.ukazky-karty');
  const nav = document.querySelector('.ukazky-posun');
  const pos = nav.querySelector('.ukazky-pozice');
  const [prev, next] = nav.querySelectorAll('button');
  const tabs = [...list.querySelectorAll('button')];
  const panels = [...track.children];
  let active = 0;

  const select = i => {
    active = i;
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', i === j);
      t.tabIndex = i === j ? 0 : -1;
      panels[j].hidden = i !== j;
    });
  };
  list.setAttribute('role', 'tablist');
  tabs.forEach((t, i) => {
    t.setAttribute('role', 'tab');
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const j = (n + tabs.length) % tabs.length;
      select(j);
      tabs[j].focus();
    });
  });

  const step = () => panels[1].offsetLeft - panels[0].offsetLeft;
  const update = () => {
    // Poslední karta se nedá dorazit k levému okraji, proto rozhoduje i konec posunu.
    active = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4
      ? panels.length - 1 : Math.round(track.scrollLeft / step());
    const text = `${active + 1} z ${panels.length}`;
    if (pos.textContent !== text) pos.textContent = text;
    prev.disabled = active === 0;
    next.disabled = active === panels.length - 1;
  };
  const go = (i, behavior) => track.scrollTo({ left: i * step(), behavior });
  [prev, next].forEach(b => b.addEventListener('click', () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    go(active + Number(b.dataset.krok), calm ? 'auto' : 'smooth');
  }));
  track.addEventListener('scroll', () => { if (mq.matches) update(); }, { passive: true });

  const apply = () => {
    const phone = mq.matches;
    list.hidden = phone;
    nav.hidden = !phone;
    panels.forEach((p, i) => {
      if (phone) {
        p.hidden = false;
        p.removeAttribute('role');
        p.removeAttribute('aria-labelledby');
      } else {
        p.setAttribute('role', 'tabpanel');
        p.setAttribute('aria-labelledby', tabs[i].id);
      }
    });
    if (phone) {
      track.tabIndex = 0;
      track.setAttribute('role', 'group');
      track.setAttribute('aria-label', 'Ukázky ze zakázek');
      go(active, 'auto');
      update();
    } else {
      ['tabindex', 'role', 'aria-label'].forEach(a => track.removeAttribute(a));
      select(active);
    }
  };
  mq.addEventListener('change', apply);
  apply();
})();
