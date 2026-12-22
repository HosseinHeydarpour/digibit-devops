// Fix the three product slugs that were added after the 2026-12-17 product SEO
// pass and still use Persian transliteration. Slug changes go through the admin
// API so SlugRedirect records the old URL as a 301 to the new one.
//
// Usage: node fix-broken-product-slugs-2026-12-22.mjs <staging|prod> [--apply]
//
// Dry-run is the default. Re-running after a successful apply changes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGETS = { staging: 'https://staging.digibitshop.ir', prod: 'https://digibitshop.ir' };
const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const apply = args.includes('--apply');

if (!TARGETS[target]) {
  console.error('usage: node fix-broken-product-slugs-2026-12-22.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const FIXES = [
  {
    oldSlug: 'charger-dyvary-fst-tk-pvrt-w-samsung-mdl-ep-ta-sfyd',
    slug: 'samsung-ep-ta200-15w-charger-white',
  },
  {
    oldSlug: 'cable-aux-sda-verity-vryty-mdl-cb-3119-mtrazh-1-mtr',
    slug: 'verity-cb3119-aux-cable-1m',
  },
  {
    oldSlug: 'cable-aux-sda-verity-vryty-mdl-cb-3145-mtrazh-1-mtr',
    slug: 'verity-cb3145-aux-cable-1m',
  },
];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const seenSlugs = new Set();
for (const fix of FIXES) {
  if (!slugPattern.test(fix.slug) || fix.slug.length >= 60) {
    console.error(`invalid desired slug: ${fix.slug}`);
    process.exit(1);
  }
  if (seenSlugs.has(fix.slug)) {
    console.error(`duplicate desired slug: ${fix.slug}`);
    process.exit(1);
  }
  seenSlugs.add(fix.slug);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const accessPath = path.join(here, '..', 'access.env');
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
const email = access[target === 'staging' ? 'STAGING_ADMIN_EMAIL' : 'PROD_ADMIN_EMAIL'];
const password = access[target === 'staging' ? 'STAGING_ADMIN_PASSWORD' : 'PROD_ADMIN_PASSWORD'];
if (!email || !password) {
  console.error(`missing ${target} admin credentials in access.env`);
  process.exit(1);
}

const base = TARGETS[target];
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

function camelize(value) {
  if (Array.isArray(value)) return value.map(camelize);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key.charAt(0).toLowerCase() + key.slice(1),
      camelize(item),
    ]),
  );
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(method, route, body) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(`${base}${route}`, {
      method,
      headers: {
        cookie,
        'x-requested-with': 'XMLHttpRequest',
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await sleep((Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 30) * 1000);
      continue;
    }
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${method} ${route} -> ${response.status}: ${text.slice(0, 300)}`);
    }
    const text = await response.text();
    return text ? camelize(JSON.parse(text)) : null;
  }
  throw new Error(`${method} ${route} -> rate limited`);
}

async function fetchAllProducts() {
  const items = [];
  for (let page = 1; page <= 10; page += 1) {
    const body = await api('GET', `/api/v1/products?includeInactive=true&page=${page}&pageSize=48`);
    items.push(...(body?.items ?? []));
    if (items.length >= (body?.total ?? 0)) break;
  }
  return items;
}

async function checkPage(route) {
  const response = await fetch(`${base}${route}`, { redirect: 'manual' });
  return { status: response.status, location: response.headers.get('location') ?? '' };
}

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'}`);

const products = await fetchAllProducts();
const plans = [];
const missing = [];

for (const fix of FIXES) {
  const product = products.find((row) => row.slug === fix.oldSlug || row.slug === fix.slug);
  if (!product) {
    missing.push(fix.oldSlug);
    continue;
  }
  const duplicate = products.find((row) => row.id !== product.id && row.slug === fix.slug);
  if (duplicate) {
    console.error(`${fix.slug} is already used by product ${duplicate.id}`);
    process.exit(1);
  }
  const detail = await api('GET', `/api/v1/products/${product.id}`);
  plans.push({ fix, product: detail, changes: detail.slug === fix.slug ? [] : ['slug'] });
}

if (missing.length > 0) {
  console.log(`missing (${missing.length}): ${missing.join(', ')}`);
  if (apply) {
    console.error('refusing to apply while any target product is missing');
    process.exit(1);
  }
}

let applied = 0;
let unchanged = 0;
for (const { fix, product, changes } of plans) {
  if (changes.length === 0) {
    console.log(`same   ${product.slug}`);
    unchanged += 1;
    continue;
  }
  console.log(`update ${product.slug} -> ${fix.slug} [slug]`);
  if (!apply) continue;
  await api('PUT', `/api/v1/products/${product.id}`, {
    name: product.name,
    slug: fix.slug,
    description: product.description ?? '',
    categoryId: product.categoryId,
    brandId: product.brandId ?? null,
    isActive: product.isActive ?? product.status === 'published',
    status: product.status ?? 'published',
    seoTitle: product.seoTitle ?? '',
    seoDescription: product.seoDescription ?? '',
  });
  applied += 1;
}

if (apply) {
  let failed = 0;
  for (const fix of FIXES) {
    const fresh = await api('GET', `/api/v1/products/${fix.slug}`);
    const oldPage = await checkPage(`/product/${fix.oldSlug}`);
    const newPage = await checkPage(`/product/${fix.slug}`);
    const redirectOk = oldPage.status === 301 && oldPage.location.includes(`/product/${fix.slug}`);
    const newOk = newPage.status === 200 && fresh?.slug === fix.slug;
    console.log(
      `verified ${fix.oldSlug} -> ${fix.slug} old=${oldPage.status} new=${newPage.status} redirect=${redirectOk}`,
    );
    if (!redirectOk || !newOk) failed += 1;
  }
  const sitemap = await fetch(`${base}/sitemap.xml`).then((response) => response.text());
  for (const fix of FIXES) {
    const hasNew = sitemap.includes(`/product/${fix.slug}</loc>`);
    const hasOld = sitemap.includes(`/product/${fix.oldSlug}</loc>`);
    console.log(`sitemap ${fix.slug}: new=${hasNew} old=${hasOld}`);
    if (!hasNew || hasOld) failed += 1;
  }
  if (failed > 0) {
    console.error(`verification failed for ${failed} checks`);
    process.exit(1);
  }
}

console.log(
  `summary target=${target} mode=${apply ? 'apply' : 'dry-run'} planned=${plans.filter((plan) => plan.changes.length > 0).length} applied=${applied} unchanged=${unchanged} missing=${missing.length}`,
);
