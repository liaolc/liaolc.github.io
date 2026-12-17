// Stars in the top bar, shown only at night (moon).
//
// How many: a Gaussian draw, mean 4, variance 1.5 (sd = sqrt 1.5), rounded, at least 1.
// On phones (760px wide or less) it is 1 or 2 instead, at random.
// For each one, a coin flip picks a single star or a preset string.
// Then one of its stars (picked at random) may become a kaomoji instead.
// Never on the first draw of a visit; after that the chance starts at 3% and
// rises 1 point with each moon click, up to 15%.
// They go only in the free space of the top bar, between the last page link
// and the sun/moon toggle.
// Width check: each star must fit in that gap without touching the text or
// another star. When a preset is too wide (a narrow phone, say), it is swapped
// for a single star; if even that has no room, it is left out.
// Switching to moon draws a fresh set; switching to sun hides them.
(function () {
  var SINGLE = [
    "✦", "✧", "✩", "⋆", "˚", "˖", "⊹", "₊",
    "★", "☆", "✫", "✬", "✭", "✮", "✯", 
    "∗", "⁎", "＊", "﹡", "·", "•", "°", "☁", "☄"
  ];
  var PRESETS = [
    "⋅˚₊‧",
    "‧₊˚⋅",
    "⋅˚₊‧ ✦ ‧₊˚⋅",
    "· ˚ * . . * ·",
    "· ˚ * . ˚ ☾ . * ·",
    "✧ ･ﾟ: * ✧ ･ﾟ:*"
  ];

  var KAOMOJI = [
    "( ˘ ³˘)♥", "(｡•̀ᴗ-)✧", "( ˊᵕˋ )♡.°⑅", "(・ω・)ﾉｼ", "(｡･ω･｡)ﾉ♡",
    "( っ'-')╮ =͟͟͞͞★", "(づ｡◕‿‿◕｡)づ", "( ˙꒳˙ )", "(・∀・)", "( *ˊᵕˋ)ﾉ",
    "(｡-人-｡)", "(˘︶˘).｡*♡", "( ◡‿◡ )", "(づ￣ ³￣)づ", "(つ✧ω✧)つ",
    "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", "(☆▽☆)", "(✧ω✧)", "(人 •͈ᴗ•͈)", "( ˘ω˘ )zzZ",
    "( -ω- )｡o○", "(∪｡∪)｡｡｡zzZ", "(つ . •́ _ʖ •̀ .)つ", "ʕ •ᴥ•ʔ", "ʕ·ᴥ·ʔ",
    "(=^･ω･^=)", "(=^･ｪ･^=)", "( •⌄• ू )✧"
  ];

  var MEAN = 4, SD = Math.sqrt(1.5);
  var PHONE = "(max-width: 760px)";
  var PHONE_MAX = 2;
  var KAOMOJI_START = 0.03;   // chance on the 2nd draw of a visit
  var KAOMOJI_STEP = 0.01;    // added for each draw after that
  var KAOMOJI_MAX = 0.15;

  function kaomojiChance(draw) {      // draw 0 is the first of the visit
    if (draw < 1) return 0;
    return Math.min(KAOMOJI_MAX, KAOMOJI_START + KAOMOJI_STEP * (draw - 1));
  }
  var TEXT_GAP = 18;   // keep this far from words, in px
  var STAR_GAP = 10;   // and this far from each other
  var TRIES = 60;      // random positions tried per star
  var RIGHT_BIAS = 0.4; // < 1 leans stars toward the toggle on the right; 1 = even spread

  var root = document.documentElement;
  var picks = [];

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function gaussian() {               // Box–Muller
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function isPhone() { return window.matchMedia(PHONE).matches; }

  // Count the draws in this visit, so the first one never has a kaomoji.
  function nextDraw() {
    var n = 0;
    try { n = +sessionStorage.getItem("starDraws") || 0; sessionStorage.setItem("starDraws", n + 1); } catch (e) {}
    return n;
  }

  function sample() {
    var count = isPhone()
      ? 1 + Math.floor(Math.random() * PHONE_MAX)
      : Math.max(1, Math.round(MEAN + SD * gaussian()));
    var withKaomoji = Math.random() < kaomojiChance(nextDraw());
    var which = Math.floor(Math.random() * count);
    picks = [];
    for (var i = 0; i < count; i++) {
      var preset = Math.random() < 0.5;
      var p = { text: preset ? pick(PRESETS) : pick(SINGLE), wide: preset, fallback: pick(SINGLE) };
      if (withKaomoji && i === which)
        p = { text: pick(KAOMOJI), wide: true, fallback: pick(SINGLE), kaomoji: true };
      picks.push(p);
    }
    // place the kaomoji first so it gets the room it needs
    picks.sort(function (a, b) { return (b.kaomoji ? 1 : 0) - (a.kaomoji ? 1 : 0); });
  }

  var layer = document.createElement("div");
  layer.className = "stars";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  // The free gap in the top bar, in page coordinates (or none).
  function freeSpace() {
    var nav = document.querySelector(".places");
    var toggle = nav && nav.querySelector(".toggle");
    var links = nav ? nav.querySelectorAll("a") : [];
    if (!toggle || !links.length) return [];
    var last = links[links.length - 1].getBoundingClientRect();
    var t = toggle.getBoundingClientRect();
    if (Math.abs(t.top - last.top) >= last.height) return [];   // toggle wrapped to its own line
    var r = {
      left: last.right + TEXT_GAP + window.scrollX,
      right: t.left - TEXT_GAP + window.scrollX,
      top: last.top - 2 + window.scrollY,
      bottom: last.bottom + 2 + window.scrollY
    };
    return r.right - r.left > 4 ? [r] : [];
  }

  function overlaps(a, b) {
    return a.left < b.right + STAR_GAP && b.left < a.right + STAR_GAP &&
           a.top < b.bottom + STAR_GAP && b.top < a.bottom + STAR_GAP;
  }

  // Try to put a span of size w×h somewhere free. Returns its box or null.
  function place(w, h, rects, taken) {
    var fits = rects.filter(function (r) { return r.right - r.left >= w && r.bottom - r.top >= h; });
    if (!fits.length) return null;
    for (var k = 0; k < TRIES; k++) {
      var r = pick(fits);
      var left = r.left + Math.pow(Math.random(), RIGHT_BIAS) * (r.right - r.left - w);
      var top = r.top + Math.random() * (r.bottom - r.top - h);
      var box = { left: left, top: top, right: left + w, bottom: top + h };
      if (!taken.some(function (t) { return overlaps(box, t); })) return box;
    }
    return null;
  }

  function layout() {
    layer.textContent = "";
    if (!root.classList.contains("dark")) return;
    var rects = freeSpace(), taken = [];
    var limit = isPhone() ? PHONE_MAX : Infinity;
    picks.forEach(function (p) {
      if (taken.length >= limit) return;
      var options = p.wide ? [p.text, p.fallback] : [p.text];
      for (var j = 0; j < options.length; j++) {
        var s = document.createElement("span");
        s.className = j === 0 && p.kaomoji ? "star kaomoji" : "star";
        s.textContent = options[j];
        layer.appendChild(s);
        var box = place(s.offsetWidth, s.offsetHeight, rects, taken);
        if (box) {
          s.style.left = box.left + "px";
          s.style.top = box.top + "px";
          taken.push(box);
          return;
        }
        layer.removeChild(s);      // no room: try the single star, or skip
      }
    });
    layer.dataset.placed = taken.length + "/" + picks.length;
  }

  function show() {
    sample();
    layer.classList.remove("shown");
    layout();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { layer.classList.add("shown"); });
    });
  }

  function hide() {
    layer.classList.remove("shown");
    layer.textContent = "";
  }

  // React to the sun/moon toggle.
  var wasDark = root.classList.contains("dark");
  new MutationObserver(function () {
    var dark = root.classList.contains("dark");
    if (dark === wasDark) return;
    wasDark = dark;
    if (dark) show(); else hide();
  }).observe(root, { attributes: true, attributeFilter: ["class"] });

  var timer;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(layout, 120);
  });

  // Already at night when the page opens (moon carried over from another page).
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    if (root.classList.contains("dark")) show();
  });
})();
