// Apply the U-13 category tree, the six priority category content blocks and
// the slug-based product remapping SQL for one environment.
//
// Usage: node apply-u13-categories.mjs <staging|prod> <sql-output-path>
//
// The category API calls are idempotent: existing categories are matched by
// their old slug, then updated in place (the API records 301 redirects when a
// slug changes). The SQL file only reassigns products by slug and appends the
// blog article links once. Run the SQL on the same database after this script.
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
const sqlOut = process.argv[3];

if (!['staging', 'prod'].includes(target) || !sqlOut) {
  console.error('usage: node apply-u13-categories.mjs <staging|prod> <sql-output-path>');
  process.exit(1);
}

const accessPath = path.join(import.meta.dirname, '..', 'access.env');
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

const base = target === 'staging' ? 'https://staging.digibitshop.ir' : 'https://digibitshop.ir';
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
  return text ? JSON.parse(text) : null;
}

const content = {
  mobile: {
    description:
      'دستهٔ موبایل دیجی‌بیت برای کسانی است که می‌خواهند لوازم جانبی گوشی را با خیال راحت انتخاب کنند. در این دسته مجموعه‌ای از کابل‌های شارژ تایپ سی، لایتنینگ و میکرو USB، مبدل‌های OTG، شارژرها، پاوربانک‌ها و نگهدارنده‌های موبایل گرد آمده است تا نیاز روزمرهٔ گوشی از شارژ سریع تا اتصال به تلویزیون و فلش در یک جا تأمین شود. هنگام خرید کابل شارژ به نوع درگاه گوشی، طول کابل و توان پشتیبانی‌شده دقت کنید؛ برای انتقال داده و شارژ سریع، کابل‌هایی با استاندارد مناسب انتخاب بهتری هستند. مبدل OTG هم امکان اتصال فلش، ماوس و کیبورد به گوشی را فراهم می‌کند و برای گوشی‌های دارای درگاه تایپ سی یا میکرو USB مدل‌های جداگانه وجود دارد. اگر گوشی شما به شارژر جدید نیاز دارد، توان خروجی و سازگاری با ولتاژ ورودی را بررسی کنید. همهٔ محصولات این دسته با مشخصات، تصویر و قیمت به‌روز نمایش داده می‌شوند و می‌توانید پیش از خرید، جزئیات هر کالا را ببینید. موجودی و تنوع محصولات به‌تدریج تکمیل می‌شود تا بتوانید نیازهای جانبی موبایل خود را از یک فروشگاه معتبر تهیه کنید.',
    seoTitle: 'خرید لوازم جانبی موبایل | دیجی‌بیت',
    seoDescription:
      'کابل شارژ، مبدل OTG، شارژر و لوازم جانبی موبایل را با قیمت و مشخصات کامل از دیجی‌بیت تهیه کنید.',
    faqs: [
      {
        question: 'تفاوت کابل شارژ تایپ سی و میکرو USB چیست؟',
        answer:
          'تایپ سی درگاه بیضی‌شکل و برگشت‌پذیر است و در بیشتر گوشی‌های جدید استفاده می‌شود؛ میکرو USB پهن‌تر است و در مدل‌های قدیمی‌تر دیده می‌شود. برای خرید، درگاه گوشی خود را بررسی کنید.',
      },
      {
        question: 'مبدل OTG چه کاربردی دارد؟',
        answer:
          'مبدل OTG به شما اجازه می‌دهد فلش، ماوس، کیبورد یا رم ریدر را به گوشی وصل کنید و فایل‌ها را جابه‌جا یا از لوازم جانبی استفاده کنید.',
      },
      {
        question: 'هنگام خرید شارژر موبایل به چه نکاتی دقت کنم؟',
        answer:
          'به توان خروجی، سازگاری با گوشی و کیفیت کانکتور دقت کنید. شارژرهای ارگانیک و کابل‌های استاندارد معمولاً شارژ پایدارتری می‌دهند.',
      },
    ],
  },
  computer: {
    description:
      'دستهٔ کامپیوتر دیجی‌بیت برای تکمیل میز کار و نگهداری آسان از کیس و لوازم جانبی طراحی شده است. در این دسته کیبوردهای بی‌سیم و سیمی، ماوس و پد ماوس، هدست، دستهٔ بازی، منبع تغذیه، فن خنک‌کننده، هاب، اسپیکر، میکروفون، پایهٔ مانیتور و کیس کامپیوتر قرار می‌گیرد. اگر مشغول بازی هستید یا ساعت‌های طولانی با کامپیوتر کار می‌کنید، انتخاب کیبورد با کلیدهای مناسب، ماوس ارگونومیک و فن خنک‌کنندهٔ سازگار با کیس اهمیت زیادی دارد. کابل‌های برق، تصویر و لوازم متفرقه هم برای مونتاژ و تعمیر سیستم در دسترس‌اند. پیش از خرید لوازم کامپیوتر، سازگاری قطعه با مادربرد و کیس، ابعاد و توان موردنیاز را بررسی کنید و در صورت نیاز از راهنمای محصول کمک بگیرید. محصولات این دسته با تصویر، مشخصات و موجودی به‌روز نمایش داده می‌شوند و می‌توانید برای دیدن جزئیات بیشتر روی نام هر کالا کلیک کنید. تنوع این دسته کمکم کامل‌تر می‌شود تا انتخاب لوازم جانبی کامپیوتر ساده‌تر شود.',
    seoTitle: 'خرید لوازم جانبی کامپیوتر | دیجی‌بیت',
    seoDescription:
      'کیبورد، ماوس، هدست، کابل و لوازم جانبی کامپیوتر را با مشخصات کامل و قیمت به‌روز از دیجی‌بیت ببینید.',
    faqs: [
      {
        question: 'آیا کیبورد بی‌سیم برای بازی هم مناسب است؟',
        answer:
          'کیبوردهای بی‌سیم برای کار و بازی‌های معمولی مناسب‌اند؛ برای بازی‌های رقابتی و سریع، مدل‌های سیمی معمولاً تأخیر کمتری دارند.',
      },
      {
        question: 'منبع تغذیه را چگونه انتخاب کنیم؟',
        answer:
          'به توان واقعی موردنیاز سیستم، تعداد و نوع کانکتورهای کارت گرافیک و ابعاد پاور نسبت به کیس دقت کنید.',
      },
      {
        question: 'فن خنک‌کننده چه تأثیری دارد؟',
        answer:
          'فن مناسب به خروج هوای گرم کیس کمک می‌کند، دمای قطعات را پایین‌تر نگه می‌دارد و عمر سیستم را بیشتر می‌کند.',
      },
    ],
  },
  laptop: {
    description:
      'دستهٔ لپ‌تاپ دیجی‌بیت برای کسانی است که می‌خواهند لوازم همراه و محافظ لپ‌تاپ خود را یک‌جا پیدا کنند. کیف و کولهٔ لپ‌تاپ، برچسب، فن خنک‌کننده، آداپتور، کابل و لوازم متفرقه از جمله نیازهای رایج کاربران لپ‌تاپ است. اگر لپ‌تاپ را زیاد جابه‌جا می‌کنید، کیف مناسب با اندازهٔ صفحهٔ نمایش و محفظهٔ محل قرارگیری لپ‌تاپ از آسیب‌دیدگی جلوگیری می‌کند. استفاده از پایه یا فن خنک‌کننده هم در روزهای گرم یا هنگام کارهای سنگین می‌تواند به جریان هوا و دمای دستگاه کمک کند. آداپتور و کابل را باید بر اساس مدل لپ‌تاپ و ولتاژ و جریان خروجی نوشته‌شده روی آداپتور اصلی انتخاب کنید تا به باتری و برد دستگاه آسیبی نرسد. در این صفحه هر محصول با عکس، توضیح و وضعیت موجودی نمایش داده می‌شود و می‌توانید مشخصات آن را پیش از خرید بررسی کنید. این دسته به‌تدریج با محصولات واقعی تکمیل می‌شود؛ اگر کالای موردنظر خود را پیدا نکردید، می‌توانید از طریق فرم تماس به ما اطلاع دهید.',
    seoTitle: 'لوازم جانبی لپ‌تاپ | دیجی‌بیت',
    seoDescription:
      'کیف، آداپتور، فن خنک‌کننده و لوازم جانبی لپ‌تاپ را در دیجی‌بیت پیدا کنید و پیش از خرید مشخصاتشان را ببینید.',
    faqs: [
      {
        question: 'چطور آداپتور مناسب لپ‌تاپ را انتخاب کنیم؟',
        answer:
          'ولتاژ و جریان خروجی و نوع کانکتور را با آداپتور اصلی لپ‌تاپ تطبیق دهید؛ توان نامناسب می‌تواند به دستگاه آسیب بزند.',
      },
      {
        question: 'کیف لپ‌تاپ را بر چه اساس بخریم؟',
        answer:
          'اندازهٔ صفحهٔ نمایش و ابعاد واقعی دستگاه را در نظر بگیرید و از وجود جیب‌های مناسب برای آداپتور و لوازم جانبی مطمئن شوید.',
      },
      {
        question: 'آیا فن خنک‌کننده زیر لپ‌تاپ لازم است؟',
        answer:
          'اگر لپ‌تاپ هنگام بازی یا کارهای سنگین داغ می‌کند، فن یا پایهٔ خنک‌کننده به بهبود جریان هوا کمک می‌کند، اما جایگزین تمیز کردن فن داخلی نیست.',
      },
    ],
  },
  memory: {
    description:
      'دستهٔ حافظه دیجی‌بیت برای ذخیره و جابه‌جایی اطلاعات در موبایل، دوربین، کامپیوتر و پخش‌کننده‌ها است. فلش‌های USB در ظرفیت‌ها و مدل‌های مختلف، مموری‌های میکرو SD، هارد، دیسک‌های CD و DVD و کیف‌های نگهداری در این بخش قرار دارند. اگر می‌خواهید فایل‌ها را بین دستگاه‌ها جابه‌جا کنید، به رابط فلش (USB 2.0 یا USB 3.0)، ظرفیت واقعی و سازگاری با دستگاه مقصد دقت کنید. برای دوربین، کنسول بازی یا گوشی، نوع مموری و سرعت نوشتن آن مهم است؛ کلاس سرعت بالاتر برای فیلم‌برداری و انتقال فایل‌های حجیم مناسب‌تر است. هاردهای اکسترنال هم برای نگهداری آرشیو و پشتیبان‌گیری انتخاب خوبی هستند، به شرط آنکه ظرفیت، نوع اتصال و منبع تغذیهٔ آن با دستگاه شما سازگار باشد. دیسک‌های نوری هنوز برای نصب برخی نرم‌افزارها یا آرشیو اطلاعات کاربرد دارند. محصولات این دسته با مشخصات و تصویر نمایش داده می‌شوند و موجودی آن‌ها به‌روز است.',
    seoTitle: 'خرید فلش، مموری و هارد | دیجی‌بیت',
    seoDescription:
      'فلش USB، مموری میکرو SD، هارد و دیسک‌های CD و DVD را با ظرفیت و مشخصات کامل از دیجی‌بیت ببینید.',
    faqs: [
      {
        question: 'تفاوت USB 2.0 و USB 3.0 چیست؟',
        answer:
          'فلش‌های USB 3.0 سرعت انتقال بالاتری دارند، اما برای استفاده از این سرعت باید درگاه دستگاه شما هم USB 3.0 باشد.',
      },
      {
        question: 'مموری میکرو SD با چه کلاسی مناسب فیلم‌برداری است؟',
        answer:
          'برای فیلم‌برداری با وضوح بالا، مموری با کلاس سرعت و نرخ نوشتن بالاتر انتخاب کنید تا هنگام ذخیرهٔ تصویر قطع نشود.',
      },
      {
        question: 'فلش OTG برای چه گوشی‌هایی مناسب است؟',
        answer:
          'فلش‌های OTG درگاه تایپ سی یا میکرو USB دارند و برای گوشی‌هایی که از این درگاه‌ها پشتیبانی می‌کنند مناسب‌اند.',
      },
    ],
  },
  network: {
    description:
      'دستهٔ شبکه دیجی‌بیت برای راه‌اندازی و توسعهٔ شبکهٔ خانگی و اداری کوچک طراحی شده است. در این بخش کابل شبکه، کارت شبکه، مودم، هاب و سوئیچ، اکسس پوینت و روتر، تجهیزات شبکه، دستگاه پرینتر، کابل تلفن و KVM در دسترس قرار می‌گیرد. برای اتصال پایدار کامپیوتر و کنسول به شبکه، کیفیت کابل، سرعت پشتیبانی‌شده و طول مناسب مسیر را در نظر بگیرید. اگر به پوشش وای‌فای قوی‌تر در خانه یا دفتر نیاز دارید، انتخاب روتر یا اکسس پوینت با استاندارد وای‌فای سازگار با دستگاه‌های شما اهمیت دارد. سوئیچ و هاب برای اضافه‌کردن چند دستگاه به شبکهٔ سیمی کارآمد است و مودم نقش اتصال به اینترنت را دارد. پیش از خرید تجهیزات شبکه، تعداد دستگاه‌ها، وسعت فضا و نوع اتصال موردنیاز را مشخص کنید و در صورت وجود پرسش، با کارشناسان ما تماس بگیرید. این دسته به‌تدریج با کالاهای واقعی و کاربردی تکمیل می‌شود.',
    seoTitle: 'تجهیزات شبکه خانگی و اداری | دیجی‌بیت',
    seoDescription:
      'کابل شبکه، مودم، روتر، سوئیچ و تجهیزات شبکه را با راهنمای انتخاب و مشخصات کامل از دیجی‌بیت تهیه کنید.',
    faqs: [
      {
        question: 'تفاوت هاب و سوئیچ شبکه چیست؟',
        answer:
          'سوئیچ ترافیک شبکه را بین دستگاه‌ها مدیریت می‌کند و برای شبکه‌های سیمی کارآمد است؛ هاب ساده‌تر است و داده‌ها را بین همهٔ دستگاه‌ها پخش می‌کند.',
      },
      {
        question: 'برای تقویت وای‌فای خانه چه چیزهایی لازم است؟',
        answer:
          'بسته به مساحت فضا و تعداد کاربران، روتر قوی‌تر یا اکسس پوینت و در صورت نیاز کابل شبکه یا دستگاه تکرارکنندهٔ مناسب انتخاب کنید.',
      },
      {
        question: 'کابل شبکه را چگونه انتخاب کنیم؟',
        answer:
          'به دستهٔ کابل (مثل Cat5e یا Cat6)، طول و نوع کانکتور RJ45 دقت کنید تا با سرعت و تجهیزات شبکهٔ شما سازگار باشد.',
      },
    ],
  },
  battery: {
    description:
      'دستهٔ باتری و شارژر دیجی‌بیت برای تأمین انرژی دستگاه‌های کوچک و پرکاربرد خانه و محل کار است. باتری‌های سکه‌ای برای ساعت‌ها، ریموت‌کنترل‌ها و بردهای کوچک، باتری‌های قلمی و کتابی برای اسباب‌بازی، چراغ‌قوه و دستگاه‌های اندازه‌گیری و باتری‌های تلفن و لیتیومی برای گوشی و تجهیزات قابل‌حمل کاربرد دارند. هنگام خرید باتری به نوع، ولتاژ، ابعاد و تعداد داخل بسته و همچنین تاریخ انقضا و برند معتبر دقت کنید. برای دستگاه‌هایی که مصرف بالایی دارند، باتری‌های با کیفیت پایدار و مناسب انتخاب بهتری هستند تا زودتر خالی نشوند. شارژرها هم باید با ولتاژ و نوع باتری سازگار باشند و از شارژرهای ارگانیک و استاندارد برای جلوگیری از گرمای بیش از حد استفاده شود. در این صفحه تنوع باتری‌ها با تصویر و مشخصات نمایش داده می‌شود و می‌توانید مدل‌های موجود را مقایسه و سفارش دهید. این دسته به‌مرور تکمیل‌تر می‌شود.',
    seoTitle: 'خرید باتری و شارژر | دیجی‌بیت',
    seoDescription:
      'باتری سکه‌ای، قلمی، کتابی و شارژرهای سازگار با دستگاه‌های شما را با قیمت و توضیحات کامل از دیجی‌بیت تهیه کنید.',
    faqs: [
      {
        question: 'باتری سکه‌ای CR2016 و CR2025 چه تفاوتی دارند؟',
        answer:
          'هر دو لیتیومی و سکه‌ای هستند و تفاوت اصلی‌شان ضخامت و قطر است؛ حتماً مدل نوشته‌شده روی باتری یا دفترچهٔ دستگاه را بررسی کنید.',
      },
      {
        question: 'باتری قلمی و کتابی برای چه وسایلی مناسب‌اند؟',
        answer:
          'باتری قلمی در ریموت، اسباب‌بازی و چراغ‌قوه و باتری کتابی (۹ ولت) در دستگاه‌های اندازه‌گیری و تجهیزات پرکاربردتر دیده می‌شود.',
      },
      {
        question: 'آیا باتری‌های لیتیوم یون قابل شارژ هستند؟',
        answer:
          'بله، باتری‌های لیتیوم یون معمولاً همراه شارژر مخصوص خود شارژ می‌شوند؛ از شارژر نامناسب استفاده نکنید.',
      },
    ],
  },
};

// Root order follows the reference map from right to left. `existingSlug` is the
// category that is renamed in place so its old URL gets a 301 from the API.
const tree = [
  {
    key: 'computer',
    existingSlug: 'accessories',
    name: 'کامپیوتر',
    active: true,
    noIndex: false,
    icon: 'pi pi-desktop',
    children: [
      ['keyboard', 'کیبورد', true],
      ['mouse', 'ماوس', false],
      ['mouse-pad', 'پد ماوس', false],
      ['computer-cable', 'کابل', true],
      ['headset', 'هدست', false],
      ['gamepad', 'دسته بازی', false],
      ['power-supply', 'منبع تغذیه', false],
      ['cooling-fan', 'فن خنک‌کننده', false],
      ['hub', 'هاب', false],
      ['speaker', 'اسپیکر', false],
      ['monitor-stand', 'پایه مانیتور - کیس', false],
      ['case', 'کیس کامپیوتر', false],
      ['microphone', 'میکروفون', false],
      ['computer-misc', 'متفرقه', true],
    ],
  },
  {
    key: 'laptop',
    name: 'لپ‌تاپ',
    active: true,
    noIndex: false,
    icon: 'pi pi-tablet',
    children: [
      ['laptop-bag', 'کیف', false],
      ['laptop-label', 'برچسب', false],
      ['laptop-cooler', 'فن خنک‌کننده', false],
      ['laptop-adapter', 'آداپتور', false],
      ['laptop-cable', 'کابل', false],
      ['laptop-misc', 'متفرقه', false],
    ],
  },
  {
    key: 'mobile',
    existingSlug: 'mobile-accessories',
    name: 'موبایل',
    active: true,
    noIndex: false,
    icon: 'pi pi-mobile',
    children: [
      ['power-bank', 'پاوربانک', false],
      ['mobile-charger', 'شارژر', true],
      ['charge-cable', 'کابل شارژ', true, 'cables'],
      ['mobile-holder', 'هولدر - پایه', false],
      ['mobile-stand', 'نگهدارنده موبایل', false],
      ['smart-glasses', 'عینک هوشمند', false],
      ['mobile-addons', 'لوازم جانبی موبایل', true],
      ['bluetooth', 'بلوتوث', false],
      ['otg', 'تبدیل OTG', true],
    ],
  },
  {
    key: 'network',
    name: 'شبکه',
    active: true,
    noIndex: false,
    icon: 'pi pi-wifi',
    children: [
      ['network-cable', 'کابل شبکه', false],
      ['network-card', 'کارت شبکه', false],
      ['modem', 'مودم', false],
      ['switch', 'هاب - سوئیچ', false],
      ['access-point', 'اکسس پوینت - روتر', false],
      ['kvm', 'KVM', false],
      ['network-equipment', 'تجهیزات شبکه', false],
      ['printer', 'دستگاه پرینتر', false],
      ['phone-cable', 'کابل تلفن', false],
    ],
  },
  {
    key: 'audio',
    existingSlug: 'audio',
    name: 'صوتی تصویری',
    active: true,
    noIndex: true,
    icon: 'pi pi-volume-up',
    children: [
      ['av-speaker', 'اسپیکر', false],
      ['car-audio', 'خودرو', false],
      ['digital-receiver', 'گیرنده دیجیتال', false],
      ['av-microphone', 'میکروفون', false],
      ['hdmi-dongle', 'HDMI دانگل', false],
      ['mhl-cable', 'MHL کابل', true],
    ],
  },
  {
    key: 'memory',
    existingSlug: 'storage',
    name: 'حافظه',
    active: true,
    noIndex: false,
    icon: 'pi pi-database',
    children: [
      ['flash', 'فلش', true],
      ['memory-card', 'مموری', true],
      ['hard-drive', 'هارد', false],
      ['cd', 'CD', true],
      ['dvd', 'DVD', true],
      ['hard-drive-case', 'کیف هارد', false],
      ['cd-case', 'کیف CD', false],
    ],
  },
  {
    key: 'battery',
    existingSlug: 'battery',
    name: 'باتری و شارژر',
    active: true,
    noIndex: false,
    icon: 'pi pi-bolt',
    children: [
      ['power-charger', 'شارژر', false],
      ['aa-battery', 'باتری قلمی', false],
      ['coin-battery', 'باتری ریموت - سکه ای', true],
      ['lantern-battery', 'باتری کتابی (۱۷)', false],
      ['lithium-ion', 'لیتیوم یون', false],
      ['phone-battery', 'باتری تلفن', false],
    ],
  },
  {
    key: 'electrical',
    name: 'لوازم برقی',
    active: false,
    noIndex: true,
    icon: 'pi pi-lightbulb',
    children: [
      ['surge-protector', 'محافظ برق', false],
      ['power-link', 'رابط برق', false],
      ['voltage-converter', 'مبدل برق', false],
      ['electrical-adapter', 'آداپتور', false],
      ['connector', 'کانتکتور (فیبر)', false],
    ],
  },
  {
    key: 'software',
    name: 'نرم‌افزار',
    active: true,
    noIndex: true,
    icon: 'pi pi-file',
    children: [
      ['os', 'سیستم عامل', false],
      ['software-app', 'کاربردی', false],
      ['antivirus', 'آنتی ویروس', true],
      ['games', 'بازی', false],
    ],
  },
  {
    key: 'other',
    name: 'سایر تجهیزات',
    active: true,
    noIndex: true,
    icon: 'pi pi-box',
    children: [
      ['subwoofer', 'اسپیکر و سابوفر', false],
      ['blender', 'همزن و مخلوط‌کن', false],
      ['fan', 'پنکه', false],
      ['lighting', 'لوازم روشنایی', true, 'lighting'],
      ['other-misc', 'متفرقه', false],
    ],
  },
  {
    key: 'value',
    name: 'کالای با صرفه',
    active: false,
    noIndex: true,
    icon: 'pi pi-tag',
    children: [],
  },
];

const existing = await api('GET', '/api/v1/categories');
const bySlug = new Map(existing.map((row) => [row.slug, row]));
const ids = new Map();

function payload(baseRow, desired, parentId, order, extra = {}) {
  const renamed = baseRow && baseRow.name !== desired.name;
  return {
    name: desired.name,
    slug: desired.key,
    icon: desired.icon ?? baseRow?.icon ?? 'pi pi-folder',
    image: baseRow?.image ?? null,
    imageAlt: baseRow?.imageAlt ?? '',
    order,
    isActive: desired.active,
    description: extra.description ?? '',
    seoTitle: extra.seoTitle ?? (renamed ? '' : (baseRow?.seoTitle ?? '')),
    seoDescription: extra.seoDescription ?? (renamed ? '' : (baseRow?.seoDescription ?? '')),
    parentId,
    faqs: extra.faqs ?? [],
    noIndex: desired.noIndex,
  };
}

let position = 0;
for (const root of tree) {
  position += 1;
  const baseRow = bySlug.get(root.existingSlug ?? root.key) ?? null;
  const body = payload(baseRow, root, null, position, content[root.key] ?? {});
  const saved = baseRow
    ? await api('PUT', `/api/v1/categories/${baseRow.id}`, body)
    : await api('POST', '/api/v1/categories', { ...body, name: root.name, slug: root.key });

  ids.set(root.key, saved.id);
  if (baseRow && baseRow.slug !== root.key) {
    bySlug.delete(baseRow.slug);
  }
  bySlug.set(root.key, saved);
  console.log(`${baseRow ? 'updated' : 'created'} root ${root.key} (${root.name}) active=${root.active} noIndex=${root.noIndex}`);

  let childOrder = 0;
  for (const [slug, name, active, existingChildSlug] of root.children) {
    childOrder += 1;
    const existingChild = bySlug.get(existingChildSlug ?? slug) ?? null;
    const childDesired = {
      key: slug,
      name,
      active,
      noIndex: true,
      icon: existingChild?.icon,
    };
    const childBody = payload(existingChild, childDesired, saved.id, childOrder);
    const savedChild = existingChild
      ? await api('PUT', `/api/v1/categories/${existingChild.id}`, childBody)
      : await api('POST', '/api/v1/categories', childBody);

    ids.set(slug, savedChild.id);
    if (existingChild && existingChild.slug !== slug) {
      bySlug.delete(existingChild.slug);
    }
    bySlug.set(slug, savedChild);
  }
}

const hidden = bySlug.get('smart-watch');
if (hidden?.isActive) {
  await api('PATCH', `/api/v1/categories/${hidden.id}/status`, { isActive: false });
  console.log('hidden old category smart-watch');
}

// --- Product remap + blog links SQL -------------------------------------------------

const products = [];
for (let page = 1; page < 10; page += 1) {
  const response = await fetch(`${base}/api/v1/products?page=${page}&pageSize=100`);
  const data = await response.json();
  if (!data.items?.length) break;
  products.push(...data.items);
  if (products.length >= data.total) break;
}

function categoryFor(name) {
  if (name.includes('فلش')) return 'flash';
  if (name.includes('مموری')) return 'memory-card';
  if (name === 'DVD') return 'dvd';
  if (name === 'CD') return 'cd';
  if (name.includes('باتری')) return 'coin-battery';
  if (name.includes('لامپ')) return 'lighting';
  if (name.includes('آنتی ویروس')) return 'antivirus';
  if (name.includes('کیبورد')) return 'keyboard';
  if (name.includes('کابل برق') || name.includes('کابل تصویر VGA')) return 'computer-cable';
  if (name.includes('MHL')) return 'mhl-cable';
  if (name.includes('کابل صدا') || name.includes('AUX')) return 'audio';
  if (
    name.includes('OTG') ||
    name.includes('تبدیل تایپ C به USB') ||
    name.includes('مبدل USB-C به USB OTG') ||
    name.includes('مبدل OTG')
  ) {
    return 'otg';
  }
  if (
    name.includes('کابل شارژ') ||
    name.includes('کابل تبدیل USB به microUSB') ||
    name.includes('کابل تبدیل USB به Type-C')
  ) {
    return 'charge-cable';
  }
  if (name.includes('شارژر')) return 'mobile-charger';
  if (
    name.includes('بند موبایل') ||
    name.includes('کلیدی') ||
    name.includes('کیس ایرپاد') ||
    name.includes('رم ریدر')
  ) {
    return 'mobile-addons';
  }
  if (name.includes('محصول تست') || name.includes('محصول سفارشی')) return 'computer-misc';
  throw new Error(`no category rule for product: ${name}`);
}

function sqlString(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

const lines = ['BEGIN;'];
const counts = {};
for (const product of products) {
  const category = categoryFor(product.name);
  counts[category] = (counts[category] ?? 0) + 1;
  lines.push(
    `UPDATE "Products" SET "CategoryId" = (SELECT "Id" FROM "Categories" WHERE "Slug" = ${sqlString(category)} AND NOT "IsDeleted" LIMIT 1) WHERE "Slug" = ${sqlString(product.slug)};`,
  );
}

const blogHtml =
  '<h2>محصولات مرتبط در دیجی‌بیت</h2>' +
  '<p>اگر به دنبال کابل شارژ و لوازم جانبی موبایل هستید، <a href="/category/mobile">دستهٔ موبایل</a> دیجی‌بیت را ببینید. دو محصول از این برند در فروشگاه موجود است:</p>' +
  '<ul>' +
  '<li><a href="/product/kabl-sharzh-ldinio-ls-361-tayp-c">کابل شارژ LDINIO LS-361 تایپ C</a></li>' +
  '<li><a href="/product/kabl-sharzhr-type-c-tayp-sy-ldnio-aldynyv-mdl-xs-07c-mtrazh-1-mtr">کابل شارژر TYPE C LDNIO الدینیو مدل XS-07C متراژ 1 متر</a></li>' +
  '</ul>';

lines.push(
  `UPDATE "BlogPosts" SET "ContentHtml" = "ContentHtml" || ${sqlString(blogHtml)}, "UpdatedAt" = NOW() WHERE "Slug" = 'about-eldinio' AND "ContentHtml" NOT LIKE '%محصولات مرتبط در دیجی‌بیت%';`,
);
lines.push('COMMIT;');

fs.writeFileSync(sqlOut, `${lines.join('\n')}\n`, 'utf8');
console.log(`products mapped: ${products.length}`);
console.log(JSON.stringify(counts));
console.log(`sql written: ${sqlOut}`);
