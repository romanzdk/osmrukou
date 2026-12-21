// Read from the URL only (no storage), so it needs no consent under the cookie rules.
const z = (new URLSearchParams(location.search).get('z') || '').toLowerCase();
const source = /^[a-z0-9-]{1,30}$/.test(z) ? z : '';

export function mailHref(subject) {
  const s = source ? `${subject} (z: ${source})` : subject;
  return `mailto:chci@osmrukou.cz?subject=${encodeURIComponent(s)}`;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('.js-mail');
  if (el) window.location.href = mailHref(el.dataset.subject || 'Osm rukou');
});

document.querySelectorAll('.js-copy').forEach((b) => {
  if (!navigator.clipboard) return;
  b.hidden = false;
  b.addEventListener('click', async () => {
    let message = 'Zkopírováno';
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { message = 'Nešlo zkopírovat'; }
    b.textContent = message;
    document.getElementById('copy-status').textContent = message;
  });
});
