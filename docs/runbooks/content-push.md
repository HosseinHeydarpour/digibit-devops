# رانبوک انتقال محتوای لوکال به استیجینگ/پروداکشن

کاربرد: آوردن کاتالوگ و محتوای ساخته‌شده در دیتابیس لوکال (`digibit`) به سرور.
این ابزار فقط برای **seed اولیه** است. از لحظه‌ای که اولین سفارش واقعی ثبت شود،
`apply-content.sh` عمداً با خطا متوقف می‌شود و از آن به بعد محتوا فقط از پنل مدیریت
ویرایش می‌شود.

## چه چیزی جابه‌جا می‌شود

| جابه‌جا می‌شود (۲۱ جدول) | دست نمی‌خورد |
|---|---|
| دسته‌ها، برندها، محصولات، واریانت‌ها، تصاویر محصول، رسانه | کاربران و نقش‌ها |
| بنرها، دسته‌های بلاگ، مقالات، کامنت‌ها، ارتباط مقالات | سفارش‌ها، پرداخت‌ها، سبدها |
| کالکشن‌ها، پروموشن‌ها، کوپن‌ها، روش‌های ارسال، سکشن‌های صفحه اصلی | تنظیمات فروشگاه (`StoreSettings`)، توکن‌ها، لاگ‌ها |

فایل‌های رسانه جداگانه و فقط همان‌هایی که ردیف‌های باقی‌مانده به آن‌ها ارجاع دارند
منتقل می‌شوند.

فیلتر QA که اسکریپت خودش انجام می‌دهد: دسته‌های با اسلاگ `root|child|grand-<ts>`،
محصولات «محصول تست»/«گوشی تست»/`e2e-product-*`، مقالات «راهنمای تست»/«مقالهٔ منتشرشده»
و رسانه‌های بی‌ارجاع.

## 1) دامپ لوکال (فقط جدول‌های محتوا)

```powershell
$env:PGPASSWORD='postgres'
$dir='C:\Users\User\AppData\Local\Temp\opencode\content'
$tables='Categories','Brands','Products','ProductVariants','ProductImages','MediaAssets',
  'Banners','BlogCategories','BlogPosts','BlogPostRelated','BlogComments','ProductCollections',
  'ProductCollectionItems','Promotions','PromotionCollections','Coupons','CouponUsages',
  'ShippingMethods','Reviews','SlugRedirects','HomeSections'
$args=@('-h','localhost','-U','postgres','-d','digibit','--data-only','--no-owner','--disable-triggers')
foreach($t in $tables){ $args += @('-t', ('public.\"'+$t+'\"')) }
$args += @('-f', "$dir\content-20261212.sql")
& pg_dump @args
```

بعد فایل‌های رسانه‌ای که ردیف‌های باقی‌مانده به آن‌ها ارجاع دارند را در یک tar بریز
(نام فایل‌ها بدون مسیر، از `backend\src\Digibit.Api\media`):

```powershell
tar -czf "$dir\media.tar.gz" -C 'D:\digibit-market\website\backend\src\Digibit.Api\media' -T "$dir\media-names.txt"
```

## 2) آپلود

```powershell
python DevOps\scripts\remote.py "install -d -m 0700 /srv/digibit/incoming"
python DevOps\scripts\upload.py "$dir\content-20261212.sql" /srv/digibit/incoming/content-20261212.sql
python DevOps\scripts\upload.py "$dir\media.tar.gz" /srv/digibit/incoming/content-media-20261212.tar.gz
python DevOps\scripts\remote.py "chmod 600 /srv/digibit/incoming/content-*"
```

## 3) تمرین روی استیجینگ (اجباری)

```powershell
python DevOps\scripts\remote.py "@DevOps\scripts\apply-content.sh" digibit_staging /srv/digibit/incoming/content-20261212.sql
python DevOps\scripts\remote.py "tar -xzf /srv/digibit/incoming/content-media-20261212.tar.gz -C /srv/digibit/staging/data/media --no-same-owner && chown -R digibit:digibit /srv/digibit/staging/data/media && find /srv/digibit/staging/data/media -type f -exec chmod 0640 {} +"
```

صحت (همه باید ۲۰۰ بدهند):

```powershell
python DevOps\scripts\remote.py "curl -s -o /dev/null -w '%{http_code} ready\n' http://127.0.0.1:8081/health/ready; curl -s -o /dev/null -w '%{http_code} products\n' 'http://127.0.0.1:8081/api/v1/products?pageSize=1'; curl -s -o /dev/null -w '%{http_code} home\n' http://127.0.0.1:8081/api/v1/home"
```

## 4) بکاپ پروداکشن + تست بازیابی (قبل از هر تغییری)

```powershell
python DevOps\scripts\remote.py "@DevOps\scripts\backup-db.sh"
python DevOps\scripts\remote.py "@DevOps\scripts\restore-test.sh"
```

نام فایل بکاپ (تاریخ امروز) را در گزارش کار ثبت کن. بکاپ روی ماشین دیگری هم لازم است:
`python DevOps\scripts\pull-backups.py` (اگر فایل امروز از قبل هست، اول جابه‌جا/حذفش کن
تا نسخه تازه دانلود شود).

## 5) اجرا روی پروداکشن

```powershell
python DevOps\scripts\remote.py "@DevOps\scripts\apply-content.sh" digibit /srv/digibit/incoming/content-20261212.sql
python DevOps\scripts\remote.py "tar -xzf /srv/digibit/incoming/content-media-20261212.tar.gz -C /srv/digibit/data/media --no-same-owner && chown -R digibit:digibit /srv/digibit/data/media && find /srv/digibit/data/media -type f -exec chmod 0640 {} +"
```

اسکریپت همه‌چیز را در **یک تراکنش** انجام می‌دهد؛ اگر هر مرحله یا هر check شکست بخورد،
هیچ تغییری کامیت نمی‌شود. خروجی پایانش شمارش جدول‌هاست؛ `users` و `orders` باید همان
عدد قبلی باشند.

## 6) تأیید از سمت کاربر

```powershell
python DevOps\scripts\remote.py "for u in https://digibitshop.ir/health/ready 'https://digibitshop.ir/api/v1/products?pageSize=1' https://digibitshop.ir/api/v1/home https://digibitshop.ir/api/v1/categories https://admin.digibitshop.ir/; do curl -s -o /dev/null -w '%{http_code} %{size_download} ' -m 10 \"$u\"; echo \"$u\"; done"
```

بعد `https://digibitshop.ir` را در مرورگر باز کن: محصولات، تصاویر، دسته‌ها و صفحه
اصلی باید پر باشند. لاگ اسلات‌ها نباید warning تازه داشته باشد:

```powershell
python DevOps\scripts\remote.py "journalctl -u 'digibit-web@*' --since '-10min' --no-pager -p warning | tail -20"
```

## 7) برگشت (rollback)

بکاپ مرحله ۴ دقیقاً وضعیت قبل از تغییر است. برگشت، restore همان دامپ است (زیر ۵ دقیقه):

```bash
# روی سرور
systemctl stop digibit-web@blue digibit-web@green digibit-worker
sudo -u postgres dropdb digibit
sudo -u postgres createdb -O digibit digibit
gunzip -c /srv/digibit/backups/db/2026-12-12.sql.gz | sudo -u postgres psql -q -v ON_ERROR_STOP=1 -d digibit
systemctl start digibit-web@blue digibit-web@green digibit-worker
curl -fsS http://127.0.0.1:8080/health/ready
```

نکته: فایل‌های رسانه‌ای که مرحله ۵ اضافه کرده با rollback حذف نمی‌شوند؛ بی‌خطرند و
فقط فضای دیسک می‌گیرند. پاک‌کردنشان فقط با حذف فایل‌های همان tar.

## 8) پاک‌سازی

بعد از یک هفته بدون مشکل، `content-*` داخل `/srv/digibit/incoming` را پاک کن.
