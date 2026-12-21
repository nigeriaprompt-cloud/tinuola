// Dashboard screen. Reads window.TIC_DEMO (placeholder data) from portal-data.js.
(function () {
  var d = window.TIC_DEMO;
  // Courses and progress come from the skills data (same source as skills.html).
  if (window.TIC_SKILLS) {
    d.courses = window.TIC_SKILLS.courses.map(function (c) {
      return { title: c.title, done: window.TIC_SKILLS.doneList(c.id).length, lessons: c.lessons.length };
    });
  }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Small safe element builder: text always goes in as text, never as HTML.
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function byId(id) { return document.getElementById(id); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  // Greeting
  var h = new Date().getHours();
  var part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  var first = d.student.name.split(' ')[0];
  byId('hello').textContent = part + ', ' + first;
  byId('who').textContent = d.student.classLevel + ' \u00b7 ' + d.student.studentId;
  byId('avatar').textContent = d.student.name.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('');

  // Resume card
  var a = d.activeAttempt;
  if (!a) byId('resume').hidden = true;
  else {
    byId('resume-title').textContent = a.exam + ' ' + a.mode.toLowerCase();
    byId('resume-sub').textContent = a.answered + ' of ' + a.total + ' answered \u00b7 ' + a.minutesLeft + ' min left';
    requestAnimationFrame(function () { byId('resume-fill').style.width = pct(a.answered, a.total) + '%'; });
  }

  // Summary tiles
  var tests = d.recent.length;
  var avg = tests ? Math.round(d.recent.reduce(function (s, r) { return s + pct(r.score, r.total); }, 0) / tests) : 0;
  var best = tests ? Math.max.apply(null, d.recent.map(function (r) { return pct(r.score, r.total); })) : 0;
  var lessons = d.courses.reduce(function (s, c) { return s + c.done; }, 0);
  var tiles = [[tests, 'Tests taken'], [avg + '%', 'Average score'], [best + '%', 'Best score'], [lessons, 'Lessons done']];
  byId('hs-avg').textContent = avg + '%';
  byId('hs-les').textContent = lessons;
  var cells = byId('stats').children;
  tiles.forEach(function (t, i) {
    cells[i].firstChild.textContent = t[0];
    cells[i].lastChild.textContent = t[1];
  });

  // A row with a progress bar, used by both lists
  function row(title, meta, label, value) {
    var li = el('li', 'row');
    var left = el('div');
    left.appendChild(el('b', null, title));
    left.appendChild(el('div', 'meta', meta));
    li.appendChild(left);
    li.appendChild(el('span', 'pct', label));
    var track = el('div', 'track');
    var fill = el('div', 'fill' + (value < 50 ? ' low' : ''));
    track.appendChild(fill);
    li.appendChild(track);
    requestAnimationFrame(function () { fill.style.width = value + '%'; });
    return li;
  }

  var recent = byId('recent');
  if (!d.recent.length) recent.appendChild(el('li', 'empty', 'No tests yet. Pick WAEC, NECO or JAMB above to start.'));
  d.recent.forEach(function (r) {
    var p = pct(r.score, r.total);
    recent.appendChild(row(r.subject, r.exam + ' \u00b7 ' + r.date + ' \u00b7 ' + r.score + '/' + r.total, p + '%', p));
  });

  var courses = byId('course-list');
  if (!d.courses.length) courses.appendChild(el('li', 'empty', 'No courses yet.'));
  d.courses.forEach(function (c) {
    var p = pct(c.done, c.lessons);
    courses.appendChild(row(c.title, c.done + ' of ' + c.lessons + ' lessons', p + '%', p));
  });

  if (reduce) document.querySelectorAll('.bar-fill, .fill').forEach(function (n) { n.style.transition = 'none'; });
})();
