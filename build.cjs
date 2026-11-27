// Builds index.html from shell.js and the seed data. Run: node build.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { globalThis: {} };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'shell.js'), 'utf8'), ctx);

const seed = {
  settings: {
    edition: '3.0',
    theme: 'Leadership in Motion',
    status: 'In session',
    nextDate: '',
    applyUrl: ''
  },
  updates: [
    {
      id: 'ylt-3-live',
      title: 'YLT 3.0: Leadership in Motion is in session',
      tag: 'Edition',
      date: '2026-11-27',
      image: 'img/p0531.jpg',
      pinned: true,
      body: 'Twenty-one days of 5:00 and 19:00 sessions, seven gemstone teams, and two books read together: Start With Why and The Art of War.\n\nThis edition the facilitator team carried more of the work than ever. Thank you to everyone showing up morning and evening.'
    },
    {
      id: 'pressure-room-finale',
      title: 'The Pressure Room finale is this Saturday',
      tag: 'Event',
      date: '2026-11-27',
      image: 'img/p0551.jpg',
      pinned: false,
      body: 'Every Saturday of 3.0, teams have faced a real-world case and presented how they would solve it. The last Pressure Room runs this Saturday, alongside each team presenting the gemstone identity it carries.'
    },
    {
      id: 'take-the-lead-2-photos',
      title: 'Take the Lead 2.0, in pictures',
      tag: 'Gallery',
      date: '2026-07-03',
      image: 'img/p0627.jpg',
      pinned: false,
      body: 'Photos from the 2.0 celebration are in the gallery: the speakers, the personal stories and the certificate moments.'
    }
  ]
};

fs.writeFileSync(path.join(__dirname, 'page.html'), ctx.YLT_SHELL.build(seed));
console.log('page.html (artifact) + site.html (Vercel) written');
fs.writeFileSync(path.join(__dirname, 'preview.html'), ctx.YLT_SHELL.document(seed));
// Vercel: the full page served at / and the starting data for the admin dashboard
fs.writeFileSync(path.join(__dirname, 'site.html'), ctx.YLT_SHELL.document(seed));
fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'data', 'seed.json'), JSON.stringify(seed, null, 1));
