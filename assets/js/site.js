document.documentElement.classList.add('js');

// mobile menu
var btn = document.getElementById('menuBtn'), menu = document.getElementById('menu');
btn.addEventListener('click', function () { btn.setAttribute('aria-expanded', menu.classList.toggle('open')); });
menu.addEventListener('click', function (e) {
  if (e.target.closest('a')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', false); }
});

// scroll reveal
var items = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  items.forEach(function (el) { io.observe(el); });
} else { items.forEach(function (el) { el.classList.add('in'); }); }

// hero 3D tilt (pointer only, skipped for reduced motion)
var stage = document.getElementById('stage'), scene = document.getElementById('scene');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer: fine)').matches) {
  stage.addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    scene.style.transform = 'rotateY(' + (x * 22) + 'deg) rotateX(' + (-y * 16) + 'deg)';
  });
  stage.addEventListener('pointerleave', function () { scene.style.transform = ''; });
}

// Portal doorway. While OPEN_ACCESS is true there is no login: the form just opens the chosen page.
// When real login exists (Task 2), set this to false and check the Supabase session instead.
var OPEN_ACCESS = true;
document.getElementById('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var note = document.getElementById('note');
  var dest = document.getElementById('go').value;
  // Only ever go to a page of this site: the value comes from our own list, but check anyway.
  var allowed = /^(dashboard|skills|certificate)\.html$|^exam\.html\?exam=(waec|neco|jamb)$/;
  if (OPEN_ACCESS && allowed.test(dest)) {
    note.className = 'note ok';
    note.textContent = 'Opening\u2026';
    window.location.href = dest;
  } else {
    note.className = 'note';
    note.textContent = 'Login is not open yet.';
  }
});
