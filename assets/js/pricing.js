/* ═══ PRICES: the only place prices are written. Edit here; the pricing cards are drawn from this. ═══
   price = a plain number (no ₱, no commas): 7999 shows as ₱7,999.  per = small text after the price.
   lines = short lines under the label (3 max).  tag = small gold tag + gold outline. */
const PRICING = {
  business: {
    cards: [
      { name: 'Spark', price: 7999, label: 'One workflow',
        lines: ['1 system, built to your process', 'Setup + training', 'Ready in 1–2 weeks'] },
      { name: 'Flame', price: 13999, label: 'Full business system', tag: 'Most chosen',
        lines: ['Up to 3 connected tools', 'Phone + desktop, hardware setup', 'Ready in 2–3 weeks'] },
    ],
    note: 'Care Plan from ₱800/month · hosting, backups, support.',
  },
  institutions: {
    cards: [
      { name: 'Cooperatives', price: 12, per: '/ active member / month', label: 'Members, loans, savings, CDA reports' },
      { name: 'Schools', price: 50, per: '/ student / sem', label: 'Registrar, enrollment, billing' },
    ],
    button: { text: 'Book a free process audit', href: '#contact' },
  },
};
/* ═══ end of prices ═══ */

(() => {
  const peso = n => '₱' + n.toLocaleString('en-US');
  const card = c => `<div class="price${c.tag ? ' pick' : ''}">
    ${c.tag ? `<span class="tag">${c.tag}</span>` : ''}<h3>${c.name}</h3>
    <strong>${peso(c.price)}${c.per ? `<span class="per">${c.per}</span>` : ''}</strong>
    <p>${c.label}</p>${c.lines ? `<ul>${c.lines.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}</div>`;

  document.querySelectorAll('[data-prices]').forEach(panel => {
    const d = PRICING[panel.dataset.prices];
    panel.innerHTML = `<div class="prices two">${d.cards.map(card).join('')}</div>`
      + (d.note ? `<p class="care">${d.note}</p>` : '')
      + (d.button ? `<a class="btn gold pcta" href="${d.button.href}">${d.button.text}</a>` : '');
  });

  // Business | Institutions toggle (tabs: click, or arrow keys / Home / End)
  const tabs = [...document.querySelectorAll('.ptabs [role="tab"]')];
  const show = (t, focus) => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      show(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
})();
