const test = require("node:test");
const assert = require("node:assert");
const D = require("../diff.js");

test("identical inputs -> all same", () => {
  const ops = D.diffLines("a\nb\nc", "a\nb\nc");
  assert.deepStrictEqual(D.stats(ops), { added: 0, removed: 0, same: 3 });
});

test("pure addition", () => {
  const ops = D.diffLines("a\nb", "a\nb\nc\nd");
  const s = D.stats(ops);
  assert.strictEqual(s.added, 2);
  assert.strictEqual(s.removed, 0);
  assert.strictEqual(s.same, 2);
});

test("pure deletion", () => {
  const s = D.stats(D.diffLines("x\ny\nz", "x"));
  assert.strictEqual(s.removed, 2);
  assert.strictEqual(s.added, 0);
});

test("replacement keeps ordering and markers", () => {
  const txt = D.toText(D.diffLines("keep\nold", "keep\nnew"));
  assert.strictEqual(txt, "  keep\n- old\n+ new");
});

test("empty sides", () => {
  assert.strictEqual(D.stats(D.diffLines("", "")).same, 1); // [""] vs [""]
  assert.strictEqual(D.stats(D.diffLines("", "a")).added, 1);
  assert.strictEqual(D.stats(D.diffLines("a", "")).removed, 1);
});

test("null-safe", () => {
  assert.doesNotThrow(() => D.diffLines(null, undefined));
});

test("LCS chooses longest common subsequence, not naive prefix", () => {
  const s = D.stats(D.diffLines("a\nb\nc\nd", "b\nd"));
  assert.strictEqual(s.same, 2);
  assert.strictEqual(s.removed, 2);
  assert.strictEqual(s.added, 0);
});
