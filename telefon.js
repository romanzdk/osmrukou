// Bez skriptu zůstane všechno rozbalené a ukázky jdou posouvat prstem.
(() => {
  const mq = matchMedia('(max-width: 640px)');

  const heads = [...document.querySelectorAll('[data-sbalit]')].map(h => {
    const body = document.getElementById(h.dataset.sbalit);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sbalit';
    btn.setAttribute('aria-controls', body.id);
    const set = open => { btn.setAttribute('aria-expanded', open); body.hidden = !open; };
    btn.addEventListener('click', () => set(body.hidden));
    return { h, body, btn, set };
  });

  const demos = document.querySelector('.demos');
  const nav = document.querySelector('.demo-nav');
  const cards = [...demos.children];
  const pos = nav.querySelector('.demo-pozice');
  const buttons = [...nav.querySelectorAll('button')];
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  // Poslední karta se nedá dorazit k levému okraji, proto rozhoduje i konec posunu.
  const current = () => demos.scrollLeft + demos.clientWidth >= demos.scrollWidth - 4
    ? cards.length - 1 : Math.round(demos.scrollLeft / step());
  const update = () => {
    const i = current(), text = `${i + 1} z ${cards.length}`;
    if (pos.textContent !== text) pos.textContent = text;
    buttons[0].disabled = i === 0;
    buttons[1].disabled = i === cards.length - 1;
  };
  buttons.forEach(b => b.addEventListener('click', () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    demos.scrollTo({ left: (current() + Number(b.dataset.krok)) * step(), behavior: calm ? 'auto' : 'smooth' });
  }));
  demos.addEventListener('scroll', () => { if (mq.matches) update(); }, { passive: true });

  const privacy = document.getElementById('soukromi-obsah');
  const intro = document.querySelector('#soukromi .sub');
  const apply = () => {
    // Na široké obrazovce patří úvod do levého sloupce s nadpisem.
    if (privacy && intro) {
      if (mq.matches) privacy.prepend(intro);
      else privacy.previousElementSibling.append(intro);
    }
    heads.forEach(({ h, body, btn, set }) => {
      if (mq.matches) {
        btn.append(...h.childNodes);
        h.append(btn);
        set('otevrene' in h.dataset);
      } else if (btn.isConnected) {
        h.append(...btn.childNodes);
        btn.remove();
        body.hidden = false;
      }
    });
    nav.hidden = !mq.matches;
    if (mq.matches) { demos.tabIndex = 0; update(); } else demos.removeAttribute('tabindex');
  };
  mq.addEventListener('change', apply);
  apply();
})();
