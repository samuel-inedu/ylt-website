// Server-side validation: whatever the dashboard sends, only clean, bounded data is stored.
const TAGS = ['Announcement', 'Edition', 'Event', 'Spotlight', 'Gallery'];
const STATUSES = ['In session', 'Applications open', 'Coming soon', 'Completed'];

const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const safeId = (s) => typeof s === 'string' && /^[a-z0-9-]{1,40}$/i.test(s);
const safeUrl = (u) => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '');
const safeImg = (u) => (typeof u === 'string' && (/^img\/[\w.-]+$/.test(u) || /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/[\w./-]+$/i.test(u)) ? u : '');
const today = () => new Date().toISOString().slice(0, 10);

export function cleanData(d) {
  const s = (d && d.settings) || {};
  const updates = Array.isArray(d && d.updates) ? d.updates : [];
  return {
    settings: {
      edition: clip(s.edition, 10) || '3.0',
      theme: clip(s.theme, 60) || 'Leadership in Motion',
      status: STATUSES.includes(s.status) ? s.status : 'In session',
      nextDate: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s.nextDate || '') ? s.nextDate : '',
      applyUrl: safeUrl(clip(s.applyUrl, 500))
    },
    updates: updates.filter((u) => u && safeId(u.id)).slice(0, 200).map((u) => ({
      id: u.id,
      title: clip(u.title, 120),
      body: clip(u.body, 4000),
      tag: TAGS.includes(u.tag) ? u.tag : 'Announcement',
      date: /^\d{4}-\d{2}-\d{2}$/.test(u.date || '') ? u.date : today(),
      image: safeImg(u.image),
      pinned: !!u.pinned
    })).filter((u) => u.title && u.body)
  };
}
