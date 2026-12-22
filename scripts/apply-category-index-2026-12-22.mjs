// Apply the 2026-12-22 category index decision through the admin API:
// - laptop, network and brchsb-keyboard become noindex (empty/thin pages).
// - charge-cable, flash and otg become index only after they have a unique
//   description (>= 150 words), three FAQs, seoTitle and seoDescription; until
//   then they are reported as blocked and left untouched.
//
// Usage: node apply-category-index-2026-12-22.mjs <staging|prod> [--apply]
//        [--rollback] [--only=slug1,slug2]
//
// Dry-run is the default. --rollback restores the three noindex changes to
// their previous state (index). Re-running after a successful apply changes
// nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGETS = { staging: 'https://staging.digibitshop.ir', prod: 'https://digibitshop.ir' };
const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const apply = args.includes('--apply');
const rollback = args.includes('--rollback');
const onlyArg = args.find((arg) => arg.startsWith('--only='));
const only = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : null;

if (!TARGETS[target]) {
  console.error('usage: node apply-category-index-2026-12-22.mjs <staging|prod> [--apply] [--rollback] [--only=slug1,slug2]');
  process.exit(1);
}

// Desired state after this task. requireContent blocks flipping noindex off
// until the category has real content, per U-13 and the 2026-12-22 audit.
const DECISIONS = {
  laptop: { noIndex: true, why: '0 products' },
  network: { noIndex: true, why: '0 products' },
  'brchsb-keyboard': { noIndex: true, why: '1 product, no unique content' },
  'charge-cable': { noIndex: false, requireContent: true, why: '9 active products, target query کابل شارژ' },
  flash: { noIndex: false, requireContent: true, why: '25 active products, target query فلش مموری' },
  otg: { noIndex: false, requireContent: true, why: '8 active products, target query مبدل OTG' },
};

// The only changes applied by this task are the three noindex flips. A
// rollback restores those three to index and leaves the blocked index flips
// alone because they were never applied.
const ROLLBACK_SLUGS = new Set(['laptop', 'network', 'brchsb-keyboard']);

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

async function api(method, route, body) {
  const response = await fetch(`${base}${route}`, {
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

function flatten(nodes, out = []) {
  for (const node of nodes ?? []) {
    out.push(node);
    if (Array.isArray(node.children) && node.children.length > 0) flatten(node.children, out);
  }
  return out;
}

function wordCount(value) {
  return String(value ?? '').trim().split(/\s+/).filter(Boolean).length;
}

function missingContent(category) {
  const problems = [];
  const words = wordCount(category.description);
  if (words < 150) problems.push(`description=${words}w (<150)`);
  if (!Array.isArray(category.faqs) || category.faqs.length < 3) {
    problems.push(`faqs=${Array.isArray(category.faqs) ? category.faqs.length : 0} (<3)`);
  }
  if (!String(category.seoTitle ?? '').trim()) problems.push('seoTitle empty');
  if (!String(category.seoDescription ?? '').trim()) problems.push('seoDescription empty');
  return problems;
}

const tree = await api('GET', '/api/v1/categories?tree=true');
const categories = flatten(Array.isArray(tree) ? tree : tree?.items ?? tree?.data ?? []);
const bySlug = new Map(categories.map((category) => [category.slug, category]));

const selected = Object.entries(DECISIONS).filter(([slug]) => !only || only.includes(slug));
if (selected.length === 0) {
  console.error('no target slugs matched --only');
  process.exit(1);
}

console.log(`target=${target} mode=${rollback ? 'ROLLBACK' : apply ? 'APPLY' : 'DRY-RUN'} targets=${selected.length}`);

const missing = selected.map(([slug]) => slug).filter((slug) => !bySlug.has(slug));
if (missing.length > 0) {
  console.error(`missing categories on ${target}: ${missing.join(', ')}`);
  process.exit(1);
}

const plans = [];
for (const [slug, decision] of selected) {
  const category = bySlug.get(slug);
  const desired = rollback ? (ROLLBACK_SLUGS.has(slug) ? false : category.noIndex) : decision.noIndex;
  const current = Boolean(category.noIndex);
  if (rollback && !ROLLBACK_SLUGS.has(slug)) {
    console.log(`skip    ${slug} (not part of the noindex rollback)`);
    continue;
  }
  if (!rollback && desired === false && decision.requireContent) {
    const problems = missingContent(category);
    if (problems.length > 0) {
      console.log(`blocked ${slug}: content missing (${problems.join(', ')})`);
      continue;
    }
  }
  if (current === desired) {
    console.log(`same    ${slug} noIndex=${current} (${decision.why})`);
    continue;
  }
  console.log(`update  ${slug}: noIndex ${current} -> ${desired} (${decision.why})`);
  plans.push({ slug, category, desired });
}

let applied = 0;
let failed = 0;
for (const { slug, category, desired } of plans) {
  if (!apply) continue;
  try {
    const body = {
      name: category.name,
      slug: category.slug,
      icon: category.icon ?? null,
      image: category.image ?? null,
      imageAlt: category.imageAlt ?? '',
      order: category.order ?? 0,
      isActive: Boolean(category.isActive),
      description: category.description ?? '',
      seoTitle: category.seoTitle ?? '',
      seoDescription: category.seoDescription ?? '',
      parentId: category.parentId ?? null,
      faqs: (category.faqs ?? []).map((faq) => ({ question: faq.question, answer: faq.answer })),
      noIndex: desired,
    };
    const updated = await api('PUT', `/api/v1/categories/${encodeURIComponent(category.id)}`, body);
    if (Boolean(updated?.noIndex) !== desired) {
      throw new Error(`noIndex stayed ${updated?.noIndex} after PUT`);
    }
    applied += 1;
    console.log(`applied ${slug}: noIndex=${desired}`);
  } catch (error) {
    failed += 1;
    console.error(`FAILED  ${slug}: ${error.message}`);
  }
}

console.log(`done applied=${applied} planned=${plans.length} failed=${failed}`);
if (failed > 0) process.exit(1);
