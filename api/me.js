import { parseCookies } from '../lib/cookies.js';
import { verifySession } from '../lib/session.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = verifySession(parseCookies(req).session);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  return res.status(200).json({
    sub: session.sub,
    email: session.email,
    name: session.name,
  });
}