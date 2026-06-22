# TRAPP — Auth Foundation (v0.2)

Real Supabase authentication, production-first. Email **magic link** is the
primary method. No fake sessions, no hardcoded users, no service-role key in the
frontend.

## Files

| File | Responsibility |
|---|---|
| `src/lib/supabase/server.ts` | Server client (anon key + cookies); `null` when unconfigured |
| `src/lib/supabase/client.ts` | Browser client (future client-side auth/realtime) |
| `src/lib/supabase/middleware.ts` | `updateSession()` — refreshes the session, syncs cookies |
| `src/middleware.ts` | Runs `updateSession` on all non-asset routes |
| `src/lib/auth.ts` | `getCurrentUser()` (server, authoritative), `userDisplayName()` |
| `src/lib/auth-actions.ts` | `requestMagicLink()` and `signOut()` server actions |
| `src/app/login/page.tsx` | `/login` (redirects to `/app` if already signed in) |
| `src/components/screens/login-screen.tsx` | Login UI (form / "not configured" state) |
| `src/app/auth/callback/route.ts` | `/auth/callback` — exchanges the PKCE code for a session |
| `src/app/app/layout.tsx` | Auth gate: no user → `redirect('/login')`; shows the real user |

## Flows

### Sign in (magic link)

1. User enters their email on `/login`.
2. `requestMagicLink` server action calls
   `supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: <origin>/auth/callback } })`.
3. Supabase emails a one-time link. `shouldCreateUser` stays at its default
   (`true`), so a magic link doubles as sign-up — the `handle_new_user` trigger
   then creates the `profiles` row. No profile data is fabricated.
4. The UI shows a "check your email" confirmation.

### Callback

`GET /auth/callback?code=...` runs `exchangeCodeForSession(code)`, which writes
the auth cookies, then redirects to `/app` (proxy-aware via `x-forwarded-host`).
On failure it redirects to `/login?error=auth_callback`.

### Session refresh (middleware)

`src/middleware.ts` runs the official `@supabase/ssr` `updateSession` pattern on
every matched request, keeping the access/refresh tokens fresh and the cookies in
sync between request and response. It **no-ops when Supabase is not configured**.

### Route protection

`src/app/app/layout.tsx` calls `getCurrentUser()` (which uses `getUser()` — the
token is validated server-side). If there is no user it `redirect('/login')`.
This server-side gate — not middleware alone — is the authoritative protection
for every `/app/*` route.

### Logout

The app shell (sidebar + mobile "Mehr" sheet) submits a `<form>` to the `signOut`
server action, which calls `supabase.auth.signOut()` and redirects to `/login`.

## Behavior matrix

| State | `/login` | `/app/*` |
|---|---|---|
| Supabase **not configured** | Clean "Supabase nicht konfiguriert" state | Redirect → `/login` |
| Configured, **not signed in** | Magic-link form | Redirect → `/login` |
| Configured, **signed in** | Redirect → `/app` | Renders; shell shows the real user + logout |

## Security notes

- Authorization always uses `supabase.auth.getUser()` (validates the token),
  never `getSession()` in server code.
- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are used.
  The service-role key is never referenced in the app.
- Data access remains governed by RLS (see `security-and-privacy.md`); auth only
  establishes *who* the user is.

## Supabase configuration checklist

In the Supabase dashboard (Authentication settings):

1. **Email** provider enabled (magic link / OTP).
2. **Site URL** = your app origin (e.g. `http://localhost:3000` in dev).
3. **Redirect URLs** include `<origin>/auth/callback`.
4. For local email testing use `supabase start` (Inbucket) or configure SMTP.

`supabase/config.toml` already sets `site_url` and `additional_redirect_urls`
for local development.

## Not included yet (next steps)

- Role-aware UI gating (the `user_role` model + RLS already exist server-side).
- Additional providers (password, OAuth) — the callback already supports the
  PKCE code flow used by OAuth.
- Branded email templates and custom SMTP.
- A dedicated account/profile management screen.
