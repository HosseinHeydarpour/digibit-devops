// Import the 24 invoice 7056 products into one environment through the admin API.
//
// Usage: node import-invoice-7056-products.mjs <staging|prod> [--apply] [--only=CODE,CODE]
//
// Dry-run is the default. Products are created inactive (status "inactive") with
// rewritten Persian descriptions, unique SEO metadata, two local gallery images
// downloaded from omdecom.com and uploaded to the site media library. The source
// invoice quantities and wholesale invoice prices are used until the owner sets
// retail prices. Re-running skips products that already match, so it is safe.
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
  console.error('usage: node import-invoice-7056-products.mjs <staging|prod> [--apply] [--only=CODE,CODE]');
  process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const allItems = JSON.parse(
  fs.readFileSync(path.join(here, 'invoice-7056-products-2026-12-19.json'), 'utf8'),
);
const items = only ? allItems.filter((item) => only.includes(item.code)) : allItems;
if (items.length === 0) {
  console.error('no products matched --only');
  process.exit(1);
}

const brandDefinitions = {
  baseus: { name: 'بیسوس', slug: 'baseus' },
  ifortech: { name: 'آی‌فورتک', slug: 'ifortech' },
};
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const expectedAlts = (item) =>
  item.sourceImages.map((_, index) => {
    if (index === 0) return item.name;
    const number = String(index + 1).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
    return `${item.name} - تصویر ${number}`;
  });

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
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let cookieHeader = '';
let loginPromise = null;

async function login() {
  if (loginPromise) return loginPromise;
  loginPromise = (async () => {
    let lastError;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        const response = await fetch(`${base}/api/v1/auth/admin/login`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-requested-with': 'XMLHttpRequest',
            'user-agent': 'digibit-import/1.0',
          },
          body: JSON.stringify({ email, password }),
          signal: AbortSignal.timeout(120000),
        });
        if (response.status === 429) {
          const retryAfter = Number(response.headers.get('retry-after'));
          const waitMs = (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 30) * 1000;
          console.log(`login rate-limited; waiting ${Math.round(waitMs / 1000)}s`);
          await sleep(waitMs);
          continue;
        }
        if (!response.ok) {
          throw new Error(`login failed: ${response.status}`);
        }
        const cookies = response.headers.getSetCookie().map((value) => value.split(';')[0]);
        cookieHeader = cookies.join('; ');
        return;
      } catch (error) {
        lastError = error;
        if (attempt < 3) await sleep(5000 * (attempt + 1));
      }
    }
    throw lastError ?? new Error('login failed');
  })();
  try {
    await loginPromise;
  } finally {
    loginPromise = null;
  }
}

async function rawFetch(url, options = {}, timeoutMs = 120000) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
}

async function api(method, route, { json, form, allow404 = false } = {}) {
  let relogged = false;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const headers = {
      cookie: cookieHeader,
      'x-requested-with': 'XMLHttpRequest',
      'user-agent': 'digibit-import/1.0',
    };
    let body;
    if (json !== undefined) {
      headers['content-type'] = 'application/json';
      body = JSON.stringify(json);
    } else if (form) {
      body = form;
    }
    let response;
    try {
      response = await rawFetch(`${base}${route}`, { method, headers, body, redirect: 'manual' });
    } catch (error) {
      if (attempt < 2) {
        await sleep(3000 * (attempt + 1));
        continue;
      }
      throw error;
    }
    if (response.status === 401 && !relogged) {
      relogged = true;
      await login();
      continue;
    }
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'));
      const waitMs = (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 20) * 1000;
      console.log(`${method} ${route} rate-limited; waiting ${Math.round(waitMs / 1000)}s`);
      await sleep(waitMs);
      continue;
    }
    if (allow404 && response.status === 404) return null;
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${method} ${route} -> ${response.status}: ${text.slice(0, 400)}`);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }
  throw new Error(`${method} ${route} failed after retries`);
}

function sameText(a, b) {
  return String(a ?? '').trim() === String(b ?? '').trim();
}

function productDifferences(product, item, brandId, categoryId) {
  const differences = [];
  if (product.status !== 'inactive') differences.push(`status=${product.status}`);
  if (!sameText(product.name, item.name)) differences.push('name');
  if (!sameText(product.slug, item.slug)) differences.push('slug');
  if (!sameText(product.description, item.description)) differences.push('description');
  if (!sameText(product.shortDescription, item.shortDescription)) differences.push('shortDescription');
  if (!sameText(product.seoTitle, item.seoTitle)) differences.push('seoTitle');
  if (!sameText(product.seoDescription, item.seoDescription)) differences.push('seoDescription');
  if (product.categoryId !== categoryId) differences.push('categoryId');
  if (product.brandId !== brandId) differences.push('brandId');
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (
    variants.length !== 1 ||
    variants[0].sku !== item.code ||
    variants[0].price !== item.price ||
    variants[0].stock !== item.stock
  ) {
    differences.push('variant');
  }
  const images = Array.isArray(product.images) ? product.images : [];
  const alts = expectedAlts(item);
  if (images.length !== alts.length) {
    differences.push(`images=${images.length}/${alts.length}`);
  } else if (images.some((image, index) => !sameText(image.alt, alts[index]))) {
    differences.push('imageAlt');
  }
  return differences;
}

function validateItem(item) {
  const errors = [];
  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  if (!slugPattern.test(item.slug)) errors.push('invalid slug');
  if (item.slug.length >= 60) errors.push('slug >= 60 chars');
  if ([...item.seoTitle].length > 70) errors.push('seoTitle > 70 chars');
  if ([...item.seoDescription].length > 160) errors.push('seoDescription > 160 chars');
  if ([...item.description].length < 80) errors.push('description < 80 chars');
  if (!item.sourceImages || item.sourceImages.length === 0) errors.push('no source images');
  return errors;
}

for (const item of items) {
  const errors = validateItem(item);
  if (errors.length > 0) {
    console.error(`${item.code}: ${errors.join(', ')}`);
    process.exit(1);
  }
}
if (new Set(items.map((item) => item.slug)).size !== items.length) {
  console.error('duplicate slugs in input');
  process.exit(1);
}
if (new Set(items.map((item) => item.code)).size !== items.length) {
  console.error('duplicate SKUs in input');
  process.exit(1);
}

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'} products=${items.length}`);

await login();

const categories = await api('GET', '/api/v1/categories');
const categoriesBySlug = new Map(categories.map((category) => [category.slug, category]));
const brands = await api('GET', '/api/v1/brands');
const brandsBySlug = new Map(brands.map((brand) => [brand.slug, brand]));

const existingProducts = [];
for (let page = 1; ; page += 1) {
  const result = await api(
    'GET',
    `/api/v1/products?includeInactive=true&pageSize=48&page=${page}`,
  );
  existingProducts.push(...(result.items ?? []));
  if (existingProducts.length >= result.total || (result.items ?? []).length === 0) break;
}
const existingBySlug = new Map(existingProducts.map((product) => [product.slug, product]));
const skuOwners = new Map(
  existingProducts
    .filter((product) => product.sku)
    .map((product) => [product.sku, product.slug]),
);

const problems = [];
const plans = [];
for (const item of items) {
  const category = categoriesBySlug.get(item.category);
  if (!category) problems.push(`${item.code}: missing category slug "${item.category}"`);
  let brand = brandsBySlug.get(item.brand);
  if (!brand) {
    const definition = brandDefinitions[item.brand];
    if (!definition) problems.push(`${item.code}: unknown brand ${item.brand}`);
  }
  const existing = existingBySlug.get(item.slug);
  const skuOwner = skuOwners.get(item.code);
  if (skuOwner && skuOwner !== item.slug) {
    problems.push(`${item.code}: SKU already used by product ${skuOwner}`);
  }
  plans.push({ item, category, existing });
}
if (problems.length > 0) {
  console.error('preflight failed:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

if (apply) {
  for (const slug of new Set(items.map((item) => item.brand))) {
    if (brandsBySlug.has(slug)) continue;
    const definition = brandDefinitions[slug];
    try {
      const created = await api('POST', '/api/v1/brands', {
        json: { name: definition.name, slug: definition.slug, description: '', isActive: true },
      });
      brandsBySlug.set(definition.slug, created);
      console.log(`brand created ${definition.slug} (${created.id})`);
    } catch (error) {
      if (!/409|تکراری/.test(error.message)) throw error;
      const fresh = await api('GET', '/api/v1/brands');
      for (const brand of fresh) brandsBySlug.set(brand.slug, brand);
    }
  }
}

let created = 0;
let unchanged = 0;
let failed = 0;

for (const { item, category, existing } of plans) {
  const brand = brandsBySlug.get(item.brand);
  if (existing) {
    const detail = await api('GET', `/api/v1/products/${existing.id}`);
    const differences = productDifferences(detail, item, brand?.id ?? null, category.id);
    if (differences.length === 0) {
      console.log(`same   ${item.code} ${item.slug}`);
      unchanged += 1;
    } else if (differences.every((difference) => difference === 'imageAlt')) {
      console.log(`update ${item.code} ${item.slug} [imageAlt]`);
      if (!apply) continue;
      const alts = expectedAlts(item);
      try {
        for (let index = 0; index < detail.images.length; index += 1) {
          const image = detail.images[index];
          if (sameText(image.alt, alts[index])) continue;
          const patched = await api(
            'PATCH',
            `/api/v1/products/${detail.id}/images/${image.id}`,
            { json: { alt: alts[index] } },
          );
          if (!sameText(patched?.alt, alts[index])) {
            throw new Error(`alt patch returned unexpected value for image ${image.id}`);
          }
        }
        const updated = await api('GET', `/api/v1/products/${detail.id}`);
        const remaining = productDifferences(updated, item, brand?.id ?? null, category.id);
        if (remaining.length > 0) throw new Error(`still differs: ${remaining.join(', ')}`);
        console.log(`ok     ${item.code} id=${detail.id} imageAlt updated`);
        unchanged += 1;
      } catch (error) {
        console.error(`FAILED ${item.code}: ${error.message}`);
        failed += 1;
      }
    } else {
      console.error(`DIFF   ${item.code} ${item.slug}: ${differences.join(', ')}`);
      failed += 1;
    }
    continue;
  }

  const plannedBrand = brand ? brand.id : 'create';
  console.log(`create ${item.code} ${item.slug} [brand=${item.brand}:${plannedBrand} images=${item.sourceImages.length}]`);
  if (!apply) continue;

  try {
    const uploadedImages = [];
    for (let index = 0; index < item.sourceImages.length; index += 1) {
      const sourceUrl = item.sourceImages[index];
      const imageResponse = await rawFetch(sourceUrl, {
        headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/*' },
      });
      if (!imageResponse.ok) {
        throw new Error(`image download ${sourceUrl} -> ${imageResponse.status}`);
      }
      const contentType = (imageResponse.headers.get('content-type') ?? 'image/jpeg').split(';')[0];
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
        throw new Error(`unexpected image content-type ${contentType} for ${sourceUrl}`);
      }
      const buffer = Buffer.from(await imageResponse.arrayBuffer());
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        throw new Error(`invalid image size ${buffer.length} for ${sourceUrl}`);
      }
      const extension = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
      const form = new FormData();
      form.append(
        'file',
        new Blob([buffer], { type: contentType }),
        `invoice-7056-${item.code}-${index + 1}.${extension}`,
      );
      form.append('context', 'product');
      const uploaded = await api('POST', '/api/v1/media', { form });
      if (!uploaded?.url) throw new Error(`media upload returned no url for ${sourceUrl}`);
      uploadedImages.push({
        url: uploaded.url,
        alt: expectedAlts(item)[index],
        isPrimary: index === 0,
        order: index,
      });
    }

    const product = await api('POST', '/api/v1/products', {
      json: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        categoryId: category.id,
        brandId: brand.id,
        variants: [{ sku: item.code, price: item.price, stock: item.stock }],
        shortDescription: item.shortDescription,
        status: 'inactive',
        images: uploadedImages,
        seoTitle: item.seoTitle,
        seoDescription: item.seoDescription,
      },
    });
    const differences = productDifferences(product, item, brand.id, category.id);
    if (differences.length > 0) {
      throw new Error(`created product differs: ${differences.join(', ')}`);
    }
    const publicResponse = await rawFetch(`${base}/api/v1/products/${encodeURIComponent(item.slug)}`, {
      headers: { 'user-agent': 'Mozilla/5.0' },
    });
    if (publicResponse.status !== 404) {
      throw new Error(`inactive product is publicly reachable: HTTP ${publicResponse.status}`);
    }
    console.log(`ok     ${item.code} id=${product.id} status=${product.status} images=${(product.images ?? []).length}`);
    created += 1;
  } catch (error) {
    console.error(`FAILED ${item.code}: ${error.message}`);
    failed += 1;
  }
}

console.log(`done target=${target} created=${created} unchanged=${unchanged} failed=${failed}`);
if (failed > 0) process.exit(1);
