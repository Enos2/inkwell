<!-- Project: Inkwell -->
<!-- Location: DEPLOY.md (main inkwell folder) -->
<!-- Purpose: Step-by-step guide to putting the Inkwell backend online, and a launch checklist. -->

# Deploying the Inkwell backend

Do these in order. Nothing here costs money to start, but check each service's current free-plan limits before you rely on them.

## 1. Make a separate production database
Never launch on the database you test with. In Neon, create a new database or branch called `inkwell-production` (pooling OFF, so the connection string has no `-pooler`). Keep its connection string private.

Fill it with the tables and starting data from your computer. The shell setting below only lasts for this one window and overrides `.env`:

```
cd backend
$env:DATABASE_URL = "PASTE_THE_PRODUCTION_STRING_HERE"
npx prisma db push
npm run seed
Remove-Item Env:DATABASE_URL
```

Check that the host name printed by `db push` is the PRODUCTION one before you accept anything.

## 2. Put the code on GitHub
Commit and push your project as usual. `.env` must never be uploaded (the root `.gitignore` blocks it).

## 3. Create the service on Render
1. In Render choose **New**, then **Blueprint**, and pick your GitHub repo. It reads `render.yaml`.
2. Fill in the secrets Render asks for:
   - `DATABASE_URL`: the production string.
   - `SUPER_ADMIN_EMAIL`: the email YOU will register with.
   - `FRONTEND_URL`: your website address, starting with `https://` (use a placeholder until the website exists).
   - Leave the rest empty for now.
3. Wait for the first deploy, then open these in your browser:
   - `https://YOUR-SERVICE.onrender.com/api/health` should say ok.
   - `https://YOUR-SERVICE.onrender.com/api/health/ready` should say ready (this one checks the database).

Free web services on Render are known to go to sleep when nobody uses them, so the first request after a pause is slow. Check Render's current free plan terms.

## 4. Register the Super Admin FIRST
Before anyone else can, register with exactly the email you put in `SUPER_ADMIN_EMAIL`. The first account with that email becomes the Super Admin. Do this right after the first deploy.

## 5. Connect the other services (when you are ready)
- **Payments (Paystack):** put the LIVE secret key in `PAYSTACK_SECRET_KEY`, and in the Paystack dashboard set the webhook address to `https://YOUR-SERVICE.onrender.com/api/webhooks/paystack`. Check Paystack's current requirements for going live in Kenya.
- **Email (Resend):** verify your own domain, then set `RESEND_API_KEY` and `MAIL_FROM`. Until then emails only reach your own Resend account email.
- **Images (Cloudinary):** set the three `CLOUDINARY_` values. Create a signed upload preset that limits file types and size, and put its name in `CLOUDINARY_UPLOAD_PRESET`.

## 6. Cookies and your website address
If the website and the backend are on different sites (for example a vercel.app address and an onrender.com address), some browsers block the login cookie. The reliable fix is to put both under one domain you own, for example `www.yourdomain` for the website and `api.yourdomain` for the backend. The mobile app is not affected, because it sends the token in a header.

## Launch checklist
- [ ] Production database is separate from the test one
- [ ] `NODE_ENV` is `production` and `PAYMENTS_SANDBOX` is not set
- [ ] Super Admin registered first, with the right email
- [ ] `/api/health/ready` says ready
- [ ] `FRONTEND_URL` is the real `https://` website address
- [ ] Paystack live key and webhook address set, one real payment tested and refunded
- [ ] Resend domain verified, a real password reset email received
- [ ] Cloudinary upload preset limits types and size
- [ ] A terms of use and a privacy policy exist on the website
- [ ] You know how to switch maintenance mode on (`PUT /api/admin/site/maintenance`)

## Not set up yet (be honest with yourself before launch)
- **Database migrations.** Until they are set up, use `npx prisma db push` only to ADD things to the production database, and never remove or rename a column there. Ask for the migration setup before your first real update.
- **Backups.** Find out what your database provider restores for free, and how far back.
- **Monitoring.** Only the Render log exists. Nothing alerts you when the site is down.
- **Co-authors, live (real-time) updates and API documentation** are not built yet.

<!-- Location: DEPLOY.md (main inkwell folder) -->
<!-- End of file: DEPLOY.md -->