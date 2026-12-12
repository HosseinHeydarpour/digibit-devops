# نقشه دیپلوی دیجی‌بیت

> مرجع وضعیت سرور: `server.md` · تصمیم‌ها: `adr/0001-deployment-topology.md` و `adr/0002-native-runtime.md`
> آخرین به‌روزرسانی: ۱۲ دسامبر ۲۰۲۶ — اولین دیپلوی انجام شد.

این سند می‌گوید **چه چیزی، کجا، روی کدام پورت و از کدام آرتیفکت** اجرا می‌شود.

---

## 1) اجزا

| جزء | چیست | اجرا | پورت | دامنه |
|---|---|---|---|---|
| `digibit-api` | ASP.NET Core 10: API + فروشگاه Razor | سرویس systemd با کاربر `digibit` | `127.0.0.1:8080` | `digibitshop.ir`, `www` |
| `digibit-db` | PostgreSQL 18.7 (cluster `18/main`) | سرویس systemd `postgresql` | `127.0.0.1:5432` | — |
| پنل | Angular 21، فایل استاتیک | nginx از `/srv/digibit/www/backoffice/current` | — | `admin.digibitshop.ir` |
| nginx | reverse proxy + TLS | سرویس systemd `nginx` | `80` (و `443` پس از گواهی) | همه |

لندینگ «به‌زودی» بازنشسته شد؛ `frontend/` بخشی از پروژه نیست.

---

## 2) مسیر ترافیک

```text
                       اینترنت
                          │  80 (443 بعد از گواهی)
                 ┌────────▼──────────┐
                 │       nginx       │  host
                 └──┬─────────────┬──┘
       admin.* ─────┘             └───── digibitshop.ir / www
       static SPA + /api/                 proxy کامل
                    │                        │
                    └──────────┬─────────────┘
                               ▼
                    ┌────────────────────┐
                    │ digibit-api        │  systemd · 127.0.0.1:8080
                    └─────────┬──────────┘
                              ▼
                    ┌────────────────────┐
                    │ PostgreSQL 18      │  127.0.0.1:5432
                    └────────────────────┘
```

پنل از `/api/v1` نسبی می‌خواند و nginx همان مسیر را پروکسی می‌کند؛ هیچ تغییری در
`environment.prod.ts` یا `baseHref` لازم نیست.

---

## 3) دامنه‌ها و وضعیت DNS

| دامنه | مقصد | وضعیت |
|---|---|---|
| `digibitshop.ir` | `5.160.246.41` | **سوییچ شد** · HTTPS فعال (Let's Encrypt) |
| `www.digibitshop.ir` | CNAME → `digibitshop.ir` | رکورد عوض شد؛ کش عمومی تا ~۱ ساعت |
| `admin.digibitshop.ir` | CNAME → `digibitshop.ir` | رکورد عوض شد؛ کش عمومی تا ~۱ ساعت |

هر سه در پنل CDN پارس‌پک (منطقه DNS دامنه) تنظیم شدند. MX و mail دست‌نخورده ماندند.

---

## 4) پورت‌ها و فایروال

| پورت | سرویس | در دسترس از |
|---|---|---|
| `22` | SSH | همه (fail2ban فعال) |
| `80` | nginx | همه |
| `443` | nginx | همه — **بعد از گرفتن گواهی باز می‌شود** |
| `8080` | api | فقط loopback |
| `5432` | postgres | فقط `127.0.0.1` (`listen_addresses = localhost`) |

---

## 5) ساختار دیسک

```text
/srv/digibit/
├── api/
│   ├── .env                     # 0600 root · همه کانفیگ و سکرت‌های api
│   ├── current -> releases/<tag>
│   ├── last-known-good          # تگ آخرین نسخه سالم (برای rollback)
│   └── releases/<tag>/          # خروجی dotnet publish
├── secrets/
│   └── jwt-keys.json            # 0600 digibit · کلید ES256، خودکار ساخته شد
├── data/
│   ├── media/                   # تصاویر آپلودی (Media__Root)
│   └── logs/                    # Serilog (Logging__File__Path)
├── www/
│   ├── backoffice/current       # سیملینک به releases
│   └── releases/backoffice/<tag>/
└── backups/db/YYYY-MM-DD.sql.gz
```

---

## 6) کاربران و مالکیت

| مورد | مقدار |
|---|---|
| کاربر سرویس | `digibit` (system، بدون shell، home=`/srv/digibit`) |
| سرویس systemd | `digibit-api.service` با `User=digibit`, `NoNewPrivileges`, `ProtectSystem=strict` |
| دیتابیس | نقش `digibit` مالک دیتابیس `digibit`؛ `postgres` فقط ادمین |
| `.env` و `deploy` | `root`، ۰۶۰۰ |
| `data/`, `secrets/`, `releases/` | `digibit` |
| `www/` و کانفیگ nginx | `root`، خواندن برای nginx |

---

## 7) کانفیگ Production

فایل `/srv/digibit/api/.env` (ساخته‌شده توسط `scripts/provision-app.sh`، مقادیر سکرت
تولید تصادفی، هرگز در ریپو یا چت):

| کلید | مقدار |
|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ASPNETCORE_URLS` | `http://127.0.0.1:8080` |
| `ConnectionStrings__Default` | `Host=127.0.0.1;Port=5432;Database=digibit;Username=digibit;Password=…` |
| `Secrets__Key` | ۳۲ بایت Base64 |
| `Auth__OtpSecret` | hex تصادفی |
| `Auth__ExposeOtp` | `false` |
| `Jwt__KeyFile` | `/srv/digibit/secrets/jwt-keys.json` |
| `Storefront__ApiBaseUrl` | `http://127.0.0.1:8080` |
| `Cors__AllowedOrigins__0` | `https://admin.digibitshop.ir` |
| `BackofficeOrigin` | `https://admin.digibitshop.ir` |
| `Proxy__TrustForwardedHeaders` | `true` |
| `Proxy__KnownProxies__0` | `127.0.0.1` |
| `Storage__Provider` | `local` |
| `Media__Root` | `/srv/digibit/data/media` |
| `Logging__File__Path` | `/srv/digibit/data/logs/digibit-.log` |

---

## 8) آرتیفکت و انتشار

بیلد روی ماشین توسعه انجام می‌شود؛ سرور هرگز بیلد نمی‌کند.

| آرتیفکت | دستور ساخت | تگ |
|---|---|---|
| api | `dotnet publish src/Digibit.Api -c Release -r linux-x64 --self-contained false` | `<sha>-<yyyymmdd>` |
| پنل | `npm ci && npm run build` در `backoffice/` | `<sha>-<yyyymmdd>` |

چرخه:

```powershell
# api
tar -czf digibit-api-<tag>.tar.gz -C <publish-dir> .
python DevOps\scripts\upload.py digibit-api-<tag>.tar.gz /tmp/digibit-api-<tag>.tar.gz
python DevOps\scripts\remote.py @DevOps\scripts\deploy-api.sh <tag>

# پنل
tar -czf digibit-admin-<tag>.tar.gz -C backoffice\dist\backoffice\browser .
python DevOps\scripts\upload.py digibit-admin-<tag>.tar.gz /tmp/digibit-admin-<tag>.tar.gz
python DevOps\scripts\remote.py @DevOps\scripts\deploy-admin.sh <tag>
```

- `deploy-api.sh` نسخه را باز می‌کند، سیملینک را عوض می‌کند، سرویس را ری‌استارت و
  `/health/ready` را تا ۱۲۰ ثانیه چک می‌کند؛ اگر سالم نشد خودش برمی‌گردد.
- `deploy-admin.sh` نسخه را باز می‌کند، `nginx -t` و `reload` می‌زند و با Host header
  تست می‌کند.

---

## 9) بازگشت (Rollback)

| لایه | کار | زمان |
|---|---|---|
| api | `digibit-deploy-api.sh <tag قبلی>` (تگ در `last-known-good`) | ~۳۰ ثانیه |
| پنل | `ln -sfn <tag قبلی> /srv/digibit/www/backoffice/current && nginx -s reload` | < ۵ ثانیه |
| دیتابیس | مایگریشن forward-only؛ بازگشت = restore دامپ قبل از انتشار | ۱۰–۳۰ دقیقه |

---

## 10) بکاپ

- کران سرور `/etc/cron.d/digibit-backup`، روزانه ۰۳:۳۰ تهران:
  `pg_dump` → `/srv/digibit/backups/db/<date>.sql.gz`، نگهداری ۷ روز.
- کپی به ماشین جدا: `python DevOps\scripts\pull-backups.py` → `DevOps/backups/db/`
  (gitignored). با Task Scheduler روزانه اجرا شود.
- تست بازیابی ماهانه در دیتابیس موقت، نتیجه در `DevOps/backups/restore-test.md`.
- RPO فعلی: ۲۴ ساعت. RTO هدف: ۴ ساعت.

---

## 11) لاگ، سلامت، هشدار

- api: `journalctl -u digibit-api` + فایل `/srv/digibit/data/logs/`.
- nginx: `/var/log/nginx/digibit-*.log` (logrotate پکیج فعال است) و journald.
- سقف journald: ۵۰۰MB.
- سلامت: `GET /health/live` و `GET /health/ready` روی هر دو دامنه.
- هشدار: یک مانیتور بیرونی (UptimeRobot) روی `https://digibitshop.ir/health/live`
  هر ۵ دقیقه. متریک و داشبورد نداریم؛ بدهی.
- SLO: ۹۹.۵٪ ماهانه، p95 زیر ۳۰۰ms — بعد از داده واقعی سنجیده می‌شود.

---

## 12) TLS و cutover از Render

انجام‌شده (۱۲ دسامبر ۲۰۲۶):

- رکوردهای DNS در پنل CDN پارس‌پک عوض شدند: `@ A → 5.160.246.41`،
  `www CNAME → digibitshop.ir`، `admin CNAME → digibitshop.ir`.
- `certbot --nginx -d digibitshop.ir` گواهی گرفت و HTTP را به HTTPS ریدایرکت کرد.
  انقضا: ۱۲ مارس ۲۰۲۷؛ `certbot.timer` تمدید خودکار را انجام می‌دهد.
- `ufw allow 443/tcp`.

باقی‌مانده:

1. وقتی کش `www` و `admin` منقضی شد:
   `scripts/enable-tls.sh digibitshop.ir@gmail.com` → `--expand` گواهی را برای هر سه نام می‌گیرد.
2. کانفیگ‌های تغییر‌یافته توسط certbot را در `nginx/` به‌روز کن و commit بزن.
3. Render را ۲۴–۴۸ ساعت خاموش نکن (rollback زنده)، بعد سرویس‌ها حذف شوند.

هشدار موقت: تا قبل از مرحله ۱، ورود به پنل روی `admin` با HTTP انجام می‌شود؛
تا آن زمان در پنل لاگین نکن.

---

## 13) اسموک تست

```
GET  https://digibitshop.ir/health/live    → 200
GET  https://digibitshop.ir/health/ready   → 200 {"status":"ready"}
GET  https://digibitshop.ir/               → 200 · صفحه خانه فروشگاه
GET  https://digibitshop.ir/sitemap.xml    → 200
GET  https://admin.digibitshop.ir/         → 200 · ورود ادمین
POST https://admin.digibitshop.ir/api/v1/auth/admin/login → 200 + توکن
GET  https://admin.digibitshop.ir/products → 200 (SPA fallback)
```

---

## 14) کارهای باقی‌مانده

1. **DNS** و سپس گواهی TLS (بخش ۱۲).
2. تصمیم درباره داده Render: نصب فعلی تازه است و محصول/سفارش ندارد.
3. تغییر رمز ادمین seed (`admin@digibit.local` / `Admin@12345`) بعد از اولین ورود.
4. Task Scheduler برای `pull-backups.py`.
5. حساب SMS.ir و کلید درگاه پرداخت در تنظیمات فروشگاه (بک‌اند).
6. `render.yaml` و سرویس‌های Render بعد از cutover حذف شوند.
7. CI برای ساخت آرتیفکت روی تگ (امروز دستی ساخته می‌شود).
8. جایگزینی ری‌استارت تک‌نمونه‌ای با دو پورت ۸۰۸۰/۸۰۸۱ و سوییچ nginx (وقتی کاربر واقعی آمد).
9. مانیتورینگ متریک (فعلاً فقط uptime).

---

## 15) اسکریپت‌ها

| فایل | کار |
|---|---|
| `scripts/install-base.sh` | swap، nginx، certbot، .NET 10 runtime، PostgreSQL 18، کاربر و دایرکتوری‌ها |
| `scripts/provision-app.sh` | ساخت `.env`، نقش/دیتابیس، unit systemd |
| `scripts/deploy-api.sh` | انتشار api + health + rollback |
| `scripts/deploy-admin.sh` | انتشار پنل + reload + تست |
| `scripts/backup-db.sh` | دامپ روزانه + نگهداری ۷ روز (روی سرور) |
| `scripts/pull-backups.py` | کپی دامپ‌ها به ماشین محلی |
| `scripts/remote.py` | اجرای دستور/اسکریپت روی سرور (با آرگومان) |
| `scripts/upload.py` | انتقال فایل با SFTP |
