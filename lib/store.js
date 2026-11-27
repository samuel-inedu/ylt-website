// Site data lives in Vercel Blob. Each save writes a new, uniquely named file (so no CDN cache can
// serve a stale copy); readers take the newest one and older copies are trimmed to a short history.
import { put, list, del } from '@vercel/blob';

const PREFIX = 'data/site-';
const KEEP = 5;

async function versions() {
  const { blobs } = await list({ prefix: PREFIX, limit: 100 });
  return blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

export async function readData() {
  const [latest] = await versions();
  if (!latest) return null;
  const r = await fetch(latest.url, { cache: 'no-store' });
  if (!r.ok) return null;
  return r.json();
}

export async function writeData(data) {
  await put(`${PREFIX}${Date.now()}.json`, JSON.stringify(data), {
    access: 'public', addRandomSuffix: true, contentType: 'application/json', cacheControlMaxAge: 60
  });
  const old = (await versions()).slice(KEEP);
  if (old.length) await del(old.map((b) => b.url));
}

export async function savePhoto(buffer, contentType) {
  const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
  const blob = await put(`uploads/photo.${ext}`, buffer, { access: 'public', addRandomSuffix: true, contentType });
  return blob.url;
}
