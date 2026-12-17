# ADR 0006 - گفتگوی آنلاین با SignalR و Redis backplane

- **تاریخ:** ۱۷ دسامبر ۲۰۲۶
- **وضعیت:** پذیرفته‌شده
- **دامنه:** backend، DevOps، staging و production

## زمینه

فاز ۱ گفتگوی آنلاین به پیام زنده بین ویجت استورفرانت و پنل مدیریت نیاز دارد. production با blue/green دو نمونهٔ API را هم‌زمان اجرا می‌کند و staging و production روی یک سرور Redis مشترک هستند. پیوست‌ها خصوصی‌اند و نباید از مسیر عمومی `/media` قابل دسترس باشند.

## تصمیم

- SignalR برای دو هاب استفاده می‌شود: `/hubs/chat` برای ویجت (مهمان با کوکی `sf_chat` یا مشتری با کوکی فروشگاه) و `/api/v1/hubs/admin` برای پنل (نقش Admin + مجوز `chat.manage`).
- وقتی `Redis:Connection` تنظیم باشد، `Microsoft.AspNetCore.SignalR.StackExchangeRedis` به‌عنوان backplane فعال می‌شود تا پیام بین دو نمونهٔ blue/green جابه‌جا شود. پیشوند کانال با `Chat:RedisChannelPrefix` برای هر محیط جداست (`digibit-staging` و `digibit-prod`) تا staging و production پیام هم را نگیرند.
- اتصال ادمین با رسیدن `exp` توکن بسته می‌شود؛ حضور ادمین با Heartbeat هر ۶۰ ثانیه و انقضای ۳۰۰ ثانیه در سرور نگهداری می‌شود و Worker هر ۳۰ ثانیه ردیف‌های کهنه را آفلاین می‌کند.
- پیوست‌ها در local زیر `/srv/digibit/data/chat-uploads` (یا در S3 خصوصی وقتی `Storage:Provider=s3`) ذخیره و فقط از endpoint مجاز دانلود می‌شوند. پیوست‌های local در بکاپ روزانهٔ جدا با نگهداری ۷ روزه قرار می‌گیرند.
- nginx برای `/hubs/` و `/api/v1/hubs/` پروکسی WebSocket با `proxy_buffering off` و timeout ۳۶۰۰ ثانیه دارد.
- ارسال متن و پیوست با `Idempotency-Key` امن است: متن از Middleware + ستون `ClientMessageId` و پیوست از همان ستون با ایندکس یکتا در مکالمه.

## پیامدها

- جابه‌جایی ترافیک بین blue و green پیام زنده را قطع نمی‌کند و کلاینت‌ها با `withAutomaticReconnect` دوباره وصل می‌شوند.
- اگر Redis از دسترس خارج شود، SignalR به‌طور کامل کار نمی‌کند ولی REST چت و ذخیرهٔ پیام‌ها سالم می‌ماند؛ broadcast خطا فقط لاگ می‌شود و watchdog خطای پرتکرار را هشدار می‌دهد.
- حجم پیوست‌ها روی دیسک رشد می‌کند؛ watchdog حجم پوشه و تازگی بکاپ را بررسی می‌کند.
- rollback API با برگرداندن symlink نسخهٔ قبلی و restart همان slot انجام می‌شود؛ مایگریشن‌ها فقط به جلو هستند و rollback داده به بکاپ پیش از انتشار نیاز دارد.

## منابع

- `backend/src/Digibit.Api/Chat/ChatRealtime.cs`
- `backend/src/Digibit.Api/Chat/ChatStorage.cs`
- `DevOps/scripts/enable-prod-websockets.sh`
- `DevOps/scripts/install-prod-chat.sh`
- `DevOps/scripts/backup-chat.sh`
- `DevOps/scripts/watchdog.sh`
