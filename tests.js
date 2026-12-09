const assert = require('assert');
const M = require('./model.js');
const p = { ...M.DEFAULT };
const a = M.evaluate(p);
assert.equal(M.DECISIONS.length, 6);
assert.equal(M.INDICATORS.length, 7);
assert.equal(M.INTERACTIONS.length, 5);
assert.equal(M.enumerate().length, 729);
assert.equal(new Set(M.INTERACTIONS.map(x => x.pair)).size, 5);
for (const r of M.enumerate()) {
  for (const v of Object.values(r.values))
    assert(Number.isFinite(v) && v >= 0 && v <= 100);
  assert.equal(Object.keys(r.values).length, 7);
}
const score = (x, k) => M.evaluate(x).values[k];
assert.notEqual(score({ ...p, D1: 'A' }, 'I2'), score({ ...p, D1: 'C' }, 'I2'));
assert.notEqual(score({ ...p, D5: 'A' }, 'I4'), score({ ...p, D5: 'C' }, 'I4'));
assert.notEqual(score({ ...p, D6: 'A' }, 'I7'), score({ ...p, D6: 'B' }, 'I7'));
const x2 = M.evaluate({ ...p, D3: 'C', D4: 'A' });
assert(x2.active.some(x => x.id === 'X2' && x.warning));
const x2b = M.evaluate({ ...p, D3: 'C', D4: 'B' });
assert(x2b.active.some(x => x.id === 'X2' && !x.warning));
const x1 = M.evaluate({ ...p, D2: 'C', D3: 'A' });
assert(x1.active.some(x => x.id === 'X1'));
const x3 = M.evaluate({ ...p, D1: 'C', D5: 'C' });
assert(x3.active.some(x => x.id === 'X3'));
const x4 = M.evaluate({ ...p, D2: 'C', D6: 'A' });
assert(x4.active.some(x => x.id === 'X4'));
const x5 = M.evaluate({ ...p, D2: 'C', D5: 'A' });
assert(x5.active.some(x => x.id === 'X5'));
assert.throws(() => M.evaluate({ ...p, D1: 'X' }));
console.log('PASS: 729 combinations, 7 values each, five distinct pairwise interactions, dynamic effects and bounds.');
const interp = require('./interpretation.js');
let intro = interp.renderSummary(M, M.evaluate(M.DEFAULT));
assert(intro.why.length >= 2 && intro.impacts.length === 4);
assert(intro.tradeoff.includes('strongest') && intro.tradeoff.includes('weakest'));
for (const current of M.enumerate()) {
  const t = interp.renderSummary(M, current);
  assert(t.why.every(x => typeof x === 'string' && x.length > 10));
  assert.equal(t.impacts.length, 4);
  assert(t.tradeoff.includes(String(current.values[t.best])));
  assert(t.tradeoff.includes(String(current.values[t.weak])));
  for (const d of M.DECISIONS) {
    const replacement = d.options.find(x => x.id !== current.policy[d.id]);
    const next = M.evaluate({ ...current.policy, [d.id]: replacement.id });
    const n = interp.renderSummary(M, next, current, d.id);
    assert(n.why.some(x => x.includes('changed from')));
    assert.equal(n.impacts.length, 4);
  }
}
const blocked = M.evaluate({ ...M.DEFAULT, D3: 'C', D4: 'A' });
assert(interp.renderSummary(M, blocked).impacts.some(x => x.includes('not feasible')));
console.log('PASS: 729 configuration narratives and 4374 policy-change narratives.');
const ruleCards = require('./rule_cards.js');
for (const outcome of M.enumerate()) {
  const cards = ruleCards.build(M, outcome);
  assert.equal(cards.length, 6 + outcome.active.length);
  assert.equal(cards.filter(c => c.kind === 'base').length, 6);
  assert.equal(cards.filter(c => c.kind === 'interaction').length, outcome.active.length);
  assert.deepStrictEqual(cards.slice(0, 6).map(c => c.id), M.DECISIONS.map(d => d.id));
  for (const c of cards) {
    assert(c.detail.length > 30);
    assert(c.sources.length >= 1);
    assert(c.sources.every(id => M.SOURCES.some(s => s.id === id)));
    assert(Object.keys(c.deltas).every(id => M.INDICATORS.some(x => x.id === id)));
  }
  for (const active of outcome.active) {
    const card = cards.find(c => c.id === active.id);
    assert.deepStrictEqual(card.deltas, active.delta);
    assert.equal(card.warning, !!active.warning);
  }
}
console.log('PASS: evidence-linked rule card descriptions across 729 configurations.');
