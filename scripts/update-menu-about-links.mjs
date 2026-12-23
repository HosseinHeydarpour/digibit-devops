// Rewrite stored header/footer links that still point at the old /page/about
// address to the canonical /about path. Idempotent; dry-run by default.
//
// Usage: node update-menu-about-links.mjs <staging|prod> [--apply]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const target = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
const apply = process.argv.includes('--apply');

const TARGETS = {
  staging: {
    base: 'https://staging.digibitshop.ir',
    emailKey: 'STAGING_ADMIN_EMAIL',
    passwordKey: 'STAGING_ADMIN_PASSWORD',
  },
  prod: {
    base: 'https://digibitshop.ir',
    emailKey: 'PROD_ADMIN_EMAIL',
    passwordKey: 'PROD_ADMIN_PASSWORD',
  },
};

if (!TARGETS[target]) {
  console.error('usage: node update-menu-about-links.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const access = Object.fromEntries(
  fs
    .readFileSync(path.join(here, '..', 'access.env'), 'utf8')
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith('#') && line.includes('='))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);

const config = TARGETS[target];
const login = await fetch(`${config.base}/api/v1/auth/admin/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    email: access[config.emailKey],
    password: access[config.passwordKey],
  }),
});
if (!login.ok) {
  console.error(`login failed: ${login.status}`);
  process.exit(1);
}
const cookie = login.headers
  .getSetCookie()
  .map((value) => value.split(';')[0])
  .join('; ');

async function api(method, route, body) {
  const response = await fetch(`${config.base}${route}`, {
    method,
    headers: {
      cookie,
      'x-requested-with': 'XMLHttpRequest',
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${method} ${route} -> ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const rewrite = (href) => (href === '/page/about' ? '/about' : href);

const layout = await api('GET', '/api/v1/admin/menus');
let changed = 0;
const header = (layout?.header?.items ?? []).map((item) => {
  const next = rewrite(item.href);
  if (next !== item.href) changed += 1;
  return { ...item, href: next };
});
const columns = (layout?.footer?.columns ?? []).map((column) => ({
  ...column,
  links: (column.links ?? []).map((link) => {
    const next = rewrite(link.href);
    if (next !== link.href) changed += 1;
    return { ...link, href: next };
  }),
}));

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'} links=${changed}`);
if (changed > 0 && apply) {
  await api('PUT', '/api/v1/admin/menus', {
    header: { items: header },
    footer: { columns, texts: layout?.footer?.texts ?? null },
  });
  console.log(`applied ${target}: ${changed} link(s) rewritten`);
}
