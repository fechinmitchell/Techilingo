// Fills every "Top 30" skeleton with its correct chips and runs it against
// sample inputs, so a typo in a solution can't slip into the app.
// Run with: npm run check:problems (from the repo root)
const problems = require('../data/problems');

const list = (arr) => {
  const head = { next: null };
  let t = head;
  for (const v of arr) t = t.next = { val: v, next: null };
  return head.next;
};
const toArr = (node) => {
  const out = [];
  while (node) { out.push(node.val); node = node.next; }
  return out;
};
const tree = (arr) => {
  const nodes = arr.map((v) => (v == null ? null : { val: v, left: null, right: null }));
  for (let i = 0, c = 1; i < nodes.length && c < nodes.length; i++) {
    if (!nodes[i]) continue;
    nodes[i].left = nodes[c++] || null;
    if (c < nodes.length) nodes[i].right = nodes[c++] || null;
  }
  return nodes[0] || null;
};
const sortDeep = (x) => JSON.stringify(x.map((g) => [...g].sort()).sort());

const cycleList = () => { const l = list([3, 2, 0, -4]); l.next.next.next.next = l.next; return l; };

const TESTS = {
  'p-two-sum': (f) => JSON.stringify(f([2, 7, 11, 15], 9)) === '[0,1]',
  'p-valid-parentheses': (f) => f('({[]})') === true && f('(]') === false && f('((') === false,
  'p-buy-sell-stock': (f) => f([7, 1, 5, 3, 6, 4]) === 5 && f([7, 6, 4]) === 0,
  'p-contains-duplicate': (f) => f([1, 2, 3, 1]) === true && f([1, 2, 3]) === false,
  'p-valid-anagram': (f) => f('anagram', 'nagaram') === true && f('rat', 'car') === false,
  'p-group-anagrams': (f) => sortDeep(f(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'])) === sortDeep([['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]),
  'p-top-k-frequent': (f) => JSON.stringify(f([1, 1, 1, 2, 2, 3], 2)) === '[1,2]',
  'p-product-except-self': (f) => JSON.stringify(f([1, 2, 3, 4])) === '[24,12,8,6]',
  'p-longest-substring': (f) => f('abcabcbb') === 3 && f('bbbbb') === 1 && f('pwwkew') === 3 && f('abba') === 2,
  'p-valid-palindrome': (f) => f('A man, a plan, a canal: Panama') === true && f('race a car') === false,
  'p-valid-palindrome-ii': (f) => f('aba') === true && f('abca') === true && f('abc') === false,
  'p-three-sum': (f) => sortDeep(f([-1, 0, 1, 2, -1, -4])) === sortDeep([[-1, -1, 2], [-1, 0, 1]]),
  'p-container-water': (f) => f([1, 8, 6, 2, 5, 4, 8, 3, 7]) === 49,
  'p-merge-intervals': (f) => JSON.stringify(f([[1, 3], [2, 6], [8, 10], [15, 18]])) === '[[1,6],[8,10],[15,18]]' && JSON.stringify(f([[1, 10], [2, 3]])) === '[[1,10]]',
  'p-binary-search': (f) => f([-1, 0, 3, 5, 9, 12], 9) === 4 && f([-1, 0, 3, 5, 9, 12], 2) === -1,
  'p-search-rotated': (f) => f([4, 5, 6, 7, 0, 1, 2], 0) === 4 && f([4, 5, 6, 7, 0, 1, 2], 3) === -1 && f([1], 1) === 0,
  'p-reverse-list': (f) => JSON.stringify(toArr(f(list([1, 2, 3])))) === '[3,2,1]',
  'p-merge-two-lists': (f) => JSON.stringify(toArr(f(list([1, 2, 4]), list([1, 3, 4])))) === '[1,1,2,3,4,4]',
  'p-linked-list-cycle': (f) => f(cycleList()) === true && f(list([1, 2])) === false,
  'p-max-depth': (f) => f(tree([3, 9, 20, null, null, 15, 7])) === 3 && f(null) === 0,
  'p-invert-tree': (f) => { const r = f(tree([4, 2, 7])); return r.left.val === 7 && r.right.val === 2; },
  'p-level-order': (f) => JSON.stringify(f(tree([3, 9, 20, null, null, 15, 7]))) === '[[3],[9,20],[15,7]]',
  'p-right-side-view': (f) => JSON.stringify(f(tree([1, 2, 3, null, 5, null, 4]))) === '[1,3,4]' && JSON.stringify(f(tree([1, 2, 3, 4]))) === '[1,3,4]',
  'p-validate-bst': (f) => f(tree([2, 1, 3])) === true && f(tree([5, 1, 4, null, null, 3, 6])) === false && f(tree([5, 4, 6, null, null, 3, 7])) === false,
  'p-number-of-islands': (f) => f([['1', '1', '0', '0'], ['1', '0', '0', '1'], ['0', '0', '1', '1']]) === 2,
  'p-climbing-stairs': (f) => f(2) === 2 && f(3) === 3 && f(5) === 8,
  'p-max-subarray': (f) => f([-2, 1, -3, 4, -1, 2, 1, -5, 4]) === 6 && f([-3, -1]) === -1,
  'p-coin-change': (f) => f([1, 2, 5], 11) === 3 && f([2], 3) === -1 && f([1], 0) === 0,
  'p-subarray-sum-k': (f) => f([1, 1, 1], 2) === 2 && f([1, 2, 3], 3) === 2,
  'p-kth-largest': (f) => f([3, 2, 1, 5, 6, 4], 2) === 5 && f([10, 9, 2], 1) === 10,
};

let failed = 0;
for (const q of problems) {
  const src = q.code.replace(/\{\{(\d+)\}\}/g, (_, i) => q.answers[Number(i)]);
  const name = src.match(/function (\w+)/)[1];
  let ok = false;
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`${src}\nreturn ${name};`)();
    const test = TESTS[q.id];
    if (!test) throw new Error('no test');
    ok = test(fn);
  } catch (err) {
    console.error(`${q.id}: ${err.message}`);
  }
  if (!ok) {
    failed++;
    console.error(`FAIL ${q.id}`);
  }
}
if (failed) process.exit(1);
console.log(`OK: all ${problems.length} problems solve their sample inputs`);
