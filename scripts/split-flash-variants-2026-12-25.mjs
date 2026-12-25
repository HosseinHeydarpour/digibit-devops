// Split the dual-capacity flash-memory products into single-variant products
// (2026-12-25). The Torob reviewer asked for one page per capacity, with the
// capacity in the title/specs and the matching version photo.
//
// The existing product keeps its id (and Torob page_unique={productId}) and the
// lower capacity; the higher-capacity variant moves to a new product with its own
// slug, title, SEO copy and photo. The lower capacity matches what Torob already
// has registered under the old product id.
//
// Usage: node split-flash-variants-2026-12-25.mjs <staging|prod> [--apply]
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
  console.error('usage: node split-flash-variants-2026-12-25.mjs <staging|prod> [--apply]');
  process.exit(1);
}

const SPLITS = [
  {
    oldSlug: 'panatech-p401-usb2-flash',
    lowerSku: 'PAN-32-401',
    upperSku: 'PAN-64-401',
    lower: {
      name: 'فلش مموری پاناتک مدل P401 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'panatech-p401-32gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P401 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P401 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0؛ مناسب ذخیره اسناد، عکس و موسیقی، با تضمین اصالت و ارسال پست پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P401 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای ذخیره‌سازی و انتقال فایل‌های روزمره به کار می‌رود. ساختار بدنه این مدل ساده و کم‌حجم است و درگاه USB آن با کامپیوتر، تلویزیون و دستگاه‌های دارای پورت USB سازگار است.\nظرفیت ۳۲ گیگابایت برای عکس، موسیقی، اسناد کاری و فایل‌های درسی مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری پاناتک مدل P401 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'panatech-p401-64gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P401 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P401 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0؛ مناسب آرشیو عکس، ویدیو و فایل‌های حجیم‌تر، با تضمین اصالت و ارسال پست پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P401 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0 برای ذخیره‌سازی و انتقال فایل‌های روزمره به کار می‌رود. ساختار بدنه این مدل ساده و کم‌حجم است و درگاه USB آن با کامپیوتر، تلویزیون و دستگاه‌های دارای پورت USB سازگار است.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، موسیقی، اسناد کاری و فایل‌های حجیم‌تر مناسب است؛ اگر به دنبال انتقال سریع‌تر فایل‌های سنگین هستید، مدل‌های USB 3.0 گزینه بهتری هستند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'panatech-p402-usb2-flash',
    lowerSku: 'PAN-16-402',
    upperSku: 'PAN-32-402',
    lower: {
      name: 'فلش مموری پاناتک مدل P402 USB 2.0 ظرفیت 16 گیگابایت',
      slug: 'panatech-p402-16gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P402 16 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P402 با ظرفیت ۱۶ گیگابایت و رابط USB 2.0؛ مناسب انتقال اسناد، عکس و فایل‌های درسی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P402 با ظرفیت ۱۶ گیگابایت و رابط USB 2.0 برای جابه‌جایی اسناد، عکس و فایل‌های روزمره عرضه شده است. این مدل برای کسانی مناسب است که به فضای ذخیره‌سازی قابل حمل برای مدارک، فایل‌های درسی یا نصب نرم‌افزار نیاز دارند.\nاین فلش با دستگاه‌های دارای پورت USB سازگار است و برای پخش موسیقی در ضبط خودرو نیز کاربرد دارد. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری پاناتک مدل P402 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'panatech-p402-32gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P402 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P402 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0؛ فضای بیشتر برای عکس، موسیقی و فایل‌های درسی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P402 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای جابه‌جایی اسناد، عکس و فایل‌های روزمره عرضه شده است. فضای ۳۲ گیگابایتی آن برای مجموعه‌ای از عکس‌ها، موسیقی و فایل‌های درسی کافی است.\nاین فلش با دستگاه‌های دارای پورت USB سازگار است و برای پخش موسیقی در ضبط خودرو نیز کاربرد دارد. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'panatech-p403-usb2-flash',
    lowerSku: 'PAN-32-403',
    upperSku: 'PAN-64-403',
    lower: {
      name: 'فلش مموری پاناتک مدل P403 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'panatech-p403-32gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P403 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P403 با ظرفیت ۳۲ گیگابایت، رابط USB 2.0 و بدنه فلزی؛ مناسب نگهداری عکس و اسناد، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P403 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای ذخیره و انتقال فایل‌های روزمره عرضه شده است. بدنه فلزی و طراحی جمع‌وجور آن حمل فلش را ساده می‌کند و برای اتصال به کامپیوتر، تلویزیون و پخش‌کننده‌های دارای پورت USB مناسب است.\nاین ظرفیت برای نگهداری عکس، موسیقی، اسناد و فایل‌های درسی مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری پاناتک مدل P403 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'panatech-p403-64gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P403 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P403 با ظرفیت ۶۴ گیگابایت، رابط USB 2.0 و بدنه فلزی؛ مناسب آرشیو عکس، ویدیو و فایل‌های حجیم‌تر، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P403 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0 برای ذخیره و انتقال فایل‌های روزمره عرضه شده است. بدنه فلزی و طراحی جمع‌وجور آن حمل فلش را ساده می‌کند و برای اتصال به کامپیوتر، تلویزیون و پخش‌کننده‌های دارای پورت USB مناسب است.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، ویدیوهای کوتاه و فایل‌های حجیم‌تر مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'panatech-p405-usb2-flash',
    lowerSku: 'PAN-16-405',
    upperSku: 'PAN-32-405',
    lower: {
      name: 'فلش مموری پاناتک مدل P405 USB 2.0 ظرفیت 16 گیگابایت',
      slug: 'panatech-p405-16gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P405 16 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P405 با ظرفیت ۱۶ گیگابایت و رابط USB 2.0؛ طراحی کوچک و جیبی برای اسناد و فایل‌های کم‌حجم، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P405 با ظرفیت ۱۶ گیگابایت و رابط USB 2.0 برای ذخیره فایل‌های کم‌حجم مانند اسناد، عکس و موسیقی عرضه شده است. طراحی کوچک این فلش باعث می‌شود به راحتی در جیب یا کیف قرار بگیرد و همراه دستگاه‌های مختلف باشد.\nاین محصول برای کسانی مناسب است که برای انتقال مدارک یا فایل‌های درسی به فضای قابل حمل نیاز دارند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری پاناتک مدل P405 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'panatech-p405-32gb-usb2-flash',
      seoTitle: 'فلش مموری پاناتک P405 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری پاناتک مدل P405 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0؛ طراحی کوچک و جیبی برای موسیقی و فایل‌های روزمره، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری پاناتک مدل P405 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای ذخیره فایل‌های روزمره مانند اسناد، عکس و موسیقی عرضه شده است. طراحی کوچک این فلش باعث می‌شود به راحتی در جیب یا کیف قرار بگیرد و همراه دستگاه‌های مختلف باشد.\nظرفیت ۳۲ گیگابایت برای موسیقی، عکس‌های بیشتر و فایل‌های روزمره مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'verity-v820-usb2-flash',
    lowerSku: 'VER-32-820',
    upperSku: 'VER-64-820',
    lower: {
      name: 'فلش مموری وریتی مدل V-820 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'verity-v820-32gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-820 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-820 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0؛ گزینه‌ای برای جابه‌جایی روزمره فایل‌های سبک و متوسط، با ارسال پست پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-820 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای استفاده‌های روزمره و جابه‌جایی فایل‌های سبک و متوسط عرضه شده است. این مدل با بسته‌بندی آبی و طراحی بدنه جمع‌وجور شناخته می‌شود و درگاه USB آن با کامپیوتر، تلویزیون و پخش‌کننده‌های خودرو سازگار است.\nظرفیت ۳۲ گیگابایت برای نگهداری اسناد، عکس، موسیقی و فایل‌های درسی مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری وریتی مدل V-820 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'verity-v820-64gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-820 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-820 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0؛ مناسب آرشیو عکس و فایل‌های حجیم‌تر، با تضمین اصالت و ارسال پست پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-820 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0 برای استفاده‌های روزمره و جابه‌جایی فایل‌های سبک و متوسط عرضه شده است. این مدل با بسته‌بندی آبی و طراحی بدنه جمع‌وجور شناخته می‌شود و درگاه USB آن با کامپیوتر، تلویزیون و پخش‌کننده‌های خودرو سازگار است.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، موسیقی و فایل‌های حجیم‌تر مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'verity-v823-usb2-flash',
    lowerSku: 'VER-32-823',
    upperSku: 'VER-64-823',
    lower: {
      name: 'فلش مموری وریتی مدل V-823 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'verity-v823-32gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-823 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-823 نسخه USB 2.0 با ظرفیت ۳۲ گیگابایت؛ مناسب ذخیره روزمره اسناد و موسیقی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-823 نسخه USB 2.0 با ظرفیت ۳۲ گیگابایت برای ذخیره‌سازی روزمره و انتقال اسناد، عکس و موسیقی عرضه شده است. بسته‌بندی آبی این مدل مشخص می‌کند که رابط آن USB 2.0 است و برای دستگاه‌های معمولی و پخش‌کننده‌های خودرو مناسب به نظر می‌رسد.\nاین محصول برای کسانی مناسب است که به دنبال فلشی ساده برای کارهای روزمره هستند. اگر بیشتر فایل‌های سنگین جابه‌جا می‌کنید، نسخه USB 3.0 همین مدل زمان کمتری صرف انتقال می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری وریتی مدل V-823 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'verity-v823-64gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-823 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-823 نسخه USB 2.0 با ظرفیت ۶۴ گیگابایت؛ مناسب آرشیو عکس و فایل‌های حجیم‌تر، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-823 نسخه USB 2.0 با ظرفیت ۶۴ گیگابایت برای ذخیره‌سازی روزمره و انتقال اسناد، عکس و موسیقی عرضه شده است. بسته‌بندی آبی این مدل مشخص می‌کند که رابط آن USB 2.0 است و برای دستگاه‌های معمولی و پخش‌کننده‌های خودرو مناسب به نظر می‌رسد.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، موسیقی و فایل‌های حجیم‌تر مناسب است. اگر بیشتر فایل‌های سنگین جابه‌جا می‌کنید، نسخه USB 3.0 همین مدل زمان کمتری صرف انتقال می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'verity-v901-usb2-flash',
    lowerSku: 'VER-32-901',
    upperSku: 'VER-64-901',
    lower: {
      name: 'فلش مموری وریتی مدل V-901 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'verity-v901-32gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-901 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-901 با ظرفیت ۳۲ گیگابایت، رابط USB 2.0 و حلقه اتصال به کلید؛ مناسب استفاده روزمره، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-901 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای ذخیره و جابه‌جایی فایل‌های روزمره عرضه شده است. طراحی بدنه این مدل دارای حلقه اتصال به کلید است تا حمل آن در جیب یا کیف ساده‌تر باشد و گم‌شدن فلش کمتر اتفاق بیفتد.\nاین فلش برای عکس، موسیقی، اسناد درسی و فایل‌های اداری مناسب است و با دستگاه‌های دارای درگاه USB کار می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری وریتی مدل V-901 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'verity-v901-64gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-901 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-901 با ظرفیت ۶۴ گیگابایت، رابط USB 2.0 و حلقه اتصال به کلید؛ مناسب آرشیو و فایل‌های حجیم‌تر، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-901 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0 برای ذخیره و جابه‌جایی فایل‌های روزمره عرضه شده است. طراحی بدنه این مدل دارای حلقه اتصال به کلید است تا حمل آن در جیب یا کیف ساده‌تر باشد و گم‌شدن فلش کمتر اتفاق بیفتد.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، ویدیوهای کوتاه و فایل‌های اداری حجیم‌تر مناسب است و با دستگاه‌های دارای درگاه USB کار می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'verity-v903-usb2-flash',
    lowerSku: 'VER-32-903',
    upperSku: 'VER-64-903',
    lower: {
      name: 'فلش مموری وریتی مدل V-903 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'verity-v903-32gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-903 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-903 با ظرفیت ۳۲ گیگابایت، رابط USB 2.0 و بدنه چرخشی بدون درپوش؛ مناسب اسناد و عکس، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-903 با ظرفیت ۳۲ گیگابایت و رابط USB 2.0 برای استفاده روزمره و انتقال فایل‌های کوچک و متوسط طراحی شده است. بدنه این مدل به صورت چرخشی باز می‌شود و نیازی به درپوش جداگانه ندارد؛ بنابراین استفاده و حمل آن ساده است.\nاین فلش برای اسناد، عکس، موسیقی و فایل‌های درسی مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری وریتی مدل V-903 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'verity-v903-64gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-903 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-903 با ظرفیت ۶۴ گیگابایت، رابط USB 2.0 و بدنه چرخشی بدون درپوش؛ مناسب آرشیو عکس و فایل‌های حجیم‌تر، با ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-903 با ظرفیت ۶۴ گیگابایت و رابط USB 2.0 برای استفاده روزمره و انتقال فایل‌های کوچک و متوسط طراحی شده است. بدنه این مدل به صورت چرخشی باز می‌شود و نیازی به درپوش جداگانه ندارد؛ بنابراین استفاده و حمل آن ساده است.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، موسیقی و فایل‌های حجیم‌تر مناسب است. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'verity-v907-usb2-flash',
    lowerSku: 'VER-32-907',
    upperSku: 'VER-64-907',
    lower: {
      name: 'فلش مموری وریتی مدل V-907 USB 2.0 ظرفیت 32 گیگابایت',
      slug: 'verity-v907-32gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-907 32 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-907 نسخه USB 2.0 با ظرفیت ۳۲ گیگابایت و آویز کلید؛ مناسب ذخیره اسناد و موسیقی، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-907 نسخه USB 2.0 با ظرفیت ۳۲ گیگابایت برای ذخیره و انتقال اسناد، عکس و موسیقی عرضه شده است. این مدل با بدنه دارای آویز کلید و بسته‌بندی آبی عرضه می‌شود و از نسخه USB 3.0 همین مدل متمایز است.\nظرفیت ۳۲ گیگابایت برای کارهای روزمره پاسخ‌گوی نیاز شماست. اگر بیشتر فایل‌های حجیم جابه‌جا می‌کنید، نسخه USB 3.0 زمان کمتری صرف انتقال می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری وریتی مدل V-907 USB 2.0 ظرفیت 64 گیگابایت',
      slug: 'verity-v907-64gb-usb2-flash',
      seoTitle: 'فلش مموری وریتی V-907 64 گیگ USB 2.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-907 نسخه USB 2.0 با ظرفیت ۶۴ گیگابایت و آویز کلید؛ مناسب آرشیو عکس و فایل‌های حجیم‌تر، با تضمین اصالت و ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-907 نسخه USB 2.0 با ظرفیت ۶۴ گیگابایت برای ذخیره و انتقال اسناد، عکس و موسیقی عرضه شده است. این مدل با بدنه دارای آویز کلید و بسته‌بندی آبی عرضه می‌شود و از نسخه USB 3.0 همین مدل متمایز است.\nظرفیت ۶۴ گیگابایت برای آرشیو عکس، موسیقی و فایل‌های حجیم‌تر مناسب است؛ اگر بیشتر فایل‌های حجیم جابه‌جا می‌کنید، نسخه USB 3.0 زمان کمتری صرف انتقال می‌کند. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
  {
    oldSlug: 'verity-v907-usb3-flash',
    lowerSku: 'VER-32-907-3.1',
    upperSku: 'VER-64-907-3.1',
    lower: {
      name: 'فلش مموری وریتی مدل V-907 USB 3.0 ظرفیت 32 گیگابایت',
      slug: 'verity-v907-32gb-usb3-flash',
      seoTitle: 'فلش مموری وریتی V-907 32 گیگ USB 3.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-907 با رابط USB 3.0 و ظرفیت ۳۲ گیگابایت؛ مقاوم در برابر رطوبت و ضربه، مناسب انتقال سریع فایل‌ها، با ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-907 با رابط USB 3.0 و ظرفیت ۳۲ گیگابایت عرضه شده است و برای انتقال سریع‌تر فایل‌های حجیم مناسب است. طبق مشخصات ثبت‌شده، این مدل حدود ۱۶ گرم وزن و ابعاد ۳۰ در ۱۲ در ۹ میلی‌متر دارد، بدنه‌ای پلاستیکی دارد و در برابر رطوبت و ضربه مقاوم است.\nظرفیت ۳۲ گیگابایت برای فایل‌های روزمره و پروژه‌های متوسط کافی است. این فلش دارای درپوش است و گارانتی معتبر آسان‌سرویس وریتی دارد. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
    upper: {
      name: 'فلش مموری وریتی مدل V-907 USB 3.0 ظرفیت 64 گیگابایت',
      slug: 'verity-v907-64gb-usb3-flash',
      seoTitle: 'فلش مموری وریتی V-907 64 گیگ USB 3.0 | دیجی‌بیت',
      seoDescription:
        'فلش مموری وریتی مدل V-907 با رابط USB 3.0 و ظرفیت ۶۴ گیگابایت؛ مقاوم در برابر رطوبت و ضربه، مناسب انتقال سریع فایل‌های حجیم، با ارسال پیشتاز از دیجی‌بیت.',
      description:
        'فلش مموری وریتی مدل V-907 با رابط USB 3.0 و ظرفیت ۶۴ گیگابایت عرضه شده است و برای انتقال سریع‌تر فایل‌های حجیم مناسب است. طبق مشخصات ثبت‌شده، این مدل حدود ۱۶ گرم وزن و ابعاد ۳۰ در ۱۲ در ۹ میلی‌متر دارد، بدنه‌ای پلاستیکی دارد و در برابر رطوبت و ضربه مقاوم است.\nظرفیت ۶۴ گیگابایت برای آرشیو ویدیو، پروژه‌های حجیم و فایل‌های سنگین مناسب است. این فلش دارای درپوش است و گارانتی معتبر آسان‌سرویس وریتی دارد. خرید از دیجی‌بیت با تضمین اصالت، امکان مرجوعی و ارسال با پست پیشتاز انجام می‌شود.',
    },
  },
];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const seenSlugs = new Set();
const seenNames = new Set();
const seenSeoTitles = new Set();
const seenSeoDescriptions = new Set();
const validationErrors = [];

for (const split of SPLITS) {
  for (const [side, spec] of [['lower', split.lower], ['upper', split.upper]]) {
    const errors = [];
    if (!slugPattern.test(spec.slug) || spec.slug.length >= 60) errors.push(`invalid slug ${spec.slug} (${spec.slug.length})`);
    if (!spec.name.trim() || [...spec.name].length > 200) errors.push('invalid name');
    if (!/ظرفیت (۱۶|۱۶|16|۳۲|32|۶۴|64) گیگابایت/.test(spec.name)) errors.push('name lacks capacity');
    if ([...spec.seoTitle].length === 0 || [...spec.seoTitle].length > 70) errors.push(`seoTitle length ${[...spec.seoTitle].length}`);
    const descLength = [...spec.seoDescription].length;
    if (descLength < 120 || descLength > 160) errors.push(`seoDescription length ${descLength}`);
    if (spec.description.length < 80) errors.push('description too short');
    if (/دو ظرفیت/.test(spec.description) || /دو ظرفیت/.test(spec.seoDescription)) errors.push('two-capacity wording remains');
    if (/خارج از|ناموجود/.test(spec.description)) errors.push('unexpected wording');
    for (const [label, set, value] of [
      ['slug', seenSlugs, spec.slug],
      ['name', seenNames, spec.name],
      ['seoTitle', seenSeoTitles, spec.seoTitle],
      ['seoDescription', seenSeoDescriptions, spec.seoDescription],
    ]) {
      if (set.has(value)) errors.push(`duplicate ${label}`);
      set.add(value);
    }
    if (errors.length) validationErrors.push(`${split.oldSlug}/${side}: ${errors.join('; ')}`);
  }
}

const expectedCapacity = (sku) => {
  const match = sku.match(/(?:^|-)(16|32|64)(?:-|$)/);
  if (!match) return null;
  return `${match[1]}GB`;
};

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
const cookie = login.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ');

function camelize(value) {
  if (Array.isArray(value)) return value.map(camelize);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key.charAt(0).toLowerCase() + key.slice(1), camelize(item)]),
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

function variantImageUrls(variant) {
  const urls = Array.isArray(variant.imageUrls) && variant.imageUrls.length > 0
    ? variant.imageUrls
    : variant.imageUrl
      ? [variant.imageUrl]
      : [];
  return urls.filter((url) => typeof url === 'string' && url.trim().length > 0);
}

console.log(`target=${target} mode=${apply ? 'APPLY' : 'DRY-RUN'}`);

const rows = await fetchAllProducts();
const bySlug = new Map(rows.map((row) => [row.slug, row]));

const plans = [];
const missing = [];
const alreadyDone = [];
for (const split of SPLITS) {
  const lowerRow = bySlug.get(split.lower.slug);
  const upperRow = bySlug.get(split.upper.slug);
  const oldRow = bySlug.get(split.oldSlug);

  if (lowerRow && upperRow && !oldRow) {
    const [lowerDetail, upperDetail] = await Promise.all([
      api('GET', `/api/v1/products/${lowerRow.id}`),
      api('GET', `/api/v1/products/${upperRow.id}`),
    ]);
    const ok =
      lowerDetail.name === split.lower.name &&
      lowerDetail.slug === split.lower.slug &&
      lowerDetail.seoTitle === split.lower.seoTitle &&
      lowerDetail.seoDescription === split.lower.seoDescription &&
      lowerDetail.variants?.length === 1 &&
      lowerDetail.variants[0].sku === split.lowerSku &&
      upperDetail.name === split.upper.name &&
      upperDetail.slug === split.upper.slug &&
      upperDetail.seoTitle === split.upper.seoTitle &&
      upperDetail.seoDescription === split.upper.seoDescription &&
      upperDetail.variants?.length === 1 &&
      upperDetail.variants[0].sku === split.upperSku;
    if (!ok) {
      console.error(`already-split state is incomplete for ${split.oldSlug}`);
      process.exit(1);
    }
    alreadyDone.push(split.oldSlug);
    continue;
  }

  if (!oldRow) {
    missing.push(split.oldSlug);
    continue;
  }
  if (lowerRow && lowerRow.id !== oldRow.id) {
    console.error(`target slug already belongs to another product: ${split.lower.slug}`);
    process.exit(1);
  }
  if (upperRow) {
    console.error(`target slug already belongs to another product: ${split.upper.slug}`);
    process.exit(1);
  }

  const product = await api('GET', `/api/v1/products/${oldRow.id}`);
  const variants = product.variants ?? [];
  if (variants.length !== 2) {
    if (target === 'staging') {
      missing.push(split.oldSlug);
      continue;
    }
    console.error(`expected 2 variants on ${split.oldSlug}, found ${variants.length}`);
    process.exit(1);
  }
  const lowerVariant = variants.find((variant) => variant.sku === split.lowerSku);
  const upperVariant = variants.find((variant) => variant.sku === split.upperSku);
  if (!lowerVariant || !upperVariant) {
    console.error(`missing expected variants on ${split.oldSlug}: ${variants.map((variant) => variant.sku).join(', ')}`);
    process.exit(1);
  }
  for (const [variant, expected] of [[lowerVariant, split.lowerSku], [upperVariant, split.upperSku]]) {
    const capacity = expectedCapacity(expected);
    if (!variant.attributes || variant.attributes['ظرفیت'] !== capacity) {
      console.error(`variant ${variant.sku} capacity attribute does not match ${capacity}`);
      process.exit(1);
    }
    if (variantImageUrls(variant).length === 0) {
      console.error(`variant ${variant.sku} has no image`);
      process.exit(1);
    }
  }
  if (!product.brandId) {
    console.error(`product ${split.oldSlug} has no brand, cannot publish`);
    process.exit(1);
  }

  plans.push({ split, row: oldRow, product, lowerVariant, upperVariant });
}

if (missing.length > 0) {
  if (target === 'staging') {
    console.log(`targets not present on staging (older catalogue): ${missing.length}`);
    console.log(`already split: ${alreadyDone.length}`);
    process.exit(0);
  }
  console.error(`missing products on ${target}: ${missing.join(', ')}`);
  process.exit(1);
}

console.log(`planned splits=${plans.length} already split=${alreadyDone.length}`);
for (const plan of plans) {
  const { split, product, lowerVariant, upperVariant } = plan;
  console.log(`product ${split.oldSlug} (${product.id})`);
  console.log(`  keep ${split.lowerSku}: ${split.lower.slug} | ${split.lower.name}`);
  console.log(`  move ${split.upperSku}: new product ${split.upper.slug} | ${split.upper.name}`);
  console.log(`  variants: ${product.variants.map((variant) => `${variant.sku} (${variant.attributes?.['ظرفیت'] ?? '?'})`).join(', ')}`);
}

if (!apply || plans.length === 0) {
  process.exit(0);
}

const logsDir = path.join(here, '..', 'logs');
fs.mkdirSync(logsDir, { recursive: true });
const journalPath = path.join(logsDir, `split-flash-variants-${target}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
const journal = [];

let applied = 0;
for (const plan of plans) {
  const { split, row, product, lowerVariant, upperVariant } = plan;
  const original = {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    seoTitle: product.seoTitle ?? '',
    seoDescription: product.seoDescription ?? '',
  };
  const upperVariantPayload = {
    sku: upperVariant.sku,
    price: upperVariant.price,
    stock: upperVariant.stock,
    discountPrice: upperVariant.discountPrice ?? null,
    color: upperVariant.color ?? null,
    size: upperVariant.size ?? null,
    attributes: upperVariant.attributes ?? {},
    imageUrls: variantImageUrls(upperVariant),
  };
  const status = row.status === 'published' || !row.status ? 'published' : row.status;
  let deletedUpper = false;
  let updatedOld = false;
  let createdProduct = null;

  try {
    await api('PUT', `/api/v1/products/${product.id}`, {
      name: split.lower.name,
      slug: split.lower.slug,
      description: split.lower.description,
      categoryId: product.categoryId,
      brandId: product.brandId ?? null,
      isActive: status !== 'inactive',
      status,
      seoTitle: split.lower.seoTitle,
      seoDescription: split.lower.seoDescription,
    });
    updatedOld = true;

    await api('DELETE', `/api/v1/products/${product.id}/variants/${upperVariant.id}`);
    deletedUpper = true;

    createdProduct = await api('POST', '/api/v1/products', {
      name: split.upper.name,
      slug: split.upper.slug,
      description: split.upper.description,
      categoryId: product.categoryId,
      brandId: product.brandId ?? null,
      status,
      seoTitle: split.upper.seoTitle,
      seoDescription: split.upper.seoDescription,
      variants: [
        {
          sku: upperVariantPayload.sku,
          price: upperVariantPayload.price,
          stock: upperVariantPayload.stock,
          discountPrice: upperVariantPayload.discountPrice,
          color: upperVariantPayload.color,
          size: upperVariantPayload.size,
          attributes: upperVariantPayload.attributes,
          imageUrls: upperVariantPayload.imageUrls,
        },
      ],
    });
  } catch (error) {
    console.error(`apply failed for ${split.oldSlug}: ${error.message}`);
    if (createdProduct) {
      try {
        await api('DELETE', `/api/v1/products/${createdProduct.id}`);
      } catch (rollbackError) {
        console.error(`  rollback delete new product failed: ${rollbackError.message}`);
      }
    }
    if (deletedUpper) {
      try {
        await api('POST', `/api/v1/products/${product.id}/variants`, upperVariantPayload);
      } catch (rollbackError) {
        console.error(`  rollback re-add upper variant failed: ${rollbackError.message}`);
      }
    }
    if (updatedOld) {
      try {
        await api('PUT', `/api/v1/products/${product.id}`, {
          ...original,
          categoryId: product.categoryId,
          brandId: product.brandId ?? null,
          isActive: status !== 'inactive',
          status,
        });
      } catch (rollbackError) {
        console.error(`  rollback restore fields failed: ${rollbackError.message}`);
      }
    }
    fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), 'utf8');
    process.exit(1);
  }

  // Verify both products right away.
  const lowerAfter = await api('GET', `/api/v1/products/${product.id}`);
  const upperAfter = await api('GET', `/api/v1/products/${createdProduct.id}`);
  const lowerOk =
    lowerAfter.name === split.lower.name &&
    lowerAfter.slug === split.lower.slug &&
    lowerAfter.seoTitle === split.lower.seoTitle &&
    lowerAfter.seoDescription === split.lower.seoDescription &&
    lowerAfter.description === split.lower.description &&
    lowerAfter.variants?.length === 1 &&
    lowerAfter.variants[0].sku === split.lowerSku &&
    JSON.stringify(variantImageUrls(lowerAfter.variants[0])) === JSON.stringify(variantImageUrls(lowerVariant));
  const upperOk =
    upperAfter.name === split.upper.name &&
    upperAfter.slug === split.upper.slug &&
    upperAfter.seoTitle === split.upper.seoTitle &&
    upperAfter.seoDescription === split.upper.seoDescription &&
    upperAfter.description === split.upper.description &&
    upperAfter.variants?.length === 1 &&
    upperAfter.variants[0].sku === split.upperSku &&
    JSON.stringify(variantImageUrls(upperAfter.variants[0])) === JSON.stringify(upperVariantPayload.imageUrls) &&
    upperAfter.variants[0].price === upperVariant.price &&
    upperAfter.variants[0].stock === upperVariant.stock &&
    upperAfter.variants[0].attributes?.['ظرفیت'] === upperVariant.attributes?.['ظرفیت'];
  if (!lowerOk || !upperOk) {
    console.error(`verification failed for ${split.oldSlug}: lower=${lowerOk} upper=${upperOk}`);
    journal.push({ ...original, oldId: product.id, newId: createdProduct.id, split: split.oldSlug, verified: false });
    fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), 'utf8');
    process.exit(1);
  }

  journal.push({
    oldId: product.id,
    oldSlugBefore: split.oldSlug,
    newId: createdProduct.id,
    lowerSku: split.lowerSku,
    upperSku: split.upperSku,
    lowerSlug: split.lower.slug,
    upperSlug: split.upper.slug,
    verified: true,
  });
  applied += 1;
  console.log(`split ${split.oldSlug}: ${split.lower.slug} + ${split.upper.slug} (${createdProduct.id})`);
}

fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), 'utf8');
console.log(`applied=${applied} journal=${journalPath}`);

// Public smoke checks: new pages return 200 and old slugs redirect permanently.
let failed = 0;
for (const split of SPLITS) {
  const oldResponse = await fetch(`${base}/product/${split.oldSlug}?utm_source=test`, { redirect: 'manual' });
  const location = oldResponse.headers.get('location') ?? '';
  const expected = `/product/${split.lower.slug}?utm_source=test`;
  if (oldResponse.status !== 301 || location !== expected) {
    console.error(`redirect check failed for ${split.oldSlug}: ${oldResponse.status} ${location}`);
    failed += 1;
  }
  for (const spec of [split.lower, split.upper]) {
    const response = await fetch(`${base}/product/${spec.slug}`);
    const body = decodeHtml(await response.text());
    if (response.status !== 200 || !body.includes(spec.slug) || !body.includes(spec.name)) {
      console.error(`public page check failed for ${spec.slug}: ${response.status}`);
      failed += 1;
    }
  }
}
if (failed > 0) {
  console.error(`public verification failed=${failed}`);
  process.exit(1);
}
console.log(`verified ${SPLITS.length} splits: 2 product pages each and ${SPLITS.length} old-slug 301s`);
