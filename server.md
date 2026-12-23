# سرور دیجی‌بیت

## دسترسی

| مورد | مقدار |
|---|---|
| IP | `5.160.246.41` |
| پورت SSH | `22` |
| کاربر | `root` |
| کلید SSH | `keys/digibit_ed25519` (رمز SSH حالا غیرفعال است) |
| رمز root | فقط برای کنسول/ریکاوری در `access.env` |
| دامنه | `digibitshop.ir` روی همین سرور (HTTPS)؛ `www` و `admin` در حال انتشار کش DNS |
| گواهی TLS | `/etc/letsencrypt/live/digibitshop.ir/` · انقضا ۱۲ مارس ۲۰۲۷ |

اتصال از ویندوز:

```
ssh -i DevOps\keys\digibit_ed25519 root@5.160.246.41
```

**این فایل کلید را گم نکن.** بدون آن باید از کنسول پنل MobinHost (VNC) با رمز `access.env` وارد شوی.

## مشخصات سخت‌افزار

| مورد | مقدار |
|---|---|
| ارائه‌دهنده | MobinHost — میزبان `vm41423-62358.mobinhost.com` |
| مجازی‌سازی | KVM (دیسک `/dev/vda`) |
| CPU | 3 vCPU |
| RAM | ~6 GB |
| دیسک | 50 GB (`/`) |
| شبکه | `5.160.246.41/27` روی `eth0` |

## سیستم‌عامل

| مورد | مقدار |
|---|---|
| توزیع | Ubuntu 24.04 LTS (Noble) |
| کرنل | 6.8.0-155-generic (بعد از آپدیت، ری‌استارت شده) |
| swap | 2GB روی `/swapfile` |
| .NET | ASP.NET Core 10.0.16 (بسته `aspnetcore-runtime-10.0`) |
| PostgreSQL | 18.7، cluster `18/main`، فقط `127.0.0.1:5432` |
| nginx | 1.24.0 + certbot 2.9 |

## سرویس‌های اجرا

| سرویس | وضعیت | مسیر |
|---|---|---|
| `digibit-web@blue` | فعال | اسلات ۸۰۸۰ · `/srv/digibit/api/current-blue` (آماده rollback) |
| `digibit-web@green` | فعال | اسلات ۸۰۸۲ · `/srv/digibit/api/current-green` (فعال) |
| `digibit-worker` | فعال | workerها روی ۸۰۸۳ |
| `digibit-api-staging` | فعال | ۸۰۸۱ · `staging.digibitshop.ir` |
| پنل staging | فعال | `admin-staging.digibitshop.ir` (عمومی، بدون Basic Auth) |
| `redis-server` | فعال | `127.0.0.1:6379` · کش و rate limit مشترک |
| `postgresql` | فعال | `digibit` و `digibit_staging` |
| `nginx` | فعال | `digibitshop.ir`, `admin`, `staging`, `admin-staging` |
| `netdata` | فعال | `127.0.0.1:19999` |
| کران | فعال | بکاپ ۰۳:۳۰ · تست بازیابی ماهانه · watchdog هر ۵ دقیقه |


نسخه‌های مستقر (۲۲ دسامبر ۲۰۲۶):

| جزء | تگ | مسیر |
|---|---|---|
| api (blue، فعال) | `d382e7f-20261222` | `/srv/digibit/api/releases/` |
| api (green، نسخهٔ rollback) | `801f181-20261222` | همان |
| worker | `d382e7f-20261222` | همان |
| staging | `d382e7f-20261222` | `/srv/digibit/staging/releases/` |
| پنل | `85f57f4-20261222` | `/srv/digibit/www/releases/backoffice/` |
| پنل staging | `85f57f4-20261222` | `/srv/digibit/staging/www/backoffice/releases/` |

> درگاه زرین‌پال production روی مرچنت واقعی `StoreSettings` با دامنهٔ ثبت‌شدهٔ `digibitshop.ir` است و staging روی سندباکس زرین‌پال (`StoreSettings.PaymentSandbox=true` در `digibit_staging`، چون درگاه واقعی روی زیردامنهٔ `staging.digibitshop.ir` خطای عدم تطابق دامنه می‌دهد).
> `Payments__PublicBaseUrl` در `.env` تولید و `staging/api.env` تنظیم است و شبیه‌ساز خاموش.
> مایگریشن‌های `20261213210020_Phase1Hardening` تا `20261222174433_AddBlogContentBlocks` (از جمله `AddHomeSectionSubtitle`، `AddFooterLayout`، `AddLiveChat`، `AddHeaderMenu`، `AddChatIdempotency`، `AddAdminEventIndexes`، `AddChatPromptText` و `AddBlogContentBlocks`) روی هر دو دیتابیس production و staging اعمال شده‌اند. `last-known-good` تولید = `e4590ef-20261222`. تغییرهای `160d866`، `df10575`، `f6cd0ae`، `71816c5`، `26a2886`، `33bca3c`، `6231012`، `4dd38ad`، `9f6a3b5`، `0d0d6c9`، `3d367e5`، `b5b622f`، `6741a42`، `93f0d48`، `d03ed2e`، `14bc97c` و `e4590ef` (روی پایهٔ `432d4f9`) و پنل‌های `7ac2359`/`d34f1e8`/`e09c7c2`/`85f57f4` منتشر شده‌اند؛ `AddBlogContentBlocks` سه ستون افزودنی به `BlogPosts` اضافه کرد و تغییر `0666318` مایگریشن افزودنی nullable برای ستون `StoreSettings.ChatPromptText` دارد.
> rollback API تولید: `digibit-switch-api.sh green` ← `14bc97c-20261222` و worker: `ln -sfn /srv/digibit/api/releases/14bc97c-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (مایگریشن جدید `AddBlogContentBlocks` فقط سه ستون additive دارد و نیازی به rollback دیتابیس نیست؛ بکاپ بازیابی‌شده `prod-20261222-pre-e4590ef-20261222.sql.gz` با ۲۴۲٬۴۱۹ بایت).
> rollback پنل تولید: `ln -sfn /srv/digibit/www/releases/backoffice/8189779-20261222 /srv/digibit/www/backoffice/current && systemctl reload nginx`.
> rollback staging: API `ln -sfn /srv/digibit/staging/releases/14bc97c-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/8189779-20261222 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
> ورود خودکار SuperAdmin از production به staging: `Auth__StagingHandoff__Secret` مشترک در `/srv/digibit/api/.env` و `/srv/digibit/staging/api.env` (مقدار در `access.env` با کلید `STAGING_HANDOFF_SECRET`)؛ در production فقط `Auth__StagingHandoff__IssueEnabled=true` و `AcceptEnabled=false`، در staging فقط `IssueEnabled=false` و `AcceptEnabled=true`؛ توکن HMAC ۱۲۰ ثانیه‌ای و یک‌بارمصرف با کش توزیع‌شده؛ بکاپ envها `/root/api.env.bak-handoff-20261219-135512` و `/root/staging-api.env.bak-handoff-20261219-135512`.
> اپ اندروید (نسخه ۱٫۳٫۱، main اپ `0720e22`): APK امضاشده production در `DevOps/backups/android/digibit-android-1.3.1-20261219.apk` (SHA-256 `BDE4AC71AD1224A11F87CF0FF5A6E187EEB4CB18A3CCBD169D678E9C80A2F060`، ۲٬۴۴۶٬۶۷۶ بایت) و staging در `digibit-android-staging-1.3.1-20261219.apk` (SHA-256 `0AB31CE4C8CD318773F176FE10CC29597904F42594BA66C51786460D752F88B1`، ۲٬۴۴۶٬۶۷۶ بایت) (خارج از گیت)؛ APKهای نسخه‌های ۱٫۰٫۰ تا ۱٫۳٫۰ برای rollback باقی مانده‌اند؛ توزیع مستقیم APK؛ اثر انگشت گواهی `85:5B:0E:7B:10:83:8F:AD:AF:87:13:A1:9E:17:1A:0D:53:D1:11:8F:56:63:A1:4C:7A:18:04:91:DF:8E:5F:97`؛ راهنما `docs/runbooks/android-release.md`. APK فعلی هر دو محیط (نسخه ۱٫۳٫۱، versionCode ۸) روی مسیر `/downloads/android/digibit-android-latest.apk` هر پنل (prod و staging) منتشر شده و از صفحه ورود و نوار بالای پنل قابل دانلود است؛ به‌روزرسانی بعدی با `scripts/publish-android-apk.py` بدون بیلد دوباره پنل انجام می‌شود. از نسخه ۱٫۲٫۳ آپدیت داخل خود اپ دانلود، با حجم و SHA-256 بررسی و سپس نصب‌کننده سیستم اندروید با `ACTION_INSTALL_PACKAGE` مستقیماً باز می‌شود. نسخه ۱٫۳٫۱ حالت انتخاب با لانگ‌تاچ را دارد و حذف گفتگو با بک‌اند `9409ecf-20261219` و پنل `5d174ae-20261219` فعال است؛ اعلان سفارش هم فقط پس از پرداخت تأییدشده می‌آید.
> چت production: `Chat__AttachmentStorageRoot=/srv/digibit/data/chat-uploads` و `Chat__RedisChannelPrefix=digibit-prod` در `/srv/digibit/api/.env`؛ staging با پیشوند `digibit-staging`. طبق درخواست مالک، پیوست‌ها فقط روی دیسک همین سرور می‌مانند (`Storage__Provider=local` در هر دو محیط) و از S3 استفاده نمی‌شود. بکاپ روزانهٔ پیوست‌ها در `/srv/digibit/backups/chat/YYYY-MM-DD.tar.gz` (کران ۰۳:۴۰، نگهداری ۷ روز، اسکریپت `/usr/local/sbin/digibit-backup-chat.sh`) و `scripts/pull-backups.py` آن را در `DevOps/backups/chat` این ماشین آینه می‌کند. watchdog نسخهٔ جدید حجم/تازگی بکاپ چت و خطای `Chat realtime broadcast failed` را هم بررسی می‌کند.
> بکاپ‌های backfill تصاویر (BE-013): دیتابیس `prod-20261216-pre-be013.sql.gz` و `staging-20261216-pre-u11-rest.sql.gz`؛ رسانه‌ها `/srv/digibit/backups/media/prod-20261216-pre-be013.tar.gz` و `staging-20261216-pre-be013.tar.gz`.
> کوکی‌های قدیمی فروشگاه که مهر امنیتی ندارند در اولین درخواست باطل می‌شوند و کاربر یک بار دوباره وارد می‌شود (BE-026).

در staging پیامک OTP فرستاده نمی‌شود (هزینه ندارد) و کد در پاسخ API برمی‌گردد
(`Auth__ExposeOtp=true`)؛ از استقرار `c8ecfd0` این رفتار در کد هم تضمین شده است.

حساب ادمین (۱۲ دسامبر ۲۰۲۶):

| مورد | مقدار |
|---|---|
| ایمیل | `digibitshop.ir@gmail.com` (نقش SuperAdmin، `["*"]`) |
| رمز | در `access.env` با کلید `PROD_ADMIN_PASSWORD` — در چت یا ریپو نیست |
| حساب seed | `admin@digibit.local` در ۲۱ دسامبر ۲۰۲۶ از production و staging حذف شد (بکاپ‌های `prod-20261221-pre-admin-cleanup.sql.gz` و `staging-20261221-pre-admin-cleanup.sql.gz`). فقط همین یک مدیر کل (`["*"]`) در هر محیط باقی است و API ساخت یا ارتقای مدیر کل دوم را رد می‌کند. |

ادمین staging (دیتابیس جدا): `digibitshop.ir@gmail.com` با رمز
`STAGING_ADMIN_PASSWORD` در `access.env`؛ سایت‌های staging از ۱۴ دسامبر ۲۰۲۶
عمومی‌اند و Basic Auth ندارند. ورود پنل با
**ایمیل** و `POST /api/v1/auth/admin/login` است و کار می‌کند. ورود OTP با این حساب
کار نمی‌کند چون شماره‌اش در دیتابیس staging نامعتبر است (`+98912893141885`، ۱۵ رقم)؛
بدهی `OPS-` در برد فنی باز است.

## محتوا (۱۲ دسامبر ۲۰۲۶)

محتوا از دیتابیس لوکال با اسکریپت `scripts/apply-content.sh` (رانبوک:
`docs/runbooks/content-push.md`) در یک تراکنش منتقل شد؛ اول `digibit_staging`، بعد `digibit`.
کاربران، تنظیمات فروشگاه، سفارش‌ها و لاگ‌ها دست نخوردند.

| مورد | پروداکشن |
|---|---|
| محصولات / واریانت‌ها | ۶۷ / ۶۷ |
| دسته‌ها / برندها | ۹ / ۱۵ |
| تصاویر محصول / رسانه | ۶۲ / ۶۸ |
| بنرها / مقاله / سکشن صفحه اصلی | ۵ / ۱ / ۱۱ |
| روش‌های ارسال | ۲ |
| فایل رسانه | ۷۱ فایل، ۲.۲MB در `/srv/digibit/data/media` (کپی در staging) |
| کاربران / سفارش‌ها | ۴ / ۰ — بدون تغییر |

- فیلتر QA: ۱۵ محصول تست، ۱۲ دسته تست، ۷ مقاله تست و ۲۴ رسانه بی‌ارجاع حذف شدند.
- بکاپ قبل از تغییر: `/srv/digibit/backups/db/2026-12-12.sql.gz` — دامپ ۲۰:۰۴
  (۴۱٬۱۵۵ بایت) قبل از مایگریشن اینماد گرفته و تست بازیابی شد
  (۴۳ جدول، ۴ کاربر، ۱ ثانیه). کپی محلی:
  `DevOps/backups/db/2026-12-12-pre-enamad-deploy.sql.gz`.
- تأیید: `live`، `ready`، `/api/v1/products`، `/api/v1/home`، `/api/v1/categories`،
  تصویر `/media/...` و پنل `admin` همه ۲۰۰؛ هیچ warning تازه‌ای در اسلات‌ها نیست.

## وضعیت امنیتی

- [x] آپدیت کامل سیستم (388 پکیج، ری‌استارت انجام شد)
- [x] ورود فقط با کلید SSH — `PasswordAuthentication no`
- [x] ورود root فقط با کلید — `PermitRootLogin prohibit-password`
- [x] فایروال UFW: ورودی‌ها بسته، خروجی باز، پورت‌های 22، 80 و 443
- [x] fail2ban: ۵ تلاش ناموفق در ۱۰ دقیقه ← ۱ ساعت بلاک
- [x] آپدیت خودکار امنیتی (unattended-upgrades)
- [x] رمز root عوض شد (رمز اولیه ارائه‌دهنده باطل است)
- [x] cloud-init غیرفعال است و کانفیگ SSH را بازنویسی نمی‌کند
- [x] کلیدهای JWT توسعه از آرتیفکت publish و ریلیزهای قدیمی حذف شدند
  (`a153292`)؛ production فقط `/srv/digibit/secrets/jwt-keys.json` را می‌خواند

هشدار: همین دقایق اول، fail2ban یک IP مهاجم (77.239.124.67) را بلاک کرد. سرور زیر حمله brute-force است؛ به همین دلیل ورود با رمز بسته شد.

## مانیتورینگ بیرونی

| مورد | مقدار |
|---|---|
| سرویس | UptimeRobot، پلن رایگان (۵۰ مانیتور، هر ۵ دقیقه) |
| حساب | `digibitshop.ir@gmail.com` · ورود با لینک ایمیل؛ رمز در `access.env` کلید `UPTIMEROBOT_PASSWORD` |
| مانیتور ۱ | `DigiBit live (API)` روی `https://digibitshop.ir/health/live` — nginx + اسلات فعال API |
| مانیتور ۲ | `DigiBit ready (DB)` روی `https://digibitshop.ir/health/ready` — همان + دیتابیس |
| هشدار | ایمیل به `digibitshop.ir@gmail.com` (ایمیل «Down» و «Up») |
| بازسازی | `python DevOps\scripts\provision-uptime-monitor.py` (بدون ثبت‌نام؛ تأیید از ایمیل) |
| رانبوک | `docs/runbooks/uptime-alerts.md` |
| تصمیم | `docs/adr/0004-external-uptime-monitoring.md` |

نکته: هر دو مسیر به HEAD مقدار ۴۰۴ می‌دهند؛ UptimeRobot روی شکست HEAD خودش با GET
تکرار می‌کند، پس مانیتورها سالم‌اند. مانیتور دوم با
`python DevOps\scripts\provision-uptime-monitor.py --url https://digibitshop.ir/health/ready` ساخته شد.

تأیید ۱۲ دسامبر ۲۰۲۶ — پروب‌های UptimeRobot در `digibit-store.access.log`:
`HEAD` ۴۰۴ از `178.156.185.127` و بعد `GET` ۲۰۰ از `216.144.248.27` (۱۴:۲۱، `live`)؛
`HEAD` ۴۰۴ از `52.15.147.27` و بعد `GET` ۲۰۰ از `5.161.73.160` (۱۴:۲۵، `ready`).
مانیتور دوم بدون تأیید تازه فعال شد، چون حساب از قبل بود. هر دو UP.

تست مسیر هشدار، ۱۲ دسامبر ۲۰۲۶: مانیتور موقت روی `https://digibitshop.ir/nonexistent-test`
(که ۴۰۴ می‌دهد) از چهار لوکیشن `404` گرفت، «DOWN» شد و ایمیل هشدار به
`digibitshop.ir@gmail.com` رسید. یعنی هشدار واقعاً به دست آدم می‌رسد، نه فقط در داشبورد.
مانیتور موقت بعد از تست حذف شد؛ دو مانیتور باقی‌مانده نام گرفتند و رمز حساب تنظیم و در
`access.env` ذخیره شد. ورود وب همچنان با لینک ایمیل است؛ رمز برای ورود مستقیم و ریکاوری.

## رخدادها

- **۲۳ دسامبر ۲۰۲۶: فرم تماس AJAX با خطاهای زنده و کد پیگیری، نقشه با کلیک، شبکه‌های اجتماعی از تنظیمات و JSON-LD کامل تماس (`T11-2` / API `29ca944-20261223`).**
  - کد (`main`): کامیت‌های `2461729` (`feat(contact): add AJAX form with live validation, tracking code, lazy map and settings socials`) و `29ca944` (`fix(contact): bring the success and tracking code into view after AJAX submit`) روی `f5c8317`.
  - ارسال فرم بدون رفرش و اعتبارسنجی زنده:
    - `ContactModel` برای `X-Requested-With: fetch` خروجی JSON می‌دهد: خطاهای فیلدی (`fullName`, `email`, `subject`, `body`) با وضعیت ۴۰۰، خطای کلی API/شبکه، یا `ok=true` همراه `trackingCode`. کد پیگیری `DB-` + ۸ کاراکتر اول هگز `ContactMessage.Id` است (`DB-XXXXXXXX`) و در حالت موفق زیر پیام موفقیت نمایش داده می‌شود. رفتار POST معمولی و بدون JS هم حفظ شد و `TrackingCode` در حالت Sent هم رندر می‌شود.
    - `storefront.js` فرم را با `fetch` و `FormData` می‌فرستد؛ اعتبارسنجی نام (الزامی/حداکثر ۱۵۰)، ایمیل (الزامی و فرمت معتبر)، موضوع (حداکثر ۲۰۰) و متن پیام (الزامی/حداکثر ۳۰۰۰) در لحظهٔ تایپ/تغییر/خروج با خطای کنار همان فیلد (`data-contact-error` + `aria-invalid`) انجام می‌شود و با اصلاح فوراً پاک می‌شود. هنگام ارسال دکمه غیرفعال و `aria-busy=true` می‌شود، متن «در حال ارسال…» و اسپینر نمایش داده می‌شود؛ خطای سرور/شبکه به‌صورت inline کنار دکمه می‌ماند و تمام مقادیر واردشده حفظ می‌شوند. در موفقیت فرم مخفی و بلوک موفقیت + کد پیگیری نمایش داده می‌شود و صفحه بدون رفرش به آن اسکرول/فوکوس می‌کند. honeypot (`website`) و `gtag` (`generate_lead`) حفظ شدند.
    - پیش‌پرکردن کاربر واردشده: `OnGetAsync` نام را از claim کاربر و ایمیل را در صورت خالی بودن از `GET /api/v1/profile` می‌گیرد؛ هر دو فیلد معمولی و قابل ویرایش‌اند و کاربر می‌تواند نام/ایمیل متفاوتی وارد کند. در خطای POST، مقادیر ارسالی کاربر حفظ می‌شوند.
  - نقشه با کلیک کاربر: iframe اولیه از `Contact.cshtml` حذف شد؛ جای آن دکمهٔ `data-map-load` با متن توضیح صرفه‌جویی اینترنت است. `data-map-src` آدرس `maps.google.com/maps?...&output=embed` را نگه می‌دارد و فقط با کلیک، `iframe.contact-map-frame` ساخته و جایگزین می‌شود. پیش از کلیک هیچ درخواستی به گوگل نمی‌رود.
  - اطلاعات تماس و شبکه‌های اجتماعی از تنظیمات: `JsonLd.ProfileUrl` و `JsonLd.WhatsappUrl` عمومی شدند و `ContactModel.LoadAsync` لینک‌های اینستاگرام، تلگرام و واتس‌اپ را از `StoreSettings` (همان `ShopInfo`) می‌سازد؛ در پنل اطلاعات تماس، بخش `contact-socials` با آیکون/برچسب و لینک خارجی امن (`noopener noreferrer`) رندر می‌شود. آدرس، تلفن‌ها و ایمیل از قبل از `ShopInfo` خوانده می‌شوند.
  - سئو: `JsonLd.OrganizationData` علاوه بر تلفن/آدرس/`sameAs` حالا `email` و آرایهٔ `contactPoint` از نوع `ContactPoint` (`contactType: customer service`, `areaServed: IR`, `availableLanguage: fa`, همراه `telephone`/`email` در صورت مقدار) را هم در صورت پرشدن تنظیمات منتشر می‌کند؛ کلیدهای خالی حذف می‌شوند تا `AssertNoEmptyStrings` حفظ شود.
  - CSS: استایل خطای فیلد، `aria-invalid` قرمز، اسپینر/دکمهٔ غیرفعال فرم تماس، بلوک موفقیت و کد پیگیری، لینک‌های شبکه‌های اجتماعی و دکمهٔ بارگذاری نقشه (روشن/تیره و موبایل) اضافه شد؛ `.contact-page [hidden]` برای کنترل صحیح نمایش/مخفی‌سازی.
  - تست‌ها: تست‌های جدید `Contact_page_gates_map_and_uses_settings_socials_and_complete_schema`، `Contact_fetch_form_validates_fields_and_returns_tracking_code` و `Contact_page_prefills_signed_in_name_and_email_but_keeps_them_editable` سبز؛ تست‌های قبلی فرم تماس/ربات و تست نقشهٔ `BatchTenTests` و تست‌های Organization سئو سبز؛ کل `StorefrontTests` **۱۵۵/۱۵۵** سبز؛ `node --check` و `dotnet publish -c Release -r linux-x64 --self-contained false` سبز. بدون مایگریشن جدید.
  - آرتیفکت نهایی: `digibit-api-29ca944-20261223.tar.gz` ۳۸٬۰۵۹٬۲۹۸ بایت، sha256 `feb078be…`؛ `Digibit.Api.dll` `d920d843…`، `storefront.js` `57951610…`، `storefront.css` `feeb9f44…`؛ بدون `jwt-keys.json`.
  - بکاپ‌ها (هر دو با بازیابی آزمایشی سالم): `staging-20261223-pre-2461729-20261223.sql.gz` (۲۳۸٬۷۴۷ بایت، ۴۹ جدول، ۲۸ کاربر، sha256 `ea78091b…`) و `prod-20261223-pre-29ca944-20261223.sql.gz` (۲۵۱٬۶۷۹ بایت، ۴۹ جدول، ۶ کاربر، sha256 `d8cf0b3f…`)؛ کپی محلی در `DevOps/backups/db/`.
  - استقرار: ابتدا `2461729-20261223` روی staging (healthy)، سپس `29ca944-20261223` روی staging (healthy) و production با `digibit-deploy-api.sh 29ca944-20261223` ← `traffic -> blue (8080)` و `healthy: 29ca944-20261223`. اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `29ca944-20261223`، `current-green` = `f5c8317-20261223` (rollback API)؛ پنل‌های staging و production دست‌نخورده روی `312dc2d-20261222`. هش JS/CSS سروشده production با آرتیفکت یکی است؛ `/health/ready` هر دو دامنه ۲۰۰ و `journalctl -p err` سرویس‌ها خالی است.
  - تست زنده staging با Playwright (کاربر تست `09129990106` که نام/ایمیلش در DB تنظیم و در پایان پاک شد): قبل از کلیک نقشه، ۰ درخواست به گوگل و ۰ iframe؛ پس از کلیک ۱ iframe/۱ درخواست؛ خطای زندهٔ نام در blur و پاک‌شدن با تایپ، خطای زندهٔ ایمیل ناقص هنگام تایپ و پاک‌شدن با تکمیل، خطای متن پیام و پاک‌شدن؛ ورود با OTP و پر بودن نام/ایمیل از پروفایل با قابلیت ویرایش؛ تغییر نام/ایمیل و ارسال؛ خطای شبیه‌سازی‌شدهٔ ۵۰۳ با حفظ کامل مقادیر و بازگشت دکمه؛ ارسال واقعی با تأخیر ۹۰۰ms: دکمه غیرفعال، متن «در حال ارسال…» و اسپینر، سپس بدون رفرش (`timeOrigin` ثابت و URL ثابت) فرم مخفی، پیام موفقیت و کد `DB-56E34055` نمایان و صفحه به آن اسکرول شد؛ تنها خطای کنسول مربوط به پاسخ ۵۰۳ شبیه‌سازی‌شده بود. داده‌های تست staging پاک شدند.
  - تست زنده production (مهمان، بدون ثبت پیام): `data-map-load` و نبود iframe/درخواست نقشه قبل از کلیک، پس از کلیک ۱ iframe و ۱ درخواست Google Maps؛ خطای زندهٔ ایمیل ناقص در تایپ؛ hookهای فرم/کد پیگیری در HTML؛ JSON-LD با `email` و `contactPoint` (`ContactPoint`، تلفن و ایمیل) معتبر؛ بدون خطای کنسول. ورود واقعی production با OTP تست نشد (پیامک واقعی ارسال نمی‌شود)؛ همان آرتیفکت و پیش‌پرکردن روی staging تأیید شد.
  - rollback تولید: `digibit-switch-api.sh green` ← `f5c8317-20261223` و worker `ln -sfn /srv/digibit/api/releases/f5c8317-20261223 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون تغییر دیتابیس یا مایگریشن. rollback staging: `ln -sfn /srv/digibit/staging/releases/f5c8317-20261223 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۳ دسامبر ۲۰۲۶: انتخاب استان/شهر با Nice Select جستجوپذیر در پنجره آدرس تسویه (`T06-1` تکمیلی / API `f5c8317-20261223`).**
  - درخواست مالک: فیلدهای استان و شهر در دیالوگ آدرس جدید/ویرایش از Nice Select با قابلیت جستجو استفاده کنند.
  - کد (`main`): کامیت `f5c8317` (`feat(checkout): use searchable Nice Select for address province and city`) روی `a07c0d1`.
    - در `Checkout.cshtml` صفت `data-nice-select="off"` از استان/شهر حذف و `searchtext="جستجوی استان"` و `searchtext="جستجوی شهر"` اضافه شد؛ `storefront.js` با همان مسیر عمومی `NiceSelect.bind(..., { searchable: true })` و `enhanceNiceSelect` (نرمال‌سازی حروف/ارقام فارسی در جستجو) هر دو را تقویت می‌کند.
    - در `storefront.js` پس از مقداردهی برنامه‌ای/تغییر وضعیت غیرفعال شهر و هنگام بازکردن حالت ویرایش، `_niceSelect.update()` صدا زده می‌شود تا کنترل سفارشی مقدار و disabled بودن را همگام نشان دهد؛ خطای زنده فیلد علاوه بر `aria-invalid` روی select، کلاس `invalid` و `aria-invalid` را روی دراپ‌داون Nice Select هم می‌گذارد و با اصلاح پاک می‌کند.
    - `storefront.css`: استایل اختصاصی Nice Select داخل `.address-modal-field` (ارتفاع/شعاع/فونت هم‌تراز ورودی‌های مودال، حالت `invalid` قرمز، حالت `disabled` خاکستری، z-index دراپ‌داون). بدون تغییر بک‌اند/دیتابیس/مایگریشن.
  - تست‌ها: `Checkout_uses_focused_header_and_modal_address_form` به‌روزرسانی شد (نبود `data-nice-select="off"`، وجود `searchtext`ها، CSS و `_niceSelect?.update()`)؛ تست‌های هدفمند **۳/۳** و کل `StorefrontTests` **۱۵۲/۱۵۲** سبز؛ `node --check` و `dotnet publish` سبز.
  - آرتیفکت: `digibit-api-f5c8317-20261223.tar.gz` ۳۸٬۰۴۴٬۴۶۲ بایت، sha256 `a19dbf16…`؛ `Digibit.Api.dll` `f3d50da8…`، `storefront.js` `b6408f9b…`، `storefront.css` `28e41059…`؛ بدون `jwt-keys.json`.
  - بکاپ‌ها (با بازیابی آزمایشی سالم): `staging-20261223-pre-f5c8317-20261223.sql.gz` (۲۳۸٬۴۹۸ بایت، ۴۹ جدول، ۲۸ کاربر، sha256 `4e7d7875…`) و `prod-20261223-pre-f5c8317-20261223.sql.gz` (۲۵۰٬۳۳۳ بایت، ۴۹ جدول، ۶ کاربر، sha256 `88de3f4a…`)؛ کپی محلی در `DevOps/backups/db/`.
  - استقرار: staging با `digibit-deploy-staging.sh f5c8317-20261223` ← healthy؛ production با `digibit-deploy-api.sh f5c8317-20261223` ← `traffic -> green (8082)` و `healthy: f5c8317-20261223`. اکنون `current-green`/`current-worker`/`staging/current`/`last-known-good` = `f5c8317-20261223`، `current-blue` = `a07c0d1-20261223` (rollback API)؛ پنل‌ها دست‌نخورده روی `312dc2d-20261222`؛ هش JS/CSS سروشده روی production با آرتیفکت یکی است؛ `/health/ready` هر دو دامنه ۲۰۰ و `journalctl -p err` سرویس‌ها خالی است.
  - تست زنده staging با Playwright (کاربر تست `09129990105`): در مودال دو `.nice-select` و دو کادر جستجو با placeholderهای «جستجوی استان...» و «جستجوی شهر...» رندر شد و selectهای اصلی `hidden-select` شدند؛ شهر تا انتخاب استان `disabled` بود؛ ارسال خالی خطاهای استان/شهر را نشان داد و هر دو کنترل `invalid`/`aria-invalid` گرفتند؛ باز کردن استان ۳۲ گزینه و جستجوی «تهر» تنها «تهران» را نشان داد و انتخاب آن مقدار native/نمایشی را تهران کرد، خطا را پاک کرد و شهر را با ۴۳ گزینه فعال کرد؛ جستجوی شهر هم «تهر» را به «تهران» فیلتر کرد و انتخابش مقدار/خطا را درست کرد؛ ذخیره آدرس انجام شد و در حالت ویرایش هر دو کنترل مقدار «تهران» را نشان دادند؛ مودال در ۳۲۰px بدون سرریز جا شد؛ بدون خطای کنسول/صفحه. ورود واقعی production برای این دیالوگ تست نشد (پیامک واقعی ارسال نمی‌شود)؛ همان آرتیفکت روی staging تأیید شد.
  - rollback تولید: `digibit-switch-api.sh blue` ← `a07c0d1-20261223` و worker `ln -sfn /srv/digibit/api/releases/a07c0d1-20261223 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون تغییر دیتابیس. rollback staging: `ln -sfn /srv/digibit/staging/releases/a07c0d1-20261223 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۳ دسامبر ۲۰۲۶: پنجره آدرس، ویرایش آدرس، اعتبارسنجی زنده و هدر سبک صفحه تسویه خرید (`T06-1` / API `a07c0d1-20261223`).**
  - درخواست مالک: مورد «نمایش زمان تقریبی تحویل با تاریخ شمسی» در این تسک انجام نشود؛ بقیه موارد انجام و اعتبارسنجی/نمایش خطاها به‌صورت زنده و بدون رفرش صفحه باشد.
  - کد بک‌اند (`main`): کامیت `a07c0d1` (`feat(checkout): add address modal, inline edit, live validation and focused header`).
    - هدر: در `Checkout.cshtml` مقدار `ViewData["HideHeader"] = true` شد تا هدر کامل سایت (جستجو، منو، حساب، دارک‌مود) حذف شود؛ هدر سبک `checkout-header` با لوگو، عنوان «تکمیل خرید امن» و لینک «بازگشت به سبد خرید» جای آن نشست. فوتر و پنل‌ها دست‌نخورده ماندند.
    - پنجره آدرس: فرم‌های داخل‌صفحه‌ای `_AddressFields` از صفحه تسویه حذف و یک مودال `data-address-modal` با فرم `SaveAddress` اضافه شد؛ در نبود آدرس، حالت خالی «هنوز آدرسی ثبت نکرده‌اید» با دکمه «افزودن آدرس جدید» دیده می‌شود و پس از ثبت اولین آدرس، رادیوی جدید ساخته و همان آدرس انتخاب می‌شود. برای آدرس‌های ذخیره‌شده، «تغییر آدرس»، «ویرایش آدرس» و «افزودن آدرس جدید» در دسترس است.
    - هندلر `CheckoutModel.OnPostSaveAddressAsync`: اعتبارسنجی سمت سرور با خطاهای فیلدی (`title`, `fullName`, `phone`, `province`, `city`, `postalCode`, `address`) و پاسخ JSON؛ برای آدرس جدید `POST /api/v1/addresses` و برای ویرایش `PUT /api/v1/addresses/{id}` را صدا می‌زند و `AddressDto` ذخیره‌شده را برمی‌گرداند. خطاهای API/سرور پیام عمومی می‌دهند و فرم بدون رفرش حفظ می‌شود.
    - اعتبارسنجی زنده: در مودال، قواعد نام (الزامی/حداکثر ۵۰)، موبایل `09xxxxxxxxx`، استان/شهر، کد پستی ۱۰ رقمی غیرتکراری و نشانی ۵ تا ۵۰۰ کاراکتر هنگام تایپ/تغییر و blur با خطای کنار همان فیلد (`data-address-error` + `aria-invalid`) نمایش داده می‌شوند و با اصلاح فوراً پاک می‌شوند. شهر پس از انتخاب استان پر و فعال می‌شود؛ استان/شهر معتبر با داده شهرهای ایران اعتبارسنجی می‌شود. دکمه ذخیره هنگام ارسال «در حال ذخیره…» و غیرفعال می‌شود.
    - ارسال تسویه: `OnPostAsync` برای درخواست‌های `X-Requested-With: fetch` پاسخ JSON می‌دهد (`ok/redirectUrl` یا `ok=false/message/field/errors`) و رفتار ریدایرکت قبلی برای ارسال بدون JS/تست‌ها حفظ شد. در مرورگر، `storefront.js` فرم تسویه را با `fetch` می‌فرستد: قوانین و مقررات زنده چک می‌شوند (تیک/برداشتن تیک خطای `checkout-terms-error` را فوراً نشان/پاک می‌کند)، نبود آدرس خطای `data-address-selection-error` می‌دهد، دکمه «در حال ثبت سفارش…» می‌شود و خطای سرور به‌صورت inline در `data-checkout-error` کنار دکمه می‌ماند بدون رفرش/پرش صفحه؛ در موفقیت به `redirectUrl` (`/payment?order=...`) می‌رود.
  - اعتبارسنجی سرور/تست‌ها: `ValidateAddressFields` جای `ValidateNewAddress` را گرفت و قوانین مشترک با API را enforce می‌کند. تست‌های جدید `Checkout_uses_focused_header_and_modal_address_form`، `Checkout_save_address_returns_inline_field_errors_and_supports_edit` و `Checkout_fetch_submit_returns_inline_errors_then_redirect_url` سبز؛ کل `StorefrontTests` **۱۵۲/۱۵۲** سبز؛ `node --check src/Digibit.Api/wwwroot/js/storefront.js` و `dotnet publish -c Release -r linux-x64 --self-contained false` سبز. بدون مایگریشن جدید.
  - آرتیفکت: `digibit-api-a07c0d1-20261223.tar.gz` ۳۸٬۰۴۳٬۹۰۴ بایت، sha256 `35345fa0…`؛ `Digibit.Api.dll` `605732c1…`، `storefront.js` `e9e22861…`، `storefront.css` `0bb07618…`؛ بدون `jwt-keys.json`.
  - بکاپ‌ها (هر دو با بازیابی آزمایشی سالم): `staging-20261223-pre-a07c0d1-20261223.sql.gz` (۲۳۷٬۲۸۸ بایت، ۴۹ جدول، ۲۸ کاربر، sha256 `b96f8e14…`) و `prod-20261223-pre-a07c0d1-20261223.sql.gz` (۲۴۹٬۵۶۷ بایت، ۴۹ جدول، ۶ کاربر، sha256 `1b157c83…`)؛ کپی محلی در `DevOps/backups/db/`.
  - استقرار: staging با `digibit-deploy-staging.sh a07c0d1-20261223` ← `staging healthy`؛ سپس production با `digibit-deploy-api.sh a07c0d1-20261223` ← `traffic -> blue (8080)` و `healthy: a07c0d1-20261223`. اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `a07c0d1-20261223`، `current-green` = `0337290-20261223` (rollback API)؛ پنل‌های staging و production دست‌نخورده روی `312dc2d-20261222` ماندند. هش فایل‌های سروشده JS/CSS روی production با آرتیفکت یکی است؛ `/health/ready` هر دو دامنه ۲۰۰، `/checkout` مهمان ۳۰۲ به `/login?ReturnUrl=%2Fcheckout` و `journalctl -p err` سرویس‌ها خالی است.
  - تست زنده staging با Playwright (کاربر تست `09129990104`): هدر سبک بدون `#topHeader`/`#searchInput` و بدون سرریز افقی؛ فرم آدرس داخل مودال (عرض ۳۵۸px در ۳۹۰px و ۲۸۸px در ۳۲۰px، کاملاً داخل صفحه)؛ خطای زنده نام خالی در blur و پاک‌شدن با تایپ، خطای موبایل ناقص/کد پستی تکراری در حین تایپ و پاک‌شدن پس از اصلاح، و خطای استان/شهر/نشانی هنگام ثبت نامعتبر بدون ارسال درخواست؛ ثبت آدرس با «در حال ذخیره…»، ساخته‌شدن رادیو و انتخاب آدرس جدید و نمایش خلاصه؛ مودال ویرایش با مقادیر پیش‌پرشده و اعتبارسنجی زنده و به‌روزرسانی خلاصه/رادیو؛ خطای شبیه‌سازی‌شده ۵۰۲ سرور با حفظ کامل مقادیر فرم و پیام inline؛ تیک قوانین با نمایش/پاک‌شدن زنده خطا؛ خطای شبیه‌سازی‌شده ۴۰۹ تسویه با ماندن در `/checkout`، نمایش inline خطا و بازگشت دکمه به حالت عادی؛ چیدمان ۱۲۸۰px بدون سرریز. درخواست‌های شبکه‌ای ناموفق شبیه‌سازی‌شده تنها خطاهای موردانتظار کنسول را داشتند.
  - rollback تولید: `digibit-switch-api.sh green` ← `0337290-20261223` و worker `ln -sfn /srv/digibit/api/releases/0337290-20261223 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون تغییر دیتابیس یا مایگریشن. rollback staging: `ln -sfn /srv/digibit/staging/releases/0337290-20261223 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۳ دسامبر ۲۰۲۶: حالت انتظار سبد خرید، اصلاح نمایش توست موبایل و رفع پاک‌شدن سبد مهمان پس از ورود (`T05-2` / API `0337290-20261223`).**
  - درخواست‌های مالک: نمایش توست «کالا به سبد خرید اضافه شد.» در موبایل کامل و وسط صفحه دیده شود؛ دکمه‌های تعداد/حذف سبد هنگام ارسال قفل شوند و نشانهٔ انتظار داشته باشند؛ دکمهٔ «تسویه حساب» هنگام انتقال حالت انتظار نشان دهد؛ و بررسی شود چرا سبد مهمان بعد از ورود پاک می‌شود.
  - رفع باگ ادغام سبد مهمان (`Program.cs` / `Login.cshtml.cs` / `Register.cshtml.cs`):
    - ریشهٔ مشکل: در اندپوینت `/api/v1/cart/merge` وقتی حساب کاربر از قبل سبد دارای کالای دیگری داشت و کالای مهمان از یک واریانت متفاوت بود، `CartItem` جدید با کلید Guid از پیش تولیدشده به مجموعهٔ tracked `userCart.Items` اضافه می‌شد و EF آن را به‌جای `Added` به‌صورت `Modified` تشخیص می‌داد؛ در نتیجه `UPDATE` روی ردیفی که هنوز وجود نداشت اجرا می‌شد و `DbUpdateConcurrencyException` (پاسخ ۴۰۹) می‌داد. صفحهٔ ورود هم نتیجهٔ merge را چک نمی‌کرد و کوکی `sf_cart` را در هر حال پاک می‌کرد؛ در نتیجه کالای مهمان از دید کاربر ناپدید می‌شد (در staging با درخواست واقعی merge بازتولید شد: ۴۰۹ و باقی‌ماندن دو سبد جدا).
    - اصلاح: `CartId` صریح و `db.CartItems.Add(newItem)` برای ثبت قطعی به‌عنوان `Added`، حذف صریح `guest.Items` پیش از `guest`، و در `Login`/`Register` فقط زمانی کوکی `sf_cart` حذف می‌شود که merge با موفقیت انجام شده باشد.
  - حالت انتظار سبد (`_CartBody.cshtml` / `_MiniCart.cshtml` / `storefront.js` / `storefront.css`):
    - هر آیتم سبد یک `[data-cart-wait]` با متن «در حال به‌روزرسانی…» و اسپینر دارد؛ هنگام ارسال Update/Remove، آیتم `aria-busy="true"` می‌گیرد، همهٔ دکمه‌های آن غیرفعال می‌شوند و نوار انتظار نمایش داده می‌شود؛ با پاسخ HTML، `#cart-body` جدید جایگزین می‌شود و در خطا/پایان حالت قبلی برمی‌گردد. متغیر `cartBusy` جلوی ارسال درخواست‌های تکراری با کلیک سریع را می‌گیرد و بعد از جایگزینی DOM، `loadCart()` بدون await اجرا می‌شود تا کلیک بعدی معطل نماند. باگ جایگزینی‌نشدن `#cart-body` در آپدیت‌های بعدی (ارجاع ثابت به گرهٔ قدیمی) هم اصلاح شد.
    - لینک‌های «تسویه حساب» در سبد و کشوی سبد (`data-checkout-link`) هنگام کلیک `aria-busy="true"`/`aria-disabled="true"` می‌گیرند و متنشان به «در حال انتقال به تسویه حساب…» تغییر می‌کند؛ در بازگشت با bfcache با رویداد `pageshow` به حالت اول برمی‌گردند.
  - توست موبایل (`_Layout.cshtml` / `storefront.css`): `start-1/2 -translate-x-1/2` در RTL باعث جابه‌جایی به چپ و بریدگی می‌شد؛ حذف شد و `#storefront-toast` با `inset-inline: 0; margin-inline: auto; width: fit-content; max-width: min(92vw, 32rem)` وسط‌چین شد و در موبایل `bottom: 6rem` گرفت تا بالای نوار پایین محصول/چت قرار گیرد.
  - تست‌ها: تست‌های جدید `StorefrontTests.Guest_cart_merges_into_existing_account_cart_on_login` (سبد کاربر قبلی + کالای مهمان متفاوت → یک سبد با دو کالا) و `StorefrontTests.Cart_has_update_waiting_state_checkout_hook_and_centered_toast` سبز؛ کل `StorefrontTests` **۱۴۹/۱۴۹** سبز؛ `node --check src/Digibit.Api/wwwroot/js/storefront.js` و `dotnet publish -c Release -r linux-x64 --self-contained false` سبز. بدون مایگریشن جدید.
  - آرتیفکت نهایی: `digibit-api-0337290-20261223.tar.gz` ۳۸٬۰۲۹٬۸۸۰ بایت، sha256 `9996c200…`؛ `Digibit.Api.dll` `5860378f…`، `storefront.js` `f7a215e2…`، `storefront.css` `39da1991…`؛ بدون `jwt-keys.json`. کامیت‌های نهایی `main`: `0337290` روی `1d60cd8` و `c2ea18f`.
  - بکاپ‌ها (هر دو با بازیابی آزمایشی سالم): `staging-20261223-pre-c2ea18f-20261223.sql.gz` (۲۳۵٬۷۸۵ بایت، ۴۹ جدول، ۲۸ کاربر، sha256 `9ba93851…`) و `prod-20261223-pre-1d60cd8-20261223.sql.gz` (۲۴۶٬۸۴۸ بایت، ۴۹ جدول، ۶ کاربر، sha256 `d97173f1…`)؛ کپی محلی در `DevOps/backups/db/`. استقرارهای بعدی فقط شامل تغییر JS/دارایی‌های استاتیک بود و تغییر دیتابیس نداشت.
  - استقرار: نسخه‌های میانی `c2ea18f`/`1d60cd8` ابتدا روی staging و production رفتند و پس از تست زنده، نسخهٔ نهایی `0337290-20261223` با `digibit-deploy-staging.sh` و سپس `digibit-deploy-api.sh` منتشر شد (`traffic -> green (8082)` و `healthy: 0337290-20261223`). اکنون `current-green`/`current-worker`/`staging/current`/`last-known-good` = `0337290-20261223` و `current-blue` = `1d60cd8-20261223` (rollback API)؛ پنل‌های staging و production دست‌نخورده روی `312dc2d-20261222` ماندند. هش‌های DLL/JS/CSS روی staging و production با آرتیفکت یکی است؛ `/health/ready` هر دو دامنه ۲۰۰ و `journalctl -p err` سرویس‌ها خالی است.
  - تست زنده staging و production با Playwright: توست در عرض ۳۹۰ و ۳۲۰px دقیقاً وسط (`centerDelta=0`)، کامل داخل کادر (`fits=true`، `clipX=0`) و با فاصلهٔ ۹۶px از پایین (بالای نوار خرید/چت) نمایش داده شد؛ در staging ابتدا به‌صورت مهمان کالا اضافه شد، سپس با OTP کاربر تست `09129990103` وارد شد و کالا در سبد حفظ شد و کوکی `sf_cart` حذف شد؛ با تأخیر مصنوعی روی Update، سه کلیک سریع فقط **۱ درخواست** فرستاد، `aria-busy=true`، نوار «در حال به‌روزرسانی…» و ۴ دکمهٔ غیرفعال دیده شد و تعداد ۱→۲→۳ شد؛ لینک تسویه حساب متن انتظار و `aria-busy=true` گرفت و به `/checkout` رفت؛ حذف کالا هم حالت انتظار داشت و سبد خالی شد. روی production همین رفتارهای سبد و توست تأیید شد و کلیک تسویه حساب مهمان به `/login?ReturnUrl=%2Fcheckout` رفت؛ بدون خطای کنسول/صفحه. تست ورود واقعی production با OTP انجام نشد (پیامک واقعی ارسال نمی‌شود)؛ همان آرتیفکت و تست regression روی staging پوشش‌دهندهٔ رفع باگ merge است.
  - rollback تولید: `digibit-switch-api.sh blue` ← `1d60cd8-20261223` و worker `ln -sfn /srv/digibit/api/releases/1d60cd8-20261223 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون تغییر دیتابیس یا مایگریشن. rollback staging: `ln -sfn /srv/digibit/staging/releases/1d60cd8-20261223 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۳ دسامبر ۲۰۲۶: تکمیل جستجوی آنی در موبایل و پیشنهادهای جستجو (`T04-1` / API `ea5b291-20261223`).**
  - کد بک‌اند (`main`): کامیت `ea5b291` (`feat(search): expose mobile search, loading spinner, all-results link and full category tree`).
    - جستجو در موبایل: کادر جستجوی هدر از حالت `hidden` خارج شد و در عرض‌های زیر ۱۰۲۴px به‌صورت تمام‌عرض در ردیف دوم هدر (`header-search` با `grid-column: 1 / -1`) زیر منو/لوگو/اکشن‌ها نمایش داده می‌شود.
    - نشانگر بارگذاری: اسپینر `data-search-spinner` / `.search-spinner` داخل کادر جستجو اضافه شد؛ هنگام شروع درخواست Suggest نمایش داده می‌شود، `aria-busy` ورودی true می‌شود و پس از پاسخ/خطا/بستن مخفی می‌شود. با هر تغییر ورودی یا `Escape`/کلیک بیرون، درخواست در جریان با `AbortController` لغو و دراپ‌داون بسته می‌شود.
    - «مشاهده همه نتایج»: زیر پیشنهادها لینک `#search-option-all` با `href="/search?q=..."` و عبارت دقیق و encode‌شدهٔ ورودی اضافه شد و در ناوبری کیبورد هم قرار می‌گیرد.
    - دسته‌بندی‌ها: `SearchModel.Flatten` به‌صورت بازگشتی کل درخت دسته‌بندی (ریشه، فرزند و نوه) را پیمایش می‌کند؛ محدودیت‌های قبلی (حداقل ۲ کاراکتر، حداکثر ۵ محصول و ۳ دسته) حفظ شد.
  - تست‌ها: تست‌های جدید `StorefrontTests.Suggest_categories_cover_every_tree_level` و `Header_search_is_visible_on_mobile_with_spinner_and_see_all` سبز؛ کل `StorefrontTests` **۱۴۷/۱۴۷** سبز؛ `node --check src/Digibit.Api/wwwroot/js/storefront.js` و `dotnet publish -c Release -r linux-x64 --self-contained false` سبز. بدون مایگریشن جدید.
  - آرتیفکت: `digibit-api-ea5b291-20261223.tar.gz` ۳۸٬۰۲۸٬۶۱۳ بایت، sha256 `56eeb344…`؛ `Digibit.Api.dll` `c2ef849c…`، `storefront.js` `9b86f3e5…`، `storefront.css` `5e59dfa4…`؛ بدون `jwt-keys.json`.
  - بکاپ‌ها (هر دو با بازیابی آزمایشی سالم): `staging-20261223-pre-ea5b291-20261223.sql.gz` (۲۳۳٬۳۱۹ بایت، ۴۹ جدول، ۲۴ کاربر، sha256 `0f7b5c48…`) و `prod-20261223-pre-ea5b291-20261223.sql.gz` (۲۴۶٬۰۲۶ بایت، ۴۹ جدول، ۶ کاربر، sha256 `7c1d461b…`)؛ کپی محلی در `DevOps/backups/db/`.
  - استقرار: staging با `digibit-deploy-staging.sh ea5b291-20261223` ← `staging healthy`؛ سپس production با `digibit-deploy-api.sh ea5b291-20261223` ← `traffic -> green (8082)` و `healthy: ea5b291-20261223`. اکنون `current-green`/`current-worker`/`staging/current`/`last-known-good` = `ea5b291-20261223`، `current-blue` = `dab5f01-20261222` (rollback API)؛ پنل‌های staging و production دست‌نخورده روی `312dc2d-20261222` ماندند. هش فایل‌های سروشده (DLL، `storefront.js` و `storefront.css`) روی staging و production با آرتیفکت یکی است؛ `/health/ready` هر دو دامنه ۲۰۰ و `journalctl -p err` سرویس‌ها خالی است.
  - تست زنده staging و production با Playwright در عرض‌های ۳۲۰، ۳۹۰ و ۱۲۸۰px: کادر جستجو در هدر دیده می‌شود (عرض ۲۹۶/۳۶۶/۶۲۲px) و سرریز افقی موبایل صفر است؛ با تأخیر مصنوعی روی Suggest، اسپینر و `aria-busy=true` دیده شد و نتایج بسته بود؛ پس از پاسخ، اسپینر مخفی و پیشنهادها با محصولات/دسته‌ها و لینک «مشاهده همه نتایج» باز شد؛ لینک به `/search?q=شارژر` رفت و جستجو یک درخواست Suggest داشت؛ `Escape` دراپ‌داون را بست؛ بدون خطای کنسول/صفحه. روی staging یک سلسله‌مراتب موقت سه‌سطحی ساخته شد و جستجوی نام نوه، دستهٔ سطح سوم را در پیشنهادها برگرداند؛ سپس همان دسته‌ها با `strategy=cascade` پاک شدند.
  - rollback تولید: `digibit-switch-api.sh blue` ← `dab5f01-20261222` و worker `ln -sfn /srv/digibit/api/releases/dab5f01-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون تغییر دیتابیس یا مایگریشن. rollback staging: `ln -sfn /srv/digibit/staging/releases/dab5f01-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۳ دسامبر ۲۰۲۶: رفع نمایش HTML خام در «درباره محصول» و استفاده از ادیتور متن غنی وبلاگ برای توضیحات محصول (`T03-2` / API `dab5f01-20261222` و پنل `312dc2d-20261222`).**
  - مشکل گزارش‌شده: در صفحه محصول، بخش بالای «درباره محصول» (`pdp-feature-desc`) هنوز `product.Description` را مستقیم و encode‌شده چاپ می‌کرد و برای محصولات با توضیح HTML، تگ‌هایی مثل `<h2>` و `<strong>` به‌صورت متن دیده می‌شدند؛ meta description و JSON-LD هم از HTML خام ساخته می‌شدند.
  - بک‌اند (`main`، `dab5f01`): در `ProductModel` متن سادهٔ کامل (`DescriptionText`) و خلاصهٔ ۲۴۰ کاراکتری (`DescriptionSummary` با …) از توضیح پاک‌سازی‌شده ساخته شد؛ `Product.cshtml` در «درباره محصول» همان خلاصهٔ متنی امن را چاپ می‌کند و meta/schema هم از `DescriptionText` می‌آیند. `BlogContent.PrepareProduct` اضافه شد تا خروجی ادیتور محصول هم مثل وبلاگ پردازش شود: `[caption]` به `<figure>/<figcaption>`، ردیف اول جدول به `th scope="col"`، و تصاویر با `loading="lazy" decoding="async"` و alt/ابعاد پیش‌فرض. استایل figure/figcaption و بلوک‌های note/cta به `storefront.css` اضافه شد.
  - پنل (`main`، `312dc2d`): کامپوننت مشترک `shared/components/rich-text-editor` ساخته و در فرم ساخت/ویرایش محصول (`formControlName="description"`) جای textarea قبلی نشست؛ همان ادیتور Quill وبلاگ با همهٔ ابزارها: تیتر ۲/۳/۴، ضخیم/ایتالیک/زیرخط/خط‌خورده/کد، فهرست شماره‌دار و نقطه‌ای، نقل قول، بلوک کد، لینک با پیشنهاد داخلی و جستجوی محصول/دسته/مقاله، درج تصویر از کتابخانه رسانه با متن جایگزین اجباری و زیرنویس اختیاری، درج جدول ۳×۳ و ابزارهای سطر/ستون/حذف جدول، ویرایش متن جایگزین همهٔ تصاویر، واگرد/ازنو. تست `product-create.spec` **۵۱/۵۱** سبز، `npm run build` و `npm run lint` سبز.
  - تست‌ها بک‌اند: `StorefrontTests.Product_description_renders_safe_html_collapses_long_copy_and_keeps_plain_text` (شامل بررسی متن خالص بودن «درباره محصول» و meta description)، `ReviewTests` و تست‌های نظرات **۹/۹** سبز؛ build/publish Release سبز.
  - آرتیفکت‌ها: API `digibit-api-dab5f01-20261222.tar.gz` ۳۸٬۰۲۶٬۸۸۰ بایت sha256 `22fb429d…`، `Digibit.Api.dll` `e3487879…`، `storefront.css` `0bbfb374…`؛ پنل `digibit-admin-312dc2d-20261222.tar.gz` ۱٬۵۵۶٬۸۹۸ بایت sha256 `898dc792…`، `index.html` `6d45de36…`، `main-YPOG4IUE.js` `c1cf2499…`. بدون مایگریشن جدید.
  - استقرار: staging (API و پنل) سپس production: API با `digibit-deploy-api.sh dab5f01-20261222` ← `traffic -> blue (8080)` و healthy؛ پنل با `digibit-deploy-admin.sh 312dc2d-20261222` ← `admin deployed`. اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `dab5f01-20261222`، `current-green` = `59d0776-20261222` (rollback API)، و پنل staging و production روی `312dc2d-20261222` است (rollback پنل `85f57f4-20261222`). `/health/ready` هر دو محیط ۲۰۰ و `journalctl -p err` خالی.
  - تأیید زنده: صفحه محصول تست staging (`/product/t03-2-test-description-reviews`) اکنون در «درباره محصول» متن خالص بدون هیچ تگ HTML نشان می‌دهد (بدون `<h2>` خام) و دکمه «نمایش بیشتر» سر جایش است؛ در پنل staging با Playwright وارد حساب ادمین شدیم و فرم ویرایش همان محصول، ادیتور Quill را با همهٔ دکمه‌های تولبار (header/bold/italic/.../link/image/clean) و دکمه‌های واگرد/ازنو/درج لینک/درج جدول/ویرایش متن جایگزین و HTML بارگذاری‌شده نمایش داد، بدون خطای کنسول و بدون سرریز افقی؛ پنل production هم `main-YPOG4IUE.js` جدید را سرو می‌کند.
  - rollback: API `digibit-switch-api.sh green` ← `59d0776-20261222` و worker `ln -sfn /srv/digibit/api/releases/59d0776-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ پنل `ln -sfn /srv/digibit/www/releases/backoffice/85f57f4-20261222 /srv/digibit/www/backoffice/current && systemctl reload nginx` (staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/85f57f4-20261222 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`).

- **۲۲ دسامبر ۲۰۲۶: تکمیل توضیحات محصول و بخش نظرات (`T03-2` / `59d0776-20261222`).**
  - کد بک‌اند (`main`): کامیت `59d0776` (`feat(product): sanitize rich descriptions and add AJAX reviews with title and pagination`).
    - توضیحات محصول: `ContentSanitizer.SanitizeDescription` اضافه شد که قبل از پاک‌سازی allow-list، تگ `h1` ادمین را به `h2` تبدیل می‌کند؛ روی ساخت/ویرایش محصول و خروجی عمومی `GET /api/v1/products/{slug}` اعمال می‌شود. صفحهٔ محصول (`ProductModel.BuildDescription`) خروجی امن را رندر می‌کند: تیترها/فهرست/لینک امن/تصویر با `loading="lazy" decoding="async"`، حذف `<script>`، `onerror` و `javascript:`؛ متن سادهٔ قدیمی به `<p>` با `<br />` تبدیل می‌شود. توضیحات بلندتر از ۳۲۰ کاراکتر با کلاس `is-collapsed` (max-height 20rem + گرادیان) جمع می‌شوند و دکمهٔ «نمایش بیشتر/کمتر» با `aria-expanded` دارند؛ کل متن در DOM SSR می‌ماند.
    - نظرات: ستون `Title` به جدول `Reviews` اضافه شد (مایگریشن `20261222200909_AddReviewTitle`، additive با پیش‌فرض `""`). `ReviewInput` عنوان اجباری (حداکثر ۱۲۰ کاراکتر) و متن ۱۰ تا ۱۰۰۰ کاراکتر دارد؛ `GET /api/v1/products/{id}/reviews` عنوان را برمی‌گرداند و پارامترهای اختیاری `page`/`pageSize` گرفته است؛ لیست ادمین هم عنوان را دارد. نشان «خریدار محصول» فقط بر اساس سفارش‌های `Paid`/`Processing`/`Shipped`/`Delivered` محاسبه می‌شود.
    - صفحهٔ محصول نظرات را ۱۰تایی صفحه‌بندی می‌کند (`?reviewPage=`) و عنوان هر نظر، خریدار، تاریخ شمسی و لینک صفحه‌ها را SSR رندر می‌کند. فرم نظر فیلد «عنوان نظر» دارد و با JS به همان handler (`?handler=Review`) با `fetch` + `FormData` + هدر `X-Requested-With: fetch` و AntiForgeryToken ارسال می‌شود: اعتبارسنجی سمت کلاینت و سرور با خطای کنار هر فیلد (`data-review-error` + `aria-invalid`)، حالت ارسال «در حال ارسال…» و غیرفعال‌شدن دکمه، پیام موفقیت «در انتظار تأیید مدیریت» بدون رفرش، و نمایش خطای سرور (مثل نظر تکراری) به‌صورت inline. حالت بدون JS با همان POST و TempData کار می‌کند.
  - تست‌ها: `ReviewTests` (شامل عنوان/طول متن و برگشت عنوان در صف ادمین)، `StorefrontTests.Product_description_renders_safe_html_collapses_long_copy_and_keeps_plain_text`، `Product_reviews_show_title_and_paginate_more_than_ten`، `Review_post_with_fetch_validates_fields_and_returns_json_without_refresh` و تست‌های قبلی مرتبط در مجموع **۱۰/۱۰** سبز؛ `ProductPublishGuardTests` و تست‌های محصول **۱۵/۱۵** سبز؛ `node --check storefront.js`؛ build/publish Release سبز.
  - آرتیفکت: `digibit-api-59d0776-20261222.tar.gz` ۳۸٬۰۲۵٬۶۸۱ بایت، sha256 `dac8b513…`؛ `Digibit.Api.dll` `c654a3cf…`، `storefront.js` `ea6276fc…`، `storefront.css` `12838dfd…`؛ بدون `jwt-keys.json`.
  - بکاپ‌ها (با بازیابی آزمایشی سالم): `staging-20261222-pre-59d0776.sql.gz` (۲۲۹٬۳۱۶ بایت، ۴۹ جدول، ۱۲ کاربر) و `prod-20261222-pre-59d0776-20261222.sql.gz` (۲۴۵٬۷۷۸ بایت، ۴۹ جدول، ۶ کاربر).
  - استقرار: staging با `59d0776-20261222` ← healthy و مایگریشن اعمال شد؛ production با `digibit-deploy-api.sh 59d0776-20261222` ← `traffic -> green (8082)` و healthy. اکنون `current-green`/`current-worker`/`staging/current`/`last-known-good` = `59d0776-20261222` و `current-blue` = `cf9d22d-20261222` (rollback)؛ مایگریشن `20261222200909_AddReviewTitle` روی هر دو دیتابیس ثبت شده، `/health/ready` دامنه‌ها ۲۰۰ و `journalctl -p err` سرویس‌ها خالی است.
  - تست staging (محصول `t03-2-test-description-reviews`): با API ادمین ساخته شد (توضیحات HTML شامل h1/h2/فهرست/تصویر/اسکریپت و onclick مخرب + متن بلند) و ۱۲ نظر تأییدشده با عنوان برای ۱۲ کاربر تست staging درج شد. Playwright موبایل ۳۹۰px: توضیحات جمع‌شده ۳۲۰px، بدون `<script>`/`onerror`/`javascript:`، تصویر lazy/async، h1 ادمین به h2 تبدیل شده و فقط یک h1 واقعی صفحه باقی است؛ کلیک «نمایش بیشتر» ارتفاع را به ۱۰۵۶px رساند و متن دکمه به «نمایش کمتر» تغییر کرد؛ نظرات صفحه ۱ ده مورد با عنوان و ۵ نشان خریدار و صفحه ۲ دو مورد (شماره ۱۱ و ۱۲) با صفحه‌بندی `?reviewPage=2#reviews` و باز شدن خودکار تب نظرات. ورود با OTP استیجینگ (کاربر تست ۰۹۱۲۹۹۹۰۰۱۷) و ارسال نظر: خطاهای کناری سه فیلد در ارسال خالی، پاک شدن خطاها با تایپ، حالت «در حال ارسال…» + دکمه غیرفعال، ارسال AJAX بدون هیچ درخواست document، پیام موفقیت و ریست فرم، و خطای «شما قبلاً برای این محصول نظر داده‌اید.» بدون رفرش برای ارسال تکراری. سپس همان نظر از API ادمین تأیید شد و محصول اکنون ۱۳ نظر تأییدشده با میانگین ۳٫۰۸ دارد و نظر جدید در صدر صفحه دیده می‌شود.
  - تست production: محصول `verity-32gb-microsd-c10-u1` (توضیح بلند) جمع‌شده ۳۲۰px با دکمه «نمایش بیشتر» و باز شدن به ۳۸۳px؛ محصول `samsung-ep-ta200-15w-charger-white` (توضیح کوتاه چندخطی) بدون دکمه و با `<br>` سالم؛ پیام «برای ثبت نظر ابتدا وارد شوید» برای مهمان؛ بدون خطای کنسول/صفحه و بدون سرریز افقی.
  - rollback تولید: `digibit-switch-api.sh blue` ← `cf9d22d-20261222` و worker `ln -sfn /srv/digibit/api/releases/cf9d22d-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ ستون `Title` additive است و کد قبلی با آن مشکلی ندارد؛ در صورت نیاز بازیابی از بکاپ‌های بالا.

- **۲۲ دسامبر ۲۰۲۶: اصلاح بازه قیمت فهرست محصولات — بدون پرش صفحه، اسلایدر دوطرفه و جداکننده هزارگان (`T02-1` / `cf9d22d-20261222`).**
  - بازخورد مالک: «وسط تایپ قیمت صفحه پرش می‌کند؛ اگر اسلایدر باشد بهتر است؛ جداکننده قیمت هم ندارد.»
  - کد بک‌اند (`main`): کامیت `cf9d22d` (`fix(listing): apply price range without reload and add dual slider with formatted values`) روی `6405960` و `f07a010` (تست گالری).
    - اعمال قیمت دیگر فرم را submit و صفحه را reload نمی‌کند: بعد از ۳۵۰ms توقف تایپ، همان Partial گرید با `handler=Grid` و `fetch` گرفته و جایگزین می‌شود (`AbortController` برای اینکه آخرین ورودی برنده باشد، `history.replaceState` برای URL تمیز بدون پارامترهای خالی، بدون اسکرول و بدون بستن پنل موبایل؛ فوکوس در همین ورودی می‌ماند). هدر `X-Result-Count` تعداد «کالا» را هم به‌روز می‌کند. صفحه‌بندی مثل قبل با `pushState` و اسکرول نرم کار می‌کند.
    - اسلایدر دوطرفهٔ RTL با دو `input[type=range]` (ارزان‌تر سمت راست، گران‌تر سمت چپ) همگام با ورودی‌های `minPrice`/`maxPrice`؛ کشیدن لمسی و کلیدهای جهت‌دار کار می‌کنند. ورودی‌های عددی حالا `step="1"` هستند تا قیمت دقیق قابل تایپ باشد.
    - مقدارهای بازه با جداکنندهٔ هزارگان فارسی (`٬`) زیر اسلایدر نمایش داده می‌شوند: «از ۱۴٬۰۰۰ تومان» و «تا ۵٬۱۵۶٬۰۰۰ تومان» (سمت سرور `Fa.Number` با تبدیل ویرگول به `٬` و سمت کلاینت `Intl.NumberFormat('fa-IR')`).
    - `/api/v1/products/facets` حالا بازهٔ قیمت را بر اساس قیمت نهایی (با تخفیف) و **قبل از** اعمال فیلتر `minPrice`/`maxPrice` برمی‌گرداند تا با فعال‌بودن فیلتر قیمت، محدودهٔ اسلایدر کوچک نشود (`data-price-bounds` شامل `data-min/max` گرد و `data-floor/ceiling` واقعی).
  - تست‌ها: `Listing_filters_collapse_on_mobile_and_price_uses_debounce`، `Brand_filter_is_or_and_price_filter_uses_min_variant_price`، `Listing_paging_keeps_working_after_swap_and_shows_loading_and_retry` و `Filtered_listing_is_noindex_with_clean_canonical` **۴/۴** سبز؛ `node --check storefront.js`؛ build/publish Release سبز.
  - آرتیفکت: `digibit-api-cf9d22d-20261222.tar.gz` ۳۸٬۰۱۲٬۳۹۵ بایت، sha256 `672544b6…`؛ `Digibit.Api.dll` `290b30c1…`، `storefront.js` `2c4e8213…`، `storefront.css` `90ce372e…`؛ بدون `jwt-keys.json` و بدون مایگریشن.
  - بکاپ: `prod-20261222-pre-5a8470b-20261222.sql.gz` (۲۴۵٬۶۷۸ بایت، ۴۹ جدول، ۶ کاربر) پیش از استقرار این اصلاح (کد اپلیکیشن `cf9d22d` با `5a8470b` یکسان است و فقط یک کامیت تست `f07a010` اضافه شده).
  - استقرار: staging و production با `cf9d22d-20261222`؛ خروجی production: `traffic -> blue (8080)`، `healthy: cf9d22d-20261222`؛ اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `cf9d22d-20261222` و `current-green` = `6405960-20261222` (rollback)؛ `/health/ready` هر دو محیط ۲۰۰ و `journalctl -p err` سرویس‌ها خالی.
  - تأیید زنده Playwright روی staging و production: تایپ «50» با مکث و ادامهٔ «00000» صفر navigation سند داشت و فقط گرید با fetch عوض شد؛ فوکوس روی `maxPrice`، پنل باز و `scrollY=0` ماند؛ URL تمیز `/products?maxPrice=5000000` و تعداد ۶۷ کالا؛ کشیدن لمسی و کلید جهت‌دار اسلایدر ورودی‌ها و برچسب‌های `۲۰٬۰۰۰` تا `۲٬۳۱۰٬۰۰۰` را به‌روز کرد و URL `minPrice`/`maxPrice` را بدون reload تغییر داد؛ URL فیلترشده پس از reload همان `data-floor/ceiling` کامل (۱۴٬۰۰۰ تا ۵٬۱۵۶٬۰۰۰) را نگه داشت؛ عرض ۳۲۰px سرریز افقی ندارد؛ دسکتاپ سالم؛ صفر خطای صفحه.
  - rollback تولید: `digibit-switch-api.sh green` ← `6405960-20261222` و worker `ln -sfn /srv/digibit/api/releases/6405960-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون مایگریشن.

- **۲۲ دسامبر ۲۰۲۶: تکمیل مرتب‌سازی و فیلترهای فهرست محصولات (`T02-1` / `6405960-20261222`).**
  - کد بک‌اند (`main`): کامیت `6405960` (`feat(listing): collapsible mobile filters, debounced price and unified brand filter`).
    - فیلترهای موبایل: پنل فیلترها در عرض کمتر از ۱۰۲۴px به‌صورت پیش‌فرض جمع‌وجور است و با دکمهٔ «فیلترها» (`data-filter-toggle`، `aria-expanded`/`aria-controls`) باز و بسته می‌شود؛ Escape هم آن را می‌بندد و فوکوس را به دکمه برمی‌گرداند. با JS خاموش پنل از طریق `<noscript>` باز می‌ماند و فرم همچنان با دکمهٔ «اعمال فیلترها» کار می‌کند. تعداد فیلترهای فعال روی دکمه به‌صورت نشان نمایش داده می‌شود.
    - نوار مرتب‌سازی از داخل فرم فیلتر به بالای ستون محصولات (`plp-toolbar`) منتقل شد و select با `form="listing-filter-form"` به همان فرم متصل است تا روی موبایل حتی وقتی پنل فیلتر بسته است، «مرتب‌سازی» همیشه در دسترس باشد؛ تغییر آن فیلترهای فعلی را حفظ می‌کند. در دسکتاپ سایدبار فیلتر در ستون اول و نوار مرتب‌سازی/نتایج در ستون محصولات قرار گرفتند.
    - فیلتر قیمت: ورودی‌های `minPrice`/`maxPrice` با `data-price-filter` و تایمر ۳۵۰ms بعد از توقف تایپ به‌صورت خودکار فرم را submit می‌کنند؛ هنگام تایپ سریع درخواست اضافه ارسال نمی‌شود.
    - فیلتر برند: نام پارامتر در فرم، لینک‌های خانه/برند/محصول و صفحه‌بندی به `brand` (تکرارشونده یا با کاما) یکدست شد؛ `brands` قدیمی هم به‌عنوان alias پذیرفته می‌شود. انتخاب چند برند با منطق OR کار می‌کند، شناسه‌های نامعتبر نادیده گرفته می‌شوند و عنوان بخش «برند» شد.
    - مرتب‌سازی «پرفروش‌ترین»: گزینه از قبل بود؛ محاسبهٔ فروش اصلاح شد تا فقط سفارش‌های با وضعیت `Paid`/`Processing`/`Shipped`/`Delivered` شمرده شوند و سفارش‌های پرداخت‌نشده/لغوشده/مرجوعی در فروش اثری نداشته باشند.
  - تست‌ها: `StorefrontTests.Brand_filter_is_or_and_price_filter_uses_min_variant_price`، `Listing_filters_collapse_on_mobile_and_price_uses_debounce`، `Bestselling_sort_uses_only_paid_order_quantities`، `Listing_supports_popular_sort_and_collection_filter_in_collection_order`، `Home_section_links_match_their_source_and_lower_sections_defer_until_nearby`، `Home_custom_carousel_resolves_all_four_sources`، `Filtered_listing_is_noindex_with_clean_canonical` و `Listing_paging_keeps_working_after_swap_and_shows_loading_and_retry` در مجموع **۹/۹** سبز؛ `node --check storefront.js` و build/publish Release سبز.
  - آرتیفکت: `digibit-api-6405960-20261222.tar.gz` ۳۸٬۰۰۵٬۷۶۴ بایت، sha256 `57d9d282…`، `Digibit.Api.dll` `afede0fe…`، `storefront.js` `e5206147…`، `storefront.css` `e668592b…`؛ بدون `jwt-keys.json` و بدون مایگریشن.
  - بکاپ: `prod-20261222-pre-6405960-20261222.sql.gz` (۲۴۵٬۶۸۴ بایت، ۴۹ جدول، ۶ کاربر) با `backup-db-verify.sh`.
  - استقرار: ابتدا staging با `digibit-deploy-staging.sh 6405960-20261222` ← `staging healthy`؛ سپس production با `digibit-deploy-api.sh 6405960-20261222` ← `traffic -> green (8082)` و `healthy: 6405960-20261222`. اکنون `current-green`/`current-worker`/`staging/current`/`last-known-good` = `6405960-20261222` و `current-blue` = `2ff8b32-20261222` (rollback)؛ `/health/ready` دامنه ۲۰۰ و `journalctl -p err` سرویس‌ها خالی.
  - تأیید زنده Playwright روی staging و production (موبایل ۳۹۰px، ۳۲۰px و دسکتاپ ۱۲۸۰px): در موبایل پنل اولیه بسته و دکمهٔ فیلتر و مرتب‌سازی هر دو در یک ردیف دیده می‌شوند و محصولات از y≈۳۳۸ شروع می‌شوند؛ باز/بستن با کلیک و بستن با Escape؛ تغییر مرتب‌سازی به «پرفروش‌ترین» با پنل بسته URL را `sort=bestselling` کرد؛ تایپ سریع قیمت ۰ درخواست تا قبل از ۳۵۰ms و دقیقاً ۱ درخواست بعد از مکث ساخت؛ انتخاب دو برند URL با دو `brand=` تکرارشونده، هر دو تیک، نشان «۲»، حفظ فیلترها هنگام تغییر sort و «حذف همه فیلترها» → `/products` را تأیید کرد؛ ۳۲۰px سرریز افقی ندارد و دسکتاپ چیدمان سایدبار/گرید را حفظ کرده؛ صفر خطای صفحه (سرریز ۱۲px دسکتاپ از `#mega-menu-fire-target` از قبل موجود است).
  - rollback تولید: `digibit-switch-api.sh blue` ← `2ff8b32-20261222` و worker `ln -sfn /srv/digibit/api/releases/2ff8b32-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ بدون مایگریشن (staging در صورت نیاز با آرتیفکت قبلی دوباره deploy شود).

- **۲۲ دسامبر ۲۰۲۶: تکمیل گالری تصاویر، انتخاب رنگ و مدل و لایت‌باکس Fancybox (`T03-1` / `2ff8b32-20261222`).**
  - کد بک‌اند (`main`، روی `d382e7f`): کامیت‌های `3a785b9`، `f7f90a8`، `52ff614` و `2ff8b32`.
    - گالری صفحهٔ محصول: کشیدن با انگشت روی تصویر اصلی، شمارندهٔ «تصویر N از M»، همگام‌شدن بندانگشتی فعال و انیمیشن تعویض تصویر؛ حذف `srcset`/`sizes` پیش از تعویض `src`.
    - انتخاب پیش‌فرض: اولین واریانت موجود به ترتیب گزینه‌ها (نه ارزان‌ترین)؛ نشان «از» فقط وقتی نمایش داده می‌شود که واریانت انتخاب‌شده کمترین قیمت باشد (هم در رندر سرور و هم در JS با `minPrice`).
    - انتخاب‌گر رنگ/مدل: هر گزینه فقط وقتی فعال است که با سایر ویژگی‌های انتخاب‌شده حداقل یک واریانت موجود داشته باشد (هم در رندر اولیهٔ سرور و هم در `paint()` کلاینت)؛ گزینه‌های ناموجود `disabled` و خط‌خورده می‌شوند.
    - لایت‌باکس: `#lightbox` دست‌ساز و CSS/JS زوم آن حذف و با Fancybox 6.1.15 (فایل‌های self-host در `wwwroot/js/vendor/fancybox.umd.js` و `wwwroot/css/vendor/fancybox.css`، RTL، تولبار فارسی، زوم/سوایپ/کیبورد) جایگزین شد. Fancybox فقط در اولین کلیک روی تصویر اصلی به‌صورت داینامیک تزریق می‌شود تا در بارگذاری اولیه صفحه (و Lighthouse) هیچ درخواست یا حجمی اضافه نکند. مجوز Fancybox تجاری است (در `fancybox.NOTICE.txt` ثبت شد).
  - محصول تست staging: `t03-1-test-color-model` («محصول تست رنگ و مدل (T03-1)») از طریق API ادمین staging ساخته شد؛ ویژگی‌های رنگ (قرمز/آبی) × مدل (A/B) با ماتریس موجودی قرمز+A=۵، قرمز+B=۰، آبی+A=۴، آبی+B=۳. رفتار اصلاح‌شده روی همین صفحه تأیید شد: زیر آبی+B گزینهٔ قرمز غیرفعال است؛ با انتخاب A و سپس قرمز، مدل B غیرفعال و غیرقابل‌کلیک است.
  - تست‌ها: `StorefrontTests.Product_default_variant_is_first_available_option_not_cheapest`، `Product_gallery_exposes_counter_swipe_and_zoom_hooks`، `Product_variant_buttons_disable_combinations_missing_for_the_selected_option`، `Product_page_renders_variants_and_lcp_image` و `ProductImageRenderTests.Product_gallery_script_clears_srcset_before_swapping_the_main_image` و `Product_page_uses_arino_reference_layout_without_other_sellers` (۶/۶) سبز؛ `node --check storefront.js` و build/publish Release سبز.
  - آرتیفکت: `digibit-api-2ff8b32-20261222.tar.gz` ۳۷٬۹۹۷٬۹۰۶ بایت، sha256 `b1ff9196…`، `Digibit.Api.dll` `60c66a62…`، `storefront.js` `55dfa07c…`، `fancybox.umd.js` `4d3c4b9d…`، `fancybox.css` `1f1cd418…`؛ بدون `jwt-keys.json` و بدون مایگریشن.
  - بکاپ: `prod-20261222-pre-da5efbb-20261222.sql.gz` (۲۴۴٬۰۵۷ بایت، ۴۹ جدول، ۶ کاربر) پیش از شروع استقرار production این تسک گرفته شد؛ تغییر دیتابیس production در این تسک نداشتیم (محصول تست فقط روی staging ساخته شد).
  - استقرار: ابتدا staging با `digibit-deploy-staging.sh 2ff8b32-20261222` ← `staging healthy`؛ سپس production با `digibit-deploy-api.sh 2ff8b32-20261222` ← `traffic -> blue (8080)` و `healthy: 2ff8b32-20261222` (شامل `d382e7f` نیز هست). اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `2ff8b32-20261222` و `current-green` = `80bffa8-20261222` (rollback)؛ `/health/ready` اسلات‌ها و دامنه‌ها ۲۰۰ و `journalctl -p err` سرویس‌ها خالی.
  - تأیید زنده Playwright: production `/product/charger-dyvary-fst-tk-pvrt-w-samsung-mdl-ep-ta-sfyd` (۳ تصویر): قبل از کلیک `window.Fancybox` تعریف نشده و هیچ درخواست `fancybox` در resources نیست؛ سوایپ اصلی شمارنده را ۱→۲ می‌برد؛ کلیک روی تصویر Fancybox را با `dir=rtl`، شمارنده ۲/۳، تولبار فارسی و زوم/سوایپ/کلیدهای جهت‌دار باز می‌کند و Escape فوکوس را به دکمه برمی‌گرداند؛ `/product/panatech-p402-16gb-usb2-flash` الان 32GB را انتخاب می‌کند و «از» را مخفی نشان می‌دهد و با انتخاب 16GB (کمترین قیمت) «از» ظاهر می‌شود؛ صفحهٔ staging محصول تست بخش ۳ درست رفتار می‌کند؛ صفر خطای صفحه.
  - Lighthouse موبایل (تک‌اجرایی) روی همان صفحهٔ production، قبل/بعد: Performance 77→80، LCP 2.4s→2.2s، TBT 850ms→430ms، CLS 0، درخواست‌ها 34→34 و صفر درخواست Fancybox در بارگذاری اولیه (گزارش‌ها: `lighthouse reports/digibitshop.ir-t03-1-prod-before-20261222.json` و `...-after-20261222.json`).
  - rollback تولید: `digibit-switch-api.sh green` ← `80bffa8-20261222` و worker `ln -sfn /srv/digibit/api/releases/80bffa8-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (توجه: `80bffa8` بخش‌های T03-1 را دارد ولی `d382e7f` را ندارد؛ برای بازگشت کامل به پیش از T03-1 باید `d382e7f-20261222` مجدداً build/deploy شود)؛ staging: `ln -sfn /srv/digibit/staging/releases/80bffa8-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging` (محصول تست staging در صورت نیاز از API ادمین حذف شود).

- **۲۲ دسامبر ۲۰۲۶: اصلاح عنوان و توضیح متای سئوی سه محصول اصلاح‌شده.**
  - `seoTitle` و `seoDescription` سه محصول `samsung-ep-ta200-15w-charger-white`، `verity-cb3119-aux-cable-1m` و `verity-cb3145-aux-cable-1m` (که قبلاً برابر نام محصول یا توضیح ناقص بودند) با مقادیر یکتا و مبتنی بر مشخصات موجود در توضیح محصول به‌روزرسانی شد؛ طول عنوان‌ها ۴۴ تا ۴۷ و طول توضیح متاها ۱۳۶ تا ۱۵۵ کاراکتر است.
  - اسکریپت idempotent `scripts/fix-product-meta-2026-12-22.mjs` (dry-run پیش‌فرض)؛ ابتدا روی staging با سه محصول موقت آزمایش و سپس حذف شدند. بکاپ پیش از تغییر production: `prod-20261222-pre-product-meta-20261222.sql.gz` (۲۴۵٬۳۵۵ بایت، `gzip -t` سالم؛ کپی محلی در `DevOps/backups/db/`).
  - اجرا روی production: `planned=3 applied=3`؛ عنوان و توضیح متا در API و HTML صفحهٔ هر سه محصول تأیید شد و اجرای دوباره `unchanged=3` داد. ریدایرکت‌های ۳۰۱ آدرس‌های قدیمی و صفحهٔ ۲۰۰ آدرس‌های جدید همچنان سالم‌اند. گزارش: `SEO/product-slugs-fix-2026-12-22.md`.
  - rollback: بازیابی از بکاپ بالا یا `PUT /api/v1/products/{id}` با مقادیر قبلی؛ بدون تغییر کد یا مایگریشن.

- **۲۲ دسامبر ۲۰۲۶: الزام تصویر برای انتشار محصول و صفحه‌بندی cursor در Product API v3 (`d382e7f-20261222` API در staging و production).**
  - کد `main` (`d382e7f`): گارد انتشار محصول حالا علاوه بر برند و ۸۰ کاراکتر توضیح، **حداقل یک تصویر** هم می‌خواهد (`fields.images` با پیام «محصول برای انتشار حداقل به یک تصویر نیاز دارد.»)؛ روی هر سه مسیر انتشار (ساخت محصول، PUT که وضعیت را published می‌کند و PATCH وضعیت) اعمال می‌شود و ویرایش/بازانتشار محصولِ از قبل منتشرشده مثل قبل بدون گیت است. در endpoint ترب، حالت cursor پیاده شد: `{"sort":"product_id_desc"}` (اولین درخواست بدون cursor) و درخواست‌های بعدی با `cursor` = `next_cursor` قبلی؛ هر صفحه ۱۰۰ محصول به ترتیب نزولی `product_id` (uuid)، `next_cursor` تا آخرین صفحه و `null` در پایان؛ `page` با این حالت ترکیب نمی‌شود. مستند OpenAPI endpoint به‌روز شد و بدهی `BE-036` بسته شد. فیکسچرهای تست که محصول منتشرشده می‌ساختند تصویر گرفتند.
  - تست‌ها: `TorobProductApiTests` **۸/۸** (شامل صفحه‌بندی cursor با ۱۰۱ محصول و ترتیب نزولی)؛ کلاس‌های متأثر از گارد تصویر (`ProductPublishGuardTests`، `CatalogTests`، `ProductSeoHealthTests`، `SeoSmokeTests`، `SeoUniqueMetaTests`، `StructuredDataTests`، `ProductCategorySeoTests`، `ProductImageRenderTests`) **۷۴/۷۴** سبز؛ اجرای کامل مجموعه پس از دیپلوی در پس‌زمینه آغاز شد.
  - آرتیفکت: `digibit-api-d382e7f-20261222.tar.gz` ۳۷٬۸۶۲٬۱۹۱ بایت، sha256 `d9c15dbdf67e7c3e27476449b2a779e984ae4481c881f3677fc7367e50efe79e`، `Digibit.Api.dll` sha256 `540568da01d5d527bb9fc6fb19eee0c2e5d614ad74a405fcca012cd748e5989f` (۵٬۲۷۲٬۰۶۴ بایت)، بدون `jwt-keys.json`؛ دیپلوی دستی طبق fallback به‌خاطر خطای صورتحساب GitHub Actions.
  - بکاپ و بازیابی: `staging-20261222-pre-d382e7f-20261222.sql.gz` (۲۲۷٬۸۱۲ بایت) و `prod-20261222-pre-d382e7f-20261222.sql.gz` (۲۴۵٬۰۹۳ بایت)؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 3s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`. بدون مایگریشن جدید.
  - استقرار staging: `digibit-deploy-staging.sh d382e7f-20261222` ← `staging healthy: d382e7f-20261222`؛ اکنون `/srv/digibit/staging/current` = `d382e7f-20261222`؛ `POST` بدون توکن روی `https://staging.digibitshop.ir/torob_api/v3/products` پاسخ `401 {"error":"unauthorized"}`، `/health/ready` و صفحهٔ اصلی ۲۰۰، هش DLL برابر آرتیفکت و لاگ خطای سه دقیقه اخیر خالی.
  - استقرار production: `digibit-deploy-api.sh d382e7f-20261222` ← `traffic -> blue (8080)` و `healthy: d382e7f-20261222`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `d382e7f-20261222` و `current-green` = `801f181-20261222` (rollback). تأیید تولید: `/health/ready` روی 8080، 8082 و `https://digibitshop.ir/health/ready` کد ۲۰۰؛ صفحهٔ اصلی ۲۰۰؛ `POST https://digibitshop.ir/torob_api/v3/products` با بدنه‌های `{"page":1,"sort":"date_added_desc"}` و `{"sort":"product_id_desc"}` بدون توکن پاسخ `401 {"error":"unauthorized"}`؛ هش `Digibit.Api.dll` در blue و worker برابر آرتیفکت (`540568da...`)؛ `journalctl -u digibit-web@blue -u digibit-worker -p err` سه دقیقهٔ اخیر خالی.
  - rollback production: API `digibit-switch-api.sh green` ← `801f181-20261222` و `ln -sfn /srv/digibit/api/releases/801f181-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging: `ln -sfn /srv/digibit/staging/releases/2b91d1f-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging` (بدون مایگریشن).

- **۲۲ دسامبر ۲۰۲۶: اصلاح اسلاگ‌های خراب سه محصول فعال production.**
  - سه محصول تازه‌اضافه‌شده اسلاگ ترنسلیتریت فارسی داشتند: `charger-dyvary-fst-tk-pvrt-w-samsung-mdl-ep-ta-sfyd` ← `samsung-ep-ta200-15w-charger-white`، `cable-aux-sda-verity-vryty-mdl-cb-3119-mtrazh-1-mtr` ← `verity-cb3119-aux-cable-1m` و `cable-aux-sda-verity-vryty-mdl-cb-3145-mtrazh-1-mtr` ← `verity-cb3145-aux-cable-1m`. فقط فیلد `slug` تغییر کرد؛ نام، توضیح، قیمت، موجودی و تصاویر دست‌نخورده ماندند.
  - اسکریپت idempotent `scripts/fix-broken-product-slugs-2026-12-22.mjs` (dry-run پیش‌فرض) از API ادمین استفاده می‌کند تا `SlugRedirect` ثبت شود. ابتدا روی staging با سه محصول موقت آزمایش شد (هر سه ۳۰۱ به آدرس جدید و ۲۰۰ روی آدرس جدید، sitemap بدون اسلاگ قدیمی) و محصولات موقت حذف شدند.
  - بکاپ پیش از تغییر production: `prod-20261222-pre-product-slugs-20261222.sql.gz` (۲۴۴٬۶۰۰ بایت، `gzip -t` سالم؛ کپی محلی در `DevOps/backups/db/`). اجرا: `planned=3 applied=3`؛ هر سه آدرس قدیمی ۳۰۱ یک‌مرحله‌ای با حفظ QueryString (نمونه `/product/charger-dyvary-fst-tk-pvrt-w-samsung-mdl-ep-ta-sfyd?utm_source=test` ← `/product/samsung-ep-ta200-15w-charger-white?utm_source=test`) و آدرس‌های جدید ۲۰۰ هستند؛ `sitemap.xml` سه اسلاگ جدید دارد و اسلاگ قدیمی ندارد. هر ۱۰۲ محصول production (۶۷ منتشرشده) بازبینی شد و اسلاگ خراب دیگری پیدا نشد.
  - rollback: بازیابی از بکاپ بالا یا تغییر اسلاگ به مقدار قبلی با `PUT /api/v1/products/{id}` (ردیف‌های `SlugRedirect` قدیمی حذف نشوند)؛ بدون تغییر کد یا مایگریشن.

- **۲۲ دسامبر ۲۰۲۶: همگام‌سازی محصولات با ترب از طریق Product API v3 (`2b91d1f-20261222` API در staging و production).**
  - علت/ویژگی: برای اتصال API فروشگاه به ترب طبق مستند رسمی `github.com/torob/Torob-Sync`، endpoint `POST /torob_api/v3/products` اضافه شد تا ترب فهرست محصولات را با قیمت (تومان)، موجودی، تصاویر مطلق و مشخصات از خودمان بخواند. درخواست‌های ترب با JWT امضاشدهٔ EdDSA ترب در هدر `X-Torob-Token` (کلید عمومی رسمی ترب، اعتبارسنجی امضا و `exp`/`nbf`/`aud`) احراز هویت می‌شوند. سه شکل درخواست `page_urls`، `page_uniques` و `page + sort` (`date_added_desc`، `date_updated_desc`) پاسخ داده می‌شوند؛ صفحه‌بندی ۱۰۰تایی است؛ فقط محصولات published/فعال/غیرحذف‌شدهٔ دارای تصویر با `current_price` ۰ برای ناموجود ارسال می‌شوند. صفحه‌بندی cursor و `product_id_desc` پیاده نشد (بدهی BE-036). کد کامیت‌های `432d4f9` و اصلاح `2b91d1f` (رفع سرریز int برای `page` بزرگ‌تر از ۲۱٬۴۷۴٬۸۳۷) روی main.
  - تست‌ها: `TorobProductApiTests` **۷/۷** سبز (امضا/انقضای توکن، نگاشت محصول، صفحه‌بندی، جستجو با URL/unique، بدنه‌های نامعتبر، فیلتر پیش‌نویس/بدون‌تصویر، صفحهٔ بسیار بزرگ)؛ اجرای کامل مجموعه پیش از این روی `432d4f9` **۸۹۹/۸۹۹** سبز بود؛ `dotnet publish -c Release -r linux-x64 --self-contained false` سبز.
  - آرتیفکت: `digibit-api-2b91d1f-20261222.tar.gz` ۳۷٬۸۶۱٬۵۹۸ بایت، sha256 `0eea97739ac3b69b2cf486504a229c460dbec73db9d8cc89d9d2e2d666cfeea1`، `Digibit.Api.dll` sha256 `6d0c6bcfaffe3215fd355aaa144b2bc045c81b3954a3773f1c31cb5ac5d16437` (۵٬۲۶۷٬۴۵۶ بایت)، بدون `jwt-keys.json`.
  - علت دیپلوی دستی: GitHub Actions به علت خطای صورتحساب («recent account payments have failed or your spending limit needs to be increased») از چند اجرای قبل هیچ jobی را شروع نمی‌کند و pipelineها در چند ثانیه شکست می‌خورند؛ بنابراین طبق مسیر fallback در `DEPLOYMENT-MAP.md` با `upload.py`/`remote.py` و اسکریپت‌های سرور منتشر شد.
  - بکاپ و بازیابی: `staging-20261222-pre-2b91d1f-20261222.sql.gz` (۲۲۵٬۴۹۲ بایت) و `prod-20261222-pre-2b91d1f-20261222.sql.gz` (۲۴۳٬۵۳۴ بایت)؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 3s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`. بدون مایگریشن جدید (مایگریشن `AddBlogContentBlocks` قبلاً در `e4590ef-20261222` اعمال شده بود).
  - استقرار staging: `digibit-deploy-staging.sh 2b91d1f-20261222` ← `staging healthy: 2b91d1f-20261222`؛ اکنون `/srv/digibit/staging/current` = `2b91d1f-20261222`؛ `POST` بدون توکن روی ۸۰۸۱ و `https://staging.digibitshop.ir/torob_api/v3/products` پاسخ `401 {"error":"unauthorized"}`، `/health/ready` ۲۰۰، هش DLL برابر آرتیفکت و لاگ خطای سه دقیقه اخیر خالی.
  - استقرار production: `digibit-deploy-api.sh 2b91d1f-20261222` ← `traffic -> green (8082)` و `healthy: 2b91d1f-20261222`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `2b91d1f-20261222` و `current-blue` = `e4590ef-20261222` (rollback). تأیید تولید: `/health/ready` روی ۸۰۸۰، ۸۰۸۲ و `https://digibitshop.ir/health/ready` کد ۲۰۰؛ صفحهٔ اصلی ۲۰۰؛ `POST https://digibitshop.ir/torob_api/v3/products` بدون توکن و با توکن نامعتبر پاسخ `401 {"error":"unauthorized"}` (یعنی مسیر روی دامنه فعال است)؛ هش `Digibit.Api.dll` در green و worker برابر آرتیفکت (`6d0c6bcf...`)؛ `journalctl -u digibit-web@green -u digibit-worker -p err` سه دقیقهٔ اخیر خالی.
  - rollback production: API `digibit-switch-api.sh blue` ← `e4590ef-20261222` و `ln -sfn /srv/digibit/api/releases/e4590ef-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging: `ln -sfn /srv/digibit/staging/releases/e4590ef-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging` (بدون مایگریشن).

- **۲۲ دسامبر ۲۰۲۶: بلوک‌های ساختاریافتهٔ مقاله و ابزارهای نویسندگی بلاگ (`e4590ef-20261222` API و `85f57f4-20261222` پنل؛ مایگریشن `AddBlogContentBlocks`).**
  - کد بک‌اند: کامیت‌های `9a15d32` و `3705a2a` روی main (ادغام‌شده با اصلاح فهرست در `e4590ef`): فهرست مطالب خودکار از H2ها، FAQ ساختاریافته (حداکثر ۸ ردیف) همراه با `FAQPage`، نکات کلیدی، کارت محصول زنده با `[product:slug]`، بلوک‌های `[note]`/`[cta]`، زیرنویس `[caption]`، سرستون `<th scope="col">`، نام و بایوی نویسنده، بردکرامب مرئی و تاریخ آخرین به‌روزرسانی؛ مایگریشن افزودنی `20261222174433_AddBlogContentBlocks` سه ستون `AuthorBio`، `FaqJson` و `TakeawaysJson` با مقدار پیش‌فرض خالی به `BlogPosts` اضافه می‌کند. مستندات OpenAPI در `EndpointDocumentation.cs` به‌روز شد.
  - کد پنل: کامیت `85f57f4` روی main شامل بخش FAQ، نکات کلیدی، نام و بایوی نویسنده، انتخابگر کارت محصول، دکمه‌های نکته و دعوت به اقدام، زیرنویس تصویر، ویرایش alt تصاویر موجود، پیشنهاد خودکار لینک داخلی و پیش‌نمایش بلوک‌ها؛ مستندات `Blog.mdx` و استوری `FormProductDialog` به‌روز شد.
  - آزمون‌ها: بک‌اند تست‌های بلاگ **۵۱/۵۱** و build/publish سبز؛ پنل تست‌های بلاگ **۸۳/۸۳**، `npm run build`، `npm run lint` و `npm run build-storybook` سبز.
  - آرتیفکت‌ها: API `digibit-api-e4590ef-20261222.tar.gz` ۳۷٬۸۶۱٬۷۶۸ بایت sha256 `fcb06923…`، `Digibit.Api.dll` `05e63887…`؛ پنل `digibit-admin-85f57f4-20261222.tar.gz` ۱٬۵۵۳٬۶۷۲ بایت sha256 `ff44f957…`، `main-ZZ6MTURO.js` `d7351c30…`.
  - استقرار: بکاپ‌های بازیابی‌شده `staging-20261222-pre-e4590ef-20261222.sql.gz` (۲۲۶٬۴۵۶ بایت) و `prod-20261222-pre-e4590ef-20261222.sql.gz` (۲۴۲٬۴۱۹ بایت؛ کپی محلی در `DevOps/backups/db/`). ابتدا staging سپس production با `deploy-staging.sh`/`deploy-api.sh` و `deploy-admin-staging.sh`/`deploy-admin.sh` منتشر شد؛ اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `e4590ef-20261222`، `current-green` = `14bc97c-20261222` (rollback) و پنل هر دو محیط `85f57f4-20261222` است. مایگریشن `20261222174433_AddBlogContentBlocks` روی هر دو دیتابیس اعمال شد؛ هش `Digibit.Api.dll` و `main-ZZ6MTURO.js` روی سرور با بیلد محلی یکسان است؛ `/health/ready` اسلات‌ها و دامنه‌ها ۲۰۰ و `journalctl -p err` سرویس‌ها خالی است.
  - مقالهٔ CR2016: اسکریپت `publish-cr2016-cr2025-article.mjs` و `cr2016-vs-cr2025-article.html` به‌روزرسانی و روی staging و production اجرا شد: فهرست دستی و FAQهای H3 از متن حذف، FAQها به فیلد ساختاریافته منتقل، نکات کلیدی و بایوی نویسنده اضافه، تصویر ثابت محصول با دو کارت محصول زنده جایگزین و `[note]`/`[cta]`/`[caption]` درج شد. صفحهٔ زندهٔ هر دو محیط اکنون فهرست خودکار ۱۰ لینکی، ۷ آکاردئون FAQ با `FAQPage`، ۲ کارت محصول با قیمت روز، نکته، دعوت به اقدام، زیرنویس تصویر و بردکرامب دارد.
  - rollback: API تولید `digibit-switch-api.sh green` ← `14bc97c-20261222` و worker `ln -sfn /srv/digibit/api/releases/14bc97c-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/14bc97c-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل هر دو محیط `ln -sfn .../releases/backoffice/8189779-20261222 ... && systemctl reload nginx`؛ ستون‌های جدید additive هستند و rollback دیتابیس لازم نیست، در صورت نیاز بازیابی از بکاپ‌های بالا.

- **۲۲ دسامبر ۲۰۲۶: رفع ورق‌زدن صفحه‌های فهرست محصولات و جمع‌وجورشدن کارت محصول در موبایل (`T02-2` / `14bc97c-20261222`).**
  - کد بک‌اند: کامیت `14bc97c` (`fix(listing): keep paging alive after swaps and compact mobile cards`) روی main (بر پایهٔ `432d4f9`؛ پس از rebase روی main با هش `e4590ef` ثبت شد). در `wwwroot/js/storefront.js` شنوندهٔ کلیک صفحه‌بندی از خود `[data-product-grid]` (که با هر جابه‌جایی جایگزین می‌شد) به میزبان ثابت `grid.parentElement` منتقل شد تا بعد از چند بار ورق‌زدن هم لینک‌های صفحه‌بندی با AJAX کار کنند؛ آدرس درخواست با `URLSearchParams` (`handler=Grid` و `page`) تمیز ساخته می‌شود و فیلترها/مرتب‌سازی حفظ می‌شوند. هنگام دریافت، نوار شناور «در حال بارگذاری صفحه…» با اسپینر نمایش داده می‌شود (`aria-busy="true"` روی گرید) و در صورت خطا همان نوار قرمز با دکمهٔ «تلاش دوباره» ظاهر می‌شود و صفحهٔ فعلی حفظ می‌شود.
  - قالب و CSS: در `_Listing.cshtml` نشانگر `data-grid-feedback`/`data-grid-feedback-text`/`data-grid-retry` اضافه شد؛ دکمه‌های `_Pager.cshtml` از ۴۴ به ۴۸ پیکسل (`min-h-12 min-w-12`، تعریف‌شده در `storefront.css`) و فونت بولد رسیدند و `data-product-pager` گرفتند. در موبایل (`max-width: 767px`) کارت‌های `.arino-card-grid` فشرده‌تر شدند: پدینگ کمتر، تصویر ۱۱۶px با `object-fit: contain` (بدون کشیدگی)، عنوان دو خط با ارتفاع متعادل‌تر، امتیاز و قیمت کوچک‌تر و دکمهٔ خرید ۴۴px؛ ارتفاع کارت در عرض ۳۹۰ از ۳۷۸ به ۲۵۹ پیکسل رسید و در ۳۲۰ هم بدون سرریز افقی است.
  - آزمون‌ها: `dotnet build -c Release` و `dotnet publish -c Release -r linux-x64 --self-contained false` سبز؛ تست جدید `Listing_paging_keeps_working_after_swap_and_shows_loading_and_retry` و تست‌های `Grid_partial_returns_only_the_grid`، `Home_product_cards...`، `Home_out_of_stock...`، `Home_section_links...`، `Listing_only_shows...`، `Category_listing_includes...`، `Out_of_range_page...` و `Brand_filter...` در مجموع **۹/۹** سبز. بررسی زنده Playwright روی staging و production: کلیک روی ۱→۲→۳→۱ بدون ریلود کامل و با درخواست‌های `handler=Grid` پشت‌سرهم؛ نوار بارگذاری با تأخیر مصنوعی دیده شد؛ خطای ۵۰۳ نوار خطا و دکمهٔ تلاش دوباره را نشان داد و بعد از کلیک روی آن صفحهٔ ۳ آمد؛ `?sort=popular&page=2` هم درست کار کرد.
  - استقرار: بکاپ بازیابی‌شدهٔ `prod-20261222-pre-14bc97c-20261222.sql.gz` (۲۴۲٬۴۲۲ بایت، ۴۹ جدول، ۶ کاربر) پیش از استقرار؛ staging و production با `14bc97c-20261222` منتشر شدند؛ `current-green`/`current-worker`/`staging/current`/`last-known-good` = `14bc97c-20261222` و `current-blue` = `c5c2feb-20261222` (rollback)؛ پنل‌ها روی `8189779-20261222` ماندند. هش‌های فعال production: `storefront.css` `467884f5...`، `storefront.js` `21d7137b...` و `Digibit.Api.dll` `523b659a...`؛ `/health/ready` اسلات‌ها و دامنه‌ها ۲۰۰، HTTP/2 فعال و `journalctl -p err` سرویس‌ها خالی است. در production کارت‌ها در ۳۹۰ به ۱۷۹×۲۵۹ و در ۳۲۰ به ۱۴۴×۲۶۴ (بدون سرریز افقی) و دکمه‌های صفحه‌بندی ۴۸×۴۸ شدند.
  - rollback: API تولید `digibit-switch-api.sh blue` ← `c5c2feb-20261222` و worker `ln -sfn /srv/digibit/api/releases/c5c2feb-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/c5c2feb-20261222 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ بازگردانی دیتابیس در صورت نیاز از `prod-20261222-pre-14bc97c-20261222.sql.gz`؛ پنل‌ها بدون تغییر و بدون مایگریشن.

- **۲۲ دسامبر ۲۰۲۶: فعال‌شدن جدول مقایسه‌ای در ادیتور بلاگ پنل (`8189779-20261222` پنل در staging و production؛ بدون تغییر API).**
  - علت/ویژگی: Quill 2.0.3 ماژول جدول دارد ولی در فرم بلاگ غیرفعال بود (`EDITOR_FORMATS` بدون `table` و بدون `modules.table`). الان `table` به formats و `[modules]="{ table: true }"` اضافه شد؛ دکمهٔ «درج جدول» جدول ۳×۳ می‌سازد و وقتی مقاله جدول دارد ابزارهای + سطر، + ستون، حذف سطر، حذف ستون و حذف جدول ظاهر می‌شوند. استایل جدول در ادیتور و پیش‌نمایش پنل اضافه شد؛ سنیتایزر API از قبل تگ‌های جدول را مجاز می‌داند و استایل `.blog-content table` در فروشگاه هست.
  - کد `main` بک‌آفیس: کامیت‌های `bf39b73` و `8189779`؛ تست‌های بلاگ **۷۱/۷۱** سبز، `npm run build`، `npm run lint` و `npm run build-storybook` سبز.
  - آرتیفکت: `digibit-admin-8189779-20261222.tar.gz` ۱٬۵۴۹٬۴۰۵ بایت، sha256 `e14636dcd4b65e510632539b0866f91da728d98e1512bc84c05fa2f8a504c5b2`.
  - استقرار staging: `staging panel deployed: 8189779-20261222`؛ تست Playwright: درج جدول ۳×۳، افزودن سطر و ستون (۴×۴)، ذخیره، تأیید `<table>` در صفحهٔ staging (بدون `data-row` چون سنیتایزر حذف می‌کند)، حذف جدول و ذخیره؛ محتوای staging به حالت اولیه برگشت.
  - استقرار production: `admin deployed: 8189779-20261222`؛ `main-B2LWW6UH.js` در production و staging یکی است؛ فرم ویرایش مقاله در production دکمهٔ «درج جدول» و پیش‌نمایش سئو را نشان می‌دهد.
  - rollback: symlink پنل به `756db20-20261222` (نسخهٔ قبلی).

- **۲۲ دسامبر ۲۰۲۶: ابزارهای سئو و نویسندگی ادیتور بلاگ در پنل (`756db20-20261222` پنل در staging و production؛ بدون تغییر API).**
  - علت/ویژگی: ادیتور بلاگ برای نویسنده/سئوکار کامل شد: دکمه‌های واگرد و ازنو (Quill history)، دیالوگ متن جایگزین برای تصویر درون‌متن با ذخیرهٔ alt و ابعاد، شمارش زندهٔ کلمه و دقیقهٔ مطالعه، پیش‌نمایش نتیجهٔ گوگل، چک‌لیست سئو (طول عنوان و توضیح متا، اسلاگ، طول محتوا، تعداد H2، لینک‌های داخلی و خارجی، تصاویر بدون alt) و انتخابگر لینک داخلی برای محصول، دستهٔ فعال و مقالهٔ منتشرشده. جدول عمداً در این تغییر نبود (بحث جدا).
  - کد `main` بک‌آفیس: کامیت `756db20` (`feat(blog): add SEO tools and alt-text flow to editor`) در `blog-form.ts/html`، `blog-form.validators.ts`، `blog.model.ts`، `blog.service.ts`، تست‌ها، استوری‌ها و `src/docs/Blog.mdx`. تست‌های هدفمند بلاگ **۷۰/۷۰** سبز، `npm run build`، `npm run lint` و `npm run build-storybook` سبز.
  - آرتیفکت: `digibit-admin-756db20-20261222.tar.gz` ۱٬۵۴۸٬۲۶۴ بایت، sha256 `48ba14f5c84f9d1122ecf0b3dc777386ff4b12c235c459ae728ebfbe22dd0206` (`index.html` sha256 `f9541bfa162c5386a47a0a84cbc7cecf3eb541e1fcdb710a9317d7921cd04718`).
  - استقرار staging: `digibit-admin-staging-756db20-20261222.tar.gz` ← `staging panel deployed: 756db20-20261222`؛ بررسی Playwright روی staging: فرم ویرایش مقاله پیش‌نمایش گوگل، چک‌لیست (۱۵۳۶ کلمه، ۱۱ عنوان H2، ۱۶ لینک داخلی، ۲ لینک خارجی، همهٔ تصاویر alt دار)، دکمه‌های واگرد/ازنو/لینک داخلی و دیالوگ جستجوی لینک با دسته‌های فعال را نشان داد.
  - استقرار production: `digibit-admin-756db20-20261222.tar.gz` ← `admin deployed: 756db20-20261222`؛ بررسی زندهٔ پنل production: فرم ویرایش مقاله همان پیش‌نمایش، چک‌لیست و ابزارها را نشان می‌دهد و دو تصویر و ۱۱ عنوان H2 در ادیتور بارگذاری شده‌اند.
  - rollback: `ln -sfn /srv/digibit/www/releases/backoffice/50b295e-20261222 /srv/digibit/www/backoffice/current && systemctl reload nginx` (staging: مسیر `staging/www/backoffice/releases/50b295e-20261222`). بدون مایگریشن.

- **۲۲ دسامبر ۲۰۲۶: انتشار اولین مقالهٔ بلاگ «تفاوت باتری CR2016 و CR2025» با دستهٔ «راهنمای خرید» و دو تصویر (تغییر محتوا؛ بدون deploy).**
  - اقدام: از طریق API پنل ادمین، دستهٔ بلاگ `buying-guide` («راهنمای خرید»، ترتیب ۳، فعال) ساخته شد و مقالهٔ `cr2016-vs-cr2025-battery-difference` با وضعیت `published` منتشر شد. عنوان سئو، توضیح متا، خلاصه، alt کاور، لینک‌های داخلی به `/category/battery` و دو محصول وریتی و بخش پرسش‌های متداول تنظیم شد. نویسنده از حساب ادمین «مدیر دیجی‌بیت» ثبت شد.
  - تصاویر: کاور و تصویر میانی با Gemini (Nano Banana) از طریق browse ساخته شدند؛ فایل‌ها `scripts/cr2016-cr2025-cover.jpg` (برچسب‌های CR2016 / 1.6 mm و CR2025 / 2.5 mm با PIL اضافه شد) و `scripts/cr2016-cr2025-inline.jpg`؛ در متن مقاله منبع تصاویر هوش مصنوعی ذکر شد. تصویر میانی زیر عنوان «کدام مدل برای چه دستگاهی مناسب است؟» با alt و caption قرار گرفت.
  - اسکریپت: `scripts/publish-cr2016-cr2025-article.mjs` (dry-run پیش‌فرض، idempotent، با `--apply` و `--rollback`). روی staging تست شد: ساخت دسته و هر دو مدیا، انتشار مقاله، اجرای دوباره بدون تغییر، rollback (حذف مقاله و دستهٔ خالی) و انتشار دوباره.
  - بکاپ قبل از تغییر production: `prod-20261222-pre-blog-cr2016-cr2025.sql.gz` ۲۳۴٬۳۳۷ بایت؛ `gzip -t` سالم و بازیابی آزمایشی با `backup-db-verify.sh` ← `tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`.
  - تأیید production: `https://digibitshop.ir/blog/cr2016-vs-cr2025-battery-difference` کد `200`، `robots=index, follow`، canonical و `og:image` درست، یک H1، عنوان و توضیح متا مطابق، جدول مقایسه، پرسش‌های متداول، لینک‌های داخلی و دو تصویر WebP کد `200`؛ JSON-LD شامل `Article` و `BreadcrumbList` معتبر؛ `/blog` و `/blog/category/buying-guide` مقاله را نشان می‌دهند. `sitemap.xml` تا یک ساعت کش می‌شود و مقاله و دستهٔ جدید پس از انقضای کش (حداکثر یک ساعت) اضافه می‌شوند.
  - rollback: `node scripts/publish-cr2016-cr2025-article.mjs prod --rollback --apply` (مقاله را soft-delete و دستهٔ خالی را حذف می‌کند؛ مدیای آپلودشده در کتابخانه می‌ماند؛ مکانیزم روی staging تست شد).
  - اصلاح پس از بازخورد مالک: ادیتور پنل (Quill) جدول را پشتیبانی نمی‌کند و آن را در فرم ویرایش به پاراگراف‌های شکسته تبدیل می‌کرد؛ بخش مقایسه به فهرست خوانا تبدیل شد، متن «جدول» به «مقایسهٔ مشخصات» و «ظرفیت‌های بالا» اصلاح شد و مقاله از فرم ویرایش پنل (`ذخیره`) ذخیره شد. تأیید زنده: بدون جدول، با فهرست‌های `<ul>`، تصویر میانی با alt، لینک‌ها، `Article` و `BreadcrumbList` معتبر، `robots=index, follow` و متن بدون کاراکتر خراب.
  - تکمیل محتوا (۲۲ دسامبر، با اسکریپت `publish-cr2016-cr2025-article.mjs` در staging و production): سه نکتهٔ کلیدی، فهرست مطالب با لینک به `#section-1` تا `#section-11`، بخش «جمع‌بندی» با لینک `/contact`، دو پرسش متداول جدید (CR2032 و نگهداری باتری)، تصویر واقعی بسته‌های وریتی در بخش خرید با alt و caption، و خط «آخرین بازبینی». بکاپ قبل از تغییر `prod-20261222-pre-blog-enhance.sql.gz` ۲۴۰٬۳۸۲ بایت با بازیابی آزمایشی سالم (`tables=49 users=6`).

- **۲۲ دسامبر ۲۰۲۶: تغییر ایندکس سه دستهٔ پروداکشن از طریق API پنل ادمین (تغییر داده؛ بدون deploy).**
  - علت/اقدام: طبق بازبینی `SEO/categories-audit-and-daily-plan-2026-12-22.md`، دسته‌های `laptop` و `network` (صفر محصول) و `brchsb-keyboard` (یک محصول، بدون متن یکتا) از `index` به `noindex` رفتند. `charge-cable`، `flash` و `otg` عمداً دست نخوردند چون هنوز `description`، سه FAQ و `seoTitle`/`seoDescription` ندارند؛ اسکریپت آن‌ها را `blocked` گزارش می‌کند و بعد از نوشتن محتوا با همان اسکریپت ایندکس می‌شوند.
  - اسکریپت: `scripts/apply-category-index-2026-12-22.mjs` (dry-run پیش‌فرض، idempotent، با `--apply`، `--rollback` و `--only`). روی staging برای `laptop` و `network` تست شد: apply، اجرای دوباره بدون تغییر، rollback و apply دوباره؛ `brchsb-keyboard` در staging وجود ندارد.
  - بکاپ قبل از تغییر production: `prod-20261222-pre-category-index-20261222.sql.gz` ۲۲۳٬۸۶۹ بایت؛ `gzip -t` سالم و بازیابی آزمایشی با `backup-db-verify.sh` ← `tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`.
  - تأیید production: متای زندهٔ `/category/laptop`، `/category/network` و `/category/brchsb-keyboard` الان `noindex, follow` است و هر سه از `sitemap.xml` حذف شدند؛ `/category/mobile` همچنان `index, follow` و در sitemap است؛ متن و FAQ دسته‌های `laptop` (۸۴۴ کاراکتر، ۳ FAQ) و `network` (۷۶۷ کاراکتر، ۳ FAQ) دست‌نخورده ماند؛ اجرای دوبارهٔ dry-run برای هر سه `same` و برای سه دستهٔ دیگر `blocked` داد.
  - rollback: `node scripts/apply-category-index-2026-12-22.mjs prod --rollback --apply` (هر سه را به index برمی‌گرداند؛ مکانیزم rollback روی staging تست شد).
  - نکته: `cable-aux-sda` طبق برنامه هنوز index است و متن ندارد؛ نوشتن متن آن در برنامهٔ روز ۶ است.

- **۲۲ دسامبر ۲۰۲۶: ستون قابل‌ویرایش «رسانه های خبری ما» و مدیریت ستون‌های فوتر (`c5c2feb-20261222` API و `50b295e-20261222` پنل در staging و production).**
  - علت/ویژگی: فوتر قالب یک ستون «رسانه های خبری ما» با آیکون‌های شبکه‌های اجتماعی دارد؛ فوتر فعلی فقط چهار ستون منویی داشت و پنل امکان افزودن/حذف/غیرفعال‌کردن یا جابه‌جایی ستون‌ها را نداشت. ستون اجتماعی با شش شبکه (اینستاگرام، بله، واتس‌اپ، آپارات، تلگرام، لینکدین) اضافه شد؛ آیکون هر شبکه فقط وقتی لینکش پر باشد رندر می‌شود و لینک خالی آن را پنهان می‌کند. پنل امکان افزودن ستون منویی/اجتماعی (حداکثر ۶ ستون و فقط یک ستون اجتماعی)، حذف، غیرفعال‌کردن موقت («نمایش این ستون در سایت») و جابه‌جایی با درگ‌اند‌دراپ را دارد.
  - کد `main`: بک‌اند کامیت `c5c2feb` (`feat(storefront): add editable footer social column and column tools`) در `FooterLayout.cs` (`IsEnabled`، `Kind`، `Social`، `FooterSocialNetworks`، `Version = 2` و ارتقای خواندنی `FooterJson` قدیمی با افزودن ستون اجتماعی؛ ستون حذف‌شده در نسخهٔ ۲ برنمی‌گردد)، `_FooterArino.cshtml` (رندر ستون‌های فعال به همان ترتیب، گرید با تعداد ستون فعال، آیکون‌های ۲۸ پیکسلی `size-7` و `FooterSocialNetworks.All`)، `storefront.css` (گرید پویا فقط دسکتاپ و روشن‌کردن آیکون در دارک‌مود)، چهار آیکون PNG هم‌سبک قالب در `wwwroot/assets/images/social/`، مستندات OpenAPI `/admin/footer` و `/admin/menus` و تست‌های `FooterLayoutTests`/`MenusLayoutTests`. پنل (backoffice) کامیت `50b295e` (`feat(menus): edit footer social links and column layout`) در `menu.model.ts`، `menu-layout.ts` (اعتبارسنجی URLهای http/https و کلیدهای `footer.columns[i].social.<network>.href`)، `menus-draft.ts`، `menu-manager` (فرم شش شبکه، سوییچ فعال، سطل حذف، دستگیره درگ و دکمه‌های افزودن)، تست‌ها، استوری‌ها و مستندات `Footer.mdx`/`SharedModels.mdx`/`MenusService.mdx`/`MenusDraft.mdx`. بدون مایگریشن دیتابیس.
  - تست‌ها: بک‌اند `dotnet build -c Release` سبز و فیلتر `FooterLayoutTests|MenusLayoutTests|Home_` **۶۷/۶۷** سبز؛ پنل `npm run build`، `npx tsc -p tsconfig.app.json --noEmit`، `npx tsc -p tsconfig.spec.json --noEmit`، `npx ng lint` و اسپک‌های هدفمند (`menu-manager` ۱۸، `menu-layout`/`footer-page`/`banners-page`/`menus` ۳۳؛ مجموع **۵۱/۵۱**) سبز و `npm run build-storybook` موفق.
  - آرتیفکت‌ها: API `digibit-api-c5c2feb-20261222.tar.gz` ۳۵٬۱۶۳٬۳۶۳ بایت، sha256 `e49a9150c792e1b1e1fc6a8856a768a95e3244a70f831fb40b6d1b1313e123c1`، `Digibit.Api.dll` ۵٬۱۶۳٬۰۰۸ بایت، sha256 `e6c9ae5b4382ed1723ad9c72e8e2b358c4423babc2e78e6c422d8097dd1fb714`، بدون `jwt-keys.json`؛ پنل `digibit-admin-50b295e-20261222.tar.gz` ۱٬۵۴۳٬۶۲۰ بایت، sha256 `f57e74463adc6f6edae75e45ac43526fa07afbf20b53677c08a9d1700d5ca62d` (`main-QCELHNH2.js`، `index.html` ۱۴٬۵۷۱ بایت).
  - استقرار staging: `digibit-deploy-staging.sh c5c2feb-20261222` ← `staging healthy: c5c2feb-20261222` و `digibit-deploy-admin-staging.sh 50b295e-20261222` ← `staging panel deployed: 50b295e-20261222`؛ `/srv/digibit/staging/current` = `c5c2feb-20261222` و `/srv/digibit/staging/www/backoffice/current` = `50b295e-20261222`. تست E2E روی staging با ذخیرهٔ موقت (و بازگرداندن چیدمان اولیه): ستون اجتماعی با لینک‌های تست فقط آیکون‌های اینستاگرام/تلگرام را نشان داد و بله غایب بود؛ ستون غیرفعال رندر نشد؛ جابه‌جایی ترتیب اعمال شد؛ `--footer-columns` روی ۴ قرار گرفت. تست مرورگر پنل staging در ۱۴۴۰ و ۳۷۵: ۵ ستون، ۶ ورودی شبکه، ۵ سوییچ/دستگیره، دکمه‌های افزودن، سوییچ غیرفعال‌کردن و خطای URL نامعتبر کار کردند، بدون سرریز افقی و بدون خطای کنسول.
  - استقرار production: بکاپ `prod-20261222-pre-footer-c5c2feb-20261222.sql.gz` ۱۹۶٬۵۸۴ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`. `digibit-deploy-api.sh c5c2feb-20261222` ← `traffic -> blue (8080)` و `healthy: c5c2feb-20261222`؛ `digibit-deploy-admin.sh 50b295e-20261222` ← `admin deployed: 50b295e-20261222`. اکنون `current-blue`/`current-worker` = `c5c2feb-20261222`، `current-green` = `1c8ce66-20261222` (rollback API)، و پنل production روی `/srv/digibit/www/releases/backoffice/50b295e-20261222` است (نسخهٔ قبلی `32cedde-20261221`).
  - تأیید production: `/health/live` و `/health/ready` کد `۲۰۰`؛ HTML صفحهٔ اصلی ستون `data-footer-column-kind="social"` با تیتر «رسانه های خبری ما»، ۵ ستون و `style="--footer-columns: 5"` دارد و چون هنوز لینکی در دیتابیس production ذخیره نشده آیکون اجتماعی ندارد (آیکون‌ها پس از پرکردن لینک در پنل ظاهر می‌شوند)؛ `admin.digibitshop.ir` و `main-QCELHNH2.js` کد `۲۰۰`؛ هش `Digibit.Api.dll` در `current-blue` با آرتیفکت یکی است؛ `journalctl -u digibit-web@blue -u digibit-worker -p warning` سه دقیقهٔ اخیر خالی. چیدمان staging در پایان تست به محتوای اولیه برگشت (با ذخیرهٔ نسخهٔ ۲).
  - rollback production: API `digibit-switch-api.sh green` ← `1c8ce66-20261222` و `ln -sfn /srv/digibit/api/releases/1c8ce66-20261222 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ پنل `ln -sfn /srv/digibit/www/releases/backoffice/32cedde-20261221 /srv/digibit/www/backoffice/current && systemctl reload nginx`. بدون مایگریشن؛ `FooterJson` نسخهٔ ۲ با ورژن قدیمی نرم‌افزار ناسازگار نیست چون فقط فیلدهای اضافه دارد.

- **۲۲ دسامبر ۲۰۲۶: حذف ۴ دستهٔ تست وبلاگ از production (پاک‌سازی داده؛ بدون deploy).**
  - علت/اقدام: چهار ردیف تست در `BlogCategories` با نام «دستهٔ تست …» و اسلاگ `dsth-tst-…` (ساختهٔ ۱۲ دسامبر) در production مانده بودند؛ هیچ مقاله‌ای به آن‌ها ارجاع نداشت (۰ از ۱ مقاله). در یک تراکنش SQL با شرط `"Slug" LIKE 'dsth-tst-%' AND "Name" LIKE 'دستهٔ تست%'` حذف شدند (`DELETE 4`)؛ دسته‌های واقعی «بررسی موبایل» و «معرفی برند ها」 باقی ماندند.
  - بکاپ قبل از حذف: `prod-20261222-pre-delete-test-blog-categories.sql.gz` ۱۹۶٬۲۵۹ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`.
  - تأیید: `BlogCategories` الان ۲ ردیف دارد؛ `GET https://digibitshop.ir/api/v1/blog/categories` فقط دو دستهٔ واقعی برمی‌گرداند؛ صفحهٔ `/blog` بدون «دستهٔ تست»/`dsth-tst` است؛ `/blog/category/dsth-tst-1797021010922` کد `404` و `/blog/category/mobile-phone-review` کد `200` می‌دهد.
  - rollback: بازیابی ردیف‌های حذف‌شده از همان بکاپ (`BlogCategories`) در صورت نیاز.

- **۲۲ دسامبر ۲۰۲۶: هم‌اندازه‌کردن بنر زیر برندها با قالب و افزودن افکت هاور (`1c8ce66-20261222` API در staging و production).**
  - علت: بنر پایین بخش برندها در `_SectionBottomBanner.cshtml` با `width="1600" height="400"`، کلاس `object-cover` و قاعدهٔ `.bottom-banner-image { aspect-ratio: 16 / 4 }` نسبت ۴:۱ را تحمیل می‌کرد و تصویر ۲۱۵۱×۴۴۸ (نسبت ۴٫۸) را برش می‌داد؛ افکت هاور `hover:-translate-y-2` هم نداشت. در قالب مرجع (`web temp/.../index.html`) تصویر بنر ۲۵۶۰×۵۳۳ با نسبت طبیعی و کلاس‌های `rounded-lg transition block duration-300 hover:-translate-y-2` رندر می‌شود.
  - کد `main`: کامیت `1c8ce66` (`fix(storefront): match template size and hover effect on bottom banner`): در `_SectionBottomBanner.cshtml` ابعاد `width/height` از `Model.Width/Height` (fallback 2560×533)، حذف `object-cover` و افزودن `rounded-lg transition block w-full duration-300 hover:-translate-y-2`؛ قاعدهٔ `aspect-ratio: 16 / 4` از `storefront.css` حذف شد. تست `Home_renders_the_bottom_banner_after_brands_and_not_in_promos` با assertهای کلاس هاور/ابعاد/نبود `object-cover` و نبود قاعدهٔ نسبت تکمیل شد. بدون مایگریشن.
  - تست‌ها: `dotnet build -c Release` سبز؛ دو تست هدفمند بنر پایین **۲/۲** سبز.
  - آرتیفکت: `digibit-api-1c8ce66-20261222.tar.gz` ۳۵٬۱۵۱٬۹۷۸ بایت، sha256 `795b9bd80cf5f97c50fd4de92185337250a766b645e5101d7b36616602dd0cf4`، `Digibit.Api.dll` sha256 `a464a2e13d686aac2c695f09b7bcb244b58ba08f3d51a88670601799994d2d77` (۵٬۱۴۹٬۶۹۶ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `digibit-deploy-staging.sh 1c8ce66-20261222` ← `staging healthy: 1c8ce66-20261222`؛ اکنون `/srv/digibit/staging/current` = `1c8ce66-20261222`؛ رندر بنر در عرض ۱۴۴۰: ابعاد ۱۴۰۱×۲۹۲ (نسبت ۴٫۸۰۲ برابر نسبت قالب ۴٫۸۰۳)، کلاس‌ها مطابق قالب و با هاور translate `0px -8px` و transition `0.3s`.
  - استقرار production: بکاپ `prod-20261222-pre-1c8ce66-20261222.sql.gz` ۱۹۵٬۹۸۷ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh 1c8ce66-20261222` ← `traffic -> green (8082)` و `healthy: 1c8ce66-20261222`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `1c8ce66-20261222` و `current-blue` = `c6d2bfa-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production: `/health/live` و `/health/ready` کد `200`؛ HTML بنر `width="2151" height="448"` و کلاس `bottom-banner-image rounded-lg transition block w-full duration-300 hover:-translate-y-2` بدون `object-cover`؛ `storefront.css` دیگر `aspect-ratio: 16 / 4` ندارد؛ ابعاد رندرشده ۱۴۰۱×۲۹۲ (نسبت ۴٫۸۰۲)؛ هش `Digibit.Api.dll` در green و staging برابر `a464a2e1...`؛ `journalctl -u digibit-web@green -u digibit-worker -p warning` سه دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh blue` ← `c6d2bfa-20261221` و `ln -sfn /srv/digibit/api/releases/c6d2bfa-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: فعال‌شدن لینک‌های قدیمی برند (`?brand=`) و نمایش نام برند در تیتر محصولات فیلترشده (`c6d2bfa-20261221` API در staging و production).**
  - علت: لینک کارت‌های برند در صفحهٔ اصلی از کامیت `6231012` به بعد `?brands=<id>` است و درست کار می‌کند؛ ولی صفحه/لینک‌های کش‌شده و قدیمی از `?brand=<id>` (مفرد) استفاده می‌کردند و `ProductListingModel` فقط `Brands` را می‌خواند، پس آن کلیک‌ها همهٔ محصولات را نشان می‌دادند؛ تیتر صفحه هم برای فیلتر تک‌برند همچنان «همه محصولات» بود.
  - کد `main`: کامیت `c6d2bfa` (`fix(products): accept legacy brand filter link and show brand heading`): در `Pages/ProductListingModel.cs` alias `[BindProperty(SupportsGet = true, Name = "brand")] LegacyBrand` اضافه و به `Brands` ادغام شد؛ `SelectedBrandName` از `BrandChoices` وقتی یک برند انتخاب شده مقدار می‌گیرد و `ListingTitle`/عنوان `<title>` به «محصولات {نام برند}» تغییر می‌کند (برای دسته و جستجو رفتار قبلی حفظ شد). تست `Brand_filter_is_or_and_price_filter_uses_min_variant_price` با assertهای لینک `?brand=` و تیتر برند تکمیل شد. بدون مایگریشن.
  - تست‌ها: `dotnet build -c Release` سبز؛ تست هدفمند `Brand_filter_is_or_and_price_filter_uses_min_variant_price` **۱/۱** سبز.
  - آرتیفکت: `digibit-api-c6d2bfa-20261221.tar.gz` ۳۵٬۱۵۱٬۹۷۶ بایت، sha256 `c84dd22367b5dd7138dcef536333e0fdb2cfcc2f8af492dea339b0ad98138f21`، `Digibit.Api.dll` sha256 `7da489cbdd18f422249063cc3f7d2c7acb20c8c9ba91ab54f6509a4bd1c3fecc` (۵٬۱۴۹٬۶۹۶ بایت)، بدون `jwt-keys.json` (از worktree تمیز commit ساخته شد).
  - استقرار staging: `digibit-deploy-staging.sh c6d2bfa-20261221` ← `staging healthy: c6d2bfa-20261221`؛ اکنون `/srv/digibit/staging/current` = `c6d2bfa-20261221`؛ `?brands=` و `?brand=<ldnio>` هر دو ۲ محصول الدینیو با تیتر «محصولات الدینیو» برگرداندند.
  - استقرار production: بکاپ `prod-20261221-pre-c6d2bfa-20261221.sql.gz` ۱۹۵٬۱۳۳ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh c6d2bfa-20261221` ← `traffic -> blue (8080)` و `healthy: c6d2bfa-20261221`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `c6d2bfa-20261221` و `current-green` = `d0a4c6c-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production: `/health/live` و `/health/ready` کد `200`؛ هش `Digibit.Api.dll` در blue و staging برابر `7da489cb...`؛ `/products?brands=<ldnio>` و `/products?brand=<ldnio>` هر دو ۲ محصول و `h1`/`title` «محصولات الدینیو | دیجی‌بیت مارکت»؛ کلیک مرورگر روی کارت برند در صفحهٔ اصلی به `/products?brands=<id>` با همان تیتر و ۲ محصول رفت؛ `journalctl -u digibit-web@blue -u digibit-worker -p warning` سه دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh green` ← `d0a4c6c-20261221` و `ln -sfn /srv/digibit/api/releases/d0a4c6c-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: قابل‌ویرایش‌شدن متن بنر «تخفیف ویژه» از چیدمان سایت با ارقام فارسی ۶۰٪ (`d0a4c6c-20261221` API در staging و production).**
  - علت: در بخش «تخفیف ویژه» فقط تیتر «تخفیف ویژه» در ویرایشگر چیدمان سایت با کلیک قابل ویرایش بود؛ متن قرص نارنجی «تا 60% تخفیف تا پایان هفته» و دکمهٔ «بیش از 40 کالا» ثابت و با ارقام لاتین بودند. سکشن از قبل فیلد `subtitle` را در مدل چیدمان داشت ولی partial آن را استفاده نمی‌کرد.
  - کد `main`: کامیت `d0a4c6c` (`feat(storefront): make incredible discount badge editable in layout editor`): در `Pages/Shared/Sections/_SectionIncredible.cshtml` متن قرص نارنجی داخل `<span data-section-subtitle data-subtitle-default="تا ۶۰٪ تخفیف تا پایان هفته">@subtitle</span>` قرار گرفت و `subtitle = chrome.ResolveSubtitle("تا ۶۰٪ تخفیف تا پایان هفته")` اضافه شد؛ Alt تصویر از تیتر و زیرتیتر ساخته می‌شود (`@title، @subtitle`) و متن و aria-label دکمه به ارقام فارسی «بیش از ۴۰ کالا» تغییر کرد. ویرایش درجا با کلیک در پیش‌نمایش و فیلد «زیرتیتر سکشن» پنل از همین زیرتیتر استفاده می‌کند؛ بدون تغییر در بک‌آفیس یا مایگریشن.
  - تست‌ها: تست‌های هدفمند `Home_incredible_discount_badge_is_editable_with_persian_default`، `Home_incredible_discount_badge_uses_the_custom_subtitle`، `Home_sections_expose_the_editor_markers` و `Home_renders_a_custom_title` **۴/۴** سبز؛ `dotnet publish -c Release -r linux-x64 --self-contained false` سبز.
  - آرتیفکت: `digibit-api-d0a4c6c-20261221.tar.gz` ۳۵٬۱۸۳٬۸۱۳ بایت، sha256 `ed7d67529452d69508cdc3447f5dcdff024b5889dbc6f5c1e57a10bc1c3d2de8`، `Digibit.Api.dll` sha256 `c286c7ee671f93d32093225efbdda23212c70b1eb3336a42fdccc7dc6dd3adf4` (۵٬۱۴۶٬۱۱۲ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `digibit-deploy-staging.sh d0a4c6c-20261221` ← `staging healthy: d0a4c6c-20261221`؛ اکنون `/srv/digibit/staging/current` = `/srv/digibit/staging/releases/d0a4c6c-20261221` (قبلی `383d6fa-20261221`)؛ HTML سکشن `incredible` شامل `data-section-subtitle`، مقدار پیش‌فرض «تا ۶۰٪ تخفیف تا پایان هفته»، دکمهٔ «بیش از ۴۰ کالا» و alt تازه است و متن `تا 60% تخفیف` حذف شده؛ `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی.
  - استقرار production: بکاپ `prod-20261221-pre-d0a4c6c-20261221.sql.gz` ۱۹۴٬۹۰۴ بایت، sha256 `f5621eff71f184d31d2f847bd1793628d7536e08287d51f49c136f7dc5ea188a`؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh d0a4c6c-20261221` ← `traffic -> green (8082)` و `healthy: d0a4c6c-20261221`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `d0a4c6c-20261221` و `current-blue` = `383d6fa-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production: `/health/ready` روی 8080، 8082 و `https://digibitshop.ir/health/ready` کد `200`؛ `/` کد `200`؛ سکشن `incredible` دارای مارکرهای `data-section-title` و `data-section-subtitle` (id `11111111-1111-1111-1111-111111111105`)، متن پیش‌فرض «تا ۶۰٪ تخفیف تا پایان هفته»، دکمهٔ «بیش از ۴۰ کالا» و alt «تخفیف ویژه، تا ۶۰٪ تخفیف تا پایان هفته»؛ اسکرین‌شات Playwright بدون خطای کنسول؛ هش `Digibit.Api.dll` در staging، green و worker برابر `c286c7ee...`؛ `journalctl -u digibit-web@green -u digibit-worker -p err` سه دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh blue` ← `383d6fa-20261221` و `ln -sfn /srv/digibit/api/releases/383d6fa-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: جداسازی کش Redis استیجینگ از production و رفع برگشت داده‌های قدیمی استیجینگ روی پروداکشن (تغییر infra؛ بدون تغییر کد یا مایگریشن).**
  - علت: هر دو محیط با `Redis__Connection=127.0.0.1:6379,abortConnect=false` روی دیتابیس ۰ Redis و بدون `InstanceName`/prefix به یک Redis وصل بودند؛ کلیدهای `StorefrontCache` (`storefront:version`، `storefront:v{ver}:chrome:categories`، `:home`، `:chrome:*`، `:collection-products:*`) بین هر دو مشترک بودند. عکس‌های قدیمی اسکرین‌شات دقیقاً مقادیر دیتابیس استیجینگ بودند (`personal.png`/`headset.png`/`digitall.png`) ولی `staging.digibitshop.ir` کش production (`/media/*.webp`) را نشان می‌داد و برعکس، وقتی استیجینگ (در جریان تست/دیپلوی) کش را گرم می‌کرد production تا ۶۰ ثانیه عکس‌های قدیمی را سرو می‌کرد.
  - تغییر: در `/srv/digibit/staging/api.env` مقدار `Redis__Connection` به `127.0.0.1:6379,defaultDatabase=1,abortConnect=false` تغییر کرد (بکاپ `/root/api.env.pre-redis-isolation-20261221-232843`، mode 0600) و `digibit-api-staging` ری‌استارت شد؛ `scripts/provision-staging.sh` هم برای ساخت بعدی همین مقدار db 1 را می‌نویسد. کلیدهای `storefront:*` از Redis db 0 پاک شد تا کش production از دیتابیس خودش تازه ساخته شود. `Chat:RedisChannelPrefix` از قبل `digibit-staging`/`digibit-prod` جداست؛ handoff استیجینگ فقط `staging-handoff:*` را در کش خود استیجینگ (db 1) می‌نویسد و Pub/Sub بین دیتابیس‌های Redis با channel prefix جدا می‌ماند. بدون deploy کد یا مایگریشن.
  - تأیید: `/health/ready` تولید و staging هر دو `200`؛ پس از گرم‌کردن سه‌بارهٔ staging، home استیجینگ عکس‌های `assets/images/category/{personal,headset,digitall}.png` را از db 1 و home تولید عکس‌های `/media/*.webp` را از db 0 نشان داد؛ کلیدهای `storefront:v0:*` در هر دو دیتابیس جدا موجودند (categories در db 0 برای دسته‌های فعال فقط `/media`، در db 1 `personal.png`/`headset.png`/`digitall.png`)؛ `journalctl -u digibit-api-staging` و `digibit-web@blue`/worker سه دقیقهٔ اخیر بدون warning/error (به‌جز نویز EF).
  - rollback: `cp -a /root/api.env.pre-redis-isolation-20261221-232843 /srv/digibit/staging/api.env && systemctl restart digibit-api-staging` و برگرداندن `Redis__Connection=` در `scripts/provision-staging.sh` (کش‌ها خودشان باز ساخته می‌شوند).
  - نکته: OutputCache همچنان in-memory و per-slot است (۳۰ تا ۶۰ ثانیه)؛ در دیپلوی blue-green اسلات تازه ری‌استارت‌شده کش خالی دارد و اسلات قبلی بعد از سوییچ ترافیک نمی‌گیرد، پس برای این مشکل اثری ندارد؛ اگر بعداً invalidation لحظه‌ای بین اسلات‌ها لازم شد، انتقال OutputCache به Redis جداگانه بررسی شود.

- **۲۱ دسامبر ۲۰۲۶: بزرگ‌ترشدن کارت‌های تیم و جایگزینی تصویر داستان با لوگوی ریسپانسیو دیجی بیت (`383d6fa-20261221` API در staging و production).**
  - علت: در صفحهٔ درباره ما عکس‌های تیم در قاب افقی ۳:۲ روی صورت بریده می‌شدند و کارت‌ها کوچک بودند؛ تصویر کنار متن هم عکس عمومی تیم بود و باید با لوگوی برند جایگزین و برای موبایل/سرعت بهینه می‌شد.
  - کد `main`: کامیت `383d6fa` (`fix(storefront): enlarge team photos and use responsive brand logo on about page`): در `Pages/Shared/_AboutPage.cshtml` تصویر داستان به `about-brand.webp` با `srcset` سه‌اندازه‌ای (`about-brand-400.webp 400w`، `about-brand-760.webp 760w`، `about-brand.webp 1218w`)، `sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 900px) calc(100vw - 3rem), 547px"`، `width="1218" height="800"`، `alt="لوگوی فروشگاه دیجی بیت"`، `fetchpriority="high"` و `decoding="async"` تغییر کرد؛ تزریق بی‌استفادهٔ `StorefrontInfo`/`ShopAsync` از partial حذف شد. در `storefront.css` نسبت قاب تصویر داستان به `1218 / 800`، قاب عکس تیم به `aspect-ratio: 3 / 4` (نمایش کامل از سر تا سینه بدون برش صورت)، عرض کارت تیم به `flex: 0 1 20rem` (در موبایل `flex-basis: min(20rem, 100%)`) تغییر کرد و قاعدهٔ `object-position: center 8%` حذف شد. فایل قدیمی `about-hero.webp` (۸۶٬۴۵۴ بایت) حذف و سه نسخهٔ WebP لوگو (۶٬۱۳۸ / ۱۲٬۳۱۸ / ۲۰٬۳۷۴ بایت) اضافه شد. تست `AboutPageTests` با assertهای `about-brand`/`srcset`/نبود `about-hero` به‌روز شد. بدون مایگریشن.
  - تست‌ها: `dotnet test --filter FullyQualifiedName~AboutPageTests` **۱/۱** سبز؛ `dotnet publish -c Release -r linux-x64 --self-contained false` سبز.
  - آرتیفکت: `digibit-api-383d6fa-20261221.tar.gz` ۳۵٬۱۸۳٬۷۷۵ بایت، sha256 `9b99c98cc31ead53bcbf53faef263d0fe9c612fabe190effcb062e5c8140b391`، `Digibit.Api.dll` sha256 `0fa9aeb78f480abd8a0cdbd19d548c3cd710bd96a3df4030acf1265e7c9c7f24` (۵٬۱۴۵٬۶۰۰ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `digibit-deploy-staging.sh 383d6fa-20261221` ← `staging healthy: 383d6fa-20261221`؛ اکنون `/srv/digibit/staging/current` = `/srv/digibit/staging/releases/383d6fa-20261221` (قبلی `dbac967-20261221`)؛ HTML شامل `about-brand` با `srcset`/`sizes`/`width`/`height`/`alt`، عکس‌های تیم و CSS جدید؛ فایل‌های لوگو ۶٬۱۳۸/۱۲٬۳۱۸/۲۰٬۳۷۴ بایت و `about-hero.webp` حذف شده (`404`)؛ `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی.
  - استقرار production: بکاپ `prod-20261221-pre-383d6fa-20261221.sql.gz` ۱۹۴٬۶۹۸ بایت، sha256 `6d103252e5d5f21071bb7b539b4b49ee2fab409a51a303b696fedf0924d97687`؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 3s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh 383d6fa-20261221` ← `traffic -> blue (8080)` و `healthy: 383d6fa-20261221`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `383d6fa-20261221` و `current-green` = `dbac967-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production: `/health/ready` روی 8080، 8082 و `https://digibitshop.ir/health/ready` کد `200`؛ `https://digibitshop.ir/page/about` کد `200`؛ HTML شامل `srcset`/`sizes`/`alt` جدید و بدون `about-hero.webp`؛ لوگو `200` (`image/webp`، ۲۰٬۳۷۴/۱۲٬۳۱۸/۶٬۱۳۸ بایت) و `about-hero.webp` `404`؛ CSS سرو‌شده شامل `aspect-ratio: 1218 / 800`، `aspect-ratio: 3 / 4`، `flex: 0 1 20rem` و `flex-basis: min(20rem, 100%)`؛ هش `Digibit.Api.dll` در staging، blue و worker برابر `0fa9aeb7...`؛ بررسی Playwright: دسکتاپ DPR1 `about-brand-760.webp` (۱۲KB) و DPR2 `about-brand.webp` (۲۰KB)، موبایل DPR2 `about-brand-760.webp` (۱۲KB) و DPR1 `about-brand-400.webp` (۶KB) بارگذاری کرد؛ کارت‌های تیم ۳۲۰×۴۲۷ با عکس کامل از سر تا سینه در دسکتاپ و موبایل بارگذاری شدند، سرریز افقی موبایل صفر و خطای کنسول صفر بود؛ `journalctl -u digibit-web@blue -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh green` ← `dbac967-20261221` و `ln -sfn /srv/digibit/api/releases/dbac967-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: محتوای واقعی صفحهٔ درباره ما و عکس‌های تیم بنیان‌گذار (`dbac967-20261221` API در staging و production).**
  - کد `main`: کامیت `dbac967` (`feat(storefront): fill about page story, real store stats and founding team`): در `Pages/Shared/_AboutPage.cshtml` متن داستان دیجی بیت (شیراز، ۱۴۰۵، حسین و رامین حیدرپور) جای دو پاراگراف عمومی قبلی نشست؛ چهار کارت آمار با دادهٔ واقعی `۱۴۰۵` (سال شروع فعالیت)، `۶۶` (محصول متنوع)، `۱۵` (دسته‌بندی) و `۷ روز` (مهلت بازگشت کالا) جای `[داده واقعی]` را گرفت؛ دو کارت تیم با عکس‌های `team-hossein.webp`/`team-ramin.webp`، نام‌ها و سمت‌ها («حسین حیدرپور — مدیر فنی و برنامه‌نویس»، «رامین حیدرپور — بنیان‌گذار») جای placeholderها را گرفت. در `storefront.css` یک قاعدهٔ `object-position: center 8%` برای برش مناسب عکس‌های پرتره در قاب ۳:۲ اضافه شد. تست `AboutPageTests` با assertهای نام‌ها، مسیر عکس‌ها و نبود placeholder به‌روز شد. بدون مایگریشن.
  - تست‌ها: `dotnet test --filter FullyQualifiedName~AboutPageTests` **۱/۱** سبز؛ `dotnet publish -c Release -r linux-x64 --self-contained false` سبز.
  - آرتیفکت: `digibit-api-dbac967-20261221.tar.gz` ۳۵٬۲۳۱٬۷۹۰ بایت، sha256 `9546c6d64048cefe13dafcac2473c7ee3a0650c5f3d671dda4f330d8b22486fc`، `Digibit.Api.dll` sha256 `429c6ba132492dd7a91c432f5b2976c7e897d978db882b80027ec72092e2422e` (۵٬۱۴۵٬۶۰۰ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `digibit-deploy-staging.sh dbac967-20261221` ← `staging healthy: dbac967-20261221`؛ اکنون `/srv/digibit/staging/current` = `/srv/digibit/staging/releases/dbac967-20261221` (قبلی `ce9733c-20261221`)؛ HTML صفحهٔ `/page/about` شامل متن داستان، مقادیر آمار، نام/سمت دو نفر و مسیر دو عکس است، هر دو عکس `200` (۱۸٬۵۷۸ و ۱۹٬۶۶۲ بایت)، CSS شامل `object-position: center 8%`، و `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی.
  - استقرار production (پس از استقرار هم‌زمان `ce9733c` روی blue): بکاپ `prod-20261221-pre-dbac967-20261221.sql.gz` ۱۹۴٬۲۴۷ بایت، sha256 `b89861066dd8b4b2d16df623734706c5fa3caeaadff1645fe8d2e6bbd75f55e9`؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 3s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh dbac967-20261221` ← `traffic -> green (8082)` و `healthy: dbac967-20261221`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `dbac967-20261221` و `current-blue` = `ce9733c-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production: `/health/ready` روی ۸۰۸۰، ۸۰۸۲ و `https://digibitshop.ir/health/ready` کد `200`؛ `https://digibitshop.ir/page/about` کد `200` و شامل متن داستان، «حسین حیدرپور / مدیر فنی و برنامه‌نویس»، «رامین حیدرپور / بنیان‌گذار»، چهار مقدار آمار و مسیر عکس‌ها و بدون هیچ placeholder؛ عکس‌ها `200` با `image/webp` (`team-hossein.webp` ۱۸٬۵۷۸ بایت و `team-ramin.webp` ۱۹٬۶۶۲ بایت)؛ CSS سرو‌شده شامل `object-position: center 8%`؛ بررسی Playwright در ۱۴۴۰px و ۳۹۰px: هر دو عکس بارگذاری‌شده (`naturalWidth` ۴۹۲ و ۵۰۰)، بدون سرریز افقی (overflow=0) و بدون خطای کنسول؛ هش `Digibit.Api.dll` در staging، green و worker برابر `429c6ba1...`؛ `journalctl -u digibit-web@green -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh blue` ← `ce9733c-20261221` و `ln -sfn /srv/digibit/api/releases/ce9733c-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: رفع ریسپانسیو پنل مشتری در استورفرانت (`ce9733c-20261221` API در staging و production).**
  - علت: در عرض‌های موبایل/تبلت چند صفحهٔ پنل از قاب بیرون می‌زدند و در RTL سمت چپ بریده می‌شدند: در `/profile` گرید نمودار ۷ روزه ستون `auto` داشت و برچسب‌های تاریخ کامل و کارت‌های محصول `w-75` (۳۰۰px) باعث می‌شدند گرید به ۵۱۳px و کارت‌ها به ۳۰۰px برسند؛ در `/profile/orders` و `/profile/transactions` گرید `.orders-page` بدون `minmax(0,1fr)` ستون را با جدول‌ها به ۶۸۰/۷۸۶px باز می‌کرد؛ مودال تیکت جدید در ۳۲۰px با `input.sr-only` (width:100% از `.ticket-modal-field input`) اسکرول افقی داخلی می‌ساخت؛ جدول اقلام جزئیات سفارش هم در ۳۲۰px/۱۰۲۴px/۱۲۸۰px اسکرول افقی داشت.
  - کد `main`: کامیت‌های `63a1bb9`، `0ffc64e`، `8ba9a73` و `ce9733c`: `grid-cols-1` روی گرید نمودار و برچسب کوتاه روز (`ShortLabel`) در `Index.cshtml(.cs)`؛ افزودن `arino-card-grid` به گرید محصولات پیشنهادی؛ `grid-template-columns: minmax(0, 1fr)` و `flex-wrap` در `profile-orders.css`؛ تبدیل جدول‌های سفارش/تراکنش/سفارش‌های اخیر/اقلام سفارش در موبایل به ردیف‌های عمودی با `data-label` و کم‌کردن padding سلول‌ها و حذف `min-width` جدول اقلام در تبلت/لپ‌تاپ؛ اندازهٔ ۱px برای `input/select.sr-only` در مودال تیکت و padding کمتر مودال در ≤۴۸۰px؛ `body.arino-menu-open { overflow:hidden }` و پدینگ پایین `.arino-content` در موبایل ۹۶px برای لانچر چت. بدون مایگریشن.
  - تست‌ها: `dotnet build -c Release` سبز؛ `StorefrontPaymentTests` **۵۱/۵۱** و `ProfilePasswordTests` **۲۸/۲۸** سبز. بررسی staging با مرورگر در عرض‌های ۳۲۰، ۳۶۰، ۳۹۰، ۷۶۸، ۱۰۲۴ و ۱۲۸۰ روی صفحات `/profile`، `/profile/info`، `/profile/addresses`، `/profile/orders`، `/profile/orders/{id}`، `/profile/transactions`، `/profile/tickets`، `/profile/tickets/{id}` و `/profile/wishlist`: هیچ عنصری بیرون از `.arino-content` یا اسکرول افقی نداشت؛ اسکرین‌شات‌های ۳۹۰px داشبورد/سفارش‌ها/تراکنش‌ها/جزئیات سفارش، مودال تیکت در ۳۲۰px و حالت دارک بررسی شدند.
  - آرتیفکت: `digibit-api-ce9733c-20261221.tar.gz` ۳۵٬۱۵۸٬۳۵۹ بایت، sha256 `8f8d32f711dcba8b34afbf5ee026ea485fa32609d8b5d1b4329f375c1657a314`، `Digibit.Api.dll` sha256 `325e6c3b6a48b0e70c3a7deaf64719e3d54a83319d7a688d5d969a551dfb34b5` (۵٬۱۴۶٬۶۲۴ بایت)، بدون `jwt-keys.json`؛ از worktree تمیز commit ساخته شد تا تغییر ثبت‌نشدهٔ `_AboutPage.cshtml` (کار هم‌زمان دیگری) وارد نشود.
  - استقرار staging: `digibit-deploy-staging.sh ce9733c-20261221` ← `staging healthy: ce9733c-20261221`؛ اکنون `/srv/digibit/staging/current` = `ce9733c-20261221`.
  - استقرار production: بکاپ `prod-20261221-pre-ce9733c-20261221.sql.gz` ۱۹۴٬۰۶۰ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh ce9733c-20261221` ← `traffic -> blue (8080)` و `healthy: ce9733c-20261221`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `ce9733c-20261221` و `current-green` = `7ff93c1-20261221` (rollback). پنل‌ها و دیتابیس دست‌نخورده‌اند.
  - تأیید production: `/health/live` و `/health/ready` کد `200`؛ CSS سروشده شامل قواعد جدید (`profile-orders.css`: ۳ مورد `minmax(0, 1fr)`، `profile-dashboard.css`: ۱۰ مورد `profile-recent-table`، `storefront.css`: `od-table tfoot td:last-child`)؛ هش `Digibit.Api.dll` در production و staging برابر `325e6c3b...`؛ `journalctl -u digibit-web@blue -u digibit-worker -p warning` چهار دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh green` ← `7ff93c1-20261221` و `ln -sfn /srv/digibit/api/releases/7ff93c1-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: انتقال کد ورود OTP به قالب تأییدشدهٔ SMS.ir روی خط خدماتی و رفع قطعی کد ورود (`7ff93c1-20261221` API در staging و production).**
  - علت: در گزارش تحویل SMS.ir همهٔ ارسال‌های خط `500034942490427` (از جمله OTP مسیر bulk با پسوند WebOTP) از ساعت ۲۲:۰۳ با `deliveryState=6` (ناموفق) رد می‌شدند و شماره‌های لیست‌سیاه `deliveryState=7` (BlackList) می‌گرفتند. پاسخ تیکت پشتیبانی `145929`: این خط از ابتدا تبلیغاتی بوده و برای کد ورود باید از خط خدماتی از مسیر «برنامه‌نویسان > ارسال سریع» استفاده شود. در پنل SMS.ir گزینهٔ «خط فرستنده» روی «خط‌های خدماتی» تنظیم و ذخیره شد (پیش‌تر خطوط شخصی/تبلیغاتی بود). پیام تست پنل با خط `10000013` به `09339201684` تحویل شد (`deliveryState=1`).
  - کد `main`: کامیت `7ff93c1` (`fix(sms): send sms.ir otp through the verify template service line`): در `SmsGateway.SendOtpAsync` برای SMS.ir وقتی `OtpTemplateId` تنظیم است همیشه از `POST /v1/send/verify` با قالب `717409` و پارامتر `CODE` استفاده می‌شود (مستقل از `Site:Url`/WebOTP)؛ مسیر bulk با پسوند `@host #code` فقط fallback بدون `OtpTemplateId` و برای Kavenegar ماند. مستندات XML کلاس به‌روز و تست `SmsGateway_AddsWebOtpLineToOtpMessagesWhenSiteUrlConfigured` به `SmsGateway_UsesSmsIrVerifyTemplateAndKavenegarWebOtpLineWhenSiteUrlConfigured` تغییر کرد. بدون مایگریشن.
  - تست‌ها: `dotnet build -c Release` سبز؛ تست‌های هدفمند `SmsGateway` **۵/۵** سبز.
  - آرتیفکت: `digibit-api-7ff93c1-20261221.tar.gz` ۳۵٬۱۵۵٬۷۴۶ بایت، sha256 `e4bc2cc33518a8c91f44d5eb4476d9b81b60968d796ccff08802a3168c3b51fa`، `Digibit.Api.dll` sha256 `935b4590b888e608d6dfa52c4cad8e61845649850f56adf4144ea4138a2cd4bb` (۵٬۱۴۳٬۵۵۲ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `digibit-deploy-staging.sh 7ff93c1-20261221` ← `staging healthy: 7ff93c1-20261221`؛ اکنون `/srv/digibit/staging/current` = `7ff93c1-20261221` (قبلی `a9c2e0a-20261221`).
  - استقرار production: بکاپ `prod-20261221-pre-7ff93c1-20261221.sql.gz` ۱۹۲٬۸۷۲ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh 7ff93c1-20261221` ← `traffic -> green (8082)` و `healthy: 7ff93c1-20261221`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `7ff93c1-20261221` و `current-blue` = `a9c2e0a-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production: `/health/live` و `/health/ready` کد `200`؛ `POST /api/v1/auth/otp/send` برای `09017054649` و `09339201684` کد `200`؛ گزارش SMS.ir: پیام‌های `896493534` (به `09017054649`) و `896493602` (به `09339201684`) از خط خدماتی `10000013` با قالب `717409` ارسال شدند (`deliveryState=5` رسیده به اپراتور؛ پیام تست پنل `695379957` به `09339201684` `deliveryState=1` تحویل‌شده)؛ `journalctl -u digibit-web@green -u digibit-worker -p warning` سه دقیقهٔ اخیر خطایی نداشت.
  - باقی‌مانده: ارسال‌های `SendAsync` (پیامک سفارش پس از پرداخت و عودت وجه) هنوز از `send/bulk` روی خط تبلیغاتی `500034942490427` می‌روند و `deliveryState=6` می‌گیرند؛ باید به قالب خدماتی منتقل شوند (برد بدهی `BE-035`).
  - rollback production: `digibit-switch-api.sh blue` ← `a9c2e0a-20261221` و `ln -sfn /srv/digibit/api/releases/a9c2e0a-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن؛ با rollback کد، OTP دوباره روی bulk خط تبلیغاتی می‌رود و کار نمی‌کند).

- **۲۱ دسامبر ۲۰۲۶: ارسال پیامک ثبت سفارش از مسیر متن آزاد SMS.ir به‌جای قالب و بازگرداندن پیامک سفارش `ORD-20261221-100011` به صف (`a9c2e0a-20261221` API در staging و production).**
  - علت: ردیف `order-sms` سفارش `ORD-20261221-100011` در مسیر قالب‌دار SMS.ir (`/v1/send/verify` با `templateId=535763`) پنج بار `400 Bad Request` گرفت و `DeadLetter` شد؛ پیامک عودت همان سفارش از مسیر `send/bulk` با خط فرستنده موفق بود.
  - کد `main`: کامیت `a9c2e0a` (`fix(sms): send order-placed sms through the bulk path like refunds`): `SmsGateway.SendOrderPlacedAsync` متن `OrderSmsNotifier.DefaultTemplate` را رندر می‌کند و از همان مسیر `SendAsync` می‌فرستد (SMS.ir → `POST /v1/send/bulk` با خط فرستنده، Kavenegar → `send`)؛ مسیر قالب `Sms:OrderTemplateId` و پارامتر `orderId` از `ISmsSender.SendOrderPlacedAsync` حذف شدند؛ مستندات XML `ISmsSender` و `OrderSmsNotifier.DefaultTemplate` به‌روز شد. کلید `Sms__OrderTemplateId=535763` در `/srv/digibit/api/.env` برای rollback بی‌اثر باقی ماند. بدون مایگریشن.
  - تست‌ها: `dotnet build` سبز؛ تست‌های هدفمند `SmsGateway`/`OrderTests`/`PaymentReconciliationTests` **۲۸/۲۸** و تست هدفمند `SmsGateway_SendsOrderSmsViaSmsIrBulkAndKavenegar` **۱/۱** سبز.
  - آرتیفکت: `digibit-api-a9c2e0a-20261221.tar.gz` ۳۵٬۱۸۸٬۹۸۶ بایت، sha256 `9af161d39ed9d4ef9525f1dadc3d86fe37bc4762eee34b2a0167a294d1114fdc`، `Digibit.Api.dll` sha256 `5861bc7612f38014aafa8b974156d8d990573fd9412e38abf06802d7286f1d9e` (۵٬۱۴۵٬۶۰۰ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh a9c2e0a-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `a9c2e0a-20261221` (قبلی `d0b539c-20261221`).
  - استقرار production: بکاپ `prod-20261221-pre-a9c2e0a-20261221.sql.gz` ۱۹۲٬۰۹۳ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh a9c2e0a-20261221` ← `traffic -> blue (8080)` و `healthy: a9c2e0a-20261221`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `a9c2e0a-20261221` و `current-green` = `d0b539c-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - requeue و تأیید production: ردیف `order-sms` سفارش `ORD-20261221-100011` (`c97bb023-2155-4c83-8a9e-37fa2d8c135f`) از `DeadLetter` به `Pending` با `Attempts=0` برگشت و در ۲۲:۱۰:۴۲ به `Sent` با خطای خالی رفت؛ هش `Digibit.Api.dll` در بیلد محلی، staging و هر دو اسلات/worker production یکی است؛ `/health/ready` روی ۸۰۸۰، ۸۰۸۲، ۸۰۸۱ و `https://digibitshop.ir/health/ready` کد ۲۰۰؛ `journalctl -p err` سرویس‌ها پنج دقیقهٔ اخیر خالی.
  - rollback production: `digibit-switch-api.sh green` ← `d0b539c-20261221` و `ln -sfn /srv/digibit/api/releases/d0b539c-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (کلید `Sms__OrderTemplateId` در `.env` برای کد قبلی معتبر است).

- **۲۱ دسامبر ۲۰۲۶: استقرار production پنل ادمین با فاکتور بازطراحی‌شده و چاپ تک‌صفحه‌ای (`32cedde-20261221`، فقط پنل production).**
  - کد `main` پنل تا `32cedde`: `45728a1` (بازطراحی فاکتور شبیه رفرنس پنل فروشنده با نام «فروشگاه دیجی بیت شاپ»، QR SVG، مبلغ به حروف و جمع‌ها)، `1cc7e15` (نگاشت `zarinpal` به «زرین‌پال» و حذف تکرار شهر از آدرس مشتری) و `32cedde` (قوانین چاپ فقط گره‌های غیرفاکتور را از جریان خارج می‌کنند تا به‌جای PDF سه‌صفحه‌ای، یک برگهٔ A4 چاپ شود؛ `src/docs/Orders.mdx` هم به‌روزرسانی شد). API production از قبل روی `d0b539c-20261221` است که `ce6df92` (لینک «چاپ فاکتور» در صفحهٔ پرداخت موفق و صفحهٔ فاکتور) را در تاریخچه دارد؛ بنابراین فقط پنل deploy شد و API دست‌نخورده ماند.
  - آرتیفکت پنل: `digibit-admin-32cedde-20261221.tar.gz` ۱٬۵۴۱٬۹۱۰ بایت، sha256 `6ba3210240d94afe42ee80d91db6b07a24b6bc6e297a5ccdc88b7c4394a68bdb`؛ محتوای بیلد با staging هم‌ریشه است (`main-JURTUIB3.js` sha256 `baeb26240806ca679a1023111b5e1a73bec8f147d9a0ff45bf60d1140e652529` و `styles-JYWTPUWU.css` sha256 `7af180c54aeb9d37aff6f750340bab0a37c9bddf1c87ccda80b743bd2c637db9`، یکسان با release staging `32cedde-20261221`). sha256 آپلودشده روی سرور قبل از استقرار تطبیق داده شد.
  - استقرار production: `deploy-admin.sh 32cedde-20261221` ← `admin deployed: 32cedde-20261221`؛ اکنون `/srv/digibit/www/backoffice/current` = `/srv/digibit/www/releases/backoffice/32cedde-20261221` (نسخهٔ قبلی `e09c7c2-20261221` برای rollback نگه داشته شد). بدون تغییر دیتابیس یا API.
  - تست‌ها: `npm test -- --watch=false` پنل **۲۰۶ فایل / ۱۸۹۶ تست** کامل سبز (پوشش statements 84.66%، branches 79.82%، functions 72.21%، lines 86.73%) و `npm run build` سبز. بک‌اند: اجرای کامل **۸۸۷ تست** در ۴ گروه ایزوله؛ ۸۸۳ تست در پاس اول سبز و ۴ تست متأثر از زیرساخت محلی تست (رقابت ساخت `jwt-keys.json` و دو timeout اتصال Postgres محلی) در اجرای مجدد هدفمند **۴/۴** سبز شدند؛ `StorefrontPaymentTests` کامل **۵۱/۵۱** سبز.
  - تأیید production با Playwright روی `https://admin.digibitshop.ir`: ورود ادمین، رفتن به `/orders` و باز کردن اولین سفارش (`59d0cc75-a56d-4b02-bc9e-6384ca63c56b`)، باز کردن دیالوگ فاکتور: عنوان «فاکتور فروش»، نام «فروشگاه دیجی بیت شاپ» (بدون «فروشگاه آرینو»)، QR SVG، مبلغ به حروف و بدون سرریز افقی؛ خروجی `page.pdf` **۱ صفحهٔ A4** است. `/health/ready` کد `200`؛ `/orders/.../invoice` بدون ورود `302` به `/login`؛ CSS سرو‌شده شامل `.inv-sheet`؛ `journalctl` پنجره‌های web@green/web@blue/worker و nginx پنج دقیقهٔ اخیر بدون خطا.
  - rollback production پنل: `ln -sfn /srv/digibit/www/releases/backoffice/e09c7c2-20261221 /srv/digibit/www/backoffice/current && systemctl reload nginx`.

- **۲۱ دسامبر ۲۰۲۶: دارک‌مود صفحات ورود و ثبت‌نام و یکدست‌شدن فیلد تاریخ تولد (`d0b539c-20261221` API در staging و production).**
  - علت: صفحات مستقل `/login` و `/register` (بدون `_Layout`، با `Layout = null`) هیچ قاعدهٔ `.dark` برای اجزای `.auth-*` نداشتند؛ در نتیجه پس‌زمینه و کارت و فیلدها روشن می‌ماندند، در حالی که `persian-datepicker-element` قاعدهٔ `.dark persian-datepicker-element` داشت و در فرم ثبت‌نام تیره دیده می‌شد.
  - کد `main`: کامیت `d0b539c` (`fix(auth): add dark mode styles to login and register pages`): در `wwwroot/css/storefront.css` بلوک `.dark .auth-*` اضافه شد (پس‌زمینهٔ صفحه `#18181b`، کارت `#1f2937`، اینپوت‌ها `#374151` با حاشیهٔ `#4b5563` و متن `#f9fafb`، تب‌ها، لیبل‌ها، هشدارها، hint/debug/note/social و invalid) هماهنگ با پالت دارک سایت؛ در `<head>` صفحات `Login.cshtml` و `Register.cshtml` اسکریپت کوچک inline اضافه شد که در صورت `localStorage.theme === 'dark'` کلاس `dark` را قبل از رندر می‌گذارد (بدون فلش روشن). بدون مایگریشن.
  - آرتیفکت: `digibit-api-d0b539c-20261221.tar.gz` ۳۵٬۱۸۸٬۴۶۵ بایت، sha256 `ddc6832e7a5c2b9c1f662ca1cca558f4517cd9d7cb2f02331f4effbc1861b4d3`، `Digibit.Api.dll` sha256 `f1e41c7bbaa11817f308451fe0fadb20bdaac6d60833f9d4e3ecf2a2b526f57b` (۵٬۱۴۴٬۵۷۶ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh d0b539c-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `d0b539c-20261221` (قبلی `aa3bd11-20261221`).
  - استقرار production: بکاپ `prod-20261221-pre-d0b539c-20261221.sql.gz` ۱۹۱٬۰۹۱ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh d0b539c-20261221` ← `traffic -> green (8082)` و `healthy: d0b539c-20261221`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `d0b539c-20261221` و `current-blue` = `aa3bd11-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید staging و production با Playwright در حالت `localStorage.theme=dark`: در `/login` و `/register?mode=full` کلاس `dark` روی html هست و پس‌زمینهٔ body `rgb(24,24,27)`، کارت `rgb(31,41,55)`، اینپوت `rgb(55,65,81)` با متن `rgb(249,250,251)` و لیبل `rgb(209,213,219)` است؛ در staging روی `/register?step=details` (پس از ورود) متغیرهای datepicker برابر `--jdp-background=#374151`، `--jdp-input-border-color=#4b5563` و `--jdp-foreground=#f9fafb` و هم‌رنگ با بقیهٔ فیلدهاست؛ `/health/ready` کد `200` و `journalctl -u digibit-web@green -u digibit-worker -p err` سه دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh blue` ← `aa3bd11-20261221` و `ln -sfn /srv/digibit/api/releases/aa3bd11-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`.

- **۲۱ دسامبر ۲۰۲۶: رفع مسدود شدن دکمهٔ «انتخاب و خرید» توسط ویجت چت در موبایل (`aa3bd11-20261221` API در staging و production).**
  - علت: در موبایل `.chat-widget` با `inset-inline: 12px` تمام عرض پایین صفحه را می‌گرفت و با اینکه فقط لانچر دیده می‌شد، کلیک‌های نوار ثابت محصول (`.pdp-mobile-bar`) را می‌گرفت؛ همچنین لانچر ۵۲px روی قیمت نوار خرید می‌افتاد.
  - کد `main`: کامیت `aa3bd11` (`fix(chat): keep mobile widget clear of product buy bar`): در `wwwroot/css/chat-widget.css` به `.chat-widget` مقدار `pointer-events: none` و به `.chat-panel`/`.chat-prompt`/`.chat-launcher` مقدار `pointer-events: auto` داده شد؛ برای عرض‌های `<=1023px` روی صفحات دارای `.pdp-mobile-bar`، ویجت با `body:has(.pdp-mobile-bar) .chat-widget { inset-block-end: calc(69px + 12px + env(safe-area-inset-bottom, 0px)); }` بالای نوار خرید منتقل شد. بدون مایگریشن.
  - آرتیفکت: `digibit-api-aa3bd11-20261221.tar.gz` ۳۵٬۱۸۶٬۲۲۳ بایت، sha256 `818a825c2c3d0a5abd7ad8af90d5526a5f6e93a18b2ca2c7a40f25b775bd8bb5`، `Digibit.Api.dll` sha256 `825b5b6b9275b111bf2d307088bb7b16608ad316d988ca2e47ef3e9aa11cd74a` (۵٬۱۴۴٬۰۶۴ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh aa3bd11-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `aa3bd11-20261221` (قبلی `c367751-20261221`).
  - استقرار production: بکاپ `prod-20261221-pre-aa3bd11-20261221.sql.gz` ۱۸۸٬۷۰۴ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=6`؛ کپی محلی در `DevOps/backups/db/`؛ `digibit-deploy-api.sh aa3bd11-20261221` ← `traffic -> blue (8080)` و `healthy: aa3bd11-20261221`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `aa3bd11-20261221` و `current-green` = `c367751-20261221` (rollback). پنل‌ها دست‌نخورده‌اند.
  - تأیید production با Playwright در ویوپورت موبایل ۳۹۰×۸۴۴ روی صفحهٔ محصول: مرکز دکمهٔ «انتخاب و خرید» به `A.pdp-mobile-cta` می‌رسد و کلیک روی آن `#seller-choice` را باز و صفحه را اسکرول می‌کند؛ قیمت نوار خرید هم قابل لمس است؛ لانچر از `y=780` به `y=711` (بالای نوار با `top=775`) منتقل و بدون هم‌پوشانی با قیمت شد؛ کلیک لانچر پنل چت را باز می‌کند؛ CSS سرو‌شده قواعد جدید را دارد؛ `/health/ready` کد `200` و `journalctl -u digibit-web@blue -u digibit-worker -p err` سه دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh green` ← `c367751-20261221` و `ln -sfn /srv/digibit/api/releases/c367751-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`.

- **۲۱ دسامبر ۲۰۲۶: پیامک ثبت سفارش پس از پرداخت موفق و ثبت قالب SMS.ir (`c367751-20261221` API در staging و production).**
  - قالب SMS.ir در `app.sms.ir` (برنامه‌نویسان ← قالب‌های ارسال سریع) با عنوان «ثبت سفارش و پرداخت موفق»، دستهٔ «وضعیت سفارش» و شناسهٔ `535763` ثبت و تایید شد. ارسال اول با متغیر `#LINK#` رد شد («متغیر لینک مورد تایید نمی‌باشد...») و با دامنهٔ ثابت `https://digibitshop.ir/orders/track/#ORDERID#` ویرایش و دوباره ارسال شد. متن نهایی قالب: `#NAME# عزیز، سفارش #ORDER_NUMBER# با موفقیت ثبت شد. از خرید شما سپاسگزاریم. مشاهده سفارش: https://digibitshop.ir/orders/track/#ORDERID#` (قالب ۳ پیامکی؛ متغیرها: `NAME`، `ORDER_NUMBER`، `ORDERID`).
  - کد `main`: کامیت `c367751` (`feat(orders): send registration sms after payment is verified`): `OrderSmsNotifier` یک ردیف `OutboxMessages` از نوع `order-sms` را در همان تراکنش Paid شدن سفارش اضافه می‌کند (مسیرهای `PaymentService.VerifyAsync`، `PaymentReconciliationService` هنگام تایید استعلام و endpoint پرداخت دستی ادمین)؛ فقط گذار `PendingPayment` به `Paid` پیام می‌سازد تا callback تکراری پیامک دوم نسازد. `CompositeOutboxSender` این نوع را به `ISmsSender.SendOrderPlacedAsync` می‌دهد و `SmsGateway` برای SMS.ir با `templateId=535763` (از `Sms:OrderTemplateId` در `/srv/digibit/api/.env`) پارامترهای `NAME`/`ORDER_NUMBER`/`ORDERID` را به `/v1/send/verify` می‌فرستد؛ برای کاوه‌نگار یا نبود شناسهٔ قالب، متن رندرشده را از مسیر عادی می‌فرستد. بدون مایگریشن.
  - تست‌ها: تست‌های هدفمند پرداخت/سفارش/SMS در Release **۵/۵** سبز (`Callback_MarksOrderPaid_AndQueuesOneOrderSms`، `InquiryPaid_VerifiesAndPaysOrder`، `InquiryVerified_MarksPaid_WithoutSecondVerify`، `ManualPayment_MarksOrderPaid_AndKeepsItRefundable`، `SmsGateway_SendsOrderSmsWithSmsIrTemplateAndKavenegarFallback`)؛ تست‌های قدیمی SMS در اجرای Debug **۹/۹** سبز بودند.
  - آرتیفکت: `digibit-api-c367751-20261221.tar.gz` ۳۵٬۱۸۵٬۳۱۰ بایت، sha256 `ca1ea1c8b8e0b4ed957d078f9842c10aeb208fbf64d8d82578d4c8f1152a14f1`، `Digibit.Api.dll` sha256 `17077707d8399b08aac0cac05ba714a6a562b0306e8c63934c8169a002574b16` (۵٬۱۴۴٬۰۶۴ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh c367751-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `c367751-20261221` (قبلی `ce6df92-20261221`)؛ `/health/ready` کد `200` و لاگ خطای staging سه دقیقهٔ اخیر خالی بود.
  - استقرار production: بکاپ `prod-20261221-pre-c367751-20261221.sql.gz` ۱۸۷٬۵۶۹ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 3s tables=49 users=5`؛ کپی محلی در `DevOps/backups/db/`؛ کلید `Sms__OrderTemplateId=535763` به `/srv/digibit/api/.env` اضافه شد (worker هم از همان فایل می‌خواند)؛ `digibit-deploy-api.sh c367751-20261221` ← `traffic -> green (8082)` و `healthy: c367751-20261221`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `c367751-20261221` و `current-blue` = `ce6df92-20261221` (rollback). پنل‌ها دست‌نخورده‌اند (production `e09c7c2-20261221`، staging `32cedde-20261221`).
  - تأیید production: `/health/ready` کد `200`؛ `digibit-web@green`، `digibit-web@blue` و `digibit-worker` فعال؛ `journalctl -u digibit-web@green -u digibit-worker -p err` سه دقیقهٔ اخیر خالی. ارسال واقعی پیامک با یک سفارش پرداخت‌شدهٔ واقعی هنوز آزمایش نشده و در اولین خرید قابل مشاهده است.
  - rollback production: `digibit-switch-api.sh blue` ← `ce6df92-20261221` و `ln -sfn /srv/digibit/api/releases/ce6df92-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (کلید `Sms__OrderTemplateId` در `.env` برای کد قبلی بی‌اثر است؛ در صورت نیاز حذف شود).

- **۲۱ دسامبر ۲۰۲۶: استقرار production همهٔ تغییرات استورفرانت از جمله Nice Select، فاکتور و پرداخت (`ce6df92-20261221`، فقط API production).**
  - کد `main` تا `ce6df92`: شامل `5baab9b` (بارگذاری Nice Select 2 در FAQ/جستجو/تیکت‌ها)، `674537e` و `8ad4b5b` (صفحهٔ فاکتور و حذف تکرار شهر)، `b9d93ce` (برداشتن ریت‌لیمیت/کول‌داون فقط در Staging؛ در production بی‌اثر است چون شرط `IsStaging` است)، `d51cc7d` (وسط‌چین‌شدن متن سلکت‌ها)، `c922dea` (حذف فاصلهٔ خالی لیبل تا سلکت) و `ce6df92` (لینک «چاپ فاکتور» در صفحهٔ پرداخت موفق). بدون مایگریشن جدید.
  - بکاپ پیش از استقرار: `prod-20261221-pre-ce6df92-20261221.sql.gz` ۱۸۶٬۶۵۷ بایت؛ `gzip -t` سالم و `/usr/local/sbin/digibit-restore-test.sh` ← `restore ok: 2s tables=49 users=5`؛ کپی محلی در `DevOps/backups/db/`.
  - آرتیفکت: همان آرتیفکت تأییدشدهٔ staging با نام `digibit-staging-ce6df92-20261221.tar.gz` (۳۵٬۱۸۱٬۸۶۲ بایت، sha256 `69cd6581acdf784f18fd65aa0559479dfa63b88540d8363c6f61a8b38f8aa6b9`، `Digibit.Api.dll` sha256 `9b76c6f48cd3a95d72b4bc8606f9bb6f26cacd768b1c5018ae30b4c09e64b597` با ۵٬۱۳۷٬۹۲۰ بایت، بدون `jwt-keys.json`) به `/tmp/digibit-api-ce6df92-20261221.tar.gz` آپلود شد و sha256 روی سرور قبل از استقرار تأیید شد.
  - استقرار production: `digibit-deploy-api.sh ce6df92-20261221` ← `traffic -> blue (8080)` و `healthy: ce6df92-20261221`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `ce6df92-20261221` و `current-green` = `97d970e-20261221` (rollback). پنل production دست‌نخورده روی `e09c7c2-20261221` است؛ پنل staging روی `32cedde-20261221`.
  - تأیید production: `/health/ready` روی هر دو پورت `8080` و `8082` و دامنه `200`؛ `/faq` و `/products` شامل `nice-select2.js` و CSS سروشده شامل قواعد `nice-select.nice-select` و `select.hidden-select`؛ `journalctl -u digibit-web@blue -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh green` ← `97d970e-20261221` و `ln -sfn /srv/digibit/api/releases/97d970e-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن).

- **۲۱ دسامبر ۲۰۲۶: دکمهٔ «چاپ فاکتور» در صفحهٔ پرداخت موفق و چاپ تک‌صفحه‌ای فاکتور پنل ادمین (`ce6df92-20261221` API و `32cedde-20261221` پنل، فقط staging).**
  - بک‌اند (`main`: `ce6df92` روی `c922dea`): در `Pages/Payment/Callback.cshtml` دکمهٔ `onclick="window.print()"` با متن «چاپ رسید» حذف و با لینک «چاپ فاکتور» به `/orders/{ReceiptOrderId}/invoice` در تب جدید جایگزین شد؛ زیرعنوان موفقیت «فاکتور سفارش شما آماده است.» شد. خلاصهٔ پرداخت (شمارهٔ سفارش، مبلغ، تاریخ، کد پیگیری بانکی، درگاه و وضعیت) سر جایش ماند. تست‌های `Receipt_is_printable_and_carries_the_key_figures` و `Callback_verified_renders_a_receipt_for_an_anonymous_device` به‌روزرسانی شدند.
  - پنل ادمین (`main`: `32cedde` روی `1cc7e15`): در `src/styles/tailwind.css` قوانین چاپ فاکتور به‌جای `visibility: hidden` (که ارتفاع صفحهٔ پشت را نگه می‌داشت و PDF سه‌صفحه‌ای می‌ساخت) فقط گره‌های غیرفاکتور و غیرحاوی فاکتور را با `display: none` حذف می‌کنند و ماسک/دیالوگ/محتوای PrimeNG را به جریان عادی برمی‌گردانند. مستند `src/docs/Orders.mdx` هم به‌روزرسانی شد.
  - آرتیفکت‌ها: API `digibit-staging-ce6df92-20261221.tar.gz` ۳۵٬۱۸۱٬۸۶۲ بایت، sha256 `69cd6581acdf784f18fd65aa0559479dfa63b88540d8363c6f61a8b38f8aa6b9`، `Digibit.Api.dll` sha256 `9b76c6f48cd3a95d72b4bc8606f9bb6f26cacd768b1c5018ae30b4c09e64b597` (۵٬۱۳۷٬۹۲۰ بایت)؛ پنل `digibit-admin-staging-32cedde-20261221.tar.gz` ۱٬۵۴۱٬۹۲۰ بایت، sha256 `ceec47510f5c93f7f719bac057ba5ab712d54420741bd511686aed4d841eaa76`.
  - استقرار staging: API با `deploy-staging.sh ce6df92-20261221` ← `staging healthy`؛ پنل با `deploy-admin-staging.sh 32cedde-20261221` ← `staging panel deployed`. اکنون `/srv/digibit/staging/current` = `ce6df92-20261221` و `/srv/digibit/staging/www/backoffice/current` = `32cedde-20261221`. production دست‌نخورده است (API روی `97d970e-20261221` و پنل روی `e09c7c2-20261221`).
  - تست‌ها: `StorefrontPaymentTests` کامل **۵۱/۵۱** سبز (شامل ۹ تست هدفمند فاکتور/کلمات/رسید)؛ تست‌های `order-invoice.spec.ts` و `order-detail.spec.ts` **۳۶/۳۶** سبز و `npm run build` سبز.
  - تأیید staging با Playwright: صفحهٔ callback پرداخت موفق staging با Authority واقعی (`/payment/callback?...&Status=OK`) کد ۲۰۰ داد، «چاپ فاکتور» دارد، «چاپ رسید» ندارد و لینک `/orders/{id}/invoice` با `target="_blank"` است. صفحهٔ فاکتور مشتری پس از ورود OTP رندر شد (فروشگاه دیجی بیت شاپ، QR واقعی، بدون سرریز افقی) و PDF آن **۱ صفحهٔ A4** است. فاکتور دیالوگ پنل ادمین staging با `page.pdf` سابقاً **۳ صفحه** بود و اکنون **۱ صفحه** است؛ تصویر صفحهٔ اول PDF سالم و کامل است. `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback staging: API `ln -sfn /srv/digibit/staging/releases/c922dea-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل `ln -sfn /srv/digibit/staging/www/backoffice/releases/1cc7e15-20261221 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۲۱ دسامبر ۲۰۲۶: حذف فاصلهٔ خالی بین لیبل و سلکت‌های Nice Select در آدرس و checkout (`c922dea-20261221`، فقط staging).**
  - علت: `<select>` اصلی که Nice Select 2 مخفی می‌کند (`hidden-select`) همچنان `inline-block` بود و بالای wrapper یک line box خالی هم‌اندازه line-height می‌ساخت؛ فاصلهٔ لیبل «استان/شهر» تا سلکت در آدرس ۳۰px و در checkout ۲۸px می‌شد.
  - کد `main`: کامیت `c922dea` (`fix(storefront): remove hidden select gap above nice select`): قاعده `select.hidden-select { position: absolute; pointer-events: none; }` به `wwwroot/css/storefront.css` اضافه شد تا select مخفی از جریان layout خارج شود و فاصله به ۴px (فقط margin لیبل) برسد؛ قاعدهٔ `.nice-select.nice-select { padding-block: 0; }` از `d51cc7d` هم سر جایش است. production دست‌نخورده است.
  - آرتیفکت: `digibit-staging-c922dea-20261221.tar.gz` ۳۵٬۱۸۲٬۰۶۳ بایت، sha256 `af3c3a62636d27e822cb502706cc27bb55638e0430ec1679489319f640fd131f`، `Digibit.Api.dll` sha256 `21e5466b9ba58a86b8633d1597cbd21e3f74864a581e0b295044ab7f89b1359e` (۵٬۱۳۵٬۸۷۲ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh c922dea-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `c922dea-20261221` (نسخهٔ قبلی `d51cc7d-20261221` برای rollback موجود است). پنل staging روی `1cc7e15-20261221` می‌ماند. production دست‌نخورده روی `97d970e-20261221` است.
  - تأیید staging با Playwright: در `/profile/addresses?new=true` فاصلهٔ label-bottom تا select-top از ۳۰px به ۴px و در `/checkout` از ۲۸px به ۴px رسید؛ `position` سلکت مخفی `absolute` و padding بالا/پایین سلکت‌ها `0px` است؛ CSS سرو‌شده قاعدهٔ `select.hidden-select` را دارد؛ `/health/ready` کد `200` و `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی بود.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/d51cc7d-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: وسط‌چین‌شدن متن سلکت‌های Nice Select در فرم آدرس (`d51cc7d-20261221`، فقط staging).**
  - علت: Nice Select 2 کلاس‌های `<select>` اصلی را روی wrapper کپی می‌کند؛ در صفحه آدرس کلاس `py-2.5` هم روی `.nice-select` می‌آمد و چون در انتهای `storefront.css` (بعد از `.nice-select`) تعریف شده بود `padding-block` را ۱۰px می‌کرد؛ متن داخل سلکت به پایین می‌افتاد و نسبت به فلش وسط نبود.
  - کد `main`: کامیت `d51cc7d` (`fix(storefront): center nice select text in address selects`): قاعده `.nice-select.nice-select { padding-block: 0; }` به `wwwroot/css/storefront.css` اضافه شد تا با specificity بیشتر جلوی utility کپی‌شده را بگیرد. production دست‌نخورده است.
  - آرتیفکت: `digibit-staging-d51cc7d-20261221.tar.gz` ۳۵٬۱۸۱٬۹۶۹ بایت، sha256 `51008b95b7f9334a9dcf95cc97f6dd08f7e92242f55028295d7fae73efa8a6e4`، `Digibit.Api.dll` sha256 `a4623cb212e953955f4bb00d22f4b4eca008f0cddbe41cfdfb8a3a06b6eff65a` (۵٬۱۳۵٬۸۷۲ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh d51cc7d-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `d51cc7d-20261221` (نسخهٔ قبلی `8ad4b5b-20261221` برای rollback موجود است). پنل staging روی `1cc7e15-20261221` می‌ماند. production دست‌نخورده روی `97d970e-20261221` است.
  - تأیید staging با Playwright روی `/profile/addresses?new=true` پس از انتخاب فارس/شیراز: `paddingTop`/`paddingBottom` برابر `0px`، مرکز متن `305.5px` و مرکز باکس `306px` (پیش‌تر متن ۱۰px پایین‌تر بود)؛ CSS سرو‌شده قاعدهٔ `nice-select.nice-select` را دارد؛ `/health/ready` کد `200` و `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی بود.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/8ad4b5b-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: بازطراحی فاکتور فروش شبیه رفرنس پنل فروشنده در فروشگاه و پنل ادمین (`8ad4b5b-20261221` API و `1cc7e15-20261221` پنل، فقط staging).**
  - بک‌اند (`main`: `674537e` و `8ad4b5b`): صفحه مستقل `/orders/{id:guid}/invoice` با مدل `InvoiceModel` و `Invoice.cshtml` اضافه شد؛ فاکتور با سربرگ «فروشگاه دیجی بیت شاپ»، شماره/تاریخ/زمان فاکتور، بلوک فروشنده و مشتری، جدول اقلام با تصویر و کد، جمع کل/تخفیف/هزینه ارسال/مبلغ قابل پرداخت، QR واقعی پیگیری سفارش (بسته `QRCoder 1.10.0`، PNG data URI به `/orders/track/{id}`)، مبلغ به حروف با `PersianNumberWords` و `Fa.Time`، و دکمه‌های «چاپ فاکتور»/«دانلود PDF» با استایل چاپ A4 رندر می‌شود. دکمه‌های «دریافت فاکتور» در `OrderDetail` و «چاپ فاکتور» در `Track` حالا به همین صفحه در تب جدید لینک‌اند. تست جدید `Invoice_page_renders_the_designed_sheet_with_qr_words_and_print_actions` و `PersianNumberWordsTests` سبز شدند (۷/۷ در اجرای هدفمند). رسید پرداخت در `Payment/Callback` دست‌نخورده ماند چون رسید است نه فاکتور.
  - پنل ادمین (`main`: `45728a1` و `1cc7e15`): کامپوننت `OrderInvoice` با همان طراحی بازنویسی شد (سربرگ فروشگاه، مشخصات فاکتور، فروشنده/مشتری، جدول اقلام، جمع‌ها، QR با بسته `qrcode 1.5.4` و `@types/qrcode`، مبلغ به حروف، مهر لغو/مرجوع). نام فروشگاه «فروشگاه دیجی بیت شاپ»، نگاشت `zarinpal` به «زرین‌پال» و حذف تکرار شهر در آدرس اضافه شد. `npm run build` سبز و تست‌های `order-invoice.spec.ts` **۱۲/۱۲** با پوشش شاخه‌ها ۷۴٪ سبز شدند.
  - آرتیفکت‌ها: API `digibit-staging-8ad4b5b-20261221.tar.gz` ۳۵٬۱۸۱٬۶۷۹ بایت، sha256 `b313371796cd0292b1fc716a47e9bc1e82d63158b4d193429e4e43260d17f957`، `Digibit.Api.dll` sha256 `0cbeed277158ae483cc2db4f469d42a48bae32278ac296d66accae2e59b0d45` (۵٬۱۳۷٬۹۲۰ بایت)؛ پنل `digibit-admin-staging-1cc7e15-20261221.tar.gz` ۱٬۵۴۱٬۸۲۲ بایت، sha256 `f1af77437fedba4cfb684e373dbab55e17fab8517df2fb53dc18db1b7bcbf7bf` (`main-JURTUIB3.js` ۱۸۶٬۳۴۰ بایت).
  - استقرار staging: API با `deploy-staging.sh 8ad4b5b-20261221` ← `staging healthy`؛ پنل staging با `deploy-admin-staging.sh 1cc7e15-20261221` ← `staging panel deployed`؛ اکنون `/srv/digibit/staging/current` = `8ad4b5b-20261221` و `/srv/digibit/staging/www/backoffice/current` = `1cc7e15-20261221`. production دست‌نخورده است (API روی `97d970e-20261221`).
  - تأیید staging: صفحه فاکتور مشتری روی `https://staging.digibitshop.ir/orders/c517b094-1dbf-401c-927e-7fd168b0eb2d/invoice` (پس از ورود با شماره مالک) با شیت سفید ۹۲۸px، QR واقعی ۴۵۰×۴۵۰، مبلغ به حروف «چهارصد و هشتاد هزار تومان»، دکمه‌های چاپ/PDF و بدون سرریز افقی رندر شد؛ فاکتور پنل staging با Playwright روی همان سفارش بررسی شد: نام «فروشگاه دیجی بیت شاپ»، «زرین‌پال»، آدرس بدون تکرار شهر، QR SVG و مبلغ به حروف درست، بدون خطای کنسول؛ `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback staging: API `ln -sfn /srv/digibit/staging/releases/b9d93ce-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل `ln -sfn /srv/digibit/staging/www/backoffice/releases/e09c7c2-20261221 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۲۱ دسامبر ۲۰۲۶: برداشتن ریت‌لیمیت ورود و کول‌داون OTP روی staging (`b9d93ce-20261221`، فقط staging).**
  - کد `main`: کامیت `b9d93ce` (`fix(auth): skip auth rate limit and otp cooldown on staging`): در `Program.cs` سیاست ریت‌لیمیت `auth` وقتی محیط `Staging` است `RateLimitPartition.GetNoLimiter` برمی‌گرداند (در production و سایر محیط‌ها همان سقف `RateLimit:AuthPermitLimit` هر دقیقه سر جایش است)؛ در `OtpService.SendAsync` شرط کول‌داون ۱۲۰ثانیه‌ای ارسال مجدد کد برای محیط `Staging` کنار گذاشته شد تا تستر بلافاصله کد تازه بگیرد. تست جدید `Staging_allows_repeated_otp_sends_without_the_auth_rate_limit_or_cooldown` اضافه شد و تست‌های هدفمند مرتبط **۵/۵** سبز شدند.
  - آرتیفکت: `digibit-staging-b9d93ce-20261221.tar.gz` ۳۵٬۱۸۱٬۸۹۸ بایت، sha256 `82498290f7c3bb1ba4d98d77ddc2c941cc80d6df8348a7a6718d6d70b6b10345`، `Digibit.Api.dll` sha256 `088126bd67c1a476ed569797696feb69fe983aa96ec634297019fce02d72e82b` (۵٬۱۳۶٬۳۸۴ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh b9d93ce-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `b9d93ce-20261221` (نسخهٔ قبلی `5baab9b-20261221` برای rollback موجود است). این استقرار از `main` ساخته شد و کامیت `674537e` (صفحهٔ فاکتور چاپی سفارش) را هم شامل می‌شود. production دست‌نخورده روی `97d970e-20261221` است.
  - تأیید staging: دو درخواست متوالی `POST /api/v1/auth/otp/send` با یک شماره هر دو `200` برگرداندند (پیش‌تر درخواست دوم `429` با «درخواست کد زودتر از موعد مجاز نیست» می‌داد)؛ `/health/ready` کد `200` و `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی بود.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/5baab9b-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: بارگذاری Nice Select 2 در همهٔ صفحات دارای سلکت استورفرانت (`5baab9b-20261221`، فقط staging).**
  - کد `main`: کامیت `5baab9b` (`fix(storefront): load nice select on faq, search and tickets`): پرچم `ViewData["NiceSelect"]` به `Pages/Faq.cshtml`، `Pages/Search.cshtml` و `Pages/Profile/Tickets.cshtml` اضافه شد تا فایل‌های Nice Select 2 روی این صفحه‌ها هم لود شوند (پیش‌تر فقط Checkout، Category، Products، Profile/Addresses و Profile/Orders این پرچم را داشتند). در `storefront.css` فلش SVG دستی FAQ هنگام فعال بودن `.nice-select` مخفی شد و ابعاد/پدینگ دراپ‌داون با فیلدهای FAQ یکدست شد؛ `faq-field:not(.hidden-select)` و `ticket-modal-field select:not(.hidden-select)` هم مانع اشغال فضا توسط select مخفی‌شده می‌شوند.
  - تست‌ها: `dotnet test` هدفمند FAQ و جستجو **۳/۳** سبز؛ publish نسخهٔ Release سبز. job تست GitHub Actions برای این push و pushهای اخیر به‌دلیل خطای Billing/Spending limit حساب اجرا نشد و استقرار staging دستی انجام شد.
  - آرتیفکت: `digibit-staging-5baab9b-20261221.tar.gz` ۳۴٬۸۳۶٬۳۸۰ بایت، sha256 `bcdece8cd0a4f6491c6693d94451223f4787ee57a3704f59a0b33dfdffa11e88`، `Digibit.Api.dll` sha256 `5273e7691df6bc3151b0ef1908439d0d4559f3586c278f2d6f8f06d860928942` (۵٬۱۰۸٬۷۳۶ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh 5baab9b-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `5baab9b-20261221` (نسخهٔ قبلی `97d970e-20261221` برای rollback موجود است). production دست‌نخورده روی `97d970e-20261221` است.
  - تأیید staging: `/faq` و `/search?q=موبایل` هر دو ۲۰۰ و شامل `nice-select2.js` و `nice-select2.css`؛ CSS سرو‌شده قواعد `faq-select-wrap:has(.nice-select)` و `faq-field:not(.hidden-select)` را دارد؛ `/health/ready` ۲۰۰ و `journalctl -u digibit-api-staging -p err` سه دقیقهٔ اخیر خالی بود.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/97d970e-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: افزودن قوانین کامل تأییدشده به صفحه بازطراحی‌شده «شرایط و رویه بازگرداندن کالا» (`97d970e-20261221`، staging و production).**
  - کد `main`: کامیت `97d970e` (`feat(content): include approved return rules in redesigned page`): همهٔ بخش‌های تأییدشدهٔ صفحهٔ قدیمی داخل قالب کارتی `.rp-*` برگشتند: سربرگ با عنوان و زیرعنوان رفرنس + متن ابتدایی؛ کارت «مراحل بازگرداندن کالا» با ۵ گام کامل (شامل شمارهٔ تماس داینامیک)؛ کارت «شرایط بازگرداندن کالا» با سه زیربخش «چه کالاهایی قابل مرجوعی هستند؟» (۵ مورد)، «شرایط کالای مرجوعی» (۷ مورد) و «چه کالاهایی مرجوع نمی‌شوند؟» (۵ مورد)؛ کارت «هزینه ارسال، بازگشت وجه و مهلت‌ها» با هزینه ارسال برگشت، زمان بازگشت وجه، کد تخفیف، مهلت ۲۴ ساعته مغایرت/آسیب و گارانتی بعد از ۷ روز کاری؛ کارت «پرسش‌های متداول» با ۵ پرسش و پاسخ؛ کارت «راه‌های ارتباطی» با تلفن/ایمیل/آدرس داینامیک و چت آنلاین؛ دکمه CTA به `/profile/tickets`. استایل‌های `.rp-lead`، `.rp-subsection`، `.rp-subheading`، `.rp-bullets`، `.rp-text` و `.rp-faq*` به `storefront.css` اضافه شد؛ `TermsPageTests` به‌روز و **۵/۵** سبز.
  - آرتیفکت: `digibit-staging-97d970e-20261221.tar.gz` ۳۴٬۸۳۶٬۲۴۲ بایت، sha256 `02c3b95273c262e31121eece988de9d6b19d1067fc76af1b3ec2620d46c94739`، `Digibit.Api.dll` sha256 `ac6817972eb4401c9137b99f71e1f4a0e632a8efc9ad2c3dc06c22b122b14d83` (۵٬۱۱۰٬۲۷۲ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh 97d970e-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `97d970e-20261221` (نسخهٔ قبلی `1b2a00b-20261221` برای rollback موجود است).
  - استقرار production (پس از تأیید مالک): بکاپ `prod-20261221-pre-97d970e-20261221.sql.gz` (۱۸۴٬۹۹۵ بایت؛ کپی محلی در `DevOps/backups/db/`) با `gzip -t` سالم و `restore-test.sh` ← `restore ok: 2s tables=49 users=5`؛ همان آرتیفکت با sha256 تأییدشده آپلود و `deploy-api.sh 97d970e-20261221` ← `traffic -> green (8082)` و `healthy`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `97d970e-20261221` و `current-blue` = `656c765-20261221` (rollback).
  - تأیید staging با Playwright دسکتاپ ۱۴۴۰ و موبایل ۳۹۰ روی `https://staging.digibitshop.ir/page/return-procedure`: ۵ کارت، ۵ گام، ۹ مورد چک‌لیست، ۱۰ مورد بولت، ۵ پرسش متداول؛ همهٔ بخش‌های قوانین (قابل مرجوعی، شرایط، مرجوع نمی‌شوند، هزینه ارسال، بازگشت وجه، مهلت ۲۴ ساعته، گارانتی بعد از ۷ روز، کد تخفیف) در متن حاضرند؛ تلفن `۰۹۳۹۹۲۰۱۶۸۴`، ایمیل `digibitshop.ir@gmail.com` و آدرس شیراز دیده می‌شوند؛ CTA «شروع فرآیند بازگرداندن کالا» با لینک `/profile/tickets`؛ سرریز افقی صفر در دسکتاپ و موبایل؛ `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - تأیید production: `/health/ready` سبز؛ `https://digibitshop.ir/page/return-procedure` با ۵ کارت، ۵ گام، ۹ چک‌لیست، ۱۰ بولت و ۵ پرسش متداول رندر شد؛ همهٔ بخش‌های قوانین حاضرند؛ تلفن `۰۹۳۹۹۲۰۱۶۸۴` (`tel:09399201684`)، ایمیل `digibitshop.ir@gmail.com`، آدرس شیراز و CTA «شروع فرآیند بازگرداندن کالا» به `/profile/tickets`؛ بدون سرریز افقی؛ `journalctl -u digibit-web@green -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh blue` ← `656c765-20261221` و `ln -sfn /srv/digibit/api/releases/656c765-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ rollback staging: `ln -sfn /srv/digibit/staging/releases/1b2a00b-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: بازطراحی صفحه «شرایط و رویه بازگرداندن کالا» شبیه رفرنس Arino (`1b2a00b-20261221`، فقط staging).**
  - کد `main`: کامیت `1b2a00b` (`feat(content): restyle return procedure page after Arino reference`): `_ReturnProcedurePage.cshtml` با ساختار سه‌کارتی بازنویسی شد (کارت «مراحل بازگرداندن کالا» با ۴ گام شماره‌دار، کارت «شرایط بازگرداندن کالا» با ۶ مورد چک‌لیست، کارت «راه‌های ارتباطی» با گرید ۲×۲ تلفن/ایمیل/آدرس/چت آنلاین و دکمه نارنجی «شروع فرآیند بازگرداندن کالا» به `/profile/tickets`)؛ عنوان صفحه «شرایط و رویه بازگرداندن کالا» و زیرعنوان مربوط به رفرنس است. تلفن، ایمیل و آدرس از `StoreSettings` (از طریق `ShopAsync`) خوانده می‌شوند و لینک `tel:`/`mailto:`/`/?chat=open` دارند. استایل‌های `.rp-*` با کانتینر `80rem`، حالت تاریک و چیدمان تک‌ستونه موبایل به `wwwroot/css/storefront.css` اضافه شد؛ `TermsPageTests` به‌روز و **۵/۵** سبز شد.
  - داده staging: برای هماهنگی پیش‌نمایش با production، `StoreEmail` و `StoreAddress` در `digibit_staging` به `digibitshop.ir@gmail.com` و `فارس، شیراز، خیابان حاج مکتبی ۱، فروشگاه دیجی بیت` به‌روزرسانی شد (`StorePhone` از قبل `09399201684` بود).
  - آرتیفکت: `digibit-staging-1b2a00b-20261221.tar.gz` ۳۴٬۸۳۳٬۵۶۱ بایت، sha256 `19fa2cb3e821a728de0b9082a638f9498c2d4acabdbcffdb72e67a2dd9ee3263`، `Digibit.Api.dll` sha256 `65ed0b15216f7fa0282343ffb1239837718a0233552c6570d7deea8d9617b539` (۵٬۰۸۲٬۶۲۴ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh 1b2a00b-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `1b2a00b-20261221` (نسخهٔ قبلی `656c765-20261221` برای rollback موجود است). production دست‌نخورده روی `656c765-20261221` (blue) است.
  - تأیید staging با Playwright دسکتاپ ۱۴۴۰ و موبایل ۳۹۰ روی `https://staging.digibitshop.ir/page/return-procedure`: عنوان و زیرعنوان درست، ۳ کارت، ۴ گام، ۶ چک‌لیست، کارت تماس با تلفن `۰۹۳۹۹۲۰۱۶۸۴` و `tel:09399201684`، ایمیل `digibitshop.ir@gmail.com`، آدرس شیراز و لینک چت `/?chat=open`؛ دکمه CTA متن «شروع فرآیند بازگرداندن کالا» و لینک `/profile/tickets`؛ کانتینر `1280px` و کارت `1256px`؛ سرریز افقی صفر در هر دو اندازه؛ شمارهٔ قدیمی دیده نشد؛ `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/656c765-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: بازطراحی صفحه محصول شبیه رفرنس Arino بدون بخش «دیگر فروشندگان» (`656c765-20261221`، staging و production).**
  - کد `main`: کامیت‌های `0074dd5` و `656c765`: `Pages/Product.cshtml` با ساختار جدید `.pdp-*` بازنویسی شد (کارت اصلی سه‌ستونه با گالری راست، اطلاعات وسط و جعبه خرید چپ؛ نوار ۵ خدمت تمام‌عرض با «پرداخت امن آنلاین» به‌جای «پرداخت در محل» چون فروشگاه پرداخت در محل ندارد؛ نوار تب‌های خاکستری با تب‌های توضیحات/مشخصات/نظرات/پرسش و پاسخ؛ نشان دایره‌ای تخفیف، لوگوی برند، دکمه‌های علاقه‌مندی/کپی لینک/بزرگ‌نمایی، گالری با thumbnail، انتخاب واریانت، تعداد و افزودن به سبد، فرم نظرات و بخش کالاهای مشابه حفظ شد). استایل‌های scoped در `wwwroot/css/storefront.css` اضافه شد و کانتینر صفحه محصول به `80rem` محدود شد تا تناسب ستون‌ها به رفرنس نزدیک باشد. در `storefront.js` نشان تخفیف، برچسب رنگ، SKU بدون تکرار «کد کالا:» و کلاس وضعیت موجودی هنگام تغییر واریانت به‌روز می‌شوند.
  - تست‌ها: `node --check` روی `storefront.js` سبز؛ `ProductImageRenderTests` **۱۰/۱۰** (شامل تست جدید `Product_page_uses_arino_reference_layout_without_other_sellers`)، تست‌های `Product_page_render`/`Approved_reviews_are_ssr`/`Product_page_jsonld` **۳/۳** و `U13_RelatedProductsFillThreeFromParentWhenLeafIsSmall` **۱/۱** سبز. در این تغییر هیچ بخش «دیگر فروشندگان» (`otherSeller`) در صفحه نیست.
  - آرتیفکت: `digibit-staging-656c765-20261221.tar.gz` ۳۴٬۸۳۱٬۴۶۹ بایت، sha256 `e61a418e9f040fb8abcb662119c13384497f6edbe536b0a85e65d64ce7439948`، `Digibit.Api.dll` sha256 `4b6b7a58034c7c184bd142294c084c40711290a9c494a8074c4a3350a5659223` (۵٬۰۸۴٬۶۷۲ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh 656c765-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `656c765-20261221` (نسخهٔ قبلی `03c3ad8-20261221` برای rollback موجود است).
  - استقرار production (پس از تأیید مالک): بکاپ `prod-20261221-pre-656c765-20261221.sql.gz` (۱۸۴٬۵۶۹ بایت؛ کپی محلی در `DevOps/backups/db/`) با `gzip -t` سالم و `restore-test.sh` ← `restore ok: 2s tables=49 users=5`؛ همان آرتیفکت با sha256 تأییدشده آپلود و `deploy-api.sh 656c765-20261221` ← `traffic -> blue (8080)` و `healthy`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `656c765-20261221` و `current-green` = `03c3ad8-20261221` (rollback).
  - تأیید staging با Playwright روی `https://staging.digibitshop.ir/product/baseus-cajy000101-lightning-cable` و `.../product/mhsvl-sfarshy-ba-yk-varyant`: در دسکتاپ ۱۴۴۰ کانتینر `1280px`، کارت `1256px`، گالری `365px`، جعبه خرید `456px`، هر ۵ خدمت و بدون «دیگر فروشندگان»؛ در موبایل ۳۹۰ سرریز افقی صفر و ستون‌ها تک‌ستونه‌اند؛ کلیک «تصویر بعدی» تصویر را عوض کرد؛ کلیک روی واریانت «قرمز» برچسب رنگ/قیمت را به‌روز و نشان تخفیف و قیمت قبلی را مخفی کرد؛ تب «مشخصات کالا» پنل درست را باز کرد؛ `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - تأیید production: `/health/ready` سبز؛ صفحهٔ محصول `https://digibitshop.ir/product/xp-product-8800g-wired-keyboard` با کلاس‌های `.pdp-*` رندر شد (کارت `1256px`، جعبه خرید `456px`، ۵ خدمت، تب پرسش و پاسخ، بدون «دیگر فروشندگان»)؛ CSS سرو‌شده قاعدهٔ `max-width: 80rem` و `.pdp-main-card` را دارد و JS سرو‌شده شامل منطق نشان تخفیف است؛ سرریز افقی منفی (بدون اسکرول افقی)؛ `journalctl -u digibit-web@blue -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh green` ← `03c3ad8-20261221` و `ln -sfn /srv/digibit/api/releases/03c3ad8-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ rollback staging: `ln -sfn /srv/digibit/staging/releases/03c3ad8-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: اصلاح اسلایدر صفحه محصول برای تصاویر دارای `srcset` (`03c3ad8-20261221`، staging و production).**
  - علت: تصویر اصلی محصولات WebP با `srcset` رندر می‌شود و `storefront.js` هنگام کلیک روی بندانگشتی یا فلش‌ها فقط `img.src` را عوض می‌کرد؛ مرورگر کاندیدای `srcset` را بر `src` ترجیح می‌دهد و تصویر قبلی روی صفحه می‌ماند (مثل محصول `baseus-cajy000101-lightning-cable` با دو تصویر).
  - کد `main`: کامیت `03c3ad8` (`fix(storefront): clear srcset when swapping product gallery image`): هِلپر `setGalleryImage` در `wwwroot/js/storefront.js` پیش از تغییر `src` ویژگی‌های `srcset` و `sizes` را حذف می‌کند و هر دو مسیر کلیک بندانگشتی و تغییر واریانت از آن استفاده می‌کنند؛ تست `Product_gallery_script_clears_srcset_before_swapping_the_main_image` به `ProductImageRenderTests` اضافه شد. `node --check` و `ProductImageRenderTests` **۹/۹** سبز.
  - آرتیفکت: `digibit-staging-03c3ad8-20261221.tar.gz` ۳۴٬۸۲۲٬۱۹۰ بایت، sha256 `d4a3e68a70c03003ea68e3e671f9ad6c649018ff18328fe52085e759e1437ad9`، `Digibit.Api.dll` sha256 `a3b24b0320a5c379d278f503beef8f5e273ac823d6df70e3e5cc16bfdcec6a26` (۵٬۰۹۱٬۳۲۸ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh 03c3ad8-20261221` ← `staging healthy`؛ اکنون `/srv/digibit/staging/current` = `03c3ad8-20261221` (نسخهٔ قبلی `6ede919-20261221` برای rollback موجود است).
  - استقرار production (پس از تأیید مالک): بکاپ `prod-20261221-pre-03c3ad8-20261221.sql.gz` (۱۸۴٬۲۰۱ بایت؛ کپی محلی در `DevOps/backups/db/`) با `gzip -t` سالم و `restore-test.sh` ← `restore ok: 2s tables=49 users=5`؛ همان آرتیفکت با sha256 تأییدشده آپلود و `deploy-api.sh 03c3ad8-20261221` ← `traffic -> green (8082)` و `healthy`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `03c3ad8-20261221` و `current-blue` = `6ede919-20261221` (rollback).
  - تأیید staging با Playwright روی `https://staging.digibitshop.ir/product/baseus-cajy000101-lightning-cable`: قبل از کلیک `currentSrc` تصویر اول `...e662...-400.webp` با `srcset` بود؛ کلیک روی «تصویر بعدی» `currentSrc` را به تصویر دوم `...c74d...webp` تغییر داد و `srcset` حذف شد؛ «تصویر قبلی» به تصویر اول برگشت و کلیک روی بندانگشتی دوم هم تصویر دوم را نشان داد؛ `storefront.js` با هش تازه سرو می‌شود و `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - تأیید production: `/health/ready` سبز؛ `https://digibitshop.ir/js/storefront.js?v=9Yp5nNRve8jyng6lVlVR1seH9-uYOfmj5_vCMc40A74` دقیقاً همان اسکریپت اصلاح‌شده را دارد (بررسی محتوای پاسخ: `removeAttribute('srcset')` و `setGalleryImage(thumb.dataset.src)`)؛ دادهٔ production در حال حاضر محصول فعالی با دو تصویر گالریِ unbound ندارد (محصول Baseus فقط در staging فعال است و کیبورد XP یک تصویر گالری و یک تصویر واریانت دارد)، بنابراین کلیک‌راه روی staging انجام شد و production با هش و محتوای اسکریپت تأیید شد؛ `journalctl -u digibit-web@green -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh blue` ← `6ede919-20261221` و `ln -sfn /srv/digibit/api/releases/6ede919-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ rollback staging: `ln -sfn /srv/digibit/staging/releases/6ede919-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: خواندن شماره تماس از تنظیمات پنل و تغییر شماره به ۰۹۳۹۹۲۰۱۶۸۴ (`6ede919-20261221`، staging و production).**
  - کد `main`: کامیت `6ede919` (`feat(content): read contact phone from store settings`): `ContentModel.StorePhone` از `StoreSettings.StorePhone` (از طریق `StorefrontInfo.ShopAsync`) پر می‌شود؛ `_ContentContact.cshtml` شمارهٔ نمایشی و لینک `tel:` را از همین مقدار می‌سازد و در صورت خالی بودن، آیتم تلفن را نشان نمی‌دهد؛ `_ReturnProcedurePage.cshtml` شمارهٔ مرحلهٔ ۱ را از همین مقدار می‌خواند. بقیهٔ نقاط فروشگاه (هدر، فوتر، `/contact`، callback پرداخت و JSON-LD) از قبل `shop.Phone` را از همان تنظیمات می‌خواندند. تست `ContentPages_TakeContactPhoneFromAdminSettings` اضافه شد و تست‌های `TermsPageTests` **۵/۵** سبزند.
  - اسکریپت جدید و idempotent `DevOps/scripts/set-store-phone.sh <db> <phone> [--apply]` با اعتبارسنجی قالب `09xxxxxxxxx` و پیش‌فرض dry-run اضافه شد.
  - آرتیفکت: `digibit-staging-6ede919-20261221.tar.gz` ۳۴٬۸۲۱٬۳۶۴ بایت، sha256 `9488b44ce2335adf6d51d4b095bddf185cc6c5c06ff22cab700b6103266a5d49`، `Digibit.Api.dll` sha256 `e7d0b32e1012906383143f9f53323e98a7dc68a4a0e1fe2929203fd519cab3fe` (۵٬۰۹۱٬۳۲۸ بایت)، بدون `jwt-keys.json`.
  - staging: `deploy-staging.sh 6ede919-20261221` ← `staging healthy`؛ `set-store-phone.sh digibit_staging 09399201684 --apply` ← `09121234567 -> 09399201684`؛ پس از انقضای کش ۶۰ثانیه‌ای، `/page/return-procedure`، `/page/terms`، `/contact` و `/` همگی `tel:09399201684` و `۰۹۳۹۹۲۰۱۶۸۴` را نشان دادند، JSON-LD صفحهٔ اصلی و تماس `telephone:09399201684` داشت و شمارهٔ قدیمی یا seed دیده نشد.
  - production: بکاپ `prod-20261221-pre-phone-6ede919-20261221.sql.gz` (۱۸۳٬۹۱۲ بایت؛ کپی محلی در `DevOps/backups/db/`) با `gzip -t` سالم و `restore-test.sh` ← `restore ok: 2s tables=49 users=5`؛ همان آرتیفکت با sha256 تأییدشده آپلود و `deploy-api.sh 6ede919-20261221` ← `traffic -> blue (8080)` و `healthy`؛ اکنون `current-blue`/`current-worker`/`last-known-good` = `6ede919-20261221` و `current-green` = `19974e9-20261221` (rollback)؛ `set-store-phone.sh digibit 09399201684 --apply` ← `09373357204 -> 09399201684`؛ تأیید: `/health/ready` سبز، چهار صفحهٔ `/page/return-procedure`، `/page/terms`، `/contact` و `/` لینک و متن شمارهٔ جدید و JSON-LD جدید دارند و شمارهٔ قدیمی صفر؛ `journalctl -u digibit-web@blue -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback کد production: `digibit-switch-api.sh green` ← `19974e9-20261221` و `ln -sfn /srv/digibit/api/releases/19974e9-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ rollback شماره: `set-store-phone.sh digibit 09373357204 --apply` (staging در صورت نیاز `09121234567`). بدون مایگریشن.

- **۲۱ دسامبر ۲۰۲۶: صفحهٔ «رویه بازگرداندن کالا» با قالب صفحهٔ قوانین و اصلاح مهلت ۷ روز کاری (`19974e9-20261221`، staging و production).**
  - کد `main`: کامیت `19974e9` (`feat(content): add designed return-procedure page and align terms window`): پارشال `_ReturnProcedurePage.cshtml` با همان کلاس‌ها/قالب `terms-page` صفحهٔ قوانین (سربرگ، فهرست مطالب، کارت‌های بخش، کارت تماس مشترک در `_ContentContact.cshtml` و دکمه‌های تیکت/تماس)؛ `Content.cshtml` اسلاگ `return-procedure` را به همین پارشال می‌دهد؛ `ContentModel` برای این صفحه توضیح متای مستقل می‌سازد؛ در `_TermsPage.cshtml` بند ۷ و خط پایانی به «۷ روز کاری» تغییر کرد و تاریخ به ۳۰ آذر ۱۴۰۵ رسید؛ متن FAQ و seed هم با «۷ روز کاری» هماهنگ شد. طبق تصمیم مالک، بازگشت وجه «در اولین فرصت کاری» است و گزینهٔ «تعویض» در متن نیامده؛ بند هندزفری/هدفون داخل‌گوشی و بند «استفاده متعارف مانع بررسی نیست» حفظ شد.
  - تست‌ها: `dotnet test --filter FullyQualifiedName~TermsPageTests` **۴/۴** سبز؛ `dotnet publish -c Release -r linux-x64 --self-contained false` سبز.
  - آرتیفکت: `digibit-staging-19974e9-20261221.tar.gz` ۳۴٬۸۲۰٬۳۱۴ بایت، sha256 `80125316d166a8cd293b05c0a3bc15a439ca703c063266a4ce94b6a2a317ad70`، `Digibit.Api.dll` sha256 `fc3f89d78f83095432d72269ece0aecd9890caf4ba47a9a19496bc3613054fb7` (۵٬۰۹۰٬۸۱۶ بایت)، بدون `jwt-keys.json`.
  - استقرار staging: `deploy-staging.sh 19974e9-20261221` ← `staging healthy`؛ `/srv/digibit/staging/current` = `19974e9-20261221` (نسخهٔ قبلی `e0030f8-20261221` برای rollback موجود است).
  - استقرار production (پس از تأیید مالک): بکاپ دیتابیس `prod-20261221-pre-19974e9-20261221.sql.gz` (۱۸۳٬۰۵۶ بایت؛ کپی محلی در `DevOps/backups/db/`) با `gzip -t` سالم و `restore-test.sh` ← `restore ok: 2s tables=49 users=5`؛ همان آرتیفکت staging روی `/tmp/digibit-api-19974e9-20261221.tar.gz` آپلود و sha256 آن تأیید شد؛ `deploy-api.sh 19974e9-20261221` ← `traffic -> green (8082)` و `healthy: 19974e9-20261221`؛ اکنون `current-green`/`current-worker`/`last-known-good` = `19974e9-20261221` و `current-blue` = `e0030f8-20261221` (rollback).
  - تأیید staging: `https://staging.digibitshop.ir/page/return-procedure` و `/page/terms` هر دو ۲۰۰؛ Playwright در دسکتاپ ۱۲۷۲ و موبایل ۳۹۰ نشان داد هر ۱۰ لینک فهرست به بخش خودش می‌رسد، کارت‌ها و پس‌زمینه `rgb(246, 250, 251)` مثل صفحهٔ قوانین است، سرریز افقی صفر و لینک‌های فهرست در موبایل حداقل ۴۴px هستند؛ `journalctl -u digibit-api-staging -p err` پنج دقیقهٔ اخیر خالی بود.
  - تأیید production: `/health/ready` سبز؛ `https://digibitshop.ir/page/return-procedure` و `/page/terms#terms-returns` هر دو ۲۰۰؛ Playwright نشان داد صفحهٔ بازگشت با کلاس `terms-page` و پس‌زمینه و ساختار یکسان رندر می‌شود، «۷ روز کاری» و «در اولین فرصت کاری» دارد، «۳ روز کاری» و «تعویض» ندارد، بند هندزفری/هدفون داخل‌گوشی و بند «استفاده متعارف مانع بررسی نیست» هست، تاریخ هر دو صفحه ۳۰ آذر ۱۴۰۵ و متای توضیح مستقل است؛ سرریز افقی صفر؛ `journalctl -u digibit-web@green -u digibit-worker -p err` پنج دقیقهٔ اخیر خالی بود.
  - rollback production: `digibit-switch-api.sh blue` ← `e0030f8-20261221` و `ln -sfn /srv/digibit/api/releases/e0030f8-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker` (بدون مایگریشن؛ محتوای دیتابیس تغییری نکرد). rollback staging: `ln -sfn /srv/digibit/staging/releases/e0030f8-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: نمایش ویجت چت در همهٔ صفحات استورفرانت (`e0030f8-20261221`).**
  - علت نبودن ویجت در بعضی صفحات: `_Layout.cshtml` مسیرهای `/checkout` و `/payment` را عمداً از `showChat` کنار می‌گذاشت و صفحه‌های مستقل `/login`، `/register` و `/404` هم `Layout = null` دارند و ویجت و فایل‌های CSS/JS آن را شامل نمی‌شدند.
  - کد `main`: کامیت `e0030f8` (`feat(storefront): show chat widget on every page`): شرط `showChat` در `_Layout.cshtml` فقط `/chat` (هندلر JSON خود ویجت) و `preview=1` (فریم ویرایشگر پنل) را کنار می‌گذارد و checkout/payment هم ویجت می‌گیرند؛ صفحه‌های `Login.cshtml`، `Register.cshtml` و `NotFound.cshtml` هم CSS، پارشال `_ChatWidget`، SignalR و `chat-widget.js` را با نام فروشگاه در `ViewData["ChatShopName"]` رندر می‌کنند.
  - تست‌ها: `dotnet build -c Release` سبز؛ `ChatHardeningTests` **۱۰/۱۰** سبز شامل بررسی وجود ویجت در `/login`، `/register`، `/404`، checkout و payment و نبودن آن در `?preview=1`؛ `node --check` روی `chat-widget.js` بدون تغییر سبز.
  - آرتیفکت: publish `linux-x64` بدون `jwt-keys.json`، آرشیو `digibit-api-e0030f8-20261221.tar.gz` ۳۴٬۸۱۹٬۰۱۲ بایت، sha256 `a64be8d8…`، `Digibit.Api.dll` `f127d9c6…`.
  - استقرار: staging با `deploy-staging.sh e0030f8-20261221` ← `staging healthy`؛ پیش از production بکاپ بازیابی‌شده `prod-20261221-pre-e0030f8-20261221.sql.gz` (۱۸۲٬۱۶۵ بایت، ۴۹ جدول، ۵ کاربر؛ کپی محلی در `DevOps/backups/db/`) گرفته شد؛ `deploy-api.sh e0030f8-20261221` ← `traffic -> blue (8080)` و `healthy`؛ اکنون `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `e0030f8-20261221` و `current-green` = `9a71fd7-20261221` (rollback)؛ پنل‌ها بدون تغییر و بدون مایگریشن.
  - تأیید: Playwright در دسکتاپ و موبایل روی production و staging نشان داد ویجت با آیکون سفارشی در `/login`، `/register`، `/register?mode=full`، `/404` و `/payment/callback` دیده می‌شود، باز/بسته می‌شود و `/login?chat=open` پنل را خودکار باز می‌کند؛ در staging با ورود مشتری صفحهٔ `/checkout` هم ویجت دارد، پنل باز می‌شود و با دکمهٔ ثبت سفارش تداخل ندارد؛ `?preview=1` هنوز ویجت ندارد؛ تنها خطای کنسول، ۴۰۴ قبلی تصویر `auth/welcome.jpg` و ۴۰۰ کالبک با Authority نامعتبر است. `/health/live` و `/health/ready` هر دو ۲۰۰ و `journalctl -p err` سرویس‌ها در ۵ دقیقهٔ اخیر خالی است.
  - rollback: production با `digibit-switch-api.sh green` ← `9a71fd7-20261221` و `ln -sfn /srv/digibit/api/releases/9a71fd7-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging با `ln -sfn /srv/digibit/staging/releases/9a71fd7-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: اصلاح ویجت چت استورفرانت، لینک باز کردن چت و نمایش آیکون در همهٔ صفحات (`9a71fd7-20261221`).**
  - کد `main`: کامیت `9a71fd7` (`fix(storefront): keep chat below cart drawer and open from link`): z-index ویجت چت از ۶۰ به ۳۵ رسید تا زیر منوی موبایل (۴۰) و کشوی سبد خرید (۵۰) و بالای هدر (۳۰) قرار بگیرد؛ دکمهٔ لانچر در HTML بدون `hidden` رندر می‌شود و `refreshConfig` از همان بارگذاری صفحه اجرا می‌شود تا آیکون سفارشی، وضعیت آنلاین و نشان خوانده‌نشده در همهٔ صفحات `_Layout` نمایش داده شوند (اتصال SignalR همچنان تا اولین باز شدن چت تنبل می‌ماند)؛ باز کردن صفحه با پارامتر `?chat=open` (مثلاً `https://digibitshop.ir/?chat=open`) پنل چت را خودکار باز می‌کند.
  - تست‌ها: `dotnet build -c Release` سبز؛ `ChatHardeningTests` **۱۰/۱۰** سبز (شامل بررسی نبودن `hidden` روی لانچر، `z-index: 35` و تشخیص `chat=open`)؛ `node --check` روی `chat-widget.js` سبز.
  - آرتیفکت: publish `linux-x64` بدون `jwt-keys.json`، آرشیو `digibit-api-9a71fd7-20261221.tar.gz` ۳۴٬۸۱۳٬۷۱۲ بایت، sha256 `7ad3b26b…`، `Digibit.Api.dll` `34d4632a…`.
  - استقرار: staging با `deploy-staging.sh 9a71fd7-20261221` ← `staging healthy`؛ پیش از production بکاپ بازیابی‌شده `prod-20261221-pre-9a71fd7-20261221.sql.gz` (۱۸۱٬۸۹۸ بایت، ۴۹ جدول، ۵ کاربر؛ کپی محلی در `DevOps/backups/db/`) گرفته شد؛ `deploy-api.sh 9a71fd7-20261221` ← `traffic -> green (8082)` و `healthy`؛ اکنون `current-green`/`current-worker`/`staging/current`/`last-known-good` = `9a71fd7-20261221` و `current-blue` = `d03ed2e-20261221` (rollback)؛ پنل‌ها بدون تغییر و بدون مایگریشن.
  - تأیید: هش‌های `chat-widget.js` (`892561ea…`) و `chat-widget.css` (`53ac7024…`) سروشده روی HTTPS staging و production با فایل محلی یکسان‌اند؛ Playwright در دسکتاپ و موبایل روی هر دو محیط تأیید کرد آیکون سفارشی چت در صفحه‌های `/`، `/products`، `/category/flash`، `/blog` و `/cart` دیده می‌شود، کشوی سبد (z-index 50) روی لانچر (35) قرار می‌گیرد، کلیک باز و Escape بسته می‌کند، `/?chat=open` پنل را خودکار باز می‌کند، دارک‌مود سالم است و خطای کنسول/صفحه صفر است؛ `/health/live` و `/health/ready` هر دو ۲۰۰ و `journalctl -p err` سرویس‌ها در ۵ دقیقهٔ اخیر خالی است.
  - rollback: production با `digibit-switch-api.sh blue` ← `d03ed2e-20261221` و `ln -sfn /srv/digibit/api/releases/d03ed2e-20261221 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging با `ln -sfn /srv/digibit/staging/releases/d03ed2e-20261221 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۲۱ دسامبر ۲۰۲۶: حذف ۱۷ سفارش آزمایشی از دیتابیس production.**
  - سفارش‌های آزمایشی خودمان (ساخت کاربران خودی/خانواده روی محصول تست پرداخت و کالاهای واقعی برای تست چک‌اوت و درگاه) شامل کدهای `ORD-20261212-9848`، `ORD-20261212-3499`، `ORD-20261212-9712`، `ORD-20261213-8598`، `ORD-20261213-9948`، `ORD-20261214-2661`، `ORD-20261215-100000` تا `ORD-20261215-100007`، `ORD-20261216-100008`، `ORD-20261220-100009` و `ORD-20261220-100010` بودند.
  - بکاپ پیش از حذف: `/srv/digibit/backups/db/prod-20261221-pre-test-orders-cleanup.sql.gz` (۱۸۸٬۴۹۹ بایت، `gzip -t` سالم؛ کپی محلی `DevOps/backups/db/prod-20261221-pre-test-orders-cleanup.sql.gz`).
  - اسکریپت idempotent `scripts/delete-test-orders.sh <db> [--apply]` (پیش‌فرض dry-run، حذف با کدهای صریح سفارش). ابتدا روی دیتابیس موقت `digitest_cleanup_rehearsal` (بازیابی همین بکاپ) اجرا و سپس آن دیتابیس حذف شد: اجرای اول ۱۷ سفارش، ۱۷ آیتم، ۴۰ ردیف تاریخچه و ۳۱ تراکنش پرداخت را حذف و ۱ تیکت را جدا کرد؛ اجرای دوم صفر ردیف.
  - اجرای production در یک تراکنش: همان اعداد (۱۷/۱۷/۴۰/۳۱ حذف، ۱ تیکت `تاخیر در ارسال سفارش` از سفارش آزمایشی جدا و تیکت حفظ شد)؛ اکنون `Orders`/`OrderItems`/`OrderStatusHistory`/`PaymentTransactions` صفر هستند، `/health/live` و `/health/ready` هر دو ۲۰۰ و `journalctl -p err` سرویس‌ها در ۵ دقیقهٔ اخیر خالی است.
  - rollback: بازیابی ردیف‌های `Orders`، `OrderItems`، `OrderStatusHistory`، `PaymentTransactions` و `Tickets.RelatedOrderId` از بکاپ بالا (بدون مایگریشن؛ موجودی واریانت‌ها تغییری نکرد چون سفارش تحویل‌شده مربوط به SKU قدیمی `OF-mu9w1n60eumt7` بود که دیگر وجود ندارد و پرداخت‌های برگشتی روی محصول تست غیرفعال بودند).

- **۲۱ دسامبر ۲۰۲۶: افزودن صفحهٔ «آمار بازدید» با پروکسی GA4؛ خاموش تا تنظیم کلید سرویس (`d03ed2e-20261221` و پنل `e09c7c2-20261221`).**
  - بک‌اند: کامیت `d03ed2e` روی main (`feat(analytics): proxy GA4 overview for the admin panel`) شامل `Analytics/Ga4ReportingService.cs` (امضای محلی JWT با RS256، کش توکن، درخواست موازی Realtime و پنج گزارش GA4 Data API)، endpoint `GET /api/v1/analytics/overview?range=today|7d|30d` با مجوز `reports.view`، افزودن `features` به `/auth/me` (فقط وقتی `Analytics:PropertyId` و فایل `Analytics:ServiceAccountFile` قابل خواندن باشند)، ثبت در `EndpointDocumentation.cs` و تست‌های `AnalyticsTests` **۳/۳**.
  - پنل: کامیت `e09c7c2` روی main (`feat(analytics): add GA4 website analytics page`) شامل توکن `FEATURES`، فیلتر `filterMenu(groups, permissions, features)`، منوی «آمار بازدید» با `reports.view` زیر گروه «فروشگاه»، صفحهٔ آمار (آنلاین ۳۰ دقیقه، کاربران/جلسات/نرخ تعامل/بازدید صفحه، منابع ورودی، صفحه‌های پربازدید، کشورها، دستگاه‌ها، انتخاب بازه و به‌روزرسانی)، سرویس `AnalyticsService`، مستندات `Analytics.mdx`/`AnalyticsService.mdx`/`Features.mdx` و Storybook سبز؛ تست‌های analytics **۶/۶**، sidebar **۳۲/۳۲**، auth **۱۳/۱۳**.
  - استقرار: API از worktree تمیز روی `d03ed2e` با publish `linux-x64` (بدون `jwt-keys.json`)، حجم ۳۴٬۸۱۲٬۲۹۱ بایت، sha256 `e680546c…`، `Digibit.Api.dll` `d3f3067d…`؛ پنل `e09c7c2-20261221` حجم ۱٬۵۳۰٬۰۳۲ بایت، sha256 `96812663…`، `main-RICW72EY.js`. staging و production مستقر شدند: production اکنون blue `d03ed2e-20261221` (فعال، ۸۰۸۰)، green `93f0d48-20261221` (rollback)، worker و staging `d03ed2e-20261221`، پنل هر دو محیط `e09c7c2-20261221`، `last-known-good` = `d03ed2e-20261221`؛ هش DLL روی سرور با بیلد محلی یکسان است؛ بدون مایگریشن.
  - وضعیت فعال‌سازی: روی staging و فعلاً production هیچ‌کدام از `Analytics__PropertyId` و `Analytics__ServiceAccountFile` تنظیم نیستند؛ بنابراین `features` خالی است، منوی «آمار بازدید» دیده نمی‌شود و `/api/v1/analytics/overview` پاسخ ۵۰۳ «آمار بازدید در این محیط فعال نیست.» می‌دهد (روی staging با API و Playwright، روی production با API تأیید شد). برای فعال‌سازی فقط در production: فایل JSON سرویس‌اکانت Google با نقش Viewer روی پراپرتی GA4 در `/srv/digibit/secrets/ga4-service-account.json` (فقط خواندنی برای کاربر digibit) قرار گیرد، `Analytics__PropertyId=<numeric property id>` و `Analytics__ServiceAccountFile=/srv/digibit/secrets/ga4-service-account.json` به `/srv/digibit/api/.env` اضافه و `digibit-web@blue` ری‌استارت شود؛ نیازی به استقرار دوباره کد نیست. staging همچنان بدون این دو مقدار می‌ماند تا خاموش بماند. پیگیری در برد بدهی: `BE-034`.

- **۲۱ دسامبر ۲۰۲۶: قفل وضعیت فعال/غیرفعال مدیر کل در پنل (`d34f1e8-20261221`).**
  - کد پنل: کامیت `d34f1e8` روی main (`fix(access): lock super admin status toggle`)؛ برای حساب دارای مجوز `*` به‌جای کلید وضعیت، برچسب قفل‌شدهٔ «فعال/غیرفعال» نمایش داده می‌شود و `toggleStatus` هم برای سوپرادمین کاری انجام نمی‌دهد؛ سرور از قبل غیرفعال‌کردن آخرین مدیر کل فعال را رد می‌کند. تست‌های access **۱۶/۱۶**، `npm run build` و `npm run build-storybook` سبز؛ `Access.mdx` و استوری‌ها به‌روز شدند.
  - استقرار: پنل `d34f1e8-20261221` از `dist/backoffice/browser` (حجم ۱٬۵۲۶٬۶۰۳ بایت، sha256 `848d3e4d19ca152f381e034adda8b9d759777ac3fc0443abe3335dcd710c00df`) ابتدا staging سپس production؛ Playwright روی هر دو محیط تأیید کرد ردیف مدیر کل کلید وضعیت ندارد و برچسب «فعال» قفل است و ادمین عادی کلید وضعیت خود را دارد. rollback پنل هر دو محیط به `7ac2359-20261221`؛ بدون تغییر بک‌اند یا مایگریشن.

- **۲۱ دسامبر ۲۰۲۶: مدیریت حساب‌های ادمین در پنل، ویرایش نام، حذف نقش و تک‌مدیرکل‌بودن (`93f0d48-20261221` و پنل `7ac2359-20261221`).**
  - کد بک‌اند: کامیت `93f0d48` روی main (`feat(admin): edit names and remove roles`) شامل `PATCH /api/v1/admin/users/{id}/name` با اعتبارسنجی نام الزامی و حداکثر ۱۵۰ کاراکتر، قابل‌انتخاب‌بودن `roleId` به‌صورت nullable برای جدا کردن نقش از ادمین بدون تغییر مجوزهای فعلی، حذف نقش غیرسیستمی همراه با جدا کردن اعضای متصل، و رد کردن مدیر کل دوم در ساخت ادمین، تغییر مجوزها، انتساب نقش سیستمی و ساخت/ویرایش نقش با مجوز `*`؛ مستندات Swagger در `EndpointDocumentation.cs` و تست‌های `BatchTenTests`/`BatchElevenTests` به‌روز شدند.
  - کد پنل: کامیت `7ac2359` روی main (`feat(access): edit admin name and remove roles`) شامل دکمهٔ ویرایش نام هر ادمین و دیالوگ آن، فعال‌شدن گزینهٔ «بدون نقش» برای برداشتن نقش، پیام تأیید تازه برای حذف نقش متصل، به‌روزرسانی `Access.mdx`، صفحهٔ مستندات `core/AccessService.mdx` و استوری‌های Empty/LoadError؛ تازه‌سازی نام نمایشی در نوار بالا هنگام ویرایش نام خود ادمین.
  - حذف حساب seed: پیش از حذف از هر دو دیتابیس بکاپ گرفته شد (`prod-20261221-pre-admin-cleanup.sql.gz`، ۱۸۲٬۰۷۵ بایت؛ `staging-20261221-pre-admin-cleanup.sql.gz`، ۱۹۵٬۰۰۳ بایت؛ هر دو با `gzip -t` سالم). در production یک ردیف `admin@digibit.local` (فعال، `["*"]`) با ۲ توکن تازه‌سازی و در staging یک ردیف (غیرفعال، `["*"]`) با ۱ توکن حذف شد؛ اکنون در هر دو محیط فقط `digibitshop.ir@gmail.com` مدیر کل است (شمارش مدیر کل‌ها: production ۱، staging ۱).
  - آرتیفکت‌ها و استقرار: API از worktree تمیز روی `93f0d48` با `dotnet publish -c Release -r linux-x64 --self-contained false` (بدون `jwt-keys.json`)، حجم ۳۴٬۷۹۵٬۷۷۱ بایت، sha256 `8ac4209a9c3b7a4d6d01ae987e452b9f392233c25912479552cd7d02a44acb40`، `Digibit.Api.dll` `9499ea66…`؛ پنل `7ac2359-20261221` از `dist/backoffice/browser`، حجم ۱٬۵۲۶٬۷۲۵ بایت، sha256 `0424856c40f32bc311014cd4aa5e3b5429c907e9bd080a9f4204da6ac2df67aa`، `chunk-ZJAO7RUZ.js` `3a090e59…`. ابتدا staging سپس production مستقر شد: API staging و worker و اسلات green تولید روی `93f0d48-20261221`؛ اسلات blue تولید روی `6741a42-20261220` (rollback)؛ پنل هر دو محیط روی `7ac2359-20261221`؛ `last-known-good` = `93f0d48-20261221`؛ upstream فعال `127.0.0.1:8082` (green). هش‌های `Digibit.Api.dll` و `chunk-ZJAO7RUZ.js` در بیلد محلی و هر دو سرور یکسان‌اند؛ `/health/ready` هر سه پورت ۲۰۰ و `journalctl -p err` سرویس‌ها در ۱۰ دقیقهٔ اخیر خالی است.
  - آزمون‌ها: `dotnet build` سبز و `BatchTenTests`+`BatchElevenTests` **۲۹/۲۹**؛ تست‌های access پنل **۱۶/۱۶**؛ `npm run build` و `npm run build-storybook` سبز؛ smoke API staging شامل ساخت/ویرایش نام/حذف نقش/حذف نقش متصل/رد مدیر کل دوم **۱۷/۱۷** و smoke API production (ورود، نبودن حساب seed، یک مدیر کل، رد نام خالی، قفل نقش مدیر کل، رد مدیر کل دوم) **۱۲/۱۲**؛ کلیک‌راه Playwright روی پنل staging شامل ساخت ادمین، ویرایش نام، بستن با Escape، ساخت نقش، انتساب، «بدون نقش»، حذف نقش متصل، نبودن سرریز افقی و هدف ۴۴px در موبایل **۱۵/۱۵**؛ داده‌های آزمایشی staging پس از تست پاک شدند.
  - rollback کد: API تولید `digibit-switch-api.sh blue` ← `6741a42-20261220` و worker `ln -sfn /srv/digibit/api/releases/6741a42-20261220 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/6741a42-20261220 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل هر دو محیط به `5d174ae-20261219` (`ln -sfn .../releases/backoffice/5d174ae-20261219 ... && systemctl reload nginx`)؛ بازگردانی دادهٔ seed در صورت نیاز با بازیابی بکاپ `pre-admin-cleanup` هر محیط؛ بدون مایگریشن.

- **۲۱ دسامبر ۲۰۲۶: single-flight کش خانه و جزئیات محصول، حذف کوئری ریدایرکت محصولات زنده و تست ۵٬۰۰۰/۱۰٬۰۰۰ کاربر (`6741a42-20261220`).**
  - کد: کامیت‌های `b5b622f` (`perf(storefront): single-flight home and product caches and skip live redirect query`) و `6741a42` (`test(events): ignore late group probe in admin event collector`) روی main. `StorefrontCache.GetOrSetAsync` حالا `(Hit, Value)` برمی‌گرداند و نتیجهٔ null را کش نمی‌کند؛ `/api/v1/home` و `/api/v1/products/{slug}` از gate تک‌پروازی همان کش استفاده می‌کنند؛ صفحهٔ محصول ابتدا API را می‌خواند و برای محصول زنده دیگر `ProductSlugRedirectAsync` صدا زده نمی‌شود و ۳۰۱ اسلاگ‌های بازنشسته با حفظ QueryString باقی است؛ Collector تست رویدادهای ادمین probeهای `probe:` دیررس long-polling را نادیده می‌گیرد.
  - تست‌ها: این بار کل مجموعه در **یک اجرای واحد** (بدون گروه‌بندی) با `DIGIBIT_TEST_TEMPLATE=digibit_test_full4_20261221` و فایل کلید از پیش ساخته‌شده اجرا شد: **۸۶۶/۸۶۶** در ۴۶m35s سبز؛ تست هدفمند ۱۱۵/۱۱۵ و ۴۵/۴۵ و build/publish `Release` روی `linux-x64` سبز.
  - استقرار: بکاپ‌های بازیابی‌شده `staging-20261221-pre-6741a42-20261220.sql.gz` (۱۹۱٬۹۵۵ بایت، ۴۹ جدول، ۱۲ کاربر) و `prod-20261221-pre-6741a42-20261220.sql.gz` (۱۸۰٬۸۶۱ بایت، ۴۹ جدول، ۶ کاربر). staging و سپس production با همان artifact (`deploy-staging.sh` / `deploy-api.sh`) مستقر شدند: traffic → blue `8080`؛ `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `6741a42-20261220`؛ `current-green` = `3d367e5-20261220` (rollback). smoke: `health/live` و `health/ready` هر دو محیط 200، صفحه‌های اصلی/محصولات/محصول/دسته/جستجو/وبلاگ/ورود/سبد 200، `/api/v1/home` و `/api/v1/products/{slug}` MISS سپس HIT، `chat-widget.js` با `activateChat` و بدون `refreshConfig(true)`.
  - تست بار: برای حذف سربار CPU خود k6، تست‌ها با یک لود‌جن سبک C (`/tmp/digibit-loadgen`، epoll keep-alive، بدون decompress، XFF یکتا برای هر VU، همان توزیع مسیر و think زمان‌بندی قبلی) روی سرور اجرا شد و CPU خودش جدا اندازه‌گیری شد (۲۰۰ VU: ۲٪؛ ۵٬۰۰۰ VU: میانگین ۹٫۴٪ و بیشینه ۱۷٫۷٪ یک هسته). k6 روی سرور در ۵٬۰۰۰ VU با ۲۲۱٪ CPU خودش باعث خطاهای مصنوعی می‌شد، پس اعداد k6 ملاک نیست.
    - ۲۰۰۰ VU گرم با k6 (۲۵ثانیه، think=20s): ۲٬۵۵۲/۲٬۵۵۲ پاسخ 2xx، p95=241ms، healthy.
    - ۵٬۰۰۰ VU با لودجن سبک C (۴۰ثانیه، think=20s): **۷٬۱۱۶/۷٬۱۱۶ پاسخ 2xx**، ۰ خطای 5xx/429/4xx، ۸ no_response (تایم‌اوت/برش پایان)، p50=11.3s، p95=25.8s، p99=28.6s، throughput=161.3 rps؛ app CPU میانگین ۱۶۷٪ (بیشینه ۲۲۴٪)، busy CPU میانگین ۸۵٫۷٪ (بیشینه ۹۹٫۴٪)، PostgreSQL ۲٫۸٪ و Redis ۳٫۹٪، mem max 4.0GB، health_fail=1 و **هیچ خطای `ERR` جدیدی در لاگ production ثبت نشد**؛ pool exhaustion صفر بود. یعنی stampede/pool قبلی رفع شد اما سرور به سقف CPU نزدیک است و latency صف بالاست.
    - ۱۰٬۰۰۰ VU با لودجن سبک C (۴۰ثانیه، think=20s، تقاضای ≈۵۰۰ rps): ۱٬۰۶۰ پاسخ 2xx، ۵۴۴ خطای 5xx، ۸٬۹۵۲ no_response، p50=27.9s و throughput مؤثر ۳۱٫۹ rps؛ app CPU میانگین ۱۸۵٫۷٪ (بیشینه ۲۳۴٫۶٪)، busy CPU میانگین ۹۵٫۵٪ (بیشینه ۱۰۰٪)، loadgen CPU میانگین ۴۲٫۴٪ (بیشینه ۸۲٫۹٪)؛ لاگ production از ۴۲٫۵MB به ۶۵MB و تعداد خطاهای `ERR` از ۹٬۵۲۴ به ۱۳٬۹۴۰ رسید (از جمله ۲٬۰۹۳ `InvalidOperationException`/Npgsql timeout، ۱٬۱۰۴ `RedisTimeoutException` و ۱۹۶ بار pool exhaustion) و پس از حدود ۲ دقیقه سرور به health=200 برگشت (ready در ۶ms و همهٔ سرویس‌ها active). نتیجه: در ۳ vCPU سقف واقعی حدود ۱۶۰ rps است و ۱۰٬۰۰۰ کاربر با think=20s (≈۵۰۰ rps) فراتر از ظرفیت CPU است؛ گلوگاه اصلی رندر Razor/فشرده‌سازی/HTTP داخلی است نه صرفاً DB pool. کار بعدی: کاهش CPU هر درخواست (کش خروجی HTML صفحه‌های عمومی یا CDN/CPU بیشتر) و سپس تست ۱۰٬۰۰۰. توجه: ۱۳٬۹۴۰ خطای ایجادشده در لاگ ۶۵MB همان روز پاک‌سازی/چرخش شد (بخش «پاک‌سازی لاگ‌های تست» پایین‌تر).
  - پاک‌سازی لاگ‌های تست و اصلاح مسیر لاگ‌ها: فایل‌های `digibit-20261220.log` (۳۲MB)، `digibit-20261221.log` (۶۵MB و ۱۳٬۹۴۰ خطای `ERR`) و `digibit-20261221_001.log` (۳۱MB) که از تست‌های بار خطا داشتند چرخش/حذف شدند و لاگ فعال production به حدود ۱٫۳KB برای blue (بدون `ERR`) و ۸۲۱ بایت برای هر کدام از green/worker و staging به ۶۵۲ بایت رسید. علت اصلی هم این بود که `blue`/`green`/`worker` هر سه در یک مسیر `Logging__File__Path` می‌نوشتند و `logrotate copytruncate` هم offset پروسه‌های باز را نگه می‌داشت و فایل sparse می‌ساخت؛ اکنون هر سرویس مسیر جدا دارد (`web-blue.env`→`digibit-web-blue-.log`، `web-green.env`→`digibit-web-green-.log`، `worker.env`→`digibit-worker-.log`) و بکاپ envها `/root/web-blue.env.bak-log-20261221`، `/root/web-green.env.bak-log-20261221` و `/root/worker.env.bak-log-20261221` است. `/etc/logrotate.d/digibit` حالا فقط `watchdog.log` را می‌چرخاند و اسکریپت `scripts/prune-logs.sh` نصب‌شده در `/usr/local/sbin/digibit-prune-logs.sh` با کران روزانه `/etc/cron.daily/digibit-prune-logs` فایل‌های `digibit-*.log*` قدیمی‌تر از ۷ روز را حذف می‌کند (یک‌بار اجرا شد؛ حجم کل لاگ production از ۳۴۱MB به ۲۱۱MB رسید). `scripts/setup-bluegreen.sh`، `scripts/sync-web-env.sh` و `scripts/logrotate-digibit.conf` هم در ریپو به‌روز شدند؛ سرویس‌ها ری‌استارت شدند، health هر دو محیط ۲۰۰ است و همهٔ سرویس‌ها active هستند. rollback: بازگردانی envها از بکاپ‌های `/root/*.env.bak-log-20261221` و کانفیگ قدیمی logrotate از `/root/digibit-logrotate.bak-20261221` و حذف `/etc/cron.daily/digibit-prune-logs`؛ مسیر لاگ مشترک قبلی `Logging__File__Path=/srv/digibit/data/logs/digibit-.log` بود.

- **۲۰ دسامبر ۲۰۲۶: استقرار اصلاحات لود (۷ کارت لود سنگین) با تست کامل و تست بار production (`3d367e5-20261220`).**
  - کد: کامیت‌های `02f2c74`، `8f7c126`، `3ae13d1`، `7292cbd`، `9409ecf`، `229ec98`، `5fb71c0`، `1f728c5` و `3d367e5` روی main؛ دو تست `SeoUniqueMetaTests.SetShop` (invalidation کش) و `AdminEventTests` (انتظار 503 با Retry-After) هماهنگ شدند. `3d367e5` فقط تست است و روی `0d0d6c9` نشسته؛ artifact پابلیش‌شده از `3d367e5` است.
  - تست‌ها: به‌دلیل سقف `max_connections=100` پستگرس لوکال، کل مجموعه در ۶ گروه جدا با قالب‌های اختصاصی اجرا شد: ۱۴۲ + ۱۲۸ + ۱۹۹ + ۱۳۴ + ۲۰۰ + ۱۴۷ همه سبز (پس از اصلاح دو انتظار تست و اجرای مجدد)؛ تست هدفمند نهایی ۲۲/۲۲ و `node --check` سبز. `dotnet publish -c Release -r linux-x64 --self-contained false` و `deploy-staging.sh`/`deploy-api.sh` سبز. بکاپ‌های بازیابی‌شده: `staging-20261220-pre-3d367e5-20261220.sql.gz.sql.gz` (۱۸۷٬۲۲۶ بایت، ۴۹ جدول، ۱۲ کاربر) و `prod-20261220-pre-3d367e5-20261220.sql.gz.sql.gz` (۱۷۲٬۹۲۰ بایت، ۴۹ جدول، ۶ کاربر). smoke: `health/ready` هر دو محیط 200، صفحه‌های اصلی و محصول 200، `/api/v1/home` HIT، `chat-widget.js` با `activateChat` و بدون `refreshConfig(true)`؛ لاگ production تا پیش از تست بار فقط ۱٫۸KB و بدون SQL/درخواست‌های Information بود.
  - تست بار production (مستقیم روی 8082 با XFF یکتا برای هر کاربر مجازی، k6 روی خود سرور): ۲۰۰۰ کاربر همزمان: ۳٬۸۷۴/۳٬۸۷۴ پاسخ 2xx، p50=1.08s، p95=5.12s، p99=6.67s، load1 max=9.52، health همه ok. ۵۰۰۰ کاربر: ۲۴۶ 2xx، ۱٬۱۷۰ خطای 5xx، ۱٬۶۵۰ تایم‌اوت، p95=30s؛ لاگ به ۲۴MB و ۵٬۷۸۲ خطای `ERR` رسید و `NpgsqlException: The connection pool has been exhausted ... Max Pool Size 40` تکرار شد. ۱۰٬۰۰۰ کاربر: ۳۳۹ 2xx، ۷ خطای 5xx، ۸۶۵ تایم‌اوت، p95=49.6s، ۲٬۶۰۴ خطای pool exhaustion و لاگ ۳۲MB؛ سیستم بعد از توقف تست به health=200 برگشت. جمع‌بندی: اصلاحات لاگ/کش/rate-limit/auth مؤثرند اما سقف pool=40 همراه با stampede کش‌های دستی `home` و `product:{slug}` در انقضای ۶۰ثانیه‌ای هنوز در ۵۰۰۰ کاربر به بالا production را زمین می‌زند؛ k6 روی خود سرور هم بخشی از CPU را می‌گیرد، پس اعداد ۵۰۰۰/۱۰۰۰۰ سقف دقیق نیستند ولی pool exhaustion خط کد است. کار بعدی: single-flight کردن `/api/v1/home` و `/api/v1/products/{slug}` و حذف کوئری `ProductSlugRedirectAsync` از هر بازدید محصول.

- **۱۹ دسامبر ۲۰۲۶: تکمیل کارت‌های محصول در اسلایدر و بخش‌های صفحه اصلی (`T01-2` / `0d0d6c9-20261219`).**
  - کد بک‌اند: کامیت `6231012` (`feat(home): unify product cards and section links`) و اصلاح‌های تکمیلی `4dd38ad`، `9f6a3b5` و `0d0d6c9` روی main (بر پایهٔ `1f728c5`). دو پارشال مشترک `_ProductPrice.cshtml` و `_ProductRating.cshtml` ساخته شد و در `_ArinoProductCard`، `_ArinoCarouselProductCard`، `_ProductCard` و ردیف‌های `_SectionProductList` استفاده شد: قیمت اصلی خط‌خورده، برچسب درصد تخفیف (فقط وقتی `DiscountPercent > 0`)، قیمت نهایی با `itemprop=price`، امتیاز ستاره‌ای با تعداد نظر یا «بدون امتیاز»، و «ناموجود» برای موجودی صفر. عنوان‌ها به دو خط با کلاس `product-card-title` و ارتفاع حداقل ثابت تغییر کردند و کارت‌ها با `h-full`/`mt-auto` هم‌قد و کروسل‌ها با `items-stretch` هم‌تراز شدند.
  - API و لینک‌ها: `/api/v1/products` اکنون `promotion` هر کارت را برمی‌گرداند و مرتب‌سازی `sort=popular` (امتیاز، تعداد نظر، جدیدترین) دارد؛ صفحه فهرست `popular` و `bestselling` را می‌پذیرد و فیلتر `?collection={id}` محصولات مجموعه را به همان ترتیب نمایش می‌دهد. لینک «مشاهده همه» بخش‌ها اصلاح شد: جدیدترین‌ها/شگفت‌انگیزها `?sort=newest`، محبوب‌ترین‌ها و پربازدیدترین‌ها `?sort=popular`، کروسل دسته/برند/مجموعه به مقصد خودش؛ لینک کارت برند از `?brand=` به `?brands=` اصلاح شد. بخش‌های پایین صفحه (از سکشن سوم به بعد و نه در حالت preview) کلاس `home-section-deferred` با `content-visibility: auto` و `contain-intrinsic-size: auto 420px` گرفتند. در `chat-widget.js` نیز برای کنترل TBT، AudioContext صدا فقط در اولین تعامل ساخته می‌شود و نمایش پیام دعوت چت تا پایان `load` صفحه به تعویق افتاد.
  - آزمون‌ها: `dotnet build/publish -c Release -r linux-x64 --self-contained false` سبز؛ اجرای هدفمند `StorefrontTests.Home_*/Listing_*/Search_*/Product_page_*` و `PromotionTests.CollectionCard` و `StructuredDataTests` **۵۹/۵۹**، `ProductCategorySeoTests` **۱۵/۱۵**، تست‌های جدید `Home_product_cards...`/`Home_out_of_stock...`/`Home_section_links...`/`Listing_supports_popular...` و `Home_fixed_newest...`/`Home_collection_cards...`/`Home_custom_carousel...` **۹/۹** و `LoadHardeningTests.Chat_widget`/`ChatHardeningTests`/`Home_section_links`/`Home_product_cards` **۱۳/۱۳** سبز.
  - استقرار: بکاپ دیتابیس بازیابی‌شده `prod-20261219-pre-6231012-20261219.sql.gz` (۱۷۲٬۱۶۰ بایت، ۴۹ جدول، ۶ کاربر) پیش از استقرار؛ staging و production هر دو با `0d0d6c9-20261219` (ابتدا staging با `deploy-staging.sh` سپس production با `deploy-api.sh`) منتشر شدند؛ `current-blue`/`current-worker`/`staging/current`/`last-known-good` = `0d0d6c9-20261219` و `current-green` = `9f6a3b5-20261219` (rollback)؛ پنل‌ها روی `5d174ae-20261219` ماندند. هش‌های فعال production: `Digibit.Api.dll` `fdaf75dd...`، `storefront.css` `4c2c5b6f...` و `chat-widget.js` `db7d53c2...`؛ `/health/live` و `/health/ready` هر دو محیط ۲۰۰، HTTP/2 فعال، `journalctl -p err` سرویس‌ها خالی و Playwright production در ۳۲۰/۳۹۰/۱۲۸۰ بدون خطای صفحه/کنسول و بدون سرریز افقی جدید، با کارت‌های هم‌قد (۳۷۰px) و لینک‌های `?sort=newest`/`?sort=popular`/`?brands=` تأیید شد.
  - Lighthouse موبایل production با پروفایل تمیز و بدون افزونه: **Performance 96، Accessibility 100، Best Practices 96، SEO 100**؛ FCP 1.5s، LCP 2.4s، TBT 130ms، CLS 0 (`lighthouse reports/digibitshop.ir-t01-2-final-20261219-234301.json`). توجه: هنگام اجرای هم‌زمان تست‌های دیگر روی این ماشین، TBT تا حدود ۵۷۰ms و Performance تا ۷۶ نوسان داشت؛ با پایان بار CPU همین معیار ۱۳۰ms/۹۶ شد. چند تصویر دستهٔ قدیمی staging در دادهٔ staging فایل نداشتند و ۴۰۴ دادند که مربوط به این تغییر نیست و در production سالم‌اند.
  - rollback: API تولید `digibit-switch-api.sh green` ← `9f6a3b5-20261219` و worker `ln -sfn /srv/digibit/api/releases/9f6a3b5-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/9f6a3b5-20261219 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ بازگردانی دادهٔ دیتابیس در صورت نیاز از `prod-20261219-pre-6231012-20261219.sql.gz`؛ پنل‌ها بدون تغییر و بدون مایگریشن.

- **۱۹ دسامبر ۲۰۲۶: فعال‌سازی حذف گفتگو در بک‌اند و پنل، اعلان تک‌بار سفارش و انتشار اپ ۱٫۳٫۱ با انتخاب لانگ‌تاچ.**
  - بک‌اند: استقرار `9409ecf-20261219` روی staging و production شامل `5f9ba63` (سه مسیر حذف گفتگو: `DELETE /api/v1/chat/conversations/{id}`، `POST /api/v1/chat/conversations/bulk-delete` و `DELETE /api/v1/chat/conversations` همراه با حذف پیام‌ها، پیوست‌ها، audit و رویداد realtime)، `f800bba` (حذف اعلان `order.created` و ارسال فقط `order.paid` بعد از تأیید پرداخت) و `9409ecf` (رفع خطای `buffered` و `shared` هم‌زمان در Serilog). پیش از استقرار production بکاپ بازیابی‌شده `prod-20261219-pre-9409ecf-20261219.sql.gz.sql.gz` (۱۷۱٬۹۶۱ بایت، ۴۹ جدول، ۶ کاربر) گرفته شد. بررسی زنده staging و production: هر سه مسیر حذف بدون احراز هویت `401` برمی‌گردانند (نه `405`) و `/health/ready` هر دو دامنه `200` است. پنل `5d174ae-20261219` هم روی staging و production مستقر شد و هش `main-TVBUJZPW.js` روی HTTPS هر دو دامنه با بیلد محلی یکی است.
  - اپ اندروید ۱٫۳٫۱: کامیت‌های `4a909a0` (`feat(AND-CH4-13): activate chat selection mode with long press`) و `0720e22` (`chore(release): release Android app 1.3.1`) روی main؛ در حالت عادی چک‌باکس‌ها پنهان‌اند و لانگ‌تاچ روی هر گفتگو حالت انتخاب را فعال می‌کند؛ انتخاب چندتایی، «انتخاب همه/لغو انتخاب همه»، «حذف انتخاب‌شده‌ها»، «حذف همه» و «انصراف» کار می‌کنند. نسخه `1.3.1` (`versionCode` ۸)، JVM **۴۹۶/۴۹۶** سبز؛ APKها در `DevOps/backups/android/digibit-android-1.3.1-20261219.apk` (SHA-256 `bde4ac71ad1224a11f87cf0ff5a6e187eeb4cb18a3ccbd169d678e9c80a2f060`) و `digibit-android-staging-1.3.1-20261219.apk` (SHA-256 `0ab31ce4c8cd318773f176fe10cc29597904f42594ba66c51786460d752f88b1`)؛ ابتدا staging و سپس production منتشر شدند و `latest.json` هر دو دامنه نسخه ۱٫۳٫۱، versionCode ۸ و SHA-256 درست را نشان می‌دهد.
  - rollback: بک‌اند production به green (`33bca3c-20261219`) و staging به `33bca3c-20261219`؛ پنل‌ها به `46a1509-20261219`؛ اپ به APK نسخه ۱٫۳٫۰ با `publish-android-apk.py`.

- **۱۹ دسامبر ۲۰۲۶: انتشار اپ اندروید ۱٫۳٫۰ با حذف گفتگو و اعلان تک‌بار سفارش.**
  - اپ اندروید: کامیت‌های `b62ea74` (`feat(AND-CH4-10): delete single bulk and all chat conversations`)، `8a738a1` (`fix(AND-CH4-11): notify orders only after payment confirmation`) و `0fe4007` (`chore(release): release Android app 1.3.0`) روی main؛ حذف تکی، گروهی و همهٔ گفتگوهای چت آنلاین با انتخاب چک‌باکسی، تأیید و پیام نتیجه؛ حذف نوع `order.created` از اعلان‌ها تا سفارش فقط پس از تأیید پرداخت (`order.paid`) یک اعلان بدهد. تست‌های JVM **۴۹۶/۴۹۶** (۲۴۸ در هر فلیور) و `verifyNoForbiddenDependencies` سبز؛ APKهای امضاشده با `apksigner` اثر انگشت گواهی `85:5b:0e:7b:10:83:8f:ad:af:87:13:a1:9e:17:1a:0d:53:d1:11:8f:56:63:a1:4c:7a:18:04:91:df:8e:5f:97` را تأیید کردند.
  - انتشار اپ: APKها در `DevOps/backups/android/digibit-android-1.3.0-20261219.apk` (SHA-256 `c9a3580fd390b6a5eac0f4159863136ec6056ae18c2d54ae59637ec212e7d9b4`) و `digibit-android-staging-1.3.0-20261219.apk` (SHA-256 `f2d11aa94a35f4260dc2c3eb2b4f1054209f452762d99205c14c86a4c3e03dc5`) ذخیره شدند؛ ابتدا staging و سپس production با `publish-android-apk.py` منتشر شدند و `latest.json` هر دو دامنه نسخه `1.3.0`، versionCode `7`، حجم ۲٬۴۴۶٬۶۸۰ بایت و SHA-256 برابر فایل محلی را نشان می‌دهد. این نسخه اپ برای عملکرد کامل حذف گفتگو و اعلان تک‌بار سفارش به استقرار بک‌اند `f800bba` و پنل `5d174ae` نیاز دارد که در زمان انتشار اپ هنوز مستقر نشده بودند.
  - rollback اپ: انتشار دوباره APKهای ۱٫۲٫۳ با `publish-android-apk.py --prod backups/android/digibit-android-1.2.3-20261219.apk --staging backups/android/digibit-android-staging-1.2.3-20261219.apk --released-at 2026-12-19` یا نصب همان APKهای ۱٫۲٫۳ از `DevOps/backups/android/`.

- **۱۹ دسامبر ۲۰۲۶: ورود ۲۴ محصول فاکتور ۷۰۵۶ به‌صورت غیرفعال همراه با تصاویر و سئوی محصول.**
  - منبع محصولات: فاکتور عمده `7056` (تاریخ ۱۴۰۵/۰۹/۲۸) و گزارش تطبیق `خرید/invoice-7056-audit-report.pdf`؛ ۲۴ ردیف فاکتور (۲۳ کالای فروشی + هدیه `CH-162`) با کدهای `MJ-*`، `PB-*` و `CH-162`.
  - تصاویر و مشخصات فنی از صفحات محصول `omdecom.com` گرفته شد؛ برای هر محصول ۲ تصویر (مجموع ۴۸ تصویر) دانلود، در کتابخانه رسانه با WebP و نسخه‌های ۴۰۰/۸۰۰ ذخیره و به گالری محصول متصل شد. alt تصویر اول نام محصول و alt تصویر دوم «<نام محصول> - تصویر ۲» است.
  - اسکریپت idempotent `scripts/import-invoice-7056-products.mjs` با دادهٔ `scripts/invoice-7056-products-2026-12-19.json` ساخته شد (dry-run پیش‌فرض، `--apply` برای نوشتن، `--only=CODE` برای تک‌محصول). برندهای جدید `baseus` (بیسوس) و `ifortech` (آی‌فورتک) در هر دو محیط ساخته شدند؛ دسته‌ها: کابل شارژ، پاوربانک و شارژر موبایل.
  - دادهٔ هر محصول: نام و اسلاگ ASCII زیر ۶۰ کاراکتر،توضیح فارسی بازنویسی‌شده (plain text، بدون کپی از منبع)، `shortDescription`، `seoTitle` (۴۴ تا ۵۹ کاراکتر)، `seoDescription` (۱۲۹ تا ۱۴۹ کاراکتر) و متای یکتا. قیمت واحد و موجودی اولیه برابر مقادیر فاکتور (قیمت به تومان و موجودی تعداد فاکتور) ثبت شد تا مالک پیش از فعال‌سازی قیمت خرده‌فروشی را تعیین کند.
  - اجرا: ابتدا dry-run و سپس staging (`created=24`، یک محصول ابتدا به‌صورت آزمایشی و سپس ۲۳ محصول دیگر) و همان مسیر روی production؛ هر ۲۴ محصول در production با `status=inactive` و `IsActive=false` ساخته شدند و صفحهٔ عمومی هر کدام ۴۰۴ و در `sitemap.xml` غایب است (فهرست عمومی production همان ۶۶ محصول قبلی، staging همان ۶۷ محصول قبلی ماند).
  - تأیید: هر ۲۴ محصول در هر دو محیط از API ادمین خوانده شد؛ `status=inactive`، واریانت تک‌SKU با قیمت/موجودی فاکتور، توضیح و متای مطابق JSON، ۲ تصویر WebP محلی با ابعاد و alt درست، همهٔ ۴۸ تصویر با HTTP 200، یکتایی عنوان/توضیح متا در برابر ۶۷ محصول قبلی و نبود هیچ اسلاگ جدید در sitemap. `node --check` اسکریپت و `dry-run` دوباره هر دو محیط `unchanged=24` داد.
  - rollback داده: محصولات جدید همه غیرفعال‌اند و در ویترین دیده نمی‌شوند؛ برای حذف نرم هر کدام از `DELETE /api/v1/products/{id}` استفاده شود (فهرست شناسه‌ها از `GET /api/v1/products?includeInactive=true` با اسلاگ‌های JSON به‌دست می‌آید). تصاویر آپلودشده در `/srv/digibit/data/media` می‌مانند و پس از حذف ارجاع محصول قابل پاک‌سازی‌اند؛ برندهای جدید بدون محصول دیگر اثری در ویترین ندارند. کد و دادهٔ اسکریپت در ریپوی `digibit-devops` کامیت و push می‌شود.
  - نکته‌های باز: سه قلم `MJ-274`، `MJ-238` و `MJ-263` در `omdecom.com` در زمان برداشت ناموجود بودند ولی صفحه و تصاویر عمومی داشتند و طبق صورت‌جلسه/فاکتور وارد شدند؛ `MJ-275` (در سبد شماره ۲ گزارش تطبیق، بدون حضور در فاکتور) وارد نشد؛ قیمت‌ها قیمت عمده فاکتور است و پیش از انتشار عمومی باید قیمت فروش تنظیم شود؛ متن توضیحات با AI از مشخصات منبع پیش‌نویس شده و بازبینی انسانی می‌خواهد.

- **۱۹ دسامبر ۲۰۲۶: انتشار اپ اندروید ۱٫۲٫۳ و تست روی گوشی واقعی Samsung SM-G781B (Android 13).**
  - اپ اندروید: کامیت `3f2cc0b` (`fix(AND-CH4-09): open system package installer directly for updates`) روی main؛ `UpdateInstaller` از `Intent.ACTION_INSTALL_PACKAGE` با `FileProvider` استفاده می‌کند تا به‌جای منوی «Open with» چند برنامه، مستقیم نصب‌کننده رسمی سیستم باز شود. نسخه `1.2.3` (`versionCode` ۶)، تست‌های JVM **۴۹۲/۴۹۲** و `verifyNoForbiddenDependencies` سبز؛ `assembleProdRelease` و `assembleStagingRelease` امضا شدند و `apksigner` اثر انگشت گواهی `85:5b:0e:7b:10:83:8f:ad:af:87:13:a1:9e:17:1a:0d:53:d1:11:8f:56:63:a1:4c:7a:18:04:91:df:8e:5f:97` را تأیید کرد.
  - تست گوشی واقعی (Samsung SM-G781B، Android 13، سریال `RFCR20DVRFL`): نصب APK نسخه ۱٫۲٫۱ از طریق adb **۲۱٬۱۷۱ میلی‌ثانیه** طول کشید و نصب ۱٫۲٫۲ روی آن **۳٬۲۶۱ میلی‌ثانیه** و نصب ۱٫۲٫۳ روی آن **۲٬۴۴۶ میلی‌ثانیه**؛ هر دو APK نسخه ۱٫۲٫۳ prod و staging بدون کرش اجرا شدند (صفحه ورود production با برچسب «پایگاه اصلی (تولید)»). در APK نسخه ۱٫۲٫۱ دیالوگ به‌روزرسانی نسخه ۱٫۲٫۲ نمایش داده شد.
  - تست کامل آپدیت داخل اپ روی گوشی واقعی (با manifest موقت staging نسخه `1.2.3-test`/versionCode ۷ که سپس به ۱٫۲٫۳ نهایی برگردانده شد): دیالوگ نسخه جدید در ۱٫۲٫۳ نمایش داده شد، دانلود داخل اپ در کمتر از یک ثانیه تمام شد و فایل با حجم و SHA-256 تأیید شد، صفحه «Install unknown apps» در صورت نبود مجوز باز شد و پس از اجازه، `ACTION_INSTALL_PACKAGE` مستقیم `com.google.android.packageinstaller/com.android.packageinstaller.PackageInstallerActivity` را باز کرد بدون منوی «Open with».
  - یافته مهم گوشی: حتی APK ۲٫۴۳ مگابایتی در نصب‌کننده گرافیکی روی «Installing…» گیر می‌کند چون `com.google.android.verifier` و سرویس جداشدهٔ `com.android.vending` (Play Protect) در حال بررسی آنلاین APK هستند و در شبکه این گوشی دسترسی به سرورهای گوگل پاسخ نمی‌دهد؛ با `adb install -r` همان APK در ۲٫۴ ثانیه نصب می‌شود. راه‌حل کاربر روی این گوشی: خاموش کردن موقت «Scan apps with Play Protect» در Play Store یا نصب با adb/USB؛ در اپ نمی‌توان بررسی Play Protect سیستم را دور زد.
  - انتشار اپ: APKهای امضاشده در `DevOps/backups/android/digibit-android-1.2.3-20261219.apk` (SHA-256 `4653f714ecac0ead0f1a5c1431c4db7ac6bb42ed30219c2c9fde454465fa0e37`) و `digibit-android-staging-1.2.3-20261219.apk` (SHA-256 `5dd267f366476fd8d075ba1bd4cc500ce4f5b6f3442ed71e78a3a982fedb8ac3`)؛ ابتدا staging و سپس production با `publish-android-apk.py` منتشر شدند؛ `latest.json` هر دو دامنه نسخه `1.2.3` و versionCode `6` با SHA-256 برابر را نشان می‌دهد. پنل‌ها و nginx تغییری نکردند و مایگریشن یا تغییر بک‌اندی لازم نبود.
  - rollback اپ: انتشار دوباره APKهای ۱٫۲٫۲ با `publish-android-apk.py --prod backups/android/digibit-android-1.2.2-20261219.apk --staging backups/android/digibit-android-staging-1.2.2-20261219.apk --released-at 2026-12-19` یا نصب همان APKهای ۱٫۲٫۲ از `DevOps/backups/android/` روی دستگاه.

- **۱۹ دسامبر ۲۰۲۶: بهبود سرعت موبایل صفحهٔ اصلی (Lighthouse) با HTTP/2، تصاویر واکنش‌گرا و تعویق منابع غیرضروری (`33bca3c-20261219`).**
  - زیرساخت: در `digibit-store.conf`، `digibit-staging.conf`، `digibit-admin.conf` و `digibit-admin-staging.conf` دستور `listen` روی ۴۴۳ با `http2` اجرا شد (`listen 443 ssl http2;` و `listen [::]:443 ssl http2;`)، `nginx -t` سبز و reload شد؛ بکاپ فایل‌های قبلی در `/root/t13-2-nginx-backups/`. اکنون `https://digibitshop.ir/`، `https://staging.digibitshop.ir/` و دامنه‌های پنل با HTTP/2 پاسخ می‌دهند (قبلاً HTTP/1.1 بود و Lighthouse حدود ۹۵۰ms از این بابت جریمه می‌داد). میان‌افزار `UseStaticFiles` در `Program.cs` برای `/media` هم شد تا فایل‌های اصلی رسانه هدر `Cache-Control: public,max-age=31536000,immutable` بگیرند (قبلاً هدر نداشتند).
  - کد و قالب: کامیت `33bca3c` روی main (بر پایهٔ `26a2886` و شامل تغییرهای پرداخت)؛ `ImageSanitizer` و سرویس‌های آپلود/بک‌فیل اکنون نسخهٔ ۱۶۰px را هم در کنار ۴۰۰ و ۸۰۰ تولید می‌کنند؛ DTOها و قالب‌ها (اسلایدر اصلی، دسته‌بندی‌ها، لیست محصولات، پروموها، بنر پایین، لوگوی برندها، لوگوی هدر/فوتر و کارت‌های محصول در لیست/گرید) `srcset`/`sizes` و `preload` تصویر اول اسلایدر گرفتند. تصاویر ثابت `incredible-80.webp` (۸۰×۸۰ هم‌نسبت)، پنج `laptop-*-128.webp` و لوگوهای `digibit-logo-*-240.webp` ساخته و جایگزین شدند؛ `_Layout` برای فونت‌ها `font-display: swap` گرفت، `storefront-utilities.css` داخل `storefront.css` ادغام شد، `nice-select2` فقط در صفحات نیازمند بارگذاری می‌شود، `primeicons.css` و `chat-widget.css` غیرمسدود‌کننده (preload+onload با `noscript`) شدند و آیکون چت ۱۶۰px هم به خروجی اضافه شد؛ بارگذاری SignalR/چت مثل قبل در صفحات مجاز باقی ماند. `arino-carousels.js` اسلایدر اصلی را فوری و بقیهٔ کروسل‌ها را با `IntersectionObserver` نزدیک دید می‌سازد. بک‌فیل رسانه: staging `processed=76, skipped=1, failed=0` و production `processed=93, skipped=0, failed=0` (همهٔ نسخه‌های ۱۶۰/۴۰۰/۸۰۰ ساخته و اصل‌ها بازفشرده شدند)؛ آیکون‌های چت موجود هم `-160.webp` گرفتند.
  - آزمون‌ها: `dotnet publish -c Release -r linux-x64 --self-contained false` بدون خطا؛ تست‌های هدفمند ImageSanitizer/ProductImageRender/MediaUpload/Chat/HomeLayout/Storefront(Home)/StructuredData/PreviewFraming/Enamad/StorefrontPayment در مجموع **۲۰۲/۲۰۲** سبز (۴۹+۴۴+۱۰۹).
  - استقرار: staging با `deploy-staging.sh 33bca3c-20261219` ← `staging healthy`؛ production ابتدا بکاپ دیتابیس بازیابی‌شده `prod-20261219-pre-33bca3c-20261219.sql.gz` (۱۵۰٬۳۶۶ بایت، ۴۹ جدول، ۶ کاربر) و بکاپ رسانه `/srv/digibit/backups/media/prod-20261219-pre-t13-2-backfill.tar.gz` (۷٬۵۴۳٬۴۳۹ بایت) گرفته شد، سپس `deploy-api.sh 33bca3c-20261219` ← `traffic -> green (8082)` و `healthy: 33bca3c-20261219`؛ `current-green`، `current-worker`، `staging/current` و `last-known-good` روی `33bca3c-20261219` و `current-blue` روی `26a2886-20261219` (rollback، از نسخهٔ قبل از کارت پرداخت) قرار گرفت؛ پنل‌ها روی `46a1509-20261219` ماندند. هش فایل‌های سروشده: `Digibit.Api.dll` `4694f909...`، `storefront.css` `718e1ce3...`، `arino-carousels.js` `9e883c38...` و `chat-widget.js` `16136c04...` با بیلد محلی یکی است.
  - بررسی زنده/Lighthouse: گزارش موبایل با پروفایل تمیز و بدون افزونه (`chrome-extension=0`) روی production: **Performance 95، Accessibility 100، Best Practices 96، SEO 100**؛ FCP 1.5s، LCP 2.2s، TBT 190ms، CLS 0 و حجم کل ۸۶۰KiB (قبل: Performance 73، Best Practices 92، FCP 2.7s، LCP 4.4s، TBT 310ms، حجم ۲٬۵۴۵KiB)؛ گزارش staging هم **98/100/100** و SEO 69 به‌خاطر `noindex` عمدی staging است. گزارش‌ها: `lighthouse reports/digibitshop.ir-t13-2-20261219-214442.json` و `lighthouse reports/staging-t13-2-20261219-213916.json`؛ `/health/live` و `/health/ready` staging و production ۲۰۰، صفحات `/`، `/products`، `/cart`، `/login` ۲۰۰، `srcset`ها و فایل‌های ۱۶۰/۸۰۰ با هدر immutable سرو می‌شوند و `GET /api/v1/chat/widget` هر دو محیط `iconUrl160` می‌دهند؛ `journalctl -p err` سرویس‌ها خالی است.
  - rollback: API تولید `digibit-switch-api.sh blue` ← `26a2886-20261219` و worker `ln -sfn /srv/digibit/api/releases/26a2886-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/26a2886-20261219 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ بازگردانی رسانه در صورت نیاز با استخراج `prod-20261219-pre-t13-2-backfill.tar.gz` در `/srv/digibit/data` و دیتابیس از بکاپ `prod-20261219-pre-33bca3c-20261219.sql.gz`؛ Nginx config قبلی در `/root/t13-2-nginx-backups/` و repo commit `350b214`؛ بدون مایگریشن.

- **۱۹ دسامبر ۲۰۲۶: کارت نتیجهٔ پرداخت برای پرداخت موفق (سبز با آیکون چک) و ناموفق (قرمز با آیکون ضربدر) به شکل کارت مرکزی مرجع (`26a2886-20261219`).**
  - کد بک‌اند: کامیت `26a2886` روی main (`feat(payment): redesign callback result card for success and failure`) صفحهٔ `Pages/Payment/Callback.cshtml` را از حالت قبلی به یک کارت مرکزی ۳۴rem با هدر رنگی، دایرهٔ سفید و آیکون SVG تبدیل کرد: موفق با سبز `#15803d` و تیک، ناموفق/لغوشده/پیدانشده با قرمز `#dc2626` و ضربدر، در حال بررسی با کهربایی `#b45309` و ساعت. بدنه ردیف‌های مشخصات (شماره سفارش، مبلغ، تاریخ/زمان، کد پیگیری، درگاه، وضعیت) را با جداکننده نشان می‌دهد؛ ناموفق علاوه بر پیام سرور، کادر «علت احتمالی» با فهرست علت‌های رایج (برای رد شدن درگاه) و کادر آبی راهنمای بازگشت وجه تا ۷۲ ساعت دارد؛ بررسی کارشناس کادر کهربایی با هشدار «دوباره پرداخت نکنید» دارد. دکمه‌های اصلی/ثانویه تمام‌عرض با حداقل ارتفاع ۴۸px و رنگ هم‌راستا با وضعیت، و نوار پایینی پشتیبانی با شمارهٔ تماس به‌صورت لینک `tel:` و آیکون تلفن (حداقل ۴۴px) اضافه شد. کارت موفق کلاس `receipt-print` و دکمهٔ چاپ را حفظ کرد و راهنماهای چاپ/دارک‌مود/موبایل/کاهش حرکت در `wwwroot/css/storefront.css` اضافه شد. در `Callback.cshtml.cs` خلاصهٔ تراکنش (شماره سفارش، مبلغ و زمان تلاش) برای وضعیت‌های غیرموفق هم بارگذاری می‌شود و ویژگی `GatewayCode` برای تشخیص خطای «تراکنش پیدا نشد» اضافه شد. مرحله‌بندی قدیمی `_CheckoutSteps` از صفحه حذف شد. endpoint، مایگریشن یا Swagger جدیدی اضافه نشد.
  - آزمون‌ها: `dotnet build -c Release` بدون خطا؛ تست‌های هدفمند `StorefrontPaymentTests`، `PaymentTests` و `PaymentVerifyTests` در مجموع **۸۱/۸۱** سبز (دو تست در اجرای موازی به دلیل تداخل فایل `jwt-keys.json`/قالب دیتابیس تست خطا دادند و جداگانه دوباره سبز شدند)؛ تست جدید `Callback_failed_shows_the_result_card_with_reasons_and_actions` و بررسی‌های توسعه‌یافتهٔ کارت موفق/ناموفق سبز، شامل هایلایت‌های سبز/قرمز، آیکون‌های SVG، ردیف‌های سفارش و دکمه‌های بازگشت.
  - بررسی زنده staging با Playwright: با کاربر، دو سفارش و دو تراکنش آزمایشی موقت (`09120009998`، `UITEST-PAY-OK`/`UITEST-PAY-NO`، `SIM-UITEST-OK/NO-20261219`) صفحهٔ موفق با هدر و دکمهٔ سبز `rgb(21, 128, 61)`، تیک SVG، ردیف‌های سفارش/مبلغ/تاریخ/کد پیگیری/زرین‌پال/وضعیت و صفحهٔ ناموفق با هدر و دکمهٔ قرمز `rgb(220, 38, 38)`، ضربدر SVG، ردیف‌های سفارش/زمان تلاش/مبلغ، کادر علت احتمالی، کادر آبی بازگشت وجه و دکمه‌های ورود برای پیگیری و بازگشت به سبد خرید رندر شدند. لینک‌های `/login?...`، `/`، `/cart` و `/login` وضعیت ۲۰۰ دادند؛ دکمهٔ چاپ `window.print()` را صدا زد؛ خطای جاوااسکریپت صفر بود؛ موبایل ۳۹۰px، دسکتاپ و دارک‌مود درست بودند و کارت سرریز افقی نداشت (۱۲px سرریز موجود دسکتاپ از `mega-menu-fire-target` هدر قدیمی است). داده‌های آزمایشی سپس از دیتابیس staging حذف شدند. اسکرین‌شات‌ها: `tasks and arc/chat/qa/payment-result-success-desktop.png`، `payment-result-failure-desktop.png`، `payment-result-success-mobile.png`، `payment-result-failure-mobile.png`، `payment-result-success-dark.png`، `payment-result-failure-dark.png` و `payment-result-*-page-desktop/mobile.png`.
  - استقرار: staging با `deploy-staging.sh 26a2886-20261219` ← `staging healthy: 26a2886-20261219`؛ production با بکاپ بازیابی‌شده `prod-20261219-pre-26a2886-20261219.sql.gz` (۱۵۰٬۰۱۷ بایت، ۴۹ جدول، ۶ کاربر) و `deploy-api.sh 26a2886-20261219` ← `traffic -> green (8082)` و `healthy: 26a2886-20261219`؛ `current-green`، `current-worker` و `staging/current` روی `26a2886-20261219` و `current-blue` روی `71816c5-20261219`؛ `last-known-good` = `26a2886-20261219`؛ پنل‌ها روی `46a1509-20261219` ماندند؛ `/health/ready` هر دو دامنه ready و `journalctl -p err` تازه خالی. هش `storefront.css` روی HTTPS staging و production با فایل محلی یکی است (`9f3280763cde`) و `storefront.js` بدون تغییر (`2ec6bd7120a8`)؛ صفحهٔ callback با Authority ناشناس روی هر دو دامنه کد ۴۰۴، نشانه‌های کارت جدید، آیکون ضربدر، نوار پشتیبانی و `noindex` را دارد و نشانهٔ `payment-cta` قدیمی را ندارد. پرداخت موفق/ناموفق production با تراکنش واقعی بانکی آزمایش نشد؛ همان آرتیفکت در staging از ابتدا تا انتها تست شده است.
  - rollback: API تولید `digibit-switch-api.sh blue` ← `71816c5-20261219` و worker `ln -sfn /srv/digibit/api/releases/71816c5-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/71816c5-20261219 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل‌ها بدون تغییر؛ بدون مایگریشن.

- **۱۹ دسامبر ۲۰۲۶: انتشار اپ اندروید ۱٫۲٫۲ با آپدیت داخل اپ و بیلد فشرده R8.**
  - اپ اندروید: کامیت `94006b8` (`fix(AND-CH4-08): download and verify updates in app and shrink release`) روی main؛ `UpdateDownloader` فایل APK را داخل اپ به `cache/updates` دانلود می‌کند، درصد پیشرفت را نشان می‌دهد، حجم و SHA-256 را طبق `latest.json` بررسی می‌کند و فایل ناقص یا نامعتبر را پاک می‌کند؛ `UpdateInstaller` با `FileProvider` و مجوز `REQUEST_INSTALL_PACKAGES` نصب‌کننده اندروید را باز می‌کند و در صورت نبود اجازه، صفحه «نصب برنامه‌های ناشناس» را باز می‌کند. بیلد ریلیز با `isMinifyEnabled=true` و `isShrinkResources=true` ساخته شد؛ حجم APK از ۹٬۲۱۰٬۸۹۴ به ۲٬۴۳۰٬۲۹۲ بایت و dex از حدود ۲۲ به ۲٫۹۳ مگابایت رسید. تست‌های JVM **۴۹۲/۴۹۲** (۲۴۶ در هر فلیور) شامل تست‌های جدید `UpdateDownloaderTest` و `verifyNoForbiddenDependencies` سبز؛ `assembleProdRelease` و `assembleStagingRelease` امضا شدند و `apksigner` اثر انگشت گواهی `85:5b:0e:7b:10:83:8f:ad:af:87:13:a1:9e:17:1a:0d:53:d1:11:8f:56:63:a1:4c:7a:18:04:91:df:8e:5f:97` را تأیید کرد.
  - اسموک LDPlayer API 28: APKهای staging و prod نسخه ۱٫۲٫۲ نصب و بدون کرش باز شدند (صفحه ورود staging با برچسب «پایگاه آزمایشی (استیجینگ)» و صفحه ورود prod با برچسب «پایگاه اصلی (تولید)»). روی APK نسخه ۱٫۲٫۱، دیالوگ به‌روزرسانی نسخه ۱٫۲٫۲ را از `latest.json` staging نشان داد و با زدن دکمه دریافت، مرورگر Chrome هشدار «File might be harmful» را نشان داد که دلیل نیاز به دانلود داخل اپ در ۱٫۲٫۲ است. خود جریان دانلود و نصب داخل اپ چون ۱٫۲٫۲ اولین بیلد دارای این قابلیت است، در `QA-007` برای انتشار بعدی ثبت شد.
  - انتشار اپ: APKهای امضاشده در `DevOps/backups/android/digibit-android-1.2.2-20261219.apk` (SHA-256 `2ad75763eb980d601bc7e90b4d71d5d502c2c50b800fc0be5006dbe729df5c8f`) و `digibit-android-staging-1.2.2-20261219.apk` (SHA-256 `25490f7aa8e1a31ced34ed7a4724628b6c0023f44834cee2d60d0ff0a8124aaf`)؛ ابتدا staging با `publish-android-apk.py --staging ... --released-at 2026-12-19` منتشر و با HTTPS تأیید شد، سپس production با `publish-android-apk.py --prod ... --released-at 2026-12-19` منتشر شد. بررسی HTTPS هر دو دامنه: `latest.json` نسخه `1.2.2` و versionCode `5`، حجم ۲٬۴۳۰٬۲۹۲ بایت و SHA-256 دانلودشده برابر manifest و فایل محلی. پنل‌ها و nginx تغییری نکردند و مایگریشن یا تغییر بک‌اندی لازم نبود.
  - rollback اپ: انتشار دوباره APKهای ۱٫۲٫۱ با `publish-android-apk.py --prod backups/android/digibit-android-1.2.1-20261219.apk --staging backups/android/digibit-android-staging-1.2.1-20261219.apk --released-at 2026-12-19` یا نصب همان APKهای ۱٫۲٫۱ از `DevOps/backups/android/` روی دستگاه.

- **۱۹ دسامبر ۲۰۲۶: انتشار اپ اندروید ۱٫۲٫۱ با بازگشت خودکار محیط به تولید هنگام خروج از حساب.**
  - اپ اندروید: کامیت‌های `a0cdc6d` (`fix(AND-CH4-06): reset environment to build default when session ends`) و `a9755d3` (`chore(release): release Android app 1.2.1`) روی main؛ با خروج از حساب، انقضای نشست یا باز شدن اپ بدون نشست فعال، `AuthRepository` از طریق hook مربوط به پایان نشست، محیط را به پیش‌فرض همان بیلد برمی‌گرداند و داده‌های رویداد محیط قبلی پاک می‌شود؛ در APK تولید صفحه ورود روی `https://digibitshop.ir` و در APK استیجینگ روی `https://staging.digibitshop.ir` می‌ماند. تست‌های JVM **۴۸۴/۴۸۴** (۲۴۲ در هر فلیور) و `verifyNoForbiddenDependencies` سبز؛ `assembleProdRelease` و `assembleStagingRelease` با امضا ساخته شدند و `apksigner` اثر انگشت گواهی `85:5b:0e:7b:10:83:8f:ad:af:87:13:a1:9e:17:1a:0d:53:d1:11:8f:56:63:a1:4c:7a:18:04:91:df:8e:5f:97` را روی هر دو APK تأیید کرد.
  - انتشار اپ: APKهای امضاشده در `DevOps/backups/android/digibit-android-1.2.1-20261219.apk` (SHA-256 `a7295d2542a9741dcb0d94181c0a5c87bc0cfc8db4f0c57c920d115838b8bcef`، ۹٬۲۱۰٬۸۹۴ بایت) و `DevOps/backups/android/digibit-android-staging-1.2.1-20261219.apk` (SHA-256 `39ad2e0921943add8eb925b4f35c5ea0f32e71604bf6a924618445a62c182290`، ۹٬۲۱۰٬۸۹۴ بایت)؛ ابتدا staging با `publish-android-apk.py --staging ... --released-at 2026-12-19` منتشر و با HTTPS تأیید شد، سپس production با `publish-android-apk.py --prod ... --released-at 2026-12-19` منتشر شد. بررسی HTTPS هر دو دامنه: `latest.json` نسخه `1.2.1` و versionCode `4`، دانلود APK با `HTTP 200`، نوع `application/vnd.android.package-archive`، حجم ۹٬۲۱۰٬۸۹۴ بایت، `Content-Disposition` پیوست و `Cache-Control: no-store`، و SHA-256 دانلودشده برابر فایل محلی و manifest. پنل‌ها و nginx تغییری نکردند و مایگریشن یا تغییر بک‌اندی لازم نبود.
  - rollback اپ: انتشار دوباره APK نسخه ۱٫۲٫۰ با `publish-android-apk.py --prod backups/android/digibit-android-1.2.0-20261219.apk --staging backups/android/digibit-android-staging-1.2.0-20261219.apk --released-at 2026-12-19` یا نصب همان APKهای ۱٫۲٫۰ از `DevOps/backups/android/` روی دستگاه؛ اسموک روی دستگاه به دلیل نبود گوشی/امولاتور متصل در `QA-006` ثبت شد.

- **۱۹ دسامبر ۲۰۲۶: پنل جمع‌شوندهٔ کد تخفیف زیر بخش «تکمیل اطلاعات ارسال» در تسویه‌حساب (`71816c5-20261219`).**
  - کد بک‌اند: کامیت `71816c5` روی main (`feat(checkout): move expandable coupon panel under shipping info`) در `Pages/Checkout.cshtml` نوار زرد بالای صفحه و کارت مخفی قبلی کد تخفیف را حذف کرد و یک کارت جمع‌شونده با ردیف «کد تخفیف» و سوییچ دسترس‌پذیر (`role="switch"`، `aria-checked`، `aria-controls`) دقیقاً بین بخش «تکمیل اطلاعات ارسال» و «روش ارسال را انتخاب کنید» گذاشت. باز کردن سوییچ، ورودی کپسولی با متن راهنمای «کد تخفیف جدید را وارد کنید» و دکمهٔ «ثبت» داخل همان کادر را نشان می‌دهد؛ بستن سوییچ کد اعمال‌شده را پاک و جمع سفارش را به حالت اول برمی‌گرداند. رنگ‌ها از زبان طراحی پروژه (نارنجی برند، کارت گرد سفید/تیره، آیکون بلیت با پس‌زمینهٔ نارنجی ملایم) آمده و حالت دارک و موبایل هم پوشش داده شده است؛ `storefront.js` باز و بسته شدن، فوکوس خودکار، ثبت با کلیک یا Enter، حالت در انتظار، پیام موفقیت/خطا، پاک شدن کد با ویرایش ورودی و جلوگیری از ارسال فرم اصلی با Enter را مدیریت می‌کند. endpoint، مایگریشن یا Swagger جدیدی اضافه نشد.
  - آزمون‌ها: `Checkout_page_shows_the_automatic_discount_and_its_name` و `Checkout_coupon_handler_returns_discount_and_bad_code_is_rejected` **۲/۲** سبز (شامل ترتیب قرارگیری کارت بین آدرس و روش ارسال، نبود نوار قدیمی، وجود سوییچ/ورودی/دکمهٔ ثبت و نشانه‌های CSS/JS) و `node --check` روی `storefront.js` سبز.
  - بررسی زنده staging با Playwright: با کاربر و سبد آزمایشی موقت، مرز عمودی بخش آدرس ۲۴۹ تا ۷۹۲، کارت کد تخفیف ۸۰۸ تا ۸۸۳ و روش ارسال از ۸۹۹ بود (دقیقاً زیر تکمیل اطلاعات). کارت در حالت بسته سوییچ خاموش و بدنهٔ مخفی داشت؛ با یک کلیک باز شد، ورودی فوکوس گرفت، رنگ سوییچ نارنجی برند شد و دکمهٔ «ثبت» داخل کادر جا گرفت. کد نامعتبر `NOPE` پیام قرمز «کد تخفیف معتبر نیست.» داد؛ کد موقت `UITEST10` با Enter ثبت شد، پیام سبز «کد تخفیف اعمال شد: ۱٬۰۰۰ تومان تخفیف» و مقدار مخفی `UITEST10` و نام «کد تخفیف» و مجموع ۵۹٬۰۰۰ تومان را نشان داد؛ با خاموش کردن سوییچ مقدار مخفی، ورودی، پیام و تخفیف پاک شد. موبایل ۳۹۰×۸۴۴ سرریز افقی صفر و کارت و ورودی داخل کادر بودند؛ حالت تیره پس‌زمینه/متن درست داشت؛ خطای صفحه صفر. کاربر، سبد و کد تخفیف آزمایشی سپس از دیتابیس staging حذف شدند. اسکرین‌شات‌ها: `tasks and arc/chat/qa/checkout-coupon-closed-desktop.png`، `checkout-coupon-open-desktop.png`، `checkout-coupon-applied-desktop.png`، `checkout-coupon-open-mobile.png` و `checkout-coupon-open-dark.png`.
  - استقرار: staging با `deploy-staging.sh 71816c5-20261219` ← `staging healthy: 71816c5-20261219`؛ production با بکاپ بازیابی‌شده `prod-20261219-pre-71816c5-20261219.sql.gz` (۱۴۹٬۸۹۷ بایت، ۴۹ جدول، ۶ کاربر) و `deploy-api.sh 71816c5-20261219` ← `traffic -> blue (8080)` و `healthy: 71816c5-20261219`؛ `current-blue`، `current-worker` و `staging/current` روی `71816c5-20261219` و `current-green` روی `f6cd0ae-20261219`؛ `last-known-good` = `71816c5-20261219`؛ پنل‌ها روی `46a1509-20261219` ماندند؛ `/health/ready` هر دو دامنه ready و `journalctl -p err` چند دقیقه اخیر خالی. هش فایل‌های سروشده روی HTTPS staging و production با فایل محلی یکی است (`storefront.js` با SHA-256 شروع `2ec6bd7120a8` و `storefront.css` شروع `152eaaa73f62`) و نشانه‌های کارت جدید و حذف نوار قدیمی در هر دو محیط سرو می‌شوند. صفحهٔ تسویه‌حساب production با حساب مشتری واقعی و سبد تست نشد؛ همان آرتیفکت در staging از اول تا آخر تست شده است.
  - rollback: API تولید `digibit-switch-api.sh green` ← `f6cd0ae-20261219` و worker `ln -sfn /srv/digibit/api/releases/f6cd0ae-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/f6cd0ae-20261219 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل‌ها بدون تغییر؛ بدون مایگریشن.

- **۱۹ دسامبر ۲۰۲۶: آیکون چشم رمز عبور، ورود خودکار با تکمیل کد پیامکی و WebOTP برای تشخیص پیامک توسط کروم اندروید (`f6cd0ae-20261219`).**
  - کد بک‌اند: کامیت `f6cd0ae` روی main (`feat(auth): add password eye toggles, otp auto-submit and WebOTP sms`). پارشال `Pages/Shared/_PasswordToggle.cshtml` با دکمهٔ دسترس‌پذیر (`aria-label`، `aria-pressed`، `aria-controls` و دو آیکون چشم باز/خط‌خورده) به همهٔ پنج فیلد رمز استورفرانت اضافه شد: ورود با رمز (`Login.cshtml` #pw-password)، ثبت‌نام کامل (`Register.cshtml` #reg-password) و سه فیلد بخش رمز پروفایل (`Profile/Info.cshtml` #pw-current، #pw-new، #pw-repeat)؛ فیلد مخفی انتقال رمز در ثبت‌نام و فیلد شماره موبایل دست نخوردند. `storefront.css` دکمهٔ ۴۰×۴۰ داخل ورودی را با حالت فوکوس و دارک‌مود جا می‌دهد و `storefront.js` فقط `type` ورودی و `aria-label`/`aria-pressed`/آیکون را عوض می‌کند و رمز را جایی ذخیره یا لاگ نمی‌کند.
  - ورود خودکار OTP: با کامل شدن شش رقم در جعبه‌های `[data-otp]` (تایپ رقم آخر، paste یا پر شدن خودکار)، `sync` مقدار مخفی را می‌سازد و پس از ۱۲۰ میلی‌ثانیه `form.requestSubmit()` را صدا می‌زند؛ اگر کاربر هنوز رقم را پاک کند ارسال لغو می‌شود. همین رفتار برای فرم تأیید ثبت‌نام هم فعال است. صفحهٔ کد ورود اکنون `navigator.credentials.get({ otp: { length: 6 }, signal })` را با `OTPCredential` صدا می‌زند، کد برگشتی را در جعبه‌ها می‌ریزد و خودکار وارد می‌کند؛ `autocomplete="one-time-code"` هم برای پرکردن بومی مرورگر باقی است.
  - قالب پیامک WebOTP: `SmsGateway` در صورت تنظیم `Site__Url` (تولید: `https://digibitshop.ir`) یا `Sms:WebOtpOrigin`، آخرین خط پیامک OTP را `@digibitshop.ir #code` می‌کند تا Chrome اندروید با WebOTP و iOS با one-time-code تشخیص دهد. چون قالب تأییدشدهٔ SMS.ir این خط آخر را نمی‌پذیرد، ارسال OTP در SMS.ir وقتی دامنه و خط فرستنده تنظیم باشد از مسیر `send/bulk` با همان خط فرستنده و متن `کد ورود شما {code} است.\n@digibitshop.ir #code` انجام می‌شود؛ در نبود دامنه یا خط فرستنده به قالب verify برمی‌گردد. Kavenegar هم همین خط را به متن اضافه می‌کند. endpoint، مایگریشن یا Swagger جدیدی اضافه نشد؛ XML doc کلاس `SmsGateway` به‌روز شد.
  - آزمون‌ها: `StorefrontTests.Auth_pages_render_password_toggles_and_otp_script_hooks` و تست‌های `BatchTenTests` دربارهٔ پیامک WebOTP (SMS.ir و Kavenegar) در مجموع **۵/۵** سبز؛ `node --check` روی `storefront.js` سبز. تست‌ها وجود دکمه‌های چشم در ورود، ثبت‌نام کامل و سه فیلد پروفایل، و اسکریپت‌های `data-password-toggle`/`OTPCredential`/`requestSubmit` و متن دقیق WebOTP را بررسی می‌کنند.
  - بررسی زنده staging با Playwright: آیکون چشم در ورود، ثبت‌نام کامل و پروفایل (فیلدهای جدید و تکرار) با کلیک نوع ورودی را بین `password` و `text` عوض کرد و `aria-label`/`aria-pressed` و آیکون خط‌خورده هم‌گام شدند؛ دکمه ۴۰×۴۰ داخل کادر ورودی بود و خطای جاوااسکریپت صفر. ورود پیامکی با شمارهٔ آزمایشی موقت: پس از تایپ آخرین رقم، بدون کلیک روی دکمه، صفحه خودکار به `/register?step=details` رفت (شش جعبه و `autocomplete="one-time-code"`). با جایگزینی آزمایشی `OTPCredential` و `navigator.credentials.get`، درخواست با `{otp:{length:6}}` و AbortSignal ثبت شد و با تحویل کد، ورود خودکار انجام شد. کاربران و چالش‌های آزمایشی پس از تست از دیتابیس staging حذف شدند. اسکرین‌شات‌ها: `tasks and arc/chat/qa/storefront-login-password-eye-staging.png`، `storefront-register-password-eye-staging.png` و `storefront-profile-password-eye-staging.png`.
  - استقرار: staging با `deploy-staging.sh f6cd0ae-20261219` ← `staging healthy: f6cd0ae-20261219`؛ production با بکاپ بازیابی‌شده `prod-20261219-pre-f6cd0ae-20261219.sql.gz` (۱۴۸٬۷۴۹ بایت، ۴۹ جدول، ۶ کاربر) و `deploy-api.sh f6cd0ae-20261219` ← `traffic -> green (8082)` و `healthy: f6cd0ae-20261219`؛ `current-green`، `current-worker` و `staging/current` روی `f6cd0ae-20261219` و `current-blue` روی `0666318-20261219`؛ `last-known-good` = `f6cd0ae-20261219`؛ پنل‌ها روی `46a1509-20261219` ماندند؛ `/health/ready` هر دو دامنه ready و `journalctl -p err` چند دقیقه اخیر خالی. هش فایل‌های سروشده روی HTTPS staging و production با فایل محلی یکی است (`storefront.js` شروع `1ef21c908dc7` و `storefront.css` شروع `6aeb02388018`)؛ صفحه‌های `/login` و `/register?mode=full` هر دو محیط دکمه‌های چشم را دارند و Playwright روی production تغییر نوع رمز در ورود و ثبت‌نام را تأیید کرد (خطای صفحه صفر)؛ اسکرین‌شات `storefront-login-password-eye-prod.png`. روی production هیچ پیامک واقعی در این تست ارسال نشد و تحویل واقعی WebOTP به گوشی اندروید در `QA-005` ثبت شد.
  - rollback: API تولید `digibit-switch-api.sh blue` ← `0666318-20261219` و worker `ln -sfn /srv/digibit/api/releases/0666318-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging به `0666318-20261219`؛ پنل‌ها بدون تغییر؛ بدون مایگریشن. با rollback ارسال OTP به قالب verify قبلی SMS.ir برمی‌گردد.

- **۱۹ دسامبر ۲۰۲۶: متن پیام ویجت چت از پنل قابل تغییر شد و آیکون حباب به پیام اضافه شد (`0666318-20261219` / `46a1509-20261219`).**
  - بک‌اند: کامیت `0666318` روی main (`feat(chat): make storefront teaser prompt configurable from admin`) ستون nullable جدید `StoreSettings.ChatPromptText` با مایگریشن `20261219113552_AddChatPromptText` (حداکثر ۱۶۰ کاراکتر) را اضافه کرد؛ `GET /api/v1/chat/widget` اکنون `promptText` را هم برمی‌گرداند و `PUT /api/v1/admin/settings/chat-prompt` با مجوز `chat.manage` متن را نرمال‌سازی می‌کند (حذف فاصله‌های اضافه)، بیش از ۱۶۰ کاراکتر را با ۴۲۲ رد می‌کند، متن خالی را به `null` برمی‌گرداند تا پیام پیش‌فرض آنلاین/آفلاین برگردد، رویداد audit با اکشن `settings.chat-prompt` ثبت می‌کند و با `prompt.changed` تغییر را به تب‌های باز استورفرانت می‌فرستد. `Program.cs` مسیر chat-prompt را به مجوز `ChatManage` نگاشت کرد (نه `SettingsWrite`)؛ مستندات Swagger در `EndpointDocumentation.cs` و XML docهای تازه اضافه شدند. در استورفرانت نیز یک آیکون حباب گفتگو با پس‌زمینه گرادیان نارنجی کنار متن پیام قرار گرفت و `chat-widget.js` متن پیکربندی‌شده و رویداد زنده `prompt.changed` را اعمال می‌کند.
  - بک‌اند تست‌ها: فیلتر `ChatTests` و `Storefront_chat_proxy_cookie_antiforgery_and_hidden_pages` **۸/۸** سبز؛ `node --check` روی `chat-widget.js` سبز. تست‌های جدید ذخیره/پاک‌کردن متن، رد متن بلندتر از ۱۶۰ کاراکتر، ۴۰۳ برای ادمین بدون `chat.manage` و وجود `promptText` در پاسخ Config را پوشش می‌دهند.
  - پنل بک‌آفیس: کامیت `46a1509` روی main پنل (`feat(chat): add widget prompt text setting`) مدل `ChatWidgetConfig.promptText`، متد `updatePrompt` در `ChatService` و بخش «متن پیام بالای آیکون چت» را با textarea، شمارنده توضیحی، دکمه‌های «ذخیره پیام» و «بازگردانی پیام پیش‌فرض» به دیالوگ «تنظیمات ویجت چت» اضافه کرد؛ `Chat.mdx`، `ChatService.mdx`، `ChatModels.mdx` و Storybook به‌روز شدند. تست‌های هدفمند `ng test --include "src/app/features/chat/**/*.spec.ts"` **۲۸/۲۸** در ۶ فایل سبز، `eslint` سبز، `npm run build` و `npm run build-storybook` سبز.
  - بررسی زنده staging با Playwright: ورود به پنل staging و باز کردن «گفتگوی آنلاین» ← «تنظیمات ویجت»؛ دیالوگ textarea خالی و دکمه ذخیره غیرفعال را نشان داد. با نوشتن «سلام! برای خرید و مشاوره همین‌جا پیام بدهید» و ذخیره، متن روی تب باز استورفرانت بدون رفرش (از طریق `prompt.changed`) به همان عبارت تغییر کرد و حباب با آیکون ۳۰×۳۰ گرادیان نارنجی و SVG در بالای لانچر و داخل کادر نمایش داده شد. با زدن «بازگردانی پیام پیش‌فرض» متن برگشت و textarea خالی شد. آیکون و صدای پاپ (دو اسیلاتور) در staging و production در دسکتاپ 1280×800 و موبایل 390×844 تأیید شدند؛ خطای صفحه صفر. اسکرین‌شات‌ها: `tasks and arc/chat/qa/storefront-chat-prompt-icon-staging.png`، `backoffice-chat-prompt-setting-staging.png`، `storefront-chat-prompt-icon-prod-desktop.png` و `storefront-chat-prompt-icon-prod-mobile.png`.
  - استقرار staging: بکاپ بازیابی‌شده `staging-20261219-pre-0666318-20261219.sql.gz` (۱۵۸٬۴۱۹ بایت، ۴۹ جدول، ۱۲ کاربر) پیش از استقرار دارای مایگریشن؛ `deploy-staging.sh 0666318-20261219` ← `staging healthy: 0666318-20261219` (مایگریشن `AddChatPromptText` اعمال شد)؛ پنل `deploy-admin-staging.sh 46a1509-20261219` ← `staging panel deployed: 46a1509-20261219`.
  - استقرار production: بکاپ بازیابی‌شده `prod-20261219-pre-0666318-20261219.sql.gz` (۱۴۳٬۹۴۲ بایت، ۴۹ جدول، ۶ کاربر)؛ `deploy-api.sh 0666318-20261219` ← `traffic -> blue (8080)` و `healthy: 0666318-20261219`؛ مایگریشن `AddChatPromptText` روی دیتابیس production اعمال شد؛ `current-blue`، `current-worker` و `staging/current` روی `0666318-20261219`، `current-green` روی `df10575-20261219` برای rollback و `last-known-good` = `0666318-20261219`. پنل `deploy-admin.sh 46a1509-20261219` ← `admin deployed: 46a1509-20261219`. هش‌های سروشده روی HTTPS staging و production با بیلد محلی یکی‌اند (`index.html` با SHA-256 شروع `8c98775b8345` و `main-54B3T4JU.js` شروع `e2728538997c`)؛ `/health/ready` هر دو دامنه ready، `/api/v1/chat/widget` هر دو محیط دارای کلید `promptText` با مقدار پیش‌فرض `null` و صفحه اصلی دارای آیکون جدید است؛ `journalctl -p err` خطای اپ ندارد (تنها خطای sshd مربوط به قطع اتصال است).
  - rollback: API تولید `digibit-switch-api.sh green` ← `df10575-20261219` و worker `ln -sfn /srv/digibit/api/releases/df10575-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging به `df10575-20261219`؛ پنل هر دو محیط به `bbf34d1-20261219`؛ ستون جدید nullable و افزودنی است و کد قدیمی با آن سازگار است (در صورت نیاز داده از بکاپ‌های بالا). هنگام rollback پنل و بک‌اند را با هم برگردانید چون نسخه قدیمی پنل دکمه پیام ندارد و نسخه قدیمی بک‌اند endpoint جدید را ندارد.

- **۱۹ دسامبر ۲۰۲۶: پیام دعوت و صدای پاپ بالای آیکون چت استورفرانت (`df10575-20261219`).**
  - کد بک‌اند: `78b6b5d` (`feat(chat): add storefront chat teaser prompt and unlockable pop sound`) و اصلاح چیدمان `df10575` (`fix(chat): keep storefront prompt bubble inside narrow and wide viewports`) روی main؛ `_ChatWidget.cshtml` دکمه `#chat-prompt` را بالای لانچر اضافه کرد، CSS آن را در دسکتاپ/موبایل/دارک‌مود داخل کادر نگه می‌دارد و JS متن پیام را بر اساس آنلاین/آفلاین بودن («سلام! سوالی دارید؟ همین‌جا پیام بدهید» / «پیام بدهید؛ در اولین فرصت پاسخ می‌دهیم») نشان می‌دهد، با کلیک پنل باز می‌شود و پنل باز شدن پیام را پنهان و پس از بستن دوباره نمایش می‌دهد. صدای پاپ Web Audio یک بار در هر Session با ورود پیام پخش می‌شود و اگر مرورگر Autoplay را تا اولین لمس/کلیک/کلید مسدود کند، همان اولین تعامل آن را آزاد و پخش می‌کند. هیچ endpoint، مایگریشن یا تغییر Swagger/XML جدیدی ندارد.
  - آزمون‌ها: `ChatHardeningTests.Storefront_chat_proxy_cookie_antiforgery_and_hidden_pages` **۱/۱** سبز (وجود `chat-prompt`، متن پیش‌فرض و نشانه‌های CSS/JS)، `node --check` روی `chat-widget.js` سبز. بررسی زنده staging و production با Playwright در دسکتاپ ۱۲۸۰×۸۰۰ و موبایل ۳۹۰×۸۴۴: پیام بالای آیکون و داخل کادر است، متن آفلاین درست نمایش داده شد و متن آنلاین با پاسخ Config آنلاین تأیید شد؛ کلیک روی آن پنل را باز و پیام را پنهان می‌کند، بعد از بستن پنل پیام برمی‌گردد و صدا دو اسیلاتور (پاپ) را اجرا می‌کند؛ دارک‌مود هم بررسی شد؛ خطای صفحه صفر. اسکرین‌شات‌ها: `tasks and arc/chat/qa/storefront-chat-prompt-prod-desktop.png` و `storefront-chat-prompt-prod-mobile.png`.
  - استقرار: staging با `deploy-staging.sh 78b6b5d-20261219` و سپس `df10575-20261219` (هر دو healthy)؛ production با بکاپ بازیابی‌شده `prod-20261219-pre-df10575-20261219.sql.gz` (۱۴۳٬۷۷۳ بایت، ۴۹ جدول، ۶ کاربر) و `deploy-api.sh df10575-20261219` ← `traffic -> green (8082)` و `healthy: df10575-20261219`؛ `current-green`، `current-worker` و `staging/current` روی `df10575-20261219` و `current-blue` روی `160d866-20261219`؛ `last-known-good` = `df10575-20261219`؛ `/health/ready` هر دو دامنه ready و `journalctl -p err` برای سرویس‌های وب خطای اپ ندارد (تنها خطای ثبت‌شده sshd مربوط به قطع اتصال است).
  - rollback: API تولید `digibit-switch-api.sh blue` ← `160d866-20261219` و worker `ln -sfn /srv/digibit/api/releases/160d866-20261219 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ staging `ln -sfn /srv/digibit/staging/releases/160d866-20261219 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ بدون مایگریشن.

- **۱۹ دسامبر ۲۰۲۶: انتقال خودکار SuperAdmin از production به staging (`160d866-20261219`) و انتشار اپ اندروید ۱٫۲٫۰.**
  - بک‌اند: کامیت `160d866` روی main بک‌اند (`feat(auth): add production-to-staging SuperAdmin handoff`) دو مسیر `POST /api/v1/auth/admin/staging-handoff` (فقط production، نیازمند ادمین فعال با مجوز `*`) و `POST /api/v1/auth/admin/staging-handoff-login` (فقط staging) را اضافه کرد؛ توکن HMAC-SHA256 با عمر ۱۲۰ ثانیه، audience `digibit-staging` و JTI یک‌بارمصرف در کش توزیع‌شده، ثبت رویدادهای audit، و مستندسازی Swagger/نقشه endpointها. تست‌ها: `StagingHandoffTests` **۶/۶** و `AuthTests` **۱۱/۱۱** سبز.
  - تنظیمات محیط: `Auth__StagingHandoff__Secret` مشترک در `/srv/digibit/api/.env` و `/srv/digibit/staging/api.env` (مقدار در `access.env` زیر `STAGING_HANDOFF_SECRET`، بدون چاپ در لاگ/چت)؛ production فقط `IssueEnabled=true`/`AcceptEnabled=false` و staging فقط `IssueEnabled=false`/`AcceptEnabled=true`. بکاپ‌های env: `/root/api.env.bak-handoff-20261219-135512` و `/root/staging-api.env.bak-handoff-20261219-135512`.
  - استقرار staging: آرتیفکت publish از `160d866` در `digibit-staging-160d866-20261219.tar.gz`؛ `deploy-staging.sh 160d866-20261219` ← `staging healthy: 160d866-20261219`.
  - بکاپ و استقرار production: بکاپ با بازیابی آزمایشی سالم `prod-20261219-pre-160d866-20261219.sql.gz` (۱۴۲٬۳۶۹ بایت، ۴۹ جدول، ۶ کاربر)؛ `deploy-api.sh 160d866-20261219` ← `traffic -> blue (8080)` و `healthy: 160d866-20261219`؛ `current-blue` و `current-worker` و `staging/current` روی `160d866-20261219`، `current-green` روی `a31c035-20261219` برای rollback و `last-known-good` = `160d866-20261219`؛ `/health/ready` هر دو دامنه `{"status":"ready"}` و `journalctl -p err` سه دقیقه اخیر خالی.
  - بررسی زنده handoff: فراخوانی staging با توکن ساخته‌شده از secret مشترک (بدون چاپ مقدار) پاسخ `200` با access/refresh و نقش `Admin` داد و `/api/v1/auth/me` با همان access پاسخ `200` و مجوز `*` برگرداند؛ روی production مسیر issue بدون احراز هویت `401` و مسیر accept غیرفعال `503` («ورود خودکار از محیط اصلی در این سرور فعال نیست.») داد؛ روی staging توکن نامعتبر `401` گرفت.
  - اپ اندروید ۱٫۲٫۰ (main `74235c0`، versionName `1.2.0`، versionCode `3`): رفع جهت حباب‌های گفتگو/تیکت و جای دکمه ارسال، رفع فاصله کیبورد پاسخ تیکت، کادر جستجوی تمام‌عرض و واکنش‌گرا، ورودی رمز چپ‌به‌راست با دکمه نمایش/پنهان، رفع کادر سیاه برچسب فیلد در تم تیره، باز شدن مستقیم صفحه مجوز باتری و راهنمای ساده برندها، بررسی خودکار/دستی به‌روزرسانی از `latest.json` پنل، صدای جداگانه برای هر ۷ نوع اعلان و انتقال خودکار SuperAdmin از production به staging. آزمون‌ها: JVM **۴۷۸/۴۷۸** (۲۳۹ در هر فلیور) و Instrumentation/Compose **۳۱/۳۱** روی LDPlayer API 28؛ `apksigner` اثر انگشت گواهی `85:5b:0e:7b:10:83:8f:ad:af:87:13:a1:9e:17:1a:0d:53:d1:11:8f:56:63:a1:4c:7a:18:04:91:df:8e:5f:97` را تأیید کرد.
  - انتشار اپ: APKهای امضاشده در `DevOps/backups/android/digibit-android-1.2.0-20261219.apk` (SHA-256 `6194e8ae95ad7761ed338f465eac0bf430ed248c39218a1c8e2858dbe3ca4165`، ۹٬۲۱۰٬۸۹۴ بایت) و `digibit-android-staging-1.2.0-20261219.apk` (SHA-256 `7af26f9cb65b24a46b27be2c9a0fb9c4008faa2fd66e6fdcf809aa52d62c36e4`)؛ انتشار با `publish-android-apk.py --prod ... --staging ... --released-at 2026-12-19`؛ بررسی HTTPS هر دو دامنه: `latest.json` نسخه ۱٫۲٫۰ و versionCode ۳، APK با `HTTP 200` و SHA-256 برابر manifest و فایل محلی. اسموک LDPlayer: APK staging با ادمین staging وارد شد، APK prod صفحه ورود تولید را بدون کرش نشان داد؛ صفحه ورود تیره بدون کادر سیاه، ذخیره زنگ «Adara» در تنظیمات، بررسی دستی «آخرین نسخه» و صفحه مجوز باتری بررسی شد؛ جزئیات در `tasks and arc/chat/qa/android-device-matrix.md`. تست زنده انتقال SuperAdmin از production روی دستگاه و دیالوگ نسخه جدید با manifest بالاتر به‌خاطر `OPS-007`/نبود نسخه بالاتر در `QA-004` ثبت شد.
  - rollback بک‌اند: API تولید به green (`a31c035-20261219`) طبق بند نسخه‌های مستقر و staging به `a31c035-20261219`؛ envها از بکاپ‌های `*.bak-handoff-20261219-135512` قابل بازگشت‌اند (بدون مایگریشن). rollback اپ: نصب APK نسخه ۱٫۱٫۰ از `DevOps/backups/android/` یا انتشار دوباره با `publish-android-apk.py`؛ پنل‌ها تغییری نکردند و روی `bbf34d1-20261219` هستند.

- **۱۹ دسامبر ۲۰۲۶: دانلود اپلیکیشن اندروید از صفحه ورود و داخل پنل (`bbf34d1-20261219`) و انتشار خودکار آخرین APK روی هر دو محیط.**
  - پنل: کامیت `bbf34d1` روی main پنل (`feat(shared): add Android app download link to login and topbar`) کامپوننت مشترک `AppDownload` را اضافه کرد؛ لینک دانلود در کارت ورود (زیر جداکننده «یا») و آیکون دانلود در نوار بالای پنل قرار گرفت. لینک همیشه به `/downloads/android/digibit-android-latest.apk` اشاره می‌کند و نسخه را از `/downloads/android/latest.json` با `cache: no-store` می‌خواند. تست‌های `app-download.spec.ts` و `topbar.spec.ts` **۲۶/۲۶** سبز، `ng build` و `build-storybook` سبز.
  - Nginx: بلوک‌های exact برای `latest.json` و `digibit-android-latest.apk` در `nginx/digibit-admin.conf` و `nginx/digibit-admin-staging.conf` اضافه شد (فقط همین دو فایل، `Cache-Control: no-store` و برای APK هدر `Content-Disposition: attachment; filename="digibit-android.apk"`). کانفیگ production در `/etc/nginx/sites-available/digibit-admin.conf` (لینک `sites-enabled`) و کانفیگ staging در هر دو `sites-available` و `sites-enabled` به‌روزرسانی شد (فایل staging یک کپی معمولی در `sites-enabled` بود و includeهای `digibit-hubs`/`digibit-staging-hubs` هم در repo و سرور حفظ شدند). بکاپ‌ها: `/root/nginx-backup-digibit-admin-20261219-132016.conf`، `/root/nginx-backup-digibit-admin-staging-20261219-132016.conf`، `/root/nginx-backup-digibit-admin-staging-enabled-20261219-132126.conf` و `...-available-20261219-132126.conf`؛ `nginx -t` سبز و nginx ری‌لود شد.
  - انتشار APK: اسکریپت `scripts/publish-android-apk.py` اضافه شد؛ نسخه/versionCode را از APK با `aapt2` می‌خواند، SHA-256 و حجم را در `latest.json` می‌نویسد و فایل‌ها را اتمیک در `/srv/digibit/downloads/android/prod/` و `/srv/digibit/downloads/android/staging/` جایگزین می‌کند. اجرای اول برای نسخه ۱٫۱٫۰: prod `27692ab7…` (۹٬۱۷۸٬۱۰۲ بایت، versionCode 2) و staging `326d0a40…` (۹٬۱۷۸٬۱۰۲ بایت، versionCode 2). بررسی HTTPS هر دو دامنه: `latest.json` با نسخه ۱٫۱٫۰، `HTTP 200`، `Content-Type: application/vnd.android.package-archive`، `Content-Length: 9178102`، `Content-Disposition: attachment`، `Cache-Control: no-store` و SHA-256 دانلودشده برابر فایل محلی.
  - استقرار پنل: بیلد از `bbf34d1` با `index.html` هش `9a5e4345…` و `main-GM3E67BY.js` هش `fe8102f7…`؛ ابتدا staging با `deploy-admin-staging.sh bbf34d1-20261219` ← `staging panel deployed: bbf34d1-20261219` و سپس production با `deploy-admin.sh bbf34d1-20261219` ← `admin deployed: bbf34d1-20261219`؛ `current` هر دو محیط `releases/.../bbf34d1-20261219` و هش فایل‌های سروشده روی HTTPS هر دو دامنه با بیلد محلی یکی است. بررسی زنده با Playwright: صفحه ورود staging و production لینک «دانلود اپلیکیشن اندروید نسخه ۱.۱.۰» با `href="/downloads/android/digibit-android-latest.apk"` و `download` دارند؛ پس از ورود واقعی به پنل staging آیکون نوار بالا با `aria-label` شامل نسخه ۱.۱٫۰ و همان `href` دیده شد. `journalctl -p err` پنج دقیقه اخیر خالی.
  - rollback: پنل هر دو محیط به `0737c34-20261219` (دستور بالا)؛ کانفیگ‌های nginx از بکاپ‌های بالا قابل بازگردانی‌اند؛ فایل‌های دانلود با اجرای دوباره اسکریپت روی APK قدیمی یا حذف دو فایل از `/srv/digibit/downloads/android/<prod|staging>/` برمی‌گردند؛ مایگریشن یا تغییر بک‌اندی لازم نبود. راهنمای به‌روزرسانی بعدی در `docs/runbooks/android-release.md` اضافه شد.

- **۱۹ دسامبر ۲۰۲۶: نسخه ۱٫۱٫۰ اپ اندروید، استقرار پنل `0737c34-20261219` و ثبت فول‌سوییت نهایی بک‌اند.**
  - اپ اندروید نسخه ۱٫۱٫۰ (main `1995213`، versionName `1.1.0`، versionCode `2`): بازطراحی Lemon Design System با فونت Vazirmatn و تم روشن/تیره، تب‌های تیکت‌ها و پیام‌های تماس (پاسخ تیکت و ایمیل/تماس برای پیام تماس)، نمایش نام و نقش پاسخ‌دهنده در تاریخچه گفتگو و تیکت، خواندن مجوزها از `/api/v1/auth/me` و تب‌های مجوزمحور، گزینه ذخیره رمزنگاری‌شده نام کاربری/رمز و ورود با اثر انگشت، و تعویض محیط تولید/آزمایشی برای حساب دارای `*`.
  - آزمون‌های اپ: JVM **۴۴۰/۴۴۰** (۲۲۰ تست در هر فلیور) و Instrumentation/Compose **۲۶/۲۶** روی LDPlayer اندروید ۹ (API 28) سبز؛ `verifyNoForbiddenDependencies` سبز. APKهای امضاشده prod و staging با `apksigner` اثر انگشت `855b0e7b10838fadaf8713a19e171a0d53d1118f5663a14c7a180491df8e5f97` را تأیید کردند و در `DevOps/backups/android/digibit-android-1.1.0-20261219.apk` و `digibit-android-staging-1.1.0-20261219.apk` ذخیره شدند (APKهای ۱٫۰٫۰ برای rollback باقی است).
  - اسموک LDPlayer: روی staging ورود با نشان محیط آزمایشی، تب پیش‌فرض گفتگوها، تب‌های پنج‌گانه SuperAdmin، بخش «محیط اتصال»، لیست و جزئیات تیکت با نقش «مشتری»/«پشتیبان»، ارسال واقعی پاسخ «ok» و ثبت آن، و حالت خالی تماس‌ها تأیید شد؛ روی production فقط صفحه ورود با برچسب «پایگاه اصلی (تولید)» باز شد (ورود انجام نشد). اسکرین‌شات‌ها در `tasks and arc/chat/qa/` با پیشوند `android-1.1.0-`. تست اثر انگشت روی سنسور واقعی و برنامه ایمیل/شماره‌گیر در `QA-003` ثبت شد و ماتریس دستگاه در `QA-002` باز است.
  - پنل: کامیت `0737c34` روی main پنل (`feat(access): label support app permissions and add guidance`) برچسب‌های فارسی مجوزهای اپلیکیشن پشتیبانی (`chat.manage`، `tickets.manage`، `contacts.manage`) و متن راهنمای ساخت/ویرایش کاربر را روشن‌تر کرد. بیلد `npm run build` با `index.html` هش `4ef7979d…` و `main-22HTTMXG.js` هش `48585d62…` ساخته شد و همان آرشیو روی staging و production مستقر شد: staging ابتدا `deploy-admin-staging.sh 0737c34-20261219` ← `staging panel deployed`، سپس production با `deploy-admin.sh 0737c34-20261219` ← `admin deployed`؛ `current` هر دو محیط `releases/.../0737c34-20261219` است و هش `index.html` و `main-22HTTMXG.js` سروشده روی HTTPS هر دو محیط با بیلد محلی یکی است؛ `nginx -t` سبز و `journalctl -p err` پنج دقیقه اخیر خالی؛ پنل تولید و staging هر دو از `0737c34-20261219` به `99f9618-20261217` قابل rollback هستند. تست هدفمند `access-page.spec.ts` ۸/۸، `ng build` و `build-storybook` سبز.
  - بک‌اند: فول‌سوییت نهایی فاز ۲ روی main `ac55676` با تمپلیت `digibit_test_template_phase2_full5` **۸۳۹/۸۳۹ Passed / ۰ Failed / ۰ Skipped** (۴۲m۴۱s) سبز شد و `BE-032` بسته شد؛ کد production تغییر نکرد و آرتیفکت فعال همان `a31c035-20261219` ماند (اصلاح‌های اخیر فقط تستی بودند). rollbackهای API/worker/staging طبق بند بعدی بدون تغییر است.

- **۱۹ دسامبر ۲۰۲۶: OPS-CH2-02 استقرار بک‌اند فاز ۲ روی staging و production و انتشار اپ اندروید ۱٫۰٫۰.**
  - بکاپ staging با بازیابی آزمایشی سالم: `staging-20261219-pre-a31c035-20261219.sql.gz` (۱۵۴٬۷۲۰ بایت، ۴۹ جدول، ۱۲ کاربر). استقرار staging با همان آرتیفکت `a31c035-20261219` ← healthy؛ مایگریشن `20261218074217_AddAdminEventIndexes` اعمال و ۵ ایندکس `CreatedAt` ساخته شد؛ اسموک API: login/refresh/events با ادمین staging همه ۲۰۰، `Cache-Control: no-store`، `since` نامعتبر ۴۲۲، `events` بدون احراز هویت ۴۰۱؛ ثبت یک فرم تماس آزمایشی رویداد `contact.created` را در فید آورد و رکورد آزمایشی بعداً حذف شد.
  - بکاپ production با بازیابی آزمایشی سالم: `prod-20261219-pre-a31c035-20261219.sql.gz` (۱۳۰٬۱۰۹ بایت، ۴۹ جدول، ۶ کاربر). استقرار API با همان آرتیفکت `a31c035-20261219`: `deploy-api.sh` اسلات idle یعنی green (8082) را سالم کرد و ترافیک را به green برد (`traffic -> green (8082)`، `healthy: a31c035-20261219`)؛ blue با `68ff32c-20261217` برای rollback ماند؛ worker به `a31c035-20261219` رفت؛ `last-known-good` = `a31c035-20261219`. مایگریشن `AddAdminEventIndexes` اعمال و ۵ ایندکس ساخته شد؛ `https://digibitshop.ir/`، `/health/ready` و `admin.digibitshop.ir` همه ۲۰۰؛ لاگ خطای green و worker ده دقیقه اول خالی؛ اسموک رویدادها با ادمین production: login/refresh/events همه ۲۰۰، `no-store`، `since` نامعتبر ۴۲۲ و بدون احراز هویت ۴۰۱.
  - اپ اندروید: بیلدهای ریلیز prod و staging امضا شدند و اثر انگشت با گواهی keystore یکی بود؛ اسموک روی LDPlayer اندروید ۹: نسخه staging ورود، لیست گفتگوها، سرویس foreground و نوتیفیکیشن رویداد تماس (کانال `digibit_events`) را نشان داد؛ نسخه production ورود، لیست گفتگوها، سرویس foreground و خروج از حساب با دیالوگ تایید و توقف سرویس را با موفقیت طی کرد. اسکرین‌شات‌ها در `tasks and arc/chat/qa/android-staging-smoke.png` و `android-prod-smoke.png`.
  - آزمون‌ها: `AdminEventTests` ۵۹/۵۹ و تست‌های هدفمند ترکیبی ۸۶/۸۶ و پرداخت ۸۴/۸۴ سبز؛ دو تست زمان‌بندی `AdminEventTests` در اجرای موازی اولیه با افزایش مهلت‌ها اصلاح شدند (`eb4a7ce`) و فول‌سوییت بک‌اند دوباره اجرا شد. اپ اندروید ۳۵۴/۳۵۴ JVM و ۲۲/۲۲ Instrumentation روی LDPlayer API 28 سبز. ماتریس دستگاه واقعی/API 26 و 36 در بدهی `QA-002` ثبت شد.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `68ff32c-20261217` و `ln -sfn /srv/digibit/api/releases/68ff32c-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ rollback staging: `ln -sfn /srv/digibit/staging/releases/68ff32c-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل‌ها بدون تغییر `99f9618-20261217`؛ اپ: نسخه قبلی APK نصب شود یا نسخه فعلی حذف و نسخه قبلی نصب شود.

- **۱۸ دسامبر ۲۰۲۶: OPS-CH2-01 کلید امضای اپ اندروید و راهنمای انتشار.**
  - keystore در `DevOps/keys/digibit-android-release.jks` (PKCS12، RSA 4096، alias `digibit-release`، اعتبار ۱۰٬۰۰۰ روز، اثر انگشت SHA-256 `85:5B:0E:7B:10:83:8F:AD:AF:87:13:A1:9E:17:1A:0D:53:D1:11:8F:56:63:A1:4C:7A:18:04:91:DF:8E:5F:97`); پشتیبان `keys/backups/digibit-android-release-20261218.jks`؛ رمزها فقط زیر کلیدهای `ANDROID_*` در `access.env`.
  - تست بازیابی: کپی موقت از پشتیبان با `keytool -list -v` اثر انگشت یکسان داد؛ هیچ keystore/رمزی در گیت نیست (`git check-ignore` تأیید کرد).
  - راهنما: `docs/runbooks/android-release.md` (بیلد، `apksigner`، نصب APK مستقیم، متن بازار/مایکت، بازیابی keystore، rollback).
  - **۱۹ دسامبر ۲۰۲۶ (تکمیل OPS-CH2-01):** بیلد ریلیز `prod` و `staging` اپ از `main` ریپوی اندروید (`fca6f33`) با keystore امضا شد؛ `apksigner` اثر انگشت `855b0e7b10838fadaf8713a19e171a0d53d1118f5663a14c7a180491df8e5f97` را تایید کرد (یکسان با اثر انگشت گواهی). APKها در `DevOps/backups/android/digibit-android-1.0.0-20261219.apk` و `digibit-android-staging-1.0.0-20261219.apk` (خارج از گیت) هستند؛ APK ریلیز روی LDPlayer اندروید ۹ نصب و صفحه ورود بدون خطا باز شد.

- **۱۷ دسامبر ۲۰۲۶، ۲۳:۳۷ تا ۲۳:۴۰: استقرار مدیریت منوها روی production پس از اجرای کامل تست‌ها (`68ff32c-20261217` API و `99f9618-20261217` پنل؛ بدون مایگریشن جدید).**
  - تست‌های پیش از استقرار: فول‌سوییت پنل **۱۸۶۳/۱۸۶۳** در ۲۰۳ فایل با coverage (statements ۸۴٫۵۱٪، branches ۷۹٫۶۵٪، functions ۷۲٫۱۶٪، lines ۸۶٫۵۵٪) و `npm install` همگام با lock؛ فول‌سوییت بک‌اند **۷۸۰/۷۸۰** در یک اجرای کامل با `-- xUnit.MaxParallelThreads=4` و تمپلیت جداگانهٔ `digibit_test_template_menus_full` (۴۵٫۳ دقیقه، بدون خطا؛ اجرای پیشین با موازی‌سازی کامل/تمپلیت مشترک به‌خاطر پر شدن اتصال‌های PostgreSQL کند شده بود). به `BE-028` دست نزدم؛ صاحب بدهی تصمیم می‌گیرد.
  - بکاپ پیش از استقرار production با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `prod-20261217-pre-68ff32c.sql.gz` (۱۲۹٬۴۰۸ بایت، ۴۹ جدول، ۶ کاربر).
  - آرتیفکت‌ها همان فایل‌های مستقرشده روی staging بودند (ارتقای همان بیلد بدون rebuild): آرشیو مجدد از releaseهای staging (`Digibit.Api.dll` هش `25e6df2a…`، `main-6HMBO3YS.js` هش `b2431137…`) و استقرار روی production؛ آرشیوهای `/tmp` پس از استقرار پاک شدند.
  - استقرار API: `deploy-api.sh 68ff32c-20261217` ← اسلات idle یعنی blue روی پورت ۸۰۸۰ سالم شد، ترافیک به blue منتقل شد (`traffic -> blue (8080)`، `healthy: 68ff32c-20261217`)، `current-worker` به `68ff32c-20261217` رفت و `last-known-good` برابر `68ff32c-20261217` شد؛ green با `8e67c07-20261217` برای rollback ماند.
  - استقرار پنل: `deploy-admin.sh 99f9618-20261217` ← `admin deployed: 99f9618-20261217`؛ `current` = `/srv/digibit/www/releases/backoffice/99f9618-20261217`.
  - بررسی‌ها: `prod_ready=200`، `https://digibitshop.ir/` ۲۰۰، `https://admin.digibitshop.ir/` ۲۰۰؛ هش `Digibit.Api.dll` و `main-6HMBO3YS.js` روی سرور با استیجینگ یکی است؛ `digibit-web@blue`، `digibit-web@green`، `digibit-worker` و `digibit-api-staging` همه active؛ بالاترین مایگریشن همان `20261217172839_AddChatIdempotency` است و `StoreSettings` production همچنان `HeaderJson`/`FooterJson` NULL با نام فروشگاه «دیجی‌بیت مارکت»؛ smoke عمومی production: `data-footer-text="aboutBody"`، `data-footer-max="1000"` و `data-menu-region` هدر/فوتر در HTML، ارجاع پنل به `main-6HMBO3YS.js` با هش درست، `/api/v1/admin/menus` بدون احراز هویت ۴۰۱ و `/api/v1/chat/widget` ۲۰۰؛ `journalctl -p err/warning` پانزده دقیقهٔ اخیر برای blue و worker خالی.
  - staging روی همان دو نسخه `68ff32c-20261217` / `99f9618-20261217` بود و دوباره تأیید شد (`staging_ready=200`، `staging.digibitshop.ir` ۲۰۰، `admin-staging.digibitshop.ir` ۲۰۰)؛ پنل staging همان `99f9618-20261217` است.
  - rollback تولید: API `digibit-switch-api.sh green` ← `8e67c07-20261217` و worker `ln -sfn /srv/digibit/api/releases/8e67c07-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ پنل `ln -sfn /srv/digibit/www/releases/backoffice/4e45bc1-20261217 /srv/digibit/www/backoffice/current && systemctl reload nginx`. rollback staging بدون تغییر: `8e67c07-20261217` / `4e45bc1-20261217`.

- **۱۷ دسامبر ۲۰۲۶، ۲۲:۳۰ تا ۲۳:۲۰: تکمیل کارهای باقی‌ماندهٔ فاز ۱ گفتگو (بدون تغییر کد production).**
  - ذخیره‌سازی: طبق درخواست مالک فقط `Storage__Provider=local` در production و staging فعال است و پیوست‌ها روی دیسک همان سرور می‌مانند؛ مسیر S3 استفاده نمی‌شود (بدهی `BE-029` بسته شد).
  - آیکون ویجت: فایل برند ۵۱۲×۵۱۲ `android-chrome-512x512.png` از طریق API پنل آپلود و sanitize شد؛ staging `/media/861f2817ca7643428d56535f1f5b5262.webp` و production `/media/97970452097a4e4681c0cb6ddf4730c2.webp`؛ هر دو با HTTP 200 و در `/api/v1/chat/widget` برگشتند (بدهی `BO-020` بسته شد).
  - بازیابی بکاپ: یک فایل آزمایشی در `/srv/digibit/data/chat-uploads` ساخته شد، بکاپ گرفته و از tar استخراج و تأیید شد؛ سپس فایل آزمایشی پاک و بکاپ تمیز `2026-12-17.tar.gz` (۱۸۳ بایت) دوباره گرفته شد و در local mirror شد؛ پوشهٔ production صفر فایل دارد.
  - Redis backplane: دو نمونهٔ محلی API از بیلد `68ff32c` روی پورت‌های 5072 و 5074 با Redis محلی و پیشوند `digibit-crosstest` اجرا شدند؛ پیام ارسالی به نمونهٔ اول در هاب ادمین نمونهٔ دوم دریافت شد (`cross-instance Redis backplane ok`). بدهی `OPS-008` بسته شد.
  - مرورگرها و دسترس‌پذیری: جریان مهمان و پنل در Firefox، WebKit (Safari) و Chromium روی staging اجرا شد؛ axe روی ویجت و لیست پنل هیچ violation جدی/بحرانی نداشت؛ صفحه‌خوان واقعی همچنان تست نشده (`BO-021` بسته شد و `BO-023` برای صفحه‌خوان واقعی باز است).
  - E2E پنل: `e2e/chat.spec.ts` با API واقعی محلی و پنل اجرا شد؛ ۲ تست (setup + chat) سبز. CI پنل برای `4e45bc1` و `99f9618` سبز است (Lint/typecheck/unit/build و Playwright) و `BO-022` بسته شد؛ فقط مشاهدهٔ CI بک‌اند ممکن نشد (`BE-030` باز است).
  - فول‌سوییت بک‌اند: روی main `68ff32c` با `-- xUnit.MaxParallelThreads=4` اجرا شد: **۷۸۰/۷۸۰ Passed / ۰ Failed / ۰ Skipped** در ۳۸m۲۸s؛ `BE-028` بسته شد.
  - داده‌های تست مرورگرها از staging پاک شدند؛ فقط گفتگوهای واقعی باقی ماندند.

- **۱۷ دسامبر ۲۰۲۶، ۲۲:۲۵ تا ۲۲:۳۵: مدیریت منوها — جابه‌جایی منوی هدر با موس، شکل آیکون‌ها، متن‌های ثابت فوتر و ویرایش مستقیم متن فوتر در پیش‌نمایش؛ فقط staging.**
  - کد: بک‌اند `68ff32c` (`feat(menus): save editable footer texts and support inline editing`) روی main `8e67c07`؛ پنل `99f9618` (`feat(menus): reorder header items and edit footer texts inline`) روی main `956c997` (شامل چت `8e67c07` و پنل `4e45bc1` و اصلاحات چت `956c997`).
  - بک‌اند: `FooterLayout`/`FooterJson` حالا `texts` (ساعت پاسخگویی ۲۰۰، عنوان معرفی ۲۰۰، متن معرفی ۱۰۰۰، کپی‌رایت ۵۰۰، طراحی و توسعه ۲۰۰ کاراکتر) دارند؛ `Resolve` برای JSON قدیمی بدون `texts` ستون‌ها را نگه می‌دارد و متن‌های پیش‌فرض را با نام فروشگاه می‌سازد؛ `/api/v1/admin/menus` و `/api/v1/admin/footer` متن‌ها را نرمال/اعتبارسنجی/ذخیره می‌کنند (کلیدهای `footer.texts.field`) و `_FooterArino` پنج متن را با `data-footer-text`/`data-footer-default`/`data-footer-max` رندر می‌کند؛ `editor-bridge.js` متن‌های فوتر را فقط وقتی پیش‌نویس منوها آماده و قابل‌ویرایش است `contenteditable` می‌کند، کلیک روی متن فوتر drawer را باز نمی‌کند و تغییر را با `footerText` می‌فرستد و `layout.footerTexts` را اعمال می‌کند؛ مستندات Swagger دو endpoint به‌روز شد. مایگریشن جدیدی لازم نبود (`FooterJson`/`HeaderJson` همان ستون‌های nullable قبلی‌اند).
  - پنل: `MenusDraft` مشترک (`shared/services/menus-draft.ts`) پیش‌نویس/ذخیره را از `MenuManager` جدا کرد تا drawer `/editor` و ویرایش داخل iframe یک پیش‌نویس داشته باشند و «ذخیره» بالای ادیتور پیش‌نویس معتبر منوها را هم بفرستد؛ در تب هدر جابه‌جایی آیتم‌ها با `cdkDropList` و دستهٔ موس با کلید پایدار ردیف فعال شد و انتخابگر آیکون شکل هر ۹ آیکون را با SVG نشان می‌دهد؛ در تب فوتر پنج فیلد متن ثابت اضافه شد و پیام‌های `footerText`/`footerTexts` پیش‌نمایش را هم‌گام می‌کنند؛ بستن drawer با پیش‌نویس ذخیره‌نشده بعد از تأیید discard و refresh می‌کند؛ تست/Storybook و MDXهای `Footer`/`Banners`/`MenusService`/`SharedModels`/`MenusDraft` به‌روز شدند.
  - تست: پنل ۷۹/۷۹ تست هدفمند (۸ فایل شامل `menu-manager`، `menu-layout`، `menus.spec`، `footer-page`، `banners-page`، `home-section-list`، `preview-bridge`، `site-preview`) سبز؛ `tsc` app/spec، ESLint/Prettier، `ng build` و `build-storybook` سبز. بک‌اند `FooterLayoutTests`+`MenusLayoutTests` **۱۶/۱۶** سبز (در اجرای غیرموازی؛ خطای قفل `jwt-keys.json` فقط در اجرای موازی تست‌ها رخ داد)؛ `dotnet build` و `node --check editor-bridge.js` سبز.
  - بکاپ پیش از استقرار staging با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `staging-20261217-pre-68ff32c.sql.gz` (۱۵۱٬۸۱۱ بایت، ۴۹ جدول، ۱۲ کاربر).
  - آرتیفکت‌ها: API `68ff32c-20261217` از worktree تمیز (`dotnet publish -c Release -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، sha256 `e33a47f1…`، `Digibit.Api.dll` `25e6df2a…`)؛ پنل `99f9618-20261217` (بدون پوشهٔ قدیمی `banners` و با `banner-guides` در ریشه، ۱۰۱ فایل، sha256 `54d6dec0…`، `main-6HMBO3YS.js` `b2431137…`)؛ هر دو در آپلود staging با هش برابر تأیید شدند.
  - استقرار staging: `deploy-staging.sh 68ff32c-20261217` ← `staging healthy`؛ `deploy-admin-staging.sh 99f9618-20261217` ← `staging panel deployed`؛ `staging` = `/srv/digibit/staging/releases/68ff32c-20261217` و پنل staging = `/srv/digibit/staging/www/backoffice/releases/99f9618-20261217`؛ `staging_ready=200` و هش DLL/`main-6HMBO3YS.js` روی سرور منطبق.
  - E2E واقعی Playwright روی staging (بدون خطای کنسول/صفحه): در `/menus` انتخابگر آیکون ۹ گزینه و ۹ مسیر SVG داشت، جابه‌جایی با موس ردیف اول و دوم منوی هدر را عوض کرد و آیکون `shop` را با آیتم جابه‌جا کرد؛ ویرایش متن طراحی در فیلد فوتر و ذخیره ۲۰۰؛ در `/editor` کلیک روی متن معرفی فروشگاه داخل iframe drawer را باز نکرد، متن به `متن فوتر داخل پیش‌نمایش` عوض شد، نشان ذخیره‌نشده و فعال‌شدن «ذخیره» دیده شد و ذخیره ۲۰۰ در API و HTML عمومی staging منعکس شد (`data-footer-text="aboutBody"` و `data-footer-max="1000"` هم بودند)؛ کلیک روی تیتر ستون فوتر drawer را روی تب فوتر با ۴ ستون و کلیک روی هدر drawer را روی تب هدر با ۵ آیتم باز کرد. سپس `HeaderJson` و `FooterJson` به NULL برگشتند و متن‌های پیش‌فرض هدر/فوتر در HTML عمومی تأیید و نبود متن‌های تستی تأیید شد.
  - production دست نخورد (فقط staging تغییر کرد)؛ rollback staging: API `ln -sfn /srv/digibit/staging/releases/8e67c07-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل `ln -sfn /srv/digibit/staging/www/backoffice/releases/4e45bc1-20261217 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`؛ مایگریشن جدیدی لازم نیست و `HeaderJson`/`FooterJson` nullable با کد قبلی سازگارند.

- **۱۷ دسامبر ۲۰۲۶، ۲۱:۵۰ تا ۲۲:۲۰: تکمیل و انتشار فاز ۱ گفتگوی آنلاین روی staging و production (`8e67c07-20261217` API و `4e45bc1-20261217` پنل؛ main ترکیبی چت + منوها + فوتر + درباره‌ما).**
  - کد: شاخهٔ `feat/chat-phase1` (کامیت‌های `b295cf6` و `41adb8d`) روی `origin/main` (`ce4954b`) به‌صورت خطی اعمال و با پنل `feat/chat-phase1-integrated` روی `b43adc6` ادغام شد؛ commitهای main: بک‌اند `8e67c07` (شامل `4583085`، `0f0745f`، `ce4954b`، `c08f952`، `8e67c07`) و پنل `4e45bc1` (شامل `b43adc6`، `539a1d3`، `20def83`، `0cfcd77`، `a20187e`، `e5d4188`، `ff06f26`، `4e45bc1`؛ مستندات دستی بعد از آن `956c997`).
  - بک‌اند: Idempotency پیام/پیوست با ستون `ClientMessageId` و ایندکس یکتا + مایگریشن `20261217172839_AddChatIdempotency`؛ Middleware برای Multipart دور زده شد؛ Worker انقضای حضور ردیف‌ها را آفلاین می‌کند و Heartbeat کهنه ادمین را آفلاین نگه می‌دارد؛ تغییر مجوز/نقش/وضعیت ادمین حضور را فوراً آفلاین می‌کند؛ `AdminChatHub` با `Context` ذخیره‌شده اتصال منقضی را واقعاً Abort می‌کند؛ `ChatStorage` از S3 خصوصی هم پشتیبانی می‌کند؛ SignalR Redis backplane با پیشوند `Chat:RedisChannelPrefix`؛ `Permissions.ChatManage` به فهرست مجوزها و `ValidateRolePermissions` اضافه شد؛ XML docs و ۱۷ endpoint در `EndpointDocumentation` (تگ Chat) کامل شد.
  - پنل: URL state (`q`, `unread`, `page`)، دیالوگ PrimeNG تنظیمات با بستن Escape و برگشت فوکوس (حتی بعد از دیالوگ تأیید)، تأیید حذف آیکون، resolver برای `/chat/:id` با `runGuardsAndResolvers: always`، ۷ فایل تست جدید (۳۱ تست)، Storybook برای Inbox/Thread و MDXهای `Features/Chat`، `Core/ChatRealtime`، `Core/ChatService`، `Core/ChatModels`، تست E2E `e2e/chat.spec.ts` و پین backend در CI به `8e67c07`؛ `docs/manual-tests.md` با چک‌لیست چت به‌روز شد.
  - زیرساخت production: `scripts/enable-prod-websockets.sh` snippet `/etc/nginx/snippets/digibit-hubs.conf` را ساخت و در `digibit-store.conf` و `digibit-admin.conf` (فایل‌های `sites-available`) include کرد (بکاپ‌ها `/root/*.bak-20261217-221521`)؛ `scripts/install-prod-chat.sh` متغیرهای `Chat__AttachmentStorageRoot=/srv/digibit/data/chat-uploads` و `Chat__RedisChannelPrefix=digibit-prod` را به `/srv/digibit/api/.env` اضافه کرد (بکاپ `/root/api.env.prod-chat-20261217-221519`)، پوشه را ساخت، `backup-chat.sh` و `watchdog.sh` جدید را نصب و کران ۰۳:۴۰ بکاپ چت را اضافه کرد؛ اولین بکاپ `2026-12-17.tar.gz` گرفته شد. staging با `set-staging-chat-storage.sh` پیشوند `digibit-staging` را گرفت. ADR در `docs/adr/0006-live-chat-signalr-redis.md`.
  - بکاپ پیش از مایگریشن (هر دو با بازیابی آزمایشی سالم): staging `staging-20261217-pre-chat-hardening.sql.gz` (۱۵۰٬۲۷۹ بایت، ۴۹ جدول، ۱۲ کاربر) و production `prod-20261217-pre-chat.sql.gz` (۱۲۸٬۱۵۷ بایت، ۴۵ جدول، ۶ کاربر).
  - تست: بک‌اند `ChatTests` **۶/۶**، `ChatHardeningTests` **۱۰/۱۰**، `StorefrontTests`+`StorefrontPaymentTests` **۱۷۷/۱۷۷** روی main ترکیبی؛ اجرای تک‌دستوری کل فایل‌ها در این محیط hang شد (بدهی `BE-028`). پنل **۱۸۵۱/۱۸۵۱** در ۲۰۳ فایل، lint/format/tsc، `build-storybook` و بیلد production سبز؛ Storybook استاتیک چهار story چت را بدون خطا رندر کرد. E2E کامل staging با Playwright: کیبورد و ARIA، متن و عکس، پاسخ زنده، آپلود/حذف آیکون با تأیید، قطع/وصل شبکه و Idempotency، ۵۶ پیام و صفحه‌بندی قدیمی‌تر، موبایل ۳۲۰px + حالت تیره + کاهش حرکت، URL state پنل و آنلاین/آفلاین زنده (CLS ≈ ۰٫۰۴۶ و LCP ≈ ۰٫۷s). smoke production: متن و عکس مهمان، ورود ادمین، پاسخ زنده، آیکون و آفلاین زنده بدون خطای کنسول؛ داده‌های تست staging و production پاک شدند.
  - استقرار: staging `deploy-staging.sh 8e67c07-20261217` و `deploy-admin-staging.sh 4e45bc1-20261217`؛ production `deploy-api.sh 8e67c07-20261217` ← `traffic -> green (8082)` و `healthy`، `deploy-admin.sh 4e45bc1-20261217` ← `admin deployed`. تأیید: `/health/ready` ۲۰۰، ویجت در صفحهٔ اصلی production، `/api/v1/chat/widget` ۲۰۰، `POST /hubs/chat/negotiate` ۲۰۰، پنل production ۲۰۰، مایگریشن‌های `AddFooterLayout`/`AddLiveChat`/`AddHeaderMenu`/`AddChatIdempotency` روی هر دو دیتابیس، `Connected to Redis` در لاگ green، watchdog بدون هشدار جدید و همهٔ سرویس‌ها active.
  - rollback API production: `digibit-switch-api.sh blue` ← `2b75b89-20261217` + worker `ln -sfn /srv/digibit/api/releases/2b75b89-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ پنل: `ln -sfn /srv/digibit/www/releases/backoffice/dd8be06-20261217 /srv/digibit/www/backoffice/current && systemctl reload nginx`؛ staging قبلی: API `d005d0b-20261217` و پنل `33090d4-20261217`؛ داده: `prod-20261217-pre-chat.sql.gz` / `staging-20261217-pre-chat-hardening.sql.gz`.

- **۱۷ دسامبر ۲۰۲۶، ۲۱:۴۳ تا ۲۱:۴۷: انتشار اصلاح رنگ نارنجی صفحه درباره ما روی staging (فقط CSS).**
  - کد: `339e224` (`fix(storefront): use brand orange across about page`) روی `d005d0b`؛ همان تغییر `ce4954b` روی main با cherry-pick روی بیلد فعلی staging. همهٔ نارنجی‌های صفحه درباره ما (متن کارت‌های آمار، هاور دکمه و آمار حالت تاریک) به `var(--color-primary)` برابر `#FF8229` یکدست شد و هاور دکمه به‌جای تیره‌شدن با `filter: brightness(1.05)` روشن‌تر می‌شود. هدر و فوتر و قابلیت‌های فعلی staging (منوها و چت) دست نخوردند؛ بدون migration و بدون endpoint جدید.
  - تست: `dotnet publish -c Release` سبز و `AboutPageTests` پاس شد. آرتیفکت `339e224-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۳۴۱٬۳۵۴ بایت، sha256 `5b045fb4…`؛ هش‌های `Digibit.Api.dll` (`fabd4443…`) و `storefront.css` (`837d4024…`).
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `staging-20261217-pre-339e224.sql.gz` (۱۵۰٬۲۷۵ بایت، ۴۹ جدول، ۱۲ کاربر).
  - staging: `deploy-staging.sh 339e224-20261217` ← `staging healthy: 339e224-20261217`؛ `current` = `/srv/digibit/staging/releases/339e224-20261217`؛ سرویس active و `/health/ready` ۲۰۰؛ `/` و `/page/about` ۲۰۰؛ HTML صفحه شامل یک `h1` و دو `about-team-card`؛ تصویر هیرو ۲۰۰ (۸۶٬۴۵۴ بایت)؛ CSS سروشده با هش `837d4024…` منطبق است و `.about-stat-value` برابر `var(--color-primary)` و هاور دکمه `filter: brightness(1.05)` است و `#d95f0e` در آن نیست؛ `journalctl -p err` سه دقیقهٔ اخیر خالی.
  - production دست نخورد. rollback staging: `ln -sfn /srv/digibit/staging/releases/d005d0b-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۲۱:۲۵ تا ۲۱:۳۰: فعال‌سازی worker انقضا و reconcile در staging؛ آزادشدن ۵ سفارش پرداخت‌نشده.**
  - ریشه: `provision-staging.sh` همهٔ workerها را برای جلوگیری از ارسال پیامک/ایمیل خاموش کرده بود، از جمله `Orders__ExpiryWorkerEnabled=false` و `Payments__ReconciliationWorkerEnabled=false`؛ staging worker جدا ندارد، پس هیچ سفارش `PendingPayment`ی منقضی نمی‌شد و موجودی رزروشده (مثلاً ۶ عدد کابل شارژ `OF-mu9ng3q6r8ji4`) قفل می‌ماند.
  - تغییر: `Orders__ExpiryWorkerEnabled=true` و `Payments__ReconciliationWorkerEnabled=true` در `scripts/provision-staging.sh` (بیلدهای تازهٔ staging) و در `/srv/digibit/staging/api.env` روی سرور؛ `Outbox__WorkerEnabled` و `Outbox__CleanupWorkerEnabled` همچنان `false` ماندند تا staging پیامک/ایمیل نفرستد. نسخهٔ کد staging دست نخورد (`d005d0b-20261217`) و production تغییری نکرد.
  - بکاپ قبل از تغییر env: `/srv/digibit/staging/api.env.pre-expiry-workers-20261217` (root:root 0600). سرویس با `systemctl restart digibit-api-staging` ری‌استارت شد؛ `/health/ready` ۲۰۰ و سرویس active.
  - تأیید: در اولین اجرای worker (۲۱:۳۰:۳۳) لاگ `Expired 5 unpaid orders` ثبت شد؛ سفارش `ORD-20261217-100022` (شمارهٔ `+989339201684`) با یادداشت «انقضای خودکار» `Cancelled` شد و موجودی واریانت `8ef36e25-f35d-4669-a7cf-87c17c63e93f` از ۰ به ۶ برگشت؛ ۴ سفارش `PendingPayment` قدیمی دیگر (۱۴:۳۹–۱۴:۴۴) هم لغو شدند و تعداد سفارش‌های PendingPayment در staging صفر است. سبد همان کاربر همچنان ۶ عدد از همان کالا را دارد (خط سبد با انقضای سفارش پاک نمی‌شود) و اکنون موجودی ۶ کافی است. خطای `Order expiry cycle failed`/`Payment reconciliation cycle failed` در لاگ نبود.
  - rollback: `cp -a /srv/digibit/staging/api.env.pre-expiry-workers-20261217 /srv/digibit/staging/api.env && systemctl restart digibit-api-staging` (و برگشت همین تغییر در `scripts/provision-staging.sh`).

- **۱۷ دسامبر ۲۰۲۶، ۲۱:۰۰ تا ۲۱:۲۰: مدیریت منوهای هدر و فوتر، ریدایرکت `/banners` به `/editor` و کنترل هدر/فوتر در ادیتور؛ فقط روی staging.**
  - بک‌اند: `4583085` (`feat(menus): manage header and footer menus from one API`) و `0f0745f` (`fix(editor): make the header clickable when the nav row is hidden`). `HeaderLayout`/`MenusLayout` با `StoreSettings.HeaderJson` (nullable، سقف ۴۰۰۰) و مایگریشن `20261217171628_AddHeaderMenu`، endpointهای واحد `GET/PUT /api/v1/admin/menus` با اعتبارسنجی ساختاری و زندهٔ هر مقصد، `GET/PUT /admin/footer` قبلی حفظ شد. هدر دسکتاپ و منوی موبایل آیتم‌های ذخیره‌شده را با آیکون‌ها و نشان تیکت رندر می‌کنند؛ مسیرهای صفحات پروفایل (از جمله `/profile/tickets`) به `link-targets` اضافه شدند. `_Layout` برای هر صفحهٔ عمومی با `?preview=1` متا و `editor-bridge.js` را تزریق می‌کند (صفحات خصوصی همچنان بسته‌اند) و کلیک روی هدر/فوتر در پیش‌نمایش پیام `selectMenu` می‌فرستد.
  - پنل: `b43adc6` (`feat(menus): manage header and footer menus and add editor drawer`). صفحهٔ `/footer` قبلی به `/menus` با عنوان «مدیریت منوها» تبدیل شد (`/footer` ریدایرکت می‌شود) و ویرایشگر مشترک `MenuManager` در `shared` دو تب هدر و فوتر دارد: ویرایش عنوان، صفحهٔ مقصد و آیکون آیتم‌های هدر (حداکثر ۱۰) و تیتر/منوهای چهار ستون فوتر (حداکثر ۱۲ لینک)، با اعتبارسنجی هم‌راستا با سرور، نگاشت خطای فیلد و حالت‌های loading/empty/error/read-only. مسیر چیدمان سایت به `/editor` منتقل و `/banners` به آن ریدایرکت شد؛ دکمهٔ «منوها» در نوار بالا و کلیک روی منوی هدر یا فوتر داخل پیش‌نمایش همان drawer را روی تب درست باز می‌کند و با ذخیرهٔ موفق پیش‌نمایش تازه می‌شود. `previewUrl` برای همهٔ صفحه‌های پیش‌نمایش `preview=1` می‌گذارد. مستندات `Footer.mdx`، `Banners.mdx`، `Core/MenusService` و `SharedModels` و Storybook به‌روز شدند.
  - تست: بک‌اند `MenusLayoutTests` **۷/۷** روی بیلد ترکیبی و `EditorSecurityTests`+`MenusLayoutTests` **۱۵/۱۵** سبز؛ `node --check editor-bridge.js` سبز. پنل تست‌های هدفمند `features/footer`، `features/banners`، `layout/sidebar`، `shared/components/menu-manager`، `shared/utils/menu-layout` و `shared/services/menus` **۲۰۷/۲۰۷** سبز؛ `tsc` app/spec، `npm run lint`، `npm run build` (development و production) و `npm run build-storybook` سبز.
  - هم‌افزایی هم‌زمان با شاخهٔ `feat/chat-phase1`: staging قبلاً `b295cf6-20261217` API (چت) و `0507799-20261217` پنل (چت) بود. بک‌اند ترکیبی `d005d0b-20261217` از `b295cf6` + `4583085` + `0f0745f` و پنل ترکیبی `33090d4-20261217` از `0507799` + `fb462b9` + `b43adc6` ساخته شد تا چت فعلی staging حفظ شود. (شاخهٔ چت بعداً `41adb8d` را هم کامیت کرد که در این بیلد نیست و توسط صاحب همان شاخه مستقر می‌شود.)
  - بکاپ پیش از مایگریشن staging با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `staging-20261217-pre-b01bc59.sql.gz` (۱۴۷٬۷۱۰ بایت، ۴۹ جدول، ۱۲ کاربر).
  - آرتیفکت‌ها: API `d005d0b-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`، حجم ۳۴٬۳۴۱٬۳۵۲ بایت، sha256 `a98c3e2f…`، هش `Digibit.Api.dll` (`3b6fda60…`)؛ پنل `33090d4-20261217` حجم ۱٬۵۱۶٬۷۷۹ بایت، sha256 `b3a6aaca…`، هش `main-LPXIGB2B.js` (`4a18ebb6…`)، ۱۰۱ فایل. هر دو در آپلود staging با هش یکسان تأیید شدند.
  - استقرار staging: `deploy-staging.sh d005d0b-20261217` ← `staging healthy`؛ `deploy-admin-staging.sh 33090d4-20261217` ← `staging panel deployed`؛ مایگریشن `20261217171628_AddHeaderMenu` اعمال شد؛ `staging` = `/srv/digibit/staging/releases/d005d0b-20261217` و پنل staging = `/srv/digibit/staging/www/backoffice/releases/33090d4-20261217`.
  - E2E واقعی Playwright روی staging: `/banners` به `/editor` ریدایرکت شد؛ کلیک روی هدر داخل پیش‌نمایش drawer را با ۵ آیتم تب هدر باز کرد و کلیک روی فوتر همان drawer را با ۴ ستون تب فوتر باز کرد؛ در `/menus` عنوان و مقصد آیتم اول هدر و تیتر ستون اول فوتر ویرایش شد، ذخیره ۲۰۰ و پیام «منوها ذخیره شد.» آمد، `GET /api/v1/admin/menus` و HTML عمومی staging (دیکدشده) عنوان/لینک جدید را نشان دادند، `/products?preview=1` اسکریپت پل را دارد و `/products` عادی ندارد؛ سپس `HeaderJson` و `FooterJson` به NULL برگشتند و هدر/فوتر پیش‌فرض تأیید شد؛ بدون خطای کنسول یا صفحه.
  - production دست نخورد: API blue `2b75b89-20261217`، green `e4258c1-20261217`، worker `2b75b89-20261217` و پنل `dd8be06-20261217`؛ نه بکاپ production گرفته شد و نه مایگریشن‌های `AddHeaderMenu`/`AddLiveChat`/`AddFooterLayout` روی آن اجرا شدند.
  - rollback staging: API `ln -sfn /srv/digibit/staging/releases/b295cf6-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل `ln -sfn /srv/digibit/staging/www/backoffice/releases/0507799-20261217 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`. ستون nullable `HeaderJson` می‌ماند و کد قبلی آن را نادیده می‌گیرد.

- **۱۷ دسامبر ۲۰۲۶، ۲۰:۲۸ تا ۲۰:۴۵: انتشار فاز ۱ گفتگوی آنلاین روی staging (`b295cf6-20261217` API و `0507799-20261217` پنل؛ شاخهٔ `feat/chat-phase1`).**
  - API و استورفرانت: چهار جدول `ChatConversations`، `ChatMessages`، `ChatAttachments`، `ChatAgentPresence` و ستون `StoreSettings.ChatIconUrl` با مایگریشن `20261217164551_AddLiveChat`؛ endpointهای ویجت، مکالمه، ارسال متن و پیوست، خواندن، حضور/Heartbeat، مدیریت گفتگوها، شمارنده خوانده‌نشده و آپلود/حذف آیکون؛ هاب‌های SignalR `/hubs/chat` و `/api/v1/hubs/admin` (احراز هویت کوکی دفتر یا Bearer/`access_token`)؛ Worker انقضای حضور و پاک‌سازی مهمان؛ ذخیره‌سازی خصوصی پیوست‌ها. ویجت چت (Razor partial، CSS و JS با SignalR، صدای پاپ یک‌بار در Session، وضعیت آنلاین/آفلاین زنده، ارسال عکس/فایل، تاریخچه و پیام زنده) در Layout استورفرانت اضافه شد و در `/checkout`، `/payment`، `/chat` و `?preview=1` نمایش داده نمی‌شود.
  - پنل: ماژول `chat` با لیست گفتگوها، صفحهٔ گفتگو، پاسخ متن/پیوست، کلید آنلاین/آفلاین، دیالوگ تنظیمات آیکون ویجت، سرویس `ChatRealtime` (صدای نوتیفیکیشن، شمارندهٔ خوانده‌نشده در سایدبار، Heartbeat) و مجوزهای `chat.view`/`chat.manage`.
  - زیرساخت staging: `map $http_upgrade $connection_upgrade` در `/etc/nginx/conf.d/digibit-websocket.conf` و snippet `/etc/nginx/snippets/digibit-staging-hubs.conf` (پروکسی WebSocket با timeout ۳۶۰۰ ثانیه برای `/hubs/` و `/api/v1/hubs/`) به کانفیگ‌های `digibit-staging.conf` و `digibit-admin-staging.conf` اضافه شد (بکاپ‌ها در `/root/*.bak-20261217-202844`)؛ `Chat__AttachmentStorageRoot=/srv/digibit/staging/data/chat-uploads` به `staging/api.env` اضافه و پوشه با مالک `digibit` ساخته شد (اسکریپت‌های `scripts/enable-staging-websockets.sh` و `scripts/set-staging-chat-storage.sh`).
  - بکاپ پیش از مایگریشن با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `staging-20261217-pre-chat.sql.gz` (۱۴۴٬۴۶۷ بایت، ۴۵ جدول، ۱۲ کاربر).
  - تست: `ChatTests` **۶/۶** و `StorefrontTests` **۱۲۸/۱۲۸** سبز؛ `sidebar.spec` **۱۵/۱۵**، `tsc` و eslint فایل‌های جدید سبز؛ E2E زنده روی staging با Playwright: ارسال متن و عکس مهمان، ورود ادمین، آنلاین‌شدن و پاسخ زنده، آپلود و بازگردانی آیکون ویجت، آفلاین‌شدن و نمایش موبایل ۳۷۵px بدون سرریز و بدون خطای کنسول.
  - rollback API staging: `ln -sfn /srv/digibit/staging/releases/b7128f0-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/4d5ad8c-20261217 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`؛ rollback داده: بازیابی `staging-20261217-pre-chat.sql.gz` (مایگریشن فقط به جلو است).

- **۱۷ دسامبر ۲۰۲۶، ۲۰:۰۵ تا ۲۰:۲۸: انتشار `c9cb3e3` (رفع نمایش تیترهای سکشن در ادیتور)، `7eccbc8` (ویرایشگر فوتر) و `fb462b9` (پنل فوتر) فقط روی staging.**
  - ریشهٔ خرابی staging/ادیتور: `applyField` در `editor-bridge.js` مقدار `textContent` خام را با متن پیش‌فرض مقایسه می‌کرد و چون بین دو `<span>` فضای خالی بود، تیترهای دوستونه (مانند «چرا» + «دیجی‌بیت شاپ؟») را با یک متن ساده بازنویسی می‌کرد؛ علاوه بر آن `scrollIntoView` سکشن را زیر هدر چسبان می‌برد و دستهٔ «جابه‌جایی» روی تیتر می‌افتاد. در `c9cb3e3` مقایسه با متن نرمال‌شده انجام می‌شود، شکل دو span حفظ و از قالب اولیه بازسازی می‌شود، تیتر سفارشی همهٔ سکشن‌های دوستونه با `SplitLastWord`/`SplitFirstWord` دو رنگ خود را نگه می‌دارد، `aria-label` متن کامل را دارد، `scroll-margin-top: 5rem` اضافه شد و دسته کمی بالاتر از محتوای سکشن قرار گرفت. `Home_custom_features_title_keeps_the_two_part_badge` اضافه شد.
  - فوتر: `StoreSettings.FooterJson` (nullable، سقف ۸۰۰۰) با مایگریشن `20261217163332_AddFooterLayout`؛ `GET/PUT /api/v1/admin/footer` چهار ستون را با اعتبارسنجی ساختاری (تیتر/عنوان ۱ تا ۸۰ کاراکتر، حداکثر ۱۲ منو در هر ستون) و اعتبارسنجی زندهٔ مقصد با `BannerLinkTarget` ذخیره/برمی‌گرداند؛ `GET /api/v1/admin/banners/link-targets` حالا مسیرهای سبد خرید، ورود، ثبت‌نام، پروفایل، پیگیری سفارش و علاقه‌مندی‌ها را هم می‌دهد؛ `_FooterArino.cshtml` ستون‌ها و لینک‌ها را از `StorefrontInfo.FooterAsync()` رندر می‌کند و نبود/خرابی JSON به پیش‌فرض چهارستونه برمی‌گردد. توضیح OpenAPI دو endpoint و link-targets به‌روز شد.
  - پنل: صفحهٔ `/footer` زیر منوی «محتوا» با چهار کارت ستون، ویرایش تیتر ستون و عنوان منو، انتخاب صفحهٔ مقصد از فهرست زندهٔ سایت، افزودن/حذف منو تا سقف ۱۲، اعتبارسنجی هم‌راستا با سرور، نمایش خطاهای فیلد سرور زیر همان فیلد و حالت‌های loading/empty/error/read-only؛ `Footer.mdx` و Storybook (`Features/Footer`) اضافه شد و scope `footer` به `commitlint.config.mjs` و آیتم «فوتر» به منوی کنار اضافه شد.
  - تست: backend **۵۵/۵۵** (`FooterLayoutTests`، `HomeLayoutTests`، `HomeLayoutValidationTests`، `EditorSecurityTests`، `U04_BannerTargetMustResolveToALivePage`) و تست تیتر دوستونهٔ features سبز؛ `node --check editor-bridge.js` سبز. backoffice **۵۰/۵۰** (`features/footer` و `layout/sidebar`)، `tsc` app/spec، `npm run lint`، `npm run build` و `npm run build-storybook` سبز.
  - بکاپ staging پیش از مایگریشن با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `staging-20261217-pre-7eccbc8.sql.gz` (۱۴۳٬۶۲۰ بایت، ۴۵ جدول، ۱۲ کاربر).
  - آرتیفکت API `7eccbc8-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۱۸۷٬۸۶۶ بایت، sha256 `de817d53…`، هش `Digibit.Api.dll` (`e72f609f…`). آرتیفکت پنل `fb462b9-20261217`: حجم ۱٬۴۸۳٬۳۴۵ بایت، sha256 `69f25c52…`، هش `main-4UMKEKQY.js` (`8228195b…`)، ۹۷ فایل؛ هش‌ها در آپلود staging منطبق شد.
  - staging: `deploy-staging.sh 7eccbc8-20261217` ← `staging healthy: 7eccbc8-20261217`؛ `deploy-admin-staging.sh fb462b9-20261217` ← `staging panel deployed`؛ مایگریشن `20261217163332_AddFooterLayout` اعمال و ستون `FooterJson` ساخته شد؛ `staging` = `/srv/digibit/staging/releases/7eccbc8-20261217`، پنل staging = `/srv/digibit/staging/www/backoffice/releases/fb462b9-20261217`؛ `/health/ready` ۲۰۰، صفحهٔ اصلی چهار عنوان پیش‌فرض فوتر و ۷ مارکر `data-section-subtitle` دارد و `journalctl -p err` پنج دقیقهٔ اخیر خالی است.
  - E2E واقعی Playwright روی staging: در `/banners` پس از انتخاب سکشن features، تیتر داخل iframe دو span («چرا» و «دیجی‌بیت شاپ؟») دارد، `top=100` زیر هدر (`bottom=64`) است و دستهٔ جابه‌جایی (`bottom=92`) با تیتر هم‌پوشانی ندارد؛ تایپ مستقیم `!` با تأخیر ۳۰۰ms فوکوس و دو span را حفظ کرد. در `/footer` چهار ستون بار شد، تیتر ستون اول و عنوان منو ویرایش و مقصد به `/blog` تغییر کرد، ذخیره ۲۰۰ و پیام موفقیت آمد، API پنل و صفحهٔ عمومی staging مقدار جدید را نشان دادند؛ سپس همهٔ مقادیر از همان فرم به پیش‌فرض برگشت و `FooterJson` هم به NULL برگردانده شد؛ بدون خطای کنسول/صفحه.
  - rollback staging: API `ln -sfn /srv/digibit/staging/releases/e4258c1-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`؛ پنل `ln -sfn /srv/digibit/staging/www/backoffice/releases/eb2886f-20261217 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`. ستون nullable `FooterJson` در staging می‌ماند و کد قبلی آن را نادیده می‌گیرد.
  - production دست نخورد و روی نسخهٔ قبلی است: API blue `2b75b89-20261217`، green `e4258c1-20261217`، worker `2b75b89-20261217` و پنل `dd8be06-20261217`؛ نه بکاپ production گرفته شد و نه مایگریشن `AddFooterLayout` روی آن اجرا شد.
  - هم‌افزایی هم‌زمان با شاخهٔ `feat/chat-phase1`: در ۲۰:۲۸ همان شب شاخهٔ چت روی staging مستقر شد (`b7128f0-20261217` API و `4d5ad8c-20261217` پنل). بک‌اند `b7128f0` روی `7eccbc8` ساخته شده و کامیت‌های ما را دارد، اما پنل `4d5ad8c` از `eb2886f` منشعب شده بود و صفحهٔ فوتر ما را نداشت. برای اینکه staging هر دو قابلیت را داشته باشد، از `4d5ad8c` یک پنل ترکیبی با cherry-pick `fb462b9` روی شاخهٔ موقت `integration/chat-footer` ساخته شد (`ace6662`، بدون تغییر شاخهٔ چت): حجم ۱٬۵۱۳٬۴۲۶ بایت، sha256 `1dff7839…`، ۱۰۰ فایل، هش `main-A7KRE2ON.js` (`58ef8acf…`). با `deploy-admin-staging.sh ace6662-20261217` روی staging مستقر شد و Playwright تأیید کرد `/footer` چهار ستون دارد، لینک «گفتگوی آنلاین» در منو هست و پیش‌نمایش تیتر features دو span سالم و بدون هم‌پوشانی با هدر/دسته دارد؛ بدون خطای کنسول/صفحه. هش `Digibit.Api.dll` فعال staging `23b171fa…` (نسخهٔ `b7128f0`) و `main-A7KRE2ON.js` (`58ef8acf…`) منطبق است. rollback پنل staging در این وضعیت: به `4d5ad8c-20261217` (چت بدون فوتر) یا `eb2886f-20261217` (قبل از هر دو)؛ rollback API staging: به `7eccbc8-20261217` (فوتر بدون چت) یا `e4258c1-20261217` (قبل از هر دو).

- **۱۷ دسامبر ۲۰۲۶، ۱۹:۳۴: برگشت درخواستی production به نسخهٔ قبلی (`2b75b89` API و `dd8be06` پنل)؛ staging دست نخورد.**
  - API production: `digibit-switch-api.sh blue` ← `2b75b89-20261217`؛ `current-worker` هم به `/srv/digibit/api/releases/2b75b89-20261217` برگشت و `digibit-worker` ری‌استارت شد؛ `last-known-good` روی `2b75b89-20261217` تنظیم شد. `current-green` روی `e4258c1-20261217` برای roll-forward باقی ماند.
  - پنل production: `ln -sfn /srv/digibit/www/releases/backoffice/dd8be06-20261217 /srv/digibit/www/backoffice/current && systemctl reload nginx`. پنل staging روی `eb2886f-20261217` و API staging روی `e4258c1-20261217` بدون تغییر ماندند.
  - داده و مایگریشن دست نخوردند: ستون nullable `Subtitle` در دیتابیس production باقی است و `2b75b89` آن را نادیده می‌گیرد؛ هیچ restore دیتابیس یا migration rollback انجام نشد.
  - تأیید: upstream روی `127.0.0.1:8080` (blue)؛ هش `Digibit.Api.dll` فعال production `c4719591…` (نسخهٔ `2b75b89`) و green/staging `aa58a166…` (`e4258c1`)؛ هش `main` پنل production `83028b7d…` (`main-DKH44OCQ.js`) و staging `b8977d87…` (`main-66QONBS3.js`)؛ هر سه health ۲۰۰؛ صفحهٔ production بدون `data-section-subtitle` (۰ مارکر) و API preview بدون فیلد `subtitle` و `/page/terms` بدون `terms-page`؛ staging همچنان ۷ مارکر زیرتیتر دارد؛ پنج سرویس active و `journalctl -p err` پنج دقیقهٔ اخیر خالی.
  - برای برگشت دوباره به نسخهٔ زیرتیتر: API `digibit-switch-api.sh green` و worker `ln -sfn /srv/digibit/api/releases/e4258c1-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`؛ پنل `ln -sfn /srv/digibit/www/releases/backoffice/eb2886f-20261217 /srv/digibit/www/backoffice/current && systemctl reload nginx`.

- **۱۷ دسامبر ۲۰۲۶، ۱۹:۰۳ تا ۱۹:۰۹: انتشار `e4258c1` (زیرتیتر و ویرایش تیتر/زیرتیتر سکشن‌ها) و `eb2886f` (پنل) روی staging و production.**
  - مدل و API: `HomeSection.Subtitle` (nullable، حداکثر ۲۰۰ کاراکتر) با مایگریشن `20261217152311_AddHomeSectionSubtitle` اضافه شد؛ `GET/PUT /api/v1/home/layout` و `GET /api/v1/home` فیلد `subtitle` را برمی‌گردانند، اعتبارسنجی سقف ۲۰۰ کاراکتر را با خطای `sections[i].subtitle` برمی‌گرداند و reset آن را پاک می‌کند. توضیح OpenAPI `PUT /api/v1/home/layout` به‌روز شد.
  - استورفرانت: تیتر و زیرتیتر سکشن‌های `features`، `categories`، `newest`، `product-list`، `popular`، `brands`، `blog` و کاروسل سفارشی (زیرتیتر اختیاری) با `data-section-title`/`data-section-subtitle` و متن پیش‌فرض پارشال رندر می‌شوند؛ بخش «چرا دیجی‌بیت شاپ؟» حالا تیتر و زیرتیتر قابل‌ویرایش دارد. `editor-bridge.js` هر دو فیلد را `contenteditable` می‌کند، پیام `subtitle` را جابه‌جا می‌کند و `layout` فقط وقتی ترتیب واقعاً عوض شده باشد DOM را جابه‌جا می‌کند تا فوکوس و مکان‌نما هنگام تایپ نپرد.
  - پنل: فیلد «زیرتیتر سکشن» با سقف ۲۰۰ کاراکتر به تنظیمات اضافه شد، `HomeLayoutStore.setSubtitle`، اعتبارسنجی و payload کامل شد و پیام‌های `title`/`subtitle` در `PreviewBridgeService` و `HomeSectionList` رد و بدل می‌شوند؛ مستندات `Banners.mdx` و Storybook به‌روز شدند.
  - تست: `node --check editor-bridge.js` سبز؛ `HomeLayoutTests`/`HomeLayoutValidationTests`/`EditorSecurityTests` **۴۹/۴۹ سبز** و ۹ تست Home در `StorefrontTests` سبز (شامل `Put_AcceptsASubtitleOverrideForAFixedSection_AndResetClearsIt` و `Subtitle_IsBoundedOnEverySection`)؛ backoffice `tsc` app/spec، تست‌های بنرها **۱۵۱/۱۵۱ سبز**، `npm run build` و `npm run build-storybook` سبز؛ Playwright روی staging: تایپ زیرتیتر در پنل با فوکوس حفظ‌شده، تایپ داخل پیش‌نمایش در تیتر و زیرتیتر با تأخیر ۳۵۰ms بدون گم‌شدن فوکوس، ذخیره و observe در API و برگرداندن مقادیر baseline بدون خطای کنسول/صفحه.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): staging `staging-20261217-pre-e4258c1.sql.gz` (۱۳۹٬۴۴۲ بایت، ۴۵ جدول، ۱۲ کاربر) و production `prod-20261217-pre-e4258c1.sql.gz` (۱۲۵٬۳۹۴ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت API `e4258c1-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۱۷۶٬۱۱۵ بایت، sha256 `b5acfe1a…`، هش `Digibit.Api.dll` (`aa58a166…`) منطبق در local، staging و production. آرتیفکت پنل `eb2886f-20261217`: حجم ۱٬۴۸۲٬۱۲۰ بایت، sha256 `0d32476c…`، هش `main-66QONBS3.js` (`b8977d87…`) و ۹۶ فایل، منطبق در staging و production.
  - staging: `deploy-staging.sh e4258c1-20261217` ← `staging healthy` و مایگریشن اعمال شد؛ `deploy-admin-staging.sh eb2886f-20261217` ← `staging panel deployed`؛ سه health endpoint ۲۰۰؛ E2E بالا روی staging سبز و مقادیر سکشن features به baseline برگشت.
  - production: `deploy-api.sh e4258c1-20261217` ← `traffic -> green (8082)` و `healthy`؛ `current-green`، `current-worker` و `last-known-good` روی `e4258c1-20261217`؛ `current-blue` روی `2b75b89-20261217` برای rollback؛ `deploy-admin.sh eb2886f-20261217` ← `admin deployed`. تأیید زنده: هر سه health ۲۰۰، هش DLL و JS منطبق، صفحه اصلی production ۷ مارکر `data-section-subtitle` دارد، `/api/v1/home?preview=1` ۱۱ فیلد `subtitle` دارد، پنل public production ۲۰۰، پنج سرویس active و `journalctl -p err` پنج دقیقهٔ اخیر خالی؛ ورود مرورگری پنل production همچنان به‌خاطر `OPS-007` بررسی نشد.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `2b75b89-20261217` (worker: `ln -sfn /srv/digibit/api/releases/2b75b89-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/a769ea1-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`. rollback پنل تولید/استیجینگ به `dd8be06-20261217` (فایل‌های آن در هر دو مسیر ریلیز موجودند). ستون `Subtitle` nullable است؛ برگشت کد قدیمی بدون بازگشت مایگریشن بی‌خطر است.

- **۱۷ دسامبر ۲۰۲۶، ۱۵:۳۰ تا ۱۵:۳۶: انتشار `a769ea1` (صفحهٔ طراحی‌شدهٔ قوانین و مقررات) فقط روی staging.**
  - کد `main`: `a769ea1` (`feat(storefront): add designed terms and conditions page`) روی `c7dde17`. مسیر `/page/terms` حالا با `_TermsPage.cshtml` رندر می‌شود: ۱۴ بخش کارتی با فهرست مطالب لینک‌دار، کارت تماس با تلفن، ایمیل، نشانی و ساعات کاری، و کارت تایید با دکمه‌های «تایید و ادامه» و «انصراف»؛ متن جایگزین `شرایط خرید` دیگر نمایش داده نمی‌شود. توضیح متای صفحه در صورت خالی بودن فیلد CMS جایگزین شد. هدر و فوتر دست نخوردند؛ بدون migration و بدون endpoint جدید.
  - تست: `dotnet build Digibit.slnx` سبز (۰ خطا)؛ تست‌های `TermsPageTests` (۲ تست)، `AboutPageTests`، `SeoUniqueMetaTests` و `SeoPhaseZeroTests` جمعاً **۴۰/۴۰ سبز**؛ Playwright روی محیط محلی در عرض‌های ۳۲۰ تا ۱۴۴۰: بدون سرریز محتوای `main`، هر ۱۴ لینک فهرست به بخش درست با فاصله از هدر ثابت می‌روند، لینک‌های لمسی موبایل ۴۴ پیکسل، حالت تاریک سالم، بدون خطای کنسول و دکمه‌ها به صفحهٔ اصلی می‌روند. فول‌سوییت اجرا نشد.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `/srv/digibit/backups/db/staging-20261217-pre-a769ea1.sql.gz` (۱۳۷٬۱۸۹ بایت، ۴۵ جدول، ۱۲ کاربر).
  - آرتیفکت `a769ea1-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۱۶۸٬۴۸۳ بایت، sha256 `11c5e6b5…`؛ هش‌های `Digibit.Api.dll` (`f6bceb53…`) و `storefront.css` (`ad1658d2…`، ۸۶٬۱۲۲ بایت). قبلی staging `c7dde17-20261217` بود.
  - staging: `deploy-staging.sh a769ea1-20261217` ← `staging healthy: a769ea1-20261217`؛ `current` = `/srv/digibit/staging/releases/a769ea1-20261217`؛ سرویس active و `/health/ready` ۲۰۰؛ `/page/terms` و `storefront.css` ۲۰۰؛ HTML صفحه شامل `terms-page`، ۱۴ بخش، ۱۴ لینک فهرست و ۴ آیتم تماس، بدون متن جایگزین `شرایط خرید` و همراه توضیح متای جدید؛ CSS سروشده شامل قواعد `terms-page`؛ Playwright زنده بدون خطا و بدون سرریز `main`؛ `journalctl -p err` سه دقیقهٔ اخیر خالی.
  - production دست نخورد و روی نسخهٔ قبلی است: `/page/terms` همچنان بدون `terms-page` و با متن جایگزین `شرایط خرید` پاسخ می‌دهد.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/c7dde17-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۱۵:۰۰ تا ۱۵:۱۴: رفع صفحهٔ «چیدمان سایت» پنل staging و انتشار پنل `dd8be06` روی staging و production.**
  - ریشهٔ ۴۰۳: پوشهٔ `public/banners/` (سه تصویر راهنمای فرم بنر) در بیلد پنل پوشهٔ `/banners/` می‌ساخت؛ nginx مسیر `/banners` را به `/banners/` ریدایرکت و چون ایندکس نداشت ۴۰۳ می‌داد. پوشه به `public/banner-guides/` منتقل شد و ارجاع‌های `banner-form.ts`، `Banners.mdx` و `shopify-editor-qa.md` به‌روز شد (`55243bd`).
  - ریشهٔ پیش‌نمایش staging: بیلد production مقدار `SITE_URL` را ثابت `https://digibitshop.ir` داشت، پس قاب پیش‌نمایش پنل staging فروشگاه production را باز می‌کرد و CSP آن (`frame-ancestors https://admin.dibitshop.ir`) بلاک می‌کرد؛ `BackofficeOrigin` staging هم روی `https://staging.digibitshop.ir` بود نه origin پنل. `resolveSiteUrl` در `src/environments/site-url.ts` اضافه شد تا در بیلد production آدرس فروشگاه از نام میزبان پنل مشتق شود (`admin` → `digibitshop.ir`، `admin-staging` → `staging.digibitshop.ir`)، و `environment.prod.ts` از آن استفاده می‌کند (`dd8be06`). `scripts/provision-staging.sh` به `BackofficeOrigin=https://admin-staging.digibitshop.ir` اصلاح شد؛ در سرور هم `/srv/digibit/staging/api.env` با نسخهٔ پشتیبان `api.env.pre-backoffice-origin-20261217` به همان مقدار تغییر کرد و `digibit-api-staging` ری‌استارت شد. CSP staging حالا `frame-ancestors https://admin-staging.digibitshop.ir` و CSP production بدون تغییر `frame-ancestors https://admin.dibitshop.ir` است.
  - تست: `node --check` لازم نبود (فقط Angular)؛ تست‌های بنرها **۱۴۹/۱۴۹ سبز** (۱۸ فایل spec)؛ تست `site-url.spec.ts` **۳/۳ سبز**؛ `npm run build` (production) و `npm run build-storybook` سبز؛ Playwright روی staging پس از `dd8be06`: `/banners` ۲۰۰، ۱۱ سکشن، دکمه‌های افزودن/ذخیره، `iframe` با `src=https://staging.digibitshop.ir/?v=0&preview=1` و محتوای فروشگاه staging داخل قاب، بدون خطای کنسول/صفحه و بدون پاسخ ۴xx.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): staging `staging-20261217-pre-55243bd.sql.gz` (۱۳۶٬۴۸۹ بایت، ۴۵ جدول، ۱۲ کاربر)، `staging-20261217-pre-dd8be06.sql.gz` (۱۳۶٬۸۴۰ بایت، ۴۵ جدول، ۱۲ کاربر) و production `prod-20261217-pre-dd8be06.sql.gz` (۱۲۲٬۴۱۱ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت میانی staging `55243bd-20261217`: حجم ۱٬۴۸۳٬۳۵۱ بایت، sha256 `af86b464…`. آرتیفکت نهایی `dd8be06-20261217` از `main` تمیز: حجم ۱٬۴۸۱٬۸۴۸ بایت، sha256 `e3fde93a…`، هش `main-DKH44OCQ.js` (`83028b7d…`)، ۹۶ فایل، بدون پوشهٔ `banners` و با `banner-guides`؛ هش‌ها روی staging و production یکی است.
  - staging: `deploy-admin-staging.sh dd8be06-20261217` ← `staging panel deployed`؛ `current` = `dd8be06-20261217`؛ `/banners`، `/banners/` و `/banner-guides/position-slider.png` همه ۲۰۰؛ `/health/ready` ۲۰۰.
  - production: `deploy-admin.sh dd8be06-20261217` ← `admin deployed`؛ `current` = `dd8be06-20261217`؛ بررسی سرور: `/banners`، `/banners/` و `/banner-guides/position-slider.png` همه ۲۰۰؛ CSP production `frame-ancestors https://admin.dibitshop.ir`؛ پنج سرویس active و `journalctl -p err` ده دقیقهٔ اخیر بدون خطا. ورود مرورگری پنل production با `PROD_ADMIN_PASSWORD` در `access.env` پاسخ ۴۰۱ داد (`OPS-007` ثبت شد)، بنابراین بررسی production با تطابق هش فایل‌ها، وضعیت HTTP مسیرها و CSP انجام شد.
  - rollback پنل تولید: `ln -sfn /srv/digibit/www/releases/backoffice/7062178-20261217 /srv/digibit/www/backoffice/current && systemctl reload nginx`. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/7062178-20261217 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`. rollback env staging (در صورت نیاز): `cp -a /srv/digibit/staging/api.env.pre-backoffice-origin-20261217 /srv/digibit/staging/api.env && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۱۴:۴۶ تا ۱۴:۴۸: انتشار `c7dde17` (صفحهٔ جدید درباره ما) روی staging.**
  - کد `main`: `c7dde17` (`feat(storefront): add designed about us page`) روی `2b75b89`. صفحه `/page/about` برای slug برابر `about` طرح اختصاصی می‌گیرد: بخش داستان ما با عکس هیرو، ماموریت و ارزش‌ها با سه کارت، چهار کارت آمار موقت با `[داده واقعی]` و دو کارت تیم با عکس و نام موقت. هدر و فوتر دست نخوردند؛ مسیرهای دیگر `Content.cshtml` همان صفحهٔ عمومی قبلی را نشان می‌دهند. بدون migration و بدون endpoint جدید.
  - تست: `dotnet build Digibit.slnx` سبز (۰ خطا)؛ `AboutPageTests` و تست‌های محتوای `SeoUniqueMetaTests.U10_StaticPageUsesItsOwnTextWhenTheMetaFieldIsBlank`، `SeoPhaseZeroTests.U04_SeedDuplicatePagesRedirectToTheDedicatedRoutes` و `SeoPhaseZeroTests.U05_ContentPageSlugChange_RedirectsTheOldPage` همه سبز (۴/۴). Playwright روی محیط محلی در عرض‌های ۳۲۰ تا ۱۰۲۴ و حالت تاریک: بدون سرریز محتوای صفحه، بدون خطای کنسول، یک `h1`، کلیک CTA به بخش ارزش‌ها. فول‌سوییت اجرا نشد.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `/srv/digibit/backups/db/staging-20261217-pre-c7dde17.sql.gz` (۱۳۶٬۱۸۴ بایت، ۴۵ جدول، ۱۲ کاربر).
  - آرتیفکت `c7dde17-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۱۴۸٬۵۵۴ بایت، sha256 `75ec26ce…`؛ هش‌های `Digibit.Api.dll` (`13e41ec8…`)، `storefront.css` (`f61dd817…`) و `about-hero.webp` (`274098de…`). قبلی staging `2b75b89-20261217` بود.
  - staging: `deploy-staging.sh c7dde17-20261217` ← `staging healthy: c7dde17-20261217`؛ `current` = `/srv/digibit/staging/releases/c7dde17-20261217`؛ سرویس active و `/health/ready` ۲۰۰؛ `/` و `/page/about` ۲۰۰؛ HTML صفحه شامل `about-page` و دو `about-team-card`؛ تصویر هیرو ۲۰۰ (۸۶٬۴۵۴ بایت)؛ `storefront.css` سروشده شامل قواعد `about-page`؛ `journalctl -p err` سه دقیقهٔ اخیر خالی.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/2b75b89-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۱۴:۲۵ تا ۱۴:۴۵: انتشار `2b75b89` (بک‌اند) و `7062178` (بک‌آفیس) برای رفع باگ حذف نشدن روش‌های ارسال روی staging و production.**
  - ریشهٔ باگ: `DELETE /api/v1/shipping-methods/{id}` اگر نام روش در سفارش‌ها بود آن را فقط غیرفعال می‌کرد و `{ deleted: false, method }` برمی‌گرداند؛ بک‌آفیس هم ردیف را با `includeInactive=true` دوباره نشان می‌داد و توست موفقیت می‌زد. چون سفارش‌ها نام و هزینهٔ ارسال را در خودشان (`ShippingMethodName`/`ShippingCost`) نگه می‌دارند و FK واقعی به `ShippingMethods` ندارند، حذف واقعی روش امن است. حالا API روش استفاده‌شده را هم واقعاً حذف می‌کند؛ روش پیش‌فرض و آخرین روش فعال همچنان با `409` محافظت می‌شوند. بک‌آفیس هم دکمهٔ حذف را با تایید و توست «روش ارسال حذف شد.» و بدون ردیف باقی‌مانده انجام می‌دهد و متن تایید/مستندات/Story به‌روز شد؛ بدون migration.
  - کد `main`: backend `2b75b89` (`fix(shipping): delete methods used by orders`) روی `7140913`؛ backoffice `7062178` (`fix(shipping): delete methods even when orders reference them`) روی `ae78d4f`. OpenAPI (`DELETE /api/v1/shipping-methods/{id}`) و `Shipping.mdx`/Storybook به‌روز شدند.
  - تست: backend `AdminCommerceTests` **۸/۸ سبز** شامل تست جدید `ShippingMethod_Delete_RemovesMethodUsedByOrdersAndKeepsOrderSnapshot`؛ backoffice شپینگ **۳۸/۳۸ سبز** (۶ فایل spec)؛ `npm run build` و `npm run build-storybook` سبز؛ تست E2E روی staging با API (روش موقت + سفارش، `DELETE` با نتیجهٔ `{deleted:true}`، نبودن روش در لیست و حفظ `shippingMethodName` در سفارش) و تست Playwright روی پنل staging (کلیک حذف، تایید دیالوگ، توست موفقیت، حذف ردیف و نبودنش بعد از reload)؛ هر دو تست E2E سبز.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): staging `staging-20261217-pre-2b75b89.sql.gz` (۱۳۲٬۲۸۰ بایت، ۴۵ جدول، ۸ کاربر) و production `prod-20261217-pre-2b75b89.sql.gz` (۱۱۹٬۷۶۲ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت‌ها از worktree تمیز: API `2b75b89-20261217`، حجم ۳۴٬۰۴۸٬۸۳۶ بایت، sha256 `091f0bf0…`، هش `Digibit.Api.dll` (`c4719591…`، منطبق در بیلد محلی، staging و production)؛ پنل `7062178-20261217`، حجم ۱٬۴۸۳٬۳۳۶ بایت، sha256 `e32043ea…`، هش `main-K3TOBOOX.js` (`845e7c57…`) و ۹۶ فایل، منطبق روی staging و production. هر دو آرشیو قبل از استقرار با sha256 یکسان روی سرور تأیید شدند.
  - staging: `deploy-staging.sh 2b75b89-20261217` ← `staging healthy`؛ `deploy-admin-staging.sh 7062178-20261217` ← `staging panel deployed`؛ `/health/ready` و پنل staging ۲۰۰.
  - production: `deploy-api.sh 2b75b89-20261217` ← `traffic -> blue (8080)` و `healthy`؛ `current-blue`، `current-worker` و `last-known-good` روی `2b75b89-20261217`؛ `current-green` روی `7140913-20261217` برای rollback؛ `deploy-admin.sh 7062178-20261217` ← `admin deployed` و `current` پنل روی `7062178-20261217`. تأیید زنده: `/health/live` و `/health/ready` ۲۰۰، `/` و `/login` و پنل staging ۲۰۰، پنل production در بررسی سرور با هدر میزبان ۲۰۰، سه endpoint پورت ۸۰۸۰/۸۰۸۲/۸۰۸۱ ۲۰۰، هر پنج سرویس active، `journalctl -p err` هشت دقیقهٔ اخیر بدون خطا؛ فهرست عمومی روش‌های ارسال production بدون تغییر (پست پیشتاز فعال).
  - rollback API تولید: `digibit-switch-api.sh green` ← `7140913-20261217` (worker: `ln -sfn /srv/digibit/api/releases/7140913-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/7140913-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`. rollback پنل تولید: `ln -sfn /srv/digibit/www/releases/backoffice/6c3842b-20261215 /srv/digibit/www/backoffice/current && systemctl reload nginx`. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/ae78d4f-20261216 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۷ دسامبر ۲۰۲۶، ۱۴:۰۵ تا ۱۴:۱۱: انتشار `7140913` (نمایش درون‌صفحه‌ای خطاهای اعتبارسنجی تسویه‌حساب) روی staging و production.**
  - کد `main`: `7140913` (`fix(checkout): move server validation errors inline`) روی `9fda02d` (`fix(storefront): tidy footer link columns`) و `1ed6e85` (`fix(storefront): show inline Persian error for checkout terms`). چک‌باکس قوانین دیگر تولتیپ بومی مرورگر را نشان نمی‌دهد؛ با JS خطای فارسی کنار چک‌باکس نمایش داده و فوکوس می‌شود و با تیک زدن پاک می‌شود. خطاهای سمت سرور (قوانین، آدرس، روش ارسال، سفارش) از بالای صفحه به داخل همان بخش منتقل شدند و بنر بالای صفحه حذف شد؛ در مسیر بدون JS خطای قوانین با `TermsError`/`aria-invalid`/`aria-describedby`/`autofocus` کنار چک‌باکس رندر می‌شود. بدون migration.
  - تست: `node --check src/Digibit.Api/wwwroot/js/storefront.js` سبز؛ فول‌سوییت backend **۷۴۱/۷۴۱ سبز** (۲۷m، صفر skip/fail، تمپلیت `digibit_test_template_checkout`)؛ تست جدید `Checkout_explains_unaccepted_terms_inline_and_keeps_server_validation` و ۲۸/۲۸ تست Checkout سبز؛ تست تعامل Chrome با `storefront.js` واقعی برای هر دو مسیر خطای کلاینت و خطای سرور-رندر؛ تست E2E واقعی روی staging با ورود OTP، افزودن محصول به سبد، ارسال `/checkout` بدون `terms` و تأیید رندر خطای درون‌صفحه‌ای بدون بنر بالا. بیلد انتشار از `main` شامل `9fda02d` هم بود.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): staging `staging-20261217-pre-7140913.sql.gz` (۱۳۱٬۴۹۰ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261217-pre-7140913.sql.gz` (۱۱۸٬۷۷۵ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت `7140913-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۴۷٬۲۶۰ بایت، sha256 `eef8177e…`؛ هش `Digibit.Api.dll` (`8d45957f…`) و `storefront.js` (`60dbec37…`). همان بایت‌ها (sha256 `eef8177e…`) روی staging و production آپلود و استفاده شد.
  - staging: `deploy-staging.sh 7140913-20261217` ← `staging healthy: 7140913-20261217`؛ `current` = `7140913-20261217`؛ `/health/ready` ۲۰۰، `/` و `/login` ۲۰۰، `/checkout` ۳۰۲ به `/login?ReturnUrl=%2Fcheckout`، `storefront.js` سروشده شامل `showTermsError` (۳)؛ تست E2E سرویس واقعی: `error_tag_visible=true`، `error_text=true`، `aria_invalid=true`، `aria_describedby=true`، `autofocus=true`، `top_banner_gone=true`.
  - production: `deploy-api.sh 7140913-20261217` ← `traffic -> green (8082)` و `healthy: 7140913-20261217`؛ `current-green`، `current-worker` و `last-known-good` روی `7140913-20261217`؛ `current-blue` روی `06339b6-20261217` برای rollback؛ هر سه `/health/ready` (۸۰۸۰، ۸۰۸۲، ۸۰۸۱) ۲۰۰؛ `https://digibitshop.ir/`، `/login` ۲۰۰ و `/checkout` ۳۰۲؛ `storefront.js` سروشده شامل `showTermsError` (۳) و `#checkout-terms-error`؛ فوتر زندهٔ هر دو محیط `9fda02d` را نشان می‌دهد (`قوانین و پرسش‌ها`)؛ پنج سرویس active؛ `journalctl -p err` ۱۰ دقیقهٔ اخیر green/worker/staging خالی.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `06339b6-20261217` (worker: `ln -sfn /srv/digibit/api/releases/06339b6-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/06339b6-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۱۲:۵۰ تا ۱۳:۲۰: انتشار `06339b6` (ریدایرکت ۳۰۱ اسلاگ قدیمی محصول) و تکمیل سئوی ۶۴ محصول production.**
  - کد `main` بک‌اند: `06339b6` (`fix(seo): redirect retired product slugs with 301`) روی `779839e`. صفحهٔ محصول قبل از این اصلاح برای اسلاگ قدیمی به‌جای ۳۰۱، با دنبال‌کردن ریدایرکت داخلی API، پاسخ ۲۰۰ می‌داد. `StorefrontInfo.ProductSlugRedirectAsync` اضافه شد (محصول زنده بر ریدایرکت کهنه مقدم است و فقط مقصد منتشرشده و فعال را می‌پذیرد) و `Product.cshtml.cs` قبل از صدا زدن API، ۳۰۱ دائمی به `/product/{newSlug}` با حفظ QueryString برمی‌گرداند. بدون migration و بدون endpoint جدید؛ XML doc اضافه شد.
  - تست: `dotnet build -c Release` سبز (۲۲ warning، ۰ error)؛ ۱۵/۱۵ تست `ProductCategorySeoTests` سبز شامل تست جدید `U05_ProductPage_RedirectsRenamedSlugWithReal301_AndKeepsQuery`؛ فول‌سوییت اجرا نشد (بدهی `BE-026`).
  - بکاپ‌ها (بازیابی آزمایشی همه سالم): staging `staging-20261217-pre-product-seo.sql.gz` (۱۱۳٬۵۷۹ بایت، ۴۵ جدول، ۶ کاربر)؛ production `prod-20261217-pre-06339b6.sql.gz` (۹۹٬۰۴۳ بایت، ۴۵ جدول، ۶ کاربر) و `prod-20261217-pre-product-seo.sql.gz` (۹۹٬۰۳۸ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت `06339b6-20261217` از worktree تمیز: `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`، حجم ۳۴٬۰۴۶٬۰۰۳ بایت، sha256 `56db685e…`؛ هش `Digibit.Api.dll` (`ed51ddb3…`) در بیلد محلی، staging و production یکی است.
  - staging: `deploy-staging.sh 06339b6-20261217` ← `staging healthy`؛ `/health/ready` ۲۰۰ و `/product/bnd-mvbayl?utm_source=x` ← ۳۰۱ `/product/mobile-strap?utm_source=x`.
  - داده: `node scripts/apply-product-seo.mjs` + `product-seo-2026-12-17.json` (اسکریپت idempotent؛ dry-run پیش‌فرض). ابتدا یک محصول روی staging آزمایش شد و سپس ۶۶ محصول موجود staging اعمال/همسان شد (`planned=65 applied=65 unchanged=1 failed=0 missing=1`؛ کیبورد 8800G روی staging نیست، بدهی `OPS-006`). در production ابتدا preflight به سقف ۴۲۹ خورد و هیچ نوشتنی انجام نشد؛ اسکریپت به خواندن oldSlug-first و انتظار روی ۴۲۹ اصلاح شد و سپس `planned=64 applied=64 unchanged=0 failed=0 missing=3` اجرا شد. سه محصول `cd`، `dvd` و `dvd-2` در ۱۲:۴۷ همان روز توسط ادمین در پنل غیرفعال شده بودند و عمداً دست نخوردند و فعال نشدند. برای ۶۴ محصول عمومی: نام‌ها پاک‌سازی شد، اسلاگ ASCII زیر ۶۰ کاراکتر + ۳۰۱ یک‌مرحله‌ای تخت، توضیح plain text، `seoTitle`/`seoDescription` یکتا و alt تصویر برابر نام جدید؛ لینک‌های ۲ محصول در مقالهٔ `about-eldinio` هم به اسلاگ جدید به‌روز شد.
  - production: `deploy-api.sh 06339b6-20261217` ← `traffic -> blue (8080)` و `healthy: 06339b6-20261217`؛ `current-blue`، `current-worker` و `last-known-good` روی `06339b6-20261217`؛ `current-green` روی `779839e-20261217` برای rollback؛ نسخهٔ staging هم `06339b6-20261217`.
  - تأیید production: هر ۶۴ محصول عمومی ۲۰۰ با عنوان/توضیح متا/H1/canonical/robots درست، توضیح قابل مشاهده، JSON-LD معتبر `Product` + `offers` و `BreadcrumbList`، variantها/قیمت/موجودی و ابعاد تصاویر بدون تغییر نسبت به snapshot قبل از اجرا؛ هر ۶۴ آدرس قدیمی ۳۰۱ یک‌مرحله‌ای به آدرس جدید (نمونه با QueryString: `/product/kabl-sharzh-vryty-cb-3150-t-w?utm_source=test` ← ۳۰۱ `/product/verity-cb3150-tw-cable?utm_source=test`)؛ `sitemap.xml` ۸۱ loc و ۶۴ اسلاگ محصول جدید، بدون اسلاگ قدیمی/غیرفعال؛ مقالهٔ `about-eldinio` ۲ لینک جدید و صفر لینک قدیمی؛ اسکن صفحات sitemap صفر لینک داخلی به اسلاگ قدیمی؛ اجرای دوبارهٔ dry-run: `planned=0 unchanged=64 missing=3`؛ `/`، صفحه محصول و `/category/mobile` ۲۰۰؛ سرویس‌ها active و ژورنال ۱۵ دقیقهٔ اخیر بدون warning/error.
  - rollback داده: بازیابی بکاپ `prod-20261217-pre-product-seo.sql.gz` (staging: `staging-20261217-pre-product-seo.sql.gz`). rollback کد: `digibit-switch-api.sh green` ← `779839e-20261217` (worker: `ln -sfn /srv/digibit/api/releases/779839e-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/779839e-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - یافته‌های باز برای صاحب کسب‌وکار: تصویر بسته‌بندی فلش Galexbit MicroBit ظرفیت ۱۶ گیگ را نشان می‌دهد ولی محصول/نام/اسلاگ ۳۲ گیگ ثبت شده؛ تصویر محصول MHL (`mhl-tv-adapter-cable`) مبدل HDMI به VGA است نه کابل MHL؛ پاسخ کش‌شدهٔ `GET /api/v1/products/{slug}` در cache hit با کلیدهای PascalCase برمی‌گردد (بدهی `BE-027`). توضیحات با AI از دادهٔ محصول/نام/بسته‌بندی تهیه شده و بازبینی انسانی می‌خواهد.

- **۱۷ دسامبر ۲۰۲۶، ۱۲:۳۰ تا ۱۲:۳۴: انتشار `779839e` (حذف فاصله بین مگامنو و اسلایدر اصلی) روی staging و production.**
  - کد `main`: `779839e` (`fix(home): close gap between mega nav and hero slider`). در `storefront.css` ارتفاع `#headerSpacer` در `min-width: 80rem` از `5rem` به `calc(5rem - 0.75rem)` تغییر کرد؛ چون مگامنو ۰.۷۵rem روی ردیف بالای هدر می‌افتد و فقط ۴.۲۵rem زیر هدر امتداد دارد، حالا اسلایدر اصلی بدون فاصله به پایین مگامنو/هدر می‌چسبد. بدون migration.
  - تست: `dotnet build` سبز (۷ warning، ۰ error)؛ ۳۹/۳۹ تست `HomeLayout` سبز؛ Playwright محلی در ۳۲۰/۳۶۰/۷۶۸/۱۰۲۴/۱۲۷۹/۱۲۸۰/۱۴۴۰/۱۹۲۰: فاصله بصری صفر در همه عرض‌ها (قبل از تغییر ۱۲px در ۱۲۸۰ به بالا). فول‌سوییت تست‌ها اجرا نشد.
  - بکاپ پیش از انتشار: staging `staging-20261217-pre-779839e.sql.gz` (۱۱۲٬۸۴۱ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261217-pre-779839e.sql.gz` (۹۸٬۴۳۴ بایت، ۴۵ جدول، ۶ کاربر)؛ بازیابی آزمایشی هر دو سالم.
  - آرتیفکت `779839e-20261217` از worktree تمیز: حجم ۳۴٬۰۴۵٬۹۱۸ بایت، sha256 `97f7997d…`؛ هش `Digibit.Api.dll` (`c5043cbd…`) و `storefront.css` (`8ef99486…`) در بیلد محلی، staging و production یکی است.
  - staging: `deploy-staging.sh 779839e-20261217` ← `staging healthy`؛ `current` = `779839e-20261217`؛ `/health/ready` ready و `/` ۲۰۰ و CSS سروشده شامل `calc(5rem - 0.75rem)`.
  - production: `deploy-api.sh 779839e-20261217` ← `traffic -> green (8082)` و `healthy: 779839e-20261217`؛ `current-green`، `current-worker` و `last-known-good` روی `779839e-20261217`؛ `current-blue` روی `672a258-20261217` برای rollback؛ `/health/ready` هر دو اسلات و staging و `/` staging و production ۲۰۰؛ CSS سروشده شامل `calc(5rem - 0.75rem)`؛ چهار سرویس active؛ `journalctl -p err` پنج دقیقه اخیر green/worker/staging خالی؛ Playwright زنده روی staging و production در ۳۲۰/۳۶۰/۷۶۸/۱۲۷۹/۱۲۸۰/۱۴۴۰/۱۹۲۰: فاصله بین مگامنو/هدر و اسلایدر صفر و `spacerH=68` در ۱۲۸۰ به بالا. سرریز افقی ۱۲px در ۱۲۸۰/۱۴۴۰ از `#mega-menu-fire-target` از قبل وجود دارد و در این تغییر دست نخورد.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `672a258-20261217` (worker: `ln -sfn /srv/digibit/api/releases/672a258-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/672a258-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۰۱:۳۶ تا ۰۱:۴۰: انتشار `672a258` (کوتاه‌کردن متن بخش «چرا دیجی‌بیت شاپ؟» به دو خط) روی staging و production.**
  - کد `main`: `672a258` (`fix(home): shorten features copy to two lines`). متن پاراگراف `_SectionFeatures.cshtml` به «خرید لوازم جانبی موبایل و کامپیوتر با قیمت مشخص و ارسال پیشتاز.» کوتاه شد. بدون migration.
  - تست: `dotnet build` سبز (۲۲ warning، ۰ error)؛ جستجوی `لورم` در سورس صفر؛ فول‌سوییت تست‌ها اجرا نشد.
  - بکاپ پیش از انتشار: staging `staging-20261217-pre-672a258.sql.gz` (۱۱۲٬۸۴۳ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261217-pre-672a258.sql.gz` (۹۲٬۷۳۲ بایت، ۴۵ جدول، ۶ کاربر)؛ بازیابی آزمایشی هر دو سالم.
  - آرتیفکت `672a258-20261217` از worktree تمیز: حجم ۳۴٬۰۴۵٬۹۳۱ بایت، sha256 `ba83bc59…`؛ هش `Digibit.Api.dll` (`5b563ee9…`) در بیلد محلی، staging و production یکی است.
  - staging: `deploy-staging.sh 672a258-20261217` ← `staging healthy`؛ `current` = `672a258-20261217`؛ `/health/ready` ready و `/` ۲۰۰.
  - production: `deploy-api.sh 672a258-20261217` ← `traffic -> blue (8080)` و `healthy: 672a258-20261217`؛ `current-blue`، `current-worker` و `last-known-good` روی `672a258-20261217`؛ `current-green` روی `a57f782-20261217` برای rollback؛ HTML زندهٔ staging و production متن جدید (۱)، متن قبلی (۰) و لورم (۰)؛ Playwright در ۳۲۰/۳۶۰/۱۲۸۰ روی هر دو محیط: متن دقیقاً ۲ خط (۷۲px)؛ چهار سرویس active؛ `journalctl -p err` پنج دقیقه اخیر blue/worker/staging خالی.
  - rollback API تولید: `digibit-switch-api.sh green` ← `a57f782-20261217` (worker: `ln -sfn /srv/digibit/api/releases/a57f782-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/a57f782-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۰۱:۲۰ تا ۰۱:۲۸: انتشار `a57f782` (جایگزینی لورم ایپسوم بخش «چرا دیجی‌بیت شاپ؟») روی staging و production.**
  - کد `main`: `a57f782` (`fix(home): replace features lorem ipsum with real store copy`). متن ساختگی `_SectionFeatures.cshtml` با دو جملهٔ واقعی دربارهٔ کالاهای دیجیتال و لوازم جانبی موبایل و کامپیوتر، قیمت مشخص و موجودی به‌روز، ارسال با پست پیشتاز و امکان مرجوعی جایگزین شد. در دیتابیس‌های staging و production هیچ متن لورم‌ایپسومی نبود (شمارش pg_dump صفر). بدون migration.
  - تست: `dotnet build` سبز؛ جستجوی `لورم` در سورس صفر؛ پس از انتشار، HTML زندهٔ staging و production شامل متن جدید (۱) و بدون لورم (۰) است.
  - بکاپ پیش از انتشار: staging `staging-20261217-pre-a57f782.sql.gz` (۱۱۲٬۸۴۷ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261217-pre-a57f782.sql.gz` (۹۲٬۷۳۰ بایت، ۴۵ جدول، ۶ کاربر)؛ بازیابی آزمایشی هر دو سالم.
  - آرتیفکت `a57f782-20261217` از worktree تمیز: حجم ۳۴٬۰۴۶٬۱۴۶ بایت، sha256 `bb2b0dba…`؛ هش `Digibit.Api.dll` (`6242ebf3…`) در بیلد محلی، staging و production یکی است.
  - staging: `deploy-staging.sh a57f782-20261217` ← `staging healthy`؛ `current` = `a57f782-20261217`؛ `/health/ready` ready و `/` ۲۰۰ و متن جدید در HTML.
  - production: `deploy-api.sh a57f782-20261217` ← `traffic -> green (8082)` و `healthy: a57f782-20261217`؛ `current-green`، `current-worker` و `last-known-good` روی `a57f782-20261217`؛ `current-blue` روی `4ee59e5-20261217` برای rollback؛ `/health/ready` هر دو اسلات و staging و `/` staging و production ۲۰۰؛ HTML تولید بدون لورم و شامل متن جدید؛ چهار سرویس active؛ `journalctl -p err` پنج دقیقه اخیر green/worker/staging خالی.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `4ee59e5-20261217` (worker: `ln -sfn /srv/digibit/api/releases/4ee59e5-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/4ee59e5-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۰۱:۰۵ تا ۰۱:۱۴: انتشار `4ee59e5` (هم‌ترازی آیکون‌های موبایل و حذف زنگ) روی staging و production.**
  - کد `main`: `4ee59e5` (`fix(header): align mobile action icons and remove bell shortcut`). در `_HeaderArino.cshtml` لینک زنگ تیکت از حالت واردشده حذف شد و کلاس `header-theme` دور دکمه تم اضافه شد؛ در `_ProfileLayout.cshtml` لینک زنگ اعلان تیکت و fetch خوانش‌نشده‌ها حذف شد؛ در `storefront.css` برای زیر `lg` رَپر تم و دکمه `#dark-mode-toggle` فلکس و وسط‌چین شدند تا مرکز عمودی همه آیکون‌ها یکی شود. بدون migration.
  - تست: `dotnet build` سبز؛ ۶۷/۶۷ تست `HomeLayout` و `ProfilePasswordTests` سبز؛ Playwright محلی در ۳۲۰/۳۶۰/۷۶۸/۱۲۸۰ و پروداکشن در ۳۲۰/۳۶۰: مرکز عمودی همه آیکون‌ها ۳۲px، صفر هم‌پوشانی و بدون سرریز افقی؛ در حالت واردشده فقط سبد خرید، تم و حساب می‌مانند. فول‌سوییت مجدد اجرا نشد.
  - بکاپ پیش از انتشار: staging `staging-20261217-pre-4ee59e5.sql.gz` (۱۱۲٬۸۴۲ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261217-pre-4ee59e5.sql.gz` (۹۲٬۴۹۴ بایت، ۴۵ جدول، ۶ کاربر)؛ بازیابی آزمایشی هر دو سالم.
  - آرتیفکت `4ee59e5-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۴۵٬۸۲۵ بایت، sha256 `185bd616…`؛ هش `Digibit.Api.dll` (`171759b9…`) و `storefront.css` (`7668acab…`) در بیلد محلی، staging و production یکی است.
  - staging: `deploy-staging.sh 4ee59e5-20261217` ← `staging healthy`؛ `current` = `4ee59e5-20261217`؛ `/health/ready` ready و `/` ۲۰۰.
  - production: `deploy-api.sh 4ee59e5-20261217` ← `traffic -> blue (8080)` و `healthy: 4ee59e5-20261217`؛ `current-blue`، `current-worker` و `last-known-good` روی `4ee59e5-20261217`؛ `current-green` روی `df34592-20261217` برای rollback؛ `StoreSettings.PaymentSandbox=false` و staging همچنان `true`. تأیید زنده: `/health/ready` هر سه سرویس و `/` و `/login` و staging `/` همه ۲۰۰؛ CSS سروشده شامل `header-theme` و `header-logo img`؛ چهار سرویس active؛ `journalctl -p err` پنج دقیقه اخیر blue/worker/staging خالی؛ Playwright پروداکشن: مرکز همه آیکون‌ها ۳۲px، صفر هم‌پوشانی.
  - rollback API تولید: `digibit-switch-api.sh green` ← `df34592-20261217` (worker: `ln -sfn /srv/digibit/api/releases/df34592-20261217 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/df34592-20261217 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۰۰:۴۵ تا ۰۰:۵۵: انتشار `df34592` (اصلاح نوار بالای موبایل) روی staging و production.**
  - کد `main`: `df34592` (`fix(header): keep mobile logo and action icons from overlapping`). در `_HeaderArino.cshtml` کلاس‌های `header-row/header-menu/header-logo/header-actions` اضافه شد و در `storefront.css` برای عرض کمتر از `lg` چیدمان گرید `auto minmax(0, 1fr) auto` با لوگوی وسط (ارتفاع حداکثر ۴۰px)، و فاصله‌های کم‌تر آیکون‌ها زیر ۷۶۸px اعمال شد تا لوگو و آیکون‌ها در ۳۲۰px و ۳۶۰px (مهمان و واردشده) و تبلت ۷۶۸px روی هم نیفتند؛ دسکتاپ بدون تغییر ماند. بدون migration.
  - تست: `dotnet build` سبز؛ ۳۹/۳۹ تست `HomeLayout` سبز؛ بررسی Playwright محلی و پروداکشن در ۳۲۰/۳۶۰/۷۶۸/۱۲۸۰: صفر هم‌پوشانی، عرض ۳۲۰/۳۶۰ بدون سرریز افقی، ارتفاع هدر موبایل ۶۴px. فول‌سوییت مجدد اجرا نشد (فول‌سوییت ۷۳۹/۷۳۹ روی `9b66ffe` پیش‌تر سبز بود).
  - بکاپ پیش از انتشار: staging `staging-20261217-pre-df34592.sql.gz` (۱۱۲٬۸۲۹ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261217-pre-df34592.sql.gz` (۹۲٬۲۴۸ بایت، ۴۵ جدول، ۶ کاربر)؛ بازیابی آزمایشی هر دو سالم.
  - آرتیفکت `df34592-20261217` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۴۸٬۳۰۷ بایت، sha256 `61472fbf…`؛ هش `Digibit.Api.dll` (`f919c7f6…`) و `storefront.css` (`3467f928…`) در بیلد محلی، staging و production یکی است.
  - staging: `deploy-staging.sh df34592-20261217` ← `staging healthy`؛ `current` = `df34592-20261217`؛ `/health/ready` ready و `/` ۲۰۰؛ HTML شامل `header-row` و CSS سروشده شامل قاعدهٔ `header-logo img`.
  - production: `deploy-api.sh df34592-20261217` ← `traffic -> green (8082)` و `healthy: df34592-20261217`؛ `current-green`، `current-worker` و `last-known-good` روی `df34592-20261217`؛ `current-blue` روی `9b66ffe-20261216` برای rollback؛ `StoreSettings.PaymentSandbox=false` و staging همچنان `true`. تأیید زنده: `/health/ready` هر دو اسلات و staging و `/` و `/login` و staging `/` همه ۲۰۰؛ HTML تولید شامل `header-row` و CSS شامل `header-logo img`؛ چهار سرویس active؛ `journalctl -p err` پنج دقیقه اخیر green/worker/staging خالی؛ بررسی Playwright پروداکشن در ۳۲۰ و ۳۶۰px: صفر هم‌پوشانی و بدون سرریز.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `9b66ffe-20261216` (worker: `ln -sfn /srv/digibit/api/releases/9b66ffe-20261216 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/9b66ffe-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۷ دسامبر ۲۰۲۶، ۰۰:۰۵ تا ۰۰:۰۸: انتشار `9b66ffe` روی production با همان آرتیفکت staging و تأیید فول‌سوییت.**
  - تست: فول‌سوییت backend در Release با تمپلیت جدا `digibit_test_template_9b66ffe`: **۷۳۹/۷۳۹ سبز** (۲۹m۲۶s، صفر skip، صفر fail)؛ `dotnet build` سبز.
  - کد `main`: `9b66ffe` شامل `374c21c` (یک سفارش باز برای هر کاربر و استفاده مجدد از سفارش منطبق)، `65134e9` (بررسی تراکنش زنده با inquiry قبل از لغو، قفل ردیف سفارش در Verify/StartAsync/checkout/لغو/وضعیت ادمین و استفاده مجدد از تلاش پرداخت باز) و `9b66ffe` (محدودکردن انتظار inquiry جایگزینی به `CheckoutInquiryTimeoutSeconds` پیش‌فرض ۴ ثانیه). بدون migration جدید.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `/srv/digibit/backups/db/prod-20261217-pre-9b66ffe.sql.gz` (۹۲٬۰۰۰ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت همان `9b66ffe-20261216` staging است: حجم ۳۴٬۰۴۷٬۳۲۳ بایت، sha256 `7b17c542…`؛ هش `Digibit.Api.dll` تولید، staging و بیلد محلی یکی است (`58b32393…`). آپلود به `/tmp/digibit-api-9b66ffe-20261216.tar.gz` و `deploy-api.sh 9b66ffe-20261216` ← `traffic -> blue (8080)` و `healthy: 9b66ffe-20261216`.
  - production: `current-blue`، `current-worker` و `last-known-good` روی `9b66ffe-20261216`؛ `current-green` روی `f3382f9-20261216` برای rollback؛ `StoreSettings.PaymentSandbox=false` (درگاه واقعی روی دامنه اصلی) و staging همچنان `true` (سندباکس). تأیید زنده: `/health/live` و `/health/ready` (۸۰۸۰ و ۸۰۸۲) و `/health/ready` staging همه سالم؛ `https://digibitshop.ir/`، `/login` و staging `/` همه ۲۰۰؛ هدر `/payment` تولید `Referrer-Policy: strict-origin-when-cross-origin` و `Cache-Control: no-store, no-cache`؛ چهار سرویس active؛ `journalctl -p err` پنج دقیقه اخیر برای blue/worker/staging خالی.
  - rollback API تولید: `digibit-switch-api.sh green` ← `f3382f9-20261216` (worker: `ln -sfn /srv/digibit/api/releases/f3382f9-20261216 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging بدون تغییر: `ln -sfn /srv/digibit/staging/releases/db00aa5-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۶ دسامبر ۲۰۲۶، ۲۳:۲۴ تا ۲۳:۲۹: انتشار `9b66ffe` روی staging و رفع خطای دامنهٔ زرین‌پال staging با سندباکس.**
  - کد `main`: `9b66ffe` روی `65134e9`، `374c21c` و `db00aa5` (پنج کامیت بعد از نسخهٔ staging قبلی). `65134e9` جایگزینی سفارش باز در checkout را در برابر پرداخت زنده محافظت می‌کند: تراکنش Pending/Verified قبل از لغو با inquiry بررسی می‌شود و پرداخت‌شده نهایی، ناموفق بسته و در بانک/نامشخص با 409 بدون لغو سفارش برمی‌گردد؛ قفل ردیف سفارش در Verify، StartAsync، checkout، لغو مشتری و تغییر وضعیت ادمین یکسان شد و `/payments/request` همان attempt باز را برمی‌گرداند. `9b66ffe` زمان انتظار inquiry مسیر جایگزینی را با `Payments:CheckoutInquiryTimeoutSeconds` (پیش‌فرض ۴ ثانیه) محدود می‌کند. `374c21c` حداکثر یک سفارش PendingPayment باز برای هر کاربر نگه می‌دارد و سفارش منطبق را با 200 برمی‌گرداند.
  - تست: `dotnet build` سبز؛ `CheckoutPaymentAttemptTests` ۸/۸ سبز؛ ۴۰۳ تست دامنهٔ Order/Payment/Checkout/Storefront/Cart/Promotion/Batch/Hardening سبز؛ فول‌سوییت اجرا نشد.
  - علت خطای «دسترسی از این دامنه مجاز نمی‌باشد» در staging: مرچنت واقعی زرین‌پال فقط برای دامنهٔ ثبت‌شدهٔ `digibitshop.ir` فعال است و طبق قاعدهٔ تطابق دامنه، Referrer و callback باید روی همان دامنه باشند؛ درخواست از `staging.digibitshop.ir` (پرداخت‌های 100012 و 100013) رد می‌شد. در دیتابیس `digibit_staging` مقدار `StoreSettings.PaymentSandbox` به `true` تغییر کرد و ۱۴ تراکنش Pending قدیمی که با authority درگاه واقعی مانده بودند Failed شدند تا مسیر checkout جدید گیر نکند. production دست نخورد و روی درگاه واقعی با دامنهٔ `digibitshop.ir` است.
  - بکاپ پیش از انتشار staging با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `/srv/digibit/backups/db/staging-20261216-pre-9b66ffe.sql.gz` (۱۱۲٬۵۴۵ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت `9b66ffe-20261216` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۴۷٬۳۲۳ بایت، sha256 `7b17c542c69b1bd8d56cd0fa547ced3a9250327ae4378a8f57be70d9d388e48e`. هش `Digibit.Api.dll` در بیلد محلی و staging یکی است (`58b32393…`).
  - staging: `deploy-staging.sh 9b66ffe-20261216` ← `staging healthy`؛ `current` = `9b66ffe-20261216`؛ سرویس از ۲۳:۲۷:۴۰ active؛ `/health/ready` = ready و `/` = ۲۰۰؛ هدر `/payment` هنوز `Referrer-Policy: strict-origin-when-cross-origin` و `Cache-Control: no-store, no-cache`. تست مستقیم سندباکس: `request.json` کد ۱۰۰ و authority `S000...` گرفت و `StartPay` با مرورگر ۲۰۰ و صفحهٔ سندباکس بدون خطای دامنه برگشت.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/db00aa5-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`. برای برگشت تنظیم سندباکس به درگاه واقعی (که روی staging خطای دامنه می‌دهد): `UPDATE "StoreSettings" SET "PaymentSandbox" = false;` در `digibit_staging`.

- **۱۶ دسامبر ۲۰۲۶، ۲۱:۴۶ تا ۲۱:۴۷: انتشار `db00aa5` (بازگشت پیش‌فرض بعد از ورود به صفحهٔ اصلی) روی staging.**
  - کد `main`: `db00aa5` (`fix(auth): return customers home after login by default`) روی `be8aea0` (`fix(cart): clear purchased items only after payment succeeds`). در `Login.cshtml.cs` مقدار پیش‌فرض `SafeReturnUrl()` از `/profile` به `/` تغییر کرد و لینک «ویرایش شماره» در `Login.cshtml` هم برای نبود `returnUrl` روی `/` تنظیم شد؛ ورود از صفحهٔ محافظت‌شده همچنان به همان صفحه برمی‌گردد و `/profile` فقط وقتی باز می‌شود که صریحاً مقصد یا `returnUrl` باشد. بدون مایگریشن.
  - تست: `dotnet build -c Release` سبز و ۲۰ تست مرتبط با ورود در `StorefrontTests` سبز (شامل `Existing_user_login_without_return_url_goes_home`، ورود با `returnUrl` معتبر و هشدار حساب مسدود). فول‌سوییت اجرا نشد.
  - بکاپ پیش از انتشار staging با `backup-db-verify.sh` (بازیابی آزمایشی سالم): `/srv/digibit/backups/db/staging-20261216-pre-db00aa5.sql.gz` (۱۱۱٬۰۴۹ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت `db00aa5-20261216` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۴۰٬۳۹۰ بایت، sha256 `403680a1085657645a9ec56f3cdaeab188c7dcf8e8b35f5fbff0930bfa471f86`. هش `Digibit.Api.dll` در بیلد لوکال و staging یکسان است (`fea10911…`).
  - staging: `deploy-staging.sh db00aa5-20261216` ← `staging healthy`؛ `current` = `db00aa5-20261216`؛ `/health/ready` ۲۰۰ و `/login` ۲۰۰؛ سرویس active. production دست نخورد (`current-green` و worker و `last-known-good` روی `f3382f9-20261216`، `current-blue` روی `fc92313-20261216`).
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/f3382f9-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۶ دسامبر ۲۰۲۶، ۲۱:۲۴ تا ۲۱:۲۹: اصلاح loopback فروشگاه در اسلات‌های blue/green تولید.**
  - علت: `Storefront__ApiBaseUrl` فقط در `.env` مشترک با مقدار ثابت `http://127.0.0.1:8080` بود و `web-green.env` آن را override نمی‌کرد. بعد از انتشار `f3382f9` روی green (پورت ۸۰۸۲)، صفحهٔ ورود green درخواست‌های داخلی Razor را به blue قدیمی (پورت ۸۰۸۰، نسخهٔ `fc92313`) می‌فرستاد؛ لاگ ۲۱:۲۲:۳۷ نشان داد `POST /login?handler=Verify` از green به `http://127.0.0.1:8080/api/v1/auth/otp/verify` رفت و پاسخ `200` گرفت، پس هشدار حساب مسدود نمایش داده نمی‌شد.
  - اصلاح: اسکریپت idempotent `scripts/sync-web-env.sh` اضافه شد و `scripts/setup-bluegreen.sh` برای نصب‌های بعدی هم به‌روز شد. `Storefront__ApiBaseUrl=http://127.0.0.1:8080` به `web-blue.env` و `Storefront__ApiBaseUrl=http://127.0.0.1:8082` به `web-green.env` اضافه شد؛ نسخهٔ قبلی هر دو فایل در `web-{blue,green}.env.pre-loopback.bak` است.
  - اعمال بدون downtime: ترافیک موقتاً به blue (8080) رفت، `digibit-web@green` ری‌استارت شد، `/health/ready` روی ۸۰۸۲ سالم شد و env پروسهٔ green مقدار `Storefront__ApiBaseUrl=http://127.0.0.1:8082` را نشان داد، سپس ترافیک به green (8082) برگشت. تأیید: تست ورود ناموفق از صفحهٔ ورود تولید در ژورنال green به `http://127.0.0.1:8082/api/v1/auth/login` رفت (۴۰۱)، `/health/ready` پاسخ ۲۰۰ داد و سرویس‌ها active هستند. rollback: بازگرداندن `.pre-loopback.bak`ها و ری‌استارت green در بازهٔ توقف کوتاه.
  - مستند `docs/DEPLOYMENT-MAP.md` دربارهٔ override شدن `Storefront__ApiBaseUrl` در `web-*.env` به‌روز شد.

- **۱۶ دسامبر ۲۰۲۶، ۲۱:۲۵ تا ۲۱:۲۷: انتشار پنل staging با `ae78d4f` (همگام‌سازی سوییچ مسدودسازی).**
  - کد `main` بک‌آفیس: `ae78d4f` (`fix(customers): sync block switch after confirmation`). بعد از تأیید دیالوگ مسدودسازی، `resetToggle` هم `writeValue` و هم `onModelChange` را صدا می‌زند تا `NgModel` مقدار قدیمی کلیک را نگه ندارد و اسلاید بدون رفرش خاموش شود.
  - تست و ساخت: ۳۰/۳۰ تست `customer-list.spec.ts` سبز، `npm run build` و `npm run build-storybook` موفق، eslint و prettier بدون خطا.
  - آرتیفکت `ae78d4f-20261216` از `dist/backoffice/browser`: حجم ۱٬۴۸۲٬۳۹۶ بایت، sha256 `490671bd35274572ca1fe3340b3e8392d4e25630f957cd27681c64717f1e98e5`. هش `main-BBGYVMNL.js` در بیلد لوکال و staging یکسان است (`deb43008…`).
  - staging: `deploy-admin-staging.sh ae78d4f-20261216` ← `staging panel deployed: ae78d4f-20261216`؛ `current` روی `ae78d4f-20261216`، پاسخ HTTPS صفحه ۲۰۰ و فایل `main-BBGYVMNL.js` ۲۰۰ است. production پنل دست نخورد و روی `6c3842b-20261215` است.
  - rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/6c3842b-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۶ دسامبر ۲۰۲۶، ۲۰:۵۶ تا ۲۱:۰۷: انتشار `f3382f9` (هشدار حساب مسدود در صفحهٔ ورود) روی staging و production.**
  - کد `main`: `f3382f9` (`fix(auth): show blocked account alert on storefront login`). صفحهٔ ورود برای حساب مسدود پس از تأیید رمز یا کد پیامکی، هشدار «حساب کاربری شما توسط مدیر سایت مسدود شده است.» و لینک تماس با مدیر (`/contact`) نمایش می‌دهد. APIهای `/api/v1/auth/login` و `/api/v1/auth/otp/verify` برای حساب غیرفعال `403` با پیام مشخص برمی‌گردانند و توکن یا کوکی صادر نمی‌شود؛ Swagger و endpoint map به‌روز شدند. بدون مایگریشن.
  - تست: فول‌سوییت backend **۷۲۴/۷۲۴ سبز** (۲۹m۰۶s، صفر skip)؛ `dotnet build` سبز.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): staging `staging-20261216-pre-f3382f9.sql.gz` (۱۱۰٬۱۴۹ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261216-pre-f3382f9.sql.gz` (۹۰٬۷۶۸ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت `f3382f9-20261216` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۳۷٬۷۴۰ بایت، sha256 `25357c655b6015dfcce6937b0b516f0b9f2612ad2f6513ec23af12c4f582723c`. هش‌های `Digibit.Api.dll` (`e26a5399…`) و `storefront.css` (`ccf2570e…`) در بیلد لوکال، staging و production یکسان است.
  - staging: `deploy-staging.sh f3382f9-20261216` ← `staging healthy`؛ `current` = `f3382f9-20261216`؛ `/health/ready` ۲۰۰؛ `/login` ۲۰۰ و CSS شامل `.auth-blocked`.
  - production: همان فایل‌های staging در سرور بسته‌بندی شد (آرشیو ۳۴٬۱۰۸٬۰۸۸ بایت، sha256 `b21fd6f2…`)؛ `deploy-api.sh f3382f9-20261216` ← `traffic -> green (8082)` و `healthy: f3382f9-20261216`؛ `current-green` و `current-worker` و `last-known-good` روی `f3382f9-20261216`، `current-blue` روی `fc92313-20261216` برای rollback. تأیید زنده: `/health/ready` ۲۰۰، `/login` ۲۰۰، CSS شامل `.auth-blocked`، هر چهار سرویس active و خطای اجرایی تازه در ژورنال green/worker نبود.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `fc92313-20261216` (worker: `ln -sfn /srv/digibit/api/releases/fc92313-20261216 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/fc92313-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۶ دسامبر ۲۰۲۶، ۲۰:۰۷ تا ۲۰:۱۰: انتشار `fc92313` (ادغام T01-1، حذف توضیح دسته‌ها از صفحهٔ اصلی و همگام‌سازی AGENTS) روی staging و production.**
  - کد `main`: `fc92313` (merge commit روی `d173ac4` و `481c98a`). T01-1: موتور Swiper 11.2.4 ماژولار `swiper-custom.min.js` (۸۰٬۷۳۲ بایت) جای باندل ۱۵۳٬۳۸۰ بایتی، حذف `swiper-bundle.min.js/css`، دکمه‌های ناوبری `<button>` با `aria-label` فارسی و `defer` برای هر دو اسکریپت، نقطه‌های سفارشی `data-carousel-dot` با هدف لمسی ۲۴×۲۴ و نقطهٔ ۸px با فاصلهٔ ۱۶px (`--dot-shift`)، autoplay ۶ ثانیه‌ای با توقف روی hover/focus و reduced-motion، و حذف CSS بلااستفادهٔ `.swiper-pagination-bullet`. `dfcebe4`: حذف توضیحات کارت‌های دسته از صفحهٔ اصلی. `5a25d20`: به‌روزرسانی `backend/AGENTS.md` برای برد بدهی `debt.mjs`. اصلاحات a11y/کنتراست `origin/main` حفظ شدند. بدون مایگریشن تازه.
  - تست: فول‌سوییت backend **۷۲۴/۷۲۴ سبز** (۲۵m۴۴s، صفر skip) با تمپلیت جدا `digibit_test_template_fc92313` (اجرای هم‌زمان دیگر روی تمپلیت پیش‌فرض تداخل داشت). `dotnet build` سبز.
  - بکاپ پیش از انتشار با `backup-db-verify.sh` (بازیابی آزمایشی سالم): staging `staging-20261216-pre-fc92313.sql.gz` (۱۱۰٬۱۴۸ بایت، ۴۵ جدول، ۶ کاربر) و production `prod-20261216-pre-fc92313.sql.gz` (۸۹٬۶۴۱ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت `fc92313-20261216` از worktree تمیز، `dotnet publish -c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`: حجم ۳۴٬۰۳۷٬۳۵۶ بایت، sha256 `91bf8ff24b0447e48bec59e165db0c69c362cf2d8d38fb9788e99c76bb37df91`. همان آرشیو برای staging و production استفاده شد. هش‌های `Digibit.Api.dll` (`618377a6…`)، `storefront.css` (`0ba02f77…`)، `arino-carousels.js` (`edfa86bc…`) و `swiper-custom.min.js` (`2ec81cdf…`) در بیلد لوکال، staging و production یکسان است.
  - staging: `deploy-staging.sh fc92313-20261216` ← `staging healthy`؛ `current` = `fc92313-20261216`؛ `/health/ready` ۲۰۰.
  - بازبینی بصری/رفتاری Playwright روی staging و production (دسکتاپ ۱۴۴۰ و موبایل ۳۷۵): صفحهٔ اصلی ۲۰۰، ۷/۷ کاروسل `swiper-initialized`، اسلایدر با ۲ اسلاید autoplay را از ۰ به ۱ برد، کلیک دکمهٔ بعدی و کلید جهت کیبورد اسلاید را عوض کرد، دکمه‌های نقطه ۲۴×۲۴ با نقطهٔ ۸px و فاصلهٔ مرکز ۱۶px و دکمه‌های قبلی/بعدی ۴۸×۴۸ با `aria-label` فارسی، ۹ کارت دسته بدون هیچ گره توضیح (`itemprop="description"`)، صفر دارایی `swiper-bundle`، هر دو اسکریپت `defer`، صفر خطای کنسول/صفحه/درخواست، موبایل ۳۷۵ بدون سرریز افقی.
  - production: `deploy-api.sh fc92313-20261216` ← `traffic -> blue (8080)` و `healthy: fc92313-20261216`؛ `current-blue` و `current-worker` و `last-known-good` روی `fc92313-20261216`، `current-green` روی `d173ac4-20261216` برای rollback. `/health/live` و `/health/ready` و `/category/mobile` ۲۰۰؛ HTML عمومی `public, max-age=0, must-revalidate`؛ `journalctl` واحدهای blue/worker/staging از ۲۰:۰۰ بدون warning/error؛ همهٔ سرویس‌ها active.
  - rollback API تولید: `digibit-switch-api.sh green` ← `d173ac4-20261216` (worker: `ln -sfn /srv/digibit/api/releases/d173ac4-20261216 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/d173ac4-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۶ دسامبر ۲۰۲۶، ۱۸:۵۳–۱۸:۵۶ — انتشار دسترس‌پذیری صفحهٔ اصلی و اصلاح هندسهٔ نقطه‌های اسلایدر (`d173ac4`) روی staging و production.**
  - کد `main`: `6826152` (a11y صفحهٔ اصلی: combobox/listbox جستجو، نام لینک اینماد، کنتراست AA، ترتیب تیترها، landmark فوتر، حذف aria-labelهای ناهمخوان) و `d173ac4` (برگرداندن نقطه‌های هیرو به فاصلهٔ ۱۶px و مرکز اصلی با حفظ ناحیهٔ لمسی ۲۴×۲۴). تست‌های هدفمند روی `62843e1`: ۸/۸ و روی `d173ac4`: ۲/۲ (اسلایدر/جستجو) سبز؛ `dotnet build` سبز؛ CI فول‌سوییت با پوش `main` اجرا می‌شود.
  - بکاپ پیش از انتشار با `backup-db-verify.sh`: staging `/srv/digibit/backups/db/staging-20261216-pre-a11y-dots.sql.gz` (۱۱۰٬۱۵۰ بایت، ۴۵ جدول، ۶ کاربر) و production `/srv/digibit/backups/db/prod-20261216-pre-a11y-dots.sql.gz` (۸۷٬۳۹۹ بایت، ۴۵ جدول، ۶ کاربر)؛ هر دو با بازیابی آزمایشی سالم.
  - آرتیفکت `d173ac4-20261216`: publish `-c Release -r linux-x64 --self-contained false` بدون `jwt-keys.json`؛ حجم ۳۴٬۱۰۳٬۵۸۱ بایت، sha256 `014d43fe…`. هش‌های `Digibit.Api.dll` (`db2f1c4f…`)، `storefront.css` (`884a96a1…`) و `arino-carousels.js` (`303d7440…`) روی staging با خروجی بیلد یکی است.
  - staging: `deploy-staging.sh d173ac4-20261216` ← `staging healthy`؛ `https://staging.digibitshop.ir/health/ready` = ready؛ CSS/JS تازه شامل `--dot-shift`؛ axe روی دسکتاپ روشن صفر تخلف؛ نقطه‌ها ۸px با مرکز `(968, 773.28)` و `(952, 773.28)`.
  - production: همان فایل‌های staging در سرور بسته‌بندی شد (آرشیو ۳۴٬۱۶۷٬۷۰۵ بایت، sha256 `e20f5fa2…`)؛ `deploy-api.sh d173ac4-20261216` ← `traffic -> green (8082)` و `healthy: d173ac4-20261216`؛ worker روی `d173ac4`، `last-known-good` روی `d173ac4-20261216`، blue روی `62843e1-20261216` برای rollback. تأیید: `/health/live` و `/health/ready` ۲۰۰؛ CSS/JS تازه شامل `--dot-shift`؛ axe روی صفحهٔ اصلی، حالت‌های نتایج جستجو و دسکتاپ/موبایل روشن/تاریک صفر تخلف؛ ژورنال green/worker/staging ۱۰ دقیقهٔ اخیر بدون warning.
  - rollback API تولید: `digibit-switch-api.sh blue` ← `62843e1-20261216` (worker: `ln -sfn /srv/digibit/api/releases/62843e1-20261216 /srv/digibit/api/current-worker && systemctl restart digibit-worker`). rollback staging: `ln -sfn /srv/digibit/staging/releases/62843e1-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۶ دسامبر ۲۰۲۶، ۱۵:۱۰–۱۵:۲۵ — تکمیل U-11 (BE-013/BE-015/FE-005): آدرس‌های مطلق و srcset کارت‌ها، و backfill تصاویر موجود روی staging و production.**
  - کد `main`: `0b6a749` و اصلاح UNIX `62843e1` (شامل `6826152` از main). `ProductDtoAsync`، جزئیات محصول، فهرست محصولات و کارت‌های کالکشن، `url`/`imageUrl`/`url400`/`url800` را با `Site:Url` مطلق می‌کنند (بدون وابستگی به Host در کش)؛ `AbsoluteUrl` فقط http/https را مطلق می‌شناسد تا `/media/...` روی لینوکس نسبی بماند. کارت‌های `_ArinoProductCard` و `_ArinoCarouselProductCard` حالا `srcset`/`sizes` دارند.
  - endpoint ادمین `POST /api/v1/media/backfill` با dry-run پیش‌فرض و `apply=true` اضافه شد (فقط دیسک؛ S3 رد می‌شود) + اسکریپت `DevOps/scripts/backfill-media.mjs` و مستند OpenAPI. فول‌سوییت backend روی `0b6a749`: **۷۱۷/۷۱۷ سبز** (۳۱m۴۶s)؛ تست‌های هدفمند روی `62843e1`: ۸/۸ سبز.
  - بکاپ‌ها: دیتابیس `staging-20261216-pre-u11-rest.sql.gz` (۱۰۹٬۳۲۲ بایت) و `prod-20261216-pre-be013.sql.gz` (۸۶٬۴۳۳ بایت)؛ رسانه‌ها `/srv/digibit/backups/media/staging-20261216-pre-be013.tar.gz` (۳٬۳۱۸٬۱۶۱ بایت) و `prod-20261216-pre-be013.tar.gz` (۲٬۳۴۲٬۰۴۷ بایت).
  - staging: `deploy-staging.sh 62843e1-20261216` ← healthy. Backfill: ۴۶ پردازش، ۰ خطا؛ قبل ۱٬۵۴۶٬۱۷۸ بایت → اصلی ۱٬۵۲۳٬۸۹۲ بایت + کپی‌های ۴۰۰/۸۰۰ برابر ۱٬۱۶۹٬۸۶۰ بایت؛ اجرای دوباره ۰ پردازش (۷۷ skip). کارت‌ها/محصولات staging آدرس مطلق و `srcset` دارند.
  - production: آرتیفکت staging در سرور بسته‌بندی شد (sha256 `f483d93e…`) و `deploy-api.sh 62843e1-20261216` ← `traffic -> blue (8080)` و healthy؛ worker روی `62843e1`، green روی `3e8e5bf` برای rollback. Backfill: ۴۷ پردازش، ۰ خطا؛ قبل ۱٬۵۸۳٬۱۰۸ بایت → اصلی ۱٬۵۶۰٬۳۱۰ بایت + کپی‌ها ۱٬۲۰۲٬۶۳۲ بایت؛ اجرای دوباره ۰ پردازش (۷۰ skip). تأیید زنده: `imageUrl/url400/url800` مطلق، فایل `-400.webp` با ۲۰۰ و `image/webp`، `srcset` مطلق در صفحهٔ محصول و کارت دسته، `health/ready` = ready.
  - بدهی‌های `BE-013`، `BE-014`، `BE-015` و `FE-005` بسته شدند. `U-17` همچنان زمان‌بندی‌شده (حدود ۱۳–۱۵ ژانویه) است.

- **۱۶ دسامبر ۲۰۲۶، ۱۲:۴۰–۱۲:۴۸ — U-15 روی staging: ایندکس‌های ترکیبی لیست‌ها و noindex پارامترهای sort و ردیابی.**
  - کد `main`: `3e8e5bf` — مایگریشن `20261216091322_AddSeoListIndexes` چهار ایندکس `IX_Products_CategoryId_Status_IsActive_CreatedAt`، `IX_Categories_ParentId_IsActive`، `IX_BlogPosts_CategoryId_Status_PublishedAtUtc` و `IX_ProductImages_ProductId_IsPrimary` را می‌سازد. در `ProductListingModel` هر صفحهٔ لیست با `?sort` یا پارامترهای ردیابی (`utm_*`، `gclid`، `fbclid`، `yclid`، `msclkid`، `ttclid`، `igshid`، `mc_cid`، `mc_eid`) `noindex, follow` می‌گیرد و canonical تمیز می‌ماند؛ `?page=` همچنان `index, follow` و self-canonical است.
  - تست هدفمند: ۳۵ تست (`U15_*`، `ProductCategorySeoTests`، `SeoPhaseZeroTests`) سبز. فول‌سوییت backend برای این تغییر اجرا نشد.
  - بکاپ پیش از مایگریشن staging: `/srv/digibit/backups/db/staging-20261216-pre-u15-indexes.sql.gz` (۱۰۹٬۲۳۱ بایت، ۴۵ جدول، ۶ کاربر، بازیابی آزمایشی سالم).
  - آرتیفکت `3e8e5bf`: حجم ۳۴٬۰۸۲٬۷۴۸ بایت، sha256 `00c53005…`؛ `deploy-staging.sh 3e8e5bf-20261216` ← healthy؛ staging الان روی `3e8e5bf-20261216` است (جایگزین `3925296` شد). production دست نخورد.
  - تأیید staging: هر چهار ایندکس در `pg_indexes` هستند؛ `EXPLAIN` با `enable_seqscan=off` روی لیست محصولات `IX_Products_CategoryId_Status_IsActive_CreatedAt` را با Bitmap Index Scan استفاده کرد؛ `/category/mobile?sort=cheapest`، `?utm_source=newsletter`، `?utm_campaign=x&utm_medium=y` و `?gclid=1` همه `noindex, follow` با canonical تمیز؛ `/category/mobile?page=2` با `index, follow` و canonical `?page=2`.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/4fd794c-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging` (ستون‌ها/ایندکس‌های تازه به نسخهٔ قدیم آسیبی نمی‌زنند).
  - تکمیل production (۱۳:۱۰–۱۳:۲۱): فول‌سوییت backend روی `3e8e5bf`: **۷۱۱/۷۱۱ سبز** (۲۷m۰۸s). بکاپ `/srv/digibit/backups/db/prod-20261216-pre-u15-indexes.sql.gz` (۸۶٬۰۱۷ بایت، ۴۵ جدول، ۶ کاربر، بازیابی آزمایشی سالم). چون نسخهٔ staging همان لحظه با انتشار موازی کاروسل جایگزین شده بود، آرتیفکت از worktree تمیز `3e8e5bf` ساخته شد: حجم ۳۴٬۰۸۲٬۶۱۰ بایت، sha256 `425c009d…`؛ `deploy-api.sh 3e8e5bf-20261216` ← `traffic -> green (8082)` و healthy؛ worker روی `3e8e5bf-20261216` و blue روی `4fd794c-20261216` برای rollback. تأیید production: هر چهار ایندکس در `pg_indexes` دیتابیس `digibit` ساخته شد و `EXPLAIN` با `enable_seqscan=off` از `IX_Products_CategoryId_Status_IsActive_CreatedAt` استفاده کرد؛ `/category/mobile?sort=cheapest`، `?utm_source=newsletter` و `?gclid=1` همه `noindex, follow` با canonical تمیز؛ `/category/mobile?page=2` با `index, follow` و canonical `?page=2`؛ هدرهای U-14 (HTML عمومی `public, max-age=0, must-revalidate`، CSS `immutable`، سبد `no-store`) سالم؛ `health/ready` = ready و لاگ خطای green/worker خالی.

- **۱۶ دسامبر ۲۰۲۶، ۱۲:۳۷–۱۳:۵۶ — T01-1 روی staging: سبک‌سازی کاروسل‌های صفحهٔ اصلی؛ آزمایش موتور دست‌ساز، رفع باگ‌های درگ و در نهایت بازگشت به Swiper 11.2.4 ماژولار باریک.**
  - کد: شاخهٔ `feat/T01-1-lightweight-carousels` (کامیت‌های `3925296`، `6bc15f8`، `054b7f1`، `f400dce`، `57b2243`، `fda4d72`، `5cb4e5d`، `481c98a`) با merge commit `1651ecb` روی `origin/main` (`3e8e5bf`، شامل U-15) ادغام شد؛ هنوز به main مرج یا روی production منتشر نشده است.
  - تغییر اولیه: هر هشت بخش صفحهٔ اصلی (اسلایدر، شگفت‌انگیز، جدیدترین، محبوب‌ترین، پربازدید، کاروسل سفارشی، برندها، مقالات) به `data-carousel` منتقل شدند؛ `arino-carousels.js` پخش خودکار ۶ ثانیه‌ای اسلایدر، توقف با hover/focus، ناوبری کیبورد، RTL، `prefers-reduced-motion` و دکمه‌های واقعی با `aria-label` فارسی را پوشش می‌دهد؛ `swiper-bundle.min.css/js` از `_Layout.cshtml` حذف و `arino-carousels.js` با `defer` بارگذاری شد؛ لینک اسلایدها `rel="noopener noreferrer"` گرفت.
  - رفع باگ‌ها: اسلایدها دیگر از `scrollIntoView` استفاده نمی‌کنند تا با تغییر اسلاید صفحه به بالا برنگردد؛ اسلایدر اصلی با کلون اسلاید اول/آخر (`inert` و `aria-hidden`) حلقهٔ بی‌نهایت رفت‌وبرگشتی دارد؛ دکمهٔ توقف خودکار حذف شد (توقف روی hover/focus باقی است)؛ نقطه‌ها با همان ابعاد ۸px، فاصلهٔ ۱۶px و مرکز y=559 نسخهٔ Swiper برگشتند؛ مبنا در RTL برای اسکرول، لبهٔ راست (`rect.right - box.right`) شد.
  - درگ موس مطابق خود `swiper-bundle.min.js`: `pointerdown` روی کانتینر با `preventDefault` (به‌جز کنترل‌های focusable مثل دکمه/ورودی) تا درگ بومی تصویر/متن شروع نشود؛ `pointermove`/`pointerup`/`pointercancel` روی `window`؛ آستانهٔ ۵px و بررسی زاویهٔ ۴۵° (درگ عمودی لغو می‌شود)؛ قوانین `shortSwipes`/`longSwipes` سوایپر؛ کلیک بعد از درگ با setTimeout(0) سرکوب و کلیک عادی لینک‌ها حفظ می‌شود.
  - رفع باگ درگ چندکارتی (پس از بررسی فیلم کاربر): مثل `onTouchEnd` سوایپر، اسنپ پایانی از روی `slidesGrid` تجمعی و موقعیت فعلی `translate` محاسبه می‌شود (`g` و `y=(h-grid[g])/v`)؛ برای کشیدن کوتاه‌تر از ۳۰۰ms مقصد `g±1` و برای کشیدن طولانی‌تر بر اساس آستانهٔ `0.5` اسلاید `g` یا `g±1` است. کد قبلی همیشه فقط `startPhysical±1` را هدف می‌گرفت و درگ طولانی چند اسلایدی بعد از رهاکردن به یک اسلاید بعد از شروع برمی‌گشت؛ الان نزدیک محل رهاکردن می‌نشیند و عرض متفاوت اسلایدها (مثل کارت 「مشاهده همه」 شگفت‌انگیز) هم در grid لحاظ می‌شود.
  - تغییر نهایی (کامیت `481c98a`): بنا به درخواست مالک، موتور دست‌ساز با **Swiper 11.2.4 بیلد ماژولار** جایگزین شد که فقط `core + navigation + autoplay + keyboard + free-mode` را دارد: `swiper-custom.min.js` حجم ۸۰٬۷۳۰ بایت خام / ۲۱٬۹۶۷ بروتلی در برابر `swiper-bundle.min.js` کامل ۱۵۳٬۳۸۰ بایت / ۳۷٬۱۲۳ بروتلی، و CSS رسمی ۱۸٬۴۷۱ بایتی حذف و فقط قواعد پایهٔ `.swiper` و استایل دکمه/نقطه‌های خودمان (~۶KB) داخل `storefront.css` ماند. مارک‌آپ هشت بخش به `.swiper/.swiper-wrapper/.swiper-slide` برگشت؛ دکمه‌ها واقعی با SVG و `aria-label` فارسی و `defer` برای هر دو اسکریپت؛ نقطه‌های اسلایدر با `swiper.realIndex` و کلیک `slideToLoop`؛ پخش خودکار ۶ ثانیه‌ای با توقف روی hover/focus و `prefers-reduced-motion`؛ لوپ دو اسلایدی Swiper بررسی شد. فایل‌های قدیمی `swiper-bundle.min.js/css` از `wwwroot` حذف شدند.
  - تست: ۳۵ تست `StorefrontTests.Home_*` و تست کاروسل مقالات بلاگ پیش‌تر سبز شد؛ پس از تغییر نهایی ۶ تست هدفمند اسلایدر روی `481c98a` سبز شد (انتظارهای تست برای `default-carousel` و اسکریپت‌های `swiper-custom.min.js`/`arino-carousels.js` به‌روز شد). Playwright روی staging تأیید کرد: ۷ از ۷ کاروسل `swiper-initialized`، پخش خودکار ۶ ثانیه‌ای پیش می‌رود و با hover/focus متوقف و بعد ادامه می‌یابد، کلیک نقطه‌ها و دکمه‌ها و کیبورد و لوپ دو اسلایدی کار می‌کند، درگ طولانی ۱۰۴۸px شگفت‌انگیز مثل Swiper از ۰ به ۴ می‌رسد، صفحه جابه‌جا نمی‌شود، ۳۷۵px سرریز افقی ندارد و صفر خطای کنسول/درخواست ناموفق است. کل مجموعه تست اجرا نشد.
  - صرفه‌جویی اندازه نهایی: فایل‌های مؤثر صفحهٔ اصلی خام ۲۳۶٬۹۸۱ → ۱۵۲٬۸۶۷ بایت (**۸۴٬۱۱۴ بایت / ۳۵٫۵٪ کمتر**؛ بروتلی ۵۲٬۱۶۶ → ۳۳٬۵۹۶، **۳۵٫۶٪ کمتر**)؛ باندل JS سوایپر ۱۵۳٬۳۸۰ → ۸۰٬۷۳۰ بایت (**۴۷٫۴٪ کمتر**)؛ انتقال واقعی صفحهٔ اصلی با nginx ۱٬۶۸۴٬۸۷۹ → ۱٬۶۵۴٬۲۵۳ بایت (**۳۰٬۶۲۶ بایت / ۱٫۸٪ کمتر**) و درخواست‌ها ۴۷ → ۴۶، انتقال JS ۹۶٬۷۹۸ → ۷۱٬۱۸۹ بایت (**۲۶٫۵٪ کمتر**). موتور دست‌ساز قبلی از این هم سبک‌تر بود (~۳۰KB انتقال کمتر در هر صفحه) اما درگ چندکارتی‌اش مشکل داشت.
  - آرتیفکت نهایی: `481c98a-20261216` (publish Release linux-x64 self-contained false، بدون `jwt-keys.json`؛ tar.gz حجم ۳۴٬۰۲۱٬۶۶۳ بایت، sha256 `4f2f9d953ce7dd89c7b495bbb3e8a2b5d11e7169ca22d81342ed381d78220132`). آرتیفکت‌های میانی `3925296`، `6bc15f8`، `054b7f1`، `1651ecb`، `f400dce`، `57b2243`، `fda4d72` و `5cb4e5d` هم روی staging آزمایش و سپس جایگزین شدند.
  - بکاپ پیش از استقرار: `staging-20261216-pre-t01-1.sql.gz` و `staging-20261216-pre-t01-1-fixes.sql.gz` (هر دو با بازیابی آزمایشی سالم؛ ۴۵ جدول، ۶ کاربر).
  - استقرار: `deploy-staging.sh 481c98a-20261216` ← `staging healthy`؛ rollback staging: `ln -sfn /srv/digibit/staging/releases/5cb4e5d-20261216 /srv/digibit/staging/current && systemctl restart digibit-api-staging`. production دست نخورد.
  - تأیید: `/health/ready` ۲۰۰ و ژورنال بدون خطا؛ Playwright نهایی روی staging: ۷ کاروسل `swiper-initialized`، اسلایدر با ۲ اسلاید و لوپ، نقطه‌ها ۸px با فاصلهٔ ۱۶px و یک نقطه در تک‌بنر، دکمه‌های واقعی کیبوردپذیر، درگ طولانی محصولات از ۰ به ۴، صفر تگ/درخواست `swiper-bundle` قدیمی و صفر خطای کنسول/درخواست ناموفق؛ اندازهٔ انتقال نهایی بالا ثبت شد.

- **۱۶ دسامبر ۲۰۲۶، ۰۰:۱۰–۰۰:۱۸ — U-14 روی staging: سرعت صفحهٔ اصلی، کش دارایی‌ها و حذف no-store از HTML عمومی.**
  - کد `main`: `4fd794c` — درخواست‌های مستقل صفحهٔ اصلی (خانه، محصولات، برندها، بلاگ و کاروسل‌ها) با `Task.WhenAll` موازی شدند؛ احراز هویت `StorefrontApiClient` یک‌بار در هر درخواست انجام و کش می‌شود (و با ورود/ثبت‌نام همان درخواست باطل می‌شود) تا چند درخواست موازی روی DbContext تداخل نکنند. کش دادهٔ `/api/v1/home` (۶۰ ثانیه، نسخه‌دار با `StorefrontCache`) حفظ و با هر تغییر کاتالوگ/بنر/چیدمان خانه باطل می‌شود.
  - هدرها: `/assets`، `/css` و `/js` با `public,max-age=31536000,immutable`؛ swiper CSS/JS نسخه‌دار شد. HTML عمومی ۲۰۰ (خانه، محصول، دسته و…) به‌جای `no-cache, no-store` آنتی‌فورجری، `public, max-age=0, must-revalidate` می‌گیرد؛ سبد خرید، ورود، پروفایل، پرداخت، صفحه‌های noindex و `?preview=1` همچنان `no-store, no-cache` دارند.
  - تست: فول‌سوییت backend روی `4fd794c`: **۷۰۹/۷۰۹ سبز** (۲۷m۱۰s). تست‌های تازه: هدرهای کش/خصوصی و ابطال کش دادهٔ خانه پس از ساخت محصول.
  - آرتیفکت از `4fd794c`: `dotnet publish -c Release -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، حجم ۳۴٬۰۸۵٬۲۱۱ بایت، sha256 `1de22772…`؛ `deploy-staging.sh 4fd794c-20261216` ← healthy.
  - تأیید staging: `/` و `/product/…` با `public, max-age=0, must-revalidate` و بدون `Pragma`؛ `/cart` و `/login` با `no-store, no-cache`؛ `/css/storefront.css` و `/js/storefront.js` با `public,max-age=31536000,immutable`؛ swiper با `?v=`؛ TTFB محلی staging در ۵ اجرا ۰٫۰۶۸ تا ۰٫۱۲۴ ثانیه. production دست نخورد.
  - rollback staging: `ln -sfn /srv/digibit/staging/releases/1b30c3a-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - تکمیل production (۱۰:۱۵–۱۰:۱۸): بکاپ `/srv/digibit/backups/db/prod-20261216-pre-u14.sql.gz` (۸۴٬۵۳۴ بایت، ۴۵ جدول، ۶ کاربر، بازیابی آزمایشی سالم)؛ همان آرتیفکت staging از روی `/srv/digibit/staging/releases/4fd794c-20261216` در سرور بسته‌بندی شد (sha256 آرشیو `d37e3267…`) و `deploy-api.sh 4fd794c-20261216` ← `traffic -> blue (8080)` و `healthy: 4fd794c-20261216`؛ worker روی `4fd794c-20261216`، green روی `1b30c3a-20261215` برای rollback. تأیید زنده: خانه، محصول و `/category/mobile` با `public, max-age=0, must-revalidate` و بدون Pragma؛ `/cart` و `/login` با `no-store, no-cache`؛ CSS/JS/swiper با `public,max-age=31536000,immutable` و swiper نسخه‌دار؛ لینک دستهٔ موبایل و JSON-LD سالم؛ TTFB محلی تولید ۰٫۰۸۱ تا ۰٫۱۳۴ ثانیه (یک نمونه ۰٫۴۲۱)؛ `journalctl -p err` برای blue و worker خالی.

- **۱۵ دسامبر ۲۰۲۶، ۲۳:۲۴–۲۳:۲۸ — تکمیل U-13 روی production: اعمال درخت دسته‌ها، متن و FAQ شش دسته، noindex و انتقال ۶۷ محصول؛ پنل هشدارهای مخفی/noindex.**
  - API تولید قبلاً در انتشار `23:14–23:24` روی `1b30c3a-20261215` (green) رفت و مایگریشن `AddCategoryFaqAndNoIndex` اعمال شد. در این مرحله دادهٔ محتوا روی دیتابیس `digibit` اجرا شد: بکاپ `/srv/digibit/backups/db/prod-20261215-pre-u13-category.sql.gz` (۶۶٬۳۲۴ بایت، ۴۵ جدول، ۵ کاربر، بازیابی آزمایشی سالم)؛ سپس `node DevOps/scripts/apply-u13-categories.mjs prod` و SQL حاصل روی `digibit` (۶۷ محصول، ۰ محصول یتیم).
  - پنل `6c3842b` (main) روی production و staging: برچسب‌های «مخفی» و «noindex» در فهرست دسته‌ها و هشدار «این دسته در سایت مخفی است / این دسته در گوگل ایندکس نمی‌شود» در فرم محصول (با نمایش دسته‌های مخفی در انتخابگر). تست کامل پنل ۱۹۰ فایل / **۱۷۸۸ تست سبز** و build سبز؛ آرتیفکت ۱٬۴۸۲٬۴۵۹ بایت، sha256 `21a482a5…`؛ `deploy-admin.sh 6c3842b-20261215` و `deploy-admin-staging.sh 6c3842b-20261215` ← سالم. rollback پنل تولید: `ln -sfn /srv/digibit/www/releases/backoffice/27890b0-20261215 /srv/digibit/www/backoffice/current && systemctl reload nginx`.
  - تأیید production: `health/ready` = ready؛ `/category/mobile` (۲۳ محصول، ۳ FAQ، `FAQPage`، `index, follow`)، `/category/computer` (۵ محصول) و `/category/memory` (۲۴ محصول در صفحهٔ اول) ۲۰۰؛ `/category/charge-cable` با `noindex, follow` و خارج از sitemap؛ `/category/accessories` → `/category/computer`، `/category/storage` → `/category/memory`، `/category/cables` → `/category/charge-cable` و `/category/mobile-accessories` → `/category/mobile` همه ۳۰۱؛ لینک‌های مقالهٔ `about-eldinio` موجود؛ محصول «آنتی‌ویروس ESET» ۳ محصول مرتبط دارد. اسموک Playwright پنل production: برچسب‌های `noindex` و «مخفی» دیده شد و انتخاب «موبایل / کابل شارژ» در فرم محصول هشدار «این دسته در گوگل ایندکس نمی‌شود.» را نشان داد.
  - rollback داده: بازگرداندن بکاپ `prod-20261215-pre-u13-category.sql.gz`؛ rollback کد API: `digibit-switch-api.sh blue` ← `30e54f5-20261215`.

- **۱۵ دسامبر ۲۰۲۶، ۲۳:۱۴–۲۳:۲۴ — انتشار staging و production برای تسک‌های کیفیت و ریسپانسیو (P01/P02/P10/P11/B17/G08) و هم‌نسخه‌کردن تولید با U-13 (API `1b30c3a` و پنل `27890b0`).**
  - کد `main`: backend `1b30c3a` (U-13، مایگریشن `AddCategoryFaqAndNoIndex`) و پنل `27890b0` (پوشش تست ۷۰٪، تست‌های util و پایپ، axe روی ۲۷ مسیر و ورود، رنگ‌های AA، preload فونت، lazy-load تصاویر و ماتریس ریسپانسیو). پنل staging قبلاً روی `ba96e23` بود و API staging روی `1b30c3a`.
  - تست پنل `27890b0`: تست واحد ۱۹۰ فایل و ۱۷۸۶ تست سبز با پوشش ۸۴٫۹۴٪ statement، ۸۰٫۲٪ branch، ۷۲٪ function و ۸۶٫۹۸٪ line؛ e2e کامل ۶۰/۶۰ سبز؛ lint و build production سبز. تست backend `1b30c3a` از قبل ۷۰۷/۷۰۷ سبز ثبت شده بود.
  - بکاپ‌های پیش از انتشار با `backup-db-verify.sh`: staging `/srv/digibit/backups/db/staging-20261215-pre-panel-quality.sql.gz` (۱۰۸٬۸۵۵ بایت، ۴۵ جدول، ۶ کاربر) و production `/srv/digibit/backups/db/prod-20261215-pre-u13-panel.sql.gz` (۶۶٬۰۱۱ بایت، ۴۵ جدول، ۵ کاربر)؛ بازیابی آزمایشی هر دو سالم.
  - آرتیفکت API از worktree تمیز روی `1b30c3a` بدون `jwt-keys.json`، حجم ۳۴٬۰۸۵٬۴۳۶ بایت، sha256 `6c7a6000…`؛ همین آرشیو روی staging و production رفت: `deploy-staging.sh 1b30c3a-20261215` ← healthy و `deploy-api.sh 1b30c3a-20261215` ← `traffic -> green (8082)` و healthy. worker و `current-worker` و `last-known-good` روی `1b30c3a-20261215`؛ `current-blue` روی `30e54f5-20261215` برای rollback. مایگریشن `20261215183305_AddCategoryFaqAndNoIndex` روی production اعمال شد (ستون‌های `FaqJson` و `NoIndex` با مقدار پیش‌فرض).
  - آرتیفکت پنل از worktree تمیز روی `27890b0` (`npm ci && npm run build`)، حجم ۱٬۴۸۲٬۱۷۹ بایت، sha256 `878c10db…`؛ `deploy-admin-staging.sh 27890b0-20261215` ← nginx سالم و پاسخ ۲۰۰ و `deploy-admin.sh 27890b0-20261215` ← «admin deployed». sha256 فایل‌های `index.html` (`d05d74a5…`) و `main-XDIWU2KS.js` (`8466bfb3…`) در بیلد لوکال، staging و production یکی است. پنل قبلی production (`9c7f41b`) و staging (`ba96e23`) برای rollback روی دیسک ماندند.
  - اسموک Playwright خواندنی روی staging و production: ورود ادمین، داشبورد، دیده‌شدن قفل «غیرقابل تغییر» سوپرادمین در `/access`، باز شدن فرم دسته با فیلد «سوالات متداول» و سوییچ «ایندکس نشود»، ۲ لینک preload فونت، رنگ دکمهٔ اصلی `rgb(162, 77, 21)`، بدون سرریز افقی در ۳۷۵px و صفر خطای کنسول. failed requestها فقط درخواست‌های داشبورد بودند که با ناوبری قطع شدند. production: `health/live` و `health/ready` و `/api/v1/home` و `/api/v1/categories` همگی ۲۰۰؛ `blue` و `green` هر دو ready؛ لاگ blue/green/worker/staging بدون warning و error.
  - محتوای U-13 (درخت دسته‌ها، متن و FAQ شش دسته، noindex و انتقال ۶۷ محصول) فقط روی staging اعمال شده است؛ در این انتشار کد و اسکیمای production هم‌نسخه شد ولی اسکریپت محتوای درخت روی production اجرا نشد.

- **۱۵ دسامبر ۲۰۲۶، ۲۲:۰۵–۲۲:۲۵ — U-13 روی staging: درخت دسته‌بندی جدید، متن و سوالات متداول شش دسته، noindex دسته‌های کم‌محتوا و انتقال ۶۷ محصول.**
  - کد `main`: backend `5a8af89` (فیلد `FaqJson` و `NoIndex` برای دسته، مایگریشن `AddCategoryFaqAndNoIndex`، نمایش FAQ با همان طراحی صفحهٔ سوالات متداول + `FAQPage`، سه محصول مرتبط) و پنل `ba96e23` (فرم سه سوال و پاسخ و سوییچ noindex در فرم دسته). تست هدفمند backend (۶۰ تست شامل U13 و SEO) سبز؛ کل تست‌های پنل **۱۷۸۵/۱۷۸۵ سبز** و build سبز. فول‌سوییت backend در این مرحله اجرا نشد.
  - بکاپ پیش از مایگریشن staging: `/srv/digibit/backups/db/staging-20261215-pre-u13-category-faq.sql.gz` (۹۶٬۴۰۷ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت API از `5a8af89`: حجم ۳۴٬۰۸۴٬۶۷۰ بایت، sha256 `37178e97…`؛ `deploy-staging.sh 5a8af89-20261215` ← healthy. پنل از `ba96e23`: حجم ۱٬۴۸۳٬۲۴۰ بایت؛ `deploy-admin-staging.sh ba96e23-20261215` ← سالم.
  - داده: `DevOps/scripts/apply-u13-categories.mjs staging` درخت ۱۱ ریشه‌ای و زیردسته‌ها را ساخت/به‌روز کرد؛ شش دستهٔ کامپیوتر، لپ‌تاپ، موبایل، شبکه، حافظه و باتری و شارژر متن یکتا و سه سوال متداول گرفتند و index هستند. دسته‌های خالی `IsActive=false` و بقیهٔ دسته‌های فعال `noIndex=true` شدند. ۶۷ محصول با SQL بر اساس اسلاگ به زیردسته‌ها منتقل شدند و آدرس‌های قدیمی `accessories`، `storage`، `cables` و `mobile-accessories` با ۳۰۱ به دسته‌های جدید می‌روند. لینک محصولات و دستهٔ موبایل به انتهای مقالهٔ `about-eldinio` اضافه شد.
  - تأیید staging: `/category/mobile` (۲۳ محصول، ۳ FAQ، FAQPage، index)، `/category/computer` (۵ محصول)، `/category/memory` (۲۴ محصول در صفحهٔ اول)، `/category/charge-cable` با `noindex` و ۳۰۱های قدیمی درست؛ صفحهٔ اصلی ریشه‌های فعال را نشان می‌دهد. production دست نخورد.
  - rollback کد staging: `ln -sfn /srv/digibit/staging/releases/173f4b0-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging` و پنل `35dc635`؛ ستون‌های تازه و داده‌های درخت در دیتابیس باقی می‌مانند و به نسخهٔ قدیم آسیبی نمی‌زنند.
  - تکمیل (۲۳:۱۰): کامیت `1b30c3a` محصولات مرتبط را وقتی زیردسته کمتر از سه محصول دارد از دستهٔ والد و در نهایت از کل کاتالوگ کامل می‌کند (تست `U13_RelatedProductsFillThreeFromParentWhenLeafIsSmall`). فول‌سوییت backend روی `1b30c3a`: **۷۰۷/۷۰۷ سبز** (۲۸m۴۴s). آرتیفکت ۳۴٬۰۸۵٬۳۷۳ بایت، sha256 `25eade11…`؛ `deploy-staging.sh 1b30c3a-20261215` ← healthy. اسموک staging: صفحهٔ «کیبورد بی‌سیم»، «آنتی‌ویروس ESET» و «باتری سکه‌ای» هر سه ۳ محصول مرتبط دارند. production دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۲۱:۰۹–۲۱:۲۳ — انتشار staging برای BO-I03 (دلیل مسدودکردن مشتری)؛ production دست نخورد.**
  - کد `main`: backend `173f4b0` (اجبار دلیل trim‌شده هنگام مسدودکردن، ذخیره در AuditLogs و برگرداندن `blockedReason`/`blockedAt` در پرونده) و پنل `35dc635` (دیالوگ دلیل الزامی، ارسال reason، نمایش دلیل و تاریخ در پروفایل). بدون مایگریشن.
  - تست: e2e کامل روی `173f4b0` با دیتابیس تمیز `digibit_e2e`: **۳۱/۳۱ سبز**. تست هدفمند backend `AdminCommerceTests.Customers_ListAndBlock_InvalidatesSession` سبز؛ specs مشتریان frontend ۶ فایل / ۶۱ تست سبز؛ `npm run build` و `build-storybook` سبز.
  - بکاپ پیش از انتشار staging با `backup-db-verify.sh`: `/srv/digibit/backups/db/staging-20261215-pre-block-reason.sql.gz` (۹۴٬۰۱۸ بایت، ۴۵ جدول، ۶ کاربر؛ بازیابی آزمایشی سالم).
  - آرتیفکت API از worktree تمیز روی `173f4b0`: `dotnet publish -c Release -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، حجم ۳۴٬۰۷۱٬۸۸۱ بایت، sha256 `6c146e5a…`؛ `deploy-staging.sh 173f4b0-20261215` ← healthy. rollback staging: `ln -sfn /srv/digibit/staging/releases/30e54f5-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - آرتیفکت پنل از worktree تمیز روی `35dc635` (`npm ci && npm run build`): حجم ۱٬۴۸۲٬۰۳۲ بایت، sha256 `cb6b785a…`؛ `deploy-admin-staging.sh 35dc635-20261215` ← `nginx -t` سالم، پاسخ ۲۰۰. sha256 فایل‌های `index.html` (`a82c772f…`) و `main-C3VIVSM2.js` (`e82563f5…`) با بیلد لوکال و فایل سروشده یکی است. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/9c7f41b-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - اسموک Playwright staging: ورود ادمین، باز شدن دیالوگ «مسدود کردن حساب» از سوییچ؛ ارسال بدون دلیل با پیام «دلیل مسدودکردن حساب را بنویس.» و بدون تغییر وضعیت رد شد؛ مسدودکردن مشتری «کاربر 4567» با دلیل تست، پاسخ API با `status=blocked`، `blockedReason` برابر دلیل و `blockedAt` ثبت‌شده؛ پروندهٔ مشتری دلیل و تاریخ ۱۴۰۵/۰۹/۲۴ را نشان داد؛ فعال‌کردن دوباره با تأیید کوتاه وضعیت را `active` و دلیل را خالی کرد؛ `PATCH` بدون دلیل با ۴۰۰ و همان پیام رد شد و حساب active ماند. موبایل ۳۷۵px: لیست و دیالوگ بدون سرریز افقی (۳۷۵/۳۷۵). تنها خطای کنسول همان ۴۰۰ عمدی بود. حساب smoke به وضعیت اول برگشت؛ production دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۲۰:۳۵–۲۰:۴۲ — انتشار production برای U-12، اصلاحات تیکت و قفل سوپرادمین؛ پنل و API هم‌نسخه با staging.**
  - کد `main`: backend `30e54f5` (شامل U-12 `426453d`، کارشناس تیکت و قفل SuperAdmin) و پنل `9c7f41b`. بدون مایگریشن.
  - بکاپ پیش از production با `backup-db-verify.sh`: `/srv/digibit/backups/db/prod-20261215-pre-ticket-access.sql.gz` (۶۳٬۴۳۳ بایت، ۴۵ جدول، ۵ کاربر؛ بازیابی آزمایشی سالم).
  - همان آرتیفکت‌های staging بدون بیلد مجدد روی production رفتند: API با sha256 `be899648…` و حجم ۳۴٬۰۷۳٬۳۱۴ بایت؛ `deploy-api.sh 30e54f5-20261215` ← `traffic -> blue (8080)` و `healthy: 30e54f5-20261215`. `current-blue` و `current-worker` روی `30e54f5-20261215`، `current-green` روی `d528169-20261215` برای rollback و `last-known-good` روی `30e54f5-20261215`.
  - پنل با sha256 `05250a8c…` و حجم ۱٬۴۷۷٬۵۱۳ بایت؛ `deploy-admin.sh 9c7f41b-20261215` ← `nginx -t` سالم و «admin deployed». sha256 فایل‌های `index.html` (`1b6f5581…`) و `main-P2IERLOM.js` (`1ef253b5…`) با بیلد لوکال یکی است. نسخهٔ قبلی `1f27531-20261215` برای rollback روی دیسک ماند.
  - تأیید: `health/live` و `health/ready` تولید ۲۰۰، پنل `admin.digibitshop.ir` ۲۰۰، `journalctl` سرویس‌های blue/green/worker بدون خطای err. اسموک Playwright روی production: ورود ادمین، دیدن زنگ تیکت در تاپ‌بار، باز شدن `/tickets`، و در `/access` هر دو ردیف SuperAdmin قفل بودند (بدون دکمهٔ ویرایش و بدون select نقش، با «غیرقابل تغییر» و `SuperAdmin`). `PATCH` عمدی مجوز و نقش SuperAdmin هر دو با ۴۰۰ پیام‌های مربوط رد شدند و مجوزها همچنان `["*"]` ماند؛ تنها خطاهای کنسول همان دو ۴۰۰ عمدی بودند.
  - الان پنل و API در production و staging هر دو روی `30e54f5` / `9c7f41b` هستند. production قبلی (`d528169` / `1f27531`) برای rollback حفظ شده است.

- **۱۵ دسامبر ۲۰۲۶، ۲۰:۲۶–۲۰:۳۰ — انتشار staging: قفل‌کردن دسترسی‌ها و نقش سوپرادمین در پنل و API.**
  - کد `main`: backend `30e54f5` و پنل `9c7f41b`. تست‌های هدفمند access (۱۲ تست) و تست `PermissionChange_RevokesToken_AndProtectsLastSuperAdmin` سبز؛ `npm run build` و `build-storybook` سبز. بدون مایگریشن؛ بکاپ موجود `staging-20261215-pre-restore-manager.sql.gz` قبل از تغییر بود.
  - آرتیفکت API از worktree تمیز روی `30e54f5`: publish بدون `jwt-keys.json`، حجم ۳۴٬۰۷۳٬۳۱۴ بایت، sha256 `be899648…`؛ `deploy-staging.sh 30e54f5-20261215` ← healthy. rollback staging: `ln -sfn /srv/digibit/staging/releases/08af6a5-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - آرتیفکت پنل از worktree تمیز روی `9c7f41b`: حجم ۱٬۴۷۷٬۵۱۳ بایت، sha256 `05250a8c…`؛ `deploy-admin-staging.sh 9c7f41b-20261215` ← `nginx -t` سالم، پاسخ ۲۰۰. sha256 فایل‌های `index.html` (`1b6f5581…`) و `main-P2IERLOM.js` (`1ef253b5…`) با بیلد لوکال یکی است. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/260ce9d-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - اسموک Playwright staging: در ردیف «مدیر استیجینگ» دکمهٔ ویرایش دسترسی و select نقش وجود ندارد؛ به‌جای آن برچسب «غیرقابل تغییر» با آیکون قفل و نقش «SuperAdmin» دیده می‌شود. `PATCH` عمدی مجوزها با لیست محدود، ۴۰۰ «دسترسی‌های سوپرادمین قابل تغییر نیست.» و `PATCH` عمدی نقش، ۴۰۰ «نقش سوپرادمین قابل تغییر نیست.» برگرداند؛ `/auth/me` همچنان `["*"]` بود. تنها خطاهای کنسول همان دو پاسخ عمدی ۴۰۰ بودند. production دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۲۰:۱۶–۲۰:۱۸ — بازگرداندن دسترسی کامل حساب «مدیر استیجینگ» در staging.**
  - بکاپ پیش از تغییر با `backup-db-verify.sh`: `/srv/digibit/backups/db/staging-20261215-pre-restore-manager.sql.gz` (۹۳٬۳۲۷ بایت، ۴۵ جدول، ۶ کاربر).
  - حساب `2554b570-9f92-4d0b-84a0-fbf01152ff8b` اشتباهاً روی نقش «انتشار مقاله و مدیریت محتوا» با مجوزهای محدود رفته بود؛ در یک تراکنش `PermissionsJson` به `["*"]`، `AdminRoleId` به نقش `SuperAdmin` (`02755a2b-47f2-4655-a573-b33e902888c5`) برگشت، `SecurityStamp` چرخید و refresh tokenهای باز revoked شدند.
  - تأیید: ورود دوباره با ایمیل staging پاسخ ۲۰۰ داد؛ `/api/v1/auth/me` نام «مدیر استیجینگ» و مجوزهای `["*"]` را برگرداند و `/api/v1/admin/users` هم ۲۰۰ شد. حساب رامین عودت تغییر نکرد و production دست نخورد. برای دیدن منوی کامل، یک بار خروج و ورود دوباره لازم است.

- **۱۵ دسامبر ۲۰۲۶، ۲۰:۰۶–۲۰:۱۲ — انتشار staging: حذف گزینهٔ «بدون کارشناس» و اجبار کارشناس تیکت به ادمین فعلی.**
  - کد `main`: backend `08af6a5` (روی `31256ef` و U-12 `426453d` سوار است) و پنل `260ce9d`.
  - تست‌های هدفمند تیکت backend (۵ تست) و frontend (۲۳ تست) سبز؛ `npm run build` و `build-storybook` سبز؛ e2e کامل اخیر روی `31256ef` ۳۱/۳۱ سبز بود و این تغییر فقط گزینهٔ assignee و رد null را عوض می‌کند.
  - آرتیفکت API از worktree تمیز روی `08af6a5`: publish بدون `jwt-keys.json`، حجم ۳۴٬۰۷۰٬۷۸۰ بایت، sha256 `54ca8778…`؛ `deploy-staging.sh 08af6a5-20261215` ← healthy. U-12 staging (`426453d`) هم داخل این نسخه حفظ شده است. rollback staging: `ln -sfn /srv/digibit/staging/releases/426453d-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - آرتیفکت پنل از worktree تمیز روی `260ce9d`: حجم ۱٬۴۷۷٬۱۰۹ بایت، sha256 `a7c633d8…`؛ `deploy-admin-staging.sh 260ce9d-20261215` ← `nginx -t` سالم، پاسخ ۲۰۰. sha256 فایل‌های `index.html` (`6650f808…`) و `main-DEPKYBHD.js` (`66419877…`) با بیلد لوکال یکی است. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/fd94002-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - اسموک Playwright staging: لیست کارشناس فقط `["مدیر استیجینگ (من)"]` است؛ نه «بدون کارشناس» و نه «رامین عودت» وجود ندارد. تلاش عمدی برای تخصیص به رامین و خالی‌کردن کارشناس هر دو با ۴۰۰ و پیام «تیکت را فقط می‌توان به ادمین فعلی سپرد.» رد شدند. متن بالای کادر پاسخ «پاسخ شما با نام «مدیر استیجینگ» به عنوان ادمین ثبت می‌شود.» است. production دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۱۹:۳۵–۱۹:۴۲ — انتشار staging برای محدودکردن کارشناس مسئول به ادمین فعلی در تیکت‌ها.**
  - تست e2e کامل روی `31256ef` با دیتابیس تمیز `digibit_e2e`: **۳۱/۳۱ سبز**. تست‌های هدفمند تیکت backend (۵ تست) و frontend (۲۳ تست) سبز، `npm run build` و `build-storybook` سبز.
  - آرتیفکت API: چون staging در همان زمان با rollback هم‌زمان U-12 روی `d528169` بود، برای جلو نرفتن از rollback، از worktree تمیز روی `d528169` دو کامیت `718bec4` (پاسخ‌دهندهٔ فعلی) و `31256ef` (فقط ادمین فعلی به‌عنوان کارشناس) cherry-pick شد (tip `1b607aa`)؛ فایل‌های تیکت با main یکی هستند. publish بدون `jwt-keys.json`، حجم ۳۴٬۰۶۲٬۷۲۶ بایت، sha256 `ea0e2bf2…`؛ `deploy-staging.sh 1b607aa-20261215` ← healthy. rollback staging: `ln -sfn /srv/digibit/staging/releases/d528169-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - آرتیفکت پنل از worktree تمیز روی `fd94002`: حجم ۱٬۴۷۷٬۲۸۳ بایت، sha256 `f476e11c…`؛ `deploy-admin-staging.sh fd94002-20261215` ← `nginx -t` سالم، پاسخ ۲۰۰. sha256 فایل‌های `index.html` (`ee81464c…`) و `main-GW7AWBAY.js` (`16bf9796…`) با بیلد لوکال یکی است. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/eac8551-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - اسموک Playwright روی staging: لیست کارشناس فقط «بدون کارشناس» و «مدیر استیجینگ (من)» را نشان می‌دهد و «رامین عودت» اصلاً در گزینه‌ها نیست. `PATCH /api/v1/tickets/{id}/assign` عمدی به رامین با ۴۰۰ و پیام «تیکت را فقط می‌توان به ادمین فعلی یا بدون کارشناس سپرد.» رد شد. متن بالای کادر پاسخ همچنان «پاسخ شما با نام «مدیر استیجینگ» به عنوان ادمین ثبت می‌شود.» است. تنها خطای کنسول همان پاسخ عمدی ۴۰۰ بود. production دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۱۹:۲۰–۱۹:۳۸ — U-12: دادهٔ ساختاریافته، breadcrumb چندسطحی و ItemList/Blog؛ فقط staging.**
  - کد روی `main`: `1f87305` (Product/Article/Blog/ItemList/breadcrumb) و `426453d`
    (نام کارت محصول در microdata دیگر لینک نیست). جزئیات: `SEO/seo-tasks.md` بستهٔ U-12.
  - تست: `dotnet build` سبز؛ ۶۸ تست سئو شامل ۴ تست تازهٔ `U12_` سبز. کل سویت به‌خاطر
    تست‌های نامرتبط پرداخت/تنظیمات قرمز است و در این تغییر دست نخورد.
  - آرتیفکت `1f87305`: `dotnet publish -c Release -r linux-x64 --self-contained false`،
    حجم ۳۴٬۰۶۶٬۶۸۳ بایت، sha256 `865637c0…`؛ `deploy-staging.sh 1f87305-20261215` ← healthy.
    آرتیفکت `426453d`: حجم ۳۴٬۰۶۶٬۸۰۹ بایت؛ `deploy-staging.sh 426453d-20261215` ← healthy.
    در همان دقایق انتشار هم‌زمان دیگری staging را جابه‌جا کرد؛ در پایان با تأیید ۲۰:۰۶،
    symlink روی `/srv/digibit/staging/releases/426453d-20261215` است و U-12 روی staging فعال است
    (سلامت `ready` و صفحات نمونهٔ محصول، دسته، بلاگ و مقاله ۲۰۰).
  - Rich Results Test گوگل روی HTML واقعی همان بیلد (حالت Code، چون robots استیجینگ
    کراول را می‌بندد): سه محصول، یک مقاله، یک دسته با ItemList (Carousels) و صفحهٔ بلاگ
    همه **valid**؛ breadcrumb هر صفحه valid؛ فقط هشدارهای اختیاری (review/aggregateRating)
    دیده شد و هیچ خطای critical نبود. برای همین تست، باگ `itemprop="name"` روی `<a>`
    پیدا و اصلاح شد که Google نام کارت را لینک می‌خواند.
  - production دست نخورد. rollback staging به U-12 در صورت نیاز:
    `ln -sfn /srv/digibit/staging/releases/426453d-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`
    (فقط اگر BE-026 روی staging لازم نیست).
  - تکمیل (۲۱:۳۵): فول‌سوییت روی `08af6a5` (شامل U-12) **۷۰۴/۷۰۴ سبز** شد
    (با تمپلیت جدا `digibit_test_template_u12prod` و فایل کلید JWT از پیش ساخته تا
    تست‌های موازی فایل مشترک را قفل نکنند). production در ۲۰:۴۲ روی `30e54f5` (شامل U-12)
    رفت (رخداد ۲۰:۳۵) و زنده تأیید شد: صفحه‌های محصول، دستهٔ سه‌سطحی، بلاگ و مقاله ۲۰۰ و
    دادهٔ ساختاریافته درست؛ Rich Results Test با URL تولید برای یک محصول **۱۰ آیتم valid**
    داد (۵ Product snippet، ۴ Merchant listing، Breadcrumb) و خطایی نداشت. ساختار سه محصول
    دیگر و دسته و بلاگ و مقاله هم در HTML تولید تأیید شد.

- **۱۵ دسامبر ۲۰۲۶، ۱۹:۱۲–۱۹:۲۰ — انتشار staging برای O06 (بج تاپ‌بار و توقف poll در تب مخفی) و ثبت پاسخ‌دهندهٔ تیکت.**
  - تست e2e کامل روی backend `718bec4` با دیتابیس تمیز `digibit_e2e`: **۳۱/۳۱ سبز**.
  - بکاپ پیش از انتشار staging با `backup-db-verify.sh`: `/srv/digibit/backups/db/staging-20261215-pre-ticket-accountability.sql.gz` (۹۰٬۱۸۸ بایت، ۴۵ جدول، ۶ کاربر).
  - آرتیفکت API از worktree تمیز روی `718bec4`: `dotnet publish -c Release -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، حجم ۳۴٬۰۶۱٬۶۸۹ بایت، sha256 `8678e802…`؛
    `deploy-staging.sh 718bec4-20261215` ← healthy. در همان دقایق انتشار هم‌زمان U-12 روی `1f87305-20261215` staging را جلو برد؛ `718bec4` جد `1f87305` است و اصلاح تیکت در آن باقی است. rollback مربوط به U-12 جداگانه ثبت می‌شود.
  - آرتیفکت پنل از worktree تمیز روی `eac8551` (`npm ci && npm run build`): حجم ۱٬۴۷۷٬۱۹۸ بایت، sha256 `96da299a…`؛
    `deploy-admin-staging.sh eac8551-20261215` ← `nginx -t` سالم، پاسخ ۲۰۰. sha256 فایل‌های `index.html` (`1f6e7808…`) و `main-BSJNIRV6.js` (`c0bb10af…`) با بیلد لوکال یکسان است. rollback پنل staging: `ln -sfn /srv/digibit/staging/www/backoffice/releases/1f27531-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - اسموک Playwright روی staging: ورود ادمین، دیدن زنگ پشتیبانی در تاپ‌بار (شمارندهٔ واقعی staging صفر است، پس بج مخفی و `aria-label` برابر «پشتیبانی»)، رفتن به `/tickets` و باز کردن تیکت؛ حباب‌های کارشناس «پاسخ‌دهنده: مدیر استیجینگ» را نشان می‌دهند و کادر پاسخ می‌گوید «پاسخ شما با نام «مدیر استیجینگ» به عنوان ادمین ثبت می‌شود.»؛ موبایل ۳۷۵px بدون سرریز افقی، صفر خطای کنسول و صفر درخواست ناموفق. با پاسخ ساختگی `unread-count=4` در مرورگر، بج «۴» و `aria-label` «پشتیبانی، ۴ تیکت خوانده‌نشده» رندر شد. production دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۱۸:۵۰–۱۹:۰۵ — BE-026: تنظیم و تغییر رمز مشتری در پنل کاربری؛ انتشار staging و production با آرتیفکت `d528169-20261215`.**
  - شاخهٔ `feat/BE-026-profile-password-security` روی `origin/main` (`7ffd3cb`) ریبیس شد؛ تنها تداخل در
    `tests/Digibit.Api.Tests/ApiFactory.cs` بود و هر دو تنظیم `authPermitLimit` و `analyticsId` نگه داشته شد.
    شش فاز پیاده شد: تست‌های پایه، ورود تازه/OTP برای رمز اول، سیاست رمز و قفل و سقف درخواست، چرخش مهر
    امنیتی/ابطال refresh و خروج بقیه دستگاه‌ها + Audit و Outbox، یادآور پنل و UX فرم، تست و تحویل.
    فول‌سوییت روی کد ریبیس‌شده: **۶۹۹/۶۹۹ سبز، ۰ ناموفق، ۰ ردشده** (۲۵m33s). بازبین کد LGTM و QA PASS داد.
  - آرتیفکت یک‌بار از worktree تمیز `d528169` ساخته شد: `dotnet publish -c Release -r linux-x64 --self-contained false`،
    بدون `jwt-keys.json`، حجم ۳۴٬۰۵۹٬۷۵۷ بایت، sha256 `79a2125d…`؛ همان فایل روی staging و production استفاده شد.
  - بکاپ پیش از staging با اسکریپت تازهٔ `DevOps/scripts/backup-db-verify.sh`:
    `/srv/digibit/backups/db/staging-20261215-pre-profile-password.sql.gz` (۸۹٬۵۹۳ بایت؛ بازیابی آزمایشی سالم:
    ۴۵ جدول، ۶ کاربر). `deploy-staging.sh d528169-20261215` ← healthy.
  - اسموک Playwright staging: ورود با OTP و کد تست، نمایش یادآور رمز در پیشخوان، رد رمز رایج، غیرفعال‌شدن
    دکمه هنگام ارسال، ذخیره رمز، ورود با موبایل و رمز، رد رمز فعلی غلط، تغییر رمز و خروج دستگاه دوم به
    `/login` با زنده ماندن دستگاه فعلی؛ موبایل ۳۹۰px بدون سرریز افقی، دکمه‌ها ۴۴px، روشن/تاریک بررسی شد.
    دیتابیس staging ردیف‌های `customer.password-set/change` در `AuditLogs` و دو ردیف `sms` در `OutboxMessages`
    را نشان داد (worker در staging خاموش است و ارسال نمی‌شود)؛ کاربر و ردیف‌های تستی بعد از بررسی پاک شدند.
    کاربران فعلی یک بار به‌خاطر نبود مهر امنیتی در کوکی قدیمی دوباره وارد می‌شوند.
  - بکاپ پیش از production با همان اسکریپت: `/srv/digibit/backups/db/prod-20261215-pre-profile-password.sql.gz`
    (۶۲٬۷۶۱ بایت؛ بازیابی آزمایشی سالم: ۴۵ جدول، ۴ کاربر). `deploy-api.sh d528169-20261215` ←
    `traffic -> green (8082)` و `healthy: d528169-20261215`؛ blue روی `7ffd3cb-20261215` آماده rollback و
    worker روی نسخهٔ تازه. اسموک تولید: `health/live` و `health/ready` = ۲۰۰، خانه و `/login` = ۲۰۰،
    `/profile` = ۳۰۲ به `/login?ReturnUrl=%2Fprofile`، `PUT /api/v1/profile/password` بی‌توکن = ۴۰۱،
    `journalctl` سرویس‌های green و worker بدون خطای err.
  - rollback تولید: `digibit-switch-api.sh blue` ← `7ffd3cb-20261215` (worker:
    `ln -sfn /srv/digibit/api/releases/7ffd3cb-20261215 /srv/digibit/api/current-worker && systemctl restart digibit-worker`).
    rollback staging: `ln -sfn /srv/digibit/staging/releases/7ffd3cb-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۵ دسامبر ۲۰۲۶، ۱۸:۲۶–۱۸:۲۹ — انتشار پنل production برای H08 و C10 با همان آرتیفکت staging.**
  - همان آرتیفکت ساخته‌شده روی `1f27531` (بدون بیلد مجدد، حجم ۱٬۴۷۶٬۹۹۷ بایت، sha256
    `bc2aebc0…`) در `/tmp/digibit-admin-1f27531-20261215.tar.gz` آپلود شد و
    `deploy-admin.sh 1f27531-20261215` اجرا شد ← `nginx -t` سالم، «admin deployed»، پاسخ ۲۰۰.
  - تأیید: symlink فعلی `/srv/digibit/www/releases/backoffice/1f27531-20261215` است؛
    sha256 فایل‌های `index.html` (`55f0c322…`) و `chunk-ZIOUNH5M.js` (`bc5d126b…`) با بیلد
    staging و لوکال یکسان است. اسموک مرورگر واقعی روی `admin.digibitshop.ir`: ورود ادمین،
    رفتن به سفارش‌ها و دانلود خروجی با نام `orders-2026-12-15.csv`، BOM و هدر فارسی،
    ۱۴ ردیف برابر با `total` API، صفر خطای کنسول و صفر درخواست ناموفق.
  - فقط فایل‌های استاتیک عوض شدند؛ بدون مایگریشن و بدون تغییر API، بکاپ دیتابیس لازم نشد.
    پنل production و staging الان هر دو `1f27531-20261215` هستند (API هر دو `7ffd3cb-20261215`).
  - rollback: `ln -sfn /srv/digibit/www/releases/backoffice/ec5da0e-20261215 /srv/digibit/www/backoffice/current && systemctl reload nginx`.

- **۱۵ دسامبر ۲۰۲۶، ۱۸:۱۰–۱۸:۱۵ — انتشار پنل staging برای H08 و C10: خروجی CSV سفارش‌های فیلترشده.**
  - کد `1f27531` (main) شامل `69849c1` (H08: خروجی CSV فقط ردیف‌های فیلترشده از همهٔ
    صفحه‌ها) و `8deea21` (C10: سیاست تلاش دوباره و timeout) و هم‌ترازی فیکسچرهای e2e
    (`c0bfceb`، `35c65e2`، `1f27531`). تست e2e کامل روی همین main با دیتابیس تمیز
    `digibit_e2e`: ۳۱/۳۱ سبز.
  - آرتیفکت از worktree تمیز روی `1f27531` ساخته شد (`npm ci && npm run build`): حجم
    ۱٬۴۷۶٬۹۹۷ بایت، sha256 `bc2aebc0…`؛ در `/tmp/digibit-admin-staging-1f27531-20261215.tar.gz`
    آپلود شد و `deploy-admin-staging.sh 1f27531-20261215` اجرا شد ← `nginx -t` سالم،
    پنل staging پاسخ ۲۰۰.
  - تأیید: symlink فعلی `/srv/digibit/staging/www/backoffice/releases/1f27531-20261215`
    است؛ sha256 فایل‌های `index.html` (`55f0c322…`) و `chunk-ZIOUNH5M.js` (`bc5d126b…`)
    با بیلد لوکال یکسان است و چانک سفارش‌ها کد خروجی CSV را دارد. اسموک مرورگر واقعی روی
    staging: ورود ادمین به داشبورد، رفتن به سفارش‌ها و دانلود خروجی با نام
    `orders-2026-12-15.csv`، BOM و هدر فارسی، ۱۲ ردیف برابر با `total` API و صفر خطای
    کنسول. فقط فایل‌های استاتیک عوض شدند؛ بدون مایگریشن و بدون تغییر API، بکاپ دیتابیس
    لازم نشد. production دست نخورد.
  - rollback: `ln -sfn /srv/digibit/staging/www/backoffice/releases/ec5da0e-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۵ دسامبر ۲۰۲۶، ۱۷:۴۸–۱۸:۰۰ — U-07: اتصال GA4، تگ گوگل و تبدیل‌ها روی production و staging.**
  - GSC: همهٔ URLهای باقی‌مانده در URL Inspection وضعیت «Page is indexed» داشتند (دسته‌های
    storage، battery، mobile-accessories، accessories، audio، cables؛ سه محصول؛ `/faq`، `/blog`،
    خانه)؛ نیازی به درخواست ایندکس دوباره نبود. جستجوی `site:digibitshop.ir` نتیجه می‌دهد.
    گزارش Pages هنوز در حالت «Processing data» است.
  - GA4 ساخته شد: حساب `Digibit Shop`، پراپرتی `Digibit Shop Website`، استریم وب
    `Digibit Shop Website` با آدرس `https://digibitshop.ir`، Stream ID `16555450367` و
    Measurement ID `G-Z7GZ9MJ17J`. تبدیل‌ها (Key events): `purchase` (پیش‌فرض) و `generate_lead`
    (از نوع Create with code، Mark as key event).
  - کد `7ffd3cb` (main): `_Layout.cshtml` تگ gtag را فقط وقتی `Analytics:MeasurementId` تنظیم باشد
    چاپ می‌کند؛ `Payment/Callback.cshtml` در پرداخت موفق رویداد `purchase` (transaction_id،
    value به ریال، currency IRR) و `Contact.cshtml` پس از ارسال موفق فرم تماس رویداد
    `generate_lead` را می‌فرستند. دو تست `U07_GoogleTagRendersOnlyWhenMeasurementIdIsConfigured`
    و `U10_LayoutHasLanguageLocaleAndTwitterTagsOnEveryPage` سبز شد.
  - آرتیفکت یک‌بار از `7ffd3cb` ساخته شد (`dotnet publish -c Release -r linux-x64
    --self-contained false`، ۳۴٬۰۵۸٬۴۶۳ بایت، sha256 `818f5e6b…`، بدون `jwt-keys.json`) و همان
    به staging و production رفت. staging: `deploy-staging.sh 7ffd3cb-20261215` ← healthy
    (بدون تگ GA چون `staging/api.env` مقدار Analytics ندارد). production:
    `deploy-api.sh 7ffd3cb-20261215` ← ترافیک به blue (8080)، worker همان نسخه،
    `last-known-good` = `7ffd3cb-20261215`. rollback API: `digibit-switch-api.sh green` ←
    `8084d92-20261215` (worker اسکریپت برگشت جدا ندارد).
  - بکاپ پیش از انتشار production: `/srv/digibit/backups/db/20261215-pre-u07-ga4.sql.gz`
    (۶۰٬۵۵۲ بایت، `gzip -t` سالم). بدون مایگریشن. بکاپ `.env`:
    `/root/api.env.bak-u07-20261215` (۹۰۱ بایت). `Analytics__MeasurementId=G-Z7GZ9MJ17J` به
    `/srv/digibit/api/.env` اضافه شد (فقط production).
  - اسموک: `/health/ready` = ready؛ در HTML تولید `googletagmanager.com/gtag/js?id=G-Z7GZ9MJ17J`
    و `gtag('config', 'G-Z7GZ9MJ17J')` هست و staging ندارد؛ بارگذاری صفحهٔ تولید در Chromium
    درخواست‌های `googletagmanager.com/gtag/js` و `google-analytics.com/g/collect` را فرستاد؛
    `journalctl -p err` برای blue و worker خطایی نداشت؛ canonical خانه و `og:image` سالم ماندند.
  - **اصلاح فوری پس از انتشار:** پنل قدیمی production (`055c623`) با API جدید که توکن را در کوکی
    `httpOnly` برمی‌گرداند نمی‌توانست وارد شود (ورود با پیام «ایمیل یا رمز عبور نادرست است» رد شد).
    پنل از همان کامیت staging یعنی `ec5da0e-20261215` (آرتیفکت ۱٬۴۷۷٬۸۷۹ بایت) با
    `deploy-admin.sh ec5da0e-20261215` منتشر شد؛ ورود ادمین و باز شدن تب سئوی تنظیمات در مرورگر
    واقعی تأیید شد. rollback پنل: `ln -sfn /srv/digibit/www/releases/backoffice/055c623-20261215
    /srv/digibit/www/backoffice/current && systemctl reload nginx` (فقط همراه با API قدیمی).

- **۱۵ دسامبر ۲۰۲۶، ۱۴:۰۵–۱۴:۱۵ — بستن OPS-004، OPS-002 و BO-008: تصویر OG ۱۲۰۰×۶۳۰ تولید و تست دستی فرم‌های سئو.**
  - تصویر `digibit-og-1200x630.png` (کراپ ۱۲۰۰×۶۳۰ از تصویر ۱۳۴۴×۷۵۶ قبلی) با `POST /api/v1/media`
    آپلود شد (پاسخ ۲۰۱، ۳۷٬۹۸۲ بایت، `width=1200, height=630`، سه نسخهٔ ۸۰۰/۴۰۰) و در
    `PUT /api/v1/settings` در `seo.ogImage` نشست: `/media/f6eb324172564047bc16a51d5eb4d059.webp`.
    صفحهٔ اصلی `og:image` و `twitter:image` را با همین آدرس مطلق برمی‌گرداند و فایل تصویر
    ۲۰۰ `image/webp` است. مقدار قبلی برای rollback: `/media/bbd1aa53c35a4935a4a96db29823f1de.webp`.
  - تست دستی staging با مرورگر واقعی (Chromium/Playwright): تب سئوی پنل staging باز شد، سه فیلد
    مثال و راهنمای متنی دارند و `aria-describedby` وصل است؛ آپلود تصویر OG پیش‌نمایش داد،
    ورودی انتخابگر خالی شد و «حذف تصویر» به حالت پیش‌فرض برگشت (بدون ذخیره). فرم محصول و
    دیالوگ دسته: مثال و راهنما دیده شد، Tab از عنوان به توضیح رفت، شمارنده با تایپ به‌روز شد
    و کنتراست شمارنده/راهنما ۴.۹۵/۴.۸۴ (AA) بود؛ صفر خطای صفحه.

- **۱۵ دسامبر ۲۰۲۶، ۱۳:۵۲–۱۳:۵۶ — انتشار staging برای U-10: حذف canonical از صفحه‌های خصوصی و اصلاح تنظیمات.**
  - API staging از worktree تمیز روی `ce9863d` (main) ساخته شد: `dotnet publish src/Digibit.Api/Digibit.Api.csproj
    -c Release -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، آرتیفکت ۳۴٬۰۵۸٬۳۰۷ بایت
    با sha256 `883fc36e…`؛ آپلود به `/tmp/digibit-staging-ce9863d-20261215.tar.gz` و
    `deploy-staging.sh ce9863d-20261215` ← healthy. rollback:
    `ln -sfn /srv/digibit/staging/releases/0865793-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - پنل staging از worktree تمیز روی `ec5da0e` (main) ساخته شد (`npm ci && npm run build`)؛ آرتیفکت
    ۱٬۴۷۷٬۹۳۳ بایت با sha256 `b78259a6…` در `/tmp/digibit-admin-staging-ec5da0e-20261215.tar.gz` و
    `deploy-admin-staging.sh ec5da0e-20261215` ← nginx سالم، پاسخ ۲۰۰. rollback:
    `ln -sfn /srv/digibit/staging/www/backoffice/releases/961da13-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - بکاپ پیش از انتشار staging: `/srv/digibit/backups/db/staging-20261215-pre-u10.sql.gz`
    (۸۲٬۶۵۵ بایت، `gzip -t` سالم). بدون مایگریشن.
  - اسموک: `/health/ready` = ready؛ در HTML خروجی staging، `/cart` و `/login` صفر canonical دارند،
    صفحهٔ اصلی یک canonical دارد؛ `journalctl -p err` در چند دقیقهٔ اول خطایی نداشت.
    production در این انتشار دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۱۲:۵۰–۱۳:۱۵ — تکمیل BE-025، فول‌سوییت سبز و اسموک‌های باقی‌ماندهٔ پرداخت.**
  - `293ccd2`: حداقل مبلغ `PaymentRules.MinRial` به ۱۵٬۰۰۰ ریال (۱٬۵۰۰ تومان) رسید،
    `ZarinpalClient` خطاهای JSON در HTTP 4xx (مثل کد -9) را می‌خواند و به‌جای
    transport failure برمی‌گرداند، `PaymentCopy` برای 400 پیام روشن «مبلغ این سفارش خارج
    از محدودهٔ مجاز درگاه پرداخت است» دارد؛ تست‌های مرزی ۱٬۴۰۰/۱٬۵۰۰ تومان، پارس 422 و
    پیام 400 اضافه شدند.
  - فول‌سوییت لوکال روی `8084d92`: **۶۵۹/۶۵۹ سبز** (۲۲m30s). یک شکست واقعی هم پیدا و
    رفع شد (`8084d92`): تگ `Products` در EndpointDocumentation به `Catalog` تغییر کرد
    تا `BatchElevenTests.OpenApi_EveryOperationHasEnglishSummaryAndDescription` سبز شود.
  - انتشار `8084d92-20261215` روی staging و سپس production: green (۸۰۸۲) فعال، worker
    همان نسخه، blue `293ccd2-20261215` آماده rollback؛ health/live/ready، خانه، محصولات
    و پنل ۲۰۰؛ `payments/health` تولید `configured=true, sandbox=false, simulatorEnabled=false`.
  - اسموک واقعی production روی محصول تست ۱۰٬۰۰۰ تومانی (`test-payment-product`، الان
    غیرفعال):
    - سفارش ۱٬۰۰۰ تومانی `ORD-20261215-100002` قبل از تماس با درگاه با 400 و همان پیام
      روشن رد شد؛ هیچ ردیف پرداختی ساخته نشد و سفارش لغو شد.
    - لغو در بانک روی `ORD-20261215-100003`: پرداخت `Failed`، سفارش `PendingPayment` و
      صفحهٔ «پرداخت لغو شد» با لینک تلاش دوباره.
    - رفرش رسید: پرداخت `A000000000000000000000000000neolndjm` (`ReferenceId=96256689901`)
      تأیید شد؛ سه بار رفرش همان ref و مبلغ را با ۲۰۰ برگرداند، `Attempts=1`، فقط یک ردیف
      `Paid` در تاریخچه و صفر ۵xx؛ سپس reverse موفق (`Refunded`).
  - کال‌بک گم‌شده روی staging (سندباکس واقعی زرین‌پال): سندباکس موقتاً روشن، worker
    تطبیق موقتاً روشن و فقط کال‌بک authority تست با nginx به 503 بسته شد؛ پرداخت
    `ORD-20261215-100007` (۱۴٬۰۰۰ تومان، `S000...58g3d`) پس از ۵۰۳ شدن کال‌بک با
    `inquiry` وضعیت PAID و `verify.json` کد ۱۰۰ (`ReferenceId=8549001`) توسط worker
    `Paid` شد. سپس staging به حالت قبل برگشت (sandbox=false، worker=false، nginx اصلی) و
    روش ارسال «ارسال رایگان» (رایگان، برای هم‌خوانی با production) به staging اضافه شد.
  - `BE-025`، `BE-005`، `BE-006` و `BE-004` روی برد بدهی بسته شدند.

- **۱۵ دسامبر ۲۰۲۶، ۱۳:۰۳–۱۳:۰۶ — انتقال احراز هویت پنل به کوکی‌های HttpOnly روی staging.**
  - API staging از `0865793` (main) ساخته شد: `dotnet publish src/Digibit.Api/Digibit.Api.csproj
    -c Release -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، آرتیفکت ۳۴٬۱۱۵٬۷۱۰ بایت
    با sha256 `e620b495…`؛ آپلود به `/tmp/digibit-staging-0865793-20261215.tar.gz` و
    `deploy-staging.sh 0865793-20261215` ← healthy. rollback:
    `ln -sfn /srv/digibit/staging/releases/8084d92-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - پنل staging از `961da13` (main) ساخته شد (`npm ci && npm run build`)؛ آرتیفکت ۱٬۴۷۷٬۷۸۱
    بایت با sha256 `3688b00d…` در `/tmp/digibit-admin-staging-961da13-20261215.tar.gz` و
    `deploy-admin-staging.sh 961da13-20261215` ← nginx سالم، پاسخ ۲۰۰. rollback:
    `ln -sfn /srv/digibit/staging/www/backoffice/releases/bea4290-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - بکاپ پیش از انتشار staging: `/srv/digibit/backups/db/staging-20261215-pre-auth-cookies.sql.gz`
    (۸۲٬۲۹۸ بایت، `gzip -t` سالم). بدون مایگریشن.
  - اسموک: `/health/ready` = ready؛ باندل پنل شامل کد احراز هویت کوکی است؛ ورود ادمین staging
    `۲۰۰` و بدون `accessToken`/`refreshToken` در بدنه، کوکی‌های `digibit.office.access` و
    `digibit.refresh` با `HttpOnly`، `SameSite=Strict` و `Secure`؛ `/auth/me` = `۲۰۰` با نقش
    `Admin`؛ خروج بدون هدر `X-Requested-With` = `۴۰۱`؛ refresh با `{}` = `۲۰۰` و چرخش کوکی‌ها
    بدون توکن در بدنه؛ خروج با هدر = `۲۰۴` و سپس `/auth/me` = `۴۰۱`. journalctl خطای err
    در چند دقیقهٔ اول نداشت. production در این انتشار دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۱۲:۳۵–۱۲:۴۰ — انتشار staging برای U-09: برچسب «سئو ناقص» و راهنمای فیلدهای سئو.**
  - API staging از worktree تمیز روی `8084d92` (main، شامل `bf88e42` برگرداندن `seoTitle`/`seoDescription`
    در فهرست مقالات ادمین) ساخته شد: `dotnet publish src/Digibit.Api/Digibit.Api.csproj -c Release
    -r linux-x64 --self-contained false`، بدون `jwt-keys.json`، آرتیفکت ۳۴٬۰۵۸٬۳۲۵ بایت با sha256
    `d395d1a2…`؛ آپلود به `/tmp/digibit-staging-8084d92-20261215.tar.gz` و
    `deploy-staging.sh 8084d92-20261215` ← healthy. rollback:
    `ln -sfn /srv/digibit/staging/releases/293ccd2-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - پنل staging از worktree تمیز روی `bea4290` (main) ساخته شد (`npm ci && npm run build`)؛ آرتیفکت
    ۱٬۴۷۸٬۴۵۱ بایت در `/tmp/digibit-admin-staging-bea4290-20261215.tar.gz` و
    `deploy-admin-staging.sh bea4290-20261215` ← nginx سالم، پاسخ ۲۰۰. rollback:
    `ln -sfn /srv/digibit/staging/www/backoffice/releases/055c623-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - بکاپ پیش از انتشار staging: `/srv/digibit/backups/db/staging-20261215-pre-u09.sql.gz`
    (۸۰٬۴۸۴ بایت، `gzip -t` سالم). بدون مایگریشن.
  - اسموک: `/health/ready` = ready؛ پاسخ `/openapi/v1.json` شامل متن `seoTitle/seoDescription`
    (۳ مورد)؛ باندل پنل staging شامل `data-blog-seo-health` و `confirm-dialog-message-danger`؛
    journalctl خطای err در چند دقیقهٔ اول نداشت. production در این انتشار دست نخورد.

- **۱۵ دسامبر ۲۰۲۶، ۱۰:۲۳–۱۱:۲۰ — اتصال درگاه زرین‌پال و ارتقای staging به production.**
  - در پنل زرین‌پال (پروفایل Hosseinheydarpour1) درگاه «دیجی‌بیت مارکت» با دامنهٔ
    `digibitshop.ir` فعال است، کد درگاه `a7dab6d4-3679-471d-94b7-7c4f92d915cc` و
    محدودیت IP روی `5.160.246.41`. همین مرچنت در تنظیمات فروشگاه staging و production
    ثبت شد و `Payments__SimulatorEnabled=false` و `Payments__PublicBaseUrl`
    (`https://staging.digibitshop.ir` / `https://digibitshop.ir`) با اسکریپت
    `scripts/set-payments-env.sh` روی `staging/api.env` و `api/.env` اعمال شد
    (بکاپ‌های `*.pre-payments.bak`).
  - ریشهٔ خطای «دسترسی از این دامنه مجاز نمی باشد» در StartPay هدر سراسری
    `Referrer-Policy: no-referrer` بود؛ زرین‌پال ارجاع‌دهنده را رد می‌کرد. در `e0c8936`
    صفحه‌های `/payment` سیاست `strict-origin-when-cross-origin` گرفتند (بقیه no-referrer
    ماند) و تست رگرسیون اضافه شد. ۴۶ تست `StorefrontPaymentTests` و
    `EditorSecurityTests` سبز شد.
  - بکاپ قبل از ارتقای تولید: `/srv/digibit/backups/db/2026-12-15-pre-staging-promote.sql.gz`
    (۴۶٬۵۷۸ بایت، gzip سالم؛ تست بازیابی ۴۳ جدول، ۴ کاربر، ۶۷ محصول، ۶ سفارش)؛ کپی محلی
    `DevOps/backups/db/2026-12-15-pre-staging-promote.sql.gz`.
  - تولید: `deploy-api.sh fcb557a-20261215` روی blue (۸۰۸۰) و سپس
    `deploy-api.sh d12f500-20261215` روی green (۸۰۸۲، فعال)؛ worker روی
    `d12f500-20261215`. دو مایگریشن `20261213210020_Phase1Hardening` و
    `20261214202746_AddTicketAttachmentMessage` اعمال شد (۴۳→۴۵ جدول). پنل staging
    artifact `055c623-20261215` با `deploy-admin.sh` روی تولید رفت. blue و green با
    env تازه healthy هستند.
  - تست واقعی روی دامنهٔ اصلی: محصول آزمایشی ۱۰٬۰۰۰ تومانی «محصول تست پرداخت»
    (`test-payment-product`) ساخته شد؛ سفارش `ORD-20261215-100001` با پرداخت
    ۱۰۰٬۰۰۰ ریال در درگاه سب (ترمینال 17554634) موفق شد (`verify.json` کد ۱۰۰،
    `ReferenceId=96255514501`)، سفارش `Paid` و رسید نمایش داده شد و reverse از پنل
    ادمین موفق شد (`Refunded`). سفارش ۱٬۰۰۰ تومانی `ORD-20261215-100000` که زرین‌پال
    با خطای -9 (حداقل ۱۵٬۰۰۰ ریال) رد کرده بود لغو و محصول تست غیرفعال شد.
  - اسموک: `/health/live`، `/health/ready`، `/`، محصول و `admin` همه ۲۰۰؛ صفر ۵xx در
    ده دقیقهٔ اول. `GET /api/v1/admin/payments/health` روی تولید
    `configured=true, sandbox=false, simulatorEnabled=false` داد.
  - **بدهی تازه:** حداقل مبلغ زرین‌پال ۱۵٬۰۰۰ ریال است ولی `PaymentRules.MinRial`
    هنوز ۱۰٬۰۰۰ ریال است؛ در برد فنی ثبت شد.

- **۱۵ دسامبر ۲۰۲۶، ۰۲:۴۰ — تولتیپ سفارشی یکدست برای تیتر کارت‌ها.**
  - کلاس‌های مشترک `.storefront-tooltip`، `--side` و `--title` در `storefront.css` ساخته شد؛
    استایل همان تولتیپ تیرهٔ علاقه‌مندی/نمایش کارت‌ها است (پس‌زمینه `#111827`، متن سفید،
    گوشهٔ ۶px، سایه و فلش) و تیتر بلند چندخطی را بالای خودش نشان می‌دهد.
  - تولتیپ‌های علاقه‌مندی/مشاهدهٔ `_ArinoProductCard` و `_ArinoCarouselProductCard` به همین
    کلاس منتقل شدند؛ تیتر کارت‌های محصول و مقالات (گرید، کاروسل، لیست، علاقه‌مندی، وبلاگ،
    مقالات مرتبط و سایدبار وبلاگ) تولتیپ سفارشی گرفتند و `title` بومی از تیترها حذف شد.
  - قانون در `STOREFRONT-RULES.md` ثبت شد: برای هر تولتیپ استورفرانت از همین الگو استفاده
    شود و `title` بومی به کار نرود.
  - تأیید Playwright روی staging با تیتر بلند تزریقی: تولتیپ محصول `268×79` داخل عرض کارت،
    تولتیپ مقاله `288×79`، تولتیپ علاقه‌مندی `143×28`؛ همه با `display:block` و رنگ‌های
    یکسان؛ اسکرین‌شات‌ها بررسی شدند. staging روی `d12f500-20261215`.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/a084b7b-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۵ دسامبر ۲۰۲۶، ۰۲:۲۵ — یک‌خطی‌شدن تیتر همهٔ کارت‌های محصول.**
  - تیتر کارت‌های محصول از `line-clamp-2` به `line-clamp-1` تغییر کرد
    (`_ArinoProductCard`، `_ArinoCarouselProductCard`، `_ProductCard`،
    `_SectionProductList` و علاقه‌مندی‌ها) و `min-h-16`/`h-13` اضافه برداشته شد تا همهٔ
    کارت‌ها هم‌قد باشند. تولتیپ `title` حفظ شد.
  - تأیید Playwright روی staging با تیتر بلند تزریقی: در بخش‌های amazing/newest/popular
    هر ۸ تا ۱۲ کارت ارتفاع یکسان `322px` و تیتر یک‌خطی `32px` با `line-clamp: 1` و سه‌نقطه
    داشتند؛ گرید محصولات هم ۲۴ کارت با ارتفاع یکسان `322px`.
  - staging روی `a084b7b-20261215`؛ rollback API:
    `ln -sfn /srv/digibit/staging/releases/3e38f00-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۵ دسامبر ۲۰۲۶، ۰۲:۱۰ — اصلاح نسبت لوگوی فوتر و تولتیپ تیتر کارت‌ها.**
  - لوگوی فوتر (`_FooterArino`) با `h-16` بدون `w-auto` کشیده می‌شد؛ `w-auto object-contain`
    اضافه شد تا نسبت طبیعی ۳۸۷×۱۳۰ حفظ شود. تأیید Playwright: رندر ۱۹۱×۶۴ با نسبت
    ۲٫۹۷۷ برابر نسبت طبیعی؛ حالت تاریک هم ۱۹۱×۶۴.
  - تیتر کارت‌های محصول (`_ArinoProductCard`، `_ArinoCarouselProductCard`، `_ProductCard`،
    `_SectionProductList`، علاقه‌مندی‌ها) و مقالات (`_BlogCard`، مقالات مرتبط،
    `_BlogSidebar`) ویژگی `title` گرفتند تا با نگه‌داشتن موس تیتر کامل در تولتیپ مرورگر
    دیده شود؛ بریدن با سه‌نقطه (`line-clamp`) حفظ/تکمیل شد.
  - تأیید Playwright با تیتر بلند تزریقی: کارت محصول دو خط + سه‌نقطه، کارت مقاله یک خط +
    سه‌نقطه، و `title` کامل روی `h3`/`h2`.
  - staging روی `3e38f00-20261215`؛ rollback API:
    `ln -sfn /srv/digibit/staging/releases/fcb557a-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۵ دسامبر ۲۰۲۶، ۰۱:۵۰ — تغییر عنوان لینک به «بازگشت به فروشگاه».**
  - عنوان و متن لینک نوبار و سایدبار پنل کاربری از «بازگشت به وب‌سایت» به «بازگشت به
    فروشگاه» تغییر کرد (`fcb557a`) و قاعده در `STOREFRONT-RULES.md` هم به‌روز شد؛ staging
    روی `fcb557a-20261215` است.
  - تأیید Playwright: متن و `title`/`aria-label` در `/profile` و `/profile/tickets`، عرض
    نوبار ۱۴۰px (جا شدن کامل در دسکتاپ)، موبایل ۳۹۰px بدون overflow؛ کاربر تستی حذف شد.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/d598af1-20261215 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۵ دسامبر ۲۰۲۶، ۰۱:۳۰ — لینک بازگشت به وب‌سایت در پنل کاربری.**
  - پنل کاربری استورفرانت هدر و فوتر فروشگاه را پنهان می‌کند و راه برگشتی نداشت.
    در `_ProfileLayout` لینک «بازگشت به وب‌سایت» هم در نوبار (دسکتاپ با متن، موبایل
    آیکون‌دار با `aria-label`) و هم در سایدبار بالای کارت پروفایل اضافه شد؛ هر دو به `/`
    می‌روند.
  - در موبایل آیکون تکراری چت از نوبار پنهان شد تا جای جستجو و لینک سایت باز شود؛ منوی
    سایدبار اسکرول‌پذیر شد و لینک سایت و کارت پروفایل پایین ثابت ماندند.
  - `overflow-x: clip` روی `.arino-app` اسکرول افقی موجود در موبایل (ناشی از کارت‌های
    داشبورد) را هم بست.
  - استقرار staging به `d598af1-20261215` رفت که `e0c8936` (رفرر پرداخت) را هم دارد؛
    API قبلی روی `3bbf47f-20261214` بود. کاربر تستی و داده‌اش بعد از بررسی پاک شدند.
  - تأیید Playwright: لینک‌ها در `/profile` و `/profile/tickets`، کلیک هر دو به `/`،
    حالت روشن/تاریک، موبایل ۳۹۰px بدون overflow افقی (`scrollWidth=390`)؛ اسکرین‌شات‌ها
    بررسی شدند.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/3bbf47f-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۵ دسامبر ۲۰۲۶، ۰۱:۰۰ — هم‌ردیفی چیپ‌ها و حذف اسکرول اضافهٔ پوسته.**
  - پنل staging به `055c623-20261215` رفت (`1011c68` + `055c623`)؛ API دست‌نخورده روی
    `3bbf47f-20261214` است.
  - چیپ‌های پیوست در Composer بک‌آفیس به همان ردیف کادر پیام منتقل شدند (کنار دکمهٔ پیوست)؛
    خطای فایل زیر همان ردیف می‌آید. ارتفاع Composer با ۳ چیپ هم `129px` ماند و مرکز افقی
    attach/chips/textarea/send روی `536px` است.
  - `styles.scss` برای صفحه‌های دارای `app-main-layout` روی `html` و `body` در `@media screen`
    `overflow: hidden` و `height: 100%` گذاشت تا overlayهای PrimeNG که به `<body>` اضافه
    می‌شوند سند را بلندتر از پنجره و اسکرول‌بار سوم نسازند. تأیید Playwright: با یک المان
    آزمایشی `height: 400px` بیرون پوسته و چرخ ماوس، `window.scrollY` صفر ماند و فقط `main`
    اسکرول شد؛ منوی وضعیت هم داخل viewport باز شد.
  - تست موبایل ۳۷۵px بدون overflow افقی؛ تست‌های تیکت، lint، build و Storybook سبز.
  - کاربر/تیکت تستی بعد از تست حذف شد؛ فایل `/media` جدیدی ساخته نشد.
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/884f72d-20261215 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۵ دسامبر ۲۰۲۶، ۰۰:۴۰ — پیوست فایل در Composer بک‌آفیس.**
  - پنل staging به `884f72d-20261215` رفت؛ API بدون تغییر روی `3bbf47f-20261214` است چون
    endpoint پیوست و `messageId` از قبل برای مدیر هم کار می‌کرد.
  - Composer تیکت در بک‌آفیس دکمهٔ پیوست، چیپ نوع‌دار (پیش‌نمایش تصویر یا بج PDF/DOC)،
    پیش‌نمایش در تب جدید، حذف تک‌تک فایل‌ها و ردیف هم‌تراز دارد. پاسخ اول ثبت می‌شود و بعد
    هر فایل با `messageId` همان پیام آپلود می‌شود.
  - تأیید Playwright روی staging: مرکز عمودی attach/textarea/send یکی است (`536px` بدون چیپ
    و `596px` با سه چیپ)؛ افزودن ۳ فایل، باز شدن پیش‌نمایش، حذف یکی، ارسال پاسخ با ۲ پیوست
    و نمایش آن‌ها زیر حباب کارشناس؛ موبایل ۳۷۵px بدون overflow افقی.
  - کاربر/تیکت تستی، ردیف‌های دیتابیس و فایل‌های `/media` همان تیکت بعد از تست پاک شدند.
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/6f81d84-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۵ دسامبر ۲۰۲۶، ۰۰:۴۵ — اصلاح پیوست‌های تیکت و Composer.**
  - `TicketAttachments` ستون `MessageId` گرفت تا پیوست هر پاسخ زیر همان حباب بماند،
    نه پیام اول. مهاجرت `20261214202746_AddTicketAttachmentMessage` اضافه شد؛ روی staging
    ستون و ردیف `__EFMigrationsHistory` دستی ثبت شدند چون اولین استقرار با «pending
    migration» متوقف شده بود. برای production باید مهاجرت در جریان deploy اجرا شود.
  - Composer استورفرانت: چیپ‌های نوع‌دار (تصویر/PDF/Word)، حذف فایل، پیش‌نمایش با کلیک،
    و ردیف هم‌تراز برای پیام/پیوست/ارسال (`04eb5b2`، `0592888`، `3bbf47f`).
  - بک‌آفیس: پیوست‌ها با آیکون نوع فایل، نام و حجم نمایش داده می‌شوند و زیر همان پیام
    می‌مانند (`6f81d84`). برچسب سایدبار استورفرانت از «کیف پول» به «تراکنش‌ها» تغییر کرد.
  - تأیید Playwright: مرکز عمودی attach/textarea/send یکی است؛ افزودن ۳ فایل، حذف
    یکی، باز شدن پیش‌نمایش، و قرارگرفتن پیوست پاسخ زیر همان پیام (نه پیام اول).
  - rollback API: `ln -sfn /srv/digibit/staging/releases/657d84c-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/cab1473-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۲۲:۳۰ — تکمیل تیکت‌های استورفرانت و بک‌آفیس.**
  - مودال «تیکت جدید» حالا موضوع‌های آماده (پرداخت، ارسال، پیگیری سفارش، مرجوعی، بازگشت وجه،
    محصول و سایر) دارد؛ موضوع‌های مرتبط با سفارش، انتخاب سفارش مشتری را نشان می‌دهند. همهٔ
    selectها در استورفرانت با NiceSelect2 رندر می‌شوند و این قانون در
    `src/Digibit.Api/STOREFRONT-RULES.md` ثبت شد.
  - شماره تیکت جدید عددی است و در استورفرانت و پنل به شکل `#۱۲۳۴۵` نمایش داده می‌شود.
  - پیوست تصویر/PDF/Word تا ۵ مگابایت در ساخت تیکت و پاسخ مشتری پذیرفته می‌شود؛ API نوع فایل
    را بررسی می‌کند و بک‌آفیس پیوست‌ها را با نام، پیش‌نمایش تصویر یا آیکون سند نشان می‌دهد.
  - صفحهٔ جزئیات تیکت استورفرانت و بک‌آفیس با نوار اطلاعات تیکت، حباب‌های گفت‌وگو و Composer
    شبیه طراحی آرینو بازسازی شد (`1d8cff6`، `e2493aa`، `6c8f807`، `cab1473`).
  - تأیید Playwright: NiceSelect در مودال و صفحهٔ سفارشات؛ نمایش/مخفی‌شدن فیلد سفارش و
    موضوع دلخواه؛ ساخت تیکت با ۳ پیوست، پاسخ با پیوست، پیوست‌های قابل بازکردن در بک‌آفیس و
    نمایش شمارهٔ کوتاه. کاربر و داده‌های تستی بعد از بررسی حذف شدند.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/03d7a36-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/e2493aa-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۲۲:۳۰ — بازطراحی صفحهٔ تیکت‌های استورفرانت شبیه قالب آرینو.**
  - پوستهٔ پروفایل (`_ProfileLayout`) به داشبورد آرینو تغییر کرد: سایدبار راست با منوی
    پیشخوان/پروفایل/کیف پول/سفارشات/علاقه‌مندی‌ها/پشتیبانی، تاپ‌بار با جستجو، زنگ، چت،
    دارک‌مود و کاربر؛ هدر فروشگاه در صفحات پروفایل مخفی شد.
  - صفحهٔ تیکت‌ها: عنوان و دکمهٔ «تیکت جدید» (مودال)، تب‌های همه/باز/بسته شده، ردیف‌های
    تیکت با آیکون، دپارتمان، پیش‌نمایش آخرین پیام و تاریخ، بج وضعیت، «مشاهده مکالمه» و
    صفحه‌بندی. API تیکت‌ها حالا `lastMessage` و فیلتر چندوضعیتی (`status=a,b`) را
    برمی‌گرداند (`cb2cd3c`، `36d0987`).
  - تأیید Playwright با کاربر تستی: تب باز ۲، بسته ۱، همه ۳؛ ساخت تیکت از مودال؛
    صفحه‌های پروفایل ۲۰۰؛ موبایل و دراور منو. داده‌های تستی و کاربر موقت بعد از بررسی حذف شدند.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/4691012-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۴ دسامبر ۲۰۲۶، ۲۲:۰۰ — حذف لینک «فروش ویژه» از منوی هدر.**
  - لینک تبلیغاتی «فروش ویژه» از نوار منوی استورفرانت حذف شد و ستون لینک‌ها تمام‌عرض
    شد (`4691012`). بررسی HTML staging: صفر مورد «فروش ویژه»؛ پرش اسکرول هدر برنگشت.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/93e48c4-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۴ دسامبر ۲۰۲۶، ۲۱:۴۰ — هزینه ارسال در باکس خلاصهٔ پرداخت.**
  - باکس کنار انتخاب روش ارسال فقط قیمت کالا، تخفیف و مجموع را داشت ولی مجموع با JS
    هزینه ارسال را هم حساب می‌کرد؛ ردیف «هزینه ارسال» به همان باکس اضافه شد.
  - مجموع اولیه و شرط ارسال رایگان سمت سرور هم با مبلغ پس از تخفیف حساب می‌شود تا با
    API یکی باشد؛ JS هم همین شرط را برای همهٔ روش‌ها و هر دو نمایش هزینه اعمال می‌کند
    (`0300d58`).
  - تست با صفحهٔ ساختگی و `storefront.js` واقعی روی staging: تغییر روش ارسال، هزینه و
    مجموع را در باکس خلاصه و بخش «خلاصه ارسال» هم‌زمان به‌روز کرد؛ ارسال رایگان در
    آستانهٔ پس از تخفیف درست اعمال شد.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/16f942a-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۴ دسامبر ۲۰۲۶، ۲۱:۲۰ — رفع پرش هدر چسبان هنگام اسکرول.**
  - منوی دسته‌بندی داخل جریان هدر بود و با `margin-bottom: -5rem` پنهان می‌شد؛ در نتیجه
    ارتفاع هدر چسبان ۱۸۰→۱۰۰ تغییر می‌کرد و کل صفحه ۸۰ پیکسل بالا/پایین می‌پرید.
  - منو حالا `absolute` زیر ردیف بالا با ارتفاع ثابت `h-20` است و `#headerSpacer` در
    عرض‌های `>=80rem` همان ۵rem را رزرو می‌کند؛ حالت پنهان فقط fade/translate است و
    ارتفاع هدر ثابت می‌ماند (`16f942a`).
  - تأیید Playwright در عرض‌های ۱۲۸۰، ۱۳۶۶، ۱۴۴۰، 1920، ۱۱۵۲، ۹۶۰ و ۳۹۰ و
    `deviceScaleFactor` ۱٫۲۵ و ۱٫۵: ارتفاع هدر، `docHeight` و موقعیت سندِ `main` در
    اسکرول پایین/بالا ثابت؛ منوی مگا هنوز باز می‌شود؛ اسکرین‌شات‌ها بررسی شد.
  - ادامه در `93e48c4`: نوار منو داخل `.container` بود و در عرض‌های بزرگ‌تر از ۱۵۳۶px
    پس‌زمینهٔ صفحه از دو طرفش دیده می‌شد؛ منو حالا یک نوار تمام‌عرض با `.container`
    داخلی است. تست دوباره در ۱۹۲۰ و ۱۴۴۰: نوار تمام‌عرض، بدون پرش، منوی مگا سالم.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/0300d58-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۴ دسامبر ۲۰۲۶، ۲۱:۰۰ — تولتیپ کارت، دایره‌های رنگ و قلب علاقه‌مندی.**
  - تولتیپ قلب و چشم کارت محصول با `z-30` روی تصویر بزرگ‌شده و ستون آیکون‌ها با `z-20`
    قرار گرفت؛ قبلاً تصویر scale‌شده آن را می‌پوشاند.
  - دایره‌های رنگ کاروسل حالا فقط وقتی واریانت رنگ دارد نمایش داده می‌شوند و رنگ واقعی
    واریانت‌ها را نشان می‌دهند (حداکثر سه رنگ). `GET /api/v1/products` فیلد `colors` را
    از واریانت‌ها برمی‌گرداند (`de4dcb6`).
  - قلب علاقه‌مندی قبلاً مستقیم `/api/v1/wishlist/...` را صدا می‌زد و چون API کوکی
    استورفرانت را نمی‌شناسد ۴۰۱ می‌گرفت و وضعیت ذخیره نمی‌ماند. حالا دو handler صفحه
    (`WishlistIds` و `WishlistToggle`) با توکن `StorefrontApiClient` کار می‌کنند و قلب
    ذخیره‌شده روی همهٔ کارت‌های همان محصول قرمز می‌ماند.
  - تأیید Playwright روی staging: تولتیپ visible و topmost با `z-index: 30`؛ کارت محصول
    تستی دو دایره (سبز/قرمز) و کارت بدون رنگ صفر دایره؛ `WishlistIds` برای مهمان
    `signedIn:false`؛ توکن antiforgery در فرم کارت هست.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/294abf7-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.

- **۱۴ دسامبر ۲۰۲۶، ۲۰:۴۷ — حذف کامل Basic Auth از staging (استورفرانت و پنل).**
  - هر دو vhost استیجینگ (`staging.digibitshop.ir` و `admin-staging.digibitshop.ir`)
    از `auth_basic` و فایل `htpasswd` جدا شدند؛ `map` مربوط به Bearer در کانفیگ پنل هم
    حذف شد. کانفیگ‌ها در `DevOps/nginx/` به‌روز و
    `scripts/remove-staging-basic-auth.sh` اضافه شد.
  - `digibit-staging.htpasswd` و `/root/digibit-staging-basic.txt` پاک شدند و کلیدهای
    `STAGING_BASIC_USER` / `STAGING_BASIC_PASSWORD` از `access.env` حذف شد.
  - بکاپ کانفیگ‌های قبلی: `/root/nginx-backup-remove-basic-20261214204717/`.
  - تأیید بدون هیچ اعتبار Basic: `staging.digibitshop.ir` → ۲۰۰،
    `admin-staging.digibitshop.ir` → ۲۰۰، `/health/live` → ۲۰۰، ورود ادمین → ۲۰۰ و
    `/api/v1/admin/users` با Bearer → ۲۰۰؛ `auth_basic` در کانفیگ‌های فعال صفر.
  - rollback: کپی کانفیگ‌های بکاپ به `/etc/nginx/sites-available/`، ساخت دوبارهٔ
    `htpasswd` با یک رمز تازه، `nginx -t && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۱۷:۰۵ — خطای ساخت ادمین زیر همان فیلد نوشته می‌شود.**
  - ساخت ادمین پیام مبهم «ایمیل یا رمز نامعتبر است» برمی‌گرداند و فرم فقط همان را نشان
    می‌داد. API حالا نام، قالب ایمیل، ایمیل تکراری و هر قاعدهٔ رمز را جدا بررسی می‌کند و
    `fields` با پیام مشخص برمی‌گرداند (`294abf7`).
  - فرم پنل همان قواعد رمز (حداقل ۱۲ کاراکتر، حرف بزرگ/کوچک، رقم و علامت، غیرهمسان با
    ایمیل) را قبل از ارسال چک می‌کند و خطای `fields` سرور را زیر فیلد مربوطه نشان می‌دهد
    (`54ba971`). راهنمای زیر فیلد رمز هم از «حداقل ۸ کاراکتر» به قاعدهٔ واقعی اصلاح شد.
  - تأیید Playwright روی staging: نام خالی، ایمیل نامعتبر و رمز کوتاه زیر فیلد خودشان؛
    ایمیل تکراری و رمز رایج از پاسخ سرور زیر همان فیلد.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/348301f-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/13e115b-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۱۶:۳۰ — عکس واریانت در صفحه محصول و بج‌های زنده.**
  - endpoint عمومی محصول همهٔ تصاویر را در گالری برمی‌گرداند و `imageUrl` واریانت را
    نداشت؛ برای همین عکس واریانت نه در گالری درست بود نه با انتخاب واریانت عوض می‌شد.
    حالا تصویر واریانت با `VariantId` ذخیره می‌شود، از گالری بیرون می‌ماند و با انتخاب
    واریانت جای عکس اصلی را می‌گیرد (`25a3be0`، `e28ce9a`).
  - `/profile/tickets` هر ۵ ثانیه بج خوانده‌نشده را تازه می‌کند و لینک «تیکت پشتیبانی»
    از این نسخه برای همه (حتی بدون ورود) در هدر و منوی موبایل دیده می‌شود (`761a621`،
    `d241424`). یک poller مشترک در `_Layout` بج را در همهٔ صفحات استورفرانت می‌کشد.
  - پنل: بج «پیام‌های تماس» به سایدبار اضافه شد و هر دو بج (تیکت و تماس) هر ۱۰ ثانیه
    poll می‌شوند (`29b8884`).
  - تأیید Playwright: آپلود عکس واریانت در پنل و ذخیره؛ گالری فقط عکس اصلی را دارد و
    انتخاب واریانت عکس را عوض می‌کند. بج تماس با شمارندهٔ واقعی ۱ و بج تیکت با مقدار
    تستی ۳ رندر شد.
  - بررسی HTML عمومی staging: صفحه اصلی بدون ورود دو لینک `/profile/tickets` دارد و
    برچسب «تیکت پشتیبانی» دیده می‌شود؛ بج فقط برای کاربر واردشده رندر می‌شود.
  - بج پاسخ تیکت از روی نام/آواتار کاربر برداشته شد و روی آیکون زنگ کنار نام نشست
    (`7f50611`)؛ کلیک روی زنگ به `/profile/tickets` می‌رود و متن راهنما «تیکت‌های
    پشتیبانی؛ پاسخ تازه را بررسی کنید» دارد.
  - بج زنگ به کلاس‌های تولیدشدهٔ `size-5`/`text-xs` منتقل شد؛ کلاس‌های arbitrary مثل
    `text-[11px]` در CSS استورفرانت وجود نداشتند و بج را به بیضی بلند تبدیل می‌کردند
    (`348301f`).
  - پنل: با زیاد شدن شمارندهٔ تیکت یا پیام تماس، یک زنگ کوتاه دو نُتی با Web Audio
    (بدون فایل صوتی) پخش می‌شود. poll در تب مخفی هم ادامه دارد و صدا با اولین کلیک یا
    کلید در همان صفحه باز می‌شود (`13e115b`). تست واحد در `contact-unread.spec` و
    `ticket-unread.spec` سبز است.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/c47eb6b-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/fd82ec7-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۱۲:۴۰–۱۲:۴۴ — اصلاح ورودی قیمت پنل روی staging.**
  - PrimeNG InputNumber در این نسخه اولین «۱» را در فیلد خالی RTL می‌خورد (`123` → `۲۳`،
    `10` → `1`). فیلدهای قیمت پایه، قیمت واریانت و تخفیف به یک accessor کوچک
    `appPriceInput` منتقل شدند: رقم فارسی/عربی/لاتین پذیرفته می‌شود، مدل عدد می‌ماند و
    نمایش با جداکننده فقط روی blur انجام می‌شود. زیر هر فیلد هم مبلغ به تومان نوشته می‌شود.
  - استقرار: `46fbeac` و سپس `fd82ec7` (رفع صفر ابتدایی) روی پنل staging.
  - تأیید Playwright: تایپ `1` → `1`، `10` → `10`، `10000` → `10000` و بعد blur
    `۱۰٬۰۰۰` با hint «۱۰٬۰۰۰ تومان»؛ ورودی فارسی `۲۵۰۰۰۰۰` → `۲٬۵۰۰٬۰۰۰`؛
    قیمت واریانت `۱` با hint «۱ تومان».
  - docs در `495d5e8` (بدون بیلد مجدد).
  - rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/7c8467d-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۱۲:۲۷–۱۲:۳۰ — مدل قیمت واریانت روی staging.**
  - API `c47eb6b`: صفحهٔ محصول از **ارزان‌ترین واریانت موجود** شروع می‌کند، نه اولین
    واریانت آرایه. اگر قیمت واریانت‌ها یکسان نباشد، «از» کنار قیمت می‌آید و با انتخاب
    صریح واریانت، قیمت دقیق همان واریانت جای «از» را می‌گیرد.
  - پنل `7c8467d`: «قیمت اصلی» به **«قیمت پایه»** تغییر کرد با توضیح اینکه فقط seed
    واریانت جدید/محصول بدون واریانت است؛ قیمت فروش هر واریانت مستقل است.
  - تأیید Playwright روی `mhsvl-sfarshy-ba-yk-varyant`: ابتدا `۱۰٬۰۰۰` با «از»؛ انتخاب
    واریانت گران‌تر `۱۰۰٬۰۰۰` و «از» مخفی؛ JSON-LD شامل `lowPrice`؛ صفر خطای JS.
  - docs در `7dee277` (بیلد مجدد لازم نداشت).
  - rollback API: `ln -sfn /srv/digibit/staging/releases/f67a5d3-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
    rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/09814f6-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.

- **۱۴ دسامبر ۲۰۲۶، ۱۲:۱۹–۱۲:۲۱ — آپلود تصویر واریانت و قیمت گروه‌بندی‌شده روی پنل staging.**
  - `09814f6` روی پنل نشست: هر ردیف واریانت دکمهٔ «انتخاب فایل» دارد که از `/media` آپلود
    می‌کند و URL را در همان کنترل `imageUrl` می‌گذارد؛ قیمت اصلی و قیمت/تخفیف واریانت با
    `InputNumber` و `locale="fa-IR"` به‌صورت «۱۰۰٬۰۰۰» نمایش داده می‌شوند.
  - تست Playwright روی staging: قیمت اصلی `۱۰٬۰۰۰` و واریانت `۱۰۰٬۰۰۰` گروه‌بندی‌شده،
    آپلود PNG واقعی ← `/media/c5320998….webp` و پیش‌نمایش همان URL، صفر خطای JS.
  - rollback: `ln -sfn /srv/digibit/staging/www/backoffice/releases/545aebd-20261214 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - نسخهٔ پنل staging الان `09814f6-20261214` است؛ doc محصول در `647abc3` آپدیت شد (بدون بیلد مجدد).

- **۱۴ دسامبر ۲۰۲۶، ۱۴:۵۵–۱۴:۵۸ — اصلاح دیالوگ ارسال سفارش روی پنل staging.**
  در `223763d` فیلد «کد رهگیری پستی» در دیالوگ وضعیت دیده نمی‌شد. علت: `statusNeedsTracking`
  یک `computed` بود که مستقیم `FormControl.value` را می‌خواند؛ چون مقدار کنترل signal نیست،
  computed اولین مقدار (`null`) را برای همیشه کش می‌کرد و شرط نمایش هیچ‌وقت true نمی‌شد.
  - اصلاح: `545aebd` — آینه‌کردن `statusTarget` و `cancelReason` در signal با `toSignal` و
    تست رگرسیون برای گذار به «ارسال شده» و گزینهٔ «سایر».
  - استقرار: `deploy-admin-staging.sh 545aebd-20261214` ← ۲۰۰.
  - تأیید Playwright روی `admin-staging.digibitshop.ir`: سفارش Processing باز شد، دیالوگ
    «تغییر وضعیت» با گزینهٔ «ارسال شده» و فیلد `#order-tracking-code` **دیده می‌شود**؛
    خطای JS صفر.
  - rollback: `ln -sfn /srv/digibit/staging/www/backoffice/releases/ve3068b4-20261213 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
    `223763d` برای این مسیر rollback مناسبی نیست.

- **۱۴ دسامبر ۲۰۲۶، ۱۴:۵۰–۱۴:۵۳ — اصلاح JS فروشگاه روی staging.**
  استقرار `b34cd3c` یک بلوک `if` در `storefront.js` را بدون آکولاد بستن جا گذاشته بود؛ فایل با
  `node --check` خطای `Unexpected token ')'` می‌داد و مرورگر کل اسکریپت را اجرا نمی‌کرد.
  نتیجهٔ دیدنی: در صفحهٔ ورود staging، تک‌اینپوت OTP به ۶ خانه تبدیل نمی‌شد؛ تولید (نسخهٔ قدیمی‌تر
  بدون این بلوک) سالم بود. ریشه با مقایسهٔ هش JS استیجینگ/تولید و `node --check` تأیید شد.
  - اصلاح: `f67a5d3` (بستن بلوک) + استپ «Check storefront JS syntax» در `.github/workflows/deploy.yml`.
  - استقرار: `deploy-staging.sh f67a5d3-20261214` ← healthy. هش JS استیجینگ
    `4b59b5c4…` با خروجی publish یکسان است.
  - تأیید مرورگر واقعی (Playwright، staging با Basic Auth): صفحهٔ OTP شش خانه دارد
    (`[data-otp].is-split`)، اینپوت اصلی hidden است، بنر «کد تست» فقط در staging دیده می‌شود و
    خطای JS صفحه صفر است. علت تفاوت بنر، `Auth__ExposeOtp=true` در staging است، نه کد.
  - rollback: `ln -sfn /srv/digibit/staging/releases/4c63eae-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
    `b34cd3c` به‌عنوان rollback استفاده نشود.

- **۱۴ دسامبر ۲۰۲۶، ۱۴:۳۰–۱۴:۳۸ — استقرار تسک‌های باز UI فاز ۱ روی staging.**
  - کد: api `b34cd3c` (main) و پنل `223763d` (main). آرتیفکت api از `dotnet publish -c Release -r linux-x64` و
    آرتیفکت پنل از `dist/backoffice/browser` ساخته شد؛ همان بایت‌ها با `deploy-staging.sh` و
    `deploy-admin-staging.sh` روی staging نشستند.
  - **بدون مایگریشن و بدون تغییر schema**؛ بکاپ پیش از استقرار لازم نشد. آخرین بکاپ staging:
    `/srv/digibit/backups/db/staging-2026-12-14-post-hardening.sql.gz` (سالم).
  - نسخه قبلی برای rollback: api `4c63eae-20261214`، پنل `ve3068b4-20261213`؛ هر دو روی دیسک ماندند.
  - اسموک روی ۸۰۸۱: `live`/`ready` ۲۰۰؛ `/api/v1/products` ۲۰۰؛ `/search?...&sort=cheapest` ۲۰۰؛
    `/faq` ۲۰۰؛ `/profile/tickets` و `/profile/transactions` ۳۰۲ (ریدایرکت ورود، نه ۴۰۴)؛
    `/api/v1/system-health` بدون توکن ۴۰۱؛ JS فروشگاه شامل هندلر `data-wishlist-form` مستقر است.
    پنل staging: ریشه ۴۰۱ پشت Basic Auth (سالم)؛ `nginx -t` سالم.
  - rollback api: `ln -sfn /srv/digibit/staging/releases/4c63eae-20261214 /srv/digibit/staging/current && systemctl restart digibit-api-staging`.
    rollback پنل: `ln -sfn /srv/digibit/staging/www/backoffice/releases/ve3068b4-20261213 /srv/digibit/staging/www/backoffice/current && systemctl reload nginx`.
  - تولید دست‌نخورده ماند؛ هیچ دستوری روی `digibit`، `digibitshop.ir` یا `admin.digibitshop.ir` اجرا نشد.
  - CI بک‌اند پس از push روی main همین SHA را دوباره روی staging می‌نشاند؛ همان کد، تگ یکسان.

- **۱۴ دسامبر ۲۰۲۶، ۱۰:۵۰–۱۱:۰۰: ورود پنل staging در حلقهٔ Basic Auth گیر کرده بود.**
  پنل روی هر فراخوانی API هدر `Authorization: Bearer …` می‌گذارد و همان هدر جای هدر Basic
  مرورگر را می‌گیرد. nginx برای `location /api/` هم Basic اجباری داشت، پس هر درخواست
  Bearer را ۴۰۱ با `WWW-Authenticate: Basic` جواب می‌داد، مرورگر پنجرهٔ Basic را دوباره
  باز می‌کرد و بعد از ورود، `/auth/me` باز هم ۴۰۱ می‌گرفت: حلقهٔ بی‌پایان. لاگ:
  `POST /api/v1/auth/admin/login` ۲۰۰ و بلافاصله چند `GET /api/v1/auth/me` ۴۰۱.
  - اصلاح در `nginx/digibit-admin-staging.conf`: یک `map` روی `$http_authorization` که
    فقط برای درخواست‌های `Bearer` مقدار `off` می‌دهد و فقط در `location /api/` اعمال
    می‌شود. اعتبار توکن را خود API می‌سنجد. فایل‌های استاتیک پنل و `/media/` هنوز Basic
    می‌خواهند. رشتهٔ خالی کافی نیست چون nginx 1.24 فقط مقدار `off` را در زمان اجرا
    به‌عنوان خاموش می‌فهمد.
  - بکاپ: `/root/nginx-backup-digibit-admin-staging-20261214-105700.conf`؛ `nginx -t`
    سالم و `systemctl reload nginx`.
  - تأیید بیرونی: پنل بدون اعتبار ۴۰۱، پنل با Bearer تنها ۴۰۱، `/media/` بدون اعتبار
    ۴۰۱، ورود با Basic ۲۰۰، و `GET /api/v1/auth/me` فقط با توکن Bearer ۲۰۰.
  - rollback: کپی همان بکاپ روی فایل و `systemctl reload nginx`.
- **۱۴ دسامبر ۲۰۲۶، ۰۳:۴۵ — hardening فاز ۱ روی staging.**
  - کد `4c63eae` (main)؛ CI `dotnet test -c Release` با ۶۵۳ تست سبز و سپس deploy خودکار روی staging.
  - مهاجرت `20261213210020_Phase1Hardening` در استارتاپ اعمال شد (ستون‌ها، جدول‌های FAQ/Audit، sequenceها و ایندکس GIN).
  - `/health/ready` سبز؛ `GET /api/v1/locations/provinces` و `GET /api/v1/faq` پاسخ ۲۰۰ دادند؛ صفر خطای migration در ژورنال.
  - **بکاپ پیش از مهاجرت گرفته نشد** (نقص فرایند)؛ بکاپ پس از استقرار:
    `/srv/digibit/backups/db/staging-2026-12-14-post-hardening.sql.gz` (۳۹٬۰۵۷B، `gzip -t` سالم).
  - rollback: `deploy-staging.sh v6cfbfbf-20261213` (نسخه قبلی سالم)؛ مهاجرت‌ها افزودنی‌اند و با rollback کد می‌مانند.
- **۱۳ دسامبر ۲۰۲۶، ۲۲:۴۰–۲۲:۵۰ — انتشار U-11 روی staging و تولید: تصویر WebP، ابعاد و alt.**
  - کد `6cfbfbf` (api) و `e3068b4` (پنل)؛ آرتیفکت‌ها یک‌بار از `main` ساخته و همان بایت‌ها به هر دو محیط رفت
    (sha256 سرور `8a41b447…` و `50ff1e9a…`, برابر لوکال). بیلد دوباره نشد.
  - بکاپ staging: `/srv/digibit/backups/db/staging-2026-12-13-pre-u11.sql.gz` (۳۶٬۳۹۳B، `gzip -t` سالم).
    بکاپ تولید: `/srv/digibit/backups/db/2026-12-13-pre-u11.sql.gz` (۴۵٬۰۳۴B) و بازیابی واقعی در
    `digibit_restorecheck_u11`: ۴۳ جدول، ۶۷ محصول، ۴ کاربر، ۱ ثانیه، بعد `dropdb`.
  - staging: `deploy-staging.sh v6cfbfbf-20261213` ← healthy؛ `deploy-admin-staging.sh ve3068b4-20261213`.
    دود: آپلود تصویر ۱۶۰۰×۱۲۰۰ ← webp ۱۵٬۴۶۴B با `width/height/url800/url400`؛ `url800` ۶٬۹۰۰B و
    `url400` ۳٬۳۷۲B هر دو ۲۰۰؛ صفحه محصول قدیمی صفر `srcset`؛ لوگو ۱۸٬۰۵۲B و ۱۵٬۸۹۴B.
  - تولید: `deploy-api.sh v6cfbfbf-20261213` ← اسلات **green** (۸۰۸۲)؛ دو مهاجرت در ۲۲:۲۸:۵۰ اعمال شد؛
    `/health/ready` سبز و ترافیک سوییچ شد؛ worker همان تگ. `deploy-admin.sh ve3068b4-20261213`.
  - دود روی دامنه: live/ready و `/`، محصول، `/category/storage`، `/blog`، `sitemap.xml` (۸۵ URL/۸۵ lastmod)،
    `robots.txt`، `admin` و `admin/login` همه ۲۰۰؛ عکس قدیمی صفر ارجاع `-800/-400`؛ ستون‌های
    `HasResponsiveCopies`، `ImageAlt`، `CoverImageAlt` و `Width/Height` دیده شد؛ صفر ERR/FTL و صفر 5xx.
  - rollback api: `switch-api.sh blue` ← `v274db77-20261213` (ready ۲۰۰). rollback پنل: سیملینک به
    `ve5546a8-20261213` + reload. مهاجرت‌ها افزودنی‌اند و با rollback کد می‌مانند.
  - **تصحیح وضعیت قبلی:** پنل تولید از ۲۰:۳۴ روی `ve5546a8-20261213` بود، نه `v5f1e6b7`؛ جدول نسخه‌ها
    زودتر از آن تاریخ به‌روز نشده بود.
  - درس: اسکریپت بکاپ برگه با `pg_dump -U postgres` روی staging به `Peer authentication failed` خورد و
    فایل ۲۰ بایتی ساخت؛ الگوی درست خود پروژه `runuser -u postgres -- pg_dump` است. بررسی حجم و `gzip -t`
    بعد از هر دامپ اجباری است.

- **۱۳ دسامبر ۲۰۲۶، ۲۰:۳۴–۲۰:۳۵ — انتشار پنل `ve5546a8-20261213`: سقف نمودار و اسکرول‌بار تم‌دار.**
  نمودار «آمار فروش» ارتفاعش را از ردیف grid می‌گرفت و فهرست ۱۰ ردیفی کم‌موجودی آن را به ~۷۶۰px
  می‌رساند. فهرست در `xl` سقف ۲۴rem و اسکرول داخلی گرفت؛ نمودار ~۳۴۰px شد و هر دو کارت هم‌قد ماندند.
  اسکرول‌بار سراسری در `tailwind.css` تم‌دار شد (light `#94a3b8`، dark `#475569`، هر دو مسیر استاندارد
  و WebKit).
  - بیلد از `main` کامیت `e5546a8`؛ آرتیفکت `ve5546a8-20261213` (۱٬۴۴۵٬۹۰۰ بایت) یک‌بار ساخته و
    هم به staging و هم تولید رفت. تست پنل ۱۶۵۷/۱۶۵۷ سبز، `npm run build` سبز (هشدار بودجهٔ باندل
    از قبل بود: ۹۰۹.۴۰kB در برابر سقف ۹۰۰kB)، `build-storybook` سبز.
  - staging: `deploy-admin-staging.sh` ← ۲۰۰؛ `styles-LX4DDYUB.css` شامل قاعده‌های اسکرول و
    `.xl\:max-h-96` داخل `@media(width>=80rem)`.
  - تولید با تأیید مالک: `deploy-admin.sh`؛ همان CSS، پنل ۲۰۰، فونت ۲۰۰ `font/woff2`،
    تصویر `/media` ۲۰۰ `image/webp`، `/api/v1/products` ۲۰۰.
  - rollback: `ln -sfn /srv/digibit/www/backoffice/releases/v5f1e6b7-20261213 .../current`
    و `systemctl reload nginx` (release قبلی روی دیسک مانده).

- **۱۳ دسامبر ۲۰۲۶، ۱۷:۵۲ / ۲۰:۰۵ — مسیر `/media/` روی هاست پنل به API پروکسی شد (staging و تولید).**
  عکس آپلودی در پنل پیش‌نمایش نمی‌داد و همهٔ لوگوی برندها شکسته بودند. علت:
  `admin.digibitshop.ir/media/...` در `location /` می‌افتاد و `index.html` پنل را با
  ۲۰۰ `text/html` برمی‌گرداند؛ `<img>` فایل تصویر نمی‌گرفت. `/media/` در هر دو کانفیگ ادمین
  (تولید و staging) مثل `/api/` به API پروکسی شد.
  - staging: بکاپ `/root/nginx-backup-digibit-admin-staging-.conf`، `nginx -t` سالم، `systemctl reload nginx`.
  - تأیید: `/media/d91ed4ea….webp` ← ۲۰۰ `image/webp`، ۴۷٬۰۱۴ بایت (هم‌اندازهٔ فروشگاه)؛
    مسیر ناموجود ۴۰۴ از API (نه `index.html`).
  - rollback: کپی همان بکاپ روی `/etc/nginx/sites-available/digibit-admin-staging.conf` و `systemctl reload nginx` (زیر ۵ ثانیه).
  - تولید با تأیید مالک در ۲۰:۰۵ اعمال شد: بکاپ `/root/nginx-backup-digibit-admin-20261213200551.conf`،
    `nginx -t` سالم، reload. تأیید: `admin.digibitshop.ir/media/d91ed4ea….webp` ← ۲۰۰ `image/webp`
    ۴۷٬۰۱۴ بایت، مسیر ناموجود ۴۰۴، پنل و `/api/v1/products` همچنان ۲۰۰.
  - ۲۰:۱۰ — برگشت جزئی: همان پروکسی فونت PrimeIcons خود پنل (`/media/primeicons-*.woff2` در dist)
    را هم به API می‌فرستاد و ۴۰۴ می‌شد؛ آیکون‌های منو مربع خالی شدند. بلوک به
    `try_files $uri @media_api` تغییر کرد: اول فایل استاتیک پنل، بعد API. بکاپ‌ها:
    `/root/nginx-backup-digibit-admin-20261213201044.conf` و `…-staging-20261213201008.conf`.
    تأیید staging و تولید: فونت ۲۰۰ `font/woff2` ۳۵٬۱۴۸ بایت، تصویر ۲۰۰ `image/webp` ۴۷٬۰۱۴ بایت،
    مسیر ناموجود ۴۰۴ از API، پنل و `/api/v1/products` ۲۰۰.
  - درس: روی هاست ادمین `/media/` دو مصرف‌کننده دارد (دست‌سازهای بیلد پنل و تصاویر API)؛
    بلوک باید `try_files` داشته باشد، پروکسی خالی کافی نیست.

- **۱۳ دسامبر ۲۰۲۶، ۱۷:۴۶–۱۷:۴۸ — فاز ۱ سئو روی تولید: API `v274db77-20261213`، پنل `v5f1e6b7-20261213`.**
  همان آرتیفکتی که روی staging سبز شده بود promote شد و دوباره ساخته نشد:
  api sha256 `3d39b824…` ۳۳٬۸۶۳٬۰۲۸ بایت، پنل sha256 `fc96a17b…` ۱٬۴۴۵٬۵۲۵ بایت.
  - بکاپ قبل از مایگریشن: `/srv/digibit/backups/db/2026-12-13-pre-seo-phase1.sql.gz`
    (۴۳٬۷۲۸ بایت، ۱۷:۴۶:۴۴، `gzip -t` سالم)؛ تست بازیابی واقعی در
    `digibit_restorecheck`: ۴۳ جدول، ۴ کاربر، ۶۷ محصول، ۲ ثانیه؛ کپی ماشین جدا:
    `DevOps/backups/db/2026-12-13-pre-seo-phase1.sql.gz` (۴۳٬۷۲۸ بایت).
  - نقطهٔ شروع تأیید شد: فعال green/۸۰۸۲ روی `v7f25b9f-20261213`، اسلات بیکار blue
    روی `v9f220b2-20261212`، worker روی `v7f25b9f-20261213`.
  - `deploy-api.sh` آرتیفکت را در اسلات بیکار **blue** باز کرد؛ مایگریشن
    `20261213093909_AddProductCategorySeoFields` در ۱۷:۴۷:۲۰ اعمال شد، `/health/ready`
    روی ۸۰۸۰ در ۱۷:۴۷:۲۴ سبز شد و upstream تازه بعد از آن به ۸۰۸۰ رفت (بدون downtime؛
    green تا آن لحظه ترافیک را می‌گرفت). worker هم در همان نسخه بالا آمد.
    `last-known-good` = `v274db77-20261213`.
  - پنل با `deploy-admin.sh` در ۱۷:۴۷:۴۵ روی `current` نشست و nginx reload شد.
  - اسموک روی دامنهٔ واقعی (`smoke-seo-phase1.sh https://digibitshop.ir`، ۴۱/۴۱ سبز):
    ۵ صفحه ۲۰۰ با `lang="fa-IR"`، `og:locale=fa_IR`، `og:image` مطلق، ۵ عنوان و
    ۵ توضیح یکتا؛ sitemap ۸۵ URL با ۸۵ `lastmod`؛ robots فقط `Disallow: /cart`؛
    `/health/ready` و `/health/live` و `admin` و `admin/login` همه ۲۰۰؛ `www` = ۳۰۱.
  - ده دقیقهٔ اول: هیچ ERR/FTL در `digibit-web@blue` و `digibit-worker` و هیچ 5xx در
    لاگ nginx.
  - rollback API: `digibit-switch-api.sh green` → `v7f25b9f-20261213` (روی دیسک مانده).
    rollback پنل: `ln -sfn .../backoffice/releases/v889e1b0-20261212 .../current && reload`.
    rollback فقط کد است؛ مایگریشن افزودنی (ستون‌های nullable) می‌ماند و نسخهٔ قبلی
    نادیده‌اش می‌گیرد. worker با rollback API برنمی‌گردد (اسکریپت جدا ندارد) ولی
    سازگار است چون schema فقط افزودنی بود.

- **۱۳ دسامبر ۲۰۲۶، ۱۷:۳۳–۱۷:۴۱ — فاز ۱ سئو روی staging: API `274db77`، پنل `v5f1e6b7`.**
  بیلد هر دو آرتیفکت در لوکال از `main` (api sha256 `3d39b824…` ۳۳٬۸۶۳٬۰۲۸ بایت؛ پنل
  sha256 `fc96a17b…` ۱٬۴۴۵٬۵۲۵ بایت) و آپلود به `/tmp`؛ `deploy-staging.sh` ری‌استارت
  ۱۷:۳۴:۳۴ و `deploy-admin-staging.sh` ۱۷:۳۵. `jwt-keys.json` در آرتیفکت نیست.
  - بکاپ قبل از مایگریشن: `/srv/digibit/backups/db/staging-2026-12-13-pre-seo-phase1.sql.gz`
    (۳۶٬۱۱۲ بایت، `gzip -t` سالم) و تست بازیابی واقعی در دیتابیس موقت: ۴۳ جدول،
    ۲ کاربر، ۳ ثانیه. کپی محلی گرفته نشد (دامپ استیجینگ، نه تولید).
  - مایگریشن `20261213093909_AddProductCategorySeoFields` **قبلاً** با استقرار CI کامیت
    `5bee352` روی `digibit_staging` اعمال شده بود؛ لاگ استارتاپ این انتشار:
    «No migrations were applied. The database is already up to date.» ستون‌های
    `SeoTitle`/`SeoDescription` در `Products` و `Categories` تأیید شدند.
    روی `digibit` تولید این مایگریشن نیست (آخرین مورد `RemoveDuplicateSeoPages`).
  - اسموک (`scripts/smoke-seo-phase1.sh`، ۴۱ بررسی، همه سبز): `/`، یک محصول،
    `/category/storage`، `/blog`، `/page/about` همه ۲۰۰ با `lang="fa-IR"`،
    `og:locale=fa_IR`، `og:image` مطلق (به `og-default.png` برمی‌گردد چون تنظیمات
    `SeoOgImage` خالی است) و ۵ عنوان و ۵ توضیح یکتا؛ sitemap ۸۳ URL با ۸۳ `lastmod`؛
    robots `Disallow: /`؛ پنل: کنترل آپلود OG (`onOgImageSelected`، `removeOgImage`،
    `seo-og-hint`) در چانک تنظیمات مستقر هست و `GET /settings` فیلد `seo.ogImage` دارد.
  - گارد انتشار با توکن واقعی ادمین staging (`POST /auth/admin/login`): ساخت محصول
    با `status=published` بدون برند و توضیح کوتاه ← ۴۲۲ با هر دو کلید `brandId` و
    `description`. تعداد محصولات قبل و بعد ۶۷؛ رکوردی ساخته نشد.
  - rollback API: `ln -sfn /srv/digibit/staging/releases/5bee352-20261213
    /srv/digibit/staging/current && systemctl restart digibit-api-staging` (release قبلی
    روی دیسک مانده؛ اسکریپت هرس در این انتشار چیزی را حذف نکرد). rollback پنل:
    `ln -sfn .../backoffice/releases/v889e1b0-20261212 .../backoffice/current && systemctl
    reload nginx` — آن release هم سر جایش است. rollback فقط کد است؛ مایگریشن افزودنی
    (ستون‌های nullable) می‌ماند و نسخهٔ قبلی نادیده‌اش می‌گیرد.
  - تولید دست‌نخورده: هیچ دستوری روی `digibit`، `digibitshop.ir` یا `admin.digibitshop.ir`
    اجرا نشد.

- **۱۳ دسامبر ۲۰۲۶، ۱۲:۱۲–۱۲:۲۲ — فوتر: حذف نشان اتحادیه، کوچک‌شدن مهر اینماد.**
  کامیت `7f25b9f` (شامل `0f57b14`): `<li>` نشان `namad-01.png` از
  `_FooterArino.cshtml` حذف شد، مهر اینماد از `h-25` (۱۰۰px) به `h-16` (۶۴px) رفت و
  قاعدهٔ `.enamad-seal img { height: 4rem; max-height: 4rem; width: auto }` به
  `wwwroot/css/storefront-utilities.css` اضافه شد تا snippet خام اینماد هم ۶۴px
  بماند. بدون مایگریشن، بدون تغییر تنظیمات و بدون تغییر پنل.
  - بیلد یک‌بار در لوکال (`dotnet publish -r linux-x64 --self-contained false`)؛
    آرتیفکت sha256 `71a3d4e8…` و ۳۳٬۷۴۰٬۳۷۳ بایت. همان tarball به هر دو محیط رفت و
    CSS در staging و production هش یکسان `b6277ab1…` دارد. `jwt-keys.json` در
    آرتیفکت نیست.
  - تست: دو تست `EnamadTests` سبز (۲۰s)، شامل assert تازهٔ نبودِ `namad-01.png`.
  - staging با `deploy-staging.sh 7f25b9f-20261213` (restart ۱۲:۱۶:۴۸):
    `/`، `live`، `ready` ۲۰۰؛ `namad-01.png` صفر بار، `enamad-seal` یک بار،
    CSS با `?v=tid6sbF0…` و قاعدهٔ `max-height` هم در بدنهٔ identity و هم compressed.
  - بکاپ قبل از تولید: `/srv/digibit/backups/db/2026-12-13.sql.gz` — ۴۳٬۵۷۰ بایت،
    ۱۲:۱۷، `gzip -t` سالم، ۴۳ `CREATE TABLE`؛ تست بازیابی ۳ ثانیه، ۴۳ جدول،
    ۴ کاربر. کپی محلی `DevOps/backups/db/2026-12-13-pre-footer-deploy.sql.gz`.
  - تولید با `deploy-api.sh v7f25b9f-20261213` روی اسلات بیکار green (۸۰۸۲)؛
    `/health/ready` سبز شد و upstream در ۱۲:۱۸:۲۳ از ۸۰۸۰ به ۸۰۸۲ رفت. worker هم
    همان نسخه شد (۱۲:۱۸:۳۴). `last-known-good` = `v7f25b9f-20261213`.
  - اسموک روی دامنهٔ واقعی: `/`، `live`، `ready` و `admin` همه ۲۰۰؛ `namad-01.png`
    صفر، `enamad-seal` یک، snippet واقعی `trustseal.enamad.ir` یک بار، متای
    `enamad=11918102`. نسخهٔ CSS در HTML از `?v=G7zLZk…` به `?v=tid6sbF0…` عوض شد
    و قاعدهٔ `.enamad-seal` در آن هست.
  - لاگ اولین دقایق: `digibit-web@green` و `digibit-worker` بعد از ری‌استارت هیچ
    warning/error ندارند؛ آخرین خط لاگ خطای nginx مربوط به ۱۲ دسامبر است.
  - rollback API: `digibit-switch-api.sh blue` → `v9f220b2-20261212` که بالا و سالم
    روی ۸۰۸۰ است. نسخهٔ قبلی green (`v29f5be5-20261212`) در هرس همین انتشار حذف شد.
    worker با این rollback برنمی‌گردد؛ بدون تغییر schema سازگار است.
  - پنل بدون تغییر: `v889e1b0-20261212`.

- **۱۲ دسامبر ۲۰۲۶، ۲۲:۲۳–۲۳:۲۵ — فاز ۰ سئو: انتشار API و پنل.**
  بکاپ تازه `2026-12-12.sql.gz` (۴۲٬۹۲۰ بایت) گرفته و با gzip تأیید شد؛ کپی
  محلی `DevOps/backups/db/2026-12-12-pre-seo-deploy.sql.gz`.
  `Site__Url` به `.env` تولید و `Site__Url` + `Seo__AllowIndexing=false` به
  `staging/api.env` اضافه شد؛ staging ری‌استارت و `robots.txt` آن `Disallow: /`
  شد. هدر `X-Robots-Tag` در `digibit-admin.conf` و `digibit-admin-staging.conf`
  با `nginx -t` و reload اعمال شد و فایل staging با TLS واقعی سرور همگام شد.
  پنل `v889e1b0-20261212` منتشر شد؛ `noindex` و `lang="fa-IR"` در HTML و
  `link-targets` در باندل زنده دیده شد. API با تگ `v9f220b2-20261212` روی اسلات
  blue (8080) بالا آمد، مایگریشن `20261212175218_RemoveDuplicateSeoPages` اعمال
  شد و upstream از 8082 به 8080 رفت؛ worker هم همان نسخه است.
  - rollback API: `digibit-switch-api.sh green` → `v29f5be5-20261212`.
  - rollback پنل: `v3a191f8-20261212`.
  - اسموک: `live`/`ready` ۲۰۰؛ sitemap ۸۵ URL با `lastmod` و `/`،
    `/sitemap-1.xml` ۲۰۰، ETag و ۳۰۴؛ `/page/faq` ۳۰۱؛ `/api/v1/pages/faq` ۴۰۴
    (حذف رکورد seed)؛ لینک `/category/laptop` از خانه حذف شد؛ `X-Robots-Tag`
    روی API و admin.
  - تست‌ها: job تست بک‌اند در CI کامل سبز شد (ران محلی به‌خاطر اجرای موازی
    نیمه‌کاره ماند)؛ CI پنل بعد از اصلاح ترتیب import در `9800a17` سبز شد.
  - در آن لحظه staging API و پنل staging در صف CI عقب بودند.
  - **۱۳ دسامبر، ۰۹:۳۴–۰۹:۴۰:** staging از صف CI به `9f220b2-20261212` رسید
    و پنل staging با همان آرتیفکت production به `v889e1b0-20261212` ارتقا یافت.
    sitemap staging ۸۳ `lastmod` دارد و `/api/v1/pages/faq` ۴۰۴ است.

- **۱۲ دسامبر ۲۰۲۶، ۲۱:۵۰–۲۱:۵۷ — اینماد: ذخیره و رندر عین snippet.**
  فیلد «کد اینماد» حالا هر رشته‌ای را **بدون تغییر** می‌گیرد: نه trim، نه
  اعتبارسنجی، نه مشتق‌گیری. همان رشته در ستون `EnamadLogoUrl` ذخیره می‌شود و
  فوتر با `Html.Raw` عیناً چاپش می‌کند. هیچ مایگریشنی نیست.
  - staging با `29f5be5-20261212` و پنل `3a191f8-20261212` رفت؛ اسموک exact
    snippet را ذخیره کرد، همان رشته را در فوتر دید و تنظیمات را برگرداند.
  - production API روی اسلات green (`v29f5be5-20261212`) و پنل
    `v3a191f8-20261212`؛ snippet واقعی کاربر با `--keep` ذخیره شد و در HTML
    عمومی دقیقاً یک بار دیده می‌شود. `live`, `ready`, `/`, محصولات و پنل ۲۰۰.
  - rollback API: `digibit-switch-api.sh blue` → `vdd31b12-20261212`؛ آن نسخه
    فیلد را لینک می‌فهمد، پس قبل از rollback مقدار را خالی کن.
  - rollback پنل: `ve504e93-20261212` (همان هشدار).
  - تست‌ها: تست‌های اینماد ۲ سبز و build بک‌اند سبز؛ پنل ۳۰ تست تنظیمات و
    build سبز. فول‌سوییت ۵۸۳تایی روی نسخهٔ قبل از این تغییر سبز بود.
  - **ریسک:** HTML خام فقط با مجوز `settings.write` نوشته می‌شود و همان‌طور
    رندر می‌شود؛ اگر روزی این مجوز به نقش گسترده‌تری داده شود، باید sanitize شود.

- **۱۲ دسامبر ۲۰۲۶، ۲۱:۲۴–۲۱:۲۷ — اصلاح اینماد: لینک به‌جای آپلود لوگو.**
  ستون دیتابیس عمداً تغییر نام نداد (`EnamadUrl` به `EnamadLogoUrl` map شد) تا
  اسلات قدیمی در حین سوییچ نشکند؛ پس این انتشار **مایگریشن ندارد**. staging با
  `dd31b12-20261212` و پنل `e504e93-20261212` رفت و اسموک کامل (ذخیره لینک،
  دیدن `href` و `logo.aspx` در فوتر، بازگردانی) سبز بود. production API به
  اسلات blue (`vdd31b12-20261212`) و پنل `ve504e93-20261212` رفت؛ `live`,
  `ready`, `/`, محصولات و پنل همه ۲۰۰ و هیچ warning تازه‌ای نبود.
  - لینک نمونهٔ کاربر (`id=9234670`) روی خود eNamad خطا داد: صفحهٔ لینک ۵۰۰ و
    `logo.aspx` ۴۰۳ (هم از سرور ایران و هم با Referer). بنابراین تنظیمات
    production به خالی برگشت و تصویر پیش‌فرض فوتر حفظ شد تا نشان شکسته نیاید.
    لینک معتبر باید از پنل اینماد دوباره کپی شود؛ فیلد و پیش‌نمایش آن آماده است.
  - rollback API: `digibit-switch-api.sh green` → `va153292-20261212`.
  - rollback پنل: `vc9ebe7d-20261212`.
  - بکاپ ۲۰:۵۴ (۴۱٬۶۸۰ بایت) و تست بازیابی ۴۳ جدول / ۴ کاربر / ۲ ثانیه؛ کپی
    محلی `DevOps/backups/db/2026-12-12-pre-enamad-link.sql.gz`.
  - تست‌ها: بک‌اند ۵۸۳ سبز (۱۸m19s)، پنل ۱۵۹۷ سبز، و تست‌های اینماد بعد از
    rebase روی دو کامیت SEO دوباره سبز (۱۳).
  - **تداخل تست:** ران موازی SEO همان `digibit_test_template` را پاک می‌کرد؛
    `DIGIBIT_TEST_TEMPLATE` اضافه شد تا هر ران template خودش را داشته باشد.

- **۱۲ دسامبر ۲۰۲۶، ۲۰:۰۴–۲۰:۱۷ — انتشار لوگوی اینماد (API + پنل).**
  بکاپ تازه `2026-12-12.sql.gz` (۴۱٬۱۵۵ بایت) گرفته و تست بازیابی شد (۴۳ جدول،
  ۴ کاربر، ۱ ثانیه). نسخهٔ `a153292` (شامل `a106621` و سخت‌سازی build) اول روی
  staging (`a153292-20261212`) رفت؛ مایگریشن `20261212160310_AddEnamadLogo`
  آنجا اعمال شد و اسموک کامل سبز بود: آپلود PNG، `PUT /settings`، دیدن همان URL
  در فوتر، بازگرداندن تنظیمات و حذف فایل تست (۲۰۴). سپس همان آرتیفکت
  (sha256 `55f0c8f6…`) روی production اسلات green (`va153292-20261212`) بالا
  آمد، `/health/ready` سبز شد و upstream از 8080 به 8082 رفت؛ worker هم به همان
  نسخه رفت. مایگریشن روی `digibit` اعمال شد. پنل `vc9ebe7d-20261212` منتشر شد.
  اسموک عمومی: `live`, `ready`, `/`, `/api/v1/products`, `/api/v1/home`,
  `admin` و تصویر اینماد همه ۲۰۰؛ خواندن تنظیمات production فیلد
  `enamadLogoUrl` را دارد و فوتر مارک‌آپ اینماد را رندر می‌کند.
  - rollback API: `digibit-switch-api.sh blue` → `v551b751-20261212`.
  - rollback پنل: `v71f95ac-20261212`.
  - تست‌ها: بک‌اند ۵۷۳ سبز (۱۷m51s)، پنل ۱۵۹۵ سبز.
  - **یافتهٔ امنیتی:** هر publish فایل `jwt-keys.json` توسعه را همراه می‌برد؛
    از ریلیزهای قدیمی `v551b751` و `v8065b36` حذف شد و در `a153292` با
    `Content Remove` از آرتیفکت بیرون رفت. کلید واقعی فقط در
    `/srv/digibit/secrets/jwt-keys.json` می‌ماند.
  - اسکریپت `deploy-admin-staging.sh` برای پنل استیجینگ ۳۰۱ را شکست می‌خواند؛
    حالا با HTTPS و `--resolve` چک می‌کند و ۲۰۰/۴۰۱ را می‌پذیرد.

- **۱۲ دسامبر ۲۰۲۶ — تایید مالکیت اینماد.** نسخه `v8065b36` فایل خالی
  `/27636536.txt` و `<meta name="enamad" content="27636536">` را منتشر کرد؛ بعد از
  تایید، ریورس در `v551b751` رفت (فایل ۴۰۴، متا به `11918102` برگشت). از انتشار
  `va153292`، rollback فعال به اسلات blue و `v551b751-20261212` است.

- **۱۲ دسامبر ۲۰۲۶، ۱۱:۳۷–۱۱:۳۹ — قطعی کامل (S1) در حین اولین دیپلوی.**
  اجرای دوباره `provision-app.sh` مجوز `/srv/digibit/api` را به `0700` برگرداند و
  systemd نتوانست وارد working directory شود (`status=200/CHDIR`). اصلاح: مجوز در
  اسکریپت به `0755` تغییر کرد و مالکیت `/srv/digibit/data` به کاربر سرویس داده شد.
  درس: هر اسکریپت idempotent باید همان مجوزی را بدهد که نصب اولیه می‌دهد.

## کارهای باقی‌مانده

- SMS.ir و تنظیمات فروشگاه (درگاه پرداخت زرین‌پال در ۱۵ دسامبر وصل شد؛ تنظیمات پروداکشن
  عمداً از لوکال منتقل نشد چون `SmsApiKey` لوکال با `Secrets__Key` لوکال رمز شده و روی
  پروداکشن قابل رمزگشایی نیست)
- کپی ناشناس production به staging (محتوا در ۱۲ دسامبر منتقل شد؛ داده واقعی کاربران هنوز نیست)
- پاسخ HEAD روی `/health/live` — این انتشار هم آن را نداشت و همچنان با GET جبران می‌شود
- ران‌های CI staging برای سه push آخر (`551b751`, `a106621`, `a153292`) به‌خاطر
  rsync کند در صف ماندند و نتیجه‌شان مشاهده نشد؛ استیجینگ دستی با `a153292`
  تست شد و ران آخر CI همان کد را می‌نشاند.
- CI staging روی هر push یک ران کامل می‌سازد و با rsync کند صف می‌شود؛ ران‌های
  قدیمی می‌توانند استیجینگ را موقتاً به عقب برگردانند. `cancel-in-progress` یا
  شرط «فقط آخرین SHA» لازم است. انتشار فاز ۱ سئو (۱۳ دسامبر) دستی رفت؛ اگر ران CI
  همان `274db77` بعداً بنشیند، همان SHA را با بیلد CI جایگزین می‌کند (همان کد، تگ یکسان).
- ورود OTP روی staging با حساب ادمین کار نمی‌کند: `Phone` آن `+98912893141885` است
  (۱۵ رقم) و `otp/send` می‌گوید «شماره موبایل معتبر نیست». ورود پنل با ایمیل سالم است؛
  اصلاح شماره در برد بدهی فنی است.
- پنل staging روی `fd82ec7-20261214` است (UI فاز ۱ + ورودی قیمت اصلاح‌شده)؛
  API staging روی `c47eb6b-20261214` (شروع از ارزان‌ترین واریانت). هر دو از `main` و
  بدون مایگریشن. `b34cd3c` (باگ JS) و `223763d` (فیلد رهگیری مخفی) نقاط rollback نیستند.
- بخش `## Current gaps` در `DevOps/AGENTS.md` کهنه است: «No staging server» و
  «Backups are not automated» دیگر درست نیست (staging زنده با `digibit-api-staging`
  و `staging.digibitshop.ir`؛ بکاپ روزانهٔ ۰۳:۳۰ با تست بازیابی ماهانه). `AGENTS.md`
  عمداً دست‌نخورده ماند؛ اصلاحش یک تغییر جدا می‌خواهد.
- پارشال‌های قدیمی فوتر در بک‌اند: `_Footer.cshtml` هنوز `namad-01.png` را رندر
  می‌کند و هیچ ارجاعی به آن نیست (خانه از `_FooterArino` می‌آید). اگر روزی دوباره
  وصل شود نشان حذف‌شده برمی‌گردد؛ پاک‌سازی‌اش کار بک‌اند است.
- rollback worker اسکریپت جدا ندارد: `switch-api.sh` فقط ترافیک را برمی‌گرداند و
  worker روی نسخهٔ تازه می‌ماند. برای این انتشار بی‌خطر است چون مایگریشن نداشت، ولی
  یک اسکریپت `rollback-worker` (سیملینک + restart) لازم است.
- آرتیفکت قدیمی `/tmp/digibit-api-v6d91803-20261212.tar.gz` از انتشار ۱۲ دسامبر روی
  سرور مانده (اسکریپت فقط آرشیو خودش را پاک می‌کند). بی‌خطر است و با پاک‌سازی `/tmp`
  یا اجرای بعدی پاک می‌شود؛ ارزش کدنویسی ندارد.

## ابزارها

| فایل | کار |
|---|---|
| `scripts/remote.py` | اجرای دستور روی سرور: `python DevOps\scripts\remote.py "uname -a"` |
| `scripts/remote.py @file.sh` | اجرای اسکریپت محلی روی سرور؛ آرگومان‌ها بعد از مسیر می‌آیند |
| `scripts/upload.py` | انتقال فایل با SFTP: `python upload.py <local> <remote>` |
| `scripts/install-base.sh` | نصب پایه: swap، nginx، certbot، .NET 10، PostgreSQL 18، کاربر و دایرکتوری |
| `scripts/provision-app.sh` | `.env`، نقش/دیتابیس، unit systemd (idempotent) |
| `scripts/deploy-api.sh` | انتشار api: اسلات بیکار + health + سوییچ + هرس |
| `scripts/deploy-admin.sh` | انتشار پنل + reload nginx |
| `scripts/deploy-staging.sh` | انتشار روی staging |
| `scripts/deploy-admin-staging.sh` | انتشار پنل استیجینگ |
| `scripts/smoke-enamad.py` | اسموک end-to-end کد اینماد: خواندن تنظیمات و فوتر، و با `--apply` ذخیرهٔ عین snippet، بررسی همان رشته در فوتر، و بازگردانی؛ `--keep` آن را نگه می‌دارد. روی staging از بیرون سرور به ۴۰۱ می‌خورد چون Basic Auth هدر Bearer را overwrite می‌کند؛ نسخهٔ staging را روی سرور با `--base-url http://127.0.0.1:8081` اجرا کن |
| `scripts/smoke-seo-phase1.sh` | گیت انتشار فاز ۱ سئو روی یک دامنه یا پورت: متای صفحه‌ها، یکتایی عنوان/توضیح، sitemap، robots و کنترل آپلود OG در باندل پنل؛ `smoke-seo-phase1.sh <base-url> <product-path> [panel-root]` |
| `scripts/switch-api.sh` | جابه‌جایی ترافیک بین blue و green |
| `scripts/setup-bluegreen.sh` | مهاجرت به دو اسلات + worker |
| `scripts/provision-staging.sh` | دیتابیس/env/unit استیجینگ |
| `scripts/provision-staging-nginx.sh` | vhost + Basic Auth |
| `scripts/provision-deploy-user.sh` | کاربر `deploy` + sudo محدود |
| `scripts/restore-test.sh` | تست بازیابی ماهانه |
| `scripts/watchdog.sh` | چک سلامت/دیسک/بکاپ هر ۵ دقیقه |
| `scripts/backup-db.sh` | دامپ روزانه (روی سرور: `/usr/local/sbin/digibit-backup.sh`) |
| `scripts/pull-backups.py` | کپی دامپ‌ها به `DevOps/backups/db` |
| `scripts/initial-hardening.sh` | فایروال + fail2ban + آپدیت خودکار + SSH |
| `scripts/disable-password-login.sh` | بستن ورود با رمز |
| `scripts/rotate-root-password.sh` | تغییر رمز root |
| `scripts/provision-uptime-monitor.py` | ساخت مانیتور UptimeRobot برای `/health/live` |
| `scripts/apply-content.sh` | seed محتوای لوکال روی دیتابیس؛ idempotent، بعد از اولین سفارش متوقف می‌شود |
| `scripts/import-invoice-7056-products.mjs` | ورود idempotent ۲۴ محصول فاکتور ۷۰۵۶ از JSON همراه با آپلود تصاویر omdecom و فیلدهای سئو؛ `node scripts/import-invoice-7056-products.mjs <staging|prod> [--apply] [--only=CODE]` |
| `docs/runbooks/content-push.md` | رانبوک انتقال محتوا: دامپ، استیجینگ، بکاپ، اجرا، rollback |
| `docs/runbooks/uptime-alerts.md` | رانبوک هشدار آپتایم |
| `docs/DEPLOYMENT-MAP.md` | نقشه دیپلوی: چه چیزی، کجا، کدام پورت، چطور برگردد |
| `docs/adr/0001-deployment-topology.md` | تصمیم توپولوژی و گزینه‌های ردشده |
| `docs/adr/0002-native-runtime.md` | چرا Docker کنار گذاشته شد |
| `docs/adr/0003-blue-green.md` | دو اسلات وب + worker جدا |
| `docs/adr/0004-external-uptime-monitoring.md` | چرا مانیتورینگ بیرونی با UptimeRobot |
