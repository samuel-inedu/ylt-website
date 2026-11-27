(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeImg = (u) => (typeof u === 'string' && (/^img\/[\w.-]+$/.test(u) || /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/[\w./-]+$/i.test(u))) ? u : '';
  const today = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
  const fmt = (d) => { const t = new Date(d + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const icon = (id) => `<svg class="ico"><use href="#a-${id}"/></svg>`;
  const PHOTOS = ['0627', '0626', '0578', '0588', '0577', '0582', '0282', '0330', '0316', '0560', '0447', '0562', '0531', '0551', '0399', '0369', '0322', '0331', '0283', '0341', '0557', '0378', '0392', '0349'].map((n) => `img/p${n}.jpg`);

  let DATA = { settings: {}, updates: [] };
  let editing = null, chosen = '', uploaded = [], pendingDelete = null;

  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3000); }
  function err(id, m) { const e = $(id); e.textContent = m || ''; e.hidden = !m; }

  async function api(path, opts = {}) {
    const r = await fetch(path, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } }, opts));
    let body = {};
    try { body = await r.json(); } catch (e) {}
    if (r.status === 401 && path !== '/api/login') showLogin('Your session has ended. Sign in again.');
    return { ok: r.ok, status: r.status, body };
  }

  /* ---------- sign in ---------- */
  function showLogin(msg) { $('#dash').hidden = true; $('#login').hidden = false; err('#loginErr', msg || ''); setTimeout(() => $('#pw').focus(), 50); }
  async function showDash() { $('#login').hidden = true; $('#dash').hidden = false; await loadData(); }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = $('#pw').value;
    if (!pw) { err('#loginErr', 'Enter the admin password.'); return; }
    $('#loginBtn').disabled = true; err('#loginErr', '');
    const r = await api('/api/login', { method: 'POST', body: JSON.stringify({ password: pw }) });
    $('#loginBtn').disabled = false; $('#pw').value = '';
    if (r.ok) showDash(); else err('#loginErr', r.body.error || 'Sign in failed. Try again.');
  });
  $('#logout').onclick = async () => { await api('/api/logout', { method: 'POST' }); showLogin(); };

  /* ---------- data ---------- */
  async function loadData() {
    let r = await api('/api/data', { cache: 'no-store' });
    if (!r.ok || r.status === 204) r = await api('/data/seed.json');
    DATA = r.ok ? r.body : { settings: {}, updates: [] };
    DATA.updates = DATA.updates || [];
    render();
  }
  async function save(next, okMsg) {
    const r = await api('/api/data', { method: 'POST', body: JSON.stringify(next) });
    if (!r.ok) { toast(r.body.error || 'Saving failed. Try again.'); return false; }
    DATA = r.body.data; render(); toast(okMsg); return true;
  }

  /* ---------- render ---------- */
  const sorted = () => DATA.updates.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
  function render() {
    const s = DATA.settings || {};
    $('#stats').innerHTML = `<div class="adm-stat"><b>${DATA.updates.length}</b><span>Updates</span></div><div class="adm-stat"><b>${DATA.updates.filter((u) => u.pinned).length}</b><span>Pinned</span></div><div class="adm-stat"><b>${esc(s.edition || '3.0')}</b><span>${esc(s.status || 'In session')}</span></div>`;
    const list = sorted();
    $('#list').innerHTML = list.length ? list.map((u) => `<div class="adm-item">${safeImg(u.image) ? `<img src="${esc(safeImg(u.image))}" alt="" loading="lazy">` : '<span class="noimg"></span>'}<div><b>${esc(u.title)}</b><div class="meta"><span class="chip-tag">${esc(u.tag)}</span><span>${esc(fmt(u.date))}</span>${u.pinned ? '<span class="pinned">Pinned</span>' : ''}</div></div><div class="adm-acts"><button class="mini" data-act="edit" data-id="${esc(u.id)}">${icon('pen')}Edit</button><button class="mini" data-act="pin" data-id="${esc(u.id)}">${icon('pin')}${u.pinned ? 'Unpin' : 'Pin'}</button><button class="mini danger" data-act="del" data-id="${esc(u.id)}">${icon('trash')}Delete</button></div></div>`).join('') : '<p class="adm-empty">No updates yet. Your first one will show on the website straight away.</p>';
    $('#sEdition').value = s.edition || ''; $('#sTheme').value = s.theme || ''; $('#sStatus').value = s.status || 'In session';
    $('#sNext').value = s.nextDate || ''; $('#sApply').value = s.applyUrl || '';
    renderPicks();
  }
  function renderPicks() {
    const opts = [''].concat(uploaded, PHOTOS);
    if (chosen && !opts.includes(chosen)) opts.splice(1, 0, chosen);
    $('#picks').innerHTML = opts.map((src) => src
      ? `<button type="button" data-pick="${esc(src)}" aria-pressed="${src === chosen}" aria-label="Use this photo"${uploaded.includes(src) ? ' class="is-upload"' : ''}><img src="${esc(src)}" alt="" loading="lazy"></button>`
      : `<button type="button" class="pick-none" data-pick="" aria-pressed="${!chosen}">No photo</button>`).join('');
  }
  function resetForm() {
    editing = null; chosen = '';
    $('#fTitle').value = ''; $('#fBody').value = ''; $('#fTag').value = 'Announcement'; $('#fDate').value = today(); $('#fPin').checked = false;
    $('#formTitle').textContent = 'New update'; $('#postBtn').textContent = 'Publish update'; $('#cancelEdit').hidden = true; err('#postErr', '');
    renderPicks();
  }

  /* ---------- events ---------- */
  $$('[data-tab]').forEach((b) => (b.onclick = () => {
    $$('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; });
  }));
  $('#picks').addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (!b) return; chosen = b.dataset.pick; $$('#picks [data-pick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); });
  $('#cancelEdit').onclick = resetForm;

  $('#list').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const u = DATA.updates.find((x) => x.id === b.dataset.id); if (!u) return;
    if (b.dataset.act === 'edit') {
      editing = u.id; chosen = safeImg(u.image);
      $('#fTitle').value = u.title; $('#fBody').value = u.body; $('#fTag').value = u.tag; $('#fDate').value = u.date; $('#fPin').checked = !!u.pinned;
      $('#formTitle').textContent = 'Edit update'; $('#postBtn').textContent = 'Save changes'; $('#cancelEdit').hidden = false;
      renderPicks(); $('#postForm').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#fTitle').focus();
    }
    if (b.dataset.act === 'pin') {
      const next = JSON.parse(JSON.stringify(DATA)); next.updates.forEach((x) => { if (x.id === u.id) x.pinned = !x.pinned; });
      save(next, u.pinned ? 'Unpinned.' : 'Pinned to the top.');
    }
    if (b.dataset.act === 'del') { pendingDelete = u.id; $('#cText').textContent = `"${u.title}" will be removed from the website for everyone.`; $('#confirm').hidden = false; $('#cNo').focus(); }
  });
  $('#cNo').onclick = () => { $('#confirm').hidden = true; pendingDelete = null; };
  $('#cYes').onclick = async () => {
    const next = JSON.parse(JSON.stringify(DATA)); next.updates = next.updates.filter((x) => x.id !== pendingDelete);
    if (await save(next, 'Update deleted.')) { $('#confirm').hidden = true; pendingDelete = null; if (editing && !next.updates.some((x) => x.id === editing)) resetForm(); }
  };

  $('#postForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = $('#fTitle').value.trim(), body = $('#fBody').value.trim();
    if (!title) { err('#postErr', 'Add a headline before publishing.'); $('#fTitle').focus(); return; }
    if (!body) { err('#postErr', 'Add the story before publishing.'); $('#fBody').focus(); return; }
    err('#postErr', ''); $('#postBtn').disabled = true;
    const item = { id: editing || ('u' + Date.now().toString(36)), title, body, tag: $('#fTag').value, date: $('#fDate').value || today(), image: chosen, pinned: $('#fPin').checked };
    const next = JSON.parse(JSON.stringify(DATA));
    if (editing) next.updates = next.updates.map((x) => (x.id === editing ? item : x)); else next.updates.unshift(item);
    const ok = await save(next, editing ? 'Update saved.' : 'Update published.');
    $('#postBtn').disabled = false;
    if (ok) resetForm();
  });

  $('#setForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const apply = $('#sApply').value.trim();
    if (apply && !/^https:\/\/[^\s"'<>]+$/.test(apply)) { err('#setErr', 'The application link must start with https://'); return; }
    err('#setErr', ''); $('#setBtn').disabled = true;
    const next = JSON.parse(JSON.stringify(DATA));
    next.settings = { edition: $('#sEdition').value.trim(), theme: $('#sTheme').value.trim(), status: $('#sStatus').value, nextDate: $('#sNext').value, applyUrl: apply };
    await save(next, 'Settings saved.');
    $('#setBtn').disabled = false;
  });

  // photos are resized in the browser before upload, so they stay small and fast on the website
  async function compress(file) {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.8));
  }
  $('#fUpload').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) { $('#upState').textContent = 'Choose a photo file.'; return; }
    $('#upState').textContent = 'Uploading...';
    try {
      const blob = await compress(f);
      const r = await fetch('/api/upload', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { showLogin('Your session has ended. Sign in again.'); return; }
      if (!r.ok || !safeImg(j.url)) throw new Error(j.error || 'Upload failed.');
      uploaded.unshift(j.url); chosen = j.url; renderPicks();
      $('#upState').textContent = 'Uploaded and selected.';
    } catch (x) { $('#upState').textContent = x.message || 'Upload failed. Try again.'; }
  });

  /* ---------- start ---------- */
  (async () => {
    $('#fDate').value = today();
    const r = await api('/api/session');
    if (r.ok && r.body.admin) showDash();
    else showLogin(r.ok && !r.body.ready ? 'The admin password has not been set up yet. Add ADMIN_PASSWORD in Vercel, then redeploy.' : '');
  })();
})();
