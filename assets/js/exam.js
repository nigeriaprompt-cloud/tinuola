// Exam screen with placeholder questions (window.TIC_DEMO from portal-data.js).
// Task 2 replaces the data calls with the Supabase functions listed in supabase/README.md:
//   start_attempt, get_attempt_questions, save_answer, record_tab_leave, submit_attempt, get_attempt_review.
// In the live portal marking happens on the server and the timer uses the server clock.
(function () {
  var D = window.TIC_DEMO;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LETTERS = ['A', 'B', 'C', 'D'];
  var SECONDS_PER_QUESTION = 90;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function show(id) { ['setup', 'test', 'done'].forEach(function (s) { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }

  // Which exam? Only accept known values from the address.
  var param = new URLSearchParams(location.search).get('exam');
  var EXAM = ['waec', 'neco', 'jamb'].indexOf(param) > -1 ? param : 'waec';
  var EXAM_NAME = EXAM.toUpperCase();
  document.title = EXAM_NAME + ' practice | Tinuola Student Portal';
  $('setup-exam').textContent = EXAM_NAME + ' practice';

  var qs = [], answers = [], flags = [], idx = 0, endAt = null, tick = null, leaves = 0, mode = 'practice', running = false;

  // ---- Setup ----
  var subjBox = $('subjects');
  D.subjects.forEach(function (name) {
    var l = el('label');
    var cb = el('input'); cb.type = 'checkbox'; cb.value = name; cb.checked = true;
    l.appendChild(cb); l.appendChild(el('span', null, name));
    subjBox.appendChild(l);
  });
  function chosenSubjects() { return Array.prototype.slice.call(subjBox.querySelectorAll('input:checked')).map(function (c) { return c.value; }); }
  function pool() { var s = chosenSubjects(); return D.questions.filter(function (q) { return s.indexOf(q.s) > -1; }); }
  function currentMode() { return document.querySelector('input[name=mode]:checked').value; }
  function updateSummary() {
    var n = pool().length, m = currentMode();
    $('setup-sum').textContent = n
      ? n + ' question' + (n === 1 ? '' : 's') + (m === 'mock' ? ' \u00b7 ' + Math.ceil(n * SECONDS_PER_QUESTION / 60) + ' minutes' : ' \u00b7 no time limit')
      : 'Choose at least one subject.';
    $('start').disabled = !n;
  }
  subjBox.addEventListener('change', updateSummary);
  document.querySelectorAll('input[name=mode]').forEach(function (r) { r.addEventListener('change', updateSummary); });
  updateSummary();

  $('start').addEventListener('click', function () {
    qs = shuffle(pool());
    answers = qs.map(function () { return null; });
    flags = qs.map(function () { return false; });
    idx = 0; leaves = 0; mode = currentMode(); running = true;
    if (mode === 'mock') {
      endAt = Date.now() + Math.ceil(qs.length * SECONDS_PER_QUESTION / 60) * 60000;
      $('timer').hidden = false;
      tick = setInterval(updateTimer, 500); updateTimer();
    }
    $('tprog').hidden = false;
    buildGrid(); render(); show('test');
  });

  // ---- Timer ----
  function updateTimer() {
    var left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    var m = Math.floor(left / 60), s = left % 60;
    $('time').textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    $('timer').classList.toggle('low', left <= 300);
    if (left === 0) finish(true);
  }

  // ---- Question screen ----
  function buildGrid() {
    var g = $('grid'); g.textContent = '';
    qs.forEach(function (_, i) {
      var b = el('button', null, String(i + 1)); b.type = 'button';
      b.setAttribute('aria-label', 'Go to question ' + (i + 1));
      b.addEventListener('click', function () { idx = i; render(); });
      g.appendChild(b);
    });
  }
  function paintGrid() {
    var n = answers.filter(function (a) { return a != null; }).length;
    $('tprog-fill').style.transform = 'scaleX(' + (n / qs.length) + ')';
    Array.prototype.forEach.call($('grid').children, function (b, i) {
      b.className = (answers[i] != null ? 'is-done ' : '') + (flags[i] ? 'is-flagged ' : '') + (i === idx ? 'is-cur' : '');
      if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  function render() {
    var q = qs[idx];
    $('qnum').textContent = 'Question ' + (idx + 1) + ' of ' + qs.length;
    $('qsub').textContent = q.s;
    $('qtext').textContent = q.q;
    var f = $('flag'); f.setAttribute('aria-pressed', flags[idx]); f.lastChild.textContent = flags[idx] ? 'Flagged' : 'Flag';
    var box = $('opts'); box.textContent = '';
    q.o.forEach(function (text, i) {
      var b = el('button', 'opt'); b.type = 'button';
      b.setAttribute('aria-pressed', answers[idx] === i);
      b.appendChild(el('span', 'ltr', LETTERS[i]));
      b.appendChild(el('span', null, text));
      b.addEventListener('click', function () {
        // Tapping the chosen option again clears it.
        answers[idx] = answers[idx] === i ? null : i;
        render();
      });
      box.appendChild(b);
    });
    $('prev').disabled = idx === 0;
    $('next').disabled = idx === qs.length - 1;
    paintGrid();
    var card = document.querySelector('.qcard');
    if (!reduce) { card.style.animation = 'none'; void card.offsetWidth; card.style.animation = ''; }
  }
  $('prev').addEventListener('click', function () { if (idx > 0) { idx--; render(); } });
  $('next').addEventListener('click', function () { if (idx < qs.length - 1) { idx++; render(); } });
  $('flag').addEventListener('click', function () { flags[idx] = !flags[idx]; render(); });

  document.addEventListener('keydown', function (e) {
    if (!running || e.target.closest('input, textarea, dialog')) return;
    var k = e.key.toLowerCase();
    if ('abcd'.indexOf(k) > -1 && k.length === 1) { answers[idx] = 'abcd'.indexOf(k); render(); }
    else if (e.key === 'ArrowRight' && idx < qs.length - 1) { idx++; render(); }
    else if (e.key === 'ArrowLeft' && idx > 0) { idx--; render(); }
  });

  // ---- Submit ----
  $('submit').addEventListener('click', function () {
    var left = answers.filter(function (a) { return a == null; }).length;
    var fl = flags.filter(Boolean).length;
    $('confirm-text').textContent = left
      ? 'You have ' + left + ' unanswered question' + (left === 1 ? '' : 's') + (fl ? ' and ' + fl + ' flagged' : '') + '. You cannot change answers after submitting.'
      : 'You answered every question. You cannot change answers after submitting.';
    var dlg = $('confirm');
    if (dlg.showModal) dlg.showModal(); else if (confirm($('confirm-text').textContent)) finish(false);
  });
  $('confirm').addEventListener('close', function () { if ($('confirm').returnValue === 'yes') finish(false); });

  // Gentle warning when the student leaves the page during a mock exam.
  document.addEventListener('visibilitychange', function () {
    if (!running || mode !== 'mock' || !document.hidden) return;
    leaves++;
    var a = $('alert');
    a.textContent = 'You left the test page ' + leaves + (leaves === 1 ? ' time' : ' times') + '. Stay on this page during the exam. Your teacher can see this.';
    a.hidden = false;
  });
  window.addEventListener('beforeunload', function (e) { if (running) { e.preventDefault(); e.returnValue = ''; } });

  // ---- Finish and review (marking here is DEMO ONLY; live marking is on the server) ----
  function finish(timeUp) {
    if (!running) return;
    running = false; clearInterval(tick);
    $('timer').hidden = true; $('alert').hidden = true; $('tprog').hidden = true;
    var score = 0, by = {};
    qs.forEach(function (q, i) {
      by[q.s] = by[q.s] || { ok: 0, n: 0 };
      by[q.s].n++;
      if (answers[i] === q.c) { score++; by[q.s].ok++; }
    });
    var p = Math.round((score / qs.length) * 100);
    $('done-title').textContent = timeUp ? "Time's up" : 'Test finished';
    $('score-line').textContent = score + ' of ' + qs.length;
    $('done-sub').textContent = EXAM_NAME + (mode === 'mock' ? ' mock exam' : ' practice') + ' \u00b7 ' + (p >= 70 ? 'Excellent work.' : p >= 50 ? 'Good effort. Review the ones you missed.' : 'Keep practising. Every test makes you stronger.');
    var ul = $('by-subject'); ul.textContent = '';
    Object.keys(by).forEach(function (s) {
      var v = Math.round(by[s].ok / by[s].n * 100);
      var li = el('li', 'row');
      var left = el('div'); left.appendChild(el('b', null, s)); left.appendChild(el('div', 'meta', by[s].ok + ' of ' + by[s].n + ' correct'));
      li.appendChild(left); li.appendChild(el('span', 'pct', v + '%'));
      var t = el('div', 'track'), f = el('div', 'fill' + (v < 50 ? ' low' : '')); t.appendChild(f); li.appendChild(t);
      ul.appendChild(li);
      requestAnimationFrame(function () { f.style.width = v + '%'; });
    });
    var rv = $('review'); rv.textContent = '';
    qs.forEach(function (q, i) {
      var ok = answers[i] === q.c;
      var li = el('li', ok ? 'ok' : 'bad');
      li.appendChild(el('b', null, (i + 1) + '. ' + q.q));
      li.appendChild(el('div', 'ans', 'Your answer: ' + (answers[i] == null ? 'not answered' : LETTERS[answers[i]] + '. ' + q.o[answers[i]])));
      var c = el('div', 'ans'); c.appendChild(document.createTextNode('Correct answer: ')); c.appendChild(el('em', null, LETTERS[q.c] + '. ' + q.o[q.c])); li.appendChild(c);
      li.appendChild(el('div', 'ans', q.e));
      rv.appendChild(li);
    });
    show('done');
    // Count the score up
    var ring = $('ring'), pct = $('score-pct'), cur = 0, stepMs = reduce ? 0 : 18;
    (function count() {
      cur = reduce ? p : Math.min(p, cur + 2);
      ring.style.setProperty('--p', cur); pct.textContent = cur + '%';
      if (cur < p) setTimeout(count, stepMs);
    })();
  }
  $('review-btn').addEventListener('click', function () {
    var rv = $('review'); rv.hidden = !rv.hidden;
    this.textContent = rv.hidden ? 'Review answers' : 'Hide review';
  });
})();
