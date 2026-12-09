/* Model documentation. Pairwise outcome grids call the SAME functions as the simulator. */
(function () {
  'use strict';
  const M = window.EthicsModel, X = window.EthicsExplain;
  const byId = id => M.SOURCES.find(s => s.id === id);
  const el = (t, c, txt) => {
    const n = document.createElement(t); if (c)
      n.className = c; if (txt !== undefined)
      n.textContent = txt; return n;
  };
  const linked = (ids) => {
    const box = el('div', 'academic-links'); box.append(el('strong', '', 'Research foundation: ')); ids.forEach((id, i) => {
      if (i)
        box.append(document.createTextNode(' · ')); const s = byId(id); if (!s)
        return; const a = el('a', '', s.name); a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = s.title; box.append(a);
    }); return box;
  };
  const opts = (d) => d.options.map(o => o.label).join(' · ');
  function buildDecisions() {
    const host = document.getElementById('decision-accordions');
    for (const d of M.DECISIONS) {
      const info = X.DECISION_RATIONALES[d.id];
      const wrapper = el('details', 'research-accordion');
      wrapper.id = `decision-${d.id}`;
      const summary = el('summary', 'accordion-summary');
      const left = el('span', 'accordion-summary-main');
      left.append(el('span', 'research-code', d.id), el('strong', '', d.name));
      summary.append(left, el('span', 'accordion-meta', '3 policy choices'));
      wrapper.append(summary);
      const body = el('div', 'accordion-content');
      body.append(el('p', 'research-question', info.question), el('p', 'research-why', info.why));
      const cards = el('div', 'research-options');
      for (const o of d.options) {
        const k = info.options[o.id];
        const card = el('article', 'research-option');
        const title = el('h3');
        title.append(el('span', 'option-letter', o.id), document.createTextNode(' ' + k.title));
        card.append(title, el('p', '', k.explain));
        const support = el('p', 'option-support');
        support.append(el('strong', '', 'Evidence boundary: '), document.createTextNode(k.basis));
        card.append(support);
        cards.append(card);
      }
      body.append(cards, linked([d.source]));
      wrapper.append(body);
      host.append(wrapper);
    }
  }
  function addMatrix(rule, pairIds) {
    const first = M.DECISIONS.find(d => d.id === pairIds[0]);
    const second = M.DECISIONS.find(d => d.id === pairIds[1]);
    const outer = el('div', 'pair-grid-wrap');
    const tbl = el('table', 'pair-matrix');
    const cap = el('caption', '', `All 9 ${first.id} × ${second.id} combinations (generated from live rule functions)`);
    tbl.append(cap);
    const head = el('thead');
    const hr = el('tr');
    hr.append(el('th', '', `${first.id} ↓ / ${second.id} →`));
    for (const col of second.options)
      hr.append(el('th', '', `${col.id}. ${col.label}`));
    head.append(hr);
    tbl.append(head);
    const body = el('tbody');
    for (const row of first.options) {
      const tr = el('tr');
      tr.append(el('th', '', `${row.id}. ${row.label}`));
      for (const col of second.options) {
        const td = el('td');
        const policy = { ...M.DEFAULT, [first.id]: row.id, [second.id]: col.id };
        const out = rule.compute(policy);
        if (out) {
          td.classList.add(out.warning ? 'cell-warning' : 'cell-active');
          td.append(el('span', 'cell-label', out.warning ? 'Warning + adjustment' : 'Adjustment'));
          const change = Object.entries(out.delta).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(' · ');
          td.append(el('span', 'cell-effects', change));
          const why = el('span', 'cell-why', out.why);
          td.append(why);
        }
        else {
          td.className = 'cell-idle';
          td.append(el('span', 'cell-label', 'No interaction adjustment'));
        }
        tr.append(td);
      }
      body.append(tr);
    }
    tbl.append(body);
    outer.append(tbl);
    return outer;
  }
  function buildInteractions() {
    const host = document.getElementById('interaction-accordions');
    for (const r of M.INTERACTIONS) {
      const info = X.INTERACTION_METHODS[r.id];
      const details = el('details', 'research-accordion interaction-accordion');
      details.id = `interaction-${r.id}`;
      const summary = el('summary', 'accordion-summary');
      const left = el('span', 'accordion-summary-main');
      left.append(el('span', 'research-code', r.id), el('strong', '', r.name));
      summary.append(left, el('span', 'accordion-meta', `${r.pair} · ${info.type}`));
      details.append(summary);
      const body = el('div', 'accordion-content');
      const overview = el('div', 'algorithm-info-grid');
      for (const [k, v] of [['Method', info.type], ['Inputs', r.pair], ['Purpose', info.purpose], ['How it runs', info.mechanism]]) {
        const block = el('div', 'algorithm-info');
        block.append(el('div', 'algorithm-info-label', k), el('div', '', v));
        overview.append(block);
      }
      body.append(overview);
      body.append(el('h3', 'algorithm-title', 'Exact conditions and indicator adjustments'));
      const code = el('pre', 'algorithm-code');
      code.append(el('code', '', info.algorithm));
      body.append(code);
      const pair = r.pair.split(' × ').map(s => s.trim());
      body.append(addMatrix(r, pair));
      body.append(el('h3', 'algorithm-title', 'Why this method?'), el('p', '', info.why));
      body.append(el('h3', 'algorithm-title', 'Assumptions and limitations'), el('p', '', info.limits));
      body.append(linked(r.sources));
      details.append(body);
      host.append(details);
    }
  }
  function buildIndicators() {
    const host = document.getElementById('indicator-table-body'); for (const i of M.INDICATORS) {
      const tr = el('tr');
      tr.append(el('td', '', `${i.id} · ${i.name}`), el('td', '', i.help), el('td', '', i.group));
      host.append(tr);
    }
  }
  function buttonToggle(id, query) {
    const btn = document.getElementById(id); const all = [...document.querySelectorAll(query)]; btn.addEventListener('click', () => { const open = all.every(d => d.open); all.forEach(d => d.open = !open); btn.textContent = open ? 'Expand all' : 'Collapse all'; }); for (const d of all)
      d.addEventListener('toggle', () => { btn.textContent = all.every(x => x.open) ? 'Collapse all' : 'Expand all'; });
  }
  function init() {
    buildDecisions(); buildInteractions(); buildIndicators(); buttonToggle('toggle-decisions', '#decision-accordions > details'); buttonToggle('toggle-interactions', '#interaction-accordions > details'); const hash = location.hash; if (hash && (hash.startsWith('#decision-') || hash.startsWith('#interaction-'))) {
      const target = document.getElementById(hash.slice(1));
      if (target)
        target.open = true;
    }
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init);
  else
    init();
})();
