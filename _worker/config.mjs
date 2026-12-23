import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const to = readFileSync(0, 'utf8').trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error('Zadejte ověřenou cílovou adresu.');
mkdirSync('.wrangler', { recursive: true });
writeFileSync('.wrangler/form.json', JSON.stringify({
  name: 'osmrukou-kontakt',
  main: '../_worker/form.mjs',
  compatibility_date: '2026-06-01',
  workers_dev: true,
  preview_urls: false,
  vars: { TO: to },
  send_email: [{ name: 'EMAIL', destination_address: to }],
  ratelimits: [{ name: 'LIMIT', namespace_id: '238125', simple: { limit: 4, period: 60 } }]
}), { mode: 0o600 });
