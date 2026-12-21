// Lesson screen: reads ?c=<course id>&n=<lesson number, from 1> and shows the lesson plus its quiz.
// Demo data from skills-data.js. Task 2 replaces progress storage with the lesson_progress table.
(function () {
  var S = window.TIC_SKILLS;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(id) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'i');
    var use = document.createElementNS(ns, 'use'); use.setAttribute('href', '#' + id);
    svg.appendChild(use); return svg;
  }

  // Only accept a course that really exists and a whole lesson number in range.
  var params = new URLSearchParams(location.search);
  var course = S.find(params.get('c') || '');
  var n = parseInt(params.get('n'), 10);
  if (!course || !(n >= 1 && n <= course.lessons.length)) { $('missing').hidden = false; return; }

  var idx = n - 1;
  var lesson = course.lessons[idx];
  var total = course.lessons.length;
  $('page').hidden = false;

  document.title = lesson.t + ' | ' + course.title + ' | Tinuola Student Portal';
  $('l-course').textContent = course.title + ' \u00b7 Lesson ' + n + ' of ' + total;
  $('l-title').textContent = lesson.t;
  $('l-meta').textContent = lesson.mins + ' minute read';

  // Lesson body
  var body = $('l-body');
  lesson.body.forEach(function (b) {
    if (typeof b === 'string') { body.appendChild(el('p', null, b)); return; }
    var ol = el('ol');
    b.steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
    body.appendChild(ol);
  });
  $('l-tip').textContent = lesson.tip;

  // Sidebar
  function paintSidebar() {
    var done = S.doneList(course.id);
    $('side-sum').textContent = course.title + ' \u00b7 ' + done.length + ' of ' + total + ' done';
    $('side-fill').style.width = Math.round(done.length / total * 100) + '%';
    var list = $('side-list'); list.textContent = '';
    course.lessons.forEach(function (l, i) {
      var li = el('li');
      var a = el('a', 'side-link' + (done.indexOf(i) > -1 ? ' is-done' : ''));
      a.href = 'lesson.html?c=' + encodeURIComponent(course.id) + '&n=' + (i + 1);
      if (i === idx) a.setAttribute('aria-current', 'page');
      var badge = el('span', 'side-n');
      if (done.indexOf(i) > -1) { badge.appendChild(icon('i-check')); badge.setAttribute('aria-label', 'Done'); }
      else badge.textContent = String(i + 1);
      a.appendChild(badge);
      a.appendChild(el('span', null, l.t));
      li.appendChild(a); list.appendChild(li);
    });
  }
  paintSidebar();
  // Collapse the lessons list by default on small screens so the lesson comes first.
  if (matchMedia('(max-width: 900px)').matches) $('side').open = false;

  // Quiz
  var picked = lesson.quiz.map(function () { return null; });
  var list = $('q-list');
  var groups = [];
  lesson.quiz.forEach(function (q, qi) {
    var fs = el('fieldset', 'q-item');
    fs.appendChild(el('legend', null, (qi + 1) + '. ' + q.q));
    var opts = el('div', 'q-opts');
    var btns = q.o.map(function (text, oi) {
      var b = el('button', 'q-opt'); b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('span', 'q-dot'));
      b.appendChild(el('span', null, text));
      b.addEventListener('click', function () {
        picked[qi] = oi;
        btns.forEach(function (x, xi) { x.setAttribute('aria-pressed', xi === oi ? 'true' : 'false'); x.classList.remove('q-right', 'q-wrong'); });
        setMsg('', '');
      });
      opts.appendChild(b);
      return b;
    });
    fs.appendChild(opts);
    list.appendChild(fs);
    groups.push(btns);
  });

  function setMsg(text, cls) { var m = $('q-msg'); m.textContent = text; m.className = 'q-msg ' + cls; }

  var next = $('q-next');
  var isLast = idx === total - 1;
  next.href = isLast ? 'certificate.html?c=' + encodeURIComponent(course.id) : 'lesson.html?c=' + encodeURIComponent(course.id) + '&n=' + (n + 1);
  next.textContent = isLast ? 'Get my certificate ' : 'Next lesson ';
  next.appendChild(icon('i-arrow'));

  // If this lesson was already completed, let the student move on straight away.
  if (S.doneList(course.id).indexOf(idx) > -1) next.hidden = false;

  $('q-check').addEventListener('click', function () {
    if (picked.some(function (p) { return p == null; })) { setMsg('Answer every question first.', 'try'); return; }
    var wrong = 0;
    lesson.quiz.forEach(function (q, qi) {
      groups[qi].forEach(function (b, oi) {
        b.classList.remove('q-right', 'q-wrong');
        if (oi === picked[qi]) b.classList.add(oi === q.c ? 'q-right' : 'q-wrong');
      });
      if (picked[qi] !== q.c) wrong++;
    });
    if (wrong === 0) {
      S.markDone(course.id, idx);
      paintSidebar();
      setMsg(isLast ? 'All correct. You finished the course! Your certificate is ready.' : 'All correct. Lesson complete!', 'ok');
      next.hidden = false;
      next.focus();
    } else {
      setMsg(wrong === 1 ? '1 answer is not right yet. Change it and check again.' : wrong + ' answers are not right yet. Change them and check again.', 'try');
    }
  });
})();
