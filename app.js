(function(){
 'use strict';
 const m=window.RecruitmentEthicsModel;
 if(!m){console.error('Model missing');return;}
 const $=s=>document.querySelector(s);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const srcLinks=ids=>ids.map(id=>`<a target="_blank" rel="noopener noreferrer" href="${esc(m.bibliography[id].url)}">${esc(m.bibliography[id].short)}</a>`).join(' · ');
 const names={};m.indicators.forEach(i=>names[i.key]=i.label);
 const deltas=delta=>Object.entries(delta).map(([k,v])=>`${esc(names[k])} <b>${v>0?'+':''}${v}</b>`).join(' · ');
 const state=Object.assign({},m.defaults);
 function initSimulator(){
  const params=new URLSearchParams(location.search);
  m.decisions.forEach(d=>{state[d.key]=params.get(d.key)==='1';});
  const controls=$('#decision-controls');
  controls.innerHTML=m.decisions.map(d=>`<div class="decision"><div class="decision-head">${esc(d.label)}</div><div class="choices"><button class="choice" type="button" data-key="${d.key}" data-set="0">${esc(d.off)}</button><button class="choice" type="button" data-key="${d.key}" data-set="1">${esc(d.on)}</button></div><p class="decision-desc">${esc(d.note)}</p></div>`).join('');
  controls.addEventListener('click',event=>{const b=event.target.closest('button[data-key]');if(!b)return;state[b.dataset.key]=b.dataset.set==='1';render();});
  $('#reset-btn').addEventListener('click',()=>{Object.assign(state,m.defaults);render();});
  render();
 }
 function render(){
  const result=m.calculate(state);
  const params=new URLSearchParams();m.decisions.forEach(d=>{if(state[d.key])params.set(d.key,'1');});
  if (location.protocol !== 'about:') history.replaceState(null,'',location.pathname+(params.toString()?'?'+params:''));
  document.querySelectorAll('.choice').forEach(b=>{const pressed=state[b.dataset.key]===(b.dataset.set==='1');b.setAttribute('aria-pressed',String(pressed));});
  $('#indicator-grid').innerHTML=result.indicators.map(ind=>`<article class="indicator"><div class="area">${esc(ind.area)}</div><header><div class="name">${esc(ind.label)}</div><div class="score">${ind.value}<span style="color:#789;font-size:.75rem;font-weight:500"> /100</span></div></header><div class="bar" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ind.value}" aria-label="${esc(ind.label)} hypothetical index"><div class="fill" style="width:${ind.value}%"></div></div><p>${esc(ind.description)}</p></article>`).join('');
  $('#active-rules').innerHTML=result.fired.length?result.fired.map(r=>`<div class="rule"><div class="rule-title"><span><span class="rule-code">${esc(r.id)}</span> ${esc(r.title)}</span><span class="tag${r.kind==='Interaction'?' tag-amber':''}">${esc(r.kind)}</span></div><div class="rule-deltas">${deltas(r.delta)}</div><p>${esc(r.why)}</p><p class="src">Evidence: ${srcLinks(r.sources)}</p></div>`).join(''):'<div class="note">Baseline: no option has been enabled. Every indicator begins at an illustrative 50; this does not establish neutral or fair outcomes.</div>';
  $('#count-rules').textContent=`${result.fired.length} triggered rules · ${result.activeInteractions.length} interaction adjustments`;
  const matrix=m.fourCombinations();
  $('#first-matrix-body').innerHTML=matrix.map(row=>`<tr class="${state.audit===row.audit&&state.sensitive===row.sensitive?'active':''}"><td>${row.audit?'Yes':'No'}</td><td>${row.sensitive?'Restricted':'None'}</td><td><strong>${row.scores.equity}</strong></td><td><strong>${row.scores.privacy}</strong></td><td>${['No subgroup audit; minimal data','Process audits only; no direct group comparisons','Sensitive data kept without audit benefit','Subgroup review feasible with privacy obligations'][matrix.findIndex(x=>x.audit===row.audit&&x.sensitive===row.sensitive)]}</td></tr>`).join('');
  let insights=[];
  if(state.sensitive&&!state.audit)insights.push('Privacy cost without direct subgroup auditing: the policy collects sensitive attributes but does not use them for the stated fairness-audit purpose.');
  if(state.sensitive&&state.audit)insights.push('Equity–privacy trade-off: restricted protected-group information enables more direct subgroup analysis but raises minimization and security duties.');
  if(state.ai&&!state.audit)insights.push('Automation without impact review adds a documented oversight gap. This is a risk flag, not a finding of discrimination.');
  if(state.ai&&state.audit)insights.push('AI triage plus an audit supports more systematic oversight, but testing and remediation remain necessary.');
  if(state.structured&&state.appeal)insights.push('A structured rubric makes appeals more inspectable because reviewers can examine documented criteria.');
  if(state.ai&&state.efficient)insights.push('Energy-conscious AI settings are relevant because AI triage introduces a computational workload.');
  if(!insights.length)insights.push('Select policy options to reveal explicit interactions and their assumptions.');
  $('#stakeholder-insights').innerHTML=insights.map(x=>`<li>${esc(x)}</li>`).join('');
 }
 function renderModelPage(){
  const base=$('#base-rules');
  base.innerHTML=m.baseRules.map(r=>`<tr><td><b>${r.id}</b> ${esc(r.name)}</td><td>${deltas(r.delta)}</td><td>${esc(r.why)}</td><td>${srcLinks(r.sources)}</td></tr>`).join('');
  $('#pair-rules').innerHTML=m.interactions.map(r=>`<article class="card"><div class="kicker"><span class="tag">${r.id}</span> <b>${esc(r.name)}</b></div><p>${esc(r.reason)}</p>${r.variants.map(v=>`<p><b>${v.id}</b> · ${deltas(v.delta)}. ${esc(v.why)}</p>`).join('')}<p class="src">Evidence: ${srcLinks(r.sources)}</p></article>`).join('');
  $('#model-matrix-body').innerHTML=m.fourCombinations().map((row,i)=>`<tr><td>${row.audit?'Enabled':'Disabled'}</td><td>${row.sensitive?'Restricted dataset':'Not collected'}</td><td><b>${row.scores.equity}</b></td><td><b>${row.scores.privacy}</b></td><td>${['Limited subgroup visibility; least added data exposure','Process audit, but no direct subgroup rates','Data exposure without audit use','More direct subgroup audit, with privacy trade-off'][i]}</td></tr>`).join('');
 }
 function renderReferences(){
   $('#references-list').innerHTML=Object.entries(m.bibliography).map(([id,b])=>`<div class="citation"><span class="tag">${esc(id)}</span><p>${esc(b.text)}</p><a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Read the source</a></div>`).join('');
 }
 const page=document.body.dataset.page;
 if(page==='simulator')initSimulator();
 if(page==='model')renderModelPage();
 if(page==='references')renderReferences();
})();
