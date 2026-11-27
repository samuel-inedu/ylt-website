// POST a photo (the dashboard compresses it first). Admin only; JPEG, PNG or WebP up to 4 MB.
import { isAdmin, sameOrigin, send } from '../lib/auth.js';
import { savePhoto } from '../lib/store.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX = 4 * 1024 * 1024;

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' }, { Allow: 'POST' });
  if (!sameOrigin(req)) return send(res, 403, { error: 'Upload from the YLT admin page.' });
  if (!isAdmin(req)) return send(res, 401, { error: 'Your session has ended. Sign in again.' });
  const type = String(req.headers['content-type'] || '').split(';')[0].trim();
  if (!TYPES.includes(type)) return send(res, 415, { error: 'Upload a JPEG, PNG or WebP photo.' });
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX) return send(res, 413, { error: 'That photo is over 4 MB.' });
    chunks.push(c);
  }
  const buf = Buffer.concat(chunks);
  // check the file really is the image type it claims to be
  const sig = buf.subarray(0, 12);
  const ok = (type === 'image/jpeg' && sig[0] === 0xff && sig[1] === 0xd8)
    || (type === 'image/png' && sig[0] === 0x89 && sig[1] === 0x50)
    || (type === 'image/webp' && sig.toString('ascii', 0, 4) === 'RIFF' && sig.toString('ascii', 8, 12) === 'WEBP');
  if (!ok) return send(res, 415, { error: 'That file is not a valid photo.' });
  try {
    const url = await savePhoto(buf, type);
    return send(res, 200, { url });
  } catch (e) {
    return send(res, 500, { error: 'Upload failed. Try again in a moment.' });
  }
}
