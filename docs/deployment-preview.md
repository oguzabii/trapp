# TRAPP — Deploying the public Preview to Vercel

Deploy TRAPP to Vercel **now**, with **no Supabase and no environment variables**,
so the read-only `/preview` is publicly inspectable. The real app (`/app`) ships
in the same deploy but stays locked until Supabase is connected later.

## What works without any configuration

| Route | On a no-env deploy |
|---|---|
| `/` | Public landing page (static) |
| `/preview` | **Public, read-only app preview** (static, example data, no DB) |
| `/login` | Renders a clean "Supabase nicht konfiguriert" state |
| `/app/*` | **Protected** — redirects to `/login` (no session possible yet) |

So the public preview is fully usable, and `/app` is safely inaccessible until you
add Supabase. No secrets are required or present.

## Deploy steps (Vercel)

TRAPP is a standard **Next.js 16 App Router** project — Vercel auto-detects the
framework, build command (`next build`) and output. **No `vercel.json` / `vercel.ts`
is required.**

1. Push the repo to GitHub (see the project README / your push instructions).
2. Go to <https://vercel.com/new> → **Import** the `trapp` repository.
3. Framework preset: **Next.js** (auto-detected). Leave build & output at defaults.
4. **Environment Variables: leave empty.** Do **not** add `NEXT_PUBLIC_SUPABASE_*`
   for the preview, and never add the service-role key anywhere.
5. **Deploy.** When it finishes, open `https://<your-app>.vercel.app/preview`.

Every later push to `master` redeploys automatically; pull requests get preview
URLs.

## Going live with the real app (later)

When you connect Supabase (see [`supabase-setup.md`](./supabase-setup.md)):

1. In **Vercel → Project → Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` = your Vercel URL (e.g. `https://trapp.vercel.app`)

   Use the **anon** key only — never the service-role key, and never in a
   `NEXT_PUBLIC_*` value beyond the URL/anon pair above.
2. In **Supabase → Authentication → URL Configuration**, set the **Site URL** to
   your Vercel URL and add the redirect URL `https://<your-app>.vercel.app/auth/callback`.
3. Redeploy. `/login` now shows the magic-link form and `/app` becomes usable.

## Before a real customer launch

`/preview` is a temporary visual preview. Remove or restrict it before launch —
see [`preview-mode.md`](./preview-mode.md). It is already `noindex`.
