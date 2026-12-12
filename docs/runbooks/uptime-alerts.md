# رانبوک هشدار آپتایم — UptimeRobot

این رانبوک فقط به یک هشدار وصل است: ایمیل UptimeRobot روی `https://digibitshop.ir/health/live`.

| مورد | مقدار |
|---|---|
| گیرنده | `digibitshop.ir@gmail.com` |
| بازه چک | هر ۵ دقیقه، از چند لوکیشن بیرون ایران |
| یعنی «سالم» | پاسخ ۲۰۰ روی `/health/live` (nginx + اسلات فعال API) |
| هشدار | ایمیل «Down» بعد از چند چک ناموفق پیاپی؛ ایمیل «Up» یعنی برگشت |

## 1) اول از دید کاربر تأیید کن

```bash
python DevOps\scripts\remote.py "curl -sS -o /dev/null -w '%{http_code}\n' https://digibitshop.ir/health/live"
```

- **غیر ۲۰۰** → سایت واقعاً قطع است. **S1**: دیپلوی را متوقف کن، به کاربر بگو، سراغ بخش ۲ برو.
- **۲۰۰** → احتمالاً فقط مسیر مانیتور مشکل دارد؛ بخش ۴. تا وقتی دلیل معلوم نشود، هشدار را خاموش نکن.

## 2) سرور کجاست

```bash
python DevOps\scripts\remote.py "systemctl --no-pager status 'digibit-web@*' digibit-worker nginx | grep -E 'Active|Loaded|Failed'"
python DevOps\scripts\remote.py "df -h /; free -m | head -2; tail -5 /srv/digibit/data/watchdog.log"
python DevOps\scripts\remote.py "grep -oE '127\.0\.0\.1:[0-9]+' /etc/nginx/conf.d/digibit-upstream.conf; journalctl -u 'digibit-web@*' -n 30 --no-pager"
```

| نشانه | معنی | اقدام |
|---|---|---|
| `nginx` یا هر دو اسلات `failed` | همان قطعی S1 | `systemctl restart nginx` · `systemctl restart digibit-web@<slot>` |
| یک اسلات `failed`، دیگری فعال | ترافیک روی اسلات خراب | `python DevOps\scripts\remote.py @DevOps\scripts\switch-api.sh green` (یا `blue`) — بدون دیپلوی |
| `disk 100%` | دیسک پر، app نمی‌نویسد | `docs/DEPLOYMENT-MAP.md` بخش ۱۱؛ بعد از تأیید، بکاپ و لاگ قدیمی را پاک کن |
| `memory …MB` کم / OOM در journal | کمبود RAM | `systemctl restart digibit-worker`؛ بررسی لیک |
| گواهی منقضی | TLS | `python DevOps\scripts\remote.py "certbot renew --dry-run"` |

## 3) برگشت

بعد از هر اقدام، همان چک بخش ۱ باید ۲۰۰ بدهد و ایمیل «Up» بیاید (تا ۵ دقیقه). برای برگشت نسخه:
`docs/DEPLOYMENT-MAP.md` بخش ۹. اگر چک محلی ۲۰۰ است ولی بیرون ۲۰۰ نیست، مشکل شبکه/فیلترینگ است، نه سرور.

پروب واقعی UptimeRobot در سرور:

```bash
python DevOps\scripts\remote.py "grep 'UptimeRobot' /var/log/nginx/digibit-store.access.log | tail -4"
```

اگر جفت `HEAD` ۴۰۴ و `GET` ۲۰۰ دیدی، مانیتور سالم است و هشدارت مربوط به چیز دیگری است.

## 4) مانیتور «DOWN» است ولی سایت بالاست

حالت‌های شناخته‌شده:

- **HEAD به `/health/live` مقدار ۴۰۴ می‌دهد.** UptimeRobot اول HEAD می‌فرستد و بعد از شکست،
  خودش با GET دوباره امتحان می‌کند؛ برای همین مانیتور سالم است. تغییر HTTP method فقط در پلن
  PRO است؛ اگر چک دستی می‌کنی، GET بزن.
- **DNS یا دسترسی از بیرون ایران بسته شده** → با نود بیرونی تست کن، نه با مرورگر خودت.
- **پاسخ ۲۰۰ ولی به‌کندی** → timeout مانیتور؛ `docs/DEPLOYMENT-MAP.md` بخش ۱۲ را ببین.

## 5) خاموش کردن مانیتور

فقط برای کار برنامه‌ریزی‌شده (دیپلوی بزرگ، تعمیر سرور): در داشبورد UptimeRobot یک **Maintenance Window** بساز؛ مانیتور را Pause نکن و هشدار را حذف نکن. برای خاموشی بی‌برنامه، §11 در `AGENTS.md` (هشدار را خفه نکن، علت را پیدا کن).

## 6) از نو ساختن

حساب از راه ایمیل بازیابی می‌شود (`digibitshop.ir@gmail.com` → Forgot password). مانیتور را دوباره نساز مگر حساب از دست برود:

```bash
python DevOps\scripts\provision-uptime-monitor.py
```

بعد از اجرا، ایمیل activation روی همان آدرس می‌آید و باید تأیید شود.
