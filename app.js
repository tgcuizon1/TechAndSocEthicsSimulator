(() => {
  'use strict';
  if (!window.EthicsModel)
    return;
  const M = window.EthicsModel;
  const $ = id => document.getElementById(id);
  const policy = { ...M.DEFAULT };
  let previousResult = null;
  const color = { teal: '#14968c', blue: '#4f83c2', green: '#3c9b71', slate: '#7a8293' };
  function make(tag, cls, text) {
    const e = document.createElement(tag); if (cls)
      e.className = cls; if (text !== undefined)
      e.textContent = text; return e;
  }
  function renderControls() {
    const host = $('policy-controls');
    if (!host)
      return;
    host.replaceChildren();
    M.DECISIONS.forEach((d, i) => {
      const field = make('fieldset', 'policy');
      const legend = make('legend', 'policy-title', `${d.id}  ${d.name}`);
      field.append(legend);
      field.append(make('p', 'hint', d.description));
      const choices = make('div', 'choices');
      choices.setAttribute('role', 'radiogroup');
      choices.setAttribute('aria-label', d.name);
      d.options.forEach(o => {
        const label = make('label', 'choice');
        const input = make('input');
        input.type = 'radio';
        input.name = d.id;
        input.value = o.id;
        input.checked = policy[d.id] === o.id;
        input.addEventListener('change', () => { policy[d.id] = o.id; renderResults(d.id); });
        const span = make('span', '', o.label);
        label.append(input, span);
        choices.append(label);
      });
      field.append(choices);
      const info = window.EthicsExplain && window.EthicsExplain.DECISION_RATIONALES[d.id];
      if (info) {
        const details = make('details', 'choice-rationale');
        details.append(make('summary', '', 'Why these three choices?'));
        const content = make('div', 'choice-rationale-content');
        content.append(make('p', '', info.why));
        const ul = make('ul');
        for (const opt of d.options) {
          const item = make('li');
          const strong = make('strong', '', `${opt.label}: `);
          item.append(strong, document.createTextNode(info.options[opt.id].explain));
          ul.append(item);
        }
        content.append(ul);
        const link = make('a', '', `Research and methods for ${d.id}`);
        link.href = `model.html#decision-${d.id}`;
        content.append(link);
        details.append(content);
        field.append(details);
      }
      host.append(field);
    });
  }
  function renderResults(changedDecision = null) {
    const res = M.evaluate(policy);
    const host = $('indicator-results');
    host.replaceChildren();
    M.INDICATORS.forEach(ind => {
      const value = res.values[ind.id];
      const card = make('article', 'indicator');
      card.style.setProperty('--accent', color[ind.tone]);
      const top = make('div', 'indicator-top');
      const names = make('div');
      names.append(make('span', 'metric-group', ind.group), make('h3', 'metric-name', ind.name));
      const score = make('div', 'metric-score');
      const number = make('span', 'number', String(value));
      score.append(number, make('span', 'of', '/ 100'));
      top.append(names, score);
      const meter = make('div', 'bar');
      meter.setAttribute('role', 'progressbar');
      meter.setAttribute('aria-label', ind.name);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', '100');
      meter.setAttribute('aria-valuenow', String(value));
      const fill = make('span', 'fill');
      fill.style.width = `${value}%`;
      meter.append(fill);
      const explanation = make('div', 'indicator-note', ind.help);
      const details = make('details', 'metric-details');
      const summary = make('summary', '', `Why ${value}?`);
      details.append(summary);
      const list = make('ul', 'trace-list');
      const traces = res.trace.filter(t => t.indicator === ind.id);
      if (traces.length === 0) {
        list.append(make('li', '', 'No rule changes this indicator from its illustrative starting value of 50.'));
      }
      for (const t of traces) {
        const li = make('li');
        const label = t.delta > 0 ? `+${t.delta}` : String(t.delta);
        li.textContent = `${t.name}: ${label}`;
        list.append(li);
      }
      details.append(list);
      card.append(top, meter, explanation, details);
      host.append(card);
    });
    $('changes-count').textContent = `${res.active.length} interactions active`;
    const interpreter = window.EthicsInterpretation;
    if (interpreter) {
      const summary = interpreter.renderSummary(M, res, previousResult, changedDecision);
      for (const [target, items] of [['insight-why', summary.why], ['insight-people', summary.impacts]]) {
        const list = $(target);
        list.replaceChildren();
        for (const item of items)
          list.append(make('li', '', item));
      }
      $('insight-tradeoff').textContent = summary.tradeoff;
    }
    // Explain all six chosen base rules and every currently active interaction.
    const cardsRoot = $('rule-cards');
    if (cardsRoot && window.EthicsRuleCards) {
      cardsRoot.replaceChildren();
      const cards = window.EthicsRuleCards.build(M, res);
      $('rule-card-count').textContent = `${M.DECISIONS.length} policy rules · ${res.active.length} interaction${res.active.length === 1 ? '' : 's'}`;
      const indicatorName = Object.fromEntries(M.INDICATORS.map(ind => [ind.id, ind.name]));
      const sourceById = Object.fromEntries(M.SOURCES.map(source => [source.id, source]));
      for (const r of cards) {
        const card = make('article', 'rule-card');
        const top = make('div', 'rule-card-top');
        const identity = make('div', 'rule-card-identity');
        identity.append(make('span', 'rule-id', r.id), make('h3', 'rule-card-title', r.heading));
        const type = make('span', `rule-kind ${r.kind === 'interaction' ? 'rule-kind-interaction' : 'rule-kind-base'}`, r.kind === 'interaction' ? 'Interaction' : 'Base rule');
        top.append(identity, type);
        const effects = make('p', 'rule-effects');
        effects.textContent = Object.entries(r.deltas).map(([id, delta]) => `${indicatorName[id]} ${delta > 0 ? '+' : ''}${delta}`).join(' · ') || 'No modeled score change';
        const explain = make('p', 'rule-description', r.detail);
        const citations = make('div', 'rule-citations');
        citations.append(make('span', 'rule-citations-label', 'Research context: '));
        r.sources.forEach((sid, i) => {
          const source = sourceById[sid];
          if (i)
            citations.append(document.createTextNode(' · '));
          if (source) {
            const link = make('a', '', source.name);
            link.href = source.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.title = source.title;
            citations.append(link);
          }
          else
            citations.append(document.createTextNode(sid));
        });
        card.append(top, effects, explain, citations);
        if (r.warning) {
          const warning = make('p', 'rule-warning', 'Attention: this combination has a policy feasibility or oversight concern.');
          card.append(warning);
        }
        cardsRoot.append(card);
      }
    }
    previousResult = res;
    const tbody = $('rule-rows');
    tbody.replaceChildren();
    M.DECISIONS.forEach(d => { const opt = d.options.find(o => o.id === policy[d.id]); const tr = make('tr'); tr.append(make('td', '', `${d.id} · ${opt.label}`), make('td', '', Object.entries(opt.effect).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(' · ')), make('td', '', M.SOURCES.find(s => s.id === d.source)?.name || d.source)); tbody.append(tr); });
    for (const x of res.active) {
      const tr = make('tr');
      tr.append(make('td', '', `${x.id} · ${x.name}`), make('td', '', Object.entries(x.delta).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(' · ')), make('td', '', x.sources.map(id => M.SOURCES.find(s => s.id === id)?.name || id).join('; ')));
      tbody.append(tr);
    }
  }
  function init() {
    if (!$('policy-controls'))
      return; renderControls(); renderResults(); $('reset').addEventListener('click', () => { Object.assign(policy, M.DEFAULT); renderControls(); previousResult = null; renderResults(); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
