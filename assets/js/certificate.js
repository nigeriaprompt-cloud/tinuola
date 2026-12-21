// Certificate screens. Demo version: the date is today and the code is generated in the browser.
// Task 7b (after Task 2): replace with a database function that issues a certificate once per
// student and course, stores the code, and a public page that verifies a code.
(function () {
  var S = window.TIC_SKILLS, D = window.TIC_DEMO;
  var NAME_KEY = 'tic_cert_name';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function isComplete(c) { return S.doneList(c.id).length >= c.lessons.length; }
  function readName() { try { return localStorage.getItem(NAME_KEY); } catch (e) { return null; } }
  function saveName(v) { try { localStorage.setItem(NAME_KEY, v); } catch (e) { /* not saved */ } }

  // Short readable code from the name and course (FNV-1a hash). Sample only, not a security feature.
  function codeFor(name, course) {
    var str = name.toLowerCase() + '|' + course.id, h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return 'TIC-' + course.id.slice(0, 3).toUpperCase() + '-' + h.toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
  }

  var params = new URLSearchParams(location.search);
  var id = params.get('c');

  // ---- No course chosen: list all ----
  if (!id) {
    $('list').hidden = false;
    var rows = $('cert-rows');
    S.courses.forEach(function (c) {
      var done = S.doneList(c.id).length, ok = isComplete(c);
      var li = el('li', 'cert-row');
      var left = el('div');
      var h = el('h2'); h.appendChild(el('span', 'cert-badge' + (ok ? ' earned' : ''), ok ? 'Earned' : 'Locked')); h.appendChild(document.createTextNode(c.title));
      left.appendChild(h);
      left.appendChild(el('p', null, ok ? 'All ' + c.lessons.length + ' lessons done.' : done + ' of ' + c.lessons.length + ' lessons done.'));
      li.appendChild(left);
      var a = el('a', 'btn ' + (ok ? 'green' : 'ghost-dark'), ok ? 'View certificate' : 'See details');
      a.href = 'certificate.html?c=' + encodeURIComponent(c.id);
      li.appendChild(a);
      rows.appendChild(li);
    });
    return;
  }

  // ---- A course: validate, then show locked or the certificate ----
  var course = S.find(id);
  if (!course) { $('missing').hidden = false; return; }
  var preview = params.get('preview') === '1';
  var complete = isComplete(course);

  if (!complete && !preview) {
    var done = S.doneList(course.id).length, left = course.lessons.length - done;
    $('locked').hidden = false;
    $('lk-title').textContent = course.title;
    $('lk-sub').textContent = 'You have done ' + done + ' of ' + course.lessons.length + ' lessons. Finish ' + left + ' more to earn this certificate.';
    $('lk-continue').href = 'lesson.html?c=' + encodeURIComponent(course.id) + '&n=' + (S.nextIndex(course) + 1);
    $('lk-preview').href = 'certificate.html?c=' + encodeURIComponent(course.id) + '&preview=1';
    return;
  }

  document.title = course.title + ' certificate | Tinuola Student Portal';
  $('view').hidden = false;
  $('wm').hidden = complete;               // watermark only on a preview of an unearned certificate
  $('demo-note').hidden = false;

  var nameInput = $('name');
  nameInput.value = readName() || D.student.name;

  var today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  var mins = course.lessons.reduce(function (s, l) { return s + l.mins; }, 0);

  function paint() {
    var name = nameInput.value.trim() || D.student.name;
    $('c-name').textContent = name;
    $('c-course').textContent = course.title;
    $('c-detail').textContent = course.lessons.length + ' lessons \u00b7 about ' + mins + ' minutes of learning';
    $('c-date').textContent = today;
    $('c-code').textContent = codeFor(name, course) + (complete ? '' : ' (SAMPLE)');
  }
  paint();

  nameInput.addEventListener('input', function () { saveName(nameInput.value.trim()); paint(); });
  $('print').addEventListener('click', function () { window.print(); });
})();
