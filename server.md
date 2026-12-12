# سرور دیجی‌بیت

## دسترسی

| مورد | مقدار |
|---|---|
| IP | `5.160.246.41` |
| پورت SSH | `22` |
| کاربر | `root` |
| کلید SSH | `keys/digibit_ed25519` (رمز SSH حالا غیرفعال است) |
| رمز root | فقط برای کنسول/ریکاوری در `access.env` |
| دامنه | هنوز تنظیم نشده |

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

## وضعیت امنیتی

- [x] آپدیت کامل سیستم (388 پکیج، ری‌استارت انجام شد)
- [x] ورود فقط با کلید SSH — `PasswordAuthentication no`
- [x] ورود root فقط با کلید — `PermitRootLogin prohibit-password`
- [x] فایروال UFW: ورودی‌ها بسته، خروجی باز، فقط پورت 22
- [x] fail2ban: ۵ تلاش ناموفق در ۱۰ دقیقه ← ۱ ساعت بلاک
- [x] آپدیت خودکار امنیتی (unattended-upgrades)
- [x] رمز root عوض شد (رمز اولیه ارائه‌دهنده باطل است)
- [x] cloud-init غیرفعال است و کانفیگ SSH را بازنویسی نمی‌کند

هشدار: همین دقایق اول، fail2ban یک IP مهاجم (77.239.124.67) را بلاک کرد. سرور زیر حمله brute-force است؛ به همین دلیل ورود با رمز بسته شد.

## کارهای باقی‌مانده (وقت دیپلوی)

- نصب Docker، nginx و certbot (اندازه‌گیری ۱۲ دسامبر: هیچ‌کدام نصب نیست)
- باز کردن 80/443 وقتی سرویس وب بالا آمد
- swap: فقط ۱۲۸MB است؛ ۲GB لازم است
- کاربر غیر-root با sudo (اختیاری)
- ساخت `/srv/digibit` و اسکریپت‌های `deploy.sh` / `backup.sh` طبق `docs/DEPLOYMENT-MAP.md`

## ابزارها

| فایل | کار |
|---|---|
| `scripts/remote.py` | اجرای دستور روی سرور: `python DevOps\scripts\remote.py "uname -a"` |
| `scripts/remote.py @file.sh` | اجرای اسکریپت محلی روی سرور |
| `scripts/initial-hardening.sh` | فایروال + fail2ban + آپدیت خودکار + SSH |
| `scripts/disable-password-login.sh` | بستن ورود با رمز |
| `scripts/rotate-root-password.sh` | تغییر رمز root |
| `docs/DEPLOYMENT-MAP.md` | نقشه دیپلوی: چه چیزی، کجا، کدام پورت، چطور برگردد |
| `docs/adr/0001-deployment-topology.md` | تصمیم توپولوژی و گزینه‌های ردشده |
