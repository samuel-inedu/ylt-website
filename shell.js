/* The page's canonical source. index.html is built from this (build.js),
   and the admin panel rebuilds it from here when it publishes an update. */
(function (root) {
  var HEAD = [
    '<title>Young Leaders Tribe</title>',
    '<meta name="claude:viewport-fit-sides" content="cover">',
    '<meta name="description" content="Young Leaders Tribe (YLT) builds young leaders who take initiative and raise other leaders: a 21-day programme, community projects and a celebration, twice a year.">',
    '<meta name="theme-color" content="#ffffff">',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap">',
    '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>',
    '<link rel="preload" href="fonts/druk-wide-bold.ttf" as="font" type="font/ttf" crossorigin>',
    '<link rel="preload" href="content.html" as="fetch" crossorigin>',
    '<link rel="stylesheet" href="styles.css">'
  ].join('\n');

  var BOOT_MARK = (function () {
    var cols = ['#1d7a44', '#a8d24c', '#17a38b', '#f2a63a', '#1d7a44', '#a8d24c', '#17a38b', '#f2a63a'];
    var s = '<svg class="boot-mark" viewBox="0 0 100 100" aria-hidden="true">';
    for (var i = 0; i < 8; i++) {
      s += '<path d="M50 6 L66 26 L56 26 L56 40 L44 40 L44 26 L34 26 Z" fill="' + cols[i] + '" transform="rotate(' + (i * 45) + ' 50 50)"/>';
    }
    return s + '</svg>';
  })();

  var TAIL = [
    '<div id="app"></div>',
    '<div class="boot" id="boot"><span class="boot-dot"></span></div>',
    '<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></' + 'script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></' + 'script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></' + 'script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Draggable.min.js"></' + 'script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/InertiaPlugin.min.js"></' + 'script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Flip.min.js"></' + 'script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></' + 'script>',
    '<script defer src="shell.js"></' + 'script>',
    '<script defer src="app.js"></' + 'script>'
  ].join('\n');

  root.YLT_SHELL = {
    skeleton: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>',
    build: function (data) {
      var json = JSON.stringify(data, null, 1).replace(/</g, '\\u003c');
      return HEAD + '\n<script type="application/json" id="ylt-data">' + json + '</' + 'script>\n' + TAIL + '\n';
    },
    document: function (data) {
      return this.skeleton + this.build(data) + '</body></html>';
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
