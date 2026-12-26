// Invoked inside a Docker container on an internal network; never target production.
const base = 'http://127.0.0.1:3001';
const rows = [];
async function probe(check, path, options, expected) {
  try {
    const r = await fetch(base + path, { ...options, redirect: 'manual', signal: AbortSignal.timeout(12000) });
    rows.push({check, pass: expected(r), detail: 'HTTP ' + r.status});
  } catch (error) {
    rows.push({check, pass: false, detail: error.name});
  }
}
const denied = r => [401, 403].includes(r.status);
await probe('Health', '/api/health', {}, r => r.status === 200);
await probe('Anonymous contact records denied', '/api/contacts', {}, denied);
await probe('Anonymous admin identity denied', '/api/auth/me', {}, denied);
await probe('Anonymous logout denied', '/api/auth/logout', {method:'POST'}, denied);
await probe('Invalid contact rejected', '/api/contacts', {method:'POST', headers:{'Content-Type':'application/json'}, body:'{}'}, r => [400, 422].includes(r.status));
await probe('Untrusted origin not granted CORS', '/api/health', {headers:{Origin:'https://untrusted.invalid'}}, r => !r.headers.has('access-control-allow-origin'));
await probe('Trusted origin granted CORS', '/api/health', {headers:{Origin:'https://akshsystems.com'}}, r => r.headers.get('access-control-allow-origin') === 'https://akshsystems.com');
await probe('API cache prevention', '/api/health', {}, r => /no-store/i.test(r.headers.get('cache-control') || ''));
await probe('API framework disclosure disabled', '/api/health', {}, r => !r.headers.has('x-powered-by'));
console.log(JSON.stringify(rows));
