// GET: the site's updates and settings (public). POST: replace them (admin only).
import { isAdmin, sameOrigin, send, readJson } from '../lib/auth.js';
import { cleanData } from '../lib/clean.js';
import { readData, writeData } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const data = await readData();
      if (!data) { res.statusCode = 204; res.setHeader('Cache-Control', 'no-store'); return res.end(); } // nothing saved yet: the page's built-in data is used
      res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify(cleanData(data)));
    } catch (e) {
      return send(res, 500, { error: 'Could not read the site data.' });
    }
  }
  if (req.method === 'POST') {
    if (!sameOrigin(req)) return send(res, 403, { error: 'Save from the YLT admin page.' });
    if (!isAdmin(req)) return send(res, 401, { error: 'Your session has ended. Sign in again.' });
    let body;
    try { body = await readJson(req); } catch (e) { return send(res, e.status || 400, { error: 'That save was too large or malformed.' }); }
    const data = cleanData(body);
    try { await writeData(data); } catch (e) { return send(res, 500, { error: 'Saving failed. Try again in a moment.' }); }
    return send(res, 200, { ok: true, data });
  }
  return send(res, 405, { error: 'Use GET or POST.' }, { Allow: 'GET, POST' });
}
