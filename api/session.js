import { isAdmin, configured, send } from '../lib/auth.js';

export default function handler(req, res) {
  return send(res, 200, { admin: isAdmin(req), ready: configured() });
}
