import { sql } from '../../lib/db.js';
import { parseCookies } from '../../lib/cookies.js';
import { verifySession } from '../../lib/session.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = verifySession(parseCookies(req).session);
  const admins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(value => value.trim().toLowerCase())
    .filter(Boolean);

  if (!session || !admins.includes(String(session.email || '').toLowerCase())) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const rawLimit = Number.parseInt(req.query.limit || '100', 10);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(rawLimit, 200)) : 100;

  try {
    const { rows } = await sql`
      SELECT id, email, name, ip, user_agent, created_at
      FROM login_events
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ events: rows });
  } catch (err) {
    console.error('Could not read login events:', err);
    return res.status(500).json({ error: 'Could not load audit events' });
  }
}