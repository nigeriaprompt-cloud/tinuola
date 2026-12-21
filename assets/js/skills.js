// Course list screen. Reads window.TIC_SKILLS (placeholder data from skills-data.js).
(function () {
  var S = window.TIC_SKILLS;
  var box = document.getElementById('courses');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  S.courses.forEach(function (c) {
    var total = c.lessons.length;
    var done = S.doneList(c.id).length;
    var pct = Math.round((done / total) * 100);
    var mins = c.lessons.reduce(function (s, l) { return s + l.mins; }, 0);

    var card = el('article', 'sk-card tilt');
    card.setAttribute('data-tilt', '7');
    card.appendChild(el('span', 'sk-level', c.level));
    card.appendChild(el('h2', null, c.title));
    card.appendChild(el('p', null, c.blurb));
    card.appendChild(el('p', 'sk-meta', total + ' lessons \u00b7 about ' + mins + ' minutes'));

    var track = el('div', 'sk-track');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', String(pct));
    track.setAttribute('aria-label', c.title + ' progress');
    var fill = el('div', 'sk-fill');
    track.appendChild(fill);
    card.appendChild(track);
    card.appendChild(el('p', 'sk-pct', done + ' of ' + total + ' lessons done'));

    var finished = done === total;
    var a = el('a', 'btn green', finished ? 'View certificate ' : done === 0 ? 'Start course ' : 'Continue ');
    a.href = finished ? 'certificate.html?c=' + encodeURIComponent(c.id) : 'lesson.html?c=' + encodeURIComponent(c.id) + '&n=' + (S.nextIndex(c) + 1);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'i');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-arrow');
    svg.appendChild(use);
    a.appendChild(svg);
    card.appendChild(a);
    if (finished) {
      var r = el('a', 'sk-review', 'Review lessons');
      r.href = 'lesson.html?c=' + encodeURIComponent(c.id) + '&n=1';
      card.appendChild(r);
    }

    box.appendChild(card);
    requestAnimationFrame(function () { fill.style.width = pct + '%'; });
  });
})();
