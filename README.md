# Young Leaders Tribe website

The story of Young Leaders Tribe (YLT): the 21-day programme, the seven gemstone teams, alumni impact, a photo gallery and team updates. It opens on a slide-to-enter page and includes a password-protected admin dashboard at `/admin`.

## How it's built

- Static pages: `site.html` (served at `/`), `content.html`, `styles.css`, `app.js`, plus `img/` and `fonts/`.
- Motion: GSAP 3.15.1 (ScrollTrigger, SplitText, Draggable, Inertia, Flip) and Lenis for smooth scrolling.
- Fonts: Druk Wide Bold and Menseal (in `fonts/`), with Instrument Sans for body text.
- Admin: `admin.html` + `admin.js`, backed by Vercel Functions in `api/` and Vercel Blob storage.

## Admin dashboard

Go to `/admin`, sign in with the admin password, then post, edit, pin or delete updates, upload photos, and change site settings (edition, status, countdown date, application link). Changes show on the website within about 15 seconds.

### Security

- The password is only stored in the `ADMIN_PASSWORD` environment variable on Vercel. It is never in the code.
- Signing in sets a session cookie that is signed with `SESSION_SECRET`, expires after 8 hours, and is `HttpOnly`, `Secure` and `SameSite=Strict`.
- Failed sign-ins are rate limited, and every write checks that it came from this site.
- Everything saved is validated and length-limited on the server. Uploads must be real JPEG, PNG or WebP files under 4 MB.
- Strict security headers (CSP, HSTS, no framing) are set in `vercel.json`.

## Environment variables (Vercel project settings)

| Name | What it is |
|---|---|
| `ADMIN_PASSWORD` | The admin sign-in password. Use at least 12 characters. |
| `SESSION_SECRET` | A long random string used to sign sessions. |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when a Vercel Blob store is connected. |

After changing environment variables, redeploy the project.

## Editing the pages

The page shell lives in `shell.js`. Run `node build.cjs` to regenerate `site.html` and `data/seed.json` (the starting updates used before the first admin save).

## Credits

Design by Kumi. Video by Samuel Inedu. Icons from [Remix Icon](https://remixicon.com) (Apache-2.0).
