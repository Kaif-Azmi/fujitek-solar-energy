# Fujitek Solar Energy

Next.js App Router project for a solar business website with an admin dashboard and secure admin-only authentication.

## Run Locally

```bash
npm install
npm run dev
```

## Environment Variables

Create `.env.local`:

```env
MONGODB_URI=...
ADMIN_SESSION_SECRET=...
CHAT_SESSION_SECRET=... # optional, falls back to ADMIN_SESSION_SECRET
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=... # optional
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=... # optional
NEXT_PUBLIC_GA_ID=... # optional GA4 web stream measurement ID, set before building
```

## SEO and analytics rollout

- Build with `npm run build`. Check `/sitemap.xml` against the published blog list. Static pages and translated guides should have matching English, Hindi and default links in both XML and HTML.
- After deployment, check the hosting redirect from `https://fujiteksolar.com/en/services` to `https://www.fujiteksolar.com/en/services`. The application uses 308 for the host change. Language selection at `/services` uses a temporary redirect based on visitor preference.
- In Search Console, run live URL inspections for `/en/services` and `/hi/services`. Check rendering, the selected canonical and crawl access. Request indexing for each eligible URL and monitor the next crawl. Validate catalog markup against the displayed prices and model links. Active listings give no stock information.
- The 2025 installation guide keeps its original URL and price tables. The public site corrects the conflicting 2026 snippets while the headline still says 2025. Update the source fields in the blog editor when the guide is revised.
- Review the repeated SEO promotion links from the audit against any commissioned link placements and the Search Console manual actions report before deciding on removals. No disavowal is included.

### GA4 verification

The public site loads the tag only in production on `https://www.fujiteksolar.com` with a configured measurement ID. Leave the ID unset to disable it. Global Privacy Control and Do Not Track disable the loader. Storage and advertising consent default to denied. Google may receive cookieless pings. No consent banner is added. Connect consent updates from the site's consent manager before allowing analytics storage.

1. In the GA4 web stream, disable automatic history-based page views, site search, form interactions and outbound link tracking to avoid duplicate counts or collecting query strings. The app records one `page_view` per public pathname change.
2. Use Tag Assistant and DebugView to verify `select_item` for model details, `quote_start` on the first form edit, `phone_click` and `whatsapp_click`. Check that the custom events contain no form values or messaging URLs.
3. Mark `generate_lead` as a key event. Confirm one event after a successful quote submission or confirmed advisor callback with `lead_source` set to `contact_form` or `advisor`. A failed request or validation error should produce none.

## Admin Auth

- Login page: `/admin/login`
- Login API: `POST /api/admin/login`
- Logout API: `POST /api/admin/logout`
- CSRF token API: `GET /api/admin/csrf`
- Session: signed HMAC token in HTTP-only cookie
- Cookie flags: `httpOnly`, `sameSite=lax`, `secure` in production
- Session expiry: 24 hours
- Password verification: `bcrypt.compare` against hashed password stored in `admins` collection
- Middleware protection: all `/admin/*` routes except login redirect unauthenticated users to `/admin/login`

## Admin Seed (Dev)

`GET /api/dev/seed-admin` (disabled in production) creates/updates an admin user in MongoDB with hashed password.

## Notes

- Admin credentials are database-backed (no plain admin password in env).
- Chat qualification flow uses a finite-state machine with a signed HTTP-only `chat_session` cookie.
- Cookie payload stores `sid`, `stage`, `slots`, `rev`, `exp` (HMAC signed).
- Chat session state is not persisted to Mongo on every turn.
- Mongo writes happen only when:
  - Projection is computed and result is presented (`lead_drafts` upsert).
  - Contact confirmation is completed (final lead insert/upsert in `leads`).
