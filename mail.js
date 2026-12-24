// Read from the URL only (no storage), so it needs no consent under the cookie rules.
const z = (new URLSearchParams(location.search).get('z') || '').toLowerCase();
export const source = /^[a-z0-9-]{1,30}$/.test(z) ? z : '';

if (source) {
  document.querySelectorAll('a[data-zdroj], a[href="./#sluzby-rozcestnik"]').forEach((link) => {
    const params = new URLSearchParams(link.search);
    params.set('z', source);
    link.search = '?' + params.toString();
  });
}

export function mailHref(subject) {
  const s = source ? `${subject} (z: ${source})` : subject;
  return `mailto:chci@osmrukou.cz?subject=${encodeURIComponent(s)}`;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('.js-mail');
  if (!el) return;
  e.preventDefault();
  window.location.href = mailHref(el.dataset.subject || 'Osm rukou');
});

document.querySelectorAll('.js-copy').forEach((b) => {
  if (!navigator.clipboard) return;
  const label = b.textContent;
  let resetTimer = 0;
  b.hidden = false;
  b.addEventListener('click', async () => {
    let message = 'Zkopírováno';
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { message = 'Nešlo zkopírovat'; }
    clearTimeout(resetTimer);
    b.textContent = message;
    const status = document.getElementById('copy-status');
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = message; });
    resetTimer = setTimeout(() => { b.textContent = label; }, 2500);
  });
});
