# VTK

VTK uses Google OAuth 2.0 for sign-in. It does not collect Google passwords.

## Required environment variables

Set these in Vercel Project Settings → Environment Variables:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` — exact callback URL, e.g. `https://YOUR_DOMAIN/api/auth/callback`
- `SESSION_SECRET` — random secret with at least 32 bytes
- `POSTGRES_URL` — PostgreSQL connection string
- `ADMIN_EMAILS` — comma-separated email addresses allowed to view audit events

Generate a session secret with `openssl rand -base64 32`. Never commit secrets or `.env.local`.

## Google Cloud setup

Create an OAuth 2.0 Web application client. Add the exact production callback URL to Authorized redirect URIs. For local development, also add `http://localhost:3000/api/auth/callback` and set the matching local redirect URI.

## Database setup

Run the SQL in `db/schema.sql` once against the PostgreSQL database connected through `POSTGRES_URL`.

## Deploy

1. Configure the environment variables above.
2. Run `npm install`.
3. Deploy the repository to Vercel.
4. Open `/login.html`, accept the visible audit-data notice, and sign in with Google.
5. Open `/dashboard.html` to view your session.
6. Open `/admin.html` with an account listed in `ADMIN_EMAILS` to inspect audit events.

## Data handling

After the user accepts the notice, the callback records the verified Google email, login time, IP address, and user-agent for account security and audit purposes. Access to audit events is restricted to authenticated admin accounts. Define and enforce a retention period appropriate to your service; do not keep IP logs indefinitely without a documented need.

The app does not send login data to Discord.