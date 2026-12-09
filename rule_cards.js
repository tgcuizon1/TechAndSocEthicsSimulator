/* Human-readable decision and interaction rule cards.
 * Model coefficients are illustrative; linked sources justify concerns, not scores.
 * No personal or applicant information is accessed.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports)
    module.exports = api;
  else
    root.EthicsRuleCards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const EXPLANATIONS = {
    D1: {
      A: 'Flexible evaluation can accommodate unusual experiences, but inconsistent questions and ratings make job-related comparisons harder to demonstrate.',
      B: 'Shared questions create some consistency while leaving room for follow-up. The model assumes a moderate administrative burden.',
      C: 'Common job-related questions and scoring rubrics support more consistent review; creating and using them requires staff effort.'
    },
    D2: {
      A: 'Human-only screening avoids automated inference workloads, but still requires recruiter time and safeguards against human bias.',
      B: 'AI advice may help recruiters organize applications, while oversight and computational resources remain necessary.',
      C: 'AI-led prioritization may speed up intake, but magnifies the importance of oversight, accessibility, and computational demand.'
    },
    D3: {
      A: 'Without a formal audit, systematic unfairness may go undetected. This does not prove that discriminatory outcomes occurred.',
      B: 'A documented process audit can assess whether criteria and procedures are consistently applied, at some staff cost.',
      C: 'Subgroup outcome audits can detect disparities if suitable lawfully governed group data and appropriate analysis are available.'
    },
    D4: {
      A: 'Not collecting protected-group audit data limits sensitive-data handling but also constrains direct subgroup disparity analysis.',
      B: 'A restricted external auditor may support group comparisons while keeping sensitive data outside the routine hiring workflow.',
      C: 'An internal data steward may support audits, but access restrictions, lawful processing, and retention still need active governance.'
    },
    D5: {
      A: 'Outcome-only notices require less effort but leave applicants with limited understanding of, or ability to challenge, decisions.',
      B: 'Meaningful job-related explanations can increase the ability to understand decisions, while requiring documentation and time.',
      C: 'Reasons plus a second-review route strengthen contestability but increase review workload and require credible human decisions.'
    },
    D6: {
      A: 'Walk-in applications may serve people with limited internet access but impose travel, paper-handling, and in-person processing demands.',
      B: 'Online-only applications can reduce some processing burdens while creating barriers for applicants with limited access to devices or connectivity.',
      C: 'Hybrid channels may accommodate more applicant circumstances but require coordinating physical and digital applications.'
    }
  };
  function build(model, result) {
    const cards = [];
    for (const decision of model.DECISIONS) {
      const option = decision.options.find(o => o.id === result.policy[decision.id]);
      cards.push({ id: decision.id, kind: 'base', heading: `${decision.name}: ${option.label}`, deltas: { ...option.effect }, detail: EXPLANATIONS[decision.id][option.id], sources: [decision.source], warning: false });
    }
    for (const interaction of result.active) {
      cards.push({ id: interaction.id, kind: 'interaction', heading: interaction.name, deltas: { ...interaction.delta }, detail: interaction.why, sources: [...interaction.sources], warning: !!interaction.warning });
    }
    return cards;
  }
  return { build };
});
