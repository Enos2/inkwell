<!-- Project: Inkwell -->
<!-- Location: API.md (main inkwell folder) -->
<!-- Purpose: The list of every backend address, who can use it, and what to send. Written for building the website and the mobile app. -->

# Inkwell API

All addresses start with `/api`. Example: `http://localhost:4000/api/stories`.

## How it works

- **Sending data:** use JSON (`Content-Type: application/json`).
- **Logging in:** `POST /auth/login` returns `{ user, token }` and also sets a cookie named `inkwell_token`. The website can rely on the cookie. A mobile app sends the token in a header: `Authorization: Bearer TOKEN`. Tokens last 30 days.
- **Errors** look like `{ "error": "Message you can show" }`. Bad input gives status 400 with `{ "error": "...", "details": [{ "field", "message" }] }`.
- **Status numbers:** 200 OK, 201 created, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict (already exists), 413 too large, 429 too many requests, 503 maintenance or a service not set up.
- **Lists** use `?page=1&limit=20` and answer with `{ ..., page, limit, total }`.
- **Money** is in whole US dollar cents (`500` means $5.00). Readers can also pay in KES.
- **Dates** are ISO text, for example `2026-12-01T09:00:00Z`.
- **Maintenance mode:** when it is on, everything except `/site`, `/auth` and `/health` answers 503 `{ error, maintenance: true }` for non-admins.
- **Who** means: *anyone* (no login), *login* (any logged-in person), *writer* (approved writer), *admin* (needs the named ability), *Super Admin*.

## Live updates (instant notifications and messages)

Open `GET /live` once (it needs a login) and keep it open. In a browser:

```js
const events = new EventSource("http://localhost:4000/api/live", { withCredentials: true });
events.addEventListener("notification", (e) => console.log(JSON.parse(e.data)));
events.addEventListener("message", (e) => console.log(JSON.parse(e.data)));
```

Events: `ready`, `notification` (`{ id?, type, message, link }`), `message` (`{ conversationId, message }`). A connection ends after 30 minutes and the browser reconnects by itself. `EventSource` cannot send an Authorization header, so the mobile app should use a fetch-based stream reader.

## Accounts

| Method | Address | Who | Body / notes |
|---|---|---|---|
| POST | `/auth/register` | anyone | `{ email, username, displayName, password }` |
| POST | `/auth/login` | anyone | `{ email, password }` |
| GET | `/auth/me` | login | `{ user, permissions }` |
| POST | `/auth/logout` | anyone | clears the cookie |
| POST | `/account/forgot-password` | anyone | `{ email }` |
| POST | `/account/reset-password` | anyone | `{ token, password }` |
| POST | `/account/verify-email` | anyone | `{ token }` |
| POST | `/account/resend-verification` | login | |
| POST | `/account/change-password` | login | `{ currentPassword, newPassword }`, returns a fresh `token` |
| POST | `/account/logout-everywhere` | login | returns a fresh `token` |
| POST | `/account/delete` | login | `{ password }` |
| GET | `/users/me` | login | your profile |
| PATCH | `/users/me` | login | any of `displayName, bio, avatarUrl, country` |
| PUT | `/users/me/social-links` | login | `{ links: [{ platform, url }] }` (platforms: instagram, x, youtube, tiktok, facebook, threads, github, linkedin, website) |
| GET | `/users/:username` | anyone | public profile with counts |
| GET | `/preferences/reader` | login | theme, fontSize, fontFamily, lineHeight, textAlign, pageWidth, showMature, language |
| PUT | `/preferences/reader` | login | any of those settings |

## Writing

| Method | Address | Who | Body / notes |
|---|---|---|---|
| POST | `/writer/apply` | login | apply to become a writer |
| GET | `/stories` | anyone | `?page&limit&tag&language&author&q&sort=new\|popular&mature=true` |
| GET | `/stories/mine` | login | your stories including drafts |
| GET | `/stories/:slug` | anyone | story and its chapter list |
| GET | `/stories/:slug/chapters/:number` | anyone | read a chapter (counts one view per reader per day) |
| POST | `/stories` | writer | `{ title, synopsis?, coverUrl?, language?, isMature?, kind?, tags? }` |
| PATCH | `/stories/:storyId` | the writer | same fields, send only what changes |
| DELETE | `/stories/:storyId` | the writer, or admin `DELETE_STORIES` | |
| POST | `/stories/:storyId/publish` | the writer | needs one published chapter |
| POST | `/stories/:storyId/unpublish` | the writer | |
| POST | `/stories/:storyId/chapters` | writer or co-author | `{ title, content, videoUrl?, isMembersOnly?, status?, scheduledAt? }` (status DRAFT, PUBLISHED or SCHEDULED) |
| PATCH | `/chapters/:chapterId` | writer or co-author | |
| DELETE | `/chapters/:chapterId` | writer or co-author | |
| GET | `/tags` | anyone | popular tags |
| GET | `/featured` | anyone | featured stories |
| GET | `/series/mine` | login | |
| GET | `/series/author/:username` | anyone | |
| GET | `/series/:slug` | anyone | a series with its stories |
| POST | `/series` | writer | `{ title, description?, coverUrl? }` |
| PATCH / DELETE | `/series/:seriesId` | the writer | |
| PUT / DELETE | `/series/:seriesId/stories/:storyId` | the writer | PUT body `{ order? }` |
| GET | `/collaborations/public/:slug` | anyone | co-authors of a published story |
| GET | `/collaborations/invitations` | login | your pending invitations |
| GET | `/collaborations/mine` | login | stories you co-write |
| GET | `/collaborations/stories/:storyId` | writer or co-author | |
| POST | `/collaborations/stories/:storyId/invite` | the writer | `{ username }` |
| DELETE | `/collaborations/stories/:storyId/members/:userId` | the writer | remove a co-author |
| POST | `/collaborations/:collaborationId/accept` or `/decline` or `/leave` | the invited writer | |
| GET | `/challenges` | anyone | `?status=active\|upcoming\|past` |
| GET | `/challenges/:slug` | anyone | with published entries |
| POST | `/challenges/:slug/entries` | writer | `{ storyId }` (max 3) |
| DELETE | `/challenges/:slug/entries/:storyId` | writer | |

## Reading and discovery

| Method | Address | Who | Body / notes |
|---|---|---|---|
| GET | `/search` | anyone | `?q=...&type=all\|stories\|writers\|tags&limit&mature` |
| GET | `/discover/trending` | anyone | `?days=7&limit` |
| GET | `/discover/latest` | anyone | newest chapters |
| GET | `/discover/recommended` | anyone | personal when logged in |
| GET | `/discover/similar/:slug` | anyone | |
| GET | `/library` | login | |
| PUT / DELETE | `/library/:storyId` | login | add or remove |
| PUT | `/progress` | login | `{ storyId, chapterId, position }` (0 to 1) |
| GET | `/progress` | login | continue reading |
| GET | `/progress/:storyId` | login | |
| GET | `/engagement/me` | login | reading streak and all badges |
| GET | `/engagement/users/:username/badges` | anyone | |

## Social

| Method | Address | Who | Body / notes |
|---|---|---|---|
| PUT / DELETE | `/likes/stories/:storyId` | login | like or unlike |
| PUT / DELETE | `/likes/comments/:commentId` | login | |
| GET | `/comments` | anyone | `?storyId=&chapterId=&paragraphIndex=&page&limit` |
| GET | `/comments/:commentId/replies` | anyone | |
| POST | `/comments` | login | `{ storyId, chapterId?, parentId?, paragraphIndex?, body }` |
| PATCH / DELETE | `/comments/:commentId` | the author | PATCH `{ body }` |
| POST | `/comments/:commentId/hide` or `/unhide` | admin `HIDE_COMMENTS` | |
| PUT / DELETE | `/follows/:userId` | login | follow or unfollow |
| GET | `/follows/:username/followers` or `/following` | anyone | |
| GET | `/feed` | login | new chapters from writers you follow |
| GET | `/notifications` | login | `?unread=true&page&limit` |
| GET | `/notifications/unread-count` | login | |
| POST | `/notifications/read-all` or `/:notificationId/read` | login | |
| GET | `/messages/conversations` | login | |
| POST | `/messages/send` | login | `{ username, body }` |
| GET | `/messages/conversations/:conversationId` | login | marks as read |
| POST | `/messages/conversations/:conversationId/messages` | login | `{ body }` |
| POST | `/messages/conversations/:conversationId/read` | login | |
| GET | `/messages/unread-count` | login | |
| DELETE | `/messages/:messageId` | the sender | |
| GET | `/blocks` | login | |
| PUT / DELETE | `/blocks/:userId` | login | block or unblock |
| POST | `/reports` | login | `{ targetType: STORY\|CHAPTER\|COMMENT\|USER, targetId, category, details? }` (categories: SPAM, HARASSMENT, HATE, SEXUAL_CONTENT, VIOLENCE, COPYRIGHT, SCAM, OTHER) |
| GET | `/reports/mine` | login | |

## Money

| Method | Address | Who | Body / notes |
|---|---|---|---|
| GET | `/payments/config` | anyone | currencies, gifts, Premium price |
| POST | `/payments/tip` | login | `{ username, amountCents, currency, message? }` |
| POST | `/payments/gift` | login | `{ username, giftTypeId, quantity?, storyId?, currency }` |
| POST | `/payments/membership` | login | `{ tierId, currency }` |
| POST | `/payments/premium` | login | `{ currency }` |
| GET | `/payments/verify/:reference` | login | call when the reader returns from the payment page |
| GET | `/payments/mine` | login | |
| GET | `/memberships/writers/:username/tiers` | anyone | |
| GET | `/memberships/mine` or `/my-tiers` | login | |
| POST / PATCH | `/memberships/tiers` or `/tiers/:tierId` | writer | `{ name, description?, priceCents }` |
| GET | `/wallet` | login | balance |
| GET | `/wallet/ledger` or `/wallet/payouts` | login | |
| POST | `/wallet/payouts` | writer | `{ amountCents, method: MPESA\|BANK_TRANSFER\|PAYPAL\|OTHER, details }` |
| POST | `/webhooks/paystack` | Paystack only | signed by Paystack |
| GET | `/ads` | anyone | `?placement=TOP_BANNER\|SIDEBAR\|BETWEEN_CHAPTERS\|UNDER_POST&country&tags&limit` |
| POST | `/ads/:adId/view` | anyone | count a view |
| GET | `/ads/:adId/click` | anyone | counts a click, then redirects |

## Creators

| Method | Address | Who | Body / notes |
|---|---|---|---|
| GET | `/creator/analytics` | writer | `?days=30` (7 to 90) |
| GET | `/creator/stories/:storyId/analytics` | the writer | |
| POST | `/uploads/sign` | login | `{ purpose: AVATAR\|COVER\|AD }`, returns signed fields for Cloudinary |

## Site

| Method | Address | Who | Body / notes |
|---|---|---|---|
| GET | `/health` | anyone | is the server running |
| GET | `/health/ready` | anyone | is the database working too |
| GET | `/site/status` | anyone | `{ maintenance, announcement }` |
| GET | `/live` | login | live stream (see above) |

## Admin

| Method | Address | Who | Body / notes |
|---|---|---|---|
| GET | `/admin/permissions` | any admin | all abilities and rank defaults |
| GET | `/admin/logs` | admin `VIEW_ACTIVITY_LOG` | `?page&limit` |
| GET | `/admin/dashboard` | admin `VIEW_ADMIN_PANEL` | site numbers (money only for Super Admin) |
| GET | `/admin/directory/users/:userId` | admin `VIEW_ADMIN_PANEL` | |
| GET | `/admin/directory/stories` | admin `VIEW_ADMIN_PANEL` | `?status&q&authorId&featured` |
| GET / POST | `/admin/admins` | Super Admin | POST `{ username, rank }` |
| PATCH | `/admin/admins/:userId/rank` | Super Admin | `{ rank }` |
| DELETE | `/admin/admins/:userId` | Super Admin | |
| PUT / DELETE | `/admin/admins/:userId/permissions/:permission` | Super Admin | PUT `{ allowed }` |
| GET | `/admin/writers` | admin `APPROVE_WRITERS` | pending applications |
| POST | `/admin/writers/:userId/approve` or `/reject` | admin `APPROVE_WRITERS` | |
| GET | `/admin/moderation/reports` | admin `VIEW_REPORTS` | `?status&targetType` |
| POST | `/admin/moderation/reports/:reportId/resolve` | admin `RESOLVE_REPORTS` | `{ decision: RESOLVED\|DISMISSED, note?, closeSimilar? }` |
| POST | `/admin/moderation/stories/:storyId/hide` | admin `HIDE_STORIES` | `{ reason }` (also `/unhide`) |
| POST | `/admin/moderation/stories/:storyId/feature` | admin `FEATURE_STORIES` | (also `/unfeature`) |
| GET | `/admin/moderation/users` | admin `SUSPEND_USERS` or `BAN_USERS` | `?q&status` |
| POST | `/admin/moderation/users/:userId/suspend` | admin `SUSPEND_USERS` | `{ reason, days }` |
| POST | `/admin/moderation/users/:userId/ban` | admin `BAN_USERS` | `{ reason }` |
| POST | `/admin/moderation/users/:userId/restore` | the matching ability | |
| GET / POST | `/admin/ads` | admin `MANAGE_ADS` | |
| GET / PATCH / DELETE | `/admin/ads/:adId` | admin `MANAGE_ADS` | |
| GET / PUT | `/admin/ads/adsense` | admin `TOGGLE_ADSENSE` | `{ enabled, clientId? }` |
| POST / PATCH / DELETE | `/admin/challenges` or `/:challengeId` | admin `MANAGE_CHALLENGES` | |
| PUT | `/admin/challenges/:challengeId/entries/:storyId/winner` | admin `MANAGE_CHALLENGES` | `{ isWinner }` |
| GET | `/admin/payments/summary` or `/payments` or `/payouts` | Super Admin | |
| GET / PUT | `/admin/payments/settings` | Super Admin | `{ kesPerUsd?, premiumPriceCents?, platformFeePercent? }` |
| GET / POST / PATCH | `/admin/payments/gift-types` | Super Admin | POST `/seed-defaults` creates the starter gifts |
| POST | `/admin/payments/payouts/:payoutId/handle` | Super Admin | `{ decision: PAID\|REJECTED, note? }` |
| PUT | `/admin/site/announcement` | Super Admin | `{ text, level }` (`text: null` removes it) |
| PUT | `/admin/site/maintenance` | Super Admin | `{ enabled, message? }` |

<!-- Location: API.md (main inkwell folder) -->
<!-- End of file: API.md -->