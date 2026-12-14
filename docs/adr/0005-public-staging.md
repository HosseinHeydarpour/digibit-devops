# ADR 0005 — staging عمومی بدون Basic Auth

- **تاریخ:** ۱۴ دسامبر ۲۰۲۶
- **وضعیت:** پذیرفته‌شده
- **مربوط:** `nginx/digibit-staging.conf` · `nginx/digibit-admin-staging.conf` · `scripts/remove-staging-basic-auth.sh`

## مسئله

هر دو دامنهٔ staging پشت HTTP Basic Auth بودند. این لایه برای تست مکرر پنل و
استورفرانت آزاردهنده بود و روی مسیرهای `/api/` با هدر Bearer پنل هم تداخل داشت
(برای همین یک `map` جدا برای معاف‌کردن Bearer ساخته شده بود). staging دادهٔ واقعی
ندارد و همهٔ عملیات مدیریتی‌اش پشت ورود خود اپ و API است.

## گزینه‌ها

1. **نگه‌داشتن Basic Auth.** امن‌تر از نظر دسترسی به محیط تمرینی، ولی هر تست
   انسانی و اسکریپت را کند و شکننده می‌کرد.
2. **حذف کامل Basic Auth.** دسترسی مثل production با ورود اپ کنترل می‌شود؛
   `X-Robots-Tag: noindex` و rate limitها سر جایشان می‌مانند.
3. **IP allowlist.** امن‌تر، ولی هر تغییر IP اپراتور یک تغییر nginx می‌خواهد.

## تصمیم

گزینهٔ ۲: حذف کامل `auth_basic` از هر دو vhost، حذف `htpasswd` و
`/root/digibit-staging-basic.txt` و حذف کلیدهای `STAGING_BASIC_*` از `access.env`.
کانفیگ‌ها در `DevOps/nginx/` نگهداری می‌شوند و
`scripts/remove-staging-basic-auth.sh` تغییر را با بکاپ و تست `nginx -t` اعمال می‌کند.

## پیامدها

- staging از اینترنت قابل دسترسی است؛ دادهٔ ناشناس‌شده است و ورود ادمین/مشتری
  همچنان لازم است. نباید دادهٔ واقعی یا رمز production روی staging گذاشته شود.
- `X-Robots-Tag: noindex, nofollow` روی پنل و `noindex` صفحات حساس باقی می‌ماند.
- rollback: کپی کانفیگ‌های بکاپ، ساخت دوبارهٔ `htpasswd` با رمز تازه و reload.
- تست‌ها و اسکریپت‌ها دیگر به رمز Basic نیاز ندارند.
