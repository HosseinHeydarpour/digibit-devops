// Apply the 2026-12-17 product SEO completion (slug, name, description,
// seoTitle, seoDescription, gallery image alt) to one environment through the
// admin API, then repoint internal blog links from old product slugs to new ones.
//
// Usage: node apply-product-seo.mjs <staging|prod> [--apply] [--only=<oldSlug>]
//
// Dry-run is the default. Every product is matched by its new slug first and
// its old slug second, so re-running after a successful apply changes nothing.
// Slug changes go through PUT /api/v1/products/{id}, which records the 301
// SlugRedirect and flattens any existing redirect chain.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGETS = { staging: 'https://staging.digibitshop.ir', prod: 'https://digibitshop.ir' };
const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const apply = args.includes('--apply');
const onlyArg = args.find((arg) => arg.startsWith('--only='));
const only = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : null;

if (!TARGETS[target]) {
  console.error('usage: node apply-product-seo.mjs <staging|prod> [--apply] [--only=<oldSlug>]');
  process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const allEntries = JSON.parse(fs.readFileSync(path.join(here, 'product-seo-2026-12-17.json'), 'utf8'));
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validateEntries(entries) {
  const errors = [];
  const oldSlugs = new Set();
  const newSlugs = new Set();
  const titles = new Set();
  const descriptions = new Set();
  for (const entry of entries) {
    for (const field of ['oldSlug', 'slug', 'name', 'description', 'seoTitle', 'seoDescription']) {
      if (typeof entry[field] !== 'string' || !entry[field].trim()) {
        errors.push(`${entry.oldSlug ?? '?'}: empty ${field}`);
      }
    }
    if (!slugPattern.test(entry.slug)) errors.push(`${entry.oldSlug}: invalid slug ${entry.slug}`);
    if (entry.slug.length >= 60) errors.push(`${entry.oldSlug}: slug is ${entry.slug.length} chars`);
    if ([...entry.name].length > 200) errors.push(`${entry.oldSlug}: name over 200 characters`);
    if ([...entry.seoTitle].length > 70) errors.push(`${entry.oldSlug}: seoTitle over 70 characters`);
    if ([...entry.seoDescription].length > 160) errors.push(`${entry.oldSlug}: seoDescription over 160 characters`);
    if (oldSlugs.has(entry.oldSlug)) errors.push(`duplicate oldSlug: ${entry.oldSlug}`);
    if (newSlugs.has(entry.slug)) errors.push(`duplicate slug: ${entry.slug}`);
    if (titles.has(entry.seoTitle)) errors.push(`duplicate seoTitle: ${entry.seoTitle}`);
    if (descriptions.has(entry.seoDescription)) errors.push(`duplicate seoDescription: ${entry.seoDescription}`);
    oldSlugs.add(entry.oldSlug);
    newSlugs.add(entry.slug);
    titles.add(entry.seoTitle);
    descriptions.add(entry.seoDescription);
  }
  if (entries.length !== 67) errors.push(`expected 67 entries, got ${entries.length}`);
  return errors;
}

const entries = allEntries.filter((entry) => !only || only.includes(entry.oldSlug));
const validationErrors = validateEntries(allEntries);
if (validationErrors.length > 0) {
  console.error('data validation failed:');
  for (const error of validationErrors) console.error(`  - ${error}`);
  process.exit(1);
}
if (entries.length === 0) {
  console.error('no entries matched --only');
  process.exit(1);
}

const base = TARGETS[target];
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

// The product detail cache can serve PascalCase after a cache hit while a miss
// returns camelCase; normalize keys so the script behaves the same on both.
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

// The public API allows 300 requests per minute per client. A full catalogue
// pass stays under that, but earlier dry-runs in the same minute can consume the
// window; wait out 429 instead of failing midway.
async function fetchWithRetry(url, options) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(url, options);
    if (response.status !== 429) return response;
    const retryAfter = Number(response.headers.get('retry-after'));
    await sleep((Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 30) * 1000);
  }
  return fetch(url, options);
}

async function api(method, route, body) {
  const response = await fetchWithRetry(`${base}${route}`, {
    method,
    headers: {
      cookie,
      'x-requested-with': 'XMLHttpRequest',
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${method} ${route} -> ${response.status}: ${text.slice(0, 300)}`);
  }
  const text = await response.text();
  return text ? camelize(JSON.parse(text)) : null;
}

async function publicJson(route) {
  const response = await fetchWithRetry(`${base}${route}`, {
    headers: { 'accept': 'application/json', 'user-agent': 'digibit-seo-apply/1.0' },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GET ${route} -> ${response.status}`);
  const text = await response.text();
  return text ? camelize(JSON.parse(text)) : null;
}

// The storefront renders product descriptions as encoded plain text with
// pre-line whitespace, so the stored copy must be plain text without HTML.
function expectedAlt(entry, index, total) {
  if (total <= 1) return entry.name;
  const digits = '۰۱۲۳۴۵۶۷۸۹';
  const number = String(index + 1).replace(/\d/g, (digit) => digits[Number(digit)]);
  return `${entry.name} - تصویر ${number}`;
}

function trimValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'} entries=${entries.length}`);

// Preflight: fetch every product and build the full change plan before writing.
const plans = [];
const missing = [];
const foundSlugs = new Map();
for (const entry of entries) {
  // Old slug first: before apply it returns the product, after apply the API
  // answers 301 and fetch follows it to the new slug, still one request.
  let product = await publicJson(`/api/v1/products/${encodeURIComponent(entry.oldSlug)}`);
  if (!product && entry.slug !== entry.oldSlug) {
    product = await publicJson(`/api/v1/products/${encodeURIComponent(entry.slug)}`);
  }
  if (!product) {
    missing.push(entry.oldSlug);
    continue;
  }
  if (product.slug !== entry.slug && product.slug !== entry.oldSlug) {
    throw new Error(`${entry.oldSlug}: unexpected current slug ${product.slug}`);
  }
  foundSlugs.set(product.id, product.slug);
  const changes = [];
  if (trimValue(product.name) !== entry.name) changes.push('name');
  if (trimValue(product.slug) !== entry.slug) changes.push('slug');
  if (trimValue(product.description) !== trimValue(entry.description)) changes.push('description');
  if (trimValue(product.seoTitle) !== entry.seoTitle) changes.push('seoTitle');
  if (trimValue(product.seoDescription) !== entry.seoDescription) changes.push('seoDescription');
  const images = Array.isArray(product.images) ? product.images : [];
  const altChanges = images
    .map((image, index) => ({
      id: image.id,
      url: image.url,
      from: image.alt ?? '',
      to: expectedAlt(entry, index, images.length),
    }))
    .filter((image) => image.id && image.from !== image.to);
  if (altChanges.length > 0) changes.push(`imageAlt:${altChanges.length}`);
  plans.push({ entry, product, changes, altChanges });
}

// Guard against a desired slug already belonging to another product.
for (const { entry, product } of plans) {
  for (const [id, currentSlug] of foundSlugs) {
    if (id !== product.id && currentSlug === entry.slug) {
      throw new Error(`${entry.oldSlug}: desired slug ${entry.slug} is used by product ${id}`);
    }
  }
}

// CD and the two DVD rows were deactivated in the admin panel at 12:47 on
// 2026-12-17 while this task was being prepared; an inactive product is not part
// of the public catalogue and must not be reactivated by this script. Any other
// missing slug still aborts production.
const inactiveAtApplyTime = new Set(['cd', 'dvd', 'dvd-2']);
if (missing.length > 0) {
  console.log(`missing (${missing.length}): ${missing.join(', ')}`);
  const unexpected = missing.filter((slug) => !inactiveAtApplyTime.has(slug));
  if (target === 'prod' && unexpected.length > 0) {
    console.error(`refusing to apply on prod; unexpected missing: ${unexpected.join(', ')}`);
    process.exit(1);
  }
}

for (const { entry, product, changes, altChanges } of plans) {
  if (changes.length === 0) {
    console.log(`same   ${product.slug}`);
    continue;
  }
  console.log(`update ${product.slug} -> ${entry.slug} [${changes.join(', ')}]`);
  if (altChanges.length > 1) {
    for (const image of altChanges) console.log(`       alt ${image.id}: ${image.from} -> ${image.to}`);
  }
}

let applied = 0;
let unchanged = 0;
let failed = 0;
for (const { entry, product, changes, altChanges } of plans) {
  if (changes.length === 0) {
    unchanged += 1;
    continue;
  }
  if (!apply) continue;
  try {
    const body = {
      name: entry.name,
      slug: entry.slug,
      description: entry.description,
      categoryId: product.categoryId,
      brandId: product.brandId ?? null,
      isActive: true,
      status: 'published',
      seoTitle: entry.seoTitle,
      seoDescription: entry.seoDescription,
    };
    await api('PUT', `/api/v1/products/${product.id}`, body);
    for (const image of altChanges) {
      await api('PATCH', `/api/v1/products/${product.id}/images/${image.id}`, { alt: image.to });
    }
    applied += 1;
  } catch (error) {
    failed += 1;
    console.error(`FAILED ${entry.oldSlug}: ${error.message}`);
  }
}

// Repoint existing internal links to products that received a new slug.
const changedSlugs = entries
  .filter((entry) => entry.slug !== entry.oldSlug)
  .map((entry) => ({ oldSlug: entry.oldSlug, slug: entry.slug }));
const blogSlug = 'about-eldinio';
const publicPost = await publicJson(`/api/v1/blog/posts/${blogSlug}`);
let blogPlan = null;
if (publicPost && typeof publicPost.contentHtml === 'string') {
  let html = publicPost.contentHtml;
  const replacements = [];
  for (const { oldSlug, slug } of changedSlugs) {
    const pattern = new RegExp(`/product/${oldSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=["'?#\\s<\\\\])`, 'g');
    const matches = html.match(pattern);
    if (matches && matches.length > 0) {
      replacements.push({ oldSlug, slug, count: matches.length });
      html = html.replace(pattern, `/product/${slug}`);
    }
  }
  if (replacements.length > 0) {
    blogPlan = { id: publicPost.id, replacements };
    console.log(`blog   ${blogSlug}: ${replacements.map((row) => `${row.oldSlug} -> ${row.slug} x${row.count}`).join(', ')}`);
    if (apply) {
      const adminPost = await api('GET', `/api/v1/admin/blog/posts/${publicPost.id}`);
      let current = adminPost.contentHtml;
      for (const { oldSlug, slug } of changedSlugs) {
        const pattern = new RegExp(`/product/${oldSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=["'?#\\s<\\\\])`, 'g');
        current = current.replace(pattern, `/product/${slug}`);
      }
      await api('PUT', `/api/v1/admin/blog/posts/${publicPost.id}`, {
        title: adminPost.title,
        slug: adminPost.slug,
        summary: adminPost.summary,
        contentHtml: current,
        categoryId: adminPost.categoryId,
        coverMediaAssetId: adminPost.coverMediaAssetId ?? null,
        seoTitle: adminPost.seoTitle,
        seoDescription: adminPost.seoDescription,
        status: adminPost.effectiveStatus ?? adminPost.status,
        publishedAtUtc: adminPost.publishedAtUtc,
        rowVersion: adminPost.rowVersion,
        relatedPostIds: (adminPost.relatedPosts ?? []).map((row) => row.id),
        coverImageAlt: adminPost.coverImageAlt ?? null,
      });
      console.log(`blog   updated ${blogSlug}`);
    }
  } else {
    console.log(`blog   ${blogSlug}: no old product links`);
  }
}

if (!blogPlan) console.log(`blog   ${blogSlug}: not found or no old links`);

console.log(
  `summary target=${target} mode=${apply ? 'apply' : 'dry-run'} planned=${plans.filter((plan) => plan.changes.length > 0).length} applied=${applied} unchanged=${unchanged} failed=${failed} missing=${missing.length}`,
);
if (failed > 0) process.exit(1);
