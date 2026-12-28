// Invoked inside a Docker container on an internal network; never target production.
const base = 'http://127.0.0.1:3001';
const rows = [];
async function probe(check, path, options, expected) {
  try {
    const r = await fetch(base + path, { ...options, redirect: 'manual', signal: AbortSignal.timeout(12000) });
    rows.push({check, pass: await expected(r), detail: 'HTTP ' + r.status});
  } catch (error) {
    rows.push({check, pass: false, detail: error.name});
  }
}
const denied = r => [401, 403].includes(r.status);
await probe('Health', '/api/health', {}, r => r.status === 200);
await probe('Anonymous contact records denied', '/api/contacts', {}, denied);
await probe('Anonymous admin identity denied', '/api/auth/me', {}, denied);
await probe('Anonymous monitoring data denied', '/api/admin/monitoring', {headers:{'X-Aksh-Request':'1'}}, denied);
await probe('Anonymous logout denied', '/api/auth/logout', {method:'POST'}, denied);
let csrfHeaders = {};
await probe('Signed CSRF token issued with private cookie', '/api/csrf', {headers:{'X-Aksh-Request':'1'}}, async r => {
  const cookie = r.headers.get('set-cookie') || '', {token} = await r.json();
  csrfHeaders = {'X-Aksh-Request':'1','X-CSRF-Token':token,'Cookie':cookie.split(';')[0]};
  return r.status===200 && /^[a-f0-9]{64}$/.test(token) && /HttpOnly/i.test(cookie) &&
    /SameSite=Strict/i.test(cookie) && /Secure/i.test(cookie) && /__Host-aksh_csrf=/.test(cookie) && /no-store/i.test(r.headers.get('cache-control'));
});
await probe('Cross-origin CSRF token denied','/api/csrf',{headers:{'X-Aksh-Request':'1','Origin':'https://untrusted.invalid'}},r=>r.status===403);
await probe('Missing CSRF token denied', '/api/contacts', {method:'POST',headers:{'Content-Type':'application/json','X-Aksh-Request':'1'},body:'{}'},r=>r.status===403);
await probe('Invalid contact rejected', '/api/contacts', {method:'POST', headers:{'Content-Type':'application/json',...csrfHeaders}, body:'{}'}, r => [400, 422].includes(r.status));
await probe('Token without bound cookie denied','/api/contacts',{method:'POST',headers:{'Content-Type':'application/json','X-Aksh-Request':'1','X-CSRF-Token':csrfHeaders['X-CSRF-Token'] || ''},body:'{}'},r=>r.status===403);
await probe('Untrusted origin not granted CORS', '/api/health', {headers:{Origin:'https://untrusted.invalid'}}, r => !r.headers.has('access-control-allow-origin'));
await probe('Trusted origin granted CORS', '/api/health', {headers:{Origin:'https://akshsystems.com'}}, r => r.headers.get('access-control-allow-origin') === 'https://akshsystems.com');
await probe('API cache prevention', '/api/health', {}, r => /no-store/i.test(r.headers.get('cache-control') || ''));
await probe('API framework disclosure disabled', '/api/health', {}, r => !r.headers.has('x-powered-by'));
const strictPolicy = r => {
  const csp = r.headers.get('content-security-policy') || '';
  const directives = Object.fromEntries(csp.split(';').map(v => v.trim().split(/\s+/)).filter(v=>v[0]).map(([k,...values])=>[k,values]));
  return r.status === 200 && directives['default-src']?.includes("'self'") &&
    directives['script-src']?.includes("'self'") &&
    !directives['script-src'].some(v => ["'unsafe-inline'", "'unsafe-eval'", "*", "https:", "http:"].includes(v)) &&
    directives['script-src-attr']?.includes("'none'") &&
    ['img-src','connect-src','worker-src'].every(k=>directives[k]?.every(v=>!v.includes('*') && !['https:','http:','blob:'].includes(v))) &&
    !r.headers.has('content-security-policy-report-only');
};
for(const path of ['/', '/about', '/contact', '/services', '/admin']) {
  await probe('Enforced CSP ' + path, path, {}, strictPolicy);
}
await probe('Public HTML CORS restricted', '/about', {headers:{Origin:'https://untrusted.invalid'}}, r => r.headers.get('access-control-allow-origin') === 'https://akshsystems.com' && !r.headers.has('access-control-allow-credentials'));
await probe('Admin shell cache prevention', '/admin', {}, r => /no-store/i.test(r.headers.get('cache-control') || ''));
await probe('Admin direct HTML cache prevention', '/admin.html', {}, r => /no-store/i.test(r.headers.get('cache-control') || ''));
for(const path of ['/', '/contact']) {
  await probe('POST-only native form fallback ' + path, path, {}, async r => {
    const html = await r.text();
    const forms = html.match(/<form\b[^>]*>/gi) || [];
    return r.status===200 && forms.length>0 && forms.every(tag=>/\bmethod=["']post["']/i.test(tag));
  });
}


// Public forms do not use ambient authority; explicitly deny forged browser writes too.
for (const path of ['/api/contacts','/api/applications']) {
  for (const headers of [
    {'Content-Type':'application/json'},
    {'Content-Type':'application/json','X-Aksh-Request':'1','Origin':'https://untrusted.invalid'},
    {'Content-Type':'application/json','X-Aksh-Request':'1','Sec-Fetch-Site':'cross-site'},
  ]) await probe('Reject forged form write '+path,path,{method:'POST',headers,body:'{}'},r=>r.status===403);
}
for (const path of ['/','/about','/contact','/services']) {
  await probe('Public inline styles disallowed '+path,path,{},r=>!(r.headers.get('content-security-policy')||'').includes("'unsafe-inline'"));
}

console.log(JSON.stringify(rows));
