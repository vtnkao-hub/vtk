import { ipAddress } from '@vercel/functions';

export default async function handler(request) {
  const ip = ipAddress(request);
  let email = null;

  if (request.method === 'POST') {
    try {
      const body = await request.json();
      email = body.email || null;
    } catch (e) {
      // ignore
    }
  }

  await triggerGitHubAction({ ip, email });

  return new Response(
    JSON.stringify({ ok: true, ip, email: email || 'Không xác định' }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

async function triggerGitHubAction({ ip, email }) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || !repo) return;

  await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      event_type: 'vercel_visit',
      client_payload: { ip, email },
    }),
  });
}
