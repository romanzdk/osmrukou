(() => {
  const menu = document.querySelector('.nav-menu');
  if (!menu) return;
  const close = () => { menu.open = false; };
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { close(); menu.querySelector('summary').focus(); } });
})();
