# difflin

[![npm](https://img.shields.io/npm/v/difflin.svg)](https://www.npmjs.com/package/difflin)

Zero-dependency **line-level text diff** for Node.js and the browser.
Classic LCS (longest common subsequence) dynamic programming, ~90 lines of
plain JavaScript, no build step, no runtime dependencies.

* **Common** — `require("difflin")` or `import diffLines from "difflin"`
* **Browser safe** — UMD wrapper exposes `window.DevKitDiff`
* **Testable** — core logic is pure, runs under `node --test`

## Install

```bash
npm install difflin
```

Or drop `diff.js` into your project — it has no dependencies at all.

## Usage

```js
const { diffLines, stats, toHtml, toText } = require("difflin");

const ops = diffLines("a\nb\nc", "a\nx\nc");
// [ {t:"same",s:"a"}, {t:"del",s:"b"}, {t:"add",s:"x"}, {t:"same",s:"c"} ]

stats(ops);            // { added: 1, removed: 1, same: 2 }
toText(ops);           // "  a\n- b\n+ x\n  c"      (git-like plain text)
toHtml(ops, { escape: true }); // <div class="dk-diff">…</div> ready for innerHTML
```

### Browser

```html
<script src="diff.js"></script>
<script>
  const ops = DevKitDiff.diffLines(before, after);
  document.getElementById("out").innerHTML = DevKitDiff.toHtml(ops, { escape: true });
</script>
```

## API

| Function | Signature | Notes |
|---|---|---|
| `diffLines(a, b)` | `(string, string) -> Op[]` | `Op = {t: "same"|"add"|"del", s: string}`. `null`/`undefined` input is treated as `""`. |
| `stats(ops)` | `(Op[]) -> {added, removed, same}` | |
| `toText(ops)` | `(Op[]) -> string` | Lines prefixed with two spaces / `- ` / `+ `. |
| `toHtml(ops, opts)` | `(Op[], {escape?: boolean}) -> string` | Set `escape: true` when feeding `innerHTML`. Always escapes line content; the option only controls whether the `+`/`-` markers become `<span>` badges. |

## Complexity

`O(n * m)` time and space on the number of lines. Perfect for config files,
code review snippets, changelogs and documents up to a few thousand lines.
For very large inputs prefer a Myers/Patience implementation.

## Development

```bash
node --test tests    # 7 unit tests, no dependencies needed
```

## License

MIT
