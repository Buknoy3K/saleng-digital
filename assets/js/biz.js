/* Saleng Digital: business types.
   One home for the 4 audience types, our builds for each, the little 3D models (with their looping
   animations), and the business page (business.html?type=coop). Used by index.html and business.html. */
(function () {
  const C = { fog: '#f0ece0', soft: '#c3c8bd', pine: '#1b4430', pine2: '#2f6b4c', night: '#10251b', ink: '#0b1b12',
    resin: '#e3a42b', ember: '#d12a38', flame: '#ff7a3d', wood: '#8a5a2b', bark: '#5a3a1c' };

  // ── our real builds ──
  const BUILDS = {
    snack:   { kind: 'Snack stop', name: 'Snack Stop POS', what: 'POS + live owner view on her phone', res: 'She sees every sale as it happens, 9 km away.', img: 'assets/img/pos.webp', url: 'work/snack-stop.html', where: 'La Trinidad, Benguet' },
    laundry: { kind: 'Laundry shop', name: 'ACA Laundry Kiosk', what: 'Customer and order kiosk', res: 'No more lost clothes. Every sale tracked.', img: 'assets/img/kiosk-orders.webp', url: 'work/aca-laundry.html', where: 'La Trinidad, Benguet' },
    ccdc:    { kind: 'School registrar', name: 'CCDC Registrar system', what: "Registrar's office documents", res: 'Up to 30 minutes a document. Now seconds.', img: 'assets/img/docgen.webp', url: 'work/ccdc.html', where: 'La Trinidad, Benguet' },
    garcia:  { kind: 'Accounting office', name: 'Garcia client deadline tracker', what: 'Client and deadline tracker', res: "Every client's filing deadlines in one place.", img: 'assets/img/garcia.webp', url: 'work/garcia.html', where: 'La Trinidad, Benguet' },
    vo:      { kind: 'Developer', name: 'Virtual Office', what: 'AI agents at their desks', res: 'Every job started, stored and tracked in one place.', img: 'assets/img/vo-office.webp', url: 'work/virtual-office.html', where: 'Baguio City, Benguet' },
    coop:    { kind: 'Cooperative', name: 'Fresh Crops Coop System', what: 'Members, savings, loans and reports', res: 'The whole co-op on one screen.', img: 'assets/img/coop-dash.webp', url: 'work/fresh-crops.html', where: 'La Trinidad, Benguet' },
  };

  // ── the 4 audience types: one line, builds made for it, closest builds, the named systems we offer ──
  const CATS = [
    { id: 'coop', name: 'Cooperative systems', short: 'Co-ops', line: 'Members, shares and loans in one record.', builds: ['coop'], near: [], ideas: ['Loan Tracker', 'Member Portal', 'CDA Reports Kit'] },
    { id: 'school', name: 'School registrar systems', short: 'Schools', line: 'Student records and documents, out in seconds.', builds: ['ccdc'], near: [], ideas: ['Registrar Suite', 'Billing & Collections', 'Enrollment'] },
    { id: 'office', name: 'Systems for offices and LGUs', short: 'Offices', line: 'Every request logged. Every file findable.', builds: ['garcia'], near: [], ideas: ['Request & Certificate Desk', 'Records Search', 'Kiosk Front Desk'] },
    { id: 'small', name: 'Systems for small businesses', short: 'Shops', line: 'Sales and orders, tracked from your phone.', builds: ['snack', 'laundry'], near: [], ideas: ['POS', 'Kiosk', 'Trackers'] },
  ];
  // old business.html?type= links (before Dec 2026) go to the closest new type
  const OLD = { retail: 'small', services: 'small', make: 'small', other: 'small', health: 'school', org: 'coop' };
  const live = c => c.builds.filter(k => !BUILDS[k].wip).length;

  /* ── models ──
     Parts are listed back-to-front, bottom-to-top (that is the draw order).
     box p=[x,y,z] min corner, s=[w,h,d] · cyl p=[cx,y,cz] r h · sph p=[cx,cy,cz] r
     dec = flat mark on a face: f 'R' (plane x=X) or 'L' (plane z=Z), u along the face, v height; rect or circle
     g = animation group: consecutive parts with the same g move together (see A below)
     spin = [cu, cv, seconds] turns a mark around a point on its face (the laundry drum) */
  const slab = { t: 'box', p: [0, 0, 0], s: [6, .4, 6], c: C.pine };
  const M = {
    small: [slab,
      { t: 'box', p: [1, .4, 1], s: [4, 3, 4], c: C.fog },
      { t: 'dec', f: 'R', X: 5, u: 1.6, v: 1.4, w: 2.8, h: 1.2, c: C.resin, g: 'win' },
      { t: 'dec', f: 'R', X: 5, u: 1.6, v: 1.1, w: 2.8, h: .3, c: C.wood },
      { t: 'dec', f: 'L', Z: 5, u: 2.4, v: .4, w: 1.2, h: 2, c: C.pine },
      { t: 'box', p: [.8, 3.4, .8], s: [4.4, .45, 4.4], c: C.ember },
      { t: 'box', p: [1, 2.5, 5], s: [4, .25, .9], c: C.resin },
      { t: 'box', p: [1.5, 3.85, 4.2], s: [3, 1, .25], c: C.resin, g: 'sign' },
    ],
    office: [slab,
      { t: 'box', p: [1.2, .4, .9], s: [3.4, .5, 2.4], c: C.fog },
      { t: 'box', p: [1.3, .9, 1], s: [3.2, .3, 2.2], c: C.soft },
      { t: 'box', p: [1.6, 1.2, 1.2], s: [2.6, .12, 1.8], c: C.fog, g: 'sheet' },
      { t: 'box', p: [1, .4, 3.4], s: [4, 2.6, 1.7], c: C.wood, g: 'case' },
      { t: 'dec', f: 'L', Z: 5.1, u: 1.5, v: 2.1, w: .6, h: .45, c: C.resin, g: 'case' },
      { t: 'dec', f: 'L', Z: 5.1, u: 3.9, v: 2.1, w: .6, h: .45, c: C.resin, g: 'case' },
      { t: 'dec', f: 'L', Z: 5.1, u: 1, v: 1.6, w: 4, h: .12, c: C.bark, g: 'case' },
      { t: 'box', p: [2.3, 3, 4], s: [1.4, .55, .45], c: C.bark, g: 'case' },
    ],
    school: [slab,
      { t: 'box', p: [1, .4, 1.2], s: [4, .7, 3.4], c: C.ember },
      { t: 'box', p: [1.2, 1.1, 1.3], s: [3.7, .7, 3.2], c: C.resin },
      { t: 'box', p: [1, 1.8, 1.2], s: [4, .7, 3.4], c: C.fog },
      { t: 'cyl', p: [3, 2.5, 2.9], r: 1.1, h: .6, c: C.ink, g: 'cap' },
      { t: 'box', p: [1.4, 3.1, 1.3], s: [3.2, .25, 3.2], c: C.ink, g: 'cap' },
      { t: 'box', p: [4.45, 2.3, 4.3], s: [.15, 1, .15], c: C.resin, g: 'cap' },
    ],
    coop: [slab,
      { t: 'cyl', p: [3, .4, 1.5], r: .65, h: 1.5, c: C.resin, g: 'p1' },
      { t: 'sph', p: [3, 2.45, 1.5], r: .55, c: C.resin, g: 'p1' },
      { t: 'cyl', p: [3, .4, 3.2], r: 1.1, h: .8, c: C.fog },
      { t: 'cyl', p: [1.5, .4, 4.3], r: .65, h: 1.5, c: C.ember, g: 'p2' },
      { t: 'sph', p: [1.5, 2.45, 4.3], r: .55, c: C.ember, g: 'p2' },
      { t: 'cyl', p: [4.5, .4, 4.3], r: .65, h: 1.5, c: C.flame, g: 'p3' },
      { t: 'sph', p: [4.5, 2.45, 4.3], r: .55, c: C.flame, g: 'p3' },
    ],
  };

  /* ── the loops: what each animation group does ──
     bob: up and down · rise: steam floating up and fading · blink: a light dimming
     sway: rocking around a point · pulse: a heartbeat · drop: a box falling onto the pile */
  const A = {
    small: { sign: ['bob', 2.4, 0, .3], win: ['blink', 3.2, 0] },
    office: { case: ['bob', 1.8, 0, .35], sheet: ['bob', 1.8, .4, .5] },
    school: { cap: ['bob', 2.2, 0, .35] },
    coop: { p1: ['bob', 1.6, 0, .35], p2: ['bob', 1.6, .5, .35], p3: ['bob', 1.6, 1, .35] },
  };

  // ── isometric SVG drawing ──
  const c30 = Math.cos(Math.PI / 6), s30 = .5, f2 = v => +v.toFixed(2);
  const pr = (x, y, z) => [f2((x - z) * c30), f2((x + z) * s30 - y)];
  function shade(hex, k) { // k > 0 lighter, k < 0 darker
    const n = parseInt(hex.slice(1), 16), t = k > 0 ? 255 : 0, a = Math.abs(k);
    const ch = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (t - v) * a));
    return '#' + ((1 << 24) | (ch[0] << 16) | (ch[1] << 8) | ch[2]).toString(16).slice(1);
  }
  const poly = (pts, fill) => `<polygon points="${pts.map(p => pr(...p).join(',')).join(' ')}" fill="${fill}"/>`;
  const ease = 'calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"';
  function part(q) {
    if (q.t === 'box') {
      const [x, y, z] = q.p, [w, h, d] = q.s;
      return poly([[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + d], [x, y + h, z + d]], shade(q.c, .14))
        + poly([[x + w, y, z], [x + w, y, z + d], [x + w, y + h, z + d], [x + w, y + h, z]], q.c)
        + poly([[x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d]], shade(q.c, -.2));
    }
    if (q.t === 'cyl') {
      const [sx, sb] = pr(...q.p), st = f2(sb - q.h), rx = f2(1.2247 * q.r), ry = f2(.7071 * q.r), side = shade(q.c, -.12);
      return `<ellipse cx="${sx}" cy="${sb}" rx="${rx}" ry="${ry}" fill="${side}"/><rect x="${f2(sx - rx)}" y="${st}" width="${f2(2 * rx)}" height="${q.h}" fill="${side}"/><ellipse cx="${sx}" cy="${st}" rx="${rx}" ry="${ry}" fill="${shade(q.c, .12)}"/>`;
    }
    if (q.t === 'sph') {
      const [sx, sy] = pr(...q.p), r = f2(1.2247 * q.r);
      return `<circle cx="${sx}" cy="${sy}" r="${r}" fill="${q.c}"/><circle cx="${f2(sx - r * .3)}" cy="${f2(sy - r * .3)}" r="${f2(r * .45)}" fill="${shade(q.c, .2)}"/>`;
    }
    // dec: draw in the face's own flat coordinates, then map onto the face
    const m = q.f === 'R' ? [-c30, s30, 0, -1, q.X * c30, q.X * s30] : [c30, s30, 0, -1, -q.Z * c30, q.Z * s30];
    const fill = q.f === 'R' ? q.c : shade(q.c, -.15);
    const spin = q.spin ? `<animateTransform attributeName="transform" type="rotate" from="0 ${q.spin[0]} ${q.spin[1]}" to="360 ${q.spin[0]} ${q.spin[1]}" dur="${q.spin[2]}s" repeatCount="indefinite"/>` : '';
    const mark = q.shape === 'circle' ? `<circle cx="${q.u}" cy="${q.v}" r="${q.r}" fill="${fill}">${spin}</circle>` : `<rect x="${q.u}" y="${q.v}" width="${q.w}" height="${q.h}" fill="${fill}">${spin}</rect>`;
    return `<g transform="matrix(${m.map(f2).join(' ')})">${mark}</g>`;
  }
  function loop(inner, a) {
    const [k, dur, delay, amt, piv] = a, rep = `dur="${dur}s" begin="${delay}s" repeatCount="indefinite"`;
    if (k === 'bob') return `<g>${inner}<animateTransform attributeName="transform" type="translate" values="0 0;0 -${amt};0 0" keyTimes="0;.5;1" ${ease} ${rep}/></g>`;
    if (k === 'blink') return `<g>${inner}<animate attributeName="opacity" values="1;.35;1" keyTimes="0;.5;1" ${ease} ${rep}/></g>`;
    if (k === 'rise') return `<g opacity="0">${inner}<animateTransform attributeName="transform" type="translate" values="0 .4;0 -2.6" ${rep}/><animate attributeName="opacity" values="0;.95;0" keyTimes="0;.3;1" ${rep}/></g>`;
    if (k === 'drop') return `<g opacity="0">${inner}<animateTransform attributeName="transform" type="translate" values="0 -3.2;0 0;0 0;0 0" keyTimes="0;.28;.82;1" calcMode="spline" keySplines=".5 0 1 1;0 0 1 1;0 0 1 1" ${rep}/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.82;1" ${rep}/></g>`;
    const [px, py] = pr(...piv);
    if (k === 'sway') return `<g>${inner}<animateTransform attributeName="transform" type="rotate" values="-${amt} ${px} ${py};${amt} ${px} ${py};-${amt} ${px} ${py}" keyTimes="0;.5;1" ${ease} ${rep}/></g>`;
    if (k === 'pulse') return `<g transform="translate(${px} ${py})"><g><animateTransform attributeName="transform" type="scale" values="1;1.14;1;1.07;1" keyTimes="0;.14;.28;.42;1" ${rep}/><g transform="translate(${-px} ${-py})">${inner}</g></g></g>`;
    return inner;
  }
  function isoSVG(id) {
    let out = '', run = '', g = null;
    const flush = () => { if (run) out += g ? loop(run, A[id][g]) : run; run = ''; };
    for (const q of M[id]) { const qg = q.g || null; if (qg !== g) { flush(); g = qg; } run += part(q); }
    flush();
    return `<svg class="iso" viewBox="-6 -6.6 12 13" aria-hidden="true" focusable="false">${out}</svg>`;
  }

  // ── small flat icons, for the "other business types" links on the business page ──
  const I = {
    small: '<path d="M8 20h32v20H8z"/><path d="M6 12h36l-2 8H8z"/><path d="M20 40V28h8v12"/>',
    office: '<rect x="6" y="16" width="36" height="24" rx="3"/><path d="M18 16v-5h12v5M6 27h36"/>',
    school: '<path d="M4 18 24 9l20 9-20 9z"/><path d="M12 22v10c0 3 6 6 12 6s12-3 12-6V22M44 18v12"/>',
    coop: '<circle cx="24" cy="15" r="5"/><circle cx="11" cy="20" r="4"/><circle cx="37" cy="20" r="4"/><path d="M15 40v-6a9 9 0 0 1 18 0v6M4 38v-3a7 7 0 0 1 9-6M44 38v-3a7 7 0 0 0-9-6"/>',
  };
  const icon = id => `<svg class="ic" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[id]}</svg>`;

  // ── put the models in: any element with data-biz="<id>" gets its model ──
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(el, id) {
    el.innerHTML = isoSVG(id);
    const svg = el.firstElementChild;
    if (RM) { svg.pauseAnimations(); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations())).observe(svg);
  }
  document.querySelectorAll('[data-biz]').forEach(a => {
    const c = CATS.find(x => x.id === a.dataset.biz); if (!c) return;
    mount(a.querySelector('.m'), c.id);
    const n = live(c), wip = c.builds.length > n;
    if (n || wip) a.insertAdjacentHTML('afterbegin', `<span class="live${n ? '' : ' wip'}">${n ? `<i></i>${n} live` : 'In progress'}</span>`);
  });

  // ── business page ──
  const page = document.querySelector('[data-bizpage]');
  if (page) {
    const q = new URLSearchParams(location.search);
    let want = q.get('type');
    if (Object.hasOwn(OLD, want)) { want = OLD[want]; q.set('type', want); history.replaceState(null, '', '?' + q + location.hash); }
    const c = CATS.find(x => x.id === want) || CATS[0];
    const $ = id => document.getElementById(id);
    document.title = c.name + ' · Saleng Digital';
    const row = k => {
      const b = BUILDS[k];
      return b.wip
        ? `<li><div class="row wip"><span class="row-name">${b.name}</span><span class="row-what">${b.kind} · ${b.where}</span><span class="row-res">In progress.</span><span class="row-arrow"><i data-arrow></i></span></div></li>`
        : `<li><a class="row" href="${b.url}" data-peek="${b.img}"><span class="row-name">${b.name}</span><span class="row-what">${b.kind} · ${b.where}</span><span class="row-res">${b.res}</span><span class="row-arrow"><i data-arrow></i></span></a></li>`;
    };
    const rows = ks => `<ul class="rows" style="border-top:0">${ks.map(row).join('')}</ul>`;
    $('bpName').innerHTML = `<span>${c.short}</span>`;
    $('bpLead').textContent = c.name + ' · ' + c.line;
    mount($('bpModel'), c.id);
    $('bpBuilt').innerHTML = c.builds.length
      ? `<h2 class="bp-h">Built <span>for you</span></h2>${rows(c.builds)}`
      : `<h2 class="bp-h">Not built <span>yet</span></h2>
         <div class="bp-empty"><p>You could be the first.</p><a class="btn amber" href="index.html#contact">Book a process audit <i data-arrow></i></a></div>
         ${c.near.length ? rows(c.near) : ''}`;
    $('bpIdeas').innerHTML = c.ideas.map(t => `<li>${t}</li>`).join('');
    $('bpOthers').innerHTML = CATS.filter(x => x.id !== c.id).map(x => `<a href="business.html?type=${x.id}">${icon(x.id)}${x.short}</a>`).join('');
  }
})();
