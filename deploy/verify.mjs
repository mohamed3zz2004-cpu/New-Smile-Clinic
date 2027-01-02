// No credentials, writes or test bookings on the public site.
import assert from 'node:assert/strict';
const base = new URL(process.argv[2]);
const local = ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname);
assert(base.protocol === 'https:' || (local && base.protocol === 'http:'), 'HTTPS is required');
assert(!base.username && !base.password && base.pathname === '/' && !base.search && !base.hash);

async function check(path, expected = 200, options = {}) {
  const target = new URL(path, base);
  assert.equal(target.origin, base.origin);
  const res = await fetch(target, { ...options, redirect: 'error', signal: AbortSignal.timeout(30000) });
  assert.equal(res.status, expected, path + ' returned ' + res.status);
  return res;
}

const html = await (await check('/')).text();
assert(html.includes('id="root"'));
const js = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
const css = html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];
assert(js && css);
assert.match((await check(js)).headers.get('content-type'), /javascript/);
assert.match((await check(css)).headers.get('content-type'), /text\/css/);
assert.match((await check('/images/dr-tamer.jpg')).headers.get('content-type'), /image\/jpeg/);
assert.equal((await (await check('/api/health')).json()).status, 'online');
for (const path of ['/api/services', '/api/dentists']) {
  const {data} = await (await check(path)).json();
  assert(data.length, 'Empty catalog at ' + path);
}
for (const path of ['/api/patients', '/api/appointments', '/api/notifications/emails']) {
  await check(path, 401);
}
await check('/api/notifications/smtp/check', 401, {method: 'POST', headers: {Origin: base.origin}});
console.log('OK: web assets, backend, database, catalog and access checks at', base.origin);
