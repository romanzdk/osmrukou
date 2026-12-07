// Address is split so scrapers reading the HTML/JS source don't get it as plain text.
const parts = ['chci', 'osmrukou.cz'];

// Read from the URL only (no storage), so it needs no consent under the cookie rules.
const z = (new URLSearchParams(location.search).get('z') || '').toLowerCase();
const source = /^[a-z0-9-]{1,30}$/.test(z) ? z : '';

export function mailHref(subject) {
  const s = source ? `${subject} (z: ${source})` : subject;
  return `mailto:${parts.join('@')}?subject=${encodeURIComponent(s)}`;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('.js-mail');
  if (el) window.location.href = mailHref(el.dataset.subject || 'Osm rukou');
});

document.querySelectorAll('.js-mail-addr').forEach((a) => {
  a.href = `mailto:${parts.join('@')}`;
  a.textContent = parts.join('@');
  a.closest('[hidden]')?.removeAttribute('hidden');
});
