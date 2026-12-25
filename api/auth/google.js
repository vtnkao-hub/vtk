export default function handler(req, res) {
  return res.redirect(302, '/api/auth/login');
}