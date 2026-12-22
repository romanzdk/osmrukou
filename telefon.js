// Bez skriptu zůstanou části stránky rozbalené.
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

  const dalsi = document.querySelectorAll('#dalsi details');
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
    // Na telefonu se rozbaluje celý seznam najednou, ne každá položka zvlášť.
    dalsi.forEach(d => {
      d.open = mq.matches;
      d.firstElementChild.tabIndex = mq.matches ? -1 : 0;
    });
  };
  mq.addEventListener('change', apply);
  apply();
})();
