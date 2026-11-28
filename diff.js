// DevKit :: Line Diff (LCS-based, 100% offline)
// Core is UMD-style so the exact same code is testable under Node.
(function (root, factory) {
  var mod = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = mod;
  root.DevKitDiff = mod;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Returns ops: [{t:"same"|"add"|"del", s:string}]
  function diffLines(aText, bText) {
    var a = String(aText == null ? "" : aText).split("\n");
    var b = String(bText == null ? "" : bText).split("\n");
    var n = a.length, m = b.length;
    // dp[i][j] = LCS length of a[i:], b[j:]
    var dp = new Array(n + 1);
    for (var i = 0; i <= n; i++) dp[i] = new Int32Array(m + 1);
    for (var ii = n - 1; ii >= 0; ii--) {
      for (var jj = m - 1; jj >= 0; jj--) {
        dp[ii][jj] = a[ii] === b[jj] ? dp[ii + 1][jj + 1] + 1
                                    : Math.max(dp[ii + 1][jj], dp[ii][jj + 1]);
      }
    }
    var ops = [], x = 0, y = 0;
    while (x < n && y < m) {
      if (a[x] === b[y]) { ops.push({ t: "same", s: a[x] }); x++; y++; }
      else if (dp[x + 1][y] >= dp[x][y + 1]) { ops.push({ t: "del", s: a[x] }); x++; }
      else { ops.push({ t: "add", s: b[y] }); y++; }
    }
    while (x < n) { ops.push({ t: "del", s: a[x] }); x++; }
    while (y < m) { ops.push({ t: "add", s: b[y] }); y++; }
    return ops;
  }

  function stats(ops) {
    var added = 0, removed = 0, same = 0;
    for (var i = 0; i < ops.length; i++) {
      if (ops[i].t === "add") added++;
      else if (ops[i].t === "del") removed++;
      else same++;
    }
    return { added: added, removed: removed, same: same };
  }

  // Plain-text unified-ish rendering (no HTML => safe for innerText use)
  function toText(ops) {
    var out = [];
    for (var i = 0; i < ops.length; i++) {
      var o = ops[i];
      out.push((o.t === "add" ? "+ " : o.t === "del" ? "- " : "  ") + o.s);
    }
    return out.join("\n");
  }

  return { diffLines: diffLines, stats: stats, toText: toText };
});
