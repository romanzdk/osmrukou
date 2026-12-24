const origin = 'https://osmrukou.cz';
const services = new Map([
  ['faktury', 'Faktury do tabulky'],
  ['soubory', 'Úklid souborů'],
  ['skoleni-ai', 'Školení AI'],
  ['asistent', 'AI asistent'],
  ['zapisy', 'Zápisy ze schůzek'],
  ['poptavky', 'Nevyřízené poptávky'],
  ['partneri', 'Partnerská spolupráce'],
  ['checklist', 'Checklist']
]);
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};
const response = status => new Response(null, { status, headers });

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/poptavka') return response(404);
    if (request.headers.get('Origin') !== origin) return response(403);
    if (request.method === 'OPTIONS') return response(204);
    if (request.method !== 'POST') return response(405);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return response(415);
    if (Number(request.headers.get('Content-Length')) > 12000) return response(413);

    const key = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!(await env.LIMIT.limit({ key })).success) return response(429);

    const decoder = new TextDecoder();
    let raw = '';
    for await (const chunk of request.body || []) {
      raw += decoder.decode(chunk, { stream: true });
      if (raw.length > 12000) return response(413);
    }
    let data;
    try { data = JSON.parse(raw + decoder.decode()); } catch { return response(400); }
    const { email, message, source = '', service = '', website } = data || {};
    if (website || typeof email !== 'string' || email.length > 254 ||
        !/^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
        typeof message !== 'string' || !message.trim() || message.length > 1500 ||
        typeof source !== 'string' || !/^[a-z0-9-]{0,30}$/.test(source) ||
        typeof service !== 'string' || (service && !services.has(service))) return response(400);

    const serviceLabel = service ? services.get(service) : '';
    try {
      await env.EMAIL.send({
        from: 'chci@osmrukou.cz',
        to: env.TO,
        replyTo: email,
        subject: 'Osm rukou – formulář' + (serviceLabel ? ' – ' + serviceLabel : '') + (source ? ' (z: ' + source + ')' : ''),
        text: 'Kontakt: ' + email + (serviceLabel ? '\nSlužba: ' + serviceLabel : '') + '\n\n' + message.trim()
      });
    } catch {
      return response(502);
    }
    return response(204);
  }
};
