import crypto from 'node:crypto';
import { serializeCookie } from '../../lib/cookies.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return res.status(500).json({ error: 'OAuth is not configured' });
  }

  const cookies = req.headers.cookie || '';
  if (!/(^|;\s*)audit_consent=1(?:;|$)/.test(cookies)) {
    return res.status(400).json({ error: 'Please review and accept the login data notice first.' });
  }

  const state = crypto.randomBytes(32).toString('base64url');
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', [
    serializeCookie('oauth_state', state, { maxAge: 600 }),
    serializeCookie('oauth_verifier', verifier, { maxAge: 600 }),
  ]);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });

  return res.redirect(302, \`https://accounts.google.com/o/oauth2/v2/auth?\${params.toString()}\`);
}