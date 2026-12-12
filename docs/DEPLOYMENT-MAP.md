# نقشه دیپلوی دیجی‌بیت

> مرجع وضعیت سرور: `server.md` · تصمیم معماری: `adr/0001-deployment-topology.md`
> اندازه‌گیری سرور: ۱۲ دسامبر ۲۰۲۶ · نسخه سند: 0.1 (پیش از اولین دیپلوی)

این سند می‌گوید **چه چیزی، کجا، روی کدام پورت و از کدام آرتیفکت** روی سرور اجرا می‌شود.
دستور اجرا نیست؛ اسکریپت‌ها در `scripts/` ساخته می‌شوند و این نقشه مرجع آن‌هاست.

---

## 1) خلاصه در یک جدول

| جزء | چیست | روی سرور | پورت | دامنه |
|---|---|---|---|---|
| `digibit-api` | ASP.NET Core 10: API + فروشگاه Razor | کانتینر Docker | `127.0.0.1:8080` | `shop.digibitshop.ir` (پیش‌نمایش) |
| `digibit-db` | PostgreSQL 18 | کانتینر Docker | فقط شبکه داخلی | — |
| پنل | Angular 21، فایل استاتیک | `/srv/digibit/www/backoffice/current` | — | `admin.digibitshop.ir` |
| لندینگ | HTML/CSS/JS استاتیک | `/srv/digibit/www/landing/current` | — | `digibitshop.ir` تا روز افتتاح |
| nginx | reverse proxy + TLS | systemd روی هاست | `80`, `443` | همه |

اصل حاکم: **یک نقطه ورود عمومی (nginx)، بقیه فقط روی loopback یا شبکه داخلی Docker.**

---

## 2) نمای کلی ترافیک

```text
                       اینترنت
                          │  80 / 443
                 ┌────────▼─────────┐
                 │      nginx       │  host · certbot · HSTS
                 │  (سه server block)│
                 └──┬────┬───────┬──┘
        admin.* ────┘    │       └──── shop.* / digibitshop.ir
        (static SPA)     │              (proxy کامل)
        /api/  ──────────┤
        /health/ ────────┤
                         ▼
              ┌──────────────────────┐
              │  digibit-api         │  docker · 127.0.0.1:8080
              │  Razor + /api/v1     │
              └──────────┬───────────┘
                         │ شبکه digibit-net
              ┌──────────▼───────────┐
              │  digibit-db          │  postgres:18 · بدون پورت روی هاست
              └──────────────────────┘
```

فروشگاه Razor با API همان پروسه حرف می‌زند (`Storefront:ApiBaseUrl` → `http://127.0.0.1:8080`).
پنل از مسیر نسبی `/api/v1` می‌خواند؛ چون روی دامنه خودش پروکسی شده، **هیچ تغییر کد یا
`baseHref` لازم نیست**.

---

## 3) دامنه‌ها و مسیرها

| دامنه (فعلی) | ریشه / مقصد | کاربرد | بعد از افتتاح |
|---|---|---|---|
| `digibitshop.ir`, `www` | `/srv/digibit/www/landing/current` | صفحه «به‌زودی» | همین server block به api سوییچ می‌شود |
| `admin.digibitshop.ir` | `www/backoffice/current` + پروکسی `/api/`, `/health/` | پنل مدیریت | بدون تغییر |
| `shop.digibitshop.ir` | `proxy_pass 127.0.0.1:8080` | پیش‌نمایش فروشگاه و تست واقعی | می‌تواند بماند یا حذف شود |

قواعد nginx که باید در هر سه block باشد:

- `client_max_body_size 20m` (آپلود تصویر محصول، بنر و تیکت).
- `proxy_set_header Host $host;` و `X-Forwarded-For $proxy_add_x_forwarded_for;` و `X-Forwarded-Proto $scheme;`
- برای پنل: `try_files $uri $uri/ /index.html;` تا مسیرهای Angular روی refresh 404 نشوند.
- کش: `index.html` با `Cache-Control: no-store`، فایل‌های `*-<hash>.js|css` با `immutable, max-age=31536000`.
- `/health/live` و `/health/ready` روی دامنه فروشگاه هم پروکسی شوند (مانیتور بیرونی از همین‌ها استفاده می‌کند).

---

## 4) نصب‌های لازم روی سرور

| بسته | چرا | منبع |
|---|---|---|
| Docker Engine + compose plugin | اجرای api و db با همان Dockerfile ریپو | مخزن رسمی Docker (نه `curl \| bash`) |
| nginx | نقطه ورود، TLS، سرو فایل استاتیک | `apt` |
| certbot + پلاگین nginx | گواهی Let's Encrypt و تمدید خودکار | `apt` |

روی سرور **نصب نمی‌شود:** .NET SDK، Node، npm، PostgreSQL بومی. بیلد همه‌جا جز سرور انجام می‌شود.

---

## 5) ساختار دیسک

```text
/srv/digibit/
├── compose.yml            # از همین ریپو کپی می‌شود
├── .env                   # 0600 root · همه سکرت‌های api
├── secrets/
│   └── jwt-keys.json      # 0600 · کلید ES256 + کلیدهای قبلی
├── releases/
│   ├── backoffice/<tag>/  # خروجی بیلد پنل
│   └── landing/<tag>/     # فایل‌های استاتیک لندینگ
├── www/
│   ├── backoffice/current -> ../../releases/backoffice/<tag>
│   └── landing/current    -> ../../releases/landing/<tag>
├── data/
│   ├── postgres/          # volume دیتابیس (PGDATA نسخه ۱۸)
│   ├── media/             # تصاویر آپلودی (Storage:Provider=local)
│   └── logs/              # Serilog
└── backups/
    ├── db/2026-12-12.sql.gz
    └── restore-test.md     # نتیجه آخرین تست بازیابی
```

`current` یک سیملینک است: بازگشت نسخه استاتیک = عوض کردن سیملینک و `nginx -s reload`، زیر ۵ ثانیه.

---

## 6) کاربران و مالکیت

| موجودیت | کاربر | توضیح |
|---|---|---|
| SSH | `root` با کلید | تنها راه دسترسی؛ کاربر دوم وقتی تیم بزرگ شد |
| کانتینر api | `1654` (`app` در ایمیج aspnet) | **هرگز root نیست**؛ پس `Dockerfile` به `USER app` نیاز دارد |
| `data/media` و `data/logs` | `1654:1654` | وگرنه کانتینر غیر-root نمی‌تواند بنویسد |
| `secrets/`, `.env` | `root:root`, `0600` | فقط read-only به کانتینر mount می‌شوند |
| `data/postgres` | `root:root`, `0700` | entrypoint ایمیج مالکیت را خودش به کاربر `postgres` می‌دهد |
| `www/` | `root:root`, `0755` | nginx فقط می‌خواند |

بدهی شناخته‌شده: کاربر `deploy` بدون sudo معنا ندارد وقتی هر دستور عملاً root می‌خواهد؛
تا وقتی CI مستقیم SSH نمی‌زند، کلید root کافی است و این مورد باز است (بخش ۱۴).

---

## 7) پورت‌ها و فایروال

| پورت | سرویس | در دسترس از |
|---|---|---|
| `22` | SSH | همه (fail2ban فعال) |
| `80` | nginx | همه → ریدایرکت به 443 + چالش certbot |
| `443` | nginx | همه |
| `8080` | api | **فقط `127.0.0.1`** |
| `5432` | postgres | **هیچ انتشار پورتی ندارد**؛ فقط شبکه Docker |

قاعده سخت: Docker فایروال UFW را دور می‌زند. هر `ports:` در compose باید `127.0.0.1:` داشته باشد.
دیتابیس هرگز `ports:` نمی‌گیرد؛ دسترسی ادمین فقط `docker exec digibit-db psql`.

UFW نهایی: `22, 80, 443` ورودی؛ خروجی باز؛ بقیه deny.

---

## 8) کانتینرها — پیش‌نویس compose

```yaml
# /srv/digibit/compose.yml
name: digibit

services:
  db:
    image: postgres:18.7
    restart: unless-stopped
    environment:
      POSTGRES_DB: digibit
      POSTGRES_USER: digibit
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - /srv/digibit/data/postgres:/var/lib/postgresql   # مسیر جدید نسخه ۱۸
    shm_size: 256mb
    networks: [digibit]
    # بدون ports — هیچ پورتی روی هاست باز نمی‌شود

  api:
    image: ghcr.io/hosseinheydarpour/digibit-api:${IMAGE_TAG}
    restart: unless-stopped
    depends_on: [db]
    env_file: .env
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - /srv/digibit/data/media:/app/media
      - /srv/digibit/data/logs:/app/logs
      - /srv/digibit/secrets/jwt-keys.json:/app/jwt-keys.json:ro
    logging:
      driver: json-file
      options: { max-size: "10m", max-file: "3" }
    networks: [digibit]

networks:
  digibit:
```

نکته‌ها:

- ایمیج `postgres:18` داده را زیر `/var/lib/postgresql` می‌نویسد، نه `/var/lib/postgresql/data`.
  مسیر قدیمی در `backend/docker-compose.yml` برای ۱۸ اشتباه است (داده در volume بی‌نام می‌افتد).
  آن فایل مخصوص توسعه است؛ ولی اصلاحش یک خط است.
- ایمیج فعلی api هیچ `HEALTHCHECK` ندارد (curl/wget در آن نیست). سلامت را اسکریپت دیپلوی
  از هاست با `curl http://127.0.0.1:8080/health/ready` می‌سنجد.
- `restart: unless-stopped` + سرویس docker = بالا آمدن خودکار بعد از ریبوت.

---

## 9) کانفیگ Production (env)

| کلید | مقدار | چرا |
|---|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` | بدون آن OTP در پاسخ برمی‌گردد |
| `PORT` | `8080` | entrypoint روی همین گوش می‌دهد |
| `ConnectionStrings__Default` | `Host=db;Port=5432;Database=digibit;Username=digibit;Password=…` | الزامی؛ fallback ندارد |
| `Secrets__Key` | ۳۲ بایت Base64 | بدون آن برنامه در Production بالا نمی‌آید |
| `Jwt__KeyFile` | `/app/jwt-keys.json` | کلید ES256 سمت سرور، هرگز در ایمیج |
| `Auth__ExposeOtp` | `false` | کد OTP فقط باید پیامک شود |
| `Auth__OtpSecret` | مقدار تصادفی ۶۴ کاراکتر | HMAC ذخیره OTP |
| `Storefront__ApiBaseUrl` | `http://127.0.0.1:8080` | تماس loopback فروشگاه با API |
| `Cors__AllowedOrigins__0` | `https://admin.digibitshop.ir` | پنل |
| `BackofficeOrigin` | `https://admin.digibitshop.ir` | `frame-ancestors` پیش‌نمایش |
| `Proxy__TrustForwardedHeaders` | `true` | پشت nginx |
| `Proxy__KnownProxies__0` | `127.0.0.1` | فقط پروکسی خودی باور شود |
| `Storage__Provider` | `local` | MinIO/S3 فعلاً نداریم |
| `Payments__PublicBaseUrl` | `https://digibitshop.ir` | آدرس بازگشت درگاه (وقتی فعال شد) |
| `Redis__Connection` | خالی | کش در حافظه؛ به همین دلیل تک‌نمونه‌ای است |

سکرت‌ها فقط در `.env` روی سرور و در `access.env` محلی؛ هیچ‌کدام در ریپو.

---

## 10) بیلد و انتشار آرتیفکت

اصل: **بیلد یک‌بار، همان آرتیفکت تا Production.**

| آرتیفکت | ساخته می‌شود در | نام‌گذاری | مصرف در سرور |
|---|---|---|---|
| ایمیج api | GitHub Actions روی تگ، `backend/Dockerfile` | `ghcr.io/…/digibit-api:<sha>-<yyyymmdd>` | `docker compose pull` |
| پنل | CI: `npm ci && npm run build` | zip از `dist/backoffice/browser` | باز کردن در `releases/backoffice/<tag>` |
| لندینگ | همان ریپوی `frontend` | zip فایل‌های استاتیک | `releases/landing/<tag>` |

- `latest` ممنوع. تگ = ۷ کاراکتر commit + تاریخ.
- سرور هرگز بیلد نمی‌کند: نه `dotnet publish`، نه `npm run build`.
- ایمیج با digest هم ثبت می‌شود؛ rollback با همان تگ قبلی.
- سرور برای pull از GHCR یک توکن read-only (`read:packages`) در `.env` یا `docker login` دارد.

پیش‌نیاز پنل: فقط ساختن با کانفیگ production (پیش‌فرض CLI). `environment.prod.ts` بدون
`ng build --configuration production` هرگز کامپایل نمی‌شود و یک بار همین باعث بیلد شکسته شد.

---

## 11) چرخه دیپلوی

هر انتشار این ترتیب را دارد و در نهایت `scripts/deploy.sh <tag>` می‌شود:

1. **پیش:** تست‌های ریپو سبز؛ تگ ساخته و push شده؛ ایمیج در GHCR هست.
2. **بکاپ:** `pg_dump` + بررسی حجم (بازیابی ماهانه تست می‌شود، نه هر بار).
3. **نقطه بازگشت:** تگ فعلی از `.env` در `releases/last-known-good` ثبت می‌شود.
4. **استاتیک:** دانلود zip → باز کردن در `releases/<app>/<tag>` → `ln -sfn` → `nginx -s reload`.
5. **api:** `IMAGE_TAG=<tag> docker compose pull api && docker compose up -d api`.
6. **انتظار سلامت:** حداکثر ۹۰ ثانیه `curl -fsS http://127.0.0.1:8080/health/ready`.
   اگر پاسخ نداد → برگرد به تگ قبلی (بخش ۱۲).
7. **دود:** اسکریپت `smoke.sh` روی دامنه واقعی (فهرست پایین).
8. **پایش:** ده دقیقه اول `docker compose logs -f api` و `journalctl -u nginx`.

اسموک تست:

```
GET  https://digibitshop.ir/health/live         → 200
GET  https://digibitshop.ir/health/ready        → 200 (دیتابیس وصل)
GET  https://digibitshop.ir/                   → لندینگ (یا فروشگاه بعد از افتتاح)
GET  https://admin.digibitshop.ir/             → 200، ورود ادمین و باز شدن پیشخوان
GET  https://shop.digibitshop.ir/              → صفحه خانه فروشگاه
GET  https://shop.digibitshop.ir/sitemap.xml   → 200
POST سبد خرید از فروشگاه                      → آیتم اضافه می‌شود
```

---

## 12) بازگشت (Rollback)

| لایه | کار | زمان |
|---|---|---|
| استاتیک | `ln -sfn <tag قبلی> current && nginx -s reload` | < ۵ ثانیه |
| api | `IMAGE_TAG=<tag قبلی> docker compose up -d api` | ~ ۳۰ ثانیه |
| دیتابیس | مایگریشن forward-only است؛ بازگشت = restore دامپ قبل از انتشار | ۱۰–۳۰ دقیقه |

برای همین **بکاپ قبل از هر دیپلوی اجباری است**. اگر مایگریشن جدید مشکل ساخت، rollback کد
کافی نیست و باید دامپ برگردد؛ این تنها عملیات با بودجه بیش از ۵ دقیقه است و باید صریح
تأیید شود.

---

## 13) بکاپ، لاگ، سلامت

**بکاپ**

- کران روزانه ۰۳:۳۰ تهران:
  `docker exec digibit-db pg_dump -U digibit digibit | gzip > /srv/digibit/backups/db/$(date +%F).sql.gz`
- نگهداری ۷ روز؛ حذف قدیمی‌ترها با `find … -mtime +7 -delete` (مسیر ثابت، بدون `rm -rf`).
- **کپی به ماشین جدا الزامی است:** `scripts/pull-backups.ps1` روی ویندوز، روزانه با Task Scheduler.
  بکاپی که فقط روی همان سرور است، بکاپ نیست.
- ماهی یک‌بار restore در دیتابیس موقت + ثبت زمان در `backups/restore-test.md`.
- RPO فعلی با کران روزانه: ۲۴ ساعت. RTO هدف: ۴ ساعت.

**لاگ**

- api: Serilog روی `/app/logs` (رول روزانه) + `docker logs` با سقف ۳×۱۰MB.
- nginx: `journald` + `/var/log/nginx/`. سقف journald در `journald.conf`: `SystemMaxUse=500M`.
- هیچ پیکربندی لاگ نباید توکن، رمز یا شماره کامل را چاپ کند (ماسک در کد هست، خط جدید اضافه نکن).

**سلامت و هشدار**

- `/health/live` و `/health/ready` موجودند؛ از بیرون با UptimeRobot رایگان هر ۵ دقیقه → ایمیل.
- هشدار فعلی همین یکی است. متریک و داشبورد نداریم؛ بدهی، نه ادعا.
- SLO تعریف‌شده: ۹۹.۵٪ ماهانه، p95 API زیر ۳۰۰ms — بعد از اولین هفته داده واقعی سنجیده می‌شود.

---

## 14) کارهای باقی‌مانده (به `server.md` هم منتقل می‌شود)

1. نصب Docker، nginx، certbot روی سرور.
2. ساخت `/srv/digibit` با مالکیت‌های بخش ۶.
3. اسکریپت‌ها: `install-base.sh`، `provision.sh`، `deploy.sh`، `smoke.sh`، `backup.sh`، `pull-backups.ps1`.
4. پیکربندی nginx سه دامنه + گواهی + تمدید.
5. `docker login` با توکن read-only برای GHCR.
6. `Dockerfile`: افزودن `USER app` و مالکیت `logs/` و `media/`.
7. CI برای ساخت ایمیج و zip پنل/لندینگ روی تگ.
8. swap: مقدار فعلی ۱۲۸MB است؛ ۲GB لازم است.
9. staging: سرور جدا نداریم؛ تا آن روز روی `shop.` و دیتابیس دمو تمرین می‌شود.
10. جایگزینی ری‌استارت تک‌نمونه‌ای با دو پورت ۸۰۸۰/۸۰۸۱ و سوییچ nginx (وقتی کاربر واقعی آمد).

---

## 15) پیش‌نیازهای بیرونی (نه DevOps، ولی دیپلوی را قفل می‌کنند)

| مورد | صاحب | اثر اگر نباشد |
|---|---|---|
| دسترسی DNS دامنه | مالک دامنه | هیچ ساب‌دامین و گواهی‌ای نمی‌شود |
| حساب SMS.ir و تأیید قالب OTP | بک‌اند | ورود مشتری با OTP کار نمی‌کند |
| درگاه پرداخت زرین‌پال | بک‌اند | پرداخت شبیه‌ساز می‌ماند |
| فایل و مهر اینماد (`11918102.txt`) | لندینگ | تأیید اینماد نمی‌آید |
| تغییر رمز `admin@digibit.local` بعد از اولین دیپلوی | ادمین | دسترسی پیش‌فرض باز می‌ماند |
