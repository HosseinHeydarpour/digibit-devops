// BE-013: run the media backfill endpoint on one environment and print the
// before/after size and dimension report. Default is a dry run; pass --apply to
// write files and update references. Uses the same admin credentials as the
// other content scripts in this folder. Secrets are never printed.
//
// Usage: node backfill-media.mjs <staging|prod> [--apply]
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
const apply = process.argv.includes('--apply');

if (!['staging', 'prod'].includes(target)) {
  console.error('usage: node backfill-media.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const accessPath = path.join(import.meta.dirname, '..', 'access.env');
const access = Object.fromEntries(
  fs
    .readFileSync(accessPath, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith('#') && line.includes('='))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);

const base = target === 'staging' ? 'https://staging.digibitshop.ir' : 'https://digibitshop.ir';
const email = access[target === 'staging' ? 'STAGING_ADMIN_EMAIL' : 'PROD_ADMIN_EMAIL'];
const password = access[target === 'staging' ? 'STAGING_ADMIN_PASSWORD' : 'PROD_ADMIN_PASSWORD'];

if (!email || !password) {
  console.error(`missing ${target} admin credentials in access.env`);
  process.exit(1);
}

const login = await fetch(`${base}/api/v1/auth/admin/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, password }),
});

if (!login.ok) {
  console.error(`login failed: ${login.status}`);
  process.exit(1);
}

const cookie = login.headers
  .getSetCookie()
  .map((value) => value.split(';')[0])
  .join('; ');

const response = await fetch(`${base}/api/v1/media/backfill?apply=${apply}`, {
  method: 'POST',
  headers: {
    cookie,
    'x-requested-with': 'XMLHttpRequest',
  },
});

if (!response.ok) {
  console.error(`backfill failed: ${response.status} ${(await response.text()).slice(0, 300)}`);
  process.exit(1);
}

const report = await response.json();

console.log(
  JSON.stringify({
    target,
    apply: report.apply,
    total: report.total,
    processed: report.processed,
    skipped: report.skipped,
    failed: report.failed,
    beforeBytes: report.beforeBytes,
    afterOriginalBytes: report.afterOriginalBytes,
    variantBytes: report.variantBytes,
  }),
);

for (const row of report.rows ?? []) {
  if (row.status === 'failed' || row.status === 'missing-file') {
    console.log(`${row.status}: ${row.url} ${row.error ?? ''}`);
    continue;
  }

  const variants = (row.variants ?? [])
    .map((variant) => `${variant.width}w=${variant.bytes}`)
    .join(' ');
  console.log(
    `${row.status}: ${row.oldUrl} -> ${row.newUrl ?? row.url} ` +
      `${row.before.width}x${row.before.height}/${row.before.bytes}B -> ` +
      `${row.after.width}x${row.after.height}/${row.after.bytes}B ${variants}`,
  );
}
