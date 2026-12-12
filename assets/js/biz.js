// "Who we build for" page (business.html?type=...): fills in one of the 3 groups shown on the home page.
(function () {
  var BUILT = {
    coop:   { who: 'Fresh Crops Coop · La Trinidad', name: 'Cooperative OS.', res: 'The whole co-op on one screen.', img: 'assets/img/coop-dash.webp', url: 'work/fresh-crops.html' },
    ccdc:   { who: 'CCDC Registrar · La Trinidad', name: 'Document generator.', res: '10 to 30 minutes per document. Now seconds.', img: 'assets/img/docgen.webp', url: 'work/ccdc.html' },
    garcia: { who: 'Garcia Accounting · La Trinidad', name: 'BIR deadline tracker.', res: "Every client's BIR deadlines in one place.", img: 'assets/img/garcia.webp', url: 'work/garcia.html' },
    snack:  { who: 'Snack Stop · La Trinidad', name: 'Custom-built POS.', res: 'She sees every sale as it happens, 9 km away.', img: 'assets/img/pos.webp', url: 'work/doc-rena.html' }
  };
  var GROUPS = {
    org:    { name: 'Cooperatives', line: 'Members, savings, loans and CDA reports.', built: ['coop'],
              ideas: ['Member records and shares', 'Loans and dues', 'Documents and permits', 'Reports for the board'] },
    health: { name: 'Schools and offices', line: 'Records, requests and documents.', built: ['ccdc', 'garcia'],
              ideas: ['Document and certificate generator', 'Student or client records', 'Requests and queues', 'Fees and payments'] },
    retail: { name: 'Shops and services', line: 'Sales, orders and clients.', built: ['snack'],
              ideas: ['A POS with receipt printer', 'Stock that counts itself down', 'Sales live on your phone', 'Orders and client tracking'] }
  };
  // older addresses from the 6-category version still land somewhere sensible
  var ALIAS = { services: 'health', make: 'retail' };

  var t = new URLSearchParams(location.search).get('type') || '';
  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var id = own(GROUPS, t) ? t : own(ALIAS, t) ? ALIAS[t] : 'org';
  var g = GROUPS[id];
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  document.title = g.name + ' · Saleng Digital';
  document.getElementById('gName').textContent = g.name + '.';
  document.getElementById('gLine').textContent = g.line;
  document.getElementById('gBuilt').innerHTML = g.built.map(function (k) {
    var b = BUILT[k];
    return '<a class="built" href="' + b.url + '" data-reveal><div class="frame"><img src="' + b.img + '" alt="" width="1800" height="1125" loading="lazy"></div>' +
      '<div><p class="who">' + esc(b.who) + '</p><h3 class="h2">' + esc(b.name) + '</h3><p class="line">' + esc(b.res) + '</p><span class="more">See the build →</span></div></a>';
  }).join('');
  document.getElementById('gIdeas').innerHTML = g.ideas.map(function (i) { return '<li><b>' + esc(i) + '</b></li>'; }).join('');
  document.getElementById('gOthers').innerHTML = Object.keys(GROUPS).filter(function (k) { return k !== id; }).map(function (k) {
    return '<li><a href="business.html?type=' + k + '"><div><b>' + GROUPS[k].name + '</b><span>' + GROUPS[k].line + '</span></div><i aria-hidden="true">→</i></a></li>';
  }).join('');
})();
