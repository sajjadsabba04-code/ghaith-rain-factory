/* مصنع الهطل — أنشطة تفاعلية مضمّنة (الكتاب والموقع)
   كل نشاط: عنصر data-act="اسم" ويُشغَّل تلقائيًا. رسومات SVG فوق صور المصنع. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, html, parent) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e); return e;
  }
  function fb(box, ok, msg) { box.className = 'afb ' + (ok ? 'ok' : 'no'); box.textContent = (ok ? '✓ ' : '✗ ') + msg; }
  function stars(n, max) { var s = Math.round(n / Math.max(max, 1) * 5); return '★★★★★'.slice(0, s) + '☆☆☆☆☆'.slice(0, 5 - s); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(Date.now()); }, 33); };
  function loop(fn) { var on = true; (function t(ts) { if (!on) return; fn(ts || Date.now()); raf(t); })(); return function () { on = false; }; }

  // ---------- رسومات مشتركة ----------
  function dropPath(x, y, s) { return 'M' + x + ' ' + (y - 14 * s) + 'C' + (x - 5 * s) + ' ' + (y - 5 * s) + ' ' + (x - 9 * s) + ' ' + y + ' ' + (x - 9 * s) + ' ' + (y + 5 * s) + 'a' + 9 * s + ' ' + 9 * s + ' 0 0 0 ' + 18 * s + ' 0c0-' + 5 * s + '-' + 4 * s + '-' + 10 * s + '-' + 9 * s + '-' + 19 * s + 'z'; }
  function flake(g, x, y, s, col) {
    var f = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, g);
    for (var i = 0; i < 3; i++) {
      var a = el('g', { transform: 'rotate(' + i * 60 + ')' }, f);
      el('line', { x1: -10, y1: 0, x2: 10, y2: 0, stroke: col || '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, a);
      [-6, 6].forEach(function (d) {
        el('line', { x1: d, y1: 0, x2: d + (d > 0 ? 3 : -3), y2: -3, stroke: col || '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, a);
        el('line', { x1: d, y1: 0, x2: d + (d > 0 ? 3 : -3), y2: 3, stroke: col || '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, a);
      });
    }
    return f;
  }
  function thermoSVG(svg, x, y, hgt, min, max, val, labels) {
    var g = el('g', {}, svg);
    el('rect', { x: x - 11, y: y, width: 22, height: hgt + 14, rx: 11, fill: '#fff', stroke: '#8a5a2b', 'stroke-width': 3 }, g);
    el('circle', { cx: x, cy: y + hgt + 22, r: 18, fill: '#fff', stroke: '#8a5a2b', 'stroke-width': 3 }, g);
    var bulb = el('circle', { cx: x, cy: y + hgt + 22, r: 13, fill: '#e24b3b' }, g);
    var col = el('rect', { x: x - 5, y: y, width: 10, height: 0, fill: '#e24b3b' }, g);
    for (var t = min; t <= max; t += 5) {
      var yy = y + 7 + (max - t) / (max - min) * hgt;
      el('line', { x1: x + 12, x2: x + (t % 10 ? 20 : 26), y1: yy, y2: yy, stroke: '#13466f', 'stroke-width': t % 10 ? 1.5 : 2.5 }, g);
      if (labels && t % 10 === 0) { var tx = el('text', { x: x + 30, y: yy + 5, direction: 'ltr', 'text-anchor': 'start', 'font-size': 14, fill: '#13466f', 'font-weight': 700, 'font-family': 'Tajawal,sans-serif' }, g); tx.textContent = t; }
      if (t === 0) el('line', { x1: x - 26, x2: x - 12, y1: yy, y2: yy, stroke: '#2f7fd0', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, g);
    }
    function set(v) {
      var yy = y + 7 + (max - v) / (max - min) * hgt; col.setAttribute('y', yy); col.setAttribute('height', y + hgt + 14 - yy);
      var c = v <= 0 ? '#2f7fd0' : '#e24b3b'; col.setAttribute('fill', c); bulb.setAttribute('fill', c);
    }
    set(val); return { set: set, g: g };
  }

  // ---------- 1) محطة الفرز (م1) ----------
  var SORT = [['مكعب ثلج', 's'], ['ماء البحر', 'l'], ['بخار الماء غير المرئي من فوهة الغلاية', 'g'], ['حبات البَرَد', 's'], ['عصير في كوب', 'l'], ['بخار الماء في الهواء', 'g'], ['بركة متجمدة', 's'], ['قطرة مطر', 'l'], ['الرطوبة في هواء الساحل', 'g']];
  function actSort(root) {
    var svg = $(root, 'svg.ov'), out = $(root, '.afb'), items = $(root, '.chips'), cnt = { s: 0, l: 0, g: 0 }, pick = null, done = 0, tries = 0;
    var X = { s: 208, l: 400, g: 592 }, layer = el('g', {}, svg);
    shuffle(SORT).forEach(function (it) {
      var b = h('button', 'chip', it[0], items); b.type = 'button';
      b.onclick = function () { $$(items, '.chip').forEach(function (c) { c.classList.remove('pick'); }); b.classList.add('pick'); pick = { b: b, it: it }; };
    });
    function fill(st) {
      var x = X[st], n = cnt[st];
      if (st === 's') { var bx = x - 44 + (n % 3) * 30, by = 282 - Math.floor(n / 3) * 26; el('rect', { x: bx, y: by, width: 26, height: 22, rx: 5, fill: '#dff4ff', stroke: '#7fc2e4', 'stroke-width': 2 }, layer); el('line', { x1: bx + 5, y1: by + 6, x2: bx + 12, y2: by + 6, stroke: '#fff', 'stroke-width': 2 }, layer); }
      if (st === 'l') { var lv = $(layer, '.lv'); if (!lv) { lv = el('rect', { 'class': 'lv', x: x - 56, y: 300, width: 112, height: 0, rx: 6, fill: '#3fa7e0', opacity: .75 }, layer); } var hh = 28 * (n + 1); lv.setAttribute('y', 300 - hh); lv.setAttribute('height', hh); }
      if (st === 'g') { for (var i = 0; i < 4; i++) el('circle', { 'class': 'vap', cx: x - 40 + Math.random() * 80, cy: 170 + Math.random() * 110, r: 5 + Math.random() * 6, fill: '#ffffff', opacity: .85 }, layer); }
      cnt[st]++;
    }
    $$(root, '.tank').forEach(function (t) {
      t.onclick = function () {
        if (!pick) { fb(out, false, 'اختر بطاقة أولًا، ثم اضغط على الخزان.'); return; }
        tries++;
        if (pick.it[1] === t.getAttribute('data-st')) {
          fill(pick.it[1]); pick.b.disabled = true; pick.b.classList.remove('pick'); pick.b.classList.add('done'); done++;
          fb(out, true, pick.it[0] + ': ' + { s: 'صلب — له شكل ثابت.', l: 'سائل — يجري ويأخذ شكل الإناء.', g: 'غاز — ينتشر في الهواء.' }[pick.it[1]]);
          if (done === SORT.length) fb(out, true, 'أحسنت! فرزت البطاقات التسع (' + done + ' من ' + tries + ' محاولة). ' + stars(done, tries));
        } else fb(out, false, 'ليس هذا الخزان. اسأل نفسك: هل ' + pick.it[0] + ' له شكل ثابت؟ أم يجري؟ أم ينتشر في الهواء؟');
        pick = null;
      };
    });
    var vt = 0; loop(function () { vt++; if (vt % 2) return; $$(layer, '.vap').forEach(function (c) { var y = +c.getAttribute('cy') - .6; if (y < 160) y = 285; c.setAttribute('cy', y); }); });
  }

  // ---------- 2) آلة التحولات (م2) ----------
  var MACH = [
    { from: 'ice', to: 'water', v: 'h', ans: 'الانصهار', q: 'أدخلنا جليدًا. حوّله إلى ماء سائل: أيّ مقبض تُدير؟', ex: 'مثل ذوبان المثلجات في يوم حار.' },
    { from: 'water', to: 'vapor', v: 'h', ans: 'التبخر', q: 'أدخلنا ماءً سائلًا. حوّله إلى بخار ماء: أيّ مقبض تُدير؟', ex: 'مثل جفاف الملابس المبللة تحت الشمس.' },
    { from: 'vapor', to: 'drops', v: 'c', ans: 'التكاثف', q: 'أدخلنا بخار ماء. حوّله إلى قطرات ماء: أيّ مقبض تُدير؟', ex: 'مثل القطرات على كوب العصير البارد، وتكوّن الغيوم.' },
    { from: 'water', to: 'ice', v: 'c', ans: 'التجمد', q: 'أدخلنا ماءً سائلًا. حوّله إلى جليد: أيّ مقبض تُدير؟', ex: 'مثل صنع مكعبات الثلج في المجمّد.' }];
  function actMachine(root) {
    var svg = $(root, 'svg.ov'), out = $(root, '.afb'), q = $(root, '.mq'), names = $(root, '.names'), cx = 402, cy = 205, R = 110, i = 0, phase = 'valve', score = 0, tries = 0;
    var defs = el('defs', {}, svg); var cp = el('clipPath', { id: 'chm' }, defs); el('circle', { cx: cx, cy: cy, r: R }, cp);
    var inner = el('g', { 'clip-path': 'url(#chm)' }, svg);
    var hot = el('ellipse', { cx: 335, cy: 350, rx: 36, ry: 36, fill: 'rgba(255,180,60,0)', stroke: 'none', 'class': 'hz' }, svg);
    var cold = el('ellipse', { cx: 465, cy: 350, rx: 36, ry: 36, fill: 'rgba(80,170,255,0)', stroke: 'none', 'class': 'hz' }, svg);
    var tState = null, prog = 0, anim = null, stateName = null;
    function draw(state, p) {
      while (inner.firstChild) inner.removeChild(inner.firstChild);
      var lvl = cy + R - 20;
      function water(level, a) { el('path', { d: 'M' + (cx - R) + ' ' + level + ' q 30 -10 60 0 t 60 0 t 60 0 t 60 0 V ' + (cy + R) + ' H ' + (cx - R) + ' Z', fill: '#3fa7e0', opacity: a }, inner); }
      function ice(a, sc) { for (var k = 0; k < 3; k++) { var x = cx - 60 + k * 42, y = lvl - 30 - (k % 2) * 22; el('rect', { x: x, y: y, width: 40 * sc, height: 38 * sc, rx: 7, fill: '#e6f7ff', stroke: '#7fc2e4', 'stroke-width': 3, opacity: a }, inner); } }
      function vapor(a, t) { for (var k = 0; k < 14; k++) { var x = cx - 80 + (k * 37) % 160, y = cy + 60 - ((k * 23 + t * 40) % 150); el('circle', { cx: x, cy: y, r: 9 + (k % 3) * 4, fill: '#fff', opacity: a * .8 }, inner); } }
      function drops(a) { for (var k = 0; k < 12; k++) { var x = cx - 85 + (k * 47) % 170, y = cy - 70 + (k * 31) % 140; el('path', { d: dropPath(x, y, .7), fill: '#3fa7e0', opacity: a }, inner); } }
      var t = Date.now() / 1000;
      var A = { ice: function (a) { ice(a, 1); }, water: function (a) { water(lvl - 30, a); }, vapor: function (a) { vapor(a, t); }, drops: function (a) { drops(a); } };
      if (state.length === 1) A[state[0]](1); else { A[state[0]](1 - p); A[state[1]](p); }
      if (tState === 'h' && p < 1) el('circle', { cx: cx, cy: cy + R, r: R * .9, fill: 'rgba(255,140,40,.18)' }, inner);
      if (tState === 'c' && p < 1) el('circle', { cx: cx, cy: cy - R, r: R * .9, fill: 'rgba(90,170,255,.18)' }, inner);
    }
    var cur = [MACH[0].from];
    loop(function () { if (anim) { prog = Math.min(1, prog + .012); draw(anim, prog); if (prog >= 1) { cur = [anim[1]]; anim = null; askName(); } } else draw(cur, 0); });
    function setup() {
      var m = MACH[i]; cur = [m.from]; phase = 'valve'; tState = null; names.innerHTML = '';
      q.innerHTML = '<b>آلة ' + (i + 1) + ' من 4:</b> ' + m.q; out.className = 'afb';
    }
    function turn(v) {
      if (phase !== 'valve') return; var m = MACH[i]; tries++;
      if (v === m.v) { tState = v; prog = 0; anim = [m.from, m.to]; phase = 'anim'; fb(out, true, v === 'h' ? 'أضفنا حرارة… راقب ما يحدث داخل الغرفة الزجاجية.' : 'أضفنا برودة… راقب ما يحدث داخل الغرفة الزجاجية.'); }
      else fb(out, false, 'جرّب المقبض الآخر: هل يحتاج هذا التحوّل حرارةً أم برودة؟');
    }
    hot.onclick = function () { turn('h'); }; cold.onclick = function () { turn('c'); };
    $(root, '.vh').onclick = function () { turn('h'); }; $(root, '.vc').onclick = function () { turn('c'); };
    function askName() {
      phase = 'name'; var m = MACH[i]; q.innerHTML = '<b>ما اسم هذا التحوّل؟</b>';
      shuffle(['التبخر', 'التكاثف', 'التجمد', 'الانصهار']).forEach(function (n) {
        var b = h('button', 'chip', n, names); b.type = 'button';
        b.onclick = function () {
          tries++;
          if (n === m.ans) { score++; b.classList.add('done'); fb(out, true, 'صحيح: ' + m.ans + '. ' + m.ex); $$(names, '.chip').forEach(function (c) { c.disabled = true; });
            setTimeout(function () { i++; if (i < MACH.length) setup(); else { q.innerHTML = '<b>شغّلت الآلات الأربع!</b> ' + stars(8, tries); names.innerHTML = ''; } }, 1800); }
          else { b.classList.add('bad'); fb(out, false, 'ليس ' + n + '. تذكّر: من أي حالة إلى أي حالة تحوّل الماء؟'); }
        };
      });
    }
    setup();
  }

  // ---------- 3) اقرأ المقياس (م5) + نقطة التجمد (م3) ----------
  function actThermo(root) {
    var svg = $(root, 'svg.th'), opts = $(root, '.topts'), out = $(root, '.afb'), R = [25, 10, 35, -5], i = 0;
    var th = thermoSVG(svg, 60, 20, 250, -10, 40, R[0], true);
    function show() {
      th.set(R[i]); opts.innerHTML = '';
      var o = shuffle([R[i], R[i] + 5, R[i] - 5, R[i] + 10]);
      $(root, '.tn').textContent = 'قراءة ' + (i + 1) + ' من 4';
      o.forEach(function (v) { var b = h('button', 'chip', v + ' سيليزية', opts); b.type = 'button';
        b.onclick = function () { if (v === R[i]) { b.classList.add('done'); fb(out, true, 'صحيح! السائل يقف عند ' + v + ' سيليزية.'); $$(opts, '.chip').forEach(function (c) { c.disabled = true; }); setTimeout(function () { i = (i + 1) % R.length; show(); }, 1500); } else { b.classList.add('bad'); fb(out, false, 'عُدّ الخطوط من أقرب رقم مكتوب: كل خط صغير = 5 درجات.'); } }; });
    }
    show();
  }
  function actFreeze(root) {
    var svg = $(root, 'svg.pond'), sl = $(root, 'input'), tv = $(root, '.tv'), out = $(root, '.afb');
    var th = thermoSVG(svg, 330, 14, 160, -10, 40, 20, true);
    var pond = el('g', {}, svg);
    function draw(v) {
      while (pond.firstChild) pond.removeChild(pond.firstChild);
      var fr = v <= 0;
      el('ellipse', { cx: 150, cy: 150, rx: 135, ry: 52, fill: '#8a5a2b' }, pond);
      el('ellipse', { cx: 150, cy: 144, rx: 124, ry: 44, fill: fr ? '#e8f6ff' : '#3fa7e0', stroke: fr ? '#9fcbe6' : '#1d6fa8', 'stroke-width': 4 }, pond);
      if (fr) { [[70, 140, 110, 128], [110, 128, 150, 150], [150, 150, 200, 132], [200, 132, 235, 150]].forEach(function (l) { el('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: '#a9d4ee', 'stroke-width': 3 }, pond); }); flake(pond, 110, 150, .9, '#9fcbe6'); flake(pond, 205, 140, .7, '#9fcbe6'); }
      else { for (var k = 0; k < 3; k++) el('path', { d: 'M' + (60 + k * 60) + ' ' + (140 + (k % 2) * 8) + ' q 15 -8 30 0 t 30 0', stroke: '#bfe6fb', 'stroke-width': 3, fill: 'none' }, pond); }
      th.set(v); tv.textContent = v;
    }
    sl.oninput = function () { draw(+sl.value); };
    $(root, '.chk').onclick = function () { var v = +sl.value; if (v === 0) fb(out, true, 'ممتاز! الماء يتجمد عند صفر سيليزية: تحت الصفر جليد، وفوقه ماء سائل.'); else fb(out, false, v > 0 ? 'البركة ما زالت سائلة: اخفض الدرجة حتى تبدأ بالتجمد.' : 'البركة متجمدة، لكن ابحث عن أول درجة يبدأ عندها التجمد (ارفع قليلًا).'); };
    draw(20);
  }

  // ---------- 4) الكوبان العجيبان (م4 + م6) ----------
  function actCups(root) {
    var svg = $(root, 'svg.ov'), out = $(root, '.afb'), sa = $(root, '.ta'), sb = $(root, '.tb'), cmp = $(root, '.cmp'), ms = $(root, '.ms');
    var C = [{ x: 543, tx: 617 }, { x: 252, tx: 328 }], G = [], T = [20, 5];
    C.forEach(function (c, k) {
      var g = el('g', {}, svg); var col = el('rect', { x: c.tx - 4, y: 200, width: 8, height: 90, rx: 4, fill: '#e24b3b' }, svg);
      var lab = el('text', { x: c.x, y: 222, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#7a3b0b', 'font-family': 'Baloo,Tajawal,sans-serif' }, svg); lab.textContent = k ? '(ب)' : '(أ)';
      G.push({ g: g, col: col, ice: 0 });
    });
    function draw(t) {
      [0, 1].forEach(function (k) {
        var c = C[k], o = G[k], v = T[k], g = o.g; while (g.firstChild) g.removeChild(g.firstChild);
        var target = v < 0 ? 1 : v === 0 ? .5 : 0; o.ice += (target - o.ice) * .05;
        var top = 290, bot = 358, L = c.x - 46, W = 92;
        if (o.ice < .98) { var lt = top + o.ice * 30; el('path', { d: 'M' + L + ' ' + lt + ' q 11 ' + (3 * Math.sin(t / 300 + k)) + ' 23 0 t 23 0 t 23 0 t 23 0 V ' + bot + ' H ' + L + ' Z', fill: '#3fa7e0', opacity: .78 }, g); }
        if (o.ice > .02) { var ih = (bot - top) * o.ice; el('rect', { x: L + 4, y: bot - ih, width: W - 8, height: ih, rx: 8, fill: '#e6f7ff', stroke: '#8cc8e8', 'stroke-width': 3, opacity: .95 }, g);
          for (var j = 0; j < 4; j++) el('line', { x1: L + 14 + j * 20, y1: bot - ih + 8, x2: L + 24 + j * 20, y2: bot - ih + 20, stroke: '#fff', 'stroke-width': 3, opacity: o.ice }, g); }
        if (v >= 30) for (var s = 0; s < 3; s++) { var yy = 270 - ((t / 20 + s * 25) % 60); el('path', { d: 'M' + (c.x - 20 + s * 20) + ' ' + yy + ' q -6 -8 0 -16 t 0 -16', stroke: '#fff', 'stroke-width': 4, fill: 'none', opacity: .8 }, g); }
        var hh = Math.max(4, (v + 10) / 50 * 100); o.col.setAttribute('y', 295 - hh); o.col.setAttribute('height', hh); o.col.setAttribute('fill', v <= 0 ? '#2f7fd0' : '#e24b3b');
      });
    }
    var done = {};
    function upd() {
      T = [+sa.value, +sb.value]; $(root, '.va').textContent = T[0]; $(root, '.vb').textContent = T[1];
      function st(v) { return v < 0 ? 'جليد (صلب)' : v === 0 ? 'يبدأ بالتجمد' : v >= 30 ? 'ماء سائل يتبخر منه قليل' : 'ماء سائل'; }
      cmp.innerHTML = '(أ) ' + T[0] + '°: <b>' + st(T[0]) + '</b> — (ب) ' + T[1] + '°: <b>' + st(T[1]) + '</b><br/>' + (T[0] === T[1] ? 'الكوبان متساويان في درجة الحرارة.' : (T[0] < T[1] ? 'الكوب (أ) أبرد من (ب) بفرق ' + (T[1] - T[0]) + ' درجة.' : 'الكوب (ب) أبرد من (أ) بفرق ' + (T[0] - T[1]) + ' درجة.'));
      var M = [['اجعل الكوب (أ) جليدًا.', T[0] < 0], ['اجعل (ب) ماءً سائلًا درجته 10 أو أكثر.', T[1] >= 10], ['اجعل (أ) أبرد من (ب) بعشرين درجة على الأقل.', T[1] - T[0] >= 20]];
      M.forEach(function (m, k) { if (m[1]) done[k] = 1; });
      ms.innerHTML = M.map(function (m, k) { return '<span class="ms1' + (done[k] ? ' ok' : '') + '">' + (done[k] ? '✓ ' : (k + 1) + '. ') + m[0] + '</span>'; }).join('');
      if (done[0] && done[1] && done[2]) fb(out, true, 'أنجزت المهمات الثلاث! فوق الصفر ماء سائل، وتحت الصفر جليد، والدرجة الأقل هي الأبرد.');
    }
    sa.oninput = sb.oninput = upd; upd(); loop(draw);
  }

  // ---------- 5) آلة صنع الغيمة (م7 + م8) ----------
  function actCloud(root) {
    var svg = $(root, 'svg.ov'), out = $(root, '.afb'), hs = $(root, '.hs'), hv = $(root, '.hv'), steps = $$(root, '.stp span');
    var L = 318, Rr = 482, ground = 322, coldY = 150, parcels = [], puffs = 0, on = false, acc = 0, last = 0, lit = [0, 0, 0, 0];
    var band = el('rect', { x: L, y: coldY - 4, width: Rr - L, height: 8, fill: '#8fd0ff', opacity: .5 }, svg);
    var pl = el('g', {}, svg), cl = el('g', {}, svg);
    function puff() { var x = 345 + Math.random() * 110, y = 108 + Math.random() * 34, r = 14 + Math.random() * 14; el('circle', { cx: x + 3, cy: y + 4, r: r, fill: '#b8c9da', opacity: .7 }, cl); el('circle', { cx: x, cy: y, r: r, fill: '#ffffff', stroke: '#9fb9cf', 'stroke-width': 2.5 }, cl); puffs++; }
    loop(function (ts) {
      var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      if (on) { acc += dt; if (acc > .5) { acc = 0; parcels.push({ x: 335 + Math.random() * 130, y: ground - 10, n: Math.round(+hs.value / 15) }); } }
      while (pl.firstChild) pl.removeChild(pl.firstChild);
      for (var i = parcels.length - 1; i >= 0; i--) {
        var p = parcels[i]; p.y -= 70 * dt; var k = Math.min(1, (ground - p.y) / (ground - coldY));
        var r = Math.round(255 - k * 112), g = Math.round(154 + k * 54), b = Math.round(77 + k * 178);
        el('circle', { cx: p.x, cy: p.y, r: 17, fill: 'rgb(' + r + ',' + g + ',' + b + ')', opacity: .55, stroke: '#fff', 'stroke-width': 2 }, pl);
        for (var d = 0; d < p.n; d++) el('circle', { cx: p.x - 9 + (d * 7) % 18, cy: p.y - 8 + (d * 11) % 16, r: 2.5, fill: '#1d6fa8' }, pl);
        lit[0] = ts; if (k > .6) lit[1] = ts;
        if (p.y <= coldY) { if (p.n >= 3) { lit[2] = ts; if (puffs < 70) { puff(); if (p.n >= 5) puff(); } lit[3] = ts; } parcels.splice(i, 1); }
      }
      steps.forEach(function (s, i) { s.className = ts - lit[i] < 1300 ? 'on' : ''; });
      $(root, '.cs').textContent = 'حجم الغيمة: ' + puffs;
      if (puffs >= 20 && !root._won) { root._won = 1; fb(out, true, 'تكوّنت غيمة! الهواء الرطب ارتفع وبرد، فتكاثف بخار الماء على شكل قطرات صغيرة.'); }
    });
    function hum() { hv.textContent = hs.value; }
    hs.oninput = hum; hum();
    $(root, '.coast').onclick = function () { hs.value = 85; hum(); fb(out, true, 'ساحل البحر: الرطوبة عالية؛ في الهواء بخار ماء كثير.'); };
    $(root, '.desert').onclick = function () { hs.value = 10; hum(); fb(out, false, 'صحراء جافة: الرطوبة منخفضة؛ بخار الماء قليل، فلن تتكوّن غيمة تقريبًا.'); };
    $(root, '.sun').onclick = function () { on = !on; this.textContent = on ? 'أطفئ مصباح الشمس' : 'شغّل مصباح الشمس'; };
    $(root, '.rst').onclick = function () { while (cl.firstChild) cl.removeChild(cl.firstChild); puffs = 0; parcels = []; root._won = 0; out.className = 'afb'; };
  }

  // ---------- 6) جولة البرج البانورامية (إثراء) ----------
  var HS = [
    { u: .115, v: .6, t: 'مقياس المطر', k: 'rain', info: 'مقياس المطر يجمع ماء الهطل لنقيس ارتفاعه بالملليمتر. اقرأه عند سطح الماء الأفقي.' },
    { u: .36, v: .56, t: 'خريطة الطقس', k: 'map', info: 'على الخريطة: المنخفض الجوي يصاحبه غيوم وأمطار، والمرتفع الجوي يصاحبه طقس صحو.' },
    { u: .565, v: .42, t: 'مقياس الحرارة', k: 'temp', info: 'الثلج يحتاج هواءً أقل من درجة تجمد الماء (صفر سيليزية)، وهواء البحرين نادرًا ما ينخفض عن ذلك.' },
    { u: .2, v: .42, t: 'نافذة العاصفة', k: 'win', info: 'غيوم رمادية كثيفة: كلما ازداد سُمك الغيمة وثقلت قطراتها، هطلت. والبَرَد يرافق العواصف الرعدية غالبًا.' },
    { u: .66, v: .64, t: 'دفتر الخبير', k: 'note', info: 'الخبير يقيس ويسجّل ثم يقرّر. افتح تحديات البرج في الصفحة التالية.' },
    { u: .8, v: .45, t: 'نافذة الصحو', k: 'sun', info: 'سماء صافية: هكذا يكون الطقس غالبًا تحت المرتفع الجوي.' },
    { u: .73, v: .34, t: 'البارومتر', k: 'baro', info: 'البارومتر يقيس ضغط الهواء؛ انخفاضه علامة على منخفض جوي قد يحمل المطر.' }];
  function actPano(root) {
    var vp = $(root, '.pv'), strip = $(root, '.pstrip'), info = $(root, '.pinfo'), keys = $(root, '.pkeys'), W = 0, H = 0, off = .96, got = {}, drag = null;
    var rain = $(root, 'canvas'), ctx = rain && rain.getContext ? rain.getContext('2d') : null, flash = 0;
    function lay() {
      W = vp.clientWidth; H = vp.clientHeight; var IW = H * 2;
      strip.style.width = IW * 2 + 'px'; strip.style.height = H + 'px';
      var x = -((off % 1 + 1) % 1) * IW; strip.style.transform = 'translateX(' + x + 'px)';
      if (rain) { rain.width = W; rain.height = H; }
    }
    HS.forEach(function (p) { [0, 1].forEach(function (rep) {
      var b = h('button', 'hsb', '<i>+</i>' + p.t, strip); b.type = 'button';
      b.style.left = ((p.u + rep) / 2 * 100) + '%'; b.style.top = (p.v * 100) + '%';
      b.onclick = function (e) { e.stopPropagation(); got[p.k] = 1; info.innerHTML = '<b>' + p.t + ':</b> ' + p.info; $$(strip, '.hsb').forEach(function (x) { if (x.textContent.indexOf(p.t) > -1) x.classList.add('got'); }); keys.textContent = 'اكتشفت ' + Object.keys(got).length + ' من ' + HS.length + ' نقاط'; };
    }); });
    vp.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, o: off }; });
    window.addEventListener('pointermove', function (e) { if (drag) { off = drag.o + (drag.x - e.clientX) / (H * 2); lay(); } });
    window.addEventListener('pointerup', function () { drag = null; });
    $(root, '.pl').onclick = function () { off -= .08; lay(); }; $(root, '.pr').onclick = function () { off += .08; lay(); };
    var drops = []; for (var i = 0; i < 70; i++) drops.push({ x: Math.random(), y: Math.random(), s: .6 + Math.random() * .6 });
    loop(function () {
      if (!drag) { off += .00012; lay(); }
      if (!ctx) return; ctx.clearRect(0, 0, W, H);
      var u = ((off % 1) + 1) % 1, storm = (u < .35 || u > .9);
      if (storm) { ctx.strokeStyle = 'rgba(200,220,255,.55)'; ctx.lineWidth = 1.5; drops.forEach(function (d) { d.y += .02 * d.s; if (d.y > 1) d.y = 0; ctx.beginPath(); ctx.moveTo(d.x * W, d.y * H); ctx.lineTo(d.x * W - 3, d.y * H + 12 * d.s); ctx.stroke(); }); if (Math.random() < .004) flash = 1; }
      if (flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + flash * .5 + ')'; ctx.fillRect(0, 0, W, H); flash -= .06; }
    });
    lay(); setTimeout(lay, 400);
  }

  // ---------- 7) تحديات البرج (إ1 + إ2 + إ3) ----------
  function actChallenges(root) {
    var D = [12, 0, 7];
    $$(root, '.gsvg').forEach(function (s, i) { var mm = D[i];
      el('rect', { x: 20, y: 20, width: 40, height: 132, rx: 6, fill: '#f4fbff', stroke: '#6b7c99', 'stroke-width': 2 }, s);
      el('rect', { x: 22, y: 150 - mm * 5, width: 36, height: mm * 5, fill: '#5aa9e6', opacity: .85 }, s);
      for (var t = 0; t <= 25; t++) { var yy = 150 - t * 5; el('line', { x1: t % 5 ? 50 : 44, x2: 58, y1: yy, y2: yy, stroke: '#203a5c', 'stroke-width': t % 5 ? 1 : 2 }, s); if (t % 5 === 0) { var tx = el('text', { x: 16, y: yy + 4, direction: 'ltr', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'end', fill: '#203a5c' }, s); tx.textContent = t; } }
    });
    $(root, '.gchk').onclick = function () { var v = $$(root, '.gin').map(function (x) { return x.value; }); var ok = v.every(function (x, i) { return x !== '' && +x === D[i]; }); var sum = +$(root, '.gsum').value === 19;
      fb($(root, '.gfb'), ok && sum, ok && sum ? 'قراءات صحيحة: 12 و0 و7، والمجموع 19 ملم. أكثر الأيام مطرًا السبت.' : (ok ? 'القراءات صحيحة؛ راجع الجمع: 12 + 0 + 7.' : 'اقرأ عند سطح الماء الأفقي، وعُدّ الخطوط من أقرب رقم مكتوب (كل خط = 1 ملم).')); };
  }

  // ---------- 8) غرفة التحكم: معاينة الغيمة ----------
  var CTL = [
    { k: 'rain', name: 'المفتاح 1', t: 'الهواء من الغيمة حتى الأرض: 8 سيليزية', v: 8, ans: 'المطر', note: 'تتجمع القطرات في الغيمة حتى تثقل فتسقط، ولأن الهواء أعلى من درجة التجمد تصل إلى الأرض سائلة: مطر.' },
    { k: 'freezing', name: 'المفتاح 2', t: 'فوق: 3 سيليزية — الطبقة القريبة من الأرض: -4 سيليزية', v: -4, ans: 'المطر المتجمد', note: 'قطرات المطر تتجمد أثناء سقوطها خلال الطبقة الباردة القريبة من الأرض: مطر متجمد.' },
    { k: 'hail', name: 'المفتاح 3', t: 'داخل الغيمة الرعدية: -10 سيليزية، ورياح صاعدة', v: -10, ans: 'البَرَد', note: 'ترفع الرياح القطرات المتجمدة إلى أعلى الغيمة فيتكاثف عليها ماء أكثر ويكبر حجمها طبقة فوق طبقة ثم تسقط: بَرَد.' },
    { k: 'snow', name: 'المفتاح 4', t: 'الهواء من الغيمة حتى الأرض: -5 سيليزية', v: -5, ans: 'الثلج', note: 'يتحول بخار الماء في الغيمة إلى بلورات جليد تتساقط ببطء: ثلج.' }];
  function cloudShape(g, dark) {
    var defs = el('defs', {}, g);
    var gr = el('radialGradient', { id: 'cg' + (dark ? 'd' : 'l'), cx: '45%', cy: '35%', r: '70%' }, defs);
    el('stop', { offset: '0', 'stop-color': dark ? '#c9d2e3' : '#ffffff' }, gr); el('stop', { offset: '1', 'stop-color': dark ? '#7d89a3' : '#cfdcec' }, gr);
    var c = el('g', { fill: 'url(#cg' + (dark ? 'd' : 'l') + ')', stroke: dark ? '#6e7a94' : '#b9cce0', 'stroke-width': 2 }, g);
    [[300, 120, 48], [350, 95, 60], [410, 92, 56], [460, 118, 46], [255, 140, 36], [505, 140, 36], [380, 135, 55], [320, 150, 40], [445, 150, 42]].forEach(function (b) { el('circle', { cx: b[0], cy: b[1], r: b[2] }, c); });
    el('rect', { x: 255, y: 140, width: 250, height: 40, rx: 20 }, c);
  }
  function actControl(root) {
    var svg = $(root, 'svg.ov'), out = $(root, '.afb'), rd = $(root, '.rd'), opts = $(root, '.copts'), cur = 0, P = [], seen = {};
    var back = el('g', {}, svg), sky = el('g', {}, svg), parts = el('g', {}, svg), front = el('g', {}, svg);
    el('ellipse', { cx: 380, cy: 410, rx: 300, ry: 26, fill: '#c69a5b' }, back); el('ellipse', { cx: 380, cy: 404, rx: 290, ry: 20, fill: '#e2c08a' }, back);
    var th = thermoSVG(front, 690, 60, 250, -10, 40, 8, true);
    function setState(i) {
      cur = i; var s = CTL[i]; P = []; while (sky.firstChild) sky.removeChild(sky.firstChild);
      if (s.k === 'freezing') { el('rect', { x: 160, y: 300, width: 440, height: 100, fill: '#6fb6ff', opacity: .25 }, sky); var lb = el('text', { x: 170, y: 322, 'font-size': 16, fill: '#1d5f9e', 'font-weight': 700 }, sky); lb.textContent = 'طبقة باردة تحت الصفر'; }
      if (s.k === 'hail') { for (var a = 0; a < 3; a++) { var ar = el('g', { 'class': 'up' }, sky); el('path', { d: 'M' + (330 + a * 50) + ' 200 v -70 l -8 10 m 8 -10 l 8 10', stroke: '#ffc23d', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, ar); } }
      var cl = el('g', {}, sky); if (s.k === 'hail') { cl.setAttribute('transform', 'translate(0,-10) scale(1,1.15)'); } cloudShape(cl, s.k !== 'snow');
      th.set(s.v); rd.innerHTML = '<b>' + s.name + ':</b> ' + s.t;
      $$(root, '.lv').forEach(function (b, k) { b.classList.toggle('cur', k === i); });
      opts.innerHTML = ''; out.className = 'afb';
      ['المطر', 'المطر المتجمد', 'البَرَد', 'الثلج'].forEach(function (n) { var b = h('button', 'chip', n, opts); b.type = 'button';
        b.onclick = function () { if (n === s.ans) { seen[i] = 1; b.classList.add('done'); fb(out, true, 'صحيح: ' + n + '. ملاحظة المصنع: ' + s.note); $$(root, '.lv').forEach(function (x, k) { x.classList.toggle('seen', !!seen[k]); }); } else { b.classList.add('bad'); fb(out, false, 'راقب جيدًا: هل يصل الماء سائلًا؟ هل يتجمد قرب الأرض؟ هل تكبر الحبات داخل الغيمة؟ هل تتساقط بلورات؟'); } }; });
      for (var n = 0; n < (s.k === 'snow' ? 22 : 26); n++) P.push({ x: 240 + Math.random() * 290, y: 190 + Math.random() * 210, s: .7 + Math.random() * .6, ph: Math.random() * 6, layer: 0 });
      if (s.k === 'hail') P.forEach(function (p, k) { p.inCloud = k < 4; p.layer = 1 + (k % 3); });
    }
    $$(root, '.lv').forEach(function (b, k) { b.onclick = function () { setState(k); }; });
    loop(function (ts) {
      var s = CTL[cur]; while (parts.firstChild) parts.removeChild(parts.firstChild);
      P.forEach(function (p) {
        if (s.k === 'rain') { p.y += 3.2 * p.s; if (p.y > 400) p.y = 185; el('path', { d: dropPath(p.x, p.y, .55 * p.s), fill: '#3f8fe0' }, parts); }
        if (s.k === 'freezing') { p.y += 2.6 * p.s; if (p.y > 400) p.y = 185; if (p.y < 300) el('path', { d: dropPath(p.x, p.y, .55 * p.s), fill: '#3f8fe0' }, parts); else el('circle', { cx: p.x, cy: p.y, r: 5.5 * p.s, fill: '#eef9ff', stroke: '#7fb3d1', 'stroke-width': 2 }, parts); }
        if (s.k === 'snow') { p.y += .9 * p.s; p.x += Math.sin(ts / 600 + p.ph) * .5; if (p.y > 400) p.y = 185; flake(parts, p.x, p.y, .75 * p.s, '#ffffff').setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') scale(' + .75 * p.s + ') rotate(' + (ts / 30 + p.ph * 50) % 360 + ')'); }
        if (s.k === 'hail') {
          if (p.inCloud) { var ph = (ts / 1600 + p.ph) % 1, yy = 175 - Math.sin(ph * Math.PI) * 70, grow = 1 + Math.floor((ts / 1600 + p.ph) % 4);
            for (var L = grow; L >= 1; L--) el('circle', { cx: p.x * .5 + 190, cy: yy, r: 3 + L * 3, fill: L % 2 ? '#f6fbff' : '#d6ecfb', stroke: '#7fb3d1', 'stroke-width': 1.5 }, parts); }
          else { p.y += 3.6 * p.s; if (p.y > 400) p.y = 190; var r = 4 + p.layer * 2.6; el('circle', { cx: p.x, cy: p.y, r: r, fill: '#f6fbff', stroke: '#7fb3d1', 'stroke-width': 2 }, parts); el('circle', { cx: p.x, cy: p.y, r: r * .55, fill: 'none', stroke: '#b9dcf2', 'stroke-width': 1.5 }, parts); }
        }
      });
      $$(sky, '.up').forEach(function (a, k) { a.setAttribute('transform', 'translate(0 ' + (-((ts / 15 + k * 20) % 40)) + ')'); });
    });
    setState(0);
  }

  // ---------- 9) اختبارات (التشخيصي والمسارات والبطاقات) ----------
  function actQuiz(root) {
    var D = window.QDATA && window.QDATA[root.getAttribute('data-q')]; if (!D) return;
    var i = 0, sc = 0, ans = [], box = $(root, '.qbox'), out = $(root, '.afb'), L = 'أبجد';
    function show() {
      var q = D.qs[i]; out.className = 'afb';
      box.innerHTML = '<div class="qh"><b>السؤال ' + (i + 1) + ' من ' + D.qs.length + '</b><span>' + (q.s || '') + '</span></div><div class="qbar"><i style="width:' + (i / D.qs.length * 100) + '%"></i></div><p class="qq">' + q.q + '</p><div class="qo"></div><button type="button" class="nx" style="display:none">التالي</button>';
      var qo = $(box, '.qo');
      q.o.forEach(function (o, k) { var b = h('button', 'opt', '<span class="k">' + L[k] + '</span>' + o, qo); b.type = 'button';
        b.onclick = function () {
          if (ans[i] != null) return; ans[i] = k; var ok = k === q.a; if (ok) sc++;
          if (D.diag) { b.classList.add('sel'); setTimeout(next, 350); return; }
          $$(qo, '.opt').forEach(function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
          fb(out, ok, (ok ? 'أحسنت! ' : 'ليست الإجابة الصحيحة. ') + q.why); $(box, '.nx').style.display = 'inline-block';
        }; });
      $(box, '.nx').onclick = next;
    }
    function next() { i++; if (i < D.qs.length) show(); else end(); }
    function end() {
      if (D.diag) {
        var score = sc * 5, p = score < 25 ? 0 : score <= 75 ? 1 : 2, P = [['ورشة القطرة', 'd1.xhtml', 'أقل من 25'], ['مختبر الحرارة', 'h1.xhtml', 'من 25 إلى 75'], ['برج العواصف', 's1.xhtml', 'أكثر من 75']][p];
        var per = {}; D.qs.forEach(function (q, k) { per[q.s] = per[q.s] || [0, 0]; per[q.s][1]++; if (ans[k] === q.a) per[q.s][0]++; });
        box.innerHTML = '<div class="res"><div class="big">' + score + '<small>/100</small></div><p>مسارك: <b>' + P[0] + '</b> (' + P[2] + ')</p><a class="go" href="' + P[1] + '">انتقل إلى مسارك في الكتاب</a><div class="per">' + Object.keys(per).sort().map(function (k) { return '<span>' + k + ': ' + per[k][0] + '/' + per[k][1] + '</span>'; }).join('') + '</div><button type="button" class="again">أعد الاختبار</button></div>';
      } else {
        var pass = sc >= D.pass;
        box.innerHTML = '<div class="res"><div class="big">' + sc + '<small>/' + D.qs.length + '</small></div><div class="st">' + stars(sc, D.qs.length) + '</div><p>' + (pass ? D.passMsg : D.failMsg) + '</p><a class="go" href="' + (pass ? D.ok : D.no) + '">' + (pass ? D.okTxt : D.noTxt) + '</a> <button type="button" class="again">أعد التقييم</button></div>';
      }
      out.className = 'afb'; $(box, '.again').onclick = function () { i = 0; sc = 0; ans = []; show(); };
    }
    show();
  }
  function actCards(root) {
    var F = window.QDATA.cardsF, C = window.QDATA.cards, sel = C.map(function () { return [null, null, null]; }), wrap = $(root, '.cwrap'), out = $(root, '.afb');
    C.forEach(function (c, i) {
      var card = h('div', 'idc2', '<div class="hd" style="background:' + c.c + '">بطاقة هوية: ' + c.n + '</div>', wrap);
      F.forEach(function (f, j) {
        var row = h('div', 'fr', '<b>' + f[0] + ':</b> ', card), sl = h('select', '', null, row);
        h('option', '', '— اختر —', sl).value = '';
        shuffle(f[1].map(function (o, k) { return k; })).forEach(function (k) { var o = h('option', '', f[1][k], sl); o.value = k; });
        sl.onchange = function () { sel[i][j] = sl.value === '' ? null : +sl.value; sl.className = ''; };
        sl.setAttribute('data-i', i); sl.setAttribute('data-j', j);
      });
    });
    $(root, '.cchk').onclick = function () {
      var sc = 0;
      $$(wrap, 'select').forEach(function (s) { var i = +s.getAttribute('data-i'), j = +s.getAttribute('data-j'), ok = sel[i][j] === C[i].a[j]; if (ok) sc++; s.className = ok ? 'okk' : 'bad'; });
      fb(out, sc >= 10, 'أحكامك الصحيحة: ' + sc + ' من 12 (' + Math.round(sc / 12 * 100) + '%). ' + (sc >= 10 ? 'حققت الهدف! أنت مشغّل غرفة التحكم.' : 'تحتاج 10 على الأقل: صحّح الحقول الحمراء. تذكّر: الأنواع الصلبة كلها تحت الصفر، والفرق في طريقة التكوّن.'));
    };
  }

  var MAP = { sort: actSort, machine: actMachine, thermo: actThermo, freeze: actFreeze, cups: actCups, cloud: actCloud, pano: actPano, chal: actChallenges, control: actControl, quiz: actQuiz, cards: actCards };
  function init() { $$(document, '[data-act]').forEach(function (r) { var f = MAP[r.getAttribute('data-act')]; if (f) { try { f(r); } catch (e) { var m = r.querySelector('.afb'); if (m) m.textContent = 'تعذّر تشغيل النشاط في هذا القارئ؛ استخدم الرابط.'; } } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
