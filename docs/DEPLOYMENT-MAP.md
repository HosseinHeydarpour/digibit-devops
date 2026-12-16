# نقشه دیپلوی دیجی‌بیت

> مرجع وضعیت سرور: `server.md` · تصمیم‌ها: `adr/0001`, `adr/0002`, `adr/0003`
> آخرین به‌روزرسانی: ۱۶ دسامبر ۲۰۲۶

این سند می‌گوید **چه چیزی، کجا، روی کدام پورت و از کدام آرتیفکت** اجرا می‌شود.

---

## 1) اجزا

| جزء | چیست | اجرا | پورت | دامنه |
|---|---|---|---|---|
| `digibit-web@blue` | اسلات وب A | systemd (کاربر `digibit`) | `127.0.0.1:8080` | `digibitshop.ir` وقتی فعال است |
| `digibit-web@green` | اسلات وب B | systemd | `127.0.0.1:8082` | همان |
| `digibit-worker` | فقط workerها (outbox، انقضای سفارش، آشتی پرداخت) | systemd | `127.0.0.1:8083` | — |
| `digibit-api-staging` | نسخه تمرینی | systemd | `127.0.0.1:8081` | `staging.digibitshop.ir` |
| پنل استیجینگ | همان بیلد پنل، داده جدا | nginx استاتیک | — | `admin-staging.digibitshop.ir` |
| Redis 7 | کش و rate limit مشترک | systemd | `127.0.0.1:6379` | — |
| PostgreSQL 18.7 | دیتابیس `digibit` و `digibit_staging` | systemd | `127.0.0.1:5432` | — |
| nginx | TLS + روتر + استاتیک پنل | systemd | `80`, `443` | همه |
| netdata | متریک زنده (فقط loopback) | systemd | `127.0.0.1:19999` | — |

فقط یکی از دو اسلات، ترافیک می‌گیرد. اسلات دیگر همیشه با نسخه قبلی بالا می‌ماند و
**rollback برابر است با یک reload در nginx**.

`/etc/nginx/conf.d/digibit-upstream.conf` تعیین می‌کند کدام اسلات فعال است.

---

## 2) مسیر ترافیک

```text
                    اینترنت  (80 → 301 → 443)
                              │
                    ┌─────────▼─────────┐
                    │       nginx       │
                    └──┬─────────────┬──┘
      admin.* ─────────┘             └───────── digibitshop.ir / www
      static + /api/                             proxy کامل
                          │                        │
                          └───────────┬────────────┘
                                      ▼
                          upstream digibit_api
                          ├─ 127.0.0.1:8080  (blue، فعال)
                          └─ 127.0.0.1:8082  (green، آماده)
                                      │
                          ┌───────────┴────────────┐
                          ▼                        ▼
                 PostgreSQL 18            /srv/digibit/data
```

---

## 3) دامنه‌ها

| دامنه | مقصد | وضعیت |
|---|---|---|
| `digibitshop.ir` | همین سرور | HTTPS |
| `www.digibitshop.ir` | CNAME → دامنه اصلی | در حال انتشار کش DNS |
| `admin.digibitshop.ir` | CNAME → دامنه اصلی | HTTPS |
| `staging.digibitshop.ir` | A → همین سرور | HTTPS (عمومی، بدون Basic Auth) |
| `admin-staging.digibitshop.ir` | A → همین سرور | HTTPS (عمومی، بدون Basic Auth) |

---

## 4) پورت‌ها و فایروال

| پورت | سرویس | در دسترس از |
|---|---|---|
| `22` | SSH | همه (fail2ban) |
| `80` | nginx + ACME | همه |
| `443` | nginx | همه |
| `8080`, `8082`, `8083`, `8081` | اسلات‌ها / worker / staging | فقط loopback |
| `5432` | postgres | فقط `127.0.0.1` |
| `19999` | netdata | فقط loopback |

UFW: `22, 80, 443`. بقیه بسته.

---

## 5) ساختار دیسک

```text
/srv/digibit/
├── api/
│   ├── .env                     # کانفیگ و سکرت‌های production (0600 root)
│   ├── web-blue.env             # پورت 8080 + workerها خاموش
│   ├── web-green.env            # پورت 8082 + workerها خاموش
│   ├── worker.env               # پورت 8083 + workerها روشن
│   ├── current-blue  ─┐
│   ├── current-green ─┼─→ releases/<tag>/
│   ├── current-worker┘
│   ├── last-known-good
│   └── releases/<tag>/
├── staging/
│   ├── api.env                  # ExposeOtp=true، workerها خاموش، DB جدا
│   ├── current -> releases/<tag>/
│   └── data/{media,logs}
├── secrets/jwt-keys.json
├── data/{media,logs,.aspnet}
├── www/{backoffice/current, releases/backoffice/<tag>}
└── backups/{db/*.sql.gz, restore-test.md}
```

---

## 6) کاربران و دسترسی

| مورد | مقدار |
|---|---|
| `digibit` | کاربر سرویس؛ سرویس‌ها با همین اجرا می‌شوند |
| `deploy` | فقط برای CI؛ sudo محدود به سه اسکریپت deploy |
| `root` | ادمین؛ کلید SSH |
| nginx | `www-data` برای فایل‌های استاتیک و TLS |
| netdata | کاربر `netdata` |

کلید CI: `keys/deploy_ed25519` (خصوصی، gitignored) · عمومی در `authorized_keys` کاربر `deploy`.

---

## 7) کانفیگ Production

`/srv/digibit/api/.env` (ساخته `provision-app.sh`):

| کلید | مقدار |
|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__Default` | دیتابیس `digibit` |
| `Secrets__Key` | ۳۲ بایت Base64 |
| `Auth__OtpSecret` | hex تصادفی |
| `Auth__ExposeOtp` | `false` |
| `Jwt__KeyFile` | `/srv/digibit/secrets/jwt-keys.json` |
| `Storefront__ApiBaseUrl` | `http://127.0.0.1:8080` |
| `Site__Url` | `https://digibitshop.ir` |
| `Cors__AllowedOrigins__0` | `https://admin.digibitshop.ir` |
| `Proxy__TrustForwardedHeaders` | `true` |
| `Proxy__KnownProxies__0` | `127.0.0.1` |
| `Media__Root` | `/srv/digibit/data/media` |
| `Logging__File__Path` | `/srv/digibit/data/logs/digibit-.log` |
| `Payments__PublicBaseUrl` | `https://digibitshop.ir` (staging: `https://staging.digibitshop.ir`) |
| `Payments__SimulatorEnabled` | `false` (staging و production) |

پورت و کلیدهای worker **در فایل‌های `web-*.env` و `worker.env`** override می‌شوند. `Storefront__ApiBaseUrl` هم باید در `web-blue.env` روی `http://127.0.0.1:8080` و در `web-green.env` روی `http://127.0.0.1:8082` باشد تا فروشگاه هر اسلات API همان اسلات را صدا بزند (`scripts/sync-web-env.sh` این را idempotent تضمین می‌کند).

---

## 8) انتشار

### خط لوله GitHub

| رویداد | چه می‌شود |
|---|---|
| push روی `main` (بک‌اند) | تست‌ها → بیلد → انتشار روی staging → اسموک روی ۸۰۸۱ |
| تگ `v*` روی بک‌اند | تست‌ها → بیلد → انتشار روی production (اسلات بیکار) → اسموک روی دامنه |
| تگ `v*` روی پنل | بیلد production → انتشار → اسموک روی `admin` |

قرارداد تگ: `v<sha کوتاه>-<تاریخ>` مثل `v421332f-20261212`. نام تگ همان نام پوشه
ریلیز روی سرور است.

- سکرت لازم: `DEPLOY_SSH_KEY` (در هر دو ریپو ثبت شد).
- کاربر `deploy` فقط سه اسکریپت انتشار را با sudo اجرا می‌کند.
- انتقال با `rsync -c` به `/srv/digibit/incoming/` است: اولین انتشار کل آرتیفکت را
  می‌فرستد، بعدی‌ها فقط تفاوت واقعی. انتقال مستقیم از runner کند است (~۱۵KB/s).
- اگر اسموک تست شکست بخورد، اجرا قرمز می‌شود؛ سایت اما روی نسخه قبلی است و
  با `switch-api.sh` برگشت فوری ممکن است.

### دستی (fallback)

```powershell
dotnet publish backend\src\Digibit.Api -c Release -r linux-x64 --self-contained false -o api-out
tar -czf digibit-api-<tag>.tar.gz -C api-out .
python DevOps\scripts\upload.py digibit-api-<tag>.tar.gz /tmp/digibit-api-<tag>.tar.gz
python DevOps\scripts\remote.py @DevOps\scripts\deploy-api.sh <tag>
```

`deploy-api.sh`:

1. ریلیز را در اسلات بیکار باز می‌کند و همان اسلات را restart می‌کند.
2. `/health/ready` همان پورت را تا ۹۰ ثانیه چک می‌کند.
3. اگر سالم بود، upstream را عوض و nginx را reload می‌کند.
4. worker را به نسخه جدید می‌برد (چند ثانیه توقف worker، بدون اثر روی کاربر).
5. نسخه‌های قدیمی را هرس می‌کند (۲ تازه + هر چیزی که سیملینک زنده به آن اشاره دارد).

- نسخه جدید + نسخه قبلی هم‌زمان بالا هستند. کش و rate limit از Redis مشترک
  (`127.0.0.1:6379`) می‌آید، پس سوییچ اسلات داده کهنه نشان نمی‌دهد.

---

## 9) بازگشت

| لایه | کار | زمان |
|---|---|---|
| api | `digibit-switch-api.sh blue\|green` | ~۱ ثانیه |
| پنل | `ln -sfn <tag قبلی> .../backoffice/current && nginx -s reload` | < ۵ ثانیه |
| دیتابیس | مایگریشن forward-only؛ restore دامپ قبل از انتشار | ۱۰–۳۰ دقیقه |

تست‌شده: سوییچ رفت و برگشت در حین ۴۱ درخواست پیاپی، صفر خطا.

---

## 10) Staging

- API: `https://staging.digibitshop.ir`، پنل: `https://admin-staging.digibitshop.ir`؛
  هر دو عمومی و بدون Basic Auth هستند و دسترسی با ورود خود اپ کنترل می‌شود.
- دیتابیس `digibit_staging`، رسانه و لاگ جدا؛ ۶۷ محصول نمونه داخلش هست.
- ادمین staging: `digibitshop.ir@gmail.com` با رمز `STAGING_ADMIN_PASSWORD` در `access.env`.
- `Auth__ExposeOtp=true` تا تست ورود بدون پیامک ممکن باشد.
- درگاه پرداخت staging روی سندباکس زرین‌پال است (`StoreSettings.PaymentSandbox=true`)؛ درگاه واقعی فقط روی دامنهٔ ثبت‌شدهٔ `digibitshop.ir` در production کار می‌کند و روی `staging.digibitshop.ir` خطای عدم تطابق دامنه می‌دهد.
- workerها خاموش؛ rehearsal هیچ پیامک/ایمیلی نمی‌فرستد.
- تغییرات staging هیچ اثری روی production ندارد (دیتابیس و فایل جدا).

---

## 11) بکاپ و بازیابی

- روزانه ۰۳:۳۰: `pg_dump` → `/srv/digibit/backups/db/<date>.sql.gz`، نگهداری ۷ روز.
- کپی به ماشین جدا: Task Scheduler ویندوز، روزانه ۰۴:۰۰، `scripts/pull-backups.py`
  → `DevOps/backups/db/`.
- **تست بازیابی ماهانه** (اول هر ماه، ۰۴:۳۰): دامپ در دیتابیس موقت restore و شمارش
  جدول/کاربر، نتیجه در `backups/restore-test.md`. اجرای اول: ۲ ثانیه، ۴۳ جدول.

---

## 12) لاگ، متریک، هشدار

- `journalctl -u digibit-web@blue|green|worker|digibit-api-staging`.
- Serilog روزانه در `data/logs`؛ nginx در `/var/log/nginx/digibit-*.log`.
- چرخه حذف لاگ: `/etc/logrotate.d/digibit` — فایل‌های برنامه ۷ روز،
  `watchdog.log` ۴ هفته؛ `copytruncate` تا Serilog فایل باز را از دست ندهد.
- متریک: netdata روی `127.0.0.1:19999`؛ دسترسی با تونل SSH:
  `ssh -L 19999:127.0.0.1:19999 root@5.160.246.41` → `http://localhost:19999`.
- watchdog هر ۵ دقیقه: سلامت اسلات فعال، دیسک > ۸۵٪، حافظه < ۳۰۰MB، بکاپ > ۳۶ ساعت،
  سرویس‌های خاموش. خروجی در journal و `data/watchdog.log`.
- کانال هشدار watchdog: `ALERT_URL` در `/srv/digibit/monitor.env` (ntfy.sh، موضوع در
  `access.env` با کلید `WATCHDOG_ALERT_URL`)؛ ارسال آزمایشی ۲۰۰ گرفت. برای دریافت،
  همان URL را در اپ ntfy یا مرورگر باز کن.
- هشدار بیرونی: UptimeRobot (پلن رایگان) هر ۵ دقیقه، ایمیل به `digibitshop.ir@gmail.com`.
  دو مانیتور: `/health/live` (nginx + اسلات فعال API) و `/health/ready` (دیتابیس هم).
  رانبوک: `docs/runbooks/uptime-alerts.md`. هر دو مسیر به HEAD مقدار ۴۰۴ می‌دهند؛
  UptimeRobot با GET جبرانش می‌کند.

---

## 13) اسکریپت‌ها

| فایل | کار |
|---|---|
| `install-base.sh` | نصب پایه سرور (یک‌بار) |
| `provision-app.sh` | env، دیتابیس، unitهای اولیه |
| `setup-bluegreen.sh` | مهاجرت به دو اسلات + worker |
| `deploy-api.sh` / `deploy-staging.sh` | انتشار API (production / staging) |
| `deploy-admin.sh` / `deploy-admin-staging.sh` | انتشار پنل (production / staging) |
| `set-payments-env.sh` | تنظیم `Payments__PublicBaseUrl` و خاموش‌کردن شبیه‌ساز روی env یک محیط (`staging` یا `production`) |
| `switch-api.sh` | جابه‌جایی ترافیک بین اسلات‌ها |
| `restore-test.sh` | تست بازیابی ماهانه |
| `watchdog.sh` | چک سلامت/دیسک/بکاپ |
| `backup-db.sh` | دامپ روزانه |
| `provision-staging.sh` / `provision-staging-nginx.sh` | ساخت staging |
| `provision-deploy-user.sh` | کاربر و sudo محدود CI |
| `pull-backups.py` / `upload.py` / `remote.py` | ابزارهای محلی |
| `provision-uptime-monitor.py` | ساخت مانیتور بیرونی UptimeRobot |

---

## 14) کارهای باقی‌مانده

1. SMS.ir و درگاه پرداخت.
2. کپی ناشناس production به staging (به‌صورت فرایند تکرارشدنی).
3. پاسخ HEAD روی `/health/live` (با دیپلوی بعدی).
