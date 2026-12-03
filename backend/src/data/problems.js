// "Top 30 problems": the most common coding interview questions as
// tap-to-fill skeletons. Each {{n}} in `code` is a gap; `answers[n]` is the
// chip that belongs there; `distractors` are plausible wrong chips.
// `pattern` explains which building blocks the problem combines.

const extras = require('./problemExtras');

const p = (n, id, difficulty, title, prompt, code, answers, distractors, pattern) => ({
  ...extras[`p-${id}`],
  id: `p-${id}`,
  section: 'coding',
  faang: true,
  topic: pattern.topic,
  difficulty,
  format: 'chips',
  order: n,
  title,
  prompt: `**${n}. ${title}**\n\n${prompt}`,
  code,
  answers,
  distractors,
  pattern,
});

module.exports = [
  p(1, 'two-sum', 1, 'Two Sum',
    'Return the indices of the two numbers in `nums` that add up to `target`.',
    `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = {{0}};
    if ({{1}}) return [seen.get(need), i];
    {{2}};
  }
}`,
    ['target - nums[i]', 'seen.has(need)', 'seen.set(nums[i], i)'],
    ['nums[i] - target', 'seen.has(nums[i])', 'seen.set(i, nums[i])'],
    {
      topic: 'hash-map', label: 'Hash map',
      why: 'The most asked interview question of all. It is the warm-up for the "store what you have seen in a hash map" pattern.',
      parts: ['For each number, the partner you need is target − number.', 'Look the partner up in a map of value → index you have already seen: O(1) instead of a second loop.'],
      complexity: 'O(n) time, O(n) space',
    }),

  p(2, 'valid-parentheses', 1, 'Valid Parentheses',
    'Return true if every bracket in `s` is closed by the same type in the right order.',
    `function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (!pairs[ch]) {{0}};
    else if ({{1}} !== pairs[ch]) return false;
  }
  return {{2}};
}`,
    ['stack.push(ch)', 'stack.pop()', 'stack.length === 0'],
    ['stack.shift()', 'stack[0]', 'true'],
    {
      topic: 'stack', label: 'Stack',
      why: 'A classic easy question that tests whether you reach for a stack when things must close in reverse order.',
      parts: ['Push every opening bracket.', 'On a closing bracket, pop and check it matches. Valid only if the stack is empty at the end.'],
      complexity: 'O(n) time, O(n) space',
    }),

  p(3, 'buy-sell-stock', 1, 'Best Time to Buy and Sell Stock',
    'Given daily `prices`, return the maximum profit from one buy followed by one sell.',
    `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const price of prices) {
    minPrice = {{0}};
    best = {{1}};
  }
  return best;
}`,
    ['Math.min(minPrice, price)', 'Math.max(best, price - minPrice)'],
    ['Math.max(minPrice, price)', 'Math.max(best, minPrice - price)', 'price - best'],
    {
      topic: 'greedy', label: 'Running minimum',
      why: 'Very common easy question (Amazon, Meta). Interviewers want O(n), not the O(n²) "try every pair" answer.',
      parts: ['Track the cheapest price seen so far.', 'At each day, the best sale is today’s price minus that minimum.'],
      complexity: 'O(n) time, O(1) space',
    }),

  p(4, 'contains-duplicate', 1, 'Contains Duplicate',
    'Return true if any value appears at least twice in `nums`.',
    `function containsDuplicate(nums) {
  const seen = {{0}};
  for (const n of nums) {
    if ({{1}}) return true;
    seen.add(n);
  }
  return false;
}`,
    ['new Set()', 'seen.has(n)'],
    ['new Map()', '[]', 'seen.includes(n)'],
    {
      topic: 'hash-map', label: 'Hash set',
      why: 'The simplest "have I seen this before?" question. Often used as a first question before a harder follow-up.',
      parts: ['A Set gives O(1) membership checks.', 'Return as soon as you meet a value already in the set.'],
      complexity: 'O(n) time, O(n) space',
    }),

  p(5, 'valid-anagram', 1, 'Valid Anagram',
    'Return true if `t` is an anagram of `s` (same letters, same counts).',
    `function isAnagram(s, t) {
  if ({{0}}) return false;
  const count = {};
  for (const ch of s) count[ch] = (count[ch] || 0) + 1;
  for (const ch of t) {
    if (!count[ch]) return false;
    {{1}};
  }
  return true;
}`,
    ['s.length !== t.length', 'count[ch]--'],
    ['s === t', 'count[ch]++', 'delete count[ch]'],
    {
      topic: 'hash-map', label: 'Counting',
      why: 'Easy question that sets up the counting pattern used in Group Anagrams and many string problems.',
      parts: ['Different lengths can never be anagrams.', 'Count letters in s, then spend them while walking t. A missing letter means false.'],
      complexity: 'O(n) time, O(1) space for a fixed alphabet',
    }),

  p(6, 'group-anagrams', 2, 'Group Anagrams',
    'Group the words in `strs` that are anagrams of each other.',
    `function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const key = {{0}};
    if (!groups.has(key)) groups.set(key, []);
    {{1}};
  }
  return {{2}};
}`,
    ["word.split('').sort().join('')", 'groups.get(key).push(word)', '[...groups.values()]'],
    ['word.length', 'groups.set(key, word)', '[...groups.keys()]'],
    {
      topic: 'hash-map', label: 'Sorting + hash map',
      why: 'A common medium question (often reported at Amazon and Meta). It is two easy ideas combined.',
      parts: ['Part 1, sorting: anagrams become identical once their letters are sorted ("eat" → "aet").', 'Part 2, hash map: use that sorted string as the key and collect words into its group.'],
      complexity: 'O(n · k log k) time for n words of length k',
    }),

  p(7, 'top-k-frequent', 2, 'Top K Frequent Elements',
    'Return the `k` most frequent values in `nums`.',
    `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) {{0}};
  return [...freq.entries()]
    .sort({{1}})
    .slice(0, k)
    .map({{2}});
}`,
    ['freq.set(n, (freq.get(n) || 0) + 1)', '(a, b) => b[1] - a[1]', '([value]) => value'],
    ['freq.set(n, 1)', '(a, b) => a[1] - b[1]', '([, count]) => count'],
    {
      topic: 'hash-map', label: 'Hash map + sorting',
      why: 'Asked a lot (Amazon, Meta). It is Contains Duplicate-style counting combined with a sort, and the follow-up is "can you beat O(n log n)?" (heap or bucket sort).',
      parts: ['Part 1, hash map: count how often each value appears.', 'Part 2, sorting: order the (value, count) pairs by count descending and take the first k.'],
      complexity: 'O(n log n) as written; O(n log k) with a heap, O(n) with buckets',
    }),

  p(8, 'product-except-self', 2, 'Product of Array Except Self',
    'Return an array where each item is the product of every other item, without using division.',
    `function productExceptSelf(nums) {
  const out = new Array(nums.length).fill(1);
  let left = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = left;
    {{0}};
  }
  let right = 1;
  for (let i = {{1}}; i >= 0; i--) {
    {{2}};
    right *= nums[i];
  }
  return out;
}`,
    ['left *= nums[i]', 'nums.length - 1', 'out[i] *= right'],
    ['left += nums[i]', '0', 'out[i] = right'],
    {
      topic: 'arrays', label: 'Prefix and suffix products',
      why: 'A favourite medium question (Meta, Amazon). The "no division" rule forces the prefix/suffix idea.',
      parts: ['First pass, left to right: out[i] holds the product of everything to the left.', 'Second pass, right to left: multiply in the product of everything to the right.'],
      complexity: 'O(n) time, O(1) extra space',
    }),

  p(9, 'longest-substring', 2, 'Longest Substring Without Repeating Characters',
    'Return the length of the longest substring of `s` with no repeated characters.',
    `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    if (last.has(s[right]) && last.get(s[right]) >= left) {
      left = {{0}};
    }
    {{1}};
    best = Math.max(best, {{2}});
  }
  return best;
}`,
    ['last.get(s[right]) + 1', 'last.set(s[right], right)', 'right - left + 1'],
    ['right', 'last.set(right, s[right])', 'right - left'],
    {
      topic: 'sliding-window', label: 'Sliding window + hash map',
      why: 'One of the most common medium string questions. It is the template for every sliding-window problem.',
      parts: ['Sliding window: grow the window to the right one character at a time.', 'Hash map: remember where each character was last seen, and jump the left edge past a repeat.'],
      complexity: 'O(n) time',
    }),

  p(10, 'valid-palindrome', 1, 'Valid Palindrome',
    'Ignoring case and non-alphanumeric characters, return true if `s` reads the same both ways.',
    `function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let i = 0, j = {{0}};
  while ({{1}}) {
    if (clean[i] !== clean[j]) return false;
    i++;
    {{2}};
  }
  return true;
}`,
    ['clean.length - 1', 'i < j', 'j--'],
    ['clean.length', 'i <= clean.length', 'j++'],
    {
      topic: 'two-pointers', label: 'Two pointers',
      why: 'Easy warm-up (very common at Meta) that leads straight into Valid Palindrome II.',
      parts: ['Clean the string first.', 'Walk one pointer from each end towards the middle, comparing as you go.'],
      complexity: 'O(n) time',
    }),

  p(11, 'valid-palindrome-ii', 2, 'Valid Palindrome II',
    'Return true if `s` can be a palindrome after deleting at most one character.',
    `function validPalindrome(s) {
  const isPal = (i, j) => {
    while (i < j) if (s[i++] !== s[j--]) return false;
    return true;
  };
  let i = 0, j = s.length - 1;
  while (i < j) {
    if (s[i] !== s[j]) return {{0}};
    i++; j--;
  }
  return true;
}`,
    ['isPal(i + 1, j) || isPal(i, j - 1)'],
    ['isPal(i + 1, j) && isPal(i, j - 1)', 'false', 'isPal(i + 1, j - 1)'],
    {
      topic: 'two-pointers', label: 'Two pointers, twice',
      why: 'A very common Meta question. It is just Valid Palindrome run twice.',
      parts: ['Part 1: the normal two-pointer palindrome check.', 'Part 2: at the first mismatch you have one deletion, so try skipping the left OR the right character and re-run the check on what is left.'],
      complexity: 'O(n) time, O(1) space',
    }),

  p(12, 'three-sum', 2, '3Sum',
    'Return all unique triplets in `nums` that sum to zero.',
    `function threeSum(nums) {
  {{0}};
  const out = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let lo = i + 1, hi = nums.length - 1;
    while (lo < hi) {
      const sum = nums[i] + nums[lo] + nums[hi];
      if (sum === 0) { out.push([nums[i], nums[lo], nums[hi]]); lo++; while (nums[lo] === nums[lo - 1]) lo++; }
      else if (sum < 0) {{1}};
      else {{2}};
    }
  }
  return out;
}`,
    ['nums.sort((a, b) => a - b)', 'lo++', 'hi--'],
    ['nums.sort()', 'lo--', 'hi++'],
    {
      topic: 'two-pointers', label: 'Sorting + two pointers',
      why: 'Extremely common medium question. It is Two Sum on a sorted array, wrapped in a loop.',
      parts: ['Part 1, sorting: lets you skip duplicates and move pointers by size.', 'Part 2, two pointers: fix one number, then squeeze lo/hi inwards: sum too small → lo++, too big → hi--.'],
      complexity: 'O(n²) time',
    }),

  p(13, 'container-water', 2, 'Container With Most Water',
    'Pick two lines in `height` that, with the x-axis, hold the most water.',
    `function maxArea(height) {
  let i = 0, j = height.length - 1, best = 0;
  while (i < j) {
    const area = {{0}};
    best = Math.max(best, area);
    if ({{1}}) i++;
    else j--;
  }
  return best;
}`,
    ['(j - i) * Math.min(height[i], height[j])', 'height[i] < height[j]'],
    ['(j - i) * Math.max(height[i], height[j])', 'height[i] > height[j]', 'i < j'],
    {
      topic: 'two-pointers', label: 'Two pointers (greedy)',
      why: 'Common medium question that tests the reasoning behind moving the shorter side.',
      parts: ['Start as wide as possible.', 'The shorter line limits the area, so moving it is the only move that could improve things.'],
      complexity: 'O(n) time',
    }),

  p(14, 'merge-intervals', 2, 'Merge Intervals',
    'Merge all overlapping intervals.',
    `function merge(intervals) {
  {{0}};
  const out = [intervals[0]];
  for (const [start, end] of intervals.slice(1)) {
    const last = out[out.length - 1];
    if ({{1}}) last[1] = {{2}};
    else out.push([start, end]);
  }
  return out;
}`,
    ['intervals.sort((a, b) => a[0] - b[0])', 'start <= last[1]', 'Math.max(last[1], end)'],
    ['intervals.sort((a, b) => a[1] - b[1])', 'start < last[0]', 'end'],
    {
      topic: 'sorting', label: 'Sorting + one pass',
      why: 'One of the most reported questions at Meta and Google. It is two easy steps combined.',
      parts: ['Part 1, sorting: sort by start time so overlapping intervals sit next to each other.', 'Part 2, one pass: extend the last merged interval if they overlap, otherwise start a new one. Note the Math.max: an interval can be fully inside another.'],
      complexity: 'O(n log n) time',
    }),

  p(15, 'binary-search', 1, 'Binary Search',
    'Return the index of `target` in sorted `nums`, or -1.',
    `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while ({{0}}) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = {{1}};
    else hi = {{2}};
  }
  return -1;
}`,
    ['lo <= hi', 'mid + 1', 'mid - 1'],
    ['lo < hi - 1', 'mid', 'hi + 1'],
    {
      topic: 'binary-search', label: 'Binary search',
      why: 'Every company expects you to write this without off-by-one bugs.',
      parts: ['Halve the search range each step.', 'Use lo <= hi and always move past mid, or the loop can get stuck.'],
      complexity: 'O(log n) time',
    }),

  p(16, 'search-rotated', 3, 'Search in Rotated Sorted Array',
    'A sorted array was rotated (e.g. [4,5,6,7,0,1,2]). Find `target` in O(log n).',
    `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if ({{0}}) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if ({{1}}) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    ['nums[lo] <= nums[mid]', 'nums[mid] < target && target <= nums[hi]'],
    ['nums[mid] <= nums[hi]', 'target > nums[mid]', 'nums[lo] < target'],
    {
      topic: 'binary-search', label: 'Binary search, with a twist',
      why: 'A popular medium question. It is binary search plus one extra check.',
      parts: ['Part 1: one half of [lo, mid, hi] is always properly sorted. Find out which.', 'Part 2: if the target falls inside that sorted half, search there; otherwise search the other half.'],
      complexity: 'O(log n) time',
    }),

  p(17, 'reverse-list', 1, 'Reverse Linked List',
    'Reverse a singly linked list and return the new head.',
    `function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const next = curr.next;
    {{0}};
    {{1}};
    curr = next;
  }
  return {{2}};
}`,
    ['curr.next = prev', 'prev = curr', 'prev'],
    ['prev.next = curr', 'curr = prev', 'head'],
    {
      topic: 'linked-list', label: 'Pointer juggling',
      why: 'The most common linked-list question, and a building block for harder ones.',
      parts: ['Save next before you break the link.', 'Point the current node backwards, then step both pointers forward. prev ends as the new head.'],
      complexity: 'O(n) time, O(1) space',
    }),

  p(18, 'merge-two-lists', 1, 'Merge Two Sorted Lists',
    'Merge two sorted linked lists into one sorted list.',
    `function mergeTwoLists(a, b) {
  const dummy = { next: null };
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; {{0}}; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = {{1}};
  return {{2}};
}`,
    ['a = a.next', 'a || b', 'dummy.next'],
    ['b = b.next', 'null', 'dummy'],
    {
      topic: 'linked-list', label: 'Dummy head + merge',
      why: 'A classic easy question. The merge step is also the heart of merge sort.',
      parts: ['A dummy node avoids special-casing the first element.', 'Take the smaller head each time, then attach whatever is left over.'],
      complexity: 'O(n + m) time',
    }),

  p(19, 'linked-list-cycle', 1, 'Linked List Cycle',
    'Return true if the linked list has a cycle, using O(1) memory.',
    `function hasCycle(head) {
  let slow = head, fast = head;
  while ({{0}}) {
    slow = slow.next;
    fast = {{1}};
    if ({{2}}) return true;
  }
  return false;
}`,
    ['fast && fast.next', 'fast.next.next', 'slow === fast'],
    ['slow && slow.next', 'fast.next', 'slow.val === fast.val'],
    {
      topic: 'linked-list', label: 'Fast and slow pointers',
      why: 'Common easy question. Interviewers like it because the O(1)-memory trick is not obvious.',
      parts: ['Move slow one step and fast two steps.', 'If there is a loop, fast eventually laps slow and they meet.'],
      complexity: 'O(n) time, O(1) space',
    }),

  p(20, 'max-depth', 1, 'Maximum Depth of Binary Tree',
    'Return the number of nodes on the longest root-to-leaf path.',
    `function maxDepth(root) {
  if ({{0}}) return 0;
  return {{1}};
}`,
    ['!root', '1 + Math.max(maxDepth(root.left), maxDepth(root.right))'],
    ['!root.left && !root.right', 'Math.max(maxDepth(root.left), maxDepth(root.right))', '1 + maxDepth(root.left) + maxDepth(root.right)'],
    {
      topic: 'trees', label: 'Recursive DFS',
      why: 'The "hello world" of tree questions. Get the base case right.',
      parts: ['Empty tree has depth 0.', 'Otherwise it is 1 (this node) plus the deeper of the two subtrees.'],
      complexity: 'O(n) time, O(h) stack',
    }),

  p(21, 'invert-tree', 1, 'Invert Binary Tree',
    'Mirror a binary tree (swap every left and right child).',
    `function invertTree(root) {
  if (!root) return null;
  {{0}};
  invertTree(root.left);
  invertTree(root.right);
  return {{1}};
}`,
    ['[root.left, root.right] = [root.right, root.left]', 'root'],
    ['root.left = root.right', 'root.left', 'null'],
    {
      topic: 'trees', label: 'Recursive DFS',
      why: 'Famous easy question. A quick check that you are comfortable with recursion on trees.',
      parts: ['Swap this node’s children.', 'Recurse into both children and return the root.'],
      complexity: 'O(n) time',
    }),

  p(22, 'level-order', 2, 'Binary Tree Level Order Traversal',
    'Return the values of a binary tree level by level.',
    `function levelOrder(root) {
  if (!root) return [];
  const out = [], queue = [root];
  while (queue.length) {
    const size = {{0}}, level = [];
    for (let i = 0; i < size; i++) {
      const node = {{1}};
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    out.push(level);
  }
  return out;
}`,
    ['queue.length', 'queue.shift()'],
    ['out.length', 'queue.pop()', 'queue[0]'],
    {
      topic: 'trees', label: 'BFS with a queue',
      why: 'The standard BFS template. Lots of tree questions are this plus one small change.',
      parts: ['A queue processes nodes in the order they were discovered (first in, first out).', 'Freeze queue.length at the start of each round so you handle exactly one level at a time.'],
      complexity: 'O(n) time',
    }),

  p(23, 'right-side-view', 2, 'Binary Tree Right Side View',
    'Return the values you would see looking at the tree from the right side.',
    `function rightSideView(root) {
  if (!root) return [];
  const out = [], queue = [root];
  while (queue.length) {
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      if ({{0}}) out.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  return out;
}`,
    ['i === size - 1'],
    ['i === 0', 'node.right', '!node.left'],
    {
      topic: 'trees', label: 'BFS + one tweak',
      why: 'A very common Meta question. It is Level Order Traversal with a single extra line.',
      parts: ['Part 1: the normal level-by-level BFS.', 'Part 2: keep only the LAST node of each level. Note "only right children" is wrong: a left node can be visible if the right side is shorter.'],
      complexity: 'O(n) time',
    }),

  p(24, 'validate-bst', 2, 'Validate Binary Search Tree',
    'Return true if the tree is a valid binary search tree.',
    `function isValidBST(root, min = -Infinity, max = Infinity) {
  if (!root) return true;
  if ({{0}}) return false;
  return isValidBST(root.left, {{1}}) && isValidBST(root.right, {{2}});
}`,
    ['root.val <= min || root.val >= max', 'min, root.val', 'root.val, max'],
    ['root.left && root.left.val > root.val', 'min, max', 'root.val, root.val'],
    {
      topic: 'trees', label: 'DFS with bounds',
      why: 'Common medium question with a classic trap: checking only a node’s direct children is not enough.',
      parts: ['Pass down the allowed (min, max) range for each subtree.', 'Going left tightens the max; going right tightens the min.'],
      complexity: 'O(n) time',
    }),

  p(25, 'number-of-islands', 2, 'Number of Islands',
    'Count groups of connected "1"s in a grid (up, down, left, right).',
    `function numIslands(grid) {
  let count = 0;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || {{0}}) return;
    {{1}};
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  };
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++)
      if (grid[r][c] === '1') { {{2}}; sink(r, c); }
  return count;
}`,
    ["grid[r][c] !== '1'", "grid[r][c] = '0'", 'count++'],
    ["grid[r][c] === '1'", 'count--', "grid[r][c] = '1'"],
    {
      topic: 'graphs', label: 'Grid DFS (flood fill)',
      why: 'The most common graph question (Amazon especially). Treat the grid as a graph.',
      parts: ['Scan the grid; every unvisited land cell starts a new island.', 'Flood-fill from it with DFS, "sinking" each land cell so it is never counted twice.'],
      complexity: 'O(rows × cols) time',
    }),

  p(26, 'climbing-stairs', 1, 'Climbing Stairs',
    'You can climb 1 or 2 steps at a time. How many ways are there to reach step `n`?',
    `function climbStairs(n) {
  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) {
    {{0}};
  }
  return {{1}};
}`,
    ['[a, b] = [b, a + b]', 'b'],
    ['[a, b] = [a + b, b]', 'a', 'a + b'],
    {
      topic: 'dynamic-programming', label: 'Dynamic programming (Fibonacci)',
      why: 'The gentlest DP question. Use it to practise spotting a recurrence.',
      parts: ['ways(n) = ways(n−1) + ways(n−2): your last move was a 1-step or a 2-step.', 'Only the last two values are needed, so keep two variables.'],
      complexity: 'O(n) time, O(1) space',
    }),

  p(27, 'max-subarray', 2, 'Maximum Subarray',
    'Return the largest sum of any contiguous subarray.',
    `function maxSubArray(nums) {
  let current = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = {{0}};
    best = {{1}};
  }
  return best;
}`,
    ['Math.max(nums[i], current + nums[i])', 'Math.max(best, current)'],
    ['current + nums[i]', 'Math.max(best, nums[i])', 'Math.min(nums[i], current + nums[i])'],
    {
      topic: 'dynamic-programming', label: "Kadane's algorithm",
      why: 'Very common medium question. Kadane is a tiny DP you should know by heart.',
      parts: ['At each number, either extend the previous run or start fresh here, whichever is bigger.', 'Track the best run seen anywhere.'],
      complexity: 'O(n) time, O(1) space',
    }),

  p(28, 'coin-change', 3, 'Coin Change',
    'Return the fewest coins from `coins` that make `amount`, or -1.',
    `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  {{0}};
  for (let x = 1; x <= amount; x++)
    for (const c of coins)
      if (c <= x) dp[x] = {{1}};
  return {{2}};
}`,
    ['dp[0] = 0', 'Math.min(dp[x], dp[x - c] + 1)', 'dp[amount] === Infinity ? -1 : dp[amount]'],
    ['dp[0] = 1', 'dp[x - c] + 1', 'dp[amount]'],
    {
      topic: 'dynamic-programming', label: 'Bottom-up DP',
      why: 'The classic medium DP question (Amazon, Google). Greedy fails, which is the point.',
      parts: ['dp[x] = fewest coins to make x. Zero coins make 0.', 'For each coin c, try "one c plus the best way to make x − c" and keep the minimum.'],
      complexity: 'O(amount × coins) time',
    }),

  p(29, 'subarray-sum-k', 2, 'Subarray Sum Equals K',
    'Count the contiguous subarrays of `nums` whose sum is `k`.',
    `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const n of nums) {
    sum += n;
    count += {{0}};
    {{1}};
  }
  return count;
}`,
    ['seen.get(sum - k) || 0', 'seen.set(sum, (seen.get(sum) || 0) + 1)'],
    ['seen.get(k - sum) || 0', 'seen.set(sum, 1)', 'seen.has(sum) ? 1 : 0'],
    {
      topic: 'hash-map', label: 'Prefix sums + hash map',
      why: 'A very common Meta question. It is Two Sum in disguise, applied to running totals.',
      parts: ['Part 1, prefix sums: the sum of nums[i..j] = prefix[j] − prefix[i−1].', 'Part 2, hash map (like Two Sum): count how many earlier prefix sums equal current − k.'],
      complexity: 'O(n) time, O(n) space',
    }),

  p(30, 'kth-largest', 2, 'Kth Largest Element in an Array',
    'Return the kth largest value in `nums`.',
    `function findKthLargest(nums, k) {
  // Simple version: sort descending and index.
  const sorted = {{0}};
  return {{1}};
}`,
    ['[...nums].sort((a, b) => b - a)', 'sorted[k - 1]'],
    ['[...nums].sort()', 'sorted[k]', 'sorted[nums.length - k + 1]'],
    {
      topic: 'sorting', label: 'Sorting (then a heap)',
      why: 'Very common at Meta. Start with the sort answer out loud, then offer the better one.',
      parts: ['Sorting descending and taking index k−1 is O(n log n). Note sort() without a comparator sorts numbers as strings!', 'Follow-up: keep a min-heap of size k for O(n log k), or use quickselect for O(n) average.'],
      complexity: 'O(n log n); O(n log k) with a heap',
    }),
];
