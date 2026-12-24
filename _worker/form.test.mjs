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

test('zachová kompatibilitu bez služby (obecný dotaz i bez zdroje)', async () => {
  for (const payload of [
    { email: sample.email, message: sample.message },
    { email: sample.email, message: sample.message, service: '' }
  ]) {
    const { sent, result } = await submit(payload);
    assert.equal(result.status, 204);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].subject, 'Osm rukou – formulář');
    assert.equal(sent[0].text, `Kontakt: ${sample.email}\n\n${sample.message}`);
  }

  const { sent, result } = await submit(sample);
  assert.equal(result.status, 204);
  assert.equal(sent[0].subject, 'Osm rukou – formulář (z: partner-web)');
  assert.equal(sent[0].text, `Kontakt: ${sample.email}\n\n${sample.message}`);
});

test('povolí jen serverové české popisky služeb a zachová vyhledatelný předmět i zdroj', async () => {
  const expected = [
    ['faktury', 'Faktury do tabulky'],
    ['soubory', 'Úklid souborů'],
    ['skoleni-ai', 'Školení AI'],
    ['asistent', 'AI asistent'],
    ['zapisy', 'Zápisy ze schůzek'],
    ['poptavky', 'Nevyřízené poptávky'],
    ['partneri', 'Partnerská spolupráce'],
    ['checklist', 'Checklist']
  ];

  for (const [service, label] of expected) {
    const withSource = await submit({ ...sample, service });
    assert.equal(withSource.result.status, 204, service);
    assert.equal(withSource.sent.length, 1);
    assert.ok(withSource.sent[0].subject.includes('Osm rukou – formulář'));
    assert.equal(withSource.sent[0].subject, `Osm rukou – formulář – ${label} (z: partner-web)`);
    assert.equal(
      withSource.sent[0].text,
      `Kontakt: ${sample.email}\nSlužba: ${label}\n\n${sample.message}`
    );

    const withoutSource = await submit({ email: sample.email, message: sample.message, service });
    assert.equal(withoutSource.result.status, 204, service);
    assert.equal(withoutSource.sent[0].subject, `Osm rukou – formulář – ${label}`);
    assert.equal(
      withoutSource.sent[0].text,
      `Kontakt: ${sample.email}\nSlužba: ${label}\n\n${sample.message}`
    );
  }
});

test('odmítne neplatnou nebo cizí službu včetně nepovolených typů a prototypových klíčů', async () => {
  for (const service of [
    'neznama',
    'FAKTURY',
    ' faktury',
    'faktury ',
    '   ',
    'faktury\r\nBcc: x@y.cz',
    'poptavky\nX-Inject: 1',
    'toString',
    '__proto__',
    'constructor',
    'hasOwnProperty',
    'valueOf',
    null,
    123,
    true,
    false,
    ['faktury'],
    { service: 'faktury' }
  ]) {
    const { sent, result } = await submit({ ...sample, service });
    assert.equal(result.status, 400, `service=${JSON.stringify(service)}`);
    assert.equal(sent.length, 0);
  }
});

test('poptavky.js pošle dataset.service a zachová source, kompatibilitu bez služby i ochranu soukromí', async t => {
  const prev = {
    location: globalThis.location,
    document: globalThis.document,
    FormData: globalThis.FormData,
    fetch: globalThis.fetch
  };
  t.after(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete globalThis[k];
      else globalThis[k] = v;
    }
  });

  let onSubmit;
  const button = { disabled: false };
  const status = { textContent: '', focused: false, focus() { this.focused = true; } };
  const form = {
    hidden: true,
    dataset: { service: 'faktury' },
    elements: { message: { focus() {} } },
    _fields: { email: sample.email, message: sample.message, website: '' },
    resetCalled: 0,
    querySelector(sel) { return sel === 'button' ? button : null; },
    addEventListener(type, fn) { if (type === 'submit') onSubmit = fn; },
    reset() { this.resetCalled++; }
  };

  const visited = [];
  globalThis.location = { search: '?z=Partner-Web', assign: url => visited.push(url) };
  globalThis.document = {
    querySelector(sel) { return sel === 'form' ? form : null; },
    querySelectorAll() { return []; },
    getElementById(id) { return id === 'stav' ? status : null; },
    addEventListener() {}
  };
  globalThis.FormData = class {
    constructor(target) { return Object.entries(target._fields); }
  };

  const requests = [];
  const sent = [];
  const env = {
    TO: 'owner@example.net',
    LIMIT: { limit: async () => ({ success: true }) },
    EMAIL: { send: async mail => { sent.push(mail); } }
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options, body: JSON.parse(options.body) });
    return worker.fetch(new Request(url, {
      method: options.method,
      headers: { origin, ...options.headers },
      body: options.body
    }), env);
  };

  await import('../poptavky.js');
  assert.equal(form.hidden, false);

  await onSubmit({ preventDefault() {} });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].options.referrerPolicy, 'no-referrer');
  assert.equal(requests[0].body.source, 'partner-web');
  assert.equal(requests[0].body.service, 'faktury');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].subject, 'Osm rukou – formulář – Faktury do tabulky (z: partner-web)');
  assert.deepEqual(visited, ['dekujeme.html']);
  assert.equal(form.resetCalled, 1);
  assert.equal(button.disabled, false);

  // Obecný formulář bez data-service nesmí posílat neplatnou službu a musí projít
  form.dataset = {};
  form._fields = { email: sample.email, message: sample.message, website: '' };
  await onSubmit({ preventDefault() {} });
  assert.equal(requests.length, 2);
  assert.equal('service' in requests[1].body, false);
  assert.equal(requests[1].body.source, 'partner-web');
  assert.equal(sent.length, 2);
  assert.equal(sent[1].subject, 'Osm rukou – formulář (z: partner-web)');
  assert.deepEqual(visited, ['dekujeme.html', 'dekujeme.html']);

  // Neplatná hodnota data-service se nepropíše do e-mailu a formulář zůstane viditelný
  form.dataset = { service: 'neznama' };
  await onSubmit({ preventDefault() {} });
  assert.equal(requests.length, 3);
  assert.equal(sent.length, 2);
  assert.equal(visited.length, 2);
  assert.equal(form.hidden, false);
  assert.match(status.textContent, /Zkontrolujte/);
});
