/* Reader-friendly interpretations of the illustrative policy scoring rules.
 * The interpretation is derived from selected policies and the evaluated scores;
 * it is NOT a prediction about real applicants or organizations.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports)
    module.exports = api;
  else
    root.EthicsInterpretation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const stakeholder = {
    D1: {
      A: 'Recruiters gain flexibility, but applicants may face less consistent questions and judgments.',
      B: 'Applicants gain some common assessment criteria; recruiters retain discretion for follow-up questions.',
      C: 'Applicants gain consistent job-related questions; recruiters must spend time preparing and documenting rubrics.'
    },
    D2: {
      A: 'Applicants receive human-led screening; recruiters carry the full review workload.',
      B: 'Recruiters may gain screening assistance, but applicants remain exposed to risks from unexamined AI advice.',
      C: 'Recruiters may gain queue-processing capacity; applicants need safeguards against opaque or biased AI triage.'
    },
    D3: {
      A: 'Recruiters avoid formal audit work, but applicants lose a structured route for detecting disparities.',
      B: 'Applicants may gain more consistent process checks; HR teams take on audit work.',
      C: 'Applicants may gain group-disparity scrutiny when adequate data exists; audit teams incur additional work.'
    },
    D4: {
      A: 'Applicants avoid additional protected-attribute collection, but auditors may be unable to check group disparities directly.',
      B: 'An independent auditor can support group comparisons; applicants face sensitive-data handling risks requiring strict controls.',
      C: 'An internal privacy steward can support group comparisons; the organization must manage restricted access and retention.'
    },
    D5: {
      A: 'Recruiters save time on explanations, but applicants have little opportunity to understand or challenge decisions.',
      B: 'Applicants receive reasons for outcomes; recruiters spend additional time explaining decisions.',
      C: 'Applicants gain a route to challenge decisions; HR staff must conduct and document additional reviews.'
    },
    D6: {
      A: 'Walk-in applicants can apply without internet access; travel and paper handling can burden applicants and staff.',
      B: 'Online applicants may apply remotely; applicants with limited connectivity or devices may face barriers.',
      C: 'Applicants can use online or offline routes; recruitment staff must coordinate both channels.'
    }
  };
  const whyPolicy = {
    D1: { A: 'Flexible assessment can create inconsistent applicant comparisons.', B: 'Some shared questions support comparability while preserving interviewer discretion.', C: 'Documented job-related rubrics support consistency but require more preparation.' },
    D2: { A: 'Human-led review reduces direct AI involvement but increases reviewer workload.', B: 'AI suggestions can assist screening, but require human scrutiny and oversight.', C: 'AI-led triage may speed processing while heightening the need for audits and recourse.' },
    D3: { A: 'Without a formal audit, recruitment disparities are harder to identify systematically.', B: 'Regular process checks make inconsistent criteria easier to detect, with additional audit work.', C: 'Group outcome reviews can expose disparities if suitable lawfully handled data exists.' },
    D4: { A: 'Not collecting protected attributes limits additional privacy exposure, but constrains direct subgroup audits.', B: 'A separate auditor can check outcomes while introducing tightly controlled sensitive-data handling.', C: 'An internal data steward may enable audit comparisons but requires strict access and retention safeguards.' },
    D5: { A: 'Status-only notice minimizes explanation work but gives applicants little practical recourse.', B: 'Reasoned outcomes improve transparency but take staff time to prepare.', C: 'A documented appeal route supports reconsideration while creating more staff work.' },
    D6: { A: 'Walk-in applications support applicants without internet access, but can require travel and paper handling.', B: 'Online-only applications reduce some handling while potentially excluding applicants with weak connectivity.', C: 'Hybrid channels broaden application routes but require coordination across paper and digital workflows.' }
  };
  const idName = { I1: 'Equity safeguards', I2: 'Job-related quality', I3: 'Privacy protection', I4: 'Applicant recourse', I5: 'Accountability', I6: 'Process capacity', I7: 'Resource sustainability' };
  const explainRule = (label, changes) => {
    const ranked = Object.entries(changes).filter(([, x]) => x !== 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    if (!ranked.length)
      return `${label} leaves the numerical indicators unchanged in this teaching model.`;
    return `${label}: ${ranked.slice(0, 2).map(([id, n]) => `${idName[id]} ${n > 0 ? 'rises' : 'falls'} (${n > 0 ? '+' : ''}${n})`).join('; ')}.`;
  };
  function renderSummary(M, res, previous = null, changedDecision = null) {
    const policy = res.policy;
    const selected = d => M.DECISIONS.find(x => x.id === d).options.find(x => x.id === policy[d]);
    const why = [];
    if (previous && changedDecision) {
      const oldValue = previous.policy[changedDecision], oldOpt = M.DECISIONS.find(d => d.id === changedDecision).options.find(o => o.id === oldValue);
      why.push(`${changedDecision} changed from ${oldOpt.label} to ${selected(changedDecision).label}. ${whyPolicy[changedDecision][policy[changedDecision]]}`);
      const diffs = Object.entries(res.values).map(([id, v]) => [id, v - previous.values[id]]).filter(([, n]) => n !== 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
      if (diffs.length)
        why.push(`${diffs.slice(0, 3).map(([id, n]) => `${idName[id]} ${n > 0 ? 'increased' : 'decreased'} by ${Math.abs(n)}`).join('; ')} (illustrative points).`);
      else
        why.push('The resulting bars stayed the same because other rules offset this change or the values reached their limits.');
      const before = new Set(previous.active.map(x => x.id));
      const after = new Set(res.active.map(x => x.id));
      const added = res.active.filter(x => !before.has(x.id));
      const removed = previous.active.filter(x => !after.has(x.id));
      if (added.length)
        why.push(`${added[0].id} interaction: ${added[0].why}`);
      else if (removed.length)
        why.push(`${removed[0].id} interaction no longer applies after the policy change.`);
      else if (res.warnings.length)
        why.push(`${res.warnings[0].id} warning: ${res.warnings[0].why}`);
    }
    else {
      const priorities = ['D3', 'D5', 'D6'];
      for (const id of priorities) {
        why.push(`${id} ${selected(id).label}: ${whyPolicy[id][policy[id]]}`);
      }
      if (res.warnings.length)
        why[2] = `${res.warnings[0].id} interaction: ${res.warnings[0].why}`;
      else if (res.active.length)
        why.push(`${res.active[0].id} interaction: ${res.active[0].why}`);
    }
    if (why.length < 3) {
      const priority = res.active.find(x => x.warning) || res.active[0];
      if (priority)
        why.push(`${priority.id} interaction: ${priority.why}`);
      else
        why.push(explainRule(`D3 ${selected('D3').label}`, selected('D3').effect));
    }
    // Current-state consequence bullets, with the most recently changed policy first.
    const keys = changedDecision ? [changedDecision, 'D6', 'D2', 'D5', 'D3', 'D4', 'D1'] : ['D6', 'D2', 'D5', 'D3', 'D4', 'D1'];
    const ordered = [...new Set(keys)];
    const impacts = ordered.slice(0, 4).map(id => stakeholder[id][policy[id]]);
    if (res.warnings.length) {
      impacts[3] = res.warnings[0].why;
    }
    const orderedMetrics = M.INDICATORS.slice().sort((a, b) => res.values[b.id] - res.values[a.id]);
    const best = orderedMetrics[0], weak = orderedMetrics[orderedMetrics.length - 1];
    const attempts = [];
    for (const d of M.DECISIONS) {
      for (const option of d.options) {
        if (option.id === policy[d.id])
          continue;
        const next = M.evaluate({ ...policy, [d.id]: option.id });
        const gain = next.values[weak.id] - res.values[weak.id];
        if (gain <= 0)
          continue;
        const losses = M.INDICATORS.map(i => ({ name: i.name, loss: res.values[i.id] - next.values[i.id] })).filter(i => i.loss > 0).sort((a, b) => b.loss - a.loss);
        attempts.push({ decision: d, option, gain, losses });
      }
    }
    const withLoss = attempts.filter(x => x.losses.length).sort((a, b) => b.gain - a.gain || a.losses[0].loss - b.losses[0].loss);
    const withoutLoss = attempts.filter(x => !x.losses.length).sort((a, b) => b.gain - a.gain);
    const choice = withLoss[0] || withoutLoss[0];
    let advice;
    if (choice && choice.losses.length)
      advice = `For example, choosing ${choice.option.label} for ${choice.decision.name.toLowerCase()} raises ${weak.name.toLowerCase()} by ${choice.gain} points, but lowers ${choice.losses[0].name.toLowerCase()} by ${choice.losses[0].loss}.`;
    else if (choice)
      advice = `For example, choosing ${choice.option.label} for ${choice.decision.name.toLowerCase()} raises ${weak.name.toLowerCase()} by ${choice.gain} points in this model; not every change requires sacrificing another indicator.`;
    else
      advice = 'No single policy change raises the weakest indicator under the current illustrative rules; a combined change or revised assumptions may be needed.';
    const tradeoff = `This setup is strongest on ${best.name} (${res.values[best.id]}) and weakest on ${weak.name} (${res.values[weak.id]}). ${advice}`;
    return { why: why.slice(0, 4), impacts, tradeoff, best: best.id, weak: weak.id };
  }
  return { renderSummary };
});
