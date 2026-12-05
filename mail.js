// Address is split so scrapers reading the HTML/JS source don't get it as plain text.
const parts = ['chci', 'osmrukou.cz'];

export function openMail(subject) {
  window.location.href = `mailto:${parts.join('@')}?subject=${encodeURIComponent(subject)}`;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('.js-mail');
  if (el) openMail(el.dataset.subject || 'Osm rukou');
});

document.querySelectorAll('.js-mail-addr').forEach((a) => {
  a.href = `mailto:${parts.join('@')}`;
  a.textContent = parts.join('@');
  a.closest('[hidden]')?.removeAttribute('hidden');
});
