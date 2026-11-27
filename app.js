(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  // GSAP 3.15.1 (all plugins are free): register everything this page uses, once
  if (G) G.registerPlugin(...[ST, window.SplitText, window.Draggable, window.InertiaPlugin, window.Flip].filter(Boolean));
  const ANIM = !!(G && ST) && !RM;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeImg = (u) => (typeof u === 'string' && (/^img\/[\w.-]+$/.test(u) || /^\/_blob\/[\w-]+$/.test(u) || /^https:\/\/[^\s"'<>()]+$/.test(u))) ? u : '';
  const safeUrl = (u) => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u)) ? u : '';
  const safeId = (s) => (typeof s === 'string' && /^[a-z0-9-]{1,40}$/i.test(s)) ? s : '';
  const fmtDate = (d) => { const t = new Date(String(d) + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const todayISO = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const icon = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* ---------------- data ---------------- */
  let DATA;
  try { DATA = JSON.parse($('#ylt-data').textContent); } catch (e) { DATA = {}; }
  DATA.settings = Object.assign({ edition: '3.0', theme: 'Leadership in Motion', status: 'In session', nextDate: '', applyUrl: '' }, DATA.settings || {});
  DATA.updates = Array.isArray(DATA.updates) ? DATA.updates.filter((u) => u && safeId(u.id)) : [];

  const P = (n, cat) => ({ src: `img/p${n}.jpg`, cat });
  const PHOTOS = [
    P('0627', 'grad'), P('0282', 'voices'), P('0322', 'room'), P('0330', 'voices'), P('0578', 'grad'), P('0316', 'voices'),
    P('0283', 'room'), P('0560', 'voices'), P('0557', 'room'), P('0447', 'voices'), P('0341', 'room'), P('0562', 'voices'),
    P('0588', 'grad'), P('0336', 'voices'), P('0331', 'room'), P('0369', 'voices'), P('0626', 'grad'), P('0399', 'voices'),
    P('0378', 'room'), P('0462', 'voices'), P('0582', 'grad'), P('0472', 'voices'), P('0349', 'room'), P('0531', 'voices'),
    P('0392', 'room'), P('0551', 'voices'), P('0577', 'grad'), P('0561', 'voices'), P('0326', 'room'), P('0575', 'voices'),
    P('0523', 'room'), P('0619', 'voices'), P('0622', 'voices'), P('0280', 'voices'), P('0437', 'voices'), P('0625', 'voices')
  ];
  const ALT = { voices: 'A speaker shares their story at Young Leaders Tribe', room: 'Participants during a Young Leaders Tribe session', grad: 'Young Leaders Tribe graduates with their certificates' };

  const GEMS = [
    { name: 'Diamond', color: '#5d8fb0', tint: '#eef4f8', traits: ['Clarity', 'Strength', 'Resilience', 'Clear communication'], note: 'Known for clarity and strength. Team Diamond carries clear communication: saying what needs to be said so the whole group can move.' },
    { name: 'Ruby', color: '#b5173b', tint: '#faeef0', traits: ['Emotional intelligence', 'Courage', 'Vitality', 'Passion'], note: 'Ruby stands for passion and vitality. Team Ruby leads with emotional intelligence and the courage to act on it.' },
    { name: 'Sapphire', color: '#2346a8', tint: '#edf1fa', traits: ['Conflict resolution', 'Wisdom', 'Truth', 'Sound judgment'], note: 'Sapphire is the stone of wisdom and truth. Team Sapphire brings sound judgment and settles conflict before it slows the group down.' },
    { name: 'Emerald', color: '#0f7a4a', tint: '#ecf6ef', traits: ['Collaboration', 'Growth', 'Renewal', 'Prosperity'], note: 'Emerald means growth and renewal. Team Emerald is about collaboration: growing together and leaving every space better than it found it.' },
    { name: 'Pearl', color: '#8a7358', tint: '#f8f4ee', traits: ['Service leadership', 'Wisdom', 'Integrity', 'Value'], note: 'A pearl forms slowly and quietly. Team Pearl leads through service, with the integrity and wisdom that add value to everyone around it.' },
    { name: 'Onyx', color: '#1f2421', tint: '#f0f1f0', traits: ['Resilience', 'Endurance', 'Composure', 'Inner strength'], note: 'Onyx is the stone of endurance. Team Onyx keeps its composure under pressure. The convener\u2019s own first leadership team was a Team Onyx.' },
    { name: 'Alexandrite', color: '#6b2f86', tint: '#f3eef6', traits: ['Creativity', 'Humility', 'Transformation', 'Adaptability', 'Perspective'], note: 'Alexandrite changes colour with the light. Team Alexandrite brings creativity, humility and the adaptability to see from another perspective.' }
  ];
  const gemImg = (g) => `img/gem-${g.name.toLowerCase()}.jpg`;

  const WEEKS = [
    { n: 1, title: '<em>Learn</em> what it means', text: 'The foundations of leadership, built around the edition\u2019s theme. One book, read together page by page.', foot: ['book', 'Start With Why', 'Simon Sinek'] },
    { n: 2, title: 'Take the <em>baton</em>', text: 'Participants lead sessions themselves while facilitators supervise. Young leaders share their journeys in My Personal Story.', foot: ['book', 'The Art of War', 'Sun Tzu'] },
    { n: 3, title: 'Lead in <em>action</em>', text: 'Tasks, projects and learning they choose themselves: books, podcasts, radio sessions. Teams present their identities.', foot: ['bolt', 'Pressure Room finale', 'teams present real-world solutions'] }
  ];

  /* ---------------- boot ---------------- */
  const app = $('#app');
  let lenis = null;
  fetch('content.html')
    .then((r) => { if (!r.ok) throw new Error('load'); return r.text(); })
    .then((html) => { app.innerHTML = html; start(); })
    .catch((err) => {
      console.error(err);
      app.innerHTML = '<p style="padding:120px 24px;font:16px system-ui">The page didn\u2019t load. Refresh to try again.</p>';
      const b = $('#boot'); b && b.remove();
    });

  function start() {
    $('#yr').textContent = String(new Date().getFullYear());
    bindSettings();
    renderWeeks();
    renderDeck();
    renderBento();
    renderAllUpdates();
    setupScroll();
    setupNav();
    setupRows();
    setupLightbox();
    setupMagnetic();
    setupRouter();
    setupSheet();
    setupGate();
    setupMotion();
    initAdmin();
    loadLiveData();
    const boot = $('#boot');
    if (boot) { if (G) G.to(boot, { opacity: 0, duration: 0.5, onComplete: () => boot.remove() }); else boot.remove(); }
    addEventListener('load', () => ST && ST.refresh());
  }

  /* ---------------- opening page: slide to enter ---------------- */
  function setupGate() {
    const gate = $('#gate');
    const returning = store.get('ylt-skip-gate') === '1';
    if (returning) { try { sessionStorage.removeItem('ylt-skip-gate'); } catch (e) {} }
    if (returning) { gate.remove(); playHero(); return; }
    document.body.classList.add('locked');
    lenis && lenis.stop();
    animateGate();
    setupQuotes();
    const slider = $('#slider'), knob = $('#knob'), fill = $('#sliderFill'), label = $('#sliderLabel');
    let max = 0, x = 0, dragging = false, startX = 0, done = false;
    const measure = () => { max = slider.clientWidth - knob.offsetWidth - 10; };
    measure();
    addEventListener('resize', measure);
    const paint = (v) => {
      x = Math.max(0, Math.min(max, v));
      fill.style.width = `${x + 58}px`;
      label.style.opacity = String(Math.max(0, 1 - (x / max) * 1.6));
    };
    const setX = (v) => { paint(v); if (G) G.set(knob, { x }); else knob.style.transform = `translateX(${x}px)`; };
    // entering is instant: the site is already rendered underneath the opening page
    const finish = () => {
      if (done) return;
      done = true;
      // no flag: the opening page shows again on the next visit
      setX(max);
      const done2 = () => { gate.remove(); document.body.classList.remove('locked'); lenis && lenis.start(); };
      playHero();
      if (!G || RM) { done2(); return; }
      G.timeline({ onComplete: done2 })
        .to(label, { opacity: 0, duration: 0.15 }, 0)
        .to(knob, { scale: 1.12, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
        .to('.gate-top, .gate-stage, .gate-quotes', { y: -40, opacity: 0, duration: 0.55, ease: 'power3.in', stagger: 0.05 }, 0.12)
        .to(gate, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 0.45);
    };
    // the main page only opens when the knob reaches the very end of the track
    const atEnd = (v) => v >= max - 2;
    const slideToEnd = () => {
      if (done) return;
      if (!G || RM) { setX(max); finish(); return; }
      const o = { v: x };
      G.to(o, { v: max, duration: 0.45, ease: 'power2.inOut', onUpdate: () => setX(o.v), onComplete: finish });
    };
    const springBack = () => {
      if (!G) { setX(0); return; }
      const o = { v: x };
      G.to(o, { v: 0, duration: 0.6, ease: 'elastic.out(1, .55)', onUpdate: () => setX(o.v) });
    };
    if (window.Draggable && G) {
      Draggable.create(knob, {
        type: 'x', bounds: { minX: 0, maxX: max }, edgeResistance: 0.9, cursor: 'grab', activeCursor: 'grabbing',
        onPress() { dragging = true; G.killTweensOf(knob); measure(); this.applyBounds({ minX: 0, maxX: max }); },
        onDrag() { paint(this.x); if (atEnd(this.x)) finish(); },
        onRelease() { dragging = false; if (done) return; if (atEnd(this.x)) finish(); else springBack(); },
        onClick() { if (done) return; const o = { v: 0 }; G.to(o, { v: Math.min(46, max * 0.25), duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1, onUpdate: () => setX(o.v) }); }
      });
    } else {
      knob.addEventListener('pointerdown', (e) => { dragging = true; startX = e.clientX - x; knob.setPointerCapture(e.pointerId); measure(); });
      knob.addEventListener('pointermove', (e) => { if (!dragging) return; setX(e.clientX - startX); if (atEnd(x)) finish(); });
      const release = () => { if (!dragging) return; dragging = false; if (done) return; if (atEnd(x)) finish(); else springBack(); };
      knob.addEventListener('pointerup', release);
      knob.addEventListener('pointercancel', release);
    }
    knob.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); slideToEnd(); } });
    // magnetic: the knob leans toward the cursor while it hovers the track
    if (FINE && G && !RM) {
      slider.addEventListener('pointermove', (e) => {
        if (dragging || done) return;
        const r = slider.getBoundingClientRect();
        const pull = Math.max(0, Math.min(40, (e.clientX - r.left - 30) * 0.16));
        const o = { v: x };
        G.to(o, { v: pull, duration: 0.45, ease: 'power3.out', onUpdate: () => !dragging && !done && setX(o.v) });
      });
      slider.addEventListener('pointerleave', () => { if (!dragging && !done) springBack(); });
    }
    setTimeout(() => knob.focus({ preventScroll: true }), 600);
  }

  // opening-page text animation: letters, then words rising out of a mask, then the rest settles in
  function animateGate() {
    if (!ANIM) return;
    const tl = G.timeline({ delay: 0.1 });
    tl.from('.gate-logo', { scale: 0.7, opacity: 0, rotate: -12, duration: 0.9, ease: 'back.out(1.7)' }, 0);
    if (window.SplitText) {
      const over = SplitText.create('.gate-top .gate-over', { type: 'chars' });
      const title = SplitText.create('.gate-title', { type: 'words', mask: 'words' });
      const text = SplitText.create('.gate-text', { type: 'lines', mask: 'lines' });
      tl.from(over.chars, { opacity: 0, y: 6, duration: 0.4, stagger: 0.018, ease: 'power2.out' }, 0.15)
        .from(title.words, { yPercent: 115, duration: 1.05, ease: 'power4.out', stagger: 0.075 }, 0.3)
        .from(text.lines, { yPercent: 105, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.75);
    }
    tl.from('.slider', { y: 18, opacity: 0, scale: 0.94, duration: 0.8, ease: 'back.out(1.6)' }, 0.95)
      .from('.gate-stage', { y: 50, opacity: 0, duration: 1.2, ease: 'power3.out' }, 0.7)
      .from('.gate-stage > img', { scale: 1.1, duration: 2.2, ease: 'power3.out' }, 0.7)
      .from(['.gs-stat', '.gs-side', '.gs-notch'], { y: 20, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 1.3);
    const stat = $('.gs-stat b');
    if (stat) { const o = { v: 0 }; tl.to(o, { v: 21, duration: 1.6, ease: 'power2.out', onUpdate: () => { stat.textContent = Math.round(o.v); } }, 1.3); }
  }

  // the optional quotes row: drag it, or use the arrows
  function setupQuotes() {
    const vp = $('#gqViewport'), tr = $('#gqTrack');
    if (!vp || !tr) return;
    const bounds = () => ({ minX: Math.min(0, vp.clientWidth - tr.scrollWidth), maxX: 0 });
    let drag = null;
    if (window.Draggable && G) {
      drag = Draggable.create(tr, { type: 'x', bounds: bounds(), inertia: !!window.InertiaPlugin, edgeResistance: 0.85, onPress() { this.applyBounds(bounds()); } })[0];
    } else vp.style.overflowX = 'auto';
    const step = (dir) => {
      if (!G) { vp.scrollBy({ left: dir * 320, behavior: 'smooth' }); return; }
      const w = tr.firstElementChild.getBoundingClientRect().width + 16;
      const b = bounds();
      const nx = Math.max(b.minX, Math.min(0, G.getProperty(tr, 'x') - dir * w));
      G.to(tr, { x: nx, duration: 0.7, ease: 'power3.out', onComplete: () => drag && drag.update() });
    };
    $('#gqPrev').onclick = () => step(-1);
    $('#gqNext').onclick = () => step(1);
    if (ANIM) {
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        G.from(tr.children, { y: 34, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' });
        io.disconnect();
      }, { root: $('#gate'), threshold: 0.15 });
      io.observe(vp);
    }
  }


  function playHero() {
    const h1 = $('.hero h1');
    if (!ANIM) { split(h1); return; }
    const words = window.SplitText ? SplitText.create(h1, { type: 'words', mask: 'words' }).words : split(h1);
    G.timeline()
      .fromTo('.hero-img', { scale: 1.08 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
      .fromTo('.hero-word', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'power3.out' }, 0.1)
      .fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.06 }, 0.2)
      .fromTo(['.badge', '.hero-left > p', '.hero-cta', '.glass', '.hero-facts'], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.45);
  }

  /* ---------------- settings ---------------- */
  let countTimer = null;
  function bindSettings() {
    const s = DATA.settings;
    $$('[data-bind="edition-line"]').forEach((e) => (e.textContent = `YLT ${s.edition} \u00b7 ${s.status}`));
    $$('[data-bind="join-status"]').forEach((e) => (e.textContent = `Edition ${s.edition} \u00b7 ${s.theme} \u00b7 ${s.status}`));
    const wrap = $('#applyWrap');
    const url = safeUrl(s.applyUrl);
    wrap.innerHTML = '';
    const a = document.createElement('a');
    a.className = 'btn btn-lime magnetic';
    if (s.status === 'Applications open' && url) {
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = `Apply for YLT ${esc(s.edition)} ${icon('arrow')}`;
      $('[data-bind="join-copy"]').textContent = 'Applications are open now. Read the brief, then apply before the window closes.';
    } else {
      a.href = '#updates';
      a.innerHTML = `Follow the updates ${icon('arrow')}`;
    }
    wrap.appendChild(a);
    clearInterval(countTimer);
    const box = $('#count');
    const target = s.nextDate ? new Date(s.nextDate) : null;
    if (target && !isNaN(target) && target > new Date()) {
      box.hidden = false;
      const upd = () => {
        let ms = Math.max(0, target - new Date());
        const d = Math.floor(ms / 864e5); ms -= d * 864e5;
        const h = Math.floor(ms / 36e5); ms -= h * 36e5;
        const m = Math.floor(ms / 6e4); ms -= m * 6e4;
        const vals = { d, h, m, s: Math.floor(ms / 1e3) };
        Object.keys(vals).forEach((k) => { $(`[data-c="${k}"]`, box).textContent = String(vals[k]).padStart(2, '0'); });
      };
      upd();
      countTimer = setInterval(upd, 1000);
    } else box.hidden = true;
  }

  /* ---------------- sections ---------------- */
  function renderWeeks() {
    $('#weeks').innerHTML = WEEKS.map((w) => {
      let cells = '';
      for (let d = (w.n - 1) * 7 + 1; d <= w.n * 7; d++) cells += `<span class="cell" title="Day ${d}: 5:00 and 19:00">${String(d).padStart(2, '0')}</span>`;
      const [ic, a, b] = w.foot;
      return `<article class="week reveal"><div class="week-top"><span>Week ${w.n}</span><span>Days ${(w.n - 1) * 7 + 1}\u2013${w.n * 7}</span></div><h3>${w.title}</h3><p>${esc(w.text)}</p><div class="cells">${cells}</div><div class="week-foot">${icon(ic)}<span><b>${esc(a)}</b> \u00b7 ${esc(b)}</span></div></article>`;
    }).join('');
  }

  /* ---------------- gem design cards + one page per team ---------------- */
  const slug = (g) => g.name.toLowerCase();
  const DEEP = { Diamond: '#2b4a5f', Ruby: '#6c0e24', Sapphire: '#1a2d72', Emerald: '#0b4a2e', Pearl: '#6a5843', Onyx: '#1b1e1c', Alexandrite: '#3b1d55' };
  const num = (i) => String(i + 1).padStart(2, '0');
  function renderDeck() {
    $('#deck').innerHTML = GEMS.map((g, i) => `<a class="gcard" href="#team-${slug(g)}" style="--deep:${DEEP[g.name]}"><img src="${gemImg(g)}" alt="A ${esc(slug(g))} gemstone" loading="lazy" decoding="async" draggable="false"><span class="gc-num">TEAM ${num(i)}</span><span class="gc-body"><b>${esc(g.name)}</b><span class="gc-meta">${esc(g.traits.slice(0, 2).join(' \u00b7 '))}</span><span class="gc-bar">Meet the team ${icon('right')}</span></span></a>`).join('');
    $('#gemIcons').innerHTML = GEMS.map((g) => `<a href="#team-${slug(g)}" data-gemlink="${slug(g)}" aria-label="Team ${esc(g.name)}" title="Team ${esc(g.name)}"><img src="${gemImg(g)}" alt=""></a>`).join('');
    // the deck scrolls sideways natively (trackpad, swipe, shift+wheel) with snap points
  }
  function renderTeam(id) {
    const i = GEMS.findIndex((g) => slug(g) === id);
    const box = $('#teamPage');
    if (i < 0) { box.innerHTML = `<div class="tp-info"><h1>Team not found</h1><a class="btn btn-line" href="#teams">See all teams</a></div>`; return; }
    const g = GEMS[i], prev = GEMS[(i + 6) % 7], next = GEMS[(i + 1) % 7];
    $('#view-team').style.setProperty('--deep', DEEP[g.name]);
    box.innerHTML = `
      <figure class="tp-card" style="margin:0"><img src="${gemImg(g)}" alt="A ${esc(slug(g))} gemstone"><figcaption><span>Team ${num(i)} of 07</span><span>${esc(g.traits[0])}</span></figcaption></figure>
      <div class="tp-info">
        <span class="eyebrow">Edition 3.0 \u00b7 Team ${num(i)}</span>
        <h1>Team <span class="hl">${esc(g.name)}</span></h1>
        <div class="tp-traits">${g.traits.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        <p class="tp-note">${esc(g.note)}</p>
        <div class="tp-pager"><a class="btn btn-line btn-sm" href="#team-${slug(prev)}">${icon('left')} ${esc(prev.name)}</a><a class="btn btn-ink btn-sm magnetic" href="#team-${slug(next)}">${esc(next.name)} ${icon('right')}</a></div>
      </div>`;
    $$('#gemIcons a').forEach((a) => { if (a.dataset.gemlink === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (ANIM) {
      revealWords($('#teamPage h1'), true);
      G.from('#teamPage .tp-card', { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out' });
      G.from('#teamPage .tp-info > :not(h1)', { y: 16, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', delay: 0.15 });
    }
  }


  const phHTML = (p, i) => `<a class="ph" href="#" data-ph="${i}" aria-label="Open photo"><img src="${esc(p.src)}" alt="${esc(ALT[p.cat])}" loading="lazy" decoding="async"></a>`;
  function renderBento() {
    const pick = ['0627', '0282', '0330', '0560', '0578', '0322', '0316'];
    $('#bento').innerHTML = pick.map((n) => { const i = PHOTOS.findIndex((p) => p.src === `img/p${n}.jpg`); return phHTML(PHOTOS[i], i); }).join('');
  }

  function setupRows() {
    const rows = $$('#rows .row');
    const act = (r) => rows.forEach((x) => x.classList.toggle('on', x === r));
    rows.forEach((r) => {
      r.addEventListener('pointerenter', () => act(r));
      r.addEventListener('focus', () => act(r));
      r.addEventListener('click', () => act(r));
    });
  }

  /* ---------------- gallery + lightbox ---------------- */
  let galFilter = 'all';
  let lbList = PHOTOS.map((_, i) => i);
  function renderMasonry() {
    const box = $('#masonry');
    if (!box.children.length) box.innerHTML = PHOTOS.map((p, i) => phHTML(p, i)).join('');
    applyFilter(false);
    if (ANIM) G.fromTo('#masonry .ph:not([hidden])', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.025 });
  }
  // GSAP Flip: photos glide to their new spots when a filter changes
  function applyFilter(animate) {
    const items = $$('#masonry .ph');
    const state = animate && ANIM && window.Flip ? Flip.getState(items) : null;
    items.forEach((el) => { el.hidden = !(galFilter === 'all' || PHOTOS[+el.dataset.ph].cat === galFilter); });
    $$('#galFilters .fchip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === galFilter)));
    if (state) {
      Flip.from(state, {
        duration: 0.7, ease: 'power3.inOut', absolute: true, stagger: 0.015,
        onEnter: (els) => G.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' }),
        onLeave: (els) => G.to(els, { opacity: 0, scale: 0.92, duration: 0.4, ease: 'power2.in' })
      });
    }
  }
  function setupLightbox() {
    const lb = $('#lb'), img = $('#lbImg');
    let cur = 0;
    const show = (k) => {
      cur = (k + lbList.length) % lbList.length;
      const p = PHOTOS[lbList[cur]];
      img.src = p.src; img.alt = ALT[p.cat];
      $('#lbCount').textContent = `${cur + 1} / ${lbList.length}`;
      if (ANIM) G.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    };
    const close = () => { lb.hidden = true; lenis && lenis.start(); };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-ph]');
      if (!a) return;
      e.preventDefault();
      lbList = a.closest('#masonry') ? $$('#masonry [data-ph]:not([hidden])').map((x) => +x.dataset.ph) : PHOTOS.map((_, i) => i);
      lb.hidden = false;
      lenis && lenis.stop();
      show(Math.max(0, lbList.indexOf(+a.dataset.ph)));
      $('#lbClose').focus();
    });
    $('#lbClose').onclick = close;
    $('#lbPrev').onclick = () => show(cur - 1);
    $('#lbNext').onclick = () => show(cur + 1);
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    let sx = null;
    lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    lb.addEventListener('pointerup', (e) => { if (sx != null && Math.abs(e.clientX - sx) > 50) show(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
    $('#galFilters').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { galFilter = b.dataset.f; applyFilter(true); } });
  }

  /* ---------------- live updates (Vercel) ---------------- */
  // On the Vercel site, updates and settings come from /api/data (managed in the admin dashboard).
  // If that isn't available (e.g. inside the claude.ai preview), the data built into the page is used.
  async function loadLiveData() {
    try {
      const r = await fetch('/api/data', { cache: 'no-store' });
      if (!r.ok || r.status === 204) return;
      const j = await r.json();
      if (!j || !j.settings || !Array.isArray(j.updates)) return;
      DATA.settings = Object.assign({}, DATA.settings, j.settings);
      DATA.updates = j.updates.filter((u) => u && safeId(u.id));
      bindSettings();
      renderAllUpdates();
      if (current && current.startsWith('article:')) renderArticle(current.slice(8));
    } catch (e) { /* keep the built-in data */ }
  }

  /* ---------------- updates ---------------- */
  const sorted = () => DATA.updates.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
  const firstPara = (t) => String(t || '').split(/\n\s*\n/)[0];
  const metaHTML = (u) => `<div class="meta"><span class="chip-tag">${esc(u.tag || 'Update')}</span><span>${esc(fmtDate(u.date))}</span>${u.pinned ? `<span class="pinned">${icon('pin')}Pinned</span>` : ''}</div>`;
  const EMPTY = `<div class="empty">No updates yet. New announcements from the YLT team will appear here.</div>`;
  function renderAllUpdates() {
    const list = sorted();
    $('#updatesHome').innerHTML = list.length ? list.slice(0, 3).map((u) => {
      const img = safeImg(u.image);
      return `<a class="upd reveal" href="#u-${esc(u.id)}">${img ? `<div class="upd-img"><img src="${esc(img)}" alt="" loading="lazy" decoding="async"></div>` : ''}<div class="upd-body">${metaHTML(u)}<h3>${esc(u.title)}</h3><p>${esc(firstPara(u.body))}</p></div></a>`;
    }).join('') : EMPTY;
    renderUpdatesPage();
  }
  function renderUpdatesPage() {
    const list = sorted();
    $('#updatesPage').innerHTML = list.length ? list.map((u) => {
      const img = safeImg(u.image);
      return `<article class="lrow">
        <a href="#u-${esc(u.id)}" class="upd-img" tabindex="-1" aria-hidden="true">${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async">` : ''}</a>
        <div style="min-width:0">${metaHTML(u)}<h3><a href="#u-${esc(u.id)}">${esc(u.title)}</a></h3><p>${esc(firstPara(u.body))}</p>
          <div class="adm">
            <button class="mini admin-only" data-act="edit" data-id="${esc(u.id)}">${icon('pen')}Edit</button>
            <button class="mini admin-only" data-act="pin" data-id="${esc(u.id)}">${icon('pin')}${u.pinned ? 'Unpin' : 'Pin'}</button>
            <button class="mini danger admin-only" data-act="delete" data-id="${esc(u.id)}">${icon('trash')}Delete</button>
          </div>
        </div>
      </article>`;
    }).join('') : EMPTY;
  }
  function renderArticle(id) {
    const u = DATA.updates.find((x) => x.id === id);
    const box = $('#article');
    if (!u) { box.innerHTML = `<h1>This update isn\u2019t here any more.</h1><p style="color:var(--mute);margin-top:14px">It may have been removed. See <a href="#updates" style="color:var(--green);font-weight:600">all updates</a>.</p>`; return; }
    const img = safeImg(u.image);
    box.innerHTML = `<div style="margin-top:24px">${metaHTML(u)}</div><h1>${esc(u.title)}</h1>${img ? `<div class="article-hero"><img src="${esc(img)}" alt=""></div>` : '<div style="height:28px"></div>'}<div class="article-body"></div><div class="adm" style="margin-top:32px"><button class="mini admin-only" data-act="edit" data-id="${esc(u.id)}">${icon('pen')}Edit this update</button></div>`;
    const body = $('.article-body', box);
    String(u.body || '').split(/\n\s*\n/).forEach((para) => { const p = document.createElement('p'); p.textContent = para.trim(); if (p.textContent) body.appendChild(p); });
  }

  /* ---------------- scroll, nav ---------------- */
  function setupScroll() {
    if (!window.Lenis || RM) return;
    try {
      // per the Lenis skill: GSAP's ticker is the one frame driver, so autoRaf stays off
      lenis = new window.Lenis({ autoRaf: false, duration: 1.1, smoothWheel: true });
      if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
      else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    } catch (e) { lenis = null; }
  }
  let pendingScroll = null;
  function scrollToSel(sel) {
    const el = $(sel);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -20, duration: 1.3 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
  function setupNav() {
    const body = document.body, btn = $('#menuBtn'), menu = $('#menu');
    const setMenu = (open) => {
      body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', String(!open));
      if (open) { lenis && lenis.stop(); if (ANIM) G.from('#menu nav a', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.04, delay: 0.1 }); }
      else lenis && lenis.start();
    };
    btn.onclick = () => setMenu(!body.classList.contains('menu-open'));
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || a.hasAttribute('data-ph')) return;
      if (a.closest('#menu')) setMenu(false);
      if (a.dataset.scroll) {
        e.preventDefault();
        const t = $(a.dataset.scroll);
        if (t && t.offsetParent !== null) scrollToSel(a.dataset.scroll);
        else { pendingScroll = a.dataset.scroll; goHome(); }
        return;
      }
      if (a.getAttribute('href') === '#') {
        e.preventDefault();
        if (current !== 'home') goHome(); else scrollToSel('#top');
      }
    });
    const nav = $('#nav');
    let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      nav.classList.toggle('is-hidden', y > 300 && y > last && !body.classList.contains('menu-open'));
      last = y;
    }, { passive: true });
  }
  function goHome() { history.pushState(null, '', location.pathname + location.search); showRoute(false); }

  /* ---------------- motion ---------------- */
  function split(el) {
    if (!el) return [];
    const existing = $$('.wi', el);
    if (existing.length) return existing;
    const walk = (node) => Array.from(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    return $$('.wi', el);
  }
  function revealWords(el, now) {
    if (!el) return;
    if (!ANIM) return;
    const to = { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.04 };
    if (!now) to.scrollTrigger = { trigger: el, start: 'top 90%', once: true };
    if (window.SplitText) {
      // GSAP SplitText: words masked so each one rises out of its own clip
      if (el._split) el._split.revert();
      el._split = SplitText.create(el, { type: 'words', mask: 'words' });
      G.fromTo(el._split.words, { yPercent: 110 }, to);
      return;
    }
    const words = split(el);
    if (words.length) G.fromTo(words, { yPercent: 110 }, to);
  }
  // scroll reveals are built for the page on screen only, and rebuilt on every page change
  let fontsReady = false;
  function setupMotion() {
    const done = () => { fontsReady = true; motionFor($('.view:not([hidden])')); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(done, done); else done();
  }
  function motionFor(view) {
    if (!ANIM || !fontsReady || !view) return;
    ST.getAll().forEach((t) => t.kill());
    $$('[data-split]', view).forEach((el) => revealWords(el, false));
    const batch = (sel) => ST.batch(sel, {
      start: 'top 92%', once: true,
      onEnter: (els) => G.fromTo(els, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true })
    });
    if ($$('.reveal', view).length) batch($$('.reveal', view));
    batch($$('.join .wrap > *, .foot-top > *'));
    if (view.id === 'view-home') {
      G.to('.hero-img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    ST.refresh();
  }
  function setupMagnetic() {
    if (!FINE || !G || RM) return;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.magnetic');
      $$('.magnetic.is-mag').forEach((m) => { if (m !== el) { m.classList.remove('is-mag'); G.to(m, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, .4)' }); } });
      if (!el) return;
      el.classList.add('is-mag');
      const r = el.getBoundingClientRect();
      G.to(el, { x: (e.clientX - (r.left + r.width / 2)) * 0.25, y: (e.clientY - (r.top + r.height / 2)) * 0.35, duration: 0.5, ease: 'power3.out' });
    }, { passive: true });
  }

  /* ---------------- router (soft fade between pages) ---------------- */
  let current = null;
  const parseRoute = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (['about', 'programme', 'teams', 'impact', 'gallery', 'updates'].includes(h)) return { v: h };
    if (h.startsWith('u-')) return { v: 'article', id: h.slice(2) };
    if (h.startsWith('team-')) return { v: 'team', id: h.slice(5) };
    return { v: 'home' };
  };
  function showRoute(first) {
    const r0 = parseRoute();
    const key = r0.id ? r0.v + ':' + r0.id : r0.v;
    if (key === current) return;
    const swap = () => {
      const r = parseRoute();
      $$('.view').forEach((v) => { v.hidden = v.id !== 'view-' + r.v; });
      if (r.v === 'article') renderArticle(r.id);
      if (r.v === 'gallery') renderMasonry();
      if (r.v === 'team') renderTeam(r.id);
      if (r.v === 'updates') renderUpdatesPage();
      current = r.id ? r.v + ':' + r.id : r.v;
      $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === r.v || (r.v === 'article' && a.dataset.nav === 'updates') || (r.v === 'team' && a.dataset.nav === 'teams')));
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
      motionFor($('#view-' + r.v));
      if (ST) ST.refresh();
      if (pendingScroll) { const s = pendingScroll; pendingScroll = null; setTimeout(() => scrollToSel(s), 80); }
    };
    if (first || !ANIM) { swap(); return; }
    // swap right away; the white veil only fades off on top, so navigation never waits on an animation
    G.killTweensOf('#veil');
    G.set('#veil', { opacity: 1 });
    swap();
    G.to('#veil', { opacity: 0, duration: 0.5, ease: 'power2.out' });
  }
  function setupRouter() {
    addEventListener('hashchange', () => showRoute(false));
    addEventListener('popstate', () => showRoute(false));
    showRoute(true);
  }

  /* ---------------- admin: post updates (owner and editors only) ---------------- */
  let ART = null, ASSETS = null, IS_ADMIN = false, USER = null;
  async function initAdmin() {
    const c = window.claude;
    if (!c || typeof c.use !== 'function') return;
    let user = null;
    try { [user, ART] = await Promise.all([c.use('user'), c.use('artifact')]); } catch (e) { return; }
    USER = user;
    if (!ART || !user) return;
    let ok = false;
    try { ok = !!(await user.canEdit()); } catch (e) {}
    if (!ok) { try { ok = !!(await user.isOwner()); } catch (e) {} }
    if (!ok) return;
    IS_ADMIN = true;
    document.body.classList.add('is-admin');
    $('#adminBar').hidden = false;
    try { ASSETS = await c.use('assets'); } catch (e) { ASSETS = null; }
    if (ASSETS) $('#uploadRow').hidden = false;
  }
  let editing = null, chosenImg = '', pendingDelete = null;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 3200); }
  function setErr(msg) { const e = $('#sheetErr'); e.textContent = msg; e.hidden = !msg; }
  function setTab(tab) {
    $$('#sheet [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $$('#sheet [data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== tab; });
    $('#sheetTitle').textContent = tab === 'settings' ? 'Site settings' : editing ? 'Edit update' : 'Post an update';
    $('#sheetForm').dataset.tab = tab;
    setErr('');
  }
  function renderPicker() {
    const opts = [''].concat(PHOTOS.map((p) => p.src));
    if (chosenImg && !opts.includes(chosenImg)) opts.splice(1, 0, chosenImg);
    $('#pickGrid').innerHTML = opts.map((src) => src
      ? `<button type="button" data-pick="${esc(src)}" aria-pressed="${src === chosenImg}" aria-label="Use this photo"><img src="${esc(src)}" alt="" loading="lazy" decoding="async"></button>`
      : `<button type="button" class="pick-none" data-pick="" aria-pressed="${!chosenImg}">No photo</button>`).join('');
  }
  function openSheet(tab, id) {
    if (!IS_ADMIN) return;
    editing = id || null;
    const u = editing ? DATA.updates.find((x) => x.id === editing) : null;
    $('#fTitle').value = u ? u.title : '';
    $('#fTag').value = u ? (u.tag || 'Announcement') : 'Announcement';
    $('#fDate').value = u ? u.date : todayISO();
    $('#fBody').value = u ? u.body : '';
    $('#fPin').checked = !!(u && u.pinned);
    chosenImg = u ? safeImg(u.image) : '';
    renderPicker();
    const s = DATA.settings;
    $('#sEdition').value = s.edition; $('#sTheme').value = s.theme; $('#sStatus').value = s.status;
    $('#sNext').value = s.nextDate || ''; $('#sApply').value = s.applyUrl || '';
    $('#uploadState').textContent = '';
    setTab(tab);
    $('#sheet').hidden = false;
    lenis && lenis.stop();
    setTimeout(() => (tab === 'settings' ? $('#sEdition') : $('#fTitle')).focus(), 60);
  }
  function closeSheet() { $('#sheet').hidden = true; lenis && lenis.start(); }
  // Security model: the claude.ai artifact service only accepts a publish from the owner or an editor
  // (anyone else is refused server-side with not_writer). The admin UI is hidden for everyone else, the
  // permission is re-checked right before every publish, and saved content is cleaned and length-limited.
  const TAGS = ['Announcement', 'Edition', 'Event', 'Spotlight', 'Gallery'];
  const STATUSES = ['In session', 'Applications open', 'Coming soon', 'Completed'];
  const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
  function cleanData(d) {
    const s0 = d.settings || {};
    return {
      settings: {
        edition: clip(s0.edition, 10) || '3.0',
        theme: clip(s0.theme, 60) || 'Leadership in Motion',
        status: STATUSES.includes(s0.status) ? s0.status : 'In session',
        nextDate: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s0.nextDate || '') ? s0.nextDate : '',
        applyUrl: safeUrl(clip(s0.applyUrl, 500))
      },
      updates: (d.updates || []).filter((u) => u && safeId(u.id)).slice(0, 200).map((u) => ({
        id: u.id,
        title: clip(u.title, 120),
        body: clip(u.body, 4000),
        tag: TAGS.includes(u.tag) ? u.tag : 'Announcement',
        date: /^\d{4}-\d{2}-\d{2}$/.test(u.date || '') ? u.date : todayISO(),
        image: safeImg(u.image),
        pinned: !!u.pinned
      })).filter((u) => u.title && u.body)
    };
  }
  async function stillAdmin() {
    if (!USER) return false;
    try { if (await USER.canEdit()) return true; } catch (e) {}
    try { return !!(await USER.isOwner()); } catch (e) { return false; }
  }
  async function save(next, okMsg) {
    if (!ART) { setErr('Publishing isn\u2019t available in this view.'); return false; }
    if (!(await stillAdmin())) { setErr('Only the site owner or an editor can publish changes.'); return false; }
    next = cleanData(next);
    const btns = $$('#sheetSubmit, #confirmYes');
    btns.forEach((b) => (b.disabled = true));
    setErr('');
    toast('Publishing\u2026');
    store.set('ylt-skip-gate', '1'); // the publish reloads the page; don't make the admin slide in again
    try {
      await ART.publish(window.YLT_SHELL.document(next));
      DATA = next;
      toast(okMsg);
      return true;
    } catch (e) {
      const code = e && e.code;
      if (code === 'conflict') { toast('A newer version was just published. Loading it now.'); return false; }
      const msg = ['not_writer', 'not_granted', 'consent_required', 'capability_disabled', 'not_declared', 'capability_removed'].includes(code)
        ? 'This view can\u2019t publish. Open the site while signed in to claude.ai as its owner or an editor.'
        : code === 'rate_limited' ? 'Too many saves in a short time. Wait a minute, then publish again.'
        : code === 'too_large' ? 'That\u2019s too large to save. Shorten the story and try again.'
        : 'Publishing didn\u2019t go through. Check your connection and try again.';
      setErr(msg); toast(msg);
      return false;
    } finally { btns.forEach((b) => (b.disabled = false)); }
  }
  function setupSheet() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-admin]');
      if (a) { e.preventDefault(); openSheet(a.dataset.admin === 'settings' ? 'settings' : 'post'); return; }
      const act = e.target.closest('[data-act]');
      if (!act || !IS_ADMIN) return;
      e.preventDefault();
      const id = act.dataset.id;
      const u = DATA.updates.find((x) => x.id === id);
      if (!u) return;
      if (act.dataset.act === 'edit') openSheet('post', id);
      if (act.dataset.act === 'pin') {
        const next = JSON.parse(JSON.stringify(DATA));
        next.updates.forEach((x) => { if (x.id === id) x.pinned = !x.pinned; });
        save(next, u.pinned ? 'Unpinned.' : 'Pinned to the top.');
      }
      if (act.dataset.act === 'delete') {
        pendingDelete = id;
        $('#confirmText').textContent = `\u201c${u.title}\u201d will be removed from the site for everyone.`;
        $('#confirm').hidden = false;
        $('#confirmNo').focus();
      }
    });
    $('#confirmNo').onclick = () => { $('#confirm').hidden = true; pendingDelete = null; };
    $('#confirmYes').onclick = async () => {
      if (!pendingDelete) return;
      const next = JSON.parse(JSON.stringify(DATA));
      next.updates = next.updates.filter((x) => x.id !== pendingDelete);
      if (await save(next, 'Update deleted.')) { $('#confirm').hidden = true; pendingDelete = null; }
    };
    $$('#sheet [data-close]').forEach((b) => (b.onclick = closeSheet));
    $('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
    $$('#sheet [data-tab]').forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));
    $('#pickGrid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      chosenImg = b.dataset.pick;
      $$('#pickGrid [data-pick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    $('#fUpload').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f || !ASSETS) return;
      if (f.size > 20 * 1024 * 1024) { $('#uploadState').textContent = 'That photo is over 20 MB. Choose a smaller one.'; return; }
      $('#uploadState').textContent = 'Uploading\u2026';
      try {
        const r = await ASSETS.upload(f);
        chosenImg = safeImg(r.url) || ('/_blob/' + safeId(r.id));
        renderPicker();
        $('#uploadState').textContent = 'Uploaded and selected.';
      } catch (err) { $('#uploadState').textContent = 'Upload failed. Try another photo, or pick one from the gallery.'; }
      e.target.value = '';
    });
    $('#sheetForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const next = JSON.parse(JSON.stringify(DATA));
      if ($('#sheetForm').dataset.tab === 'settings') {
        const apply = $('#sApply').value.trim();
        if (apply && !safeUrl(apply)) { setErr('The application link must start with https://'); $('#sApply').focus(); return; }
        next.settings = { edition: $('#sEdition').value.trim() || DATA.settings.edition, theme: $('#sTheme').value.trim() || DATA.settings.theme, status: $('#sStatus').value, nextDate: $('#sNext').value, applyUrl: apply };
        if (await save(next, 'Settings published.')) closeSheet();
        return;
      }
      const title = $('#fTitle').value.trim(), body = $('#fBody').value.trim();
      if (!title) { setErr('Add a headline before publishing.'); $('#fTitle').focus(); return; }
      if (!body) { setErr('Add the story before publishing.'); $('#fBody').focus(); return; }
      const item = { id: editing || ('u' + Date.now().toString(36)), title, body, tag: $('#fTag').value, date: $('#fDate').value || todayISO(), image: chosenImg, pinned: $('#fPin').checked };
      if (editing) next.updates = next.updates.map((x) => (x.id === editing ? item : x));
      else next.updates.unshift(item);
      if (await save(next, editing ? 'Update saved.' : 'Update published.')) closeSheet();
    });
  }
})();
