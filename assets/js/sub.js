// Subpages: fade sections in as they scroll into view.
(function () {
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  window.subReveal = function () { document.querySelectorAll('[data-reveal]:not(.in)').forEach(function (el) { io.observe(el); }); };
  window.subReveal();
})();
