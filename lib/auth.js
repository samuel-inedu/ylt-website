// Admin authentication for the YLT dashboard.
// - The password lives only in the ADMIN_PASSWORD environment variable (set in Vercel).
// - A successful login gets a signed, expiring session cookie: HttpOnly, Secure, SameSite=Strict.
// - Cookies are signed with HMAC-SHA256 using SESSION_SECRET and checked in constant time.
// - Failed logins are rate limited per IP, and every write checks the request's Origin.
import crypto from 'node:crypto';

export const COOKIE = 'ylt_admin';
const SESSION_HOURS = 8;
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map(); // ip -> { count, first }

const secret = () => process.env.SESSION_SECRET || '';
const b64 = (buf) => Buffer.from(buf).toString('base64url');
const mac = (body) => crypto.createHmac('sha256', secret()).update(body).digest('base64url');

function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

export function configured() {
  return (process.env.ADMIN_PASSWORD || '').length >= 10 && secret().length >= 32;
}

export function checkPassword(input) {
  const real = process.env.ADMIN_PASSWORD || '';
  return real.length >= 10 && safeEqual(input || '', real);
}

export function makeSession() {
  const body = b64(JSON.stringify({ sub: 'admin', exp: Date.now() + SESSION_HOURS * 3600 * 1000, n: crypto.randomBytes(8).toString('hex') }));
  return `${body}.${mac(body)}`;
}

export function verifySession(token) {
  if (!token || !secret()) return false;
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return false;
  const good = mac(body);
  const a = Buffer.from(sig), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return p.sub === 'admin' && typeof p.exp === 'number' && p.exp > Date.now();
  } catch (e) { return false; }
}

export function readCookie(req, name) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

export const isAdmin = (req) => verifySession(readCookie(req, COOKIE));

export function sessionCookie(token) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

// Writes must come from this site's own pages.
export function sameOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch (e) { return false; }
}

export function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}
export function tooManyFails(ip) {
  const f = fails.get(ip);
  if (!f) return false;
  if (Date.now() - f.first > WINDOW_MS) { fails.delete(ip); return false; }
  return f.count >= MAX_FAILS;
}
export function noteFail(ip) {
  const f = fails.get(ip);
  if (!f || Date.now() - f.first > WINDOW_MS) fails.set(ip, { count: 1, first: Date.now() });
  else f.count += 1;
}
export const clearFails = (ip) => fails.delete(ip);

export function send(res, status, data, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

export async function readJson(req, limit = 200 * 1024) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw Object.assign(new Error('too large'), { status: 413 });
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}
