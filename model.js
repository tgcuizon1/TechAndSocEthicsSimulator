/* Recruitment Ethics Simulator - simplified research-informed teaching model.
 * Values and weights are illustrative, NOT empirical percentages or applicant outcomes.
 * Each outcome = clamp(50 + base policy effects + conditional interactions, 0, 100).
 * Four-page, no-build, vanilla JS for IS 201.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports)
    module.exports = api;
  else
    root.EthicsModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const INDICATORS = [
    { id: 'I1', name: 'Equity safeguards', group: 'Equity & social justice', help: 'Policy capacity to investigate and reduce unfair treatment; not measured discrimination.', source: 'Raghavan2020', tone: 'teal' },
    { id: 'I2', name: 'Job-related quality', group: 'Equity & social justice', help: 'Strength of consistent, job-relevant assessment practices; not measured hiring accuracy.', source: 'Levashina2014', tone: 'teal' },
    { id: 'I3', name: 'Privacy protection', group: 'Technology governance', help: 'Modeled protection against unnecessary data collection and sensitive-data exposure.', source: 'Veale2017', tone: 'blue' },
    { id: 'I4', name: 'Applicant recourse', group: 'Equity & social justice', help: 'Ability to receive reasons and contest recruitment decisions.', source: 'Gilliland1993', tone: 'teal' },
    { id: 'I5', name: 'Accountability', group: 'Technology governance', help: 'Clarity of oversight, records and responsibility for decisions.', source: 'NIST2023', tone: 'blue' },
    { id: 'I6', name: 'Process capacity', group: 'Operational effectiveness', help: 'Illustrative capacity proxy, where higher means less staff effort and delay.', source: 'Raghavan2020', tone: 'slate' },
    { id: 'I7', name: 'Resource sustainability', group: 'Computing & sustainability', help: 'Illustrative relative resource-efficiency proxy; not measured energy, emissions or travel.', source: 'GreenAI2020', tone: 'green' }
  ];
  const E = (...pairs) => Object.fromEntries(pairs);
  const DECISIONS = [
    {
      id: 'D1', name: 'Assessment structure', description: 'How consistently candidates are assessed.', source: 'Levashina2014', options: [
        { id: 'A', label: 'Unstructured', effect: { I1: -5, I2: -15, I4: -5, I6: 8 } },
        { id: 'B', label: 'Semi-structured', effect: { I1: 4, I2: 7, I4: 3, I6: 0 } },
        { id: 'C', label: 'Structured', effect: { I1: 10, I2: 17, I4: 6, I6: -7 } }
      ]
    },
    {
      id: 'D2', name: 'AI involvement', description: 'How much AI influences initial screening.', source: 'Raghavan2020', options: [
        { id: 'A', label: 'Human-only', effect: { I5: 3, I6: -7, I7: 7 } },
        { id: 'B', label: 'AI-assisted', effect: { I5: -2, I6: 8, I7: -5 } },
        { id: 'C', label: 'AI-led triage', effect: { I5: -7, I6: 16, I7: -13 } }
      ]
    },
    {
      id: 'D3', name: 'Fairness auditing', description: 'How selection decisions are checked for unfair patterns.', source: 'Raghavan2020', options: [
        { id: 'A', label: 'No audit', effect: { I1: -15, I5: -8, I6: 5 } },
        { id: 'B', label: 'Process audit', effect: { I1: 10, I5: 8, I6: -5 } },
        { id: 'C', label: 'Subgroup audit', effect: { I1: 17, I3: -3, I5: 11, I6: -10 } }
      ]
    },
    {
      id: 'D4', name: 'Sensitive audit data', description: 'Who may handle protected-group data for auditing.', source: 'Veale2017', options: [
        { id: 'A', label: 'Not collected', effect: { I3: 17, I6: 2 } },
        { id: 'B', label: 'External auditor', effect: { I3: 5, I5: 9, I6: -6 } },
        { id: 'C', label: 'Internal steward', effect: { I3: 2, I5: 5, I6: -4 } }
      ]
    },
    {
      id: 'D5', name: 'Explanation and appeal', description: 'What applicants can learn and challenge.', source: 'Gilliland1993', options: [
        { id: 'A', label: 'Status only', effect: { I4: -16, I5: -4, I6: 7 } },
        { id: 'B', label: 'Provide reasons', effect: { I4: 9, I5: 4, I6: -3 } },
        { id: 'C', label: 'Reasons + appeal', effect: { I4: 20, I5: 9, I6: -10 } }
      ]
    },
    {
      id: 'D6', name: 'Application channels', description: 'Where and how applications can be submitted.', source: 'PSA2026', options: [
        { id: 'A', label: 'Walk-in', effect: { I1: -5, I4: 0, I6: -9, I7: -10 } },
        { id: 'B', label: 'Digital-only', effect: { I1: -11, I4: -4, I6: 11, I7: 5 } },
        { id: 'C', label: 'Hybrid', effect: { I1: 11, I4: 5, I6: -4, I7: -1 } }
      ]
    }
  ];
  const DEFAULT = { D1: 'B', D2: 'B', D3: 'B', D4: 'A', D5: 'B', D6: 'C' };
  const SOURCES = [
    { id: 'Levashina2014', name: 'Levashina et al. (2014)', title: 'The structured employment interview: Narrative and quantitative review of the research literature', url: 'https://doi.org/10.1111/peps.12052', note: 'Structured interviews and job-relevant assessment; no simulator score coefficients.' },
    { id: 'Raghavan2020', name: 'Raghavan et al. (2020)', title: 'Mitigating bias in algorithmic hiring: Evaluating claims and practices', url: 'https://doi.org/10.1145/3351095.3372828', note: 'Hiring algorithms, auditing and governance trade-offs.' },
    { id: 'Kochling2020', name: 'Köchling & Wehner (2020)', title: 'Discriminated by an algorithm: A systematic review of discrimination and fairness in HR algorithmic decision-making', url: 'https://doi.org/10.1007/s40685-020-00134-w', note: 'Research on discrimination risks in algorithmic HR systems.' },
    { id: 'Veale2017', name: 'Veale & Binns (2017)', title: 'Fairer machine learning in the real world: Mitigating discrimination without collecting sensitive data', url: 'https://doi.org/10.1177/2053951717743530', note: 'Fairness auditing and privacy risks from sensitive data.' },
    { id: 'Gilliland1993', name: 'Gilliland (1993)', title: 'The perceived fairness of selection systems: An organizational justice perspective', url: 'https://doi.org/10.5465/amr.1993.9402210155', note: 'Applicant procedural justice and perceptions of fairness.' },
    { id: 'Hausknecht2004', name: 'Hausknecht, Day & Thomas (2004)', title: 'Applicant reactions to selection procedures: An updated model and meta-analysis', url: 'https://doi.org/10.1111/j.1744-6570.2004.00003.x', note: 'Applicant reactions to selection procedures.' },
    { id: 'Binns2018', name: 'Binns et al. (2018)', title: 'Perceptions of justice in algorithmic decisions', url: 'https://doi.org/10.1145/3173574.3173951', note: 'Explanations and perceptions of algorithmic decision fairness.' },
    { id: 'NIST2023', name: 'NIST (2023)', title: 'Artificial Intelligence Risk Management Framework (AI RMF 1.0)', url: 'https://doi.org/10.6028/NIST.AI.100-1', note: 'Governance, oversight, documentation and risk management.' },
    { id: 'GreenAI2020', name: 'Schwartz et al. (2020)', title: 'Green AI', url: 'https://doi.org/10.1145/3381831', note: 'Computational efficiency and environmental implications; not recruitment-specific effect sizes.' },
    { id: 'RA10173', name: 'Republic of the Philippines (2012)', title: 'Republic Act No. 10173 — Data Privacy Act of 2012', url: 'https://lawphil.net/statutes/repacts/ra2012/ra_10173_2012.html', note: 'Lawful processing, proportionality, purpose limitation, safeguards.' },
    { id: 'Rossi2006', name: 'Rossi, van Beek & Walsh (2006)', title: 'Handbook of Constraint Programming', url: 'https://cs.uwaterloo.ca/~vanbeek/Publications/cphandbook.html', note: 'Constraint-based representation of decision-variable relationships, not the ethical coefficients in this simulator.' },
    { id: 'PSA2026', name: 'Philippine Statistics Authority (2026)', title: 'Integrated Survey on Labor and Employment: Recruitment Practices', url: 'https://psa.gov.ph/statistics/isle/node/1684083912', note: 'Philippine recruitment channels; channel-specific effects in the model remain hypotheses.' },
    { id: 'Pugoy2026', name: 'IS 201 (2026)', title: 'Technology and Society Ethics Simulator — final group project', url: 'https://reinald-dp.github.io/is201/final-proj.html', note: 'Project requirements and illustrative Moon Cheese Allocator.' }
  ];
  const INTERACTIONS = [
    {
      id: 'X1', pair: 'D2 × D3', name: 'AI screening × audit', sources: ['Raghavan2020', 'Kochling2020'], compute: p => {
        if (p.D2 === 'C' && p.D3 === 'A')
          return { delta: { I1: -9, I5: -8 }, why: 'AI-led triage is used without a formal fairness audit; an important oversight gap remains.' };
        if (p.D2 === 'B' && p.D3 === 'A')
          return { delta: { I1: -5, I5: -4 }, why: 'AI advice affects screening while no formal audit checks the process.' };
        return null;
      }
    },
    {
      id: 'X2', pair: 'D3 × D4', name: 'Subgroup audit × protected data', sources: ['Veale2017', 'RA10173'], compute: p => {
        if (p.D3 === 'C' && p.D4 === 'A')
          return { delta: { I1: -7, I5: -3 }, warning: true, why: 'Direct protected-group comparison is not feasible without suitable group data; only process-review benefits remain plausible.' };
        if (p.D3 === 'C' && p.D4 === 'B')
          return { delta: { I1: 4, I3: -2, I5: 3 }, why: 'A restricted external auditor can support subgroup analysis, with additional privacy obligations.' };
        if (p.D3 === 'C' && p.D4 === 'C')
          return { delta: { I1: 4, I3: -5, I5: 1 }, why: 'Restricted internal stewardship can support subgroup analysis, but creates access and handling risks.' };
        if (p.D3 === 'A' && p.D4 !== 'A')
          return { delta: { I3: -6, I5: -5 }, warning: true, why: 'Sensitive audit data is handled without an active fairness-audit purpose.' };
        return null;
      }
    },
    {
      id: 'X3', pair: 'D1 × D5', name: 'Structured assessment × appeals', sources: ['Levashina2014', 'Gilliland1993'], compute: p => {
        if (p.D1 === 'C' && p.D5 === 'C')
          return { delta: { I4: 7, I5: 3, I6: -3 }, why: 'Structured records can support better-reasoned second reviews, with additional reviewer effort.' };
        if (p.D1 === 'A' && p.D5 === 'C')
          return { delta: { I4: -3, I6: -4 }, why: 'Appeals are harder to explain when original evaluation criteria are inconsistent.' };
        return null;
      }
    },
    {
      id: 'X4', pair: 'D2 × D6', name: 'AI use × application channels', sources: ['Raghavan2020', 'PSA2026', 'GreenAI2020'], compute: p => {
        if (p.D2 === 'C' && p.D6 === 'A')
          return { delta: { I6: -12, I7: -5 }, why: 'AI triage with walk-in intake still requires manual digitization and additional resources.' };
        if (p.D2 === 'C' && p.D6 === 'B')
          return { delta: { I1: -4, I6: 5, I7: -3 }, why: 'Digital AI triage may process applications faster, but can compound digital-access barriers and compute demand.' };
        if (p.D2 === 'B' && p.D6 === 'C')
          return { delta: { I1: 2, I6: 3 }, why: 'Hybrid access may broaden reach while AI assists staff, subject to coordinated workflow design.' };
        return null;
      }
    },
    {
      id: 'X5', pair: 'D2 × D5', name: 'AI use × applicant review', sources: ['Raghavan2020', 'Binns2018', 'NIST2023'], compute: p => {
        if (p.D2 === 'C' && p.D5 === 'A')
          return { delta: { I4: -10, I5: -8 }, warning: true, why: 'Applicants affected by AI-led triage have no meaningful explanation or appeal route.' };
        if (p.D2 === 'C' && p.D5 === 'C')
          return { delta: { I4: 5, I5: 5, I6: -3 }, why: 'Documented human reconsideration strengthens recourse but adds effort.' };
        if (p.D2 === 'B' && p.D5 === 'C')
          return { delta: { I4: 2, I5: 2, I6: -2 }, why: 'Human reconsideration can address AI-assisted decisions, with added staffing requirements.' };
        return null;
      }
    }
  ];
  function clamp(n) { return Math.max(0, Math.min(100, n)); }
  function assertPolicy(p) {
    for (const d of DECISIONS)
      if (!d.options.some(o => o.id === p[d.id]))
        throw new Error('Invalid choice for ' + d.id);
  }
  function evaluate(p) {
    assertPolicy(p);
    const values = Object.fromEntries(INDICATORS.map(i => [i.id, 50]));
    const trace = [];
    for (const d of DECISIONS) {
      const option = d.options.find(o => o.id === p[d.id]);
      Object.entries(option.effect).forEach(([ind, delta]) => { values[ind] += delta; trace.push({ indicator: ind, delta, kind: 'decision', name: `${d.id}: ${option.label}`, sources: [d.source] }); });
    }
    const active = [];
    for (const rule of INTERACTIONS) {
      const effect = rule.compute(p);
      if (!effect)
        continue;
      const item = { id: rule.id, pair: rule.pair, name: rule.name, ...effect, sources: rule.sources };
      active.push(item);
      Object.entries(effect.delta).forEach(([ind, delta]) => { values[ind] += delta; trace.push({ indicator: ind, delta, kind: 'interaction', name: `${rule.id}: ${rule.name}`, sources: rule.sources }); });
    }
    const final = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, clamp(v)]));
    return { policy: { ...p }, values: final, deltas: Object.fromEntries(Object.entries(final).map(([k, v]) => [k, v - 50])), trace, active, warnings: active.filter(x => x.warning), hypothetical: true };
  }
  function enumerate() {
    const out = []; for (const a of 'ABC')
      for (const b of 'ABC')
        for (const c of 'ABC')
          for (const d of 'ABC')
            for (const e of 'ABC')
              for (const f of 'ABC')
                out.push(evaluate({ D1: a, D2: b, D3: c, D4: d, D5: e, D6: f })); return out;
  }
  return { INDICATORS, DECISIONS, DEFAULT, SOURCES, INTERACTIONS, evaluate, enumerate };
});
