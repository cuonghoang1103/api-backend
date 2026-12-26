// chay/2-kiem-cache-header-en.mjs — Verify Cache-Control rules for Next.js behind Cloudflare
function auditPolicy(label, routes) {
  console.log(label + ':');
  let issues = 0;
  for (const r of routes) {
    const cc = r.cacheControl.toLowerCase();
    let status = 'PASS';
    let note = '';
    if (r.kind === 'html') {
      if (cc.includes('s-maxage') || (cc.includes('max-age=') && !cc.includes('max-age=0'))) {
        status = 'FAIL';
        note = 'HTML cached at CDN -> stale chunk 404 after deploy';
        issues++;
      } else {
        note = 'always revalidated -> matches current container';
      }
    } else if (r.kind === 'hashed') {
      if (cc.includes('immutable') && cc.includes('31536000')) {
        note = 'cached 1 year safely (filename has content hash)';
      } else {
        status = 'WARN';
        note = 'missing immutable 1-year cache on hashed asset';
        issues++;
      }
    } else if (r.kind === 'api') {
      if (cc.includes('no-store')) {
        note = 'never cached by proxy or browser';
      } else {
        status = 'FAIL';
        note = 'dynamic API response must use no-store';
        issues++;
      }
    }
    console.log(`  ${r.path.padEnd(32)} ${status.padEnd(5)} ${note}`);
  }
  console.log(`  -> issues found: ${issues}`);
}

auditPolicy('BEFORE (blanket Cloudflare Cache Everything)', [
  { path: '/checkout', kind: 'html', cacheControl: 'public, s-maxage=3600' },
  { path: '/_next/static/chunks/app-8f3c.js', kind: 'hashed', cacheControl: 'public, max-age=3600' },
  { path: '/api/health', kind: 'api', cacheControl: 'public, max-age=60' },
]);

auditPolicy('AFTER (split policy: bypass HTML/API, immutable hashed chunks)', [
  { path: '/checkout', kind: 'html', cacheControl: 'private, no-cache, must-revalidate' },
  { path: '/_next/static/chunks/app-8f3c.js', kind: 'hashed', cacheControl: 'public, max-age=31536000, immutable' },
  { path: '/api/health', kind: 'api', cacheControl: 'no-store' },
]);
