// Rewrite the AIRSKY Type-C MHL cable product copy from the back of its box:
// the cable only works with the phones, tablets and computers listed there.
// Applies through the admin API; each run compares stored values first, so
// re-running after a successful apply changes nothing.
//
// Usage: node update-airsky-mhl-description-2026-12-25.mjs <staging|prod> [--apply]
//
// Dry-run is the default.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGETS = { staging: 'https://staging.digibitshop.ir', prod: 'https://digibitshop.ir' };
const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const apply = args.includes('--apply');

if (!TARGETS[target]) {
  console.error('usage: node update-airsky-mhl-description-2026-12-25.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const SLUG = 'airsky-type-c-mhl-cable';

const DESCRIPTION = `<p>کابل تبدیل تصویر موبایل به تلویزیون (MHL) برند AIRSKY با کانکتور تایپ سی فقط روی گوشی‌ها و دستگاه‌هایی جواب می‌دهد که نامشان در فهرست سازگاری پشت جعبه نوشته شده است. اگر مدل گوشی شما در این فهرست نیست، این کابل برای آن کار نمی‌کند.</p>
<p>طبق توضیحات روی جعبه، این کابل USB-C به HDTV (HDMI) تصویر گوشی یا کامپیوتر را روی تلویزیون، مانیتور یا پروژکتور نمایش می‌دهد و تا کیفیت 4K پشتیبانی می‌کند. با آن می‌توانید فیلم و سریال، موزیک، ویدیو، عکس و محتوای مرورگر یا یوتیوب را از صفحه گوشی روی نمایشگر بزرگ‌تر تماشا کنید.</p>
<h3>گوشی‌های سازگار (طبق جدول پشت جعبه)</h3>
<ul>
<li><strong>Huawei:</strong> Mate 10، Mate 20 / 20 Pro، Mate 10 Pro، P20، P20 Pro، P30 Pro / P30، Honor Note 10</li>
<li><strong>Samsung:</strong> S8 / S8+، S9 / S9+، S10، Note8، Note9</li>
<li><strong>OPPO:</strong> R17 Pro</li>
<li><strong>HTC:</strong> U11</li>
<li><strong>LG:</strong> G5، G6</li>
<li><strong>Smartisan:</strong> R1، Pro 2S</li>
</ul>
<h3>تبلت‌های سازگار</h3>
<ul>
<li><strong>Apple:</strong> iPad Pro 2018</li>
<li><strong>Huawei:</strong> M5</li>
</ul>
<h3>رایانه‌های سازگار (PC)</h3>
<ul>
<li><strong>Apple:</strong> MacBook A1534 (2015)، MacBook A1534 (2017)، MacBook Pro 2016، MacBook Pro 2017</li>
<li><strong>Huawei:</strong> MateBook X، MateBook X Pro، MateBook E (روی جعبه به‌صورت MacBookX، MacBookXPro، MacBookE چاپ شده)</li>
<li><strong>Xiaomi:</strong> Air 12.5 / 13.3 اینچ، Pro 15.6 اینچ، Xiaomi Game Book</li>
<li><strong>Asus:</strong> ZenBook 3U، U306، U321، U4100، سری ROG، UX501</li>
<li><strong>Acer:</strong> Swift 7</li>
<li><strong>HP:</strong> Elite X2، Pavilion X2، EliteBook Folio G1، Spectre 13</li>
<li><strong>MSI:</strong> GS40</li>
<li><strong>Dell:</strong> XPS13، XPS15</li>
<li><strong>Lenovo:</strong> Yoga5 Pro، ThinkPad X1 Carbon 2017، Miix 720، Air 3 Pro، ThinkPad 13</li>
<li><strong>Google:</strong> Chromebook Pixel، Pixelbook Pen</li>
<li><strong>Razer:</strong> Blade Stealth</li>
<li><strong>Microsoft:</strong> Surface Book 2</li>
</ul>
<p>داشتن درگاه تایپ سی به‌تنهایی کافی نیست؛ دستگاه مبدأ باید از خروجی تصویر از طریق تایپ سی پشتیبانی کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.</p>`;

const SEO_DESCRIPTION =
  'کابل MHL تایپ سی برند AIRSKY با تصویر 4K طبق بسته‌بندی؛ فقط با گوشی‌ها و دستگاه‌های فهرست‌شده پشت جعبه سازگار است. خرید از دیجی‌بیت با ارسال پیشتاز.';

const REQUIRED_PHRASES = [
  'فقط روی گوشی‌ها و دستگاه‌هایی جواب می‌دهد',
  'Mate 10',
  'Mate 20 / 20 Pro',
  'S8 / S8+',
  'iPad Pro 2018',
  'Surface Book 2',
];

const visibleText = DESCRIPTION.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
if (visibleText.length < 80) {
  console.error(`description visible length ${visibleText.length} is below the 80-char publish gate`);
  process.exit(1);
}
const seoLength = [...SEO_DESCRIPTION].length;
if (seoLength < 120 || seoLength > 160) {
  console.error(`seoDescription length ${seoLength} is outside 120..160`);
  process.exit(1);
}
for (const text of [DESCRIPTION, SEO_DESCRIPTION]) {
  if (/[—–]/.test(text) || text.includes('--')) {
    console.error('copy contains an em/en dash or double hyphen');
    process.exit(1);
  }
}
for (const phrase of REQUIRED_PHRASES) {
  if (!visibleText.includes(phrase)) {
    console.error(`copy is missing required phrase: ${phrase}`);
    process.exit(1);
  }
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

function decodeHtml(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/gi, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'}`);

const items = [];
for (let page = 1; page <= 10; page += 1) {
  const body = await api('GET', `/api/v1/products?includeInactive=true&page=${page}&pageSize=48`);
  items.push(...(body?.items ?? []));
  if (items.length >= (body?.total ?? 0)) break;
}
const row = items.find((item) => item.slug === SLUG);
if (!row) {
  console.error(`product not found by slug: ${SLUG}`);
  process.exit(1);
}
const product = await api('GET', `/api/v1/products/${row.id}`);
if (!/AIRSKY/i.test(product.name ?? '')) {
  console.error(`refusing to update unexpected product name: ${product.name}`);
  process.exit(1);
}

const changes = [];
if ((product.description ?? '') !== DESCRIPTION) changes.push('description');
if ((product.seoDescription ?? '') !== SEO_DESCRIPTION) changes.push('seoDescription');

console.log(`product id=${product.id} slug=${product.slug} status=${product.status}`);
console.log(`current description chars=${(product.description ?? '').length} planned=${DESCRIPTION.length}`);
console.log(`current seoDescription chars=${[...(product.seoDescription ?? '')].length} planned=${seoLength}`);
console.log(changes.length === 0 ? 'same   ' + SLUG : `update ${SLUG} [${changes.join(', ')}]`);

let applied = 0;
let unchanged = 0;
if (changes.length === 0) {
  unchanged += 1;
} else if (apply) {
  await api('PUT', `/api/v1/products/${product.id}`, {
    name: product.name,
    slug: product.slug,
    description: DESCRIPTION,
    categoryId: product.categoryId,
    brandId: product.brandId ?? null,
    isActive: product.isActive ?? product.status === 'published',
    status: product.status ?? 'published',
    seoTitle: product.seoTitle,
    seoDescription: SEO_DESCRIPTION,
  });
  applied += 1;

  const saved = await api('GET', `/api/v1/products/${product.id}`);
  const pageHtml = decodeHtml(await fetch(`${base}/product/${SLUG}`).then((response) => response.text()));
  const apiOk =
    saved.description === DESCRIPTION &&
    saved.seoDescription === SEO_DESCRIPTION &&
    saved.name === product.name &&
    saved.slug === product.slug;
  const pageOk =
    pageHtml.includes('فقط روی گوشی‌ها و دستگاه‌هایی جواب می‌دهد') &&
    pageHtml.includes('Mate 20 / 20 Pro') &&
    pageHtml.includes('Surface Book 2') &&
    pageHtml.includes(SEO_DESCRIPTION);
  console.log(`verified api=${apiOk} page=${pageOk}`);
  if (!apiOk || !pageOk) {
    console.error('verification failed; inspect stored values before retrying');
    process.exit(1);
  }
}

console.log(
  `summary target=${target} mode=${apply ? 'apply' : 'dry-run'} planned=${changes.length > 0 ? 1 : 0} applied=${applied} unchanged=${unchanged}`,
);
