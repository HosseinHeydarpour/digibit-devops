// Normalize the flash-memory product data that drifted between product title,
// slug, SEO copy, image alt and variant capacities (2026-12-23):
//   - nine multi-capacity products advertised a single capacity everywhere,
//   - variant capacity attributes were missing or spelled inconsistently.
// Applies through the admin API so slug changes record 301 SlugRedirect rows.
//
// Usage: node fix-flash-product-data-2026-12-23.mjs <staging|prod> [--apply]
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
  console.error('usage: node fix-flash-product-data-2026-12-23.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const FIXES = [
  {
    oldSlug: 'panatech-p402-16gb-usb2-flash',
    slug: 'panatech-p402-usb2-flash',
    name: 'فلش مموری پاناتک مدل P402 USB 2.0',
    seoTitle: 'فلش مموری پاناتک P402 16 و 32 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری پاناتک مدل P402 در دو ظرفیت ۱۶ و ۳۲ گیگابایت با رابط USB 2.0؛ مناسب انتقال اسناد، عکس و موسیقی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری پاناتک مدل P402 در دو ظرفیت ۱۶ و ۳۲ گیگابایت و با رابط USB 2.0 برای جابه‌جایی اسناد، عکس و فایل‌های روزمره عرضه شده است. این مدل برای کسانی مناسب است که به فضای ذخیره‌سازی قابل حمل برای مدارک، فایل‌های درسی یا نصب نرم‌افزار نیاز دارند.\nاین فلش با دستگاه‌های دارای پورت USB سازگار است و برای پخش موسیقی در ضبط خودرو نیز کاربرد دارد. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'panatech-p405-16gb-usb2-flash',
    slug: 'panatech-p405-usb2-flash',
    name: 'فلش مموری پاناتک مدل P405 USB 2.0',
    seoTitle: 'فلش مموری پاناتک P405 16 و 32 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری پاناتک مدل P405 در دو ظرفیت ۱۶ و ۳۲ گیگابایت با رابط USB 2.0؛ مناسب انتقال اسناد و فایل‌های روزمره، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری پاناتک مدل P405 در دو ظرفیت ۱۶ و ۳۲ گیگابایت و با رابط USB 2.0 برای ذخیره فایل‌های کم‌حجم مانند اسناد، عکس و موسیقی عرضه شده است. طراحی کوچک این فلش باعث می‌شود به راحتی در جیب یا کیف قرار بگیرد و همراه دستگاه‌های مختلف باشد.\nاین محصول برای کسانی مناسب است که برای انتقال مدارک یا فایل‌های درسی به فضای قابل حمل نیاز دارند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'panatech-p401-32gb-usb2-flash',
    slug: 'panatech-p401-usb2-flash',
    name: 'فلش مموری پاناتک مدل P401 USB 2.0',
    seoTitle: 'فلش مموری پاناتک P401 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری پاناتک مدل P401 در دو ظرفیت ۳۲ و ۶۴ گیگابایت با رابط USB 2.0؛ مناسب ذخیره اسناد، عکس و موسیقی، با تضمین اصالت و ارسال پست پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری پاناتک مدل P401 در دو ظرفیت ۳۲ و ۶۴ گیگابایت و با رابط USB 2.0 برای ذخیره‌سازی و انتقال فایل‌های روزمره به کار می‌رود. ساختار بدنه این مدل ساده و کم‌حجم است و درگاه USB آن با کامپیوتر، تلویزیون و دستگاه‌های دارای پورت USB سازگار است.\nظرفیت‌های ۳۲ و ۶۴ گیگابایت برای عکس، موسیقی، اسناد کاری و فایل‌های درسی مناسب‌اند. اگر به دنبال فلشی برای انتقال سریع فایل‌های حجیم هستید، مدل‌های USB 3.0 گزینه بهتری هستند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'panatech-p403-32gb-usb2-flash',
    slug: 'panatech-p403-usb2-flash',
    name: 'فلش مموری پاناتک مدل P403 USB 2.0',
    seoTitle: 'فلش مموری پاناتک P403 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری پاناتک مدل P403 در دو ظرفیت ۳۲ و ۶۴ گیگابایت با رابط USB 2.0؛ مناسب نگهداری عکس، اسناد و فایل‌های درسی، با تضمین اصالت و ارسال پست پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری پاناتک مدل P403 در دو ظرفیت ۳۲ و ۶۴ گیگابایت و با رابط USB 2.0 برای ذخیره و انتقال فایل‌های روزمره عرضه شده است. بدنه فلزی و طراحی جمع‌وجور آن حمل فلش را ساده می‌کند و برای اتصال به کامپیوتر، تلویزیون و پخش‌کننده‌های دارای پورت USB مناسب است.\nاین محصول برای نگهداری عکس، موسیقی، اسناد و فایل‌های درسی مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'verity-v903-32gb-usb2-flash',
    slug: 'verity-v903-usb2-flash',
    name: 'فلش مموری وریتی مدل V-903 USB 2.0',
    seoTitle: 'فلش مموری وریتی V-903 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری وریتی مدل V-903 در دو ظرفیت ۳۲ و ۶۴ گیگابایت با رابط USB 2.0 و بدنه چرخشی بدون درپوش؛ مناسب اسناد و عکس، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری وریتی مدل V-903 در دو ظرفیت ۳۲ و ۶۴ گیگابایت و با رابط USB 2.0 برای استفاده روزمره و انتقال فایل‌های کوچک و متوسط طراحی شده است. بدنه این مدل به صورت چرخشی باز می‌شود و نیازی به درپوش جداگانه ندارد؛ بنابراین استفاده و حمل آن ساده است.\nاین فلش برای اسناد، عکس، موسیقی و فایل‌های درسی مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'verity-v907-32gb-usb2-flash',
    slug: 'verity-v907-usb2-flash',
    name: 'فلش مموری وریتی مدل V-907 USB 2.0',
    seoTitle: 'فلش مموری وریتی V-907 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری وریتی مدل V-907 نسخه USB 2.0 در دو ظرفیت ۳۲ و ۶۴ گیگابایت با آویز کلید؛ مناسب ذخیره اسناد، عکس و موسیقی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری وریتی مدل V-907 نسخه USB 2.0 در دو ظرفیت ۳۲ و ۶۴ گیگابایت برای ذخیره و انتقال اسناد، عکس و موسیقی عرضه شده است. این مدل با بدنه دارای آویز کلید و بسته‌بندی آبی عرضه می‌شود و از نسخه USB 3.0 همین مدل متمایز است.\nاگر بیشتر فایل‌های حجیم جابه‌جا می‌کنید، نسخه USB 3.0 زمان کمتری صرف انتقال می‌کند؛ در غیر این صورت این فلش برای کارهای روزمره پاسخ‌گوی نیاز شماست. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'verity-v901-32gb-usb2-flash',
    slug: 'verity-v901-usb2-flash',
    name: 'فلش مموری وریتی مدل V-901 USB 2.0',
    seoTitle: 'فلش مموری وریتی V-901 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری وریتی مدل V-901 در دو ظرفیت ۳۲ و ۶۴ گیگابایت با رابط USB 2.0 و حلقه اتصال به کلید؛ مناسب استفاده روزمره، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری وریتی مدل V-901 در دو ظرفیت ۳۲ و ۶۴ گیگابایت و با رابط USB 2.0 برای ذخیره و جابه‌جایی فایل‌های روزمره عرضه شده است. طراحی بدنه این مدل دارای حلقه اتصال به کلید است تا حمل آن در جیب یا کیف ساده‌تر باشد و گم‌شدن فلش کمتر اتفاق بیفتد.\nاین فلش برای عکس، موسیقی، اسناد درسی و فایل‌های اداری مناسب است و با دستگاه‌های دارای درگاه USB کار می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'verity-v823-32gb-usb2-flash',
    slug: 'verity-v823-usb2-flash',
    name: 'فلش مموری وریتی مدل V-823 USB 2.0',
    seoTitle: 'فلش مموری وریتی V-823 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری وریتی مدل V-823 نسخه USB 2.0 در دو ظرفیت ۳۲ و ۶۴ گیگابایت؛ مناسب ذخیره روزمره اسناد، عکس و موسیقی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری وریتی مدل V-823 نسخه USB 2.0 در دو ظرفیت ۳۲ و ۶۴ گیگابایت برای ذخیره‌سازی روزمره و انتقال اسناد، عکس و موسیقی عرضه شده است. بسته‌بندی آبی این مدل مشخص می‌کند که رابط آن USB 2.0 است و برای دستگاه‌های معمولی و پخش‌کننده‌های خودرو مناسب به نظر می‌رسد.\nاین محصول برای کسانی مناسب است که به دنبال فلشی ساده برای کارهای روزمره هستند. اگر بیشتر فایل‌های سنگین جابه‌جا می‌کنید، نسخه USB 3.0 همین مدل زمان کمتری صرف انتقال می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
  {
    oldSlug: 'verity-v820-32gb-usb2-flash',
    slug: 'verity-v820-usb2-flash',
    name: 'فلش مموری وریتی مدل V-820 USB 2.0',
    seoTitle: 'فلش مموری وریتی V-820 32 و 64 گیگ USB 2.0 | دیجی‌بیت',
    seoDescription:
      'فلش مموری وریتی مدل V-820 در دو ظرفیت ۳۲ و ۶۴ گیگابایت با رابط USB 2.0؛ گزینه‌ای برای جابه‌جایی روزمره فایل‌های سبک و متوسط، با ارسال پست پیشتاز از دیجی‌بیت.',
    description:
      'فلش مموری وریتی مدل V-820 در دو ظرفیت ۳۲ و ۶۴ گیگابایت و با رابط USB 2.0 برای استفاده‌های روزمره و جابه‌جایی فایل‌های سبک و متوسط عرضه شده است. این مدل با بسته‌بندی آبی و طراحی بدنه جمع‌وجور شناخته می‌شود و درگاه USB آن با کامپیوتر، تلویزیون و پخش‌کننده‌های خودرو سازگار است.\nاین ظرفیت‌ها برای نگهداری اسناد، عکس، موسیقی و فایل‌های درسی مناسب‌اند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
  },
];

// Capacity of every flash-memory variant, keyed by SKU so the value cannot be
// confused with another capacity of the same model. V-907 USB 3.0 already had
// capacity-agnostic metadata; only its variant attribute spelling is normalized.
const CAPACITY_BY_SKU = {
  'VER-32-812': '32GB',
  'VER-32-906': '32GB',
  'VER-64-813': '64GB',
  'VER-64-810': '64GB',
  'VER-32-818': '32GB',
  'VER-32-812-3.1': '32GB',
  'VER-32-811': '32GB',
  'VER-32-823-3.1': '32GB',
  'VER-64-908-3.1': '64GB',
  'VER-64-511-3.1': '64GB',
  'GAL-32-WIPER': '32GB',
  'GAL-32-M3': '32GB',
  'GAL-32-MICROBIT': '32GB',
  'GAL-32-VINTAGE': '32GB',
  'GAL-32-RUBBERY': '32GB',
  'VER-32-SD-AD': '32GB',
  'PAN-32-402': '32GB',
  'PAN-16-402': '16GB',
  'PAN-16-405': '16GB',
  'PAN-32-405': '32GB',
  'PAN-64-401': '64GB',
  'PAN-32-401': '32GB',
  'PAN-32-403': '32GB',
  'PAN-64-403': '64GB',
  'VER-32-903': '32GB',
  'VER-64-903': '64GB',
  'VER-32-907': '32GB',
  'VER-64-907': '64GB',
  'VER-32-901': '32GB',
  'VER-64-901': '64GB',
  'VER-32-823': '32GB',
  'VER-64-823': '64GB',
  'VER-64-820': '64GB',
  'VER-32-820': '32GB',
  'VER-32-907-3.1': '32GB',
  'VER-64-907-3.1': '64GB',
};

const CAPACITY_ONLY_SLUGS = [
  'verity-v907-usb3-flash',
  'verity-v812-32gb-usb2-flash',
  'verity-v906-32gb-usb2-flash',
  'verity-v813-64gb-usb2-flash',
  'verity-v810-64gb-usb2-flash',
  'verity-v818-32gb-usb3-flash',
  'verity-v812-32gb-usb3-flash',
  'verity-v811-32gb-usb3-flash',
  'verity-v823-32gb-usb3-flash',
  'verity-v908-64gb-usb3-flash',
  'verity-o511-64gb-otg-usb3-flash',
  'galexbit-wiper-32gb-usb2-flash',
  'galexbit-m3-32gb-usb2-flash',
  'galexbit-microbit-32gb-usb2-flash',
  'galexbit-vintage-32gb-usb2-flash',
  'galexbit-rubbery-32gb-usb2-flash',
  'verity-32gb-microsd-c10-u1',
];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const seenNewSlugs = new Set();
const seenTitles = new Set();
const seenDescriptions = new Set();
const validationErrors = [];
for (const fix of FIXES) {
  const errors = [];
  if (!slugPattern.test(fix.slug) || fix.slug.length >= 60) errors.push(`invalid slug ${fix.slug}`);
  if (!fix.name.trim() || [...fix.name].length > 200) errors.push('invalid name');
  if ([...fix.seoTitle].length === 0 || [...fix.seoTitle].length > 70) errors.push(`seoTitle length ${[...fix.seoTitle].length}`);
  const descLength = [...fix.seoDescription].length;
  if (descLength < 120 || descLength > 160) errors.push(`seoDescription length ${descLength}`);
  if (fix.description.length < 120) errors.push('description too short');
  if (seenNewSlugs.has(fix.slug)) errors.push(`duplicate new slug ${fix.slug}`);
  if (seenTitles.has(fix.seoTitle)) errors.push(`duplicate seoTitle ${fix.seoTitle}`);
  if (seenDescriptions.has(fix.seoDescription)) errors.push(`duplicate seoDescription ${fix.seoDescription}`);
  if (errors.length) validationErrors.push(`${fix.oldSlug}: ${errors.join('; ')}`);
  seenNewSlugs.add(fix.slug);
  seenTitles.add(fix.seoTitle);
  seenDescriptions.add(fix.seoDescription);
}
if (validationErrors.length > 0) {
  console.error(validationErrors.join('\n'));
  process.exit(1);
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

async function fetchAllProducts() {
  const items = [];
  for (let page = 1; page <= 10; page += 1) {
    const body = await api('GET', `/api/v1/products?includeInactive=true&page=${page}&pageSize=48`);
    items.push(...(body?.items ?? []));
    if (items.length >= (body?.total ?? 0)) break;
  }
  return items;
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

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'}`);

const rows = await fetchAllProducts();
const bySlug = new Map(rows.map((row) => [row.slug, row]));

const targets = new Map();
for (const fix of FIXES) {
  const row = bySlug.get(fix.oldSlug) ?? bySlug.get(fix.slug);
  if (!row) {
    console.error(`missing product: ${fix.oldSlug} / ${fix.slug}`);
    process.exit(1);
  }
  targets.set(row.id, { kind: 'fix', fix, row });
}
for (const slug of CAPACITY_ONLY_SLUGS) {
  const row = bySlug.get(slug);
  if (!row) {
    console.error(`missing capacity product: ${slug}`);
    process.exit(1);
  }
  targets.set(row.id, { kind: 'capacity', row });
}

const newSlugOwners = new Map();
for (const fix of FIXES) {
  const targetRow = bySlug.get(fix.oldSlug) ?? bySlug.get(fix.slug);
  if (bySlug.has(fix.slug) && bySlug.get(fix.slug).id !== targetRow.id) {
    console.error(`new slug already belongs to another product: ${fix.slug}`);
    process.exit(1);
  }
  if (newSlugOwners.has(fix.slug)) {
    console.error(`duplicate target slug: ${fix.slug}`);
    process.exit(1);
  }
  newSlugOwners.set(fix.slug, targetRow.id);
}

const plans = [];
const mappedSkusSeen = new Set();
for (const [id, entry] of targets) {
  const product = await api('GET', `/api/v1/products/${id}`);
  const plan = { product, changes: {}, altChanges: [], variantChanges: [] };
  if (entry.kind === 'fix') {
    const fix = entry.fix;
    if (product.name !== fix.name) plan.changes.name = fix.name;
    if (product.slug !== fix.slug) plan.changes.slug = fix.slug;
    if ((product.description ?? '') !== fix.description) plan.changes.description = fix.description;
    if ((product.seoTitle ?? '') !== fix.seoTitle) plan.changes.seoTitle = fix.seoTitle;
    if ((product.seoDescription ?? '') !== fix.seoDescription) plan.changes.seoDescription = fix.seoDescription;
    for (const image of product.images ?? []) {
      if ((image.alt ?? '') !== fix.name) {
        plan.altChanges.push({ id: image.id, alt: fix.name, variantId: image.variantId ?? null, oldAlt: image.alt ?? '' });
      }
    }
  }
  for (const variant of product.variants ?? []) {
    const desiredCapacity = CAPACITY_BY_SKU[variant.sku];
    if (!desiredCapacity) continue;
    mappedSkusSeen.add(variant.sku);
    const current = variant.attributes ?? {};
    if (current['ظرفیت'] === desiredCapacity) continue;
    const nextAttributes = { ...current, ظرفیت: desiredCapacity };
    const variantImage = (product.images ?? []).find((image) => image.variantId === variant.id);
    plan.variantChanges.push({
      id: variant.id,
      sku: variant.sku,
      oldCapacity: current['ظرفیت'] ?? null,
      newCapacity: desiredCapacity,
      body: {
        sku: variant.sku,
        price: variant.price,
        stock: variant.stock,
        discountPrice: variant.discountPrice ?? null,
        color: variant.color ?? null,
        size: variant.size ?? null,
        imageUrl: variantImage?.url ?? null,
        attributes: nextAttributes,
      },
    });
  }
  if (
    Object.keys(plan.changes).length > 0 ||
    plan.altChanges.length > 0 ||
    plan.variantChanges.length > 0
  ) {
    plans.push(plan);
  }
}

const missingSkus = Object.keys(CAPACITY_BY_SKU).filter((sku) => !mappedSkusSeen.has(sku));
if (target === 'prod' && missingSkus.length > 0) {
  console.error(`missing capacity SKUs on ${target}: ${missingSkus.join(', ')}`);
  process.exit(1);
}
if (target === 'staging' && missingSkus.length > 0) {
  console.log(`capacity SKUs not present on staging (expected on the older staging catalogue): ${missingSkus.length}`);
}

const productUpdateCount = plans.filter((plan) => Object.keys(plan.changes).length > 0).length;
const altUpdateCount = plans.reduce((sum, plan) => sum + plan.altChanges.length, 0);
const variantUpdateCount = plans.reduce((sum, plan) => sum + plan.variantChanges.length, 0);
console.log(`planned product updates=${productUpdateCount} image alt updates=${altUpdateCount} variant attribute updates=${variantUpdateCount}`);

for (const plan of plans) {
  const p = plan.product;
  console.log(`product ${p.slug} (${p.id})`);
  for (const [key, value] of Object.entries(plan.changes)) {
    const oldValue = p[key] ?? '';
    console.log(`  ${key}: ${JSON.stringify(oldValue).slice(0, 130)} -> ${JSON.stringify(value).slice(0, 130)}`);
  }
  for (const change of plan.altChanges) {
    console.log(`  image alt ${change.id}: ${JSON.stringify(change.oldAlt).slice(0, 100)} -> ${JSON.stringify(change.alt).slice(0, 100)}`);
  }
  for (const change of plan.variantChanges) {
    console.log(`  variant ${change.id} (${change.sku}) capacity: ${JSON.stringify(change.oldCapacity)} -> ${JSON.stringify(change.newCapacity)}`);
  }
}

let appliedProducts = 0;
let appliedImages = 0;
let appliedVariants = 0;
if (apply) {
  for (const plan of plans) {
    const product = plan.product;
    if (Object.keys(plan.changes).length > 0) {
      await api('PUT', `/api/v1/products/${product.id}`, {
        name: plan.changes.name ?? product.name,
        slug: plan.changes.slug ?? product.slug,
        description: plan.changes.description ?? product.description ?? '',
        categoryId: product.categoryId,
        brandId: product.brandId ?? null,
        isActive: product.isActive ?? product.status === 'published',
        status: product.status ?? 'published',
        seoTitle: plan.changes.seoTitle ?? product.seoTitle ?? null,
        seoDescription: plan.changes.seoDescription ?? product.seoDescription ?? null,
      });
      appliedProducts += 1;
    }
    for (const change of plan.altChanges) {
      await api('PATCH', `/api/v1/products/${product.id}/images/${change.id}`, {
        alt: change.alt,
        variantId: change.variantId,
      });
      appliedImages += 1;
    }
    for (const change of plan.variantChanges) {
      await api('PUT', `/api/v1/products/${product.id}/variants/${change.id}`, change.body);
      appliedVariants += 1;
    }
  }
  console.log(`applied products=${appliedProducts} images=${appliedImages} variants=${appliedVariants}`);

  let failed = 0;
  for (const fix of FIXES) {
    const row = bySlug.get(fix.oldSlug) ?? bySlug.get(fix.slug);
    const detail = await api('GET', `/api/v1/products/${row.id}`);
    const ok =
      detail.name === fix.name &&
      detail.slug === fix.slug &&
      (detail.description ?? '') === fix.description &&
      detail.seoTitle === fix.seoTitle &&
      detail.seoDescription === fix.seoDescription &&
      (detail.images ?? []).every((image) => (image.alt ?? '') === fix.name);
    if (!ok) {
      console.error(`verify failed: ${fix.slug}`);
      failed += 1;
      continue;
    }
    const oldResponse = await fetch(`${base}/product/${fix.oldSlug}?utm_source=test`, { redirect: 'manual' });
    const location = oldResponse.headers.get('location') ?? '';
    const expected = `/product/${fix.slug}?utm_source=test`;
    const newResponse = await fetch(`${base}/product/${fix.slug}`, { redirect: 'manual' });
    const newBody = await newResponse.text();
    const decoded = decodeHtml(newBody);
    const newOk =
      newResponse.status === 200 &&
      decoded.includes(fix.slug) &&
      decoded.includes(fix.seoTitle) &&
      decoded.includes(fix.name);
    const oldOk = oldResponse.status === 301 && location === expected;
    console.log(`verify ${fix.slug}: api=${ok} newPage=${newResponse.status} oldRedirect=${oldResponse.status} ${location}`);
    if (!newOk || !oldOk) failed += 1;
  }
  for (const [id, entry] of targets) {
    if (entry.kind !== 'capacity') continue;
    const detail = await api('GET', `/api/v1/products/${id}`);
    for (const variant of detail.variants ?? []) {
      const desired = CAPACITY_BY_SKU[variant.sku];
      if (!desired) continue;
      if ((variant.attributes ?? {})['ظرفیت'] !== desired) {
        console.error(`verify failed capacity: ${detail.slug} ${variant.sku}`);
        failed += 1;
      }
    }
  }
  if (failed > 0) {
    console.error(`verification failed with ${failed} problem(s)`);
    process.exit(1);
  }
  console.log('verification passed');
}
