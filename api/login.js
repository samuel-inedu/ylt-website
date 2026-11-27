import { checkPassword, configured, makeSession, sessionCookie, clientIp, tooManyFails, noteFail, clearFails, sameOrigin, send, readJson } from '../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' }, { Allow: 'POST' });
  if (!sameOrigin(req)) return send(res, 403, { error: 'Sign in from the YLT admin page.' });
  if (!configured()) return send(res, 503, { error: 'The admin password has not been set up yet.' });
  const ip = clientIp(req);
  if (tooManyFails(ip)) return send(res, 429, { error: 'Too many attempts. Wait 15 minutes, then try again.' });
  let body;
  try { body = await readJson(req, 4096); } catch (e) { return send(res, 400, { error: 'Bad request.' }); }
  if (!checkPassword(body && body.password)) {
    noteFail(ip);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return send(res, 401, { error: 'That password is not right.' });
  }
  clearFails(ip);
  return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(makeSession()) });
}
