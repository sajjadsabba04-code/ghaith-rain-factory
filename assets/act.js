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
  function fb(box, ok, msg) { SND.play(ok ? 'ok' : 'no', ok ? .6 : .45); box.className = box.className.replace(/\s*\b(ok|no)\b/g, '') + ' ' + (ok ? 'ok' : 'no'); box.textContent = (ok ? '✓ ' : '✗ ') + msg; }
  function stars(n, max) { var s = Math.round(n / Math.max(max, 1) * 5); return '★★★★★'.slice(0, s) + '☆☆☆☆☆'.slice(0, 5 - s); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(now()); }, 33); };
  function loop(fn) { var on = true; (function t(ts) { if (!on) return; fn(ts || now()); raf(t); })(); return function () { on = false; }; }


  // ---------- تحكم بالنقر للمؤشرات والحقول (يعمل في قرّاء الكتب التي تلتقط السحب) ----------
  function fire(inp) { if (inp.oninput) inp.oninput(); try { inp.dispatchEvent(new Event('input')); } catch (e) { } }
  function stepper(inp) {
    if (inp.getAttribute('data-stp')) return; inp.setAttribute('data-stp', '1');
    var isR = inp.type === 'range', par = inp.parentNode;
    if (par && par.tagName.toUpperCase() === 'LABEL') { var d = document.createElement('div'); d.className = 'lblw'; while (par.firstChild) d.appendChild(par.firstChild); par.parentNode.replaceChild(d, par); par = d; }
    var step = +(inp.getAttribute('data-bstep') || (isR ? ((+inp.max - +inp.min) >= 80 ? 10 : 5) : 1));
    var lo = inp.getAttribute('data-lo') || '−', hi = inp.getAttribute('data-hi') || '+';
    var w = document.createElement('div'); w.className = 'stp2' + (isR ? '' : ' sm'); w.setAttribute('dir', 'ltr');
    par.insertBefore(w, inp);
    function mk(txt, sgn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'sb ' + (sgn < 0 ? 'lo' : 'hi'); b.textContent = txt; b.setAttribute('aria-label', sgn < 0 ? 'إنقاص' : 'زيادة');
      b.onclick = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } var v = inp.value === '' ? 0 : +inp.value; v += sgn * step;
        var mn = inp.min !== '' ? +inp.min : (isR ? 0 : 0), mx = inp.max !== '' ? +inp.max : 999; v = Math.max(mn, Math.min(mx, v)); inp.value = v; fire(inp); }; return b; }
    w.appendChild(mk(lo, -1)); inp.setAttribute('dir', 'ltr'); w.appendChild(inp); w.appendChild(mk(hi, 1));
  }
  function steppers(r) { $$(r, 'input[type=range], input.gin, input.gsum').forEach(stepper); }


  // ---------- مؤثرات صوتية خفيفة (تعمل بعد لمسة التلميذ فقط) ----------
  var SND = (function () {
    var base = '', on = true, last = {}, sc = document.currentScript;
    try { if (!sc) { var all = document.getElementsByTagName('script'); for (var i = 0; i < all.length; i++) if (/act\.js/.test(all[i].src)) sc = all[i]; }
      base = /js\/act\.js/.test(sc.src) ? sc.src.replace(/js\/act\.js.*$/, 'audio/') : sc.src.replace(/act\.js.*$/, 'audio/'); } catch (e) { }
    try { on = localStorage.getItem('ghaithSnd') !== '0'; } catch (e) { }
    function play(n, vol, gap) { if (!on || !base) return; var t = now(); if (last[n] && t - last[n] < (gap || 120)) return; last[n] = t;
      try { var a = new Audio(base + n + '.mp3'); a.volume = vol == null ? .7 : vol; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } }
    function btn(root) { if (root.parentNode && root.parentNode.closest && root.parentNode.closest('[data-act]')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sndb';
      function lab() { b.textContent = on ? '🔊 الصوت' : '🔇 الصوت'; b.setAttribute('aria-label', on ? 'إيقاف المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'); }
      b.onclick = function () { on = !on; try { localStorage.setItem('ghaithSnd', on ? '1' : '0'); } catch (e) { } $$(document, '.sndb').forEach(function (x) { x.textContent = on ? '🔊 الصوت' : '🔇 الصوت'; }); if (on) play('ok', .5); };
      lab(); root.insertBefore(b, root.firstChild); }
    return { play: play, btn: btn };
  })();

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
    $(root, '.vh').onclick = function () { SND.play('valve', .6); turn('h'); }; $(root, '.vc').onclick = function () { SND.play('valve', .6); turn('c'); };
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
    var wasFr = false;
    function draw(v) {
      while (pond.firstChild) pond.removeChild(pond.firstChild);
      var fr = v <= 0; if (fr && !wasFr) SND.play('freeze', .55); wasFr = fr;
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
      var T0 = T; T = [+sa.value, +sb.value]; if ((T[0] < 0 && T0[0] >= 0) || (T[1] < 0 && T0[1] >= 0)) SND.play('freeze', .55); $(root, '.va').textContent = T[0]; $(root, '.vb').textContent = T[1];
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
      b.onclick = function (e) { e.stopPropagation(); if (p.k === 'win') SND.play('thunder', .55, 2500); else if (p.k === 'rain') SND.play('rain', .45, 2000); else SND.play('tick', .35); got[p.k] = 1; info.innerHTML = '<b>' + p.t + ':</b> ' + p.info; $$(strip, '.hsb').forEach(function (x) { if (x.textContent.indexOf(p.t) > -1) x.classList.add('got'); }); keys.textContent = 'اكتشفت ' + Object.keys(got).length + ' من ' + HS.length + ' نقاط'; };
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

  // ---------- 8) غرفة التحكم: معاينة الغيمة داخل حجرة المصنع الزجاجية ----------
  var CTL = [
    { k: 'rain', t: 'الهواء من الغيمة حتى الأرض: 8 سيليزية (فوق الصفر)', v: 8, ans: 'المطر', note: 'تتجمع القطرات في الغيمة حتى تثقل فتسقط، ولأن الهواء أعلى من درجة التجمد تصل إلى الأرض سائلة: مطر.' },
    { k: 'freezing', t: 'في الأعلى: 3 سيليزية — الطبقة القريبة من الأرض: -4 سيليزية', v: -4, ans: 'المطر المتجمد', note: 'قطرات المطر تتجمد أثناء سقوطها خلال الطبقة الباردة القريبة من الأرض: مطر متجمد.' },
    { k: 'hail', t: 'داخل الغيمة الرعدية: -10 سيليزية، ورياح صاعدة قوية', v: -10, ans: 'البَرَد', note: 'ترفع الرياح القطرات المتجمدة إلى أعلى الغيمة فيتكاثف عليها ماء أكثر ويكبر حجمها طبقة فوق طبقة ثم تسقط: بَرَد.' },
    { k: 'snow', t: 'الهواء من الغيمة حتى الأرض: -5 سيليزية (تحت الصفر)', v: -5, ans: 'الثلج', note: 'يتحول بخار الماء في الغيمة إلى بلورات جليد تتساقط ببطء: ثلج.' }];
  var CX = 400, GL = 336, GR = 464, FLOOR = 352, CB = 178; // حدود الحجرة الزجاجية وأرضيتها وقاعدة الغيمة
  function ltrNums(t) { return t.replace(/(-?\d+)/g, '\u200E$1'); }
  function grad(defs, id, a, b) { var gr = el('radialGradient', { id: id, cx: '40%', cy: '28%', r: '75%' }, defs); el('stop', { offset: '0', 'stop-color': a }, gr); el('stop', { offset: '1', 'stop-color': b }, gr); }
  function prettyCloud(g, k) {
    var C = { rain: ['#ffffff', '#8796b2'], freezing: ['#fbfdff', '#7d8ca8'], hail: ['#eef1f6', '#3a4160'], snow: ['#ffffff', '#b9cadf'] }[k];
    var top = k === 'hail' ? CB - 140 : CB - 62, defs = el('defs', {}, g);
    var lg = el('linearGradient', { id: 'pc-' + k, gradientUnits: 'userSpaceOnUse', x1: 0, y1: top, x2: 0, y2: CB + 14 }, defs);
    el('stop', { offset: '0', 'stop-color': C[0] }, lg); el('stop', { offset: '.55', 'stop-color': k === 'hail' ? '#9aa2b8' : C[0] }, lg); el('stop', { offset: '1', 'stop-color': C[1] }, lg);
    var B = [[-50, -2, 24], [-30, -18, 30], [0, -30, 36], [30, -20, 30], [52, -4, 22], [-12, -6, 30], [16, -6, 30], [-62, 6, 14], [64, 6, 13]];
    if (k === 'hail') B = B.concat([[-22, -52, 28], [12, -60, 32], [-6, -84, 28], [24, -88, 22], [-28, -98, 18], [8, -112, 20], [-34, -122, 14], [40, -120, 14]]);
    var sh = el('g', { fill: C[1], opacity: .35 }, g);
    B.forEach(function (b) { el('circle', { cx: CX + b[0] + 3, cy: CB - 8 + b[1] + 8, r: b[2] }, sh); });
    var c = el('g', { fill: 'url(#pc-' + k + ')' }, g);
    el('ellipse', { cx: CX, cy: CB, rx: 70, ry: 13 }, c);
    B.forEach(function (b) { el('circle', { cx: CX + b[0], cy: CB - 8 + b[1], r: b[2] }, c); });
    if (k === 'hail') { el('ellipse', { cx: CX + 2, cy: CB - 128, rx: 78, ry: 13 }, c); el('ellipse', { cx: CX - 22, cy: CB - 136, rx: 36, ry: 9 }, c); }
    var hl = k === 'hail' ? [[-6, -96, 10], [-30, -102, 6], [6, -120, 7]] : [[-30, -24, 9], [-2, -42, 11], [-50, -8, 6], [24, -30, 6]];
    if (k !== 'hail') hl.forEach(function (b) { el('circle', { cx: CX + b[0], cy: CB - 8 + b[1], r: b[2], fill: '#fff', opacity: .55 }, g); });
  }
  function flakePath(r) { var d = ''; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
      d += 'M0 0L' + (c * r).toFixed(1) + ' ' + (s * r).toFixed(1);
      [.5, .75].forEach(function (f, j) { var bx = c * r * f, by = s * r * f, L = r * (j ? .22 : .32);
        [-1, 1].forEach(function (sg) { var b2 = a + sg * Math.PI / 4; d += 'M' + bx.toFixed(1) + ' ' + by.toFixed(1) + 'L' + (bx + Math.cos(b2) * L).toFixed(1) + ' ' + (by + Math.sin(b2) * L).toFixed(1); }); }); }
    return d; }
  var FLK = flakePath(10);
  function rainDrop(g, x, y, s) {
    el('line', { x1: x, y1: y - 30 * s, x2: x, y2: y - 12 * s, stroke: '#9fd0ff', 'stroke-width': 1.6, opacity: .7, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + x + ' ' + (y - 14 * s) + 'C' + (x - 2.5 * s) + ' ' + (y - 4 * s) + ' ' + (x - 4.5 * s) + ' ' + (y + 1 * s) + ' ' + x + ' ' + (y + 4.5 * s) + 'C' + (x + 4.5 * s) + ' ' + (y + 1 * s) + ' ' + (x + 2.5 * s) + ' ' + (y - 4 * s) + ' ' + x + ' ' + (y - 14 * s) + 'Z', fill: '#2f86e0', stroke: '#1b5fa8', 'stroke-width': .8 }, g);
    el('circle', { cx: x - 1.3 * s, cy: y - .5 * s, r: 1.1 * s, fill: '#fff', opacity: .85 }, g);
  }
  function hailStone(g, x, y, L) { for (var j = L; j >= 1; j--) el('circle', { cx: x, cy: y, r: 2.5 + j * 3.6, fill: j % 2 ? '#fbfeff' : '#cfe7f8', stroke: '#8bbfdf', 'stroke-width': 1.3 }, g);
    el('circle', { cx: x - 1.5 - L, cy: y - 1.5 - L, r: 1.5 + L * .5, fill: '#fff' }, g); }
  function lever(btn, on) { var hd = btn.querySelector('.hdl'), lm = btn.querySelector('.lmp'); if (!hd) return;
    btn._a = btn._a == null ? -30 : btn._a; btn._t = on ? 30 : -30; if (lm) lm.setAttribute('fill', on ? '#ffd84a' : '#6f6252'); }
  function actControl(root) {
    var svg = $(root, 'svg.ov'), out = $(root, '.afb'), rd = $(root, '.rd'), opts = $(root, '.copts'), cur = 0, P = [], seen = {}, FX = [], last = 0, hero = null, ground = 0;
    var defs = el('defs', {}, svg);
    var gl = el('linearGradient', { id: 'glz', x1: '0', y1: '0', x2: '1', y2: '0' }, defs); el('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': 0 }, gl); el('stop', { offset: '.5', 'stop-color': '#fff', 'stop-opacity': .55 }, gl); el('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': 0 }, gl);
    var back = el('g', {}, svg), cloudG = el('g', {}, svg), parts = el('g', {}, svg), floorG = el('g', {}, svg), glass = el('g', {}, svg), front = el('g', {}, svg);
    // لمعان الزجاج فوق الحجرة
    el('rect', { x: 346, y: 100, width: 14, height: 250, rx: 7, fill: 'url(#glz)', opacity: .7 }, glass);
    el('rect', { x: 446, y: 110, width: 7, height: 230, rx: 3.5, fill: 'url(#glz)', opacity: .5 }, glass);
    // مقياس الحرارة على لوحة نحاسية
    el('rect', { x: 548, y: 46, width: 86, height: 306, rx: 16, fill: '#fff7e6', stroke: '#b9772f', 'stroke-width': 4, opacity: .95 }, front);
    var th = thermoSVG(front, 576, 62, 236, -10, 40, 8, true);
    var bubbles = $(root, '.ctag');
    var levers = $$(root, '.lv'); root.addEventListener('click', function () { root._heard = 1; clearTimeout(root._ht); root._ht = setTimeout(function () { root._heard = 0; }, 12000); });
    function setState(i) {
      cur = i; var s = CTL[i]; P = []; FX = []; ground = 0; hero = { y: CB + 6, L: 1, ph: 0, t: 0, x: CX + 6 };
      while (cloudG.firstChild) cloudG.removeChild(cloudG.firstChild); while (back.firstChild) back.removeChild(back.firstChild);
      if (s.k === 'freezing') { el('rect', { x: GL - 10, y: 286, width: GR - GL + 20, height: FLOOR - 286, fill: '#5aaeff', opacity: .28 }, back); el('line', { x1: GL - 10, x2: GR + 10, y1: 286, y2: 286, stroke: '#2f7fd0', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, back); }
      prettyCloud(cloudG, s.k);
      th.set(s.v); rd.innerHTML = '<b>المفتاح ' + (i + 1) + ':</b> ' + ltrNums(s.t);
      bubbles.innerHTML = s.k === 'freezing' ? '<span class="ct1">فوق الصفر: \u200E3°</span><span class="ct2">طبقة باردة: \u200E-4°</span>' : s.k === 'hail' ? '<span class="ct1">تيارات هواء صاعدة ↑</span>' : '';
      levers.forEach(function (b, k) { b.classList.toggle('cur', k === i); lever(b, k === i); });
      opts.innerHTML = ''; out.className = 'afb';
      ['المطر', 'المطر المتجمد', 'البَرَد', 'الثلج'].forEach(function (n) { var b = h('button', 'chip', n, opts); b.type = 'button';
        b.onclick = function () { if (n === s.ans) { seen[i] = 1; b.classList.add('done'); fb(out, true, 'صحيح: ' + n + '. ملاحظة المصنع: ' + s.note); levers.forEach(function (x, k) { x.classList.toggle('seen', !!seen[k]); }); } else { b.classList.add('bad'); fb(out, false, 'راقب جيدًا: هل يصل الماء سائلًا؟ هل يتجمد قرب الأرض؟ هل تكبر الحبات داخل الغيمة؟ هل تتساقط بلورات؟'); } }; });
      var n0 = s.k === 'snow' ? 16 : s.k === 'hail' ? 7 : 16;
      for (var n = 0; n < n0; n++) P.push({ x: GL + 8 + Math.random() * (GR - GL - 16), y: CB + 10 + Math.random() * (FLOOR - CB - 10), s: .8 + Math.random() * .45, ph: Math.random() * 6, L: 2 + (n % 3), ice: 0 });
    }
    levers.forEach(function (b, k) { b.onclick = function () { SND.play('lever', .7); setState(k); if (k === 0 || k === 1) setTimeout(function () { SND.play('rain', .45, 2000); }, 250); if (k === 2) setTimeout(function () { SND.play('thunder', .5, 3000); }, 250); }; });
    loop(function (ts) {
      var dt = Math.max(0, Math.min(.05, (ts - (last || ts)) / 1000)); last = ts;
      var s = CTL[cur]; while (parts.firstChild) parts.removeChild(parts.firstChild); while (floorG.firstChild) floorG.removeChild(floorG.firstChild);
      cloudG.setAttribute('transform', 'translate(0 ' + (Math.sin(ts / 900) * 2.5).toFixed(2) + ')');
      levers.forEach(function (b) { if (b._t != null && b._a !== b._t) { b._a += (b._t - b._a) * .25; if (Math.abs(b._t - b._a) < .5) b._a = b._t; b.querySelector('.hdl').setAttribute('transform', 'rotate(' + b._a.toFixed(1) + ' 32 64)'); } });
      ground = Math.min(1, ground + dt / 14);
      P.forEach(function (p) {
        if (s.k === 'rain') { p.y += 260 * p.s * dt; if (p.y > FLOOR - 4) { FX.push({ x: p.x, t: ts, k: 'sp' }); p.y = CB + 12; p.x = GL + 8 + Math.random() * (GR - GL - 16); } rainDrop(parts, p.x, p.y, p.s * 1.25); }
        if (s.k === 'freezing') { p.y += 220 * p.s * dt;
          if (p.y > 286 && !p.ice) { p.ice = 1; FX.push({ x: p.x, y: p.y, t: ts, k: 'fz' }); if (root._heard) SND.play('tick', .25, 380); }
          if (p.y > FLOOR - 5) { p.y = CB + 12; p.ice = 0; p.x = GL + 8 + Math.random() * (GR - GL - 16); }
          if (p.ice) { el('circle', { cx: p.x, cy: p.y, r: 5.6 * p.s, fill: '#eefaff', stroke: '#4f9dcf', 'stroke-width': 1.8 }, parts); el('circle', { cx: p.x - 1.4, cy: p.y - 1.4, r: 1.3, fill: '#fff' }, parts); }
          else rainDrop(parts, p.x, p.y, p.s * .95); }
        if (s.k === 'snow') { p.y += 34 * p.s * dt; p.x += Math.sin(ts / 700 + p.ph) * 18 * dt; if (p.y > FLOOR - 4) { p.y = CB + 12; p.x = GL + 8 + Math.random() * (GR - GL - 16); }
          el('path', { d: FLK, stroke: '#ffffff', 'stroke-width': 1.9, 'stroke-linecap': 'round', fill: 'none', transform: 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ((ts / 25 + p.ph * 60) % 360).toFixed(0) + ') scale(' + (.85 * p.s).toFixed(2) + ')' }, parts);
          el('path', { d: FLK, stroke: '#7fb3e6', 'stroke-width': .7, fill: 'none', transform: 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ((ts / 25 + p.ph * 60) % 360).toFixed(0) + ') scale(' + (.85 * p.s).toFixed(2) + ')' }, parts); }
        if (s.k === 'hail') { p.y += 300 * p.s * dt; if (p.y > FLOOR - 6) { FX.push({ x: p.x, t: ts, k: 'bn' }); if (root._heard) SND.play('tick', .3, 260); p.y = CB + 14; p.x = GL + 8 + Math.random() * (GR - GL - 16); } hailStone(parts, p.x, p.y, p.L); }
      });
      if (s.k === 'hail' && hero) { // حبة بَرَد ترتفع وتهبط داخل الغيمة وتكبر طبقة فوق طبقة ثم تسقط
        hero.t += dt;
        if (hero.L <= 4) { var cyc = 1.6, f = (hero.t % cyc) / cyc; hero.y = CB + 4 - Math.sin(f * Math.PI) * 92;
          if (hero.t >= cyc * hero.L) hero.L++;
          for (var a = 0; a < 3; a++) { var ay = CB - ((ts / 9 + a * 30) % 90); el('path', { d: 'M' + (CX - 34 + a * 34) + ' ' + (ay + 14) + 'v-18l-6 7m6-7l6 7', stroke: '#ffcf3d', 'stroke-width': 3.2, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .95 }, parts); }
          var lb = el('text', { x: hero.x + 46, y: hero.y + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#ffffff', stroke: '#2b3350', 'stroke-width': 3, 'paint-order': 'stroke', 'font-family': 'Tajawal,sans-serif' }, parts); lb.textContent = 'طبقة ' + Math.min(hero.L, 4); }
        else { hero.y += 330 * dt; if (hero.y > FLOOR - 14) { FX.push({ x: hero.x, t: ts, k: 'bn' }); hero.L = 1; hero.t = 0; hero.y = CB + 4; } }
        hailStone(parts, hero.x, hero.y, Math.min(hero.L, 4));
      }
      // الأرضية: بركة مطر، جليد لامع، ثلج متراكم، حبات بَرَد
      if (s.k === 'rain') el('ellipse', { cx: CX, cy: FLOOR, rx: 46 + 20 * ground, ry: 5 + 2 * ground, fill: '#4aa3e8', opacity: .55 }, floorG);
      if (s.k === 'freezing') { el('ellipse', { cx: CX, cy: FLOOR, rx: 50 + 20 * ground, ry: 6, fill: '#dff3ff', stroke: '#8cc5e6', 'stroke-width': 1.5, opacity: .95 }, floorG); el('path', { d: 'M' + (CX - 40) + ' ' + (FLOOR - 1) + 'h30m14 0h22', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, floorG); }
      if (s.k === 'snow') el('path', { d: 'M' + (GL + 4) + ' ' + FLOOR + 'Q ' + (CX - 30) + ' ' + (FLOOR - 4 - 12 * ground) + ' ' + CX + ' ' + (FLOOR - 3 - 10 * ground) + 'T ' + (GR - 4) + ' ' + FLOOR + 'Z', fill: '#ffffff', stroke: '#cfe0ef', 'stroke-width': 1.5 }, floorG);
      if (s.k === 'hail') for (var q = 0; q < Math.floor(ground * 9); q++) hailStone(floorG, GL + 18 + q * 13, FLOOR - 5 - (q % 2) * 4, 1 + q % 2);
      FX = FX.filter(function (e) { var a = (ts - e.t) / 450; if (a > 1) return false;
        if (e.k === 'sp') { el('ellipse', { cx: e.x, cy: FLOOR - 2, rx: 3 + a * 10, ry: 1 + a * 3, fill: 'none', stroke: '#bfe3ff', 'stroke-width': 1.6, opacity: 1 - a }, floorG); }
        if (e.k === 'fz') { var r = 5 + a * 10; el('path', { d: 'M' + (e.x - r) + ' ' + e.y + 'h' + 2 * r + 'M' + e.x + ' ' + (e.y - r) + 'v' + 2 * r + 'M' + (e.x - r * .6) + ' ' + (e.y - r * .6) + 'l' + 1.2 * r + ' ' + 1.2 * r + 'M' + (e.x + r * .6) + ' ' + (e.y - r * .6) + 'l-' + 1.2 * r + ' ' + 1.2 * r, stroke: '#e6f6ff', 'stroke-width': 2.2, opacity: 1 - a, 'stroke-linecap': 'round' }, floorG); }
        if (e.k === 'bn') { el('path', { d: 'M' + (e.x - 8) + ' ' + (FLOOR - 4) + 'l-5 -' + (6 * (1 - a)) + 'M' + (e.x + 8) + ' ' + (FLOOR - 4) + 'l5 -' + (6 * (1 - a)), stroke: '#ffffff', 'stroke-width': 2, opacity: 1 - a }, floorG); }
        return true; });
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
  function init() { $$(document, '[data-act]').forEach(function (r) { var f = MAP[r.getAttribute('data-act')]; if (f) { try { steppers(r); f(r); SND.btn(r); } catch (e) { var m = r.querySelector('.afb'); if (m) m.textContent = 'تعذّر تشغيل النشاط في هذا القارئ؛ استخدم الرابط.'; } } }); try { steppers(document); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
