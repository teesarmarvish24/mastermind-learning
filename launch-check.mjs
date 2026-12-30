#!/usr/bin/env node
// Launch Shield checker. Looks at YOUR OWN website from outside. It only reads pages.
// Use: node launch-check.mjs https://example.com
const base = process.argv[2];
if (!base || !/^https?:\/\//.test(base)) {
  console.log('Use: node launch-check.mjs https://your-site.com'); process.exit(2);
}
const root = new URL(base), local = ['localhost', '127.0.0.1'].includes(root.hostname);
let fails = 0, warns = 0;
const say = (kind, text, fix = '') => {
  if (kind === 'FAIL') fails++; if (kind === 'WARN') warns++;
  console.log(`${kind.padEnd(5)} ${text}${fix && kind !== 'PASS' ? `\n      Fix: ${fix}` : ''}`);
};
const get = async (path, opt = {}) => {
  try {
    const r = await fetch(new URL(path, root), { redirect: 'manual', signal: AbortSignal.timeout(15000), ...opt });
    return { status: r.status, headers: r.headers, body: await r.text() };
  } catch (e) { return { status: 0, headers: new Headers(), body: '', error: e.cause?.code ?? e.name }; }
};

let home = await get('/');
for (let i = 0; i < 3 && home.status >= 300 && home.status < 400; i++) {
  const to = new URL(home.headers.get('location'), root);
  if (to.hostname.replace(/^www\./, '') !== root.hostname.replace(/^www\./, '')) break;
  root.href = to.href; home = await get(to.href);
}
if (home.status !== 200) { console.log(`Could not open the home page (${home.error ?? home.status}).`); process.exit(2); }
const h = home.headers;

// 1. Encrypted connection
if (!local) {
  if (root.protocol !== 'https:') say('FAIL', 'Site is not using https', 'Turn on https at the host.');
  const plain = await get(`http://${root.host}/`);
  const sent = plain.headers.get('location') ?? '';
  if (plain.status === 0 || (plain.status >= 300 && plain.status < 400 && sent.startsWith('https:'))) say('PASS', 'http is sent to https');
  else say('FAIL', 'http is not sent to https', 'Redirect every http address to https.');
  h.get('strict-transport-security') ? say('PASS', 'Browsers are told to stay on https') : say('WARN', 'Strict-Transport-Security is missing', 'Add it once https works everywhere.');
}

// 2. Protective headers
const csp = h.get('content-security-policy') ?? '';
csp ? say('PASS', 'Content-Security-Policy is set') : say('FAIL', 'Content-Security-Policy is missing', 'Allow scripts only from places you use.');
if (/script-src[^;]*'unsafe-eval'/.test(csp)) say('WARN', "Policy allows 'unsafe-eval'", 'Remove it on the live site.');
/nosniff/i.test(h.get('x-content-type-options') ?? '') ? say('PASS', 'File types are not guessed') : say('FAIL', 'X-Content-Type-Options is missing', 'Set it to nosniff.');
/frame-ancestors/.test(csp) || h.get('x-frame-options') ? say('PASS', 'Other sites cannot frame yours') : say('FAIL', 'Site can be framed by others', "Add frame-ancestors 'none' to the policy.");
h.get('referrer-policy') ? say('PASS', 'Referrer-Policy is set') : say('WARN', 'Referrer-Policy is missing', 'Use strict-origin-when-cross-origin.');
h.get('x-powered-by') ? say('WARN', `Tells visitors it runs on ${h.get('x-powered-by')}`, 'Turn off the X-Powered-By header.') : say('PASS', 'Framework name is not announced');
const cross = await get('/', { headers: { origin: 'https://evil.example' } });
const allow = cross.headers.get('access-control-allow-origin');
if (allow === 'https://evil.example') say('FAIL', 'Any website may read replies (CORS)', 'List only your own addresses.');
else say('PASS', 'Replies are not opened to every website');

// 3. Files that must never be public
const files = [['/.env', /^[A-Z][A-Z0-9_]*\s*=/m], ['/.env.local', /^[A-Z][A-Z0-9_]*\s*=/m], ['/.env.production', /^[A-Z][A-Z0-9_]*\s*=/m],
  ['/.git/config', /\[core\]/], ['/.git/HEAD', /^ref: /], ['/backup.sql', /CREATE TABLE|INSERT INTO/i], ['/package.json', /"dependencies"/]];
const open = (await Promise.all(files.map(async ([f, sign]) => { const r = await get(f); return r.status === 200 && sign.test(r.body) && f; }))).filter(Boolean);
open.length ? say('FAIL', `Private files are public: ${open.join(', ')}`, 'Remove them, then REPLACE every key they held.') : say('PASS', 'No private files found at the usual addresses');

// 4. Secrets and maps inside the browser code
const scripts = [...home.body.matchAll(/<script[^>]+src=["']([^"']+)/g)].map(m => new URL(m[1], root)).filter(u => u.host === root.host).slice(0, 40);
const code = await Promise.all(scripts.map(async u => ({ u, body: (await get(u.href)).body })));
const secret = [['Paystack or Stripe secret key', /\bsk_(live|test)_[A-Za-z0-9]{16,}/], ['Supabase secret key', /\bsb_secret_[A-Za-z0-9_-]{16,}/],
  ['AWS key', /\bAKIA[0-9A-Z]{16}\b/], ['Private key', /-----BEGIN (RSA |EC )?PRIVATE KEY-----/], ['AI service key', /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{24,}/],
  ['Email service key', /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{12,}/], ['Database address with password', /postgres(ql)?:\/\/[^\s"':]+:[^\s"'@]+@/]];
const service = t => [...t.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)].some(m => { try { return JSON.parse(Buffer.from(m[1], 'base64url')).role === 'service_role'; } catch { return false; } });
const found = new Set();
for (const t of [home.body, ...code.map(c => c.body)]) {
  for (const [name, re] of secret) if (re.test(t)) found.add(name);
  if (service(t)) found.add('Supabase service key');
}
found.size ? say('FAIL', `Secret in browser code: ${[...found].join(', ')}`, 'Replace the key now, then move it to the server.') : say('PASS', `No known secret pattern in ${scripts.length} script files`);
const maps = (await Promise.all(code.slice(0, 8).map(async c => (await get(c.u.href.split('?')[0] + '.map')).body.startsWith('{"version"')))).filter(Boolean).length;
maps ? say('WARN', 'Original source code can be downloaded (source maps)', 'Turn off public source maps.') : say('PASS', 'Source maps are not public');

// 5. Pages that must be closed, and pages that must not exist
for (const p of ['/admin', '/dashboard', '/api/users', '/api/admin']) {
  const r = await get(p);
  if (r.status === 200 && !/password|sign in|log in/i.test(r.body)) say('WARN', `${p} opens without signing in`, 'Check by hand that it shows nothing private.');
}
const lost = await get('/this-page-does-not-exist-9x7');
lost.status === 404 ? say('PASS', 'Missing pages return a real 404') : say('FAIL', `Missing pages return ${lost.status}`, 'Return status 404.');
/at .+\(.+:\d+:\d+\)|Traceback|SQLSTATE/.test(lost.body) ? say('FAIL', 'Error pages show internal details', 'Turn off debug mode.') : say('PASS', 'Error page shows no internal details');

// 6. Cookies
const cookies = h.getSetCookie();
for (const c of cookies) {
  const name = c.split('=')[0];
  if (!local && !/;\s*secure/i.test(c)) say('FAIL', `Cookie ${name} is not Secure`, 'Add Secure.');
  if (!/;\s*samesite=/i.test(c)) say('WARN', `Cookie ${name} has no SameSite`, 'Set SameSite=Lax.');
}

// 7. Being found on Google
const head = home.body.split(/<\/head>/i)[0];
/<title>[^<]{5,}<\/title>/i.test(head) ? say('PASS', 'Home page has a title') : say('FAIL', 'Home page has no useful title', 'Give every page its own title.');
/name=["']description["']/i.test(head) ? say('PASS', 'Home page has a description') : say('WARN', 'No description', 'Write one for each page.');
/rel=["']canonical["']/i.test(head) ? say('PASS', 'Main address is declared (canonical)') : say('WARN', 'No canonical address', 'Declare one address per page.');
/<html[^>]+lang=/i.test(home.body) ? say('PASS', 'Page language is declared') : say('WARN', 'No language on the page', 'Add lang to the html tag.');
/noindex/i.test(head.match(/<meta[^>]+robots[^>]*>/i)?.[0] ?? '') || /noindex/i.test(h.get('x-robots-tag') ?? '') ? say('FAIL', 'Home page tells Google to stay away (noindex)', 'Remove noindex from public pages.') : say('PASS', 'Google is allowed on the home page');
const robots = await get('/robots.txt'), map = await get('/sitemap.xml');
/^\s*disallow:\s*\/\s*$/im.test(robots.body) && robots.status === 200 ? say('FAIL', 'robots.txt blocks a whole site', 'Check this is meant.') : say('PASS', 'robots.txt does not block the whole site');
map.status === 200 && /<(urlset|sitemapindex)/.test(map.body) ? say('PASS', 'Sitemap found') : say('WARN', 'No sitemap at /sitemap.xml', 'Add one with public pages only.');
if (/<loc>[^<]*\/(admin|account|checkout|order|staff)\b/i.test(map.body)) say('FAIL', 'Sitemap lists private pages', 'Remove them.');
home.body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length > 200 ? say('PASS', 'Page has real text before scripts run') : say('WARN', 'Almost no text without scripts', 'Render the words on the server.');

console.log(`\n${fails} to fix now, ${warns} to look at. This checks the outside only. Passing does not mean the site cannot be hacked.`);
process.exit(fails ? 1 : 0);
