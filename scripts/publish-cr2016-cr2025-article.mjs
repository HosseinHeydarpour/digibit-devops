// Publish the CR2016 vs CR2025 article through the admin API:
// - ensures the blog category «راهنمای خرید» (buying-guide) exists,
// - uploads the AI-illustrated cover and the mid-article image (or reuses them),
// - creates or updates the post as published.
//
// Usage: node publish-cr2016-cr2025-article.mjs <staging|prod> [--apply] [--rollback]
//
// Dry-run is the default. Re-running after a successful apply changes nothing.
// --rollback soft-deletes the post and removes the category if it is empty.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGETS = { staging: 'https://staging.digibitshop.ir', prod: 'https://digibitshop.ir' };
const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const apply = args.includes('--apply');
const rollback = args.includes('--rollback');

if (!TARGETS[target]) {
  console.error('usage: node publish-cr2016-cr2025-article.mjs <staging|prod> [--apply] [--rollback]');
  process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const ARTICLE_HTML = path.join(here, 'cr2016-vs-cr2025-article.html');
const COVER_JPG = path.join(here, 'cr2016-cr2025-cover.jpg');
const INLINE_JPG = path.join(here, 'cr2016-cr2025-inline.jpg');

const CATEGORY = { name: 'راهنمای خرید', slug: 'buying-guide', displayOrder: 3, isActive: true };
const POST = {
  title: 'تفاوت باتری CR2016 و CR2025 چیست؟ راهنمای کامل انتخاب',
  slug: 'cr2016-vs-cr2025-battery-difference',
  summary:
    'باتری‌های CR2016 و CR2025 هر دو ۲۰ میلی‌متری و ۳ ولتی هستند، اما ضخامت و ظرفیت یکسانی ندارند. در این راهنما تفاوتشان را می‌بینید و یاد می‌گیرید کدام مدل به دستگاه شما می‌خورد.',
  coverImageAlt: 'باتری سکه‌ای CR2016 در کنار باتری سکه‌ای CR2025',
  seoTitle: 'تفاوت باتری CR2016 و CR2025 چیست؟ | دیجی‌بیت',
  seoDescription:
    'تفاوت CR2016 و CR2025 در ضخامت و ظرفیت است؛ هر دو ۲۰ میلی‌متر و ۳ ولت‌اند. راهنمای انتخاب مدل درست برای ریموت، ساعت و ترازو.',
  status: 'published',
  authorName: 'حسین حیدرپور',
  authorBio:
    'بنیان‌گذار دیجی‌بیت و نویسندهٔ راهنماهای خرید؛ بررسی مشخصات فنی و انتخاب محصولات متناسب با نیاز.',
  takeaways: [
    'CR2016 نازک‌تر است (۱٫۶ میلی‌متر) و CR2025 ضخیم‌تر (۲٫۵ میلی‌متر).',
    'هر دو قطر ۲۰ میلی‌متر و ولتاژ نامی ۳ ولت دارند؛ تفاوت اصلی در ضخامت و ظرفیت است.',
    'برای خرید، کد روی محفظه یا دفترچهٔ دستگاه را ملاک بگیرید؛ قطر یکسان دلیل جایگزینی نیست.',
  ],
  faqs: [
    {
      question: 'تفاوت اصلی CR2016 و CR2025 چیست؟',
      answer:
        'قطر هر دو ۲۰ میلی‌متر و ولتاژ نامی هر دو ۳ ولت است. CR2016 ضخامت ۱٫۶ میلی‌متر و CR2025 ضخامت ۲٫۵ میلی‌متر دارد و معمولاً ظرفیت CR2025 بیشتر است.',
    },
    {
      question: 'آیا می‌توان از CR2025 به جای CR2016 استفاده کرد؟',
      answer:
        'در حالت کلی خیر، مگر سازندهٔ دستگاه صراحتاً هر دو مدل را مجاز کرده باشد. باتری ضخیم‌تر ممکن است درپوش را نبندد یا به نگهدارنده فشار بیاورد.',
    },
    {
      question: 'آیا CR2016 و CR2025 شارژی هستند؟',
      answer:
        'خیر. هر دو باتری اولیهٔ لیتیومی غیرقابل شارژ هستند و نباید در شارژر گذاشته شوند.',
    },
    {
      question: 'آیا دو باتری CR2016 جای یک CR2032 را می‌گیرند؟',
      answer:
        'خیر. در اتصال سری ولتاژ نامی حدود ۶ ولت می‌شود و معادل CR2032 سه ولتی نیست.',
    },
    {
      question: 'اگر کد باتری پاک شده باشد چه کنیم؟',
      answer:
        'نوشتهٔ داخل محفظه و دفترچهٔ دستگاه را بررسی کنید. اگر نبود، نام و مدل دستگاه را از سازنده یا پشتیبانی بپرسید. اندازه‌گیری قطر به‌تنهایی کافی نیست، چون CR2016 و CR2025 هر دو ۲۰ میلی‌متر هستند.',
    },
    {
      question: 'آیا باتری CR2032 جایگزین CR2025 می‌شود؟',
      answer:
        'در حالت کلی خیر. CR2032 ضخامت ۳٫۲ میلی‌متر دارد و از CR2025 با ضخامت ۲٫۵ میلی‌متر ضخیم‌تر است؛ فقط اگر سازندهٔ دستگاه هر دو مدل را مجاز کرده باشد می‌توانید از آن استفاده کنید.',
    },
    {
      question: 'باتری سکه‌ای را چطور نگهداری کنیم؟',
      answer:
        'باتری‌های سکه‌ای را در جای خشک و خنک، دور از نور مستقیم و منابع گرما و دور از دسترس کودکان نگه دارید. باتری‌های سری CR قابل شارژ نیستند و نباید در شارژر گذاشته شوند.',
    },
  ],
};
const INLINE_ALT =
  'ریموت کنترل، ترازوی دیجیتال، ساعت مچی، ماشین‌حساب و دو باتری سکه‌ای روی میز';
const INLINE_CAPTION =
  'باتری سکه‌ای در ریموت، ترازو، ساعت و ماشین‌حساب کاربرد دارد؛ مدل دقیق را از محفظه یا دفترچهٔ دستگاه بخوانید.';
const INLINE_HEADING = '<h2>کدام مدل برای چه دستگاهی مناسب است؟</h2>';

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

async function uploadImage(filePath, fileName) {
  const form = new FormData();
  form.append('file', new Blob([fs.readFileSync(filePath)], { type: 'image/jpeg' }), fileName);
  form.append('context', 'content');
  const response = await fetch(`${base}/api/v1/media`, {
    method: 'POST',
    headers: { cookie, 'x-requested-with': 'XMLHttpRequest' },
    body: form,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`POST /api/v1/media -> ${response.status}: ${text.slice(0, 300)}`);
  }
  return camelize(await response.json());
}

async function ensureMedia(fileName, filePath) {
  const stem = fileName.replace(/\.jpg$/, '');
  const page = await api('GET', `/api/v1/media?query=${encodeURIComponent(stem)}&page=1&pageSize=48`);
  const found = (page?.items ?? []).find((asset) => asset.fileName === fileName);
  if (found) {
    console.log(`same    media ${fileName} (${found.id})`);
    return { asset: found, changed: false };
  }
  console.log(`upload  media ${fileName} (context=content)`);
  if (!apply) return { asset: null, changed: true };
  const uploaded = await uploadImage(filePath, fileName);
  console.log(`applied media ${fileName}: ${uploaded.id} ${uploaded.url}`);
  return { asset: uploaded, changed: true };
}

function contentFingerprint(html) {
  const text = String(html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  const hrefs = [...String(html ?? '').matchAll(/href="([^"]+)"/g)].map((match) => match[1]).sort();
  const imgs = [...String(html ?? '').matchAll(/src="([^"]+)"/g)].map((match) => match[1]).sort();
  return `${text}|${hrefs.join(',')}|${imgs.join(',')}`;
}

const rawArticle = fs
  .readFileSync(ARTICLE_HTML, 'utf8')
  .replace(/<h1[\s\S]*?<\/h1>/i, '')
  .trim();
if (!rawArticle.startsWith('<p>')) {
  console.error('article HTML must start with a paragraph (no H1 inside contentHtml)');
  process.exit(1);
}
if (!rawArticle.includes(INLINE_HEADING)) {
  console.error('inline image anchor heading not found in article HTML');
  process.exit(1);
}

function buildContent(inlineUrl) {
  const img = `<p><img src="${inlineUrl}" alt="${INLINE_ALT}" width="1344" height="756"></p>`;
  const caption = `<p>[caption]${INLINE_CAPTION}[/caption]</p>`;
  return rawArticle.replace(INLINE_HEADING, `${INLINE_HEADING}\n${img}\n${caption}`);
}

console.log(`target=${target} mode=${rollback ? 'ROLLBACK' : apply ? 'APPLY' : 'DRY-RUN'}`);

// 1. Category
const categories = (await api('GET', '/api/v1/admin/blog/categories')) ?? [];
let category = categories.find((row) => row.slug === CATEGORY.slug);
let categoryId = category?.id ?? null;
if (!category) {
  console.log(`create  category ${CATEGORY.name} (${CATEGORY.slug})`);
  if (apply) {
    category = await api('POST', '/api/v1/admin/blog/categories', CATEGORY);
    categoryId = category.id;
    console.log(`applied category ${CATEGORY.slug}: ${categoryId}`);
  }
} else if (
  category.name !== CATEGORY.name ||
  category.displayOrder !== CATEGORY.displayOrder ||
  category.isActive !== CATEGORY.isActive
) {
  console.log(`update  category ${CATEGORY.slug}`);
  if (apply) {
    await api('PUT', `/api/v1/admin/blog/categories/${category.id}`, CATEGORY);
    console.log(`applied category ${CATEGORY.slug}`);
  }
} else {
  console.log(`same    category ${CATEGORY.slug}`);
}

// 2. Cover + inline image (reused by file name so a re-run never uploads duplicates)
const coverResult = await ensureMedia('cr2016-cr2025-cover.jpg', COVER_JPG);
const inlineResult = await ensureMedia('cr2016-cr2025-inline.jpg', INLINE_JPG);
const coverId = coverResult.asset?.id ?? null;
const inlineAsset = inlineResult.asset;
const inlineUrl = inlineAsset ? inlineAsset.absoluteUrl || `${base}${inlineAsset.url}` : null;

// 3. Post
const list = await api('GET', '/api/v1/admin/blog/posts?page=1&pageSize=100');
const existingSummary = (list?.items ?? []).find((row) => row.slug === POST.slug);
const existing = existingSummary
  ? await api('GET', `/api/v1/admin/blog/posts/${existingSummary.id}`)
  : null;

if (rollback) {
  if (!existing) {
    console.log(`same    post ${POST.slug} is already absent`);
  } else {
    console.log(`delete  post ${POST.slug} (${existing.id})`);
    if (apply) {
      await api('DELETE', `/api/v1/admin/blog/posts/${existing.id}`);
      console.log(`applied delete post ${POST.slug}`);
    }
  }
  const freshCategories = (await api('GET', '/api/v1/admin/blog/categories')) ?? [];
  const freshCategory = freshCategories.find((row) => row.slug === CATEGORY.slug);
  if (freshCategory && freshCategory.postCount === 0) {
    console.log(`delete  category ${CATEGORY.slug}`);
    if (apply) {
      await api('DELETE', `/api/v1/admin/blog/categories/${freshCategory.id}`);
      console.log(`applied delete category ${CATEGORY.slug}`);
    }
  } else if (freshCategory) {
    console.log(`keep    category ${CATEGORY.slug} (postCount=${freshCategory.postCount})`);
  }
  process.exit(0);
}

if (!apply && (!categoryId || !coverId || !inlineUrl)) {
  console.log('planned post create is waiting for category and image uploads');
  process.exit(0);
}

const desired = {
  title: POST.title,
  slug: POST.slug,
  summary: POST.summary,
  contentHtml: buildContent(inlineUrl),
  categoryId,
  coverMediaAssetId: coverId,
  coverImageAlt: POST.coverImageAlt,
  seoTitle: POST.seoTitle,
  seoDescription: POST.seoDescription,
  status: POST.status,
  publishedAtUtc: existing?.publishedAtUtc ?? null,
  relatedPostIds: [],
  authorName: POST.authorName,
  authorBio: POST.authorBio,
  faqs: POST.faqs,
  takeaways: POST.takeaways,
};

let changed = false;
if (!existing) {
  console.log(`create  post ${POST.slug}`);
  changed = true;
  if (apply) {
    const created = await api('POST', '/api/v1/admin/blog/posts', {
      ...desired,
      publishedAtUtc: null,
    });
    console.log(`applied create post ${POST.slug}: ${created.id}`);
  }
} else {
  const diffs = [];
  for (const key of [
    'title',
    'slug',
    'summary',
    'coverImageAlt',
    'seoTitle',
    'seoDescription',
    'status',
    'authorName',
    'authorBio',
  ]) {
    if (String(existing[key] ?? '') !== String(desired[key] ?? '')) diffs.push(key);
  }
  for (const key of ['faqs', 'takeaways']) {
    if (JSON.stringify(existing[key] ?? []) !== JSON.stringify(desired[key])) diffs.push(key);
  }
  if (existing.categoryId !== desired.categoryId) diffs.push('categoryId');
  if ((existing.coverMediaAssetId ?? null) !== desired.coverMediaAssetId) diffs.push('coverMediaAssetId');
  if (contentFingerprint(existing.contentHtml) !== contentFingerprint(desired.contentHtml)) {
    diffs.push('contentHtml');
  }
  if (diffs.length === 0) {
    console.log(`same    post ${POST.slug} (${existing.status})`);
  } else {
    console.log(`update  post ${POST.slug} [${diffs.join(', ')}]`);
    changed = true;
    if (apply) {
      await api('PUT', `/api/v1/admin/blog/posts/${existing.id}`, {
        ...desired,
        rowVersion: existing.rowVersion,
      });
      console.log(`applied update post ${POST.slug}`);
    }
  }
}

if (apply) {
  const verify = await api('GET', '/api/v1/admin/blog/posts?page=1&pageSize=100');
  const row = (verify?.items ?? []).find((item) => item.slug === POST.slug);
  if (!row) {
    console.error('verification failed: post not found after apply');
    process.exit(1);
  }
  const detail = await api('GET', `/api/v1/admin/blog/posts/${row.id}`);
  const hasInline = Boolean(inlineAsset && detail.contentHtml?.includes(inlineAsset.url));
  const hasCards =
    detail.contentHtml?.includes('[product:verity-cr2016-coin-battery]') &&
    detail.contentHtml?.includes('[product:verity-cr2025-coin-battery]');
  const hasCaption = detail.contentHtml?.includes('[caption]');
  console.log(
    `verified post id=${row.id} slug=${row.slug} status=${row.status} category=${row.category?.slug} cover=${row.coverImageUrl ?? 'none'} inline=${hasInline} cards=${Boolean(hasCards)} caption=${Boolean(hasCaption)} faqs=${detail.faqs?.length ?? 0} takeaways=${detail.takeaways?.length ?? 0} author=${detail.authorName}`,
  );
  if (!hasInline || !hasCards || !hasCaption || (detail.faqs?.length ?? 0) !== POST.faqs.length) {
    console.error('verification failed: structured blocks are missing after apply');
    process.exit(1);
  }
  if (!changed) console.log('nothing changed');
}
