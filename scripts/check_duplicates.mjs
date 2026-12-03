// Tests the duplicate finder in index.html (the block between DUP-FINDER-START and DUP-FINDER-END).
import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/\/\/ DUP-FINDER-START[\s\S]*?\/\/ DUP-FINDER-END/);
assert.ok(m, 'finder block markers missing in index.html');
const findDuplicateGroups = new Function(m[0] + '\n; return findDuplicateGroups;')();
let id = 0;
const c = (o) => ({ id: ++id, person: 'Robert', service: 'Dental', service_date: '2026-03-01', amount_submitted: 100, amount_paid: 0, status: 'active', flag_status: null, ...o });

// paid + $0 row -> likely, remove the $0 row, impact = full amount
let g = findDuplicateGroups([c({ amount_paid: 80 }), c({ amount_paid: 0 })]);
assert.equal(g.length, 1); assert.equal(g[0].confidence, 'likely');
assert.equal(g[0].remove.length, 1); assert.equal(g[0].remove[0].amount_paid, 0); assert.equal(g[0].impact, 100);
// partial payment counts as paid
g = findDuplicateGroups([c({ amount_paid: 25.5 }), c({ amount_paid: 0 })]);
assert.equal(g[0].keep[0].amount_paid, 25.5);
// name case/space differences still match
assert.equal(findDuplicateGroups([c({ person: 'Robert ', amount_paid: 50 }), c({ person: 'robert' })]).length, 1);
// different person, date or amount: no match
assert.equal(findDuplicateGroups([c({ amount_paid: 50 }), c({ person: 'Dana' })]).length, 0);
assert.equal(findDuplicateGroups([c({ amount_paid: 50 }), c({ service_date: '2026-03-02' })]).length, 0);
assert.equal(findDuplicateGroups([c({ amount_paid: 50 }), c({ amount_submitted: 100.01 })]).length, 0);
// identical rows entered twice -> likely, keep one
g = findDuplicateGroups([c({ amount_paid: 50 }), c({ amount_paid: 50 })]);
assert.equal(g[0].confidence, 'likely'); assert.equal(g[0].keep.length, 1); assert.equal(g[0].remove.length, 1);
g = findDuplicateGroups([c(), c()]); assert.equal(g[0].confidence, 'likely');
// two paid rows with different service/amount -> possible only
g = findDuplicateGroups([c({ amount_paid: 50 }), c({ amount_paid: 60, service: 'Cleaning' })]);
assert.equal(g[0].confidence, 'possible'); assert.equal(g[0].keep[0].amount_paid, 60);
// already handled rows are ignored
assert.equal(findDuplicateGroups([c({ amount_paid: 50 }), c({ status: 'duplicate' })]).length, 0);
assert.equal(findDuplicateGroups([c({ amount_paid: 50 }), c({ flag_status: 'rejected_not_duplicate' })]).length, 0);
// three rows: one paid, two $0 -> both $0 removed
g = findDuplicateGroups([c({ amount_paid: 70 }), c(), c()]);
assert.equal(g[0].remove.length, 2); assert.equal(g[0].impact, 200);
// empty input
assert.deepEqual(findDuplicateGroups([]), []);
console.log('check_duplicates: all passed');
