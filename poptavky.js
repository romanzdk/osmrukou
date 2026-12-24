import { source } from './mail.js';

const form = document.querySelector('form');
const status = document.getElementById('stav');
const button = form.querySelector('button');
const endpoint = 'https://osmrukou-kontakt.romanzdk.workers.dev/poptavka';

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  if (!data.message.trim()) {
    status.textContent = 'Napište prosím, s čím potřebujete pomoct.';
    form.elements.message.focus();
    return;
  }
  const service = form.dataset?.service?.trim() || '';
  const payload = { ...data, source };
  if (service) payload.service = service;
  else delete payload.service;
  button.disabled = true;
  status.textContent = 'Odesílám…';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const reply = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
      referrerPolicy: 'no-referrer'
    });
    if (reply.status === 204) {
      form.reset();
      status.textContent = 'Odesláno, děkuji.';
      // Vlastní adresa umožní spočítat odeslané dotazy v Cloudflare Web Analytics bez cookies.
      location.assign('dekujeme.html');
    } else if (reply.status === 400) {
      status.textContent = 'Zkontrolujte prosím e-mail a text zprávy.';
    } else if (reply.status === 429) {
      status.textContent = 'Příliš mnoho pokusů. Počkejte prosím minutu nebo napište na chci@osmrukou.cz.';
    } else {
      throw new Error();
    }
  } catch {
    status.textContent = 'Odeslání se nepodařilo potvrdit. Zprávu si můžete zkopírovat a poslat na chci@osmrukou.cz.';
  } finally {
    clearTimeout(timer);
    button.disabled = false;
    status.focus();
  }
});
form.hidden = false;
