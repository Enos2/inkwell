# Inkwell launch checklist

DEPLOY.md explains how to deploy. This is what to tick off.

## Settings on the live backend (Render)
- [ ] NODE_ENV is production
- [ ] DATABASE_URL points to the live database
- [ ] JWT_SECRET exists (Render generates it)
- [ ] FRONTEND_URL is the live website address, starting with https://
- [ ] CORS_ORIGINS lists any extra website addresses (leave empty if none)
- [ ] SUPER_ADMIN_EMAIL is your own address
- [ ] PAYSTACK_SECRET_KEY is the live key
- [ ] RESEND_API_KEY and MAIL_FROM send real email
- [ ] CLOUDINARY settings are filled in

## Settings on the live website
- [ ] NEXT_PUBLIC_API_URL is the live API address, ending in /api
- [ ] NEXT_PUBLIC_SITE_URL is the live website address

## Before opening
- [ ] `npx prisma db push` has been run against the live database (the reading list tables are new)
- [ ] A live backup has been made with scripts/backup.ps1 and a restore has been tried
- [ ] Paystack dashboard has the live webhook address
- [ ] Register, verify email and reset password all work
- [ ] One real small payment works
- [ ] Publish a story, add it to a reading list and read it on a phone
- [ ] Terms and privacy text checked
- [ ] frontend/src/lib/site.ts has your real support email
