// Learning-mode extras for the Top 30 problems, keyed by problem id:
// - example: a worked example like the one an interviewer gives you
// - clarify: good clarifying questions to ask before coding
// - notes: [text that appears in a code line, comment shown above that line]
// - hints: one nudge per gap, in gap order

module.exports = {
  'p-two-sum': {
    example: { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explain: 'nums[0] + nums[1] = 2 + 7 = 9.' },
    clarify: ['Is there always exactly one answer?', 'Can I use the same element twice?', 'Should I return indices or the values?'],
    notes: [['const seen', 'value → index for every number we have passed'], ['const need', 'the partner that would complete the pair'], ['return [', 'partner seen earlier, so return its index and ours'], ['for (let i', 'one pass over the array']],
    hints: ['What number would you need to add to nums[i]?', 'Ask the map whether that partner was seen.', 'Remember this number and its index for later.'],
  },
  'p-valid-parentheses': {
    example: { input: 's = "({[]})"', output: 'true', explain: 'Each closer matches the most recent unmatched opener.' },
    clarify: ['Can the string contain characters other than brackets?', 'Is an empty string valid?'],
    notes: [['const pairs', 'closing bracket → the opener it needs'], ['for (const ch', 'read the string left to right'], ['else if', 'a closer must match the most recent opener'], ['return', 'leftover openers mean something was never closed']],
    hints: ['An opener: save it for later.', 'Take the most recent opener off the top.', 'Valid only if nothing is left open.'],
  },
  'p-buy-sell-stock': {
    example: { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '5', explain: 'Buy on day 2 at 1, sell on day 5 at 6: profit 5.' },
    clarify: ['Must I buy before I sell?', 'If no profit is possible, should I return 0?', 'Only one transaction?'],
    notes: [['let minPrice', 'cheapest buy so far, and best profit so far'], ['minPrice =', 'update the cheapest day to buy'], ['best =', 'profit if we sold today']],
    hints: ['Keep the lowest price seen.', 'Selling today earns price − cheapest so far.'],
  },
  'p-contains-duplicate': {
    example: { input: 'nums = [1, 2, 3, 1]', output: 'true', explain: '1 appears twice.' },
    clarify: ['How large can the array be?', 'Is it OK to use extra memory, or should it be O(1) space?'],
    notes: [['const seen', 'everything we have met so far'], ['if (', 'met this one before → duplicate'], ['seen.add', 'remember it']],
    hints: ['Which structure gives O(1) "have I seen this?" checks?', 'Ask the set before adding.'],
  },
  'p-valid-anagram': {
    example: { input: 's = "anagram", t = "nagaram"', output: 'true', explain: 'Same letters with the same counts.' },
    clarify: ['Only lowercase English letters, or any Unicode?', 'Is it case-sensitive?'],
    notes: [['if (', 'quick exit'], ['const count', 'letter → how many times it appears in s'], ['for (const ch of t)', 'spend the letters of s while reading t'], ['if (!count[ch])', 't uses a letter s does not have (enough of)']],
    hints: ['When can two strings never be anagrams?', 'Use up one of this letter.'],
  },
  'p-group-anagrams': {
    example: { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["eat","tea","ate"], ["tan","nat"], ["bat"]]', explain: 'Words with the same sorted letters go together.' },
    clarify: ['Does the order of the groups or of words inside a group matter?', 'Are all words lowercase?', 'How long can each word be?'],
    notes: [['const groups', 'sorted letters → words with those letters'], ['const key', 'anagrams share the same key, e.g. "aet"'], ['if (!groups.has', 'first word with this key starts a group'], ['return', 'just the groups, not the keys']],
    hints: ['Something every anagram of the word has in common.', 'Add this word to its group.', 'Return the lists of words.'],
  },
  'p-top-k-frequent': {
    example: { input: 'nums = [1, 1, 1, 2, 2, 3], k = 2', output: '[1, 2]', explain: '1 appears 3 times, 2 appears twice.' },
    clarify: ['Is the answer guaranteed to be unique?', 'Does the order of the result matter?', 'Can I do better than O(n log n) (they may ask for a heap)?'],
    notes: [['const freq', 'value → count'], ['.sort(', 'most frequent first'], ['.slice(0, k)', 'keep the top k pairs'], ['.map(', 'turn [value, count] pairs back into values']],
    hints: ['Add one to this value’s count.', 'Compare by count, biggest first.', 'Keep only the value from each pair.'],
  },
  'p-product-except-self': {
    example: { input: 'nums = [1, 2, 3, 4]', output: '[24, 12, 8, 6]', explain: 'e.g. index 1: 1 × 3 × 4 = 12.' },
    clarify: ['Can I use division? (Usually no.)', 'Can there be zeros?', 'Does the output array count as extra space?'],
    notes: [['const out', 'start every product at 1'], ['out[i] = left', 'product of everything left of i'], ['let right', 'second pass from the right'], ['right *= nums[i]', 'include this number for positions further left']],
    hints: ['Grow the running left product.', 'Start from the last index.', 'Multiply in the product of everything to the right.'],
  },
  'p-longest-substring': {
    example: { input: 's = "abcabcbb"', output: '3', explain: '"abc" is the longest stretch with no repeats.' },
    clarify: ['What characters can appear: letters only, or any ASCII/Unicode?', 'Return the length or the substring itself?'],
    notes: [['const last', 'character → last index we saw it at'], ['if (last.has', 'repeat inside the current window?'], ['left =', 'jump the window start past the repeat'], ['best = Math.max', 'window size is right − left + 1']],
    hints: ['Just after the previous copy of this character.', 'Record where this character is now.', 'Current window length.'],
  },
  'p-valid-palindrome': {
    example: { input: 's = "A man, a plan, a canal: Panama"', output: 'true', explain: 'Cleaned, it is "amanaplanacanalpanama".' },
    clarify: ['Should I ignore case and punctuation?', 'Are digits included?', 'Is an empty string a palindrome?'],
    notes: [['const clean', 'lowercase and remove non-alphanumerics'], ['let i = 0', 'one pointer at each end'], ['if (clean[i] !== clean[j])', 'mismatch → not a palindrome']],
    hints: ['The last index.', 'Stop when the pointers meet.', 'Move the right pointer inward.'],
  },
  'p-valid-palindrome-ii': {
    example: { input: 's = "abca"', output: 'true', explain: 'Delete "c" (or "b") to get a palindrome.' },
    clarify: ['At most one deletion, or exactly one?', 'Only lowercase letters?'],
    notes: [['const isPal', 'normal palindrome check on s[i..j]'], ['let i = 0', 'two pointers from the ends'], ['if (s[i] !== s[j])', 'first mismatch: we get one deletion here']],
    hints: ['Try deleting the left character, or the right one.'],
  },
  'p-three-sum': {
    example: { input: 'nums = [-1, 0, 1, 2, -1, -4]', output: '[[-1, -1, 2], [-1, 0, 1]]', explain: 'Each triplet sums to 0, with no duplicates.' },
    clarify: ['Should the triplets be unique?', 'Does the order of the output matter?', 'Can I modify (sort) the input?'],
    notes: [['for (let i', 'fix the first number'], ['continue', 'skip duplicate first numbers'], ['let lo', 'two pointers on the rest'], ['if (sum === 0)', 'found one: record it and skip duplicates']],
    hints: ['Numbers in ascending order.', 'Sum too small: make it bigger.', 'Sum too big: make it smaller.'],
  },
  'p-container-water': {
    example: { input: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]', output: '49', explain: 'Lines at index 1 (8) and 8 (7): width 7 × height 7.' },
    clarify: ['Can heights be zero?', 'At least two lines guaranteed?'],
    notes: [['let i = 0', 'start as wide as possible'], ['const area', 'width × the shorter line'], ['if (', 'move the shorter side inward']],
    hints: ['Width times the shorter of the two heights.', 'Which side is the limiting one?'],
  },
  'p-merge-intervals': {
    example: { input: '[[1,3], [2,6], [8,10], [15,18]]', output: '[[1,6], [8,10], [15,18]]', explain: '[1,3] and [2,6] overlap and merge into [1,6].' },
    clarify: ['Is the input sorted?', 'Do touching intervals like [1,4] and [4,5] count as overlapping?', 'Can I modify the input?'],
    notes: [['const out', 'merged intervals so far'], ['const last', 'the interval we may extend'], ['else out.push', 'no overlap: start a new interval']],
    hints: ['Sort by start time.', 'Does this interval start before the last one ends?', 'The later of the two end times.'],
  },
  'p-binary-search': {
    example: { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9', output: '4', explain: '9 is at index 4.' },
    clarify: ['Are there duplicates? If so, which index should I return?', 'Is the array sorted ascending?'],
    notes: [['let lo', 'search window [lo, hi], inclusive'], ['const mid', 'middle of the window'], ['if (nums[mid] < target)', 'target is in the right half']],
    hints: ['Keep going while the window is not empty.', 'Skip past mid on the left side.', 'Skip past mid on the right side.'],
  },
  'p-search-rotated': {
    example: { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4', explain: '0 sits at index 4 after the rotation point.' },
    clarify: ['Are the values distinct?', 'Is O(log n) required?'],
    notes: [['const mid', 'normal binary search middle'], ['if (nums[lo] <= target', 'target inside the sorted left half?'], ['} else {', 'otherwise the right half is the sorted one']],
    hints: ['Is the left half [lo..mid] in order?', 'Is the target inside the sorted right half?'],
  },
  'p-reverse-list': {
    example: { input: '1 → 2 → 3 → null', output: '3 → 2 → 1 → null', explain: 'Every arrow is flipped.' },
    clarify: ['Iterative or recursive?', 'Can the list be empty?'],
    notes: [['let prev', 'prev is the reversed part, curr the rest'], ['const next', 'save the rest before breaking the link'], ['curr = next', 'move on']],
    hints: ['Point the current node backwards.', 'The current node joins the reversed part.', 'Which pointer is now at the front?'],
  },
  'p-merge-two-lists': {
    example: { input: '1→2→4 and 1→3→4', output: '1→1→2→3→4→4', explain: 'Always take the smaller head.' },
    clarify: ['Can either list be empty?', 'Should I reuse the nodes or create new ones?'],
    notes: [['const dummy', 'placeholder in front of the result'], ['while (a && b)', 'both lists still have nodes'], ['tail = tail.next', 'move to the end of the result']],
    hints: ['Advance list a.', 'Whichever list still has nodes.', 'Skip the placeholder.'],
  },
  'p-linked-list-cycle': {
    example: { input: '3 → 2 → 0 → -4 → (back to 2)', output: 'true', explain: 'The tail points back into the list.' },
    clarify: ['Can I modify the nodes (e.g. mark visited)?', 'Is O(1) extra memory required?'],
    notes: [['let slow', 'tortoise and hare'], ['slow = slow.next', 'slow moves 1 step']],
    hints: ['fast needs two more nodes to jump.', 'fast moves 2 steps.', 'Did they land on the same node?'],
  },
  'p-max-depth': {
    example: { input: 'root = [3, 9, 20, null, null, 15, 7]', output: '3', explain: 'The path 3 → 20 → 15 has 3 nodes.' },
    clarify: ['Is depth counted in nodes or edges?', 'How deep can the tree be (recursion limit)?'],
    notes: [['if (', 'base case: empty subtree']],
    hints: ['No node at all.', 'This node plus the deeper side.'],
  },
  'p-invert-tree': {
    example: { input: 'root = [4, 2, 7, 1, 3, 6, 9]', output: '[4, 7, 2, 9, 6, 3, 1]', explain: 'Every left and right child is swapped.' },
    clarify: ['Should I modify the tree in place or return a new one?'],
    notes: [['if (!root)', 'nothing to invert'], ['invertTree(root.left)', 'then mirror both subtrees']],
    hints: ['Swap the two children.', 'Return the same root.'],
  },
  'p-level-order': {
    example: { input: 'root = [3, 9, 20, null, null, 15, 7]', output: '[[3], [9, 20], [15, 7]]', explain: 'One list per level, left to right.' },
    clarify: ['Left to right within each level?', 'What should an empty tree return?'],
    notes: [['const out = []', 'queue holds the next nodes to visit'], ['for (let i', 'process exactly one level'], ['if (node.left)', 'children go to the back of the queue']],
    hints: ['How many nodes are on this level right now?', 'Take from the front of the queue.'],
  },
  'p-right-side-view': {
    example: { input: 'root = [1, 2, 3, null, 5, null, 4]', output: '[1, 3, 4]', explain: 'The rightmost node on each level.' },
    clarify: ['If the left side is deeper, should its nodes show? (Yes.)', 'Top to bottom order?'],
    notes: [['const size', 'nodes on this level'], ['if (node.left)', 'standard BFS from here']],
    hints: ['Is this the last node in its level?'],
  },
  'p-validate-bst': {
    example: { input: 'root = [5, 1, 4, null, null, 3, 6]', output: 'false', explain: '4 is in the right subtree of 5 but is smaller than 5.' },
    clarify: ['Are duplicate values allowed, and on which side?', 'Could values be very large (use Infinity bounds)?'],
    notes: [['function isValidBST', 'min/max: the range this subtree must fit in'], ['if (!root)', 'empty subtree is valid']],
    hints: ['Is the value outside the allowed range?', 'Left side: same min, max becomes this value.', 'Right side: min becomes this value, same max.'],
  },
  'p-number-of-islands': {
    example: { input: '[["1","1","0"], ["1","0","0"], ["0","0","1"]]', output: '2', explain: 'Top-left group and bottom-right cell.' },
    clarify: ['Do diagonals count as connected?', 'Can I modify the grid?', 'How big can the grid be (recursion depth)?'],
    notes: [['const sink', 'flood-fill one whole island'], ['sink(r + 1, c)', 'visit the 4 neighbours'], ['for (let r = 0', 'scan every cell']],
    hints: ['Stop at water or already visited land.', 'Mark this cell as visited.', 'A new island starts here.'],
  },
  'p-climbing-stairs': {
    example: { input: 'n = 3', output: '3', explain: '1+1+1, 1+2, 2+1.' },
    clarify: ['Is n at least 1?', 'Only 1 or 2 steps at a time?'],
    notes: [['let a = 1', 'ways to reach the previous two steps'], ['for (let i = 2', 'build up from small steps']],
    hints: ['Slide the window: new = previous two added.', 'Ways to reach the last step.'],
  },
  'p-max-subarray': {
    example: { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explain: '[4, -1, 2, 1] sums to 6.' },
    clarify: ['Must the subarray be non-empty?', 'Can all numbers be negative?'],
    notes: [['let current', 'best sum ending here, and best anywhere'], ['for (let i = 1', 'decide at each number']],
    hints: ['Extend the run or start fresh here?', 'Keep the best run so far.'],
  },
  'p-coin-change': {
    example: { input: 'coins = [1, 2, 5], amount = 11', output: '3', explain: '5 + 5 + 1.' },
    clarify: ['Unlimited coins of each type?', 'What if the amount cannot be made?', 'Is amount = 0 possible?'],
    notes: [['const dp', 'dp[x] = fewest coins for amount x'], ['for (let x = 1', 'build every amount up to the target'], ['if (c <= x)', 'this coin fits']],
    hints: ['How many coins make 0?', 'Best so far, or one coin plus the best for x − c.', 'Unreachable amounts return -1.'],
  },
  'p-subarray-sum-k': {
    example: { input: 'nums = [1, 1, 1], k = 2', output: '2', explain: 'Two subarrays: indices 0–1 and 1–2.' },
    clarify: ['Can numbers be negative? (Yes: that rules out sliding window.)', 'Count subarrays or return them?'],
    notes: [['const seen', 'prefix sum → how many times we have seen it'], ['sum += n', 'running total up to here']],
    hints: ['How many earlier prefixes equal sum − k?', 'Record this prefix sum.'],
  },
  'p-kth-largest': {
    example: { input: 'nums = [3, 2, 1, 5, 6, 4], k = 2', output: '5', explain: 'Sorted descending: 6, 5, … The 2nd is 5.' },
    clarify: ['Kth largest by position (duplicates count) or kth distinct?', 'Can I sort, or should I aim for better than O(n log n)?'],
    notes: [['const sorted', 'copy so we do not change the input']],
    hints: ['Copy and sort, biggest first (with a comparator!).', 'Arrays are 0-indexed.'],
  },
};
