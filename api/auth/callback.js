import { parseCookies, serializeCookie, clearCookie } from '../../lib/cookies.js';
import { createSession } from '../../lib/session.js';
import { sql } from '../../lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, state, error } = req.query;
  if (error) return res.redirect(302, '/?error=access_denied');
  if (typeof code !== 'string' || typeof state !== 'string') {
    return res.status(400).json({ error: 'Missing OAuth code or state' });
  }

  const cookies = parseCookies(req);
  if (!cookies.oauth_state || state !== cookies.oauth_state || !cookies.oauth_verifier) {
    return res.status(400).json({ error: 'Invalid or expired OAuth state' });
  }

  const required = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI', 'SESSION_SECRET'];
  if (required.some(key => !process.env[key])) {
    return res.status(500).json({ error: 'Server authentication settings are incomplete' });
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
        code_verifier: cookies.oauth_verifier,
      }),
    });
    if (!tokenRes.ok) return res.status(400).json({ error: 'Google token exchange failed' });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) return res.status(400).json({ error: 'Google did not return an access token' });

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileRes.ok) return res.status(400).json({ error: 'Could not retrieve Google profile' });

    const profile = await profileRes.json();
    const googleId = profile.sub;
    const email = profile.email;
    const name = profile.name || null;
    if (!googleId || !email || profile.email_verified !== true) {
      return res.status(403).json({ error: 'Google account email is not verified' });
    }

    const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
      .toString().split(',')[0].trim().slice(0, 64);
    const userAgent = (req.headers['user-agent'] || 'unknown').toString().slice(0, 500);

    await sql`
      INSERT INTO users (google_id, email, name)
      VALUES (${googleId}, ${email}, ${name})
      ON CONFLICT (google_id)
      DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name
    `;

    await sql`
      INSERT INTO login_events (google_id, email, name, ip, user_agent)
      VALUES (${googleId}, ${email}, ${name}, ${ip}, ${userAgent})
    `;

    const session = createSession({ sub: googleId, email, name });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Set-Cookie', [
      serializeCookie('session', session, { maxAge: 7 * 24 * 60 * 60 }),
      clearCookie('oauth_state'),
      clearCookie('oauth_verifier'),
      clearCookie('audit_consent'),
    ]);
    return res.redirect(302, '/dashboard.html');
  } catch (err) {
    console.error('OAuth callback failed:', err);
    return res.status(500).json({ error: 'Login could not be completed' });
  }
}