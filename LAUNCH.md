# Inkwell launch checklist

## Settings on the live backend
- [ ] NODE_ENV is production
- [ ] DATABASE_URL points to the live database
- [ ] JWT_SECRET is long, random and used nowhere else
- [ ] FRONTEND_URL and ALLOWED_ORIGINS are the live website address
- [ ] SUPER_ADMIN_EMAIL is your own address
- [ ] PAYSTACK_SECRET_KEY is the live key and PAYMENTS_SANDBOX is false
- [ ] RESEND_API_KEY and MAIL_FROM send real email
- [ ] CLOUDINARY settings are filled in

## Settings on the live website
- [ ] NEXT_PUBLIC_API_URL is the live API address
- [ ] NEXT_PUBLIC_SITE_URL is the live website address

## Before opening
- [ ] Database tables are up to date
- [ ] A backup has been made (scripts/backup.ps1) and a restore has been tried
- [ ] Paystack dashboard has the live webhook address
- [ ] Register, verify email, reset password all work
- [ ] One real small payment works
- [ ] Publish a story and read it on a phone
- [ ] Terms and privacy text checked, support email is real
