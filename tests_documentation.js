const assert = require('node:assert/strict');
const M = require('./model.js'), X = require('./model_explain.js');
assert.equal(M.DECISIONS.length, 6);
assert.equal(M.INTERACTIONS.length, 5);
let options = 0;
for (const d of M.DECISIONS) {
  const entry = X.DECISION_RATIONALES[d.id];
  assert(entry && entry.question.length > 10 && entry.why.length > 30);
  assert.equal(d.options.length, 3);
  for (const op of d.options) {
    assert(entry.options[op.id] && entry.options[op.id].explain.length > 50);
    assert(entry.options[op.id].basis.length > 40);
    options++;
  }
}
assert.equal(options, 18);
for (const rule of M.INTERACTIONS) {
  const expl = X.INTERACTION_METHODS[rule.id];
  assert(expl && expl.algorithm && expl.mechanism && expl.why && expl.limits);
  assert.deepEqual(expl.sources, rule.sources);
  const [a, b] = rule.pair.split(' × ');
  const D1 = M.DECISIONS.find(d => d.id === a);
  const D2 = M.DECISIONS.find(d => d.id === b);
  let grid = 0;
  for (const v of D1.options)
    for (const w of D2.options) {
      const p = { ...M.DEFAULT, [a]: v.id, [b]: w.id };
      const standalone = rule.compute(p);
      const fromEngine = M.evaluate(p).active.find(x => x.id === rule.id);
      assert.deepEqual(standalone?.delta, fromEngine?.delta);
      assert.equal(Boolean(standalone?.warning), Boolean(fromEngine?.warning));
      grid++;
    }
  assert.equal(grid, 9);
}
const noData = M.INTERACTIONS.find(x => x.id === 'X2').compute({ ...M.DEFAULT, D3: 'C', D4: 'A' });
assert.equal(noData.warning, true);
assert.equal(M.SOURCES.find(x => x.id === 'Rossi2006')?.url.startsWith('https'), true);
console.log('PASS: 18 research-explained choices, all five interaction methods, 45 real 3x3 cells.');
