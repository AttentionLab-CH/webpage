/*
 * AttentionLab parts grid animation
 * The parts of the "a" on a grid of squares, sliding into place.
 *
 * Use:
 *   <div data-al-parts="puzzle"></div>
 *   <script src="parts-grid.js"></script>
 *
 * Attributes (all optional):
 *   data-al-parts   animation: cascade | shuffle | puzzle | rows | build | drift | turn
 *   data-cols       squares per row: 3 (brand grid, 3 x 4), 4 (4 x 3), 6 (6 x 2)
 *   data-radius     corner radius in px of the whole grid (default 0)
 *   data-seed       number; same seed = same movement every time
 *   data-start      "view" (default, plays when scrolled into view) | "load" | "manual"
 *   data-speed      1 = normal, 0.5 = slower, 2 = faster
 *
 * JavaScript:
 *   const grid = ALParts.mount(element, { variant: 'puzzle', cols: 3 });
 *   grid.play(); grid.seek(1200); grid.duration;
 *
 * People who turn on "reduce motion" in their system settings see the
 * finished grid without movement.
 */
(function () {
  'use strict';

  var FOREST = '#1E5A40', CREAM = '#F7F3E8', SUN = '#F2B53A', LIME = '#D6EC6B', SAGE = '#B9CDB3';

  // The twelve squares, in brand order (3 x 4). kind = how the inner shape builds in.
  var PARTS = [
    { bg: LIME,   kind: 'sweep',  origin: '0px 200px',   from: -90, svg: '<path d="M0 200 V0 A200 200 0 0 1 200 200 Z" fill="' + FOREST + '"/>' },
    { bg: FOREST, kind: 'pop',    origin: '100px 100px',            svg: '<circle cx="100" cy="100" r="56" fill="' + SUN + '"/>' },
    { bg: SAGE,   kind: 'rise',                                     svg: '<path d="M0 200 A100 100 0 0 1 200 200 Z" fill="' + FOREST + '"/>' },
    { bg: FOREST, kind: 'draw',   origin: '100px 100px',            svg: '<circle cx="100" cy="100" r="53" fill="none" stroke="' + LIME + '" stroke-width="32" stroke-dasharray="333.01" stroke-dashoffset="0"/>' },
    { bg: LIME,   kind: 'grow',   origin: '100px 175px',            svg: '<rect x="76" y="25" width="48" height="150" rx="24" fill="' + FOREST + '"/>' },
    { bg: CREAM,  kind: 'sweep',  origin: '200px 200px', from: 90,  svg: '<path d="M200 200 H0 A200 200 0 0 1 200 0 Z" fill="' + FOREST + '"/>' },
    { bg: SAGE,   kind: 'none',                                     svg: '' },
    { bg: FOREST, kind: 'hang',                                     svg: '<path d="M0 0 H200 A100 100 0 0 1 0 0 Z" fill="' + SAGE + '"/>' },
    { bg: SUN,    kind: 'pop',    origin: '100px 100px',            svg: '<circle cx="100" cy="100" r="29" fill="' + FOREST + '"/>' },
    { bg: FOREST, kind: 'sweep',  origin: '200px 200px', from: -90, svg: '<path d="M200 200 H0 A200 200 0 0 1 200 0 Z" fill="' + LIME + '"/>' },
    { bg: CREAM,  kind: 'drop',   origin: '100px 100px',            svg: '<circle cx="100" cy="100" r="36" fill="' + SUN + '"/>' },
    { bg: LIME,   kind: 'slide',                                    svg: '<path d="M0 0 A100 100 0 0 1 0 200 Z" fill="' + FOREST + '"/>' }
  ];

  // Easing curves. Named so the motion stays consistent across variants.
  var EASE = {
    glide:  'cubic-bezier(0.22, 1, 0.36, 1)',     // fast start, long soft landing
    spring: 'cubic-bezier(0.34, 1.45, 0.64, 1)',  // small overshoot
    snap:   'cubic-bezier(0.5, 1.6, 0.4, 0.9)',   // short, springy one-cell shift
    shift:  'cubic-bezier(0.65, 0, 0.35, 1)',     // calm ease in and out
    settle: 'cubic-bezier(0.2, 0.9, 0.25, 1.15)', // lands with a soft bounce
    linear: 'linear'
  };

  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function between(r, a, b) { return a + (b - a) * r(); }

  // ---- tracks: a list of timed states per element, turned into one animation each
  function Track(state) { this.k = [{ t: 0, s: clone(state), e: EASE.linear }]; }
  function clone(o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }
  Track.prototype.last = function () { return this.k[this.k.length - 1]; };
  Track.prototype.to = function (t0, t1, patch, easing) {
    var last = this.last();
    if (t0 > last.t) { this.k.push({ t: t0, s: clone(last.s), e: EASE.linear }); last = this.last(); }
    last.e = easing || EASE.glide;
    var s = clone(last.s); for (var k in patch) s[k] = patch[k];
    this.k.push({ t: t1, s: s, e: EASE.linear });
    return this;
  };
  // A move with keyframes in between: steps = [[time, patch, easingToNext], ...]
  Track.prototype.path = function (t0, steps, easing) {
    var last = this.last();
    if (t0 > last.t) { this.k.push({ t: t0, s: clone(last.s), e: EASE.linear }); last = this.last(); }
    last.e = easing;
    for (var i = 0; i < steps.length; i++) {
      var s = clone(this.last().s), p = steps[i][1];
      for (var k in p) s[k] = p[k];
      this.k.push({ t: steps[i][0], s: s, e: steps[i][2] || EASE.linear });
    }
    return this;
  };

  function tileCss(s) {
    return { transform: 'translate(' + (s.x * 100) + '%,' + (s.y * 100) + '%) scale(' + s.sc + ')', opacity: s.o };
  }
  function shapeCss(s) {
    var o = { transform: 'translate(' + s.tx + 'px,' + s.ty + 'px) rotate(' + s.r + 'deg) scale(' + s.sx + ',' + s.sy + ')', opacity: s.o };
    if (s.d !== undefined) o.strokeDashoffset = s.d;
    return o;
  }

  // ---- the variants. Each fills tracks and returns the total duration in ms.
  // pos(i) = home cell of part i on this layout.
  var VARIANTS = {

    // Diagonal wave: squares rise and settle from the top left corner outwards.
    cascade: function (g, r) {
      var end = 0;
      g.tiles.forEach(function (tl, i) {
        var h = g.home[i], d = 120 + (h.c + h.r) * 85 + between(r, 0, 60), dur = between(r, 620, 900);
        tl.track = new Track({ x: h.c, y: h.r + 0.55, sc: 0.62, o: 0 });
        tl.track.to(d, d + dur, { y: h.r, sc: 1, o: 1 }, EASE.spring);
        end = Math.max(end, d + dur);
      });
      return end + 200;
    },

    // Shuffled squares find their place: short trips first, long ones last.
    shuffle: function (g, r) {
      var n = g.tiles.length, slots = g.home.map(function (h, i) { return i; });
      for (var s = 0; s < 40; s++) { // mix with random swaps, half of them between neighbours
        var a = Math.floor(r() * n), b;
        if (r() < 0.5) { var nb = g.neighbours(a); b = nb[Math.floor(r() * nb.length)]; } else b = Math.floor(r() * n);
        var t = slots[a]; slots[a] = slots[b]; slots[b] = t;
      }
      var order = g.tiles.map(function (tl, i) {
        var from = g.home[slots[i]], to = g.home[i];
        return { i: i, from: from, to: to, dist: Math.abs(from.c - to.c) + Math.abs(from.r - to.r) };
      }).sort(function (a, b) { return a.dist - b.dist || r() - 0.5; });
      var t = 350, end = 0;
      order.forEach(function (m, k) {
        var tl = g.tiles[m.i];
        tl.track = new Track({ x: m.from.c, y: m.from.r, sc: 1, o: 1 });
        tl.z = m.dist;
        if (m.dist === 0) return;
        var dur = m.dist === 1 ? between(r, 360, 460) : 420 + m.dist * 130 + between(r, -60, 80);
        if (m.dist === 1) {
          tl.track.to(t, t + dur, { x: m.to.c, y: m.to.r }, EASE.snap);
        } else { // speed up, lift slightly, glide in
          tl.track.path(t, [
            [t + dur * 0.4, { x: m.from.c + (m.to.c - m.from.c) * 0.3, y: m.from.r + (m.to.r - m.from.r) * 0.3, sc: 0.92 }, EASE.glide],
            [t + dur, { x: m.to.c, y: m.to.r, sc: 1 }]
          ], 'cubic-bezier(0.5, 0, 0.9, 0.6)');
        }
        end = Math.max(end, t + dur);
        t += m.dist === 1 ? between(r, 90, 170) : between(r, 160, 260);
      });
      return end + 250;
    },

    // Sliding puzzle: one square is missing, the others shift exactly one cell at a time.
    puzzle: function (g, r) {
      var n = g.tiles.length, blankPart = n === 12 ? 6 : n - 1;
      var at = g.home.map(function (h, i) { return i; }); // cell -> part
      var blank = blankPart, moves = [], prev = -1;
      for (var s = 0; s < 14; s++) { // random walk of the empty cell, never straight back
        var nb = g.neighbours(blank).filter(function (c) { return c !== prev; });
        var c = nb[Math.floor(r() * nb.length)];
        moves.push({ part: at[c], from: c, to: blank });
        at[blank] = at[c]; at[c] = blankPart; prev = blank; blank = c;
      }
      // play back in reverse: each move puts one square one cell closer to home
      var cellOf = {}; at.forEach(function (p, c) { cellOf[p] = c; });
      g.tiles.forEach(function (tl, i) {
        var h = g.home[i === blankPart ? i : cellOf[i]];
        tl.track = i === blankPart ? new Track({ x: h.c, y: h.r, sc: 0.6, o: 0 }) : new Track({ x: h.c, y: h.r, sc: 1, o: 1 });
      });
      var t = 450;
      for (var m = moves.length - 1; m >= 0; m--) {
        var mv = moves[m], tl = g.tiles[mv.part], from = g.home[mv.to], to = g.home[mv.from];
        var dur = between(r, 260, 420);
        tl.track.to(t, t + dur, { x: to.c, y: to.r }, r() < 0.35 ? EASE.snap : EASE.shift);
        t += dur + (r() < 0.25 ? between(r, 160, 300) : between(r, 20, 90));
      }
      g.tiles[blankPart].track.to(t + 80, t + 680, { o: 1, sc: 1 }, EASE.spring);
      return t + 900;
    },

    // Short endless loop: two 2 x 2 blocks of squares turn one cell at a time, one clockwise,
    // one counterclockwise. After four turns every square is home again, so it repeats without a jump.
    turn: function (g, r) {
      var cols = g.cols, rows = g.rows, at = g.home.map(function (h, i) { return i; });
      g.tiles.forEach(function (tl, i) { tl.track = new Track({ x: g.home[i].c, y: g.home[i].r, sc: 1, o: 1 }); });
      function cell(c, rr) { return rr * cols + c; }
      var blocks = [{ c: 0, r: 0, cw: true }, { c: cols - 2, r: rows - 2, cw: false }];
      var EASE_TURN = 'cubic-bezier(0.7, 0, 0.2, 1.12)';
      var t = 700;
      for (var beat = 0; beat < 4; beat++) {
        blocks.forEach(function (b, k) {
          var ring = [cell(b.c, b.r), cell(b.c + 1, b.r), cell(b.c + 1, b.r + 1), cell(b.c, b.r + 1)];
          if (!b.cw) ring.reverse();
          var start = t + k * 140, dur = 520, moved = ring.map(function (c) { return at[c]; });
          ring.forEach(function (c, j) {
            var dest = g.home[ring[(j + 1) % 4]];
            g.tiles[moved[j]].track.to(start, start + dur, { x: dest.c, y: dest.r }, EASE_TURN);
          });
          ring.forEach(function (c, j) { at[ring[(j + 1) % 4]] = moved[j]; });
        });
        t += 660 + [260, 420, 300, 0][beat];
      }
      g.loop = true;
      return t + 400;
    },

    // Rows come in from alternating sides, stop one cell short, then shift exactly one into place.
    rows: function (g, r) {
      var end = 0;
      g.tiles.forEach(function (tl, i) {
        var h = g.home[i], dir = h.r % 2 ? 1 : -1, far = g.cols + 1;
        var d = 150 + h.r * between(r, 140, 200), travel = between(r, 700, 900), pause = between(r, 120, 260), shift = between(r, 380, 460);
        tl.track = new Track({ x: h.c + dir * far, y: h.r, sc: 1, o: 1 });
        tl.track.path(d, [
          [d + travel, { x: h.c + dir }, EASE.linear],
          [d + travel + pause, {}, EASE.snap],
          [d + travel + pause + shift, { x: h.c }]
        ], EASE.glide);
        end = Math.max(end, d + travel + pause + shift);
      });
      return end + 250;
    },

    // Squares appear, then each shape builds itself: sweeps, rises, pops, draws, drops.
    build: function (g, r) {
      var order = g.tiles.map(function (tl, i) { return i; }).sort(function () { return r() - 0.5; });
      var end = 0;
      g.tiles.forEach(function (tl, i) {
        var h = g.home[i], d = 80 + (h.c + h.r) * 45;
        tl.track = new Track({ x: h.c, y: h.r, sc: 0.85, o: 0 });
        tl.track.to(d, d + 420, { sc: 1, o: 1 }, EASE.glide);
      });
      var t = 520;
      order.forEach(function (i) {
        var p = PARTS[g.part[i]], tl = g.tiles[i], st, dur = between(r, 520, 820);
        var base = { tx: 0, ty: 0, r: 0, sx: 1, sy: 1, o: 1 };
        switch (p.kind) {
          case 'sweep': st = clone(base); st.r = p.from; st.o = 0;
            tl.shape = new Track(st).path(t, [[t + 80, { o: 1 }, EASE.glide], [t + dur, { r: 0 }]], EASE.linear); break;
          case 'pop': st = clone(base); st.sx = st.sy = 0;
            tl.shape = new Track(st).to(t, t + dur * 0.8, { sx: 1, sy: 1 }, EASE.spring); break;
          case 'rise': st = clone(base); st.ty = 110;
            tl.shape = new Track(st).to(t, t + dur, { ty: 0 }, EASE.settle); break;
          case 'hang': st = clone(base); st.ty = -110;
            tl.shape = new Track(st).to(t, t + dur, { ty: 0 }, EASE.settle); break;
          case 'slide': st = clone(base); st.tx = -110;
            tl.shape = new Track(st).to(t, t + dur, { tx: 0 }, EASE.settle); break;
          case 'grow': st = clone(base); st.sy = 0;
            tl.shape = new Track(st).to(t, t + dur, { sy: 1 }, EASE.spring); break;
          case 'draw': st = clone(base); st.d = 333.01; st.r = -90;
            tl.shape = new Track(st).to(t, t + dur * 1.25, { d: 0, r: 0 }, EASE.glide); break;
          case 'drop': st = clone(base); st.ty = -170;
            tl.shape = new Track(st).path(t, [[t + dur * 0.55, { ty: 0 }, EASE.snap], [t + dur * 0.7, { ty: -14 }, 'ease-in'], [t + dur * 0.85, { ty: 0 }]], 'cubic-bezier(0.55, 0, 1, 0.45)'); break;
          default: return;
        }
        end = Math.max(end, t + dur * 1.25);
        t += between(r, 70, 150);
      });
      return end + 250;
    },

    // Calm loop for backgrounds: neighbours swap places now and then, then everything returns.
    drift: function (g, r) {
      var at = g.home.map(function (h, i) { return i; }), cellOf = at.slice();
      g.tiles.forEach(function (tl, i) { tl.track = new Track({ x: g.home[i].c, y: g.home[i].r, sc: 1, o: 1 }); });
      var swaps = [], t = 900;
      for (var s = 0; s < 7; s++) {
        var a = Math.floor(r() * at.length), nb = g.neighbours(a), b = nb[Math.floor(r() * nb.length)];
        swaps.push([a, b]);
      }
      var all = swaps.concat(swaps.slice().reverse());
      all.forEach(function (sw) {
        var pa = at[sw[0]], pb = at[sw[1]], dur = between(r, 900, 1200);
        var ha = g.home[sw[1]], hb = g.home[sw[0]];
        g.tiles[pa].track.to(t, t + dur, { x: ha.c, y: ha.r }, EASE.shift);
        g.tiles[pb].track.to(t + 60, t + dur + 60, { x: hb.c, y: hb.r }, EASE.shift);
        at[sw[0]] = pb; at[sw[1]] = pa;
        t += dur + between(r, 1300, 2000);
      });
      g.loop = true;
      return t;
    }
  };

  // ---- grid setup
  var STYLE = '.al-parts{position:relative;width:100%;overflow:hidden}' +
    '.al-parts-stage{position:relative;margin:0 auto;overflow:hidden}' +
    '.al-parts-tile{position:absolute;left:0;top:0;width:var(--al-cell);height:var(--al-cell);will-change:transform}' +
    '.al-parts-tile svg{display:block;width:100%;height:100%;overflow:hidden}' +
    '.al-parts-shape{transform-box:view-box}';
  function injectStyle() {
    if (document.getElementById('al-parts-style')) return;
    var s = document.createElement('style'); s.id = 'al-parts-style'; s.textContent = STYLE; document.head.appendChild(s);
  }

  // Order of parts for wider layouts, so the same squares still sit next to each other nicely.
  var LAYOUTS = { 3: [0,1,2,3,4,5,6,7,8,9,10,11], 4: [0,1,2,9,3,4,5,10,6,7,8,11], 6: [0,1,2,3,4,5,6,7,8,9,10,11] };

  function mount(el, opts) {
    injectStyle();
    opts = opts || {};
    var variant = opts.variant || el.getAttribute('data-al-parts') || 'cascade';
    var cols = +(opts.cols || el.getAttribute('data-cols') || 3);
    if (!LAYOUTS[cols]) cols = 3;
    var rows = 12 / cols;
    var radius = +(opts.radius || el.getAttribute('data-radius') || 0);
    var seed = +(opts.seed || el.getAttribute('data-seed') || 7);
    var speed = +(opts.speed || el.getAttribute('data-speed') || 1);
    var start = opts.start || el.getAttribute('data-start') || 'view';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && !opts.ignoreReducedMotion;

    el.classList.add('al-parts');
    el.innerHTML = '';
    el.setAttribute('role', 'img');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'AttentionLab graphic: the parts of the letter a on a grid of squares');
    var stage = document.createElement('div');
    stage.className = 'al-parts-stage';
    stage.style.borderRadius = radius + 'px';
    el.appendChild(stage);

    var order = LAYOUTS[cols];
    var g = { cols: cols, rows: rows, tiles: [], home: [], part: [], loop: false };
    for (var i = 0; i < 12; i++) {
      var p = PARTS[order[i]];
      var tile = document.createElement('div');
      tile.className = 'al-parts-tile';
      tile.setAttribute('aria-hidden', 'true');
      tile.innerHTML = '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="200" fill="' + p.bg + '" shape-rendering="crispEdges"/>' +
        (p.svg ? '<g class="al-parts-shape" style="transform-origin:' + (p.origin || '100px 100px') + '">' + p.svg + '</g>' : '') + '</svg>';
      stage.appendChild(tile);
      g.tiles.push({ el: tile, shapeEl: tile.querySelector('.al-parts-shape'), shapeStroke: tile.querySelector('[stroke-dasharray]') });
      g.home.push({ c: i % cols, r: Math.floor(i / cols) });
      g.part.push(order[i]);
    }
    g.neighbours = function (cell) {
      var c = cell % cols, r = Math.floor(cell / cols), out = [];
      if (c > 0) out.push(cell - 1); if (c < cols - 1) out.push(cell + 1);
      if (r > 0) out.push(cell - cols); if (r < rows - 1) out.push(cell + cols);
      return out;
    };

    function size() { // whole pixels per square, so no hairlines between squares
      var w = el.clientWidth || 600, cell = Math.floor(w / cols);
      if (el.clientHeight && el.style.height) cell = Math.min(cell, Math.floor(el.clientHeight / rows));
      stage.style.width = cell * cols + 'px'; stage.style.height = cell * rows + 'px';
      stage.style.setProperty('--al-cell', cell + 'px');
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(el); else window.addEventListener('resize', size);

    var anims = [], duration = 0;
    function build(s) {
      anims.forEach(function (a) { a.cancel(); }); anims = [];
      g.tiles.forEach(function (tl) { tl.track = null; tl.shape = null; tl.z = 0; });
      g.loop = false;
      duration = VARIANTS[variant] ? VARIANTS[variant](g, rng(s)) : 0;
      g.tiles.forEach(function (tl, i) {
        tl.el.style.zIndex = tl.z || 0;
        var h = g.home[i];
        tl.el.style.transform = 'translate(' + h.c * 100 + '%,' + h.r * 100 + '%)';
        tl.el.style.opacity = 1;
        if (reduce || !tl.track) return;
        anims.push(animateTrack(tl.el, tl.track, tileCss, duration, g.loop, speed));
        if (tl.shape && tl.shapeEl) {
          // the ring draws through its stroke; everything else moves as a group
          anims.push(animateTrack(tl.shapeEl, tl.shape, function (s) { var o = shapeCss(s); delete o.strokeDashoffset; return o; }, duration, g.loop, speed));
          if (tl.shape.k[0].s.d !== undefined && tl.shapeStroke) anims.push(animateTrack(tl.shapeStroke, tl.shape, function (s) { return { strokeDashoffset: s.d }; }, duration, g.loop, speed));
        }
      });
      anims.forEach(function (a) { a.pause(); a.currentTime = 0; });
    }
    function animateTrack(node, track, css, total, loop, sp) {
      var frames = track.k.map(function (k) {
        var f = css(k.s); f.offset = Math.min(1, k.t / total); f.easing = k.e; return f;
      });
      if (frames[frames.length - 1].offset < 1) { var f = css(track.last().s); f.offset = 1; frames.push(f); }
      return node.animate(frames, { duration: total / sp, fill: 'both', iterations: loop ? Infinity : 1 });
    }

    var api = {
      el: el,
      get duration() { return duration / speed; },
      play: function () { build(seed); anims.forEach(function (a) { a.play(); }); return api; },
      replay: function (newSeed) { if (newSeed !== undefined) seed = newSeed; return api.play(); },
      pause: function () { anims.forEach(function (a) { a.pause(); }); return api; },
      seek: function (ms) { anims.forEach(function (a) { a.pause(); a.currentTime = ms; }); return api; },
      prepare: function () { build(seed); return api; }
    };
    build(seed);
    if (!reduce) {
      if (start === 'load') api.play();
      else if (start === 'view' && window.IntersectionObserver) {
        var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); api.play(); } }, { threshold: 0.35 });
        io.observe(el);
      } else if (start === 'view') api.play();
    }
    el.alParts = api;
    return api;
  }

  function auto() {
    var els = document.querySelectorAll('[data-al-parts]');
    for (var i = 0; i < els.length; i++) if (!els[i].alParts) mount(els[i]);
  }
  window.ALParts = { mount: mount, variants: Object.keys(VARIANTS), parts: PARTS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
