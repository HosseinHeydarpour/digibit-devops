// Fill the unique seoTitle and seoDescription of the three products whose slugs
// were fixed earlier on 2026-12-22. The values stay within the API caps (70/160)
// and are based only on facts already stored in each product's description.
//
// Usage: node fix-product-meta-2026-12-22.mjs <staging|prod> [--apply]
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
  console.error('usage: node fix-product-meta-2026-12-22.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const FIXES = [
  {
    slug: 'samsung-ep-ta200-15w-charger-white',
    seoTitle: 'شارژر دیواری سامسونگ EP-TA200 ۱۵ وات | دیجی‌بیت',
    seoDescription:
      'شارژر دیواری سامسونگ مدل EP-TA200 با توان حداکثر ۱۵ وات و فناوری Adaptive Fast Charging؛ خروجی فست 9V/1.67A، رنگ سفید، با تضمین اصالت و ارسال پست پیشتاز.',
  },
  {
    slug: 'verity-cb3119-aux-cable-1m',
    seoTitle: 'کابل AUX صدا وریتی CB 3119 یک متر | دیجی‌بیت',
    seoDescription:
      'کابل AUX صدا وریتی مدل CB 3119 با طول ۱ متر، فیش ۳.۵ میلی‌متری سه‌خطی، سر سوکت فلزی و رویه کنفی توری؛ با تضمین اصالت و ارسال پست پیشتاز.',
  },
  {
    slug: 'verity-cb3145-aux-cable-1m',
    seoTitle: 'کابل AUX صدا وریتی CB 3145 یک متر | دیجی‌بیت',
    seoDescription:
      'کابل AUX صدا وریتی مدل CB 3145 با طول ۱ متر و دو سر نری ۳.۵ میلی‌متری؛ مناسب ماشین، هدست، اسپیکر و گوشی، با گارانتی آسان سرویس، تضمین اصالت و ارسال پیشتاز.',
  },
];

const titles = new Set();
const descriptions = new Set();
for (const fix of FIXES) {
  const titleLength = [...fix.seoTitle].length;
  const descriptionLength = [...fix.seoDescription].length;
  if (titleLength === 0 || titleLength > 70) {
    console.error(`${fix.slug}: seoTitle length ${titleLength} out of range`);
    process.exit(1);
  }
  if (descriptionLength < 120 || descriptionLength > 160) {
    console.error(`${fix.slug}: seoDescription length ${descriptionLength} out of range`);
    process.exit(1);
  }
  if (titles.has(fix.seoTitle) || descriptions.has(fix.seoDescription)) {
    console.error(`${fix.slug}: duplicate meta value`);
    process.exit(1);
  }
  titles.add(fix.seoTitle);
  descriptions.add(fix.seoDescription);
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

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'}`);

const products = await fetchAllProducts();
const plans = [];
const missing = [];

for (const fix of FIXES) {
  const row = products.find((item) => item.slug === fix.slug);
  if (!row) {
    missing.push(fix.slug);
    continue;
  }
  const detail = await api('GET', `/api/v1/products/${row.id}`);
  const changes = [];
  if ((detail.seoTitle ?? '') !== fix.seoTitle) changes.push('seoTitle');
  if ((detail.seoDescription ?? '') !== fix.seoDescription) changes.push('seoDescription');
  plans.push({ fix, product: detail, changes });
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
    console.log(`same   ${fix.slug}`);
    unchanged += 1;
    continue;
  }
  console.log(`update ${fix.slug} [${changes.join(', ')}]`);
  if (!apply) continue;
  await api('PUT', `/api/v1/products/${product.id}`, {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    categoryId: product.categoryId,
    brandId: product.brandId ?? null,
    isActive: product.isActive ?? product.status === 'published',
    status: product.status ?? 'published',
    seoTitle: fix.seoTitle,
    seoDescription: fix.seoDescription,
  });
  applied += 1;
}

function decodeHtml(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

if (apply) {
  let failed = 0;
  for (const fix of FIXES) {
    const detail = await api('GET', `/api/v1/products/${fix.slug}`);
    const page = decodeHtml(await fetch(`${base}/product/${fix.slug}`).then((response) => response.text()));
    const apiOk =
      detail?.seoTitle === fix.seoTitle && detail?.seoDescription === fix.seoDescription;
    const pageOk = page.includes(fix.seoTitle) && page.includes(fix.seoDescription);
    console.log(`verified ${fix.slug} api=${apiOk} page=${pageOk}`);
    if (!apiOk || !pageOk) failed += 1;
  }
  if (failed > 0) {
    console.error(`verification failed for ${failed} products`);
    process.exit(1);
  }
}

console.log(
  `summary target=${target} mode=${apply ? 'apply' : 'dry-run'} planned=${plans.filter((plan) => plan.changes.length > 0).length} applied=${applied} unchanged=${unchanged} missing=${missing.length}`,
);
