# انتشار و امضای اپلیکیشن اندروید پشتیبانی دیجی‌بیت

> تسک مرتبط: `OPS-CH2-01` و `AND-CH2-19` · تاریخ ایجاد: ۱۸ دسامبر ۲۰۲۶
> ریپوی اپ: `D:\digibit-market\website\android` · ریپوی گیت‌هاب: `HosseinHeydarpour/digibit-android`
> این راهنما هیچ رمز یا کلید خصوصی ندارد؛ آن‌ها فقط در `DevOps/access.env` و `DevOps/keys/` هستند.

## کلیدها و محل نگهداری

| مورد | مقدار |
|---|---|
| Keystore | `D:\digibit-market\website\DevOps\keys\digibit-android-release.jks` |
| پشتیبان keystore | `D:\digibit-market\website\DevOps\keys\backups\digibit-android-release-20261218.jks` |
| Alias | `digibit-release` |
| الگوریتم | RSA 4096، PKCS12، اعتبار ۱۰٬۰۰۰ روز |
| اثر انگشت SHA-256 گواهی | `85:5B:0E:7B:10:83:8F:AD:AF:87:13:A1:9E:17:1A:0D:53:D1:11:8F:56:63:A1:4C:7A:18:04:91:DF:8E:5F:97` |
| رمزها | در `access.env` زیر کلیدهای `ANDROID_KEYSTORE_PASSWORD` و `ANDROID_KEY_PASSWORD` |

- هر دو پوشه `keys/` و فایل `access.env` در `.gitignore` ریپوی DevOps هستند و نباید در گیت، چت، لاگ یا آرتیفکت اپ بروند.
- رمز فعلی برای keystore و کلید یکی است (PKCS12 رمز جدا برای کلید نگه نمی‌دارد).
- پشتیبان در این ماشین (جدا از سرور production) نگهداری می‌شود؛ برای قاعده بکاپ، یک نسخه از آن را در محل خارج از این ماشین هم نگه دارید.

## آماده‌سازی محیط بیلد (ویندوز)

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
# مقادیر را از access.env بخوانید بدون اینکه در خروجی چاپ شوند
Get-Content "D:\digibit-market\website\DevOps\access.env" | ForEach-Object {
  if ($_ -match '^(ANDROID_[A-Z_]+)=(.*)$') { Set-Item -Path ("Env:" + $Matches[1]) -Value $Matches[2] }
}
```

کلیدهای لازم برای امضای بیلد release:

- `ANDROID_KEYSTORE_PATH`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

هیچ‌کدام در `local.properties`، `build.gradle.kts` یا ریپو ذخیره نمی‌شوند؛ بیلد از متغیرهای محیطی می‌خواند. اگر متغیرها نباشند، بیلد release بدون امضا می‌ماند و نباید توزیع شود.

## ساخت و بررسی

```powershell
cd D:\digibit-market\website\android
.\gradlew.bat test --no-daemon
.\gradlew.bat assembleDebug --no-daemon
.\gradlew.bat assembleProdRelease --no-daemon
.\gradlew.bat assembleStagingRelease --no-daemon
```

- خروجی release: `app\build\outputs\apk\prod\release\app-prod-release.apk` و `...\staging\release\app-staging-release.apk`.
- بررسی امضا با `apksigner` از build-tools 36:

```powershell
& "C:\Users\User\AppData\Local\Android\Sdk\build-tools\36.0.0\apksigner.bat" verify --print-certs app\build\outputs\apk\prod\release\app-prod-release.apk
```

اثر انگشت SHA-256 چاپ‌شده باید با اثر انگشت جدول بالا یکی باشد.

## انتشار در پنل مدیریت (دانلود مستقیم برای ادمین‌ها)

صفحه ورود پنل و نوار بالای پنل (در هر دو محیط production و staging) دکمه یا آیکون «دانلود اپلیکیشن اندروید» دارند. لینک همیشه به آدرس ثابت `/downloads/android/digibit-android-latest.apk` وصل است و نسخه را از `/downloads/android/latest.json` می‌خواند؛ بنابراین هر بار APK جدید منتشر شود، پنل بدون بیلد دوباره همان نسخه جدید را نشان می‌دهد.

پس از ساخت APKهای امضاشده، هر دو محیط را با یک فرمان به‌روز کنید:

```powershell
cd D:\digibit-market\website\DevOps
python scripts\publish-android-apk.py --prod backups\android\digibit-android-1.3.1-20261219.apk --staging backups\android\digibit-android-staging-1.3.1-20261219.apk
```

- اسکریپت نسخه و `versionCode` را با `aapt2` از APK می‌خواند (در صورت نبودن، مسیر را با `ANDROID_AAPT2` بدهید)، SHA-256 و حجم را در `latest.json` می‌نویسد و فایل‌ها را به‌صورت اتمیک در `/srv/digibit/downloads/android/prod/` و `/srv/digibit/downloads/android/staging/` جایگزین می‌کند.
- مسیرهای nginx این دو فایل در `nginx/digibit-admin.conf` و `nginx/digibit-admin-staging.conf` تعریف شده‌اند و فقط همین دو فایل را سرو می‌کنند (`Cache-Control: no-store` و برای APK هدر `Content-Disposition: attachment`).
- بررسی انتشار: `https://admin.digibitshop.ir/downloads/android/latest.json` و `https://admin.digibitshop.ir/downloads/android/digibit-android-latest.apk` (و همان دو مسیر روی `https://admin-staging.digibitshop.ir`). هش SHA-256 دانلودشده باید با `Get-FileHash` فایل APK یکی باشد.

## نسخه‌گذاری

- `versionCode` و `versionName` در `android/app/build.gradle.kts` تنظیم می‌شوند؛ هر انتشار باید `versionCode` بزرگ‌تر و changelog کوتاه در `android/README.md` داشته باشد.
- از نسخه ۱٫۲٫۰ اپ در شروع اجرا و با دکمه «بررسی به‌روزرسانی» در تنظیمات، فایل `latest.json` پنل همان محیط را می‌خواند؛ اگر `versionCode` منتشرشده در `publish-android-apk.py` از نسخه نصب‌شده بزرگ‌تر باشد، به کاربر دیالوگ نسخه جدید با لینک دریافت APK نشان داده می‌شود. پس فقط کافی است `versionCode` در بیلد جدید بزرگ‌تر باشد و APK با اسکریپت منتشر شود.
- نام آرتیفکت آرشیو توزیع: `digibit-android-<versionName>-<yyyymmdd>.apk` (بدون `latest`).
- بیلد staging برای تست داخلی با همان امضا ساخته می‌شود؛ APK قدیمی قبل از انتشار جدید در `DevOps/backups/android/` (خارج از گیت) نگه داشته شود.

## نصب و توزیع (APK مستقیم)

1. تست روی امولاتور یا گوشی: `adb install -r <apk>`؛ روی LDPlayer یا گوشی واقعی هر دو فاز ورود و پیام تست شود.
2. انتشار مستقیم: فایل امضاشده روی دامنه/رسانه امن قرار می‌گیرد و لینک مستقیم به ادمین‌ها داده می‌شود؛ نسخه staging فقط برای تست داخلی است.
3. اگر نسخه در بازار/مایکت منتشر شد، همین keystore استفاده می‌شود و متن زیر برای توضیح مجوزها آماده است:
   - `FOREGROUND_SERVICE_SPECIAL_USE`: «اپلیکیشن پشتیبانی دیجی‌بیت برای دریافت اعلان لحظه‌ای پیام‌های مشتریان و رویدادهای فروشگاه (تیکت، سفارش، تماس و ثبت‌نام) بدون سرویس FCM به اتصال پایدار پس‌زمینه نیاز دارد. سرویس فقط وقتی کاربر وارد شده و اعلان‌ها را فعال کرده اجرا می‌شود و با نوتیفیکیشن دائمی قابل قطع است.»
   - `POST_NOTIFICATIONS`: «برای نمایش اعلان پیام‌های جدید و رویدادهای فروشگاه با صدا و کلیک روی اعلان.»
4. وقتی اعلان‌ها یا سرویس توسط کاربر قطع شود، اپ همچنان در پیش‌زمینه کار می‌کند و اتصال سرویس از صفحه تنظیمات دوباره روشن می‌شود.

## بازیابی keystore از پشتیبان

1. مسیر `ANDROID_KEYSTORE_BACKUP_PATH` را در `access.env` بخوانید.
2. یک کپی موقت از پشتیبان بگیرید و اثر انگشت را بررسی کنید:

```powershell
$env:KS_PASS = (Get-Content "D:\digibit-market\website\DevOps\access.env" | Where-Object { $_ -match '^ANDROID_KEYSTORE_PASSWORD=' } | Select-Object -First 1) -replace '^ANDROID_KEYSTORE_PASSWORD=', ''
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -list -v -keystore "D:\digibit-market\website\DevOps\keys\backups\digibit-android-release-20261218.jks" -alias digibit-release -storepass:env KS_PASS
```

3. اثر انگشت SHA-256 باید با جدول یکی باشد (آزمایش بازیابی ۱۸ دسامبر ۲۰۲۶ روی کپی موقت انجام شد و یکی بود).
4. اگر keystore اصلی از بین رفت، فایل پشتیبان را در مسیر `ANDROID_KEYSTORE_PATH` کپی کنید و با آن بیلد release بگیرید؛ بعد از هر بازیابی، `assembleProdRelease` و `apksigner verify --print-certs` را اجرا کنید.
5. اگر پشتیبان هم از بین برود، دیگر نمی‌توان نسخه به‌روزرسانی روی نصب‌های قبلی منتشر کرد (تفاوت امضا باعث خطای نصب می‌شود)؛ فقط نصب تازه با کلید جدید ممکن است. پس هیچ‌وقت keystore را بازتولید یا جایگزین نکنید.

## rollback

- اپ: نسخه قبلی APK را نصب کنید (`adb install -r <previous_apk>`) یا لینک دانلود قبلی را برگردانید؛ نشست‌ها/توکن‌ها ممکن است بخواهند دوباره وارد شوند ولی داده چت روی سرور دست‌نخورده است.
- سرور: برای rollback بک‌اند/مایگریشن‌ها طبق `DevOps/server.md` عمل کنید؛ این راهنما فقط بخش اپ و امضاست.

## سابقه

- **۱۸ دسامبر ۲۰۲۶:** ساخت keystore و پشتیبان (اثر انگشت بالا)، ذخیره رمزها در `access.env`، تست بازیابی کپی پشتیبان با `keytool -list -v` و تطابق اثر انگشت.
- **۱۹ دسامبر ۲۰۲۶:** بیلد امضاشده `assembleProdRelease` و `assembleStagingRelease` از اپ (`main` ریپوی اندروید در `fca6f33`) با موفقیت ساخته شد؛ `apksigner verify --print-certs` اثر انگشت SHA-256 را `855b0e7b10838fadaf8713a19e171a0d53d1118f5663a14c7a180491df8e5f97` نشان داد که با اثر انگشت جدول یکی است. APK نهایی در `DevOps/backups/android/digibit-android-1.0.0-20261219.apk` و نسخه staging در `digibit-android-staging-1.0.0-20261219.apk` نگهداری می‌شود؛ روی LDPlayer اندروید ۹ نصب شد و صفحه ورود بدون خطا باز شد.
- **۱۹ دسامبر ۲۰۲۶ (انتشار در پنل، `bbf34d1-20261219`):** دانلود اپلیکیشن اندروید به صفحه ورود و نوار بالای پنل اضافه شد؛ مسیرهای `/downloads/android/latest.json` و `/downloads/android/digibit-android-latest.apk` در nginx هر دو پنل ساخته شدند و اسکریپت `scripts/publish-android-apk.py` نسخه ۱٫۱٫۰ را برای prod و staging منتشر کرد. از این به بعد هر انتشار APK فقط با اجرای همان اسکریپت در پنل هر دو محیط به‌روز می‌شود و نیازی به بیلد دوباره پنل نیست.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۱٫۰):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `1995213` (versionName `1.1.0`، versionCode `2`) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی `85:5b:0e:7b:10:83:8f:ad:af:87:13:a1:9e:17:1a:0d:53:d1:11:8f:56:63:a1:4c:7a:18:04:91:df:8e:5f:97` را تأیید کرد. APKها در `DevOps/backups/android/digibit-android-1.1.0-20261219.apk` (SHA-256 `27692AB7C8871FB65640F7AF286FB490B19BE355BAC9A09B8CC74BB7C289D377`) و `digibit-android-staging-1.1.0-20261219.apk` (SHA-256 `326D0A40EC0A1712FF2CFFC2C6A1AB14EE9A9BE56FFD8773ED5261175400B582`) نگهداری می‌شوند و APKهای ۱٫۰٫۰ برای rollback باقی مانده‌اند. روی LDPlayer اندروید ۹: اسموک staging شامل ورود، گفتگوها، لیست و جزئیات تیکت، پاسخ واقعی تیکت و حالت خالی تماس‌ها، و روی production باز شدن صفحه ورود با برچسب محیط تولید تأیید شد؛ JVM **۴۴۰/۴۴۰** و Instrumentation **۲۶/۲۶** سبز بود. تست حسگر واقعی اثر انگشت و برنامه ایمیل/شماره‌گیر در `QA-003` ثبت شد.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۲٫۰):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `74235c0` (versionName `1.2.0`، versionCode `3`) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی `855b0e7b10838fadaf8713a19e171a0d53d1118f5663a14c7a180491df8e5f97` را تأیید کرد. APKها در `DevOps/backups/android/digibit-android-1.2.0-20261219.apk` (SHA-256 `6194E8AE95AD7761ED338F465EAC0BF430ED248C39218A1C8E2858DBE3CA4165`) و `digibit-android-staging-1.2.0-20261219.apk` (SHA-256 `7AF26F9CB65B24A46B27BE2C9A0FB9C4008FAA2FD66E6FDCF809AA52D62C36E4`) نگهداری می‌شوند و APKهای ۱٫۰٫۰ و ۱٫۱٫۰ برای rollback باقی مانده‌اند. انتشار در پنل هر دو محیط انجام شد و بررسی HTTPS نسخه ۱٫۲٫۰ (versionCode ۳) و هش APK را تأیید کرد. روی LDPlayer اندروید ۹: صفحه ورود تیره بدون کادر سیاه و با دکمه نمایش رمز، ذخیره زنگ دلخواه در بخش «صدای اعلان‌ها»، بررسی دستی «آخرین نسخه»، باز شدن صفحه مجوز باتری، ورود APK ریلیز staging به فهرست گفتگوها و باز شدن صفحه ورود APK ریلیز prod بررسی شد؛ JVM **۴۷۸/۴۷۸** و Instrumentation **۳۱/۳۱** سبز بود. تست‌های زنده انتقال SuperAdmin از production روی دستگاه و دیالوگ نسخه جدید با manifest بالاتر در `QA-004` ثبت شدند.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۲٫۱):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `a9755d3` (شامل فیکس `a0cdc6d`، versionName `1.2.1`، versionCode `4`) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی `855b0e7b10838fadaf8713a19e171a0d53d1118f5663a14c7a180491df8e5f97` را تأیید کرد. APKها در `DevOps/backups/android/digibit-android-1.2.1-20261219.apk` (SHA-256 `A7295D2542A9741DCB0D94181C0A5C87BC0CFC8DB4F0C57C920D115838B8BCEF`) و `digibit-android-staging-1.2.1-20261219.apk` (SHA-256 `39AD2E0921943ADD8EB925B4F35C5EA0F32E71604BF6A924618445A62C182290`) نگهداری می‌شوند و APKهای ۱٫۰٫۰، ۱٫۱٫۰ و ۱٫۲٫۰ برای rollback باقی مانده‌اند. ابتدا staging و سپس production با `publish-android-apk.py` منتشر شدند و بررسی HTTPS نسخه ۱٫۲٫۱ (versionCode ۴)، حجم و هش APK را در هر دو دامنه تأیید کرد؛ JVM **۴۸۴/۴۸۴** و `verifyNoForbiddenDependencies` سبز بود. اسموک روی دستگاه به دلیل نبود گوشی/امولاتور متصل انجام نشد و در `QA-006` ثبت است.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۲٫۲):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `94006b8` (versionName `1.2.2`، versionCode `5`، R8 و shrink فعال) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی را تأیید کرد و حجم APK به ۲٬۴۳۰٬۲۹۲ بایت (dex حدود ۲٫۹۳ مگابایت) رسید. APKها در `DevOps/backups/android/digibit-android-1.2.2-20261219.apk` (SHA-256 `2AD75763EB980D601BC7E90B4D71D5D502C2C50B800FC0BE5006DBE729DF5C8F`) و `digibit-android-staging-1.2.2-20261219.apk` (SHA-256 `25490F7AA8E1A31CED34ED7A4724628B6C0023F44834CEE2D60D0FF0A8124AAF`) نگهداری می‌شوند. ابتدا staging و سپس production منتشر شدند و بررسی HTTPS نسخه ۱٫۲٫۲ (versionCode ۵)، حجم و SHA-256 را در هر دو دامنه تأیید کرد؛ JVM **۴۹۲/۴۹۲** و `verifyNoForbiddenDependencies` سبز بود. اسموک LDPlayer API 28: اجرای بدون کرش هر دو APK و نمایش دیالوگ آپدیت ۱٫۲٫۲ روی ۱٫۲٫۱ تأیید شد؛ تست کامل دانلود و نصب داخل اپ در `QA-007` برای انتشار بعدی ثبت است.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۲٫۳):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `3f2cc0b` (versionName `1.2.3`، versionCode `6`) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی را تأیید کرد. APKها در `DevOps/backups/android/digibit-android-1.2.3-20261219.apk` (SHA-256 `4653F714ECAC0EAD0F1A5C1431C4DB7AC6BB42ED30219C2C9FDE454465FA0E37`) و `digibit-android-staging-1.2.3-20261219.apk` (SHA-256 `5DD267F366476FD8D075BA1BD4CC500CE4F5B6F3442ED71E78A3A982FEDB8AC3`) نگهداری می‌شوند. ابتدا staging و سپس production منتشر شدند و `latest.json` هر دو دامنه نسخه ۱٫۲٫۳ (versionCode ۶) و SHA-256 درست را نشان می‌دهد؛ JVM **۴۹۲/۴۹۲** و `verifyNoForbiddenDependencies` سبز بود. تست گوشی واقعی Samsung SM-G781B (Android 13): زمان نصب با adb برای ۱٫۲٫۱ برابر ۲۱٬۱۷۱ms و برای ۱٫۲٫۳ برابر ۲٬۴۴۶ms؛ هر دو APK بدون کرش باز شدند؛ آپدیت داخل اپ با manifest موقت staging نسخه ۷ روی ۱٫۲٫۳ دانلود زیر یک ثانیه، تأیید حجم/SHA-256، باز شدن صفحه اجازه نصب و سپس `PackageInstallerActivity` مستقیم بدون منوی «Open with» را تأیید کرد. نصب‌کننده گرافیکی روی گوشی به دلیل بررسی آنلاین Play Protect (`com.google.android.verifier`) روی «Installing…» می‌ماند؛ با `adb install -r` همان APK در ۲٫۴ ثانیه نصب می‌شود و راه‌حل کاربر خاموش کردن موقت Play Protect یا نصب با adb است.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۳٫۰):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `0fe4007` (شامل `b62ea74` حذف گفتگو و `8a738a1` اعلان تک‌بار سفارش، versionName `1.3.0`، versionCode `7`) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی را تأیید کرد. APKها در `DevOps/backups/android/digibit-android-1.3.0-20261219.apk` (SHA-256 `C9A3580FD390B6A5EAC0F4159863136EC6056AE18C2D54AE59637EC212E7D9B4`) و `digibit-android-staging-1.3.0-20261219.apk` (SHA-256 `F2D11AA94A35F4260DC2C3EB2B4F1054209F452762D99205C14C86A4C3E03DC5`) نگهداری می‌شوند. ابتدا staging و سپس production منتشر شدند و `latest.json` هر دو دامنه نسخه ۱٫۳٫۰ (versionCode ۷)، حجم ۲٬۴۴۶٬۶۸۰ بایت و SHA-256 درست را نشان می‌دهد؛ JVM **۴۹۶/۴۹۶** و `verifyNoForbiddenDependencies` سبز بود. تست گوشی واقعی در این انتشار انجام نشد چون گوشی متصل نبود؛ برای کارکرد کامل حذف گفتگو و اعلان تک‌بار سفارش، استقرار بک‌اند `f800bba` و پنل `5d174ae` هم لازم است.
- **۱۹ دسامبر ۲۰۲۶ (نسخه ۱٫۳٫۱):** بیلدهای امضاشده prod و staging از main ریپوی اندروید `0720e22` (شامل `4a909a0` حالت انتخاب با لانگ‌تاچ، versionName `1.3.1`، versionCode `8`) ساخته شدند؛ `apksigner` همان اثر انگشت گواهی را تأیید کرد. APKها در `DevOps/backups/android/digibit-android-1.3.1-20261219.apk` (SHA-256 `BDE4AC71AD1224A11F87CF0FF5A6E187EEB4CB18A3CCBD169D678E9C80A2F060`) و `digibit-android-staging-1.3.1-20261219.apk` (SHA-256 `0AB31CE4C8CD318773F176FE10CC29597904F42594BA66C51786460D752F88B1`) نگهداری می‌شوند. ابتدا staging و سپس production منتشر شدند و `latest.json` هر دو دامنه نسخه ۱٫۳٫۱ (versionCode ۸)، حجم ۲٬۴۴۶٬۶۷۶ بایت و SHA-256 درست را نشان می‌دهد؛ JVM **۴۹۶/۴۹۶** سبز بود. بک‌اند `9409ecf-20261219` و پنل `5d174ae-20261219` هم در همین روز روی staging و production مستقر شدند و مسیرهای حذف گفتگو بدون احراز هویت `401` (نه `405`) برمی‌گردانند.
