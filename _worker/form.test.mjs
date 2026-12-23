import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './form.mjs';

const origin = 'https://osmrukou.cz';
const sample = { email: 'dilna@example.org', message: 'Chceme přehled poptávek.', source: 'partner-web' };
async function submit(data, options = {}) {
  const sent = [];
  const env = {
    TO: 'owner@example.net',
    LIMIT: { limit: async () => ({ success: !options.blocked }) },
    EMAIL: { send: async mail => {
      if (options.fail) throw new Error('delivery failed');
      sent.push(mail);
    } }
  };
  const request = new Request('https://worker.example/poptavka', {
    method: options.method || 'POST',
    headers: { origin: options.origin || origin, 'content-type': options.type || 'application/json' },
    body: options.method ? undefined : JSON.stringify(data)
  });
  const result = await worker.fetch(request, env);
  return { sent, result };
}

test('přepošle text jen majiteli, zdroj rozliší v předmětu', async () => {
  const { sent, result } = await submit({ ...sample, to: 'elsewhere@example.org' });
  assert.equal(result.status, 204);
  assert.equal(result.headers.get('access-control-allow-origin'), origin);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'owner@example.net');
  assert.equal(sent[0].replyTo, sample.email);
  assert.match(sent[0].subject, /partner-web/);
  assert.ok(sent[0].text.includes(sample.message));
});

test('povolí preflight, odmítne cizí původ, chybná data a spam', async () => {
  assert.equal((await submit({}, { method: 'OPTIONS' })).result.status, 204);
  for (const [data, options, status] of [
    [sample, { origin: 'https://example.net' }, 403], [sample, { method: 'GET' }, 405],
    [sample, { type: 'text/plain' }, 415], [sample, { blocked: true }, 429],
    [{ ...sample, email: 'a@a.cz\r\nBcc:x@y.cz' }, {}, 400],
    [{ ...sample, message: '   ' }, {}, 400], [{ ...sample, message: 'a'.repeat(1501) }, {}, 400],
    [{ ...sample, website: 'bot' }, {}, 400], [{ ...sample, source: 'fb\nnew' }, {}, 400],
    [{ ...sample, message: 'a'.repeat(13000) }, {}, 413], [null, {}, 400]
  ]) {
    const { sent, result } = await submit(data, options);
    assert.equal(result.status, status);
    assert.equal(sent.length, 0);
  }
});

test('chyba při doručení nevrací úspěch', async () => {
  assert.equal((await submit(sample, { fail: true })).result.status, 502);
});
