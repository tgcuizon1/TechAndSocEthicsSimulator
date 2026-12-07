/* Recruitment Policy Ethics Simulator: an explanatory, non-predictive model.
   All numerical values are hypothetical teaching indices, not measured effect sizes.
   Sources motivate rule directions; they do not calibrate the values. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.RecruitmentEthicsModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const defaults = Object.freeze({ ai: false, audit: false, sensitive: false, structured: false, appeal: false, efficient: false });
  const decisions = Object.freeze([
    { key:'ai', label:'AI-assisted first-stage screening', off:'No; human-first screening', on:'Yes; AI-assisted triage', note:'AI assists review; it never ranks actual applicants in this prototype.' },
    { key:'audit', label:'Fairness impact audit', off:'No formal audit', on:'Audit recruitment outcomes', note:'Examine process outcomes, including group comparisons when authorized.' },
    { key:'sensitive', label:'Protected-group information for audit', off:'Do not collect', on:'Restricted, audit-only dataset', note:'If collected, use a lawful basis, limited access, separate storage and retention controls. Never use it to rank applicants.' },
    { key:'structured', label:'Structured, job-relevant evaluation', off:'Unstructured evaluation', on:'Shared rubric and criteria', note:'Ask consistent job-relevant questions and document assessments.' },
    { key:'appeal', label:'Explanations and human appeal', off:'No formal review path', on:'Reasons plus human reconsideration', note:'Provide a meaningful, documented opportunity to challenge decisions.' },
    { key:'efficient', label:'Energy-conscious computing', off:'Standard deployment', on:'Lower-footprint architecture', note:'Use proportionate models, batching, measured resources and appropriate hosting.' }
  ]);
  const indicators = Object.freeze([
    { key:'equity', label:'Equity safeguards', area:'Equity & social justice', description:'Process controls that help identify or reduce unfair treatment; NOT an observed discrimination rate.' },
    { key:'privacy', label:'Privacy protection', area:'Privacy & digital rights', description:'Extent to which the selected policy avoids unnecessary sensitive processing; not a security certification.' },
    { key:'governance', label:'Governance oversight', area:'Responsible innovation', description:'Explicit accountability and audit oversight in the recruitment process.' },
    { key:'transparency', label:'Decision transparency', area:'Responsible innovation', description:'Availability of reasons and documented decision criteria for affected people.' },
    { key:'accountability', label:'Contestability', area:'Ethical oversight', description:'A practical path for reviewing and correcting contested decisions.' },
    { key:'validity', label:'Job-related validity safeguards', area:'Professional responsibility', description:'Use of consistent, job-related selection evidence; not measured predictive validity.' },
    { key:'sustainability', label:'Computing sustainability', area:'Computing & sustainability', description:'Efficiency safeguards for digital computation; not measured electricity use or CO2.' },
    { key:'capacity', label:'Process capacity', area:'Operational impact', description:'Illustrative throughput/convenience proxy, balanced against review and audit effort.' }
  ]);
  const bibliography = Object.freeze({
    VE: {short:'Veale & Binns (2017)', text:'Veale, M., & Binns, R. (2017). Fairer machine learning in the real world: Mitigating discrimination without collecting sensitive data. Big Data & Society, 4(2).', url:'https://doi.org/10.1177/2053951717743530'},
    RA: {short:'Raghavan et al. (2020)', text:'Raghavan, M., Barocas, S., Kleinberg, J., & Levy, K. (2020). Mitigating bias in algorithmic hiring: Evaluating claims and practices. Proceedings of FAT* 2020, 469-481.', url:'https://doi.org/10.1145/3351095.3372828'},
    KW: {short:'Koechling & Wehner (2020)', text:'Koechling, A., & Wehner, M. C. (2020). Discriminated by an algorithm: A systematic review of discrimination and fairness by algorithmic decision-making in HR recruitment and development. Business Research, 13, 795-848.', url:'https://doi.org/10.1007/s40685-020-00134-w'},
    LE: {short:'Levashina et al. (2014)', text:'Levashina, J., Hartwell, C. J., Morgeson, F. P., & Campion, M. A. (2014). The structured employment interview: Narrative and quantitative review of the research literature. Personnel Psychology, 67(1), 241-293.', url:'https://doi.org/10.1111/peps.12052'},
    SA: {short:'Sackett et al. (2022)', text:'Sackett, P. R., Zhang, C., Berry, C. M., & Lievens, F. (2022). Revisiting meta-analytic estimates of validity in personnel selection. Journal of Applied Psychology, 107(11), 2040-2068.', url:'https://doi.org/10.1037/apl0000994'},
    BI: {short:'Binns et al. (2018)', text:'Binns, R., Van Kleek, M., Veale, M., Lyngs, U., Zhao, J., & Shadbolt, N. (2018). It\'s reducing a human being to a percentage: Perceptions of justice in algorithmic decisions. CHI 2018.', url:'https://doi.org/10.1145/3173574.3173951'},
    ST: {short:'Strubell et al. (2019)', text:'Strubell, E., Ganesh, A., & McCallum, A. (2019). Energy and policy considerations for deep learning in NLP. Proceedings of ACL, 3645-3650.', url:'https://doi.org/10.18653/v1/P19-1355'},
    SC: {short:'Schwartz et al. (2020)', text:'Schwartz, R., Dodge, J., Smith, N. A., & Etzioni, O. (2020). Green AI. Communications of the ACM, 63(12), 54-63.', url:'https://doi.org/10.1145/3381831'},
    PH: {short:'NPC (2016)', text:'National Privacy Commission. (2016). Implementing Rules and Regulations of the Data Privacy Act of 2012 (Philippines).', url:'https://privacy.gov.ph/implementing-rules-regulations-data-privacy-act-2012/'},
    BM: {short:'Bertrand & Mullainathan (2004)', text:'Bertrand, M., & Mullainathan, S. (2004). Are Emily and Greg more employable than Lakisha and Jamal? A field experiment on labor market discrimination. American Economic Review, 94(4), 991-1013.', url:'https://doi.org/10.1257/0002828042002561'}
  });
  // Base rules: point values are transparent educational assumptions, not empirical coefficients.
  const baseRules = Object.freeze([
    {id:'B1', name:'AI-assisted triage', pair:'ai', when:s=>s.ai, delta:{capacity:18,privacy:-5,sustainability:-14}, sources:['RA','KW','ST'], why:'Automation can improve throughput but introduces additional processing and computational demands. These values assume a nontrivial AI service, not a tiny rule-based filter.'},
    {id:'B2', name:'Fairness audit', pair:'audit', when:s=>s.audit, delta:{equity:7,governance:6,capacity:-3}, sources:['RA','VE'], why:'A documented audit adds opportunities to check treatment and oversight, with time and resource costs. It cannot by itself ensure equal outcomes.'},
    {id:'B3', name:'Restricted sensitive data', pair:'sensitive', when:s=>s.sensitive, delta:{privacy:-19,capacity:-2}, sources:['VE','PH'], why:'Collecting protected-characteristic information adds privacy exposure even when segregated and protected. The option assumes an appropriate lawful basis and secure audit-only access.'},
    {id:'B4', name:'Structured job-related rubric', pair:'structured', when:s=>s.structured, delta:{equity:7,validity:17,transparency:5,capacity:-4}, sources:['LE','SA'], why:'Consistent job-related criteria strengthen documentation and validity safeguards; implementing structured assessment takes effort.'},
    {id:'B5', name:'Meaningful reasons and appeal', pair:'appeal', when:s=>s.appeal, delta:{accountability:17,transparency:11,governance:4,capacity:-5}, sources:['BI','RA'], why:'Documented reasons and human reconsideration create opportunities to contest decisions; they require reviewer time.'},
    {id:'B6', name:'Energy-aware infrastructure', pair:'efficient', when:s=>s.efficient, delta:{sustainability:3,capacity:-2}, sources:['ST','SC'], why:'Efficiency practices can reduce some digital resource use; implementing and validating changes has a practical cost.'}
  ]);
  // Exactly four distinctive decision pairs, with explicit interaction conditions.
  const interactions = Object.freeze([
    {id:'I1', pair:['audit','sensitive'], name:'Audit x protected-group data', sources:['VE','PH'], variants:[
      {id:'I1a',when:s=>s.audit && s.sensitive, delta:{equity:17,privacy:-3},why:'Direct subgroup comparisons become more feasible with legitimately collected protected data, but linking audit records adds a residual privacy burden. No audit automatically cures bias.'}
    ], reason:'Direct group-level auditing may require protected attributes, creating a fairness-versus-privacy tension.'},
    {id:'I2', pair:['ai','audit'], name:'AI triage x fairness audit', sources:['RA','KW'], variants:[
      {id:'I2a',when:s=>s.ai && !s.audit,delta:{equity:-14,governance:-6},why:'Unreviewed automated screening can propagate patterns at scale; this is an illustrative governance-risk penalty, not evidence that AI is always less fair.'},
      {id:'I2b',when:s=>s.ai && s.audit,delta:{equity:6,governance:6},why:'Auditing is especially relevant when automated outputs can consistently affect many applications. The audit detects risk, not guaranteed fairness.'}
    ],reason:'The additional value of impact review depends on whether automated screening is used.'},
    {id:'I3', pair:['structured','appeal'],name:'Structured evaluation x appeals',sources:['LE','BI'],variants:[
      {id:'I3a',when:s=>s.structured && s.appeal,delta:{accountability:12,transparency:4},why:'Documented job-related criteria provide a more inspectable basis for human reconsideration. This complementarity is a justified design inference, not a directly measured coefficient.'}
    ],reason:'Appeals become easier to examine when evaluation criteria and reasons are documented.'},
    {id:'I4', pair:['ai','efficient'],name:'AI triage x efficient compute',sources:['ST','SC'],variants:[
      {id:'I4a',when:s=>s.ai && s.efficient,delta:{sustainability:16},why:'Lower-footprint inference and efficient architectures matter more when the recruitment workflow contains an AI computation stage. This is not a measured emissions saving.'}
    ],reason:'The benefit of compute optimization depends on the compute-intensive technology it replaces.'}
  ]);
  const keys = indicators.map(x=>x.key);
  function normalize(raw) {const out={}; Object.keys(defaults).forEach(k=>{out[k]=Boolean(raw&&raw[k]);}); return out;}
  function calculate(raw) {
    const s=normalize(raw), scores={}; keys.forEach(k=>scores[k]=50);
    const fired=[];
    function apply(rule, kind) {
      for(const [key,value] of Object.entries(rule.delta)){if(!(key in scores))throw Error('Unknown indicator '+key); scores[key]+=value;}
      fired.push({id:rule.id, title:rule.name||rule.label||kind, kind, delta:Object.assign({},rule.delta), why:rule.why, sources:rule.sources});
    }
    baseRules.forEach(rule=>{if(rule.when(s))apply(rule,'Base rule');});
    interactions.forEach(pair=>pair.variants.forEach(variant=>{if(variant.when(s))apply(Object.assign({name:pair.name,sources:pair.sources},variant),'Interaction');}));
    for (const k of keys) scores[k]=Math.min(100,Math.max(0,scores[k]));
    return {decisions:s,indicators:indicators.map(i=>Object.assign({},i,{value:scores[i.key]})), scores, fired, activeInteractions:fired.filter(r=>r.kind==='Interaction')};
  }
  function fourCombinations(){
    return [[false,false],[true,false],[false,true],[true,true]].map(([audit,sensitive])=>({audit,sensitive,...calculate({...defaults,audit,sensitive})}));
  }
  function prettyDelta(delta){return Object.entries(delta).map(([key,val])=>`${indicators.find(i=>i.key===key).label} ${val>0?'+':''}${val}`).join(' / ');}
  return {defaults,decisions,indicators,bibliography,baseRules,interactions,calculate,fourCombinations,prettyDelta};
});
